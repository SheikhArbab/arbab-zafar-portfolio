import type { ReactNode } from 'react'
import { SiteShell } from '@/app/_site/shell'

// Pages refresh instantly on admin saves; this is the safety net (re-render at most every minute).
export const revalidate = 60

export default function Layout({ children }: { children: ReactNode }) {
  return <SiteShell locale="en">{children}</SiteShell>
}
