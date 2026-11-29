import { requireAdmin } from '@/server/auth'
import { json, originAllowed, readJson } from '@/server/http'
import { store } from '@/server/store'

/** Deletes an uploaded file (by its /media/... URL or key). */
export async function DELETE(req: Request) {
  if (!originAllowed(req)) return json(403, { error: 'Forbidden origin' })
  if (!(await requireAdmin())) return json(401, { error: 'Two-step verification required' })
  const body = await readJson<{ url?: string }>(req, 2000)
  const raw = body?.url ?? ''
  const key = decodeURIComponent((raw.includes('/media/') ? raw.slice(raw.indexOf('/media/') + 7) : raw).split('?')[0])
  if (!/^(media|documents)\//.test(key)) return json(400, { error: 'Not an uploaded file' })
  await store('files').delete(key)
  return json(200, { ok: true })
}
