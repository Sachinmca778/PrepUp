// Check sample topics for field pattern
const { PrismaClient } = require('@prisma/client')
const p = new PrismaClient()

async function main() {
  const all = await p.topic.findMany({
    orderBy: { id: 'asc' },
    select: { id: true, name: true, color: true, icon: true, category: true, order: true, description: true },
  })
  all.forEach((t) =>
    console.log(
      `id=${t.id} order=${t.order} [${t.category}] ${t.name} | color=${t.color} icon=${t.icon} | desc=${(t.description || '').slice(0, 60)}`
    )
  )
  await p.$disconnect()
}
main().catch((e) => {
  console.error('ERR', e)
  process.exit(1)
})
