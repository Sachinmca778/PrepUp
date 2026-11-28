# 📸 System Design: Instagram (Photo Sharing & Feed)

> **Important Concepts:** News Feed Generation, Fan-out on Write vs Read, S3 Media Storage, CloudFront CDN, Snowflake ID Sharding, Sharded Counters.

---

## 🏛️ High-Level Architecture

```
[ User Device ]
       │
       ├── 1. POST /api/v1/posts (Image + Caption) ──> [ Media Upload Service ] ──> [ AWS S3 Bucket ]
       │                                                         │                          │
       │                                                         ▼                          ▼
       │                                               [ Image Processor ]          [ AWS CloudFront CDN ]
       │                                               (Resize: thumb, web)                 │
       │                                                         │                          │
       │                                                         ▼                          ▼
       │                                               [ Post Metadata DB ]         [ Global Users ]
       │                                               (Postgres / Cassandra)
       │
       └── 2. GET /api/v1/feed ──> [ Feed Service ] ──> [ Redis Feed Cache ]
                                           │ NO (Cache Miss)
                                           ▼
                                 [ Follower Graph DB ]
                                 (Fetch following posts + ML Rank)
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Instagram ka core functional aur non-functional scope kya hai, aur data scale estimation kaise karein?
**Answer:**
* **Functional Scope:**
  1. User photos/videos upload kar sake with caption.
  2. Follow/Unfollow users.
  3. Personalized News Feed generate hona (posts from people I follow).
  4. Like and Comment on posts.
  5. Search by username and hashtags.
* **Non-Functional Scope:**
  1. Feed latency < 200ms.
  2. High availability over strict consistency (Eventual consistency is fine if a photo appears 2 seconds late in friend's feed).
  3. Durability (Uploaded photos kabhi lose nahi honi chahiye).
* **Scale Calculations (500M Daily Active Users):**
  - **New Posts:** 50 Million new photos per day $\approx 580 \text{ photos/second}$.
  - **Storage per day:** Average image size $\approx 2 \text{ MB}$.
    $$50\text{M} \times 2\text{ MB} = 100 \text{ TB Storage per day!}$$
  - **Feed Reads:** 500M DAU $\times$ 20 visits/day $\approx 10 \text{ Billion feed views/day} \approx 115,000 \text{ Read QPS!}$
  - System is overwhelmingly **Read-Heavy (200:1)**.

---

### Q2: News Feed Generation: Fan-out on Write (Push) vs Fan-out on Read (Pull) vs Hybrid approach me kya trade-offs hain?
**Answer:**
Feed generate karne ke teen classic patterns:

```
[ PUSH MODEL: Fan-out on Write ]
User posts photo ──> Look up 500 followers ──> Insert PostID into 500 followers' Redis Feed Lists
- Read Time: O(1) Ultra fast! (Directly read from user's Redis list).
- Failure: Agar Cristiano Ronaldo (600M followers) post karega, toh 600 Million Redis writes honge! System hang ho jayega (The Celebrity Problem).

[ PULL MODEL: Fan-out on Read ]
User opens app ──> Query 500 following accounts ──> Fetch recent posts ──> Merge & Sort in memory
- Write Time: O(1) Instant! (Sirf ek post table me insert hoti hai).
- Failure: Read latency bohot slow (1-2 seconds) kyunki har feed refresh par complex distributed queries chalani padti hain.

[ HYBRID APPROACH (Instagram / Twitter Standard) ]:
- Normal Users (< 20,000 followers): **Push Model (Fan-out on Write)** use karo.
- Celebrities (> 20,000 followers): Unke posts ko followers ke inbox me push **MAT** karo.
- Read Time: User ka feed khulte waqt unke cached Redis feed me Celebrity ke recent posts ko runtime par **Merge** kar do!
```

---

### Q3: Image Processing Pipeline aur CDN Caching kaise design karein taaki storage aur bandwidth cost optimize ho?
**Answer:**
1. **Direct Upload with Pre-Signed URL:**
   - Mobile app image ko application server par nahi bhejti. App server se Pre-Signed S3 URL leti hai aur direct S3 bucket me raw image upload karti hai.
2. **Asynchronous Processing via S3 Events:**
   - Image upload complete hote hi **S3 Event Notification** trigger hota hai $\rightarrow$ AWS SQS Queue $\rightarrow$ Image Processor Workers (Lambda / Kubernetes worker pods).
   - Worker image ko 3 resolutions me resize aur compress karta hai:
     - `Thumbnail` (150x150, WebP format, 15KB)
     - `Mobile Feed` (640x640, WebP, 80KB)
     - `High Resolution Desktop` (1080x1080, 250KB)
3. **CDN Edge Caching:**
   - Images ko Amazon CloudFront / Cloudflare CDN par cache karte hain with `Cache-Control: public, max-age=31536000` (Immutable static assets). 95%+ image requests CDN edge se serve hoti hain, origin S3 par load nahi aata.

---

### Q4: Instagram Sharding Strategy: Photo ID generation (Instagram Snowflake 64-bit ID) kaise kaam karta hai?
**Answer:**
Instagram ne relational database scaling ke liye apna famous 64-bit ID system banaya tha:

```
+---------------------------------------------------------------+
| 41 bits: Epoch Timestamp (Milliseconds since custom epoch)     |
+---------------------------------------------------------------+
| 13 bits: Logical Shard ID (Supports up to 8192 logical shards)|
+---------------------------------------------------------------+
| 10 bits: Auto-increment Sequence (Up to 1024 IDs per ms/shard)|
+---------------------------------------------------------------+
Total: 64 bits (Fits in standard BIGINT)
```
* **Superpowers of this ID:**
  1. IDs time-sortable hoti hain (`ORDER BY id DESC` automatically newest posts pehle lata hai without extra index on timestamp).
  2. Photo ID dekh kar hi pata chal jata hai ki yeh kis Shard me store hai:
     $$\text{Logical Shard} = (\text{photo\_id} \gg 10) \ \& \ 0x1FFF$$
     Zero cross-shard routing lookup overhead!

---

### Q5: Follower Relationship Graph store karne ke liye Database choice kya honi chahiye?
**Answer:**
* **Scale:** 1 Billion users, average 200 followers/following = 200 Billion edges.
* **Option A: Graph Database (Neo4j):**
  - Complex multi-hop queries (e.g. "Friends of friends who like X") ke liye best hai, lekin massive scale par horizontal partitioning aur maintenance bohot expensive hoti hai.
* **Option B: Relational Table with Composite Key (Instagram Choice):**
  ```sql
  CREATE TABLE user_follows (
      follower_id BIGINT,
      followee_id BIGINT,
      created_at TIMESTAMP,
      PRIMARY KEY (follower_id, followee_id)
  );
  CREATE INDEX idx_followee ON user_follows (followee_id, follower_id);
  ```
* **Option C: Redis Sets / Bloom Filters:**
  - Fast membership check: *"Kya User A User B ko follow karta hai?"* $\rightarrow$ `SISMEMBER follows:UserA UserB` in $O(1)$ memory lookup.

---

### Q6: Feed Ranking Algorithm: Chronological se Algorithmic ML Feed par shift kaise karein?
**Answer:**
Modern Instagram purely reverse-chronological feed nahi dikhata. Feed do stages me generate hoti hai:
1. **Candidate Generation (Retrieval):**
   - User jin accounts ko follow karta hai unki pichhle 3 din ki latest ~500 posts fetch ki jati hain.
2. **Ranking & Scoring Pipeline (ML Heavy):**
   - Har post ke liye Feature Vector banta hai:
     - **Author Affinity:** User is creator ke posts kitna like karta hai?
     - **Content Type Affinity:** User video zyada dekhta hai ya static carousel?
     - **Post Virality:** Post ka current Engagement Rate (likes/hour).
     - **Recency Decay:** Exponential time decay factor ($e^{-\lambda t}$).
   - Heavy Machine Learning model (Two-Tower Neural Network / GBDT) har post ko `0.0 to 1.0` score assign karta hai aur Top 50 posts user ko serve ki jati hain.

---

### Q7: Hot Post Like Counter (e.g., 50 Million Likes on World Cup post) par Lock Contention kaise solve karein?
**Answer:**
* **Problem:** Agar 50,000 log ek hi second me like button dabayein, aur hum SQL chalayein `UPDATE posts SET likes_count = likes_count + 1 WHERE id = 101`, toh single database row par lock contention ki wajah se connection pool exhaust ho jayega aur DB crash ho jayega.
* **Solution 1: Sharded Counters in Redis:**
  - Counter ko 100 alag sub-keys me baant do: `likes:post_101:shard_0` to `likes:post_101:shard_99`.
  - Har incoming like randomly kisi ek shard par `INCR` hota hai. Read karte waqt sabhi 100 shards ka sum display karte hain.
* **Solution 2: Batched Asynchronous Writes:**
  - Likes ko Kafka topic me push karo.
  - Background worker microservice har 5 seconds me memory buffer accumulate karti hai aur single batch update marti hai:
    ```sql
    UPDATE posts SET likes_count = likes_count + 4821 WHERE id = 101;
    ```

---

### Q8: Activity Notification Feed (Likes, Mentions, Follows) kaise design karein?
**Answer:**
Agar koi celebrity photo upload kare aur use 10 lakh likes aayein, toh unke notification tab me 10 lakh alag rows dikhana crash kar dega.
* **Aggregated Notification Pattern:**
  - Notifications ko time window me rollup (group) kiya jata hai:
    - *"Rahul and 3 others liked your photo"* $\rightarrow$ *"Rahul, Priya and 1,290 others liked your photo"*.
  - Activity feed Cassandra / Redis Sorted Set me store hoti hai jahan notification payload me `actor_ids` array append hota rehta hai with a count.

---

### Q9: Search & Hashtag Autocomplete System (#fitness, @cristiano) kaise kaam karta hai?
**Answer:**
* **Trie Data Structure in Memory:** Fast prefix search ke liye Trie use hota hai (`#fit` $\rightarrow$ `#fitness`, `#fitnessmotivation`).
* **Elasticsearch / OpenSearch:**
  - Posts ke captions aur tags ko ingest karte waqt **N-gram Tokenizer** se index kiya jata hai.
  - Query time par Fuzzy matching aur popularity sorting (total post count with that hashtag) ke basis par top results return hote hain.

---

### Q10: Instagram Multi-Tier Caching Architecture kya hai?
**Answer:**
```
[ Client App Cache ] ──> Local SQLite / Disk cache for viewed posts
          │ (Cache Miss)
          ▼
[ CDN Edge Cache ] ─────> 95% of photos, reels, and video segments
          │ (Dynamic API Request)
          ▼
[ Redis Feed Cache ] ───> Precomputed user home feed lists (Post IDs)
          │ (Post Metadata Miss)
          ▼
[ Memcached Tier ] ─────> User profile data, post captions, like counts
          │ (DB Query)
          ▼
[ PostgreSQL / Cassandra ]
```
Is 5-layer caching architecture ki wajah se 98% read traffic databases tak pahunchta hi nahi hai!
