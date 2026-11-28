// Dump one full question to see exact field mapping convention
const { PrismaClient } = require('@prisma/client')
const p = new PrismaClient()

async function main() {
  const q = await p.question.findFirst({
    where: { topic: { name: { contains: 'Spring: Core' } } },
    orderBy: { id: 'asc' },
  })
  console.log('=== FULL QUESTION DUMP ===')
  console.log('--- question field ---')
  console.log(q.question)
  console.log('--- answer field (full) ---')
  console.log(q.answer)
  console.log('--- explanation field ---')
  console.log(JSON.stringify(q.explanation))
  console.log('--- explanationHi ---')
  console.log(JSON.stringify(q.explanationHi))
  console.log('--- answerHi ---')
  console.log(JSON.stringify(q.answerHi))
  console.log('--- memoryHook ---')
  console.log(JSON.stringify(q.memoryHook))
  console.log('--- hint ---')
  console.log(JSON.stringify(q.hint))
  console.log('--- codeExample ---')
  console.log(JSON.stringify((q.codeExample || '').slice(0, 200)))
  console.log('--- tags / difficulty ---')
  console.log(q.tags, '|', q.difficulty)
  await p.$disconnect()
}
main().catch((e) => {
  console.error('ERR', e)
  process.exit(1)
})
