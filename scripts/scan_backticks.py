import re

FIELD_RE = re.compile(r'^(\s*)([A-Za-z]+): `')

def scan(path):
    lines = open(path, encoding='utf-8').readlines()
    suspects = []
    for i, raw in enumerate(lines):
        line = raw.rstrip('\n')
        if '`' not in line:
            continue
        m = FIELD_RE.match(line)
        if m:
            poss = [j for j, c in enumerate(line) if c == '`']
            if len(poss) == 1:
                continue  # clean multi-line opener
            first, last = poss[0], poss[-1]
            if line.endswith('`,'):
                inner = [p for p in poss if p != first and p != last]
            else:
                inner = poss[1:]
            if inner:
                suspects.append((i + 1, len(inner), line[first:first+100]))
        else:
            # content or closer line
            poss = [j for j, c in enumerate(line) if c == '`']
            if line.rstrip().endswith('`,') and len(poss) == 1:
                continue  # clean closer
            if line.rstrip().endswith('`') and len(poss) == 1:
                # bare backtick at end (not comma) — suspicious unless it's... flag it
                suspects.append((i + 1, 1, line[:100]))
                continue
            suspects.append((i + 1, len(poss), line[:100]))
    return suspects

total = 0
for f in ['prisma/content/qa1.ts','prisma/content/qa2.ts','prisma/content/qa3.ts',
          'prisma/content/qa4.ts','prisma/content/qa5.ts','prisma/content/qa6.ts',
          'prisma/content/qa7.ts','prisma/content/qa8.ts']:
    for (ln, n, snip) in scan(f):
        total += 1
        print(f'{f}:{ln}  ({n})  {snip!r}')
print('total suspects:', total)
