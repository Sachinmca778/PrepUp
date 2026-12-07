export type MongoDoc = Record<string, unknown>

export type MongoIndex = {
  name: string
  key: Record<string, 1 | -1>
  unique?: boolean
}

export type MongoCollectionState = {
  docs: MongoDoc[]
  indexes: MongoIndex[]
}

export type MongoDbState = Record<string, MongoCollectionState>

export type MongoProblem = {
  id: number
  title: string
  difficulty: 'EASY' | 'MEDIUM' | 'HARD'
  category: string
  prompt: string
  hint: string
  starter: string
  solution: string
  verify: (res: MongoExecResult, state: MongoDbState) => { ok: boolean; message: string }
}

export type MongoExecResult = {
  ok: boolean
  output: unknown
  meta?: string
  error?: string
  ms: number
}

export function createInitialMongoState(): MongoDbState {
  return {
    users: {
      indexes: [
        { name: '_id_', key: { _id: 1 }, unique: true },
        { name: 'email_1', key: { email: 1 }, unique: true },
      ],
      docs: [
        { _id: 1, name: 'Alice Sharma', email: 'alice@corp.in', city: 'Bengaluru', tier: 'VIP', active: true, tags: ['java', 'spring'], createdAt: '2026-10-01' },
        { _id: 2, name: 'Bob Verma', email: 'bob@corp.in', city: 'Pune', tier: 'FREE', active: true, tags: ['sql'], createdAt: '2026-10-05' },
        { _id: 3, name: 'Cara Nair', email: 'cara@corp.in', city: 'Bengaluru', tier: 'VIP', active: true, tags: ['kafka', 'redis'], createdAt: '2026-10-12' },
        { _id: 4, name: 'Dev Patel', email: 'dev@corp.in', city: 'Mumbai', tier: 'PRO', active: false, tags: ['docker'], createdAt: '2026-10-20' },
        { _id: 5, name: 'Esha Gupta', email: 'esha@corp.in', city: 'Delhi', tier: 'VIP', active: true, tags: ['mongodb', 'java'], createdAt: '2026-11-02' },
        { _id: 6, name: 'Farhan Ali', email: 'farhan@corp.in', city: 'Hyderabad', tier: 'PRO', active: true, tags: ['aws'], createdAt: '2026-11-15' },
      ],
    },
    orders: {
      indexes: [
        { name: '_id_', key: { _id: 1 }, unique: true },
        { name: 'userId_1_status_1', key: { userId: 1, status: 1 } },
      ],
      docs: [
        {
          _id: 101,
          userId: 1,
          status: 'PAID',
          amount: 1200,
          createdAt: '2026-12-01',
          items: [
            { sku: 'BOOK-01', category: 'Books', qty: 1, price: 400 },
            { sku: 'TECH-09', category: 'Tech', qty: 2, price: 400 },
          ],
        },
        {
          _id: 102,
          userId: 1,
          status: 'PAID',
          amount: 2500,
          createdAt: '2026-12-03',
          items: [{ sku: 'TECH-01', category: 'Tech', qty: 1, price: 2500 }],
        },
        {
          _id: 103,
          userId: 2,
          status: 'PENDING',
          amount: 800,
          createdAt: '2026-12-04',
          items: [{ sku: 'BOOK-02', category: 'Books', qty: 2, price: 400 }],
        },
        {
          _id: 104,
          userId: 3,
          status: 'PAID',
          amount: 3400,
          createdAt: '2026-12-05',
          items: [
            { sku: 'TECH-02', category: 'Tech', qty: 3, price: 1000 },
            { sku: 'BOOK-01', category: 'Books', qty: 1, price: 400 },
          ],
        },
        {
          _id: 105,
          userId: 5,
          status: 'FAILED',
          amount: 600,
          createdAt: '2026-12-06',
          items: [{ sku: 'TECH-05', category: 'Tech', qty: 1, price: 600 }],
        },
        {
          _id: 106,
          userId: 3,
          status: 'PAID',
          amount: 950,
          createdAt: '2026-12-07',
          items: [{ sku: 'BOOK-03', category: 'Books', qty: 1, price: 950 }],
        },
      ],
    },
    products: {
      indexes: [{ name: '_id_', key: { _id: 1 }, unique: true }],
      docs: [
        { _id: 'TECH-01', name: 'Mechanical Keyboard', category: 'Tech', brand: 'Keychron', price: 2500, stock: 14, specs: [{ k: 'switch', v: 'Brown' }, { k: 'layout', v: '75%' }] },
        { _id: 'TECH-02', name: 'USB-C Hub', category: 'Tech', brand: 'Anker', price: 1000, stock: 30, specs: [{ k: 'ports', v: '7' }] },
        { _id: 'TECH-09', name: 'Laptop Stand', category: 'Tech', brand: 'Keychron', price: 400, stock: 8, specs: [{ k: 'material', v: 'Alu' }] },
        { _id: 'BOOK-01', name: 'Designing Data-Intensive Apps', category: 'Books', brand: 'OReilly', price: 400, stock: 25, specs: [{ k: 'pages', v: '616' }] },
        { _id: 'BOOK-02', name: 'Effective Java', category: 'Books', brand: 'Addison', price: 400, stock: 18, specs: [{ k: 'edition', v: '3rd' }] },
        { _id: 'BOOK-03', name: 'Clean Architecture', category: 'Books', brand: 'Pearson', price: 950, stock: 9, specs: [{ k: 'author', v: 'UncleBob' }] },
      ],
    },
    employees: {
      indexes: [{ name: '_id_', key: { _id: 1 }, unique: true }],
      docs: [
        { _id: 1, name: 'Alice', dept: 'IT', salary: 95000, skills: ['Java', 'Spring'] },
        { _id: 2, name: 'Bob', dept: 'HR', salary: 55000, skills: ['Hiring'] },
        { _id: 3, name: 'Cara', dept: 'IT', salary: 120000, skills: ['Java', 'Kafka', 'MongoDB'] },
        { _id: 4, name: 'Dev', dept: 'Finance', salary: 85000, skills: ['SQL'] },
        { _id: 5, name: 'Esha', dept: 'IT', salary: 80000, skills: ['Redis', 'Docker'] },
        { _id: 6, name: 'Farhan', dept: 'HR', salary: 68000, skills: ['Ops'] },
      ],
    },
  }
}

function getByPath(obj: unknown, path: string): unknown[] {
  const parts = path.split('.')
  let current: unknown[] = [obj]
  for (const part of parts) {
    const next: unknown[] = []
    for (const item of current) {
      if (Array.isArray(item)) {
        for (const el of item) {
          if (el && typeof el === 'object' && part in (el as Record<string, unknown>)) {
            next.push((el as Record<string, unknown>)[part])
          }
        }
      } else if (item && typeof item === 'object' && part in (item as Record<string, unknown>)) {
        next.push((item as Record<string, unknown>)[part])
      }
    }
    current = next
  }
  // Flatten one level if leaf is array for Mongo dot-notation semantics
  const out: unknown[] = []
  for (const v of current) {
    if (Array.isArray(v)) out.push(...v)
    else out.push(v)
  }
  return out
}

function getScalarPath(obj: unknown, path: string): unknown {
  const parts = path.split('.')
  let cur: unknown = obj
  for (const p of parts) {
    if (!cur || typeof cur !== 'object') return undefined
    cur = (cur as Record<string, unknown>)[p]
  }
  return cur
}

function matchCondition(val: unknown, cond: unknown): boolean {
  if (cond instanceof RegExp) {
    return typeof val === 'string' && cond.test(val)
  }
  if (cond && typeof cond === 'object' && !Array.isArray(cond)) {
    const ops = cond as Record<string, unknown>
    const keys = Object.keys(ops)
    const isOperatorObj = keys.some((k) => k.startsWith('$'))
    if (isOperatorObj) {
      for (const k of keys) {
        const target = ops[k]
        if (k === '$eq' && val !== target) return false
        if (k === '$ne' && val === target) return false
        if (k === '$gt' && !(typeof val === 'number' || typeof val === 'string' ? val > (target as number | string) : false)) return false
        if (k === '$gte' && !(typeof val === 'number' || typeof val === 'string' ? val >= (target as number | string) : false)) return false
        if (k === '$lt' && !(typeof val === 'number' || typeof val === 'string' ? val < (target as number | string) : false)) return false
        if (k === '$lte' && !(typeof val === 'number' || typeof val === 'string' ? val <= (target as number | string) : false)) return false
        if (k === '$in' && (!Array.isArray(target) || !target.includes(val))) return false
        if (k === '$nin' && Array.isArray(target) && target.includes(val)) return false
        if (k === '$exists') {
          const exists = val !== undefined
          if (Boolean(target) !== exists) return false
        }
        if (k === '$regex') {
          const rx = target instanceof RegExp ? target : new RegExp(String(target), typeof ops.$options === 'string' ? ops.$options : '')
          if (typeof val !== 'string' || !rx.test(val)) return false
        }
        if (k === '$options') continue
        if (k === '$size' && (!Array.isArray(val) || val.length !== target)) return false
        if (k === '$all' && (!Array.isArray(val) || !Array.isArray(target) || !target.every((t) => val.includes(t)))) return false
        if (k === '$elemMatch') {
          if (!Array.isArray(val)) return false
          if (!val.some((el) => typeof el === 'object' && el !== null ? matchDoc(el as MongoDoc, target as MongoDoc) : matchCondition(el, target))) {
            return false
          }
        }
      }
      return true
    }
  }
  return JSON.stringify(val) === JSON.stringify(cond)
}

export function matchDoc(doc: MongoDoc, filter: MongoDoc): boolean {
  for (const [key, cond] of Object.entries(filter)) {
    if (key === '$and' && Array.isArray(cond)) {
      if (!cond.every((sub) => matchDoc(doc, sub as MongoDoc))) return false
      continue
    }
    if (key === '$or' && Array.isArray(cond)) {
      if (!cond.some((sub) => matchDoc(doc, sub as MongoDoc))) return false
      continue
    }
    if (key === '$nor' && Array.isArray(cond)) {
      if (cond.some((sub) => matchDoc(doc, sub as MongoDoc))) return false
      continue
    }

    const rawVal = getScalarPath(doc, key)
    if (Array.isArray(rawVal) && !(cond && typeof cond === 'object' && ('$elemMatch' in (cond as object) || '$all' in (cond as object) || '$size' in (cond as object)))) {
      if (!rawVal.some((el) => matchCondition(el, cond)) && !matchCondition(rawVal, cond)) return false
      continue
    }

    const candidates = key.includes('.') ? getByPath(doc, key) : [rawVal]
    if (cond && typeof cond === 'object' && '$elemMatch' in (cond as object) && Array.isArray(rawVal)) {
      if (!matchCondition(rawVal, cond)) return false
    } else if (cond && typeof cond === 'object' && '$exists' in (cond as object)) {
      const exists = rawVal !== undefined || candidates.length > 0
      if (Boolean((cond as Record<string, unknown>).$exists) !== exists) return false
    } else if (candidates.length === 0) {
      if (!matchCondition(undefined, cond)) return false
    } else if (!candidates.some((c) => matchCondition(c, cond))) {
      return false
    }
  }
  return true
}

function applyProjection(doc: MongoDoc, proj?: Record<string, 0 | 1>): MongoDoc {
  if (!proj || Object.keys(proj).length === 0) return structuredClone(doc)
  const keys = Object.keys(proj)
  const hasInclusions = keys.some((k) => k !== '_id' && proj[k] === 1)
  if (hasInclusions) {
    const out: MongoDoc = {}
    if (proj._id !== 0 && '_id' in doc) out._id = doc._id
    for (const k of keys) {
      if (proj[k] === 1 && k in doc) out[k] = structuredClone(doc[k])
    }
    return out
  }
  const out = structuredClone(doc)
  for (const k of keys) {
    if (proj[k] === 0) delete out[k]
  }
  return out
}

function applyUpdate(doc: MongoDoc, update: Record<string, unknown>, isInsert = false): MongoDoc {
  const next = structuredClone(doc)
  if (update.$set && typeof update.$set === 'object') {
    for (const [k, v] of Object.entries(update.$set as Record<string, unknown>)) {
      next[k] = structuredClone(v)
    }
  }
  if (isInsert && update.$setOnInsert && typeof update.$setOnInsert === 'object') {
    for (const [k, v] of Object.entries(update.$setOnInsert as Record<string, unknown>)) {
      next[k] = structuredClone(v)
    }
  }
  if (update.$unset && typeof update.$unset === 'object') {
    for (const k of Object.keys(update.$unset as Record<string, unknown>)) {
      delete next[k]
    }
  }
  if (update.$inc && typeof update.$inc === 'object') {
    for (const [k, v] of Object.entries(update.$inc as Record<string, number>)) {
      next[k] = (typeof next[k] === 'number' ? (next[k] as number) : 0) + Number(v)
    }
  }
  if (update.$push && typeof update.$push === 'object') {
    for (const [k, v] of Object.entries(update.$push as Record<string, unknown>)) {
      const arr = Array.isArray(next[k]) ? (next[k] as unknown[]) : []
      if (v && typeof v === 'object' && '$each' in (v as object)) {
        arr.push(...((v as { $each: unknown[] }).$each ?? []))
      } else {
        arr.push(v)
      }
      next[k] = arr
    }
  }
  if (update.$addToSet && typeof update.$addToSet === 'object') {
    for (const [k, v] of Object.entries(update.$addToSet as Record<string, unknown>)) {
      const arr = Array.isArray(next[k]) ? (next[k] as unknown[]) : []
      const toAdd = v && typeof v === 'object' && '$each' in (v as object) ? (v as { $each: unknown[] }).$each : [v]
      for (const item of toAdd) {
        if (!arr.some((x) => JSON.stringify(x) === JSON.stringify(item))) arr.push(item)
      }
      next[k] = arr
    }
  }
  if (update.$pull && typeof update.$pull === 'object') {
    for (const [k, v] of Object.entries(update.$pull as Record<string, unknown>)) {
      if (Array.isArray(next[k])) {
        next[k] = (next[k] as unknown[]).filter((el) => !matchCondition(el, v))
      }
    }
  }
  return next
}

function evalExpr(doc: MongoDoc, expr: unknown): unknown {
  if (typeof expr === 'string') {
    if (expr.startsWith('$$ROOT')) return doc
    if (expr.startsWith('$')) return getScalarPath(doc, expr.slice(1))
    return expr
  }
  if (expr && typeof expr === 'object' && !Array.isArray(expr)) {
    const obj = expr as Record<string, unknown>
    if ('$multiply' in obj && Array.isArray(obj.$multiply)) {
      return obj.$multiply.reduce<number>((acc, e) => acc * Number(evalExpr(doc, e) ?? 0), 1)
    }
    if ('$add' in obj && Array.isArray(obj.$add)) {
      return obj.$add.reduce<number>((acc, e) => acc + Number(evalExpr(doc, e) ?? 0), 0)
    }
    if ('$subtract' in obj && Array.isArray(obj.$subtract)) {
      const [a, b] = obj.$subtract
      return Number(evalExpr(doc, a) ?? 0) - Number(evalExpr(doc, b) ?? 0)
    }
    const out: MongoDoc = {}
    for (const [k, v] of Object.entries(obj)) out[k] = evalExpr(doc, v)
    return out
  }
  return expr
}

function runPipeline(docs: MongoDoc[], stages: Record<string, unknown>[], dbState: MongoDbState): MongoDoc[] {
  let cur = docs.map((d) => structuredClone(d))
  for (const stage of stages) {
    const [[op, arg]] = Object.entries(stage)
    if (op === '$match') {
      cur = cur.filter((d) => matchDoc(d, arg as MongoDoc))
    } else if (op === '$sort') {
      const sortSpec = arg as Record<string, 1 | -1>
      cur.sort((a, b) => {
        for (const [k, dir] of Object.entries(sortSpec)) {
          const va = getScalarPath(a, k) as string | number
          const vb = getScalarPath(b, k) as string | number
          if (va === vb) continue
          if (va === undefined) return 1
          if (vb === undefined) return -1
          return (va < vb ? -1 : 1) * dir
        }
        return 0
      })
    } else if (op === '$skip') {
      cur = cur.slice(Number(arg))
    } else if (op === '$limit') {
      cur = cur.slice(0, Number(arg))
    } else if (op === '$count') {
      cur = [{ [String(arg)]: cur.length }]
    } else if (op === '$project') {
      const spec = arg as Record<string, unknown>
      const out: MongoDoc[] = []
      for (const d of cur) {
        const hasInc = Object.entries(spec).some(([k, v]) => k !== '_id' && v !== 0)
        if (!hasInc) {
          const copy = structuredClone(d)
          for (const [k, v] of Object.entries(spec)) if (v === 0) delete copy[k]
          out.push(copy)
        } else {
          const row: MongoDoc = {}
          if (spec._id !== 0 && '_id' in d) row._id = d._id
          for (const [k, v] of Object.entries(spec)) {
            if (v === 0) continue
            row[k] = v === 1 ? getScalarPath(d, k) : evalExpr(d, v)
          }
          out.push(row)
        }
      }
      cur = out
    } else if (op === '$addFields' || op === '$set') {
      const spec = arg as Record<string, unknown>
      cur = cur.map((d) => {
        const copy = structuredClone(d)
        for (const [k, v] of Object.entries(spec)) copy[k] = evalExpr(d, v)
        return copy
      })
    } else if (op === '$unwind') {
      const path = typeof arg === 'string' ? arg : (arg as { path: string }).path
      const preserve = typeof arg === 'object' && arg !== null && Boolean((arg as { preserveNullAndEmptyArrays?: boolean }).preserveNullAndEmptyArrays)
      const field = path.startsWith('$') ? path.slice(1) : path
      const next: MongoDoc[] = []
      for (const d of cur) {
        const arr = getScalarPath(d, field)
        if (Array.isArray(arr) && arr.length > 0) {
          for (const el of arr) {
            const copy = structuredClone(d)
            copy[field] = structuredClone(el)
            next.push(copy)
          }
        } else if (preserve) {
          next.push(structuredClone(d))
        }
      }
      cur = next
    } else if (op === '$group') {
      const spec = arg as Record<string, unknown>
      const groups = new Map<string, { keyVal: unknown; items: MongoDoc[] }>()
      for (const d of cur) {
        const keyVal = spec._id === null ? null : evalExpr(d, spec._id)
        const keyStr = JSON.stringify(keyVal)
        if (!groups.has(keyStr)) groups.set(keyStr, { keyVal, items: [] })
        groups.get(keyStr)!.items.push(d)
      }
      const next: MongoDoc[] = []
      for (const { keyVal, items } of groups.values()) {
        const row: MongoDoc = { _id: keyVal }
        for (const [field, accObj] of Object.entries(spec)) {
          if (field === '_id') continue
          const [[accOp, accExpr]] = Object.entries(accObj as Record<string, unknown>)
          if (accOp === '$sum') {
            row[field] = items.reduce((s, it) => s + Number(evalExpr(it, accExpr) ?? 0), 0)
          } else if (accOp === '$avg') {
            const vals = items.map((it) => Number(evalExpr(it, accExpr))).filter((n) => !Number.isNaN(n))
            row[field] = vals.length ? Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2)) : null
          } else if (accOp === '$min') {
            row[field] = items.map((it) => evalExpr(it, accExpr) as number).sort((a, b) => (a < b ? -1 : 1))[0]
          } else if (accOp === '$max') {
            row[field] = items.map((it) => evalExpr(it, accExpr) as number).sort((a, b) => (a > b ? -1 : 1))[0]
          } else if (accOp === '$first') {
            row[field] = items.length ? evalExpr(items[0], accExpr) : null
          } else if (accOp === '$last') {
            row[field] = items.length ? evalExpr(items[items.length - 1], accExpr) : null
          } else if (accOp === '$push') {
            row[field] = items.map((it) => evalExpr(it, accExpr))
          } else if (accOp === '$addToSet') {
            const set: unknown[] = []
            for (const it of items) {
              const v = evalExpr(it, accExpr)
              if (!set.some((x) => JSON.stringify(x) === JSON.stringify(v))) set.push(v)
            }
            row[field] = set
          }
        }
        next.push(row)
      }
      cur = next
    } else if (op === '$sortByCount') {
      const expr = arg
      cur = runPipeline(cur, [{ $group: { _id: expr, count: { $sum: 1 } } }, { $sort: { count: -1 } }], dbState)
    } else if (op === '$lookup') {
      const { from, localField, foreignField, as } = arg as { from: string; localField: string; foreignField: string; as: string }
      const targetDocs = dbState[from]?.docs ?? []
      cur = cur.map((d) => {
        const localVal = getScalarPath(d, localField)
        const matches = targetDocs.filter((td) => JSON.stringify(getScalarPath(td, foreignField)) === JSON.stringify(localVal))
        return { ...structuredClone(d), [as]: structuredClone(matches) }
      })
    } else if (op === '$facet') {
      const facets = arg as Record<string, Record<string, unknown>[]>
      const out: MongoDoc = {}
      for (const [k, sub] of Object.entries(facets)) {
        out[k] = runPipeline(cur, sub, dbState)
      }
      cur = [out]
    } else {
      throw new Error(`Unsupported aggregation stage: ${op}`)
    }
  }
  return cur
}

export function executeMongoCommand(rawCode: string, state: MongoDbState): MongoExecResult {
  const t0 = performance.now()
  try {
    const cleaned = rawCode
      .split('\n')
      .map((l) => l.replace(/\/\/.*$/, '').trim())
      .filter(Boolean)
      .join(' ')
      .replace(/;\s*$/, '')

    if (!cleaned) {
      return { ok: false, output: null, error: 'Enter a mongosh command (e.g. db.orders.find())', ms: 0 }
    }

    if (cleaned === 'show collections') {
      return { ok: true, output: Object.keys(state), meta: `${Object.keys(state).length} collections`, ms: performance.now() - t0 }
    }

    // Parse db.<collection>.<chain>
    const match = cleaned.match(/^db\.([a-zA-Z0-9_]+)\.([\s\S]+)$/)
    if (!match) {
      return { ok: false, output: null, error: 'Command must start with db.<collection>.method(...)', ms: performance.now() - t0 }
    }
    const [, colName, chain] = match
    if (!state[colName]) {
      state[colName] = { docs: [], indexes: [{ name: '_id_', key: { _id: 1 }, unique: true }] }
    }
    const col = state[colName]

    // Build a safe collection proxy to evaluate chained JS-like mongosh calls
    let lastExplain = false
    const makeCursor = (initialDocs: MongoDoc[], filterKeys: string[]) => {
      let docs = initialDocs
      let sortSpec: Record<string, 1 | -1> | null = null
      let skipN = 0
      let limitN: number | null = null
      const cursor = {
        sort(s: Record<string, 1 | -1>) {
          sortSpec = s
          return cursor
        },
        skip(n: number) {
          skipN = n
          return cursor
        },
        limit(n: number) {
          limitN = n
          return cursor
        },
        count() {
          return docs.length
        },
        explain() {
          lastExplain = true
          const matchedIndex = col.indexes.find((idx) => {
            const firstKey = Object.keys(idx.key)[0]
            return filterKeys.includes(firstKey)
          })
          const out = cursor._exec()
          return {
            queryPlanner: {
              winningPlan: {
                stage: matchedIndex ? 'FETCH' : 'COLLSCAN',
                inputStage: matchedIndex ? { stage: 'IXSCAN', indexName: matchedIndex.name, keyPattern: matchedIndex.key } : undefined,
              },
            },
            executionStats: {
              executionSuccess: true,
              nReturned: out.length,
              totalKeysExamined: matchedIndex ? out.length : 0,
              totalDocsExamined: matchedIndex ? out.length : col.docs.length,
            },
          }
        },
        _exec() {
          let r = [...docs]
          if (sortSpec) {
            r.sort((a, b) => {
              for (const [k, dir] of Object.entries(sortSpec!)) {
                const va = getScalarPath(a, k) as number | string
                const vb = getScalarPath(b, k) as number | string
                if (va === vb) continue
                return (va < vb ? -1 : 1) * dir
              }
              return 0
            })
          }
          if (skipN > 0) r = r.slice(skipN)
          if (limitN !== null) r = r.slice(0, limitN)
          return r
        },
      }
      return cursor
    }

    const colProxy = {
      find(filter: MongoDoc = {}, proj?: Record<string, 0 | 1>) {
        const matched = col.docs.filter((d) => matchDoc(d, filter)).map((d) => applyProjection(d, proj))
        return makeCursor(matched, Object.keys(filter))
      },
      findOne(filter: MongoDoc = {}, proj?: Record<string, 0 | 1>) {
        const found = col.docs.find((d) => matchDoc(d, filter))
        return found ? applyProjection(found, proj) : null
      },
      countDocuments(filter: MongoDoc = {}) {
        return col.docs.filter((d) => matchDoc(d, filter)).length
      },
      estimatedDocumentCount() {
        return col.docs.length
      },
      insertOne(doc: MongoDoc) {
        const withId = doc._id !== undefined ? doc : { _id: Date.now(), ...doc }
        col.docs.push(structuredClone(withId))
        return { acknowledged: true, insertedId: withId._id }
      },
      insertMany(docs: MongoDoc[]) {
        const ids: unknown[] = []
        for (const d of docs) {
          const withId = d._id !== undefined ? d : { _id: Date.now() + ids.length, ...d }
          col.docs.push(structuredClone(withId))
          ids.push(withId._id)
        }
        return { acknowledged: true, insertedCount: ids.length, insertedIds: ids }
      },
      updateOne(filter: MongoDoc, update: Record<string, unknown>, opts: { upsert?: boolean } = {}) {
        const idx = col.docs.findIndex((d) => matchDoc(d, filter))
        if (idx === -1) {
          if (opts.upsert) {
            const created = applyUpdate(filter, update, true)
            if (created._id === undefined) created._id = Date.now()
            col.docs.push(created)
            return { acknowledged: true, matchedCount: 0, modifiedCount: 0, upsertedId: created._id }
          }
          return { acknowledged: true, matchedCount: 0, modifiedCount: 0 }
        }
        col.docs[idx] = applyUpdate(col.docs[idx], update)
        return { acknowledged: true, matchedCount: 1, modifiedCount: 1 }
      },
      updateMany(filter: MongoDoc, update: Record<string, unknown>) {
        let count = 0
        col.docs = col.docs.map((d) => {
          if (matchDoc(d, filter)) {
            count++
            return applyUpdate(d, update)
          }
          return d
        })
        return { acknowledged: true, matchedCount: count, modifiedCount: count }
      },
      findOneAndUpdate(filter: MongoDoc, update: Record<string, unknown>, opts: { returnDocument?: 'before' | 'after'; upsert?: boolean } = {}) {
        const idx = col.docs.findIndex((d) => matchDoc(d, filter))
        if (idx === -1) {
          if (opts.upsert) {
            const created = applyUpdate(filter, update, true)
            if (created._id === undefined) created._id = Date.now()
            col.docs.push(created)
            return opts.returnDocument === 'after' ? structuredClone(created) : null
          }
          return null
        }
        const before = structuredClone(col.docs[idx])
        const after = applyUpdate(col.docs[idx], update)
        col.docs[idx] = after
        return opts.returnDocument === 'after' ? structuredClone(after) : before
      },
      deleteOne(filter: MongoDoc) {
        const idx = col.docs.findIndex((d) => matchDoc(d, filter))
        if (idx === -1) return { acknowledged: true, deletedCount: 0 }
        col.docs.splice(idx, 1)
        return { acknowledged: true, deletedCount: 1 }
      },
      deleteMany(filter: MongoDoc) {
        const before = col.docs.length
        col.docs = col.docs.filter((d) => !matchDoc(d, filter))
        return { acknowledged: true, deletedCount: before - col.docs.length }
      },
      aggregate(stages: Record<string, unknown>[]) {
        return runPipeline(col.docs, stages, state)
      },
      createIndex(key: Record<string, 1 | -1>, opts: { name?: string; unique?: boolean } = {}) {
        const name = opts.name || Object.entries(key).map(([k, v]) => `${k}_${v}`).join('_')
        if (!col.indexes.some((i) => i.name === name)) {
          col.indexes.push({ name, key, unique: opts.unique })
        }
        return name
      },
      getIndexes() {
        return col.indexes
      },
      dropIndex(name: string) {
        col.indexes = col.indexes.filter((i) => i.name !== name)
        return { ok: 1 }
      },
    }

    const fn = new Function('col', `"use strict"; return col.${chain};`)
    const rawResult = fn(colProxy)
    const output = rawResult && typeof rawResult === 'object' && '_exec' in rawResult && !lastExplain ? rawResult._exec() : rawResult
    const ms = Math.max(0.1, Number((performance.now() - t0).toFixed(2)))
    const countMeta = Array.isArray(output) ? `${output.length} document(s)` : 'OK'
    return { ok: true, output, meta: `${countMeta} · ${ms} ms`, ms }
  } catch (err) {
    return {
      ok: false,
      output: null,
      error: err instanceof Error ? err.message : String(err),
      ms: Number((performance.now() - t0).toFixed(2)),
    }
  }
}

export const MONGO_PROBLEMS: MongoProblem[] = [
  {
    id: 1,
    title: 'Active VIP Users (Projection without _id)',
    difficulty: 'EASY',
    category: 'CRUD & Projection',
    prompt: 'Find all users where `tier` is `"VIP"` and `active` is `true`. Return ONLY `name` and `city` (exclude `_id`).',
    hint: 'Use db.users.find({ tier: "VIP", active: true }, { name: 1, city: 1, _id: 0 })',
    starter: 'db.users.find({ tier: "VIP" })',
    solution: 'db.users.find({ tier: "VIP", active: true }, { name: 1, city: 1, _id: 0 })',
    verify: (res) => {
      if (!res.ok || !Array.isArray(res.output)) return { ok: false, message: 'Run a find() query returning an array.' }
      const ok = res.output.length === 3 && res.output.every((d) => !('_id' in d) && 'name' in d && 'city' in d && Object.keys(d).length === 2)
      return ok ? { ok: true, message: 'Perfect! 3 active VIP users with clean projection.' } : { ok: false, message: 'Expected 3 docs with only name and city (no _id).' }
    },
  },
  {
    id: 2,
    title: 'Top 2 Highest Paid Orders',
    difficulty: 'EASY',
    category: 'Sort & Limit',
    prompt: 'Find the top 2 orders with `status: "PAID"`, sorted by `amount` descending.',
    hint: 'Chain .sort({ amount: -1 }).limit(2)',
    starter: 'db.orders.find({ status: "PAID" })',
    solution: 'db.orders.find({ status: "PAID" }).sort({ amount: -1 }).limit(2)',
    verify: (res) => {
      if (!res.ok || !Array.isArray(res.output)) return { ok: false, message: 'Expected an array of orders.' }
      const ids = res.output.map((d) => d._id)
      const ok = ids.length === 2 && ids[0] === 104 && ids[1] === 102
      return ok ? { ok: true, message: 'Spot on! Orders #104 (3400) and #102 (2500).' } : { ok: false, message: 'Expected order IDs [104, 102] in descending amount order.' }
    },
  },
  {
    id: 3,
    title: 'Array $elemMatch Trap (Same Item Match)',
    difficulty: 'MEDIUM',
    category: '3+ YOE Querying',
    prompt: 'Find orders where a SINGLE item inside `items` has `category: "Tech"` AND `qty >= 2`.',
    hint: 'Use { items: { $elemMatch: { category: "Tech", qty: { $gte: 2 } } } }',
    starter: 'db.orders.find({ "items.category": "Tech" })',
    solution: 'db.orders.find({ items: { $elemMatch: { category: "Tech", qty: { $gte: 2 } } } })',
    verify: (res) => {
      if (!res.ok || !Array.isArray(res.output)) return { ok: false, message: 'Expected an array of orders.' }
      const ids = res.output.map((d) => d._id).sort((a, b) => a - b)
      const ok = ids.length === 2 && ids[0] === 101 && ids[1] === 104
      return ok ? { ok: true, message: 'Great! Avoided the multi-element array trap (matched #101 & #104).' } : { ok: false, message: 'Expected orders 101 and 104.' }
    },
  },
  {
    id: 4,
    title: 'Atomic Inventory Decrement (findOneAndUpdate)',
    difficulty: 'MEDIUM',
    category: '3+ YOE Concurrency',
    prompt: 'Atomically decrement `stock` by 2 for product `_id: "TECH-01"` ONLY if `stock >= 2`, and return the updated document.',
    hint: 'Use findOneAndUpdate({ _id: "TECH-01", stock: { $gte: 2 } }, { $inc: { stock: -2 } }, { returnDocument: "after" })',
    starter: 'db.products.findOneAndUpdate({ _id: "TECH-01" }, { $inc: { stock: -2 } })',
    solution: 'db.products.findOneAndUpdate({ _id: "TECH-01", stock: { $gte: 2 } }, { $inc: { stock: -2 } }, { returnDocument: "after" })',
    verify: (res) => {
      const doc = res.output as MongoDoc | null
      if (!res.ok || !doc || doc._id !== 'TECH-01') return { ok: false, message: 'Return the updated TECH-01 document.' }
      return doc.stock === 12 ? { ok: true, message: 'Atomic decrement verified! Stock updated 14 -> 12.' } : { ok: false, message: 'Use returnDocument: "after" so stock reflects 12.' }
    },
  },
  {
    id: 5,
    title: 'Department Headcount & Average Salary ($group)',
    difficulty: 'MEDIUM',
    category: 'Aggregation',
    prompt: 'Aggregate `employees` by `dept` to return `count` (`$sum: 1`) and `avgSalary` (`$avg: "$salary"`), sorted by `avgSalary` descending.',
    hint: 'Use $group with _id: "$dept", count: { $sum: 1 }, avgSalary: { $avg: "$salary" }',
    starter: 'db.employees.aggregate([\n  { $group: { _id: "$dept" } }\n])',
    solution: 'db.employees.aggregate([\n  { $group: { _id: "$dept", count: { $sum: 1 }, avgSalary: { $avg: "$salary" } } },\n  { $sort: { avgSalary: -1 } }\n])',
    verify: (res) => {
      if (!res.ok || !Array.isArray(res.output)) return { ok: false, message: 'Run an aggregate() pipeline.' }
      const it = res.output.find((r) => r._id === 'IT')
      return res.output.length === 3 && it?.count === 3 && res.output[0]._id === 'IT'
        ? { ok: true, message: 'Correct! IT avgSalary ~98333.33, Finance 85000, HR 61500.' }
        : { ok: false, message: 'Expected 3 dept groups sorted by avgSalary desc (IT first).' }
    },
  },
  {
    id: 6,
    title: 'Highest-Paid Employee per Department ($sort + $first)',
    difficulty: 'HARD',
    category: '3+ YOE Aggregation',
    prompt: 'Find the single highest-paid employee in EACH `dept` using `$sort` + `$group` with `$first: "$$ROOT"`.',
    hint: 'Sort by { salary: -1 } first, then $group by "$dept" with topEmp: { $first: "$$ROOT" }',
    starter: 'db.employees.aggregate([\n  { $sort: { salary: -1 } }\n])',
    solution: 'db.employees.aggregate([\n  { $sort: { salary: -1 } },\n  { $group: { _id: "$dept", topEmp: { $first: "$$ROOT" } } }\n])',
    verify: (res) => {
      if (!res.ok || !Array.isArray(res.output)) return { ok: false, message: 'Run an aggregate() pipeline.' }
      const it = res.output.find((r) => r._id === 'IT')
      const topName = (it?.topEmp as MongoDoc | undefined)?.name
      return res.output.length === 3 && topName === 'Cara'
        ? { ok: true, message: 'Nailed it! Cara (IT), Dev (Finance), Farhan (HR).' }
        : { ok: false, message: 'Expected 3 dept groups with topEmp.name === "Cara" for IT.' }
    },
  },
  {
    id: 7,
    title: 'Flatten Order Items & Total Revenue per Category ($unwind)',
    difficulty: 'HARD',
    category: '3+ YOE Aggregation',
    prompt: 'For `PAID` orders only, `$unwind` `items` and compute total revenue (`qty * price`) per `items.category`.',
    hint: '$match PAID -> $unwind "$items" -> $group by "$items.category" with $sum: { $multiply: ["$items.qty", "$items.price"] }',
    starter: 'db.orders.aggregate([\n  { $match: { status: "PAID" } },\n  { $unwind: "$items" }\n])',
    solution: 'db.orders.aggregate([\n  { $match: { status: "PAID" } },\n  { $unwind: "$items" },\n  { $group: { _id: "$items.category", revenue: { $sum: { $multiply: ["$items.qty", "$items.price"] } } } }\n])',
    verify: (res) => {
      if (!res.ok || !Array.isArray(res.output)) return { ok: false, message: 'Run an aggregate() pipeline.' }
      const tech = res.output.find((r) => r._id === 'Tech')
      const books = res.output.find((r) => r._id === 'Books')
      return tech?.revenue === 6300 && books?.revenue === 1750
        ? { ok: true, message: 'Exact match! Tech = 6300, Books = 1750.' }
        : { ok: false, message: 'Expected Tech: 6300 and Books: 1750 from PAID orders.' }
    },
  },
  {
    id: 8,
    title: 'Cross-Collection Join ($lookup Orders + Users)',
    difficulty: 'MEDIUM',
    category: '3+ YOE Aggregation',
    prompt: 'Join `orders` (where `_id: 101`) with `users` on `userId -> _id` into field `customer`.',
    hint: 'Use $match + $lookup: { from: "users", localField: "userId", foreignField: "_id", as: "customer" }',
    starter: 'db.orders.aggregate([\n  { $match: { _id: 101 } }\n])',
    solution: 'db.orders.aggregate([\n  { $match: { _id: 101 } },\n  { $lookup: { from: "users", localField: "userId", foreignField: "_id", as: "customer" } }\n])',
    verify: (res) => {
      if (!res.ok || !Array.isArray(res.output) || res.output.length !== 1) return { ok: false, message: 'Expected 1 order (#101).' }
      const cust = res.output[0].customer as MongoDoc[] | undefined
      return Array.isArray(cust) && cust[0]?.name === 'Alice Sharma'
        ? { ok: true, message: 'Joined Order #101 with Alice Sharma!' }
        : { ok: false, message: 'Expected customer array containing Alice Sharma.' }
    },
  },
  {
    id: 9,
    title: 'E-Commerce $facet (Items + Total + Brand Counts)',
    difficulty: 'HARD',
    category: '3+ YOE Aggregation',
    prompt: 'On `products`, run a `$facet` returning `items` (limit 2), `total` (`$count: "n"`), and `brands` (`$sortByCount: "$brand"`).',
    hint: 'Use { $facet: { items: [{ $limit: 2 }], total: [{ $count: "n" }], brands: [{ $sortByCount: "$brand" }] } }',
    starter: 'db.products.aggregate([\n  { $facet: {} }\n])',
    solution: 'db.products.aggregate([\n  { $facet: {\n    items: [{ $limit: 2 }],\n    total: [{ $count: "n" }],\n    brands: [{ $sortByCount: "$brand" }]\n  }}\n])',
    verify: (res) => {
      if (!res.ok || !Array.isArray(res.output) || res.output.length !== 1) return { ok: false, message: 'Expected 1 $facet result doc.' }
      const f = res.output[0]
      return Array.isArray(f.items) && f.items.length === 2 && Array.isArray(f.total) && f.total[0]?.n === 6 && Array.isArray(f.brands)
        ? { ok: true, message: 'Multi-pipeline $facet executed in 1 round-trip!' }
        : { ok: false, message: 'Check that items (len 2), total (n=6), and brands exist.' }
    },
  },
  {
    id: 10,
    title: 'Verify IXSCAN with explain("executionStats")',
    difficulty: 'MEDIUM',
    category: 'Indexing & Perf',
    prompt: 'Run `explain("executionStats")` on `db.orders.find({ userId: 1, status: "PAID" })` and confirm `winningPlan.stage` is `"FETCH"` (with `IXSCAN`) instead of `"COLLSCAN"`.',
    hint: 'Chain .explain("executionStats") on db.orders.find({ userId: 1, status: "PAID" })',
    starter: 'db.orders.find({ userId: 1, status: "PAID" }).explain("executionStats")',
    solution: 'db.orders.find({ userId: 1, status: "PAID" }).explain("executionStats")',
    verify: (res) => {
      const out = res.output as { queryPlanner?: { winningPlan?: { stage?: string; inputStage?: { stage?: string } } } } | null
      return res.ok && out?.queryPlanner?.winningPlan?.inputStage?.stage === 'IXSCAN'
        ? { ok: true, message: 'IXSCAN confirmed on userId_1_status_1 index!' }
        : { ok: false, message: 'Expected IXSCAN in execution plan.' }
    },
  },
]
