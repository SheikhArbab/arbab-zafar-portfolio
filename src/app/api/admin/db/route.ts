import { runQuery, type Query } from '@/server/adminDb'
import { requireAdmin } from '@/server/auth'
import { json, originAllowed, readJson } from '@/server/http'

/** The admin's data API. Requires a session that passed two-step login. */
export async function POST(req: Request) {
  if (!originAllowed(req)) return json(403, { error: 'Forbidden origin' })
  if (!(await requireAdmin())) return json(401, { data: null, error: { code: '42501', message: 'Two-step verification required' }, count: null })
  const q = await readJson<Query>(req, 1_000_000)
  if (!q || typeof q.table !== 'string' || !['select', 'insert', 'update', 'upsert', 'delete'].includes(q.action)) {
    return json(400, { data: null, error: { code: '22000', message: 'Invalid query' }, count: null })
  }
  try {
    return json(200, await runQuery(q))
  } catch (e) {
    console.error('[admin/db]', e)
    return json(500, { data: null, error: { code: 'XX000', message: e instanceof Error ? e.message : 'Server error' }, count: null })
  }
}
