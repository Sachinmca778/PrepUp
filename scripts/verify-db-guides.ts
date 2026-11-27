import { PrismaClient } from '@prisma/client'
import fs from 'node:fs'
const p = new PrismaClient()
const words = (s: string) => s.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean)

async function main() {
  const guides = JSON.parse(fs.readFileSync('/home/z/my-project/prisma/content/interview-guides.json', 'utf8')).topics as any[]
  let total = 0, wordMismatch = 0
  for (const g of guides) {
    const t = await p.topic.findFirst({ where: { name: g.name }, include: { questions: true } })
    if (!t) { console.log(`MISSING TOPIC: ${g.name}`); continue }
    const status: string[] = []
    for (const q of g.questions) {
      total++
      const dbq = t.questions.find(x => x.question === q.question)
      if (!dbq) { status.push(`missingQ:${q.question.slice(0,30)}`); wordMismatch++; continue }
      if (JSON.stringify(words(dbq.answer)) !== JSON.stringify(words(q.answer))) { wordMismatch++; status.push(`wordDiff:${q.question.slice(0,30)}`) }
    }
    console.log(`${t.name} | Q in DB: ${t.questions.length}/${g.questions.length} | cat:${t.category} | icon:${t.icon} ${status.join('; ')}`)
  }
  console.log(`\nChecked ${total} questions; word mismatches: ${wordMismatch}`)
  const totQ = await p.question.count()
  console.log('DB total Q&A:', totQ)
}
main().then(()=>process.exit(0))
