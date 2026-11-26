# Fix nested template-literal interpolations and backticks in qa6/qa7 content
# (they sit inside outer TS template literals and break esbuild)

# Fix 1: nested JS template literals WITH backticks (must escape both ` and $)
for f in ['prisma/content/qa6.ts', 'prisma/content/qa7.ts']:
    s = open(f, encoding='utf-8').read()
    a = "page.goto(`/orders/${orderId}`)"
    b = "page.goto(\\`/orders/\\${orderId}\\`)"
    c = "request.delete(`/api/orders/${orderId}`)"
    d = "request.delete(\\`/api/orders/\\${orderId}\\`)"
    na, nc = s.count(a), s.count(c)
    s = s.replace(a, b).replace(c, d)
    open(f, 'w', encoding='utf-8').write(s)
    print(f'{f}: escaped {na} goto + {nc} delete backtick templates')

# Fix 2: escape ALL remaining ${ (none are intentional TS interpolation)
for f in ['prisma/content/qa6.ts', 'prisma/content/qa7.ts']:
    s = open(f, encoding='utf-8').read()
    n = s.count('${')
    s = s.replace('${', '\\${')
    open(f, 'w', encoding='utf-8').write(s)
    print(f'{f}: escaped {n} interpolations')
