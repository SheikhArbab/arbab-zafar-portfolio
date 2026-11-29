import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '@fontsource-variable/geist'
import '@fontsource-variable/jetbrains-mono'
import '@/index.css'
import { AdminProviders } from '@/admin/AdminShell'

export const metadata: Metadata = { title: 'Admin · Portfolio', robots: { index: false, follow: false }, icons: { icon: '/favicon.svg' } }

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AdminProviders>{children}</AdminProviders>
      </body>
    </html>
  )
}
