import type { SeedTopic } from './types'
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

export const springBootContent: SeedTopic[] = [...s1, ...s2, ...s3, ...s4, ...s5, ...s6, ...s7, ...s8, ...s9, ...s10]

export const dsaContent: SeedTopic[] = [
  ...dsa1, ...dsa2, ...dsa3, ...dsa4, ...dsa5, ...dsa6, ...dsa7, ...dsa8, ...dsa9, ...dsa10, ...dsa11,
]

export const qaContent: SeedTopic[] = [
  ...qa1, ...qa2, ...qa3, ...qa4, ...qa5, ...qa6, ...qa7, ...qa8,
]

export const allContent: SeedTopic[] = [...springBootContent, ...dsaContent, ...qaContent]
