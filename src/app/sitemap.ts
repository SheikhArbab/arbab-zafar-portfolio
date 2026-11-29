import type { MetadataRoute } from 'next'
import { getPortfolio } from '@/server/content'
import { siteUrl } from '@/seo/head'

/** Every public page in English and German, each listing its other language (hreflang). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getPortfolio()
  if (data.settings.maintenance_mode) return []
  const base = siteUrl(data)
  const de = (path: string) => (path === '/' ? '/de' : `/de${path}`)
  const pages: { path: string; updated?: string; freq: MetadataRoute.Sitemap[number]['changeFrequency']; priority: number }[] = [
    { path: '/', updated: data.profile.updated_at, freq: 'weekly', priority: 1 },
    ...(data.settings.sections.playground ? [{ path: '/playground', freq: 'yearly' as const, priority: 0.3 }] : []),
    { path: '/cv', updated: data.profile.updated_at, freq: 'monthly', priority: 0.6 },
    ...data.projects.map((p) => ({ path: `/projects/${p.slug}`, updated: p.updated_at, freq: 'monthly' as const, priority: 0.7 })),
  ]
  return pages.flatMap((p) => {
    const languages = { en: `${base}${p.path === '/' ? '/' : p.path}`, de: `${base}${de(p.path)}`, 'x-default': `${base}${p.path === '/' ? '/' : p.path}` }
    return [languages.en, languages.de].map((url) => ({
      url,
      lastModified: p.updated ? new Date(p.updated) : undefined,
      changeFrequency: p.freq,
      priority: p.priority,
      alternates: { languages },
    }))
  })
}
