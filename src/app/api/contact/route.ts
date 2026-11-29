import { parseEnvelope } from '@/lib/contact'
import { addMessage } from '@/server/adminDb'
import { rateLimit } from '@/server/auth'
import { clientIp, escapeHtml, json, originAllowed, sha256 } from '@/server/http'
import { notificationRecipient, sendMail } from '@/server/mail'

const MIN_FILL_MS = 3000 // humans need > 3 s to fill the form
const MAX_BODY = 20_000

async function verifyTurnstile(token: string | undefined, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return true // optional layer
  if (!token) return false
  const form = new URLSearchParams({ secret, response: token, remoteip: ip })
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form })
  const data = (await res.json().catch(() => ({}))) as { success?: boolean }
  return data.success === true
}

function notificationMail(msg: { name: string; email: string; subject: string; message: string }, to: string) {
  const html = `<div style="font-family:system-ui,sans-serif;max-width:600px">
<p style="color:#3dff9a;font-family:monospace;margin:0 0 8px">● new message from your portfolio</p>
<h2 style="margin:0 0 12px">${escapeHtml(msg.subject)}</h2>
<p style="margin:0 0 4px"><b>From:</b> ${escapeHtml(msg.name)} &lt;${escapeHtml(msg.email)}&gt;</p>
<pre style="white-space:pre-wrap;font-family:inherit;background:#f4f6f5;padding:12px;border-radius:8px">${escapeHtml(msg.message)}</pre>
<p style="color:#666;font-size:12px">Reply to this email to answer ${escapeHtml(msg.name)} directly. All messages are also in Admin → Messages.</p></div>`
  const text = `New portfolio message\n\nFrom: ${msg.name} <${msg.email}>\nSubject: ${msg.subject}\n\n${msg.message}`
  return { to, replyTo: msg.email, subject: `[Portfolio] ${msg.subject}`.slice(0, 200), html, text }
}

export async function POST(req: Request) {
  if (!originAllowed(req)) return json(403, { error: 'Forbidden origin' })
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) return json(415, { error: 'Expected JSON' })
  const raw = await req.text()
  if (raw.length > MAX_BODY) return json(413, { error: 'Message too large' })
  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return json(400, { error: 'Invalid JSON' })
  }

  const parsed = parseEnvelope(body)
  if (!parsed.ok) {
    if (parsed.honeypot) return json(200, { ok: true }) // bots learn nothing
    return json(422, { error: parsed.error })
  }
  const { name, email, subject, message, startedAt, token } = parsed.value
  if (Date.now() - startedAt < MIN_FILL_MS) return json(200, { ok: true }) // implausibly fast: drop
  if ((message.match(/https?:\/\//gi) ?? []).length > 4) return json(422, { error: 'Please limit links in your message.' })

  const ip = clientIp(req)
  if (!(await verifyTurnstile(token, ip))) return json(400, { error: 'Verification failed. Please try again.' })

  // Privacy-preserving rate limits (keyed by a salted hash, never the raw IP).
  const allowed = (await rateLimit('contact-10m', ip, 3, 10 * 60_000)) && (await rateLimit('contact-24h', ip, 10, 24 * 3600_000))
  if (!allowed) return json(429, { error: 'Too many messages. Please try again later.' }, { 'Retry-After': '600' })

  try {
    await addMessage({ name, email, subject, message, ip_hash: sha256(`${ip}:${process.env.IP_HASH_SALT ?? 'portfolio'}`), user_agent: (req.headers.get('user-agent') ?? '').slice(0, 400) })
  } catch (e) {
    console.error('saving message failed', e)
    return json(500, { error: 'Could not send your message. Please try again.' })
  }

  // Email notification never fails the submission: the message is already saved.
  const to = await notificationRecipient().catch(() => null)
  if (to) {
    const sent = await sendMail(notificationMail({ name, email, subject, message }, to))
    if (!sent.ok) console.error('notification email failed:', sent.error)
  }
  return json(200, { ok: true })
}
