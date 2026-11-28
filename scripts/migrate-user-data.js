/**
 * Multi-user migration:
 *  1. Snapshot old global user-data rows (Setting, StudyLog, Highlight)
 *  2. (run `bunx prisma db push` separately)
 *  3. Backfill: assign the old global data to the owner account (first user),
 *     promote the owner to admin, move XP onto the User row.
 *
 * Usage:
 *   node scripts/migrate-user-data.js snapshot   # before db push
 *   node scripts/migrate-user-data.js backfill   # after db push
 */
const fs = require('fs')
const path = require('path')
const { PrismaClient } = require('@prisma/client')
const db = new PrismaClient()

const SNAP = path.join(__dirname, 'migration-snapshot.json')
const OWNER_EMAIL = 'sachin.k07022001@gmail.com'

async function snapshot() {
  const [users, settings, studyLogs, highlights, notes, progress, reviewLogs, quizAttempts, gameResults] =
    await Promise.all([
      db.user.findMany({ select: { id: true, name: true, email: true, createdAt: true } }),
      db.setting.findMany(),
      db.studyLog.findMany(),
      db.highlight.findMany(),
      db.note.findMany(),
      db.progress.findMany(),
      db.reviewLog.findMany(),
      db.quizAttempt.findMany(),
      db.gameResult.findMany(),
    ])
  const snap = {
    users,
    settings,
    studyLogs,
    highlights,
    notes,
    progress,
    reviewLogs,
    quizAttempts,
    gameResults,
    counts: {
      topics: await db.topic.count(),
      questions: await db.question.count(),
      mcqs: await db.mcqQuestion.count(),
    },
  }
  fs.writeFileSync(SNAP, JSON.stringify(snap, null, 2))
  console.log('Snapshot saved:', {
    users: users.length,
    settings: settings.length,
    studyLogs: studyLogs.length,
    highlights: highlights.length,
    notes: notes.length,
    progress: progress.length,
    reviewLogs: reviewLogs.length,
    quizAttempts: quizAttempts.length,
    gameResults: gameResults.length,
    contentCounts: snap.counts,
  })
}

async function backfill() {
  if (!fs.existsSync(SNAP)) throw new Error('Run snapshot first')
  const snap = JSON.parse(fs.readFileSync(SNAP, 'utf-8'))

  // Owner = the real account (registered first among real users)
  let owner = await db.user.findUnique({ where: { email: OWNER_EMAIL } })
  if (!owner) {
    const candidates = snap.users.filter((u) => !u.email.includes('qa.browser'))
    const fallback = candidates[0] || snap.users[0]
    owner = await db.user.findUnique({ where: { id: fallback.id } })
  }
  if (!owner) throw new Error('No owner user found')
  console.log('Owner:', owner.id, owner.email)

  // promote owner to admin
  await db.user.update({ where: { id: owner.id }, data: { isAdmin: true } })

  // XP from old global setting
  const xpSetting = snap.settings.find((s) => s.key === 'xp')
  if (xpSetting) {
    await db.user.update({ where: { id: owner.id }, data: { xp: Number(xpSetting.value) || 0 } })
    console.log('XP restored to owner:', xpSetting.value)
  }

  // per-user settings (dailyGoal, examDate, sql-lab-solved, challenge-*)
  for (const s of snap.settings) {
    if (s.key === 'xp') continue
    await db.setting
      .upsert({
        where: { userId_key: { userId: owner.id, key: s.key } },
        create: { userId: owner.id, key: s.key, value: s.value },
        update: { value: s.value },
      })
      .catch(async () => {
        await db.setting.create({ data: { userId: owner.id, key: s.key, value: s.value } })
      })
  }

  // study logs (streak data)
  for (const l of snap.studyLogs) {
    await db.studyLog
      .upsert({
        where: { userId_date: { userId: owner.id, date: l.date } },
        create: { userId: owner.id, date: l.date, reviewed: l.reviewed },
        update: { reviewed: l.reviewed },
      })
      .catch(async () => {
        await db.studyLog.create({ data: { userId: owner.id, date: l.date, reviewed: l.reviewed } })
      })
  }

  // highlights (still existing rows lack userId → set it; otherwise recreate)
  const existingHl = await db.highlight.findMany()
  if (existingHl.length > 0) {
    await db.highlight.updateMany({ where: { userId: 0 }, data: { userId: owner.id } }).catch(() => {})
    const orphans = await db.highlight.findMany({ where: { userId: null } })
    for (const h of orphans) {
      await db.highlight.update({ where: { id: h.id }, data: { userId: owner.id } }).catch(() => {})
    }
    console.log('Highlights in db:', existingHl.length)
  } else {
    for (const h of snap.highlights) {
      await db.highlight
        .create({
          data: {
            userId: owner.id,
            questionId: h.questionId,
            field: h.field,
            text: h.text,
            color: h.color,
          },
        })
        .catch((e) => console.log('highlight skipped:', e.message))
    }
    console.log('Highlights recreated:', snap.highlights.length)
  }

  // notes / progress / reviewLogs / attempts / games (snap had none, but be thorough)
  for (const n of snap.notes) {
    await db.note
      .create({ data: { userId: owner.id, questionId: n.questionId, content: n.content } })
      .catch(() => {})
  }
  for (const p of snap.progress) {
    await db.progress
      .create({
        data: {
          userId: owner.id,
          questionId: p.questionId,
          status: p.status,
          box: p.box,
          nextReviewAt: p.nextReviewAt ? new Date(p.nextReviewAt) : null,
          lastReviewedAt: p.lastReviewedAt ? new Date(p.lastReviewedAt) : null,
          revisionCount: p.revisionCount,
          correctCount: p.correctCount,
          wrongCount: p.wrongCount,
          starRating: p.starRating ?? null,
        },
      })
      .catch(() => {})
  }
  for (const r of snap.reviewLogs) {
    await db.reviewLog
      .create({
        data: {
          userId: owner.id,
          questionId: r.questionId,
          rating: r.rating,
          confidence: r.confidence,
          recalled: r.recalled,
          explained: r.explained,
          mode: r.mode,
          reviewedAt: r.reviewedAt ? new Date(r.reviewedAt) : new Date(),
        },
      })
      .catch(() => {})
  }

  // verify content untouched
  const counts = {
    topics: await db.topic.count(),
    questions: await db.question.count(),
    mcqs: await db.mcqQuestion.count(),
    users: await db.user.count(),
    studySessions: await db.studySession.count(),
    planItems: await db.planItem.count(),
  }
  console.log('Post-migration counts:', counts)
  console.log('Expected content counts:', snap.counts)
}

const cmd = process.argv[2]
;(cmd === 'backfill' ? backfill() : snapshot())
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
