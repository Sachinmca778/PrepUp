// Seed Code Problems: fix slugs, add lcNum/starterJava to existing, insert new problems
const { PrismaClient } = require('@prisma/client')
const p = new PrismaClient()
const { updates, slugFixes } = require('./seed-data-a')
const b1 = require('./seed-data-b1')
const b2 = require('./seed-data-b2')
const news = [...b1, ...b2]

async function main() {
  // 1. fix malformed slugs
  for (const [bad, good] of Object.entries(slugFixes)) {
    const existing = await p.codeProblem.findUnique({ where: { slug: good } })
    if (existing) {
      console.log(`  skip slug fix ${bad} → ${good} (good slug already exists)`)
      // remove the malformed one if it exists
      const badRow = await p.codeProblem.findUnique({ where: { slug: bad } })
      if (badRow) {
        await p.codeProblem.delete({ where: { id: badRow.id } })
        console.log(`  deleted malformed duplicate ${bad}`)
      }
      continue
    }
    const r = await p.codeProblem.updateMany({ where: { slug: bad }, data: { slug: good } })
    console.log(`  slug fix ${bad} → ${good}: ${r.count} row(s)`)
  }

  // 2. update existing 20 with lcNum, topicTag, starterJava
  let updated = 0
  for (const u of updates) {
    const r = await p.codeProblem.updateMany({
      where: { slug: u.slug },
      data: { lcNum: u.lcNum, topicTag: u.topicTag, starterJava: u.starterJava },
    })
    updated += r.count
    if (r.count === 0) console.log(`  WARN: existing slug not found: ${u.slug}`)
  }
  console.log(`updated ${updated}/${updates.length} existing problems`)

  // 3. insert new problems (upsert by slug)
  let created = 0
  for (const n of news) {
    await p.codeProblem.upsert({
      where: { slug: n.slug },
      update: {
        title: n.title, difficulty: n.difficulty, topicTag: n.topicTag, statement: n.statement,
        examples: JSON.stringify(n.examples), constraints: n.constraints,
        functionName: n.functionName, starterJs: n.starterJs, starterPy: n.starterPy,
        starterJava: n.starterJava, tests: JSON.stringify(n.tests), hint: n.hint,
        xp: n.xp, order: n.order, lcNum: n.lcNum,
      },
      create: {
        slug: n.slug, title: n.title, difficulty: n.difficulty, topicTag: n.topicTag,
        statement: n.statement, examples: JSON.stringify(n.examples), constraints: n.constraints,
        functionName: n.functionName, starterJs: n.starterJs, starterPy: n.starterPy,
        starterJava: n.starterJava, tests: JSON.stringify(n.tests), hint: n.hint,
        xp: n.xp, order: n.order, lcNum: n.lcNum,
      },
    })
    created++
  }
  console.log(`upserted ${created} new problems`)

  const total = await p.codeProblem.count()
  const withLc = await p.codeProblem.count({ where: { lcNum: { not: null } } })
  const withJava = await p.codeProblem.count({ where: { NOT: { starterJava: '' } } })
  console.log(`\nTOTAL problems: ${total}, with LC number: ${withLc}, with Java starter: ${withJava}`)

  // sanity: all tests JSON parse
  const all = await p.codeProblem.findMany({ select: { slug: true, tests: true, functionName: true } })
  let bad = 0
  for (const x of all) {
    try {
      const t = JSON.parse(x.tests)
      if (!Array.isArray(t) || t.length === 0 || !t.every((c) => Array.isArray(c.args) && 'expected' in c)) throw new Error('bad shape')
    } catch (e) {
      bad++
      console.log(`  BAD tests for ${x.slug}: ${e.message}`)
    }
  }
  console.log(bad === 0 ? 'all tests JSON valid ✓' : `${bad} problems have bad tests JSON!`)
}

main().catch((e) => { console.error(e); process.exit(1) }).finally(() => p.$disconnect())
