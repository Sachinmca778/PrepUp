# ✈️ System Design: Telegram (Cloud Sync, 200k Supergroups & MTProto)

> **Important Concepts:** MTProto Protocol, End-to-End Encrypted Secret Chats vs Cloud Chats, Multi-DC Replication, PTS (Persistent Transport State) Sync, 200,000 Member Supergroups, Chunked Media Streaming.

---

## 🏛️ High-Level Architecture

```
[ Telegram Mobile / Desktop Client ]
                 │
                 ▼ (TCP / MTProto Protocol)
     [ Edge Connection Server / Frontend Gate ]
                 │
                 ├── 1. Secret Chat (E2EE) ───────> [ E2EE Relay Server ] ──> [ Recipient Device ]
                 │                                   (Zero Server Storage)
                 │
                 └── 2. Cloud Chat Flow ──────────> [ Session Manager / Router ]
                                                              │
                                            ┌─────────────────┴─────────────────┐
                                            ▼                                   ▼
                                   [ Message Pipeline ]              [ Media Chunk Cluster ]
                                            │                                   │
                                    (PTS Assignment)                  (Encrypted File Chunks)
                                            │                                   │
                                            ▼                                   ▼
                                   [ Distributed Storage ]             [ Object Storage / SSD ]
                                   (Partitioned by DC & User)
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Telegram ka high-level distributed architecture aur MTProto protocol kya hai?
**Answer:**
Telegram standard HTTP/JSON ya WebSockets ke bajaye apna custom binary transport protocol use karta hai: **MTProto (Mobile Transport Protocol)**:
* **MTProto Features:**
  1. **Minimal Overhead:** Mobile networks (2G/3G/bad 4G) par low-latency packet transmission ke liye optimized binary serialization (TL language - Type Language).
  2. **Built-in Cryptography:** Transport layer par Diffie-Hellman key exchange, AES-IGE (Infinite Garble Extension), aur SHA-256 integrity checksums lagte hain.
  3. **Multi-Connection Multiplexing:** Ek single TCP connection par multiple requests aur push updates parallel multiplex ho sakte hain bina head-of-line blocking ke.
* **Architecture Style:**
  - Client-to-Server encrypted by default for all Cloud Chats.
  - True End-to-End Encryption (E2EE) is reserved for "Secret Chats".

---

### Q2: Cloud Chats (Server-synced) aur Secret Chats (End-to-End Encrypted) ka fundamental difference kya hai?
**Answer:**

| Parameter | Cloud Chats (Default) | Secret Chats (E2EE) |
| :--- | :--- | :--- |
| **Storage** | Telegram Cloud servers par securely encrypted store hota hai | Only sender aur recipient ke local devices par store hota hai |
| **Multi-Device Sync** | Unlimited devices (Phone, PC, Web) instant sync hote hain | Single-device pair only (Phone A $\leftrightarrow$ Phone B) |
| **Encryption Keys** | Server ke paas decryption key hoti hai (split across jurisdictions) | Private keys exclusively client devices ki hardware keystore me hoti hain |
| **Forwarding & Screenshots** | Allowed by default | Restricted / Blocked, screenshot detection alerts trigger hote hain |
| **Self-Destruct Timer** | Supported on media | Supported on all messages (TTL countdown starts upon read) |

* **Interview Deep Dive:** "Cloud Chats" Telegram ka biggest competitive moat hai WhatsApp ke comparison me. WhatsApp me phone primary hub hota hai; agar phone off hai toh web sync fail hota tha (before multi-device). Telegram me cloud hi single source of truth hai.

---

### Q3: Telegram Supergroups (200,000 members) me real-time message broadcasting kaise scale hoti hai?
**Answer:**
Standard fan-out model agar 200,000 members par run karega, toh 1 message aane par 200,000 individual writes ya push events fire honge, jo server cluster ko crash kar denge.

```
Supergroup Message Ingestion
           │
           ▼
[ Master Sequence Log ] ── Assigns monotonic `message_id`
           │
           ├── 1. Push to Online Socket Sessions (Only Active Viewers)
           │      └── Pub/Sub Hub filters only users connected to current room
           │
           └── 2. Offline Members
                  └── Zero Push! Member jab app open karega, tab "Delta Sync" karega.
```

* **Scaling Strategies:**
  1. **Zero Write Fan-out on Storage:**
     - Supergroup ka ek single channel message store hota hai. 200k copies nahi banti.
  2. **Active Presence Filtering:**
     - Notification sirf un online users ko push hoti hai jinhone group ko mute nahi kiya hua hai.
     - Jo members offline hain, unke notification queues me individual messages nahi daale jaate.
  3. **Rate Limiting:**
     - Supergroup me "Slow Mode" toggle hota hai (e.g. 1 message per user every 30 seconds) taaki flood control maintain rahe.

---

### Q4: PTS (Persistent Transport State) / Update sequence numbers se offline sync kaise handle hota hai?
**Answer:**
Telegram clients and servers **PTS (Progressive Transport State)** sequence counter use karte hain:
* **How PTS Works:**
  - Server har user ke liye ek monotonically increasing integer `pts` maintain karta hai.
  - Jab bhi user ke account me koi state change hota hai (New Message, Message Edit, Delete, Read Receipt), server `pts = pts + 1` increment karta hai.
* **Sync Flow:**
  1. Client reconnect hota hai aur server ko apna last known state bhejta hai: `GetDifferenceRequest(pts = 1045)`.
  2. Server check karta hai: Current server `pts = 1080`.
  3. Server direct 35 difference events (`pts` 1046 se 1080) ek single compressed payload me client ko stream kar deta hai.
  4. Agar difference bohot bada ho (e.g., client 6 months baad online aaya), server `pts_too_long` return karta hai, jisse client complete channel state reload trigger karta hai.

---

### Q5: Multi-Data-Center (Multi-DC) architecture: User data continents ke beech kaise shard hota hai?
**Answer:**
Telegram global scale par distributed Datacenters operate karta hai (e.g., DC1: Miami, DC2: Amsterdam, DC3: Singapore, DC4: Amsterdam, DC5: Singapore).
* **Affinity by Phone Number / Registration:**
  - Jab user register karta hai, uski physical geographical location ke nearest DC ko uska **Home DC (Primary DC)** assign kiya jaata hai.
  - User ka profile, cloud messages, aur contacts uske Home DC ke storage clusters me reside karte hain.
* **Cross-DC Communication:**
  - Agar User A (Home DC: Amsterdam) message bhejta hai User B ko (Home DC: Singapore):
    - Client A $\rightarrow$ DC2 (Amsterdam).
    - DC2 internal high-speed leased fiber backbone se message forward karta hai DC3 (Singapore) ko.
    - DC3 User B ke device ko deliver karta hai.

---

### Q6: 2GB - 4GB Large File Uploads and Streaming Playback kaise design hota hai?
**Answer:**
* **Parallel Chunked Upload (TCP Streaming):**
  - Telegram file ko fixed size chunks (e.g. 512 KB chunks) me break karta hai.
  - Client MTProto RPC `upload.saveBigFilePart` parallel connections par simultaneous fire karta hai:
    - `part_0 (0-512KB)` via Worker 1
    - `part_1 (512-1024KB)` via Worker 2
  - Chunks storage storage pods me direct write hote hain with Part ID checksums.
* **Instant Streaming (Range Requests):**
  - Jab koi user video play karta hai, puri file download hone ka wait nahi hota.
  - Player streaming engine first few chunks (Moov atom header + first 10 seconds of video) fetch karke immediate playback start kar deta hai while background me subsequent parts stream hote rehte hain.

---

### Q7: Telegram Bot API & Millions of Webhooks per Second Dispatch kaise handle hota hai?
**Answer:**
* **Two Modes of Bot Delivery:**
  1. **Long Polling (`getUpdates`):** Bot server Telegram ke server par persistent HTTP connection open rakhta hai.
  2. **Webhooks (`setWebhook`):** Telegram server bot developer ke server URL par real-time HTTP POST request bhejta hai.
* **Webhook Architecture at Scale:**
  - Har bot update Kafka queue `bot-updates-incoming` me publish hota hai.
  - Worker cluster bot developer ke external server par HTTP POST dispatch karta hai using an asynchronous event loop (Netty / Go HTTP client).
  - **Circuit Breaker:** Agar developer ka server 500 error ya timeout return karta hai, exponential backoff trigger hota hai. Repeated failures par webhook temporarily disable ho jaata hai to prevent Telegram queues from overflowing.

---

### Q8: Contact Discovery & Phone Number Hashing without compromising privacy kaise hoti hai?
**Answer:**
Jab user Telegram install karta hai, app contacts upload karta hai to find friends:
* **Privacy Challenge:** Server par millions of raw phone numbers store karna security risk hai.
* **Engineering Solution:**
  1. Client-Side Normalization: Phone numbers standardize hote hain E.164 format me (`+919876543210`).
  2. Cryptographic Salted Hashing: Numbers hash hote hain using a server-provided rotating salt.
  3. In-Memory Set Intersection:
     - Telegram server user ke uploaded phone hashes ko existing registered user phone hashes se match karta hai using fast in-memory Bloom Filters and Hash Tables.
     - Matched user IDs client ko return hote hain aur contact sync complete ho jaata hai.

---

### Q9: 1-to-Many Unlimited Channels (Millions of Subscribers) ka broadcast architecture kya hai?
**Answer:**
News channels, official announcements, aur creator channels me subscribers ki koi upper limit nahi hoti (e.g. 5 Million+ subscribers).
* **Storage Optimization:**
  - Channel me single append-only message log hota hai. Zero per-user storage.
* **Notification Scheduling (Tiered Throttling):**
  - Notification push immediate nahi hoti har subscriber ko ek sath.
  - Subscribers ko 100+ batches me group kiya jaata hai based on timezone aur historical activity.
  - Push notification gateways (Apple APNs, Google FCM) ko token-bucket rate limiter se throttle karke stream kiya jaata hai taaki APNs socket drop na kare.
* **Silent Messages:**
  - Telegram ka feature hai: "Send without sound". Isme push notification payload me `content-available: 1` hota hai (silent wake-up), zero vibration/ring, dramatically reducing server priority load.

---

### Q10: Disconnection storms aur reconnection handling at scale kaise manage hoti hai?
**Answer:**
Agar koi regional internet disruption (e.g., country-wide fiber cut) resolve hoti hai, millions of clients ek sath reconnect karne ki koshish karte hain (**Thundering Herd Problem**).
* **Jittered Exponential Backoff:**
  - Client reconnection formula:
    $$T_{\text{wait}} = \min(T_{\max}, T_{\text{initial}} \times 2^{\text{attempt}}) \pm \text{RandomJitter}$$
* **TCP Session Resumption:**
  - Telegram MTProto session resumption keys use karta hai. Reconnect hone par full TLS / DH handshake ki jagah encrypted 16-byte session ticket se instant reconnect ho jaata hai without heavy CPU cryptographic load on edge servers.
* **Edge Load Shedding:**
  - Frontend proxy servers capacity reach hone par incoming TCP handshakes drop karne ke bajaye client ko redirect token return karte hain to route them to a secondary available Datacenter.
