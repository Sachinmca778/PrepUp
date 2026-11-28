# 🎮 System Design: Discord (WebSockets, Voice Channels & ScyllaDB)

> **Important Concepts:** Elixir/BEAM Process Model, WebRTC SFU (Selective Forwarding Unit), Cassandra to ScyllaDB Migration, Bitwise RBAC Permissions, Sharded Gateway, Read State Sync.

---

## 🏛️ High-Level Architecture

```
[ Discord Desktop / Mobile / Web ]
              │
              ├── 1. Control / Text (WebSocket) ──> [ Gateway Server (Elixir / BEAM) ]
              │                                                │
              │                                                ├──> [ Session Store (Redis) ]
              │                                                └──> [ Guild Routing Bus ]
              │
              ├── 2. Voice / Video (WebRTC / UDP) > [ Voice Server (Go / C++ WebRTC SFU) ]
              │                                                │
              │                                                └──> Real-time Audio Mix/Relay
              │
              └── 3. REST API Requests ───────────> [ API Service ]
                                                               │
                                                               ▼
                                                    [ ScyllaDB Cluster ]
                                                    (Partition Key: `channel_id`)
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Discord ka high-level architecture aur Elixir/Erlang BEAM process model kyun use kiya gaya?
**Answer:**
* **Why Elixir on BEAM VM?**
  - Discord par millions of persistent WebSocket connections maintain karne hote hain.
  - Traditional thread-per-connection model (e.g. standard Java / Python) memory crash kar deta hai kyunki OS threads heavy hote hain (1-2 MB per thread).
  - Erlang/BEAM lightweight green processes banata hai jinki memory footprint sirf ~2 KB hoti hai. Ek single server node bina memory pressure ke 1 Million+ concurrent open sockets sambhal sakta hai.
* **Core Architecture Blocks:**
  1. **Gateway Cluster (Elixir):** Persistent WebSocket server jo presence, typing events, aur chat messages stream karta hai.
  2. **Guild (Server) Worker:** Har Discord server (guild) ke liye BEAM VM ke andar ek dedicated Elixir process spawn hota hai. Wo us guild ke saare real-time events serialize karta hai.
  3. **Voice Engine (Go/C++ SFU):** Low-latency encrypted UDP audio packet routing.
  4. **Data Tier (ScyllaDB):** Petabytes of messages across billions of channels.

---

### Q2: Millions of concurrent voice channels me WebRTC audio routing kaise design hoti hai?
**Answer:**
Voice communication me 3 classic architectures hote hain:
1. **Mesh Network:** Har user direct baaki sabhi users se connect karta hai. ($O(N^2)$ bandwidth - 4 users ke baad mobile phone choke ho jata hai).
2. **MCU (Multipoint Control Unit):** Server saare audio streams ko decode karke ek single mixed audio track banata hai aur send karta hai (High CPU transcoding cost, high latency).
3. **SFU (Selective Forwarding Unit) - [Discord's Choice]:**
   - Client apna encrypted Opus audio packet server ko bhejta hai.
   - SFU audio ko decode ya re-encode **nahi** karta. Ye purely ek smart router ki tarah packet ko channel ke baaki active listeners ko UDP socket par forward kar deta hai.
   - **Voice Activation & Silence Detection:** Agar user bol nahi raha hai, client zero packets send karta hai, saving massive network bandwidth.

---

### Q3: Discord ne Cassandra se ScyllaDB (C++ rewrite) par migration kyun kiya?
**Answer:**
Discord pehle Apache Cassandra use karta tha (trillions of messages store karne ke liye). Lekin scale par major bottlenecks aaye:
1. **JVM Garbage Collection (GC) Pauses:**
   - Java Cassandra nodes par stop-the-world GC pauses 2-3 seconds tak reach kar jaate the, jisse P99 read/write latency spike ho jaati thi aur client disconnect ho jaate the.
2. **Hot Partitions & Tombstone Issues:**
   - Large channels (e.g. Announcement channels jahan frequent edits/deletes hote hain) me Cassandra tombstones accumlate hone se query timeouts hone lage.
3. **Why ScyllaDB?**
   - ScyllaDB pure C++ me written hai (zero JVM GC).
   - **Thread-per-core (Seastar framework):** Har CPU core apna memory partition aur network queue independently own karta hai (Zero lock contention).
   - Result: Tail latencies dropping from 1000ms+ down to sub-10ms consistently, with much fewer nodes!

---

### Q4: Guilds (Discord Servers) aur Channels ka data storage model kya hai?
**Answer:**
ScyllaDB me message store karne ka primary data model:
```sql
CREATE TABLE messages (
    channel_id bigint,
    bucket int,
    message_id bigint,  -- Snowflake ID (includes timestamp)
    author_id bigint,
    content text,
    PRIMARY KEY ((channel_id, bucket), message_id)
) WITH CLUSTERING ORDER BY (message_id DESC);
```
* **Partition Key Strategy:**
  - `(channel_id, bucket)` composite partition key hai.
  - Bucket ensures ki ek active channel ke messages ek single partition me infinitely grow na hon. Example: Har 10,000 messages ke baad bucket increment ho jaata hai: `bucket = message_id / 10000`.
  - `message_id DESC` clustering key hone ki wajah se "fetch last 50 messages" query instant single-disk seek me ho jaati hai!

---

### Q5: Real-time Presence System: Millions of online users ka status broadcast kaise handle hota hai?
**Answer:**
Agar ek Discord server me 100,000 members hain aur ek member online aata hai, kya 100,000 members ko push notification bhejna chahiye? No!
* **Optimization - Presence Subscriptions:**
  1. Client sirf un users ki presence subscribe karta hai jo currently uske UI screen par visible hain (Viewport / Member List Lazy Loading).
  2. Agar member list scroll nahi ho rahi, backend un bache hue 95,000 offline/online status updates ko discard kar deta hai.
  3. Large Guilds (> 1,000 members) me status updates completely throttle kar diye jaate hain — presence change par public broadcast band ho jaata hai, sirf active direct chat partners ko notify kiya jaata hai.

---

### Q6: Bitwise Role-Based Access Control (RBAC): Discord permissions kaise calculate hoti hain?
**Answer:**
Discord me har channel par dozens of permissions hoti hain (Read Messages, Send Messages, Manage Roles, Kick Members, etc.). Isse relational DB join se compute karna impossible hai.
* **Bitwise Representation:**
  - Har permission ek single 64-bit integer ka bit hoti hai:
    - `SEND_MESSAGES = 1 << 11` (0x00000800)
    - `MANAGE_ROLES = 1 << 28` (0x10000000)
    - `ADMINISTRATOR = 1 << 3` (0x00000008)
* **Computation Flow (Constant Time $O(1)$):**
  1. Member ke saare Roles ka bitwise `OR` calculate hota hai: `base_perms = role_1 | role_2 | role_3`.
  2. Agar `base_perms & ADMINISTRATOR == ADMINISTRATOR`, toh automatically all permissions granted.
  3. Otherwise, Channel-specific overwrites apply hote hain:
     `effective_perms = (base_perms & ~channel_denies) | channel_allows`.

```java
public boolean hasPermission(long userPerms, long channelAllows, long channelDenies, long requiredPerm) {
    if ((userPerms & ADMINISTRATOR_FLAG) != 0) return true;
    long effective = (userPerms & ~channelDenies) | channelAllows;
    return (effective & requiredPerm) == requiredPerm;
}
```

---

### Q7: Discord Gateway Client-Server WebSocket protocol: Resuming sessions without data loss kaise hota hai?
**Answer:**
* **Sequence Numbers:**
  - Gateway par har WebSocket event ke sath monotonically increasing sequence number `seq` jaata hai (1, 2, 3...).
* **Session Tickets & Heartbeats:**
  - Client har 41.25 seconds me `HEARTBEAT` opcode bhejta hai.
  - Agar mobile network switch (WiFi $\rightarrow$ 4G) hota hai, connection drop ho jaata hai.
* **Resume Opcode:**
  - Client reconnect hone par full authentication nahi bhejta; wo `RESUME` payload bhejta hai:
    `{ "token": session_token, "session_id": "xyz", "seq": 452 }`.
  - Gateway node Redis buffer se packet 453, 454, 455 ko replay kar deta hai. Client ka UI bina kisi refresh blink ke live update ho jaata hai.

---

### Q8: Message Read State: Channels me "Unread Badge" tracking kaise design hoti hai?
**Answer:**
User ke 100 servers aur thousands of channels ho sakte hain.
* **Snowflake ID as Timestamp:**
  - Discord Snowflake IDs me timestamp encoded hota hai:
    $$\text{timestamp} = (\text{snowflake\_id} \gg 22) + \text{custom\_epoch}$$
* **Read State Table:**
  - Server sirf ek single key-value store karta hai:
    `UserReadState(user_id, channel_id) -> last_read_message_id`.
  - Check karne ke liye ki channel me unread message hai ya nahi:
    `if (channel.last_message_id > user.last_read_message_id) -> Show Unread Dot`.
  - Ek single integer comparison se pura unread state calculate ho jata hai, bina kisi read-receipt row count ke!

---

### Q9: Discord Bot Architecture & Gateway Sharding kaise scale hoti hai?
**Answer:**
Popular bots (jaise Midjourney, Rythm, MEE6) millions of servers me add hote hain:
* **The Sharding Constraint:**
  - Ek single WebSocket connection maximum 2,500 guilds ka traffic handle kar sakta hai before network buffers saturate.
* **Client-Side / Bot Sharding:**
  - Discord API enforce karta hai:
    `shard_id = (guild_id >> 22) % total_shards`.
  - Bot developer multiple worker processes run karta hai (e.g. Worker 0 handles shards 0-10, Worker 1 handles shards 11-20).
  - Har shard independent gateway connection open karta hai, enabling horizontal scalability of bots across hundreds of CPU nodes.

---

### Q10: Discord me Raids, Spam aur Abusive floods ko dynamically kaise prevent kiya jaata hai?
**Answer:**
* **AutoMod Rule Engine:**
  - Gateway pipeline me regex matcher aur ML content classifier laga hota hai. Post hone se pehle keyword evaluation in-memory check hota hai (< 2ms).
* **Join Gate & Verification Tiers:**
  - Email verification, Phone verification (SMS OTP), aur minimum account age threshold (e.g., must be registered for > 10 minutes).
* **Distributed Token Bucket Rate Limiting:**
  - Redis cluster me sliding window limiter run hota hai per IP, per User, aur per Guild.
  - Rapid join spikes detect hone par guild automatically "Panic Mode" enter karta hai, jahan naye joiners ko queue me hold kiya jaata hai.
