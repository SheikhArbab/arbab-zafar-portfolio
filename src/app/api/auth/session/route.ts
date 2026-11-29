import { currentSession, readAdmin, verifiedFactors } from '@/server/auth'
import { json } from '@/server/http'

/** Who is signed in and which login step is next. */
export async function GET() {
  const s = await currentSession()
  if (!s) return json(200, { signedIn: false })
  const r = await readAdmin()
  const factors = r ? verifiedFactors(r.admin).length : 0
  return json(200, { signedIn: true, email: r?.admin.email ?? '', aal: s.aal, mfa: s.aal === 2 ? 'ok' : factors ? 'challenge' : 'enroll', isAdmin: s.aal === 2 })
}
