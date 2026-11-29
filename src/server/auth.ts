import 'server-only'
import { createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { store } from './store'

/*
 * Admin authentication: one admin account, password + required TOTP second factor.
 * Built on node:crypto only. Secrets derive from AUTH_SECRET (server env, never shipped to browsers).
 */

export const SESSION_COOKIE = 'az_session'
const IDLE_MS = 2 * 60 * 60 * 1000 // signed out after 2 h without activity
const ABSOLUTE_MS = 12 * 60 * 60 * 1000 // and after 12 h in any case
const TOUCH_MS = 5 * 60 * 1000

type PasswordHash = { algo: 'scrypt'; salt: string; hash: string } | { algo: 'bcrypt'; hash: string }
export interface Factor {
  id: string
  name: string
  secret: string // encrypted
  created_at: string
  verified: boolean
  last_step?: number
}
export interface AdminRecord {
  email: string
  password: PasswordHash
  factors: Factor[]
  updated_at: string
}
export interface Session {
  sid: string
  aal: 1 | 2
  created_at: number
  last_seen: number
  user_agent: string
}

/* ── secrets ──────────────────────────────────────────────────────────────── */

function rootSecret(): Buffer {
  const s = process.env.AUTH_SECRET
  if (s && s.length >= 32) return Buffer.from(s)
  if (process.env.NODE_ENV !== 'production' || process.env.ALLOW_DEV_AUTH_SECRET === '1') return Buffer.from('dev-only-auth-secret-change-me-0123456789')
  throw new Error('AUTH_SECRET is not set (min. 32 characters). Add it to the Netlify environment.')
}
const derive = (purpose: string) => Buffer.from(hkdfSync('sha256', rootSecret(), Buffer.alloc(0), purpose, 32))

function encrypt(plain: string): string {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', derive('totp-encryption'), iv)
  const data = Buffer.concat([c.update(plain, 'utf8'), c.final()])
  return [iv, c.getAuthTag(), data].map((b) => b.toString('base64url')).join('.')
}
function decrypt(box: string): string {
  const [iv, tag, data] = box.split('.').map((p) => Buffer.from(p, 'base64url'))
  const d = createDecipheriv('aes-256-gcm', derive('totp-encryption'), iv)
  d.setAuthTag(tag)
  return Buffer.concat([d.update(data), d.final()]).toString('utf8')
}

export const hashForLimits = (value: string) => createHmac('sha256', derive('limits')).update(value).digest('hex').slice(0, 32)

/* ── passwords ────────────────────────────────────────────────────────────── */

export function hashPassword(password: string): PasswordHash {
  const salt = randomBytes(16)
  return { algo: 'scrypt', salt: salt.toString('base64'), hash: scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 }).toString('base64') }
}

async function verifyPassword(password: string, stored: PasswordHash): Promise<boolean> {
  if (stored.algo === 'scrypt') {
    const expected = Buffer.from(stored.hash, 'base64')
    const actual = scryptSync(password, Buffer.from(stored.salt, 'base64'), expected.length, { N: 16384, r: 8, p: 1 })
    return timingSafeEqual(actual, expected)
  }
  // Hash carried over from the previous (Supabase) login: verified once, then upgraded to scrypt.
  const bcrypt = await import('bcryptjs')
  return bcrypt.compare(password, stored.hash)
}

export const passwordProblem = (pw: string) => (pw.length < 10 ? 'Use at least 10 characters.' : pw.length > 200 ? 'That password is too long.' : null)

/* ── TOTP (RFC 6238, SHA-1, 30 s, 6 digits) ──────────────────────────────── */

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
export function base32(buf: Buffer) {
  let bits = ''
  for (const b of buf) bits += b.toString(2).padStart(8, '0')
  let out = ''
  for (let i = 0; i + 5 <= bits.length; i += 5) out += B32[parseInt(bits.slice(i, i + 5), 2)]
  return out
}
function fromBase32(s: string) {
  let bits = ''
  for (const c of s.replace(/[\s=]/g, '').toUpperCase()) bits += B32.indexOf(c).toString(2).padStart(5, '0')
  const out: number[] = []
  for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2))
  return Buffer.from(out)
}
function totpAt(secret: string, step: number) {
  const msg = Buffer.alloc(8)
  msg.writeBigUInt64BE(BigInt(step))
  const h = createHmac('sha1', fromBase32(secret)).update(msg).digest()
  const o = h[h.length - 1] & 15
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, '0')
}
/** Matching time step (±1 step of clock drift) or null. */
function matchTotp(secret: string, code: string, notBefore = -1): number | null {
  if (!/^\d{6}$/.test(code)) return null
  const now = Math.floor(Date.now() / 30_000)
  for (const step of [now, now - 1, now + 1]) {
    if (step <= notBefore) continue
    const expected = Buffer.from(totpAt(secret, step))
    if (timingSafeEqual(expected, Buffer.from(code))) return step
  }
  return null
}

/* ── admin record ─────────────────────────────────────────────────────────── */

const ADMIN_KEY = 'admin'

export async function readAdmin(): Promise<{ admin: AdminRecord; etag: string } | null> {
  const r = await store('auth').getJSON<AdminRecord>(ADMIN_KEY)
  if (r) return { admin: r.value, etag: r.etag }
  // First run: create the account from ADMIN_EMAIL + ADMIN_PASSWORD (then remove ADMIN_PASSWORD from the env).
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password || passwordProblem(password)) return null
  const admin: AdminRecord = { email, password: hashPassword(password), factors: [], updated_at: new Date().toISOString() }
  await store('auth').setJSON(ADMIN_KEY, admin, { ifNew: true })
  return readAdmin()
}

export async function writeAdmin(admin: AdminRecord) {
  admin.updated_at = new Date().toISOString()
  await store('auth').setJSON(ADMIN_KEY, admin)
}

export const verifiedFactors = (a: AdminRecord) => a.factors.filter((f) => f.verified)

/* ── rate limiting (sliding window, keyed by a hash) ─────────────────────── */

export async function rateLimit(bucket: string, id: string, max: number, windowMs: number): Promise<boolean> {
  const key = `${bucket}:${hashForLimits(id)}`
  const s = store('limits')
  const now = Date.now()
  const r = await s.getJSON<number[]>(key)
  const hits = (r?.value ?? []).filter((t) => now - t < windowMs)
  if (hits.length >= max) return false
  hits.push(now)
  await s.setJSON(key, hits)
  return true
}

/* ── sessions ─────────────────────────────────────────────────────────────── */

const sessionKey = (sid: string) => `session:${sid}`
const sign = (sid: string) => createHmac('sha256', derive('session-cookie')).update(sid).digest('base64url')

async function setCookie(sid: string) {
  const jar = await cookies()
  jar.set(SESSION_COOKIE, `${sid}.${sign(sid)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: ABSOLUTE_MS / 1000,
  })
}

export async function createSession(aal: 1 | 2, userAgent: string): Promise<Session> {
  const session: Session = { sid: randomBytes(24).toString('base64url'), aal, created_at: Date.now(), last_seen: Date.now(), user_agent: userAgent.slice(0, 200) }
  await store('auth').setJSON(sessionKey(session.sid), session)
  await setCookie(session.sid)
  return session
}

export async function upgradeSession(session: Session) {
  // New id on privilege change (prevents session fixation).
  await store('auth').delete(sessionKey(session.sid))
  return createSession(2, session.user_agent)
}

/** The current session (verifies the cookie signature, expiry and idle timeout). */
export async function currentSession(): Promise<Session | null> {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value
  if (!raw) return null
  const [sid, mac] = raw.split('.')
  if (!sid || !mac) return null
  const expected = Buffer.from(sign(sid))
  const given = Buffer.from(mac)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null
  const r = await store('auth').getJSON<Session>(sessionKey(sid))
  if (!r) return null
  const s = r.value
  const now = Date.now()
  if (now - s.created_at > ABSOLUTE_MS || now - s.last_seen > IDLE_MS) {
    await store('auth').delete(sessionKey(sid))
    return null
  }
  if (now - s.last_seen > TOUCH_MS) {
    s.last_seen = now
    await store('auth').setJSON(sessionKey(sid), s)
  }
  return s
}

export async function endSession() {
  const s = await currentSession()
  if (s) await store('auth').delete(sessionKey(s.sid))
  ;(await cookies()).delete(SESSION_COOKIE)
}

export async function endAllSessions(exceptSid?: string) {
  const keys = await store('auth').list('session:')
  await Promise.all(keys.filter((k) => k !== (exceptSid ? sessionKey(exceptSid) : '')).map((k) => store('auth').delete(k)))
}

/** For admin endpoints: a session that passed the second factor, or null. */
export async function requireAdmin(): Promise<Session | null> {
  const s = await currentSession()
  return s && s.aal === 2 ? s : null
}

/* ── login / factor flows ─────────────────────────────────────────────────── */

export async function checkPassword(email: string, password: string): Promise<boolean> {
  const r = await readAdmin()
  if (!r) return false
  const okEmail = createHash('sha256').update(email.trim().toLowerCase()).digest().equals(createHash('sha256').update(r.admin.email).digest())
  const okPassword = await verifyPassword(password, r.admin.password).catch(() => false)
  if (okEmail && okPassword && r.admin.password.algo !== 'scrypt') {
    r.admin.password = hashPassword(password)
    await writeAdmin(r.admin)
  }
  return okEmail && okPassword
}

export async function setPassword(password: string) {
  const r = await readAdmin()
  if (!r) throw new Error('No admin account')
  r.admin.password = hashPassword(password)
  await writeAdmin(r.admin)
}

/** Starts adding an authenticator: returns the key (shown once as QR + text). */
export async function startFactor(name: string) {
  const r = await readAdmin()
  if (!r) throw new Error('No admin account')
  const secret = base32(randomBytes(20))
  const factor: Factor = { id: randomUUID(), name: name.slice(0, 80) || 'Authenticator app', secret: encrypt(secret), created_at: new Date().toISOString(), verified: false }
  // Drop abandoned setups.
  r.admin.factors = [...r.admin.factors.filter((f) => f.verified), factor]
  await writeAdmin(r.admin)
  const label = encodeURIComponent(`Portfolio admin:${r.admin.email}`)
  return { id: factor.id, secret, uri: `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent('Portfolio admin')}&algorithm=SHA1&digits=6&period=30` }
}

/** Checks a code against a pending factor (enrolment) or any verified factor (sign-in). */
export async function verifyCode(code: string, factorId?: string): Promise<boolean> {
  const r = await readAdmin()
  if (!r) return false
  const candidates = factorId ? r.admin.factors.filter((f) => f.id === factorId) : verifiedFactors(r.admin)
  for (const f of candidates) {
    const step = matchTotp(decrypt(f.secret), code, f.last_step ?? -1)
    if (step !== null) {
      f.last_step = step // a code can be used only once
      f.verified = true
      await writeAdmin(r.admin)
      return true
    }
  }
  return false
}

export async function removeFactor(id: string): Promise<string | null> {
  const r = await readAdmin()
  if (!r) return 'No admin account'
  if (verifiedFactors(r.admin).length <= 1 && r.admin.factors.some((f) => f.id === id && f.verified)) return 'Keep at least one authenticator: two-step login is required.'
  r.admin.factors = r.admin.factors.filter((f) => f.id !== id)
  await writeAdmin(r.admin)
  return null
}

/** Used only by the one-time data migration. */
export const _internal = { encrypt }
