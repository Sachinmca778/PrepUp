export const topic118 = {
  meta: {
    name: '118. Redis: Architecture & Internals',
    description: 'Redis in-memory architecture, sub-millisecond latency, single-threaded event loop, epoll I/O multiplexing, Redis 6+ threaded I/O, memory layout aur RESP wire protocol.',
    color: 'rose',
    icon: 'database',
    order: 118,
    category: 'SQL & Database',
  },
  questions: [
    {
      question: 'Redis kya hai aur relational databases (MySQL/PostgreSQL) se fundamentally kaise alag hai?',
      answer: `**Redis (REmote DIctionary Server)** ek open-source, in-memory data structure store hai jo primarily RAM me operate karta hai. Isko as a Database, Cache, Message Broker aur Streaming Engine use kiya jata hai.

\`\`\`
+--------------------------------------------------------------+
|                         APPLICATION                          |
+--------------------------------------------------------------+
             |                                    |
   (Fast Read/Write ~ sub-ms)            (Slow Disk Access ~ 5-20ms)
             v                                    v
+-------------------------+              +---------------------+
|      REDIS (RAM)        |              |  PostgreSQL / MySQL |
|  - In-Memory Data Store |              |  - Disk-based DB    |
|  - Key-Value + Rich DS  |              |  - ACID, Heavy Joins|
+-------------------------+              +---------------------+
\`\`\`

### Fundamental Differences:

| Feature | Redis | PostgreSQL / MySQL |
|---|---|---|
| **Primary Storage** | Primary Memory (RAM) | Secondary Memory (SSD / HDD) |
| **Access Latency** | Sub-millisecond (~100 to 500 microseconds) | 5 to 50 milliseconds |
| **Data Model** | Key-Value + Rich Data Structures (Hash, ZSet, List, Stream) | Relational Tables, Rows, Foreign Keys, Normalization |
| **Transactions** | Lightweight atomic operations & Lua scripts (No rollback on runtime error) | Strict ACID, Multi-table joins, Undo/Redo WAL logs |
| **Primary Role** | Ultra-fast caching, Session store, Rate limiting, Real-time leaderboards | Single source of truth, Complex relational analytics |

**Matlab:** Redis disk I/O ka waiting time eliminate kar deta hai kyunki saara data RAM me rakhta hai. Lekin RAM expensive hoti hai, isliye Redis ko primary relational database ke aage caching aur high-speed operations ke liye deploy kiya jata hai.`,
      tags: 'redis-architecture, fundamentals, in-memory',
      difficulty: 'EASY',
    },
    {
      question: 'Redis itna fast kyun hai? Single thread par 1 Lakh+ QPS kaise handle kar leta hai?',
      answer: `Interview me aksar pucha jata hai: *"Redis single-threaded hone ke bawajood 100,000+ queries per second kaise process kar leta hai?"*

Iske peeche **4 primary architectural reasons** hain:

\`\`\`
                  +--------------------------------+
                  |   Why Redis is Blazing Fast?   |
                  +--------------------------------+
                     /          |            \\
                    /           |             \\
       +--------------+  +---------------+  +---------------------+
       | 1. In-Memory |  | 2. I/O Mux    |  | 3. Lock-Free Single |
       | Operations   |  | (epoll/kqueue)|  |    Thread Core      |
       +--------------+  +---------------+  +---------------------+
                                |
                   +---------------------------+
                   | 4. Highly Optimized C Code|
                   |    Custom Data Structures |
                   +---------------------------+
\`\`\`

### 1. In-Memory RAM Access:
- RAM access latency: **~100 nanoseconds** ($0.0001\\text{ ms}$).
- SSD access latency: **~50 to 150 microseconds** ($0.1\\text{ ms}$).
- RAM mechanical disk se lagbhag **1000x se 100,000x** fast hoti hai. Normal command execution me disk read/write ka zero bottleneck hota hai.

### 2. Lock-Free Single Thread Core (No Concurrency Overhead):
Multi-threaded systems me:
- CPU core switching (context switching) me CPU cycles waste hote hain.
- Shared memory access par race conditions rokne ke liye Mutexes, Locks aur Semaphores lagane padte hain.
- Lock contention (threads waiting for resource) performance gira deti hai.
- **Redis Advantage:** Single-threaded execution hone se **No Context Switching, No Locks, No Deadlocks**. Har command naturally **Atomic** hoti hai.

### 3. Non-Blocking I/O Multiplexing (epoll):
Ek akela main thread Linux ke \`epoll\` system call ke zariye hazaron simultaneous client connections ke network sockets ko listen karta hai bina kisi thread ko block kiye.

### 4. Custom Low-Level C Data Structures:
Redis standard generic libraries use nahi karta, balki custom data structures use karta hai:
- Simple Dynamic String (SDS) instead of raw \`char[]\` (\`strlen\` is $O(1)$).
- SkipLists for Sorted Sets instead of heavy self-balancing Red-Black trees.
- Listpacks & Ziplists for compact memory footprint.`,
      tags: 'redis-internals, performance, single-threaded',
      difficulty: 'MEDIUM',
    },
    {
      question: 'I/O Multiplexing aur Reactor Pattern kya hai? Linux epoll Redis mein kaise kaam karta hai?',
      answer: `Traditional blocking network I/O model me har incoming client connection ke liye ek separate thread spawn karna padta hai:
- 10,000 concurrent clients = 10,000 threads.
- Har thread 1MB stack memory leta hai $\\to$ 10GB RAM sirf idle threads me khatam!
- Operating System context switching me hi CPU chala jata hai.

### Redis Solution: Reactor Pattern + I/O Multiplexer (\`epoll\`)

\`\`\`
Client 1 ---\\
Client 2 ----> [ Network Sockets ]
Client 3 ---/           |
                        v
              [ I/O Multiplexer ] (Linux epoll / macOS kqueue)
                        |
                        | (Notifies only when socket is ready with data)
                        v
               [ File Event Dispatcher ]
                        |
             +----------+----------+
             |                     |
             v                     v
     [ Accept Handler ]    [ Read/Command Handler ]
     (New Connection)      (Executes GET, SET, HSET)
\`\`\`

### Step-by-Step Mechanism:
1. **epoll Registration:** Redis main thread Linux kernel ko bolta hai: *"Yeh 5,000 sockets hain. In par nazar rakho. Jab bhi kisi socket par packet aaye, mujhe notify kar dena."*
2. **Event Loop Notification:** Main thread wait nahi karta. Jaise hi client packet bhejta hai, kernel event trigger karta hai.
3. **File Event Dispatcher:** Dispatcher ready socket ko pick karke uske handler (Command Processor) ko de deta hai.
4. **Execution:** Main thread command execute karke response socket buffer me daal deta hai aur agle ready event par move kar jata hai.

**Result:** Ek akela single thread 50,000+ concurrent network connections ko bina freeze hue handle kar leta hai!`,
      tags: 'reactor-pattern, epoll, io-multiplexing, networking',
      difficulty: 'HARD',
    },
    {
      question: 'Redis single-threaded hai ya multi-threaded? Redis 6.0 Threaded I/O ka actual role kya hai?',
      answer: `Interview ka classic tricky question: *"Redis 6.0 me multi-threading aayi hai, toh kya command execution ab parallel hoti hai?"*

> [!IMPORTANT]
> **Correct Answer:** Redis ka **Command Execution Engine hamesha strictly Single-Threaded** hi rehta hai! Multi-threading sirf **Network Socket Read/Write (I/O)** ke liye introduce ki gayi hai.

\`\`\`
+---------------------------------------------------------------+
|                      Redis Server Process                     |
|                                                               |
|  [Main Thread]  ---> Event Loop (Executes GET, SET, HSET etc.)|
|                                                               |
|  [Worker Thread 1] ---> Network Socket Read/Parsing (Redis 6+)|
|  [Worker Thread 2] ---> Network Socket Writing/Reply (Redis 6)|
|                                                               |
|  [Bio Thread 1]    ---> Async File Close (close-file)         |
|  [Bio Thread 2]    ---> AOF fsync (aof-fsync)                 |
|  [Bio Thread 3]    ---> Async Memory Freeing (UNLINK, lazyfree)|
+---------------------------------------------------------------+
\`\`\`

### Redis 6.0 Multi-Threaded I/O Kyun Chahiye Tha?
Redis me bottleneck CPU core processing nahi tha, balki **Network Socket I/O** tha:
- Jab 100k clients payload bhejte hain, socket se bytes read karna, protocol parse karna aur client response serialize karke socket par likhna bohot saare CPU cycles consume karta tha.

### Solution in Redis 6.0:
1. Naye Worker I/O threads network sockets se raw bytes read aur parse karte hain.
2. Actual **Command Execution abhi bhi strictly Main Thread hi karta hai** (isliye race condition ka zero risk hai, locks ki zaroorat nahi padti).
3. Result client ko wapas socket par write karne ka kaam fir se I/O worker threads ko delegate ho jata hai.

\`\`\`properties
# redis.conf configuration for Threaded I/O
io-threads 4              # 4 core machine ke liye 2 ya 3 threads recommend hoti hain
io-threads-do-reads yes   # Read operations ko bhi worker threads ko delegate karo
\`\`\``,
      tags: 'redis-6, multi-threading, threaded-io',
      difficulty: 'HARD',
    },
    {
      question: 'Redis memory allocator jemalloc aur Memory Fragmentation Ratio (used_memory_rss) kya hai?',
      answer: `Redis saara data RAM me rakhta hai, isliye OS memory management aur fragmentation ko samajhna bohot zaroori hai.

### jemalloc Memory Allocator:
Redis standard glibc \`malloc\` ke bajaye **jemalloc** memory allocator use karta hai:
- Standard malloc memory ko alag-alag chhote chunks me allocate karta hai jisse fragmentation badh jati hai.
- jemalloc fixed-size arenas maintain karta hai small objects ke liye, jisse memory efficiently allocate aur deallocate hoti hai.

### used_memory vs used_memory_rss:

\`\`\`bash
127.0.0.1:6379> INFO memory
# Memory
used_memory:1073741824       # 1 GB (Redis data ne kitni exact RAM li hai)
used_memory_rss:1610612736   # 1.5 GB (OS ne Redis process ko kitni RAM allocate ki hai)
mem_fragmentation_ratio:1.50 # RSS / used_memory
\`\`\`

| Metric | Meaning | Normal Range & Danger |
|---|---|---|
| \`used_memory\` | Redis data objects ka actual size | Application data growth |
| \`used_memory_rss\` | Resident Set Size (Physical RAM pages allocated by OS) | Total server memory footprint |
| \`mem_fragmentation_ratio\` | $\\frac{\\text{used\\_memory\\_rss}}{\\text{used\\_memory}}$ | **1.0 to 1.3:** Healthy<br>**> 1.5:** Heavy fragmentation (RAM waste)<br>**< 1.0:** OS swapping to disk (Fatal latency spike!) |

### Production Fix: Active Defragmentation
Redis 4.0+ me built-in active defragmentation module hota hai jo running server par memory compact kar deta hai:
\`\`\`bash
CONFIG SET activedefrag yes
CONFIG SET active-defrag-ignore-bytes 100mb
CONFIG SET active-defrag-threshold-lower 10
\`\`\``,
      tags: 'memory-management, jemalloc, fragmentation',
      difficulty: 'HARD',
    },
    {
      question: 'RESP (Redis Serialization Protocol) kya hai aur wire par commands kaise format hoti hain?',
      answer: `Redis clients (Lettuce, Jedis, Redisson, redis-py) server se baat karne ke liye **RESP (REdis Serialization Protocol)** use karte hain. Yeh text-based, human-readable aur binary-safe protocol hai.

### Data Types in RESP2:

| First Byte | Type | Example | Meaning |
|---|---|---|---|
| \`+\` | Simple String | \`+OK\\r\\n\` | Status response |
| \`-\` | Simple Error | \`-ERR unknown command\\r\\n\` | Error message |
| \`:\` | Integer | \`:1000\\r\\n\` | Numeric return (e.g., INCR) |
| \`$\` | Bulk String | \`$5\\r\\nhello\\r\\n\` | String of length 5 ("hello") |
| \`*\` | Array | \`*2\\r\\n$3\\r\\nfoo\\r\\n$3\\r\\nbar\\r\\n\` | Array of 2 elements |

### CLI Wire Example:
Jab aap terminal ya client se command run karte hain:
\`\`\`bash
SET mykey "hello"
\`\`\`

TCP socket ke upar wire protocol aisa format hota hai:
\`\`\`text
*3\\r\\n      <- Array of 3 arguments
$3\\r\\n      <- Argument 1 length (3 bytes)
SET\\r\\n     <- Argument 1 data
$5\\r\\n      <- Argument 2 length (5 bytes)
mykey\\r\\n   <- Argument 2 data
$5\\r\\n      <- Argument 3 length (5 bytes)
hello\\r\\n   <- Argument 3 data
\`\`\`

Redis RESP parser isko parse karke execute karta hai aur client ko \`+OK\\r\\n\` reply bhejta hai. Binary safe hone ki wajah se String me JSON, images ya Protobuf binary buffer store kiya ja sakta hai.`,
      tags: 'resp, protocol, serialization',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Redis vs Memcached: Dono in-memory stores me kya major differences hain aur kab kaunsa choose karein?',
      answer: `| Feature | Redis | Memcached |
|---|---|---|
| **Data Structures** | Rich: String, Hash, List, Set, ZSet, Bitmap, HyperLogLog, Stream | Sirf Simple Key-Value (String / Raw Binary Blob) |
| **Persistence** | Snapshot (RDB) + Append-Only Log (AOF) disk par save hota hai | None (Reboot = 100% Data Lost) |
| **Thread Architecture**| Single-Threaded Core + Multi-threaded I/O | Native Multi-Threaded Architecture |
| **Throughput on Simple Key-Value** | ~100k - 200k ops/sec | ~200k - 500k ops/sec (Can saturate 32+ CPU cores easily) |
| **High Availability & Clustering** | Native Master-Replica, Sentinel auto-failover, Redis Cluster (16384 slots) | No native clustering; Client-side consistent hashing |
| **Pub/Sub & Messaging** | Built-in Pub/Sub, Kafka-like Redis Streams | None |
| **Lua Scripting** | Server-side atomic Lua scripts supported | None |

### When to choose Memcached?
- Extreme multi-threaded simple key-value lookups (jahan 32-64 core server par sirf static HTML chunks ya simple tokens cache karne hain).
- Zero complexity chahiye, no persistence needed.

### When to choose Redis?
- Modern web applications ke 95% use cases (Hashes, Leaderboards with ZSet, Task queues with Lists/Streams, Distributed Locks, Rate Limiting).
- Data persistence aur high-availability failover mandatory ho.`,
      tags: 'redis-vs-memcached, architecture-comparison',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Kya Redis command execution freeze ho sakta hai? Production mein kaunse commands single thread ko block kar dete hain?',
      answer: `**Haan!** Chunki Redis command execution strictly **Single-Threaded** hai, agar koi command execute hone me 5 second legi, toh agle 5 second tak **pure world ke sabhi clients ke connections freeze** ho jayenge aur sabhi backend services timeout throw karne lagengi!

### The Top 4 Production Killers:

1. **\`KEYS *\`:**
   - Database ke sabhi 10 Million keys ko linear scan karta hai ($O(N)$).
   - **Fix:** Production me kabhi use na karein! Cursor-based non-blocking **\`SCAN\`** use karein.

2. **Synchronous \`DEL\` on Bigkeys:**
   - Agar kisi Set ya Hash me 10 Lakh items hain, toh \`DEL big_hash\` main thread par synchronous memory cleanup karta hai (takes 2-5 seconds).
   - **Fix:** Hamesha **\`UNLINK\`** use karein (asynchronous background deletion).

3. **\`HGETALL\` / \`SMEMBERS\` on Massive Keys:**
   - Agar Hash me 50,000 fields hain, toh \`HGETALL\` pura object memory me fetch karta hai aur network bandwidth choke karta hai.
   - **Fix:** Cursor-based \`HSCAN\` ya \`SSCAN\` use karein.

4. **Infinite Loops ya Heavy Lua Scripts:**
   - Lua script execute hote waqt koi aur command run nahi ho sakti. Agar Lua script me slow loop hai, toh pura server block ho jayega.
   - **Fix:** Lua scripts ko strictly $O(1)$ ya bounded $O(\\log N)$ operations tak limit karein.

\`\`\`properties
# Hardening redis.conf: Rename dangerous commands in production
rename-command KEYS ""
rename-command FLUSHALL ""
rename-command FLUSHDB ""
\`\`\``,
      tags: 'production-pitfalls, slow-queries, bigkeys',
      difficulty: 'MEDIUM',
    },
  ],
}
