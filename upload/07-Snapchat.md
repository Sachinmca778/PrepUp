# 👻 System Design: Snapchat (Ephemeral Media, Stories & Auto-Purging)

> **Important Concepts:** Ephemeral Media Lifecycle, Automated 24-Hour Story Purging, Client-Side Screenshot Detection, Redis Bitmaps for Viewers, Snap Map S2 Spatial Indexing, Pre-signed S3 Uploads.

---

## 🏛️ High-Level Architecture

```
[ Snapchat Mobile Client ]
             │
             ├── 1. Direct Snap Flow (Ephemeral) ────> [ Media Gateway ]
             │                                                │
             │                                                ├──> [ Ephemeral S3 Bucket ]
             │                                                │    (Encrypted with single-use key)
             │                                                └──> Push to Recipient
             │                                                     (Purge upon View Acknowledgement)
             │
             ├── 2. 24-Hour Story Flow ──────────────> [ Story Service ]
             │                                                │
             │                                                ├──> [ Stories Object Storage ]
             │                                                │    (Lifecycle Rule: Expiration = 24h)
             │                                                └──> [ Redis Viewers Bitmap ]
             │
             └── 3. Snap Map Location Stream ────────> [ Geospatial Ingestion (S2 / Redis) ]
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Snapchat ka high-level architecture aur ephemeral media lifecycle kya hai?
**Answer:**
Snapchat ka core principle hai: **Temporary by Default**. Data server par permanently store nahi hona chahiye.
* **Core Components:**
  1. **Direct Snaps:** 1-to-1 photos/videos jo view hone ke baad immediately expire ho jaati hain.
  2. **Stories:** 24 hours ke liye public/friends ke liye accessible content.
  3. **Memories:** User ka opt-in permanent cloud backup (encrypted).
  4. **Snap Map:** Real-time location sharing with privacy circles.
* **Ephemeral Lifecycle:**
  - Upload $\rightarrow$ Temporary Storage $\rightarrow$ Notification $\rightarrow$ Recipient Views $\rightarrow$ Read ACK sent to server $\rightarrow$ Media Purge $\rightarrow$ Metadata marked Deleted.

---

### Q2: 1-on-1 Ephemeral Snaps: Single-view decryption aur immediate server purge kaise guarantee hota hai?
**Answer:**
```
Sender Device ──(Encrypts Snap with AES-GCM Key K)──> S3 Upload
Sender ──────────(Sends Key K + SnapID)─────────────> Ephemeral Metadata DB
Recipient ───────(Downloads encrypted blob)─────────> Decrypts in RAM
Recipient ───────(Timer expires / User closes)──────> Sends "DESTROY" ACK
Server ──────────(Deletes Blob + Shreds Key K)──────> Zero Recoverability
```
1. **Decryption in RAM Only:** Recipient ka client app media ko flash disk par save nahi karta. Decryption memory (RAM) buffer me hoti hai aur view window close hote hi memory overwrite ho jaati hai.
2. **Server-Side Shredding:**
   - Server jaise hi recipient se read acknowledgment receive karta hai, wo Amazon S3 / Google Cloud Storage ko `DELETE` command issue karta hai.
   - Database se encryption key delete kar di jaati hai (**Crypto-Shredding**). Agar backup tape par blob bacha bhi ho, bina key ke wo mathematically undecryptable ban jata hai.

---

### Q3: 24-Hour Stories System: Automatic expiration aur cloud storage lifecycle management kaise kaam karta hai?
**Answer:**
Har second millions of stories expire hoti hain. Kya har second millions of DB queries run karke delete karna feasible hai? No!
* **Multi-Tiered Expiration Strategy:**
  1. **Logical Expiration (Instant $O(1)$ Filter):**
     - Har story metadata me `created_at` timestamp hota hai.
     - Query time par simple filter lagta hai:
       `WHERE created_at > NOW() - INTERVAL '24 HOURS'`.
       Even if physical file disk par ho, client ko kabhi return nahi hogi.
  2. **Object Storage Lifecycle Policies (Physical Cleanup):**
     - S3 / GCS buckets par automatic **Lifecycle Expiration Rule** configure hoti hai:
       `Rule: Expiration = 1 Day`.
     - Cloud provider ka background garbage collector zero server CPU overhead ke sath expired objects ko asynchronously clean kar deta hai.
  3. **Database Sharding with Table Dropping:**
     - Stories metadata daily partitioned tables me store hota hai (e.g. `stories_2026_11_28`).
     - 48 hours baad pure partition ko `DROP TABLE` kar diya jata hai, jo instantaneous hota hai compared to millions of row-by-row `DELETE` statements.

---

### Q4: Story View Tracking at Scale: "Who viewed your story" list memory me kaise track hoti hai?
**Answer:**
Agar ek user ke 10,000 friends hain, aur sabhi story dekhte hain, standard table me 10,000 rows insert karna expensive hai:
* **Redis Bitmaps Optimization:**
  - Har story ke liye ek Redis Bitmap allocate hota hai: `Key: story:viewers:{story_id}`.
  - Jab Friend with `user_id = 4521` story dekhta hai:
    `SETBIT story:viewers:1001 4521 1`.
  - Check karne ke liye ki kya user ne story dekh li hai:
    `GETBIT story:viewers:1001 4521` $\rightarrow$ Returns 1 in $O(1)$ time and 1 single bit!
  - Total Unique Viewers count:
    `BITCOUNT story:viewers:1001` (Hardware-accelerated bit count).

---

### Q5: Screenshot aur Screen-Recording Detection kaise capture aur propagate hoti hai?
**Answer:**
* **Client-Side OS Hooks:**
  - **iOS:** `UIApplicationUserDidTakeScreenshotNotification` and `UIScreen.isCaptured` (for screen recording).
  - **Android:** File system watcher on `/DCIM/Screenshots` directory and window flags `FLAG_SECURE`.
* **Event Propagation:**
  1. OS notification trigger hote hi client immediately lightweight RPC call fire karta hai:
     `POST /api/v1/snap/screenshot_event { snap_id, sender_id, recipient_id, timestamp }`.
  2. Server sender ko instant high-priority push notification bhejta hai: *"John took a screenshot!"*.
  3. UI chat transcript me immutable system bubble log insert ho jata hai.

---

### Q6: Snapchat Memories: Permanent encrypted cloud storage kaise maintain hota hai?
**Answer:**
Memories ephemeral nahi hoti; ye permanent personal vault hota hai:
* **Client-Side Media Deduplication:**
  - Upload se pehle SHA-256 hash generate hota hai.
* **Envelope Encryption (My Eyes Only):**
  - "My Eyes Only" photos ke liye user ka custom 4-digit PIN use hota hai.
  - Client PIN se cryptographic key derive karta hai (PBKDF2 / Argon2).
  - Data client-side encrypt hokar cloud me jata hai. Snapchat ke engineers ya database administrators bhi bina PIN ke un images ko access nahi kar sakte.

---

### Q7: Snap Map: Millions of real-time locations ko geospatial engine par kaise render kiya jaata hai?
**Answer:**
Snap Map world map par friends ke Bitmoji render karta hai:
* **Google S2 Geometry Library:**
  - Earth surface ko hierarchical hierarchical cells me divide kiya jata hai (Level 13 = neighborhood, ~1.2 km²).
  - User ka GPS coordinate S2 Cell ID me convert hota hai (64-bit integer).
* **Storage & Ingestion:**
  - Real-time location stream Redis Geospatial / In-memory cluster me jaati hai with TTL (e.g., 4 hours).
  - **Ghost Mode:** Agar user Ghost mode enable karta hai, client se GPS coordinates server ko bhejna completely stop ho jata hai, zero storage on server.

---

### Q8: Story Ring & Green Dot: Feed me naye stories ka indication kaise sync hota hai?
**Answer:**
* **Friend Feed Metadata:**
  - Client ke home screen par friend list aati hai.
  - Har friend ke sath unki `latest_story_timestamp` return hoti hai.
  - Client local storage me store rakhta hai: `friend_last_seen_story_timestamp`.
  - If `latest_story_timestamp > friend_last_seen_story_timestamp`, client profile photo ke around Purple / Golden ring render kar deta hai.
  - Isse server par complex per-user read/unread join queries avoid ho jaati hain.

---

### Q9: Zero-Buffer Story Swiping: Media prefetching pipeline kaise design hoti hai?
**Answer:**
User jab stories swipe karta hai, video instantly bina buffering ke play honi chahiye:
* **Predictive Prefetching Engine:**
  - Jab user Story #1 dekh raha hota hai, client network idle detect karke:
    1. Current friend ki agli 2 stories prefetch karta hai.
    2. Next friend ki first story ka 1st video chunk download karke local cache me ready rakhta hai.
* **HLS / DASH Adaptive Bitrate:**
  - Videos 2-second segmented chunks me transcode hoti hain at multiple resolutions (360p, 720p, 1080p).
  - Network fluctuation par player lower bitrate switch kar leta hai without playback stutter.

---

### Q10: GDPR Compliance aur Right to Be Forgotten: Ephemeral deletion verification kaise hoti hai?
**Answer:**
* **Immutable Audit Trail of Deletion:**
  - Jab koi snap view hota hai ya story 24 hours cross karti hai, deletion worker execution log me SHA-256 hash aur deletion timestamp commit karta hai.
* **No Zombie Backups:**
  - Regulatory compliance ensure karne ke liye backup snapshots par short retention period (e.g. 7-14 days maximum) set hota hai, jiske baad physical magnetic tape data bhi auto-expire ho jata hai.
