import 'server-only'
import { createHash } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { getStore } from '@netlify/blobs'

/**
 * Key-value storage for everything the site keeps: content, messages, uploaded files, admin auth.
 *  - On Netlify: Netlify Blobs (site-wide stores, strong consistency).
 *  - Locally (dev, tests, `next build` without Netlify): files under .data/<store>/ .
 */

export type StoreName = 'content' | 'files' | 'messages' | 'auth' | 'limits'
type Meta = Record<string, string>

export interface KV {
  getJSON<T>(key: string): Promise<{ value: T; etag: string } | null>
  /** Writes JSON. With `ifMatch`, fails (returns false) if the stored value changed meanwhile. */
  setJSON(key: string, value: unknown, opts?: { ifMatch?: string; ifNew?: boolean }): Promise<boolean>
  getFile(key: string): Promise<{ data: ArrayBuffer; meta: Meta } | null>
  setFile(key: string, data: ArrayBuffer, meta: Meta): Promise<void>
  delete(key: string): Promise<void>
  list(prefix?: string): Promise<string[]>
}

const PREFIX = 'portfolio-'

/** Netlify provides the Blobs context to functions at runtime; builds may not get it. */
function netlifyAvailable() {
  return Boolean(process.env.NETLIFY_BLOBS_CONTEXT || (globalThis as { netlifyBlobsContext?: unknown }).netlifyBlobsContext)
}

/**
 * fetch for Netlify Blobs. Next.js patches global fetch and splits response bodies for its cache;
 * the Blobs client discards "not found" answers with body.cancel(), which then never settles and the
 * request hangs. So: use Next's original fetch, and give 404s an already-consumed empty body.
 */
const blobsFetch: typeof fetch = async (input, init) => {
  const f = globalThis.fetch as typeof fetch & { _nextOriginalFetch?: typeof fetch }
  const res = await (f._nextOriginalFetch ?? f)(input, { ...init, cache: 'no-store' })
  if (res.status === 404 && res.body) {
    await res.arrayBuffer().catch(() => undefined)
    return new Response(null, { status: 404, statusText: res.statusText, headers: res.headers })
  }
  return res
}

function netlifyStore(name: StoreName): KV {
  const s = getStore({ name: PREFIX + name, consistency: 'strong', fetch: blobsFetch })
  return {
    async getJSON<T>(key: string) {
      const r = await s.getWithMetadata(key, { type: 'json' })
      return r ? { value: r.data as T, etag: r.etag ?? '' } : null
    },
    async setJSON(key, value, opts) {
      const res = await s.setJSON(key, value, opts?.ifMatch ? { onlyIfMatch: opts.ifMatch } : opts?.ifNew ? { onlyIfNew: true } : undefined)
      return res?.modified !== false
    },
    async getFile(key) {
      const r = await s.getWithMetadata(key, { type: 'arrayBuffer' })
      return r ? { data: r.data, meta: (r.metadata ?? {}) as Meta } : null
    },
    async setFile(key, data, meta) {
      await s.set(key, data, { metadata: meta })
    },
    async delete(key) {
      await s.delete(key)
    },
    async list(prefix) {
      const { blobs } = await s.list(prefix ? { prefix } : undefined)
      return blobs.map((b) => b.key)
    },
  }
}

const ROOT = path.join(process.cwd(), '.data')
const enc = (key: string) => encodeURIComponent(key)
const dec = (file: string) => decodeURIComponent(file)

function localStore(name: StoreName): KV {
  const dir = path.join(ROOT, name)
  const file = (key: string) => path.join(dir, enc(key))
  const etagOf = (buf: Buffer) => `${buf.length}-${createHash('sha1').update(buf).digest('hex').slice(0, 16)}`
  const ensure = () => fs.mkdir(dir, { recursive: true })
  return {
    async getJSON<T>(key: string) {
      try {
        const buf = await fs.readFile(file(key))
        return { value: JSON.parse(buf.toString('utf8')) as T, etag: etagOf(buf) }
      } catch {
        return null
      }
    },
    async setJSON(key, value, opts) {
      await ensure()
      if (opts?.ifMatch || opts?.ifNew) {
        const current = await fs.readFile(file(key)).catch(() => null)
        if (opts.ifNew && current) return false
        if (opts.ifMatch && (!current || etagOf(current) !== opts.ifMatch)) return false
      }
      await fs.writeFile(file(key), JSON.stringify(value))
      return true
    },
    async getFile(key) {
      try {
        const [data, meta] = await Promise.all([fs.readFile(file(key)), fs.readFile(file(key) + '.meta').catch(() => Buffer.from('{}'))])
        return { data: data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer, meta: JSON.parse(meta.toString('utf8')) }
      } catch {
        return null
      }
    },
    async setFile(key, data, meta) {
      await ensure()
      await fs.writeFile(file(key), Buffer.from(data))
      await fs.writeFile(file(key) + '.meta', JSON.stringify(meta))
    },
    async delete(key) {
      await Promise.all([fs.rm(file(key), { force: true }), fs.rm(file(key) + '.meta', { force: true })])
    },
    async list(prefix = '') {
      const names = await fs.readdir(dir).catch(() => [] as string[])
      return names.filter((n) => !n.endsWith('.meta')).map(dec).filter((k) => k.startsWith(prefix))
    },
  }
}

const cache = new Map<StoreName, KV>()

export function store(name: StoreName): KV {
  let s = cache.get(name)
  if (!s) {
    s = netlifyAvailable() ? netlifyStore(name) : localStore(name)
    cache.set(name, s)
  }
  return s
}

/** True when the site runs on Netlify (real Blobs), false for local file storage. */
export const usingNetlifyBlobs = netlifyAvailable
