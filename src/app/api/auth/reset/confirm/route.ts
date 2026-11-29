import { endAllSessions, passwordProblem, rateLimit, readAdmin, setPassword, verifiedFactors, verifyCode } from '@/server/auth'
import { clientIp, json, originAllowed, readJson, sha256 } from '@/server/http'
import { store } from '@/server/store'

/** Sets a new password from an emailed link. With an authenticator set up, its code is required too. */
export async function POST(req: Request) {
  if (!originAllowed(req)) return json(403, { error: 'Forbidden origin' })
  if (!(await rateLimit('reset-confirm', clientIp(req), 10, 60 * 60_000))) return json(429, { error: 'Too many attempts.' })
  const body = await readJson<{ token?: string; password?: string; code?: string }>(req, 3000)
  const key = `reset:${sha256(body?.token ?? '')}`
  const t = await store('auth').getJSON<{ expires: number }>(key)
  if (!t || t.value.expires < Date.now()) return json(400, { error: 'This reset link has expired. Ask for a new one.' })
  const problem = passwordProblem(body?.password ?? '')
  if (problem) return json(400, { error: problem })
  const r = await readAdmin()
  if (!r) return json(400, { error: 'No admin account' })
  if (verifiedFactors(r.admin).length && !(await verifyCode(String(body?.code ?? '')))) return json(400, { error: 'Enter the current code from your authenticator app.', code: 'mfa_required' })
  await setPassword(body!.password!)
  await store('auth').delete(key)
  await endAllSessions()
  return json(200, { ok: true })
}
