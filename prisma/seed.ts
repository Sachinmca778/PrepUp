import { PrismaClient } from '@prisma/client'
import { allContent, sqlMcqs } from './content'

const db = new PrismaClient()

async function main() {
  const totalQ = allContent.reduce((n, t) => n + t.questions.length, 0)
  console.log(`Seeding content: ${allContent.length} topics, ${totalQ} Q&A + ${sqlMcqs.length} MCQ questions...`)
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

  for (const t of allContent) {
    const topic = await db.topic.create({
      data: {
        name: t.name,
        description: t.description,
        color: t.color,
        icon: t.icon,
        order: t.order,
        category: t.category ?? 'General',
        questions: {
          create: t.questions.map((q) => ({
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
        },
      },
    })

    // attach the SQL MCQ pack to its topic
    if (t.name.startsWith('40.') && t.category === 'SQL & Database') {
      await db.mcqQuestion.createMany({
        data: sqlMcqs.map((m) => ({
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
    }
  }

  await db.setting.create({ data: { key: 'dailyGoal', value: '10' } })

  const topics = await db.topic.count()
  const questions = await db.question.count()
  const mcqs = await db.mcqQuestion.count()
  console.log(`Done: ${topics} topics, ${questions} Q&A, ${mcqs} MCQs`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
