// Audit DB contents for data-loss investigation
const { PrismaClient } = require('@prisma/client')
const p = new PrismaClient()

async function main() {
  const counts = {
    users: await p.user.count(),
    topics: await p.topic.count(),
    questions: await p.question.count(),
    mcq: await p.mcqQuestion.count(),
    progress: await p.progress.count(),
    topicReads: await p.topicRead.count(),
    planItems: await p.planItem.count(),
    studySessions: await p.studySession.count(),
    dayReviews: await p.dayReview.count(),
    codeProblems: await p.codeProblem.count(),
    codeSolves: await p.codeSolve.count(),
    notes: await p.note.count(),
    highlights: await p.highlight.count(),
    reviewLogs: await p.reviewLog.count(),
    quizAttempts: await p.quizAttempt.count(),
    gameResults: await p.gameResult.count(),
    studyLogs: await p.studyLog.count(),
    settings: await p.setting.count(),
  }
  console.log(JSON.stringify(counts, null, 2))

  const users = await p.user.findMany({ select: { id: true, name: true, email: true, createdAt: true } })
  console.log('\nUSERS:')
  users.forEach((u) => console.log(` #${u.id} ${u.name} <${u.email}> joined ${u.createdAt.toISOString().slice(0, 10)}`))

  const plans = await p.planItem.findMany({
    orderBy: { date: 'asc' },
    include: { user: { select: { email: true } }, topic: { select: { name: true } } },
    take: 50,
  })
  console.log(`\nPLAN ITEMS (${plans.length}):`)
  plans.forEach((i) =>
    console.log(` [${i.date}] "${i.title}" user=${i.user.email} topic=${i.topic?.name ?? '-'} status=${i.status} kind=${i.kind}`)
  )

  const reads = await p.topicRead.findMany({
    include: { user: { select: { email: true } }, topic: { select: { name: true } } },
    orderBy: { createdAt: 'asc' },
    take: 60,
  })
  console.log(`\nTOPIC READS (${reads.length}):`)
  reads.forEach((r) => console.log(` [${r.date}] ${r.topic.name} by ${r.user.email} at ${r.createdAt.toISOString()}`))

  const sessions = await p.studySession.groupBy({
    by: ['userId', 'date'],
    _sum: { durationSec: true },
    _count: { _all: true },
    orderBy: { date: 'asc' },
  })
  console.log(`\nSTUDY SESSIONS by user+date (${sessions.length}):`)
  sessions.forEach((s) => console.log(` [${s.date}] user#${s.userId} total=${s._sum.durationSec}s across ${s._count._all} sessions`))

  const reviews = await p.dayReview.findMany({ include: { user: { select: { email: true } } } })
  console.log(`\nDAY REVIEWS (${reviews.length}):`)
  reviews.forEach((r) => console.log(` [${r.date}] ${r.user.email} mood=${r.mood} win="${r.win.slice(0, 40)}"`))

  const pg = await p.progress.groupBy({ by: ['status'], _count: { _all: true } })
  console.log('\nPROGRESS by status:', JSON.stringify(pg))

  const probs = await p.codeProblem.findMany({ select: { id: true, slug: true, title: true, language: true }, take: 200 })
  console.log(`\nCODE PROBLEMS (${probs.length}):`)
  probs.forEach((x) => console.log(` #${x.id} ${x.slug} — ${x.title}`))
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => p.$disconnect())
