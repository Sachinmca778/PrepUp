#!/usr/bin/env python3
import re

raw = open('/home/z/my-project/prisma/content/dsa5.ts').read()
m = re.search(r'20\. DSA: Backtracking', raw)
seg = raw[m.start():]
BT = chr(96)  # backtick
pat = re.compile('diagram: ' + BT + '([^' + BT + ']*)' + BT)
for i, d in enumerate(pat.findall(seg)):
    wide = [(n + 1, len(l), l) for n, l in enumerate(d.split('\n')) if len(l) > 60]
    if wide:
        print('diagram', i + 1, 'Q-width issues:')
        for n, ln, l in wide:
            print(f'  line {n} ({ln} chars): {l}')
