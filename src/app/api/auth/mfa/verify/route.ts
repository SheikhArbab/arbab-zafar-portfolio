import { draftMode } from 'next/headers'
import { currentSession, rateLimit, readAdmin, upgradeSession, verifiedFactors, verifyCode } from '@/server/auth'
import { clientIp, json, originAllowed, readJson } from '@/server/http'

/** Verifies a 6-digit code: finishes adding an authenticator, or completes sign-in. */
export async function POST(req: Request) {
  if (!originAllowed(req)) return json(403, { error: 'Forbidden origin' })
  const s = await currentSession()
  const r = await readAdmin()
  if (!s || !r) return json(401, { error: 'Not signed in' })
  const body = await readJson<{ code?: string; factorId?: string }>(req, 2000)
  const code = String(body?.code ?? '').replace(/\D/g, '')
  if (!(await rateLimit('mfa-session', s.sid, 6, 5 * 60_000)) || !(await rateLimit('mfa-ip', clientIp(req), 20, 15 * 60_000))) {
    return json(429, { error: 'Too many attempts. Please wait a few minutes.' })
  }
  if (body?.factorId && s.aal !== 2 && verifiedFactors(r.admin).length > 0) return json(403, { error: 'Not allowed' })
  if (!(await verifyCode(code, body?.factorId))) return json(400, { error: 'mfa_verification_failed', code: 'mfa_verification_failed' })
  if (s.aal !== 2) {
    await upgradeSession(s)
    // Lets the admin see the real site while maintenance mode shows visitors the holding page.
    ;(await draftMode()).enable()
  }
  return json(200, { ok: true })
}
