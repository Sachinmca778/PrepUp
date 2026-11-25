import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const [totalQuestions, learned, revise, bookmark, customCount, notesCount] =
      await Promise.all([
        db.question.count(),
        db.progress.count({ where: { status: 'LEARNED' } }),
        db.progress.count({ where: { status: 'REVISE' } }),
        db.progress.count({ where: { status: 'BOOKMARK' } }),
        db.question.count({ where: { isCustom: true } }),
        db.note.count(),
      ])

    const attempts = await db.quizAttempt.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
    })

    const bestScore =
      attempts.length > 0
        ? Math.max(...attempts.map((a) => (a.totalQuestions > 0 ? Math.round((a.correct / a.totalQuestions) * 100) : 0)))
        : 0

    return NextResponse.json({
      totalQuestions,
      learned,
      revise,
      bookmark,
      customCount,
      notesCount,
      attempts,
      bestScore,
    })
  } catch (e) {
    console.error('stats error', e)
    return NextResponse.json({ error: 'Failed to load stats' }, { status: 500 })
  }
}
