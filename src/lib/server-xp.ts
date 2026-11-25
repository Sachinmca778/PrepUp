import { db } from '@/lib/db'
import { levelFromXp } from '@/lib/gamification'

/** Add XP to the single-user profile and return the new total + level */
export async function addXp(amount: number): Promise<{ totalXp: number; level: ReturnType<typeof levelFromXp> }> {
  const cur = await db.setting.findUnique({ where: { key: 'xp' } })
  const total = (cur ? Number(cur.value) || 0 : 0) + Math.max(0, Math.round(amount))
  await db.setting.upsert({
    where: { key: 'xp' },
    create: { key: 'xp', value: String(total) },
    update: { value: String(total) },
  })
  return { totalXp: total, level: levelFromXp(total) }
}

export async function getXp(): Promise<number> {
  const cur = await db.setting.findUnique({ where: { key: 'xp' } })
  return cur ? Number(cur.value) || 0 : 0
}
