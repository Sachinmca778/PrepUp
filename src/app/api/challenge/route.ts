import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { addXp } from '@/lib/server-xp'
import {
  pickDailyIds,
  todayKey,
  CHALLENGE_SIZE,
  XP_CHALLENGE_PER_CORRECT,
  XP_CHALLENGE_PERFECT_BONUS,
} from '@/lib/gamification'

export const dynamic = 'force-dynamic'

const challengeInclude = {
  topic: { select: { id: true, name: true, color: true, icon: true } },
}

function settingKey(dateStr: string) {
  return `challenge-${dateStr}`
}

// GET — today's 5 questions (deterministic) + completion status + 14-day history
export async function GET() {
  try {
    const today = todayKey()
    const allIds = (await db.question.findMany({ select: { id: true }, orderBy: { id: 'asc' } })).map(
      (q) => q.id
    )
    const picked = pickDailyIds(allIds, today, CHALLENGE_SIZE)

    const questions = await db.question.findMany({
      where: { id: { in: picked } },
      include: challengeInclude,
    })
    // keep the deterministic order
    const ordered = picked
      .map((id) => questions.find((q) => q.id === id))
      .filter((q): q is (typeof questions)[number] => Boolean(q))

    const saved = await db.setting.findUnique({ where: { key: settingKey(today) } })
    const done = Boolean(saved)
    const result = saved ? (JSON.parse(saved.value) as { score: number; total: number }) : null

    // last 14 days of challenge history
    const keys: string[] = []
    for (let i = 0; i < 14; i++) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      keys.push(settingKey(todayKey(d)))
    }
    const rows = await db.setting.findMany({ where: { key: { in: keys } } })
    const map = new Map(rows.map((r) => [r.key, r.value]))
    const history = keys.map((k, i) => {
      const v = map.get(k)
      const parsed = v ? (JSON.parse(v) as { score: number; total: number }) : null
      const d = new Date()
      d.setDate(d.getDate() - i)
      return {
        date: todayKey(d),
        label: `${d.getDate()}/${d.getMonth() + 1}`,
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
    const body = await req.json()
    const results: { questionId: number; recalled: boolean }[] = body.results
    if (!Array.isArray(results)) {
      return NextResponse.json({ error: 'results required' }, { status: 400 })
    }

    const today = todayKey()
    if (await db.setting.findUnique({ where: { key: settingKey(today) } })) {
      return NextResponse.json({ error: 'Challenge already completed today' }, { status: 409 })
    }

    const allIds = (await db.question.findMany({ select: { id: true }, orderBy: { id: 'asc' } })).map(
      (q) => q.id
    )
    const valid = new Set(pickDailyIds(allIds, today, CHALLENGE_SIZE))
    const score = results.filter((r) => valid.has(Number(r.questionId)) && r.recalled).length

    await db.setting.upsert({
      where: { key: settingKey(today) },
      create: { key: settingKey(today), value: JSON.stringify({ score, total: valid.size }) },
      update: { value: JSON.stringify({ score, total: valid.size }) },
    })

    const xpGained =
      score * XP_CHALLENGE_PER_CORRECT +
      (valid.size > 0 && score === valid.size ? XP_CHALLENGE_PERFECT_BONUS : 0)
    const { totalXp, level } = await addXp(xpGained)

    return NextResponse.json({ ok: true, score, total: valid.size, xpGained, totalXp, level })
  } catch (e) {
    console.error('challenge POST error', e)
    return NextResponse.json({ error: 'Failed to save challenge' }, { status: 500 })
  }
}
