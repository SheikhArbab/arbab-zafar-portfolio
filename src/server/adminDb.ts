import 'server-only'
import { randomUUID } from 'node:crypto'
import { defaultData } from '@/content/defaults'
import type { ContactMessage, PrivateSettings, Project, ProjectImage } from '@/types/content'
import { readContent, updateContent, type ContentDoc } from './content'
import { store } from './store'

/**
 * A small, whitelisted query API for the admin (the shape the admin pages already use).
 * Content tables live in the content document, messages in their own store.
 */

type Row = Record<string, unknown>
export type Filter = { col: string; op: 'eq' | 'in' | 'gte'; value: unknown }
export interface Query {
  table: string
  action: 'select' | 'insert' | 'update' | 'upsert' | 'delete'
  filters?: Filter[]
  order?: { col: string; ascending: boolean }
  limit?: number
  head?: boolean
  values?: Row | Row[]
}
export interface DbError {
  code: string
  message: string
  details?: string
}
export type QueryResult = { data: unknown; error: DbError | null; count: number | null }

const COLLECTIONS = {
  experiences: 'experiences',
  skill_categories: 'categories',
  skills: 'skills',
  projects: 'projects',
  education: 'education',
  documents: 'documents',
} as const satisfies Record<string, keyof ContentDoc>
type Collection = keyof typeof COLLECTIONS

/** Allowed columns per table (anything else in a payload is dropped). */
const COLUMNS: Record<string, string[]> = {
  experiences: [
    'title',
    'company',
    'employment_type',
    'location',
    'start_date',
    'end_date',
    'is_current',
    'description',
    'responsibilities',
    'technologies',
    'achievements',
    'logo_url',
    'sort_order',
    'is_visible',
    'translations',
  ],
  skill_categories: ['name', 'slug', 'description', 'sort_order', 'is_visible', 'translations'],
  skills: ['name', 'category_id', 'icon', 'icon_url', 'proficiency', 'proficiency_label', 'is_featured', 'is_visible', 'sort_order'],
  projects: [
    'title',
    'slug',
    'short_description',
    'description',
    'thumbnail_url',
    'technologies',
    'category',
    'live_url',
    'repo_url',
    'is_featured',
    'status',
    'started_on',
    'completed_on',
    'role',
    'challenges',
    'solutions',
    'key_features',
    'outcome',
    'sort_order',
    'is_published',
    'seo_title',
    'seo_description',
    'translations',
  ],
  project_images: ['project_id', 'url', 'alt', 'sort_order'],
  education: ['kind', 'title', 'institution', 'date_label', 'description', 'certificate_url', 'credential_url', 'sort_order', 'is_visible', 'translations'],
  documents: ['kind', 'title', 'file_path', 'file_url', 'file_name', 'file_size', 'is_visible', 'translations'],
  contact_messages: ['status'],
  profile: Object.keys(defaultData.profile).filter((k) => k !== 'id'),
  site_settings: Object.keys(defaultData.settings)
    .filter((k) => k !== 'id')
    .concat(['ui_text']),
  private_settings: ['notify_email', 'notify_enabled'],
}

const UNIQUE: Partial<Record<string, string>> = { projects: 'slug', skill_categories: 'slug' }

/** Thrown inside a save to cancel it without writing anything. */
class QueryAbort extends Error {
  constructor(public result: QueryResult) {
    super(result.error?.message)
  }
}
async function guarded(run: () => Promise<QueryResult>): Promise<QueryResult> {
  try {
    return await run()
  } catch (e) {
    if (e instanceof QueryAbort) return e.result
    throw e
  }
}

const err = (code: string, message: string, details?: string): QueryResult => ({ data: null, error: { code, message, details }, count: null })
const ok = (data: unknown, count: number | null = null): QueryResult => ({ data, error: null, count })

function pick(table: string, values: Row): Row {
  const allowed = COLUMNS[table] ?? []
  return Object.fromEntries(Object.entries(values).filter(([k]) => allowed.includes(k)))
}

function matches(row: Row, filters: Filter[] = []) {
  return filters.every((f) => {
    const v = row[f.col]
    if (f.op === 'eq') return v === f.value || String(v) === String(f.value)
    if (f.op === 'in') return Array.isArray(f.value) && f.value.some((x) => x === v)
    if (f.op === 'gte') return String(v ?? '') >= String(f.value)
    return false
  })
}

function shape(rows: Row[], q: Query): QueryResult {
  let out = rows.filter((r) => matches(r, q.filters))
  if (q.order) {
    const { col, ascending } = q.order
    out = [...out].sort((a, b) => {
      const x = a[col] as string | number
      const y = b[col] as string | number
      return (x < y ? -1 : x > y ? 1 : 0) * (ascending ? 1 : -1)
    })
  }
  const count = out.length
  if (q.limit) out = out.slice(0, q.limit)
  return ok(q.head ? null : out, count)
}

/* ── messages (one blob each) ─────────────────────────────────────────────── */

export async function listMessages(): Promise<ContactMessage[]> {
  const s = store('messages')
  const keys = await s.list()
  const rows = await Promise.all(keys.map(async (k) => (await s.getJSON<ContactMessage & { key?: string }>(k))?.value))
  return rows
    .filter(Boolean)
    .map((m) => m as ContactMessage)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
}

export async function addMessage(m: Omit<ContactMessage, 'id' | 'status' | 'created_at'> & { ip_hash: string; user_agent: string }) {
  const created_at = new Date().toISOString()
  const id = randomUUID()
  await store('messages').setJSON(`${created_at}_${id}`, { ...m, id, status: 'unread', created_at })
}

async function messageKey(id: string) {
  const keys = await store('messages').list()
  return keys.find((k) => k.endsWith(`_${id}`)) ?? null
}

async function messagesQuery(q: Query): Promise<QueryResult> {
  if (q.action === 'select') return shape((await listMessages()) as unknown as Row[], q)
  const idFilter = q.filters?.find((f) => f.col === 'id' && f.op === 'eq')
  if (!idFilter) return err('42501', 'Messages can only be changed one at a time')
  const key = await messageKey(String(idFilter.value))
  if (!key) return ok([])
  const s = store('messages')
  if (q.action === 'delete') {
    await s.delete(key)
    return ok([])
  }
  if (q.action === 'update') {
    const cur = await s.getJSON<ContactMessage>(key)
    if (!cur) return ok([])
    const patch = pick('contact_messages', (q.values as Row) ?? {})
    if (patch.status && !['unread', 'read', 'archived'].includes(String(patch.status))) return err('23514', 'Invalid status')
    const next = { ...cur.value, ...patch }
    await s.setJSON(key, next)
    return ok([next])
  }
  return err('42501', 'Not allowed')
}

/* ── private settings (notification email) ───────────────────────────────── */

const PRIVATE_KEY = 'private-settings'
export async function readPrivateSettings(): Promise<PrivateSettings> {
  const r = await store('auth').getJSON<PrivateSettings>(PRIVATE_KEY)
  return { id: 1, notify_email: '', notify_enabled: true, ...(r?.value ?? {}) }
}

/* ── main entry ────────────────────────────────────────────────────────────── */

export async function runQuery(q: Query): Promise<QueryResult> {
  const now = new Date().toISOString()

  if (q.table === 'contact_messages') return messagesQuery(q)

  if (q.table === 'private_settings') {
    if (q.action === 'select') return shape([(await readPrivateSettings()) as unknown as Row], q)
    if (q.action === 'upsert' || q.action === 'update') {
      const next = { ...(await readPrivateSettings()), ...pick('private_settings', (q.values as Row) ?? {}), id: 1, updated_at: now }
      await store('auth').setJSON(PRIVATE_KEY, next)
      return ok([next])
    }
    return err('42501', 'Not allowed')
  }

  if (q.table === 'profile' || q.table === 'site_settings') {
    const key = q.table === 'profile' ? 'profile' : 'settings'
    if (q.action === 'select') return shape([(await readContent()).doc[key] as unknown as Row], q)
    if (q.action === 'upsert' || q.action === 'update') {
      const saved = await updateContent((doc) => {
        const next = { ...(doc[key] as unknown as Row), ...pick(q.table, (q.values as Row) ?? {}), id: 1, updated_at: now }
        ;(doc as unknown as Row)[key] = next
        return next
      })
      return ok([saved])
    }
    return err('42501', 'Not allowed')
  }

  if (q.table === 'project_images') {
    if (q.action === 'select') {
      const { doc } = await readContent()
      return shape(
        doc.projects.flatMap((p) => (p.project_images ?? []) as unknown as Row[]),
        q,
      )
    }
    return guarded(() =>
      updateContent((doc) => {
        if (q.action === 'insert') {
          const rows = (Array.isArray(q.values) ? q.values : [q.values ?? {}]).map(
            (v) => ({ ...pick('project_images', v), id: randomUUID() }) as unknown as ProjectImage,
          )
          for (const img of rows) {
            const p = doc.projects.find((x) => x.id === img.project_id)
            if (!p) throw new QueryAbort(err('23503', 'Project not found'))
            p.project_images = [...(p.project_images ?? []), { ...img, alt: img.alt ?? '', sort_order: img.sort_order ?? 0 }]
          }
          return ok(rows)
        }
        const changed: Row[] = []
        for (const p of doc.projects) {
          const imgs = (p.project_images ?? []) as unknown as Row[]
          if (q.action === 'delete') {
            p.project_images = imgs.filter((i) => !matches(i, q.filters)) as unknown as ProjectImage[]
          } else if (q.action === 'update') {
            for (const i of imgs) if (matches(i, q.filters)) changed.push(Object.assign(i, pick('project_images', (q.values as Row) ?? {})))
          }
        }
        return ok(changed)
      }),
    )
  }

  if (q.table in COLLECTIONS) {
    const table = q.table as Collection
    const key = COLLECTIONS[table]
    if (q.action === 'select') return shape((await readContent()).doc[key] as unknown as Row[], q)
    return guarded(() =>
      updateContent((doc) => {
        const rows = doc[key] as unknown as Row[]
        const unique = UNIQUE[table]
        const clash = (candidate: Row, selfId?: unknown) =>
          unique && candidate[unique] !== undefined && rows.some((r) => r.id !== selfId && r[unique] === candidate[unique])
        if (q.action === 'insert') {
          const added = (Array.isArray(q.values) ? q.values : [q.values ?? {}]).map((v) => ({
            ...pick(table, v),
            id: randomUUID(),
            ...(table === 'projects' ? { project_images: [] } : {}),
            created_at: now,
            updated_at: now,
          }))
          for (const r of added)
            if (clash(r))
              throw new QueryAbort(
                err('23505', `duplicate key value violates unique constraint "${table}_${unique}_key"`, `Key (${unique})=(${(r as Row)[unique as string]}) already exists.`),
              )
          rows.push(...added)
          return ok(added)
        }
        if (q.action === 'update') {
          const patch = pick(table, (q.values as Row) ?? {})
          const targets = rows.filter((r) => matches(r, q.filters))
          for (const r of targets)
            if (clash({ ...r, ...patch }, r.id))
              throw new QueryAbort(
                err('23505', `duplicate key value violates unique constraint "${table}_${unique}_key"`, `Key (${unique})=(${patch[unique!]}) already exists.`),
              )
          for (const r of targets) Object.assign(r, patch, { updated_at: now })
          return ok(targets)
        }
        if (q.action === 'delete') {
          const keep = rows.filter((r) => !matches(r, q.filters))
          const removed = rows.length - keep.length
          ;(doc as unknown as Row)[key] = keep
          // Skills pointing at a deleted category become uncategorised (like ON DELETE SET NULL).
          if (table === 'skill_categories') for (const s of doc.skills) if (!keep.some((c) => c.id === s.category_id)) s.category_id = null
          return ok([], removed)
        }
        throw new QueryAbort(err('42501', 'Not allowed'))
      }),
    )
  }

  return err('42P01', `Unknown table: ${q.table}`)
}

export type { Project }
