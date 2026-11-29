import type { MetadataRoute } from 'next'
import { getPortfolio } from '@/server/content'
import { siteUrl } from '@/seo/head'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const data = await getPortfolio()
  if (!data.settings.robots_index || data.settings.maintenance_mode) return { rules: { userAgent: '*', disallow: '/' } }
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] }, sitemap: `${siteUrl(data)}/sitemap.xml` }
}
