# 🔴 System Design: Reddit (Communities, Voting & Feeds)

> **Important Concepts:** Subreddit Communities, Upvote/Downvote Ranking Algorithm, Nested Comment Trees, Vote Fuzzing, Hot/Top/New Feeds, Karma Aggregation.

---

## 🏛️ High-Level Architecture

```
[ User (Rider / Browser) ]
       │
       ├── 1. POST /api/v1/vote (Upvote/Downvote) ──> [ Vote Ingestion Gateway ]
       │                                                      │
       │                                                      ▼
       │                                           [ Kafka: 'user-votes' ]
       │                                                      │
       │                                                      ▼
       │                                           [ Vote Processing Engine ]
       │                                           ├── Redis HINCRBY (Live Post Score)
       │                                           └── Batched write to Cassandra / Postgres
       │
       └── 2. GET /r/programming/hot ──────────────> [ Feed Service ]
                                                              │
                                                              ▼
                                                   [ Redis Sorted Set (ZSET) ]
                                                   Key: "subreddit:programming:hot"
                                                   Score = Hot Ranking Algorithm Score
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Reddit ka high-level architecture aur core entities kya hoti hain?
**Answer:**
* **Core Entities:**
  1. **Subreddit (Community):** Topic-specific micro-communities (e.g. `r/java`, `r/systemdesign`).
  2. **Post (Submission):** Link post, text post, image/video post inside a subreddit.
  3. **Comment Tree:** Hierarchical recursively nested threaded discussions.
  4. **Vote & Karma:** 1 user = 1 vote per post/comment (+1 for Upvote, -1 for Downvote).
* **Architecture Pillars:**
  - **Read-Heavy Nature (100:1):** Feeds Redis Sorted Sets (`ZSET`) me pre-computed rehti hain.
  - **Asynchronous Vote Processing:** Har upvote par direct relational DB update nahi hota; Kafka topic me stream hota hai.

---

### Q2: Reddit ka famous "Hot Ranking Algorithm" mathematically kaise kaam karta hai?
**Answer:**
Hot algorithm post ki **Quality (Net Upvotes)** aur **Time Recency** ko balance karta hai taaki naye acche posts upar aayein aur purane posts naturally neeche slide hon:

$$\text{Score} = \text{sign}(U - D) \times \log_{10}(\max(|U - D|, 1)) + \frac{t_{\text{epoch}} - t_0}{45000}$$

* **Algorithm Breakdown:**
  1. **Logarithmic Vote Scale:**
     - Pehle 10 votes utna hi weight rakhte hain jitne agle 100 votes, aur agle 1000 votes! ($10 \rightarrow 100 \rightarrow 1000 \rightarrow 10000$).
     - Isse post ko viral hone par unfair advantage nahi milta.
  2. **Time Decay ($\frac{t}{45000}$):**
     - $45000 \text{ seconds} = 12.5 \text{ hours}$.
     - Iska matlab: Ek 12.5 ghante purani post ko naye post se aage nikalne ke liye **$10\times$ zyada votes** chahiye hote hain!
     - Har 12.5 hours me purani post exponentially drop hoti hai, jisse frontpage hamesha fresh rehta hai.

---

### Q3: Deeply Nested Comment Tree (Replies to Replies) ka Database Schema kaise design karein?
**Answer:**
Comment threads 10-15 levels deep ho sakti hain. 4 classical models:
* **Comparison:**
  1. **Adjacency List (`parent_id`):** Simple, lekin pure tree ko fetch karne ke liye recursive SQL joins (`WITH RECURSIVE`) chalane padte hain jo slow hote hain.
  2. **Path Enumeration / Materialized Path (Reddit Standard):**
     - Har comment me uska full hierarchical path string store hota hai:
       - Comment 1: `path = "0001"`
       - Reply to C1: `path = "0001/0001"`
       - Reply to Reply: `path = "0001/0001/0001"`
     - Single query se pura thread sort ho jata hai:
       ```sql
       SELECT * FROM comments 
       WHERE post_id = :postId 
       ORDER BY path ASC;
       ```
     - Frontend single linear pass me complete nested DOM tree construct kar leta hai!

---

### Q4: Millions of Upvotes/Downvotes ko bina database lock kiye Real-Time me kaise aggregate karein?
**Answer:**
* **The Anti-Pattern:** `UPDATE posts SET upvotes = upvotes + 1 WHERE id = 101;` $\rightarrow$ Row-level locks under viral posts will destroy DB throughput.
* **The Streaming Architecture:**
```
[ User Upvotes ] ──> [ API Gateway ] ──> [ Kafka Topic: 'post-votes' ]
                                                      │
                                                      ▼
                                           [ Flink / Spark Worker ]
                                           (Deduplicate vote by userId + postId)
                                                      │
                                                      ├── 1. Redis: HINCRBY post:101 upvotes 1
                                                      └── 2. Recompute Hot Score -> ZADD subreddit:hot <score> 101
```
Har 30 seconds me aggregated counts relational/Cassandra DB me batch persist hote hain.

---

### Q5: Vote Fuzzing kya hoti hai aur Reddit ise Anti-Bot defense ke liye kyun use karta hai?
**Answer:**
* **The Problem:** Spammers bots banate hain to manipulate votes. Agar bot vote kare aur score turant $+1$ dikh jaye, toh spammer confirm kar leta hai ki uska bot shadowban nahi hua hai.
* **Vote Fuzzing (Noise Addition):**
  - Reddit intentionally exact real-time score display nahi karta.
  - Har page refresh par actual score $\pm \text{Random}(1, 5)$ fluctuate hota hai (e.g. actual is 42, display might show 40, 44, 41, 43).
  - Spammer kabhi verify nahi kar pata ki uska automated bot account shadowban ho chuka hai ya uska vote count ho raha hai!

---

### Q6: Subreddit Subscriptions aur Personalized "My Home Feed" kaise generate hota hai?
**Answer:**
User 50 alag-alag subreddits ka member ho sakta hai (`r/cricket`, `r/movies`, `r/science`).
* **Hybrid Aggregation:**
  1. Har subreddit ka apna top 100 hot posts ka **Redis ZSET** pre-computed rehta hai (`subreddit:cricket:hot`).
  2. Jab user Home page kholta hai:
     - User ke subscribed 50 subreddits fetch hote hain.
     - Un 50 subreddits ke top posts ko memory me $K$-way merge karke rank kiya jata hai.
     - User ko balanced feed milti hai (Aisa nahi hota ki 1 active subreddit baaki 49 ko drown out kar de).

---

### Q7: AutoModerator Rules Pipeline (Spam Filtering, Domain Bans):
**Answer:**
Jab naya post submit hota hai:
1. Post synchronous validation se pass hota hai: Title length, banned keywords regex.
2. Asynchronous AutoMod Rule Engine (Kafka consumer):
   - User account age check (< 24 hours old account cannot post links).
   - Karma check (Karma < 10 restricted).
   - Domain blacklist check (Spam affiliate links auto-deleted).
   - Agar rule fail ho, post instantly `is_hidden = TRUE` mark ho jati hai aur moderator queue me chali jaati hai.

---

### Q8: Caching Architecture for Viral Reddit Posts:
**Answer:**
* **Post Metadata Cache (Redis Hashes):**
  `post:{post_id} -> {title, author, url, score, num_comments}`
* **Comment Tree Cache (JSON Chunk in Memcached/Redis):**
  - Top 200 comments ka serialized JSON tree cache me rehta hai.
  - Deep comments (page 2 / "load more comments") on-demand SQL materialized path se query hoti hain.
  - Cache Hit Ratio for frontpage posts is **> 99.5%**.

---

### Q9: Subreddit & Post Search Architecture:
**Answer:**
* **Elasticsearch Cluster:**
  - Post submit hote hi title, selftext aur subreddit name Elasticsearch index me ingest hote hain.
  - Query time par filters: `subreddit:programming "spring boot"` $\rightarrow$ Lucene boolean query with BM25 score.
  - Filter by flair, date range (Past 24 hours, Past week, All time).

---

### Q10: User Karma Calculation: Post Karma vs Comment Karma:
**Answer:**
* Karma user ke total net upvotes ka reflection hota hai (Lekin 1 upvote strictly 1 karma point nahi hota; diminishing returns apply hote hain).
* **Asynchronous Karma Rollup:**
  - Har user ka karma live compute nahi hota.
  - Kafka events background workers aggregate karke user profile table me update karte hain:
    ```sql
    UPDATE users SET post_karma = post_karma + :delta WHERE id = :userId;
    ```
