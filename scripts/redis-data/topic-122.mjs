export const topic122 = {
  meta: {
    name: '122. Redis: High Availability, Sentinel & Cluster',
    description: 'Persistence (RDB vs AOF), Linux fork Copy-on-Write, Master-Replica PSYNC2, Redis Sentinel quorum & failover, Split-Brain prevention, Redis Cluster 16384 Hash Slots, Hash tags aur MOVED/ASK redirects.',
    color: 'emerald',
    icon: 'database',
    order: 122,
    category: 'SQL & Database',
  },
  questions: [
    {
      question: 'Redis Persistence: RDB Snapshotting vs AOF (Append-Only File) mein fundamental difference kya hai?',
      answer: `Redis primarily RAM me operate karta hai. Agar server restart ho jaye, toh poora data evaporate ho sakta hai. Isliye Redis do persistence modes deta hai:

| Feature | RDB (Redis Database Snapshot) | AOF (Append-Only File) |
|---|---|---|
| **Underlying Mechanism** | Point-in-time binary snapshot of all keys on disk (\`dump.rdb\`) | Continuous append log of every write command executed (\`appendonly.aof\`) |
| **Data Safety** | Low (Agar 5 minute par snapshot hota hai aur server 4th minute crash ho, toh **4 minute ka data lost**) | High (Max **1 second data loss** with \`appendfsync everysec\`) |
| **Recovery / Restart Speed** | **Blazing Fast** (Binary data seedhe memory me load hota hai) | Slower (Lakhon text commands ko sequentially replay karna padta hai) |
| **File Size** | Very Compact (Binary LZF compressed) | Large (Text command logs, although compaction helps) |
| **Performance Overhead** | Fork ke dauran short periodic CPU & memory spike | Smooth, continuous background I/O |

### Production Verdict:
Modern production architectures me **Hybrid Persistence (RDB + AOF)** use kiya jata hai jisme RDB ki restart speed aur AOF ki high data durability dono milti hain!`,
      tags: 'persistence, rdb, aof, disaster-recovery',
      difficulty: 'MEDIUM',
    },
    {
      question: 'BGSAVE Copy-on-Write (COW) under the hood kaise kaam karta hai? Memory double hone ka risk kab hota hai?',
      answer: `\`SAVE\` command blocking hoti hai (server freeze kar deti hai). Isliye background snapshot ke liye **\`BGSAVE\`** use kiya jata hai.

### Linux Copy-on-Write (COW) Internals:
\`\`\`
[ Parent Process (Redis Main Thread) ]             [ Child Process (BGSAVE Worker) ]
            \\                                                    /
             \\                                                  /
              v                                                v
      +----------------------------------------------------------------+
      |               Physical Memory Pages (Shared)                   |
      |  [ Page 1 (Read) ]    [ Page 2 (Read) ]    [ Page 3 (Read) ]   |
      +----------------------------------------------------------------+
                                      |
                     (Parent modifies data on Page 2)
                                      |
                                      v
      +----------------------------------------------------------------+
      |  Page 2 is duplicated! Parent writes to Page 2_copy!           |
      |  Child process continues reading original Page 2 undisturbed!  |
      +----------------------------------------------------------------+
\`\`\`

1. \`BGSAVE\` chalne par Redis Linux system call \`fork()\` call karta hai jo ek Child Process banata hai.
2. \`fork()\` physical RAM copy nahi karta; Parent aur Child dono **same physical memory pages share karte hain** ($\le 10\\text{ ms}$ fork time).
3. Agar koi client data modify karta hai, OS kernel sirf us specific 4KB page ki duplicate copy banata hai.
4. Child process original point-in-time snapshot ko clean file me write karta rehta hai.

> [!WARNING]
> Agar fork ke dauran heavy write traffic aaye, toh bohot saare memory pages duplicate ho jayenge aur server ki RAM consumption almost **double (2x)** ho sakti hai! Ensure karein ki production machine par **at least 40-50% free RAM buffer** ho.`,
      tags: 'bgsave, cow, copy-on-write, linux-fork',
      difficulty: 'HARD',
    },
    {
      question: 'AOF fsync policies (always, everysec, no) aur Background Rewrite (BGREWRITEAOF) kaise log compact karti hai?',
      answer: `AOF har write command ko buffer me daalta hai aur disk par flush karne ke liye \`fsync()\` call karta hai.

### The 3 fsync Policies:
\`\`\`properties
# redis.conf
appendfsync everysec
\`\`\`

| Policy | Behavior | Performance | Durability |
|---|---|---|---|
| **\`always\`** | Har single write command ke baad disk \`fsync()\` call hota hai | Extremely Slow (Disk I/O bottleneck) | **Zero Data Loss** |
| **\`everysec\`** | **(Default Recommended)** Background thread har 1 second baad \`fsync()\` chalata hai | High (~99% in-memory speed) | **Max 1 Second Loss** |
| **\`no\`** | Redis fsync call nahi karta; OS decide karega kab flush karna hai | Blazing Fast | Unpredictable (30s+ loss risk) |

---

### AOF Rewrite Compaction (\`BGREWRITEAOF\`):
Agar aap counter ko 1 Lakh baar increment karte hain: \`INCR counter\` (x100,000).
AOF file me 1 Lakh lines likh jayengi aur file 500 MB pahunch jayegi!

**Background Rewrite:**
Child process current memory state scan karke minimal replacement command likh deta hai:
\`\`\`bash
# 100,000 INCR commands become just ONE command in new AOF:
SET counter 100000
\`\`\`
File size 500MB se drop hoke sirf 20 bytes reh jata hai!`,
      tags: 'aof, fsync, rewrite, compaction',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Hybrid Persistence (RDB + AOF) kya hai aur Redis 4.0+ mein yeh modern standard kyun ban gaya?',
      answer: `Redis 4.0+ ne introduce kiya **Hybrid Persistence** (RDB preamble + AOF tail), jo modern production deployments me default standard hai (\`aof-use-rdb-preamble yes\`).

\`\`\`
[ appendonly.aof File Structure ]
+------------------------------------+-----------------------------+
|    RDB Binary Header (Fast Load)   |  AOF Incremental Log (Safe) |
|         (95% of total data)        |    (Last few minutes writes)|
+------------------------------------+-----------------------------+
\`\`\`

### How it Works:
Jab AOF rewrite trigger hota hai:
1. Redis current memory snapshot ko **RDB binary format** me AOF file ke header me likh deta hai.
2. Rewrite chalte waqt aane wale naye write operations ko file ke end me standard **AOF text command format** me append karta hai.

### Why it is the Best of Both Worlds:
- **Server Startup / Reboot:** 95% data binary RDB header se seedhe RAM me microseconds me load ho jata hai (No slow replaying of millions of commands!).
- **Data Durability:** Tail par AOF hone ki wajah se crash hone par maximum $\\le 1$ second ka data loss risk rehta hai.`,
      tags: 'hybrid-persistence, rdb-preamble, production-standard',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Master-Replica Replication Internals: Full Sync vs Partial Sync (PSYNC2) kaise kaam karta hai?',
      answer: `High Availability aur Read scaling ke liye hum Master-Replica architecture use karte hain:

\`\`\`
Master (Read & Write)  === (Async Replication) ===>  Replica (Read-Only)
\`\`\`

### 1. Full Synchronization (Initial Connect):
Jab naya Replica Master se connect hota hai:
1. Replica Master ko \`PSYNC ? -1\` command bhejta hai.
2. Master background me \`BGSAVE\` run karke RDB file generate karta hai aur Replica ko stream karta hai.
3. Replica purana data wipe karke RDB load karta hai.
4. Is dauran aane wale naye write commands ko Master apne **Replication Buffer** se Replica ko bhejta hai.

---

### 2. Partial Synchronization (\`PSYNC2\`):
Agar network glitch se Replica 2 second ke liye disconnect ho jaye:
Master poora 10GB ka snapshot wapas nahi bhejta! Master ek circular memory buffer maintain karta hai: **Replication Backlog Buffer**.

\`\`\`
Replication Backlog Buffer (Circular Ring):
[ Offset: 1000 | 1001 | 1002 | 1003 ... | 1050 ]
                                            ^
                              Replica offset: 1002
\`\`\`
Replica reconnect hone par bolta hai: *"Mera last processed offset 1002 tha"*. Master sirf offset 1003 se 1050 tak ke delta commands bhej deta hai $\\to$ Reconnection milliseconds me ho jati hai!`,
      tags: 'replication, psync2, backlog-buffer, replication-offset',
      difficulty: 'HARD',
    },
    {
      question: 'Redis Sentinel Architecture: Monitoring, Quorum, sdown vs odown, & Failover election lifecycle kya hai?',
      answer: `Agar Master crash ho jaye, toh **Redis Sentinel** bina kisi human intervention ke automatic failover perform karta hai.

\`\`\`
               +-------------------------------------------+
               |             Sentinel Quorum (3)           |
               |  [Sentinel 1]  [Sentinel 2]  [Sentinel 3] |
               +-------------------------------------------+
                     |                |                |
                     v                v                v
             +---------------+                 +---------------+
             | Redis MASTER  | <=== Repl ===   | Redis REPLICA |
             +---------------+                 +---------------+
\`\`\`

### Lifecycle Steps:

1. **Subjective Down (\`sdown\`):** Ek Sentinel Master ko PING karta hai, agar \`down-after-milliseconds\` (e.g. 5s) tak response na aaye, toh wo Sentinel use locally \`sdown\` mark karta hai.
2. **Objective Down (\`odown\`):** Jab at least **Quorum (e.g. 2 of 3)** Sentinels agree karte hain ki Master dead hai, status \`odown\` ban jata hai.
3. **Leader Election (Raft):** Sentinels aapas me vote karke ek Sentinel Leader elect karte hain jo failover execute karega.
4. **Best Replica Selection:** Leader sabhi Replicas ko evaluate karta hai:
   - Lowest \`replica-priority\`.
   - Highest \`replication_offset\` (jiske paas sabse latest data ho $\\to$ **Minimum Data Loss!**).
5. **Promotion & Reconfiguration:**
   - Chune hue replica ko command deta hai: \`REPLICAOF NO ONE\` (Promoted to Master!).
   - Baaki replicas ko naye master par point karta hai.
   - Spring Boot clients ko naye master ka IP publish karta hai.`,
      tags: 'sentinel, quorum, sdown-odown, failover',
      difficulty: 'HARD',
    },
    {
      question: 'The Split-Brain Nightmare in Sentinel: Network partition hone par data loss kaise rokein?',
      answer: `### The Split-Brain Disaster Scenario:
Data center ke beech network partition ho jata hai:

\`\`\`
[ Partition A (Minority) ]                [ Partition B (Majority) ]
Redis Master (Old)                        Sentinel 1 & 2 & 3
Client 1 (Writing data...)                Redis Replica (Promoted to New Master!)
                                          Client 2 (Writing data...)
\`\`\`

- Partition A me purana Master soochta hai wo akela zinda hai aur Client 1 se writes accept karta rehta hai.
- Partition B me Sentinels ne Replica ko naya Master bana diya aur Client 2 wahan writes kar raha hai.
- **Split-Brain!** Do alag-alag nodes simultaneous writes le rahi hain.
- Jab network theek hota hai, purana Master Replica ban jata hai aur uska data wipe ho jata hai $\\to$ **Client 1 ke saare writes permanently lost!**

---

### The Production Prevention Config:
\`\`\`properties
# Master redis.conf:
min-replicas-to-write 1
min-replicas-max-lag 10
\`\`\`
**Matlab:** Agar Master ke paas at least 1 healthy replica connect nahi hai jiska lag 10 second se kam ho, toh **Master naye write commands accept karna band kar dega** aur error return karega! Isse isolated Master par writes block ho jati hain aur data loss zero ho jata hai.`,
      tags: 'split-brain, sentinel, network-partition, data-loss-prevention',
      difficulty: 'HARD',
    },
    {
      question: 'Redis Cluster Horizontal Sharding: 16,384 Hash Slots formula aur CRC16 hashing kaise kaam karta hai?',
      answer: `Redis Sentinel sirf 1 active master deta hai (limited by single machine RAM & single CPU write speed).
**Redis Cluster** horizontal sharding provide karta hai (up to 1,000 masters & terabytes of RAM).

### 16,384 Hash Slots:
Redis Cluster traditional consistent hashing ring ke bajaye **16,384 fixed hash slots** ka concept use karta hai.

\`\`\`
Key: "user:101"
  |
  v
CRC16("user:101") = 42931
  |
  v
42931 % 16384 = 10163  ===> Route to Node holding slot 10163!
\`\`\`

$$\\text{Slot} = \\text{CRC16}(\\text{key}) \\pmod{16384}$$

### Why exactly 16,384 ($2^{14}$) slots?
1. **Heartbeat Gossip Packet Size:** Har ping-pong message me node sabhi slots ka bitmap bhejti hai.
   - 16,384 slots = $\\frac{16384}{8} = 2\\text{ KB}$ bitmap data.
   - Agar 65,536 slots hote, toh har packet $8\\text{ KB}$ ka hota jo network bandwidth choke kar deta!
2. Redis Cluster recommended limit $\\approx 1,000$ nodes hai. 1,000 nodes ke liye 16k slots balance maintain karne ke liye mathematically ideal ratio hai.`,
      tags: 'redis-cluster, hash-slots, crc16, sharding',
      difficulty: 'HARD',
    },
    {
      question: 'Hash Tags {} kya hain aur Cluster mein Multi-Key operations (CROSSSLOT error) ko kaise solve karte hain?',
      answer: `Redis Cluster me ek strict restriction hoti hai:
> [!WARNING]
> Multi-key commands (\`MGET\`, \`MSET\`, \`SUNION\`) aur Lua scripts **sirf tabhi chal sakte hain agar saari keys SAME NODE (same slot) par reside karti hon!** Agar keys different slots par hain, toh error aayega:
> \`(error) CROSSSLOT Keys in request don't hash to the same slot\`

### The Solution: Hash Tags \`{...}\`
Agar kisi key name me curly braces \`{}\` use kiye jayein, toh CRC16 poori key ka hash nikalne ke bajaye **sirf braces ke andar ke content ka hash nikalta hai!**

\`\`\`bash
# Without Hash Tags (Hash calculated on entire string -> Different slots!):
SET user:101:profile "data"  -> Slot 4102 (Node A)
SET user:101:orders  "data"  -> Slot 9581 (Node B)
MGET user:101:profile user:101:orders   # ERROR! CROSSSLOT!

# With Hash Tags (Hash strictly calculated on "user:101" -> Same slot guaranteed!):
SET {user:101}:profile "data" -> Slot 4102 (Node A)
SET {user:101}:orders  "data" -> Slot 4102 (Node A)

MGET {user:101}:profile {user:101}:orders   # SUCCESS! Executed smoothly!
\`\`\``,
      tags: 'hash-tags, crossslot, multi-key, cluster',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Redis Cluster Gossip Protocol aur Client Redirections (MOVED vs ASK) kya hain?',
      answer: `Redis Cluster decentralized hota hai (no central load balancer).

### 1. Cluster Bus (Port 16379):
Data port \`6379\` ke alawa har node \`16379\` (Port + 10000) par dusri nodes ke sath **Gossip Protocol PING/PONG** exchange karti hai failure detection aur topology sync ke liye.

### 2. Client Redirections (\`MOVED\` vs \`ASK\`):

\`\`\`
Client  --- [ GET user:101 ] ---> Node A (Holding slots 0-5460)
Node A  <-- [ MOVED 10163 192.168.1.20:6379 ] ---
Client  --- [ GET user:101 ] ---> Node B (Holding slot 10163)
\`\`\`

| Redirection | Meaning | Smart Client Action |
|---|---|---|
| **\`MOVED 10163 <ip>\`** | Slot permanently doosri node ko migrate ho chuka hai | Client query execute karta hai aur apna **Internal Slot-to-Node Routing Cache update** kar leta hai taaki aage se direct target node par jaye. |
| **\`ASK 10163 <ip>\`** | Resharding / Migration ke dauran data currently transfer ho raha hai | Client sirf us specific query ke liye \`ASKING\` handshake ke sath target node par jata hai; local routing cache update nahi karta. |`,
      tags: 'gossip-protocol, moved-vs-ask, redirections, cluster',
      difficulty: 'HARD',
    },
  ],
}
