import { checkPassword, createSession, rateLimit } from '@/server/auth'
import { clientIp, json, originAllowed, readJson } from '@/server/http'

export async function POST(req: Request) {
  if (!originAllowed(req)) return json(403, { error: 'Forbidden origin' })
  const body = await readJson<{ email?: string; password?: string }>(req, 5000)
  if (!body?.email || !body.password) return json(400, { error: 'Email and password are required.' })
  const ip = clientIp(req)
  if (!(await rateLimit('login-ip', ip, 10, 15 * 60_000)) || !(await rateLimit('login-email', body.email.toLowerCase(), 20, 60 * 60_000))) {
    return json(429, { error: 'Too many attempts. Please wait a few minutes.' })
  }
  if (!(await checkPassword(body.email, body.password))) return json(401, { error: 'Invalid credentials.' })
  // Password alone gives a level-1 session: only the two-step screen works until a code is verified.
  await createSession(1, req.headers.get('user-agent') ?? '')
  return json(200, { ok: true })
}
