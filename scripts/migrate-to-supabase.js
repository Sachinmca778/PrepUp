/**
 * Migrate SQLite data from db/custom.db into Supabase PostgreSQL using Prisma.
 * Usage: node scripts/migrate-to-supabase.js
 */
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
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

async function run() {
  console.log('🚀 Starting Data Migration to Supabase (PostgreSQL)...\n');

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

  // 3. Questions (batch insert in chunks)
  const questions = querySqlite('Question');
  console.log(`Found ${questions.length} Questions`);
  const chunkSize = 100;
  for (let i = 0; i < questions.length; i += chunkSize) {
    const chunk = questions.slice(i, i + chunkSize).map((q) => ({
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
    await prisma.question.createMany({ data: chunk, skipDuplicates: true });
  }

  // 4. McqQuestions
  const mcqs = querySqlite('McqQuestion');
  console.log(`Found ${mcqs.length} McqQuestions`);
  for (let i = 0; i < mcqs.length; i += chunkSize) {
    const chunk = mcqs.slice(i, i + chunkSize).map((m) => ({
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
    await prisma.mcqQuestion.createMany({ data: chunk, skipDuplicates: true });
  }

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

  // 6. Settings
  const settings = querySqlite('Setting');
  console.log(`Found ${settings.length} Settings`);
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
  const sessions = querySqlite('StudySession');
  console.log(`Found ${sessions.length} StudySessions`);
  for (let i = 0; i < sessions.length; i += chunkSize) {
    const chunk = sessions.slice(i, i + chunkSize).map((s) => ({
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
    await prisma.studySession.createMany({ data: chunk, skipDuplicates: true });
  }

  // 8. PlanItems
  const plans = querySqlite('PlanItem');
  console.log(`Found ${plans.length} PlanItems`);
  for (let i = 0; i < plans.length; i += chunkSize) {
    const chunk = plans.slice(i, i + chunkSize).map((pl) => ({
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
    await prisma.planItem.createMany({ data: chunk, skipDuplicates: true });
  }

  // 9. Highlights
  const highlights = querySqlite('Highlight');
  if (highlights.length) {
    console.log(`Found ${highlights.length} Highlights`);
    for (let i = 0; i < highlights.length; i += chunkSize) {
      const chunk = highlights.slice(i, i + chunkSize).map((h) => ({
        id: h.id,
        userId: h.userId,
        questionId: h.questionId,
        field: h.field || 'answer',
        text: h.text,
        color: h.color || 'yellow',
        createdAt: new Date(h.createdAt),
      }));
      await prisma.highlight.createMany({ data: chunk, skipDuplicates: true });
    }
  }

  // 10. Notes
  const notes = querySqlite('Note');
  if (notes.length) {
    console.log(`Found ${notes.length} Notes`);
    for (let i = 0; i < notes.length; i += chunkSize) {
      const chunk = notes.slice(i, i + chunkSize).map((n) => ({
        id: n.id,
        userId: n.userId,
        questionId: n.questionId,
        content: n.content,
        createdAt: new Date(n.createdAt),
      }));
      await prisma.note.createMany({ data: chunk, skipDuplicates: true });
    }
  }

  // 11. Progress
  const progress = querySqlite('Progress');
  if (progress.length) {
    console.log(`Found ${progress.length} Progress rows`);
    for (let i = 0; i < progress.length; i += chunkSize) {
      const chunk = progress.slice(i, i + chunkSize).map((pr) => ({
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
      await prisma.progress.createMany({ data: chunk, skipDuplicates: true });
    }
  }

  // 12. TopicRead
  const topicReads = querySqlite('TopicRead');
  if (topicReads.length) {
    console.log(`Found ${topicReads.length} TopicRead rows`);
    for (let i = 0; i < topicReads.length; i += chunkSize) {
      const chunk = topicReads.slice(i, i + chunkSize).map((tr) => ({
        id: tr.id,
        userId: tr.userId,
        topicId: tr.topicId,
        date: tr.date,
        createdAt: new Date(tr.createdAt),
      }));
      await prisma.topicRead.createMany({ data: chunk, skipDuplicates: true });
    }
  }

  // 13. CodeSolve
  const codeSolves = querySqlite('CodeSolve');
  if (codeSolves.length) {
    console.log(`Found ${codeSolves.length} CodeSolve rows`);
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
  }

  // 14. DayReview
  const dayReviews = querySqlite('DayReview');
  if (dayReviews.length) {
    console.log(`Found ${dayReviews.length} DayReview rows`);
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

  console.log('\n✅ Data Migration to Supabase Completed Successfully!');
}

run()
  .catch((e) => {
    console.error('Migration failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
