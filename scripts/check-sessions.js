const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
async function main() {
  const sessions = await p.studySession.findMany({
    orderBy: { startedAt: 'desc' },
    take: 10,
    include: { topic: { select: { name: true } } },
  });
  sessions.forEach(s => console.log(`#${s.id} ${s.date} ${s.source.padEnd(10)} topic=${s.topic?.name ?? '-'} dur=${s.durationSec}s sid=${s.sid.slice(0,18)}`));
}
main().finally(() => p.$disconnect());
