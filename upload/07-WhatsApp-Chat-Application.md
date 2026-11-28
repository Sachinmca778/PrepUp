# 💬 System Design: WhatsApp / Chat Application

> **Important Concepts:** WebSockets, Connection Manager, Kafka Pub/Sub, Redis Presence, Offline Queue, E2E Encryption (Signal Protocol), Cassandra/ScyllaDB.

---

## 🏛️ High-Level Architecture

```
[ User A (Client) ] ──WebSocket──> [ Chat Gateway / WS Server 1 ] ──┐
                                             │                       │
                                             ▼                       ▼
                                  [ Connection Manager ]    [ Redis Cluster ]
                                  (Stores: User -> ServerIP) (Online Status & Sessions)
                                             │
                                             ▼
                                     [ Kafka Message Bus ]
                                     (Topic: chat-messages)
                                             │
                                             ▼
[ User B (Client) ] <──WebSocket── [ Chat Gateway / WS Server 2 ] <──┘
                                             │
                                             ▼ (Offline fallback)
                                    [ Cassandra / ScyllaDB ]
                                    (Unread / Chat History)
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: 1-on-1 Chat application ka end-to-end flow kya hota hai aur Chat Gateway kaise kaam karta hai?
**Answer:**
1. **Connection Setup:**
   - Client A app kholta hai $\rightarrow$ Load balancer ke through **Chat Gateway** se persistent full-duplex **WebSocket connection** banata hai.
   - Gateway `Connection Manager` (Redis) me entry karta hai: `UserA -> Server_IP_1`.
2. **Sending a Message:**
   - User A sends: `{"from": "UserA", "to": "UserB", "msgId": "M101", "text": "Hi"}` over WebSocket.
   - Gateway 1 message acknowledge karta hai (Client A ko single grey tick milta hai).
3. **Routing to Receiver:**
   - Gateway Redis me lookup karta hai: *User B kahan connected hai?*
   - Case 1 (User B is Online on Server_IP_2): Message Kafka/Redis Pub-Sub ke zariye Server 2 ko forward hota hai, aur Server 2 User B ke WebSocket par push kar deta hai.
   - Case 2 (User B is Offline): Message Cassandra DB me `unread_messages` table me save ho jata hai aur Apple APNs / Google FCM par Push Notification chala jata hai.

---

### Q2: HTTP Polling vs Long Polling vs WebSockets vs gRPC: Chat apps me WebSockets kyun choose karte hain?
**Answer:**
* **HTTP Polling (Short Polling):** Client har 2 second me `GET /messages` call karta hai. 95% requests empty aati hain. Massive server CPU, network bandwidth aur HTTP header overhead.
* **HTTP Long Polling:** Client request bhejkar hold karta hai jab tak naya message na aaye. Lekin har message ke baad connection close hota hai aur naya TCP handshake + TLS handshake karna padta hai.
* **WebSockets (Winner):**
  - Ek baar standard HTTP/1.1 Upgrade handshake hota hai, uske baad permanent **bi-directional, full-duplex TCP stream** ban jata hai.
  - Frame header sirf **2 to 10 bytes** ka hota hai (HTTP ke 800+ bytes headers ke mukable).
  - Sub-millisecond latency for instant text delivery.
* **gRPC (HTTP/2):** Great for microservices-to-microservices internal communication, but browser & mobile client connection persistence me WebSockets standard hai.

---

### Q3: User Presence System (Online / Last Seen) millions of concurrent users ke liye kaise scale karein?
**Answer:**
Agar har online status change par pure contacts ko fan-out karein, toh system choke ho jayega.
* **Heartbeat Mechanism:**
  - Client har 25-30 seconds me Gateway ko ek lightweight `ping/heartbeat` frame bhejta hai.
  - Gateway Redis me user ka TTL key refresh karta hai:
    ```bash
    SETEX presence:user_101 40 "ONLINE"
    ```
  - Agar 40 seconds tak koi heartbeat nahi aayi, Redis key automatically expire ho jati hai $\rightarrow$ User is marked **OFFLINE** (Last seen timestamp updated).
* **Presence Query (Pull Model for 1-1):**
  - Jab User A User B ki chat screen open karta hai, sirf tab client Redis se User B ka status fetch karta hai: `GET presence:user_102`. Pure world ko broadcast karne ki zaroorat nahi hai!

---

### Q4: WhatsApp ke Message Delivery Receipts (Single Tick, Double Tick, Blue Tick) ka ACK protocol kaise design hota hai?
**Answer:**
Receipts bi-directional ACK (Acknowledgment) cycle par kaam karte hain:

```
User A (Sender)           Server (Gateway)             User B (Receiver)
     │                           │                             │
     │── 1. Send Message ───────>│                             │
     │<── 2. Server ACK ─────────│ (Single Grey Tick: Server Received)
     │                           │                             │
     │                           │── 3. Deliver to Client ────>│
     │                           │<── 4. Delivery ACK ─────────│ (App received it)
     │<── 5. Push Delivery ACK ──│ (Double Grey Tick: Delivered to phone)
     │                           │                             │
     │                           │<── 6. Read ACK (User opens)─│
     │<── 7. Push Read ACK ──────│ (Blue Tick: Read by user)
```
Har ACK packet lightweight metadata JSON hota hai: `{"ackType": "DELIVERED", "msgId": "M101", "to": "UserA"}`.

---

### Q5: Offline Messaging: Offline users ke messages kaise queue aur sync hote hain?
**Answer:**
1. **Storage:**
   - Message Cassandra table me insert hota hai with cluster key `created_at`:
   ```sql
   CREATE TABLE offline_messages (
       user_id BIGINT,
       message_id TIMEUUID,
       sender_id BIGINT,
       encrypted_payload BLOB,
       PRIMARY KEY (user_id, message_id)
   ) WITH CLUSTERING ORDER BY (message_id ASC);
   ```
2. **Reconnection Sync Protocol:**
   - Jaise hi User B ka internet connect hota hai, Client WebSocket handshake ke sath apna `last_synced_message_id` bhejta hai.
   - Server Cassandra se batch query karta hai:
     ```sql
     SELECT * FROM offline_messages 
     WHERE user_id = :userId AND message_id > :lastSyncedId 
     LIMIT 100;
     ```
   - Client saare unread messages fetch karke ACK bhejta hai, jiske baad server offline table se unhe delete (ya soft-delete) kar deta hai.

---

### Q6: Group Chat Architecture: Small Groups (10 log) vs Large Groups (1024+ log) me fan-out kaise handle karein?
**Answer:**
* **Small Groups (Up to 50 users - Fan-out on Write):**
  - Jab user group me message bhejta hai, server group member list fetch karta hai aur har member ke connection queue me message duplicate (fan-out) kar deta hai.
* **Large Groups (1024+ users - Fan-out on Read / Kafka Partitioning):**
  - Message ko 1024 baar duplicate karne ke bajaye server message ko single central **Group Message Table** me likhta hai.
  - Kafka me har `group_id` ke liye ek consistent partition assign hota hai taaki group messages ki **strict ordering** maintain rahe.
  - Server sirf un group members ko push karta hai jo currently online hain. Jo offline hain, woh jab group open karenge tab unread messages pull karenge.

---

### Q7: End-to-End Encryption (E2EE) kaise kaam karti hai? Kya WhatsApp server aapke message padh sakta hai?
**Answer:**
WhatsApp **Signal Protocol (Double Ratchet Algorithm)** use karta hai:
1. **Asymmetric Key Setup:**
   - Har client ke paas Identity Key pair aur Pre-Keys hoti hain. Public keys WhatsApp server ke key directory me rehti hain, private key hamesha phone me secure enclave me rehti hai.
2. **Session Initialization (Diffie-Hellman Exchange):**
   - User A jab User B ko pehla message bhejta hai, woh User B ki public keys se ek shared secret master key derive karta hai.
3. **Double Ratchet (Forward Secrecy):**
   - Har ek message ke sath nayi ephemeral encryption key generate hoti hai (KDF ratchet).
   - Agar kisi hacker ne aaj ka message decrypt kar bhi liya, tab bhi woh purane ya aane wale messages decrypt nahi kar sakta (**Forward Secrecy & Break-in Recovery**).
4. **Server Role:** Server sirf ek blind "dumb pipe / courier" hai. Use sirf encrypted bytes (cipher text) dikhta hai, plaintext padhna mathematically impossible hai!

---

### Q8: Media Sharing (Photos, Videos, Voice Notes) WebSocket se kyun nahi bhejte?
**Answer:**
WebSocket connection par 50MB ka video bhejne se connection socket choke ho jayega aur normal text messages lag ho jayenge.
* **Optimized S3 Pre-signed URL Pipeline:**
```
[ Sender Phone ]                               [ Chat Backend ]                      [ S3 / CDN ]
       │                                              │                                   │
       │── 1. POST /api/media/upload-ticket ─────────>│                                   │
       │<── 2. Returns: S3 Pre-Signed PUT URL ────────│                                   │
       │                                              │                                   │
       │── 3. Direct Binary Multipart Upload ────────────────────────────────────────────>│
       │<── 4. Upload Complete 200 OK ────────────────────────────────────────────────────│
       │                                              │                                   │
       │── 5. Send WebSocket Message: ───────────────>│                                   │
       │   {"type": "MEDIA", "url": "cdn.cdn/vid.mp4",│                                   │
       │    "mediaKey": "enc_key", "thumb": "base64"} │                                   │
```
Receiver CDN se video stream karta hai aur Sender ki bheji huyi decryption key se phone par decrypt karta hai.

---

### Q9: Chat database ke liye Cassandra / ScyllaDB kyun prefer karte hain over PostgreSQL?
**Answer:**
1. **Write-Heavy Workload:** WhatsApp jaisi apps me billion messages per second aate hain. Relational DBs me B-Tree page splits aur disk I/O bottleneck banta hai.
2. **LSM-Tree Storage Engine:** Cassandra/ScyllaDB **LSM-Trees (Log-Structured Merge-trees)** use karte hain. Har write seedhe in-memory **Memtable** aur append-only **CommitLog** me hoti hai $\rightarrow$ Sequential I/O, ultra-fast sub-millisecond writes!
3. **Horizontal Partitioning:** Data naturally `(chat_id, message_id)` par shard ho jata hai. No complex foreign keys or cross-table joins.

---

### Q10: Network lag aur Clock Drift hone par Distributed Chat me Message Ordering kaise guarantee karein?
**Answer:**
* **Problem with Client Timestamps:** User ke phone ki clock aage-peeche ho sakti hai (Clock drift / manual date change).
* **Problem with Server Timestamps:** Distributed servers me NTP clock drift hone par message sequence ulta-pulta ho sakta hai.
* **Solution: Monotonic Sequence Number per Chat:**
  - Har conversation (`chat_id`) ke liye ek atomic incrementing sequence ID ya **Lamport Timestamps / Vector Clocks** use karte hain:
    $$\text{Message ID} = \langle \text{Timestamp}, \text{ChatID}, \text{SequenceNum} \rangle$$
  - Client side par UI messages ko `sequence_num` ke hisaab se sort karke render karta hai, na ki raw creation time ke hisaab se.
