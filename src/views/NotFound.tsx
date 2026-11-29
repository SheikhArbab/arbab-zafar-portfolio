'use client'


import { useLocation } from '@/lib/nav'

import { LinkButton } from '@/components/ui/Button'
import { useLocalePath, useT } from '@/i18n'

export default function NotFound() {
  const { pathname } = useLocation()
  const t = useT()
  const lp = useLocalePath()
  return (
    <main id="main" className="bg-grid mask-radial flex min-h-[80vh] items-center justify-center px-5 pt-24">
      <div className="text-center font-mono">
        <h1 className="text-7xl font-semibold text-white md:text-9xl">
          404<span className="sr-only">{t.notFound.srTitle}</span>
        </h1>
        <p className="mt-4 text-accent">$ cd {pathname}</p>
        <p className="mt-1 text-muted">{t.notFound.missing}</p>
        <LinkButton to={lp('/')} className="mt-10">
          {t.notFound.home}
        </LinkButton>
      </div>
    </main>
  )
}
