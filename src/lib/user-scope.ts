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

const ARCHIVED_TOPICS_KEY = 'archivedTopicIds'
const ARCHIVED_QUESTIONS_KEY = 'archivedQuestionIds'

async function getIdListSetting(userId: number, key: string): Promise<number[]> {
  try {
    const row = await db.setting.findUnique({
      where: { userId_key: { userId, key } },
    })
    if (!row || !row.value) return []
    const parsed = JSON.parse(row.value)
    if (!Array.isArray(parsed)) return []
    return [...new Set(parsed.map(Number).filter((n) => Number.isInteger(n) && n > 0))]
  } catch {
    return []
  }
}

async function saveIdListSetting(userId: number, key: string, ids: number[]): Promise<number[]> {
  const clean = [...new Set(ids.map(Number).filter((n) => Number.isInteger(n) && n > 0))]
  if (clean.length === 0) {
    await db.setting.deleteMany({ where: { userId, key } })
    return []
  }
  await db.setting.upsert({
    where: { userId_key: { userId, key } },
    create: { userId, key, value: JSON.stringify(clean) },
    update: { value: JSON.stringify(clean) },
  })
  return clean
}

export function getUserArchivedTopicIds(userId: number): Promise<number[]> {
  return getIdListSetting(userId, ARCHIVED_TOPICS_KEY)
}

export function saveUserArchivedTopicIds(userId: number, ids: number[]): Promise<number[]> {
  return saveIdListSetting(userId, ARCHIVED_TOPICS_KEY, ids)
}

export function getUserArchivedQuestionIds(userId: number): Promise<number[]> {
  return getIdListSetting(userId, ARCHIVED_QUESTIONS_KEY)
}

export function saveUserArchivedQuestionIds(userId: number, ids: number[]): Promise<number[]> {
  return saveIdListSetting(userId, ARCHIVED_QUESTIONS_KEY, ids)
}

export const ALL_MODULES = [
  'dashboard',
  'planner',
  'topics',
  'questions',
  'study',
  'cards',
  'mcq',
  'sql',
  'code',
  'games',
  'friends',
  'insights',
  'notes',
  'profile',
  'settings',
] as const

const ALLOWED_MODULES_SET = new Set<string>(ALL_MODULES)
const ALLOWED_MODULES_KEY = 'allowedModules'

/**
 * Returns the list of module keys allowed for a user by Admin,
 * or `null` when all modules are allowed (default).
 */
export async function getUserAllowedModules(userId: number): Promise<string[] | null> {
  try {
    const row = await db.setting.findUnique({
      where: { userId_key: { userId, key: ALLOWED_MODULES_KEY } },
    })
    if (!row || !row.value || row.value === 'ALL') return null
    const parsed = JSON.parse(row.value)
    if (!Array.isArray(parsed)) return null
    const clean = [...new Set(parsed.map(String).filter((k) => ALLOWED_MODULES_SET.has(k)))]
    return clean
  } catch {
    return null
  }
}

export async function saveUserAllowedModules(
  userId: number,
  modules: string[] | null
): Promise<string[] | null> {
  if (modules === null) {
    await db.setting.deleteMany({ where: { userId, key: ALLOWED_MODULES_KEY } })
    return null
  }
  const clean = [...new Set(modules.map(String).filter((k) => ALLOWED_MODULES_SET.has(k)))]
  // Always ensure settings & dashboard aren't accidentally omitted if empty, or allow explicit list + settings
  if (!clean.includes('settings')) clean.push('settings')
  await db.setting.upsert({
    where: { userId_key: { userId, key: ALLOWED_MODULES_KEY } },
    create: { userId, key: ALLOWED_MODULES_KEY, value: JSON.stringify(clean) },
    update: { value: JSON.stringify(clean) },
  })
  return clean
}
