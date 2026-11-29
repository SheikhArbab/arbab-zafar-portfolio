import 'server-only'
import { revalidatePath, revalidateTag, unstable_cache } from 'next/cache'
import { defaultData, defaultEducation, defaultProjects } from '@/content/defaults'
import { publicView } from '@/data/merge'
import type { PortfolioData } from '@/types/content'
import { store, usingNetlifyBlobs } from './store'

/** Everything editable in the admin, drafts and hidden rows included. Stored as one JSON document. */
export type ContentDoc = PortfolioData & { updated_at?: string }

const KEY = 'portfolio'

/** Initial content for a fresh site (the same content the old seed.sql created). */
export function seedDoc(): ContentDoc {
  return {
    ...structuredClone(defaultData),
    projects: structuredClone(defaultProjects),
    education: structuredClone(defaultEducation),
  }
}

export async function readContent(): Promise<{ doc: ContentDoc; etag: string | null }> {
  const r = await store('content').getJSON<ContentDoc>(KEY)
  return r ? { doc: r.value, etag: r.etag } : { doc: seedDoc(), etag: null }
}

/**
 * Applies `change` to the stored document with optimistic concurrency (retries if another save
 * landed in between), then refreshes every cached page.
 */
export async function updateContent<T>(change: (doc: ContentDoc) => T): Promise<T> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const { doc, etag } = await readContent()
    const result = change(doc)
    doc.updated_at = new Date().toISOString()
    const ok = await store('content').setJSON(KEY, doc, etag ? { ifMatch: etag } : { ifNew: true })
    if (ok) {
      refreshSite()
      return result
    }
  }
  throw new Error('Could not save: the content changed several times while saving. Please try again.')
}

/** Makes visitors see the latest content right away (no rebuild needed). */
export function refreshSite() {
  try {
    revalidateTag('portfolio', { expire: 0 })
    revalidatePath('/', 'layout')
  } catch {
    // outside a request (e.g. scripts): nothing cached to refresh
  }
}

/**
 * Public, visitor-safe content. Cached and refreshed on every admin save; also re-read at most every
 * 60 s, so pages built without access to Netlify Blobs (default content) correct themselves.
 */
export const getPortfolio = unstable_cache(
  async (): Promise<PortfolioData> => {
    if (process.env.NEXT_PHASE === 'phase-production-build' && process.env.NETLIFY && !usingNetlifyBlobs()) {
      console.warn('[content] Netlify Blobs not available during this build: prerendering default content; pages refresh from Blobs at runtime.')
    }
    return publicView((await readContent()).doc)
  },
  ['portfolio-public'],
  { tags: ['portfolio'], revalidate: 60 },
)
