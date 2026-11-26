#!/usr/bin/env python3
"""Fix line-continuation bugs: double the trailing backslash on template-literal
lines that end with an odd number of backslashes (diagram tree branches)."""
import re

BT = chr(96)
path = '/home/z/my-project/prisma/content/dsa5.ts'
with open(path, encoding='utf-8') as f:
    raw = f.read()

out = []
pos = 0
fixed = 0
for m in re.finditer(r'(\w+):\s*' + BT, raw):
    start = m.end()
    try:
        end = raw.index(BT, start)
    except ValueError:
        continue
    out.append(raw[pos:start])
    seg = raw[start:end]
    lines = seg.split('\n')
    for i, line in enumerate(lines[:-1]):
        n = 0
        for ch in reversed(line):
            if ch == '\\':
                n += 1
            else:
                break
        if n % 2 == 1:
            lines[i] = line + '\\'  # double the trailing backslash
            fixed += 1
            print(f'fixed: {line!r}')
    out.append('\n'.join(lines))
    pos = end
out.append(raw[pos:])

with open(path, 'w', encoding='utf-8') as f:
    f.write(''.join(out))
print(f'\ntotal fixed: {fixed}')
