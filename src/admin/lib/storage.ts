export type Bucket = 'media' | 'documents'

export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif', 'image/svg+xml']
export const DOC_TYPES = ['application/pdf']
export const MAX_IMAGE = 5 * 1024 * 1024
export const MAX_DOC = 10 * 1024 * 1024

export function validateFile(file: File, kind: 'image' | 'pdf' | 'any') {
  const types = kind === 'image' ? IMAGE_TYPES : kind === 'pdf' ? DOC_TYPES : [...IMAGE_TYPES, ...DOC_TYPES]
  const max = kind === 'image' ? MAX_IMAGE : MAX_DOC
  if (!types.includes(file.type)) return `Unsupported file type (${file.type || 'unknown'}).`
  if (file.size > max) return `File is too large (max ${Math.round(max / 1024 / 1024)} MB).`
  return null
}

/** Uploads to the site's file store; returns the key and the /media/... URL it is served from. */
export async function uploadFile(bucket: Bucket, folder: string, file: File) {
  const form = new FormData()
  form.set('file', file)
  form.set('bucket', bucket)
  form.set('folder', folder) // sanitised on the server
  const res = await fetch('/api/admin/upload', { method: 'POST', body: form })
  const body = (await res.json().catch(() => ({}))) as { path?: string; url?: string; error?: string }
  if (!res.ok || !body.url) throw new Error(body.error || `Upload failed (${res.status})`)
  return { path: body.path!, url: body.url }
}

/** Key of an uploaded file from its URL (null for external URLs). */
export function pathFromPublicUrl(url: string | null | undefined, _bucket?: Bucket) {
  if (!url) return null
  const i = url.indexOf('/media/')
  return i === -1 ? null : decodeURIComponent(url.slice(i + 7).split('?')[0])
}

export async function removeFile(_bucket: Bucket, pathOrUrl: string | null | undefined) {
  if (!pathOrUrl || (!pathOrUrl.includes('/media/') && !/^(media|documents)\//.test(pathOrUrl))) return
  const res = await fetch('/api/admin/files', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: pathOrUrl }) })
  if (!res.ok) console.warn('[storage] remove failed', res.status)
}
