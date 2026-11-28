# 🐦 System Design: Twitter / X (News Feed & Timeline)

> **Important Concepts:** Home Timeline vs User Timeline, Fan-out on Write vs Read (Celebrity Problem), Snowflake ID, Redis List Timeline, Rolling Window Trending Topics.

---

## 🏛️ High-Level Architecture

```
[ User (Posting Tweet) ] ──POST /api/v1/tweet──> [ Tweet Service ] ──> [ Tweet DB (Postgres/Cassandra) ]
                                                         │
                                                         ▼
                                            [ Fanout Service / Kafka ]
                                                         │
                           ┌─────────────────────────────┴─────────────────────────────┐
                           ▼ (Normal User < 20k)                                       ▼ (Celebrity > 20k)
              [ Push to Followers' Redis Lists ]                             [ Write only to Celebrity DB ]
              (Key: timeline:user_id -> [TweetIDs])                                    │
                                                                                       │
[ User (Reading Feed) ] ──GET /api/v1/timeline──> [ Timeline Service ] <───────────────┘
                                                         │ (Merge Redis Feed + Celebrity Tweets)
                                                         ▼
                                            [ Hydrate Tweet Metadata ] ──> Render Home Feed
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Home Timeline vs User Timeline me fundamental architectural difference kya hai?
**Answer:**
* **User Timeline:** Kisi specific user ke apne post kiye huye tweets ki list (`twitter.com/elonmusk`).
  - Read query: `SELECT * FROM tweets WHERE user_id = :elon_id ORDER BY created_at DESC LIMIT 20;`
  - Easy to query and cache using B-Tree index on `(user_id, created_at)`.
* **Home Timeline:** User jin sabhi 500 accounts ko follow karta hai, unke tweets ka aggregated, merged, real-time feed!
  - Agar hum har bar SQL me `JOIN` lagayein:
    ```sql
    SELECT t.* FROM tweets t 
    JOIN follows f ON t.user_id = f.followee_id 
    WHERE f.follower_id = :my_id 
    ORDER BY t.created_at DESC LIMIT 20;
    ```
    Toh 300 Million active users ke liye yeh database ko **1 second me collapse** kar dega!
  - Isliye Home Timeline ko **Redis in-memory data structures me pre-compute** karke rakha jata hai.

---

### Q2: Fan-out on Write me "The Celebrity Problem" kya hai aur Twitter ise kaise solve karta hai?
**Answer:**
* **Fan-out on Write (Push Model):**
  - Jab User A tweet karta hai, system uske followers dhoondta hai aur sabhi followers ke pre-computed Redis timelines me Tweet ID daal deta hai.
  - Normal users (100 followers) ke liye yeh super fast hai ($100 \text{ writes} < 10\text{ms}$).
* **The Celebrity Problem (Justin Bieber Problem):**
  - Imagine Elon Musk (180 Million followers) tweets!
  - System ko **180 Million Redis operations** karne padenge. Isme 5-10 minute lag jayenge, queue backup ho jayegi, aur server CPU 100% explode ho jayega.
* **Twitter's Hybrid Solution:**
  1. Users ko do categories me baanto: Regular Users aur Celebrities (Followers > 20,000).
  2. Celebrity jab tweet karta hai, toh **koi fan-out nahi hota**! Tweet sirf database aur celebrity ke user timeline me save hota hai.
  3. Jab koi follower apna Home Timeline kholta hai:
     $$\text{Final Feed} = \text{Merge}(\text{Cached Redis Feed}, \text{Tweets of Celebrities I follow})$$
  4. Dono sorted lists ko memory me $K$-way merge sort karke instant feed return kar diya jata hai.

---

### Q3: Redis me Home Timeline ko kaise structure aur store kiya jata hai?
**Answer:**
* **Redis Data Structure:** **`List` ya `Sorted Set (ZSET)`**
  - Key: `timeline:{user_id}`
  - Value: Array of `tweet_id`s (Full tweet JSON nahi, sirf IDs!).
* **Capping Timeline Size (800 Tweets Limit):**
  - Koi bhi user pichhle 800 tweets se purana scroll nahi karta.
  - Naya tweet add hone par Redis command:
    ```bash
    LPUSH timeline:1001 9827391823912
    LTRIM timeline:1001 0 799
    ```
  - `LTRIM` timeline ko strictly 800 items par cap rakhta hai. Memory consumption per user sirf $\approx 800 \times 8 \text{ Bytes} \approx 6.4 \text{ KB}$ hoti hai!
* **Hydration Step:**
  - Redis se top 20 `tweet_id`s nikale.
  - Un 20 IDs ka actual text, user photo aur like count **Memcached / Redis Tweet Cache** se `MGET` (Multi-get) karke JSON response construct kar diya jata hai.

---

### Q4: Twitter Snowflake 64-bit ID generator ka format kya hai aur yeh auto-increment se behtar kyun hai?
**Answer:**
Distributed system me millions of tweets create hote waqt time-ordered unique IDs banana:

```
0 - 41 bits (Timestamp in ms) - 10 bits (Machine ID) - 12 bits (Sequence Number)
```
1. **1 bit:** Unused sign bit (Always 0).
2. **41 bits:** Milliseconds since custom epoch (Gives ~69 years of IDs).
3. **10 bits:** Worker node ID (5 bits Datacenter ID + 5 bits Worker ID = Up to 1024 servers).
4. **12 bits:** Per-node sequence counter (Allows up to 4096 IDs per millisecond per machine).
* **Throughput:** $1024 \times 4096 \times 1000 \approx \mathbf{4.19\text{ Million unique IDs per second!}}$
* **Interview Golden Fact:** Snowflake IDs naturally time-sorted hoti hain! Agar aap IDs ko sort kar lein, toh bina timestamp compare kiye tweets reverse-chronological order me arrange ho jate hain.

---

### Q5: Retweet, Quote Tweet aur Reply ka Data Model kaise design hota hai?
**Answer:**
```sql
CREATE TABLE tweets (
    id BIGINT PRIMARY KEY,              -- Snowflake ID
    user_id BIGINT NOT NULL,
    content VARCHAR(280),
    tweet_type VARCHAR(16) NOT NULL,    -- 'ORIGINAL', 'RETWEET', 'QUOTE', 'REPLY'
    parent_tweet_id BIGINT,             -- Original tweet ID (for Retweet / Quote / Reply)
    media_urls JSONB,
    created_at TIMESTAMP NOT NULL
);
CREATE INDEX idx_user_tweets ON tweets (user_id, created_at DESC);
```
- **Retweet:** `content` is null, `parent_tweet_id` points to original. Fast pointer, zero data duplication!
- **Quote Tweet:** `content` has commentary, `parent_tweet_id` embeds original.
- **Reply:** Forms a conversation tree via `parent_tweet_id`.

---

### Q6: Real-time Feed Updates (e.g. "New Tweets are available" pill) ke liye SSE vs WebSockets me se kya choose karein?
**Answer:**
* **WebSockets:** Bi-directional (Client $\leftrightarrow$ Server). Great for chat, but unnecessary overhead for timeline updates jahan data sirf server-to-client push hota hai.
* **Server-Sent Events (SSE) (Recommended for Twitter):**
  - Unidirectional (Server $\rightarrow$ Client) over standard HTTP/2.
  - Built-in reconnection support, lightweight, firewall-friendly.
  - Jab user screen active ho, timeline worker SSE ke through naye tweet notifications push karta rehta hai.

---

### Q7: Trending Topics & Hashtags (#WorldCup) real-time me kaise calculate hote hain?
**Answer:**
Agar har tweet par DB query chalayein `GROUP BY hashtag`, toh DB instantly kill ho jayega.
* **Sliding Window Stream Processing Architecture:**
```
[ Tweet Stream ] ──> [ Kafka Topic: 'tweet-hashtags' ]
                               │
                               ▼
                    [ Apache Flink / Spark ]
                    (Rolling Sliding Window: Last 10 Minutes & Last 1 Hour)
                               │
                               ▼
                    [ Count-Min Sketch Algorithm ]
                    (Probabilistic frequency counter with sublinear memory)
                               │
                               ▼
                    [ Redis Sorted Set (ZSET) ]
                    ZADD trending:hashtags <score> "#WorldCup"
```
* **Velocity Matters:** Trending sirf raw volume par nahi, balki **Acceleration / Velocity ($\frac{d(\text{count})}{dt}$)** par depend karta hai (e.g., achanak 5 minute me 50,000 tweets aaye).

---

### Q8: Inactive Users (Jo 30 din se app nahi khole) ke liye Fan-out waste hone se kaise bachein?
**Answer:**
* **Problem:** Agar ek user ke 1000 followers hain, aur unme se 700 log 6 mahine se inactive hain, toh un 700 inactive users ke Redis cache me tweet push karna pure RAM ka waste hai!
* **Solution: Active vs Inactive Fan-out Filtering:**
  - Fanout service pehle Redis me check karti hai: *Kya is follower ne pichhle 15 din me app kholi hai?*
  - **Active Users:** Redis timeline me push karo.
  - **Inactive Users:** Ignore karo! Jab woh kabhi 2 mahine baad app open karenge, tab on-demand (Pull model) se unka feed rebuild karke Redis me warm kar diya jayega.

---

### Q9: Feed Deduplication aur Sponsored Ads Injection kaise hota hai?
**Answer:**
* **Ad-Server Auction Injection:**
  - Client ko 20 organic tweets return karne se pehle Timeline Service **Ad Serving Engine** ko call karti hai.
  - Ad engine user ke demographics aur interests ke hisaab se auction run karta hai aur har 4-5 organic tweets ke beech me 1 Sponsored Tweet inject karta hai (`index = 4, 9, 14`).
* **Deduplication:**
  - Agar User A ko do alag dosto ne same tweet retweet kiya hai, Bloom Filter ya Set lookup se duplicate entries filter out ho jati hain.

---

### Q10: Active-Active Multi-Region Disaster Recovery Twitter scale par kaise manage karein?
**Answer:**
* East Coast (US) aur West Coast (US) dono me active data centers hote hain.
* Tweets DB levels par asynchronous multi-master replication use karte hain.
* User DNS Anycast aur Geo-routing ke through sabse nearest region se connect hota hai.
* Agar Region 1 ka Redis cluster crash ho jaye, toh asynchronous Kafka mirror makers Region 2 me timeline reconstruct kar dete hain.
