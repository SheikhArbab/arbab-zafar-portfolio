import { requireAdmin } from '@/server/auth'
import { json, originAllowed } from '@/server/http'
import { notificationRecipient, sendMail } from '@/server/mail'

export async function POST(req: Request) {
  if (!originAllowed(req)) return json(403, { error: 'Forbidden origin' })
  if (!(await requireAdmin())) return json(401, { error: 'Two-step verification required' })
  const to = await notificationRecipient()
  if (!to) return json(400, { error: 'Set a notification email first (or turn notifications on).' })
  const sent = await sendMail({
    to,
    subject: '[Portfolio] Test notification',
    text: 'This is a test email from your portfolio admin. New contact messages will arrive like this.',
    html: '<p>This is a test email from your portfolio admin. New contact messages will arrive like this.</p>',
  })
  return sent.ok ? json(200, { ok: true, provider: sent.provider, to }) : json(500, { error: sent.error })
}
