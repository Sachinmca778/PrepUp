# 🌐 System Design: Facebook (TAO Graph, News Feed & Privacy Traversal)

> **Important Concepts:** TAO (The Associations and Objects) Distributed Graph Store, News Feed Ranking Pipeline, Real-Time Privacy Graph Traversal, Mutual Friends Computation, Haystack Photo Storage, Sharded Counters.

---

## 🏛️ High-Level Architecture

```
[ Facebook Web / Mobile Client ]
               │
               ▼
       [ Load Balancer ]
               │
               ├── 1. Social Graph Queries ───> [ TAO (Objects & Associations) ]
               │                                      │
               │                                      ├──> [ TAO Follower Caches ]
               │                                      ├──> [ TAO Leader Caches ]
               │                                      └──> [ Sharded MySQL Shards ]
               │
               ├── 2. News Feed Request ──────> [ News Feed Aggregator ]
               │                                      │
               │                                      ├──> [ Candidate Generation ]
               │                                      ├──> [ Privacy Check Filter ]
               │                                      └──> [ Deep Learning Ranker (DLRM) ]
               │
               └── 3. Media Upload / Fetch ───> [ Haystack / f4 Object Storage ]
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Facebook ka high-level architecture aur TAO (The Associations and Objects) graph store kya hai?
**Answer:**
Facebook ka pura data model ek massive graph hai: users, pages, photos, comments sab nodes hain, aur unke beech relationships edges hain.
* **Why TAO?**
  - RDBMS me graph queries (e.g. "Find photos liked by friends of John") massive nested joins create karti hain.
  - TAO Facebook ka custom distributed data store hai jo graph data model ko scale par read/write karne ke liye banaya gaya hai.
* **TAO Core Entities:**
  1. **Objects (Nodes):** Typed 64-bit ID with data fields (e.g. `User: 101`, `Photo: 902`, `Comment: 45`).
  2. **Associations (Edges):** Directed edge between two Object IDs with an association type and time-sort key (e.g. `User 101 -> FRIEND -> User 202`, `User 101 -> LIKES -> Photo 902`).

---

### Q2: TAO ka Caching Architecture: Leaders and Followers model kaise kaam karta hai?
**Answer:**
Facebook ka read traffic writes se $1000\times$ zyada hota hai. TAO two-tier caching hierarchy use karta hai:
```
[ Web Servers ]
      │
      ▼
[ TAO Follower Cache Tier ] (Edge Datacenters - Local Read Cache)
      │
      ▼ (Cache Miss / Writes forwarded)
[ TAO Leader Cache Tier ]   (Primary Datacenter - Co-located with DB)
      │
      ▼
[ Sharded MySQL Database ]
```
* **Read Path:**
  - Web server local Follower Cache ko hit karta hai. Follower cache RAM se $99.9\%$ reads sub-millisecond return kar deta hai.
* **Write Path & Consistency:**
  - Follower cache write ko Leader Cache ko forward karta hai.
  - Leader cache MySQL me write commit karta hai, aur fir downstream saare follower caches ko asynchronous invalidation message bhejta hai.
  - Isse read scalability maximize hoti hai without distributed lock overhead.

---

### Q3: News Feed Ranking Engine: Simple EdgeRank se Deep Learning Ranker (DLRM) tak evolution kaise hua?
**Answer:**
* **Original EdgeRank:**
  $$\text{Rank} = \text{Affinity} \times \text{Weight} \times \text{Time Decay}$$
* **Modern Multi-Stage Ranking Pipeline:**
  1. **Candidate Sourcing:**
     - Unseen posts from Friends, Followed Pages, and Groups (typically ~1,000 to 2,000 candidates).
  2. **Integrity & Policy Filtering:**
     - Remove misinformation, clickbait, hate speech, and spam.
  3. **First-Pass Lightweight Scoring:**
     - Fast model shrinks candidates from 1,000 down to ~100 to reduce latency.
  4. **Heavy Deep Learning Ranking (DLRM):**
     - Predicts granular user actions: $P(\text{Click}), P(\text{Like}), P(\text{Comment}), P(\text{Share}), P(\text{Report})$.
     - Final utility score:
       $$\text{Score} = w_1 P(\text{Comment}) + w_2 P(\text{Share}) + w_3 P(\text{Like}) - w_4 P(\text{NegativeSignal})$$

---

### Q4: Real-time Privacy Graph Traversal: Har item par audience privacy check kaise enforce hota hai?
**Answer:**
Har user ka personalized privacy setting hota hai (e.g., "Friends except Alice", "Custom List", "Public").
* **Privacy at Scale Challenge:**
  - News Feed me 100 items render karne ke liye 100 privacy evaluations lagti hain. Agar privacy check database query kare, feed generation fail ho jayegi.
* **Decentralized Privacy Checking Engine:**
  1. Every object has an associated **Privacy Rule Object ID**.
  2. Cache-Friendly Bitmask Operations:
     - Check: Is viewer in author's friend list? (TAO point lookup: `assoc_count(ViewerID, FRIEND, AuthorID) > 0`).
     - Is viewer in explicit exclusion list?
  3. Privacy evaluation candidate retrieval step me hi execute hoti hai taaki unranked items par expensive ML inference waste na ho.

---

### Q5: Mutual Friends calculation: Millions of connections ke beech graph intersection kaise compute hota hai?
**Answer:**
User A aur User B ke mutual friends find karna mathematical **Set Intersection** problem hai:
$$\text{Mutual} = \text{Friends}(A) \cap \text{Friends}(B)$$
* **Optimized Intersection:**
  1. **Sorted Integer Arrays:**
     - TAO me user ke friend IDs sorted order me store hote hain: `[102, 204, 501, 809, ...]`.
  2. **Two-Pointer Algorithm:**
     - Dono sorted lists par two pointers move karke $O(|A| + |B|)$ time me intersection nikal jata hai.
  3. **Roaring Bitmaps:**
     - Ultra-large profiles ke liye friend lists compressed Roaring Bitmaps me represent hoti hain, jahan CPU bitwise `AND` instruction se millions of comparisons microsecond me finish ho jaate hain.

---

### Q6: Facebook Reactions & Sharded Counters: Viral posts par millions of likes kaise handle hote hain?
**Answer:**
Jab koi celebrity (e.g. Cristiano Ronaldo) post karta hai, post par 100,000 likes per second aate hain. Ek single database row update karna deadlock cause karega (**Hot Spot Problem**).
* **Distributed Sharded Counters:**
  - Counter ko single integer ki jagah $N$ shards me divide kiya jaata hai (e.g. $N = 32$ shards):
    `post_likes_counter[0...31]`.
  - Jab koi user like karta hai, random shard pick hota hai:
    `shard_idx = random(0, 31)`.
    `INCRBY post:1001:likes:shard_idx 1`.
  - Read Path:
    - Display karne ke liye saare 32 shards ka sum liya jata hai (`SUM(shard_0..shard_31)`).
    - Cache layer total count ko 5 seconds ke liye cache kar leti hai.

---

### Q7: Live Video Streams par Real-time Comments ka fan-out kaise manage hota hai?
**Answer:**
Jab 10 Lakh log live stream dekh rahe hote hain aur 10,000 comments/sec aate hain:
* **Dynamic Comment Sampling & Dropping:**
  - Mobile UI ek second me human eye ke liye maximum 10-15 comments render kar sakta hai. 10,000 comments bhejna device aur network dono crash kar dega.
* **Server-Side Token Bucket:**
  - Broadcast gateway comments ko sample karta hai based on user engagement and verified badge.
  - Comments WebSocket channel par batched arrays me push hote hain (e.g. 1 packet every 500ms containing top 5 curated comments).

---

### Q8: Global Memcached Fleet and Mcrouter: Invalidation races ko kaise eliminate kiya gaya?
**Answer:**
Facebook runs the world's largest Memcached deployment routed by **Mcrouter**:
* **The Stale Cache Race Condition:**
  - User profile update karta hai. Cache invalidate hoti hai.
  - Concurrent slow read DB se purana data read karke cache me wapas populate kar deta hai.
* **The Solution - Cache Lease Mechanism:**
  - Jab cache miss hota hai, memcached client ko ek 64-bit token (**Lease**) deta hai.
  - Client DB se data fetch karke jab cache me write karta hai, memcached check karta hai: "Kya is key par koi nayi write invalidation aayi hai?".
  - Agar write aayi hai, lease expire ho jati hai aur stale data silently discard ho jata hai.

---

### Q9: Haystack / f4 Object Storage: Billions of photos ko efficiently store aur serve kaise kiya jaata hai?
**Answer:**
Traditional POSIX filesystem (Linux ext4/XFS) billions of small image files store karne par inode table exhaustion aur multiple disk seeks face karta hai.
* **Haystack Philosophy (Needle in a Haystack):**
  - Multiple small photos ko ek single massive file (~100 GB volume file) me append kiya jaata hai.
  - Image retrieval ke liye memory me lightweight index hota hai:
    `PhotoID -> (Volume_ID, Offset, Size)`.
  - Isse photo fetch karne ke liye sirf **1 single disk seek** lagta hai, reducing latency and hardware costs significantly.
* **f4 (Cold Storage):**
  - Purani photos jo rarely view hoti hain unhe Reed-Solomon Erasure Coding se f4 storage me shift kar diya jata hai to save disk storage by up to 50%.

---

### Q10: Facebook Groups & Pages Fan-out Strategy: Regular vs Viral Entities.
**Answer:**
* **Asymmetric Follow vs Symmetric Friend:**
  - Personal Friends: Symmetric relationship (Bidirectional).
  - Groups & Pages: Asymmetric (Millions of members following a single entity).
* **Two-Tier Pull/Push Hybrid:**
  - Group posts individual members ke inbox me push nahi kiye jaate.
  - User jab group open karta hai ya News feed load karta hai, group timeline se posts pull hoti hain.
  - Notifications (e.g. "Admin posted") background batch workers se priority queue me throttle hoti hain taaki notification service overload na ho.
