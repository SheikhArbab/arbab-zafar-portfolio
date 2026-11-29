/** Refreshes every cached page (admin saves already do this; kept for the Overview button). */
export async function triggerRebuild() {
  const res = await fetch('/api/admin/revalidate', { method: 'POST' })
  const body = (await res.json().catch(() => ({}))) as { error?: string }
  if (!res.ok) throw new Error(body.error || `Refresh failed (${res.status})`)
}
