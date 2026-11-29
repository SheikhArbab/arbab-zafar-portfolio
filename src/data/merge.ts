import { defaultData } from '@/content/defaults'
import type { PortfolioData, Profile, SiteSettings } from '@/types/content'

const bySort = <T extends { sort_order: number }>(a: T, b: T) => a.sort_order - b.sort_order

function stripNulls<T extends object>(row: T): Partial<T> {
  const out: Partial<T> = {}
  for (const [k, v] of Object.entries(row)) {
    // keep explicit nulls for nullable media fields
    if (v !== undefined && (v !== null || /_url$/.test(k))) (out as Record<string, unknown>)[k] = v
  }
  return out
}

/** Merge a stored profile with defaults so newly added fields always have a value. */
export function mergeProfile(row: Partial<Profile> | null | undefined): Profile {
  const d = defaultData.profile
  if (!row) return d
  return { ...d, ...stripNulls(row), german: { ...d.german, ...(row.german ?? {}) }, cv: { ...d.cv, ...(row.cv ?? {}) } } as Profile
}

export function mergeSettings(row: Partial<SiteSettings> | null | undefined): SiteSettings {
  const d = defaultData.settings
  if (!row) return d
  const content = { ...d.content } as Record<string, unknown>
  for (const [k, v] of Object.entries(row.content ?? {})) {
    content[k] = typeof v === 'object' && v ? { ...(content[k] as object), ...v } : v
  }
  return {
    ...d,
    ...stripNulls(row),
    sections: { ...d.sections, ...(row.sections ?? {}) },
    content: content as unknown as SiteSettings['content'],
  } as SiteSettings
}

/** What visitors may see: visible/published rows only, in display order, merged with defaults. */
export function publicView(all: PortfolioData): PortfolioData {
  const categories = all.categories.filter((c) => c.is_visible).sort(bySort)
  const visibleCats = new Set(categories.map((c) => c.id))
  return {
    profile: mergeProfile(all.profile),
    settings: mergeSettings(all.settings),
    experiences: all.experiences.filter((e) => e.is_visible).sort(bySort),
    categories,
    skills: all.skills.filter((s) => s.is_visible && (!s.category_id || visibleCats.has(s.category_id))).sort(bySort),
    projects: all.projects
      .filter((p) => p.is_published)
      .sort(bySort)
      .map((p) => ({ ...p, role: p.role ?? '', outcome: p.outcome ?? '', project_images: [...(p.project_images ?? [])].sort(bySort) })),
    education: all.education.filter((e) => e.is_visible).sort(bySort),
    documents: all.documents.filter((d) => d.is_visible),
  }
}
