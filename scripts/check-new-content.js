/* Check the 16 newly seeded topics for leftover LaTeX */
const { PrismaClient } = require('@prisma/client')
const db = new PrismaClient()

async function main() {
  const topics = await db.topic.findMany({ where: { id: { gte: 265 } }, select: { id: true, name: true } })
  const ids = topics.map((t) => t.id)
  const qs = await db.question.findMany({ where: { topicId: { in: ids } } })
  console.log('new questions:', qs.length)
  let bad = 0
  for (const q of qs) {
    const issues = []
    if (/\\frac/.test(q.answer)) issues.push('\\frac')
    if (/\\text/.test(q.answer)) issues.push('\\text')
    if (/\$/.test(q.answer)) issues.push('dollar')
    const cmds = q.answer.match(/\\[a-zA-Z]{2,}/g)
    if (cmds) issues.push('cmd:' + [...new Set(cmds)].slice(0, 3).join(','))
    if (issues.length) {
      bad++
      const snip = (q.answer.match(/.{0,50}(\\frac|\\text|\$|\\[a-zA-Z]{2,}).{0,50}/) || [''])[0]
      console.log(`Q${q.id} topic ${q.topicId} | ${issues.join(',')} | ${snip.replace(/\n/g, ' ')}`)
    }
  }
  console.log('total bad:', bad)
}

main().catch((e) => { console.error(e); process.exit(1) }).finally(() => db.$disconnect())
