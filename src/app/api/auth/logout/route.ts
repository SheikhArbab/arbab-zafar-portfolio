import { draftMode } from 'next/headers'
import { endSession } from '@/server/auth'
import { json, originAllowed } from '@/server/http'

export async function POST(req: Request) {
  if (!originAllowed(req)) return json(403, { error: 'Forbidden origin' })
  await endSession()
  ;(await draftMode()).disable()
  return json(200, { ok: true })
}
