import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
async function main() {
  // Check for questions that likely came from the uploaded markdown files
  const markers = ['Autoboxing', 'StringBuilder', 'hashCode', 'ThreadLocal', 'volatile', 'Stream API', 'BeanFactory', '@SpringBootApplication', 'saveAndFlush', '@RestControllerAdvice', 'Hibernate', 'Aspect', '@Around'];
  for (const m of markers) {
    const c = await p.question.count({ where: { question: { contains: m } } });
    if (c > 0) console.log(`Q containing "${m}":`, c);
  }
  // newest questions by id
  const newest = await p.question.findMany({ orderBy: { id: 'desc' }, take: 8, select: { id: true, topicId: true, question: true, createdAt: true } });
  console.log('NEWEST QUESTIONS:');
  for (const q of newest) console.log(` #${q.id} topic${q.topicId} ${new Date(q.createdAt).toISOString().slice(0,16)} :: ${q.question.slice(0,80)}`);
  const newestT = await p.topic.findMany({ orderBy: { id: 'desc' }, take: 6, select: { id: true, name: true, createdAt: true } });
  console.log('NEWEST TOPICS:');
  for (const t of newestT) console.log(` #${t.id} ${new Date(t.createdAt).toISOString().slice(0,16)} :: ${t.name}`);
}
main().then(()=>process.exit(0));
