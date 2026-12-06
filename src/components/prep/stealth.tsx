'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

type StealthContextValue = {
  stealth: boolean
  setStealth: (v: boolean) => void
  toggleStealth: () => void
  bossMode: boolean
  setBossMode: (v: boolean) => void
  toggleBossMode: () => void
}

const StealthContext = createContext<StealthContextValue>({
  stealth: false,
  setStealth: () => {},
  toggleStealth: () => {},
  bossMode: false,
  setBossMode: () => {},
  toggleBossMode: () => {},
})

const STEALTH_KEY = 'prepup-stealth-v1'

type LogLevel = 'INFO' | 'DEBUG' | 'WARN'
type LogCat = 'HTTP' | 'SQL' | 'KAFKA'

const SAMPLE_LOGS: { ts: string; level: LogLevel; cat: LogCat; thread: string; logger: string; msg: string }[] = [
  { ts: '15:54:01.112', level: 'INFO', cat: 'HTTP', thread: 'http-nio-8080-exec-4', logger: 'c.a.g.w.RequestLoggingFilter', msg: 'traceId=8f3a91c2b4e1 GET /api/v2/orders?status=CONFIRMED&page=0&size=20 -> 200 OK (18 ms)' },
  { ts: '15:54:01.487', level: 'DEBUG', cat: 'SQL', thread: 'http-nio-8080-exec-4', logger: 'org.hibernate.SQL', msg: 'select o1_0.id,o1_0.total_amount,o1_0.status from orders o1_0 where o1_0.tenant_id=? and o1_0.status=? order by o1_0.created_at desc fetch first ? rows only' },
  { ts: '15:54:02.044', level: 'INFO', cat: 'KAFKA', thread: 'kafka-consumer-group-orders-1', logger: 'c.a.o.e.OrderEventListener', msg: 'Committed offset=482910 partition=3 topic=orders.fulfillment.events lag=0' },
  { ts: '15:54:02.619', level: 'INFO', cat: 'HTTP', thread: 'http-nio-8080-exec-9', logger: 'c.a.g.w.RequestLoggingFilter', msg: 'traceId=4c19d0a77e22 POST /api/v2/payments/reconcile -> 202 Accepted (31 ms)' },
  { ts: '15:54:03.105', level: 'DEBUG', cat: 'SQL', thread: 'HikariPool-1 housekeeper', logger: 'com.zaxxer.hikari.pool.HikariPool', msg: 'HikariPool-1 - Pool stats (total=20, active=3, idle=17, waiting=0)' },
  { ts: '15:54:03.882', level: 'WARN', cat: 'KAFKA', thread: 'kafka-producer-network-thread', logger: 'o.a.k.c.p.internals.Sender', msg: 'Got error produce response with correlation id 9412 on topic-partition inventory.reservations-1, retrying (1 attempts left). Error: NOT_LEADER_OR_FOLLOWER' },
  { ts: '15:54:04.210', level: 'INFO', cat: 'KAFKA', thread: 'kafka-producer-network-thread', logger: 'c.a.i.s.ReservationPublisher', msg: 'Metadata refreshed for topic inventory.reservations; batch acked in 14 ms' },
  { ts: '15:54:05.003', level: 'INFO', cat: 'HTTP', thread: 'http-nio-8080-exec-2', logger: 'c.a.a.s.TokenIntrospectionFilter', msg: 'traceId=91b2e44c01aa JWKS cache hit kid=prod-rsa-2026-11; principal=svc-checkout' },
  { ts: '15:54:05.774', level: 'DEBUG', cat: 'SQL', thread: 'http-nio-8080-exec-7', logger: 'org.hibernate.SQL', msg: 'update inventory_stock set reserved_qty=reserved_qty+?, version=version+1 where sku_id=? and version=? and available_qty>=?' },
  { ts: '15:54:06.340', level: 'INFO', cat: 'HTTP', thread: 'http-nio-8080-exec-1', logger: 'o.s.b.a.h.HealthEndpointWebExtension', msg: 'Actuator health probe status=UP components=[db,redis,kafka,diskSpace]' },
  { ts: '15:54:07.119', level: 'INFO', cat: 'KAFKA', thread: 'kafka-consumer-group-orders-2', logger: 'c.a.n.c.NotificationConsumer', msg: 'Dispatched webhook batch size=24 consumerLag=2ms idempotencyKey=wh_99281a' },
  { ts: '15:54:07.905', level: 'DEBUG', cat: 'SQL', thread: 'http-nio-8080-exec-5', logger: 'i.l.c.LettuceConnectionFactory', msg: 'Redis pipeline GET session:v2:882104 -> HIT (1.1 ms)' },
]

function BossOverlay({ onDismiss }: { onDismiss: () => void }) {
  const [cat, setCat] = useState<'ALL' | LogCat>('ALL')
  const logs = cat === 'ALL' ? SAMPLE_LOGS : SAMPLE_LOGS.filter((l) => l.cat === cat)

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#0b0f17] text-slate-200 font-mono flex flex-col overflow-hidden select-text"
      role="dialog"
      aria-label="Service Telemetry"
    >
      {/* Top Grafana/Kibana-style bar */}
      <div className="border-b border-slate-800 bg-[#111827] px-4 py-2.5 flex items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            order-service-prod
          </span>
          <span className="text-slate-500">|</span>
          <span className="text-slate-400">ap-south-1a · Spring Boot 3.4.2 · Java 21</span>
        </div>
        <div className="flex items-center gap-2">
          {(['ALL', 'HTTP', 'SQL', 'KAFKA'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setCat(tab)}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                cat === tab
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Metrics row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 border-b border-slate-800/80 bg-[#0d131f] text-xs">
        <div className="rounded-md border border-slate-800 bg-[#111827] p-3">
          <div className="text-slate-400 text-[11px]">Availability (24h)</div>
          <div className="text-lg font-bold text-emerald-400 mt-0.5">99.98%</div>
          <div className="text-[10px] text-slate-500 mt-0.5">0 active incidents</div>
        </div>
        <div className="rounded-md border border-slate-800 bg-[#111827] p-3">
          <div className="text-slate-400 text-[11px]">HTTP p95 / p99 Latency</div>
          <div className="text-lg font-bold text-sky-400 mt-0.5">18ms / 42ms</div>
          <div className="text-[10px] text-slate-500 mt-0.5">1,420 req/s steady</div>
        </div>
        <div className="rounded-md border border-slate-800 bg-[#111827] p-3">
          <div className="text-slate-400 text-[11px]">JVM Heap (G1GC)</div>
          <div className="text-lg font-bold text-slate-100 mt-0.5">1.42 GB / 4.00 GB</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Max STW pause: 6.2ms</div>
        </div>
        <div className="rounded-md border border-slate-800 bg-[#111827] p-3">
          <div className="text-slate-400 text-[11px]">HikariPool-1 / Kafka Lag</div>
          <div className="text-lg font-bold text-slate-100 mt-0.5">3 / 20 · Lag: 0</div>
          <div className="text-[10px] text-slate-500 mt-0.5">PostgreSQL 16 primary healthy</div>
        </div>
      </div>

      {/* Live log stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-1.5 text-[12px] leading-relaxed">
        {logs.map((l, i) => (
          <div key={i} className="flex flex-wrap sm:flex-nowrap gap-x-2.5 hover:bg-slate-800/40 px-2 py-0.5 rounded">
            <span className="text-slate-500 shrink-0">{l.ts}</span>
            <span
              className={`shrink-0 font-semibold w-12 ${
                l.level === 'WARN'
                  ? 'text-amber-400'
                  : l.level === 'DEBUG'
                    ? 'text-sky-400'
                    : 'text-emerald-400'
              }`}
            >
              {l.level}
            </span>
            <span className="text-slate-400 shrink-0">[{l.thread}]</span>
            <span className="text-violet-400 shrink-0">{l.logger}</span>
            <span className="text-slate-300 break-all">{l.msg}</span>
          </div>
        ))}
      </div>

      {/* Subtle corner resume trigger (visible clearly only on hover) */}
      <button
        type="button"
        onClick={onDismiss}
        title="Resume workspace (Esc × 2 or Ctrl+Shift+X)"
        className="fixed bottom-3 right-3 rounded border border-slate-800 bg-[#111827]/80 px-2.5 py-1 text-[10px] text-slate-500 opacity-30 hover:opacity-100 hover:text-slate-200 transition-opacity"
      >
        Esc×2 / Ctrl+Shift+X
      </button>
    </div>
  )
}

export function StealthProvider({ children }: { children: ReactNode }) {
  const [stealth, setStealthState] = useState(false)
  const [bossMode, setBossMode] = useState(false)
  const lastEscRef = useRef<number>(0)

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        if (localStorage.getItem(STEALTH_KEY) === '1') {
          setStealthState(true)
        }
      } catch {
        /* ignore */
      }
    }, 0)
    return () => window.clearTimeout(id)
  }, [])

  const setStealth = useCallback((v: boolean) => {
    setStealthState(v)
    try {
      if (v) localStorage.setItem(STEALTH_KEY, '1')
      else localStorage.removeItem(STEALTH_KEY)
    } catch {
      /* ignore */
    }
  }, [])

  const toggleStealth = useCallback(() => {
    setStealth(!stealth)
  }, [stealth, setStealth])

  const toggleBossMode = useCallback(() => {
    setBossMode((v) => !v)
  }, [])

  // Global panic shortcuts: Ctrl+Shift+X (or Cmd+Shift+X) & Double-Escape; Alt+W for Stealth Skin
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'x') {
        e.preventDefault()
        setBossMode((v) => !v)
        return
      }
      if (e.altKey && e.key.toLowerCase() === 'w') {
        e.preventDefault()
        setStealth(!stealth)
        return
      }
      if (e.key === 'Escape') {
        const now = Date.now()
        if (now - lastEscRef.current < 400) {
          lastEscRef.current = 0
          setBossMode((v) => !v)
        } else {
          lastEscRef.current = now
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [stealth, setStealth])

  // Sync browser tab title when Boss Mode or Stealth Mode is active
  useEffect(() => {
    if (typeof document === 'undefined') return
    if (bossMode) {
      document.title = 'Grafana · order-service-prod'
    } else if (stealth) {
      document.title = 'EngWiki · Service Architecture Docs'
    } else {
      document.title = 'PrepUp'
    }
  }, [stealth, bossMode])

  return (
    <StealthContext.Provider
      value={{ stealth, setStealth, toggleStealth, bossMode, setBossMode, toggleBossMode }}
    >
      {children}
      {bossMode && <BossOverlay onDismiss={() => setBossMode(false)} />}
    </StealthContext.Provider>
  )
}

export const useStealth = () => useContext(StealthContext)
