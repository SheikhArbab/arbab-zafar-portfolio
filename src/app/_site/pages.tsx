import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPortfolio } from '@/server/content'
import { localizeData } from '@/i18n/localize'
import type { Locale } from '@/i18n/dict'
import { cvHead, homeHead, maintenanceHead, notFoundHead, playgroundHead, projectHead, type HeadData } from '@/seo/head'
import { jsonLd, toMetadata } from '@/seo/metadata'
import Home from '@/views/Home'
import ProjectPage from '@/views/ProjectPage'
import Playground from '@/views/Playground'
import { CvClient } from './CvClient'

async function load(locale: Locale) {
  const raw = await getPortfolio()
  const { isEnabled } = await draftMode()
  return { raw, data: localizeData(raw, locale), maintenance: raw.settings.maintenance_mode && !isEnabled }
}

async function meta(locale: Locale, build: (d: Awaited<ReturnType<typeof load>>['data']) => HeadData | null): Promise<Metadata> {
  const { data, maintenance } = await load(locale)
  if (maintenance) return toMetadata(maintenanceHead(data, locale))
  return toMetadata(build(data) ?? notFoundHead(data, locale))
}

function JsonLd({ head }: { head: HeadData }) {
  return head.jsonLd.map((o, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(o) }} />)
}

/* home */
export const homeMeta = (locale: Locale) => meta(locale, (d) => homeHead(d, locale))
export async function HomeRoute({ locale }: { locale: Locale }) {
  const { data } = await load(locale)
  return (
    <>
      <JsonLd head={homeHead(data, locale)} />
      <Home />
    </>
  )
}

/* case studies */
export async function projectParams() {
  return (await getPortfolio()).projects.map((p) => ({ slug: p.slug }))
}
export const projectMeta = (locale: Locale, slug: string) =>
  meta(locale, (d) => {
    const p = d.projects.find((x) => x.slug === slug)
    return p ? projectHead(d, p, locale) : null
  })
export async function ProjectRoute({ locale, slug }: { locale: Locale; slug: string }) {
  const { data } = await load(locale)
  const project = data.projects.find((p) => p.slug === slug)
  if (!project) notFound()
  return (
    <>
      <JsonLd head={projectHead(data, project, locale)} />
      <ProjectPage />
    </>
  )
}

/* playground */
export const playgroundMeta = (locale: Locale) => meta(locale, (d) => (d.settings.sections.playground ? playgroundHead(d, locale) : null))
export async function PlaygroundRoute({ locale }: { locale: Locale }) {
  const { data } = await load(locale)
  if (!data.settings.sections.playground) notFound()
  return (
    <>
      <JsonLd head={playgroundHead(data, locale)} />
      <Playground />
    </>
  )
}

/* CV generator */
export const cvMeta = (locale: Locale) => meta(locale, (d) => cvHead(d, locale))
export async function CvRoute({ locale }: { locale: Locale }) {
  const { data } = await load(locale)
  return (
    <>
      <JsonLd head={cvHead(data, locale)} />
      <CvClient />
    </>
  )
}

export const notFoundMeta = (locale: Locale) => meta(locale, (d) => notFoundHead(d, locale))
