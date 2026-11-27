import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
async function main() {
  const topics = await p.topic.findMany({ orderBy: { order: 'asc' }, include: { _count: { select: { questions: true, mcqQuestions: true } } } });
  for (const t of topics) console.log(`${t.id}\torder:${t.order}\t${t.name}\tQ:${t._count.questions}\tMCQ:${t._count.mcqQuestions}\t${t.category}`);
  const totalQ = await p.question.count();
  const totalM = await p.mcqQuestion.count();
  console.log('TOTAL Q:', totalQ, 'TOTAL MCQ:', totalM);
  const users = await p.user.findMany({ select: { id: true, name: true, email: true } });
  console.log('USERS:', JSON.stringify(users));
}
main().then(()=>process.exit(0));
