// Pure shared logic for gamification + learning features (safe on client & server)

// ---------------- XP & Levels ----------------

export const XP_REVIEW: Record<string, number> = {
  AGAIN: 2,
  HARD: 5,
  GOOD: 10,
  EASY: 8,
}
export const XP_EXPLAIN_BONUS = 5
export const XP_GAME_PER_CORRECT = 5
export const XP_MOCK_PER_CORRECT = 15
export const XP_MOCK_PERFECT_BONUS = 50

export const LEVEL_TITLES = [
  'Rookie',
  'Learner',
  'Grasper',
  'Thinker',
  'Achiever',
  'Sharp Mind',
  'Expert',
  'Master',
  'Grandmaster',
  'Legend',
  'Prep Immortal',
]

/** Total XP required to REACH a level (level 1 starts at 0) */
export function xpForLevel(level: number): number {
  if (level <= 1) return 0
  return 50 * (level - 1) * level
}

export function levelFromXp(xp: number) {
  let level = 1
  while (xpForLevel(level + 1) <= xp) level++
  const floor = xpForLevel(level)
  const next = xpForLevel(level + 1)
  const progress = next > floor ? Math.min(100, Math.round(((xp - floor) / (next - floor)) * 100)) : 100
  return {
    level,
    title: LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)],
    floor,
    next,
    progress,
  }
}

// ---------------- Keywords (Feynman mode) ----------------

const STOPWORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'to', 'of', 'in', 'on',
  'for', 'with', 'and', 'or', 'not', 'but', 'as', 'by', 'at', 'from', 'this', 'that', 'these',
  'those', 'it', 'its', 'into', 'can', 'will', 'would', 'should', 'may', 'might', 'must',
  'have', 'has', 'had', 'does', 'did', 'which', 'what', 'when', 'where', 'how', 'why', 'who',
  'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'than', 'too',
  'very', 'just', 'also', 'using', 'used', 'use', 'they', 'them', 'their', 'there', 'then',
  'your', 'you', 'like', 'get', 'gets', 'make', 'makes', 'made', 'over', 'under', 'about',
  'after', 'before', 'between', 'because', 'while', 'during', 'without', 'within', 'same',
])

function cleanWord(w: string): string {
  return w
    .toLowerCase()
    .replace(/[^a-z0-9+#.-]/g, '')
    .replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '')
}

/** Extract the most important concept words from a text */
export function extractKeywords(text: string, max = 8): string[] {
  const freq = new Map<string, number>()
  for (const raw of text.split(/\s+/)) {
    const w = cleanWord(raw)
    if (w.length >= 4 && !STOPWORDS.has(w) && !/^\d+$/.test(w)) {
      freq.set(w, (freq.get(w) ?? 0) + 1)
    }
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, max)
    .map((e) => e[0])
}

/** Compare a user-written explanation against expected keywords */
export function keywordCoverage(explanation: string, keywords: string[]) {
  const lower = ' ' + explanation.toLowerCase() + ' '
  const matched: string[] = []
  const missed: string[] = []
  for (const kw of keywords) {
    if (lower.includes(kw)) matched.push(kw)
    else missed.push(kw)
  }
  const score = keywords.length > 0 ? Math.round((matched.length / keywords.length) * 100) : 0
  return { matched, missed, score }
}

// ---------------- Cloze (fill in the blanks) ----------------

export type ClozeToken =
  | { type: 'text'; value: string }
  | { type: 'blank'; answer: string }

/** Turn an answer into a fill-in-the-blank exercise by hiding key terms */
export function buildCloze(answer: string, blankCount = 3): ClozeToken[] {
  const words = answer.split(/(\s+)/)
  const kwSet = new Set(extractKeywords(answer, 25))

  const candidates: number[] = []
  words.forEach((w, i) => {
    const clean = cleanWord(w)
    if (clean.length >= 4 && kwSet.has(clean)) candidates.push(i)
  })

  // pick distinct, spread-out keywords
  const chosen: number[] = []
  const used = new Set<string>()
  for (const i of candidates) {
    const clean = cleanWord(words[i])
    if (used.has(clean)) continue
    if (chosen.length > 0 && i - chosen[chosen.length - 1] < 4) continue
    chosen.push(i)
    used.add(clean)
    if (chosen.length >= blankCount) break
  }

  const tokens: ClozeToken[] = []
  let buf = ''
  words.forEach((w, i) => {
    if (chosen.includes(i)) {
      if (buf) {
        tokens.push({ type: 'text', value: buf })
        buf = ''
      }
      tokens.push({ type: 'blank', answer: w.replace(/[^A-Za-z0-9+#.-]/g, '') })
    } else {
      buf += w
    }
  })
  if (buf) tokens.push({ type: 'text', value: buf })
  return tokens
}

// ---------------- Badges ----------------

export type BadgeContext = {
  totalReviews: number
  streak: number
  bestDay: number
  topicsCount: number
  questionsCount: number
  notesCount: number
  masteredCount: number
  gamesPlayed: number
  bestMockPct: number
  bestGamePct: number
  explainCount: number
}

export type BadgeDef = {
  id: string
  icon: string
  name: string
  description: string
  check: (c: BadgeContext) => boolean
}

export const BADGES: BadgeDef[] = [
  { id: 'first-step', icon: '🌱', name: 'First Step', description: 'Complete your first review', check: (c) => c.totalReviews >= 1 },
  { id: 'streak-3', icon: '🔥', name: 'Getting Warm', description: 'Study 3 days in a row', check: (c) => c.streak >= 3 },
  { id: 'streak-7', icon: '⚡', name: 'Unstoppable', description: 'Study 7 days in a row', check: (c) => c.streak >= 7 },
  { id: 'century', icon: '💯', name: 'Century', description: 'Complete 100 reviews', check: (c) => c.totalReviews >= 100 },
  { id: 'big-day', icon: '🚀', name: 'Big Day', description: '50 reviews in a single day', check: (c) => c.bestDay >= 50 },
  { id: 'architect', icon: '🏗️', name: 'Deck Architect', description: 'Create 3 topics', check: (c) => c.topicsCount >= 3 },
  { id: 'creator', icon: '✍️', name: 'Content Creator', description: 'Add 50 questions', check: (c) => c.questionsCount >= 50 },
  { id: 'notes', icon: '📝', name: 'Note Keeper', description: 'Write 10 notes', check: (c) => c.notesCount >= 10 },
  { id: 'sharpshooter', icon: '🎯', name: 'Sharpshooter', description: 'Score 90%+ on a mock test (5+ Q)', check: (c) => c.bestMockPct >= 90 },
  { id: 'mastered', icon: '🧠', name: 'Memory Master', description: 'Get 10 cards to box 5', check: (c) => c.masteredCount >= 10 },
  { id: 'gamer', icon: '🎮', name: 'Challenger', description: 'Play 3 practice games', check: (c) => c.gamesPlayed >= 3 },
  { id: 'feynman', icon: '🧑‍🏫', name: 'Feynman Fan', description: 'Explain 10 cards in your own words', check: (c) => c.explainCount >= 10 },
]

export function evaluateBadges(ctx: BadgeContext): { unlocked: string[]; locked: BadgeDef[]; unlockedDefs: BadgeDef[] } {
  const unlockedDefs = BADGES.filter((b) => b.check(ctx))
  return {
    unlocked: unlockedDefs.map((b) => b.id),
    unlockedDefs,
    locked: BADGES.filter((b) => !b.check(ctx)),
  }
}

// ---------------- misc ----------------

export function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ---------------- Daily Challenge ----------------

export const CHALLENGE_SIZE = 5
export const XP_CHALLENGE_PER_CORRECT = 6
export const XP_CHALLENGE_PERFECT_BONUS = 25

/** Deterministic PRNG so the daily challenge is the same all day (GET + POST agree) */
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Pick `size` question ids deterministically from the given pool for a date */
export function pickDailyIds(ids: number[], dateStr: string, size = CHALLENGE_SIZE): number[] {
  let hash = 2166136261
  for (let i = 0; i < dateStr.length; i++) {
    hash ^= dateStr.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  const rand = mulberry32(hash >>> 0)
  const pool = [...ids]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, Math.min(size, pool.length))
}
