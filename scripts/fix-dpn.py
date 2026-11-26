#!/usr/bin/env python3
with open('/home/z/my-project/prisma/content/dsa8.ts', 'r', encoding='utf-8') as f:
    raw = f.read()
old = 'dp' + '][n]'
new = 'dp' + '[m][n]'
n = raw.count(old)
print('found', n)
raw = raw.replace(old, new)
with open('/home/z/my-project/prisma/content/dsa8.ts', 'w', encoding='utf-8') as f:
    f.write(raw)
print('replaced', n)
