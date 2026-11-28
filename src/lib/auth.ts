import crypto from 'crypto'
import { db } from '@/lib/db'

/**
 * Stateless session auth for PrepUp.
 *
 * - Passwords: scrypt with a per-user random salt (salt:hash hex format).
 * - Sessions: HMAC-SHA256 signed token `v1.<userId>.<expMs>.<sig>` stored in
 *   an HttpOnly cookie. Middleware verifies the signature on every /api/*
 *   request (edge-safe, no DB), and /api/auth/me additionally checks the
 *   user still exists.
 */

export const SESSION_COOKIE = 'preppup_session'
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30 // 30 days, in seconds

function secret(): string {
  return process.env.AUTH_SECRET || 'preppup-dev-secret-change-me'
}

// ---------------- password hashing ----------------

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':')
  if (!salt || !hash) return false
  try {
    const expected = Buffer.from(hash, 'hex')
    const actual = crypto.scryptSync(password, salt, 64)
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual)
  } catch {
    return false
  }
}

// ---------------- session tokens ----------------

export function signToken(userId: number): string {
  const expMs = Date.now() + SESSION_MAX_AGE * 1000
  const body = `v1.${userId}.${expMs}`
  const sig = crypto.createHmac('sha256', secret()).update(body).digest('hex')
  return `${body}.${sig}`
}

/** Verify token format + expiry + signature. Returns the userId or null. */
export function verifyToken(token: string | undefined | null): number | null {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 4 || parts[0] !== 'v1') return null
  const userId = Number(parts[1])
  const expMs = Number(parts[2])
  const sig = parts[3]
  if (!Number.isInteger(userId) || userId <= 0) return null
  if (!Number.isInteger(expMs) || expMs < Date.now()) return null
  const expected = crypto.createHmac('sha256', secret()).update(`v1.${userId}.${expMs}`).digest('hex')
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
  return userId
}

export type AuthUser = { id: number; name: string; email: string; isAdmin?: boolean }

/** Read the session cookie from a request, verify it, and load the user. */
export async function getSessionUser(req: Request): Promise<AuthUser | null> {
  const cookieHeader = req.headers.get('cookie') ?? ''
  const match = cookieHeader
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${SESSION_COOKIE}=`))
  const token = match ? decodeURIComponent(match.slice(SESSION_COOKIE.length + 1)) : null
  const userId = verifyToken(token)
  if (!userId) return null
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, isAdmin: true },
  })
  return user
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: SESSION_MAX_AGE,
    // not `secure` so the cookie also works over http://localhost
  }
}

// ---------------- validation helpers ----------------

export function normalizeEmail(email: unknown): string {
  return typeof email === 'string' ? email.trim().toLowerCase() : ''
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
}
