import { PrismaClient } from '@prisma/client'
import { topic118 } from './redis-data/topic-118.mjs'
import { topic119 } from './redis-data/topic-119.mjs'
import { topic120 } from './redis-data/topic-120.mjs'
import { topic121 } from './redis-data/topic-121.mjs'
import { topic122 } from './redis-data/topic-122.mjs'
import { topic123 } from './redis-data/topic-123.mjs'
import { topic124 } from './redis-data/topic-124.mjs'

const prisma = new PrismaClient()

const TOPICS = [topic118, topic119, topic120, topic121, topic122, topic123, topic124]

async function main() {
  console.log('🚀 Starting Redis Mastery Seeding into workspace-ffda8582-2b7b-4365-ae2d-2959bea21297...')

  let totalTopics = 0
  let totalQuestions = 0

  for (const module of TOPICS) {
    const { meta, questions } = module

    // Check if topic exists by order or name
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

    // Clean existing questions for this topic to avoid duplicate runs
    const existingCount = await prisma.question.count({ where: { topicId: topic.id } })
    if (existingCount > 0) {
      console.log(`   Cleaning ${existingCount} existing questions for topic ${topic.id}...`)
      await prisma.question.deleteMany({ where: { topicId: topic.id } })
    }

    // Insert questions
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i]
      await prisma.question.create({
        data: {
          topicId: topic.id,
          question: q.question,
          answer: q.answer,
          explanation: q.explanation || null,
          explanationHi: q.explanationHi || null,
          answerHi: q.answerHi || null,
          tags: q.tags || 'redis',
          difficulty: q.difficulty || 'MEDIUM',
          codeExample: q.codeExample || null,
        },
      })
      totalQuestions++
    }

    console.log(`   ✨ Seeded ${questions.length} questions for Topic: "${topic.name}"`)
  }

  console.log('\n======================================================')
  console.log(`🎉 SUCCESS! Total Topics Seeded: ${totalTopics}`)
  console.log(`🎉 SUCCESS! Total Questions Seeded: ${totalQuestions}`)
  console.log('======================================================')
}

main()
  .catch((err) => {
    console.error('❌ Error seeding Redis Mastery:', err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
