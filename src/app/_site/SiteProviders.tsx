'use client'

import type { ReactNode } from 'react'
import { LazyMotion } from 'framer-motion'
import type { PortfolioData } from '@/types/content'
import { PortfolioProvider } from '@/data/PortfolioContext'
import { PublicLayout } from '@/components/site/PublicLayout'
import { ErrorBoundary } from '@/components/site/ErrorBoundary'
import Maintenance, { MaintenanceBanner } from '@/views/Maintenance'

const loadFeatures = () => import('@/lib/motionFeatures').then((r) => r.default)

/**
 * Client-side context for the public site. `maintenance` = visitors get the holding page;
 * `adminPreview` = a two-step-verified admin sees the real site (with a banner) during maintenance.
 */
export function SiteProviders({ data, maintenance, adminPreview, children }: { data: PortfolioData; maintenance: boolean; adminPreview: boolean; children: ReactNode }) {
  return (
    <ErrorBoundary area="portfolio">
      <PortfolioProvider initialData={data}>
        <LazyMotion features={loadFeatures} strict>
          {maintenance ? (
            <Maintenance />
          ) : (
            <PublicLayout>
              {adminPreview && <MaintenanceBanner />}
              {children}
            </PublicLayout>
          )}
        </LazyMotion>
      </PortfolioProvider>
    </ErrorBoundary>
  )
}
