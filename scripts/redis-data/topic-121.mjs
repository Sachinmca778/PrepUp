export const topic121 = {
  meta: {
    name: '121. Redis: Messaging, Lua & Distributed Locks',
    description: 'Pub/Sub limitations vs Kafka-like Streams, Consumer Groups, PEL & XACK, MULTI/EXEC why no rollback, Lua scripting atomicity, Distributed Locks, SETNX flaws, Redlock aur Redisson Watchdog.',
    color: 'rose',
    icon: 'database',
    order: 121,
    category: 'SQL & Database',
  },
  questions: [
    {
      question: 'Redis Pub/Sub kya hai aur production mission-critical tasks mein ise use karna risky kyun hai?',
      answer: `Redis Pub/Sub publisher aur subscriber ke beech decoupled communication banata hai channels ke through:

\`\`\`
                  [ Publisher (Service A) ]
                              |
               PUBLISH news:sports "India Won!"
                              |
                              v
                   [ Channel: news:sports ]
                    /          |          \\
                   /           |           \\
                  v            v            v
            [ Client 1 ]  [ Client 2 ]  [ Client 3 ]
\`\`\`

\`\`\`bash
127.0.0.1:6379> SUBSCRIBE news:sports
127.0.0.1:6379> PUBLISH news:sports "Match Update!"
\`\`\`

### The Fatal Flaws in Production:
> [!WARNING]
> Mission-critical jobs (Orders, Payments, Important notifications) ke liye **Redis Pub/Sub kabhi use mat karna**!

1. **Fire-and-Forget (No Persistence):** Messages memory ya disk par store **nahi** hote. Agar subscriber 10 millisecond ke liye bhi network glitch se disconnect hua, toh us dauran aayi **sab messages permanently lost**!
2. **No Message Acknowledgments (No ACK):** Publisher ko pata nahi chalta ki worker ne message process kiya ya throw kar diya.
3. **No Consumer Groups (Load Balancing Impossible):** Agar 3 instances subscribe karengi, toh teeno ko duplicate message milega. Work partition / load balance nahi ho sakta.
4. **Buffer Overflow Kills Clients:** Agar publisher fast message bheje aur subscriber slow process kare, toh \`client-output-buffer-limit\` exceed hote hi Redis subscriber connection kill kar dega.

**Good Use Cases:** Live chat WebSocket sync, Config change reload broadcast.`,
      tags: 'pub-sub, messaging, production-risks',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Redis Streams (Kafka in Redis) kaise kaam karta hai? Message ID format aur Consumer Groups kya hain?',
      answer: `Redis 5.0 ne introduce kiya **Redis Streams**. Yeh ek append-only log data structure hai jo Apache Kafka ke model par based hai.

\`\`\`
Stream: orders
[ ID: 1733010000000-0 ] -> { user_id: "101", amount: "5000" }
[ ID: 1733010001000-0 ] -> { user_id: "102", amount: "1200" }
\`\`\`

### 1. Persistent & Ordered:
Messages disk par persist hote hain (RDB/AOF) aur replayable hote hain.
Har message ko ek strictly increasing ID milti hai: \`<timestampInMs>-<sequenceNumber>\` (e.g. \`1733010000000-0\`).

### 2. Consumer Groups (Parallel Load Balancing):
Consumer Groups multiple workers ko ek stream ke messages divide karke process karne ki suvidha dete hain:

\`\`\`
                         [ Stream: orders ]
                                 |
                     [ Consumer Group: order-workers ]
                     /               |               \\
                    /                |                \\
                   v                 v                 v
            [ Consumer A ]     [ Consumer B ]    [ Consumer C ]
            (Processes #1)     (Processes #2)    (Processes #3)
\`\`\`

\`\`\`bash
# Append message to stream (* means auto-generate ID):
XADD orders * user_id 101 item "laptop" amount 50000

# Create Consumer Group:
XGROUP CREATE orders order-workers 0 MKSTREAM

# Worker A reads new unconsumed message (indicated by '>'):
XREADGROUP GROUP order-workers consumer-A COUNT 1 BLOCK 2000 STREAMS orders >
\`\`\``,
      tags: 'redis-streams, consumer-groups, event-log, kafka-alternative',
      difficulty: 'HARD',
    },
    {
      question: 'Streams Fault Tolerance: Pending Entries List (PEL), XACK aur Dead Consumer recovery kaise hoti hai?',
      answer: `### 1. Pending Entries List (PEL) & \`XACK\`:
Jab Consumer A koi message read karta hai:
- Message stream se delete nahi hota. Message **PEL (Pending Entries List)** me chala jata hai.
- Consumer A database update karta hai aur Redis ko **\`XACK\`** bhejta hai.
- \`XACK\` milne par Redis us message ko PEL se remove karta hai.

\`\`\`bash
# Consumer finishes processing:
XACK orders order-workers 1733010000000-0

# Check unacknowledged pending messages:
XPENDING orders order-workers - + 10
\`\`\`

---

### 2. Dead Consumer Recovery (\`XAUTOCLAIM\`):
Agar Consumer A message read karne ke theek baad crash ho gaya (JVM OOM ya node reboot):
Wo message PEL me atka rahega aur kabhi acknowledge nahi hoga.

Doosra worker (Consumer B) stuck messages ko auto-claim kar sakta hai:
\`\`\`bash
# Claim messages that have been idle for > 60,000ms (1 minute):
XAUTOCLAIM orders order-workers consumer-B 60000 0-0 COUNT 10
\`\`\`
Yeh mechanism **At-least-once Delivery** guarantee provide karta hai bina kisi message loss ke!`,
      tags: 'streams, fault-tolerance, pel, xack, xautoclaim',
      difficulty: 'HARD',
    },
    {
      question: 'Redis Transactions (MULTI/EXEC) rollback kyun nahi karti? SQL transactions se kaise alag hai?',
      answer: `Redis transactions \`MULTI\`, \`EXEC\`, \`DISCARD\`, \`WATCH\` commands use karti hain.

\`\`\`bash
127.0.0.1:6379> MULTI
OK
127.0.0.1:6379(TX)> SET balance 1000
QUEUED
127.0.0.1:6379(TX)> INCR string_key        # RUNTIME ERROR! String par numeric increment!
QUEUED
127.0.0.1:6379(TX)> SET status "COMPLETED"
QUEUED
127.0.0.1:6379(TX)> EXEC
1) OK
2) (error) ERR value is not an integer     # FAILED!
3) OK                                      # EXECUTED ANYWAY! (NO ROLLBACK!)
\`\`\`

> [!WARNING]
> **SQL Transactions:** Agar ek command fail hui, toh poora transaction **ROLLBACK** ho jata hai.
> **Redis:** Runtime error par **ROLLBACK NAHI HOTA!** Baaki commands execute ho jati hain.

### Why Redis Creators Avoided Rollback:
1. **Speed & Simplicity:** Rollback capability maintain karne ke liye complex undo-logs aur page locks chahiye hote hain, jo Redis ki core speed ko hurt karte.
2. **Developer Programming Bug:** Wrong command syntax ya type mismatch application developer ka bug hai, database state ka runtime error nahi.

> [!TIP]
> Agar aapko true conditional execution aur rollback-like safety chahiye, toh **MULTI/EXEC ke bajaye LUA SCRIPTING use karein!**`,
      tags: 'transactions, multi-exec, no-rollback, internals',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Optimistic Concurrency Control with WATCH: Check-And-Set (CAS) kaise implement hota hai?',
      answer: `\`WATCH\` command CAS (Check-And-Set) pattern implement karti hai:
Yeh transaction execute hone se pehle specific keys ko monitor karti hai. Agar koi doosra client un keys ko modify kar deta hai, toh current transaction **abort** ho jata hai (\`nil\` return hota hai).

\`\`\`bash
# Client 1 wants to deduct 200:
127.0.0.1:6379> WATCH account:balance
OK
127.0.0.1:6379> MULTI
OK
127.0.0.1:6379(TX)> DECRBY account:balance 200
QUEUED

# (Meanwhile, Client 2 modifies account:balance from another thread!)
# SET account:balance 9999

# Client 1 tries to commit:
127.0.0.1:6379(TX)> EXEC
(nil)     <=== ABORTED! Key was modified by someone else!
\`\`\`

Application is abort ko catch karke fresh balance read karegi aur transaction retry karegi.`,
      tags: 'watch, optimistic-locking, cas, transactions',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Lua Scripting in Redis: Server-side atomic execution ke kya faayde hain?',
      answer: `Redis me embedded Lua interpreter shamil hai. Lua scripts Redis ko supercharged bana deti hain:

### 3 Major Advantages:
1. **Absolute Atomicity:** Script poori tarah se atomic execute hoti hai. Jab tak Lua script chal rahi hai, koi doosra client na read kar sakta hai na write (Zero Race Conditions!).
2. **Zero Network Latency Overheads:** Multi-step business logic server-side par ek hi command me execute ho jata hai. 5 network round-trips ka wait nahi karna padta.
3. **Replaces Complex Transactions:** If-else conditions aur validations script ke andar safely handle ho jate hain.

### Execution Optimization: \`SCRIPT LOAD\` & \`EVALSHA\`
Har request par badi script network par bhejne ke bajaye use SHA1 hash se call kiya jata hai:
\`\`\`bash
# 1. Load script into Redis once:
$ redis-cli SCRIPT LOAD "return redis.call('GET', KEYS[1])"
"4325a73e6a4b3d75c13b28b789123456789abcde"

# 2. Execute by SHA1 hash (sub-millisecond):
$ redis-cli EVALSHA 4325a73e6a4b3d75c13b28b789123456789abcde 1 mykey
\`\`\``,
      tags: 'lua-scripting, eval, evalsha, atomicity',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Atomic Flash-Sale Stock Deduction Lua script kaise likhein taaki overselling na ho?',
      answer: `E-commerce flash sale me agar stock 1 bacha hai aur 100 concurrent requests ek sath aati hain:
Agar Java code me \`GET stock\` $\\to$ \`if(stock >= 1)\` $\\to$ \`DECR stock\` karoge, toh race condition me stock **negative ho jayega (overselling disaster!)**.

### The Atomic Lua Script:
\`\`\`lua
-- KEYS[1]: item stock key (e.g. "stock:iphone16")
-- ARGV[1]: quantity to buy (e.g. 1)

local stock = tonumber(redis.call('GET', KEYS[1]) or 0)
local buyQty = tonumber(ARGV[1])

if stock >= buyQty then
    redis.call('DECRBY', KEYS[1], buyQty)
    return stock - buyQty  -- Success: Remaining stock return karo
else
    return -1             -- Out of stock! (No deduction happens)
end
\`\`\`

### Spring Boot Implementation:
\`\`\`java
@Service
public class InventoryService {
    @Autowired
    private StringRedisTemplate redisTemplate;

    private final RedisScript<Long> script = new DefaultRedisScript<>(STOCK_LUA, Long.class);

    public boolean purchase(String productId, int qty) {
        Long remaining = redisTemplate.execute(
            script,
            Collections.singletonList("stock:" + productId),
            String.valueOf(qty)
        );
        return remaining != null && remaining >= 0;
    }
}
\`\`\``,
      tags: 'lua, flash-sale, inventory-deduction, concurrency',
      difficulty: 'HARD',
    },
    {
      question: 'Distributed Locks: Single JVM locks (synchronized) microservices architecture mein kyun fail hote hain?',
      answer: `Single server monolith application me Java ke built-in locks perfectly kaam karte hain:
\`\`\`java
synchronized(this) { ... }
// or
ReentrantLock lock = new ReentrantLock();
\`\`\`

### Microservices me Failure:
Modern cloud apps me multiple Kubernetes pods / containers run hote hain:

\`\`\`
[ Pod 1 (JVM 1) ]       [ Pod 2 (JVM 2) ]       [ Pod 3 (JVM 3) ]
       \\                       |                       /
        \\                      |                      /
         v                     v                     v
   [ Local JVM Locks can't coordinate across network boundaries! ]
                               |
                               v
                     [ Shared Database ]
                  (RACE CONDITION OCCURS!)
\`\`\`

- Har Pod ka apna alag JVM Heap aur Memory Space hota hai.
- Pod 1 ka \`synchronized\` lock Pod 2 ko resource access karne se **nahi rok sakta**!
- Isliye chahiye ek **Distributed Lock Manager** jo sabhi pods ke liye Single Source of Truth ho: **Redis**!`,
      tags: 'distributed-lock, microservices, synchronization',
      difficulty: 'EASY',
    },
    {
      question: 'Redis Distributed Lock ke 4 classic bugs: SETNX failures se lekar Client A deleting Client B lock tak!',
      answer: `Distributed locks banana dekhne me simple lagta hai, lekin isme 4 deadly bugs aate hain:

### Bug 1: \`SETNX\` without TTL:
\`\`\`bash
SETNX lock:order:1001 "1"
# Do business logic...
DEL lock:order:1001
\`\`\`
- **Fatal Bug:** Agar business logic chalte waqt pod crash ho gaya, toh \`DEL\` kabhi run nahi hoga $\\to$ **System Permanently Deadlocked!**

### Bug 2: \`SETNX\` followed by \`EXPIRE\`:
- Do separate commands hain. Agar pehli ke theek baad network disconnect hua, toh \`EXPIRE\` run nahi hoga $\\to$ **Permanent Deadlock!**

### Bug 3: \`SET NX EX\` without Unique Token (Lock Stealing Disaster):
\`\`\`bash
SET lock:order:1001 "true" NX EX 10
\`\`\`
\`\`\`text
Timeline:
1. Client A lock leta hai (10s TTL).
2. Client A ka DB task 15s leta hai (Slow query/GC pause).
3. At t = 10s: Redis auto-expires lock!
4. At t = 11s: Client B comes, acquires now-free lock!
5. At t = 15s: Client A finally finishes, and runs: DEL lock:order:1001 !
   ===> Client A ne Client B ka active lock delete kar diya!
6. Client C comes and acquires lock while Client B is still executing!
   ===> Mutual Exclusion completely broken!
\`\`\``,
      tags: 'distributed-lock, pitfalls, setnx, race-conditions',
      difficulty: 'HARD',
    },
    {
      question: 'The Correct Single-Node Distributed Lock Algorithm (SET NX PX + UUID + Lua safe release):',
      answer: `### 1. Acquire Lock Atomically:
Random cryptographically unique UUID token pass karein aur millisecond expiration (\`PX\`) lagayein:

\`\`\`bash
# NX: Only set if Not Exists
# PX: Expiration in milliseconds (30,000ms = 30 seconds)
SET lock:order:1001 "uuid-node1-thread42" NX PX 30000
\`\`\`

---

### 2. Release Lock with Lua Script:
Lock delete karne se pehle verify karein ki key ki current value wahi UUID token hai jo current thread ne set kiya tha! Yeh check aur delete strictly atomic hona chahiye:

\`\`\`lua
-- KEYS[1]: lock key ("lock:order:1001")
-- ARGV[1]: unique thread token ("uuid-node1-thread42")
if redis.call("GET", KEYS[1]) == ARGV[1] then
    return redis.call("DEL", KEYS[1])
else
    return 0  -- Someone else owns this lock or it expired!
end
\`\`\`

Isse Client A kabhi bhi Client B ka lock delete nahi kar payega!`,
      tags: 'distributed-lock, lua, uuid, safe-release',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Redlock Multi-Node Algorithm aur Martin Kleppmann vs Salvatore Sanfilippo Debate kya hai?',
      answer: `### The Problem with Master-Replica Lock:
Master-Replica replication asynchronous hoti hai.
Agar Client A Master par lock leta hai aur Master crash ho jata hai isse pehle ki lock key Replica par replicate ho paye $\\to$ Sentinel Replica ko naya Master promote karega $\\to$ Client B naye Master par same lock acquire kar lega! $\\to$ **Two clients hold same lock!**

### Salvatore Sanfilippo (antirez) ka Redlock Solution:
5 completely independent Redis Master nodes deploy karo (no replication needed).
1. Client sabhi 5 nodes par serial ya parallel lock acquire karne ki koshish karta hai.
2. Agar majority (**3 of 5 nodes**) par lock mil jata hai within a small timeout, toh Lock acquired mana jata hai!

### Martin Kleppmann's Critique (Distributed Systems Expert):
1. **Clock Drift:** Server hardware clocks NTP sync me aage-peeche ho sakte hain, jisse TTL prematurely expire ho sakti hai.
2. **Stop-the-World GC Pauses:** Java GC 10-15 second ka pause le sakti hai. Is dauran client sochega uske paas lock hai jabki TTL expire ho chuka hoga.
3. **Recommendation:** Strong correctness ke liye Database layer par **Fencing Tokens** (monotonically increasing version numbers) use karo!`,
      tags: 'redlock, kleppmann-debate, distributed-systems',
      difficulty: 'HARD',
    },
    {
      question: 'Redisson Enterprise Distributed Lock in Java: Watchdog automatic renewal pattern kaise kaam karta hai?',
      answer: `Java / Spring Boot me production distributed locking ke liye **Redisson** library enterprise gold standard hai. Yeh automatically lock ownership, Lua release, aur premature expiry problem ko solve karti hai.

### The Watchdog Auto-Renewal Pattern:
Agar task ko execute hone me 35 second lag gaye aur lock TTL 30 second tha:
Redisson ek background daemon thread (**Watchdog**) start karta hai:
- Default TTL: 30 seconds.
- Har 10 second baad Watchdog Redis lock ka TTL extend karke wapas 30 second kar deta hai.
- Jab thread ka business task successfully finish hota hai aur \`lock.unlock()\` call hota hai, tabhi watchdog stop hota hai.

\`\`\`java
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final RedissonClient redissonClient;

    public void processPayment(String orderId) {
        RLock lock = redissonClient.getLock("lock:order:" + orderId);

        try {
            // waitTime = 5s (wait up to 5s to get lock)
            // leaseTime = -1 (Enables automatic Watchdog renewal!)
            boolean acquired = lock.tryLock(5, -1, TimeUnit.SECONDS);
            if (acquired) {
                try {
                    // Critical Business Logic here...
                    Thread.sleep(15000); // Watchdog automatically renews lock!
                } finally {
                    lock.unlock(); // Safe release
                }
            } else {
                throw new IllegalStateException("Could not acquire lock!");
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
\`\`\``,
      tags: 'redisson, rlock, watchdog, java-spring',
      difficulty: 'MEDIUM',
    },
  ],
}
