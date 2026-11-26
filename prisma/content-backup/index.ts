import type { SeedTopic } from './types'
import { part1 } from './part1'
import { part2 } from './part2'
import { part3 } from './part3'
import { part4 } from './part4'
import { part5 } from './part5'
import { part6 } from './part6'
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

export const springBootContent: SeedTopic[] = [...part1, ...part2, ...part3, ...part4, ...part5, ...part6]

export const dsaContent: SeedTopic[] = [
  ...dsa1, ...dsa2, ...dsa3, ...dsa4, ...dsa5, ...dsa6, ...dsa7, ...dsa8, ...dsa9, ...dsa10, ...dsa11,
]

export const allContent: SeedTopic[] = [...springBootContent, ...dsaContent]
