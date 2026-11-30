export const topic119 = {
  meta: {
    name: '119. Redis: Data Structures & Key Operations',
    description: 'Strings & SDS, Hashes with listpack, Lists & BRPOP queues, Sets, SkipList ZSet leaderboards, Bitmaps, HyperLogLog, Geospatial, TTL active/passive eviction, SCAN vs KEYS, aur Pipelining.',
    color: 'teal',
    icon: 'database',
    order: 119,
    category: 'SQL & Database',
  },
  questions: [
    {
      question: 'Redis Strings aur Simple Dynamic String (SDS) internals kaise kaam karte hain? Standard C strings se better kyun hain?',
      answer: `Redis Strings binary-safe hoti hain (text, images, serialized JSON, protobuf buffer sabhi store kar sakte ho). Maximum size: **512 MB**.

### C Strings (\`char[]\`) ki Kamiyaan:
1. **Length Calculation is $O(N)$:** String null-terminated (\`\\0\`) hoti hai, isliye \`strlen()\` poori string scan karta hai.
2. **Buffer Overflow Risk:** Agar naya character append karo aur buffer size chhota ho toh memory overwrite ho jati hai.
3. **Not Binary Safe:** Agar image file me beech me \`\\0\` byte aa gaya, toh C string usko end-of-string maan leti hai.

### Redis SDS (Simple Dynamic String) Architecture:
\`\`\`
+--------+--------+--------+----------------------------+----+
|  len   | alloc  | flags  |  buf[] (Actual characters) | \\0 |
| (size) |(capact)| (type) |  H  e  l  l  o             |    |
+--------+--------+--------+----------------------------+----+
\`\`\`
- **\`len\`:** String length pehle se track hoti hai $\\to$ \`STRLEN\` **$O(1)$** hota hai!
- **\`alloc\`:** Pre-allocated capacity track hoti hai taaki memory re-allocation bar-bar na karni pade.
- **Binary Safe:** Data ke beech me arbitrary null bytes hone par bhi safe rehta hai.

### Three Internal Encodings:
1. **\`int\`:** Agar value 64-bit integer me fit hoti hai (\`SET counter 100\`).
2. **\`embstr\`:** Agar string $\\le 44$ bytes hai. \`redisObject\` aur SDS buffer dono ek hi continuous memory block me allocate hote hain (single malloc, high CPU cache locality).
3. **\`raw\`:** Agar string $> 44$ bytes hai. Two separate memory allocations hoti hain.`,
      tags: 'strings, sds, internals, encodings',
      difficulty: 'MEDIUM',
    },
    {
      question: 'JSON String vs Redis Hash: DTO objects store karne ke liye kaunsa pattern best hai?',
      answer: `Application entities (jaise User Profile ya Product Details) ko Redis me store karne ke do tarike hote hain:
1. Pura object JSON string me serialize karke ek String key me rakhna.
2. Redis **Hash** me field-value pairs ke roop me rakhna.

\`\`\`
String Key: user:1001 -> "{\\"name\\":\\"Aman\\",\\"age\\":25,\\"city\\":\\"Delhi\\"}"

Redis Hash: user:1001
+-------+---------+
| Field | Value   |
+-------+---------+
| name  | "Aman"  |
| age   | "25"    |
| city  | "Delhi" |
+-------+---------+
\`\`\`

### Comparison Matrix:

| Requirement | Store as JSON String | Store as Redis Hash |
|---|---|---|
| **Single Field Update** | Pura JSON read karo, parse karo, update karo, save karo (Race conditions prone!) | \`HSET user:1001 age 26\` (Atomic, sub-ms & safe!) |
| **Partial Fetch** | Pura JSON download karna padega (Bandwidth waste) | \`HGET user:1001 city\` (Sirf needed field aayega) |
| **Nested Objects** | Easy to represent nested JSON trees | Hashes flat hote hain (nested objects stringify karne padenge) |
| **Memory Footprint** | Low to medium | **Ultra-low** jab tak size chhota hai (\`listpack\` compression) |

### Pro-Tip:
- Agar entity ke individual fields frequent update hote hain (jaise \`view_count\`, \`login_status\`), toh **Redis Hash** use karein.
- Agar entity purely read-only cache hai jisme nested sub-arrays hain, toh **JSON String** with \`StringRedisTemplate\` best hai.`,
      tags: 'hash, json-string, object-modeling',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Redis Lists se Producer-Consumer Queue kaise banayein? Blocking pop (BRPOP) polling se better kyun hai?',
      answer: `Redis Lists ordered collections of strings hoti hain, internally **QuickList** (linked list of ziplists/listpacks) ke roop me implement hoti hain.

\`\`\`
Head (Left)                                               Tail (Right)
   +------+      +------+      +------+      +------+
<--| "A"  |<---->| "B"  |<---->| "C"  |<---->| "D"  |-->
   +------+      +------+      +------+      +------+
   LPUSH                                       RPUSH
   LPOP                                        RPOP
\`\`\`

### Producer-Consumer Pattern:
- **Producer:** Queue ke head par task push karta hai: \`LPUSH task_queue '{"jobId": 101}'\`
- **Consumer:** Queue ke tail se task pop karke process karta hai.

### Why Polling with \`RPOP\` is Inefficient?
Agar queue empty hai aur consumer loop me \`RPOP\` chalata rahe:
\`\`\`bash
# Bad polling loop:
while(true) {
    String job = redis.rpop("task_queue");
    if(job == null) Thread.sleep(100); // Wasted CPU cycles & network chatter!
}
\`\`\`

### The Clean Solution: \`BRPOP\` (Blocking Right Pop):
\`BRPOP\` client connection ko Redis server side par block kar deta hai jab tak koi naya item push nahi hota ya timeout nahi hota:

\`\`\`bash
# Consumer worker listens, blocks for up to 30 seconds:
127.0.0.1:6379> BRPOP task_queue 30
# (Server waits... zero CPU usage on client!)

# In another terminal, Producer pushes:
127.0.0.1:6379> LPUSH task_queue "task_991"

# Consumer immediately wakes up with zero latency:
1) "task_queue"
2) "task_991"
\`\`\`

> [!TIP]
> Memory control ke liye \`LTRIM task_queue 0 999\` use karein taaki queue max 1000 items tak hi grow kare!`,
      tags: 'lists, queues, brpop, producer-consumer',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Redis Sets aur Sorted Sets (ZSet) mein kya difference hai? SkipList under the hood kaise kaam karti hai?',
      answer: `### Sets vs Sorted Sets (ZSet):
- **Set:** Unordered collection of unique strings. Membership check \`SISMEMBER\` is **$O(1)$**. Supported operations: \`SINTER\` (Intersection), \`SUNION\` (Union), \`SDIFF\` (Difference).
- **Sorted Set (ZSet):** Har element ke sath ek floating-point **numeric score** hota hai. Elements score ke order me sorted rehte hain.

\`\`\`
Score:       100          250          480          990
Member:    "Pooja"      "Rahul"       "Amit"      "Karan"
              |            |            |            |
              v            v            v            v
           [ Lowest Rank --------------------> Highest Rank ]
\`\`\`

### SkipList Internals (Under the Hood):
ZSet do internal structures ka combination hota hai:
1. **Hash Table:** Member $\\to$ Score lookup in **$O(1)$**.
2. **SkipList:** Multi-level linked list jo $O(\\log N)$ time me search, insert aur range queries deti hai.

\`\`\`
Level 3:  [Head] ------------------------------------> [480] -----------------> [Tail]
Level 2:  [Head] --------------> [250] --------------> [480] -----------------> [Tail]
Level 1:  [Head] -> [100] -----> [250] -----> [300] -> [480] -----> [990] ----> [Tail]
\`\`\`

### Why SkipList instead of Red-Black Tree?
1. **Range Queries:** Range scanning (\`ZRANGEBYSCORE\`) linked list pointers follow karke bohot fast hoti hai, jabki binary tree me in-order traversal slow hota hai.
2. **Simpler Concurrency & Rebalancing:** Tree balance rotations complex hoti hain; SkipList me random node promotion simple probabilistic logic se hoti hai.`,
      tags: 'sets, sorted-sets, skiplist, algorithms',
      difficulty: 'HARD',
    },
    {
      question: 'Real-time Gaming Leaderboard Redis Sorted Sets (ZSet) se kaise design karein?',
      answer: `Gaming applications ya fantasy sports me lakho players ke scores lagatar update hote hain aur real-time top rank display karni hoti hai.

\`\`\`bash
# 1. Player score add ya initialize karna:
# Syntax: ZADD key score member
ZADD leaderboard:weekly 450 "player_101" 920 "player_102" 680 "player_103"

# 2. Player ne game jeeta, score 100 points badhana (Atomic):
ZINCRBY leaderboard:weekly 100 "player_101"   # Score becomes 550

# 3. Top 3 Players fetch karna (Highest score first):
ZREVRANGE leaderboard:weekly 0 2 WITHSCORES
1) "player_102"
2) "920"
3) "player_103"
4) "680"
5) "player_101"
6) "550"

# 4. Kisi player ki exact global rank check karna (0-indexed):
ZREVRANK leaderboard:weekly "player_101"     # Returns 2 (Matlab 3rd rank)

# 5. Player ke aas-paas ke competitors fetch karna (Range by rank):
ZREVRANGE leaderboard:weekly 1 5 WITHSCORES
\`\`\`

### Performance:
- \`ZADD\` and \`ZINCRBY\`: **$O(\\log N)$**
- \`ZREVRANGE\` (top $K$ elements): **$O(\\log N + K)$**
- 10 Million players hone par bhi rank lookup fractions of a millisecond me complete ho jata hai!`,
      tags: 'zset, leaderboard, system-design',
      difficulty: 'EASY',
    },
    {
      question: 'Redis Bitmaps se 100 Million Daily Active Users (DAU) sirf 12MB RAM mein kaise track karein?',
      answer: `Bitmaps koi alag data structure nahi hai; yeh regular Redis String par bit-level operations perform karne ka interface hai.
1 String key 512MB tak ja sakti hai, matlab **4.29 Billion bits**!

### The Problem:
10 Crore (100 Million) users hain. Daily track karna hai kaun login hua aur monthly unique active users nikalne hain.
Agar relational database ya set me 100M IDs store karein $\\to$ gigabytes of memory waste!

### Bitmap Solution:
Har user ki integer ID ko ek single **Bit Position (Offset)** bana do!
- User 42 ne login kiya $\\to$ Bit 42 ko \`1\` set kar do.

\`\`\`bash
# User 42 and User 89 logged in today:
SETBIT dau:2026-11-30 42 1
SETBIT dau:2026-11-30 89 1

# Check if user 42 logged in today (O(1)):
GETBIT dau:2026-11-30 42   # Returns 1

# Total active users today (High-speed hardware POPCOUNT):
BITCOUNT dau:2026-11-30    # Returns 2
\`\`\`

### Retention Analysis with Bitwise Operations (\`BITOP\`):
Kal aur aaj dono din active rehne wale users (Retention):
\`\`\`bash
BITOP AND active_both_days dau:2026-11-29 dau:2026-11-30
BITCOUNT active_both_days  # Total retained users
\`\`\`

**Memory Calculation:**
$$100,000,000\\text{ bits} = \\frac{100,000,000}{8 \\times 1024 \\times 1024} \\approx \\mathbf{11.92\\text{ MB RAM}}!$$`,
      tags: 'bitmaps, dau, memory-optimization',
      difficulty: 'HARD',
    },
    {
      question: 'HyperLogLog kya hai aur 12KB fixed memory mein millions of unique visitors kaise count karta hai?',
      answer: `HyperLogLog (HLL) ek space-efficient **probabilistic data structure** hai jo unique elements (cardinality) count karne ke liye use hota hai.

### Features:
- **Fixed Memory:** Chahe 10 items count karo ya 100 Crore items, memory hamesha **12 KB fixed** rehti hai!
- **Accuracy:** Standard error rate sirf **0.81%** hota hai.

\`\`\`bash
# Track website landing page unique visitors by IP/UserId:
PFADD uv:landing_page "192.168.1.1" "10.0.0.5" "172.16.0.4"
PFADD uv:landing_page "192.168.1.1"    # Duplicate visitor, count will NOT increase

# Get unique count:
PFCOUNT uv:landing_page                # Returns 3

# Weekly unique aggregation:
PFMERGE uv:weekly uv:mon uv:tue uv:wed uv:thu uv:fri uv:sat uv:sun
PFCOUNT uv:weekly
\`\`\`

### Algorithm Principle (Leading Zeroes):
Coin toss analogy: Agar koi bole ki uske coin me lagatar 10 baar Heads aaya, toh mathematically usne lagatar $2^{10} = 1024$ baar toss kiya hoga.
HLL har element ko 64-bit hash me convert karta hai aur hash ke binary representation me maximum leading zeroes observe karke total elements count mathematically estimate karta hai.`,
      tags: 'hyperloglog, cardinality, unique-visitors',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Geospatial coordinates Redis mein kaise store aur query hote hain? Geohash indexing kaise kaam karti hai?',
      answer: `Redis Geospatial latitude aur longitude coordinates store karta hai aur spatial distance queries run karta hai (e.g. Swiggy/Uber: *"Find delivery drivers within 5km"*).

### Under the Hood:
Geospatial koi alag type nahi hai; yeh internally **Sorted Set (ZSet)** par built hai!
Coordinates (lat, lon) ko 52-bit integer **Geohash** me encode kiya jata hai, aur wahi Geohash ZSet ka numeric **score** ban jata hai! Paas-paas ke coordinates ka Geohash score bhi paas-paas hota hai.

\`\`\`bash
# 1. Add Locations (longitude, latitude, member)
GEOADD drivers 77.2090 28.6139 "Driver_Delhi"
GEOADD drivers 77.3910 28.5355 "Driver_Noida"

# 2. Calculate distance between two members:
GEODIST drivers "Driver_Delhi" "Driver_Noida" km    # Returns ~20.4 km

# 3. Search members within 10 km radius:
GEOSEARCH drivers FROMLONLAT 77.2100 28.6150 BYRADIUS 10 km WITHDIST
1) 1) "Driver_Delhi"
   2) "0.1425"
\`\`\``,
      tags: 'geospatial, geohash, location-services',
      difficulty: 'MEDIUM',
    },
    {
      question: 'TTL & Expiration Internals: Jab key ka TTL expire hota hai toh Redis memory kaise free karta hai?',
      answer: `Interview question: *"Jab TTL expire hota hai, kya Redis usi second memory free kar deta hai?"*

> [!IMPORTANT]
> **No!** Har key par timer lagana high CPU overhead create karega. Isliye Redis **2 strategies ka combination** use karta hai:

\`\`\`
                          +--------------------------------+
                          |   How Redis Deletes Expired    |
                          +--------------------------------+
                                   /             \\
                                  /               \\
            +--------------------------+    +--------------------------+
            | 1. Passive Deletion      |    | 2. Active Deletion       |
            | (Lazy on Access)         |    | (Background Periodic)    |
            +--------------------------+    +--------------------------+
            | User tries to access key |    | 10 times every second,   |
            | -> Redis checks expiry   |    | Redis samples 20 keys    |
            | -> If expired, deletes it|    | with TTL -> deletes      |
            |    and returns nil.      |    | expired ones -> repeats! |
            +--------------------------+    +--------------------------+
\`\`\`

1. **Passive (Lazy) Deletion:** Jab koi client key ko access karta hai (\`GET mykey\`), Redis check karta hai ki kya expiry time guzar gaya? Agar haan, toh us key ko memory se delete karta hai aur \`nil\` return karta hai.
2. **Active (Periodic) Deletion:** Agar koi expired key dubara access hi na ho, toh memory full ho sakti hai. Isliye Redis background me har second 10 baar yeh algorithm chalata hai:
   - Expiry database se random 20 keys sample karta hai.
   - Jo expired milti hain unhe delete karta hai.
   - Agar sample me $> 25\\%$ keys expired nikalti hain, toh bina wait kiye turant agla loop chala deta hai!`,
      tags: 'ttl, expiration, passive-deletion, active-deletion',
      difficulty: 'MEDIUM',
    },
    {
      question: 'The Production Killer: KEYS * kyun dangerous hai aur SCAN cursor iteration kaise safe hai?',
      answer: `Production server par \`KEYS *\` execute karna instant outage trigger kar sakta hai!

### \`KEYS *\` Problem:
- Redis single-threaded hai. Agar DB me 10 Million keys hain, \`KEYS *\` sabhi keys ko ek hi command me scan karega.
- Is dauran 5 se 10 second tak Redis CPU 100% par freeze ho jayega.
- Baaki sabhi microservices ke connection pool timeout ho jayenge $\\to$ **Complete Site Outage!**

### Production-Safe Solution: \`SCAN\`
\`SCAN\` cursor-based non-blocking iteration provide karta hai. Yeh database ko chhote chunks me scan karke ek numeric cursor return karta hai:

\`\`\`bash
# Syntax: SCAN <cursor> [MATCH pattern] [COUNT count]

127.0.0.1:6379> SCAN 0 MATCH user:* COUNT 10
1) "17"                               # Next cursor value to use
2) 1) "user:101:profile"              # Batch of matched keys
   2) "user:902:cart"

# Use returned cursor 17 for next iteration:
127.0.0.1:6379> SCAN 17 MATCH user:* COUNT 10
1) "0"                                # Cursor 0 means scan is COMPLETE!
2) 1) "user:555:balance"
\`\`\`

Har iteration ke beech me Redis main thread baaki clients ki incoming requests ko normal sub-millisecond speed par serve karta rehta hai!`,
      tags: 'keys, scan, production-safety, cursor',
      difficulty: 'EASY',
    },
    {
      question: 'Pipelining kya hai aur network Round-Trip Time (RTT) ko 90% kaise reduce karta hai?',
      answer: `Standard request-response model me har command ek network round-trip leti hai:
\`\`\`
Client  --- [ Command: SET k1 v1 ] --->  Redis
Client  <-- [ Reply: +OK ]          ---  Redis   (Wait for 1ms RTT)
Client  --- [ Command: SET k2 v2 ] --->  Redis
Client  <-- [ Reply: +OK ]          ---  Redis   (Wait another 1ms)
\`\`\`
Agar network RTT 1ms hai, toh 10,000 commands execute karne me **minimum 10 seconds** lagenge, chahe Redis server 0.0001ms me process kar raha ho!

### Pipelining Solution:
Client multiple commands ko buffer karta hai aur socket par ek sath bhejta hai bina intermediate replies ka wait kiye:

\`\`\`
Client  === [ SET k1 v1 | SET k2 v2 | SET k3 v3 ... x10,000 ] ===> Redis
Client  <== [ OK | OK | OK ... x10,000 replies ]                 <=== Redis
\`\`\`

\`\`\`bash
# Mass insertion via CLI pipe:
(echo "SET k1 100"; echo "SET k2 200"; echo "GET k1") | redis-cli --pipe
\`\`\`

**Throughput Gain:** Pipelining network socket overheads ko amortize kar deti hai, jisse operations per second 10x se 50x tak badh jate hain!`,
      tags: 'pipelining, rtt, throughput, optimization',
      difficulty: 'MEDIUM',
    },
    {
      question: 'DEL vs UNLINK: Memory deallocation mein asynchronous cleanup kyun prefer karna chahiye?',
      answer: `| Command | Mode | Internal Execution Mechanism |
|---|---|---|
| **\`DEL mykey\`** | **Synchronous (Blocking)** | Main thread key ko keyspace se nikalta hai aur uske saare memory blocks ko **turant usi waqt** deallocate karta hai. |
| **\`UNLINK mykey\`** | **Asynchronous (Non-Blocking)** | Main thread key ko keyspace dictionary se unlink karke client ko turant \`+OK\` return kar deta hai, aur actual memory cleanup background bio-thread ko de deta hai. |

### The Production Risk of \`DEL\`:
Agar \`mykey\` ek normal string hai, toh \`DEL\` sub-microsecond me ho jata hai.
Lekin agar \`mykey\` ek **Bigkey** hai (e.g. 10 Lakh elements ka Set ya 50MB ka Hash), toh \`DEL\` chalate hi Redis main thread memory free karne me 2-3 second tak freeze ho jayega!

> [!IMPORTANT]
> Modern production systems (Redis 4.0+) me keys remove karne ke liye hamesha **\`UNLINK\`** use karein!`,
      tags: 'del-vs-unlink, async-cleanup, bigkeys',
      difficulty: 'MEDIUM',
    },
  ],
}
