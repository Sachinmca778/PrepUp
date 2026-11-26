#!/usr/bin/env python3
"""Find template-literal lines ending with an odd number of backslashes.
Inside a JS template literal, backslash + newline is a LineContinuation:
it silently joins two lines. Fix by doubling the trailing backslash."""
import re
import glob

BT = chr(96)
files = sorted(glob.glob('/home/z/my-project/prisma/content/*.ts'))
hits = []
for path in files:
    with open(path, encoding='utf-8') as f:
        raw = f.read()
    # walk template literals belonging to any field
    for m in re.finditer(r'(\w+):\s*' + BT, raw):
        start = m.end()
        try:
            end = raw.index(BT, start)
        except ValueError:
            continue
        field = m.group(1)
        seg = raw[start:end]
        for i, line in enumerate(seg.split('\n')[:-1]):  # last piece has no trailing newline
            # count trailing backslashes
            n = 0
            for ch in reversed(line):
                if ch == '\\':
                    n += 1
                else:
                    break
            if n % 2 == 1:
                hits.append((path.split('/')[-1], field, i + 1, line))

for h in hits:
    print(f'{h[0]}  field={h[1]}  line-in-field={h[2]}')
    print(f'    {h[3]}')
print(f'\ntotal: {len(hits)}')
