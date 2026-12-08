import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'
import {
  getUserSelectedTopicIds,
  saveUserSelectedTopicIds,
  getUserArchivedTopicIds,
  saveUserArchivedTopicIds,
  getUserArchivedQuestionIds,
  saveUserArchivedQuestionIds,
  getUserAllowedModules,
} from '@/lib/user-scope'

export const dynamic = 'force-dynamic'

// Per-user settings (dailyGoal, examDate, myTopicIds, archivedTopicIds, archivedQuestionIds, …) — every account keeps its own.
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const [goal, examDate, habitRhythmRow, myTopicIds, archivedTopicIds, archivedQuestionIds, allowedModules] = await Promise.all([
      db.setting.findUnique({ where: { userId_key: { userId: user.id, key: 'dailyGoal' } } }),
      db.setting.findUnique({ where: { userId_key: { userId: user.id, key: 'examDate' } } }),
      db.setting.findUnique({ where: { userId_key: { userId: user.id, key: 'habitRhythm' } } }),
      getUserSelectedTopicIds(user.id),
      getUserArchivedTopicIds(user.id),
      getUserArchivedQuestionIds(user.id),
      getUserAllowedModules(user.id),
    ])
    let habitRhythm: unknown = null
    if (habitRhythmRow?.value) {
      try {
        habitRhythm = JSON.parse(habitRhythmRow.value)
      } catch {
        habitRhythm = null
      }
    }
    return NextResponse.json({
      dailyGoal: Number(goal?.value ?? 10),
      examDate: examDate?.value ?? '',
      habitRhythm,
      myTopicIds,
      archivedTopicIds,
      archivedQuestionIds,
      allowedModules: user.isAdmin ? null : allowedModules,
    })
  } catch {
    return NextResponse.json({ dailyGoal: 10, examDate: '', myTopicIds: null, archivedTopicIds: [], archivedQuestionIds: [], allowedModules: null })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const out: Record<string, unknown> = { ok: true }

    if (body.dailyGoal !== undefined) {
      const n = Math.min(Math.max(Number(body.dailyGoal) || 10, 1), 200)
      await db.setting.upsert({
        where: { userId_key: { userId: user.id, key: 'dailyGoal' } },
        create: { userId: user.id, key: 'dailyGoal', value: String(n) },
        update: { value: String(n) },
      })
      out.dailyGoal = n
    }

    if (body.examDate !== undefined) {
      const v = typeof body.examDate === 'string' ? body.examDate : ''
      await db.setting.upsert({
        where: { userId_key: { userId: user.id, key: 'examDate' } },
        create: { userId: user.id, key: 'examDate', value: v },
        update: { value: v },
      })
      out.examDate = v
    }

    if (body.myTopicIds !== undefined) {
      const nextIds = body.myTopicIds === null ? null : Array.isArray(body.myTopicIds) ? body.myTopicIds : null
      out.myTopicIds = await saveUserSelectedTopicIds(user.id, nextIds)
    }

    if (body.archivedTopicIds !== undefined) {
      const nextIds = Array.isArray(body.archivedTopicIds) ? body.archivedTopicIds : []
      out.archivedTopicIds = await saveUserArchivedTopicIds(user.id, nextIds)
    }

    if (body.archivedQuestionIds !== undefined) {
      const nextIds = Array.isArray(body.archivedQuestionIds) ? body.archivedQuestionIds : []
      out.archivedQuestionIds = await saveUserArchivedQuestionIds(user.id, nextIds)
    }

    if (body.habitRhythm !== undefined && body.habitRhythm !== null) {
      const serialized = JSON.stringify(body.habitRhythm)
      if (serialized.length <= 100_000) {
        await db.setting.upsert({
          where: { userId_key: { userId: user.id, key: 'habitRhythm' } },
          create: { userId: user.id, key: 'habitRhythm', value: serialized },
          update: { value: serialized },
        })
        out.habitRhythm = body.habitRhythm
      }
    }

    return NextResponse.json(out)
  } catch (e) {
    console.error('settings error', e)
    return NextResponse.json({ error: 'Failed to save setting' }, { status: 500 })
  }
}
