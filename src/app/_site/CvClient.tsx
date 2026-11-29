'use client'

import dynamic from 'next/dynamic'
import { PageLoader } from '@/components/site/PageLoader'

// The CV generator (templates + QR encoder) is browser-only and loads only on /cv.
export const CvClient = dynamic(() => import('@/views/CvPage'), { ssr: false, loading: () => <PageLoader /> })
