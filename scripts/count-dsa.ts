import { dsa1 } from '../prisma/content/dsa1'
import { dsa2 } from '../prisma/content/dsa2'
import { dsa3 } from '../prisma/content/dsa3'
import { dsa4 } from '../prisma/content/dsa4'
import { dsa5 } from '../prisma/content/dsa5'
import { dsa6 } from '../prisma/content/dsa6'
import { dsa7 } from '../prisma/content/dsa7'
import { dsa8 } from '../prisma/content/dsa8'
import { dsa9 } from '../prisma/content/dsa9'
import { dsa10 } from '../prisma/content/dsa10'
import { dsa11 } from '../prisma/content/dsa11'

const all = [dsa1, dsa2, dsa3, dsa4, dsa5, dsa6, dsa7, dsa8, dsa9, dsa10, dsa11]
let total = 0
for (const part of all)
  for (const t of part) {
    console.log(String(t.questions.length).padStart(2), t.name)
    total += t.questions.length
  }
console.log('TOPICS:', all.reduce((n, p) => n + p.length, 0), 'TOTAL QUESTIONS:', total)
