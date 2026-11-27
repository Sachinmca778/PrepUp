import re

path = '/home/z/my-project/prisma/content/sqlmcq.ts'
src = open(path, encoding='utf-8').read()

remove_starts = [
    "In LIKE, which wildcard matches EXACTLY ONE character?",
    "GROUP BY dept, city — what does one result row represent?",
    "A subquery used where a single value is expected",
    "What does a CHECK constraint do?",
    "salary DECIMAL(7,2) — what does the precision 7 mean?",
    "Which pair of statements about indexes is CORRECT?",
    "Which statement about SQL comments and naming is TRUE?",
]

# Split into question objects by the "  {\n    question: '" boundaries
pattern = re.compile(r"(  \{\n    question: )")
parts = pattern.split(src)
# parts: [pre, '  {\n    question: ', body1, '  {\n    question: ', body2, ...]
pre = parts[0]
chunks = []
i = 1
while i < len(parts):
    marker = parts[i]
    body = parts[i + 1] if i + 1 < len(parts) else ''
    chunks.append(marker + body)
    i += 2

kept = []
removed = []
for ch in chunks:
    qmatch = re.search(r"question: '([^']+)'", ch)
    qtext = qmatch.group(1) if qmatch else ''
    if any(qtext.startswith(rs) for rs in remove_starts):
        removed.append(qtext)
    else:
        kept.append(ch)

print(f"kept={len(kept)} removed={len(removed)}")
for r in removed:
    print("  REMOVED:", r)

out = pre + ''.join(kept)
open(path, 'w', encoding='utf-8').write(out)
