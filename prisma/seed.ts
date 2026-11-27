import { PrismaClient } from '@prisma/client'
import { allContent, mcqPacks } from './content'

const db = new PrismaClient()

/**
 * Additive seeder: creates only MISSING topics / questions / MCQs.
 * User data (notes, highlights, progress, attempts, XP) is preserved.
 * Run with --reset to wipe everything and seed from scratch.
 */
async function main() {
  const RESET = process.argv.includes('--reset')

  const totalQ = allContent.reduce((n, t) => n + t.questions.length, 0)
  const totalMcq = mcqPacks.reduce((n, p) => n + p.mcqs.length, 0)
  console.log(
    `Seeding (additive): ${allContent.length} topics, ${totalQ} Q&A, ${totalMcq} MCQs${
      RESET ? ' [RESET MODE]' : ''
    }`
  )

  if (RESET) {
    await db.note.deleteMany()
    await db.progress.deleteMany()
    await db.reviewLog.deleteMany()
    await db.gameResult.deleteMany()
    await db.question.deleteMany()
    await db.mcqQuestion.deleteMany()
    await db.quizAttempt.deleteMany()
    await db.topic.deleteMany()
    await db.studyLog.deleteMany()
    await db.setting.deleteMany()
  }

  const mcqByTopicName = new Map(mcqPacks.map((p) => [p.topic.name, p.mcqs]))
  let topicsCreated = 0
  let topicsSkipped = 0
  let questionsCreated = 0
  let mcqsCreated = 0

  for (const t of allContent) {
    // find existing topic by name (no unique constraint on name)
    let topic = await db.topic.findFirst({ where: { name: t.name } })

    if (!topic) {
      topic = await db.topic.create({
        data: {
          name: t.name,
          description: t.description,
          color: t.color,
          icon: t.icon,
          order: t.order,
          category: t.category ?? 'General',
        },
      })
      topicsCreated++
    } else {
      // keep metadata fresh (description/color/icon/category may have been improved)
      await db.topic.update({
        where: { id: topic.id },
        data: {
          description: t.description,
          color: t.color,
          icon: t.icon,
          category: t.category ?? topic.category,
          order: t.order,
        },
      })
      topicsSkipped++
    }

    // ---- questions (match by text within the topic) ----
    if (t.questions.length > 0) {
      const existingQs = await db.question.findMany({
        where: { topicId: topic.id },
        select: { question: true },
      })
      const existingTexts = new Set(existingQs.map((q) => q.question))
      const missing = t.questions.filter((q) => !existingTexts.has(q.question))
      if (missing.length) {
        await db.question.createMany({
          data: missing.map((q) => ({
            topicId: topic.id,
            question: q.question,
            answer: q.answer,
            explanation: q.explanation ?? null,
            explanationHi: q.explanationHi ?? null,
            answerHi: q.answerHi ?? null,
            diagram: q.diagram ?? null,
            memoryHook: q.memoryHook ?? null,
            hint: q.hint ?? null,
            tags: q.tags ?? '',
            codeExample: q.codeExample ?? null,
            difficulty: q.difficulty,
          })),
        })
        questionsCreated += missing.length
      }
    }

    // ---- MCQ pack attached to this topic ----
    const pack = mcqByTopicName.get(t.name)
    if (pack && pack.length > 0) {
      const existingMcqs = await db.mcqQuestion.findMany({
        where: { topicId: topic.id },
        select: { question: true },
      })
      const existingTexts = new Set(existingMcqs.map((m) => m.question))
      const missing = pack.filter((m) => !existingTexts.has(m.question))
      if (missing.length) {
        await db.mcqQuestion.createMany({
          data: missing.map((m) => ({
            topicId: topic.id,
            question: m.question,
            optionA: m.optionA,
            optionB: m.optionB,
            optionC: m.optionC,
            optionD: m.optionD,
            correctIndex: m.correctIndex,
            explanation: m.explanation ?? null,
            explanationHi: m.explanationHi ?? null,
            codeExample: m.codeExample ?? null,
            difficulty: m.difficulty,
            tags: m.tags ?? '',
          })),
        })
        mcqsCreated += missing.length
      }
    }
  }

  // ensure the daily-goal setting exists
  if (!(await db.setting.findUnique({ where: { key: 'dailyGoal' } }))) {
    await db.setting.create({ data: { key: 'dailyGoal', value: '10' } })
  }

  const topics = await db.topic.count()
  const questions = await db.question.count()
  const mcqs = await db.mcqQuestion.count()
  console.log(
    `Done. +${topicsCreated} new topics (${topicsSkipped} already present), +${questionsCreated} questions, +${mcqsCreated} MCQs.`
  )
  console.log(`Database now has: ${topics} topics, ${questions} Q&A, ${mcqs} MCQs.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
