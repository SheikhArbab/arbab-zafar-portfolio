import type { Metadata } from 'next'
import type { HeadData } from './head'

const OG_LOCALE = { en: 'en_GB', de: 'de_DE' } as const

/** Next.js metadata from the portfolio's head data (title, description, hreflang, Open Graph, …). */
export function toMetadata(h: HeadData): Metadata {
  const languages = Object.fromEntries(h.alternates.map((a) => [a.hreflang, a.href]))
  return {
    title: h.title,
    description: h.description,
    keywords: h.keywords.length ? h.keywords : undefined,
    robots: h.robots,
    alternates: { canonical: h.canonical || undefined, languages: h.alternates.length ? languages : undefined },
    icons: { icon: h.favicon || '/favicon.svg' },
    openGraph: {
      type: h.type === 'article' ? 'article' : h.type === 'profile' ? 'profile' : 'website',
      siteName: h.siteName,
      title: h.title,
      description: h.description,
      url: h.canonical || undefined,
      images: h.image ? [{ url: h.image }] : undefined,
      locale: OG_LOCALE[h.locale],
      alternateLocale: OG_LOCALE[h.locale === 'de' ? 'en' : 'de'],
    },
    twitter: {
      card: h.image ? 'summary_large_image' : 'summary',
      title: h.title,
      description: h.description,
      images: h.image ? [h.image] : undefined,
      site: h.twitter || undefined,
    },
  }
}

/** JSON-LD for a <script type="application/ld+json"> (not executable, so the CSP is unaffected). */
export const jsonLd = (o: Record<string, unknown>) => JSON.stringify(o).replace(/</g, '\\u003c')
