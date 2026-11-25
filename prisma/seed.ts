import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

const topics = [
  {
    name: 'Java Basics (Demo)',
    description: 'Sample topic — edit or delete this and add your own',
    color: 'amber',
    icon: 'code',
    order: 1,
  },
  {
    name: 'SQL Basics (Demo)',
    description: 'Sample topic — edit or delete this and add your own',
    color: 'cyan',
    icon: 'database',
    order: 2,
  },
]

const questions = [
  {
    topic: 'Java Basics (Demo)',
    question: 'What is the JVM?',
    answer:
      'JVM (Java Virtual Machine) is the runtime engine that executes Java bytecode. It makes Java platform-independent — "write once, run anywhere".',
    explanation:
      'JVM = Java ka engine. .class file (bytecode) ko run karta hai. Isi liye same code Windows, Linux, Mac sab pe chalta hai.',
    hint: 'Think about what actually executes your .class file on any OS.',
    tags: 'core-java, fundamentals',
    difficulty: 'EASY',
  },
  {
    topic: 'Java Basics (Demo)',
    question: 'JDK vs JRE vs JVM — what is the difference?',
    answer:
      'JDK = JRE + development tools (compiler javac, debugger). JRE = JVM + core libraries. JVM = executes bytecode. So JDK contains JRE, which contains JVM.',
    explanation: 'JDK full package (developer ke liye), JRE runtime (user ke liye), JVM engine (code chalane wala).',
    memoryHook: 'Nesting dolls: JVM inside JRE inside JDK — "JDK has the kit, JRE just runs it, JVM is the engine".',
    hint: 'Which one is the superset that developers install?',
    tags: 'core-java, frequently-asked',
    difficulty: 'MEDIUM',
  },
  {
    topic: 'Java Basics (Demo)',
    question: 'Why is String immutable in Java?',
    answer:
      'Security (safe keys, class loading), thread-safety, and String pool caching. If strings were mutable, hashing and sharing would break. Use StringBuilder when you need a mutable string.',
    explanation: 'String ek baar bana to badal nahi sakta — security aur thread-safety ke liye. Badalna ho to StringBuilder use karo.',
    hint: 'Think String pool, security keys, and hashCode caching.',
    tags: 'core-java, frequently-asked',
    difficulty: 'MEDIUM',
  },
  {
    topic: 'SQL Basics (Demo)',
    question: 'WHERE vs HAVING — what is the difference?',
    answer:
      'WHERE filters individual rows BEFORE grouping. HAVING filters groups AFTER GROUP BY. Aggregate functions (SUM, COUNT) can only be used in HAVING.',
    explanation: 'WHERE pehle rows chhantta hai, HAVING baad mein groups ko. COUNT/SUM wali condition HAVING mein aayegi.',
    memoryHook: 'H for HAVING = happens after grouping; W for WHERE = while picking rows.',
    hint: 'One runs before GROUP BY, the other runs after — which is which?',
    tags: 'sql-queries, frequently-asked',
    difficulty: 'EASY',
  },
  {
    topic: 'SQL Basics (Demo)',
    question: 'What is a database index?',
    answer:
      'A data structure (usually B-tree) that speeds up SELECT queries on a column, at the cost of extra storage and slower INSERT/UPDATE. Add indexes on columns used in WHERE, JOIN and ORDER BY.',
    explanation: 'Index = book ka index page jaisa. Search fast hota hai, lekin har insert pe update karna padta hai.',
    hint: 'Books have an index page for fast lookup — what data structure does a DB use?',
    tags: 'sql-performance',
    difficulty: 'MEDIUM',
  },
  {
    topic: 'SQL Basics (Demo)',
    question: 'INNER JOIN vs LEFT JOIN?',
    answer:
      'INNER JOIN returns only matching rows from both tables. LEFT JOIN returns ALL rows from the left table plus matching rows from the right (NULL where no match exists).',
    explanation: 'INNER = sirf match hone wale. LEFT = left table ka sab data + right se jo mile (na mile to NULL).',
    hint: 'Which join keeps rows from one table even when the other has no match?',
    tags: 'sql-queries, fundamentals',
    difficulty: 'EASY',
  },
]

async function main() {
  console.log('Seeding demo data...')
  await db.note.deleteMany()
  await db.progress.deleteMany()
  await db.reviewLog.deleteMany()
  await db.gameResult.deleteMany()
  await db.question.deleteMany()
  await db.quizAttempt.deleteMany()
  await db.topic.deleteMany()
  await db.studyLog.deleteMany()
  await db.setting.deleteMany()

  for (const t of topics) {
    await db.topic.create({ data: t })
  }
  const topicMap = new Map<string, number>()
  for (const t of await db.topic.findMany()) topicMap.set(t.name, t.id)

  for (const q of questions) {
    await db.question.create({
      data: {
        topicId: topicMap.get(q.topic)!,
        question: q.question,
        answer: q.answer,
        explanation: q.explanation,
        memoryHook: q.memoryHook ?? null,
        hint: q.hint ?? null,
        tags: q.tags ?? '',
        difficulty: q.difficulty,
      },
    })
  }

  await db.setting.create({ data: { key: 'dailyGoal', value: '10' } })

  console.log(`Done: ${topics.length} topics, ${questions.length} demo questions`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
