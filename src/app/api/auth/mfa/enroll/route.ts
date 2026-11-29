import { currentSession, readAdmin, startFactor, verifiedFactors } from '@/server/auth'
import { json, originAllowed, readJson } from '@/server/http'

/** Starts adding an authenticator. First one: right after the password. More (backups): fully signed in. */
export async function POST(req: Request) {
  if (!originAllowed(req)) return json(403, { error: 'Forbidden origin' })
  const s = await currentSession()
  const r = await readAdmin()
  if (!s || !r) return json(401, { error: 'Not signed in' })
  if (s.aal !== 2 && verifiedFactors(r.admin).length > 0) return json(403, { error: 'Verify with your existing authenticator first.' })
  const body = await readJson<{ name?: string }>(req, 2000)
  return json(200, await startFactor(body?.name ?? 'Authenticator app'))
}
