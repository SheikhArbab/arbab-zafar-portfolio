'use client'

/*
 * Admin data client. Keeps the query style the admin pages were written in
 * (from(table).select().eq().order().single() …) but runs every query through the site's own
 * API (/api/admin/db), which checks the two-step-verified session and stores data in Netlify Blobs.
 */

type Row = Record<string, unknown>
type Filter = { col: string; op: 'eq' | 'in' | 'gte'; value: unknown }
export interface DbError {
  code: string
  message: string
  details?: string
}
interface Result<T = unknown> {
  data: T
  error: DbError | null
  count: number | null
}

class QueryBuilder<T = unknown> implements PromiseLike<Result<T>> {
  private action: 'select' | 'insert' | 'update' | 'upsert' | 'delete' | null = null
  private filters: Filter[] = []
  private orderBy?: { col: string; ascending: boolean }
  private max?: number
  private head = false
  private values?: Row | Row[]
  private mode: 'many' | 'single' | 'maybe' = 'many'

  constructor(private table: string) {}

  select(_columns = '*', opts?: { count?: 'exact'; head?: boolean }) {
    if (!this.action) this.action = 'select'
    if (opts?.head) this.head = true
    return this
  }
  insert(values: Row | Row[]) {
    this.action = 'insert'
    this.values = values
    return this
  }
  update(values: Row) {
    this.action = 'update'
    this.values = values
    return this
  }
  upsert(values: Row) {
    this.action = 'upsert'
    this.values = values
    return this
  }
  delete() {
    this.action = 'delete'
    return this
  }
  eq(col: string, value: unknown) {
    this.filters.push({ col, op: 'eq', value })
    return this
  }
  in(col: string, value: unknown[]) {
    this.filters.push({ col, op: 'in', value })
    return this
  }
  gte(col: string, value: unknown) {
    this.filters.push({ col, op: 'gte', value })
    return this
  }
  order(col: string, opts?: { ascending?: boolean }) {
    this.orderBy = { col, ascending: opts?.ascending ?? true }
    return this
  }
  limit(n: number) {
    this.max = n
    return this
  }
  single() {
    this.mode = 'single'
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return this as unknown as QueryBuilder<any>
  }
  maybeSingle() {
    this.mode = 'maybe'
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return this as unknown as QueryBuilder<any>
  }

  private async run(): Promise<Result<T>> {
    try {
      const res = await fetch('/api/admin/db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ table: this.table, action: this.action ?? 'select', filters: this.filters, order: this.orderBy, limit: this.max, head: this.head, values: this.values }),
      })
      const body = (await res.json()) as Result<unknown>
      if (res.status === 401) window.dispatchEvent(new Event('admin-auth-expired'))
      if (body.error) return { data: null as T, error: body.error, count: null }
      const rows = (Array.isArray(body.data) ? body.data : body.data == null ? [] : [body.data]) as Row[]
      if (this.mode === 'single') {
        return rows.length === 1
          ? { data: rows[0] as T, error: null, count: body.count }
          : { data: null as T, error: { code: 'PGRST116', message: rows.length ? 'More than one row returned' : 'No row returned' }, count: body.count }
      }
      if (this.mode === 'maybe') return { data: (rows[0] ?? null) as T, error: null, count: body.count }
      return { data: (this.head ? null : rows) as T, error: null, count: body.count }
    } catch (e) {
      return { data: null as T, error: { code: 'NETWORK', message: e instanceof Error ? e.message : 'Network error' }, count: null }
    }
  }

  then<A = Result<T>, B = never>(onfulfilled?: ((value: Result<T>) => A | PromiseLike<A>) | null, onrejected?: ((reason: unknown) => B | PromiseLike<B>) | null) {
    return this.run().then(onfulfilled, onrejected)
  }
}

export const supabase = {
  // Rows are untyped JSON (like supabase-js without generated types); pages cast them to their types.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  from: <T = any>(table: string) => new QueryBuilder<T>(table),
}

export const isSupabaseConfigured = true
export const requireSupabase = () => supabase
