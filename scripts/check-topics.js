const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
async function main() {
  const topics = await p.topic.findMany({ orderBy: { id: 'asc' }, select: { id: true, name: true, category: true, order: true, _count: { select: { questions: true, mcqQuestions: true } } } });
  topics.forEach(t => console.log(`${t.id}\t${t.name}\t[${t.category}]\tQ:${t._count.questions}\tMCQ:${t._count.mcqQuestions}`));
  const users = await p.user.findMany({ select: { id: true, name: true, email: true } });
  console.log('\nUSERS:', JSON.stringify(users));
}
main().finally(() => p.$disconnect());
