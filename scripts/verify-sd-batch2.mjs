import { PrismaClient } from '@prisma/client'
import fs from 'node:fs'
const p = new PrismaClient()
const words = (s) => s.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean)
const files = {
  240: '01-SD-Fundamentals.md', 241: '02-Data-Storage-DB-Design.md', 242: '03-Scalability-Infrastructure.md',
  243: '04-Reliability-Fault-Tolerance.md', 244: '05-Famous-System-Designs.md',
}
async function main() {
  let mismatch = 0
  for (const [tid, f] of Object.entries(files)) {
    const src = fs.readFileSync(`/home/z/my-project/upload/${f}`, 'utf8')
    const t = await p.topic.findUnique({ where: { id: Number(tid) }, include: { questions: true } })
    for (const q of t.questions) {
      // every word of the DB answer must appear in the source file (verbatim rule)
      for (const w of words(q.answer)) {
        if (!src.includes(w)) { mismatch++; console.log(`MISMATCH in ${f}: "${q.question.slice(0,40)}" word "${w}"`); break }
      }
    }
    console.log(`${t.name}: ${t.questions.length} Q checked`)
  }
  console.log(mismatch === 0 ? 'ALL VERBATIM ✓' : `${mismatch} mismatches`)
}
main().finally(() => p.$disconnect())
