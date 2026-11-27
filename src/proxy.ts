import { NextRequest, NextResponse } from 'next/server'

/**
 * Auth gate for the API: every /api/* request must carry a valid signed
 * session cookie, except /api/auth/* (login/register/logout/me).
 *
 * The token is `v1.<userId>.<expMs>.<hmacSha256(v1.<userId>.<expMs>)>` —
 * verified here with Web Crypto (edge runtime, no DB access needed).
 */

const COOKIE = 'preppup_session'
const encoder = new TextEncoder()

function hex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

async function sign(data: string): Promise<string> {
  const secret = process.env.AUTH_SECRET || 'preppup-dev-secret-change-me'
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  return hex(await crypto.subtle.sign('HMAC', key, encoder.encode(data)))
}

async function isValidToken(token: string | undefined): Promise<boolean> {
  if (!token) return false
  const parts = token.split('.')
  if (parts.length !== 4 || parts[0] !== 'v1') return false
  const userId = Number(parts[1])
  const expMs = Number(parts[2])
  if (!Number.isInteger(userId) || userId <= 0) return false
  if (!Number.isInteger(expMs) || expMs < Date.now()) return false
  const expected = await sign(`v1.${userId}.${expMs}`)
  // constant-time-ish compare
  if (expected.length !== parts[3].length) return false
  let diff = 0
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ parts[3].charCodeAt(i)
  }
  return diff === 0
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl

  // auth endpoints stay open (login/register/logout/me)
  if (pathname.startsWith('/api/auth/')) {
    return NextResponse.next()
  }

  const token = req.cookies.get(COOKIE)?.value
  if (await isValidToken(token)) {
    return NextResponse.next()
  }

  return NextResponse.json({ error: 'Please log in to use PrepUp.' }, { status: 401 })
}

export const config = {
  matcher: ['/api/:path*'],
}
