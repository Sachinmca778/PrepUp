import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const MOODS = new Set(['GREAT', 'GOOD', 'OK', 'LOW'])

/** Upsert the end-of-day review (mood + what went well + what missed + tomorrow). */
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json().catch(() => null)
    const date = typeof body?.date === 'string' && DATE_RE.test(body.date) ? body.date : null
    if (!date) return NextResponse.json({ error: 'date required' }, { status: 400 })

    const mood = typeof body.mood === 'string' && MOODS.has(body.mood) ? body.mood : ''
    const win = typeof body.win === 'string' ? body.win.slice(0, 1000) : ''
    const miss = typeof body.miss === 'string' ? body.miss.slice(0, 1000) : ''
    const tomorrowNote = typeof body.tomorrowNote === 'string' ? body.tomorrowNote.slice(0, 1000) : ''

    const review = await db.dayReview.upsert({
      where: { userId_date: { userId: user.id, date } },
      create: { userId: user.id, date, mood, win, miss, tomorrowNote },
      update: { mood, win, miss, tomorrowNote },
    })
    return NextResponse.json(review)
  } catch (e) {
    console.error('day review error', e)
    return NextResponse.json({ error: 'Failed to save review' }, { status: 500 })
  }
}
