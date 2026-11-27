import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { addXp } from '@/lib/server-xp'

export const dynamic = 'force-dynamic'

/** XP per solved SQL Lab problem by difficulty */
const XP_BY_DIFFICULTY: Record<string, number> = {
  EASY: 10,
  MEDIUM: 15,
  HARD: 25,
}

const SOLVED_KEY = 'sql-lab-solved'

function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`
}

// POST — mark a SQL Lab problem solved (idempotent: awards XP only on first solve)
// body: { problemId: string, difficulty: 'EASY'|'MEDIUM'|'HARD' }
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const problemId = String(body?.problemId || '')
    const difficulty = String(body?.difficulty || 'EASY').toUpperCase()
    if (!problemId) {
      return NextResponse.json({ error: 'problemId required' }, { status: 400 })
    }

    const setting = await db.setting.findUnique({ where: { key: SOLVED_KEY } })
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
    await db.setting.upsert({
      where: { key: SOLVED_KEY },
      create: { key: SOLVED_KEY, value: [...solved].join(',') },
      update: { value: [...solved].join(',') },
    })

    // count towards daily goal / streak / heatmap
    await db.studyLog.upsert({
      where: { date: todayStr() },
      create: { date: todayStr(), reviewed: 1 },
      update: { reviewed: { increment: 1 } },
    })

    const xpGained = XP_BY_DIFFICULTY[difficulty] ?? 10
    const { totalXp, level } = await addXp(xpGained)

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

// GET — solved problem ids + count
export async function GET() {
  try {
    const setting = await db.setting.findUnique({ where: { key: SOLVED_KEY } })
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
