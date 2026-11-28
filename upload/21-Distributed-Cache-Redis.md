# ⚡ System Design: Distributed Cache (Redis / Memcached)

> **Important Concepts:** Consistent Hashing, Cache-Aside vs Write-Through, Cache Penetration, Avalanche & Breakdown, Redis Cluster (16,384 Hash Slots), Hotkey Sharding.

---

## 🏛️ High-Level Architecture

```
[ Application Pods (Spring Boot) ]
          │
          ├── Consistent Hashing Client ──> Route by key hash
          │
          ▼
┌─────────────────────────────────────────────────────────────────┐
│                    REDIS DISTRIBUTED CLUSTER                    │
│                                                                 │
│   ┌────────────────────┐ ┌────────────────────┐ ┌─────────────┐ │
│   │ Node 1 (Master)    │ │ Node 2 (Master)    │ │ Node 3 (M)  │ │
│   │ Slots: 0 - 5460    │ │ Slots: 5461 - 10922│ │ 10923-16383 │ │
│   └─────────┬──────────┘ └─────────┬──────────┘ └──────┬──────┘ │
│             │                      │                   │        │
│             ▼                      ▼                   ▼        │
│   ┌────────────────────┐ ┌────────────────────┐ ┌─────────────┐ │
│   │ Node 1 (Replica)   │ │ Node 2 (Replica)   │ │ Node 3 (R)  │ │
│   └────────────────────┘ └────────────────────┘ └─────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Distributed Cache ki zaroorat kyun hoti hai aur Redis vs Memcached me kya difference hai?
**Answer:**
* **Why Distributed Cache?**
  - Application in-memory cache (e.g. Java Guava/Caffeine) single pod ke heap me rehta hai. Pod restart hone par cache lose ho jata hai aur multiple pods ke beech data inconsistent rehta hai. Distributed cache ek central in-memory store provide karta hai.
* **Redis vs Memcached:**

| Feature | Redis | Memcached |
| :--- | :--- | :--- |
| **Data Structures** | Strings, Hashes, Lists, Sets, Sorted Sets, Bitmaps, HyperLogLog, Geospatial | Sirf simple Key-Value Strings |
| **Persistence** | RDB snapshots + AOF (Append-Only File) | Pure in-memory (No persistence) |
| **Replication & HA**| Master-Replica + Sentinel + Redis Cluster | No native clustering (Client-side sharding) |
| **Architecture** | Single-threaded event loop (I/O multiplexing via epoll) | Multi-threaded |
| **Pub/Sub & Lua** | Built-in | Not supported |

---

### Q2: Consistent Hashing kya hai aur Virtual Nodes (Vnodes) data skew ko kaise rokte hain?
**Answer:**
* **Naive Modulo Hashing ka Problem:**
  $$\text{Node Index} = \text{hash}(\text{key}) \pmod N$$
  Agar $N=4$ nodes hain aur ek node crash ho jaye ($N=3$), toh lagbhag **99% keys ka mapping change ho jayega**! Cache miss wave aayegi aur database crash ho jayega.
* **Consistent Hashing Ring:**
  - Hash range $0$ to $2^{32}-1$ ko ek circular ring me visualize karein.
  - Nodes aur Keys dono ring par map hote hain.
  - Key hamesha **Clockwise direction** me chalte hue sabse pehle aane wale node par store hoti hai.
  - Node add ya remove hone par sirf **$\frac{1}{N}$ keys re-distribute** hoti hain!
* **Virtual Nodes (Vnodes):**
  - Physical nodes ring par uneven space le sakte hain (Data skew / Hotspots).
  - Ek physical machine ke 100-200 virtual replicas ring par alag-alag positions par spread kar diye jaate hain (`Node1#1, Node1#2...`). Isse data distribution perfectly uniform ho jata hai.

---

### Q3: Cache Eviction Policies: LRU vs LFU vs Random me kya fark hai?
**Answer:**
Jab Redis ki configured `maxmemory` limit bhar jaye, toh purana data kaise delete ho:
1. **LRU (Least Recently Used):**
   - Jo key sabse lambe samay se read/write nahi hui use delete karo.
   - Ideal for general temporal access patterns.
2. **LFU (Least Frequently Used):**
   - Jis key ka overall access frequency counter sabse kam hai use delete karo.
   - Ideal for long-term popular items (e.g. constant popular products).
3. **Approximated LRU in Redis:**
   - True LRU ke liye Doubly Linked List maintain karni padti hai jo bohot RAM memory leti hai.
   - Redis **Sampled LRU** use karta hai: Randomly 5 keys pick karta hai aur unme se jo sabse purani hoti hai use evict kar deta hai (True LRU jaisi 99% accuracy with zero pointer overhead!).

---

### Q4: 4 Core Cache Invalidation Patterns (Cache-Aside, Write-Through, Write-Behind, Refresh-Ahead):
**Answer:**
* **1. Cache-Aside (Lazy Loading - Most Common):**
  - Read: Check Cache $\rightarrow$ If Miss, Read DB $\rightarrow$ Populate Cache.
  - Write: Write to DB $\rightarrow$ **Evict (Delete) Cache Key** (Never update cache directly to avoid race conditions).
* **2. Write-Through:**
  - Application writes to Cache $\rightarrow$ Cache synchronously writes to DB before acknowledging. Strong consistency, higher write latency.
* **3. Write-Behind (Write-Back):**
  - Application writes to Cache $\rightarrow$ Cache acknowledges instantly $\rightarrow$ Background job batch me DB me persist karta hai.
  - Ultra-fast writes, but risk of data loss if cache node crashes before sync!
* **4. Refresh-Ahead:**
  - Cache access patterns analyze karke key expire hone se theek pehle use automatically DB se re-fetch kar leta hai.

---

### Q5: The 3 Classic Cache Disasters aur unke Production Fixes:
**Answer:**

```
+───────────────────────────────────────────────────────────────────────────────────────────+
| 1. CACHE PENETRATION                                                                      |
| Problem: Attacker aisi key search karta hai jo na Cache me hai na DB me (e.g. id = -9999).|
| Har request DB ko hit karke exhaust karti hai.                                            |
| Fix: 1. Bloom Filter lagayein at edge. 2. Cache Null Object with short TTL (60s).         |
+───────────────────────────────────────────────────────────────────────────────────────────+
| 2. CACHE BREAKDOWN (HOTKEY EXPIRE)                                                        |
| Problem: Virat Kohli profile jaisi super-hot key achanak expire ho gayi. Ek hi millisecond|
| me 50,000 requests cache miss hokar DB par jump karti hain.                               |
| Fix: Mutex Lock (SETNX lock) on DB query OR Logical Early Expiration.                     |
+───────────────────────────────────────────────────────────────────────────────────────────+
| 3. CACHE AVALANCHE                                                                        |
| Problem: Subah 12:00 AM par saari keys ka TTL identical (24 hours) tha, sab ek sath expire|
| ho gayi, pura traffic DB par gir gaya.                                                    |
| Fix: Add Random Jitter to TTL: TTL = 24 hours + Random(0, 300) seconds!                   |
+───────────────────────────────────────────────────────────────────────────────────────────+
```

---

### Q6: Cache Stampede (Thundering Herd) ko XFetch Algorithm se kaise prevent karein?
**Answer:**
Jab heavy computation wali cache entry expire hoti hai, toh simultaneous parallel threads same computation karne lagte hain.
* **Probabilistic Early Recomputation (XFetch Algorithm):**
  $$\text{Recompute if: } -\beta \times \delta \times \ln(\text{random}()) > (\text{expiry} - \text{now})$$
  - Jaise-jaise key expiration ke kareeb aati hai, random probability badhti rehti hai.
  - Sirf **ek single lucky thread** key expire hone se pehle hi background me use refresh kar leta hai! Baaki saare users ko hamesha instant cache hit milta hai. Zero stampede!

---

### Q7: Redis Cluster Architecture: 16,384 Hash Slots kaise kaam karte hain?
**Answer:**
* Redis Cluster me data consistent hashing ring ke bajaye **16,384 fixed Hash Slots** me divide hota hai:
  $$\text{Slot} = \text{CRC16}(\text{key}) \pmod{16384}$$
* **3 Masters Example:**
  - Master A: Slots 0 - 5460
  - Master B: Slots 5461 - 10922
  - Master C: Slots 10923 - 16383
* **Hash Tags `{...}` for Multi-Key Operations:**
  Agar aapko Redis transaction me `user:101:profile` aur `user:101:orders` ko same node par rakhna ho:
  Key me curly braces lagayein: `{user:101}:profile` aur `{user:101}:orders`.
  Redis sirf `{...}` ke andar ke text ka hash nikalta hai, guarantee karte hue ki dono keys **same physical node** par land karengi!

---

### Q8: Single Hot-Key Problem (e.g. Flash Sale Item) ko ek Redis node crash karne se kaise bachayein?
**Answer:**
Agar ek product key par 200,000 QPS aaye, toh Redis cluster ka wahi single master node CPU 100% ho kar crash ho jayega.
* **Technique 1: Key Sharding / Salt Addition:**
  - Key ko $N$ copies me replicate karo: `product:101:shard_1` to `product:101:shard_10`.
  - Har application pod randomly kisi ek shard se read karega. Traffic 10 alag physical Redis nodes me evenly distribute ho jayega!
* **Technique 2: Near-Cache (Local In-Memory Cache in Spring Boot):**
  - Guava / Caffeine cache me hot key ko 5-10 seconds ke liye locally store kar lo. Redis network call 99% eliminate ho jati hai.

---

### Q9: Memory Optimization in Redis: Ziplist aur Intset ka role:
**Answer:**
Redis C language me likha gaya hai aur low-level memory optimizations support karta hai:
1. **Intset:** Agar Set ke andar sirf chhote integers hon, toh hashtable ke bajaye continuous memory block (sorted integer array) use karta hai. Memory 80% bachti hai!
2. **Ziplist (Listpack):** Chhote hashes aur lists ke liye pointer overhead eliminate karke compact serialized byte array use karta hai.
3. *Production Advice:* Hamesha `maxmemory` hard cap set karein aur `maxmemory-policy allkeys-lru` enable karein.

---

### Q10: Multi-Region Active-Active Redis Replication (CRDTs):
**Answer:**
Agar US-East aur EU-West dono me Redis ho:
- **Conflict-Free Replicated Data Types (CRDTs):**
  - Counters aur Sets aapas me asynchronously merge ho jaate hain bina kisi distributed locks ke:
    $$\text{Total} = \text{Count}(\text{US}) + \text{Count}(\text{EU})$$
  - Redis Enterprise active-active cross-region georeplication me CRDT engine use karta hai for zero-latency local reads/writes!
