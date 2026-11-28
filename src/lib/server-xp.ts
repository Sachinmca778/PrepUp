import { db } from '@/lib/db'
import { levelFromXp } from '@/lib/gamification'

/** Add XP to a user's account and return the new total + level */
export async function addXp(
  userId: number,
  amount: number
): Promise<{ totalXp: number; level: ReturnType<typeof levelFromXp> }> {
  const gained = Math.max(0, Math.round(amount))
  const user = await db.user.update({
    where: { id: userId },
    data: { xp: { increment: gained } },
    select: { xp: true },
  })
  return { totalXp: user.xp, level: levelFromXp(user.xp) }
}

export async function getXp(userId: number): Promise<number> {
  const user = await db.user.findUnique({ where: { id: userId }, select: { xp: true } })
  return user?.xp ?? 0
}
