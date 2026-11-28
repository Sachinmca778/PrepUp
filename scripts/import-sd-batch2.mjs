/**
 * Import the 5 missing System Design topics (batch 2) into the DB.
 * Answers are kept VERBATIM from the uploaded markdown files — same parser
 * rules as scripts/md-to-guides.mjs (drop the standalone "**Answer:**" label,
 * trim blank edges, everything else untouched).
 *
 * Topics added: order 77-81, category "System Design & Architecture".
 */
import fs from 'node:fs'
import path from 'node:path'
import { PrismaClient } from '@prisma/client'

const ROOT = '/home/z/my-project'
const UPLOAD = path.join(ROOT, 'upload')
const p = new PrismaClient()

const SD = { category: 'System Design & Architecture', icon: 'network', color: 'sky' }

const FILES = [
  { file: '01-SD-Fundamentals.md', name: '77. System Design Fundamentals', order: 77, slug: 'sd-fundamentals', ...SD },
  { file: '02-Data-Storage-DB-Design.md', name: '78. Data Storage & Database Design', order: 78, slug: 'sd-storage', ...SD },
  { file: '03-Scalability-Infrastructure.md', name: '79. Scalability & Infrastructure', order: 79, slug: 'sd-scalability', ...SD },
  { file: '04-Reliability-Fault-Tolerance.md', name: '80. Reliability & Fault Tolerance', order: 80, slug: 'sd-reliability', ...SD },
  { file: '05-Famous-System-Designs.md', name: '81. Famous System Design Problems', order: 81, slug: 'sd-famous', ...SD },
]

const REVISION_TITLE = 'Yaad Rakhne Wali Baatein'

function cleanBody(raw) {
  const lines = raw.replace(/\r\n/g, '\n').split('\n')
  let i = 0
  while (i < lines.length && !lines[i].trim()) i++
  if (i < lines.length && /^\*\*Answer:?\*\*\s*$/i.test(lines[i].trim())) i++
  let start = i
  let end = lines.length - 1
  while (start <= end && !lines[start].trim()) start++
  while (end >= start && !lines[end].trim()) end--
  return lines.slice(start, end + 1).join('\n')
}

function parseFile(meta) {
  const src = fs.readFileSync(path.join(UPLOAD, meta.file), 'utf8')
  const lines = src.replace(/\r\n/g, '\n').split('\n')

  const coverLine = lines.find((l) => l.trim().startsWith('> Covering:'))
  const description = coverLine ? coverLine.trim().replace(/^>\s*/, '') : ''

  const questions = []
  let cur = null
  let rev = null
  let mode = 'idle'

  for (const line of lines) {
    const qm = line.match(/^##\s+Q\d+:\s*(.+?)\s*$/)
    if (qm) {
      if (cur) questions.push({ ...cur, body: cleanBody(cur.body.join('\n')) })
      cur = { question: qm[1], body: [] }
      mode = 'q'
      continue
    }
    if (/^##\s+Yaad Rakhne Wali Baatein\s*$/.test(line)) {
      if (cur) questions.push({ ...cur, body: cleanBody(cur.body.join('\n')) })
      cur = null
      rev = []
      mode = 'rev'
      continue
    }
    if (mode === 'q' && cur) cur.body.push(line)
    else if (mode === 'rev' && rev) rev.push(line)
  }
  if (cur) questions.push({ ...cur, body: cleanBody(cur.body.join('\n')) })

  const out = questions.map((q) => ({
    question: q.question,
    answer: q.body,
    tags: `${meta.slug}, interview-prep`,
    difficulty: 'MEDIUM',
  }))
  if (rev && rev.some((l) => l.trim())) {
    out.push({
      question: REVISION_TITLE,
      answer: cleanBody(rev.join('\n')),
      tags: `${meta.slug}, revision`,
      difficulty: 'EASY',
    })
  }
  return { ...meta, description, questions: out }
}

async function main() {
  for (const meta of FILES) {
    const existing = await p.topic.findFirst({ where: { name: meta.name } })
    if (existing) {
      console.log(`SKIP (already exists): ${meta.name} — topic #${existing.id}, Q:${existing._count ?? '?'}`)
      continue
    }
    const parsed = parseFile(meta)
    const topic = await p.topic.create({
      data: {
        name: parsed.name,
        description: parsed.description,
        color: meta.color,
        icon: meta.icon,
        order: meta.order,
        category: meta.category,
        questions: {
          create: parsed.questions.map((q) => ({
            question: q.question,
            answer: q.answer,
            tags: q.tags,
            difficulty: q.difficulty,
          })),
        },
      },
    })
    console.log(`CREATED topic #${topic.id} "${topic.name}" with ${parsed.questions.length} questions (desc: ${parsed.description.slice(0, 50)}...)`)
  }
  const total = await p.question.count()
  const topics = await p.topic.count()
  console.log(`\nDB now: ${topics} topics, ${total} questions`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => p.$disconnect())
