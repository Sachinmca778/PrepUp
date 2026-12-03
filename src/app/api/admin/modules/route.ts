import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'
import { saveUserAllowedModules } from '@/lib/user-scope'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (!user.isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const [users, moduleSettings] = await Promise.all([
      db.user.findMany({
        orderBy: { id: 'asc' },
        select: { id: true, name: true, email: true, isAdmin: true, createdAt: true },
      }),
      db.setting.findMany({
        where: { key: 'allowedModules' },
        select: { userId: true, value: true },
      }),
    ])

    const byUser = new Map<number, string[] | null>()
    for (const s of moduleSettings) {
      try {
        const parsed = JSON.parse(s.value)
        if (Array.isArray(parsed)) {
          byUser.set(s.userId, parsed.map(String))
        }
      } catch {
        /* ignore invalid json */
      }
    }

    return NextResponse.json({
      users: users.map((u) => ({
        ...u,
        allowedModules: u.isAdmin ? null : (byUser.get(u.id) ?? null),
      })),
    })
  } catch (e) {
    console.error('admin modules GET error', e)
    return NextResponse.json({ error: 'Failed to load user module access' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (!user.isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const body = await req.json().catch(() => null)
    const targetUserId = Number(body?.targetUserId)
    if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
      return NextResponse.json({ error: 'Invalid targetUserId' }, { status: 400 })
    }

    const targetUser = await db.user.findUnique({
      where: { id: targetUserId },
      select: { id: true, isAdmin: true },
    })
    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const nextModules =
      body.allowedModules === null
        ? null
        : Array.isArray(body.allowedModules)
          ? body.allowedModules.map(String)
          : null

    const saved = await saveUserAllowedModules(targetUserId, nextModules)
    return NextResponse.json({ ok: true, targetUserId, allowedModules: saved })
  } catch (e) {
    console.error('admin modules PUT error', e)
    return NextResponse.json({ error: 'Failed to update module access' }, { status: 500 })
  }
}
