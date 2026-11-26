import type { SeedTopic } from './types'

export const s9: SeedTopic[] = [
  {
    name: '9. Performance, Caching & Observability',
    description: 'Cache abstraction, Redis, HikariCP, JVM tuning, virtual threads, Micrometer metrics, tracing, rate limiting.',
    color: 'amber',
    icon: 'cpu',
    order: 9,
    questions: [
      {
        question: `How does Spring’s cache abstraction work — @Cacheable, @CacheEvict, @CachePut, keys?`,
        answer: `Turn it on with ~@EnableCaching~. Spring wraps cacheable methods in a **proxy** (a middleman that intercepts calls):

- **@Cacheable** — check the cache first. Hit → method never runs. Miss → run, store the result
- **@CachePut** — method always runs; the fresh result refreshes the cache
- **@CacheEvict** — removes an entry (~allEntries = true~ wipes the whole cache)

==Keys default to the method params — always write an explicit key for multi-arg methods.==`,
        answerHi: `~@EnableCaching~ se on karo. Spring cacheable methods ke around **proxy** (middleman) banata hai:

- **@Cacheable** — pehle cache check. Hit → method chalta hi nahi. Miss → chalao, result store karo
- **@CachePut** — method hamesha chalta hai; fresh result cache refresh karta hai
- **@CacheEvict** — entry delete (~allEntries = true~ se poora cache saaf)

==Key default mein method params se banti hai — multi-arg method pe explicit key likho.==`,
        explanation: `### Think of a fridge next to the kitchen

Your kitchen (the database) cooks slowly. So you keep a **fridge** (cache) right beside it. Cook once → keep a plate in the fridge. Next hungry guest → served from the fridge in seconds. You walk back into the kitchen only when the fridge is empty.

### What each annotation really does

- **@Cacheable** — Spring's proxy checks the cache *before* the method runs. Hit → return the cached value, the method is skipped entirely. Miss → run the method, store the result. Example: ~@Cacheable(value = "users", key = "#id")~
- **@CachePut** — the opposite. The method always runs, and the fresh result updates the cache. Use it after an update.
- **@CacheEvict** — throws an entry out. ~beforeInvocation = true~ evicts even if the method throws later.
- **Keys** — by default built from all method params (~SimpleKeyGenerator~). With two or more params, write your own: ~key = "#user.id"~.

### The cache-aside flow

~~~
request: getUser(42)
   |
   v
cache key "users::42" --- HIT ---> return cached value
   |                                (method never runs)
   miss
   |
   v
run getUser(42)  -- slow DB read --+
   |                              |
   v                              v
store "users::42" in cache    return result
~~~

### Guard rails worth knowing

- **unless** — don't cache useless results (the null case; full SpEL is in the code example below)
- ~condition = "#id > 0"~ — don't even check the cache for bad input
- **TTL** and max size live in the provider: Caffeine spec, ~spring.cache.redis.time-to-live~

> WARNING: Same proxy traps as ~@Transactional~. Self-invocation (calling the method from the same class) bypasses the cache, and methods must be public. ==Never mutate a cached object — you would corrupt it for every other request.==`,
        explanationHi: `### Kitchen ke bagal wala fridge

Kitchen (database) mein cooking slow hai. Isliye kitchen ke paas hi ek **fridge** (cache) rakho. Ek baar pakaya → plate fridge mein. Agla bhookha guest → fridge se seconds mein serve. Fridge khaali hogi tabhi dobara kitchen jao.

### Har annotation asal mein kya karta hai

- **@Cacheable** — Spring ka proxy method chalne se *pehle* cache check karta hai. Hit → cached value wapas, method poora skip. Miss → method chalao, result store karo. Example: ~@Cacheable(value = "users", key = "#id")~
- **@CachePut** — iska ulta. Method hamesha chalta hai, fresh result cache update karta hai. Update ke baad use karo.
- **@CacheEvict** — entry bahar phenk deta hai. ~beforeInvocation = true~ ho to method fail ho tab bhi evict ho jaata hai.
- **Keys** — default mein saare method params se banti hain (~SimpleKeyGenerator~). Do ya zyada params ho to apni likho: ~key = "#user.id"~.

### Cache-aside flow

~~~
request: getUser(42)
   |
   v
cache key "users::42" --- HIT ---> cached value wapas
   |                                (method chala hi nahi)
   miss
   |
   v
getUser(42)  -- slow DB read --+
   |                           |
   v                           v
"users::42" cache mein     result wapas
~~~

### Guard rails

- **unless** — null jaisa bekaar result cache mat karo (poora SpEL neeche code example mein hai)
- ~condition = "#id > 0"~ — galat input pe cache check tak mat karo
- **TTL** aur max size provider ki settings hain: Caffeine spec, ~spring.cache.redis.time-to-live~

> WARNING: Wahi proxy traps jo ~@Transactional~ ke hain. Self-invocation (same class ke andar se call) cache ko bypass karta hai, aur methods public hone chahiye. ==Cached object ko kabhi mutate mat karo — har dusre request ke liye cache kharab ho jayegi.==`,
        diagram: `request: getUser(42)
          |
          v
   ┌──────────────────┐
   │ cache "users::42"│
   └──────────────────┘
     HIT |        | MISS
         v        v
   return      run method
   cached      (slow DB read)
   — method        |
   never ran   store in cache
         \\        /
          v      v
         response`,
        memoryHook: `Cacheable = check first, skip on hit. Put = refresh. Evict = clear. Same proxy traps as @Transactional.`,
        hint: `What happens if one request mutates the cached DTO — who sees the change?`,
        tags: `caching, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample:
          '@Cacheable(value = "users", key = "#id", unless = "#result == null")\nUserDto getUser(Long id) { return slowRepo.find(id); }\n\n@CacheEvict(value = "users", key = "#user.id")\nUserDto updateUser(UserDto user) { ... }',
      },
      {
        question: `Caffeine vs Redis — which cache for which job, and what are the pitfalls of each?`,
        answer: `Two fridges, two jobs:

- **Caffeine** — inside your JVM. Nanosecond reads, free. But private: each pod keeps its own copy, lost on restart
- **Redis** — one shared server for all pods. Survives restarts, per-key TTL. But a network hop away (0.5-2ms) and it needs infra

==Read-heavy shared data → L1 Caffeine (seconds TTL) + L2 Redis (minutes TTL).==`,
        answerHi: `Do fridge, do kaam:

- **Caffeine** — tumhare JVM ke andar. Nanosecond reads, free. Par private: har pod ki apni copy, restart pe gayab
- **Redis** — saare pods ka ek shared server. Restart survive karta hai, per-key TTL. Par ek network hop door (0.5-2ms), infra bhi chahiye

==Read-heavy shared data → L1 Caffeine (seconds TTL) + L2 Redis (minutes TTL).==`,
        explanation: `### Desk bottle vs office fridge

- **Caffeine** is the **bottle on your desk** — grab it in a second and it is all yours. But nobody else can drink from it, and it is gone if you move desks (pod restart).
- **Redis** is the **office fridge** — everyone walks a few steps and shares the same stock. It survives the night. But the walk costs time (a network hop) and someone must maintain it.

### Side by side

| | Caffeine | Redis |
|---|---|---|
| Lives where | inside each JVM | separate shared server |
| Read cost | nanoseconds | 0.5-2ms network hop |
| Shared across pods | no — own copy each | yes |
| Survives restart | no | yes |
| Extra cost | none | infra + serialization |

### The classic production setup

~~~
request ──> L1 Caffeine (TTL: seconds)
                | miss
                v
             L2 Redis (TTL: minutes)
                | miss
                v
             Database ──> fill L2, fill L1 ──> respond
~~~

Short L1 TTL + pub/sub invalidation keeps cross-pod staleness tiny.

### Pitfalls that bite

- Caffeine: pod A sees fresh data, pod B still serves old — ==cross-pod staleness is the price you pay for L1==
- Redis: values must serialize — store DTOs (~GenericJackson2JsonRedisSerializer~), **never** Hibernate proxies
- **Cache stampede**: a hot key expires, 50 threads rebuild it at once → ~refreshAfterWrite~ (Caffeine) or a lock/singleflight (Redis)

> WARNING: Never cache user-specific data under a global key — that is a data leak waiting to happen.`,
        explanationHi: `### Desk ki bottle vs office fridge

- **Caffeine** = **desk pe rakhi bottle** — second mein utha lo, sirf tumhari. Par koi aur pee nahi sakta, aur desk badalne pe (pod restart) gayab.
- **Redis** = **office fridge** — sab chal ke wahi shared stock use karte hain. Raat bhar tikta hai. Par chalne mein time lagta hai (network hop) aur kisi ko maintain bhi karna padta hai.

### Side by side

| | Caffeine | Redis |
|---|---|---|
| Kahan rehta hai | har JVM ke andar | alag shared server |
| Read cost | nanoseconds | 0.5-2ms network hop |
| Pods ke beech shared | nahi — har pod ki apni | haan |
| Restart survive | nahi | haan |
| Extra cost | zero | infra + serialization |

### Classic production setup

~~~
request ──> L1 Caffeine (TTL: seconds)
                | miss
                v
             L2 Redis (TTL: minutes)
                | miss
                v
             Database ──> L2 bharo, L1 bharo ──> response
~~~

Chhota L1 TTL + pub/sub invalidation = cross-pod staleness bahut chhoti.

### Pitfalls

- Caffeine: pod A ke paas fresh data, pod B abhi bhi purana de raha hai — ==L1 ka daan yahi cross-pod staleness hai==
- Redis: values serializable honi chahiye — DTOs rakho (~GenericJackson2JsonRedisSerializer~), Hibernate proxies **kabhi nahi**
- **Cache stampede**: hot key expire hui, 50 threads ek saath rebuild → ~refreshAfterWrite~ (Caffeine) ya lock/singleflight (Redis)

> WARNING: User-specific data ko global key pe kabhi cache mat karo — data leak ka invite hai.`,
        diagram: `       pod A              pod B
┌───────────────┐    ┌───────────────┐
│  JVM          │    │  JVM          │
│  ┌─────────┐  │    │  ┌─────────┐  │
│  │Caffeine │  │    │  │Caffeine │  │
│  │  (L1)   │  │    │  │  (L1)   │  │
│  └────┬────┘  │    │  └────┬────┘  │
└───────┼───────┘    └───────┼───────┘
        └────────┐   ┌───────┘
                 v   v
            ┌─────────────┐
            │  Redis (L2) │  one shared
            └──────┬──────┘  fridge
                   v
               Database`,
        memoryHook: `Caffeine = per-pod desk bottle (fast, private). Redis = shared office fridge (survives, one hop away). DTOs only, never entities.`,
        hint: `Why does one pod see fresh data while another still serves the old value?`,
        tags: `caching, redis, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `Beyond caching — what else is Redis used for in Spring backends?`,
        answer: `Redis is a **data structure server**, not just a cache:

- **Sessions** — Spring Session Redis: one login shared by every pod
- **Distributed locks** — Redisson (watchdog auto-renews the lease)
- **Rate limiting** — ~INCR~ + ~EXPIRE~ or Redisson ~RRateLimiter~
- **Job locks** — ShedLock: only one pod runs the scheduled job
- **Pub/sub** — cache invalidation, lightweight events

Plus idempotency keys, leaderboards (sorted sets), geo queries.`,
        answerHi: `Redis sirf cache nahi, ek **data structure server** hai:

- **Sessions** — Spring Session Redis: ek login, saare pods
- **Distributed locks** — Redisson (watchdog lease renew karta rehta hai)
- **Rate limiting** — ~INCR~ + ~EXPIRE~ ya Redisson ~RRateLimiter~
- **Job locks** — ShedLock: scheduled job sirf ek pod chalaye
- **Pub/sub** — cache invalidation, halki-phulki events

Sath mein: idempotency keys, leaderboards (sorted sets), geo queries.`,
        explanation: `### The apartment community centre

Think of your building's common area:

- the **mailbox wall** — fast storage everyone reads (cache)
- the **locker with one key** — only one person holds it at a time (distributed lock)
- the **noticeboard** — pin a note, everyone sees it instantly (pub/sub)
- the **guard's click counter** — counts visitors per minute (rate limiter)
- the **visitor register** — any guard at any gate sees who is inside (shared sessions)

Redis plays all five roles for your pods — at microsecond speed.

### The Redis five, mapped to tools

| Use | Redis idea | Spring tool |
|---|---|---|
| Sessions | hash + TTL | Spring Session Redis |
| Distributed lock | SETNX + expiry + renewal | Redisson (watchdog) |
| Rate limiting | INCR + EXPIRE / Lua | Redisson RRateLimiter |
| One-pod jobs | lock with TTL | ShedLock (Redis provider) |
| Pub/sub | channels | RedisTemplate, Redisson topics |
| Leaderboards | sorted sets | opsForZSet |
| "Stores near me" | GEO commands | Spring Data Redis |

### Why one tool can do all this

- Everything lives **in memory** → microsecond reads and writes
- Redis handles commands one at a time → operations are atomic, no lock chaos
- All pods talk to the same server → ==shared state without a shared database==

> WARNING: Redis is **volatile by design** — durability (AOF/RDB snapshots) is a config choice, not a promise. ==Never keep the single source of truth in Redis.== It is the helper, not the ledger.`,
        explanationHi: `### Society ka community centre

Apne building ke common area ki tarah socho:

- **mailbox wall** — sab padhne aate hain, super fast (cache)
- **ek key wala locker** — ek hi banda key pakad sakta hai (distributed lock)
- **noticeboard** — note chipkao, sabko turant dikhta hai (pub/sub)
- **guard ka counter** — minute ke hisaab se visitors ginta hai (rate limiter)
- **visitor register** — kisi bhi gate ka guard dekh sakta hai kaun andar hai (shared sessions)

Redis tumhare pods ke liye yeh paanch roles nibhata hai — microsecond speed pe.

### Redis five, tools ke saath

| Use | Redis idea | Spring tool |
|---|---|---|
| Sessions | hash + TTL | Spring Session Redis |
| Distributed lock | SETNX + expiry + renewal | Redisson (watchdog) |
| Rate limiting | INCR + EXPIRE / Lua | Redisson RRateLimiter |
| One-pod jobs | lock + TTL | ShedLock (Redis provider) |
| Pub/sub | channels | RedisTemplate, Redisson topics |
| Leaderboards | sorted sets | opsForZSet |
| "Stores near me" | GEO commands | Spring Data Redis |

### Ek tool yeh sab kaise karta hai

- Sab kuch **memory mein** rehta hai → microsecond reads/writes
- Redis commands ek-ek karke chalata hai → operations atomic, lock ka hungama nahi
- Saare pods same se baat karte hain → ==shared database ke bina shared state==

> WARNING: Redis **by design volatile** hai — durability (AOF/RDB) ek config choice hai, promise nahi. ==Single source of truth kabhi Redis mein mat rakho.== Yeh helper hai, bahi-khata nahi.`,
        diagram: `     pod A     pod B     pod C
        \\        |        /
         \\       |       /
     ┌───────────────────────┐
     │        Redis          │
     │  cache   = mailbox    │
     │  locks   = locker     │
     │  events  = board      │
     │  limits  = counter    │
     │  session = register   │
     └───────────────────────┘`,
        memoryHook: `Cache + sessions + locks + rate limits + pub/sub — the Redis five. It is a data structure server, not a fridge.`,
        hint: `Which Redis library gives you a lock that auto-renews (watchdog)?`,
        tags: `caching, redis`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What is HikariCP, why is it the default, and how do you tune it?`,
        answer: `**HikariCP** is Boot's default JDBC connection pool — a standby fleet of ready DB connections.

- Keep ~maximumPoolSize~ SMALL (10-20): each connection = a DB session; the sweet spot is 2-4x the DB's CPU cores
- ~connectionTimeout~ 3-5s → fail fast instead of queueing forever
- ~maxLifetime~ must stay below the DB/firewall idle timeout
- ~leakDetectionThreshold = 60000~ catches forgotten ~close()~ calls

==Watch hikaricp.connections.pending — above 0 under load = pool starvation.==`,
        answerHi: `**HikariCP** = Boot ka default JDBC connection pool — ready connections ki fleet.

- ~maximumPoolSize~ CHHOTA rakho (10-20): har connection = ek DB session; sweet spot DB ke CPU cores ka 2-4x
- ~connectionTimeout~ 3-5s → jaldi fail ho, infinite queue mat banao
- ~maxLifetime~ DB/firewall ke idle timeout se neeche rakho
- ~leakDetectionThreshold = 60000~ bhool gaye ~close()~ pakadta hai

==hikaricp.connections.pending dekho — load mein 0 se upar = pool bhookha.==`,
        explanation: `### The taxi stand at the airport

The airport keeps a **taxi stand** with a fixed line of taxis (connections). Each passenger (request) takes one, rides into the city (runs SQL), and the taxi returns to the stand.

No taxi free? You wait in the queue (~pending~). Buying 500 taxis does NOT clear the queue — ==the road (the database) is the real bottleneck==. Too many taxis just jam the road.

### Why a SMALL pool wins

- Every connection = a DB session: memory, locks, a backend process
- DB throughput peaks near **2-4x its CPU cores**; extra connections only fight each other
- Small pool + fast queries beats huge pool + slow queries

### The settings that matter

| Setting | Meaning | Good value |
|---|---|---|
| ~maximumPoolSize~ | taxis in the stand | 10-20 (2-4x DB cores) |
| ~connectionTimeout~ | queue patience | 3000-5000ms, fail fast |
| ~maxLifetime~ | max connection age | below DB/firewall idle cut |
| ~leakDetectionThreshold~ | warn on held conns | 60000 in staging/prod |
| ~minimumIdle~ | pre-warmed taxis | about half the pool |

### The classic incident

One slow endpoint holds a transaction open while calling an HTTP API. The pool drains. Every endpoint times out. "The whole app is down."

Fix order: **shorten transactions first** (move the HTTP call out), then pool size, then timeouts.

> TIP: ~hikaricp.connections.pending~ is the smoke alarm of Spring apps. Check the actuator metrics (~active/pending/wait~) before touching any config.`,
        explanationHi: `### Airport ka taxi stand

Airport ke paas ek **taxi stand** hai — fixed line of taxis (connections). Har passenger (request) ek taxi leta hai, city tak ride karta hai (SQL chalata hai), aur taxi wapas stand pe aati hai.

Taxi khaali nahi? Queue mein wait (~pending~). 500 taxis khareedne se queue nahi hati — ==asli bottleneck road (database) hai==. Zyada taxis sirf road jam karti hain.

### Chhota pool jeeta kyun hai

- Har connection = ek DB session: memory, locks, ek backend process
- DB ki throughput uske **CPU cores ke 2-4x** ke aas paas peak karti hai; extra connections aapas mein ladte hain
- Chhota pool + tez queries, bade pool + slow queries se better hai

### Jo settings matter karti hain

| Setting | Matlab | Achhi value |
|---|---|---|
| ~maximumPoolSize~ | stand mein taxis | 10-20 (DB cores ka 2-4x) |
| ~connectionTimeout~ | kitna wait | 3000-5000ms, fail fast |
| ~maxLifetime~ | connection ki umar | DB/firewall idle cut se neeche |
| ~leakDetectionThreshold~ | held conns pe warning | staging/prod mein 60000 |
| ~minimumIdle~ | pre-warmed taxis | pool ka lagbhag aadha |

### Classic wala incident

Ek slow endpoint transaction khuli rakhta hai aur usi beech HTTP API call karta hai. Pool sookh gayi. Har endpoint timeout. "Poora app down!"

Fix ka order: **pehle transactions chhoti karo** (HTTP call bahar nikaalo), phir pool size, phir timeouts.

> TIP: ~hikaricp.connections.pending~ = Spring apps ka smoke alarm. Kisi config ko chhedne se pehle actuator metrics (~active/pending/wait~) dekho.`,
        diagram: `requests: R1  R2  R3  R4  R5  R6
           |   |   |   |   |   |
           v   v   v   v   v   v
     ┌────── the taxi stand ──────┐
     │ T1 T2 T3  busy riding      │
     │ T4 T5     free             │
     └─────────────┬──────────────┘
   R1..R5 get taxis; R6 waits (pending!)
                   v
            Database (the road)`,
        memoryHook: `Small pool, fail fast, leak detection on. Pending connections = the alarm.`,
        hint: `Why does raising the pool size to 200 usually make things worse?`,
        tags: `performance, database, production`,
        difficulty: `MEDIUM`,
        codeExample:
          'spring.datasource.hikari:\n  maximum-pool-size: 15\n  connection-timeout: 4000\n  max-lifetime: 900000        # < DB idle timeout\n  leak-detection-threshold: 60000',
      },
      {
        question: `LazyInitializationException — why does it happen and what are ALL the fixes (ranked)?`,
        answer: `You touched a **LAZY** association *after* the Hibernate session closed — usually serializing an entity in the controller, after the service transaction already ended.

Fixes, best first:

- **Fetch inside the transaction** — ~join fetch~ / ~@EntityGraph~
- **Map to a DTO inside the transaction** — best architecture anyway
- ~@Transactional(readOnly = true)~ around the whole read + mapping

=="Enable open-in-view" is the wrong medicine — it holds a DB connection during rendering.==`,
        answerHi: `Tumne **LAZY** association ko Hibernate session *band hone ke baad* touch kiya — aam taur pe controller mein entity serialize karte waqt, jab service ka transaction khatam ho chuka tha.

Fixes, sabse achha pehle:

- **Transaction ke andar fetch karo** — ~join fetch~ / ~@EntityGraph~
- **Transaction ke andar DTO mein map karo** — architecture bhi sahi rehta hai
- Poori read + mapping pe ~@Transactional(readOnly = true)~

=="Open-in-view on karo" galat dawai hai — rendering ke time DB connection pakde rehta hai.==`,
        explanation: `### The buffet that closed

Think of a buffet dinner. While the **buffet is open** (transaction alive), you can keep going back for more plates. The moment it closes, you take your container home — but the dessert you never picked up? Gone. You can only eat what is already on your plate.

Hibernate works the same way. Your ~Order~ entity came home with you. Its ~items~ list was marked LAZY and never loaded. You call ~order.getItems()~ in the controller — session already closed. Exception.

### Where exactly it explodes

~~~
@Service                        @Controller
@Transactional                  @GetMapping
getOrder(id)  ──────────────>   return order as JSON
  session OPENS                   session CLOSED here
  session CLOSES                  order.getItems() → BOOM:
  (method ends)                     LazyInitializationException
~~~

### All the fixes, ranked

| Rank | Fix | Why |
|---|---|---|
| 1 | ~join fetch~ / ~@EntityGraph~ in the query | loads exactly what you need, one round trip |
| 2 | map to a DTO inside the transaction | entities never escape — best architecture |
| 3 | ~@Transactional(readOnly = true)~ over read + mapping | session stays open for the whole use case |
| 4 | ~Hibernate.initialize()~ / proxy hacks | works, but it is a smell |
| never | ~open-in-view = true~ | holds a connection during rendering → pool killer |

### The real lesson

This exception is a **design signal**: your transaction boundary and your data-usage boundary disagree. ==Move them back together and the exception disappears on its own.==

> INTERVIEW: Saying "enable OSIV" is a red flag. Explaining WHY it hurts — the connection is held during serialization, slow clients starve the pool — is the green-flag answer.`,
        explanationHi: `### Band ho gaya buffet

Buffet dinner socho. Jab tak **buffet khula hai** (transaction zinda), tum baar-baar plate lene ja sakte ho. Band hote hi container ghar le jaao — par wo dessert jo uthaya hi nahi? Gayab. Ab sirf wahi khao jo plate pe already hai.

Hibernate bilkul aisa hi hai. Tumhara ~Order~ entity ghar aa gaya. Uski ~items~ list LAZY thi, load hui hi nahi. Controller mein ~order.getItems()~ bulaaya — session band ho chuki thi. Exception.

### Yahan phat-ta hai

~~~
@Service                        @Controller
@Transactional                  @GetMapping
getOrder(id)  ──────────────>   order JSON ban ke return
  session OPEN                     session YAHAN CLOSED
  session CLOSE                    order.getItems() → BOOM:
  (method khatam)                    LazyInitializationException
~~~

### Saare fixes, ranked

| Rank | Fix | Kyun |
|---|---|---|
| 1 | query mein ~join fetch~ / ~@EntityGraph~ | jo chahiye wahi, ek hi round trip |
| 2 | transaction ke andar DTO mapping | entities bahar jaati hi nahi — best architecture |
| 3 | read + mapping pe ~@Transactional(readOnly = true)~ | poori use case tak session khuli |
| 4 | ~Hibernate.initialize()~ / proxy hacks | chal jaata hai, par smell hai |
| kabhi nahi | ~open-in-view = true~ | rendering tak connection pakde → pool killer |

### Asli seekh

Yeh exception ek **design signal** hai: tumhara transaction boundary aur data-usage boundary match nahi kar rahe. ==Dono ko wapas jod do, exception apne aap gayab ho jaayega.==

> INTERVIEW: "OSIV enable karo" bolna red flag hai. Yeh samjhana ki woh KYUN harmful hai — serialization tak connection held rehti hai, slow clients pool sookha dete hain — green-flag answer hai.`,
        diagram: `SERVICE (@Transactional)   CONTROLLER (no tx)
┌─────────────────────┐    ┌─────────────────┐
│ session OPEN        │    │ session CLOSED  │
│ order =             │───>│ serialize JSON  │
│  repo.findById(1)   │    │  order.getItems │
│ items = LAZY proxy  │    │       |         │
│ (not loaded yet)    │    │       v         │
└─────────────────────┘    │ LazyInit-       │
                           │ Exception!      │
                           └─────────────────┘`,
        memoryHook: `Session closed = lazy access dies. Fetch inside, map to DTO inside — OSIV is the wrong medicine.`,
        hint: `Where exactly does the session end in a @Service → @Controller flow?`,
        tags: `jpa, performance, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What JVM memory and GC settings matter for a Spring Boot backend?`,
        answer: `**Heap**: ~-Xms = -Xmx~ (equal — no resize pauses); in containers ~-XX:MaxRAMPercentage=75~.

- **GC**: G1 is the default (~-XX:MaxGCPauseMillis=200~); ZGC / Shenandoah for huge heaps and sub-ms pauses
- **Non-heap counts too** — metaspace, code cache, direct buffers → keep the container limit **25-30% above** ~-Xmx~
- **Diagnostics**: ~-XX:+HeapDumpOnOutOfMemoryError~, ~-Xlog:gc*~, ~jcmd~, Eclipse MAT

==Pod exit 137 = OOMKilled by the cgroup — not by Java GC.==`,
        answerHi: `**Heap**: ~-Xms = -Xmx~ (barabar — resize pause nahi); containers mein ~-XX:MaxRAMPercentage=75~.

- **GC**: G1 default hai (~-XX:MaxGCPauseMillis=200~); bade heap / sub-ms pause ke liye ZGC, Shenandoah
- **Non-heap bhi ginta hai** — metaspace, code cache, direct buffers → container limit ~-Xmx~ se 25-30% upar rakho
- **Diagnostics**: ~-XX:+HeapDumpOnOutOfMemoryError~, ~-Xlog:gc*~, ~jcmd~, Eclipse MAT

==Pod ka exit 137 = cgroup ka OOMKill — Java GC ka nahi.==`,
        explanation: `### The flat, not just the kitchen

Your container memory limit is the **whole flat**. The heap (~-Xmx~) is only the kitchen — the biggest room. But the flat also has a bathroom (metaspace), a store room (code cache), and a balcony (direct buffers, thread stacks).

Set the flat exactly kitchen-sized, and the first bathroom trip gets you **evicted** — the kernel's OOM killer, exit code 137. Java's GC never even complained.

### The settings that matter

| Setting | What it does | Rule of thumb |
|---|---|---|
| ~-Xms = -Xmx~ | fix the heap size | avoid resize pauses |
| ~-XX:MaxRAMPercentage=75~ | heap as % of container RAM | container-aware sizing |
| ~-XX:MaxGCPauseMillis=200~ | G1 pause target | default is fine |
| ZGC / Shenandoah | sub-ms pauses, big heaps | latency-critical services |
| ~-XX:+HeapDumpOnOutOfMemoryError~ | heap dump on first OOM | add ~HeapDumpPath~ too |
| ~-Xlog:gc*~ | GC logs | the first thing support asks for |

### Reading a memory leak

- Old-gen keeps growing even after full GCs → leak, not load
- Take a heap dump → open it in **Eclipse MAT** → **dominator tree** → the greedy object names itself

### Container maths

~~~
container limit = Xmx + metaspace + code cache
                 + direct buffers + thread stacks
                 + 25-30% headroom

Xmx 2g  →  set the limit near 2.6g, not 2g
~~~

> INTERVIEW: "Pod OOMKilled (137) but heap is under -Xmx — why?" Because the cgroup limit covers heap + non-heap. ==Java 8u191+ and 10+ respect cgroup limits, but direct buffers and metaspace still need their headroom.==`,
        explanationHi: `### Poora flat, sirf kitchen nahi

Tumhara container memory limit = **poora flat**. Heap (~-Xmx~) sirf kitchen hai — sabse bada kamra. Par flat mein bathroom (metaspace), store room (code cache) aur balcony (direct buffers, thread stacks) bhi hain.

Flat ko exactly kitchen-size rakha, aur pehli bathroom trip pe **eviction** — kernel ka OOM killer, exit code 137. Java ke GC ne shikayat tak nahi ki.

### Jo settings matter karti hain

| Setting | Kya karti hai | Rule of thumb |
|---|---|---|
| ~-Xms = -Xmx~ | heap size fix | resize pauses nahi |
| ~-XX:MaxRAMPercentage=75~ | heap = container RAM ka % | container-aware sizing |
| ~-XX:MaxGCPauseMillis=200~ | G1 pause target | default theek hai |
| ZGC / Shenandoah | sub-ms pause, bada heap | latency-critical services |
| ~-XX:+HeapDumpOnOutOfMemoryError~ | OOM pe heap dump | ~HeapDumpPath~ bhi do |
| ~-Xlog:gc*~ | GC logs | support ki pehli demand |

### Memory leak padhna

- Full GC ke baad bhi old-gen badhta ja raha hai → leak hai, load nahi
- Heap dump lo → **Eclipse MAT** mein kholo → **dominator tree** → laalchi object khud apne naam se dikh jayega

### Container ka hisaab

~~~
container limit = Xmx + metaspace + code cache
                 + direct buffers + thread stacks
                 + 25-30% headroom

Xmx 2g  →  limit lagbhag 2.6g, 2g nahi
~~~

> INTERVIEW: "Pod OOMKilled (137) par heap -Xmx ke andar hai — kyun?" Kyunki cgroup limit heap + non-heap dono cover karta hai. ==Java 8u191+ aur 10+ cgroup limits maante hain, par direct buffers aur metaspace ka headroom ab bhi chahiye.==`,
        diagram: `┌──────── container limit (cgroup) ────────┐
│   ┌──────── heap (-Xmx) ────────┐        │
│   │   young gen   |   old gen   │        │
│   └─────────────────────────────┘        │
│   metaspace     code cache     direct    │
│   buffers       thread stacks  + 25-30%  │
│   headroom                                │
└──────────────────────────────────────────┘
  flat must be > kitchen — warna exit 137`,
        memoryHook: `Xms = Xmx, G1 by default, ZGC for pauses, container limit = heap + 30%.`,
        hint: `Why can a pod get OOMKilled even when heap usage stays under -Xmx?`,
        tags: `performance, jvm, production`,
        difficulty: `HARD`,
      },
      {
        question: `What are virtual threads (Boot 3.2+/Java 21) and when do they help a backend?`,
        answer: `**Virtual threads** are JVM-managed lightweight threads (Boot 3.2+, Java 21, ~spring.threads.virtual.enabled=true~). When one blocks on IO, the JVM **unmounts** it — the underlying platform thread is freed.

- Blocking code (JDBC, ~RestClient~) scales like async — without reactive complexity
- ==No help for CPU-bound work== — you still have the same cores
- ~synchronized~ around IO can *pin* the carrier → use ~ReentrantLock~
- The DB pool is still the real gate: 10 connections = 10 concurrent queries`,
        answerHi: `**Virtual threads** = JVM-managed halka-phulka threads (Boot 3.2+, Java 21, ~spring.threads.virtual.enabled=true~). IO pe block ho to JVM use **unmount** kar deti hai — neeche wala platform thread free ho jaata hai.

- Blocking code (JDBC, ~RestClient~) async jaisa scale karta hai — reactive likhe bina
- ==CPU-bound kaam pe koi fayda nahi== — cores utne hi hain
- IO ke around ~synchronized~ carrier ko *pin* kar sakta hai → ~ReentrantLock~ lo
- DB pool ab bhi asli darwaza hai: 10 connections = 10 concurrent queries`,
        explanation: `### The call centre

Old way: every caller gets a **dedicated agent** who stays on the line — even while you sit on hold for ten minutes (blocked, waiting for the database). 200 agents = 200 callers max, and most agents are just... waiting.

Virtual threads: the caller stays on hold (the task waits), but the **agent walks away** and serves someone else. The moment your hold ends, an agent picks up again. ==Same few agents, a hundred times more callers.==

That is exactly what the JVM does: when a virtual thread blocks on IO, it *unmounts*, and its carrier (platform) thread serves others.

### Platform vs virtual

| | Platform thread | Virtual thread |
|---|---|---|
| Stack memory | fixed ~1MB~ | small, grows on demand |
| How many | hundreds | thousands to millions |
| Blocks on IO | thread stuck waiting | unmounts, thread freed |
| CPU-bound work | — | no speedup, same cores |
| Available | always | Java 21, Boot 3.2+ flag |

### What it fixes — and what it does not

- Blocking code (JDBC, ~RestClient~) now scales like async — **without writing a line of reactive code**
- Tomcat's thread pool stops being your concurrency cap
- CPU-heavy loops do NOT get faster — you still have the same number of cores
- ~synchronized~ blocks around IO can *pin* the carrier thread → swap in ~ReentrantLock~
- ==The DB connection pool is still the real gate== — 10 connections means 10 concurrent queries, no matter how many threads

### Before / after

~~~
BEFORE: 200 Tomcat threads + 10 DB connections
        → real DB concurrency: 10
        (190 threads just hold a ticket and wait)

AFTER:  virtual threads everywhere
        → thread cap gone
        → still 10 DB connections (Hikari rules!)
~~~

> TIP: On Java 21+, "blocking code + virtual threads" is often the simpler win over WebFlux. Say that — and why reactive still exists (extreme concurrency, backpressure) — and you show real understanding.`,
        explanationHi: `### Call centre

Purana tarika: har caller ko ek **dedicated agent** milta hai jo line pe atka rehta hai — chahe tum das minute hold pe ho (block, database ka wait). 200 agents = max 200 callers, aur zyada agents bas wait karte hue.

Virtual threads: caller hold pe rehta hai (task wait karti hai), par **agent uth ke chala jaata hai** aur kisi aur ko serve karta hai. Tumhara hold khatam, agent wapas. ==Wahi kam agents, sau guna zyada callers.==

JVM bilkul yahi karti hai: virtual thread IO pe block ho to woh *unmount* ho jaati hai, aur uska carrier (platform) thread doosron ko serve karta hai.

### Platform vs virtual

| | Platform thread | Virtual thread |
|---|---|---|
| Stack memory | fixed ~1MB~ | chhota, zaroorat pe badhta hai |
| Kitne | hundreds | thousands se millions |
| IO pe block | thread atka rehta hai | unmount, thread free |
| CPU-bound kaam | — | koi speedup nahi, cores same |
| Kab se | hamesha | Java 21, Boot 3.2+ flag |

### Kya fix hota hai — kya nahi

- Blocking code (JDBC, ~RestClient~) ab async jaisa scale — **ek line reactive likhe bina**
- Tomcat ka thread pool concurrency cap banke khatam
- CPU-heavy loops tez NAHI hote — cores utne hi hain
- IO ke around ~synchronized~ carrier ko *pin* kar sakta hai → ~ReentrantLock~ lagao
- ==DB connection pool ab bhi asli gate hai== — 10 connections matlab 10 concurrent queries, threads chaahe lakh hon

### Before / after

~~~
BEFORE: 200 Tomcat threads + 10 DB connections
        → asli DB concurrency: 10
        (190 threads sirf ticket pakde baithe hain)

AFTER:  virtual threads har jagah
        → thread cap gaya
        → ab bhi 10 DB connections (Hikari boss!)
~~~

> TIP: Java 21+ pe "blocking code + virtual threads" aksar WebFlux se simple jeet hai. Yeh bolo — aur yeh bhi ki reactive kyun exist karta hai (extreme concurrency, backpressure) — real samajh dikhti hai.`,
        diagram: `PLATFORM THREADS               VIRTUAL THREADS

c1 --> [agent A] on hold...    c1 ~unmounted~ (hold music)
c2 --> [agent B] on hold...    c2 --> [agent A] talking
c3 --> [agent C] on hold...    c3 ~unmounted~
                                agents B, C pick others
200 callers max                1000s of callers served
most agents idle-waiting       few agents, fully used`,
        memoryHook: `Blocks on IO = JVM swaps it out. Cheap threads + blocking code — but the DB pool still rules.`,
        hint: `Does a virtual thread make a CPU-heavy loop any faster?`,
        tags: `performance, concurrency, advanced`,
        difficulty: `HARD`,
      },
      {
        question: `How do you build observability — metrics, traces, logs (the three pillars) with Spring Boot 3?`,
        answer: `Three pillars, one glue — the ~traceId~:

- **Metrics** — Micrometer → Prometheus: JVM, HTTP p95/p99, Hikari, cache stats; custom ~Counter~/~Timer~/@Timed
- **Traces** — Micrometer Tracing (ex-Sleuth) + OTel/Brave: ~traceId~/~spanId~ auto-propagated over HTTP and Kafka
- **Logs** — structured JSON, traceId in the pattern (~%X{traceId}~), levels at runtime via actuator

==One traceId ties a request across every service — the debugging superpower.==`,
        answerHi: `Teen pillars, ek glue — ~traceId~:

- **Metrics** — Micrometer → Prometheus: JVM, HTTP p95/p99, Hikari, cache stats; custom ~Counter~/~Timer~
- **Traces** — Micrometer Tracing (pehle Sleuth) + OTel/Brave: ~traceId~/~spanId~ HTTP aur Kafka pe auto-propagate
- **Logs** — structured JSON, pattern mein traceId (~%X{traceId}~), actuator se runtime pe levels

==Ek traceId request ko har service se jodta hai — debugging ka superpower.==`,
        explanation: `### The courier tracking app

- **Metrics** are the courier's dashboard: "92% of parcels in India land within 3 days". Aggregated numbers, cheap, always on.
- **Traces** are the tracking page of ONE parcel: picked up in Pune → sorted in Nashik → out for delivery. Every hop, with timings.
- **Logs** are the handwritten note at each hop: "left facility 4:12 PM, gate 3".

One **tracking number** — the ~traceId~ — links all three. That is observability.

### The three pillars in Boot 3

| Pillar | Answers | Spring tool |
|---|---|---|
| Metrics | how much / how slow overall? | Micrometer + ~micrometer-registry-prometheus~ |
| Traces | where did the time go, per request? | Micrometer Tracing + OTel/Brave → Tempo, Zipkin |
| Logs | what exactly happened? | logstash JSON encoder + MDC + actuator loggers |

### One request, three views

~~~
client → gateway         (trace a1b2 begins)
       → order-service   (span: 40ms)
       → payment-service (span: 890ms!)  <-- culprit
         └─ DB span: 850ms

logs of ALL three services carry traceId a1b2
~~~

### The interview demo story

"A checkout request was slow. I took the traceId from the user's log line, opened the trace in Tempo, saw 900ms inside one DB span, jumped to the linked slow query, added an index. ==p95 fell from 1.2s to 140ms.==" That story *is* the meaning of observability.

> TIP: Sampling — ~management.tracing.sampling.probability=1.0~ in dev (trace everything), ~0.1~ in prod (10%, much cheaper). And put traceId in the log pattern — logs without traceId are half-blind.`,
        explanationHi: `### Courier tracking app

- **Metrics** = courier ka dashboard: "92% parcels India mein 3 din mein pahunchte hain". Aggregate numbers, sasta, hamesha on.
- **Traces** = EK parcel ki tracking page: Pune se pickup → Nashik mein sort → out for delivery. Har hop, timing ke saath.
- **Logs** = har hop pe likhi hui note: "4:12 PM pe facility se nikla, gate 3".

Ek **tracking number** — ~traceId~ — teeno ko jodta hai. Yahi observability hai.

### Boot 3 ke teen pillars

| Pillar | Batata hai | Spring tool |
|---|---|---|
| Metrics | kitna / overall kitna slow? | Micrometer + ~micrometer-registry-prometheus~ |
| Traces | ek request ka time kahan gaya? | Micrometer Tracing + OTel/Brave → Tempo, Zipkin |
| Logs | exactly kya hua? | logstash JSON encoder + MDC + actuator loggers |

### Ek request, teen views

~~~
client → gateway         (trace a1b2 shuru)
       → order-service   (span: 40ms)
       → payment-service (span: 890ms!)  <-- culprit
         └─ DB span: 850ms

teeno services ke logs mein traceId a1b2 hai
~~~

### Interview demo story

"Checkout request slow thi. User ke log line se traceId liya, Tempo mein trace kholi, ek DB span mein 900ms dikha, linked slow query pe gaya, index lagaya. ==p95 1.2s se 140ms gir gaya.==" Yeh story hi observability ka matlab hai.

> TIP: Sampling — dev mein ~management.tracing.sampling.probability=1.0~ (sab trace), prod mein ~0.1~ (10%, sasta). Aur log pattern mein traceId rakho — traceId ke bina logs aadhe andhe hain.`,
        diagram: `        traceId a1b2 (one request)
client ──> gateway ──> orders ──> payments
             |           |          |
          [12ms]      [40ms]    [890ms!]
                                  culprit

logs:  "a1b2 ..."  "a1b2 ..."  "a1b2 ..."

METRICS: p95 = 1.2s          (kuch to slow hai)
TRACE:   payments = 890ms    (kahan)
LOGS:    "a1b2 slow SQL..."  (kyun)`,
        memoryHook: `Metrics = how much. Traces = where in the journey. Logs = what happened. traceId stitches all three.`,
        hint: `Which single field connects logs from three microservices?`,
        tags: `observability, frequently-asked`,
        difficulty: `HARD`,
        codeExample:
          '<dependency> micrometer-registry-prometheus </dependency>\nmanagement.tracing.sampling.probability: 1.0   # dev; 0.1 in prod\nlogging.pattern.level: "%5p [${spring.application.name:},%X{traceId:-},%X{spanId:-}]"',
      },
      {
        question: `A production endpoint got slow — walk through your diagnosis process.`,
        answer: `Measure first, fix with evidence:

1. **Quantify** — which endpoint, p95 vs p50, since when? (~http.server.requests~ metric)
2. **Localize** — the trace tells you: app CPU, DB time, or an external call
3. **Dig** — CPU → flame graph (async-profiler). DB → slow query log, ~EXPLAIN ANALYZE~, N+1
4. **Check the pipes** — ~hikaricp.connections.pending~, GC pauses, thread dumps
5. **Recent change?** — deploy diff, config change, traffic spike

==Fix, then watch the metric improve — a fix without verification is a guess.==`,
        answerHi: `Pehle measure, phir evidence ke saath fix:

1. **Quantify** — kaunsa endpoint, p95 vs p50, kab se? (~http.server.requests~ metric)
2. **Localize** — trace batayega: app CPU, DB time, ya external call
3. **Khodo** — CPU → flame graph (async-profiler). DB → slow query log, ~EXPLAIN ANALYZE~, N+1
4. **Pipes check karo** — ~hikaricp.connections.pending~, GC pauses, thread dumps
5. **Recent change?** — deploy diff, config, traffic spike

==Fix karo, phir metric sudarti dekho — verification ke bina fix sirf andaaza hai.==`,
        explanation: `### The doctor's routine

A good doctor never prescribes on a guess. First **vitals** (metrics), then "where exactly does it hurt?" (the trace), then a targeted scan (flame graph, ~EXPLAIN ANALYZE~). Only then medicine — an index, a cache, a pool change — and a follow-up visit to confirm.

### Step 1 — Quantify

- Which endpoint? ~actuator/metrics/http.server.requests?uri=/api/orders~
- **p95 vs p50**: p50 fine but p95 awful → only a few requests suffer (data-dependent rows, lock waits)
- Since when? Line it up with deploys and traffic graphs

### Step 2 — Localize with one trace

~~~
one slow request's trace
 ├─ app span        12ms    → app innocent
 ├─ httpclient span   8ms   → external API fine
 └─ db span        905ms    → CULPRIT
     └─ 41 SELECTs          → classic N+1!
~~~

### Step 3 — Dig where the trace points

- **DB**: slow query log, ~pg_stat_statements~, ~EXPLAIN ANALYZE~, missing index, N+1 (count queries per request)
- **App CPU**: async-profiler flame graph — the wide tower is your hotspot
- **Pools**: ~hikaricp.connections.pending > 0~ → long transactions
- **Threads**: actuator ~threaddump~ — many threads blocked on the same lock?

### Step 4 — Fix, then VERIFY

Index added? Cache in? Pool retuned? ==Watch the same metric for days — "fixed" without a before/after graph is just a feeling.==

> INTERVIEW: Name the trio — flame graph (app), ~pg_stat_statements~/EXPLAIN (DB), traces (infra). That coverage is exactly what senior interviewers expect.`,
        explanationHi: `### Doctor ka routine

Achha doctor andaze pe dawai nahi deta. Pehle **vitals** (metrics), phir "yahan dard hai kya?" (trace), phir targeted scan (flame graph, ~EXPLAIN ANALYZE~). Tab dawai — index, cache, pool change — aur follow-up visit mein confirmation.

### Step 1 — Quantify

- Kaunsa endpoint? ~actuator/metrics/http.server.requests?uri=/api/orders~
- **p95 vs p50**: p50 theek par p95 kharab → sirf kuch requests suffer (data-dependent rows, lock waits)
- Kab se? Deploy aur traffic graphs se line up karo

### Step 2 — Ek trace se localize

~~~
ek slow request ki trace
 ├─ app span        12ms   → app masoom
 ├─ httpclient span   8ms  → external API theek
 └─ db span        905ms   → CULPRIT
     └─ 41 SELECTs         → classic N+1!
~~~

### Step 3 — Jahan trace ishara kare wahan khodo

- **DB**: slow query log, ~pg_stat_statements~, ~EXPLAIN ANALYZE~, missing index, N+1 (per request queries gino)
- **App CPU**: async-profiler flame graph — chauda tower = tumhara hotspot
- **Pools**: ~hikaricp.connections.pending > 0~ → lambe transactions
- **Threads**: actuator ~threaddump~ — kai threads same lock pe block?

### Step 4 — Fix, phir VERIFY

Index laga? Cache aayi? Pool tune hui? ==Wahi metric dinon tak dekho — before/after graph ke bina "fix ho gaya" sirf ehsaas hai.==

> INTERVIEW: Trio ka naam lo — flame graph (app), ~pg_stat_statements~/EXPLAIN (DB), traces (infra). Yehi coverage senior interviewers expect karte hain.`,
        diagram: `          SLOW ENDPOINT reported
                   |
    [1] METRICS: which uri? p95? since when?
                   |
    [2] TRACE: app / db / external — who's fat?
         |           |            |
      app CPU     db time      ext call
         |           |            |
    [3] flame    EXPLAIN +    timeout /
        graph     slow log    retry storm
         |           |
    [4] FIX: index, join fetch, cache, pool
                   |
    [5] VERIFY: metric back to normal?`,
        memoryHook: `Percentiles first, trace next, then flame graph or EXPLAIN — evidence before fix.`,
        hint: `Which two actuator endpoints do you open first?`,
        tags: `performance, observability, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `How do you rate-limit an API — approaches from simple to distributed?`,
        answer: `Limit who can call how fast. Three homes, simple → distributed:

- **In-app** — Bucket4j token bucket per user/API key (in-memory → per-pod only)
- **Distributed** — Redis ~INCR~ + ~EXPIRE~ (sliding window) or Redisson ~RRateLimiter~ — consistent across pods
- **Gateway** — Spring Cloud Gateway ~RequestRateLimiter~ (Redis + Lua) — the platform-wide place

Always answer **429 + Retry-After**, and limit per *principal*, never per IP (NAT).`,
        answerHi: `Kaun kitni tezi se call kar sakta hai — yeh limit karo. Teen jagah, simple → distributed:

- **In-app** — Bucket4j token bucket per user/API key (in-memory → sirf us pod tak)
- **Distributed** — Redis ~INCR~ + ~EXPIRE~ (sliding window) ya Redisson ~RRateLimiter~ — pods ke beech consistent
- **Gateway** — Spring Cloud Gateway ~RequestRateLimiter~ (Redis + Lua) — poore platform ke liye

Hamesha **429 + Retry-After** do, aur *principal* pe limit lagao, IP pe nahi (NAT).`,
        explanation: `### The dripping bucket

Imagine a **bucket with a tap**: tokens drip in at a fixed rate — say 100 per minute. Every request must take **one token**.

- Saved-up tokens → a healthy burst is allowed (great for legit spiky clients)
- Bucket empty → **429 Too Many Requests**, plus ~Retry-After~ so the client knows when to come back
- Sustained abuse can never exceed the drip rate — that is the cap

### Three homes for the limiter

| Level | Tool | Scope | Weakness |
|---|---|---|---|
| In-app | Bucket4j (in-memory) | one pod | 3 pods = 3x your intended limit |
| Distributed | Redis INCR/EXPIRE, Redisson | all pods | needs Redis, tiny latency |
| Gateway | SCG RequestRateLimiter | every service | one more layer to run |

~~~
request → gateway limiter  (platform-wide rule)
        → pod: Bucket4j    (per-user fine tuning)
        → 429 + Retry-After: 10
~~~

### Tuning that shows seniority

- Limit per **principal** (user id / API key). Behind office NAT, per-IP limits punish innocent neighbours
- Two dials: **burst** (bucket size) vs **sustained rate** (refill speed)
- Tiers: free = 100/min, pro = 1000/min; send ~X-RateLimit-Remaining~ so well-behaved clients self-throttle

> INTERVIEW: "Where do you put the limiter so it applies to every service?" — ==at the gateway==. That is the follow-up they love.`,
        explanationHi: `### Tap wala bucket

Ek **tap wala bucket** socho: tokens fixed rate se tapak-te hain — maan lo 100 per minute. Har request ko **ek token** lena zaroori hai.

- Bachhe hue tokens → thoda burst allowed (spiky clients ke liye badhiya)
- Bucket khaali → **429 Too Many Requests**, saath mein ~Retry-After~ taaki client ko pata ho kab wapas aana hai
- Sustained abuse drip rate se upar ja hi nahi sakta — yahi cap hai

### Limiter ki teen jagah

| Level | Tool | Scope | Kamzori |
|---|---|---|---|
| In-app | Bucket4j (in-memory) | ek pod | 3 pods = 3x limit |
| Distributed | Redis INCR/EXPIRE, Redisson | saare pods | Redis chahiye, thodi latency |
| Gateway | SCG RequestRateLimiter | har service | ek layer aur sambhalni hai |

~~~
request → gateway limiter  (platform-wide rule)
        → pod: Bucket4j    (per-user fine tuning)
        → 429 + Retry-After: 10
~~~

### Senior-level tuning

- **Principal** pe limit lagao (user id / API key). Office NAT ke peeche per-IP limit masoom padosiyon ko saza deti hai
- Do dials: **burst** (bucket size) vs **sustained rate** (refill speed)
- Tiers: free = 100/min, pro = 1000/min; ~X-RateLimit-Remaining~ bhejo taaki achhe clients khud throttle karein

> INTERVIEW: "Limiter kahan lagaaoge jo har service pe apply ho?" — ==gateway pe==. Yahi follow-up pasand aata hai.`,
        diagram: `     tokens drip in: 100 per minute
        |    |    |    |
        v    v    v    v
     ┌──────────────────┐
     │  ( )  ( )  ( )   │  saved tokens
     └────────┬─────────┘  = burst budget
              |
   request --> take 1 token --> pass
   bucket empty? --> 429 + Retry-After`,
        memoryHook: `One pod = Bucket4j. Many pods = Redis. Whole platform = gateway. Always 429 + Retry-After.`,
        hint: `Where do you put the limiter so it applies to every service?`,
        tags: `performance, security, production`,
        difficulty: `MEDIUM`,
        codeExample:
          'Bucket bucket = Bucket.builder()\n    .addLimit(Bandwidth.classic(100, Refill.greedy(100, Duration.ofMinutes(1))))\n    .build();\nif (!bucket.tryConsume(1)) {\n  res.setStatus(429);\n  res.setHeader("Retry-After", "10");\n  return;\n}',
      },
      {
        question: `How does @Async work, and what are its classic pitfalls?`,
        answer: `~@EnableAsync~ + ~@Async~ → the method runs on a **TaskExecutor** thread instead of the caller's. For emails, thumbnails, webhooks — fire-and-forget work.

Classic pitfalls:

- **Proxy again** — self-invocation runs synchronously (the call skips the proxy)
- Define **your own** ~ThreadPoolTaskExecutor~ — core/max/queue, named threads
- Exceptions vanish → return ~CompletableFuture~ or register ~AsyncUncaughtExceptionHandler~
- **SecurityContext and transaction do NOT travel** — a transaction inside is a NEW one`,
        answerHi: `~@EnableAsync~ + ~@Async~ → method caller ke thread pe nahi, **TaskExecutor** thread pe chalta hai. Emails, thumbnails, webhooks — fire-and-forget kaam.

Classic pitfalls:

- **Proxy phir se** — self-invocation synchronous chalta hai (proxy skip ho jaati hai)
- Apna ~ThreadPoolTaskExecutor~ banao — core/max/queue, threads ke naam
- Exceptions gayab → ~CompletableFuture~ return karo ya ~AsyncUncaughtExceptionHandler~ lagao
- **SecurityContext aur transaction saath nahi aate** — andar wala transaction NAYA hota hai`,
        explanation: `### The office assistant

Your service class is you at your desk. ~@Async~ is handing a task to the **office assistant**: you keep working, they run it somewhere else.

One catch — the handover must go through the **receptionist** (Spring's proxy). External callers always go via reception → the task truly runs async. But if you just turn around and call your own method (~this.sendEmail()~), ==reception never knows — the method runs synchronously==.

### The five classic pitfalls

| # | Pitfall | Fix |
|---|---|---|
| 1 | Self-invocation bypasses the proxy | call from another bean |
| 2 | Unknown default executor | define your own ~ThreadPoolTaskExecutor~ |
| 3 | Exceptions vanish | return ~CompletableFuture~ or ~AsyncUncaughtExceptionHandler~ |
| 4 | SecurityContext / RequestAttributes do not propagate | ~DelegatingSecurityContextAsyncTaskExecutor~ |
| 5 | Queue full → ugly rejection | pick a policy: ~CallerRunsPolicy~ or reject loudly |

### The transaction subtlety

The caller's transaction does NOT follow the new thread. So ~@Async~ + ~@Transactional~ = a **brand-new** transaction inside.

Need "publish only after commit"? → ~@TransactionalEventListener(phase = AFTER_COMMIT)~ + ~@Async~.

### Your own executor — the habit to build

~~~
core 8, max 16, queue 200
threadNamePrefix "async-"     <- shows up in logs, gold
rejection: CallerRunsPolicy   <- caller helps when full
~~~

> WARNING: Never ~@Async~ something the HTTP response needs. If the caller waits for the result anyway, the async just adds useless threads.`,
        explanationHi: `### Office assistant

Tumhara service class = desk pe baithe tum. ~@Async~ = kaam **office assistant** ko dena: tum apna kaam karte raho, woh kahin aur chalayega.

Ek catch — handover **receptionist** (Spring ka proxy) se hona chahiye. Bahar ke callers hamesha reception se aate hain → task sach mein async chalta hai. Par tum khud apna method ~this.sendEmail()~ bulaoge to ==reception ko pata hi nahi chalta — method synchronous chal jaata hai==.

### Paanch classic pitfalls

| # | Pitfall | Fix |
|---|---|---|
| 1 | Self-invocation proxy ko bypass karta hai | doosre bean se call karo |
| 2 | Default executor unknown | apna ~ThreadPoolTaskExecutor~ banao |
| 3 | Exceptions gayab | ~CompletableFuture~ ya ~AsyncUncaughtExceptionHandler~ |
| 4 | SecurityContext / RequestAttributes propagate nahi hote | ~DelegatingSecurityContextAsyncTaskExecutor~ |
| 5 | Queue full → bura rejection | policy chuno: ~CallerRunsPolicy~ ya reject |

### Transaction wala twist

Caller ka transaction naye thread ke saath nahi jaata. Matlab ~@Async~ + ~@Transactional~ = andar ek **naya** transaction.

"Commit ke baad hi publish" chahiye? → ~@TransactionalEventListener(phase = AFTER_COMMIT)~ + ~@Async~.

### Apna executor — yeh aadat banao

~~~
core 8, max 16, queue 200
threadNamePrefix "async-"     <- logs mein dikhta hai, sona
rejection: CallerRunsPolicy   <- full hone pe caller madad karta hai
~~~

> WARNING: HTTP response ko jiska result chahiye, woh kabhi ~@Async~ mat karo. Caller waise bhi wait karega to async = faltu threads.`,
        diagram: `      external caller        same class (self-call)
             |                        |
             v                        v
      [ Spring proxy ]          this.sendMail()
      hands task to pool        proxy skipped ->
             |                  runs synchronously
             v
      ThreadPoolTaskExecutor
      [async-1] [async-2] [async-3] ...
             |
             v
      @Async method: NEW thread, NEW
      transaction, no SecurityContext
      (unless you delegate it)`,
        memoryHook: `Proxy again! Own executor, name your threads, catch exceptions — and context does not follow the thread.`,
        hint: `Why does an @Async call from the same class run synchronously?`,
        tags: `performance, concurrency, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample:
          '@Bean(name = "appExecutor")\nThreadPoolTaskExecutor executor() {\n  var ex = new ThreadPoolTaskExecutor();\n  ex.setCorePoolSize(8); ex.setMaxPoolSize(16);\n  ex.setQueueCapacity(200);\n  ex.setThreadNamePrefix("async-");\n  ex.setRejectedExecutionHandler(new ThreadPoolExecutor.CallerRunsPolicy());\n  return ex;\n}\n@Async("appExecutor")\npublic CompletableFuture<Report> generate(Long id) { ... }',
      },
      {
        question: `How do you safely handle big exports and large result sets without OOM?`,
        answer: `Never ~SELECT~ 2M rows into a ~List~. Move data in **pieces**:

- **Pagination loop** — pages of 500-1000, stop when empty
- **Keyset pagination** — ~WHERE id > :last ORDER BY id LIMIT n~ (stable and fast at any depth)
- **JPA streaming** — ~Stream~ + fetch size inside a ~readOnly~ transaction
- **Stream the HTTP response** — ~StreamingResponseBody~, CSV / SXSSF written chunk by chunk
- Heavy jobs → async job + status endpoint + S3 link (or Spring Batch)

==Bounded memory at every step.==`,
        answerHi: `2M rows kabhi ~List~ mein ~SELECT~ mat karo. Data **tukdon mein** le aao:

- **Pagination loop** — 500-1000 ke pages, khaali page pe ruk jao
- **Keyset pagination** — ~WHERE id > :last ORDER BY id LIMIT n~ (kisi bhi depth pe stable aur fast)
- **JPA streaming** — ~readOnly~ transaction ke andar ~Stream~ + fetch size
- **HTTP response stream karo** — ~StreamingResponseBody~, CSV / SXSSF chunk-dar-chunk
- Heavy jobs → async job + status endpoint + S3 link (ya Spring Batch)

==Har step pe memory bounded.==`,
        explanation: `### Don't swallow the water tank

Fetching 2 million rows into a ~List~ is like trying to drink a whole water tank in one gulp — your heap is the victim. Use a **pipe** instead: water flows through, and you never hold more than a glass at a time.

### Five ways, in order of effort

| Way | How | Best for |
|---|---|---|
| Pagination loop | pages of 500-1000, stop when empty | simple jobs, medium data |
| Keyset pagination | ~WHERE id > :last ORDER BY id LIMIT n~ | deep paging, stable and fast |
| JPA streaming | ~Stream~ + ~fetchSize~, ~readOnly~ tx | processing each row once |
| HTTP streaming | ~StreamingResponseBody~ + CSV / SXSSF | downloads users can watch grow |
| Async job + S3 | job table + status endpoint + link | 2M-row Excel, anything heavy |

### Why keyset beats OFFSET

~~~
OFFSET 500000: the DB still reads 500,000 rows
               and throws them away. Every page
               slower than the last.

KEYSET: WHERE id > 1234500 ORDER BY id LIMIT 1000
        index seek — jumps straight there.
        Page 1 and page 500 equally fast.
~~~

### The "export 2M rows to Excel" trap

The correct answer includes ALL of this:

- **SXSSFWorkbook** (POI with a sliding window — about 100 rows ever in memory)
- rows written incrementally while the DB cursor streams (~readOnly~ transaction)
- transaction per chunk, restartable if the job dies

> WARNING: ~XSSFWorkbook~ (without the S) keeps the ENTIRE workbook in memory — ==2M rows into it is an instant OOM==. And the chunk size (~fetchSize~; MySQL needs ~Integer.MIN_VALUE~) decides whether your streaming is real or fake.`,
        explanationHi: `### Poora tank gale mein mat utaaro

2 million rows ko ~List~ mein lena = poora paani ka tank ek ghoont mein peekna — heap hi khatam. Uski jagah **pipe** use karo: paani bahhta jaata hai, tumhare haath mein ek glass se zyada kabhi nahi.

### Paanch tarike, mehnat ke order mein

| Tarika | Kaise | Kiske liye best |
|---|---|---|
| Pagination loop | 500-1000 ke pages, khaali pe ruko | simple jobs, medium data |
| Keyset pagination | ~WHERE id > :last ORDER BY id LIMIT n~ | deep paging, stable + fast |
| JPA streaming | ~Stream~ + ~fetchSize~, ~readOnly~ tx | har row ek baar process karna |
| HTTP streaming | ~StreamingResponseBody~ + CSV / SXSSF | downloads jo user ko dikhte hain |
| Async job + S3 | job table + status endpoint + link | 2M-row Excel, heavy kaam |

### Keyset, OFFSET se kyun better

~~~
OFFSET 500000: DB 500,000 rows padhta hai aur
               phenk deta hai. Har page pehle
               se zyada slow.

KEYSET: WHERE id > 1234500 ORDER BY id LIMIT 1000
        index seek — seedha wahan jump.
        Page 1 aur page 500 barabar fast.
~~~

### "2M rows ka Excel export" wala trap

Sahi answer mein YEH SAB shamil hai:

- **SXSSFWorkbook** (POI with sliding window — memory mein kabhi lagbhag 100 rows)
- DB cursor stream karte hue rows incrementally likhna (~readOnly~ transaction)
- chunk-wise transaction, marne pe restartable

> WARNING: ~XSSFWorkbook~ (S ke bina) POORA workbook memory mein rakhta hai — ==2M rows usme = instant OOM==. Aur chunk size (~fetchSize~; MySQL ko ~Integer.MIN_VALUE~ chahiye) decide karta hai ki tumhari streaming asli hai ya nakli.`,
        diagram: `BAD:   SELECT * -> List<Order>  (2,000,000 rows)
       [########################]  heap = boom

GOOD:  stream with fetchSize = 1000
       DB ====pipe====> row -> process -> write CSV
       (only ~1000 rows in memory at any time)

       + StreamingResponseBody: bytes flow to
         the browser while you keep reading rows`,
        memoryHook: `Page, keyset, or stream. Chunk the transaction. SXSSF for giant Excel.`,
        hint: `What happens to heap when you fetch 2 million entities into a List?`,
        tags: `performance, jpa, frequently-asked`,
        difficulty: `HARD`,
        codeExample:
          '@Transactional(readOnly = true)\nvoid streamAll(Consumer<Order> sink) {\n  try (Stream<Order> s = repo.findAllByStream()) { // @QueryHints(fetchSize=1000)\n    s.forEach(sink);\n  }\n}\n// or keyset loop:\nLong last = null;\nwhile (true) {\n  var page = repo.findNextPage(last, 1000);\n  if (page.isEmpty()) break;\n  last = page.get(page.size() - 1).getId();\n  process(page);\n}',
      },
      {
        question: `How do you cache a user-specific endpoint without leaking one user’s data to another?`,
        answer: `Put the **user identity inside the cache key**:

- Best: pass the principal as an argument — ~key = "#username + ':' + #page"~ (self-contained, testable)
- Or a custom ~KeyGenerator~ when the method signature cannot change

Never cache personalized data under a global key. Shared data (catalog) = global key + short TTL; truly private data = tiny TTL or no cache at all.`,
        answerHi: `**User ki identity cache key ke andar** rakho:

- Best: principal ko argument bana do — ~key = "#username + ':' + #page"~ (self-contained, testable)
- Ya custom ~KeyGenerator~, jab method signature change nahi ho sakti

Personalized data kabhi global key pe cache mat karo. Shared data (catalog) = global key + chhota TTL; truly private data = bahut chhota TTL ya no cache.`,
        explanation: `### Lockers with no names

Imagine a gym where every locker has the same number: 1. Priya puts her shoes in locker 1. Amit arrives, opens locker 1 — and gets Priya's shoes. Chaos.

A personalized endpoint cached under a global key (~"feed::page-1"~) does exactly that. ==The username must be part of the key.== Example: ~"feed::amit::page-1"~.

### Three ways to build the key

| Way | Example | Verdict |
|---|---|---|
| SpEL reaching into SecurityContext | ~key = "T(SecurityContextHolder)..."~ | works, but long and fragile |
| Pass the principal as an argument | ~feed(String username, int page)~ + ~key = "#username + ':' + #page"~ | ==clean, testable, best== |
| Custom ~KeyGenerator~ | one class, reusable | good for repeated patterns |

### The rules that prevent leaks

- User-specific data → the key contains the user, TTL small (seconds)
- Shared data (catalog, prices) → global key is fine, keep the TTL short anyway
- Truly sensitive private data → often no cache at all
- At the HTTP layer: private endpoints need ~Cache-Control: private~ or ~no-store~; a shared CDN caching them needs explicit ~Vary: Authorization~ handling (or signed URLs)

> WARNING: The classic bug — it works in testing (one user) and explodes in production (two users, same second). ==Test every personalized cache with TWO different users in the same test.==`,
        explanationHi: `### Naam ke bina lockers

Ek gym socho jahan har locker pe same number likha hai: 1. Priya ne apne shoes locker 1 mein rakhe. Amit aaya, locker 1 khola — Priya ke shoes mil gaye. Gadbad.

Global key (~"feed::page-1"~) pe cache kiya personalized endpoint bilkul yahi karta hai. ==Key ke andar username hona zaroori hai.== Example: ~"feed::amit::page-1"~.

### Key banane ke teen tarike

| Tarika | Example | Verdict |
|---|---|---|
| SpEL se SecurityContextHolder tak | ~key = "T(SecurityContextHolder)..."~ | chalta hai, par lamba aur fragile |
| Principal ko argument banao | ~feed(String username, int page)~ + ~key = "#username + ':' + #page"~ | ==saaf, testable, best== |
| Custom ~KeyGenerator~ | ek class, reusable | repeated patterns ke liye |

### Leak rokwane wale rules

- User-specific data → key mein user ho, TTL chhota (seconds)
- Shared data (catalog, prices) → global key theek hai, TTL phir bhi chhota
- Truly sensitive private data → aksar no cache hi best
- HTTP layer pe: private endpoints ko ~Cache-Control: private~ ya ~no-store~; shared CDN ke liye ~Vary: Authorization~ handling (ya signed URLs)

> WARNING: Classic bug — testing mein sab theek (ek user) aur production mein blast (do users, same second). ==Har personalized cache ko ek hi test mein DO alag users ke saath test karo.==`,
        diagram: `BAD key: "feed::page1"
  one shared entry for everyone
  priya's data lands in amit's
  response  =  LEAK

GOOD key: "feed::amit::page1"
  amit  -> his feed
  priya -> her feed
  two entries, zero leaks`,
        memoryHook: `User id inside the key or no cache at all. Vary: Authorization for HTTP caches.`,
        hint: `What must every cache key contain for a personalized endpoint?`,
        tags: `caching, security, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample:
          '@Cacheable(value = "feed", key = "#username + \':\' + #page")\nFeedDto feed(String username, int page) { ... }\n// caller passes principal.getName() explicitly — key is self-contained',
      },
    ],
  },
]
