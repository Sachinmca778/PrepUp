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
type TerminalTab = 'APP_LOG' | 'SYSTEMD' | 'EC2_TOP'

const INITIAL_EC2_LOGS: { offsetSec: number; level: LogLevel; thread: string; logger: string; msg: string }[] = [
  { offsetSec: 18, level: 'INFO', thread: 'http-nio-8080-exec-4', logger: 'c.a.g.w.RequestLoggingFilter', msg: 'traceId=8f3a91c2b4e1 GET /api/v2/orders?status=CONFIRMED&page=0&size=20 -> 200 OK (18 ms)' },
  { offsetSec: 15, level: 'DEBUG', thread: 'http-nio-8080-exec-4', logger: 'org.hibernate.SQL', msg: 'select o1_0.id,o1_0.total_amount,o1_0.status from orders o1_0 where o1_0.tenant_id=? and o1_0.status=? order by o1_0.created_at desc fetch first ? rows only' },
  { offsetSec: 12, level: 'INFO', thread: 'kafka-consumer-orders-1', logger: 'c.a.o.e.OrderEventListener', msg: 'Committed offset=482910 partition=3 topic=orders.fulfillment.events lag=0' },
  { offsetSec: 9, level: 'INFO', thread: 'http-nio-8080-exec-9', logger: 'c.a.g.w.RequestLoggingFilter', msg: 'traceId=4c19d0a77e22 POST /api/v2/payments/reconcile -> 202 Accepted (31 ms)' },
  { offsetSec: 7, level: 'DEBUG', thread: 'HikariPool-1 housekeeper', logger: 'com.zaxxer.hikari.pool.HikariPool', msg: 'HikariPool-1 - Pool stats (total=20, active=3, idle=17, waiting=0)' },
  { offsetSec: 5, level: 'WARN', thread: 'kafka-producer-network-thread', logger: 'o.a.k.c.p.internals.Sender', msg: 'Got error produce response on topic-partition inventory.reservations-1, retrying (1 attempts left): NOT_LEADER_OR_FOLLOWER' },
  { offsetSec: 4, level: 'INFO', thread: 'kafka-producer-network-thread', logger: 'c.a.i.s.ReservationPublisher', msg: 'Metadata refreshed for topic inventory.reservations; batch acked in 14 ms' },
  { offsetSec: 3, level: 'INFO', thread: 'http-nio-8080-exec-2', logger: 'c.a.a.s.TokenIntrospectionFilter', msg: 'traceId=91b2e44c01aa JWKS cache hit kid=prod-rsa-2026-11; principal=svc-checkout' },
  { offsetSec: 2, level: 'DEBUG', thread: 'http-nio-8080-exec-7', logger: 'org.hibernate.SQL', msg: 'update inventory_stock set reserved_qty=reserved_qty+?, version=version+1 where sku_id=? and version=? and available_qty>=?' },
  { offsetSec: 1, level: 'INFO', thread: 'http-nio-8080-exec-1', logger: 'o.s.b.a.h.HealthEndpointWebExtension', msg: 'ALB TargetGroup health probe GET /actuator/health -> 200 UP [db,redis,kafka,diskSpace]' },
]

const STREAM_POOL: { level: LogLevel; thread: string; logger: string; msg: string }[] = [
  { level: 'INFO', thread: 'http-nio-8080-exec-6', logger: 'c.a.g.w.RequestLoggingFilter', msg: 'traceId=71e09bc12a40 GET /api/v2/inventory/availability?sku=SKU-9021 -> 200 OK (9 ms)' },
  { level: 'DEBUG', thread: 'lettuce-epollEventLoop-4-1', logger: 'i.l.c.RedisCommandHandler', msg: 'Redis pipeline GET session:v2:882104 -> HIT (1.1 ms)' },
  { level: 'INFO', thread: 'kafka-consumer-orders-2', logger: 'c.a.n.c.NotificationConsumer', msg: 'Dispatched webhook batch size=24 consumerLag=2ms idempotencyKey=wh_99281a' },
  { level: 'INFO', thread: 'http-nio-8080-exec-3', logger: 'o.s.b.a.h.HealthEndpointWebExtension', msg: 'ELB-HealthChecker/2.0 GET /actuator/health -> 200 UP (2 ms)' },
  { level: 'DEBUG', thread: 'HikariPool-1 housekeeper', logger: 'com.zaxxer.hikari.pool.HikariPool', msg: 'HikariPool-1 - Pool stats (total=20, active=2, idle=18, waiting=0)' },
  { level: 'INFO', thread: 'http-nio-8080-exec-8', logger: 'c.a.o.s.OrderDispatchService', msg: 'traceId=2d90aa8f1120 Published OrderConfirmedEvent orderId=ORD-7748219 partition=2' },
]

function fmtIsoTs(epochMs: number): string {
  const d = new Date(epochMs)
  const pad = (n: number, w = 2) => String(n).padStart(w, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`
}

function BossOverlay({ onDismiss }: { onDismiss: () => void }) {
  const [tab, setTab] = useState<TerminalTab>('APP_LOG')
  const [lines, setLines] = useState(() => {
    const base = Date.now()
    return INITIAL_EC2_LOGS.map((l) => ({
      ts: fmtIsoTs(base - l.offsetSec * 1000),
      level: l.level,
      thread: l.thread,
      logger: l.logger,
      msg: l.msg,
    }))
  })
  const streamIdxRef = useRef(0)

  // Append a realistic live log line every 1.8s when viewing tail -f
  useEffect(() => {
    const id = window.setInterval(() => {
      const next = STREAM_POOL[streamIdxRef.current % STREAM_POOL.length]
      streamIdxRef.current += 1
      setLines((prev) => [
        ...prev.slice(-34),
        {
          ts: fmtIsoTs(Date.now()),
          level: next.level,
          thread: next.thread,
          logger: next.logger,
          msg: next.msg,
        },
      ])
    }, 1800)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#0a0d12] text-[#d6deeb] font-mono flex flex-col overflow-hidden select-text"
      role="dialog"
      aria-label="AWS EC2 SSH Terminal"
    >
      {/* SSH Terminal Title Bar */}
      <div className="border-b border-[#1f2937] bg-[#11161f] px-3 sm:px-4 py-2 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
          </div>
          <span className="text-emerald-400 font-semibold truncate">
            ec2-user@ip-10-0-14-82:~ (ap-south-1a · i-0a94f2c81b3e7d211)
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {(
            [
              { id: 'APP_LOG', label: 'tail -f app.log' },
              { id: 'SYSTEMD', label: 'journalctl -u' },
              { id: 'EC2_TOP', label: 'docker / top' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-2 py-0.5 rounded text-[11px] transition-colors ${
                tab === t.id
                  ? 'bg-[#1f2937] text-emerald-300 border border-[#334155]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#1a2230]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Terminal Body */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 text-[12px] leading-relaxed space-y-1">
        {/* Authentic Amazon Linux 2023 EC2 SSH Banner */}
        <div className="text-slate-400 space-y-0.5 pb-2 border-b border-slate-800/70 mb-2">
          <div>Last login: Sun Dec  6 15:41:09 2026 from 10.0.2.14</div>
          <div className="text-emerald-400/90">
            {'   ,     #_   Amazon Linux 2023 (Kernel 6.1.112-122.189.amzn2023.x86_64)'}
          </div>
          <div>
            Instance: <span className="text-slate-200">c6i.xlarge</span> · Private IP:{' '}
            <span className="text-slate-200">10.0.14.82</span> · AZ:{' '}
            <span className="text-slate-200">ap-south-1a</span> · IAM Role:{' '}
            <span className="text-slate-200">ecs-order-prod-role</span>
          </div>
        </div>

        {tab === 'APP_LOG' && (
          <>
            <div className="text-slate-300 pb-1">
              <span className="text-emerald-400">[ec2-user@ip-10-0-14-82 ~]$</span>{' '}
              tail -n 20 -f /var/log/order-service/application.log
            </div>
            {lines.map((l, i) => (
              <div key={i} className="hover:bg-slate-800/35 px-1 rounded break-all">
                <span className="text-slate-500">{l.ts}</span>{' '}
                <span
                  className={`font-semibold ${
                    l.level === 'WARN'
                      ? 'text-amber-400'
                      : l.level === 'DEBUG'
                        ? 'text-sky-400'
                        : 'text-emerald-400'
                  }`}
                >
                  {l.level.padEnd(5, ' ')}
                </span>{' '}
                <span className="text-slate-400">21847 --- [{l.thread}]</span>{' '}
                <span className="text-cyan-300">{l.logger}</span>{' '}
                <span className="text-slate-400">:</span>{' '}
                <span className="text-slate-200">{l.msg}</span>
              </div>
            ))}
            <div className="pt-1 text-emerald-400 flex items-center gap-1">
              <span className="inline-block w-2 h-3.5 bg-emerald-400 animate-pulse" />
            </div>
          </>
        )}

        {tab === 'SYSTEMD' && (
          <div className="space-y-1 text-slate-300">
            <div>
              <span className="text-emerald-400">[ec2-user@ip-10-0-14-82 ~]$</span>{' '}
              sudo systemctl status order-service.service --no-pager
            </div>
            <div className="text-emerald-400">
              ● order-service.service - Order Fulfillment Microservice (Spring Boot 3.4)
            </div>
            <div className="pl-3 text-slate-300 space-y-0.5">
              <div>
                Loaded: loaded (/etc/systemd/system/order-service.service; enabled; preset: disabled)
              </div>
              <div>
                Active: <span className="text-emerald-400 font-semibold">active (running)</span> since
                Sun 2026-12-06 04:12:33 UTC; 11h ago
              </div>
              <div>Main PID: 21847 (java)</div>
              <div>Tasks: 68 (limit: 9482)</div>
              <div>Memory: 1.4G (max: 4.0G)</div>
              <div>CPU: 42min 18.412s</div>
              <div>CGroup: /system.slice/order-service.service</div>
              <div className="text-slate-400">
                └─21847 /usr/lib/jvm/java-21-amazon-corretto/bin/java -XX:+UseG1GC -Xms2g -Xmx4g -jar
                /opt/app/order-service.jar --spring.profiles.active=prod
              </div>
            </div>
            <div className="pt-2">
              <span className="text-emerald-400">[ec2-user@ip-10-0-14-82 ~]$</span>{' '}
              sudo journalctl -u order-service -n 8 --no-pager
            </div>
            {lines.slice(-8).map((l, i) => (
              <div key={i} className="text-slate-300 break-all">
                <span className="text-slate-500">Dec 06 {l.ts.slice(11, 19)} ip-10-0-14-82 java[21847]:</span>{' '}
                {l.level} {l.logger} - {l.msg}
              </div>
            ))}
          </div>
        )}

        {tab === 'EC2_TOP' && (
          <div className="space-y-2 text-slate-300">
            <div>
              <span className="text-emerald-400">[ec2-user@ip-10-0-14-82 ~]$</span>{' '}
              docker ps --format &quot;table &#123;&#123;.Names&#125;&#125;\t&#123;&#123;.Status&#125;&#125;\t&#123;&#123;.Ports&#125;&#125;&quot;
            </div>
            <pre className="text-slate-300 overflow-x-auto">{`NAMES                  STATUS                  PORTS
order-service-prod     Up 11 hours (healthy)   0.0.0.0:8080->8080/tcp
redis-cache-local      Up 11 hours (healthy)   127.0.0.1:6379->6379/tcp
otel-collector-agent   Up 11 hours             4317/tcp, 4318/tcp
nginx-reverse-proxy    Up 11 hours (healthy)   0.0.0.0:80->80/tcp, 0.0.0.0:443->443/tcp`}</pre>
            <div className="pt-1">
              <span className="text-emerald-400">[ec2-user@ip-10-0-14-82 ~]$</span>{' '}
              uptime && free -h && df -h /
            </div>
            <pre className="text-slate-300 overflow-x-auto">{` 16:08:42 up 47 days, 11:56,  1 user,  load average: 0.48, 0.52, 0.49
               total        used        free      shared  buff/cache   available
Mem:           7.6Gi       2.9Gi       1.8Gi        14Mi       2.9Gi       4.4Gi
Swap:             0B          0B          0B
Filesystem      Size  Used Avail Use% Mounted on
/dev/nvme0n1p1   50G   18G   32G  36% /`}</pre>
          </div>
        )}
      </div>

      {/* Subtle corner resume trigger (visible clearly only on hover) */}
      <button
        type="button"
        onClick={onDismiss}
        title="Resume workspace (Esc × 2 or Ctrl+Shift+X)"
        className="fixed bottom-3 right-3 rounded border border-slate-800 bg-[#11161f]/80 px-2.5 py-1 text-[10px] text-slate-500 opacity-25 hover:opacity-100 hover:text-slate-200 transition-opacity"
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
      document.title = 'ec2-user@ip-10-0-14-82: ~'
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
