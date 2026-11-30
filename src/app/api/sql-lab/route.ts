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
const STARRED_KEY = 'sql-lab-starred'
const SOLVED_DETAILS_KEY = 'sql-lab-solved-details'

// POST — mark a SQL Lab problem solved OR toggle starred
// body: { problemId: string, difficulty: 'EASY'|'MEDIUM'|'HARD' } OR { action: 'toggle-star', problemId: string }
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const problemId = String(body?.problemId || '')
    if (!problemId) {
      return NextResponse.json({ error: 'problemId required' }, { status: 400 })
    }

    // Toggle star action
    if (body?.action === 'toggle-star') {
      const setting = await db.setting.findUnique({
        where: { userId_key: { userId: user.id, key: STARRED_KEY } },
      })
      const starred = new Set(
        (setting?.value || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      )

      let isStarred = false
      if (starred.has(problemId)) {
        starred.delete(problemId)
        isStarred = false
      } else {
        starred.add(problemId)
        isStarred = true
      }

      const value = [...starred].join(',')
      await db.setting.upsert({
        where: { userId_key: { userId: user.id, key: STARRED_KEY } },
        create: { userId: user.id, key: STARRED_KEY, value },
        update: { value },
      })

      return NextResponse.json({
        starred: [...starred],
        isStarred,
        starredCount: starred.size,
      })
    }

    const difficulty = String(body?.difficulty || 'EASY').toUpperCase()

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

    // Store solve timestamp details
    const detailsSetting = await db.setting.findUnique({
      where: { userId_key: { userId: user.id, key: SOLVED_DETAILS_KEY } },
    })
    let details: Record<string, { solvedAt: string; difficulty: string }> = {}
    try {
      if (detailsSetting?.value) details = JSON.parse(detailsSetting.value)
    } catch {
      /* ignore */
    }
    const nowIso = new Date().toISOString()
    details[problemId] = { solvedAt: nowIso, difficulty }
    await db.setting.upsert({
      where: { userId_key: { userId: user.id, key: SOLVED_DETAILS_KEY } },
      create: { userId: user.id, key: SOLVED_DETAILS_KEY, value: JSON.stringify(details) },
      update: { value: JSON.stringify(details) },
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
      solvedDetails: details,
    })
  } catch (e) {
    console.error('sql-lab POST error', e)
    return NextResponse.json({ error: 'Failed to save progress' }, { status: 500 })
  }
}

// GET — MY solved problem ids + starred problem ids + solved timestamps
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const [solvedSetting, starredSetting, detailsSetting] = await Promise.all([
      db.setting.findUnique({
        where: { userId_key: { userId: user.id, key: SOLVED_KEY } },
      }),
      db.setting.findUnique({
        where: { userId_key: { userId: user.id, key: STARRED_KEY } },
      }),
      db.setting.findUnique({
        where: { userId_key: { userId: user.id, key: SOLVED_DETAILS_KEY } },
      }),
    ])

    const solvedIds = (solvedSetting?.value || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const starredIds = (starredSetting?.value || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    let solvedDetails: Record<string, { solvedAt: string; difficulty?: string }> = {}
    try {
      if (detailsSetting?.value) solvedDetails = JSON.parse(detailsSetting.value)
    } catch {
      /* ignore */
    }

    return NextResponse.json({
      solved: solvedIds,
      solvedCount: solvedIds.length,
      starred: starredIds,
      starredCount: starredIds.length,
      solvedDetails,
    })
  } catch (e) {
    console.error('sql-lab GET error', e)
    return NextResponse.json({ error: 'Failed to load progress' }, { status: 500 })
  }
}
