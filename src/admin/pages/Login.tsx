'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from '@/lib/nav'
import { Lock } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { FieldError, Input, Label } from '@/components/ui/Field'
import { Spinner } from '@/components/ui/Spinner'
import { useAuth } from '../lib/auth'

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  return { ok: res.ok, data: (await res.json().catch(() => ({}))) as { error?: string; code?: string } }
}

export default function Login() {
  const { session, loading, refresh } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'reset' | 'newPassword'>('login')
  const [token, setToken] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  // Password-reset links arrive as /admin/login?reset=<token>.
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('reset')
    if (t) {
      setToken(t)
      setMode('newPassword')
    }
  }, [])

  // Signed in: /admin shows the two-step screen, the dashboard, or "access denied".
  if (!loading && session && mode !== 'newPassword') return <Navigate to="/admin" replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setInfo('')
    setBusy(true)
    try {
      if (mode === 'newPassword') {
        if (password.length < 10) throw new Error('Use at least 10 characters.')
        const { ok, data } = await post('/api/auth/reset/confirm', { token, password, code })
        if (!ok) throw new Error(data.error || 'Could not set the password.')
        window.history.replaceState(null, '', '/admin/login')
        setMode('login')
        setPassword('')
        setCode('')
        setInfo('Password updated. Sign in with the new password.')
      } else if (mode === 'reset') {
        await post('/api/auth/reset/request', { email: email.trim() })
        setInfo('If that address belongs to the admin, a reset link is on its way.')
      } else {
        const { ok, data } = await post('/api/auth/login', { email: email.trim(), password })
        if (!ok) throw new Error(data.error || 'Invalid credentials.')
        await refresh()
        navigate('/admin')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="bg-grid relative flex min-h-screen items-center justify-center p-5">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(600px_400px_at_50%_30%,color-mix(in_oklab,var(--accent)_8%,transparent),transparent)]" />
      <form onSubmit={submit} className="glass hud relative w-full max-w-sm rounded-2xl p-7">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-lg border border-accent/30 bg-accent/[0.07] text-accent">
            <Lock className="h-4 w-4" />
          </span>
          <div>
            <h1 className="font-semibold text-white">{mode === 'newPassword' ? 'Set a new password' : mode === 'reset' ? 'Reset password' : 'Admin access'}</h1>
            <p className="font-mono text-[0.65rem] text-dim">password + two-step code</p>
          </div>
        </div>

        <div className="space-y-4">
          {mode !== 'newPassword' && (
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          )}
          {(mode === 'newPassword' || mode === 'login') && (
            <div>
              <Label htmlFor="password">{mode === 'newPassword' ? 'New password' : 'Password'}</Label>
              <Input id="password" type="password" autoComplete={mode === 'newPassword' ? 'new-password' : 'current-password'} required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          )}
          {mode === 'newPassword' && (
            <div>
              <Label htmlFor="reset-code">Code from your authenticator app</Label>
              <Input id="reset-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="123456" />
            </div>
          )}
          <FieldError>{error}</FieldError>
          {info && <p className="text-xs text-accent">{info}</p>}
          <Button type="submit" className="w-full" disabled={busy}>
            {busy && <Spinner />}
            {mode === 'newPassword' ? 'Update password' : mode === 'reset' ? 'Send reset link' : 'Sign in'}
          </Button>
          {mode !== 'newPassword' && (
            <button type="button" onClick={() => setMode(mode === 'login' ? 'reset' : 'login')} className="w-full text-center font-mono text-xs text-muted hover:text-accent">
              {mode === 'login' ? 'forgot password?' : '← back to sign in'}
            </button>
          )}
        </div>
        <a href="/" className="mt-6 block text-center font-mono text-[0.65rem] text-dim hover:text-fg">
          ← back to portfolio
        </a>
      </form>
    </div>
  )
}
