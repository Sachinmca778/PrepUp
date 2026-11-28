# 💬 System Design: Slack (Channels, Message Threads & Flannel Edge Cache)

> **Important Concepts:** Multi-Tenant Enterprise Workspaces, Channel & Thread Hierarchy, Flannel Edge Cache Proxy, Real-time Presence Engine, Solr / ES History Search, Enterprise Key Management (EKM).

---

## 🏛️ High-Level Architecture

```
[ Slack Desktop / Web / Mobile ]
               │
               ▼ (TLS / HTTP & WebSocket)
       [ Edge Envoy Proxies ]
               │
               ├── 1. Query Cache Hit (90%+) ──> [ Flannel Query Engine (Local RAM) ]
               │                                            │
               │                                            ▼
               │                                  [ Workspace Metadata Cache ]
               │
               ├── 2. Core REST & Mutation ────> [ Backend App Servers (PHP/Hack/Java) ]
               │                                            │
               │                                            ▼
               │                                   [ Vitess / Sharded MySQL ]
               │                                   (Shard Key: `workspace_id`)
               │
               └── 3. Real-Time Push Events ───> [ Message Server Cluster (Java) ]
                                                            │
                                                            ▼
                                                   [ Redis / Kafka Bus ]
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Slack ka high-level system architecture aur core components kya hote hain?
**Answer:**
Slack ek collaboration hub hai jo B2B multi-tenant model par operate karta hai:
* **Core Components:**
  1. **Workspace Multi-Tenancy:** Har company ka apna isolated workspace (Team) hota hai.
  2. **Channels & Direct Messages:** Public channels, Private channels, aur 1-to-1 DMs.
  3. **Threaded Discussions:** Specific messages par side discussions taaki main channel stream clutter na ho.
  4. **Flannel Edge Proxy:** Slack ka custom edge caching server jo queries ko database tak pahunchne se pehle hi resolve kar deta hai.
  5. **Search Subsystem:** Enterprise-grade secure full-text search indexing with channel-level ACL enforcement.

---

### Q2: Workspace-based Multi-Tenancy me database sharding kaise design hoti hai?
**Answer:**
Unlike B2C apps (Instagram/Twitter jahan saare users ek global pool me hote hain), Slack ka 99% data access single workspace ke andar hota hai.
* **Sharding by `workspace_id` (Team ID):**
  - Slack **Vitess** (MySQL sharding middleware) use karta hai.
  - Ek specific company/workspace ka saara data (users, channels, messages, reactions) ek single DB shard par locate hota hai.
* **Benefits:**
  1. **No Cross-Shard Joins:** Channel queries, thread queries, aur member lists single database node par local joins se execute hoti hain with ACID guarantees.
  2. **Noisy Neighbor Isolation:** Agar koi large company flash activity karti hai, toh sirf unka assigned shard load face karega, baaki companies unaffected rahengi.
  3. **Enterprise Migration:** Enterprise customers ko dedicated hardware shards par easily migrate kiya ja sakta hai.

---

### Q3: Slack message threads ka data model aur notification routing kaise kaam karti hai?
**Answer:**
* **Thread Data Model:**
```sql
CREATE TABLE messages (
    workspace_id BIGINT,
    channel_id BIGINT,
    message_id BIGINT,          -- Monotonic snowflake ID
    parent_message_id BIGINT,   -- NULL for top-level messages; points to root message for replies
    user_id BIGINT,
    content TEXT,
    reply_count INT DEFAULT 0,
    PRIMARY KEY (workspace_id, channel_id, message_id)
);
```
* **Thread Subscriptions & Notifications:**
  - Jab koi user kisi message ka reply karta hai:
    1. Parent message ka `reply_count` increment hota hai.
    2. Replier automatically us thread ka subscriber ban jata hai (`thread_subscribers` table).
    3. Push notification sirf un users ko jaati hai jo:
       - Root message ke author hain, YA
       - Thread me previously reply kar chuke hain, YA
       - Message me explicitly `@mention` hue hain.
    4. Main channel subscribers ko disturb nahi kiya jata unless "Also send to #channel" checkbox ticked ho.

---

### Q4: Flannel: Slack ka custom edge caching proxy query traffic ko 90% kaise reduce karta hai?
**Answer:**
* **The Problem:** Jab 10,000 employees subah 9:00 AM par Slack open karte hain, sabhi simultaneous workspace metadata, user profiles, emojis, aur channel states query karte hain.
* **Flannel Architecture:**
  - Flannel Slack ka in-house edge application cache hai jo user ke geographical location ke paas deploy hota hai.
  - **Graph Representation in RAM:** Flannel workspace ka pura state (Users, Channels, Memberships) local memory me graph structure me hold karta hai.
  - **Query Resolution:**
    - Jab client boot hota hai, wo Flannel ko query karta hai: "Give me updates since timestamp $T$".
    - Flannel database ko touch kiye bina local RAM se diff calculate karke return karta hai.
  - **Invalidation via Kafka:** Jab koi channel create hota hai ya user profile update hoti hai, backend Kafka event publish karta hai jo saare Flannel instances ko sub-second update kar deta hai.

---

### Q5: Real-time user presence (Active vs Away) scale par kaise sync hoti hai?
**Answer:**
100,000 members wale workspace me har user ka green dot live sync karna massive write amplification cause kar sakta hai.
* **Presence Rules:**
  1. **Heartbeat Model:** Client har 2 minute me `presence:active` ping bhejta hai agar user active hai.
  2. **Viewport-based Presence:** User ko sirf un logo ka active status dikhaya jaata hai jinki chat window currently open hai ya jo sidebar ke pinned DMs me hain.
  3. **Batching:** Presence changes ko real-time push karne ke bajaye 5-second window me batch karke WebSocket frame me transmit kiya jata hai.

---

### Q6: Full-text message history search with channel privacy boundaries kaise build hota hai?
**Answer:**
* **The Challenge:** Search query fast honi chahiye, lekin private channel ke messages unauthorized users ko kabhi leak nahi hone chahiye.
* **Search Pipeline (Solr / Elasticsearch):**
  1. **Document Ingestion:**
     ```json
     {
       "workspace_id": "T12345",
       "channel_id": "C999",
       "is_private": true,
       "allowed_members": ["U101", "U102", "U103"],
       "message_id": "M789",
       "text": "Production deployment failed due to OOM"
     }
     ```
  2. **Query Expansion with Security Filters:**
     - Jab User U101 search karta hai `"OOM"`:
       ```
       (workspace_id: T12345) AND 
       (text: "OOM") AND 
       (is_private: false OR allowed_members: U101)
       ```
     - Security filter query engine ke level par enforce hota hai, post-filtering nahi hoti, taaki zero data leakage ho aur pagination accurate rahe.

---

### Q7: Slack Block Kit UI framework & Slash Commands dispatch architecture kya hai?
**Answer:**
* **Block Kit Architecture:**
  - Slack bots raw HTML ya custom CSS return nahi karte. Wo structured JSON blocks return karte hain:
    `{ "type": "section", "text": { "type": "mrkdwn", "text": "*Task Approved*" } }`.
  - Client side apps (iOS, Android, React Native) in blocks ko native UI widgets me render karte hain, providing consistent performance and security.
* **Slash Command Dispatch (`/deploy prod`):**
  1. User type karta hai `/deploy prod`.
  2. Slack gateway request authenticate karta hai aur bot developer ke registered webhook URL par signed HTTPS POST bhejta hai.
  3. **3-Second Timeout Rule:** Bot ko 3 seconds ke andar `200 OK` return karna padta hai (acknowledgment). Heavy processing ke liye bot asynchronous `response_url` use karke baad me message update post karta hai.

---

### Q8: Offline Queuing aur Optimistic UI updates kaise handle hoti hain?
**Answer:**
* **Optimistic UI:**
  - Jab user message type karke Send dabata hai, UI message ko immediately screen par render kar deta hai with a grey clock icon.
* **Local SQLite Store & Sync Queue:**
  - Client local SQLite database me message ko `PENDING` state me save karta hai with a temporary client UUID.
  - Background worker connection restore hone par messages ko FIFO order me flush karta hai.
  - Server message acknowledge karte waqt server `message_id` return karta hai, aur client local temporary ID ko replace karke status ko `DELIVERED` mark kar deta hai.

---

### Q9: Per-Workspace Rate Limiting: Noisy neighbor problem ko API gateway par kaise rokte hain?
**Answer:**
Enterprise workspaces me third-party integrations (Jira, GitHub, PagerDuty, Custom Bots) continuously API hit karte hain:
* **Hierarchical Token Bucket Limiter:**
  - **Tier 1 (Per User / Per Token):** e.g., 1 request per second for standard endpoints.
  - **Tier 2 (Per Workspace / Team):** e.g., Maximum 100 requests per minute across all workspace apps.
  - **Tier 3 (Global API Gateway):** Protects underlying microservices from systemic DDoS.
* **Implementation:**
  - Redis Cluster running sliding-window Lua scripts.
  - Limits exceed hone par API `429 Too Many Requests` header ke sath `Retry-After: <seconds>` return karta hai.

---

### Q10: Enterprise Key Management (EKM) aur Data Compliance kaise ensure hoti hai?
**Answer:**
Fortune 500 companies strict regulatory requirements (HIPAA, FINRA, GDPR) demand karti hain:
* **Customer-Managed Encryption Keys (EKM):**
  - Messages aur files database me store hone se pehle encrypt hote hain using customer's own AWS KMS / HashiCorp Vault keys.
  - Agar customer chahe, toh wo kisi bhi waqt apni KMS key revoke kar sakta hai (**Crypto-Shredding**), jisse Slack engineers ya third-parties ke liye data permanently unreadable ban jata hai.
* **Audit Logs API:**
  - Har administrative event (User invite, Role change, File export, Channel delete) immutable append-only audit log me record hota hai for enterprise compliance officers.
