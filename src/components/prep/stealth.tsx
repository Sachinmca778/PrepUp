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

type LogLevel = 'INFO' | 'DEBUG' | 'WARNING'
type TerminalTab = 'LARAVEL_LOG' | 'NGINX_FPM' | 'SUPERVISOR'

const INITIAL_LARAVEL_LOGS: { offsetSec: number; level: LogLevel; msg: string; ctx: string }[] = [
  { offsetSec: 54, level: 'INFO', msg: 'http.request completed', ctx: '{"method":"GET","uri":"/api/v1/auth/me","status":200,"duration_ms":14,"ip":"10.0.12.44"}' },
  { offsetSec: 52, level: 'DEBUG', msg: 'sql.query executed', ctx: '{"connection":"mysql","time_ms":2.14,"sql":"select * from `users` where `id` = ? and `deleted_at` is null limit 1"}' },
  { offsetSec: 49, level: 'INFO', msg: 'queue.job processing', ctx: '{"connection":"redis","queue":"default","job":"App\\\\Jobs\\\\SyncOrderStatusJob","attempt":1}' },
  { offsetSec: 48, level: 'INFO', msg: 'queue.job processed', ctx: '{"connection":"redis","queue":"default","job":"App\\\\Jobs\\\\SyncOrderStatusJob","duration_ms":38}' },
  { offsetSec: 45, level: 'DEBUG', msg: 'cache.hit', ctx: '{"store":"redis","key":"laravel_cache:tenant:104:permissions","ttl_remaining":1840}' },
  { offsetSec: 42, level: 'INFO', msg: 'http.request completed', ctx: '{"method":"POST","uri":"/api/v1/orders/checkout","status":201,"duration_ms":64,"user_id":4912}' },
  { offsetSec: 40, level: 'DEBUG', msg: 'sql.query executed', ctx: '{"connection":"mysql","time_ms":4.82,"sql":"insert into `orders` (`user_id`, `reference_no`, `total_amount`, `status`, `created_at`) values (?, ?, ?, ?, ?)"}' },
  { offsetSec: 38, level: 'INFO', msg: 'App\\Services\\InvoiceService: PDF generated', ctx: '{"order_id":98412,"disk":"s3","path":"invoices/2026/12/INV-98412.pdf","size_kb":42}' },
  { offsetSec: 35, level: 'INFO', msg: 'queue.job processing', ctx: '{"connection":"redis","queue":"notifications","job":"App\\\\Jobs\\\\SendOrderMailJob","attempt":1}' },
  { offsetSec: 33, level: 'INFO', msg: 'queue.job processed', ctx: '{"connection":"redis","queue":"notifications","job":"App\\\\Jobs\\\\SendOrderMailJob","duration_ms":112}' },
  { offsetSec: 30, level: 'DEBUG', msg: 'sql.query executed', ctx: '{"connection":"mysql","time_ms":1.95,"sql":"select `id`, `name`, `email` from `customers` where `company_id` = ? order by `id` desc limit 25"}' },
  { offsetSec: 28, level: 'INFO', msg: 'http.request completed', ctx: '{"method":"GET","uri":"/api/v1/reports/daily-summary?date=2026-12-06","status":200,"duration_ms":29}' },
  { offsetSec: 25, level: 'WARNING', msg: 'App\\Services\\WebhookClient: Slow upstream response', ctx: '{"endpoint":"https://hooks.partner-gw.internal/v2/events","status":200,"duration_ms":1420,"retry":0}' },
  { offsetSec: 23, level: 'DEBUG', msg: 'cache.hit', ctx: '{"store":"redis","key":"laravel_cache:settings:global","ttl_remaining":3510}' },
  { offsetSec: 21, level: 'INFO', msg: 'http.request completed', ctx: '{"method":"PATCH","uri":"/api/v1/tickets/3104/assign","status":200,"duration_ms":21,"agent_id":88}' },
  { offsetSec: 19, level: 'DEBUG', msg: 'sql.query executed', ctx: '{"connection":"mysql","time_ms":3.11,"sql":"update `tickets` set `assigned_to` = ?, `updated_at` = ? where `id` = ?"}' },
  { offsetSec: 17, level: 'INFO', msg: 'scheduler.heartbeat', ctx: '{"command":"app:cleanup-expired-tokens","status":"ok","deleted_rows":19}' },
  { offsetSec: 15, level: 'INFO', msg: 'http.request completed', ctx: '{"method":"GET","uri":"/healthz","status":200,"duration_ms":2,"ua":"ELB-HealthChecker/2.0"}' },
  { offsetSec: 13, level: 'DEBUG', msg: 'sql.query executed', ctx: '{"connection":"mysql","time_ms":1.42,"sql":"select count(*) as aggregate from `invoices` where `status` = ? and `due_date` < ?"}' },
  { offsetSec: 11, level: 'INFO', msg: 'queue.job processing', ctx: '{"connection":"redis","queue":"default","job":"App\\\\Jobs\\\\RecalculateLedgerJob","attempt":1}' },
  { offsetSec: 10, level: 'INFO', msg: 'queue.job processed', ctx: '{"connection":"redis","queue":"default","job":"App\\\\Jobs\\\\RecalculateLedgerJob","duration_ms":45}' },
  { offsetSec: 8, level: 'INFO', msg: 'http.request completed', ctx: '{"method":"GET","uri":"/api/v1/users?page=2&per_page=50","status":200,"duration_ms":19}' },
  { offsetSec: 6, level: 'DEBUG', msg: 'cache.store', ctx: '{"store":"redis","key":"laravel_cache:dashboard:kpi:2026-12-06","ttl_sec":300}' },
  { offsetSec: 4, level: 'INFO', msg: 'http.request completed', ctx: '{"method":"POST","uri":"/api/v1/webhooks/razorpay","status":200,"duration_ms":34,"verified":true}' },
  { offsetSec: 2, level: 'DEBUG', msg: 'sql.query executed', ctx: '{"connection":"mysql","time_ms":2.67,"sql":"select * from `payment_transactions` where `gateway_ref` = ? limit 1"}' },
  { offsetSec: 1, level: 'INFO', msg: 'http.request completed', ctx: '{"method":"GET","uri":"/healthz","status":200,"duration_ms":2,"ua":"ELB-HealthChecker/2.0"}' },
]

const STREAM_POOL: { level: LogLevel; msg: string; ctx: string }[] = [
  { level: 'INFO', msg: 'http.request completed', ctx: '{"method":"GET","uri":"/api/v1/orders?status=pending&page=1","status":200,"duration_ms":17}' },
  { level: 'DEBUG', msg: 'sql.query executed', ctx: '{"connection":"mysql","time_ms":1.88,"sql":"select * from `orders` where `status` = ? order by `created_at` desc limit 20 offset 0"}' },
  { level: 'INFO', msg: 'queue.job processed', ctx: '{"connection":"redis","queue":"default","job":"App\\\\Jobs\\\\DispatchAuditLogJob","duration_ms":12}' },
  { level: 'DEBUG', msg: 'cache.hit', ctx: '{"store":"redis","key":"laravel_cache:rates:gst:2026","ttl_remaining":2910}' },
  { level: 'INFO', msg: 'http.request completed', ctx: '{"method":"POST","uri":"/api/v1/cart/validate","status":200,"duration_ms":23,"items":4}' },
  { level: 'INFO', msg: 'http.request completed', ctx: '{"method":"GET","uri":"/healthz","status":200,"duration_ms":2,"ua":"ELB-HealthChecker/2.0"}' },
  { level: 'WARNING', msg: 'App\\Http\\Middleware\\RateLimitLogger: High burst detected', ctx: '{"ip":"10.0.18.92","route":"api.v1.search","remaining":4}' },
  { level: 'DEBUG', msg: 'sql.query executed', ctx: '{"connection":"mysql","time_ms":2.31,"sql":"select `id`, `sku`, `stock_qty` from `products` where `id` in (?, ?, ?)"}' },
]

function fmtLaravelTs(epochMs: number): string {
  const d = new Date(epochMs)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function BossOverlay({ onDismiss }: { onDismiss: () => void }) {
  const [tab, setTab] = useState<TerminalTab>('LARAVEL_LOG')
  const [lines, setLines] = useState(() => {
    const base = Date.now()
    return INITIAL_LARAVEL_LOGS.map((l) => ({
      ts: fmtLaravelTs(base - l.offsetSec * 1000),
      level: l.level,
      msg: l.msg,
      ctx: l.ctx,
    }))
  })
  const streamIdxRef = useRef(0)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Append a realistic Laravel log line every 1.6s to mimic live tail -f
  useEffect(() => {
    const id = window.setInterval(() => {
      const next = STREAM_POOL[streamIdxRef.current % STREAM_POOL.length]
      streamIdxRef.current += 1
      setLines((prev) => [
        ...prev.slice(-45),
        {
          ts: fmtLaravelTs(Date.now()),
          level: next.level,
          msg: next.msg,
          ctx: next.ctx,
        },
      ])
    }, 1600)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (tab === 'LARAVEL_LOG' && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [lines, tab])

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#0a0d12] text-[#d6deeb] font-mono flex flex-col overflow-hidden select-text"
      role="dialog"
      aria-label="AWS EC2 SSH Terminal"
    >
      {/* SSH Terminal Title Bar */}
      <div className="border-b border-[#1f2937] bg-[#11161f] px-3 sm:px-4 py-2 flex items-center justify-between gap-3 text-xs shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
          </div>
          <span className="text-emerald-400 font-semibold truncate">
            ubuntu@ip-172-31-24-68:/var/www/api-portal (ap-south-1a · i-0c82e1a44f79b0312)
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {(
            [
              { id: 'LARAVEL_LOG', label: 'tail -f laravel.log' },
              { id: 'NGINX_FPM', label: 'nginx / php-fpm' },
              { id: 'SUPERVISOR', label: 'supervisor / top' },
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
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 sm:p-4 text-[12px] leading-relaxed space-y-1">
        {/* Authentic Ubuntu EC2 SSH Banner */}
        <div className="text-slate-400 space-y-0.5 pb-2 border-b border-slate-800/70 mb-2">
          <div>Welcome to Ubuntu 22.04.5 LTS (GNU/Linux 6.5.0-1024-aws x86_64)</div>
          <div>
            System load: <span className="text-slate-200">0.42</span> · Usage of /:{' '}
            <span className="text-slate-200">38.4% of 48.29GB</span> · Memory usage:{' '}
            <span className="text-slate-200">34%</span> · IPv4:{' '}
            <span className="text-slate-200">172.31.24.68</span> · PHP{' '}
            <span className="text-emerald-400">8.2.24</span> (Laravel 11.x)
          </div>
          <div>Last login: Sun Dec  6 15:48:12 2026 from 172.31.4.19</div>
        </div>

        {tab === 'LARAVEL_LOG' && (
          <>
            <div className="text-slate-300 pb-1">
              <span className="text-emerald-400">ubuntu@ip-172-31-24-68</span>:
              <span className="text-sky-400">/var/www/api-portal</span>$ tail -n 30 -f storage/logs/laravel.log
            </div>
            {lines.map((l, i) => (
              <div key={i} className="hover:bg-slate-800/35 px-1 rounded break-all">
                <span className="text-slate-500">[{l.ts}]</span>{' '}
                <span
                  className={`font-semibold ${
                    l.level === 'WARNING'
                      ? 'text-amber-400'
                      : l.level === 'DEBUG'
                        ? 'text-sky-400'
                        : 'text-emerald-400'
                  }`}
                >
                  production.{l.level}:
                </span>{' '}
                <span className="text-slate-200">{l.msg}</span>{' '}
                <span className="text-slate-400">{l.ctx}</span>
              </div>
            ))}
            <div className="pt-1 text-emerald-400 flex items-center gap-1">
              <span className="inline-block w-2 h-3.5 bg-emerald-400 animate-pulse" />
            </div>
          </>
        )}

        {tab === 'NGINX_FPM' && (
          <div className="space-y-2 text-slate-300">
            <div>
              <span className="text-emerald-400">ubuntu@ip-172-31-24-68</span>:
              <span className="text-sky-400">/var/www/api-portal</span>$ sudo tail -n 15 /var/log/nginx/access.log
            </div>
            <pre className="text-slate-300 overflow-x-auto leading-relaxed">{`10.0.12.44 - - [06/Dec/2026:16:11:02 +0530] "GET /api/v1/auth/me HTTP/1.1" 200 418 "-" "Mozilla/5.0" rt=0.014 uct="0.001" urt="0.013"
10.0.14.11 - - [06/Dec/2026:16:11:04 +0530] "GET /api/v1/orders?page=1 HTTP/1.1" 200 2841 "-" "Mozilla/5.0" rt=0.022 uct="0.001" urt="0.021"
10.0.10.2  - - [06/Dec/2026:16:11:06 +0530] "GET /healthz HTTP/1.1" 200 19 "-" "ELB-HealthChecker/2.0" rt=0.002 uct="0.000" urt="0.002"
10.0.12.44 - - [06/Dec/2026:16:11:09 +0530] "POST /api/v1/orders/checkout HTTP/1.1" 201 792 "-" "Mozilla/5.0" rt=0.064 uct="0.001" urt="0.063"
10.0.18.92 - - [06/Dec/2026:16:11:12 +0530] "GET /api/v1/reports/daily-summary HTTP/1.1" 200 5104 "-" "Mozilla/5.0" rt=0.029 uct="0.001" urt="0.028"
10.0.15.77 - - [06/Dec/2026:16:11:15 +0530] "PATCH /api/v1/tickets/3104/assign HTTP/1.1" 200 312 "-" "Mozilla/5.0" rt=0.021 uct="0.001" urt="0.020"
10.0.10.2  - - [06/Dec/2026:16:11:18 +0530] "GET /healthz HTTP/1.1" 200 19 "-" "ELB-HealthChecker/2.0" rt=0.002 uct="0.000" urt="0.002"
10.0.19.31 - - [06/Dec/2026:16:11:21 +0530] "POST /api/v1/webhooks/razorpay HTTP/1.1" 200 64 "-" "Razorpay-Webhook/1.0" rt=0.034 uct="0.001" urt="0.033"`}</pre>
            <div className="pt-2">
              <span className="text-emerald-400">ubuntu@ip-172-31-24-68</span>:
              <span className="text-sky-400">/var/www/api-portal</span>$ sudo systemctl status php8.2-fpm nginx --no-pager
            </div>
            <pre className="text-emerald-300/90 overflow-x-auto">{`● php8.2-fpm.service - The PHP 8.2 FastCGI Process Manager
   Loaded: loaded (/lib/systemd/system/php8.2-fpm.service; enabled)
   Active: active (running) since Sun 2026-11-22 03:14:09 UTC; 2 weeks 0 days ago
   Status: "Processes active: 3, idle: 17, Requests: 482910, slow: 0"

● nginx.service - A high performance web server and a reverse proxy server
   Loaded: loaded (/lib/systemd/system/nginx.service; enabled)
   Active: active (running) since Sun 2026-11-22 03:14:08 UTC; 2 weeks 0 days ago`}</pre>
          </div>
        )}

        {tab === 'SUPERVISOR' && (
          <div className="space-y-2 text-slate-300">
            <div>
              <span className="text-emerald-400">ubuntu@ip-172-31-24-68</span>:
              <span className="text-sky-400">/var/www/api-portal</span>$ sudo supervisorctl status
            </div>
            <pre className="text-slate-300 overflow-x-auto">{`laravel-worker:laravel-worker_00   RUNNING   pid 18422, uptime 14 days, 12:41:09
laravel-worker:laravel-worker_01   RUNNING   pid 18423, uptime 14 days, 12:41:09
laravel-worker:laravel-worker_02   RUNNING   pid 18424, uptime 14 days, 12:41:09
laravel-worker:laravel-worker_03   RUNNING   pid 18425, uptime 14 days, 12:41:09
laravel-notifications:notif_00     RUNNING   pid 18430, uptime 14 days, 12:41:09
laravel-scheduler                  RUNNING   pid 18435, uptime 14 days, 12:41:09`}</pre>
            <div className="pt-1">
              <span className="text-emerald-400">ubuntu@ip-172-31-24-68</span>:
              <span className="text-sky-400">/var/www/api-portal</span>$ uptime && free -h && df -h /
            </div>
            <pre className="text-slate-300 overflow-x-auto">{` 16:12:04 up 38 days,  9:18,  1 user,  load average: 0.42, 0.39, 0.37
               total        used        free      shared  buff/cache   available
Mem:           7.7Gi       2.6Gi       1.9Gi        24Mi       3.2Gi       4.8Gi
Swap:             0B          0B          0B
Filesystem      Size  Used Avail Use% Mounted on
/dev/nvme0n1p1   49G   19G   30G  39% /`}</pre>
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
      document.title = 'ubuntu@ip-172-31-24-68: /var/www/api-portal'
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
