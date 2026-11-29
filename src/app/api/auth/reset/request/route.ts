import { randomBytes } from 'node:crypto'
import { rateLimit, readAdmin } from '@/server/auth'
import { clientIp, json, originAllowed, readJson, sha256 } from '@/server/http'
import { sendMail } from '@/server/mail'
import { store } from '@/server/store'

/** Emails a password-reset link to the admin address (same answer whether or not it matches). */
export async function POST(req: Request) {
  if (!originAllowed(req)) return json(403, { error: 'Forbidden origin' })
  const body = await readJson<{ email?: string }>(req, 2000)
  const email = (body?.email ?? '').trim().toLowerCase()
  const generic = json(200, { ok: true })
  if (!email || !(await rateLimit('reset', clientIp(req), 3, 60 * 60_000))) return generic
  const r = await readAdmin()
  if (!r || r.admin.email !== email) return generic
  const token = randomBytes(32).toString('base64url')
  await store('auth').setJSON(`reset:${sha256(token)}`, { expires: Date.now() + 30 * 60_000 })
  const link = `${new URL(req.url).origin}/admin/login?reset=${token}`
  const sent = await sendMail({
    to: email,
    subject: 'Reset your portfolio admin password',
    text: `Open this link within 30 minutes to set a new password:\n\n${link}\n\nIf you did not ask for this, ignore this email.`,
    html: `<p>Open this link within 30 minutes to set a new password:</p><p><a href="${link}">Set a new password</a></p><p style="color:#666">If you did not ask for this, ignore this email.</p>`,
  })
  if (!sent.ok) console.error('reset email failed:', sent.error)
  return generic
}
