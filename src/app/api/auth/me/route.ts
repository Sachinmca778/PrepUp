import { NextRequest, NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

// GET /api/auth/me — current logged-in user (null when logged out)
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    return NextResponse.json({ user })
  } catch (e) {
    console.error('me error', e)
    return NextResponse.json({ user: null })
  }
}
