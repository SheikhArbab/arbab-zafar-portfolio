'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { Toaster } from 'sonner'
import { LazyMotion } from 'framer-motion'
import { ShieldAlert } from 'lucide-react'
import { Navigate, useLocation } from '@/lib/nav'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/Button'
import { PageLoader } from '@/components/site/PageLoader'
import { AuthProvider, useAuth } from './lib/auth'
import { DirtyProvider } from './lib/dirty'
import { ConfirmProvider } from './components/Confirm'
import { AdminLayout } from './components/AdminLayout'
import MfaGate from './pages/MfaGate'
import { MESSAGES_CHANGED } from './lib/events'

const loadFeatures = () => import('@/lib/motionFeatures').then((r) => r.default)

/** Context shared by every admin screen (login included). */
export function AdminProviders({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <AuthProvider>
        <DirtyProvider>
          <ConfirmProvider>
            {children}
            <Toaster theme="dark" position="top-right" offset={72} toastOptions={{ style: { background: '#0e1314', border: '1px solid rgba(255,255,255,0.1)', color: '#eef3f1' } }} />
          </ConfirmProvider>
        </DirtyProvider>
      </AuthProvider>
    </LazyMotion>
  )
}

function Denied() {
  const { session, signOut } = useAuth()
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="glass max-w-md rounded-2xl p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-red-400" />
        <h1 className="mt-4 text-xl font-semibold text-white">Access denied</h1>
        <p className="mt-2 text-sm text-muted">
          <span className="font-mono text-fg">{session?.user.email}</span> could not be verified as the admin.
        </p>
        <Button variant="outline" className="mt-6" onClick={signOut}>
          Sign out
        </Button>
      </div>
    </div>
  )
}

function useUnreadCount(enabled: boolean) {
  const [n, setN] = useState(0)
  const { pathname } = useLocation()
  useEffect(() => {
    if (!enabled) return
    const load = () => {
      void supabase
        .from('contact_messages')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'unread')
        .then(({ count }) => setN(count ?? 0))
    }
    load()
    window.addEventListener(MESSAGES_CHANGED, load)
    return () => window.removeEventListener(MESSAGES_CHANGED, load)
  }, [enabled, pathname])
  return n
}

/** Password → two-step code → dashboard. The server enforces the same rule on every request. */
export function Protected({ children }: { children: ReactNode }) {
  const { session, isAdmin, isAdminAccount, mfa, loading } = useAuth()
  const unread = useUnreadCount(isAdmin)
  if (loading) return <PageLoader label="verifying session" />
  if (!session) return <Navigate to="/admin/login" replace />
  if (isAdminAccount && mfa !== 'ok') return <MfaGate />
  if (!isAdmin) return <Denied />
  return <AdminLayout unread={unread}>{children}</AdminLayout>
}
