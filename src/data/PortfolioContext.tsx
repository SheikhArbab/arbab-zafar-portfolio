'use client'

import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import type { PortfolioData } from '@/types/content'
import { UiTextContext, useLocale } from '@/i18n'
import { localizeData } from '@/i18n/localize'

interface PortfolioState {
  data: PortfolioData
  ready: boolean
  error: string | null
  refresh: () => Promise<void>
}

const PortfolioCtx = createContext<PortfolioState | null>(null)

/** Content rendered on the server (cached until the admin saves), shared with client components. */
export function PortfolioProvider({ initialData, children }: { initialData: PortfolioData; children: ReactNode }) {
  const router = useRouter()
  const locale = useLocale()
  // Every consumer receives data in the page's language (German overlays English, field by field).
  const localized = useMemo(() => localizeData(initialData, locale), [initialData, locale])
  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])
  const value = useMemo(
    () => ({
      data: localized,
      ready: true,
      error: null,
      refresh: async () => router.refresh(),
    }),
    [localized, router],
  )
  return (
    <PortfolioCtx.Provider value={value}>
      <UiTextContext.Provider value={initialData.settings.ui_text ?? null}>{children}</UiTextContext.Provider>
    </PortfolioCtx.Provider>
  )
}

export function usePortfolio() {
  const ctx = useContext(PortfolioCtx)
  if (!ctx) throw new Error('usePortfolio must be used inside <PortfolioProvider>')
  return ctx
}
