import { store } from '@/server/store'

const TYPES: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif', gif: 'image/gif', svg: 'image/svg+xml', pdf: 'application/pdf' }

/** Serves uploaded files. Keys are unique per upload, so responses can be cached forever. */
export async function GET(_req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.map(decodeURIComponent).join('/')
  if (!/^(media|documents)\//.test(key)) return new Response('Not found', { status: 404 })
  const file = await store('files').getFile(key)
  if (!file) return new Response('Not found', { status: 404 })
  const type = file.meta.type || TYPES[key.split('.').pop()?.toLowerCase() ?? ''] || 'application/octet-stream'
  return new Response(file.data, {
    headers: {
      'Content-Type': type,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      // Uploaded SVG/PDF can never run scripts in the site's origin.
      'Content-Security-Policy': "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox",
      ...(type === 'application/pdf' ? { 'Content-Disposition': `inline; filename="${(file.meta.name || 'document.pdf').replace(/"/g, '')}"` } : {}),
    },
  })
}
