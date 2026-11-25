import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { addXp } from '@/lib/server-xp'
import { XP_GAME_PER_CORRECT } from '@/lib/gamification'

export const dynamic = 'force-dynamic'

type GamePayload = {
  game: 'CLOZE' | 'MATCH' | 'SPEED'
  results: { questionId: number; correct: boolean }[]
  timeTakenSec?: number
}

function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`
}

// POST — save a finished practice game: logs every card, awards XP
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GamePayload
    const game = body?.game
    if (!['CLOZE', 'MATCH', 'SPEED'].includes(game)) {
      return NextResponse.json({ error: 'Invalid game' }, { status: 400 })
    }
    const results = Array.isArray(body.results)
      ? body.results.filter((r) => r && Number(r.questionId) > 0)
      : []
    if (results.length === 0) {
      return NextResponse.json({ error: 'No results submitted' }, { status: 400 })
    }

    const correct = results.filter((r) => r.correct).length

    // log every card so weak-spot analytics picks up game mistakes
    await db.reviewLog.createMany({
      data: results.map((r) => ({
        questionId: Number(r.questionId),
        rating: r.correct ? 'GOOD' : 'AGAIN',
        recalled: !!r.correct,
        mode: 'GAME',
      })),
    })

    // count towards daily goal / streak / heatmap
    await db.studyLog.upsert({
      where: { date: todayStr() },
      create: { date: todayStr(), reviewed: results.length },
      update: { reviewed: { increment: results.length } },
    })

    const xpGained = correct * XP_GAME_PER_CORRECT
    const { totalXp, level } = await addXp(xpGained)

    const saved = await db.gameResult.create({
      data: {
        game,
        totalQuestions: results.length,
        correct,
        timeTakenSec: Math.max(0, Math.round(Number(body.timeTakenSec) || 0)),
        xpEarned: xpGained,
      },
    })

    return NextResponse.json(
      { ok: true, correct, total: results.length, xpGained, totalXp, level, result: saved },
      { status: 201 }
    )
  } catch (e) {
    console.error('games POST error', e)
    return NextResponse.json({ error: 'Failed to save game' }, { status: 500 })
  }
}
