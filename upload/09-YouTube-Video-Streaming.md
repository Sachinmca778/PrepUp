# 🎥 System Design: YouTube / Video Streaming Platform

> **Important Concepts:** Video Transcoding Pipeline, Adaptive Bitrate Streaming (HLS/DASH), S3 Multipart Upload, CDN Edge Caching, Batched View Counters.

---

## 🏛️ High-Level Architecture

```
[ Content Creator ] ──Resumable Upload──> [ Upload Service ] ──> [ Raw Video S3 Bucket ]
                                                                        │
                                                                        ▼
                                                             [ Transcoding Workers ]
                                                             (DAG Pipeline: Split into 5s chunks,
                                                              Encode 1080p, 720p, 480p, HLS .m3u8)
                                                                        │
                                                                        ▼
                                                           [ Processed Video S3 Bucket ]
                                                                        │
                                                                        ▼
[ Viewer / Client ] ───GET Stream (.m3u8)───> [ Global CDN ] <────────┘
        │
        └─── View Ping (+1 every 30s) ──────> [ Kafka ] ──> [ Redis Counter ] ──> [ DB Sync ]
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: YouTube ka high-level architecture aur data scale estimation kya hota hai?
**Answer:**
* **Functional Scope:**
  1. Creators videos upload kar sakein (HD/4K).
  2. Viewers continuous playback stream kar sakein bina buffering ke across devices and network conditions.
  3. Video search, likes, comments, and views count.
* **Scale Calculations (YouTube Scale):**
  - **Uploads:** 500 hours of video uploaded every minute!
    $$500 \text{ hours/min} \times 60 \text{ mins} = 30,000 \text{ hours/day} \approx 1.5 \text{ Petabytes raw video/day!}$$
  - **Daily Active Users:** 1 Billion+ daily views $\approx 100,000 \text{ concurrent streams}$ during peak hours.
  - **Bandwidth:** Massive egress bandwidth (Gigabits to Terabits per second). Direct cloud S3 bandwidth se company bankrupt ho sakti hai, isliye **CDN Caching** is mandatory.

---

### Q2: Adaptive Bitrate Streaming (ABR) kya hoti hai aur HLS (.m3u8) kaise kaam karta hai?
**Answer:**
* **What is ABR?** Agar user fast Wi-Fi par hai, toh 1080p video chale; agar train me tunnel me gaya aur network 3G hua, toh bina video ruke automatically 480p/360p par downgrade ho jaye.
* **HLS (HTTP Live Streaming) Protocol Mechanics:**
  1. Raw video ko **5 to 10 seconds ke chhote chunks** me split kiya jata hai (`segment_0.ts`, `segment_1.ts`...).
  2. Har chunk ko alag-alag resolutions me encode kiya jata hai (1080p, 720p, 480p, 360p).
  3. Ek **Master Playlist (`master.m3u8`)** banayi jaati hai jo client ko resolutions aur bitrates ka menu deti hai:
```text
#EXTM3U
#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080
1080p/playlist.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2500000,RESOLUTION=1280x720
720p/playlist.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360
360p/playlist.m3u8
```
Client player network bandwidth monitor karta hai aur agla 5-second chunk highest playable resolution me fetch karta hai.

---

### Q3: Video Transcoding Pipeline ka DAG (Directed Acyclic Graph) workflow kaise design karein?
**Answer:**
Video encoding super compute-intensive CPU/GPU task hai. Ek 2-hour 4K video ko ek machine par transcode karne me 5 ghante lag sakte hain.
* **Distributed DAG Pipeline:**
```
[ Raw Video Uploaded ]
          │
          ▼
[ Step 1: Video Splitter ] ──> Video ko 1-minute ke 120 independent chunks me split karo
          │
          ├──> [ 120 Parallel Transcoding Pods (K8s / AWS Batch) ]
          │    Worker 1 encodes Chunk 1 (1080p, 720p, 480p)
          │    Worker 2 encodes Chunk 2 (1080p, 720p, 480p)
          │    ...
          ▼
[ Step 2: Audio/Video Merger & Manifest Builder ] ──> Saare .ts segments merge + .m3u8 manifest build
          │
          ├──> [ Thumbnail Generator ] (Extract keyframes at 10s, 30s, 60s)
          ├──> [ Watermark Inserter ]
          └──> [ NSFW / Copyright Scanner ]
```
Is distributed approach se 2 ghante ki video sirf **3 se 5 minutes** me ready ho jaati hai!

---

### Q4: 10GB video upload karte waqt network drop hone par Resumable Chunk Upload kaise implement karte hain?
**Answer:**
Pure 10GB file ko single HTTP POST request me bhejna suicide hai.
* **S3 Multipart Resumable Upload:**
  1. **Initiate:** Client backend ko bolta hai: `POST /api/videos/initiate-upload` $\rightarrow$ Backend S3 `UploadId` return karta hai.
  2. **Chunking on Client:** Client file ko 10MB ke parts me split karta hai (Part 1, Part 2, ... Part 1000).
  3. **Parallel Part Upload:** Client parts ko parallel threads me S3 Pre-signed URLs par upload karta hai with MD5 checksum.
  4. **Resume on Failure:** Agar Part 452 par internet disconnect ho gaya, reconnection par client server se status mangta hai: `GET /upload-status?uploadId=XYZ` $\rightarrow$ Server bolta hai *"Parts 1 to 451 received"*. Client Part 452 se dubara shuru karta hai!
  5. **Complete:** Sare parts complete hone par S3 ko `CompleteMultipartUpload` signal milta hai aur file atomically merge ho jati hai.

---

### Q5: CDN Bandwidth Cost Optimization: Popular vs Long-Tail Videos ki Caching Strategy kya honi chahiye?
**Answer:**
YouTube par **80/20 Rule** bohot extreme hota hai: Top 5% viral videos 90% bandwidth leti hain, jabki 90% purani videos (Long-tail) mahine me sirf 1-2 baar dekhi jaati hain.
* **Tiered CDN Caching:**
  - **Edge PoPs (Points of Presence):** User ke sabse paas wale edge servers par sirf Top Trending & Viral videos ke HLS chunks cache hote hain.
  - **Regional Mid-tier CDN:** Moderately popular videos.
  - **Origin S3 Cold Storage:** Purani unviewed videos AWS S3 Infrequent Access (IA) / Glacier me hoti hain. Jab koi unhe play karta hai, pehle 5-second chunk stream hota hai aur background me baki chunks CDN me warm hote hain.

---

### Q6: Real-time View Count System: Billions of views accurately count kaise karein bina Database lock kiye?
**Answer:**
* **Fraud & Bot Filtering:** Sirf video load hone par view count nahi hota. User ko kam se kam 30 seconds tak video watch karni padti hai.
* **Architecture:**
```
[ User Watches 30s ] ──> POST /api/view-event ──> [ Kafka Topic: 'video-views' ]
                                                              │
                                                              ▼
                                                   [ Apache Flink / Spark ]
                                                   (Deduplicate by UserID/IP in 10-min window)
                                                              │
                                                              ▼
                                                   [ Redis: INCRBY video:101:views ]
                                                              │
                                              (Flushed to DB every 1 minute)
                                                              ▼
                                                   [ PostgreSQL / Cassandra ]
```
Browser ko view count Redis in-memory cache se display hota hai. Database me har minute me single batch update chalata hai.

---

### Q7: Video Metadata aur Search Architecture kya hona chahiye?
**Answer:**
* **Relational / Document DB (Metadata):**
  - Video title, description, creator ID, duration, view count, tags store karne ke liye **PostgreSQL** ya **MongoDB**.
* **Elasticsearch / OpenSearch (Search Engine):**
  - Search query `"how to build spring boot api"` ko title, description, aur automated **Video Transcripts / Subtitles** ke upar inverted index me match karta hai.
  - Scoring: Keyword relevance + Video View Count + Like Ratio + Watch Time Retention score.

---

### Q8: Recommendation System: Home Page par million videos me se relevant videos kaise recommend hoti hain?
**Answer:**
Two-stage pipeline:
1. **Candidate Generation (Retrieval):**
   - Collaborative Filtering aur Deep Neural Network Embeddings (Two-Tower model: User Vector $\times$ Video Vector).
   - 1 Billion videos me se Top 1,000 candidate videos shortlist hoti hain in milliseconds.
2. **Ranking Stage:**
   - 100+ rich features evaluate hote hain: Click-Through Rate (CTR), Expected Watch Time, User's past watch history, Video freshness.
   - Top 20-30 videos final home page feed par render hoti hain.

---

### Q9: Live Streaming vs Video-on-Demand (VoD) me kya technical differences hain?
**Answer:**
| Feature | Video-on-Demand (VoD) | Live Streaming (Cricket/Gaming) |
| :--- | :--- | :--- |
| **Ingestion** | Complete file upload to S3 | Continuous RTMP / WebRTC / SRT stream |
| **Transcoding** | Batch processing in parallel | Real-time on-the-fly transcoding (< 2s delay) |
| **Latency** | Irrelevant (Pre-recorded) | Ultra-low latency required (Low-Latency HLS / LL-HLS: 2-3 sec) |
| **Chunk Size** | 6 - 10 seconds | 0.5 - 2 seconds chunks |
| **Caching** | Immutable static files (Cached forever) | Ephemeral sliding window (Purane chunks expire) |

---

### Q10: Copyright Protection & Content ID System kaise kaam karta hai?
**Answer:**
YouTube Content ID system audio aur video ke **Acoustic / Visual Fingerprints** banata hai:
1. Upload ke dauran video audio ko Spectrogram me convert karke unique audio hash landmarks generate kiye jaate hain.
2. Content ID database me millions of copyrighted songs/movies ke fingerprints pehle se indexed hote hain.
3. Agar incoming hash matching threshold (>85%) cross karta hai, system automatically Copyright Strike ya Revenue Share trigger kar deta hai.
