export const topic124 = {
  meta: {
    name: '124. Redis: Complete Commands Reference & Cheat Sheet',
    description: 'Redis ke sabhi core commands ka comprehensive A-to-Z reference — Strings, Hashes, Lists, Sets, ZSets, Bitmaps, HLL, Geospatial, Streams, Pub/Sub, Transactions, Keys, Server Admin, Sentinel aur Cluster commands.',
    color: 'cyan',
    icon: 'code',
    order: 124,
    category: 'SQL & Database',
  },
  questions: [
    {
      question: 'Redis String Commands Complete Reference: SET, GET, INCR, MSET, SETNX aur unke advanced flags kya hain?',
      answer: `Redis Strings binary-safe hoti hain (text, numbers, serialized JSON, protobuf blobs). Max size: 512MB.

### 1. Basic Read & Write:
\`\`\`bash
# Standard Set and Get (O(1))
SET user:101 "Rahul"
GET user:101                       # Returns "Rahul"

# Set with TTL in Seconds (EX) or Milliseconds (PX)
SET otp:9921 "4821" EX 300         # Expires in 300 seconds
SET lock:order "token" PX 5000     # Expires in 5000 milliseconds

# Conditional Set: NX (Not Exists) & XX (Already Exists)
SET lock:resource "uuid1" NX EX 10 # SET if Not Exists (Lock pattern) - returns OK or nil
SET user:101 "NewName" XX          # SET only if key already exists

# Set and return previous old value (Atomic swap)
GETSET user:101 "Aman"             # Pehle ka value return karega aur "Aman" set karega
GETDEL temp:token                  # Value get karke turant delete kar dega (Redis 6.2+)
GETEX user:101 EX 600              # Value get karega aur naya TTL set kar dega (Redis 6.2+)
\`\`\`

### 2. Batch Operations (Reduces Network RTT):
\`\`\`bash
# Multiple Set (Atomic) (O(N))
MSET k1 "v1" k2 "v2" k3 "v3"

# Multiple Get (O(N))
MGET k1 k2 k3                      # Returns array of values

# Multiple Set only if NONE exist (All or nothing)
MSETNX k1 "v1" k4 "v4"             # Agar ek bhi key exist karti hai, toh koi set nahi hoga
\`\`\`

### 3. Numeric Increments & Decrements (Atomic Counters):
\`\`\`bash
SET page:views 0
INCR page:views                    # +1 (Returns 1) (O(1))
DECR page:views                    # -1 (Returns 0) (O(1))
INCRBY user:balance 500            # +500 (Returns 500)
DECRBY user:balance 200            # -200 (Returns 300)
INCRBYFLOAT wallet:cash 19.95      # Float increment (Returns 19.95)
\`\`\`

### 4. String Manipulation & Offsets:
\`\`\`bash
APPEND user:101 "_Kumar"           # String ke end me append karega (Returns new length)
STRLEN user:101                    # String length in bytes (O(1) in SDS!)
SETRANGE message 6 "Redis"         # Specific index par characters overwrite karega
GETRANGE message 0 4               # Substring extract karega (0-indexed inclusive)
\`\`\``,
      tags: 'redis-commands, strings, cheat-sheet, cli',
      difficulty: 'EASY',
    },
    {
      question: 'Redis Hash Commands Complete Reference: HSET, HGET, HMGET, HINCRBY, HDEL, HSCAN aur field-level access kaise karein?',
      answer: `Hashes key-value pairs ka collection hote hain (ideal for user profile, cart items, entity models).

### 1. Basic Hash Operations:
\`\`\`bash
# HSET: Set one or multiple fields (Redis 4.0+ allows multi-field in HSET) (O(N))
HSET user:1001 name "Sachin" age 24 city "Noida" email "sachin@example.com"

# HGET: Get single field value (O(1))
HGET user:1001 name                # Returns "Sachin"

# HMGET: Get multiple fields at once (O(N))
HMGET user:1001 name city age      # Returns ["Sachin", "Noida", "24"]

# HEXISTS: Check if field exists in hash (O(1))
HEXISTS user:1001 email            # Returns 1 (True) or 0 (False)

# HDEL: Delete one or more fields (O(N))
HDEL user:1001 email city          # Returns count of deleted fields

# HSETNX: Set field only if it does not already exist
HSETNX user:1001 refCode "REF99"   # Only sets if refCode field is absent
\`\`\`

### 2. Numeric Field Calculations:
\`\`\`bash
# Atomic Field Increment (O(1))
HINCRBY user:1001 age 1            # age becomes 25
HINCRBYFLOAT user:1001 wallet 50.5 # Adds 50.5 to wallet field
\`\`\`

### 3. Inspection & Safe Iteration:
\`\`\`bash
# Total fields count (O(1))
HLEN user:1001                     # Returns number of fields

# Get all keys or values
HKEYS user:1001                    # Returns array of all field names
HVALS user:1001                    # Returns array of all field values

# HGETALL: DANGER in production if hash is huge! (Blocks single thread)
HGETALL user:1001                  # Returns all field-value pairs

# HSCAN: Safe non-blocking cursor iteration in production!
HSCAN user:1001 0 MATCH a* COUNT 10 # Scans fields starting with 'a'
HRANDFIELD user:1001 2 WITHVALUES   # Pick 2 random fields (Redis 6.2+)
\`\`\``,
      tags: 'redis-commands, hashes, cheat-sheet, hset',
      difficulty: 'EASY',
    },
    {
      question: 'Redis List Commands Complete Reference: LPUSH, RPOP, BRPOP, LRANGE, LTRIM aur Queue/Stack patterns kaise chalate hain?',
      answer: `Redis Lists doubly-linked QuickLists hoti hain. Insertion order maintain rehta hai.

### 1. Push & Pop Operations (Queue & Stack):
\`\`\`bash
# Push elements: Left (Head) or Right (Tail) (O(1) per element)
LPUSH tasks "job1" "job2"          # List: ["job2", "job1"]
RPUSH tasks "job3" "job4"          # List: ["job2", "job1", "job3", "job4"]

# Pop elements: Left or Right (O(1))
LPOP tasks                         # Removes & returns "job2" from Head
RPOP tasks                         # Removes & returns "job4" from Tail
LPOP tasks 2                       # Pop multiple elements at once (Redis 6.2+)

# Push only if list already exists (No-op if key missing)
LPUSHX existing_list "val"
RPUSHX existing_list "val"
\`\`\`

### 2. Blocking Pop (Producer-Consumer Queue):
\`\`\`bash
# BRPOP: Block connection until an item arrives or timeout occurs!
# Syntax: BRPOP key [key ...] timeout_in_seconds
BRPOP tasks 30                     # Blocks for up to 30s; returns [key, value]
BLPOP tasks 30                     # Blocks on Head

# BLMOVE: Atomic move from one list to another with blocking (Redis 6.2+)
# Consumer takes from tasks and puts into processing_queue atomically:
BLMOVE tasks processing_queue RIGHT LEFT 30
\`\`\`

### 3. Inspection, Indexing & Trimming:
\`\`\`bash
LLEN tasks                         # Total length of list (O(1))

# LRANGE: Fetch slice (0 is first, -1 is last)
LRANGE tasks 0 9                   # Fetch first 10 items (O(S+N))
LRANGE tasks 0 -1                  # Fetch entire list

# Element at specific index (O(N))
LINDEX tasks 0                     # Returns element at index 0
LSET tasks 0 "updated_job"         # Updates element at index 0

# LTRIM: Memory Capping (Drop old entries beyond limit!)
LTRIM tasks 0 99                   # Keeps only latest 100 items (0-99), deletes rest!

# Find index of element (Redis 6.0.6+)
LPOS tasks "job3"                  # Returns rank/index of element
\`\`\``,
      tags: 'redis-commands, lists, queues, brpop, lrange',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Redis Set Commands Complete Reference: SADD, SMEMBERS, SISMEMBER, SINTER, SUNION, SDIFF aur set operations kaise chalate hain?',
      answer: `Redis Sets unique, unordered strings ka collection hoti hain. Duplicate entries allow nahi hoti.

### 1. Basic Set Membership:
\`\`\`bash
# SADD: Add one or more members (O(N))
SADD user:1:skills "Java" "Spring" "Redis" "Kafka"

# SREM: Remove one or more members (O(N))
SREM user:1:skills "Kafka"

# SISMEMBER: Check if member exists in set (O(1))
SISMEMBER user:1:skills "Java"     # Returns 1 (True) or 0 (False)

# SMISMEMBER: Check multiple members at once (O(N)) (Redis 6.2+)
SMISMEMBER user:1:skills "Java" "Python" # Returns [1, 0]

# SCARD: Get total members count (Cardinality) (O(1))
SCARD user:1:skills                # Returns 3
\`\`\`

### 2. Random Elements & Extraction:
\`\`\`bash
# SPOP: Remove and return random member(s) (Lottery / Lucky Draw)
SPOP user:1:skills                 # Removes and returns 1 random skill
SPOP user:1:skills 2               # Removes and returns 2 random skills

# SRANDMEMBER: Return random member WITHOUT removing it
SRANDMEMBER user:1:skills          # Non-destructive random pick

# SMOVE: Move member atomically from source set to destination set (O(1))
SMOVE active_users banned_users "user_99"
\`\`\`

### 3. Set Algebra (Intersection, Union, Difference):
\`\`\`bash
SADD devA "Java" "Redis" "Docker"
SADD devB "Python" "Redis" "Docker" "AWS"

# SINTER: Mutual elements (Intersection) (O(N*M))
SINTER devA devB                   # Returns ["Redis", "Docker"]
SINTERSTORE common_skills devA devB # Saves intersection result to destination key

# SUNION: All unique elements (Union) (O(N))
SUNION devA devB                   # Returns ["Java", "Redis", "Docker", "Python", "AWS"]
SUNIONSTORE all_skills devA devB

# SDIFF: Elements in first set that are NOT in second set (Difference)
SDIFF devA devB                    # Returns ["Java"]

# Safe Production Iteration:
SSCAN devA 0 MATCH J* COUNT 10     # Safe cursor iteration instead of SMEMBERS
\`\`\``,
      tags: 'redis-commands, sets, sinter, sunion, sismember',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Redis Sorted Set (ZSet) Commands Complete Reference: ZADD, ZRANGE, ZREVRANGE, ZINCRBY, ZRANK aur leaderboard commands kaise chalate hain?',
      answer: `Sorted Sets me har member ke sath ek floating-point numeric **score** associate hota hai. Elements hamesha score ke order me sorted rehte hain (SkipList internals).

### 1. Adding & Updating Scores:
\`\`\`bash
# ZADD: Add member(s) with score (O(log N))
ZADD leaderboard 500 "Amit" 920 "Pooja" 740 "Vikas"

# ZADD with flags:
ZADD leaderboard NX 600 "Karan"    # Only add if member does NOT exist
ZADD leaderboard XX 800 "Amit"     # Only update score if member already exists
ZADD leaderboard GT 950 "Amit"     # Only update score if new score is GREATER than current
ZADD leaderboard LT 400 "Amit"     # Only update score if new score is LESS than current

# Atomic Score Increment:
ZINCRBY leaderboard 50 "Vikas"     # Vikas score: 740 + 50 = 790
\`\`\`

### 2. Fetching Leaderboard & Ranks:
\`\`\`bash
# ZRANGE: Low to High (Ascending) (O(log N + M))
ZRANGE leaderboard 0 -1 WITHSCORES # All members sorted lowest score first

# ZREVRANGE: High to Low (Descending - Top Players First!)
ZREVRANGE leaderboard 0 2 WITHSCORES # Top 3 players with highest scores

# ZRANGEBYSCORE: Filter by numeric score range
ZRANGEBYSCORE leaderboard 500 800 WITHSCORES

# Get Rank (0-indexed):
ZRANK leaderboard "Amit"           # Rank from lowest (0 = worst)
ZREVRANK leaderboard "Pooja"       # Rank from highest (0 = #1 Champion!)

# Get Score:
ZSCORE leaderboard "Pooja"         # Returns "920"
ZMSCORE leaderboard "Pooja" "Amit" # Multiple scores fetch (Redis 6.2+)
\`\`\`

### 3. Counts & Removals:
\`\`\`bash
ZCARD leaderboard                  # Total number of members (O(1))
ZCOUNT leaderboard 500 1000        # Count of members with score between 500 and 1000

# Remove by Member:
ZREM leaderboard "Karan"

# Remove by Rank Range (e.g. Keep only top 100, prune rest):
ZREMRANGEBYRANK leaderboard 0 -101 # Removes lowest ranked members

# Remove by Score Range:
ZREMRANGEBYSCORE leaderboard 0 200 # Removes members with score <= 200

# Pop highest/lowest scores (Priority Queue pattern):
ZPOPMIN leaderboard 1              # Removes & returns lowest score item
ZPOPMAX leaderboard 1              # Removes & returns highest score item
BZPOPMAX leaderboard 30            # Blocking pop on highest score!
\`\`\``,
      tags: 'redis-commands, zset, sorted-sets, leaderboard, zadd, zrange',
      difficulty: 'HARD',
    },
    {
      question: 'Redis Bitmap & HyperLogLog Commands Complete Reference: SETBIT, BITCOUNT, BITOP aur PFADD, PFCOUNT kaise execute karein?',
      answer: `### Part A: Bitmap Commands (Bit-Level Manipulation on Strings)
Ideal for User Daily Active Tracking, Boolean Flags, Binary Feature Permissions.

\`\`\`bash
# SETBIT key offset value (value can only be 0 or 1) (O(1))
SETBIT dau:2026-12-01 101 1        # User 101 is active today
SETBIT dau:2026-12-01 500 1        # User 500 is active today

# GETBIT key offset (O(1))
GETBIT dau:2026-12-01 101          # Returns 1
GETBIT dau:2026-12-01 999          # Returns 0

# BITCOUNT key [start end [BYTE | BIT]] (Hardware POPCOUNT - Blazing fast!)
BITCOUNT dau:2026-12-01            # Returns 2 (Total active users today)

# BITPOS key bit [start] [end]
BITPOS dau:2026-12-01 1            # Returns offset of first bit set to 1 (Returns 101)

# BITOP: Bitwise operations between multiple keys (AND, OR, XOR, NOT)
# Find users active on BOTH Dec 1 AND Dec 2 (Retention):
BITOP AND retained_users dau:2026-12-01 dau:2026-12-02
BITCOUNT retained_users            # Total retained users count
\`\`\`

---

### Part B: HyperLogLog Commands (Cardinality with 12KB RAM)
Ideal for Unique Page Visitors, Unique Search Queries with 0.81% error rate.

\`\`\`bash
# PFADD: Add element(s) to HyperLogLog (O(1))
PFADD uv:homepage "ip_10.0.0.1" "ip_10.0.0.2" "ip_10.0.0.3"
PFADD uv:homepage "ip_10.0.0.1"    # Duplicate! Returns 0 (Card not updated)

# PFCOUNT: Return estimated cardinality (Unique count) (O(1))
PFCOUNT uv:homepage                # Returns 3

# PFMERGE: Merge multiple HyperLogLogs into destination key
PFMERGE uv:monthly uv:day1 uv:day2 uv:day3
PFCOUNT uv:monthly                 # Returns monthly unique visitors
\`\`\``,
      tags: 'redis-commands, bitmaps, hyperloglog, setbit, pfadd',
      difficulty: 'HARD',
    },
    {
      question: 'Redis Geospatial Commands Complete Reference: GEOADD, GEODIST, GEOSEARCH, GEOHASH coordinates queries kaise chalate hain?',
      answer: `Redis Geospatial latitude and longitude coordinates ko 52-bit integer Geohash me convert karke Sorted Sets me index karta hai.

\`\`\`bash
# 1. GEOADD: Add geospatial coordinates (longitude latitude member) (O(log N))
# Note: Longitude ALWAYS comes before Latitude! (-180 to 180, -85 to 85)
GEOADD restaurants 77.2090 28.6139 "Bawarchi_Delhi"
GEOADD restaurants 77.3910 28.5355 "Haldiram_Noida"
GEOADD restaurants 77.0688 28.4595 "CyberHub_Gurgaon"

# 2. GEOPOS: Get longitude & latitude of members
GEOPOS restaurants "Haldiram_Noida"
1) 1) "77.39100140333175659"
   2) "28.53549925232145398"

# 3. GEODIST: Calculate real-world geodesic distance
# Units: m (meters), km (kilometers), mi (miles), ft (feet)
GEODIST restaurants "Bawarchi_Delhi" "Haldiram_Noida" km    # Returns ~20.4 km

# 4. GEOHASH: Get standardized Geohash string (11 chars)
GEOHASH restaurants "Bawarchi_Delhi"                       # Returns "ttngj84h7g0"

# 5. GEOSEARCH: Modern location query (Replaces legacy GEORADIUS) (Redis 6.2+)
# A. Search within 10 km from a coordinate:
GEOSEARCH restaurants FROMLONLAT 77.2100 28.6150 BYRADIUS 10 km WITHDIST WITHCOORD

# B. Search within 15 km from an existing member:
GEOSEARCH restaurants FROMMEMBER "Bawarchi_Delhi" BYRADIUS 15 km WITHDIST ASC

# 6. GEOSEARCHSTORE: Store search results directly into another Sorted Set
GEOSEARCHSTORE nearby_spots restaurants FROMMEMBER "Bawarchi_Delhi" BYRADIUS 10 km
\`\`\``,
      tags: 'redis-commands, geospatial, geoadd, geosearch, geodist',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Redis Streams Commands Complete Reference: XADD, XREAD, XGROUP, XREADGROUP, XACK, XPENDING, XAUTOCLAIM kaise chalate hain?',
      answer: `Redis Streams Kafka-style append-only message log data structure provide karta hai.

### 1. Producer Commands (Appending Events):
\`\`\`bash
# XADD: Append message (* means auto-generate timestamp ID)
XADD orders * customer "Alice" amount 4500 item "Laptop"
# Returns generated ID: "1733038400000-0"

# Capped Stream (Keep only latest 10,000 entries to save RAM):
XADD orders MAXLEN ~ 10000 * customer "Bob" amount 1200

# Stream metadata:
XLEN orders                        # Total messages in stream
XRANGE orders - + COUNT 10         # Fetch oldest 10 messages
XREVRANGE orders + - COUNT 5        # Fetch newest 5 messages
XDEL orders 1733038400000-0        # Delete specific message by ID
\`\`\`

### 2. Standalone Consumer (Direct Read):
\`\`\`bash
# XREAD: Read messages after specific ID (0-0 means from beginning, $ means new only)
# BLOCK 2000 means wait up to 2000ms if no new message
XREAD COUNT 2 BLOCK 2000 STREAMS orders 0-0
\`\`\`

### 3. Consumer Groups (Load Balancing & ACK Lifecycle):
\`\`\`bash
# Create Consumer Group:
# Syntax: XGROUP CREATE stream group_name id [MKSTREAM]
XGROUP CREATE orders order_workers 0 MKSTREAM

# Worker-1 reads new unconsumed messages (indicated by '>'):
XREADGROUP GROUP order_workers worker-1 COUNT 1 BLOCK 2000 STREAMS orders >

# Acknowledge processed message:
XACK orders order_workers 1733038400000-0

# Check Pending Unacknowledged Messages (PEL):
XPENDING orders order_workers - + 10

# Dead Consumer Recovery (Claim messages stuck with dead worker for > 60s):
XAUTOCLAIM orders order_workers worker-2 60000 0-0 COUNT 10

# Stream & Group Inspection:
XINFO STREAM orders                # Full stream statistics
XINFO GROUPS orders                # All consumer groups status
\`\`\``,
      tags: 'redis-commands, streams, xadd, xread, xgroup, xack',
      difficulty: 'HARD',
    },
    {
      question: 'Pub/Sub & Transaction Commands Complete Reference: SUBSCRIBE, PUBLISH, MULTI, EXEC, WATCH aur Lua execution commands kya hain?',
      answer: `### Part A: Pub/Sub Commands (Broadcast Messaging)
\`\`\`bash
# Subscriber: Listen to specific channel
SUBSCRIBE channel:sports           # Blocks connection and streams messages

# Pattern Subscriber (Wildcards):
PSUBSCRIBE channel:*               # Listens to channel:sports, channel:tech, etc.

# Publisher: Broadcast message (Returns number of receivers)
PUBLISH channel:sports "Match starting now!"

# Unsubscribe:
UNSUBSCRIBE channel:sports
PUNSUBSCRIBE channel:*

# Inspection:
PUBSUB CHANNELS                    # List active channels
PUBSUB NUMSUB channel:sports       # Number of subscribers on channel
\`\`\`

---

### Part B: Transaction Commands (Queued Execution)
\`\`\`bash
# Start transaction block:
MULTI

# Queue commands (Return QUEUED):
SET user:101:balance 1000
INCR user:101:logins
DECR inventory:stock

# Commit and execute all queued commands:
EXEC                               # Returns array of replies

# Cancel transaction:
DISCARD                            # Flushes queue and exits MULTI state

# Optimistic Concurrency Control (CAS):
WATCH user:101:balance             # Monitor key before MULTI
# If anyone modifies user:101:balance before EXEC, transaction aborts!
UNWATCH                            # Cancel all watched keys
\`\`\`

---

### Part C: Lua Scripting Commands
\`\`\`bash
# Direct Evaluation:
# Syntax: EVAL script numkeys key1 key2 ... arg1 arg2 ...
EVAL "return redis.call('GET', KEYS[1])" 1 user:101

# Script Caching:
SCRIPT LOAD "return redis.call('GET', KEYS[1])"
# Returns SHA1: "4325a73e6a4b3d75c13b28b789123456789abcde"

# Execute preloaded script by SHA1:
EVALSHA 4325a73e6a4b3d75c13b28b789123456789abcde 1 user:101

# Script Management:
SCRIPT EXISTS 4325a73e6a4b3d...    # Check if script in cache
SCRIPT FLUSH                       # Clear script cache
SCRIPT KILL                        # Kill running long script (if non-write)
\`\`\``,
      tags: 'redis-commands, pubsub, transactions, multi-exec, lua',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Key Management & Expiration Commands Complete Reference: DEL, UNLINK, EXPIRE, TTL, SCAN, TYPE, RENAME aur key lifecycle commands kya hain?',
      answer: `Keyspace par metadata aur expiration control karne wali universal commands:

### 1. Key Deletion:
\`\`\`bash
DEL mykey                          # Synchronous delete (Blocking on bigkeys)
UNLINK mykey                       # Asynchronous non-blocking delete (Bio-thread)
\`\`\`

### 2. Time-To-Live (TTL) & Expiration:
\`\`\`bash
EXPIRE mykey 3600                  # Expire in 3600 seconds
PEXPIRE mykey 5000                 # Expire in 5000 milliseconds
EXPIREAT mykey 1735689600          # Expire at Unix timestamp (seconds)
PEXPIREAT mykey 1735689600000      # Expire at Unix timestamp (milliseconds)

TTL mykey                          # Remaining seconds: (-1: No TTL, -2: Key not exists)
PTTL mykey                         # Remaining milliseconds
EXPIRETIME mykey                   # Unix timestamp when key will die (Redis 7.0+)
PERSIST mykey                      # Remove TTL, make key permanent
\`\`\`

### 3. Inspection & Type Discovery:
\`\`\`bash
EXISTS mykey                       # Returns 1 if exists, 0 otherwise
TYPE mykey                         # Returns: string, hash, list, set, zset, stream
OBJECT ENCODING mykey              # Returns internal encoding: embstr, raw, listpack, skiplist
MEMORY USAGE mykey                 # Memory allocated in bytes for this key
\`\`\`

### 4. Keyspace Iteration & Renaming:
\`\`\`bash
# Safe cursor-based iteration (Never use KEYS * in production!):
SCAN 0 MATCH user:* COUNT 50

# Rename:
RENAME old_name new_name           # Overwrites target if exists
RENAMENX old_name new_name         # Renames ONLY if new_name does not exist
COPY source_key target_key         # Copy key value (Redis 6.2+)
RANDOMKEY                          # Returns a random key from database
TOUCH k1 k2 k3                     # Updates last accessed time for LRU
\`\`\``,
      tags: 'redis-commands, keys, ttl, expire, scan, unlink',
      difficulty: 'EASY',
    },
    {
      question: 'Server Administration, Config & Debugging Commands Complete Reference: INFO, CONFIG, SLOWLOG, CLIENT LIST, MONITOR aur memory tuning commands kya hain?',
      answer: `Redis server administration, health checks aur runtime debugging commands:

### 1. Server Health & Metrics:
\`\`\`bash
INFO                               # Comprehensive server statistics
INFO memory                        # used_memory, used_memory_rss, fragmentation ratio
INFO stats                         # total_connections_received, ops_per_sec, evicted_keys
INFO replication                   # role:master, connected_slaves, master_repl_offset
INFO clients                       # connected_clients, blocked_clients

DBSIZE                             # Total number of keys in current DB (O(1))
TIME                               # Current server Unix timestamp & microseconds
PING                               # Health check: Returns PONG
\`\`\`

### 2. Runtime Configuration (Without Restart):
\`\`\`bash
CONFIG GET maxmemory               # Read config property
CONFIG SET maxmemory 4gb           # Update property in runtime
CONFIG SET maxmemory-policy allkeys-lru
CONFIG REWRITE                     # Save runtime config changes to redis.conf on disk!
\`\`\`

### 3. Client Management:
\`\`\`bash
CLIENT LIST                        # List all connected clients with IP, idle time, buffer
CLIENT KILL IP 192.168.1.50:62100  # Kill specific misbehaving client connection
CLIENT PAUSE 5000                  # Pause client requests for 5s (during migration)
\`\`\`

### 4. Slow Query Profiling (Slowlog):
\`\`\`bash
# Configure: queries taking > 10,000 microseconds (10ms) are logged:
CONFIG SET slowlog-log-slower-than 10000
CONFIG SET slowlog-max-len 128     # Keep last 128 slow queries

SLOWLOG GET 10                     # Print top 10 slowest queries
SLOWLOG LEN                        # Total entries in slowlog
SLOWLOG RESET                      # Clear slowlog buffer
\`\`\`

### 5. Dangerous Administrative Commands:
\`\`\`bash
MONITOR                            # Real-time stream of every command (Dev only!)
FLUSHDB ASYNC                      # Delete all keys in current database non-blocking
FLUSHALL ASYNC                     # Delete all keys in ALL databases non-blocking
BGSAVE                             # Background snapshot to dump.rdb
BGREWRITEAOF                       # Background AOF log compaction
SHUTDOWN SAVE                      # Safely flush data to disk and stop Redis server
\`\`\``,
      tags: 'redis-commands, server-admin, info, config, slowlog, monitoring',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Redis Sentinel & Cluster Commands Complete Reference: SENTINEL failover, CLUSTER NODES, CLUSTER SLOTS aur routing commands kya hain?',
      answer: `High Availability aur Distributed Cluster management commands:

### Part A: Redis Sentinel Commands (Run on port 26379)
\`\`\`bash
# Master status:
SENTINEL masters                   # List all monitored masters and their health
SENTINEL master mymaster           # Detailed status of 'mymaster'
SENTINEL slaves mymaster           # List all replicas of 'mymaster'
SENTINEL sentinels mymaster        # List other peer sentinels

# Client Discovery:
SENTINEL get-master-addr-by-name mymaster # Returns [IP, Port] of current active master

# Quorum & Manual Failover:
SENTINEL ckquorum mymaster         # Check if enough sentinels are reachable to elect
SENTINEL failover mymaster         # Force immediate failover (promote replica to master)
SENTINEL reset mymaster            # Reset master state
\`\`\`

---

### Part B: Redis Cluster Commands (Run on cluster nodes)
\`\`\`bash
# Cluster Topology & Health:
CLUSTER INFO                       # cluster_state:ok, slots_assigned:16384
CLUSTER NODES                      # All nodes, their IDs, master/replica roles, slot ranges

# Slot Information:
CLUSTER SLOTS                      # Array of slot ranges mapped to master/replica IPs
CLUSTER KEYSLOT "user:101"         # Calculate which hash slot a key belongs to (0-16383)
CLUSTER COUNTKEYSINSLOT 4102       # Total keys stored in slot 4102
CLUSTER GETKEYSINSLOT 4102 10      # Return up to 10 keys residing in slot 4102

# Node Management:
CLUSTER MEET 192.168.1.20 6379     # Introduce new node to the cluster
CLUSTER FORGET <node-id>           # Remove node from cluster
CLUSTER REPLICATE <master-node-id> # Set current node as replica of specified master
CLUSTER FAILOVER                   # Manual failover: Force replica to take over its master

# Read-Only Replicas:
READONLY                           # Enable read queries on replica connection
READWRITE                          # Disallow read queries on replica connection
\`\`\``,
      tags: 'redis-commands, sentinel, cluster, cluster-nodes, failover',
      difficulty: 'HARD',
    },
  ],
}
