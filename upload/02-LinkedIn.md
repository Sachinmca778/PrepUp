# 💼 System Design: LinkedIn (Professional Graph, Feeds & InMail)

> **Important Concepts:** Professional Social Graph, 1st/2nd/3rd Degree BFS Traversal, News Feed Architecture, People You May Know (PYMK), InMail Quota System, Profile Views Aggregation, Espresso DB, Databus CDC.

---

## 🏛️ High-Level Architecture

```
[ Web / Mobile Client ]
         │
         ▼
[ API Gateway / Envoy ]
         │
         ├── 1. Connection Queries ──────> [ Graph Service (Liquid Engine) ]
         │                                       │
         │                                       ▼
         │                                 [ In-Memory Distributed Graph ]
         │                                 (Adjacency Lists in RAM)
         │
         ├── 2. News Feed Ingestion ─────> [ Feed Service ]
         │                                       │
         │                                       ▼
         │                                 [ Kafka Topic: 'post-events' ]
         │                                       │
         │                                       ▼
         │                                 [ Fan-Out Worker Cluster ]
         │                                 └──> [ Redis Feed Cache / Espresso DB ]
         │
         ├── 3. InMail / Direct Message ─> [ Messaging Service ]
         │                                       ├── Quota Validator (Redis)
         │                                       └── WebSocket Gateway (Push)
         │
         └── 4. Offline Intelligence ───> [ Hadoop / Spark / Venice ]
                                                 └── PYMK Graph Mining
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: LinkedIn ka high-level architecture aur core functional modules kya hote hain?
**Answer:**
* **Core Modules:**
  1. **Social Graph Engine:** Members, Companies, Schools, and connection edges (1st, 2nd, 3rd degree).
  2. **Professional Feed Pipeline:** Updates, long-form articles, congratulations, and sponsored posts.
  3. **People You May Know (PYMK):** Machine Learning aur offline graph mining pipeline for network growth.
  4. **Messaging & InMail:** 1-to-1 professional chat and paid InMail credit system with spam protection.
  5. **Profile & Search System:** SEO-optimized public profiles and high-dimensional search over skills, titles, and locations.
* **Architecture Characteristics:**
  - **Graph Density:** Unlike Twitter (unidirectional follow), LinkedIn connection graph is **bidirectional** and relatively dense within industries.
  - **Data Tier:** Proprietary NoSQL document store **Espresso**, real-time change-capture pipeline **Databus**, and distributed derived data platform **Venice**.

---

### Q2: 1st, 2nd, aur 3rd-degree connections ko scale par query kaise kiya jaata hai?
**Answer:**
Standard RDBMS me 3rd-degree join (`JOIN connections c1 JOIN connections c2 JOIN connections c3`) execute karne par query combinatorial explosion ki wajah se collapse ho jaati hai ($O(D^3)$ where $D \approx 500 \rightarrow 125,000,000$ operations).

```
[ User A ] ──(1st)──> [ User B ] ──(2nd)──> [ User C ] ──(3rd)──> [ User D ]
```

* **Production Solution (In-Memory Graph Engine - Liquid):**
  1. **Bidirectional Breadth-First Search (BFS):**
     - Agar pata lagana hai ki User A aur User D ke beech connection degree kya hai, toh A se forward search aur D se backward search chalate hain. Jahan dono search frontiers intersect karte hain, wahi shortest path mil jaata hai.
  2. **In-Memory Adjacency Lists:**
     - Pure graph ko RAM me compact format (Delta-encoded sorted integer arrays) me rakha jaata hai.
     - `userId -> [neighbor_id1, neighbor_id2, ...]`
  3. **Graph Partitioning:**
     - Sharding by Member ID. Edge crossing servers ko optimize karne ke liye geographical aur company/community clustering use ki jaati hai.

```java
// Bidirectional BFS Logic for Degree of Separation
public int getDegreeOfSeparation(long src, long target, GraphService graph) {
    if (src == target) return 0;
    Set<Long> forwardVisited = new HashSet<>();
    Set<Long> backwardVisited = new HashSet<>();
    Queue<Long> forwardQ = new ArrayDeque<>();
    Queue<Long> backwardQ = new ArrayDeque<>();

    forwardQ.add(src); forwardVisited.add(src);
    backwardQ.add(target); backwardVisited.add(target);

    int degree = 0;
    while (!forwardQ.isEmpty() && !backwardQ.isEmpty() && degree <= 3) {
        degree++;
        // Expand smaller frontier to balance branching factor
        if (forwardQ.size() <= backwardQ.size()) {
            if (expandFrontier(forwardQ, forwardVisited, backwardVisited, graph)) return degree;
        } else {
            if (expandFrontier(backwardQ, backwardVisited, forwardVisited, graph)) return degree;
        }
    }
    return -1; // Out of 3rd degree scope
}
```

---

### Q3: LinkedIn News Feed generation: Fan-out-on-write vs Fan-out-on-read professional feed ke liye kaise design hota hai?
**Answer:**
LinkedIn standard Twitter model se alag hai kyunki yahan **hybrid fan-out** ke sath enterprise viral re-sharing hoti hai:
1. **Regular Users (< 5,000 connections):**
   - **Fan-out-on-write (Push Model):** Jab regular member post karta hai, Kafka worker uske saare 1st-degree connections ke feed timeline (Redis List/ZSET) me post ID push karta hai.
2. **Influencers / High-Follower Creators (> 100k followers):**
   - **Fan-out-on-read (Pull Model):** Unke posts ko millions of followers ke inbox me push nahi kiya jaata. Jab follower feed load karta hai, unka timeline cached feed + influencer recent posts ka merge-sort hota hai.
3. **Re-shares & Secondary Signals:**
   - LinkedIn feed me "John liked this" ya "Alice commented on this" bohot common hota hai. Ye 2nd-degree events Kafka stream se real-time scoring engine me jaate hain aur recipient ke engagement probability ke hisab se dynamically inject hote hain.

---

### Q4: "People You May Know" (PYMK) recommendation pipeline kaise kaam karta hai?
**Answer:**
PYMK ka goal hai: Given User A, find non-connected users with highest probability of connection acceptance.

```
Offline Graph Mining (Spark/Hadoop) ──> Pre-computed Top Candidates ──> Venice Derived Store
                                                                             │
Real-Time Event Filtering (Kafka: Rejected / Already Connected) <────────────┘
                                                                             │
                                                                       Scored Feed
```

1. **Graph Mining Metric (Adamic-Adar / Triangle Closing):**
   - Agar User A aur User B ke beech common connections $C$ hain, toh link score calculate hota hai:
     $$\text{Score}(A, B) = \sum_{c \in N(A) \cap N(B)} \frac{1}{\log |N(c)|}$$
   - Jahan $N(c)$ common connection $c$ ke total connections hain. Ek common connection jiske sirf 20 dost hain wo zyada strong signal deta hai compare to koi jiske 30,000 followers hain.
2. **Affinity Multipliers:**
   - Same Company ($+3.0$), Same University ($+2.0$), Same Industry/Location ($+1.5$).
3. **Serving Layer:**
   - Pre-computed Top 200 candidates Venice key-value store me load hote hain.
   - Real-time layer dismissed profiles aur recently accepted connections ko Redis Set (`SISMEMBER`) se instant prune kar deti hai.

---

### Q5: InMail messaging system: Quota, Deliverability aur Anti-Spam guarantees kaise handle hoti hain?
**Answer:**
InMail LinkedIn ka paid premium feature hai jisme members unhe message bhej sakte hain jo unke 1st-degree network me nahi hain:
1. **Strict Quota Management (Atomic Decrement):**
   - Premium tiers par limited credits milte hain (e.g., 50 InMails/month).
   - Redis Lua script ensure karti hai ki race conditions me quota overspend na ho:
     ```lua
     local credits = redis.call('GET', KEYS[1])
     if credits and tonumber(credits) > 0 then
         redis.call('DECR', KEYS[1])
         return 1
     else
         return 0
     end
     ```
2. **Refund Guarantee on Response:**
   - Business Rule: Agar recipient 90 days ke andar reply kar deta hai, sender ko credit wapas refund ho jaata hai.
   - Iske liye message state machine (`SENT` -> `DELIVERED` -> `REPLIED` / `EXPIRED`) Kafka delayed topics aur scheduled workers se coordinate hoti hai.
3. **Anti-Spam Threshold:**
   - Agar acceptance rate < 15% gir jaata hai, account temporary freeze ho jaata hai machine-learning abuse detection filter ke through.

---

### Q6: "Who Viewed Your Profile" feature at scale kaise implement hota hai?
**Answer:**
* **Scale Challenge:** Millions of profile views per minute. Writes high hain, lekin queries user ke tier par depend karti hain (Free users: last 5 viewers; Premium users: 90 days full analytics).
* **Storage Architecture:**
  - Write Path: User B visits User A's profile $\rightarrow$ Fire-and-forget event sent to Kafka topic `profile-view-events`.
  - Aggregation Consumer:
    - User A ke viewers log ko write karta hai **Cassandra / ScyllaDB** me (Time-series data, partitioned by `viewed_user_id` and clustered by `view_timestamp DESC`).
  - Privacy Engine:
    - Viewer ki settings check hoti hain: (Public mode vs Semi-Private vs Fully Anonymous).
    - Agar Anonymous hai, viewer's identity mask ho jaati hai ("Someone in Financial Services viewed you").
  - Aggregated Metrics:
    - Weekly total count ke liye Redis HyperLogLog ya Counter use hota hai to display "+24% views this week".

---

### Q7: Real-time Job Recommendation Engine: Candidates aur Job Openings ko match kaise kiya jaata hai?
**Answer:**
* **Two-Tower Embedding Model (Semantic Matching):**
  - **Candidate Tower:** Vector representation of candidate's skills, past titles, years of experience, and location preferences.
  - **Job Tower:** Vector representation of job description, required seniority, and technical keywords.
* **Serving Pipeline:**
  1. **Candidate Retrieval (Vector Search):**
     - Job post hone par Milvus / Faiss / HNSW index se top 1,000 closest candidates retrieve hote hain via Cosine Similarity.
  2. **Deterministic Hard Filters:**
     - Work authorization/visa status, remote vs on-site location, minimum salary requirements Elasticsearch boolean queries se filter hote hain.
  3. **Ranking Model (GBDT / Deep Neural Net):**
     - Top candidates score hote hain $P(\text{Apply}) \times P(\text{Hire})$.

---

### Q8: Activity Broadcast & Notifications: "Congratulate John on 5 Years at Google" ka fan-out problem kaise solve hota hai?
**Answer:**
* **The Problem:** Agar John ke 10,000 connections hain, ek single milestone event 10,000 distinct notifications generate karega. Isse write blast create ho sakta hai.
* **Solution (Aggregated Notifications & Lazy Fan-out):**
  1. Milestone events ko direct push karne ke bajaye **Notification Digest Queue** me daala jaata hai.
  2. Batching & Deduplication: Connections ko unke notification preferences (Push, Email, In-app) ke hisab se group kiya jaata hai.
  3. Low Priority Kafka Topic: Work anniversary events P3 priority topic me jaate hain taaki core messaging aur security alerts choke na hon.
  4. Client-side grouping: Recipient ke panel me "John and 3 others started new roles" collapse ho jata hai.

---

### Q9: LinkedIn ka Espresso NoSQL DB aur Databus CDC (Change Data Capture) architecture kya hai?
**Answer:**
* **Espresso DB:**
  - Distributed, timeline-consistent document-oriented database built by LinkedIn.
  - Hierarchical partition model: Data partition hota hai partition key se (e.g. `member_id`), jisse ek member ka saara data single storage node par rehta hai. Isse cross-entity transactions single partition ke andar ACID ban jaate hain.
* **Databus (CDC):**
  - Espresso aur MySQL ke transaction log mining se change capture karta hai with sub-millisecond latency.
  - Reliable Relay: Har partition ka ek continuous log stream hota hai with 64-bit Sequence Numbers (SCN).
  - Downstream Consumers: Search indices (Elasticsearch), graph cache (Liquid), aur cache invalidation layer bina source DB ko query kiye exact state me replicate ho jaate hain.

---

### Q10: High-traffic public profiles ki caching aur SEO strategy kaise work karti hai?
**Answer:**
* **Anonymous vs Authenticated Traffic:**
  - Unauthenticated traffic (Google Web Crawler bot, casual visitor) 70%+ of profile page traffic hota hai.
* **Multi-Tier Caching:**
  1. **Edge CDN (Cloudflare / Fastly):**
     - Public profiles ka rendered HTML static CDN edge par cache hota hai with short TTL (e.g., 10 minutes) and `stale-while-revalidate`.
     - Cache key: `profile_vanity_url`.
  2. **Surrogate Keys / Cache-Tags:**
     - Jab member apni profile edit karta hai, backend Databus CDC event detect karta hai aur CDN ko `BAN` / `PURGE` request bhejta hai using tag `profile:user_12345`.
  3. **SSR (Server-Side Rendering) for SEO:**
     - NodeJS / Java SSR farm bots ke liye complete semantic HTML + JSON-LD Schema render karta hai for high Google ranking.
