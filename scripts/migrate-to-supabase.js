/**
 * Migrate SQLite data from db/custom.db into Supabase PostgreSQL using Prisma.
 * Resilient batching with retries and sequence sync.
 * Usage: node scripts/migrate-to-supabase.js
 */
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');

let prisma = new PrismaClient();
const SQLITE_DB = path.resolve(__dirname, '../db/custom.db');

if (!fs.existsSync(SQLITE_DB)) {
  console.error(`SQLite database not found at ${SQLITE_DB}`);
  process.exit(1);
}

function querySqlite(table) {
  try {
    const raw = execSync(`sqlite3 "${SQLITE_DB}" ".mode json" "SELECT * FROM \\"${table}\\";"`, {
      maxBuffer: 64 * 1024 * 1024,
    }).toString().trim();
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Could not read table ${table} from SQLite: ${err.message}`);
    return [];
  }
}

async function safeBatchInsert(modelName, data, chunkSize = 25) {
  const total = data.length;
  console.log(`Inserting ${total} items into ${modelName} (chunk size: ${chunkSize})...`);
  for (let i = 0; i < total; i += chunkSize) {
    const chunk = data.slice(i, i + chunkSize);
    let attempts = 4;
    while (attempts > 0) {
      try {
        await prisma[modelName].createMany({ data: chunk, skipDuplicates: true });
        break;
      } catch (err) {
        attempts--;
        console.warn(`\n⚠️ Chunk ${i}..${i + chunk.length} failed: ${err.message}. Retrying (${attempts} left)...`);
        if (attempts === 0) throw err;
        try { await prisma.$disconnect(); } catch (_) {}
        await new Promise((r) => setTimeout(r, 2000));
        prisma = new PrismaClient();
      }
    }
    process.stdout.write(`\r  Progress: ${Math.min(i + chunkSize, total)} / ${total}`);
    await new Promise((r) => setTimeout(r, 40));
  }
  console.log(`\n  ✅ ${modelName} done!`);
}

async function run() {
  console.log('🚀 Starting Resilient Data Migration to Supabase (PostgreSQL)...\n');

  // 1. Users
  const users = querySqlite('User');
  console.log(`Found ${users.length} Users`);
  for (const u of users) {
    await prisma.user.upsert({
      where: { id: u.id },
      update: {},
      create: {
        id: u.id,
        name: u.name,
        email: u.email,
        passwordHash: u.passwordHash,
        createdAt: new Date(u.createdAt),
        xp: u.xp || 0,
        isAdmin: Boolean(u.isAdmin),
      },
    });
  }
  console.log('  ✅ Users done!');

  // 2. Topics
  const topics = querySqlite('Topic');
  console.log(`Found ${topics.length} Topics`);
  for (const t of topics) {
    await prisma.topic.upsert({
      where: { id: t.id },
      update: {},
      create: {
        id: t.id,
        name: t.name,
        description: t.description || '',
        color: t.color || 'emerald',
        icon: t.icon || 'book',
        order: t.order || 0,
        category: t.category || 'General',
        createdAt: new Date(t.createdAt),
      },
    });
  }
  console.log('  ✅ Topics done!');

  // 3. Questions
  const questions = querySqlite('Question').map((q) => ({
    id: q.id,
    topicId: q.topicId,
    question: q.question,
    answer: q.answer,
    explanation: q.explanation ?? null,
    explanationHi: q.explanationHi ?? null,
    answerHi: q.answerHi ?? null,
    diagram: q.diagram ?? null,
    memoryHook: q.memoryHook ?? null,
    hint: q.hint ?? null,
    tags: q.tags || '',
    codeExample: q.codeExample ?? null,
    difficulty: q.difficulty || 'MEDIUM',
    starRating: q.starRating ?? null,
    createdAt: new Date(q.createdAt),
  }));
  await safeBatchInsert('question', questions, 25);

  // 4. McqQuestions
  const mcqs = querySqlite('McqQuestion').map((m) => ({
    id: m.id,
    topicId: m.topicId,
    question: m.question,
    optionA: m.optionA,
    optionB: m.optionB,
    optionC: m.optionC,
    optionD: m.optionD,
    correctIndex: m.correctIndex ?? 0,
    explanation: m.explanation ?? null,
    explanationHi: m.explanationHi ?? null,
    codeExample: m.codeExample ?? null,
    difficulty: m.difficulty || 'MEDIUM',
    tags: m.tags || '',
    createdAt: new Date(m.createdAt),
  }));
  await safeBatchInsert('mcqQuestion', mcqs, 25);

  // 5. CodeProblems
  const problems = querySqlite('CodeProblem');
  console.log(`Found ${problems.length} CodeProblems`);
  for (const p of problems) {
    await prisma.codeProblem.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        slug: p.slug,
        title: p.title,
        difficulty: p.difficulty || 'EASY',
        topicTag: p.topicTag || '',
        statement: p.statement || '',
        examples: p.examples || '[]',
        constraints: p.constraints || '',
        functionName: p.functionName,
        starterJs: p.starterJs || '',
        starterPy: p.starterPy || '',
        starterJava: p.starterJava || '',
        tests: p.tests || '[]',
        hint: p.hint || '',
        xp: p.xp || 10,
        order: p.order || 0,
        lcNum: p.lcNum ?? null,
        createdAt: new Date(p.createdAt),
      },
    });
  }
  console.log('  ✅ CodeProblems done!');

  // 6. Settings
  const settings = querySqlite('Setting');
  for (const s of settings) {
    await prisma.setting.upsert({
      where: { id: s.id },
      update: {},
      create: {
        id: s.id,
        userId: s.userId,
        key: s.key,
        value: s.value,
      },
    });
  }

  // 7. StudySessions
  const sessions = querySqlite('StudySession').map((s) => ({
    id: s.id,
    sid: s.sid,
    userId: s.userId,
    topicId: s.topicId ?? null,
    source: s.source || 'APP',
    date: s.date,
    startedAt: new Date(s.startedAt),
    endedAt: s.endedAt ? new Date(s.endedAt) : null,
    durationSec: s.durationSec || 0,
  }));
  if (sessions.length) await safeBatchInsert('studySession', sessions, 50);

  // 8. PlanItems
  const plans = querySqlite('PlanItem').map((pl) => ({
    id: pl.id,
    userId: pl.userId,
    date: pl.date,
    title: pl.title,
    topicId: pl.topicId ?? null,
    targetCount: pl.targetCount || 0,
    doneCount: pl.doneCount || 0,
    status: pl.status || 'PENDING',
    notes: pl.notes || '',
    position: pl.position || 0,
    kind: pl.kind || 'STUDY',
    refKey: pl.refKey || '',
    createdAt: new Date(pl.createdAt),
    completedAt: pl.completedAt ? new Date(pl.completedAt) : null,
  }));
  if (plans.length) await safeBatchInsert('planItem', plans, 50);

  // 9. Highlights
  const highlights = querySqlite('Highlight').map((h) => ({
    id: h.id,
    userId: h.userId,
    questionId: h.questionId,
    field: h.field || 'answer',
    text: h.text,
    color: h.color || 'yellow',
    createdAt: new Date(h.createdAt),
  }));
  if (highlights.length) await safeBatchInsert('highlight', highlights, 50);

  // 10. Notes
  const notes = querySqlite('Note').map((n) => ({
    id: n.id,
    userId: n.userId,
    questionId: n.questionId,
    content: n.content,
    createdAt: new Date(n.createdAt),
  }));
  if (notes.length) await safeBatchInsert('note', notes, 50);

  // 11. Progress
  const progress = querySqlite('Progress').map((pr) => ({
    id: pr.id,
    userId: pr.userId,
    questionId: pr.questionId,
    status: pr.status || 'NEW',
    box: pr.box || 0,
    starRating: pr.starRating ?? null,
    nextReviewAt: pr.nextReviewAt ? new Date(pr.nextReviewAt) : null,
    lastReviewedAt: pr.lastReviewedAt ? new Date(pr.lastReviewedAt) : null,
    revisionCount: pr.revisionCount || 0,
    correctCount: pr.correctCount || 0,
    wrongCount: pr.wrongCount || 0,
  }));
  if (progress.length) await safeBatchInsert('progress', progress, 50);

  // 12. TopicRead
  const topicReads = querySqlite('TopicRead').map((tr) => ({
    id: tr.id,
    userId: tr.userId,
    topicId: tr.topicId,
    date: tr.date,
    createdAt: new Date(tr.createdAt),
  }));
  if (topicReads.length) await safeBatchInsert('topicRead', topicReads, 50);

  // 13. CodeSolve
  const codeSolves = querySqlite('CodeSolve');
  for (const cs of codeSolves) {
    await prisma.codeSolve.upsert({
      where: { id: cs.id },
      update: {},
      create: {
        id: cs.id,
        userId: cs.userId,
        problemId: cs.problemId,
        language: cs.language || 'javascript',
        solvedAt: new Date(cs.solvedAt),
      },
    });
  }

  // 14. DayReview
  const dayReviews = querySqlite('DayReview');
  for (const dr of dayReviews) {
    await prisma.dayReview.upsert({
      where: { id: dr.id },
      update: {},
      create: {
        id: dr.id,
        userId: dr.userId,
        date: dr.date,
        mood: dr.mood || '',
        win: dr.win || '',
        miss: dr.miss || '',
        tomorrowNote: dr.tomorrowNote || '',
        createdAt: new Date(dr.createdAt),
        updatedAt: new Date(dr.updatedAt || dr.createdAt),
      },
    });
  }

  // 15. Reset PostgreSQL auto-increment sequences
  console.log('\n🔄 Syncing PostgreSQL primary key sequences...');
  const tables = [
    'User', 'Topic', 'Question', 'McqQuestion', 'Highlight', 'Progress',
    'Note', 'QuizAttempt', 'StudyLog', 'Setting', 'ReviewLog', 'GameResult',
    'StudySession', 'PlanItem', 'TopicRead', 'CodeProblem', 'CodeSolve', 'DayReview'
  ];
  for (const table of tables) {
    try {
      await prisma.$executeRawUnsafe(
        `SELECT setval(pg_get_serial_sequence('"${table}"', 'id'), coalesce(max(id), 1)) FROM "${table}";`
      );
    } catch {
      // Ignore if table has no serial sequence
    }
  }

  console.log('\n🎉 ALL Data Successfully Migrated to Supabase!');
}

run()
  .catch((e) => {
    console.error('\n❌ Migration failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    try { await prisma.$disconnect(); } catch (_) {}
  });
