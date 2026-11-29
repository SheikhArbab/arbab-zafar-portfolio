import { en, type Dict } from './en'
import { de } from './de'
import { applyOverrides, type UiOverrides } from './overrides'
import type { Locale } from './paths'

export * from './paths'

const DICTS: Record<Locale, Dict> = { en, de }

export type UiText = Partial<Record<Locale, UiOverrides>>

/** Built-in interface text (no admin overrides): for places outside the app's data, e.g. error screens. */
export function dict(locale: Locale): Dict {
  return DICTS[locale]
}

/** Interface text with the admin's overrides (site_settings.ui_text) applied. Safe on the server. */
export function dictFor(data: { settings: { ui_text?: UiText | null } }, locale: Locale): Dict {
  return applyOverrides(DICTS[locale], data.settings.ui_text?.[locale])
}

export const intlLocale = (l: Locale) => (l === 'de' ? 'de-DE' : 'en-GB')
export type { Dict }
