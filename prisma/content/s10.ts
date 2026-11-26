import type { SeedTopic } from './types'

export const s10: SeedTopic[] = [
  {
    name: '10. Microservices & System Design',
    description: 'Spring Cloud, resilience patterns, messaging, saga/outbox, tracing, Docker/CI-CD, and how to answer design questions.',
    color: 'violet',
    icon: 'briefcase',
    order: 10,
    questions: [
      {
        question: `Monolith vs microservices — real tradeoffs and when each is the right call?`,
        answer: `**Monolith** — one deployable + one DB. Simple dev/debug, free transactions. Best for small teams and early products.
**Microservices** — each service deploys and scales alone, but you pay in network failures, eventual consistency and heavy ops (k8s, tracing).

- Split along **business capabilities** (Order, Payment, Inventory)
- ==Start with a modular monolith; extract services only when team size or scaling truly demands it.==`,
        answerHi: `**Monolith** = ek deployable + ek DB. Dev/debug aasaan, transactions muft. Chhoti team aur naye product ke liye best.
**Microservices** = har service apne se deploy/scale hoti hai, par network failures, eventual consistency aur bhaari ops (k8s, tracing) ka bill aata hai.

- Toda to **business capabilities** ke hisaab se todo (Order, Payment, Inventory)
- ==Pehle modular monolith raho; services tab hi todo jab team ya scaling sach mein maange.==`,
        explanation: `### Think of one shop vs a food court

- **Monolith** = one big restaurant. One kitchen, one menu, one owner. The easiest thing to run while you are small.
- **Microservices** = a food court. Many small stalls, each with its own kitchen. Any stall can open, close or renovate without touching the others.
- **Modular monolith** = the smart middle: one restaurant, but strict sections inside — the Order counter never reaches into Payment's drawer.

### What each really is

- **Monolith**: one deployable app (one JAR), usually one database. Transactions across modules are free — same DB.
- **Microservices**: many small apps, each with its own DB, deployed and scaled independently.
- ==The hidden bill: network failures, eventual consistency (copies catch up in the background, so reads can be a beat old), distributed tracing (one id following a request across services), k8s — all become YOUR problems.==

### Side by side

| | Monolith | Microservices |
|---|---|---|
| Deploy | whole app at once | one service at a time |
| Transactions | free (one DB) | hard (sagas needed) |
| Debugging | one stack trace | needs distributed tracing |
| Scaling | scale everything | scale only the hot service |
| Ops cost | low | high (k8s, discovery, observability) |

### When to pick what

- Start with a **modular monolith** — small team, fast releases, simple ops.
- Extract services only when you feel real pain:
  - one team's releases keep getting blocked by another team
  - one part needs wildly different scaling (say, image processing)
- Split along **business capabilities**: Order, Payment, Inventory.

> INTERVIEW: Say this line — "Microservices solve an organizational problem first, a technical one second (Conway's law)."
> Then give the food-court analogy. It lands.`,
        explanationHi: `### Ek dukaan vs food court ki tarah socho

- **Monolith** = ek bada restaurant. Ek kitchen, ek menu, ek malik. Chhote sapne ke liye sabse aasaan.
- **Microservices** = food court. Kai chhote stall, har ek ki apni kitchen. Koi stall band ho ya naya khule — doosron ko farak nahi padta.
- **Modular monolith** = beech ka smart rasta: ek hi restaurant, par andar strict sections — Order counter kabhi Payment ke drawer mein haath nahi dalta.

### Har ek asal mein kya hai

- **Monolith**: ek deployable app (ek JAR), aam taur par ek database. Modules ke beech transaction muft hain — DB ek hi hai.
- **Microservices**: kai chhote apps, har ek ka apna DB, apna deploy, apna scaling.
- ==Chhupa hua bill: network failures, eventual consistency (background mein copies catch up karti hain, isliye reads thodi purani ho sakti hain), distributed tracing (ek id jo request ke saath saari services ghoomti hai), k8s — sab TUMHARI problem ban jaata hai.==

### Side by side

| | Monolith | Microservices |
|---|---|---|
| Deploy | poora app ek saath | ek service ek time |
| Transactions | muft (ek DB) | mushkil (saga chahiye) |
| Debugging | ek stack trace | distributed tracing chahiye |
| Scaling | sab kuch scale | sirf hot service scale |
| Ops cost | kam | zyada (k8s, discovery, monitoring) |

### Kab kya chunein

- Shuru karo **modular monolith** se — chhoti team, fast release, simple ops.
- Services tab hi todo jab sach mein dard ho:
  - ek team ki release doosri team ke kaam pe atak jaaye
  - ek hisse ko bahut alag scaling chahiye ho (jaise image processing)
- Todo to **business capabilities** ke hisaab se: Order, Payment, Inventory.

> INTERVIEW: Yeh line bolo — "Microservices pehle organizational problem solve karte hain, technical doosre number pe (Conway's law)."
> Phir food-court analogy do. Impact padta hai.`,
        diagram: `MONOLITH: one big restaurant
+--------------------------------+
| UI | Order | Payment | Stock   |
|            +--------+          |
|            | ONE DB |          |
+--------------------------------+
  deploy ALL, scale ALL together

MICROSERVICES: food court
+--------+   +---------+  +--------+
| Order  |   | Payment |  | Stock  |
| own DB |   | own DB  |  | own DB |
+--------+   +---------+  +--------+
  deploy alone, scale alone`,
        memoryHook: `Monolith = one house (easy till the family grows). Modular monolith = rooms. Microservices = separate buildings — now the plumbing is your problem.`,
        hint: `What NEW problems appear the day you split into 10 services?`,
        tags: `architecture, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What do service discovery, config server, and API gateway each solve in Spring Cloud?`,
        answer: `Three helpers, three jobs:

- **Service discovery** (Eureka/Consul) — services register ~name → IP~; clients call by name, never hardcoded URLs (in k8s, DNS often replaces Eureka)
- **Config server** — one git-backed home for every service's settings, served per profile
- **API gateway** (Spring Cloud Gateway) — the single entry door: routing, JWT check, rate limits, CORS, TLS

==Gateway = receptionist, Eureka = phonebook, Config = head-office notice board.==`,
        answerHi: `Teen helper, teen kaam:

- **Service discovery** (Eureka/Consul) — services ~name → IP~ register karti hain; clients naam se call karte hain, hardcoded URLs kabhi nahi (k8s mein DNS aksar Eureka ki jagah leta hai)
- **Config server** — har service ki settings ka ek git-backed ghar, profile ke hisaab se milta hai
- **API gateway** (Spring Cloud Gateway) — ek hi entry door: routing, JWT check, rate limits, CORS, TLS

==Gateway = receptionist, Eureka = phonebook, Config = head-office ka notice board.==`,
        explanation: `### Think of a hotel

- **API Gateway** = the receptionist. One front door for every guest. Checks your ID (auth), points you to the right room (routing), stops guests who barge in too often (rate limiting).
- **Eureka** (service discovery) = the staff phone directory. Everyone registers their current extension. Nobody memorises numbers — IPs keep changing in k8s and cloud.
- **Config server** = the head-office notice board. All settings live in one git repo; every service reads its own slice at startup.

### What each one solves

- **Discovery**: services self-register with ~name + IP~; clients look up instances by logical name. A pod restart with a new IP? The registry just updates.
- **Config**: externalized, central, profile-aware (~dev~, ~prod~). Rotate a setting in one place; push changes with Bus + refresh.
- **Gateway**: backends stay pure business logic — no auth boilerplate repeated in every service.

### How a request flows

~~~
client -> Gateway (JWT ok? rate ok?)
       -> route "inventory"
       -> Eureka: inventory = [10.0.1.5, 10.0.2.7]
       -> LoadBalancer picks one -> Inventory service
~~~

### Where it matters

- No discovery → hardcoded URLs break the moment a pod gets a new IP.
- No config server → secrets and URLs scattered across repos, zero audit trail.
- k8s reality: DNS replaces Eureka, ConfigMaps replace the config server, Ingress replaces the gateway. ==Say the classic roles first, then admit the k8s twist — that is the senior move.==

> WARNING: Spring Cloud Gateway is reactive (Netty, WebFlux). Never call blocking code (~RestTemplate~, plain JDBC) inside a gateway filter — it stalls the event loop.`,
        explanationHi: `### Ek hotel ki tarah socho

- **API Gateway** = receptionist. Sab guests ke liye ek hi main darwaza. ID check (auth), sahi room ki taraf ishara (routing), baar-baar ghusne wale ko rokna (rate limiting).
- **Eureka** (service discovery) = staff ka phone directory. Har apna current extension register karta hai. Koi number rattta nahi lagata — k8s aur cloud mein IP badalte rehte hain.
- **Config server** = head office ka notice board. Saari settings ek git repo mein; har service startup par apna hissa padh leti hai.

### Har ek kya solve karta hai

- **Discovery**: services ~name + IP~ ke saath khud register hoti hain; clients logical name se lookup karte hain. Pod restart hua, IP badla? Registry update ho gayi.
- **Config**: externalized, central, profile-aware (~dev~, ~prod~). Ek jagah setting badlo; Bus + refresh se push karo.
- **Gateway**: backends sirf business logic likhein — har service mein auth ka boilerplate repeat nahi hota.

### Request kaise flow karta hai

~~~
client -> Gateway (JWT ok? rate ok?)
       -> route "inventory"
       -> Eureka: inventory = [10.0.1.5, 10.0.2.7]
       -> LoadBalancer ek choose kare -> Inventory
~~~

### Kahan matter karta hai

- Discovery nahi → hardcoded URLs — pod ka IP badla aur sab toot gaya.
- Config server nahi → secrets aur URLs har repo mein bikhre, koi audit nahi.
- k8s reality: DNS Eureka ki jagah, ConfigMaps config server ki jagah, Ingress gateway ki jagah. ==Pehle classic roles bolo, phir k8s twist batao — yahi senior move hai.==

> WARNING: Spring Cloud Gateway reactive hai (Netty, WebFlux). Gateway filter ke andar blocking code (~RestTemplate~, plain JDBC) kabhi mat chalao — event loop atak jaata hai.`,
        diagram: `             client
               |
               v
      +----------------+
      |  API GATEWAY   |  front desk:
      | auth / limits /|  one door for all
      | routing / TLS  |
      +--------+-------+
               | call by NAME
     +---------+---------+
     v         v         v
 +-------+ +-------+ +-------+
 | Order | | Pay   | | Stock |
 +---+---+ +---+---+ +---+---+
     |         |         | register +
     +----> EUREKA <-----+ heartbeat
            phonebook: name -> IP list

 CONFIG SERVER: git -> settings for all`,
        memoryHook: `Discovery = phonebook. Config = central notice board. Gateway = front desk (auth + routing + limits).`,
        hint: `Which component should validate JWTs before traffic even reaches services?`,
        tags: `microservices, spring-cloud`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What are the responsibilities of an API gateway, and what belongs in it vs the service?`,
        answer: `Gateway owns the edge: routing, authentication (WHO — is the JWT valid?), rate limiting, TLS, CORS, edge logging, caching, retry policies.
Service owns the business: authorization (WHAT — may user 42 cancel THIS order?), business validation, transactions.

- ==The gateway authenticates WHO; the service authorizes WHAT.==
- Anti-patterns: business rules in gateway filters, or every service repeating auth itself.`,
        answerHi: `Gateway edge sambhalta hai: routing, authentication (WHO — JWT sahi hai?), rate limiting, TLS, CORS, edge logging, caching, retries.
Service business sambhalti hai: authorization (WHAT — user 42 is order ko cancel kar sakta hai?), business validation, transactions.

- ==Gateway WHO check karta hai; service WHAT check karti hai.==
- Anti-patterns: gateway filters mein business rules, ya har service mein auth repeat karna.`,
        explanation: `### Think of an office building

- The **receptionist** (gateway): checks your badge, points you to the right floor, stops you if you barge in ten times a minute.
- The **department manager** (the service): once you are inside, *she* decides whether you may cancel this particular order.

### Gateway owns vs service owns

| Gateway owns | Service owns |
|---|---|
| routing to services | business validation |
| authentication — WHO (JWT valid?) | authorization — WHAT (is order 99 user 42's?) |
| rate limiting, TLS, CORS | transactions |
| edge logging + metrics | owning its data |

### How the auth split flows

1. Gateway validates the JWT and extracts the user id
2. Forwards the request with header ~X-User-Id: 42~
3. The service checks the business rule: does order 99 belong to user 42?
4. ==The gateway never learns business rules; the service never validates tokens.==

### Anti-patterns to name in the interview

- Business rules inside gateway filters — an untestable mess within a month
- A gateway that does *nothing* — every service repeats auth + rate limiting
- A gateway that does *everything* — one big single point of complexity

> TIP: In Spring Cloud Gateway this lives in ~GlobalFilter~ and ~RouteLocator~; routes load from yml or a Java DSL. Naming the classes earns you extra credit.`,
        explanationHi: `### Ek office building ki tarah socho

- **Receptionist** (gateway): badge check karta hai, sahi floor ki taraf bhejta hai, minute mein das baar ghusne wale ko rok leta hai.
- **Department manager** (service): andar aane ke baad *woh* decide karti hai ki aap is khaas order ko cancel kar sakte ho ya nahi.

### Gateway ka kaam vs service ka kaam

| Gateway ka | Service ka |
|---|---|
| routing | business validation |
| authentication — WHO (JWT sahi hai?) | authorization — WHAT (order 99 user 42 ka hai?) |
| rate limiting, TLS, CORS | transactions |
| edge logging + metrics | apna data own karna |

### Auth split kaise flow karta hai

1. Gateway JWT validate karta hai aur user id nikaalta hai
2. Request aage bhejta hai header ke saath: ~X-User-Id: 42~
3. Service business rule check karti hai: order 99 user 42 ka hai kya?
4. ==Gateway ko business rules kabhi nahi pata chalte; service token validate nahi karti.==

### Interview mein naam lene wale anti-patterns

- Gateway filters mein business rules — mahine bhar mein untestable mess
- Gateway jo *kuch nahi* karta — har service mein auth + rate limiting repeat
- Gateway jo *sab kuch* karta hai — ek bada single point of complexity

> TIP: Spring Cloud Gateway mein yeh ~GlobalFilter~ aur ~RouteLocator~ se hota hai; routes yml ya Java DSL se load hoti hain. Classes ke naam lena extra credit hai.`,
        diagram: `          +--------------------+
 request->|     API GATEWAY    |
          | WHO  : JWT valid?  |
          | HOW MUCH: rate ok? |
          | WHERE: which svc?  |
          +---------+----------+
                    | X-User-Id: 42
                    v
          +--------------------+
          |   ORDER SERVICE    |
          | WHAT: is order #99 |
          | really user 42's?  |
          +--------------------+`,
        memoryHook: `Gateway = who + how much + where. Service = what is allowed for this data.`,
        hint: `Who checks that a user owns the order — the gateway or the order service?`,
        tags: `microservices, architecture`,
        difficulty: `MEDIUM`,
      },
      {
        question: `RestTemplate vs WebClient vs RestClient vs OpenFeign — how should services call each other?`,
        answer: `- **RestTemplate** — legacy, synchronous, maintenance mode. Know it for old code; never start with it
- **WebClient** — reactive (WebFlux), non-blocking, fluent — for reactive stacks or streaming
- **RestClient** (Boot 3.2+, Spring 6.1) — ==the modern synchronous fluent client — the new default for blocking services==
- **OpenFeign** — declarative: write an interface with ~@FeignClient~, get HTTP calls + load balancing for free

Whatever you pick: timeouts, retries with backoff, circuit breaker, DTO contracts.`,
        answerHi: `- **RestTemplate** — purana, synchronous, maintenance mode. Purana code samajhne ke liye jaano; naya shuru mat karo
- **WebClient** — reactive (WebFlux), non-blocking, fluent — reactive stack ya streaming ke liye
- **RestClient** (Boot 3.2+, Spring 6.1) — ==naya synchronous fluent client — blocking services ka naya default==
- **OpenFeign** — declarative: ~@FeignClient~ wala interface likho, HTTP calls + load balancing free mein

Jo bhi chuno: timeouts, backoff retries, circuit breaker, DTO contracts.`,
        explanation: `### Think of four ways to make a call

- **RestTemplate** — the old landline. Still works, but the company has stopped improving it (maintenance mode).
- **WebClient** — the walkie-talkie of reactive apps: non-blocking, perfect when your whole stack is WebFlux or you stream data.
- **RestClient** — the shiny new landline (Boot 3.2+, Spring 6.1): fluent API, still synchronous. ==The new default for normal blocking services.==
- **OpenFeign** — the personal assistant: you write a plain interface, ~@FeignClient~ turns each method into an HTTP call, with load balancing and Eureka integration.

### Side by side

| Client | Style | Pick it when |
|---|---|---|
| RestTemplate | sync, legacy | reading old code only |
| WebClient | reactive, non-blocking | WebFlux stack, streaming |
| RestClient | sync, fluent | new blocking service (Boot 3.2+) |
| OpenFeign | declarative | many service-to-service calls |

### What the interview really wants

Whichever client you choose, the seniors ask about the *boring* parts:

- **Timeouts** — connect + read. Defaults are infinite; one slow service quietly eats your whole thread pool
- **Retries** with backoff — only for idempotent calls
- **Circuit breaker** around every remote call
- **Connection pooling** and DTO contracts (shared client module or OpenAPI-generated clients)

> WARNING: A missing read timeout does not throw an error — it silently hangs threads until your app dies. Always set it.`,
        explanationHi: `### Call karne ke chaar tarike socho

- **RestTemplate** — purana landline. Ab bhi chalta hai, par company ne isse sudharna band kar diya hai (maintenance mode).
- **WebClient** — reactive apps ka walkie-talkie: non-blocking, jab poora stack WebFlux ho ya streaming ho tab perfect.
- **RestClient** — naya chamakta landline (Boot 3.2+, Spring 6.1): fluent API, ab bhi synchronous. ==Normal blocking services ka naya default.==
- **OpenFeign** — personal assistant: aap plain interface likho, ~@FeignClient~ har method ko HTTP call bana deta hai — load balancing aur Eureka integration ke saath.

### Side by side

| Client | Style | Kab chuno |
|---|---|---|
| RestTemplate | sync, legacy | sirf purana code padhte waqt |
| WebClient | reactive, non-blocking | WebFlux stack, streaming |
| RestClient | sync, fluent | naya blocking service (Boot 3.2+) |
| OpenFeign | declarative | kai service-to-service calls |

### Interview mein asli sawaal kya hota hai

Client jo bhi chuno, senior log *boring* cheezein check karte hain:

- **Timeouts** — connect + read. Default infinite hai; ek slow service chupchaap poora thread pool kha jaata hai
- **Retries** backoff ke saath — sirf idempotent calls ke liye
- **Circuit breaker** har remote call ke around
- **Connection pooling** aur DTO contracts (shared client module ya OpenAPI-generated clients)

> WARNING: Missing read timeout error nahi deta — chupchaap threads hang karta hai jab tak app mar nahi jaati. Hamesha set karo.`,
        diagram: `RestTemplate   WebClient    RestClient   OpenFeign
 old landline  walkie-      new landline "my assistant
 (maintenance  talkie:      fluent sync  makes the call"
  mode)        reactive     (Boot 3.2+)  @FeignClient

 for: legacy   reactive     new blocking many inter-
 code only      stacks       services     service calls`,
        memoryHook: `RestTemplate = retired. RestClient = modern sync. WebClient = reactive. Feign = declarative.`,
        hint: `Which Boot 3.2 client replaced RestTemplate for blocking calls?`,
        tags: `microservices, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample: '@Bean\nRestClient inventoryClient(RestClient.Builder b) {\n  return b.baseUrl("http://inventory")\n      .requestInterceptor(authForwardingInterceptor())\n      .build();\n}\nStockDto stock = inventoryClient.get()\n    .uri("/api/stock/{sku}", sku)\n    .retrieve()\n    .body(StockDto.class);',
      },
      {
        question: `Explain the Circuit Breaker pattern and Resilience4j states and configuration.`,
        answer: `A circuit breaker wraps a remote call and **fails fast** when the downstream is sick — so caller threads don't pile up into a cascading failure.

- **CLOSED** → normal; failures counted in a sliding window (e.g. 50% of last 100 calls)
- **OPEN** → ==fail fast==, zero network calls; the fallback answers
- **HALF-OPEN** → trial calls after ~waitDuration~; pass → CLOSED, fail → OPEN

Resilience4j: ~@CircuitBreaker~ + ~@Retry~ + ~TimeLimiter~ + ~Bulkhead~ + ~RateLimiter~. Fallback = honest degraded data.`,
        answerHi: `Circuit breaker remote call ko wrap karta hai aur downstream beemar ho to **fail fast** karta hai — taaki caller ke threads jama hokar cascading failure na banayein.

- **CLOSED** → normal; sliding window mein failures gine jaate hain (jaise last 100 mein 50%)
- **OPEN** → ==fail fast==, network ka zero call; fallback jawab deta hai
- **HALF-OPEN** → ~waitDuration~ ke baad trial calls; pass → CLOSED, fail → OPEN

Resilience4j: ~@CircuitBreaker~ + ~@Retry~ + ~TimeLimiter~ + ~Bulkhead~ + ~RateLimiter~. Fallback = iimandaar degraded data.`,
        explanation: `### Think of the fuse box at home

Wiring problem → the MCB **trips instantly**. It does not keep pushing current into a short circuit and burn the house down. You fix the fault, flip it back, power returns. ==A circuit breaker is that fuse, but for service calls.==

### Why failing fast saves the platform

- A slow downstream makes every caller *wait*
- Waiting threads pile up → the caller itself goes slow
- Slowness spreads service to service: a **cascading failure**
- Failing fast frees caller threads → the blast radius stays tiny

### The three states

| State | Meaning | What happens |
|---|---|---|
| CLOSED | healthy / normal | calls flow; failures counted in a sliding window |
| OPEN | tripped | every call fails fast with ~CallNotPermittedException~ — zero network |
| HALF-OPEN | probing | a few trial calls; all pass → CLOSED, any fail → OPEN |

### Resilience4j in practice

- ~@CircuitBreaker(name = "inventory", fallbackMethod = "stockFallback")~
- Stack it: ~@Retry~ for transient blips, ~TimeLimiter~ to cap hangs, ~Bulkhead~ to limit concurrency, ~RateLimiter~ for floods
- Decorator order matters: ~Retry(Breaker(TimeLimiter(Bulkhead(method))))~
- Breaker state is exported via **Micrometer** → alert the moment something goes OPEN

> WARNING: A fallback must be an *honest* degraded answer — cached data, defaults, "try again later".
> Never swallow a failed payment as "payment ok".`,
        explanationHi: `### Ghar ka fuse box socho

Wiring mein problem → MCB **turant trip** hota hai. Short circuit mein current detaata rehkar ghar jala deta, par MCB bacha leta hai. Fault theek karo, switch wapas chadhao, light aa gayi. ==Circuit breaker service calls ke liye wahi fuse hai.==

### Fail fast platform ko kaise bachata hai

- Slow downstream har caller ko *wait* karata hai
- Wait karte threads jama hote jaate hain → caller khud slow ho jaata hai
- Yeh slowness service se service failti hai: **cascading failure**
- Fail fast se caller ke threads free rehte hain → nuksan chhota rehta hai

### Teen states

| State | Matlab | Kya hota hai |
|---|---|---|
| CLOSED | healthy / normal | calls jaati hain; sliding window mein failures gine jaate hain |
| OPEN | trip ho gaya | har call ~CallNotPermittedException~ se fail fast — network ka zero use |
| HALF-OPEN | check kar raha hai | kuch trial calls; sab pass → CLOSED, koi fail → OPEN |

### Resilience4j in practice

- ~@CircuitBreaker(name = "inventory", fallbackMethod = "stockFallback")~
- Stack karo: ~@Retry~ transient blips ke liye, ~TimeLimiter~ hang rokne, ~Bulkhead~ concurrency limit, ~RateLimiter~ flood ke liye
- Decorator ka order matter karta hai: ~Retry(Breaker(TimeLimiter(Bulkhead(method))))~
- Breaker state **Micrometer** se metrics mein jaati hai → OPEN hote hi alert

> WARNING: Fallback *imandaar* degraded answer hona chahiye — cache, default, "baad mein try karo".
> Payment fail ho raha hai use "payment ok" bolke swallow karna paap hai.`,
        diagram: `          failure rate > threshold
   CLOSED =========================> OPEN
   calls flow                       fail fast,
      ^                             zero network calls
      |  trials pass                |
      |                             | waitDuration
      |                             | (e.g. 30s) over
      +-------- HALF-OPEN <---------+
              limited trial calls
              a trial fails -> OPEN again`,
        memoryHook: `Closed → Open (fail fast) → Half-open (probe). Fallback = honest degraded mode, never a fake OK.`,
        hint: `Why does failing fast protect the whole platform?`,
        tags: `microservices, resilience, frequently-asked`,
        difficulty: `HARD`,
        codeExample: '@CircuitBreaker(name = "inventory", fallbackMethod = "fallback")\n@Retry(name = "inventory")\n@TimeLimiter(name = "inventory")\npublic CompletableFuture<Stock> check(String sku) { ... }\n\npublic CompletableFuture<Stock> fallback(String sku, Throwable t) {\n  return CompletableFuture.completedFuture(Stock.unknown(sku));\n}',
      },
      {
        question: `What is the outbox pattern, and why is calling Kafka inside a @Transactional method wrong?`,
        answer: `Kafka inside a @Transactional method is two systems in one method — the DB commit and the broker send can never be atomic:

- commit fails *after* the send → consumers saw a **phantom event**
- crash *between* commit and send → the event is **lost forever**

**Outbox fix**: write the event to an ~outbox~ table in the SAME transaction, then a relay (a ~@Scheduled~ poller or Debezium CDC) publishes it. ==The event lives or dies with the business row.== At-least-once delivery → consumers dedupe.`,
        answerHi: `@Transactional ke andar Kafka matlab ek method mein do systems — DB commit aur broker send kabhi atomic nahi ho sakte:

- send ke *baad* commit fail → consumers ne **phantom event** dekha
- commit aur send ke *beech* crash → event **hamesha ke liye lost**

**Outbox fix**: SAME transaction mein event ko ~outbox~ table mein likho, phir ek relay (~@Scheduled~ poller ya Debezium CDC) publish karta hai. ==Event business row ke saath jeeta ya marta hai.== At-least-once delivery → consumers dedupe karte hain.`,
        explanation: `### Think of one envelope, one postbox

You write the guest's name in your diary **and** drop the card in the postbox — in one visit. You never write the name, go home, and say "I'll post it later". You might forget. ==The outbox pattern is that one visit.==

### Why Kafka inside @Transactional is wrong

~~~
@Transactional {
  1. INSERT order
  2. kafkaTemplate.send(orderEvent)   // danger
}
~~~

- Commit **fails after** the send → consumers saw a **phantom event** that never happened
- App **crashes between** commit and send → the event is **lost forever**
- The DB and the broker are two different systems — no atomicity between them, whatever the method says

### The outbox fix

1. In the SAME transaction: save the order + INSERT a row into an ~outbox~ table — atomic, both live or both die
2. A **relay** publishes outbox rows to Kafka:
   - simple: a ~@Scheduled~ poller selects unsent rows
   - pro: **Debezium** (CDC) tails the database's write-ahead log — no polling load, near-real-time
3. Delivery becomes **at-least-once** (the same event may arrive more than once) → consumers must be idempotent, dedup by event id
4. Mark or delete the outbox row once publish is confirmed

### Where it matters

- This is *the* answer to "how do services reliably react to another service's data changes?"
- Combine with idempotency keys and per-key ordering (partition by aggregate id)
- Never promise global ordering — only per-key

> INTERVIEW: Draw the two-system problem first (DB + broker), then show the outbox table as the bridge.
> The moment you say "same transaction", the interviewer nods.`,
        explanationHi: `### Ek lifafa, ek postbox socho

Guest ka naam diary mein likho **aur** card postbox mein daalo — ek hi visit mein. Naam likhkar ghar jao aur bolo "baad mein post kar dunga" — kabhi nahi. Bhool jaoge. ==Outbox pattern wahi ek visit hai.==

### @Transactional ke andar Kafka galat kyun hai

~~~
@Transactional {
  1. INSERT order
  2. kafkaTemplate.send(orderEvent)   // khatra
}
~~~

- Send ke **baad** commit fail → consumers ne aisa **phantom event** dekha jo hua hi nahi
- Commit aur send ke **beech** crash → event **hamesha ke liye lost**
- DB aur broker do alag systems hain — unke beech atomicity nahi hoti, method kuch bhi bole

### Outbox ka fix

1. SAME transaction mein: order save karo + ~outbox~ table mein ek row INSERT karo — atomic, dono jeeyenge ya dono marenge
2. Ek **relay** outbox rows Kafka par publish karta hai:
   - simple: ~@Scheduled~ poller unsent rows uthata hai
   - pro: **Debezium** (CDC) database ka write-ahead log taail karta hai — no polling load, near-real-time
3. Delivery **at-least-once** ho jaati hai (ek hi event ek se zyada baar aa sakta hai) → consumers idempotent hon, event id se dedupe karein
4. Publish confirm hone par outbox row mark/delete karo

### Kahan matter karta hai

- "Services doosri service ke data changes par reliably kaise react karti hain?" — iska *the* answer yahi hai
- Idempotency keys aur per-key ordering ke saath jodo (aggregate id se partition)
- Global ordering ka vaada kabhi mat karo — sirf per-key

> INTERVIEW: Pehle do-system wali problem banao (DB + broker), phir outbox table ko bridge dikhao.
> "Same transaction" bolte hi interviewer nod karta hai.`,
        diagram: `@Transactional  (ONE commit = atomic)
   INSERT order
   INSERT outbox_row
        |
        v
  RELAY: @Scheduled poller
         or Debezium CDC (tails the WAL)
        |
        v  publish
   Kafka topic -----------> consumers
                             dedupe by event id
                             (at-least-once)`,
        memoryHook: `The event rides in the same transaction (outbox row). Relay publishes. Consumer dedupes.`,
        hint: `What table guarantees the event lives or dies with the business row?`,
        tags: `microservices, messaging, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `When do you choose messaging (Kafka/RabbitMQ) over synchronous REST between services?`,
        answer: `Pick **messaging** when the caller does NOT need the answer in its own response:

- fire-and-forget (order placed → send email), load spikes to absorb, one fact with many consumers, producer must survive consumer downtime
- **Temporal decoupling**: the queue waits, nobody blocks

Keep **REST** when you need the answer *now* (stock check before accepting the order). ==Never casual request-response over messaging== — correlation complexity, worth it only for long-running jobs.`,
        answerHi: `**Messaging** chuno jab caller ko jawab apne response mein zaroori nahi:

- fire-and-forget (order placed → email bhejo), load spikes ko absorb karna, ek fact kai consumers ke liye, consumer down ho to bhi producer zinda rahe
- **Temporal decoupling**: queue intezaar karti hai, koi block nahi hota

**REST** rakho jab jawab *abhi* chahiye (order accept karne se pehle stock check). ==Messaging par casual request-response kabhi nahi== — correlation complexity, sirf long-running jobs ke liye worth hai.`,
        explanation: `### Think of a phone call vs a WhatsApp message

- **Phone call (REST)**: you need the answer *now* — "is this item in stock?" You hold the line till they reply.
- **WhatsApp message (messaging)**: send it and relax — "order placed, please send the email." They read it whenever; you are free.

### Which one, when

| Situation | Pick |
|---|---|
| answer needed in THIS response (stock check) | REST |
| fire-and-forget (email, invoice, analytics) | messaging |
| consumer may be down; producer must survive | messaging (queue waits) |
| one fact, many consumers | messaging (broadcast) |
| load spikes to absorb | messaging (queue = buffer) |

### What async costs you

- No single stack trace any more — you need **correlation ids**
- Read models become **eventually consistent**
- Poison messages need a **DLQ** (dead letter queue)
- Request-response *over* messaging adds correlation complexity — ==only worth it for long-running jobs== (video render, report generation)

### Where it matters

- "Place order" stays synchronous — the customer needs the confirmation in the response
- "Send confirmation email" goes async — nobody waits for the email before clicking Buy
- Spring side: ~@KafkaListener~ / ~@RabbitListener~, retry with backoff via container config, DLQ for poison messages

> TIP: In the interview, name one sync flow and one async flow from your own project — and why each is what it is. Specifics beat theory.`,
        explanationHi: `### Phone call vs WhatsApp message socho

- **Phone call (REST)**: jawab *abhi* chahiye — "yeh item stock mein hai?" Line pakde baithe ho jab tak reply na aaye.
- **WhatsApp message (messaging)**: bhejo aur aaram karo — "order place ho gaya, email bhej dena." Wo jab chahein padhein; aap free ho.

### Kaunsi situation mein kya

| Situation | Chuno |
|---|---|
| jawab IS response mein chahiye (stock check) | REST |
| fire-and-forget (email, invoice, analytics) | messaging |
| consumer down ho sakta hai; producer zinda rahe | messaging (queue wait karegi) |
| ek fact, kai consumers | messaging (broadcast) |
| load spikes ko absorb karna | messaging (queue = buffer) |

### Async ka kya daam hai

- Ab koi ek stack trace nahi milta — **correlation ids** chahiye
- Read models **eventually consistent** ho jaate hain
- Poison messages ke liye **DLQ** (dead letter queue) chahiye
- Messaging par *request-response* correlation complexity laata hai — ==sirf long-running jobs ke liye worth hai== (video render, report generation)

### Kahan matter karta hai

- "Place order" synchronous rehta hai — customer ko confirmation response mein chahiye
- "Confirmation email" async jaata hai — koi Buy dabane se pehle email ka intezaar nahi karta
- Spring side: ~@KafkaListener~ / ~@RabbitListener~, container config se backoff retry, poison messages ke liye DLQ

> TIP: Interview mein apne project ka ek sync flow aur ek async flow ka naam lo — aur kyun aisa hai. Specifics theory se bhaari hote hain.`,
        diagram: `Does the caller need the answer NOW?
      |                  |
     YES                 NO
      v                  v
    REST          many consumers? spikes?
  (hold the line)  consumer may be down?
                        |         |
                       NO        YES
                        v         v
                   keep REST   MESSAGING
                               (queue absorbs
                                and decouples)`,
        memoryHook: `Answer needed now? REST. Not needed now? Message. Never casual request-response over messaging.`,
        hint: `Why is "place order" synchronous but "send confirmation email" asynchronous?`,
        tags: `microservices, messaging, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `Kafka fundamentals — topics, partitions, consumer groups, ordering, delivery semantics.`,
        answer: `- **Topic** = a named log, split into **partitions** — each an ordered, append-only log with offsets
- ==Ordering is guaranteed ONLY within a partition.== Publish with a **key** (orderId) so related events land on one partition
- **Consumer group** = load-balanced readers; one partition is owned by exactly one consumer per group (parallelism = partition count)
- Delivery: **at-least-once** by default (commit after processing) → idempotent consumers; exactly-once only Kafka-to-Kafka via transactions
- Retention is time/size-based — new consumers replay by seeking`,
        answerHi: `- **Topic** = ek named log, **partitions** mein bata hua — har ek ordered, append-only log with offsets
- ==Ordering SIRF ek partition ke andar guaranteed hai.== **Key** (orderId) ke saath publish karo taaki related events ek partition par aayein
- **Consumer group** = load-balanced readers; group mein ek partition ke exactly ek hi consumer hote hain (parallelism = partition count)
- Delivery: default **at-least-once** (process ke baad commit) → idempotent consumers; exactly-once sirf Kafka-to-Kafka transactions se
- Retention time/size par hoti hai — naye consumers seek karke replay karte hain`,
        explanation: `### Think of notebooks on a shelf

- **Topic** = the shelf. **Partition** = separate notebooks on that shelf. **Offset** = page numbers — each notebook is an ordered, append-only diary.
- A **consumer group** = a reading team where each member owns different notebooks. Nobody reads the same notebook twice.

### The four ideas

| Term | Meaning | Rule to remember |
|---|---|---|
| topic | a named log | split into partitions |
| partition | ordered append-only log | ==ordering ONLY inside one partition== |
| key | e.g. orderId | same key → same partition → order preserved |
| consumer group | load-balanced readers | 1 partition → exactly 1 consumer per group |

### Why ordering breaks (interview classic)

- Publish without a key → Kafka round-robins across partitions
- Order-A events land in partitions 0 and 2 → two consumers read them in parallel
- ==Fix: publish with the order id as key== → same partition, strict order

### Rebalancing and semantics

- Members join/leave → **rebalance**; consumption pauses briefly (static membership + cooperative sticky reduce the pain)
- **At-least-once** (default): commit the offset *after* processing → duplicates possible → be idempotent
- **Exactly-once**: transactions + idempotent producer (Kafka 0.11+) — but only between Kafka apps
- Retention is **time/size-based**, not consumption-based — that is why replay is possible

> INTERVIEW: "My events arrive out of order — why?" Answer in four words: multiple partitions, no key.
> Then give the fix.`,
        explanationHi: `### Shelf par rakhi notebooks socho

- **Topic** = shelf. **Partition** = us shelf ki alag notebooks. **Offset** = page numbers — har notebook ordered, append-only diary hai.
- **Consumer group** = padhne wali team jisme har member ki apni notebook hai. Koi ek notebook do log nahi padhte.

### Chaar ideas

| Term | Matlab | Yaad rakhne wala rule |
|---|---|---|
| topic | ek named log | partitions mein bata hota hai |
| partition | ordered append-only log | ==ordering SIRF ek partition ke andar== |
| key | jaise orderId | same key → same partition → order safe |
| consumer group | load-balanced readers | 1 partition → group mein 1 hi consumer |

### Ordering toot-ta kyun hai (interview classic)

- Bina key ke publish → Kafka partitions par round-robin maar deta hai
- Order-A ke events partition 0 aur 2 mein gire → do consumers parallel mein padh rahe hain
- ==Fix: order id ko key bana ke publish karo== → same partition, strict order

### Rebalancing aur semantics

- Member aata/jaata hai → **rebalance**; consumption thodi rukti hai (static membership + cooperative sticky se kam hota hai)
- **At-least-once** (default): offset *process karne ke baad* commit → duplicates aa sakte hain → idempotent bano
- **Exactly-once**: transactions + idempotent producer (Kafka 0.11+) — par sirf Kafka-to-Kafka
- Retention **time/size** par hoti hai, consumption par nahi — isiliye replay possible hai

> INTERVIEW: "Mere events out of order aate hain — kyun?" Chaar shabdon mein: multiple partitions, no key.
> Phir fix batao.`,
        diagram: `TOPIC "orders"  (a shelf of notebooks)
 partition 0: [A1][A2][A3]  <- key=orderA
 partition 1: [B1][B2][B3]  <- key=orderB

CONSUMER GROUP "billing"  (a reading team)
 consumer-1 reads partition 0
 consumer-2 reads partition 1
 rule: 1 partition -> 1 consumer per group`,
        memoryHook: `Order lives per partition. Key = same order, same partition. Group = one partition, one consumer. Idempotency = safety net.`,
        hint: `What breaks when the same orderId is published without a key?`,
        tags: `microservices, kafka, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `RabbitMQ vs Kafka — architecture and use-case differences.`,
        answer: `**RabbitMQ** = a message broker — smart routing via exchanges (direct/topic/fanout/headers), consumers ACK and the message is deleted. For commands and routing-heavy jobs.
**Kafka** = a distributed log — ==messages retained for days/weeks, consumers own offsets, replay anytime.== For event streams and audit trails.

- Rabbit: "do this job" — work queues, request/reply, complex routing
- Kafka: "this happened" — event streaming, event sourcing, CDC, replayable audit
- Both need idempotent consumers; DLQ styles differ (DLX exchange vs dead-letter topic)`,
        answerHi: `**RabbitMQ** = message broker — exchanges se smart routing (direct/topic/fanout/headers), consumer ACK karta hai aur message delete ho jaata hai. Commands aur routing-heavy jobs ke liye.
**Kafka** = distributed log — ==messages dinon/hafton tak retained, consumers ke paas offsets, kabhi bhi replay.== Event streams aur audit trails ke liye.

- Rabbit: "yeh kaam karo" — work queues, request/reply, complex routing
- Kafka: "yeh ho gaya" — event streaming, event sourcing, CDC, replayable audit
- Dono ko idempotent consumers chahiye; DLQ ka style alag hai (DLX exchange vs dead-letter topic)`,
        explanation: `### Think of the post office vs a CCTV recording

- **RabbitMQ** = the post office. The letter is routed cleverly, delivered, signed (ACK) — and *gone*. Great at routing, no memory of the past.
- **Kafka** = the CCTV recording. Everything is recorded and kept for 7 days. A brand-new guard can still watch last week's tape. ==That is replay.==

### Side by side

| | RabbitMQ | Kafka |
|---|---|---|
| Model | smart broker, queues | distributed log |
| After consume | message deleted | retained (days/weeks) |
| Who tracks position | the broker | consumer owns offsets |
| Replay | no | ==yes — seek to any offset== |
| Throughput | good | very high (batching, sequential disk IO) |
| Best for | commands, complex routing | events, streams, CDC, audit |

### How each routes

~~~
RabbitMQ: producer -> [exchange]
            direct/topic/fanout -> queue -> consumer ACKs
Kafka:    producer -> topic [p0 p1 p2]
            group members each own partitions
~~~

### Rule of thumb

- RabbitMQ for **commands** — "do this job": work queues, RPC-ish request/reply, complex routing rules, per-message TTL/priority
- Kafka for **events** — "this happened, whoever cares can replay": event streaming, event sourcing, CDC pipelines, audit trails
- Both need **idempotent consumers**; DLQ strategies differ (Rabbit DLX exchange vs Kafka dead-letter topic)

> INTERVIEW: "Which one lets a NEW consumer read last week's messages?" — Kafka, because retention is time-based, not consumption-based.
> One line, full marks.`,
        explanationHi: `### Post office vs CCTV recording socho

- **RabbitMQ** = post office. Letter smartly route hota hai, deliver hota hai, sign (ACK) hota hai — aur *gayab*. Routing zabardast, past ki yaaddasht zero.
- **Kafka** = CCTV recording. Sab kuch record hota hai, 7 din rakha jaata hai. Naya guard bhi pichhle hafte ki tape dekh sakta hai. ==Wahi replay hai.==

### Side by side

| | RabbitMQ | Kafka |
|---|---|---|
| Model | smart broker, queues | distributed log |
| Consume ke baad | message delete | retained (din/hafte) |
| Position kaun track kare | broker | consumer ke paas offsets |
| Replay | nahi | ==haan — kisi bhi offset par seek== |
| Throughput | good | bahut high (batching, sequential disk IO) |
| Best for | commands, complex routing | events, streams, CDC, audit |

### Routing kaise hoti hai

~~~
RabbitMQ: producer -> [exchange]
            direct/topic/fanout -> queue -> consumer ACK
Kafka:    producer -> topic [p0 p1 p2]
            group members apne-2 partitions padhte hain
~~~

### Rule of thumb

- RabbitMQ **commands** ke liye — "yeh kaam karo": work queues, RPC-ish request/reply, complex routing rules, per-message TTL/priority
- Kafka **events** ke liye — "yeh hua hai, jise interest hai replay kare": event streaming, event sourcing, CDC pipelines, audit trails
- Dono ko **idempotent consumers** chahiye; DLQ strategies alag hain (Rabbit DLX exchange vs Kafka dead-letter topic)

> INTERVIEW: "Naya consumer pichhle hafte ke messages kaise padhega?" — Kafka se, kyunki retention time-based hai, consumption-based nahi.
> Ek line, full marks.`,
        diagram: `RabbitMQ: post office (deliver & DELETE)
 producer -> [exchange] -> queue -> consumer
             direct/topic/fanout    ACKs, msg gone

Kafka: CCTV recording (keep the LOG)
 producer -> topic [p0|p1|p2]  kept 7 days
 consumer-1 reads at offset 5
 NEW consumer reads at offset 0 = REPLAY`,
        memoryHook: `Rabbit = post office (deliver and gone). Kafka = CCTV recording (rewind anytime).`,
        hint: `Which one lets a NEW consumer read last week's messages?`,
        tags: `microservices, messaging`,
        difficulty: `MEDIUM`,
      },
      {
        question: `Explain the Saga pattern — choreography vs orchestration, with a real order-payment-inventory example.`,
        answer: `A **saga** = a sequence of LOCAL transactions across services, each with a **compensating action** (refund, release, cancel) for rollback — no distributed ACID.

- **Choreography**: services react to each other's events — loosely coupled, but the flow logic is scattered
- **Orchestration**: one orchestrator commands each step and handles failure centrally — clear, but a coordination point
- ==Inventory fails → Payment refunds → Order cancels== — compensations undo in reverse
- Compensations must be idempotent and retry-safe`,
        answerHi: `**Saga** = services ke across LOCAL transactions ka sequence, har ek ka apna **compensating action** (refund, release, cancel) rollback ke liye — koi distributed ACID nahi.

- **Choreography**: services ek doosre ke events par react karti hain — loose coupling, par flow logic bikhri hui
- **Orchestration**: ek orchestrator har step command karta hai aur failure centrally sambhalta hai — saaf, par coordination point
- ==Inventory fail → Payment refund → Order cancel== — compensations ulte order mein chalti hain
- Compensations idempotent aur retry-safe honi chahiye`,
        explanation: `### Think of planning a wedding

You book the **hall**, then the **caterer**, then the **photographer** — three vendors, three separate payments. If the caterer cancels, you don't leave the hall booked. You cancel the hall and the photographer to get back to zero. ==A saga is exactly this: local steps plus undo steps.==

### What a saga is

- A sequence of **local transactions**, one per service — there is NO giant distributed ACID transaction (that is a distributed anti-pattern)
- Each step has a **compensating action** for rollback: refund, release stock, cancel order
- Compensations must be **idempotent** and retry-safe — a refund may itself need retries on failure

### Choreography vs orchestration

| | Choreography | Orchestration |
|---|---|---|
| style | services react to each other's events | one orchestrator commands each step |
| analogy | gossip chain — each tells the next | conductor with the full score |
| visibility | flow logic scattered everywhere | whole flow in one place |
| failure handling | each service compensates on events | orchestrator handles it centrally |
| best for | 2-3 stable steps | many steps, branches, timeouts |

### The failure story (tell this in interviews)

~~~
happy:   Order -> Payment -> Inventory -> Ship
           ok       ok          ok

failure: Order -> Payment -> Inventory
           created  debited     FAILS
                        | InventoryFailed event
   cancel <- refund <---+
   (compensations undo in REVERSE order)
~~~

> INTERVIEW: Answer with the failure example, not pattern names — interviewers want *compensation thinking*.
> Orchestration tools to name: Temporal, Camunda, or a state machine persisted in your DB.`,
        explanationHi: `### Shaadi ka plan socho

Pehle **hall** book karo, phir **caterer**, phir **photographer** — teen vendors, teen alag payments. Caterer cancel kar de to hall booked nahi chhodte. Hall aur photographer bhi cancel karo — zero par wapas. ==Saga exactly yahi hai: local steps + undo steps.==

### Saga kya hai

- **Local transactions** ka sequence, har service ka apna — koi bada distributed ACID transaction NAHI hota (wo distributed anti-pattern hai)
- Har step ka **compensating action** rollback ke liye: refund, stock release, order cancel
- Compensations **idempotent** aur retry-safe honi chahiye — refund ko bhi retry lag sakta hai

### Choreography vs orchestration

| | Choreography | Orchestration |
|---|---|---|
| style | services ek doosre ke events par react karti hain | ek orchestrator har step command karta hai |
| analogy | gossip chain — ek doosre ko batana | conductor jiske paas poora score hai |
| visibility | flow logic har jagah bikhri | poora flow ek jagah |
| failure handling | har service event par compensate karti hai | orchestrator centrally sambhalta hai |
| best for | 2-3 stable steps | kai steps, branches, timeouts |

### Failure ki kahani (interview mein yeh sunao)

~~~
happy:   Order -> Payment -> Inventory -> Ship
           ok       ok          ok

failure: Order -> Payment -> Inventory
           created  debited     FAIL
                        | InventoryFailed event
   cancel <- refund <---+
   (compensations ULTE order mein chalti hain)
~~~

> INTERVIEW: Pattern ke naam se nahi, failure example se jawab do — interviewer ko *compensation thinking* chahiye.
> Orchestration tools: Temporal, Camunda, ya DB mein persisted state machine.`,
        diagram: `happy path
 Order --> Payment --> Inventory --> Ship
 created    debited      reserved

failure = reverse gear
 Order --> Payment --> Inventory
                        FAILS x
                        | InventoryFailed
   cancel <-- refund <--+
   (compensations undo in REVERSE order)`,
        memoryHook: `Saga = local commits + undo steps. Choreography = events whisper to each other. Orchestration = conductor with the score.`,
        hint: `Payment succeeded but inventory failed — what exactly happens next?`,
        tags: `microservices, distributed, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `What is database-per-service, and how do you query data owned by another service?`,
        answer: `Each service owns its schema exclusively — ==no direct SQL into another service's DB== (it couples releases, schemas and failure domains).

To read foreign data:

- **API call** — fresh, small data ("is this order real?")
- **Local read model** — consume their events, keep your own replica table (fast reads, eventually consistent)
- **CQRS projections** — separate write model + read views
- **API composition / BFF** — gateway stitches multi-service views; reporting streams to a warehouse, never live cross-queries`,
        answerHi: `Har service apna schema exclusively own karti hai — ==doosri service ke DB mein direct SQL kabhi nahi== (releases, schemas aur failure domains couple ho jaate hain).

Foreign data padhne ke tarike:

- **API call** — fresh, chhota data ("yeh order asli hai?")
- **Local read model** — unke events consume karo, apni replica table rakho (fast reads, eventually consistent)
- **CQRS projections** — alag write model + read views
- **API composition / BFF** — gateway multi-service views stitch karta hai; reporting warehouse par stream hoti hai, live cross-queries kabhi nahi`,
        explanation: `### Think of shopkeepers in a market

Every shopkeeper keeps **their own ledger**. Nobody reaches into another shop's till to "just check something" — if that shop reorganises its till tomorrow, your hand gets stuck. Need their prices? Ask them — or pin their **published price list** on your own board.

### The rule

- Each service owns its schema **exclusively**
- ==No direct SQL into another service's DB== — it couples releases, schemas and failure domains in one silent move
- If their tables change, you should never even notice

### Four legit ways to read foreign data

| You need | Use |
|---|---|
| fresh, small data ("is this order real?") | API call |
| fast, frequent reads | local read model (their events → your replica table) |
| complex multi-service views | API composition / BFF |
| reports and analytics | stream to a warehouse — no live queries |

### Where it matters

- "How do you join orders with customers now?" → ==read model or BFF — never a cross-DB join==
- The Order service keeps a ~customer_name~ snapshot built from Customer events — fast local reads, eventually consistent
- Run reconciliation jobs to catch drift between the source and your replica

> WARNING: The day one service SELECTs from another's DB, you have built a distributed monolith — all of the pain, none of the freedom.`,
        explanationHi: `### Market ke dukaandaar socho

Har dukaandaar ka **apna khata** hai. Koi doosre ke cash box mein "bas check karne" ke liye haath nahi dalta — kal wo doosri dukaan apna box arrange karegi to tumhara haath phas jayega. Unke prices chahiye? Unse poocho — ya unki **published price list** apne board par chipka lo.

### Rule

- Har service apna schema **exclusive** tarike se own karti hai
- ==Doosri service ke DB mein direct SQL kabhi nahi== — ek chupke se move mein releases, schemas aur failure domains couple ho jaate hain
- Unke tables badlen to tumhe pata bhi nahi chalna chahiye

### Foreign data padhne ke chaar iimandaar tarike

| Tumhe chahiye | Use karo |
|---|---|
| fresh, chhota data ("order asli hai?") | API call |
| fast, baar-baar reads | local read model (unke events → tumhari replica table) |
| complex multi-service views | API composition / BFF |
| reports aur analytics | warehouse par stream karo — live queries nahi |

### Kahan matter karta hai

- "Ab orders ko customers ke saath join kaise karoge?" → ==read model ya BFF — cross-DB join kabhi nahi==
- Order service Customer events se ~customer_name~ snapshot rakhti hai — fast local reads, eventually consistent
- Drift pakadne ke liye reconciliation jobs chalao — source vs replica

> WARNING: Jis din ek service doosri ke DB se SELECT karti hai, tumne distributed monolith bana liya — saara dard, zero azaadi.`,
        diagram: `Customer service (owns customers table)
      | publishes CustomerUpdated events
      v
    Kafka
      v
Order service consumes and keeps a copy:
  order_db.customer_snapshot   (read model)

JOIN locally: orders x customer_snapshot
(never SELECT from customer_db directly!)`,
        memoryHook: `Own your schema. Need foreign data? Subscribe and keep your own snapshot. Joins = read models, not cross-DB SQL.`,
        hint: `Why is SELECT from another service's database considered a production bug?`,
        tags: `microservices, architecture, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `How does distributed tracing work — trace, span, propagation headers?`,
        answer: `- **Trace** = the whole journey of one request across services; **span** = one unit of work inside it (HTTP handler, DB query, Kafka send)
- Spans record start/end, tags (~http.status~) and parent ids → a tree you view in Jaeger/Zipkin/Tempo
- Context travels in the **W3C** ~traceparent~ header (Boot 3 default): each service extracts it, adds child spans, injects it onward — even into Kafka headers
- ==traceId lands in your logs (MDC)== — grep one id, see the whole story
- Sampling controls cost: 100% dev, 1-10% prod, keep the errors`,
        answerHi: `- **Trace** = ek request ka poora safar services ke across; **span** = uska ek unit kaam (HTTP handler, DB query, Kafka send)
- Spans start/end, tags (~http.status~) aur parent ids record karte hain → ek tree jo Jaeger/Zipkin/Tempo mein dikhta hai
- Context **W3C** ~traceparent~ header mein travel karta hai (Boot 3 default): har service extract karti hai, child spans banati hai, aage inject karti hai — Kafka headers mein bhi
- ==traceId logs mein aata hai (MDC)== — ek baar grep, poori kahani
- Sampling cost control karti hai: dev mein 100%, prod mein 1-10%, errors miss na ho`,
        explanation: `### Think of a courier tracking number

One parcel, one **tracking number** (the trace). Every scan at every hub — picked up, reached the city, out for delivery — is a **span**: where, when, how long. At the end you see the whole journey on one timeline, even though a dozen hubs touched your parcel.

### Trace, span, propagation

- **Trace** — the journey of one request across all services
- **Span** — one unit of work: an HTTP handler, a DB query, a Kafka send. It records start/end, tags like ~http.status~, and its **parent span id**
- Spans nest into a tree → visualised in **Jaeger / Zipkin / Tempo**

### How the baton travels

~~~
GET /orders
 gateway     starts trace abc123, adds header:
             traceparent: 00-abc123-<spanId>-01
 order svc   extracts -> child span "handle"
             injects header -> calls payment
 payment svc extracts -> its own child span
~~~

- W3C ~traceparent~ / ~tracestate~ are the Boot 3 + Micrometer Tracing defaults (older systems: B3 headers)
- ==The traceId lands in your logs via MDC — grep once, see every service's log line==
- Context even travels through Kafka headers

### Sampling and the classic gotcha

- Sampling controls cost: 100% in dev, 1-10% in prod; tail-based sampling keeps 100% of errors
- Missing trace segments? Some library is not propagating context — async executors and raw HTTP clients are the usual suspects
- Fix: wrap the executor or use the context-propagation library

> TIP: Boot 3 recipe: ~micrometer-tracing-bridge-otel~ + a Zipkin reporter. The traceId-in-logs tie-in is your debugging superpower — say that line.`,
        explanationHi: `### Courier tracking number socho

Ek parcel, ek **tracking number** (trace). Har hub par scan — pickup hua, city pahuncha, delivery ke liye nikla — ek **span** hai: kahan, kab, kitni der. End mein poora safar ek timeline par, chahe dozen hubs ne parcel chhua ho.

### Trace, span, propagation

- **Trace** — ek request ka safar saari services ke across
- **Span** — ek unit kaam: HTTP handler, DB query, Kafka send. Start/end, tags jaise ~http.status~, aur apna **parent span id** record karta hai
- Spans tree banate hain → **Jaeger / Zipkin / Tempo** mein visualise hote hain

### Baton kaise aage badhta hai

~~~
GET /orders
 gateway     trace abc123 shuru, header daala:
             traceparent: 00-abc123-<spanId>-01
 order svc   extract -> child span "handle"
             header inject -> payment call
 payment svc extract -> apna child span
~~~

- W3C ~traceparent~ / ~tracestate~ Boot 3 + Micrometer Tracing ke default hain (purane systems: B3 headers)
- ==traceId logs mein aata hai MDC se — ek baar grep, har service ki log line dikh rahi hai==
- Context Kafka headers se bhi travel karta hai

### Sampling aur classic gotcha

- Sampling cost control karti hai: dev mein 100%, prod mein 1-10%; tail-based sampling errors ka 100% rakhti hai
- Trace ke segments missing? Koi library context propagate nahi kar rahi — async executors aur raw HTTP clients usual suspects hain
- Fix: executor wrap karo ya context-propagation library use karo

> TIP: Boot 3 recipe: ~micrometer-tracing-bridge-otel~ + Zipkin reporter. "traceId logs mein aata hai" — yeh line bolo, yahi debugging superpower hai.`,
        diagram: `trace abc123 = one request's journey
 gateway    [====== span 1 ======]
   order      [== span 2 ==]
     db         [span 3]
   payment              [== span 4 ==]

header hops along at every hop (W3C):
 traceparent: 00-abc123-<spanId>-01
 traceId lands in the logs -> grep once, see all`,
        memoryHook: `Trace = journey. Span = step. traceparent header = the baton. Logs carry the traceId.`,
        hint: `Which HTTP header carries the trace context in Boot 3?`,
        tags: `microservices, observability`,
        difficulty: `MEDIUM`,
      },
      {
        question: `How does service discovery + health checking work with Eureka (or k8s DNS)?`,
        answer: `- Services **self-register** (name, IP, port, health) at startup and send **heartbeats every 30s**; miss N beats → Eureka **evicts**
- Clients fetch the registry every 30s and round-robin via **Spring Cloud LoadBalancer**
- Actuator ~/health~ is wired in: DOWN flips status → instance pulled from traffic
- In k8s: **Services + DNS** replace Eureka; **readiness probes** gate traffic
- ==Caches mean a dead instance can still get traffic for 30-60s — so clients still need timeouts + retries + circuit breakers==`,
        answerHi: `- Services startup par **khud register** hoti hain (name, IP, port, health) aur har **30s mein heartbeat** bhejti hain; N beats miss → Eureka **evict** kar deti hai
- Clients har 30s registry fetch karti hain aur **Spring Cloud LoadBalancer** se round-robin karti hain
- Actuator ~/health~ juda hai: DOWN hua to status flip → traffic band
- k8s mein: **Services + DNS** Eureka ki jagah; **readiness probes** traffic control karti hain
- ==Caches ki wajah se dead instance ko 30-60s tak traffic mil sakta hai — isliye clients ko ab bhi timeouts + retries + circuit breakers chahiye==`,
        explanation: `### Think of an office attendance system

Every employee **registers** in the morning (name + desk number). They ping the system every 30 seconds — "still here". Miss a few pings and you are marked absent; visitors stop being sent to your desk. Tomorrow you register again with whatever desk you got.

### How Eureka works

1. At startup a service **self-registers**: name, IP, port, health status
2. It sends **heartbeats** every 30s (default)
3. Miss N heartbeats → Eureka **evicts** the instance (self-preservation mode resists network flaps)
4. Clients **fetch the registry** every 30s and round-robin via **Spring Cloud LoadBalancer**
5. Actuator ~/health~ is integrated: DOWN flips the status → traffic stops

### The lifecycle in numbers

~~~
t=0s     order-svc registers (order-svc, 10.0.1.5:8080)
t=30s    heartbeat ok  (repeats every 30s)
t=180s   pod dies -> heartbeats stop
t=210s   Eureka evicts (N beats missed)
         clients refresh the registry... eventually
         dead instance may still get hits for 30-60s
~~~

### In Kubernetes

- **Services + DNS** replace Eureka — kube-proxy routes to ready pods
- **Readiness probes** decide who gets traffic
- Eureka is **AP** — available but eventually consistent; stale entries survive partitions

Say both worlds in the interview and when each applies. And remember: ==registry cache + client cache stack up — a dead instance can still receive traffic for 30-60s, so clients still need timeouts, retries and circuit breakers.==

> INTERVIEW: "Why can traffic still hit a dead instance for 30 seconds?" — heartbeat interval + eviction delay + registry cache + client cache, all stacking up. Walk the numbers.`,
        explanationHi: `### Office attendance system socho

Har employee subah **register** karta hai (naam + desk number). Har 30 second ping karta hai — "abhi bhi hoon". Kai ping miss kiye to absent mark; visitors tumhare desk par bhejna band. Kal phir register — jo desk mile wahi likha.

### Eureka kaise kaam karti hai

1. Startup par service **khud register** hoti hai: name, IP, port, health status
2. Har 30s (default) **heartbeat** bhejti hai
3. N heartbeats miss → Eureka **evict** kar deti hai (self-preservation mode network flaps se bachata hai)
4. Clients har 30s **registry fetch** karti hain aur **Spring Cloud LoadBalancer** se round-robin karti hain
5. Actuator ~/health~ juda hua hai: DOWN hua to status flip → traffic ruk jaata hai

### Lifecycle numbers ke saath

~~~
t=0s     order-svc register hui (order-svc, 10.0.1.5:8080)
t=30s    heartbeat ok  (har 30s repeat)
t=180s   pod mar gaya -> heartbeats band
t=210s   Eureka evict karti hai (N beats missed)
         clients registry refresh karti hain... dheere
         dead instance ko 30-60s tak hits mil sakte hain
~~~

### Kubernetes mein

- **Services + DNS** Eureka ki jagah le lete hain — kube-proxy ready pods par route karta hai
- **Readiness probes** decide karti hain traffic kisko milega
- Eureka **AP** hai — available par eventually consistent; partitions mein purani entries reh jaati hain

Interview mein dono duniya batao aur kab kaun. Aur yaad rakho: ==registry cache + client cache judd ke dead instance ko 30-60s tak traffic de sakti hain — isliye clients ko timeouts, retries aur circuit breakers chahiye hi chahiye.==

> INTERVIEW: "Dead instance ko 30 second tak traffic kyun mila?" — heartbeat interval + eviction delay + registry cache + client cache, sab stack ho ke. Numbers walk-through karo.`,
        diagram: ` service starts
     | 1. register (name, IP, port)
     v
 +---------+ heartbeat every 30s +---------+
 | EUREKA  | <---------------------| service |
 +---------+                        +---------+
   | miss N heartbeats -> evict
   v
 clients fetch registry every 30s
 -> round-robin over live instances`,
        memoryHook: `Register, heartbeat, evict, fetch registry, round-robin. Health = the traffic switch.`,
        hint: `Why can traffic still hit a dead instance for 30 seconds?`,
        tags: `microservices, spring-cloud`,
        difficulty: `MEDIUM`,
      },
      {
        question: `How do you dockerize a Spring Boot app properly (layered jars, multi-stage)?`,
        answer: `- **Layered jars**: ~java -Djarmode=layertools -jar app.jar extract~ → COPY dependencies, loader, snapshot-deps and application as **separate layers** — ==code changes reuse the cached dependency layers==
- **Multi-stage build**: builder stage with the JDK, runtime stage with a JRE-only base (~eclipse-temurin:21-jre~) — smaller, fewer CVEs
- Production hygiene: non-root user, ~-XX:MaxRAMPercentage~, health probes on ~/actuator/health~, stdout logs, env-var config
- Or skip the Dockerfile: ~mvn spring-boot:build-image~ (Buildpacks)`,
        answerHi: `- **Layered jars**: ~java -Djarmode=layertools -jar app.jar extract~ → dependencies, loader, snapshot-deps aur application **alag layers** ke roop mein COPY karo — ==code change ho to cached dependency layers reuse hoti hain==
- **Multi-stage build**: builder stage JDK ke saath, runtime stage sirf JRE base (~eclipse-temurin:21-jre~) — chhoti image, kam CVEs
- Production hygiene: non-root user, ~-XX:MaxRAMPercentage~, ~/actuator/health~ par probes, stdout logs, env-var config
- Ya Dockerfile skip karo: ~mvn spring-boot:build-image~ (Buildpacks)`,
        explanation: `### Think of a layered lunchbox

Bottom layers — rice, dal (your **dependencies**) — rarely change. Top layer — the sabzi (your **code**) — changes daily. Docker caches each layer; only changed layers rebuild.

~~~
fat jar:      1 line changed -> rebuild 80MB layer
layered jar:  1 line changed -> rebuild 5MB app layer
              dependencies: cached, untouched
~~~

==A fat jar is one big lump — layering is what makes Docker's cache actually useful.==

### The recipe

1. **Layered jar**: ~java -Djarmode=layertools -jar app.jar extract~ splits the jar into layers: dependencies → spring-boot-loader → snapshot-dependencies → application
2. **COPY each layer in that order** — a code-only change reuses every cached layer above it
3. **Multi-stage build**: a builder stage with the full JDK compiles; the runtime stage uses a **JRE-only base** (~eclipse-temurin:21-jre~) — smaller image, fewer CVEs
4. **Production hygiene**:
   - run as non-root (~USER 1001~)
   - ~-XX:MaxRAMPercentage~ so the JVM respects container memory limits
   - HEALTHCHECK / k8s probes against ~/actuator/health~
   - logs to stdout, config via env vars, ~server.shutdown=graceful~ for rolling deploys

### Or skip the Dockerfile entirely

- ~mvn spring-boot:build-image~ uses **Buildpacks** (Paketo) — zero Dockerfile, automatic security patches

> TIP: The JVM is container-aware since Java 10 — it reads cgroup limits. Still set ~MaxRAMPercentage~ explicitly; defaults are conservative.`,
        explanationHi: `### Layered lunchbox socho

Neeche ke layers — chawal, dal (tumhari **dependencies**) — kabhi-kabhi badalte hain. Upar ka layer — sabzi (tumhara **code**) — roz badalta hai. Docker har layer cache karta hai; sirf badle hue layers rebuild hote hain.

~~~
fat jar:      1 line badli -> 80MB layer rebuild
layered jar:  1 line badli -> 5MB app layer rebuild
              dependencies: cached, chhue tak nahi
~~~

==Fat jar ek bada lump hai — layering se hi Docker ka cache kaam aata hai.==

### Recipe

1. **Layered jar**: ~java -Djarmode=layertools -jar app.jar extract~ jar ko layers mein todta hai: dependencies → spring-boot-loader → snapshot-dependencies → application
2. Har layer usi order mein **COPY** karo — sirf code change hua to upar ki saari cached layers reuse
3. **Multi-stage build**: builder stage poora JDK se compile karti hai; runtime stage sirf **JRE base** (~eclipse-temurin:21-jre~) — chhoti image, kam CVEs
4. **Production hygiene**:
   - non-root se chalao (~USER 1001~)
   - ~-XX:MaxRAMPercentage~ — JVM container ki memory limit ka izzat kare
   - HEALTHCHECK / k8s probes ~/actuator/health~ par
   - logs stdout par, config env vars se, rolling deploys ke liye ~server.shutdown=graceful~

### Ya Dockerfile hi skip kar do

- ~mvn spring-boot:build-image~ **Buildpacks** (Paketo) use karta hai — zero Dockerfile, automatic security patches

> TIP: Java 10 se JVM container-aware hai — cgroup limits padhta hai. Fir bhi ~MaxRAMPercentage~ explicitly set karo; defaults conservative hote hain.`,
        diagram: `FAT JAR = one lump
 [ whole 80MB jar ]  any change = re-push all

LAYERED JAR = lunchbox
 [ dependencies       ]  cached for months
 [ spring-boot-loader ]  cached
 [ snapshot-deps      ]  cached
 [ application        ]  <- small, changes daily`,
        memoryHook: `Layered jar = cache the dependencies. JRE-only runtime, non-root, stdout logs, env config.`,
        hint: `Why does rebuilding your jar invalidate the whole Docker cache without layering?`,
        tags: `microservices, deployment, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample: 'FROM eclipse-temurin:21-jdk AS build\nWORKDIR /app\nCOPY . .\nRUN ./mvnw -q package -DskipTests\n\nFROM eclipse-temurin:21-jre\nWORKDIR /app\nRUN java -Djarmode=layertools -jar target/app.jar extract\nCOPY --from=build /app/dependencies .\nCOPY --from=build /app/spring-boot-loader .\nCOPY --from=build /app/snapshot-dependencies .\nCOPY --from=build /app/application .\nUSER 1001\nENTRYPOINT ["java", "org.springframework.boot.loader.launch.JarLauncher"]',
      },
      {
        question: `What does a production CI/CD pipeline for a Spring Boot service look like?`,
        answer: `- 1) build + unit tests (fail fast, <5 min) → 2) SonarQube gate + CVE scan → 3) integration tests with **Testcontainers** (real Postgres)
- 4) Docker image (layered), tag = git SHA + semver → 5) registry → **staging** with smoke + contract tests
- 6) prod via **canary/rolling**: readiness gates on ~/actuator/health~, ==auto-rollback on error-rate spike==
- 7) dashboards + alerts
- Flyway runs BEFORE the new version starts, backward-compatible with the OLD version (expand-contract)`,
        answerHi: `- 1) build + unit tests (fast fail, <5 min) → 2) SonarQube gate + CVE scan → 3) integration tests **Testcontainers** ke saath (asli Postgres)
- 4) Docker image (layered), tag = git SHA + semver → 5) registry → **staging** smoke + contract tests ke saath
- 6) prod **canary/rolling** se: readiness gate ~/actuator/health~ par, ==error-rate spike par auto-rollback==
- 7) dashboards + alerts
- Flyway new version start hone se PEHLE chalti hai, purani version ke saath backward-compatible (expand-contract)`,
        explanation: `### Think of a factory assembly line

Every station checks one thing and **refuses to pass bad parts downstream**. The final station does not ship worldwide on day one — it launches in one small city (canary), watches the returns, then goes nationwide.

### The stages

1. **Build + unit tests** — fast fail, under 5 minutes
2. **Static analysis** — SonarQube quality gate + dependency CVE scan (OWASP dependency-check / Trivy)
3. **Integration tests** — Testcontainers with a real Postgres
4. **Docker image** — layered/buildpacks, tagged with git SHA + semantic version
5. **Registry → staging** — automatic deploy, smoke tests + contract tests
6. **Prod** — canary or rolling (k8s); readiness gates on ~/actuator/health~; automatic rollback on an error-rate spike
7. **Post-deploy** — dashboards, alerts, on-call

### The migration trap (this is the senior part)

- Flyway migrations run **before** the new version starts
- ==But the OLD app version is still serving traffic while the migration lands==
- So every migration must be **backward-compatible** with the old code → **expand-contract**:

~~~
1. expand : ADD the new column (old code ignores it)
2. deploy : new code writes BOTH old and new
3. backfill: copy old data into the new column
4. switch : reads move to the new column
5. contract: DROP the old column in a LATER release
~~~

> WARNING: Never run a breaking migration while the old version still serves traffic.
> That is an outage with extra steps.`,
        explanationHi: `### Factory assembly line socho

Har station ek cheez check karta hai aur **kharab part aage jaane se mana** karta hai. Aakhri station pehle din duniya bhar mein ship nahi karta — pehle ek chhote shehar mein launch karta hai (canary), returns dekhta hai, phir nationwide jaata hai.

### Stages

1. **Build + unit tests** — fast fail, 5 minute se kam
2. **Static analysis** — SonarQube quality gate + dependency CVE scan (OWASP dependency-check / Trivy)
3. **Integration tests** — Testcontainers, asli Postgres ke saath
4. **Docker image** — layered/buildpacks, tag = git SHA + semantic version
5. **Registry → staging** — automatic deploy, smoke tests + contract tests
6. **Prod** — canary ya rolling (k8s); readiness gate ~/actuator/health~ par; error-rate spike par automatic rollback
7. **Post-deploy** — dashboards, alerts, on-call

### Migration ka trap (yahi senior wala hissa hai)

- Flyway migrations **new version start hone se pehle** chalti hain
- ==Par migration chalte waqt PURANI app version abhi bhi traffic serve kar rahi hai==
- Isliye har migration purane code ke saath **backward-compatible** honi chahiye → **expand-contract**:

~~~
1. expand : NAYA column ADD karo (purana code ignore karega)
2. deploy : naya code DONO jagah likhe
3. backfill: purana data naye column mein copy karo
4. switch : reads naye column par le jao
5. contract: PURANA column DROP karo — agli release mein
~~~

> WARNING: Jab tak purani version traffic de rahi hai, breaking migration kabhi mat chalao.
> Wahi outage hai, bas extra steps ke saath.`,
        diagram: `push
 | 1. build + unit tests    (< 5 min)
 | 2. sonar + CVE scan
 | 3. integration tests (Testcontainers)
 | 4. docker image, tag = git SHA
 | 5. registry -> staging (smoke tests)
 | 6. prod: canary 5% -> watch -> 100%
 |        error spike? -> auto-rollback
 v 7. dashboards + alerts

Flyway migrates BEFORE the new pods start`,
        memoryHook: `Tests → image → staging → canary → prod. Migrations backward-compatible: expand-contract.`,
        hint: `How do you add a column without downtime while two app versions run?`,
        tags: `microservices, devops, production`,
        difficulty: `HARD`,
      },
      {
        question: `How would you design a URL shortener (or similar) end-to-end? A repeatable framework for system design rounds.`,
        answer: `Walk the 8-step framework aloud — ==the method beats the answer==:

- **Clarify + estimate**: 100M URLs, 10k writes/s → about 1M reads/s (100:1); 100M × 500B ≈ 50GB/year
- **API**: ~POST /shorten~; ~GET /{code}~ → **302** (301 caches forever, kills click tracking)
- **Codes**: base62, 6 chars = 62^6 ≈ 56 billion; pre-allocated ranges per server
- **Storage + cache**: KV / Postgres point lookup; Redis-first redirect; CDN for static
- **Scale + failure**: stateless + LB, per-IP rate limits, analytics async via Kafka; stampede + hot-key handling`,
        answerHi: `8-step framework zor se bolo — ==method answer se bada hai==:

- **Clarify + estimate**: 100M URLs, 10k writes/s → lagbhag 1M reads/s (100:1); 100M × 500B ≈ 50GB/saal
- **API**: ~POST /shorten~; ~GET /{code}~ → **302** (301 hamesha cache hota hai, click tracking mar jaati hai)
- **Codes**: base62, 6 chars = 62^6 ≈ 56 billion; har server ko pre-allocated ranges
- **Storage + cache**: KV / Postgres point lookup; redirect Redis-first; static ke liye CDN
- **Scale + failure**: stateless + LB, per-IP rate limits, analytics async Kafka se; stampede + hot-key handling`,
        explanation: `### Think like an architect, not a coder

The interviewer is not hunting for "the correct answer" — there isn't one. They watch your **method**. Speak every step aloud: clarify → estimate → API → data → flow → scale → failure → tradeoffs.

### The framework on a URL shortener

1. **Clarify** — scale (100M URLs, 10k writes/s), latency (<50ms reads), features (custom aliases, expiry, analytics)
2. **Estimate** — read:write ≈ 100:1 → with 10k writes/s that is about 1M reads/s; storage 100M × 500B ≈ 50GB/year
3. **API** — ~POST /shorten~ and ~GET /{code}~ → 302 redirect. ==Why 302 and not 301? Browsers cache 301 forever — you would stop seeing (and counting) clicks.==
4. **Code generation** — base62 of a counter; 6 chars = 62^6 ≈ 56 billion codes; uniqueness via pre-generated ranges per server
5. **Storage** — a KV store (DynamoDB) or Redis-hot + Postgres-durable; ~GET~ by code is a point lookup
6. **Cache** — Redis in front, cache redirects aggressively, CDN for static assets
7. **Scale** — stateless services behind a load balancer, cache-aside, per-IP rate limiting, analytics async via Kafka
8. **Failure** — cache stampede protection, key-collision handling, hot-key replication

### Numbers worth remembering

| Number | Value |
|---|---|
| 6-char base62 space | 62^6 ≈ 56 billion |
| read:write ratio | ≈ 100:1 |
| yearly storage | 100M × 500B ≈ 50GB |

### Where the marks are

- Tradeoffs **spoken aloud**: "Redis gives <5ms reads but costs memory — I would cache only hot keys"
- Failure modes named *before* the interviewer asks
- For Spring roles, close with: "Two services — shorten + redirect — Redis-first redirect path, Postgres for durability, virtual threads for redirect throughput."

> INTERVIEW: This same skeleton works for a rate limiter, a notification system, a chat app — anything.
> Learn the *method*, not the shortener.`,
        explanationHi: `### Architect ki tarah socho, coder ki tarah nahi

Interviewer "correct answer" ke peeche nahi hai — aisa koi hai hi nahi. Wo tumhara **method** dekhta hai. Har step zor se bolo: clarify → estimate → API → data → flow → scale → failure → tradeoffs.

### URL shortener par framework

1. **Clarify** — scale (100M URLs, 10k writes/s), latency (reads <50ms), features (custom aliases, expiry, analytics)
2. **Estimate** — read:write ≈ 100:1 → 10k writes/s matlab lagbhag 1M reads/s; storage 100M × 500B ≈ 50GB/saal
3. **API** — ~POST /shorten~ aur ~GET /{code}~ → 302 redirect. ==302 kyun, 301 kyun nahi? Browser 301 ko hamesha cache kar leta hai — clicks dekhna (count karna) band ho jaata.==
4. **Code generation** — counter ka base62; 6 chars = 62^6 ≈ 56 billion codes; har server ko pre-generated ranges se uniqueness
5. **Storage** — KV store (DynamoDB) ya Redis-hot + Postgres-durable; ~GET~ by code ek point lookup hai
6. **Cache** — aage Redis, redirects aggressively cache, static assets ke liye CDN
7. **Scale** — stateless services load balancer ke peeche, cache-aside, per-IP rate limiting, analytics async Kafka se
8. **Failure** — cache stampede protection, key-collision handling, hot-key replication

### Yaad rakhne layak numbers

| Number | Value |
|---|---|
| 6-char base62 space | 62^6 ≈ 56 billion |
| read:write ratio | ≈ 100:1 |
| saalana storage | 100M × 500B ≈ 50GB |

### Marks kahan milte hain

- Tradeoffs **zor se bolna**: "Redis <5ms reads deta hai par memory khata hai — main sirf hot keys cache karunga"
- Failure modes interviewer ke poochne se *pehle* bolna
- Spring roles ke liye ending: "Do services — shorten + redirect — Redis-first redirect path, Postgres durability, virtual threads throughput ke liye."

> INTERVIEW: Yahi skeleton rate limiter, notification system, chat app — kisi par bhi chalta hai.
> *Method* seekho, shortener nahi.`,
        diagram: `POST /shorten
  base62(counter) -> save {code: url}
  return short.com/abc123

GET /abc123
  Redis hit?  -> 302 redirect (+ count click)
  miss -> DB point lookup -> cache -> 302

  click event -> Kafka -> analytics (async)`,
        memoryHook: `Clarify → Estimate → API → Data → Flow → Scale → Fail → Tradeoffs. Base62 + cache-first redirect.`,
        hint: `Why 302 redirect instead of 301 for a shortener that tracks clicks?`,
        tags: `system-design, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `What are the 12-factor principles and which ones hit Spring Boot apps hardest?`,
        answer: `12-factor = rules for apps that live happily on cloud platforms. The ones that bite Spring Boot hardest:

- **Config** — settings in env vars, never in code (Boot's externalized config)
- **Processes** — ==stateless, share nothing== — broken the moment someone stashes state in a static field or session and you add replica #2
- **Disposability** — fast start + graceful shutdown (Boot 3 ~server.shutdown=graceful~)
- **Logs** → stdout; **dev/prod parity** → same images + Testcontainers

Boot + k8s used well basically *is* 12-factor.`,
        answerHi: `12-factor = cloud par khush rehne wali apps ke rules. Spring Boot ko jo sabse zyada kaat-te hain:

- **Config** — settings env vars mein, code mein kabhi nahi (Boot ka externalized config)
- **Processes** — ==stateless, kuch share nahi== — koi static field ya session mein state rakha aur replica #2 aayi, to phat gaya
- **Disposability** — fast start + graceful shutdown (Boot 3 ~server.shutdown=graceful~)
- **Logs** → stdout; **dev/prod parity** → same images + Testcontainers

Boot + k8s sahi use karo to wahi 12-factor hai.`,
        explanation: `### Think of hostel rules

- You can be **moved to another room any night** → keep your things in your bag, not hidden in the cupboard (stateless processes)
- Rules are on the **notice board**, never whispered to you (config lives in the environment)
- Complaints go in the **common register** (logs to stdout — the platform collects them)
- Your room must work for the next person too (disposability — anyone can be replaced any time)

### The 12 in one table

| Factor | In Spring Boot terms |
|---|---|
| codebase | one repo per service |
| dependencies | declared — starters in the pom |
| config | ==env vars, never hardcoded== |
| backing services | DB/Redis attached via URL + creds |
| build, release, run | immutable image, config at deploy |
| processes | ==stateless, share nothing== |
| port binding | embedded Tomcat serves HTTP itself |
| concurrency | scale by replicas, not threads |
| disposability | fast start, graceful shutdown |
| dev/prod parity | same images, Testcontainers |
| logs | stdout stream |
| admin processes | one-off jobs as separate runs |

### The two that bite hardest

- **Processes / statelessness** — state in a static field or session works fine on 1 pod, explodes on pod 2 (the load balancer switches pods mid-session)
- **Config** — hardcoded secrets and URLs in code; the repo leak is just waiting to happen
- Fix: Redis for sessions, JWTs for identity, env vars for everything configurable

> TIP: Close with: "Boot + k8s used properly basically *is* 12-factor."
> It shows you understood the intent, not just the list.`,
        explanationHi: `### Hostel ke rules socho

- Kisi bhi raat tumhe **doosre room mein shift** kar sakte hain → saaman bag mein rakho, cupboard mein chhupana mat (stateless processes)
- Rules **notice board** par hote hain, kisi ke kaan mein nahi (config environment mein rehta hai)
- Complaints **common register** mein jaati hain (logs stdout par — platform collect karta hai)
- Tumhara room agle bande ke liye bhi kaam kare (disposability — koi bhi kabhi bhi replace ho sakta hai)

### 12 ek table mein

| Factor | Spring Boot ki bhasha mein |
|---|---|
| codebase | har service ka ek repo |
| dependencies | declared — pom ke starters |
| config | ==env vars, code mein kabhi nahi== |
| backing services | DB/Redis URL + creds se attached |
| build, release, run | immutable image, deploy par config |
| processes | ==stateless, kuch share nahi== |
| port binding | embedded Tomcat khud HTTP deta hai |
| concurrency | replicas se scale karo, threads se nahi |
| disposability | fast start, graceful shutdown |
| dev/prod parity | same images, Testcontainers |
| logs | stdout stream |
| admin processes | one-off jobs alag se run |

### Jo do sabse zyada kaat-te hain

- **Processes / statelessness** — static field ya session mein state 1 pod par badhiya chalta hai, pod 2 par phat jaata hai (load balancer beech session mein pod switch kar deta hai)
- **Config** — code mein hardcoded secrets aur URLs; repo leak ka intezaar bas hai
- Fix: sessions ke liye Redis, identity ke liye JWT, configurable sab kuch env vars mein

> TIP: Ending mein bolo: "Boot + k8s sahi tarike se use karo to wahi 12-factor hai."
> Isse lagta hai intent samjha hai, sirf list nahi ratti.`,
        diagram: `state in a field = broken with 2 pods

 pod 1: loginCount["raj"] = 5     <- hit
 pod 2: loginCount["raj"] = null  <- miss!
 (load balancer sent request 2
  to pod 2)

fix: keep state OUTSIDE the pod
     -> Redis / DB / JWT`,
        memoryHook: `Stateless processes, env config, stdout logs, disposable + parity. Spring Boot was born 12-factor.`,
        hint: `Storing user state in a HashMap field — which factor does that violate?`,
        tags: `architecture, deployment`,
        difficulty: `MEDIUM`,
      },
      {
        question: `How do you make a message consumer idempotent (and why must you)?`,
        answer: `Messaging is **at-least-once** — retries, rebalances and publisher duplicates WILL deliver the same message twice. A non-idempotent consumer double-charges.

- **Dedup table**: insert the message id (unique constraint) *before* the work; ~DuplicateKeyException~ → skip
- **Natural idempotency**: ~SET status = 'PAID'~ — same result if run twice
- **Conditional updates**: ~qty = qty - 1 WHERE qty >= 1~
- ==Exactly-once *delivery* is a myth; exactly-once *effect* is yours to build.==`,
        answerHi: `Messaging **at-least-once** hoti hai — retries, rebalances aur publisher duplicates se wahi message DO baar aayega hi. Non-idempotent consumer double-charge karega.

- **Dedup table**: kaam se *pehle* message id insert karo (unique constraint); ~DuplicateKeyException~ → skip
- **Natural idempotency**: ~SET status = 'PAID'~ — do baar chalao, result same
- **Conditional updates**: ~qty = qty - 1 WHERE qty >= 1~
- ==Exactly-once *delivery* dhokha hai; exactly-once *effect* tumhe khud banana hai.==`,
        explanation: `### Think of the metro gate

You tap your card, the gate opens. The tap signal gets delivered **twice** — networks retry, that is normal. A dumb gate charges you twice. A smart gate checks: "ticket 99 — ==already used? Then do nothing.==" That check is idempotency.

### Why duplicates WILL come

- Messaging gives **at-least-once** delivery: the consumer crashes after the work but before the ack → redelivery
- Rebalances and publisher retries create duplicates too
- A non-idempotent consumer **double-charges**, double-increments, double-sends

### The techniques

1. **Dedup table** — insert the message id (unique constraint) *before* doing the work; catch ~DataIntegrityViolationException~ and skip
2. **Natural idempotency** — upserts and ~SET status = 'PAID'~ (running it twice changes nothing the second time)
3. **Conditional updates** — ~qty = qty - 1 WHERE qty >= 1~ (a second run finds nothing left to change)
4. **Outbox event ids** double as dedup keys; clean old rows with a TTL

### The dedup flow

~~~
message e42 arrives (1st time)
  INSERT processed_messages(e42) -> ok
  apply the event, commit

message e42 arrives AGAIN (retry)
  INSERT processed_messages(e42) -> DuplicateKey!
  skip -> exactly-once EFFECT
~~~

### Order matters too

- Same-key messages must be processed serially per key — otherwise out-of-order side effects quietly undo your dedup

> INTERVIEW: "But Kafka has exactly-once!" — only Kafka-to-Kafka, via transactions.
> Your **database side** always needs your own idempotency. That one line wins the point.`,
        explanationHi: `### Metro gate socho

Card tap karo, gate khulta hai. Tap signal **do baar** deliver hota hai — network retry karta hai, yeh normal hai. Bawla gate do baar charge karega. Smart gate check karega: "ticket 99 — ==pehle se use ho chuka? To kuch mat karo.==" Yeh check hi idempotency hai.

### Duplicates aayenge hi — kyun

- Messaging **at-least-once** deti hai: consumer kaam ke baad ack se pehle crash → redelivery
- Rebalance aur publisher retries bhi duplicates banate hain
- Non-idempotent consumer **double-charge** karega, double-increment karega

### Techniques

1. **Dedup table** — kaam karne se *pehle* message id insert karo (unique constraint); ~DataIntegrityViolationException~ aaye to skip
2. **Natural idempotency** — upsert aur ~SET status = 'PAID'~ (do baar chalao, doosri baar kuch nahi badalta)
3. **Conditional updates** — ~qty = qty - 1 WHERE qty >= 1~ (doosri baar badalne ko kuch bachta hi nahi)
4. **Outbox ke event ids** dedup keys ka kaam karte hain; purani rows TTL se clean karo

### Dedup flow

~~~
message e42 aaya (1st time)
  INSERT processed_messages(e42) -> ok
  event apply karo, commit

message e42 PHIR aaya (retry)
  INSERT processed_messages(e42) -> DuplicateKey!
  skip -> exactly-once EFFECT
~~~

### Order bhi matter karta hai

- Same-key messages us key ke andar serially process hon — warna out-of-order side effects chupke se dedup ko undo kar denge

> INTERVIEW: "Par Kafka mein exactly-once hai!" — sirf Kafka-to-Kafka, transactions se.
> Tumhari **database side** ko hamesha tumhari apni idempotency chahiye. Yeh ek line point jeetati hai.`,
        diagram: `message (id = e42) arrives ... TWICE
     |
     v
INSERT INTO processed_messages(id)
  VALUES ('e42')
     |               |
  first time    DuplicateKey!
     v               v
 do the work      SKIP
 (apply event)    (already done)`,
        memoryHook: `Duplicates WILL come. Dedup table or natural idempotency = exactly-once effects.`,
        hint: `What happens when a retry hits an INSERT without a unique key?`,
        tags: `microservices, messaging, frequently-asked`,
        difficulty: `HARD`,
        codeExample: '@Transactional\nvoid on(OrderPlaced e) {\n  try {\n    processedRepo.insert(new ProcessedMessage(e.id()));  // unique constraint\n  } catch (DataIntegrityViolationException dup) {\n    return; // already handled - idempotent skip\n  }\n  orderService.apply(e); // real work\n}',
      },
      {
        question: `Blue-green vs canary vs rolling deployment — which for a Spring Boot service on k8s?`,
        answer: `- **Rolling** (k8s default): pods replaced gradually — zero extra cost, but two versions coexist → API + DB must be N/N+1 compatible (expand-contract)
- **Blue-green**: full new environment verified, then switch traffic — ==instant rollback (switch back)==, 2x cost during deploy
- **Canary**: 1-5% traffic first, watch error rate/p95/KPIs, then ramp — best risk control, needs observability + traffic splitting
- Pick: rolling for low-risk, canary for critical/high-traffic, blue-green for atomic switches`,
        answerHi: `- **Rolling** (k8s default): pods dheere-dheere replace — extra cost zero, par do versions saath chalti hain → API + DB N/N+1 compatible hone chahiye (expand-contract)
- **Blue-green**: poora naya environment verify karo, phir traffic switch — ==instant rollback (wapas switch)==, deploy ke waqt 2x cost
- **Canary**: pehle 1-5% traffic, error rate/p95/KPIs dekho, phir badhao — best risk control, observability + traffic splitting chahiye
- Chuno: low-risk ke liye rolling, critical/high-traffic ke liye canary, atomic switch ke liye blue-green`,
        explanation: `### Think of a restaurant changing its menu

- **Rolling**: swap dishes one by one — the menu keeps serving, but old and new dishes coexist for a while
- **Blue-green**: build a complete second kitchen, verify it quietly, then move the shop sign over in one flip
- **Canary**: serve the new dish to **one table** first; if they send it back, you lost one table, not the whole restaurant

### Side by side

| | Rolling (k8s default) | Blue-green | Canary |
|---|---|---|---|
| how | replace pods gradually | full new env, flip traffic | 1-5% traffic first |
| extra cost | none | 2x during deploy | tiny |
| rollback | redeploy old version | ==instant (flip back)== | automatic on bad metrics |
| needs | N + N+1 compatibility | both versions on one DB | observability + traffic split |

### How to pick

- **Rolling** — the default for low-risk services; zero ceremony
- **Canary** — high-traffic or critical (payments, gateway): watch error rate, p95, business KPIs, then ramp 5% → 25% → 100%
- **Blue-green** — when you need an atomic switch, or schema-heavy deploys via shadow traffic

### The rule under all three

- ==Every strategy assumes version N and N+1 run at the same time==
- So API stability, Flyway expand-contract and feature flags are **prerequisites**, not extras

> WARNING: The strategy is the easy half. "What must be true for two versions to coexist?" — answer that, and you sound senior.`,
        explanationHi: `### Restaurant menu badalne ki tarah socho

- **Rolling**: dish ek-ek karke badlo — menu chalta rehta hai, par thodi der purane aur naye dish saath hote hain
- **Blue-green**: poora doosra kitchen banao, chupke verify karo, phir board ka naam ek jhatke mein badal do
- **Canary**: nayi dish pehle **ek table** par serve karo; wapas bheji to ek table gaya, poora restaurant nahi

### Side by side

| | Rolling (k8s default) | Blue-green | Canary |
|---|---|---|---|
| kaise | dheere-dheere pods replace | poora naya env, traffic flip | pehle 1-5% traffic |
| extra cost | zero | deploy ke waqt 2x | tiny |
| rollback | purana version redeploy | ==instant (wapas flip)== | buri metrics par automatic |
| chahiye | N + N+1 compatibility | dono versions ek DB par | observability + traffic split |

### Kaise chunein

- **Rolling** — low-risk services ka default; zero drama
- **Canary** — high-traffic ya critical (payments, gateway): error rate, p95, business KPIs dekho, phir 5% → 25% → 100%
- **Blue-green** — atomic switch chahiye, ya schema-heavy deploy shadow traffic ke saath

### Teeno ke neeche ek hi rule

- ==Har strategy maanti hai ki version N aur N+1 ek saath chal rahe hain==
- Isliye API stability, Flyway expand-contract aur feature flags **shart** hain, extra nahi

> WARNING: Strategy to aasaan aadha hissa hai. "Do versions ke saath chalne ke liye kya sach hona chahiye?" — iska jawab do, senior lagoge.`,
        diagram: `ROLLING (k8s default)
 [v1 v1 v1] -> [v1 v2 v1] -> [v2 v2 v2]

BLUE-GREEN
 BLUE = v1 100%  --flip-->  GREEN = v2 100%
 (rollback = flip back: instant)

CANARY
 95% traffic -> v1     5% -> v2
 watch error rate / p95, then go 100%`,
        memoryHook: `Rolling = gradual default. Canary = 1% first + metrics. Blue-green = instant switchback. All need N+1 compatibility.`,
        hint: `What makes it safe that two versions run at once during a rolling update?`,
        tags: `deployment, production`,
        difficulty: `MEDIUM`,
      },
      {
        question: `How do you version contracts between microservices (and shared client libraries) without breaking consumers?`,
        answer: `- **Producers never break consumers** — ==additive changes only== (new *optional* fields; consumers ignore unknowns — Boot's Jackson default)
- Breaking change → new endpoint / new schema version (v2 topic) + **dual-write** during migration
- **Consumer-driven contract tests** (Spring Cloud Contract / Pact): consumer expectations run in the *producer's* CI — ==raising the bar fails the producer's build==
- Semantic-version shared client/DTO artifacts; deprecate with ~Sunset~ headers, remove after the agreed window`,
        answerHi: `- **Producer kabhi consumer ko nahi todta** — ==sirf additive changes== (naye *optional* fields; consumers unknowns ignore karte hain — Boot ka Jackson default)
- Breaking change → naya endpoint / naya schema version (v2 topic) + migration ke waqt **dual-write**
- **Consumer-driven contract tests** (Spring Cloud Contract / Pact): consumer ki expectations *producer ke* CI mein chalti hain — ==bar badhi to producer ka build fail==
- Shared client/DTO artifacts semver karo; ~Sunset~ headers se deprecate karo, agreed window ke baad hatao`,
        explanation: `### Think of a menu card

Adding a **new dish**? Regulars don't even notice — safe. **Renaming or removing** the dish they order every Friday? Chaos. ==APIs are menu cards: additive is safe, breaking needs a brand-new menu (v2).==

### The rules

1. **Producers never break consumers** — additive changes only: new *optional* fields
2. Consumers **ignore unknown fields** — Boot sets ~FAIL_ON_UNKNOWN_PROPERTIES=false~ by default, so a new field harms nobody
3. **Semantic versioning** for shared client/DTO artifacts (~2.3.0~)
4. Breaking change? → **new endpoint** or **new message schema version** (v2 topic / CloudEvents schema version) + **dual-write** while consumers migrate
5. **Consumer-driven contract tests** (Spring Cloud Contract / Pact): the consumer's expectations run in the *producer's* CI — ==if a consumer needs a field and the producer stops sending it, the PRODUCER's build fails==
6. Deprecate politely: warnings + ~Sunset~ headers, track consumers, remove after the agreed window

### How a safe change flows

~~~
producer v1: {"id": 1}
producer v2: {"id": 1, "name": "x"}   additive: old
              consumers just ignore "name"

breaking change?
  -> /v2/orders endpoint OR v2 topic
  -> dual-write during migration
  -> Pact test in producer CI blocks
     the merge that would break consumers
~~~

### For Kafka payloads

- A **schema registry** (Confluent) enforces compatibility modes — ~BACKWARD~ means "new schema can still read old data"
- OpenAPI (springdoc + openapi-generator) as the contract source of truth for REST clients

> INTERVIEW: "Whose CI fails when a consumer needs a field the producer doesn't send?" — the *producer's*, thanks to contract tests.
> That is the sentence they are fishing for.`,
        explanationHi: `### Menu card socho

Nayi **dish add** kar rahe ho? Regular customers ko pata bhi nahi chalta — safe. Har Friday order hone wali dish **ka naam badalna ya hataana**? Chaos. ==API menu card hai: additive safe hai, breaking ke liye naya menu (v2) chahiye.==

### Rules

1. **Producer kabhi consumer ko nahi todta** — sirf additive changes: naye *optional* fields
2. Consumers **unknown fields ignore** karte hain — Boot default ~FAIL_ON_UNKNOWN_PROPERTIES=false~ — naya field kisi ko nahi todta
3. Shared client/DTO artifacts ke liye **semantic versioning** (~2.3.0~)
4. Breaking change? → **naya endpoint** ya **naya schema version** (v2 topic / CloudEvents) + consumers migrate hote waqt **dual-write**
5. **Consumer-driven contract tests** (Spring Cloud Contract / Pact): consumer ki expectations *producer ke* CI mein chalti hain — ==consumer ko field chahiye aur producer bhejna band kar de, to PRODUCER ka build fail==
6. Politely deprecate karo: warnings + ~Sunset~ headers, consumers track karo, agreed window ke baad hatao

### Safe change kaise flow hota hai

~~~
producer v1: {"id": 1}
producer v2: {"id": 1, "name": "x"}   additive: purane
              consumers "name" ignore kar denge

breaking change?
  -> /v2/orders endpoint YA v2 topic
  -> migration ke dauran dual-write
  -> producer CI ka Pact test woh merge
     rok dega jo consumers todta
~~~

### Kafka payloads ke liye

- **Schema registry** (Confluent) compatibility modes enforce karti hai — ~BACKWARD~ ka matlab "naya schema purana data padh sakta hai"
- REST clients ke liye OpenAPI (springdoc + openapi-generator) contract ka source of truth

> INTERVIEW: "Consumer ko field chahiye jo producer nahi bhejta — kiska CI fail hoga?" — *producer ka*, contract tests ki wajah se.
> Interviewer yahi sentence sunna chahta hai.`,
        diagram: `producer v1: {"id": 1}
producer v2: {"id": 1, "name": "x"}
                     additive = SAFE
                     (old consumers ignore "name")

breaking change?
  -> new endpoint or v2 topic
  -> dual-write while migrating
  -> Pact test in PRODUCER ci
     fails BEFORE consumers break`,
        memoryHook: `Additive only. Contract tests = consumer rules the producer's CI. Breaking = new version + dual-write.`,
        hint: `Whose CI fails when a consumer needs a new field the producer does not send?`,
        tags: `microservices, architecture`,
        difficulty: `HARD`,
      },
    ],
  },
]
