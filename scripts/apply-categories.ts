/**
 * Incremental content upgrade — safe to run on an existing database.
 * 1. Assigns categories to existing topics (Backend / DSA / QA).
 * 2. Creates the "SQL: 50 Practice MCQs" topic with 50 MCQs (idempotent).
 * Does NOT touch questions, progress, notes, highlights, or settings.
 */
import { PrismaClient } from '@prisma/client'
import { sqlMcqTopic, sqlMcqs } from '../prisma/content/sqlmcq'

const db = new PrismaClient()

function categoryFor(name: string, order: number): string {
  if (name.includes('DSA:')) return 'DSA & Problem Solving'
  if (name.includes('QA:')) return 'QA Engineering'
  if (order >= 1 && order <= 10) return 'Backend Development'
  return 'General'
}

async function main() {
  // 1. categorize existing topics
  const topics = await db.topic.findMany()
  let updated = 0
  for (const t of topics) {
    const cat = categoryFor(t.name, t.order)
    if (t.category !== cat) {
      await db.topic.update({ where: { id: t.id }, data: { category: cat } })
      updated++
      console.log(`  [category] ${t.name} -> ${cat}`)
    }
  }
  console.log(`Categorized ${updated} topics (unchanged: ${topics.length - updated})`)

  // 2. SQL MCQ topic (idempotent)
  let sqlTopic = await db.topic.findFirst({ where: { name: sqlMcqTopic.name } })
  if (!sqlTopic) {
    sqlTopic = await db.topic.create({
      data: {
        name: sqlMcqTopic.name,
        description: sqlMcqTopic.description,
        color: sqlMcqTopic.color,
        icon: sqlMcqTopic.icon,
        order: sqlMcqTopic.order,
        category: sqlMcqTopic.category,
      },
    })
    console.log(`Created topic: ${sqlTopic.name} (id ${sqlTopic.id})`)
  }

  const existingMcqs = await db.mcqQuestion.count({ where: { topicId: sqlTopic.id } })
  if (existingMcqs === 0) {
    await db.mcqQuestion.createMany({
      data: sqlMcqs.map((m) => ({
        topicId: sqlTopic!.id,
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
    console.log(`Inserted ${sqlMcqs.length} SQL MCQs`)
  } else {
    console.log(`SQL MCQs already present: ${existingMcqs}`)
  }

  const totalMcq = await db.mcqQuestion.count()
  console.log(`Done. Total MCQs in DB: ${totalMcq}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
