import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
async function main() {
  const qs = await p.question.findMany({ select: { id: true, answer: true, explanation: true, explanationHi: true } });
  // find immediate word duplication like "JREJRE" or "saveAndFlush()saveAndFlush()" or "**X** X"
  const dupRe = /([A-Za-z@()\[\]+.]?)\1{6,}/;
  let hits = 0;
  for (const q of qs) {
    const fields: [string,string][] = [['answer', q.answer||''], ['explanation', q.explanation||''], ['explanationHi', q.explanationHi||'']];
    for (const [f, text] of fields) {
      // repeated word directly after bold/code: **word**word or `word`word
      const m = text.match(/\*\*([^*]{2,30})\*\*\1|`([^`]{2,30})`\2/);
      if (m) { hits++; console.log(`#${q.id} ${f}: ...${text.slice(Math.max(0,(m.index||0)-20), (m.index||0)+60).replace(/\n/g,' ')}...`); break; }
    }
    if (hits > 40) break;
  }
  console.log('TOTAL dup-pattern hits (shown up to 40):', hits);
}
main().then(()=>process.exit(0));
