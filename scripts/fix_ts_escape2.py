# Clean up: undo double-escaped \$ and escape remaining nested backticks
for f in ['prisma/content/qa6.ts', 'prisma/content/qa7.ts']:
    s = open(f, encoding='utf-8').read()
    # 1) fix double-escape created by earlier global pass: \\${ -> \${ ... careful:
    # file currently has \`${ and \\${ mixed. First normalize ALL backslash-runs before ${
    while '\\\\${' in s:
        s = s.replace('\\\\${', '\\${')
    # 2) escape remaining nested template backticks:
    a = "(await request.get(`/api/orders/\\${id}`))"
    b = "(await request.get(\\`/api/orders/\\${id}\\`))"
    n = s.count(a)
    s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s)
    print(f'{f}: fixed double-escapes, escaped {n} more backtick templates')

# verify: no unescaped ${ remains that isn't \${ and no bare backtick templates
for f in ['prisma/content/qa6.ts', 'prisma/content/qa7.ts']:
    s = open(f, encoding='utf-8').read()
    bad = [i for i in range(len(s)) if s.startswith('${', i) and (i == 0 or s[i-1] != '\\')]
    print(f, 'unescaped ${ count:', len(bad))
