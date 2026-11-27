import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
async function main() {
  const ids = process.argv[2] ? process.argv[2].split(',').map(Number) : [164,165,166,167,168,169,170,171,172,173];
  for (const tid of ids) {
    const t = await p.topic.findUnique({ where: { id: tid }, include: { questions: { orderBy: { id: 'asc' }, select: { id: true, question: true } } } });
    if (!t) continue;
    console.log(`\n### ${t.id}: ${t.name} (${t.questions.length} Q)`);
    for (const q of t.questions) console.log(`  #${q.id} ${q.question.slice(0, 90)}`);
  }
}
main().then(()=>process.exit(0));
