import { PrismaClient } from '@prisma/client'
import { topic125 } from './linux-data/topic-125.mjs'
import { topic126 } from './linux-data/topic-126.mjs'
import { topic127 } from './linux-data/topic-127.mjs'
import { topic128 } from './linux-data/topic-128.mjs'
import { topic129 } from './linux-data/topic-129.mjs'
import { topic130 } from './linux-data/topic-130.mjs'
import { topic131 } from './linux-data/topic-131.mjs'
import { topic132 } from './linux-data/topic-132.mjs'
import { topic133 } from './linux-data/topic-133.mjs'

const prisma = new PrismaClient()

const TOPICS = [
  topic125,
  topic126,
  topic127,
  topic128,
  topic129,
  topic130,
  topic131,
  topic132,
  topic133,
]

async function main() {
  console.log('🐧 Starting Linux Mastery Seeding into workspace-ffda8582-2b7b-4365-ae2d-2959bea21297...')

  let totalTopics = 0
  let totalQuestions = 0

  for (const module of TOPICS) {
    const { meta, questions } = module

    let topic = await prisma.topic.findFirst({
      where: {
        OR: [{ name: meta.name }, { order: meta.order }],
      },
    })

    if (!topic) {
      topic = await prisma.topic.create({
        data: {
          name: meta.name,
          description: meta.description,
          color: meta.color,
          icon: meta.icon,
          order: meta.order,
          category: meta.category,
        },
      })
      console.log(`✅ Created Topic [ID: ${topic.id}]: "${topic.name}"`)
    } else {
      topic = await prisma.topic.update({
        where: { id: topic.id },
        data: {
          name: meta.name,
          description: meta.description,
          color: meta.color,
          icon: meta.icon,
          order: meta.order,
          category: meta.category,
        },
      })
      console.log(`🔄 Updated Topic [ID: ${topic.id}]: "${topic.name}"`)
    }

    totalTopics++

    const existingCount = await prisma.question.count({ where: { topicId: topic.id } })
    if (existingCount > 0) {
      console.log(`   Cleaning ${existingCount} existing questions for topic ${topic.id}...`)
      await prisma.question.deleteMany({ where: { topicId: topic.id } })
    }

    for (const q of questions) {
      await prisma.question.create({
        data: {
          topicId: topic.id,
          question: q.question,
          answer: q.answer,
          explanation: q.explanation || null,
          explanationHi: q.explanationHi || null,
          answerHi: q.answerHi || null,
          tags: q.tags || 'linux',
          difficulty: q.difficulty || 'MEDIUM',
          codeExample: q.codeExample || null,
        },
      })
      totalQuestions++
    }

    console.log(`   ✨ Seeded ${questions.length} questions for Topic: "${topic.name}"`)
  }

  console.log('\n======================================================')
  console.log(`🎉 SUCCESS! Total Linux Topics Seeded: ${totalTopics}`)
  console.log(`🎉 SUCCESS! Total Linux Questions Seeded: ${totalQuestions}`)
  console.log('======================================================')
}

main()
  .catch((err) => {
    console.error('❌ Error seeding Linux Mastery:', err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
