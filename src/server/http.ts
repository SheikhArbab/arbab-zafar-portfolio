import 'server-only'
import { createHash } from 'node:crypto'

export function json(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers } })
}

/** Same-site requests only: production URL, deploy previews, SITE_URL, ALLOWED_ORIGINS, local dev. */
export function originAllowed(req: Request) {
  const origin = req.headers.get('origin')
  if (!origin) return req.method === 'GET' || req.method === 'HEAD'
  let host: string
  try {
    host = new URL(origin).host
  } catch {
    return false
  }
  if (host === new URL(req.url).host) return true
  const allowed = [process.env.URL, process.env.DEPLOY_PRIME_URL, process.env.DEPLOY_URL, process.env.SITE_URL, ...(process.env.ALLOWED_ORIGINS ?? '').split(',')]
    .filter(Boolean)
    .map((u) => {
      try {
        return new URL(u!.trim()).host
      } catch {
        return ''
      }
    })
  return allowed.includes(host) || /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
}

export const clientIp = (req: Request) => req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'

export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex')

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

export async function readJson<T>(req: Request, maxBytes = 200_000): Promise<T | null> {
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) return null
  const raw = await req.text()
  if (raw.length > maxBytes) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}
