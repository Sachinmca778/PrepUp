import { db } from '@/lib/db'

const SETTING_KEY = 'myTopicIds'

/**
 * Returns the user's selected topic IDs for personalizing the study scope,
 * or `null` when no filter is active (all topics visible).
 */
export async function getUserSelectedTopicIds(userId: number): Promise<number[] | null> {
  try {
    const row = await db.setting.findUnique({
      where: { userId_key: { userId, key: SETTING_KEY } },
    })
    if (!row || !row.value || row.value === 'ALL') return null
    const parsed = JSON.parse(row.value)
    if (!Array.isArray(parsed)) return null
    const ids = [...new Set(parsed.map(Number).filter((n) => Number.isInteger(n) && n > 0))]
    return ids.length > 0 ? ids : null
  } catch {
    return null
  }
}

/**
 * Persists the user's selected topic IDs, or clears the filter when `null`.
 */
export async function saveUserSelectedTopicIds(
  userId: number,
  topicIds: number[] | null
): Promise<number[] | null> {
  if (topicIds === null) {
    await db.setting.deleteMany({
      where: { userId, key: SETTING_KEY },
    })
    return null
  }
  const clean = [...new Set(topicIds.map(Number).filter((n) => Number.isInteger(n) && n > 0))]
  if (clean.length === 0) {
    await db.setting.deleteMany({
      where: { userId, key: SETTING_KEY },
    })
    return null
  }
  await db.setting.upsert({
    where: { userId_key: { userId, key: SETTING_KEY } },
    create: { userId, key: SETTING_KEY, value: JSON.stringify(clean) },
    update: { value: JSON.stringify(clean) },
  })
  return clean
}
