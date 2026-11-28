const { PrismaClient } = require('@prisma/client')
const p = new PrismaClient()

async function main() {
  const probs = await p.codeProblem.findMany({ orderBy: { order: 'asc' } })
  console.log(`CODE PROBLEMS (${probs.length}):`)
  for (const x of probs) {
    const tests = JSON.parse(x.tests || '[]')
    console.log(`\n#${x.id} [${x.slug}] ${x.title} (${x.difficulty}, tag=${x.topicTag}, fn=${x.functionName}, xp=${x.xp})`)
    console.log(`   statement: ${x.statement.slice(0, 100).replace(/\n/g, ' ')}`)
    console.log(`   tests[0]: args=${JSON.stringify(tests[0]?.args).slice(0, 90)} expected=${JSON.stringify(tests[0]?.expected).slice(0, 50)} (n=${tests.length})`)
    console.log(`   starterJs: ${JSON.stringify(x.starterJs).slice(0, 110)}`)
  }

  const dsaTopics = await p.topic.findMany({ where: { OR: [{ name: { contains: 'DSA' } }, { name: { contains: 'LeetCode' } }] }, select: { id: true, name: true } })
  console.log('\nDSA-ish TOPICS:', JSON.stringify(dsaTopics))

  const dsaQs = await p.question.findMany({
    where: { topic: { name: { contains: 'DSA' } } },
    select: { id: true, question: true, tags: true },
    take: 400,
  })
  console.log(`\nDSA QUESTIONS (${dsaQs.length}) — LC refs:`)
  const lcMap = new Map()
  for (const q of dsaQs) {
    const m = q.question.match(/LC\s*(\d+)/i)
    if (m) lcMap.set(Number(m[1]), q.question.slice(0, 60))
  }
  console.log(`  ${dsaQs.length} questions, ${lcMap.size} with LC number`)
  const arr = [...lcMap.entries()].sort((a, b) => a[0] - b[0])
  console.log('  LC numbers:', arr.map(([n, t]) => `${n}:${t.slice(0, 30)}`).join(' | ').slice(0, 3000))
}

main().catch((e) => { console.error(e); process.exit(1) }).finally(() => p.$disconnect())
