import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'
import { addXp } from '@/lib/server-xp'
import {
  pickDailyIds,
  CHALLENGE_SIZE,
  XP_CHALLENGE_PER_CORRECT,
  XP_CHALLENGE_PERFECT_BONUS,
} from '@/lib/gamification'
import { istDateString, istDateStringOffset } from '@/lib/ist-date'
import { getUserSelectedTopicIds } from '@/lib/user-scope'

export const dynamic = 'force-dynamic'

const challengeInclude = {
  topic: { select: { id: true, name: true, color: true, icon: true } },
}

// GET — today's 5 questions (deterministic) + MY completion status + 14-day history
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const today = istDateString()
    const selectedTopicIds = await getUserSelectedTopicIds(user.id)
    const allIds = (
      await db.question.findMany({
        where: selectedTopicIds ? { topicId: { in: selectedTopicIds } } : undefined,
        select: { id: true },
        orderBy: { id: 'asc' },
      })
    ).map((q) => q.id)
    const picked = pickDailyIds(allIds, today, CHALLENGE_SIZE)

    const questions = await db.question.findMany({
      where: { id: { in: picked } },
      include: challengeInclude,
    })
    // keep the deterministic order
    const ordered = picked
      .map((id) => questions.find((q) => q.id === id))
      .filter((q): q is (typeof questions)[number] => Boolean(q))

    const saved = await db.setting.findUnique({
      where: { userId_key: { userId: user.id, key: `challenge-${today}` } },
    })
    const done = Boolean(saved)
    const result = saved ? (JSON.parse(saved.value) as { score: number; total: number }) : null

    // last 14 days of MY challenge history
    const keys: { key: string; date: string }[] = []
    for (let i = 0; i < 14; i++) {
      const ds = istDateStringOffset(-i)
      keys.push({ key: `challenge-${ds}`, date: ds })
    }
    const rows = await db.setting.findMany({
      where: { userId: user.id, key: { in: keys.map((k) => k.key) } },
    })
    const map = new Map(rows.map((r) => [r.key, r.value]))
    const history = keys.map((k) => {
      const v = map.get(k.key)
      const parsed = v ? (JSON.parse(v) as { score: number; total: number }) : null
      return {
        date: k.date,
        label: `${Number(k.date.slice(8, 10))}/${Number(k.date.slice(5, 7))}`,
        score: parsed?.score ?? null,
        total: parsed?.total ?? CHALLENGE_SIZE,
      }
    })

    return NextResponse.json({
      date: today,
      total: ordered.length,
      done,
      score: result?.score ?? null,
      history,
      questions: done
        ? [] // cannot redo today's challenge
        : ordered.map((q) => ({
            id: q.id,
            question: q.question,
            answer: q.answer,
            explanation: q.explanation,
            explanationHi: q.explanationHi,
            answerHi: q.answerHi,
            diagram: q.diagram,
            hint: q.hint,
            memoryHook: q.memoryHook,
            difficulty: q.difficulty,
            topic: q.topic,
          })),
    })
  } catch (e) {
    console.error('challenge GET error', e)
    return NextResponse.json({ error: 'Failed to load challenge' }, { status: 500 })
  }
}

// POST — submit today's challenge results
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const results: { questionId: number; recalled: boolean }[] = body.results
    if (!Array.isArray(results)) {
      return NextResponse.json({ error: 'results required' }, { status: 400 })
    }

    const today = istDateString()
    const key = `challenge-${today}`
    if (
      await db.setting.findUnique({ where: { userId_key: { userId: user.id, key } } })
    ) {
      return NextResponse.json({ error: 'Challenge already completed today' }, { status: 409 })
    }

    const allIds = (await db.question.findMany({ select: { id: true }, orderBy: { id: 'asc' } })).map(
      (q) => q.id
    )
    const valid = new Set(pickDailyIds(allIds, today, CHALLENGE_SIZE))
    const score = results.filter((r) => valid.has(Number(r.questionId)) && r.recalled).length

    await db.setting.upsert({
      where: { userId_key: { userId: user.id, key } },
      create: { userId: user.id, key, value: JSON.stringify({ score, total: valid.size }) },
      update: { value: JSON.stringify({ score, total: valid.size }) },
    })

    const xpGained =
      score * XP_CHALLENGE_PER_CORRECT +
      (valid.size > 0 && score === valid.size ? XP_CHALLENGE_PERFECT_BONUS : 0)
    const { totalXp, level } = await addXp(user.id, xpGained)

    return NextResponse.json({ ok: true, score, total: valid.size, xpGained, totalXp, level })
  } catch (e) {
    console.error('challenge POST error', e)
    return NextResponse.json({ error: 'Failed to save challenge' }, { status: 500 })
  }
}
