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
]
