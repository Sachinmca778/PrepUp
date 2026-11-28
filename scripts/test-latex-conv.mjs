// Spot-check LaTeX conversion quality on the trickiest formulas.
import fs from 'node:fs'
import { convertBody } from './import-sd-batch3.mjs'

const cases = [
  ['upload/06-URL-Shortener.md', 'Q1', (l) => /Writes:|Reads|Storage|500\s*B|3\s*TB|URLs\/second/.test(l)],
  ['upload/06-URL-Shortener.md', 'Q2', (l) => /Combinations|62\^7|Base62 encode|Collision/.test(l)],
  ['upload/08-Instagram-Design.md', 'Q1', (l) => /photos\/second|100 TB|115,000|Read-Heavy/.test(l)],
  ['upload/08-Instagram-Design.md', 'Q4', (l) => /Logical Shard|photo_id|0x1FFF/.test(l)],
  ['upload/10-Twitter-News-Feed.md', 'Q4', (l) => /4\.19|1024|Snowflake IDs/.test(l)],
  ['upload/10-Twitter-News-Feed.md', 'Q2', (l) => /Final Feed|Merge/.test(l)],
  ['upload/12-Notification-System.md', 'Q3', (l) => /idempotency_key|MD5/.test(l)],
  ['upload/12-Notification-System.md', 'Q10', (l) => /16,666|batch API calls|10,000,000/.test(l)],
  ['upload/15-Payment-Gateway.md', 'Q3', (l) => /Debits|Credits|Σ/.test(l)],
  ['upload/19-Swiggy-Zomato-Food-Delivery.md', 'Q3', (l) => /Total ETA|T_prep|rider_to_rest/.test(l)],
  ['upload/21-Distributed-Cache-Redis.md', 'Q1', (l) => /≈|×/.test(l)],
]

for (const [file, qn, pick] of cases) {
  const src = fs.readFileSync('/home/z/my-project/' + file, 'utf8')
  const body = src.split('### ' + qn + ':')[1]?.split(/^###\s+Q\d+:/m)[0]
  if (!body) {
    console.log(`!! ${file} ${qn}: not found`)
    continue
  }
  console.log(`=== ${file.split('/').pop()} ${qn} ===`)
  convertBody(body)
    .split('\n')
    .filter(pick)
    .slice(0, 4)
    .forEach((l) => console.log('  | ' + l.trim()))
}
