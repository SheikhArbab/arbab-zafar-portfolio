import { requireAdmin } from '@/server/auth'
import { refreshSite } from '@/server/content'
import { json, originAllowed } from '@/server/http'

/** Drops every cached page so the next visit renders fresh (saves already do this automatically). */
export async function POST(req: Request) {
  if (!originAllowed(req)) return json(403, { error: 'Forbidden origin' })
  if (!(await requireAdmin())) return json(401, { error: 'Two-step verification required' })
  refreshSite()
  return json(200, { ok: true })
}
