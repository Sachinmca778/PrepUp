import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'
import { addXp } from '@/lib/server-xp'
import { istDateString } from '@/lib/ist-date'

export const dynamic = 'force-dynamic'

/** XP per solved SQL Lab problem by difficulty */
const XP_BY_DIFFICULTY: Record<string, number> = {
  EASY: 10,
  MEDIUM: 15,
  HARD: 25,
}

const SOLVED_KEY = 'sql-lab-solved'

// POST — mark a SQL Lab problem solved (idempotent: awards XP only on first solve)
// body: { problemId: string, difficulty: 'EASY'|'MEDIUM'|'HARD' }
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const problemId = String(body?.problemId || '')
    const difficulty = String(body?.difficulty || 'EASY').toUpperCase()
    if (!problemId) {
      return NextResponse.json({ error: 'problemId required' }, { status: 400 })
    }

    const setting = await db.setting.findUnique({
      where: { userId_key: { userId: user.id, key: SOLVED_KEY } },
    })
    const solved = new Set(
      (setting?.value || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    )

    if (solved.has(problemId)) {
      return NextResponse.json({ alreadySolved: true, xpGained: 0, solvedCount: solved.size })
    }

    solved.add(problemId)
    const value = [...solved].join(',')
    await db.setting.upsert({
      where: { userId_key: { userId: user.id, key: SOLVED_KEY } },
      create: { userId: user.id, key: SOLVED_KEY, value },
      update: { value },
    })

    // count towards daily goal / streak / heatmap — IST day bucket
    const today = istDateString()
    await db.studyLog.upsert({
      where: { userId_date: { userId: user.id, date: today } },
      create: { userId: user.id, date: today, reviewed: 1 },
      update: { reviewed: { increment: 1 } },
    })

    const xpGained = XP_BY_DIFFICULTY[difficulty] ?? 10
    const { totalXp, level } = await addXp(user.id, xpGained)

    return NextResponse.json({
      alreadySolved: false,
      xpGained,
      totalXp,
      level,
      solvedCount: solved.size,
    })
  } catch (e) {
    console.error('sql-lab POST error', e)
    return NextResponse.json({ error: 'Failed to save progress' }, { status: 500 })
  }
}

// GET — MY solved problem ids + count
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const setting = await db.setting.findUnique({
      where: { userId_key: { userId: user.id, key: SOLVED_KEY } },
    })
    const ids = (setting?.value || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    return NextResponse.json({ solved: ids, solvedCount: ids.length })
  } catch (e) {
    console.error('sql-lab GET error', e)
    return NextResponse.json({ error: 'Failed to load progress' }, { status: 500 })
  }
}
