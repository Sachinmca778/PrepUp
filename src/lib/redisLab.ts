export type RedisValue =
  | { type: 'string'; val: string; expiresAt: number | null }
  | { type: 'hash'; val: Record<string, string>; expiresAt: number | null }
  | { type: 'list'; val: string[]; expiresAt: number | null }
  | { type: 'set'; val: string[]; expiresAt: number | null }
  | { type: 'zset'; val: { member: string; score: number }[]; expiresAt: number | null }

export type RedisStore = Record<string, RedisValue>

export type RedisExecLine = {
  cmd: string
  ok: boolean
  output: string
}

export type RedisProblem = {
  id: number
  title: string
  difficulty: 'EASY' | 'MEDIUM' | 'HARD'
  category: string
  prompt: string
  hint: string
  starter: string
  solution: string
  verify: (lines: RedisExecLine[], store: RedisStore) => { ok: boolean; message: string }
}

export function createInitialRedisStore(): RedisStore {
  const now = Date.now()
  return {
    'user:101:name': { type: 'string', val: 'Alice Sharma', expiresAt: null },
    'session:tk_991': { type: 'string', val: '{"userId":101,"role":"ADMIN"}', expiresAt: now + 3600_000 },
    'rate:ip:10.0.1.4': { type: 'string', val: '3', expiresAt: now + 60_000 },
    'product:42': { type: 'hash', val: { name: 'Mechanical Keyboard', price: '2500', stock: '14' }, expiresAt: null },
    'queue:emails': { type: 'list', val: ['welcome@corp.in', 'invoice@corp.in'], expiresAt: null },
    'tags:java': { type: 'set', val: ['spring', 'streams', 'collections'], expiresAt: null },
    'leaderboard:dsa': {
      type: 'zset',
      val: [
        { member: 'Bob', score: 120 },
        { member: 'Alice', score: 250 },
        { member: 'Cara', score: 190 },
      ],
      expiresAt: null,
    },
  }
}

function tokenize(line: string): string[] {
  const tokens: string[] = []
  let cur = ''
  let quote: '"' | "'" | null = null
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (quote) {
      if (ch === quote) quote = null
      else cur += ch
    } else if (ch === '"' || ch === "'") {
      quote = ch
    } else if (/\s/.test(ch)) {
      if (cur) {
        tokens.push(cur)
        cur = ''
      }
    } else {
      cur += ch
    }
  }
  if (cur) tokens.push(cur)
  return tokens
}

function purgeIfExpired(store: RedisStore, key: string, now = Date.now()): RedisValue | undefined {
  const entry = store[key]
  if (!entry) return undefined
  if (entry.expiresAt !== null && entry.expiresAt <= now) {
    delete store[key]
    return undefined
  }
  return entry
}

function globToRegex(pat: string): RegExp {
  const esc = pat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')
  return new RegExp(`^${esc}$`)
}

export function executeRedisScript(script: string, store: RedisStore): RedisExecLine[] {
  const rawLines = script
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && !l.startsWith('//'))

  const results: RedisExecLine[] = []
  let inMulti = false
  let multiQueue: string[] = []

  const runSingle = (line: string): RedisExecLine => {
    const args = tokenize(line)
    if (args.length === 0) return { cmd: line, ok: true, output: '(empty)' }
    const op = args[0].toUpperCase()
    const now = Date.now()

    if (op === 'MULTI') {
      inMulti = true
      multiQueue = []
      return { cmd: line, ok: true, output: 'OK' }
    }
    if (op === 'DISCARD') {
      inMulti = false
      multiQueue = []
      return { cmd: line, ok: true, output: 'OK' }
    }
    if (op === 'EXEC') {
      if (!inMulti) return { cmd: line, ok: false, output: 'ERR EXEC without MULTI' }
      inMulti = false
      const queued = [...multiQueue]
      multiQueue = []
      const outs = queued.map((q, idx) => `${idx + 1}) ${runSingle(q).output}`)
      return { cmd: line, ok: true, output: outs.join('\n') || '(empty array)' }
    }
    if (inMulti) {
      multiQueue.push(line)
      return { cmd: line, ok: true, output: 'QUEUED' }
    }

    const key = args[1]
    switch (op) {
      case 'PING':
        return { cmd: line, ok: true, output: args[1] ?? 'PONG' }
      case 'FLUSHALL':
      case 'FLUSHDB':
        for (const k of Object.keys(store)) delete store[k]
        return { cmd: line, ok: true, output: 'OK' }
      case 'DBSIZE':
        for (const k of Object.keys(store)) purgeIfExpired(store, k, now)
        return { cmd: line, ok: true, output: `(integer) ${Object.keys(store).length}` }
      case 'SET': {
        if (!key || args[2] === undefined) return { cmd: line, ok: false, output: 'ERR wrong number of arguments for SET' }
        const val = args[2]
        let expiresAt: number | null = null
        let nx = false
        let xx = false
        for (let i = 3; i < args.length; i++) {
          const flag = args[i].toUpperCase()
          if (flag === 'EX' && args[i + 1]) {
            expiresAt = now + Number(args[++i]) * 1000
          } else if (flag === 'PX' && args[i + 1]) {
            expiresAt = now + Number(args[++i])
          } else if (flag === 'NX') nx = true
          else if (flag === 'XX') xx = true
        }
        const exists = Boolean(purgeIfExpired(store, key, now))
        if (nx && exists) return { cmd: line, ok: true, output: '(nil)' }
        if (xx && !exists) return { cmd: line, ok: true, output: '(nil)' }
        store[key] = { type: 'string', val, expiresAt }
        return { cmd: line, ok: true, output: 'OK' }
      }
      case 'SETNX': {
        if (!key || args[2] === undefined) return { cmd: line, ok: false, output: 'ERR args' }
        if (purgeIfExpired(store, key, now)) return { cmd: line, ok: true, output: '(integer) 0' }
        store[key] = { type: 'string', val: args[2], expiresAt: null }
        return { cmd: line, ok: true, output: '(integer) 1' }
      }
      case 'GET': {
        const e = purgeIfExpired(store, key, now)
        if (!e) return { cmd: line, ok: true, output: '(nil)' }
        if (e.type !== 'string') return { cmd: line, ok: false, output: 'WRONGTYPE Operation against a key holding the wrong kind of value' }
        return { cmd: line, ok: true, output: `"${e.val}"` }
      }
      case 'MSET': {
        for (let i = 1; i + 1 < args.length; i += 2) {
          store[args[i]] = { type: 'string', val: args[i + 1], expiresAt: null }
        }
        return { cmd: line, ok: true, output: 'OK' }
      }
      case 'MGET': {
        const vals = args.slice(1).map((k, idx) => {
          const e = purgeIfExpired(store, k, now)
          return `${idx + 1}) ${e && e.type === 'string' ? `"${e.val}"` : '(nil)'}`
        })
        return { cmd: line, ok: true, output: vals.join('\n') }
      }
      case 'INCR':
      case 'DECR':
      case 'INCRBY': {
        const delta = op === 'DECR' ? -1 : op === 'INCRBY' ? Number(args[2] ?? 0) : 1
        const e = purgeIfExpired(store, key, now)
        if (e && e.type !== 'string') return { cmd: line, ok: false, output: 'WRONGTYPE' }
        const cur = e ? Number(e.val) : 0
        if (Number.isNaN(cur)) return { cmd: line, ok: false, output: 'ERR value is not an integer' }
        const next = cur + delta
        store[key] = { type: 'string', val: String(next), expiresAt: e?.expiresAt ?? null }
        return { cmd: line, ok: true, output: `(integer) ${next}` }
      }
      case 'EXPIRE': {
        const sec = Number(args[2])
        const e = purgeIfExpired(store, key, now)
        if (!e) return { cmd: line, ok: true, output: '(integer) 0' }
        e.expiresAt = now + sec * 1000
        return { cmd: line, ok: true, output: '(integer) 1' }
      }
      case 'TTL': {
        const e = purgeIfExpired(store, key, now)
        if (!e) return { cmd: line, ok: true, output: '(integer) -2' }
        if (e.expiresAt === null) return { cmd: line, ok: true, output: '(integer) -1' }
        return { cmd: line, ok: true, output: `(integer) ${Math.max(0, Math.ceil((e.expiresAt - now) / 1000))}` }
      }
      case 'PERSIST': {
        const e = purgeIfExpired(store, key, now)
        if (!e || e.expiresAt === null) return { cmd: line, ok: true, output: '(integer) 0' }
        e.expiresAt = null
        return { cmd: line, ok: true, output: '(integer) 1' }
      }
      case 'DEL':
      case 'UNLINK': {
        let count = 0
        for (const k of args.slice(1)) {
          if (purgeIfExpired(store, k, now)) {
            delete store[k]
            count++
          }
        }
        return { cmd: line, ok: true, output: `(integer) ${count}` }
      }
      case 'EXISTS': {
        let count = 0
        for (const k of args.slice(1)) if (purgeIfExpired(store, k, now)) count++
        return { cmd: line, ok: true, output: `(integer) ${count}` }
      }
      case 'TYPE': {
        const e = purgeIfExpired(store, key, now)
        return { cmd: line, ok: true, output: e ? e.type : 'none' }
      }
      case 'KEYS': {
        const rx = globToRegex(args[1] ?? '*')
        const matches = Object.keys(store).filter((k) => purgeIfExpired(store, k, now) && rx.test(k))
        return { cmd: line, ok: true, output: matches.length ? matches.map((m, i) => `${i + 1}) "${m}"`).join('\n') : '(empty array)' }
      }
      case 'SCAN': {
        let pattern = '*'
        for (let i = 2; i < args.length; i++) {
          if (args[i].toUpperCase() === 'MATCH' && args[i + 1]) pattern = args[++i]
        }
        const rx = globToRegex(pattern)
        const matches = Object.keys(store).filter((k) => purgeIfExpired(store, k, now) && rx.test(k))
        return {
          cmd: line,
          ok: true,
          output: `1) "0"\n2) ${matches.length ? matches.map((m) => `"${m}"`).join(', ') : '(empty array)'}`,
        }
      }
      case 'HSET': {
        let e = purgeIfExpired(store, key, now)
        if (!e) {
          e = { type: 'hash', val: {}, expiresAt: null }
          store[key] = e
        }
        if (e.type !== 'hash') return { cmd: line, ok: false, output: 'WRONGTYPE' }
        let added = 0
        for (let i = 2; i + 1 < args.length; i += 2) {
          if (!(args[i] in e.val)) added++
          e.val[args[i]] = args[i + 1]
        }
        return { cmd: line, ok: true, output: `(integer) ${added}` }
      }
      case 'HGET': {
        const e = purgeIfExpired(store, key, now)
        if (!e) return { cmd: line, ok: true, output: '(nil)' }
        if (e.type !== 'hash') return { cmd: line, ok: false, output: 'WRONGTYPE' }
        return { cmd: line, ok: true, output: args[2] in e.val ? `"${e.val[args[2]]}"` : '(nil)' }
      }
      case 'HGETALL': {
        const e = purgeIfExpired(store, key, now)
        if (!e) return { cmd: line, ok: true, output: '(empty array)' }
        if (e.type !== 'hash') return { cmd: line, ok: false, output: 'WRONGTYPE' }
        const entries = Object.entries(e.val)
        return { cmd: line, ok: true, output: entries.map(([k, v], i) => `${i * 2 + 1}) "${k}"\n${i * 2 + 2}) "${v}"`).join('\n') || '(empty array)' }
      }
      case 'HINCRBY': {
        let e = purgeIfExpired(store, key, now)
        if (!e) {
          e = { type: 'hash', val: {}, expiresAt: null }
          store[key] = e
        }
        if (e.type !== 'hash') return { cmd: line, ok: false, output: 'WRONGTYPE' }
        const field = args[2]
        const cur = e.val[field] ? Number(e.val[field]) : 0
        const next = cur + Number(args[3] ?? 0)
        e.val[field] = String(next)
        return { cmd: line, ok: true, output: `(integer) ${next}` }
      }
      case 'LPUSH':
      case 'RPUSH': {
        let e = purgeIfExpired(store, key, now)
        if (!e) {
          e = { type: 'list', val: [], expiresAt: null }
          store[key] = e
        }
        if (e.type !== 'list') return { cmd: line, ok: false, output: 'WRONGTYPE' }
        for (const item of args.slice(2)) {
          if (op === 'LPUSH') e.val.unshift(item)
          else e.val.push(item)
        }
        return { cmd: line, ok: true, output: `(integer) ${e.val.length}` }
      }
      case 'LPOP':
      case 'RPOP': {
        const e = purgeIfExpired(store, key, now)
        if (!e) return { cmd: line, ok: true, output: '(nil)' }
        if (e.type !== 'list') return { cmd: line, ok: false, output: 'WRONGTYPE' }
        const popped = op === 'LPOP' ? e.val.shift() : e.val.pop()
        return { cmd: line, ok: true, output: popped !== undefined ? `"${popped}"` : '(nil)' }
      }
      case 'LRANGE': {
        const e = purgeIfExpired(store, key, now)
        if (!e) return { cmd: line, ok: true, output: '(empty array)' }
        if (e.type !== 'list') return { cmd: line, ok: false, output: 'WRONGTYPE' }
        const len = e.val.length
        let start = Number(args[2] ?? 0)
        let stop = Number(args[3] ?? -1)
        if (start < 0) start = Math.max(0, len + start)
        if (stop < 0) stop = len + stop
        const slice = e.val.slice(start, stop + 1)
        return { cmd: line, ok: true, output: slice.length ? slice.map((v, i) => `${i + 1}) "${v}"`).join('\n') : '(empty array)' }
      }
      case 'SADD': {
        let e = purgeIfExpired(store, key, now)
        if (!e) {
          e = { type: 'set', val: [], expiresAt: null }
          store[key] = e
        }
        if (e.type !== 'set') return { cmd: line, ok: false, output: 'WRONGTYPE' }
        let added = 0
        for (const m of args.slice(2)) {
          if (!e.val.includes(m)) {
            e.val.push(m)
            added++
          }
        }
        return { cmd: line, ok: true, output: `(integer) ${added}` }
      }
      case 'SMEMBERS': {
        const e = purgeIfExpired(store, key, now)
        if (!e) return { cmd: line, ok: true, output: '(empty array)' }
        if (e.type !== 'set') return { cmd: line, ok: false, output: 'WRONGTYPE' }
        return { cmd: line, ok: true, output: e.val.map((v, i) => `${i + 1}) "${v}"`).join('\n') || '(empty array)' }
      }
      case 'SINTER': {
        const sets = args.slice(1).map((k) => {
          const e = purgeIfExpired(store, k, now)
          return e && e.type === 'set' ? e.val : []
        })
        if (sets.length === 0) return { cmd: line, ok: true, output: '(empty array)' }
        const inter = sets[0].filter((x) => sets.every((s) => s.includes(x)))
        return { cmd: line, ok: true, output: inter.length ? inter.map((v, i) => `${i + 1}) "${v}"`).join('\n') : '(empty array)' }
      }
      case 'ZADD': {
        let e = purgeIfExpired(store, key, now)
        if (!e) {
          e = { type: 'zset', val: [], expiresAt: null }
          store[key] = e
        }
        if (e.type !== 'zset') return { cmd: line, ok: false, output: 'WRONGTYPE' }
        let added = 0
        for (let i = 2; i + 1 < args.length; i += 2) {
          const score = Number(args[i])
          const member = args[i + 1]
          const existing = e.val.find((item) => item.member === member)
          if (existing) existing.score = score
          else {
            e.val.push({ member, score })
            added++
          }
        }
        e.val.sort((a, b) => (a.score !== b.score ? a.score - b.score : a.member.localeCompare(b.member)))
        return { cmd: line, ok: true, output: `(integer) ${added}` }
      }
      case 'ZINCRBY': {
        let e = purgeIfExpired(store, key, now)
        if (!e) {
          e = { type: 'zset', val: [], expiresAt: null }
          store[key] = e
        }
        if (e.type !== 'zset') return { cmd: line, ok: false, output: 'WRONGTYPE' }
        const inc = Number(args[2])
        const member = args[3]
        const existing = e.val.find((item) => item.member === member)
        let next = inc
        if (existing) {
          existing.score += inc
          next = existing.score
        } else {
          e.val.push({ member, score: inc })
        }
        e.val.sort((a, b) => (a.score !== b.score ? a.score - b.score : a.member.localeCompare(b.member)))
        return { cmd: line, ok: true, output: `"${next}"` }
      }
      case 'ZRANGE':
      case 'ZREVRANGE': {
        const e = purgeIfExpired(store, key, now)
        if (!e) return { cmd: line, ok: true, output: '(empty array)' }
        if (e.type !== 'zset') return { cmd: line, ok: false, output: 'WRONGTYPE' }
        const list = op === 'ZREVRANGE' ? [...e.val].reverse() : e.val
        const len = list.length
        let start = Number(args[2] ?? 0)
        let stop = Number(args[3] ?? -1)
        if (start < 0) start = Math.max(0, len + start)
        if (stop < 0) stop = len + stop
        const withScores = args.some((a) => a.toUpperCase() === 'WITHSCORES')
        const slice = list.slice(start, stop + 1)
        if (slice.length === 0) return { cmd: line, ok: true, output: '(empty array)' }
        const out: string[] = []
        slice.forEach((item, idx) => {
          if (withScores) {
            out.push(`${idx * 2 + 1}) "${item.member}"`)
            out.push(`${idx * 2 + 2}) "${item.score}"`)
          } else {
            out.push(`${idx + 1}) "${item.member}"`)
          }
        })
        return { cmd: line, ok: true, output: out.join('\n') }
      }
      case 'ZRANK': {
        const e = purgeIfExpired(store, key, now)
        if (!e || e.type !== 'zset') return { cmd: line, ok: true, output: '(nil)' }
        const idx = e.val.findIndex((x) => x.member === args[2])
        return { cmd: line, ok: true, output: idx === -1 ? '(nil)' : `(integer) ${idx}` }
      }
      case 'PFADD': {
        let e = purgeIfExpired(store, key, now)
        if (!e) {
          e = { type: 'set', val: [], expiresAt: null }
          store[key] = e
        }
        if (e.type !== 'set') return { cmd: line, ok: false, output: 'WRONGTYPE' }
        let changed = 0
        for (const m of args.slice(2)) {
          if (!e.val.includes(m)) {
            e.val.push(m)
            changed = 1
          }
        }
        return { cmd: line, ok: true, output: `(integer) ${changed}` }
      }
      case 'PFCOUNT': {
        const e = purgeIfExpired(store, key, now)
        if (!e) return { cmd: line, ok: true, output: '(integer) 0' }
        return { cmd: line, ok: true, output: `(integer) ${e.type === 'set' ? e.val.length : 0}` }
      }
      case 'RENAME': {
        const newKey = args[2]
        const e = purgeIfExpired(store, key, now)
        if (!e || !newKey) return { cmd: line, ok: false, output: 'ERR no such key' }
        store[newKey] = e
        if (newKey !== key) delete store[key]
        return { cmd: line, ok: true, output: 'OK' }
      }
      case 'HMGET': {
        const e = purgeIfExpired(store, key, now)
        const vals = args.slice(2).map((f, i) => `${i + 1}) ${e && e.type === 'hash' && f in e.val ? `"${e.val[f]}"` : '(nil)'}`)
        return { cmd: line, ok: true, output: vals.join('\n') }
      }
      case 'HDEL': {
        const e = purgeIfExpired(store, key, now)
        if (!e || e.type !== 'hash') return { cmd: line, ok: true, output: '(integer) 0' }
        let removed = 0
        for (const f of args.slice(2)) {
          if (f in e.val) {
            delete e.val[f]
            removed++
          }
        }
        return { cmd: line, ok: true, output: `(integer) ${removed}` }
      }
      case 'HKEYS': {
        const e = purgeIfExpired(store, key, now)
        if (!e || e.type !== 'hash') return { cmd: line, ok: true, output: '(empty array)' }
        const ks = Object.keys(e.val)
        return { cmd: line, ok: true, output: ks.map((k, i) => `${i + 1}) "${k}"`).join('\n') || '(empty array)' }
      }
      case 'HEXISTS': {
        const e = purgeIfExpired(store, key, now)
        return { cmd: line, ok: true, output: `(integer) ${e && e.type === 'hash' && args[2] in e.val ? 1 : 0}` }
      }
      case 'LTRIM': {
        const e = purgeIfExpired(store, key, now)
        if (!e || e.type !== 'list') return { cmd: line, ok: true, output: 'OK' }
        const len = e.val.length
        let start = Number(args[2] ?? 0)
        let stop = Number(args[3] ?? -1)
        if (start < 0) start = Math.max(0, len + start)
        if (stop < 0) stop = len + stop
        e.val = start > stop ? [] : e.val.slice(start, stop + 1)
        return { cmd: line, ok: true, output: 'OK' }
      }
      case 'LLEN': {
        const e = purgeIfExpired(store, key, now)
        return { cmd: line, ok: true, output: `(integer) ${e && e.type === 'list' ? e.val.length : 0}` }
      }
      case 'LINDEX': {
        const e = purgeIfExpired(store, key, now)
        if (!e || e.type !== 'list') return { cmd: line, ok: true, output: '(nil)' }
        let idx = Number(args[2] ?? 0)
        if (idx < 0) idx = e.val.length + idx
        return { cmd: line, ok: true, output: idx >= 0 && idx < e.val.length ? `"${e.val[idx]}"` : '(nil)' }
      }
      case 'SISMEMBER': {
        const e = purgeIfExpired(store, key, now)
        return { cmd: line, ok: true, output: `(integer) ${e && e.type === 'set' && e.val.includes(args[2]) ? 1 : 0}` }
      }
      case 'SCARD': {
        const e = purgeIfExpired(store, key, now)
        return { cmd: line, ok: true, output: `(integer) ${e && e.type === 'set' ? e.val.length : 0}` }
      }
      case 'SUNION': {
        const union = new Set<string>()
        for (const k of args.slice(1)) {
          const e = purgeIfExpired(store, k, now)
          if (e && e.type === 'set') e.val.forEach((v) => union.add(v))
        }
        const arr = [...union]
        return { cmd: line, ok: true, output: arr.length ? arr.map((v, i) => `${i + 1}) "${v}"`).join('\n') : '(empty array)' }
      }
      case 'SDIFF': {
        const first = purgeIfExpired(store, args[1], now)
        if (!first || first.type !== 'set') return { cmd: line, ok: true, output: '(empty array)' }
        const others = new Set<string>()
        for (const k of args.slice(2)) {
          const e = purgeIfExpired(store, k, now)
          if (e && e.type === 'set') e.val.forEach((v) => others.add(v))
        }
        const diff = first.val.filter((v) => !others.has(v))
        return { cmd: line, ok: true, output: diff.length ? diff.map((v, i) => `${i + 1}) "${v}"`).join('\n') : '(empty array)' }
      }
      case 'ZSCORE': {
        const e = purgeIfExpired(store, key, now)
        if (!e || e.type !== 'zset') return { cmd: line, ok: true, output: '(nil)' }
        const item = e.val.find((x) => x.member === args[2])
        return { cmd: line, ok: true, output: item ? `"${item.score}"` : '(nil)' }
      }
      case 'ZREVRANK': {
        const e = purgeIfExpired(store, key, now)
        if (!e || e.type !== 'zset') return { cmd: line, ok: true, output: '(nil)' }
        const rev = [...e.val].reverse()
        const idx = rev.findIndex((x) => x.member === args[2])
        return { cmd: line, ok: true, output: idx === -1 ? '(nil)' : `(integer) ${idx}` }
      }
      case 'ZCOUNT': {
        const e = purgeIfExpired(store, key, now)
        if (!e || e.type !== 'zset') return { cmd: line, ok: true, output: '(integer) 0' }
        const min = Number(args[2])
        const max = Number(args[3])
        const cnt = e.val.filter((x) => x.score >= min && x.score <= max).length
        return { cmd: line, ok: true, output: `(integer) ${cnt}` }
      }
      case 'ZRANGEBYSCORE': {
        const e = purgeIfExpired(store, key, now)
        if (!e || e.type !== 'zset') return { cmd: line, ok: true, output: '(empty array)' }
        const min = Number(args[2])
        const max = Number(args[3])
        const hits = e.val.filter((x) => x.score >= min && x.score <= max)
        return { cmd: line, ok: true, output: hits.length ? hits.map((x, i) => `${i + 1}) "${x.member}"`).join('\n') : '(empty array)' }
      }
      case 'SETBIT': {
        let e = purgeIfExpired(store, key, now)
        if (!e) {
          e = { type: 'set', val: [], expiresAt: null }
          store[key] = e
        }
        const offset = args[2]
        const bit = args[3]
        if (e.type === 'set') {
          const prev = e.val.includes(offset) ? 1 : 0
          if (bit === '1' && !prev) e.val.push(offset)
          else if (bit === '0' && prev) e.val = e.val.filter((x) => x !== offset)
          return { cmd: line, ok: true, output: `(integer) ${prev}` }
        }
        return { cmd: line, ok: false, output: 'WRONGTYPE' }
      }
      case 'GETBIT': {
        const e = purgeIfExpired(store, key, now)
        return { cmd: line, ok: true, output: `(integer) ${e && e.type === 'set' && e.val.includes(args[2]) ? 1 : 0}` }
      }
      case 'BITCOUNT': {
        const e = purgeIfExpired(store, key, now)
        return { cmd: line, ok: true, output: `(integer) ${e && e.type === 'set' ? e.val.length : 0}` }
      }
      default:
        return { cmd: line, ok: false, output: `ERR unknown command '${args[0]}'` }
    }
  }

  for (const line of rawLines) {
    results.push(runSingle(line))
  }
  return results
}

export const REDIS_PROBLEMS: RedisProblem[] = [
  {
    id: 1,
    title: 'Cache Key with Auto-Expiration (SET EX + TTL)',
    difficulty: 'EASY',
    category: 'Strings & TTL',
    prompt: 'Set key `otp:991` to `"4821"` with a 300-second TTL (`EX 300`), then check `TTL otp:991`.',
    hint: 'SET otp:991 "4821" EX 300\nTTL otp:991',
    starter: 'SET otp:991 "4821"\nTTL otp:991',
    solution: 'SET otp:991 "4821" EX 300\nTTL otp:991',
    verify: (lines, store) => {
      const e = store['otp:991']
      const ttlLine = lines[lines.length - 1]?.output ?? ''
      return e && e.type === 'string' && e.val === '4821' && e.expiresAt !== null && !ttlLine.includes('-1')
        ? { ok: true, message: 'Key cached with 300s TTL!' }
        : { ok: false, message: 'Make sure you pass EX 300 to SET.' }
    },
  },
  {
    id: 2,
    title: 'Atomic Distributed Lock (SET NX PX)',
    difficulty: 'HARD',
    category: '3+ YOE Concurrency',
    prompt: 'Acquire a distributed lock `lock:order:500` with owner UUID `"node-a"` ONLY if it does not exist (`NX`) and auto-expire in `5000` ms (`PX 5000`).',
    hint: 'SET lock:order:500 "node-a" NX PX 5000',
    starter: 'SET lock:order:500 "node-a"',
    solution: 'SET lock:order:500 "node-a" NX PX 5000',
    verify: (lines, store) => {
      const e = store['lock:order:500']
      const hasNxPx = lines.some((l) => l.cmd.toUpperCase().includes('NX') && l.cmd.toUpperCase().includes('PX'))
      return hasNxPx && e && e.type === 'string' && e.val === 'node-a' && e.expiresAt !== null
        ? { ok: true, message: 'Atomic lock acquired safely with NX + PX!' }
        : { ok: false, message: 'Must use both NX and PX flags in a single atomic SET.' }
    },
  },
  {
    id: 3,
    title: 'API Rate Limiter Counter (INCR + EXPIRE)',
    difficulty: 'MEDIUM',
    category: '3+ YOE Caching',
    prompt: 'Increment rate-limit counter `rate:user:77` twice (`INCR`), set a 60s window (`EXPIRE rate:user:77 60`), and verify value is 2.',
    hint: 'INCR rate:user:77\nINCR rate:user:77\nEXPIRE rate:user:77 60',
    starter: 'INCR rate:user:77',
    solution: 'INCR rate:user:77\nINCR rate:user:77\nEXPIRE rate:user:77 60',
    verify: (_, store) => {
      const e = store['rate:user:77']
      return e && e.type === 'string' && e.val === '2' && e.expiresAt !== null
        ? { ok: true, message: 'Rate limiter counter incremented to 2 with 60s TTL!' }
        : { ok: false, message: 'Expected rate:user:77 == "2" with TTL set.' }
    },
  },
  {
    id: 4,
    title: 'Product Hash & Atomic Stock Decrement (HSET + HINCRBY)',
    difficulty: 'MEDIUM',
    category: 'Hashes',
    prompt: 'Decrement `stock` of existing hash `product:42` by `3` using `HINCRBY`, then inspect with `HGETALL product:42`.',
    hint: 'HINCRBY product:42 stock -3\nHGETALL product:42',
    starter: 'HGETALL product:42',
    solution: 'HINCRBY product:42 stock -3\nHGETALL product:42',
    verify: (_, store) => {
      const e = store['product:42']
      return e && e.type === 'hash' && e.val.stock === '11'
        ? { ok: true, message: 'Hash field stock atomically updated 14 -> 11!' }
        : { ok: false, message: 'Expected product:42 stock to become "11".' }
    },
  },
  {
    id: 5,
    title: 'Producer-Consumer Queue (RPUSH + LPOP)',
    difficulty: 'EASY',
    category: 'Lists',
    prompt: 'Push `"receipt@corp.in"` to the tail of `queue:emails` (`RPUSH`), pop the oldest item (`LPOP`), and list remaining items with `LRANGE queue:emails 0 -1`.',
    hint: 'RPUSH queue:emails "receipt@corp.in"\nLPOP queue:emails\nLRANGE queue:emails 0 -1',
    starter: 'LRANGE queue:emails 0 -1',
    solution: 'RPUSH queue:emails "receipt@corp.in"\nLPOP queue:emails\nLRANGE queue:emails 0 -1',
    verify: (_, store) => {
      const e = store['queue:emails']
      return e && e.type === 'list' && e.val.includes('receipt@corp.in') && !e.val.includes('welcome@corp.in')
        ? { ok: true, message: 'FIFO Producer-Consumer queue verified!' }
        : { ok: false, message: 'Push receipt@corp.in and pop welcome@corp.in from front.' }
    },
  },
  {
    id: 6,
    title: 'Mutual Friends / Common Tags (SADD + SINTER)',
    difficulty: 'MEDIUM',
    category: 'Sets',
    prompt: 'Add `"spring"` and `"kafka"` to set `tags:backend`, then find common tags between `tags:java` and `tags:backend` using `SINTER`.',
    hint: 'SADD tags:backend spring kafka\nSINTER tags:java tags:backend',
    starter: 'SMEMBERS tags:java',
    solution: 'SADD tags:backend spring kafka\nSINTER tags:java tags:backend',
    verify: (lines) => {
      const last = lines[lines.length - 1]?.output ?? ''
      return last.includes('spring') && !last.includes('kafka')
        ? { ok: true, message: 'Intersection found: "spring"!' }
        : { ok: false, message: 'Run SINTER tags:java tags:backend and return "spring".' }
    },
  },
  {
    id: 7,
    title: 'Real-Time Gaming Leaderboard (ZINCRBY + ZREVRANGE)',
    difficulty: 'HARD',
    category: '3+ YOE Sorted Sets',
    prompt: 'Boost `"Cara"` by `+100` in `leaderboard:dsa` (`ZINCRBY`), then fetch the Top 2 players with scores (`ZREVRANGE leaderboard:dsa 0 1 WITHSCORES`).',
    hint: 'ZINCRBY leaderboard:dsa 100 Cara\nZREVRANGE leaderboard:dsa 0 1 WITHSCORES',
    starter: 'ZREVRANGE leaderboard:dsa 0 -1 WITHSCORES',
    solution: 'ZINCRBY leaderboard:dsa 100 Cara\nZREVRANGE leaderboard:dsa 0 1 WITHSCORES',
    verify: (lines, store) => {
      const e = store['leaderboard:dsa']
      const cara = e?.type === 'zset' ? e.val.find((x) => x.member === 'Cara') : null
      const last = lines[lines.length - 1]?.output ?? ''
      return cara?.score === 290 && last.includes('Cara') && last.includes('290')
        ? { ok: true, message: 'Cara jumped to #1 with 290 points!' }
        : { ok: false, message: 'Increment Cara by 100 and run ZREVRANGE 0 1 WITHSCORES.' }
    },
  },
  {
    id: 8,
    title: 'Safe Production Key Iteration (SCAN vs KEYS *)',
    difficulty: 'MEDIUM',
    category: '3+ YOE Production',
    prompt: 'Find all keys matching `user:*` safely without blocking the single-threaded Redis server using `SCAN`.',
    hint: 'SCAN 0 MATCH user:* COUNT 10',
    starter: 'SCAN 0 MATCH user:*',
    solution: 'SCAN 0 MATCH user:* COUNT 10',
    verify: (lines) => {
      const usedScan = lines.some((l) => l.cmd.toUpperCase().startsWith('SCAN') && l.output.includes('user:101:name'))
      return usedScan
        ? { ok: true, message: 'Non-blocking cursor SCAN returned user:101:name!' }
        : { ok: false, message: 'Use SCAN 0 MATCH user:* COUNT 10 (avoid KEYS *).' }
    },
  },
  {
    id: 9,
    title: 'Unique Daily Visitors with HyperLogLog (PFADD + PFCOUNT)',
    difficulty: 'MEDIUM',
    category: '3+ YOE Analytics',
    prompt: 'Record unique visitor IDs `"u1"`, `"u2"`, `"u1"`, `"u3"` into `hll:dau:today` using `PFADD`, then get the cardinality with `PFCOUNT`.',
    hint: 'PFADD hll:dau:today u1 u2 u1 u3\nPFCOUNT hll:dau:today',
    starter: 'PFADD hll:dau:today u1 u2 u1 u3',
    solution: 'PFADD hll:dau:today u1 u2 u1 u3\nPFCOUNT hll:dau:today',
    verify: (lines) => {
      const last = lines[lines.length - 1]?.output ?? ''
      return last.includes('3')
        ? { ok: true, message: 'HyperLogLog counted 3 unique visitors in fixed 12KB memory!' }
        : { ok: false, message: 'Run PFCOUNT hll:dau:today after PFADD.' }
    },
  },
  {
    id: 10,
    title: 'Atomic Batch Transaction (MULTI / EXEC)',
    difficulty: 'HARD',
    category: '3+ YOE Transactions',
    prompt: 'Use `MULTI` and `EXEC` to atomically `SET tx:status "DONE"` and `INCR tx:count` together.',
    hint: 'MULTI\nSET tx:status "DONE"\nINCR tx:count\nEXEC',
    starter: 'MULTI\nSET tx:status "DONE"\nEXEC',
    solution: 'MULTI\nSET tx:status "DONE"\nINCR tx:count\nEXEC',
    verify: (lines, store) => {
      const hasExec = lines.some((l) => l.cmd.toUpperCase() === 'EXEC' && l.ok)
      return hasExec && store['tx:status']?.val === 'DONE' && store['tx:count']?.val === '1'
        ? { ok: true, message: 'MULTI/EXEC atomic batch executed!' }
        : { ok: false, message: 'Wrap both SET tx:status and INCR tx:count inside MULTI ... EXEC.' }
    },
  },
  {
    id: 11,
    title: 'Batch Read/Write with MSET & MGET',
    difficulty: 'EASY',
    category: 'Strings & Pipelining',
    prompt: 'Set `cfg:env` to `"prod"` and `cfg:region` to `"ap-south-1"` in ONE `MSET` command, then read both with `MGET`.',
    hint: 'MSET cfg:env prod cfg:region ap-south-1\nMGET cfg:env cfg:region',
    starter: 'MSET cfg:env prod',
    solution: 'MSET cfg:env prod cfg:region ap-south-1\nMGET cfg:env cfg:region',
    verify: (lines, store) => {
      const last = lines[lines.length - 1]?.output ?? ''
      return store['cfg:env']?.val === 'prod' && store['cfg:region']?.val === 'ap-south-1' && last.includes('ap-south-1')
        ? { ok: true, message: 'Batch MSET/MGET saved extra network round-trips!' }
        : { ok: false, message: 'Set both keys via MSET and read both via MGET.' }
    },
  },
  {
    id: 12,
    title: 'Update Only If Exists (SET XX)',
    difficulty: 'MEDIUM',
    category: 'Strings',
    prompt: 'Update `user:101:name` to `"Alice S."` ONLY if it already exists (`XX` flag), and try `SET missing:key "x" XX` to verify it returns `(nil)`.',
    hint: 'SET user:101:name "Alice S." XX\nSET missing:key "x" XX',
    starter: 'SET user:101:name "Alice S."',
    solution: 'SET user:101:name "Alice S." XX\nSET missing:key "x" XX',
    verify: (lines, store) => {
      const last = lines[lines.length - 1]?.output ?? ''
      return store['user:101:name']?.val === 'Alice S.' && last === '(nil)' && !store['missing:key']
        ? { ok: true, message: 'SET XX updated existing key and skipped missing key!' }
        : { ok: false, message: 'Use XX on both SET commands.' }
    },
  },
  {
    id: 13,
    title: 'SETNX Idempotency Guard',
    difficulty: 'MEDIUM',
    category: '3+ YOE Concurrency',
    prompt: 'Run `SETNX idem:pay:42 "done"` twice — first returns `1`, second returns `0` (duplicate prevented!).',
    hint: 'SETNX idem:pay:42 "done"\nSETNX idem:pay:42 "done"',
    starter: 'SETNX idem:pay:42 "done"',
    solution: 'SETNX idem:pay:42 "done"\nSETNX idem:pay:42 "done"',
    verify: (lines, store) => {
      const has1 = lines.some((l) => l.output === '(integer) 1')
      const has0 = lines.some((l) => l.output === '(integer) 0')
      return store['idem:pay:42']?.val === 'done' && has1 && has0
        ? { ok: true, message: 'Duplicate request blocked on 2nd SETNX!' }
        : { ok: false, message: 'Run SETNX idem:pay:42 "done" twice.' }
    },
  },
  {
    id: 14,
    title: 'DECR & INCRBY Quota Math',
    difficulty: 'EASY',
    category: 'Counters',
    prompt: 'Set `quota:api` to `100`, run `DECR quota:api`, then `INCRBY quota:api -10` so final value is `89`.',
    hint: 'SET quota:api 100\nDECR quota:api\nINCRBY quota:api -10',
    starter: 'SET quota:api 100',
    solution: 'SET quota:api 100\nDECR quota:api\nINCRBY quota:api -10',
    verify: (_, store) => {
      return store['quota:api']?.val === '89'
        ? { ok: true, message: 'Atomic counter math reached 89!' }
        : { ok: false, message: 'Expected quota:api == "89".' }
    },
  },
  {
    id: 15,
    title: 'Remove Expiration with PERSIST',
    difficulty: 'EASY',
    category: 'TTL & Keys',
    prompt: 'Set `temp:k "v" EX 120`, then remove its expiration using `PERSIST temp:k`, and check `TTL temp:k` returns `-1`.',
    hint: 'SET temp:k "v" EX 120\nPERSIST temp:k\nTTL temp:k',
    starter: 'SET temp:k "v" EX 120',
    solution: 'SET temp:k "v" EX 120\nPERSIST temp:k\nTTL temp:k',
    verify: (lines, store) => {
      const last = lines[lines.length - 1]?.output ?? ''
      return store['temp:k']?.expiresAt === null && last === '(integer) -1'
        ? { ok: true, message: 'TTL removed! Key now persists indefinitely (-1).' }
        : { ok: false, message: 'Use PERSIST temp:k and verify TTL temp:k is -1.' }
    },
  },
  {
    id: 16,
    title: 'Inspect Key Types & Existence (TYPE + EXISTS)',
    difficulty: 'EASY',
    category: 'Keys',
    prompt: 'Check `TYPE product:42` and `EXISTS product:42 queue:emails`.',
    hint: 'TYPE product:42\nEXISTS product:42 queue:emails',
    starter: 'TYPE product:42',
    solution: 'TYPE product:42\nEXISTS product:42 queue:emails',
    verify: (lines) => {
      const hasHash = lines.some((l) => l.output === 'hash')
      const has2 = lines.some((l) => l.output === '(integer) 2')
      return hasHash && has2
        ? { ok: true, message: 'TYPE = hash, EXISTS = 2!' }
        : { ok: false, message: 'Run both TYPE product:42 and EXISTS product:42 queue:emails.' }
    },
  },
  {
    id: 17,
    title: 'Async Non-Blocking Delete (UNLINK)',
    difficulty: 'MEDIUM',
    category: '3+ YOE Performance',
    prompt: 'Create `big:temp "payload"` and delete it asynchronously without blocking the Redis main thread using `UNLINK`.',
    hint: 'SET big:temp "payload"\nUNLINK big:temp',
    starter: 'SET big:temp "payload"',
    solution: 'SET big:temp "payload"\nUNLINK big:temp',
    verify: (lines, store) => {
      const usedUnlink = lines.some((l) => l.cmd.toUpperCase().startsWith('UNLINK') && l.output === '(integer) 1')
      return usedUnlink && !store['big:temp']
        ? { ok: true, message: 'UNLINK freed key asynchronously!' }
        : { ok: false, message: 'Use UNLINK big:temp after SET.' }
    },
  },
  {
    id: 18,
    title: 'Atomic Key Swap (RENAME)',
    difficulty: 'EASY',
    category: 'Keys',
    prompt: 'Set `draft:v1 "hello"` and atomically rename it to `live:v1` using `RENAME`.',
    hint: 'SET draft:v1 "hello"\nRENAME draft:v1 live:v1',
    starter: 'SET draft:v1 "hello"',
    solution: 'SET draft:v1 "hello"\nRENAME draft:v1 live:v1',
    verify: (_, store) => {
      return !store['draft:v1'] && store['live:v1']?.val === 'hello'
        ? { ok: true, message: 'Renamed draft:v1 -> live:v1!' }
        : { ok: false, message: 'Expected live:v1="hello" and draft:v1 removed.' }
    },
  },
  {
    id: 19,
    title: 'Hash Multi-Get & Field Delete (HMGET + HDEL)',
    difficulty: 'MEDIUM',
    category: 'Hashes',
    prompt: 'On `product:42`, read `name` and `price` via `HMGET`, then delete `stock` via `HDEL product:42 stock`.',
    hint: 'HMGET product:42 name price\nHDEL product:42 stock',
    starter: 'HMGET product:42 name price',
    solution: 'HMGET product:42 name price\nHDEL product:42 stock',
    verify: (_, store) => {
      const e = store['product:42']
      return e && e.type === 'hash' && !('stock' in e.val) && 'name' in e.val
        ? { ok: true, message: 'Read fields with HMGET and deleted stock with HDEL!' }
        : { ok: false, message: 'Delete stock field from product:42 using HDEL.' }
    },
  },
  {
    id: 20,
    title: 'Hash Field Check & Key Listing (HEXISTS + HKEYS)',
    difficulty: 'EASY',
    category: 'Hashes',
    prompt: 'Check if `price` exists in `product:42` (`HEXISTS`) and list all fields (`HKEYS product:42`).',
    hint: 'HEXISTS product:42 price\nHKEYS product:42',
    starter: 'HKEYS product:42',
    solution: 'HEXISTS product:42 price\nHKEYS product:42',
    verify: (lines) => {
      const has1 = lines.some((l) => l.output === '(integer) 1')
      const hasKeys = lines.some((l) => l.cmd.toUpperCase().startsWith('HKEYS') && l.output.includes('price'))
      return has1 && hasKeys
        ? { ok: true, message: 'Verified HEXISTS and HKEYS!' }
        : { ok: false, message: 'Run both HEXISTS product:42 price and HKEYS product:42.' }
    },
  },
  {
    id: 21,
    title: 'Bounded Activity Feed (LPUSH + LTRIM)',
    difficulty: 'HARD',
    category: '3+ YOE Lists',
    prompt: 'Push `"evt1"`, `"evt2"`, `"evt3"`, `"evt4"` onto `feed:u1` (`LPUSH`), then keep ONLY the latest 2 items using `LTRIM feed:u1 0 1`.',
    hint: 'LPUSH feed:u1 evt1 evt2 evt3 evt4\nLTRIM feed:u1 0 1\nLRANGE feed:u1 0 -1',
    starter: 'LPUSH feed:u1 evt1 evt2 evt3 evt4',
    solution: 'LPUSH feed:u1 evt1 evt2 evt3 evt4\nLTRIM feed:u1 0 1\nLRANGE feed:u1 0 -1',
    verify: (_, store) => {
      const e = store['feed:u1']
      return e && e.type === 'list' && e.val.length === 2 && e.val[0] === 'evt4' && e.val[1] === 'evt3'
        ? { ok: true, message: 'Capped activity feed kept latest 2 items [evt4, evt3]!' }
        : { ok: false, message: 'Expected feed:u1 to have exactly ["evt4", "evt3"].' }
    },
  },
  {
    id: 22,
    title: 'List Length & Index Lookup (LLEN + LINDEX)',
    difficulty: 'EASY',
    category: 'Lists',
    prompt: 'Check the length of `queue:emails` (`LLEN`) and inspect the last element (`LINDEX queue:emails -1`).',
    hint: 'LLEN queue:emails\nLINDEX queue:emails -1',
    starter: 'LLEN queue:emails',
    solution: 'LLEN queue:emails\nLINDEX queue:emails -1',
    verify: (lines) => {
      const hasLen = lines.some((l) => l.cmd.toUpperCase().startsWith('LLEN'))
      const hasIdx = lines.some((l) => l.cmd.toUpperCase().startsWith('LINDEX') && l.output.includes('invoice@corp.in'))
      return hasLen && hasIdx
        ? { ok: true, message: 'Checked LLEN and tail item via LINDEX -1!' }
        : { ok: false, message: 'Run LLEN queue:emails and LINDEX queue:emails -1.' }
    },
  },
  {
    id: 23,
    title: 'Set Membership & Size (SISMEMBER + SCARD)',
    difficulty: 'EASY',
    category: 'Sets',
    prompt: 'Check if `"streams"` is in `tags:java` (`SISMEMBER`) and count total tags (`SCARD tags:java`).',
    hint: 'SISMEMBER tags:java streams\nSCARD tags:java',
    starter: 'SCARD tags:java',
    solution: 'SISMEMBER tags:java streams\nSCARD tags:java',
    verify: (lines) => {
      const has1 = lines.some((l) => l.cmd.toUpperCase().startsWith('SISMEMBER') && l.output === '(integer) 1')
      const has3 = lines.some((l) => l.cmd.toUpperCase().startsWith('SCARD') && l.output === '(integer) 3')
      return has1 && has3
        ? { ok: true, message: 'O(1) Set membership & cardinality verified!' }
        : { ok: false, message: 'Run SISMEMBER tags:java streams and SCARD tags:java.' }
    },
  },
  {
    id: 24,
    title: 'Set Union & Difference (SUNION + SDIFF)',
    difficulty: 'MEDIUM',
    category: 'Sets',
    prompt: 'Add `"docker"` and `"spring"` to `tags:ops`, then find tags in `tags:java` that are NOT in `tags:ops` using `SDIFF`.',
    hint: 'SADD tags:ops docker spring\nSDIFF tags:java tags:ops',
    starter: 'SADD tags:ops docker spring',
    solution: 'SADD tags:ops docker spring\nSDIFF tags:java tags:ops',
    verify: (lines) => {
      const last = lines[lines.length - 1]?.output ?? ''
      return last.includes('streams') && last.includes('collections') && !last.includes('spring')
        ? { ok: true, message: 'SDIFF returned ["streams", "collections"]!' }
        : { ok: false, message: 'Run SDIFF tags:java tags:ops after SADD.' }
    },
  },
  {
    id: 25,
    title: 'ZSet Score Range Count (ZCOUNT)',
    difficulty: 'MEDIUM',
    category: 'Sorted Sets',
    prompt: 'Count how many players in `leaderboard:dsa` have a score between `150` and `300` using `ZCOUNT`.',
    hint: 'ZCOUNT leaderboard:dsa 150 300',
    starter: 'ZCOUNT leaderboard:dsa 0 100',
    solution: 'ZCOUNT leaderboard:dsa 150 300',
    verify: (lines) => {
      const last = lines[lines.length - 1]?.output ?? ''
      return last === '(integer) 2'
        ? { ok: true, message: '2 players (Cara=190, Alice=250) in [150, 300]!' }
        : { ok: false, message: 'Expected (integer) 2.' }
    },
  },
  {
    id: 26,
    title: 'Player Rank & Score (ZREVRANK + ZSCORE)',
    difficulty: 'MEDIUM',
    category: '3+ YOE Sorted Sets',
    prompt: 'Find `"Cara"`’s 0-based descending rank (`ZREVRANK`) and score (`ZSCORE`) in `leaderboard:dsa`.',
    hint: 'ZREVRANK leaderboard:dsa Cara\nZSCORE leaderboard:dsa Cara',
    starter: 'ZSCORE leaderboard:dsa Cara',
    solution: 'ZREVRANK leaderboard:dsa Cara\nZSCORE leaderboard:dsa Cara',
    verify: (lines) => {
      const hasRank = lines.some((l) => l.cmd.toUpperCase().startsWith('ZREVRANK') && l.output === '(integer) 0' || l.output === '(integer) 1')
      const hasScore = lines.some((l) => l.cmd.toUpperCase().startsWith('ZSCORE'))
      return hasRank && hasScore
        ? { ok: true, message: 'Retrieved rank and score in O(log N)!' }
        : { ok: false, message: 'Run both ZREVRANK and ZSCORE for Cara.' }
    },
  },
  {
    id: 27,
    title: 'Delayed Job Queue with ZSet Timestamps (ZADD + ZRANGEBYSCORE)',
    difficulty: 'HARD',
    category: '3+ YOE System Design',
    prompt: 'Schedule `"job:email"` at timestamp `1000` and `"job:cleanup"` at `5000` in `jobs:delayed`, then poll due jobs up to `2000` using `ZRANGEBYSCORE jobs:delayed 0 2000`.',
    hint: 'ZADD jobs:delayed 1000 job:email 5000 job:cleanup\nZRANGEBYSCORE jobs:delayed 0 2000',
    starter: 'ZADD jobs:delayed 1000 job:email 5000 job:cleanup',
    solution: 'ZADD jobs:delayed 1000 job:email 5000 job:cleanup\nZRANGEBYSCORE jobs:delayed 0 2000',
    verify: (lines) => {
      const last = lines[lines.length - 1]?.output ?? ''
      return last.includes('job:email') && !last.includes('job:cleanup')
        ? { ok: true, message: 'Polled due delayed job:email without touching future job:cleanup!' }
        : { ok: false, message: 'Run ZRANGEBYSCORE jobs:delayed 0 2000.' }
    },
  },
  {
    id: 28,
    title: 'Track Daily Active Users with Bitmaps (SETBIT + BITCOUNT)',
    difficulty: 'HARD',
    category: '3+ YOE Analytics',
    prompt: 'Mark user IDs `10`, `42`, and `99` active in `dau:today` using `SETBIT dau:today <id> 1`, then count total active users with `BITCOUNT dau:today`.',
    hint: 'SETBIT dau:today 10 1\nSETBIT dau:today 42 1\nSETBIT dau:today 99 1\nBITCOUNT dau:today',
    starter: 'SETBIT dau:today 10 1',
    solution: 'SETBIT dau:today 10 1\nSETBIT dau:today 42 1\nSETBIT dau:today 99 1\nBITCOUNT dau:today',
    verify: (lines) => {
      const last = lines[lines.length - 1]?.output ?? ''
      return last === '(integer) 3'
        ? { ok: true, message: 'Bitmap tracked 3 DAU in tiny bit-level memory!' }
        : { ok: false, message: 'Set bits 10, 42, 99 to 1 and run BITCOUNT dau:today.' }
    },
  },
  {
    id: 29,
    title: 'Cache-Aside Pattern Simulation (GET -> SET EX)',
    difficulty: 'MEDIUM',
    category: '3+ YOE Caching',
    prompt: 'Simulate Cache-Aside for `profile:500`: check `GET profile:500` (miss), hydrate with `SET profile:500 "{\\"name\\":\\"Esha\\"}" EX 600`, then `GET profile:500` (hit).',
    hint: 'GET profile:500\nSET profile:500 "{\\"name\\":\\"Esha\\"}" EX 600\nGET profile:500',
    starter: 'GET profile:500',
    solution: 'GET profile:500\nSET profile:500 "{\\"name\\":\\"Esha\\"}" EX 600\nGET profile:500',
    verify: (lines, store) => {
      const hasMiss = lines[0]?.output === '(nil)'
      const hasHit = lines[lines.length - 1]?.output.includes('Esha')
      return hasMiss && hasHit && store['profile:500']?.expiresAt !== null
        ? { ok: true, message: 'Cache-Aside miss -> hydrate with TTL -> hit!' }
        : { ok: false, message: 'Start with GET (miss), SET with EX, then GET (hit).' }
    },
  },
  {
    id: 30,
    title: 'Abort Transaction with MULTI + DISCARD',
    difficulty: 'MEDIUM',
    category: 'Transactions',
    prompt: 'Start `MULTI`, queue `SET abort:test "bad"`, then cancel the transaction with `DISCARD` and verify `EXISTS abort:test` is `0`.',
    hint: 'MULTI\nSET abort:test "bad"\nDISCARD\nEXISTS abort:test',
    starter: 'MULTI\nSET abort:test "bad"',
    solution: 'MULTI\nSET abort:test "bad"\nDISCARD\nEXISTS abort:test',
    verify: (lines, store) => {
      const last = lines[lines.length - 1]?.output ?? ''
      return !store['abort:test'] && last === '(integer) 0'
        ? { ok: true, message: 'Transaction discarded cleanly — abort:test was never written!' }
        : { ok: false, message: 'Queue SET inside MULTI, run DISCARD, then check EXISTS abort:test.' }
    },
  },
]
