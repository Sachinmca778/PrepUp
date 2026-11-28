/* Quick DB inspection for cross-device sync debugging */
const { PrismaClient } = require('@prisma/client')
const db = new PrismaClient()

async function main() {
  const users = await db.user.findMany({ orderBy: { id: 'asc' } })
  console.log('== USERS ==')
  for (const u of users) console.log(`#${u.id} ${u.name} <${u.email}> created=${u.createdAt.toISOString().slice(0, 16)}`)

  const sessions = await db.studySession.findMany({ orderBy: { id: 'desc' }, take: 30 })
  console.log(`\n== STUDY SESSIONS (latest ${sessions.length}) ==`)
  for (const s of sessions)
    console.log(
      `#${s.id} u${s.userId} sid=${s.sid.slice(0, 18)} src=${s.source} date=${s.date} dur=${s.durationSec}s topic=${s.topicId ?? '-'} start=${s.startedAt.toISOString().slice(5, 16)}`
    )

  const counts = {}
  for (const [name, model] of Object.entries({
    planItems: db.planItem,
    dayReviews: db.dayReview,
    progress: db.progress,
    notes: db.note,
    reviewLogs: db.reviewLog,
    quizAttempts: db.quizAttempt,
    gameResults: db.gameResult,
    studyLogs: db.studyLog,
    settings: db.setting,
    highlights: db.highlight,
    questions: db.question,
    topics: db.topic,
    mcqs: db.mcqQuestion,
  })) {
    counts[name] = await model.count()
  }
  console.log('\n== TABLE COUNTS ==')
  console.log(JSON.stringify(counts, null, 2))

  const plans = await db.planItem.findMany({ orderBy: { id: 'desc' }, take: 15 })
  console.log(`\n== PLAN ITEMS (latest ${plans.length}) ==`)
  for (const p of plans)
    console.log(`#${p.id} u${p.userId} ${p.date} "${p.title}" status=${p.status} target=${p.targetCount} done=${p.doneCount}`)

  const settings = await db.setting.findMany()
  console.log('\n== SETTINGS ==')
  for (const s of settings) console.log(`${s.key} = ${s.value}`)

  const topics = await db.topic.findMany({ orderBy: { id: 'asc' }, select: { id: true, name: true, category: true } })
  console.log(`\n== TOPICS (${topics.length}) ==`)
  const byCat = {}
  for (const t of topics) {
    byCat[t.category] = byCat[t.category] || []
    byCat[t.category].push(`${t.id}:${t.name}`)
  }
  for (const [cat, list] of Object.entries(byCat)) console.log(`[${cat}] ${list.join(' | ')}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
}).finally(() => db.$disconnect())
