import type { ReactNode } from 'react'
import { draftMode } from 'next/headers'
import '@fontsource-variable/geist'
import '@fontsource-variable/jetbrains-mono'
import '@/index.css'
import { getPortfolio } from '@/server/content'
import type { Locale } from '@/i18n/dict'
import { SiteProviders } from './SiteProviders'

/** Root document for the public site (one per language, so <html lang> is right on first paint). */
export async function SiteShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const data = await getPortfolio()
  const { isEnabled: preview } = await draftMode()
  const maintenance = data.settings.maintenance_mode
  return (
    <html lang={locale}>
      <body>
        <SiteProviders data={data} maintenance={maintenance && !preview} adminPreview={maintenance && preview}>
          {children}
        </SiteProviders>
      </body>
    </html>
  )
}
