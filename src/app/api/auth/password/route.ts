import { checkPassword, endAllSessions, passwordProblem, readAdmin, requireAdmin, setPassword } from '@/server/auth'
import { json, originAllowed, readJson } from '@/server/http'

/** Change password while signed in (current password required); signs out other devices. */
export async function POST(req: Request) {
  if (!originAllowed(req)) return json(403, { error: 'Forbidden origin' })
  const s = await requireAdmin()
  if (!s) return json(401, { error: 'Two-step verification required' })
  const body = await readJson<{ current?: string; next?: string }>(req, 3000)
  const r = await readAdmin()
  if (!r || !(await checkPassword(r.admin.email, body?.current ?? ''))) return json(400, { error: 'Current password is wrong.' })
  const problem = passwordProblem(body?.next ?? '')
  if (problem) return json(400, { error: problem })
  await setPassword(body!.next!)
  await endAllSessions(s.sid)
  return json(200, { ok: true })
}
