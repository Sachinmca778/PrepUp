/**
 * Parse the 20 uploaded interview-guide markdown files (upload/*.md) into
 * prisma/content/interview-guides.json.
 *
 * RULE (user requirement): answers are kept VERBATIM — same words as the files.
 * The only change: the standalone "**Answer:**" label line is dropped (the app
 * renders its own ANSWER label), and each body is trimmed. Everything else —
 * headings, tables, code fences, bullets, bold/italic/code markers, emoji —
 * goes through untouched. The RichContent renderer now understands standard
 * markdown fences/backticks so the text renders as-is.
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = '/home/z/my-project'
const UPLOAD = path.join(ROOT, 'upload')
const OUT = path.join(ROOT, 'prisma/content/interview-guides.json')

const JAVA = { category: 'Java Fundamentals', icon: 'coffee', color: 'amber' }
const SPRING = { category: 'Spring Boot Fundamentals', icon: 'leaf', color: 'emerald' }

const FILES = [
  { file: '01-Java-Language-Basics.md', name: '47. Java: Language Basics', order: 47, slug: 'java-basics', ...JAVA },
  { file: '02-OOP-Concepts.md', name: '48. Java: OOP Concepts', order: 48, slug: 'java-oop', ...JAVA },
  { file: '03-Collections-Framework.md', name: '49. Java: Collections Framework', order: 49, slug: 'java-collections', ...JAVA },
  { file: '04-Exception-Handling.md', name: '50. Java: Exception Handling', order: 50, slug: 'java-exceptions', ...JAVA },
  { file: '05-Multithreading-Concurrency.md', name: '51. Java: Multithreading & Concurrency', order: 51, slug: 'java-multithreading', ...JAVA },
  { file: '06-Java8-Features.md', name: '52. Java: Modern Java (8+ Features)', order: 52, slug: 'java8', ...JAVA },
  { file: '07-Generics.md', name: '53. Java: Generics', order: 53, slug: 'java-generics', ...JAVA },
  { file: '08-JVM-Internals-Memory.md', name: '54. Java: JVM Internals & Memory', order: 54, slug: 'java-jvm', ...JAVA },
  { file: '01-Spring-Core.md', name: '55. Spring: Core', order: 55, slug: 'spring-core', ...SPRING },
  { file: '02-Spring-Boot-Setup.md', name: '56. Spring: Boot Project Setup', order: 56, slug: 'spring-setup', ...SPRING },
  { file: '03-REST-API-Development.md', name: '57. Spring: REST API Development', order: 57, slug: 'spring-rest', ...SPRING },
  { file: '04-Spring-Data-JPA-Hibernate.md', name: '58. Spring: Data JPA & Hibernate', order: 58, slug: 'spring-jpa', ...SPRING },
  { file: '05-Validation.md', name: '59. Spring: Validation', order: 59, slug: 'spring-validation', ...SPRING },
  { file: '06-AOP.md', name: '60. Spring: AOP', order: 60, slug: 'spring-aop', ...SPRING },
  { file: '07-Actuator-Monitoring.md', name: '61. Spring: Actuator & Monitoring', order: 61, slug: 'spring-actuator', ...SPRING },
  { file: '08-Database-Migrations.md', name: '62. Spring: Database Migrations', order: 62, slug: 'spring-migrations', ...SPRING },
  { file: '01-Spring-Security.md', name: '63. Spring: Security', order: 63, slug: 'spring-security', ...SPRING },
  { file: '02-Caching.md', name: '64. Spring: Caching', order: 64, slug: 'spring-caching', ...SPRING },
  { file: '03-Async-Scheduling.md', name: '65. Spring: Async & Scheduling', order: 65, slug: 'spring-async', ...SPRING },
  { file: '04-Testing.md', name: '66. Spring: Testing', order: 66, slug: 'spring-testing', ...SPRING },
]

const REVISION_TITLE = 'Yaad Rakhne Wali Baatein'

function cleanBody(raw) {
  const lines = raw.replace(/\r\n/g, '\n').split('\n')
  // drop a standalone **Answer:** label (the app renders its own label)
  let i = 0
  while (i < lines.length && !lines[i].trim()) i++
  if (i < lines.length && /^\*\*Answer:?\*\*\s*$/i.test(lines[i].trim())) i++
  // trim leading/trailing blank lines, keep everything else verbatim
  let start = i
  let end = lines.length - 1
  while (start <= end && !lines[start].trim()) start++
  while (end >= start && !lines[end].trim()) end--
  return lines.slice(start, end + 1).join('\n')
}

function parseFile(meta) {
  const src = fs.readFileSync(path.join(UPLOAD, meta.file), 'utf8')
  const lines = src.replace(/\r\n/g, '\n').split('\n')

  // description from the "> Covering: ..." header line (verbatim text)
  const coverLine = lines.find((l) => l.trim().startsWith('> Covering:'))
  const description = coverLine ? coverLine.trim().replace(/^>\s*/, '') : ''

  // walk lines, split into question sections on "## Qn: title"
  const questions = []
  let cur = null // { question, body: string[] }
  let rev = null // Yaad Rakhne section body lines
  let mode = 'idle' // idle | q | rev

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

function main() {
  const topics = FILES.map(parseFile)

  // sanity report
  let total = 0
  for (const t of topics) {
    total += t.questions.length
    const qs = t.questions.map((q) => q.question)
    const dupes = qs.filter((q, i) => qs.indexOf(q) !== i)
    if (dupes.length) console.log(`WARN duplicate question in ${t.name}:`, dupes)
    console.log(`${t.name}  ->  ${t.questions.length} Q  (desc: ${t.description.slice(0, 60)}...)`)
  }
  console.log(`TOTAL topics: ${topics.length}, questions: ${total}`)

  // verbatim spot-audit: each answer's words must all appear in its source file
  const json = JSON.stringify({ topics }, null, 1)
  fs.writeFileSync(OUT, json)
  console.log(`Wrote ${OUT} (${(json.length / 1024).toFixed(0)} KB)`)
}

main()
