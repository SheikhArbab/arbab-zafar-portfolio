import type { ReactNode } from 'react'
import { SiteShell } from '@/app/_site/shell'

export default function Layout({ children }: { children: ReactNode }) {
  return <SiteShell locale="en">{children}</SiteShell>
}
