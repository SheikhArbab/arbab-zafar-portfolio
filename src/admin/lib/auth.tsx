'use client'

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

/**
 * - 'enroll':    password OK, no authenticator yet: must set one up first
 * - 'challenge': password OK, must enter the authenticator code
 * - 'ok':        signed in with the second factor
 * The server enforces the same rule on every admin request; this only drives the screens.
 */
export type MfaStep = 'enroll' | 'challenge' | 'ok'

interface SessionInfo {
  user: { email: string }
}

interface AuthState {
  session: SessionInfo | null
  isAdminAccount: boolean
  isAdmin: boolean
  mfa: MfaStep
  loading: boolean
  /** Kept for the reset screen API; password resets now arrive as /admin/login?reset=… */
  recovery: boolean
  clearRecovery: () => void
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

/** Fired by the data client when the server says the session is gone (expired or signed out elsewhere). */
export const AUTH_EXPIRED = 'admin-auth-expired'

const AuthCtx = createContext<AuthState | null>(null)

interface SessionResponse {
  signedIn: boolean
  email?: string
  mfa?: MfaStep
  isAdmin?: boolean
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ session: SessionInfo | null; mfa: MfaStep; isAdmin: boolean }>({ session: null, mfa: 'enroll', isAdmin: false })
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/session', { cache: 'no-store' })
      const s = (await res.json()) as SessionResponse
      setState(s.signedIn ? { session: { user: { email: s.email ?? '' } }, mfa: s.mfa ?? 'enroll', isAdmin: Boolean(s.isAdmin) } : { session: null, mfa: 'enroll', isAdmin: false })
    } catch {
      setState({ session: null, mfa: 'enroll', isAdmin: false })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
    const onExpired = () => void refresh()
    window.addEventListener(AUTH_EXPIRED, onExpired)
    return () => window.removeEventListener(AUTH_EXPIRED, onExpired)
  }, [refresh])

  const signOut = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
    setState({ session: null, mfa: 'enroll', isAdmin: false })
  }, [])

  return (
    <AuthCtx.Provider
      value={{
        session: state.session,
        // Only the admin account can sign in at all, so any session belongs to it.
        isAdminAccount: Boolean(state.session),
        isAdmin: state.isAdmin,
        mfa: state.mfa,
        loading,
        recovery: false,
        clearRecovery: () => {},
        refresh,
        signOut,
      }}
    >
      {children}
    </AuthCtx.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthCtx)
  if (!ctx) throw new Error('useAuth outside AuthProvider')
  return ctx
}
