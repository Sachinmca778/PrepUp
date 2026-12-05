import type { SeedTopic, SeedQuestion, SeedMcqQuestion } from './types'
// Spring Boot 3 content (rewritten: easy language, rich formatting, Hinglish, diagrams)
import { s1 } from './s1'
import { s2 } from './s2'
import { s3 } from './s3'
import { s4 } from './s4'
import { s5 } from './s5'
import { s6 } from './s6'
import { s7 } from './s7'
import { s8 } from './s8'
import { s9 } from './s9'
import { s10 } from './s10'
// NeetCode 150 DSA content (Java solutions, dry runs, Hinglish)
import { dsaBasics } from './dsaBasics'
import { dsaInterview1 } from './dsaInterview1'
import { dsaInterview2 } from './dsaInterview2'
import { dsa1 } from './dsa1'
import { dsa2 } from './dsa2'
import { dsa3 } from './dsa3'
import { dsa4 } from './dsa4'
import { dsa5 } from './dsa5'
import { dsa6 } from './dsa6'
import { dsa7 } from './dsa7'
import { dsa8 } from './dsa8'
import { dsa9 } from './dsa9'
import { dsa10 } from './dsa10'
import { dsa11 } from './dsa11'
// QA Engineer content (manual, API, SQL, Selenium, TestNG, Playwright, CI/CD, perf, process)
import { qa1 } from './qa1'
import { qa2 } from './qa2'
import { qa3 } from './qa3'
import { qa4 } from './qa4'
import { qa5 } from './qa5'
import { qa6 } from './qa6'
import { qa7 } from './qa7'
import { qa8 } from './qa8'
// QA Engineer extra questions, appended to the matching topics by name
import { qa9 } from './qa9'
import { qa10 } from './qa10'
import { qa11 } from './qa11'
import { qa12 } from './qa12'
import { qa13 } from './qa13'
// SQL content: MCQ pack + full study guide
import { sqlMcqTopic, sqlMcqs } from './sqlmcq'
import { sqlStudyTopic, sqlStudyContent } from './sqlStudy'
// MCQ packs: DSA, Java, Spring Boot, Selenium, QA
import { mcqDsaTopic, mcqDsa } from './mcqDsa'
import { mcqJavaTopic, mcqJava } from './mcqJava'
import { mcqBackendTopic, mcqBackend } from './mcqBackend'
import { mcqSeleniumTopic, mcqSelenium } from './mcqSelenium'
import { mcqQaTopic, mcqQa } from './mcqQa'
// Interview guide topics 47-66: user's "Top 10" study guides (Java 8 + Spring 12),
// answers kept VERBATIM from the uploaded markdown files (see scripts/md-to-guides.mjs)
import guidesJson from './interview-guides.json'
import { springDesignPatternsTopic } from './springDesignPatterns'

const CATEGORY_BACKEND = 'Backend Development'
const CATEGORY_DSA = 'DSA & Problem Solving'
const CATEGORY_QA = 'QA Engineering'

export const springBootContent: SeedTopic[] = [...s1, ...s2, ...s3, ...s4, ...s5, ...s6, ...s7, ...s8, ...s9, ...s10].map(
  (t) => ({ ...t, category: CATEGORY_BACKEND })
)

export const dsaContent: SeedTopic[] = [
  ...dsaBasics, ...dsa1, ...dsa2, ...dsa3, ...dsa4, ...dsa5, ...dsa6, ...dsa7, ...dsa8, ...dsa9, ...dsa10, ...dsa11, ...dsaInterview1, ...dsaInterview2,
].map((t) => ({ ...t, category: CATEGORY_DSA }))

const qaExtraMaps: Record<string, SeedQuestion[]>[] = [qa9, qa10, qa11, qa12, qa13]

const qaBase: SeedTopic[] = [...qa1, ...qa2, ...qa3, ...qa4, ...qa5, ...qa6, ...qa7, ...qa8]

export const qaContent: SeedTopic[] = qaBase
  .map((t) => {
    const extra = qaExtraMaps.flatMap((m) => m[t.name] ?? [])
    return extra.length ? { ...t, questions: [...t.questions, ...extra] } : t
  })
  .map((t) => ({ ...t, category: CATEGORY_QA }))

// ---------------- MCQ packs (topics with attached MCQ banks) ----------------

export type McqPack = { topic: SeedTopic; mcqs: SeedMcqQuestion[] }

export const mcqPacks: McqPack[] = [
  { topic: { ...sqlMcqTopic, questions: [] }, mcqs: sqlMcqs },
  { topic: mcqDsaTopic, mcqs: mcqDsa },
  { topic: mcqJavaTopic, mcqs: mcqJava },
  { topic: mcqBackendTopic, mcqs: mcqBackend },
  { topic: mcqSeleniumTopic, mcqs: mcqSelenium },
  { topic: mcqQaTopic, mcqs: mcqQa },
]

export { sqlMcqTopic, sqlMcqs }

export const guidesContent: SeedTopic[] = (
  guidesJson as unknown as { topics: SeedTopic[] }
).topics

export const allContent: SeedTopic[] = [
  ...springBootContent,
  ...dsaContent,
  ...qaContent,
  { ...sqlStudyTopic, questions: sqlStudyContent },
  ...mcqPacks.map((p) => ({ ...p.topic, questions: [] })),
  ...guidesContent,
  springDesignPatternsTopic,
]
