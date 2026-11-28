# 🔗 System Design: URL Shortener (e.g., TinyURL / Bitly)

> **Important Concepts:** Hashing, Base62 Encoding, Redis Caching, Distributed ID Generation, 301 vs 302 Redirection, Database Sharding.

---

## 🏛️ High-Level Architecture

```
[ Client / Browser ]
        │
        ├── 1. POST /api/v1/shorten (longUrl) ──> [ Load Balancer ]
        │                                                │
        │                                                ▼
        │                                     [ Shortener Web Service ]
        │                                                │
        │                       ┌────────────────────────┴────────────────────────┐
        │                       ▼                                                 ▼
        │             [ Distributed ID Gen ]                            [ Cache / Redis ]
        │             (Snowflake / Ticket DB)                           (ShortURL -> LongURL)
        │                       │                                                 │
        │                       ▼                                                 ▼
        │               [ Base62 Encoder ]                             [ PostgreSQL / Cassandra ]
        │                                                               (id, short_url, long_url)
        │
        └── 2. GET /{shortCode} ──> [ CDN / Cache Hit? ] ──YES──> 301/302 Redirect to Long URL
                                           │ NO
                                           ▼
                                  [ DB Query + Fill Cache ] ────> 301/302 Redirect
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: URL Shortener ke functional aur non-functional requirements kya hote hain, aur capacity estimation kaise calculate karte hain?
**Answer:**
* **Functional Requirements:**
  1. Long URL input milne par unique short URL generate karna (e.g. `https://bit.ly/3xK9pL`).
  2. Short URL hit hone par original Long URL par fast redirect karna.
  3. Custom alias support (e.g. `bit.ly/my-sale`).
  4. URL expiration date (TTL) support.
* **Non-Functional Requirements:**
  1. **Ultra Low Latency:** Redirection < 50ms me hona chahiye.
  2. **High Availability:** 99.99% availability (Reads fail nahi honi chahiye).
  3. **Read-Heavy System:** Reads to Writes ratio lagbhag **100:1** hota hai.
* **Capacity Estimation (Back-of-the-envelope):**
  - **Writes:** 100 Million naye URLs per month $\approx \frac{100 \times 10^6}{30 \times 86400} \approx 40 \text{ URLs/second}$.
  - **Reads (100:1):** $40 \times 100 = 4,000 \text{ Redirections/second}$ (Peak: 10,000 QPS).
  - **Storage (5 Years):** $100\text{M} \times 12 \times 5 = 6 \text{ Billion records}$.
  - Agar 1 record $\approx 500 \text{ Bytes}$ (ID, ShortURL, LongURL, UserID, Timestamp), toh $6\text{B} \times 500 \text{B} \approx 3 \text{ TB}$ total 5-year storage. (Easily manageable!).

---

### Q2: Short Code generate karne ke liye Hash Function (MD5/SHA) vs Base62 Encoding me se kaunsa best hai aur kyun?
**Answer:**
* **Approach A: MD5 / SHA-256 Hashing:**
  - MD5 128-bit hash produce karta hai (32 hex characters). Agar pehle 7 characters lein (`md5(longUrl)[0..6]`), toh **Hash Collisions** aayenge (do alag URLs ka same prefix ho sakta hai). Collision check karne ke liye har write par DB scan karna padega, jo write latency kharab karta hai.
* **Approach B: Auto-Increment / Distributed ID + Base62 Encoding (BEST):**
  - Base62 characters: `[0-9, a-z, A-Z]` (Total $10 + 26 + 26 = 62$ characters).
  - Agar short code ki length **7 characters** ho:
    $$\text{Total Combinations} = 62^7 \approx 3.52 \text{ Trillion unique URLs!}$$
  - Flow: Unique 64-bit integer ID generate karo (e.g. `125193498`) $\rightarrow$ Use Base62 me encode karo $\rightarrow$ Result: `"cb9A2"`. **Collision probability = 0%** kyunki har integer ID unique hai!

```java
public class Base62Encoder {
    private static final String BASE62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

    public static String encode(long num) {
        StringBuilder sb = new StringBuilder();
        while (num > 0) {
            sb.append(BASE62.charAt((int) (num % 62)));
            num /= 62;
        }
        return sb.reverse().toString();
    }

    public static long decode(String str) {
        long num = 0;
        for (char c : str.toCharArray()) {
            num = num * 62 + BASE62.indexOf(c);
        }
        return num;
    }
}
```

---

### Q3: Distributed environment me Unique Numeric ID kaise generate karein bina DB bottleneck ke?
**Answer:**
Single RDBMS auto-increment (`AUTO_INCREMENT`) scale nahi karta (single point of failure and bottleneck). 3 distributed alternatives:
1. **Twitter Snowflake Algorithm (Recommended):**
   - 64-bit ID: `1 bit sign` + `41 bits timestamp` (~69 years) + `10 bits machine/datacenter ID` + `12 bits sequence number` (4096 IDs per millisecond per node).
   - Fully decentralized, zero network coordination required.
2. **Range-based Ticket Server (Flickr Pattern):**
   - Central Redis/DB se har application pod ek range reserve kar leta hai (Pod 1 ko mil gaya `1 - 1,000,000`, Pod 2 ko `1,000,001 - 2,000,000`).
   - Pod local memory me atomic integer increment karta hai. Jab range khatam hone wali hoti hai, agla range fetch kar leta hai.

---

### Q4: HTTP 301 Moved Permanently vs 302 Found (307 Temporary Redirect) me interview me kya trade-off hota hai?
**Answer:**
* **301 Moved Permanently:**
  - Browser redirect response ko local disk cache me store kar leta hai.
  - Agli baar user short URL open karega toh request **aapke backend server par aayegi hi nahi**; browser seedhe Long URL par chala jayega.
  - **Pros:** Backend server load drastically kam hota hai, ultra-fast UX.
  - **Cons:** **Analytics track nahi ho sakti** (Click count, location, browser, time track nahi hoga kyunki server hit hi nahi hua).
* **302 Found / 307 Temporary Redirect:**
  - Browser response ko cache nahi karta. Har baar request URL shortener backend server par aati hai.
  - **Pros:** Har click accurately track hoti hai for analytics and monetization.
  - **Cons:** Har request backend server aur Redis/DB ko hit karti hai.
* **Interview Recommendation:** Default **302/307** bolo for analytics tracking, aur static non-analytics enterprise links ke liye 301 option mention karo.

---

### Q5: Database Schema design kya hona chahiye aur SQL vs NoSQL me se kya choose karein?
**Answer:**
* **Schema Design:**
```sql
CREATE TABLE url_mapping (
    id BIGINT PRIMARY KEY,           -- Snowflake ID (e.g., 18928391829312)
    short_code VARCHAR(10) UNIQUE,  -- Base62 encoded (Index)
    long_url TEXT NOT NULL,         -- Original URL
    user_id BIGINT,                 -- Creator user ID
    created_at TIMESTAMP,
    expires_at TIMESTAMP,           -- For TTL
    is_active BOOLEAN DEFAULT TRUE
);
CREATE INDEX idx_short_code ON url_mapping (short_code);
```
* **SQL vs NoSQL Choice:**
  - Data relational nahi hai (Simple key-value lookup: `short_code -> long_url`).
  - Read volume bohot heavy hai, aur horizontal partitioning chahiye.
  - **NoSQL Key-Value / Wide-Column Store (DynamoDB / Cassandra)** is ideal for extreme scale.
  - Lekin agar 3 TB data hai, toh **PostgreSQL with Read Replicas + Redis** bhi easily handle kar sakta hai with ACID safety for custom aliases.

---

### Q6: Caching Strategy: Redis cache sizing kaise calculate karein aur eviction policy kya honi chahiye?
**Answer:**
* **80/20 Pareto Principle:** 20% URLs 80% total redirection traffic generate karte hain. Humein sirf is hot 20% data ko cache me rakhna hai.
* **Daily Cache Sizing Math:**
  - Daily reads: $4000 \times 86400 \approx 345 \text{ Million requests/day}$.
  - Daily unique URLs accessed: 20% of reads $\approx 69 \text{ Million URLs}$.
  - Agar ek mapping cache me 500 Bytes leti hai:
    $$\text{Cache Memory} = 69\text{M} \times 500 \text{ Bytes} \approx 34.5 \text{ GB RAM}$$
  - Ek single standard AWS Redis node (`cache.m5.2xlarge` with 64GB RAM) pure hot working set ko memory me rakh sakti hai!
* **Eviction Policy:** **`allkeys-lru` (Least Recently Used)**. Jab cache full ho jaye, jo link sabse kam use hua hai use drop kar do.

---

### Q7: User agar Custom Alias (`bit.ly/my-diwali-sale`) maange toh collision aur race condition kaise handle karein?
**Answer:**
1. Agar user custom alias pass karta hai:
   - Pehle check karo ki alias length valid hai aur banned/reserved keywords (jaise `/admin`, `/login`, `/api`) me nahi hai.
2. **Race Condition Prevention:**
   - Agar do users ek hi millisecond me same custom alias claim karein:
   - Database level par `short_code` column par **UNIQUE CONSTRAINT** hona mandatory hai.
   - Redis me atomic distributed lock ya `SETNX` (Set if Not Exists) chalayein:
     ```bash
     SET custom_alias:my-sale "locked" NX EX 5
     ```
   - Agar lock mil gaya, DB me insert karo; agar `DuplicateKeyException` aaye toh user ko 409 Conflict return karo: *"Alias already taken!"*.

---

### Q8: High-Throughput Click Analytics Pipeline kaise design karein bina redirection latency badhaye?
**Answer:**
Agar har redirect request par hum synchronous SQL query chalayein (`UPDATE url_mapping SET click_count = click_count + 1`), toh database lock contention se crash ho jayega!
* **Asynchronous Streaming Architecture:**
```
[ User Redirect Request ]
           │
           ├── (Instant Response 302 to User < 10ms)
           │
           └── Asynchronous Event Emit ──> [ Apache Kafka Topic: 'url-clicks' ]
                                                        │
                                                        ▼
                                             [ Stream Processing Engine ]
                                             (Apache Flink / Spark Streaming)
                                                        │
                                     ┌──────────────────┴──────────────────┐
                                     ▼                                     ▼
                            [ Redis HINCRBY ]                    [ ClickHouse / Druid ]
                         (Real-time counter)              (Aggregated OLAP Analytics:
                                                          Country, Referrer, Browser, OS)
```
Isse redirection latency 0 millisecond affect hoti hai aur analytics pipeline independently scale hoti hai.

---

### Q9: Security, Malicious Links aur Abuse se system ko kaise protect karein?
**Answer:**
1. **Malicious / Phishing URL Detection:**
   - Link create hone par Google Safe Browsing API ya internal domain reputation engine se verify karein.
   - Spam domains ki blacklist maintain karein.
2. **Rate Limiting:**
   - Per IP / Per User write rate limit lagayein (e.g. Max 100 shorten requests per hour) using Token Bucket in Redis.
3. **Private Network IP Blocking (SSRF Prevention):**
   - User ko `localhost`, `127.0.0.1`, ya AWS metadata IP `169.254.169.254` shorten karne se block karein.

---

### Q10: Agar database single machine me fit na ho toh Database Sharding kaise karein?
**Answer:**
* **Sharding Key:** `short_code` par shard karna best hai.
* **Consistent Hashing:**
  $$\text{Shard ID} = \text{MurmurHash3}(\text{short\_code}) \pmod N$$
* **Read Flow:** Incoming request `bit.ly/aZ79k` $\rightarrow$ Hash nikala $\rightarrow$ Direct Shard #4 se query kar liya. Single network hop!
* **Cross-Shard Query Handling:** Agar user apne saare banaye huye links dekhna chahe (`GET /api/user/{id}/links`), toh `short_code` sharding me scatter-gather query karni padegi.
  - *Solution:* Ek secondary index table maintain karein `user_id -> list of short_codes` jo `user_id` par sharded ho!
