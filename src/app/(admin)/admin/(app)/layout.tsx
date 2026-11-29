'use client'

import type { ReactNode } from 'react'
import { Protected } from '@/admin/AdminShell'

export default function AdminAppLayout({ children }: { children: ReactNode }) {
  return <Protected>{children}</Protected>
}
