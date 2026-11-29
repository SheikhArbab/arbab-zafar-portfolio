import { readAdmin, removeFactor, requireAdmin, verifiedFactors } from '@/server/auth'
import { json, originAllowed } from '@/server/http'

export async function GET() {
  if (!(await requireAdmin())) return json(401, { error: 'Two-step verification required' })
  const r = await readAdmin()
  return json(200, { factors: r ? verifiedFactors(r.admin).map(({ id, name, created_at }) => ({ id, friendly_name: name, created_at, status: 'verified' })) : [] })
}

export async function DELETE(req: Request) {
  if (!originAllowed(req)) return json(403, { error: 'Forbidden origin' })
  if (!(await requireAdmin())) return json(401, { error: 'Two-step verification required' })
  const id = new URL(req.url).searchParams.get('id') ?? ''
  const problem = await removeFactor(id)
  return problem ? json(400, { error: problem }) : json(200, { ok: true })
}
