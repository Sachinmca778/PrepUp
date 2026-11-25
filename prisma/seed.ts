import { PrismaClient } from '@prisma/client'
import { allContent } from './content'

const db = new PrismaClient()

async function main() {
  const totalQ = allContent.reduce((n, t) => n + t.questions.length, 0)
  console.log(`Seeding content: ${allContent.length} topics, ${totalQ} questions...`)
  await db.note.deleteMany()
  await db.progress.deleteMany()
  await db.reviewLog.deleteMany()
  await db.gameResult.deleteMany()
  await db.question.deleteMany()
  await db.quizAttempt.deleteMany()
  await db.topic.deleteMany()
  await db.studyLog.deleteMany()
  await db.setting.deleteMany()

  for (const t of allContent) {
    await db.topic.create({
      data: {
        name: t.name,
        description: t.description,
        color: t.color,
        icon: t.icon,
        order: t.order,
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
  }

  await db.setting.create({ data: { key: 'dailyGoal', value: '10' } })

  const topics = await db.topic.count()
  const questions = await db.question.count()
  console.log(`Done: ${topics} topics, ${questions} questions`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
