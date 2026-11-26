#!/usr/bin/env python3
"""Fix marker breakages in PrepUp content prose fields.

Order of operations per file:
  1. EXACT string replacements (asserted counts) — whole file
  2. Field-aware pass over prose template literals (answer/answerHi/explanation/explanationHi):
     a. join multi-line highlights (dangling ==opener + nearby ==closer)
     b. strip tildes inside highlight spans (nested chips render as literal tildes)
Diagrams, codeExample, question, hint, memoryHook are never touched by pass 2.
"""
import re
import sys

ROOT = '/home/z/my-project/prisma/content'

# ---------------------------------------------------------------- exact fixes
# (file, old, new, expected_count)
EXACT = [
    # dsa7 Q3 answerHi: mixed markers ==...~  ->  ==...==
    ('dsa7.ts', '==ek jump aur, curEnd = farthest~', '==ek jump aur, curEnd = farthest==', 1),
    # s6 Q7 answer: approximation tilde
    ('s6.ts', '(only ~10 by default in HikariCP)', '(only 10 by default in HikariCP)', 1),
    # dsa3 Q1 explanationHi: approximation tilde
    ('dsa3.ts', 'Bas ~20 step.', 'Bas 20 step.', 1),
    # dsa6: missing closing tildes on chips
    ('dsa6.ts', '3. Course pop karo, ~done++\n', '3. Course pop karo, ~done++~\n', 1),
    ('dsa6.ts', '- Do **alag** roots ka union → ~components--\n', '- Do **alag** roots ka union → ~components--~\n', 1),
    ('dsa6.ts', '3. Different roots → link them, ~components--\n', '3. Different roots → link them, ~components--~\n', 1),
    ('dsa6.ts', '3. Alag roots → jodo, ~components--\n', '3. Alag roots → jodo, ~components--~\n', 1),
    ('dsa6.ts', '~total += cost~, ~used++\n', '~total += cost~, ~used++~\n', 2),
    ('dsa6.ts', '~indegree[cb]++\n', '~indegree[cb]++~\n', 2),
    # dsa6: approximation tildes
    ('dsa6.ts', "that's ~25 million comparisons", "that's 25 million comparisons", 1),
    ('dsa6.ts', 'pe ~25 million comparisons', 'pe 25 million comparisons', 1),
    # dsa11 Q6: approximation tildes
    ('dsa11.ts', 'at most ~32-ish iterations', 'at most 32-ish iterations', 1),
    ('dsa11.ts', 'max ~32 iterations', 'max 32 iterations', 1),
    # dsa11 Q6: reword nested-tilde callouts (Java bitwise ~ collides with chip markers)
    ('dsa11.ts',
     '> INTERVIEW: "Subtraction?" — compute ~a + (~b + 1)~: in two\'s complement ~-b~ IS\n> ~~b + 1~, and then it is the same adder again.',
     '> INTERVIEW: "Subtraction?" — compute a + (flip every bit of b, then add 1): in two\'s complement, negating b is exactly "flip all bits, add 1" — so the same adder does subtraction too.',
     1),
    ('dsa11.ts',
     '> INTERVIEW: "Subtraction?" — ~a + (~b + 1)~: two\'s complement mein ~-b~ HI ~~b + 1~\n> hai, phir wahi adder dobara.',
     '> INTERVIEW: "Subtraction?" — a + (b ke saare bits flip, phir 1 jodo): two\'s complement mein b ko negate karna matlab hi "saare bits flip karke 1 jodna" — toh wahi adder subtraction bhi kar deta hai.',
     1),
    # dsa1 Q5: chip split across two lines -> join (EN + Hi)
    ('dsa1.ts',
     'Pick two walls so the water held between them is maximum. ~height =\n[1,8,6,2,5,4,8,3,7]~ →',
     'Pick two walls so the water held between them is maximum. ~height = [1,8,6,2,5,4,8,3,7]~ →',
     1),
    ('dsa1.ts',
     'Do aise walls chuno ke beech mein paani maximum ho. ~height =\n[1,8,6,2,5,4,8,3,7]~ →',
     'Do aise walls chuno ke beech mein paani maximum ho. ~height = [1,8,6,2,5,4,8,3,7]~ →',
     1),
    # dsa4 Q2 explanationHi: chip split across two lines -> join
    ('dsa4.ts',
     'wah gino. ~[3, 9, 20, null, null,\n15, 7]~ ka answer',
     'wah gino. ~[3, 9, 20, null, null, 15, 7]~ ka answer',
     1),
]

# dsa6 Q7: count ~indegree[a]++ (EN + Hi variants) — exact line endings unknown; find them
DSA6_INDEGREE = [
    ('dsa6.ts', 'count ~indegree[a]++\n', 'count ~indegree[a]++~\n'),
    ('dsa6.ts', '; ~indegree[a]++\n', '; ~indegree[a]++~\n'),
]

# ------------------------------------------------------- marker machinery
# NEW highlight regex (matches the upgraded RichContent renderer)
INLINE_RE = re.compile(
    r'(\*\*[^*\n]+\*\*'                                # bold
    r'|==[^\s=](?:[^=\n]|=(?!=))*(?<![\s=])=='         # highlight: = allowed inside, never "==" inside
    r'|~[^\s~](?:[^~\n]*[^\s~])?~)'                    # chip
)

def strip_markers(line: str) -> str:
    """Remove every matched marker so leftovers are visible."""
    out = []
    pos = 0
    for m in INLINE_RE.finditer(line):
        out.append(line[pos:m.start()])
        out.append('\x00' * (m.end() - m.start()))
        pos = m.end()
    out.append(line[pos:])
    return ''.join(out)

def strip_tildes_in_highlights(line: str):
    """Remove ~ chars inside highlight matches (nested chips render as literal tildes)."""
    changed = False
    def repl(m):
        nonlocal changed
        t = m.group(0)
        if t.startswith('==') and '~' in t:
            changed = True
            return t.replace('~', '')
        return t
    new = INLINE_RE.sub(repl, line)
    return new, changed

def join_multiline_highlights(text: str, log):
    """Join a line with a dangling '==opener' to a nearby line holding the '==closer'."""
    lines = text.split('\n')
    joins = 0
    progress = True
    while progress:
        progress = False
        i = 0
        in_fence = False
        fence_prefix = []
        # precompute fence state per line index
        fence = []
        f = False
        for ln in lines:
            fence.append(f)
            if ln.lstrip().startswith('~~~'):
                f = not f
        while i < len(lines):
            if lines[i].lstrip().startswith('~~~'):
                i += 1
                continue
            if fence[i]:
                i += 1
                continue
            rem = strip_markers(lines[i])
            # dangling opener: '==' followed by non-space/non-'=' (and not closed on this line)
            opener = re.search(r'==(?=[^\s=])', rem)
            if not opener:
                i += 1
                continue
            # look for closer within next 3 lines
            for k in range(i + 1, min(i + 4, len(lines))):
                if lines[k].lstrip().startswith('~~~'):
                    break
                if fence[k]:
                    continue
                remk = strip_markers(lines[k])
                if re.search(r'(?<=[^\s=])==', remk):
                    closer = lines[k].lstrip()
                    closer = re.sub(r'^>\s?', '', closer)  # strip callout continuation
                    merged = lines[i].rstrip() + ' ' + closer
                    log.append(f'    JOIN lines {i+1}+{k+1}: {merged.strip()[:100]}')
                    lines[i] = merged
                    del lines[k]
                    joins += 1
                    progress = True
                    break
            if progress:
                break
            i += 1
    return '\n'.join(lines), joins

PROSE_FIELD_RE = re.compile(r'(answer|answerHi|explanation|explanationHi):\s*`')

def fix_prose_literals(raw: str, fname: str, log):
    out = []
    pos = 0
    total_joins = 0
    total_strips = 0
    while True:
        m = PROSE_FIELD_RE.search(raw, pos)
        if not m:
            out.append(raw[pos:])
            break
        start = m.end()
        end = raw.index('`', start)  # prose has no raw backticks (verified)
        out.append(raw[pos:start])
        content = raw[start:end]
        # pass 1: join multi-line highlights
        content, j = join_multiline_highlights(content, log)
        total_joins += j
        # pass 2: strip tildes inside highlights
        new_lines = []
        for ln in content.split('\n'):
            nl, changed = strip_tildes_in_highlights(ln)
            if changed:
                log.append(f'    STRIP tildes in highlight: {ln.strip()[:100]}')
            new_lines.append(nl)
        content = '\n'.join(new_lines)
        total_strips += 0  # counted via log
        out.append(content)
        pos = end
    return ''.join(out), total_joins

def main():
    all_log = []
    # --- exact fixes
    for fname, old, new, expected in EXACT:
        path = f'{ROOT}/{fname}'
        with open(path, 'r', encoding='utf-8') as f:
            raw = f.read()
        n = raw.count(old)
        if n != expected:
            print(f'!! {fname}: expected {expected} occurrences of {old[:60]!r}, found {n} — SKIPPING (check manually)')
            continue
        raw = raw.replace(old, new)
        with open(path, 'w', encoding='utf-8') as f:
            f.write(raw)
        print(f'OK {fname}: fixed {expected}x  {old[:58]!r}')
    # dsa6 indegree variants (search both forms)
    for fname, old, new in DSA6_INDEGREE:
        path = f'{ROOT}/{fname}'
        with open(path, 'r', encoding='utf-8') as f:
            raw = f.read()
        n = raw.count(old)
        if n:
            raw = raw.replace(old, new)
            with open(path, 'w', encoding='utf-8') as f:
                f.write(raw)
            print(f'OK {fname}: fixed {n}x  {old[:58]!r}')
        else:
            print(f'-- {fname}: pattern not found (maybe already fine): {old[:50]!r}')

    # --- general passes
    FILES = ['s1','s2','s3','s4','s5','s6','s7','s8','s9','s10',
             'dsa1','dsa2','dsa3','dsa4','dsa5','dsa6','dsa7','dsa8','dsa9','dsa10','dsa11']
    for name in FILES:
        fname = name + '.ts'
        path = f'{ROOT}/{fname}'
        with open(path, 'r', encoding='utf-8') as f:
            raw = f.read()
        log = []
        fixed, joins = fix_prose_literals(raw, fname, log)
        if joins or log:
            print(f'\n== {fname}: {joins} highlight joins, {len([l for l in log if "STRIP" in l])} tilde-strips')
            for l in log:
                print(l)
            with open(path, 'w', encoding='utf-8') as f:
                f.write(fixed)
        else:
            print(f'-- {fname}: no general fixes needed')

    print('\nDONE')

if __name__ == '__main__':
    main()
