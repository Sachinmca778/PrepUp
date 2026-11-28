import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'
import { addXp } from '@/lib/server-xp'
import { XP_GAME_PER_CORRECT } from '@/lib/gamification'
import { istDateString } from '@/lib/ist-date'

export const dynamic = 'force-dynamic'

type GamePayload = {
  game: 'CLOZE' | 'MATCH' | 'SPEED'
  results: { questionId: number; correct: boolean }[]
  timeTakenSec?: number
}

// POST — save a finished practice game to the user's account
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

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
        userId: user.id,
        questionId: Number(r.questionId),
        rating: r.correct ? 'GOOD' : 'AGAIN',
        recalled: !!r.correct,
        mode: 'GAME',
      })),
    })

    // count towards daily goal / streak / heatmap — IST day bucket
    const today = istDateString()
    await db.studyLog.upsert({
      where: { userId_date: { userId: user.id, date: today } },
      create: { userId: user.id, date: today, reviewed: results.length },
      update: { reviewed: { increment: results.length } },
    })

    const xpGained = correct * XP_GAME_PER_CORRECT
    const { totalXp, level } = await addXp(user.id, xpGained)

    const saved = await db.gameResult.create({
      data: {
        userId: user.id,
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
