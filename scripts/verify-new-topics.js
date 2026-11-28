// Verify DB answers are byte-identical to source files (no display mangling)
const { PrismaClient } = require('@prisma/client')
const fs = require('fs')
const p = new PrismaClient()

const FILES = [
  ['67. Microservices Architecture', '01-Microservices-Architecture.md'],
  ['68. Spring Cloud', '02-Spring-Cloud.md'],
  ['69. Kafka', '03-Kafka.md'],
  ['70. RabbitMQ', '04-RabbitMQ.md'],
  ['71. Docker & Containerization', '05-Docker-Containerization.md'],
  ['72. Design Patterns in Java', '06-Design-Patterns.md'],
  ['73. Performance & Optimization', '07-Performance-Optimization.md'],
  ['74. MySQL', '01-MySQL.md'],
  ['75. MongoDB', '02-MongoDB.md'],
  ['76. AWS Cloud', '03-AWS-Cloud.md'],
]

async function main() {
  let totalChecked = 0
  let totalMatch = 0
  const problems = []

  for (const [topicName, file] of FILES) {
    const src = fs.readFileSync('/home/z/my-project/upload/' + file, 'utf8').replace(/\r\n/g, '\n')
    const qs = await p.question.findMany({
      where: { topic: { name: topicName } },
      orderBy: { id: 'asc' },
    })

    let topicMatch = 0
    for (const q of qs) {
      totalChecked++
      // THE verbatim rule: the stored answer must be a byte-identical
      // substring of its source markdown file (parser only drops the
      // standalone **Answer:** label and trims blank lines). If any
      // characters (e.g. "[m" sequences) had been stripped or altered,
      // this substring test would fail.
      const ok = src.includes(q.answer) && q.answer.length > 50
      if (ok) {
        totalMatch++
        topicMatch++
      } else {
        problems.push({
          topic: topicName,
          q: q.question.slice(0, 60),
          len: q.answer.length,
        })
      }
    }
    console.log(`${topicName}: ${topicMatch}/${qs.length} verified verbatim`)
  }

  console.log(`\nTOTAL: ${totalMatch}/${totalChecked} answers byte-identical to source files`)
  if (problems.length) {
    console.log('PROBLEMS:', JSON.stringify(problems, null, 2))
    process.exit(1)
  }
  await p.$disconnect()
}
main().catch((e) => {
  console.error('ERR', e)
  process.exit(1)
})
