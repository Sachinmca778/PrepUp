# ⏱️ System Design: Distributed Rate Limiter

> **Important Concepts:** Token Bucket, Leaky Bucket, Sliding Window Counter, Redis + Lua Script Atomicity, HTTP 429 Too Many Requests, Tiered Limiting, Fail-Open vs Fail-Closed.

---

## 🏛️ High-Level Architecture

```
[ Client Request ]
       │
       ▼
[ API Gateway (Kong / Nginx / Spring Cloud Gateway) ]
       │
       ├── Intercepts Request ──> [ Rate Limiter Filter ]
       │                                  │
       │                                  ├── Atomic Check via Lua Script
       │                                  ▼
       │                       [ Redis Cluster (VSS/KV) ]
       │                       Key: "rate_limit:user_101:api_orders"
       │                                  │
       ├── Allowed? (Token >= 1) ─────────┴───────── Rejected? (Token == 0)
       ▼                                            ▼
[ Downstream Microservice ]                 [ Return HTTP 429 Too Many Requests ]
(e.g., Order Service)                       Headers:
                                            - X-RateLimit-Limit: 100
                                            - X-RateLimit-Remaining: 0
                                            - Retry-After: 42
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Top 5 Rate Limiter Algorithms kya hain aur unke comparative pros & cons kya hain?
**Answer:**

| Algorithm | How it Works | Pros | Cons | Best For |
| :--- | :--- | :--- | :--- | :--- |
| **Token Bucket** | Fixed capacity bucket; refill at constant rate $R$ tokens/sec; request takes 1 token. | Allows short bursts of traffic; space efficient ($O(1)$ memory). | Parameter tuning (`bucket_size`, `refill_rate`). | **General API Rate Limiting (Amazon, Stripe)** |
| **Leaky Bucket** | Requests enter FIFO queue; processed at strict constant leak rate. | Smooths out bursty traffic; steady output rate. | Bursty traffic drop ho sakti hai agar queue full ho. | **Network Packet Shaping / Webhooks Egress** |
| **Fixed Window** | Time divided into fixed windows (e.g. 1 min); counter resets at window boundary. | Simple, ultra-low memory. | **Boundary Spike Bug:** Window boundary par $2\times$ traffic allow ho sakti hai! | Low-traffic internal scripts |
| **Sliding Window Log** | Har request ka timestamp Redis Sorted Set me store karo; remove timestamps $< (now - window)$. | 100% accurate; no boundary spikes. | **Heavy Memory:** Har request ka timestamp store karne se high traffic par Redis OOM! | Low-throughput strict security endpoints |
| **Sliding Window Counter** | Current window aur previous window ke counter ka weighted average nikalta hai. | Memory efficient ($O(1)$) aur 99% accurate approximation. | Slight inaccuracy on extreme bursts. | **Enterprise High-Throughput APIs (Cloudflare)** |

---

### Q2: Production Redis me Token Bucket algorithm Lua Script se kyun implement karte hain? (With Code)
**Answer:**
* **The Race Condition Problem:**
  Agar Java code pehle `GET tokens`, fir local check, fir `SET tokens` kare:
  Thread 1 aur Thread 2 ek hi millisecond me 1 bacha hua token dekh lenge aur dono request allow kar denge (**Concurrency Race Condition**).
* **The Solution: Redis Lua Script (Guaranteed Atomic Execution):**
  Redis Lua scripts single-threaded event loop me atomically execute hoti hain. Zero locks needed!

```lua
-- KEYS[1]: Rate limit key, e.g. "rate:user:101"
-- ARGV[1]: Max bucket capacity (e.g. 10)
-- ARGV[2]: Refill rate per second (e.g. 2)
-- ARGV[3]: Current epoch timestamp in seconds
-- ARGV[4]: Requested tokens (usually 1)

local key = KEYS[1]
local capacity = tonumber(ARGV[1])
local refill_rate = tonumber(ARGV[2])
local now = tonumber(ARGV[3])
local requested = tonumber(ARGV[4])

-- Hash me store: last_updated, tokens
local data = redis.call("HMGET", key, "tokens", "last_updated")
local tokens = tonumber(data[1])
local last_updated = tonumber(data[2])

if tokens == nil then
    tokens = capacity
    last_updated = now
else
    -- Time delta calculate karke naye tokens add karo
    local delta = math.max(0, now - last_updated)
    tokens = math.min(capacity, tokens + delta * refill_rate)
    last_updated = now
end

if tokens >= requested then
    tokens = tokens - requested
    redis.call("HMSET", key, "tokens", tokens, "last_updated", last_updated)
    redis.call("EXPIRE", key, math.ceil(capacity / refill_rate) * 2)
    return {1, tokens} -- ALLOWED
else
    redis.call("HMSET", key, "tokens", tokens, "last_updated", last_updated)
    return {0, tokens} -- REJECTED
end
```

---

### Q3: Rate Limiter kahan deploy hona chahiye: Client-side, API Gateway, ya Application Middleware?
**Answer:**
1. **Client-side (❌ Terrible):** Client modify kiya ja sakta hai (attackers bypass kar denge). Sirf graceful backoff ke liye kaam aata hai.
2. **Application Pod Middleware (⚠️ Mixed):** Agar aapke paas 50 Spring Boot pods hain, toh har pod ko central Redis se baat karni padegi. Application CPU waste hoti hai.
3. **API Gateway / Reverse Proxy (✅ BEST CHOICE):**
   - Kong, Envoy, AWS API Gateway, ya Nginx par deploy karein.
   - Malicious aur rate-limited traffic application microservices tak pahunchti hi nahi hai! Backend pods safe rehte hain.

---

### Q4: Distributed Rate Limiter me Multi-Datacenter Synchronization aur Latency challenge kaise solve karein?
**Answer:**
Agar user US-East se connect ho aur agle second US-West se:
* **Option A: Central Global Redis Cluster:**
  - Cons: Cross-region network latency (70-100ms) har API call me add ho jayegi!
* **Option B: Local Region Redis with Eventual Sync:**
  - Har region ka apna local Redis cluster hota hai (< 1ms latency).
  - Background asynchronous replication (CRDTs - Conflict-free Replicated Data Types) counters sync karti hai.
* **Option C: Sticky Sessions / Geo-DNS Routing:**
  - User ka traffic hamesha uske assigned home region par route hota hai.

---

### Q5: Standard HTTP Rate Limiting Headers aur 429 Status Code ka protocol kya hai?
**Answer:**
Jab request rate limit hoti hai, server ko **HTTP 429 (Too Many Requests)** ke sath standard IETF headers return karne chahiye:

```http
HTTP/1.1 429 Too Many Requests
Content-Type: application/json
Retry-After: 30
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1732789230

{
  "error": "RATE_LIMIT_EXCEEDED",
  "message": "Aapki API limit cross ho gayi hai. Kripya 30 seconds baad dobara try karein.",
  "retryAfterSeconds": 30
}
```
* **`Retry-After`:** Client ko batata hai ki kitne seconds baad retry karna safe hai (Automated SDK backoff ke liye critical).

---

### Q6: Rate Limiting Granularity: Per IP vs Per User ID vs Per API Key me kya trade-offs hain?
**Answer:**
1. **Per IP Address:**
   - *Problem:* Ek hi corporate office ya college campus me 5,000 log same NAT router IP share karte hain. Ek user ki wajah se pure college ka access block ho sakta hai!
   - *Problem 2:* Attackers dynamic botnet se IP rotate kar sakte hain (IPv6 me billions of IPs).
2. **Per User ID (Authenticated):**
   - Best accuracy for logged-in users.
3. **Per API Key (B2B SaaS / Tiered Pricing):**
   - Free Tier: 10 req/min
   - Pro Tier: 1,000 req/min
   - Enterprise: 50,000 req/min
4. **Hybrid Strategy:** Public auth endpoints (`/login`, `/signup`) par **IP-based** rate limiting lagayein; authenticated APIs par **User ID + API Key** based limiting lagayein.

---

### Q7: Redis Latency kam karne ke liye 2-Tier Caching (Local In-Memory Cache + Redis) kaise design karein?
**Answer:**
Agar API Gateway 1,000,000 requests/sec process kar raha hai, toh har request par Redis ko network call karna Redis par load dalta hai.
* **Two-Tier Architecture:**
  - **Tier 1 (Local Gateway Memory - Guava / Bucket4j):**
    Gateway pod local memory me short-lived micro-bucket maintain karta hai (e.g. 100 tokens locally deduct kar lo).
  - **Tier 2 (Central Redis):**
    Pod har 1 second me batch me Redis se sync karta hai (`DECRBY user:101 100`).
  - *Trade-off:* 5% rate limit boundary drift ho sakta hai, lekin Redis network calls 95% kam ho jaati hain!

---

### Q8: Fail-Open vs Fail-Closed Strategy: Agar Redis cluster poora crash ho jaye toh kya hoga?
**Answer:**
Interview me yeh sawaal reliability test karne ke liye pucha jata hai:
* **Fail-Closed (Strict Security):**
  - Redis down $\rightarrow$ Sabhi requests block kar do (500 Internal Error ya 429).
  - *Use-case:* High-risk financial payments, login password brute-force protection.
* **Fail-Open (High Availability - E-commerce):**
  - Redis down $\rightarrow$ Circuit breaker trip karo aur **saare traffic ko bypass (allow) kar do**!
  - Alert trigger karo DevOps on-call engineer ko.
  - *Reason:* Redis ke downtime ki wajah se million-dollar checkout sales nahi rok sakte!

---

### Q9: Load Shedding vs Rate Limiting vs Throttling me kya antar hai?
**Answer:**
* **Rate Limiting:** Specific user ya API key ko fair usage quota ke andar rakhna (Client-focused).
* **Throttling:** System capability ke hisaab se traffic speed slow karna (e.g. queue me delay daalna instead of outright rejection).
* **Load Shedding (Server Survival):**
  Jab server ka CPU 95% aur memory 90% cross ho jaye, server low-priority requests (jaise analytics, profile avatars) ko turant drop (`HTTP 503 Service Unavailable`) karna shuru kar deta hai taaki core critical traffic (payments/orders) crash hone se bach sake!

---

### Q10: Distributed Denial of Service (DDoS) attack ko application rate limiter rok sakta hai kya?
**Answer:**
**Nahi!** Agar 500,000 botnet machines 100 Gbps volumetric traffic bhej rahi hon, toh yeh traffic aapke API Gateway tak pahunchne se pehle hi aapke cloud network bandwidth aur TCP sockets ko exhaust kar degi.
* **Defense-in-Depth Solution:**
  1. **Edge Network Level (L3/L4):** AWS Shield, Cloudflare Magic Transit DDoS scrubbing centers volumetric attack ko absorb karte hain.
  2. **CDN / Reverse Proxy Level (L7):** Cloudflare WAF, AWS WAF rate limiters.
  3. **Application Level:** Hamara Redis Token Bucket Rate Limiter sirf legitimate abusive clients aur API fair-usage ko control karta hai.
