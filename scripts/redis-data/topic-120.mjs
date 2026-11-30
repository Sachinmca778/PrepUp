export const topic120 = {
  meta: {
    name: '120. Redis: Caching Patterns & Disaster Recovery',
    description: 'Cache-Aside, Write-Behind, Dual-write race conditions, Cache Penetration (Bloom Filter), Cache Breakdown (Mutex Lock), Cache Avalanche (TTL Jitter), Eviction policies aur Sampled LRU/LFU.',
    color: 'amber',
    icon: 'database',
    order: 120,
    category: 'SQL & Database',
  },
  questions: [
    {
      question: 'Cache-Aside (Lazy Loading) Pattern kya hai aur Read/Write flow kaise kaam karta hai?',
      answer: `**Cache-Aside (Lazy Loading)** enterprise applications me sabse widely used caching pattern hai. Isme application directly Cache aur Database dono ko orchestrate karti hai.

\`\`\`
                      [ Client Request ]
                               |
                               v
                       [ Application ]
                        /           \\
           1. Check    /             \\  3. If Cache Miss,
              Cache   /               \\    Query DB
                     v                 v
            +---------------+   2. Hit?   +---------------+
            |  Redis Cache  | <---------- |  Database     |
            +---------------+  Populate   +---------------+
\`\`\`

### Read Flow:
1. Application sabse pehle Redis cache me key check karti hai (\`GET user:101\`).
2. **Cache Hit:** Agar data mil gaya, toh directly client ko return kar deti hai (Database query zero!).
3. **Cache Miss:** Agar key nahi mili:
   - Application Database se query execute karti hai.
   - Us data ko Redis cache me set karti hai with TTL (\`SETEX user:101 3600 data\`).
   - Response client ko bhejti hai.

### Write Flow:
Jab user profile update hoti hai:
1. Application Database me row update karti hai.
2. Application Redis cache se purani key ko **DELETE (evict)** kar deti hai!

### Pros & Cons:
- ✅ **Resilient:** Agar Redis temporarily crash bhi ho jaye, application direct DB se queries chala sakti hai.
- ✅ **Lazy:** Sirf wahi data RAM me store hota hai jisko users actually read karte hain (RAM wastage zero).
- ❌ **Cache Miss Penalty:** Pehli request par hamesha DB lookup ka extra latency overhead hota hai.`,
      tags: 'cache-aside, lazy-loading, caching-patterns',
      difficulty: 'EASY',
    },
    {
      question: 'Read-Through, Write-Through aur Write-Behind (Write-Back) caching patterns mein kya antar hai?',
      answer: `| Pattern | How it Works | Consistency | Write Latency | Risk |
|---|---|---|---|---|
| **Cache-Aside** | Application explicitly cache aur DB dono se alag-alag baat karti hai | Eventual | Normal (DB write) | Stale data if eviction fails |
| **Read-Through** | Application sirf Cache se mangti hai; Cache provider internally DB se fetch karke populate karta hai | High | Normal | Cache abstraction dependency |
| **Write-Through** | Application Cache par write karti hai; Cache provider **synchronously** DB me bhi wahi data likhta hai | **Strong** | High (RAM + Disk dono ka wait) | None |
| **Write-Behind (Write-Back)** | Application sirf Cache me write karti hai; background worker **asynchronously** batches me DB me persist karta hai | Eventual | **Ultra-Fast (sub-ms)** | **Data Loss Risk** agar worker persist karne se pehle Redis crash ho jaye! |

### Real-World Use Cases:
- **Write-Through:** Financial ledgers, customer contact details jahan zero data loss aur immediate consistency chahiye.
- **Write-Behind:** YouTube video view counter, Game leaderboards, IoT sensor telemetry jahan 100,000 writes/sec aate hain aur agar crash me 1-2 second ka count loss ho jaye toh chalta hai.`,
      tags: 'caching-patterns, write-through, write-behind',
      difficulty: 'MEDIUM',
    },
    {
      question: 'The Classic Dual-Write Inconsistency Problem: DB update par cache update karein ya delete?',
      answer: `Interview ka famous question: *"Jab Database update hota hai, toh Cache me naya data update karna chahiye ya key delete karni chahiye?"*

### Problem 1: DB Update -> Phir Cache Update (Concurrent Race Condition):
Do concurrent threads aate hain:
\`\`\`
Thread A (Write): Update balance to 100
Thread B (Write): Update balance to 200

Timeline:
1. Thread A -> Updates DB to 100
2. Thread B -> Updates DB to 200
3. Thread B -> Updates Cache to 200
4. Thread A -> (Delayed network) Updates Cache to 100!

Final DB State:    200
Final Cache State: 100  <=== DIRTY DATA! Permanent Inconsistency!
\`\`\`

### Problem 2: Cache Delete Pehle -> Phir DB Update (Stale Read Problem):
\`\`\`
Thread 1 (Write): Delete cache key -> (Network pause) -> DB update to 200
Thread 2 (Read):  Cache miss! -> Reads old value 100 from DB -> Sets Cache to 100!
Thread 1 (Write): Finally finishes DB update to 200.

Final DB State:    200
Final Cache State: 100  <=== DIRTY DATA AGAIN!
\`\`\`

### The Industry Standard Best Practice:
> [!IMPORTANT]
> **Hamesha Pehle Database Update karein $\\to$ Phir Redis Cache se key DELETE (evict) karein!**

Agla read aayega, Cache Miss hoga, DB se fresh committed data read hoga, aur cache populate ho jayega.

### Production Safety Net: Delayed Double Delete
Agar extreme consistency chahiye:
\`\`\`java
public void updateUser(User user) {
    redisTemplate.delete("user:" + user.getId());  // 1. Delete cache
    userRepository.save(user);                     // 2. Update DB
    
    // 3. 500ms baad async thread se doobara delete karein
    taskScheduler.schedule(() -> {
        redisTemplate.delete("user:" + user.getId());
    }, Instant.now().plusMillis(500));
}
\`\`\``,
      tags: 'dual-write, cache-consistency, race-condition, delayed-double-delete',
      difficulty: 'HARD',
    },
    {
      question: 'Cache Penetration Disaster kya hai aur Null Caching + Bloom Filter se ise kaise permanently solve karein?',
      answer: `### The Disaster (Cache Penetration):
Malicious bots ya attackers aise IDs ke liye massive requests bhejte hain jo database me exist hi nahi karti (e.g. \`GET /api/user/-999999\` ya random UUIDs).

\`\`\`
Attacker ---> [ Cache Miss ] ---> [ Hit Database ] ---> (Returns NULL)
Attacker ---> [ Cache Miss ] ---> [ Hit Database ] ---> (Returns NULL)
                                          |
                              (100,000 malicious req/sec)
                                          v
                              [ DATABASE CRASHES! ]
\`\`\`
Chunki data Redis me kabhi nahi hota, **har request directly database ko hit karti hai**. Cache layer completely useless ho jati hai!

---

### Solution 1: Null Value Caching with Short TTL
Jab DB se query chale aur record \`null\` mile, toh Redis me ek dummy placeholder value (e.g. \`"@@NULL@@"\`) set kar do chhotey TTL ke sath (e.g. 60 seconds).
Subsequent requests cache hit maanege aur DB bacha rahega.

---

### Solution 2: Bloom Filter (Production Standard)
Agar attacker har baar naya random ID generate kare, toh Null Caching se Redis memory useless keys se bhar jayegi. Iska permanent solution hai **Bloom Filter**!

\`\`\`
[ Request: ID 99999 ] 
        |
        v
[ Check Bloom Filter ]
   /              \\
  /                \\
(Bit is 0)        (All bits are 1)
  |                  |
Definitely         Ho sakta hai exist kare
NOT in DB!           |
  |                  v
[ Return 404 ]    [ Check Redis Cache ]
(DB saved!)          |
                  [ Check DB ]
\`\`\`

- **Guaranteed Negative:** Agar Bloom Filter bolta hai key nahi hai, toh **100% guarantee** hai ki DB me nahi hai $\\to$ Request ko foran 404 return kar do bina Cache ya DB ko chhue!
- **RedisBloom Commands:**
\`\`\`bash
BF.RESERVE product_bloom 0.01 1000000   # 1% error rate, 1M items
BF.ADD product_bloom "prod_101"
BF.EXISTS product_bloom "prod_999999"   # Returns 0 -> REJECT IMMEDIATELY!
\`\`\``,
      tags: 'cache-penetration, bloom-filter, null-caching, security',
      difficulty: 'HARD',
    },
    {
      question: 'Cache Breakdown (Hotkey Expiry) kya hai aur Distributed Mutex Lock (SETNX) se kaise bachayein?',
      answer: `### The Disaster (Cache Breakdown / Hot Key Expiry):
Socho ek **super-hot key** hai (e.g. Flash sale iPhone price ya World cup match score). Is single key par **50,000 requests per second** aa rahi hain.

\`\`\`
t = 12:00:00  ---> Cache Hit (50k req/s served from RAM smoothly)
t = 12:00:01  ---> Cache TTL EXPIRES!
t = 12:00:01.001 -> 50,000 threads simultaneously face Cache Miss!
                      |
                      v
           [ SELECT * FROM products WHERE id = 'iphone' ]
                      |
                      v
             [ DATABASE COLLAPSE! ]
\`\`\`

---

### Fix 1: Distributed Mutex Lock (\`SETNX\`)
Cache miss hone par sabhi threads ko DB query karne ki permission mat do. Sirf wahi thread DB query karega jo **Distributed Mutex Lock** acquire karega:

\`\`\`java
public Product getProduct(Long id) {
    String cacheKey = "product:" + id;
    Product product = getFromCache(cacheKey);
    if (product != null) return product;

    // Cache Miss -> Try acquiring mutex lock with 10s TTL
    String lockKey = "lock:product:" + id;
    Boolean acquired = redisTemplate.opsForValue()
        .setIfAbsent(lockKey, "LOCKED", Duration.ofSeconds(10));

    if (Boolean.TRUE.equals(acquired)) {
        try {
            // Re-check cache (Double-Checked Locking)
            product = getFromCache(cacheKey);
            if (product != null) return product;

            product = productRepository.findById(id).orElse(null);
            setToCache(cacheKey, product, Duration.ofHours(1));
            return product;
        } finally {
            redisTemplate.delete(lockKey);
        }
    } else {
        // Lock nahi mila -> Chhota sleep karo aur cache se retry karo
        try { Thread.sleep(50); } catch (Exception e) {}
        return getProduct(id);
    }
}
\`\`\`

---

### Fix 2: Logical Expiry (Never Physically Expire)
Physical Redis TTL set hi mat karo (\`TTL = -1\`). Object JSON ke andar ek field rakho \`logicalExpireAt\`.
Jab \`currentTime > logicalExpireAt\` ho, toh stale data turant user ko return kar do aur background async thread se DB query karke cache refresh karwa lo!`,
      tags: 'cache-breakdown, hot-key, mutex-lock, logical-expiry',
      difficulty: 'HARD',
    },
    {
      question: 'Cache Avalanche Disaster kya hai aur Randomized TTL Jitter ise kaise rokti hai?',
      answer: `### The Disaster (Cache Avalanche):
1. **Scenario A:** Raat ko 12:00 baje cron job ne 10 Lakh products ka cache banaya sabhi par \`TTL = 24 Hours\` laga kar. Agle din theek 12:00 baje sabhi 10 Lakh keys **ek hi second me expire** ho gayi!
2. **Scenario B:** Redis server crash ho gaya ya network disconnect ho gaya.

Result: Lakhon requests ek sath database par break ho jati hain $\\to$ **Database Crash $\\to$ Full System Outage!**

---

### Fix 1: Randomized TTL Jitter
Uniform TTL kabhi mat rakho! Hamesha base TTL ke sath ek random jitter (variance) add karein:

\`\`\`java
// Anti-Avalanche Jitter Formula
int baseTTL = 3600; // 1 hour
int randomJitter = new Random().nextInt(600); // 0 to 10 minutes random offset

int finalTTL = baseTTL + randomJitter; // 3600s to 4200s
redisTemplate.opsForValue().set(key, value, Duration.ofSeconds(finalTTL));
\`\`\`
Isse sabhi keys ka expiry time fail jata hai aur database load evenly distribute ho jata hai.

---

### Fix 2: Multi-Level Caching (L1 Caffeine + L2 Redis)
\`\`\`
[ Application Instance ]
        |
        v
[ L1 Local Cache: Caffeine ] (Ultra-fast, in JVM Heap, 30s TTL)
        |
     (Miss)
        v
[ L2 Distributed Cache: Redis ] (Shared across instances, 1hr TTL)
        |
     (Miss)
        v
[ Database ]
\`\`\`
Agar Redis node down bhi ho jaye, toh local L1 cache short duration ke liye traffic absorb kar legi.`,
      tags: 'cache-avalanche, jitter, multi-level-cache',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Cache Stampede (Dogpiling) kya hai aur XFetch probabilistic algorithm kaise kaam karta hai?',
      answer: `### What is Cache Stampede?
Stampede tab hota hai jab koi cached value calculate karne me **heavy CPU/DB time** lagta hai (e.g. 5-second complex analytical report ya recommendation engine).
Jab yeh key expire hoti hai, 100 concurrent requests ek sath wahi expensive 5-second calculation run karne lagti hain.

### The Solution: Probabilistic Early Expiry (XFetch Algorithm)
Yeh algorithm mathematical formula se key expire hone se **kuch second pehle hi** randomly evaluate karta hai ki kya ise refresh kar lena chahiye:

$$\\Delta \\times \\beta \\times \\ln(\\text{random}()) > \\text{expiry} - \\text{now}$$

- $\\Delta$: Value calculate karne me kitna time laga tha.
- $\\beta$: Aggressiveness constant ($> 0$).
- $\\text{random}()$: Random number between 0 and 1.

**Fayda:** Expiry timestamp aane se pehle hi koi ek lucky request background me fresh value compute karke cache refresh kar deti hai. End users ko **kabhi bhi latency spike nahi dekhni padti!**`,
      tags: 'cache-stampede, xfetch, algorithms',
      difficulty: 'HARD',
    },
    {
      question: 'Redis Memory Full hone par 8 Eviction Policies mein se kaunsi choose karni chahiye?',
      answer: `Jab Redis used memory \`maxmemory\` limit tak pahunchti hai, Redis naye writes par apni **Eviction Policy** chalata hai.

\`\`\`
                      +-----------------------------+
                      | Redis Eviction Policies (8) |
                      +-----------------------------+
                                     |
         +---------------------------+---------------------------+
         |                                                       |
         v                                                       v
  [ All Keys Space ]                                      [ Volatile Keys (With TTL) ]
  - allkeys-lru (Least Recently Used)                    - volatile-lru
  - allkeys-lfu (Least Frequently Used)                  - volatile-lfu
  - allkeys-random                                       - volatile-random
                                                         - volatile-ttl (Shortest TTL first)
                                                         - noeviction (Default: Return OOM error)
\`\`\`

| Policy | Behavior | Best Production Use Case |
|---|---|---|
| **\`noeviction\`** | **(Default)** Write reject karta hai: \`OOM command not allowed\`. Reads kaam karte hain. | **Primary Database ya Job Queue** jahan data loss bilkul nahi chahiye! |
| **\`allkeys-lru\`** | Least Recently Used key ko pure DB se delete karta hai. | **Standard Caching (90% web apps)** jahan power-law recency distribution hai. |
| **\`allkeys-lfu\`** | Least Frequently Used key ko delete karta hai (tracks access count). | Long-tail apps jahan purani viral items protected rehni chahiye. |
| **\`volatile-lru\`** | Sirf TTL wali keys me se LRU delete karega. | Mixed DB: Kuch keys permanent hain, kuch cache hain. |
| **\`volatile-ttl\`** | Nearest expiry wali key ko pehle delete karega. | Prioritize deleting keys that are about to die anyway. |`,
      tags: 'eviction-policies, maxmemory, lru, lfu',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Redis Sampled LRU vs True LRU: Redis true LRU use kyun nahi karta?',
      answer: `Standard True LRU implement karne ke liye ek **Doubly-Linked List + Hash Map** chahiye hota hai (jaise Java ka \`LinkedHashMap\`).

### True LRU Ka Problem in Redis:
1. **Massive Memory Overhead:** Har key ke liye 2 extra pointers (\`prev\` aur \`next\`) chahiye $\\to$ **16-24 bytes extra per key**. Agar 50 Million keys hain, toh 1 GB se zyada RAM sirf pointers me waste ho jayegi!
2. **Locking & CPU Overhead:** Har read request par linked list ke head par node move karni padti hai, jo CPU cache invalidate karta hai.

### Redis Sampled LRU Algorithm:
Redis exact LRU ke bajaye ek **Approximated Sampled Algorithm** use karta hai:

\`\`\`
Full Keyspace (Millions of keys)
        |
        v  (Pick 5 random keys: sample)
[ Key A (Idle: 10s) | Key B (Idle: 400s) | Key C (Idle: 2s) | Key D (Idle: 90s) | Key E (Idle: 50s) ]
        |
        v  (Pick maximum idle time: 400s)
[ Evict Key B! ]
\`\`\`

1. Jab memory full hoti hai, Redis database se randomly $N$ keys pick karta hai (default $N = 5$).
2. Un 5 keys me se jiska idle time sabse zyada hota hai, use evict kar deta hai.
3. Iska accuracy True LRU ke **99% close** hota hai, jabki **RAM overhead zero** hota hai!

\`\`\`properties
# redis.conf
maxmemory-samples 5    # Default 5 (Fast and accurate)
maxmemory-samples 10   # Extremely close to true LRU (slightly more CPU)
\`\`\``,
      tags: 'sampled-lru, true-lru, memory-efficiency',
      difficulty: 'HARD',
    },
    {
      question: 'LRU vs LFU: Cache Pollution problem kya hai aur LFU logarithmic counter ise kaise solve karta hai?',
      answer: `### Where LRU Fails: The "Cache Pollution" Problem
Imagine karo:
- Key \`product:iphone\` pichle 6 mahine se daily 1 Lakh baar access ho rahi hai.
- Achanak raat ko ek batch script chali jo 10 Lakh purani inactive keys ko ek baar scan karti hai.
- **LRU Bug:** Saari useless purani keys "recently accessed" ban gayi, aur sabse important \`product:iphone\` cache se evict ho gayi! 🤦‍♂️

### The LFU (Least Frequently Used) Solution:
Redis 4.0+ ne LFU introduce kiya. Yeh har key ke **access frequency count** ko track karta hai:
- Bhale hi koi key 1 second pehle read hui ho, agar uska overall frequency count low hai toh wo evict ho sakti hai.
- Key \`product:iphone\` ka frequency counter high hai, isliye wo bachi rahegi!

### 24-bit LFU Counter Internals:
Redis har object header ke 24 bits ko split karta hai:
- **16 bits:** Last decay time (timestamp).
- **8 bits:** Logarithmic access counter (0 to 255). Counter linear nahi badhta, probabilistic curve follow karta hai taaki 8 bits me 1 Million hits represent ho sakein.

\`\`\`properties
# redis.conf tuning
lfu-log-factor 10     # Counter badhane ke liye kitne hits chahiye
lfu-decay-time 1      # Kitne minutes bina hit ke counter 1 step down ho jaye
\`\`\``,
      tags: 'lru-vs-lfu, cache-pollution, logarithmic-counter',
      difficulty: 'HARD',
    },
  ],
}
