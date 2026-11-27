/** Clean up test artifacts created during browser verification. */
const { PrismaClient } = require('/home/z/my-project/node_modules/@prisma/client')
const db = new PrismaClient()

async function main() {
  // highlights created during highlight testing
  const hl = await db.highlight.deleteMany({})
  console.log('highlights deleted:', hl.count)

  // star rating set on test question
  const stars = await db.question.updateMany({ data: { starRating: null } })
  console.log('star ratings cleared:', stars.count)

  // MCQ attempts recorded during testing
  const attempts = await db.quizAttempt.deleteMany({ where: { mode: 'MCQ' } })
  console.log('MCQ attempts deleted:', attempts.count)

  // XP back to pre-test value (15)
  await db.setting.upsert({
    where: { key: 'xp' },
    create: { key: 'xp', value: '15' },
    update: { value: '15' },
  })
  console.log('xp reset to 15')

  // today's study log back to pre-test value (2)
  const d = new Date()
  const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  await db.studyLog.updateMany({ where: { date: dateStr }, data: { reviewed: 2 } })
  console.log('studyLog for', dateStr, 'reset to 2')

  // final state
  console.log('--- final state ---')
  console.log('topics:', await db.topic.count())
  console.log('questions:', await db.question.count())
  console.log('mcqQuestions:', await db.mcqQuestion.count())
  console.log('highlights:', await db.highlight.count())
  console.log('attempts:', await db.quizAttempt.count())
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => db.$disconnect())
