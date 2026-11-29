import { requireAdmin } from '@/server/auth'
import { json, originAllowed } from '@/server/http'
import { store } from '@/server/store'
import { slugify } from '@/lib/utils'

const IMAGE = ['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif', 'image/svg+xml']
const DOCS = ['application/pdf']

/** Stores an uploaded image/PDF in the files store; it is served from /media/<key>. */
export async function POST(req: Request) {
  if (!originAllowed(req)) return json(403, { error: 'Forbidden origin' })
  if (!(await requireAdmin())) return json(401, { error: 'Two-step verification required' })
  const form = await req.formData().catch(() => null)
  const file = form?.get('file')
  const bucket = String(form?.get('bucket') ?? 'media') === 'documents' ? 'documents' : 'media'
  const folder = String(form?.get('folder') ?? 'uploads').replace(/[^a-z0-9/_-]/gi, '').slice(0, 60) || 'uploads'
  if (!(file instanceof File)) return json(400, { error: 'No file' })
  const allowed = bucket === 'documents' ? [...DOCS, ...IMAGE] : IMAGE
  const max = bucket === 'documents' ? 10 * 1024 * 1024 : 5 * 1024 * 1024
  if (!allowed.includes(file.type)) return json(400, { error: `Unsupported file type (${file.type || 'unknown'}).` })
  if (file.size > max) return json(400, { error: `File is too large (max ${max / 1024 / 1024} MB).` })
  const dot = file.name.lastIndexOf('.')
  const ext = dot > -1 ? file.name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, '') : 'bin'
  const base = slugify(dot > -1 ? file.name.slice(0, dot) : file.name) || 'file'
  const key = `${bucket}/${folder}/${Date.now().toString(36)}-${base}.${ext}`
  await store('files').setFile(key, await file.arrayBuffer(), { type: file.type, name: file.name.slice(0, 200), size: String(file.size) })
  return json(200, { path: key, url: `/media/${key}` })
}
