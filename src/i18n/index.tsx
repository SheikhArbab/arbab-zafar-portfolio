'use client'

import { createContext, useContext } from 'react'
import { usePathname } from 'next/navigation'
import { dict, type UiText } from './dict'
import { applyOverrides } from './overrides'
import { localeFromPath, localizePath, type Locale } from './paths'

export * from './dict'

/** Admin overrides for the interface text; provided by PortfolioProvider. */
export const UiTextContext = createContext<UiText | null>(null)

export function useLocale(): Locale {
  return localeFromPath(usePathname() ?? '/')
}

/** UI strings for the current page's language, including the admin's edits. */
export function useT() {
  const locale = useLocale()
  return applyOverrides(dict(locale), useContext(UiTextContext)?.[locale])
}

/** Prefix an app path with the current language. */
export function useLocalePath() {
  const locale = useLocale()
  return (path: string) => localizePath(path, locale)
}
