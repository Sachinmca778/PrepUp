import { PrismaClient } from '@prisma/client'
const db = new PrismaClient()
async function main() {
  const topics = await db.topic.findMany({ orderBy: { order: 'asc' }, select: { id: true, name: true, order: true, _count: { select: { questions: true } } } })
  for (const t of topics) console.log(t.order, '|', t.name, '|', t._count.questions)
  console.log('TOTAL topics:', topics.length, '| questions:', await db.question.count())
  const missingHi = await db.question.count({ where: { OR: [{ answerHi: null }, { explanationHi: null }] } })
  console.log('questions missing answerHi/explanationHi:', missingHi)
}
main().finally(() => db.$disconnect())
