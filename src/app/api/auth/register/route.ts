import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import {
  SESSION_COOKIE,
  hashPassword,
  isValidEmail,
  normalizeEmail,
  sessionCookieOptions,
  signToken,
} from '@/lib/auth'

export const dynamic = 'force-dynamic'

// POST /api/auth/register { name, email, password }
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 40) : ''
    const email = normalizeEmail(body.email).slice(0, 120)
    const password = typeof body.password === 'string' ? body.password : ''

    if (name.length < 2) {
      return NextResponse.json({ error: 'Please enter your name (at least 2 characters).' }, { status: 400 })
    }
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 })
    }

    const existing = await db.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Try logging in.' },
        { status: 409 }
      )
    }

    const user = await db.user.create({
      data: { name, email, passwordHash: hashPassword(password) },
      select: { id: true, name: true, email: true, isAdmin: true },
    })

    const res = NextResponse.json({ user })
    res.cookies.set(SESSION_COOKIE, signToken(user.id), sessionCookieOptions())
    return res
  } catch (e) {
    console.error('register error', e)
    return NextResponse.json({ error: 'Could not create your account. Please try again.' }, { status: 500 })
  }
}
