import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const setting = await db.setting.findUnique({ where: { key: 'dailyGoal' } })
    return NextResponse.json({ dailyGoal: Number(setting?.value ?? 10) })
  } catch {
    return NextResponse.json({ dailyGoal: 10 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { dailyGoal } = await req.json()
    const n = Math.min(Math.max(Number(dailyGoal) || 10, 1), 200)
    await db.setting.upsert({
      where: { key: 'dailyGoal' },
      create: { key: 'dailyGoal', value: String(n) },
      update: { value: String(n) },
    })
    return NextResponse.json({ ok: true, dailyGoal: n })
  } catch (e) {
    console.error('settings error', e)
    return NextResponse.json({ error: 'Failed to save setting' }, { status: 500 })
  }
}
