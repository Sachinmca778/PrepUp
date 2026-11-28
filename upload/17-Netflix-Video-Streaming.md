# 🎬 System Design: Netflix (Global Video Streaming & Architecture)

> **Important Concepts:** Cloud Control Plane (AWS) vs Data Plane (Open Connect CDN), Per-Title Video Encoding, Playback Bookmark Sync, Dynamic Artwork Personalization, Chaos Engineering (Simian Army).

---

## 🏛️ High-Level Architecture

```
[ Netflix Subscriber App (Smart TV, Mobile, Web) ]
       │
       ├── 1. Control Plane (Sign-in, Browse, Billing, Recs) ──> [ Zuul / Edge API Gateway ] ──> [ AWS Cloud Microservices ]
       │                                                                                             │
       │                                                                                             ▼
       │                                                                                 [ Cassandra & EVCache ]
       │                                                                                 (User Profiles & Viewing History)
       │
       └── 2. Data Plane (Heavy Video Bits Playback) ──────────> [ Open Connect Appliance (OCA) ]
                                                                 (Custom Storage Server physically placed
                                                                  inside user's local ISP, e.g. Airtel/Jio/Comcast)
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Netflix ka Control Plane (AWS) aur Data Plane (Open Connect CDN) ke beech fundamental separation kya hai?
**Answer:**
Netflix world ka 15%+ global internet bandwidth akele consume karta hai. Agar saara video data AWS se stream ho, toh bandwidth cost billions of dollars ho jayegi aur public internet choke ho jayega.
* **Control Plane (Runs on AWS Cloud):**
  - Sign-in, user authentication, billing, search, movie metadata, and recommendation engine.
  - Video bytes yahan se stream **NAHI** hote! Sirf JSON API data flow hota hai.
* **Data Plane (Netflix Open Connect):**
  - High-capacity custom hardware storage servers (OCAs) jo physical ISP data centers (Airtel, Jio, Comcast) ke andar rack me install kiye gaye hain.
  - Jab user play button dabata hai, video traffic internet backbone par jaati hi nahi; seedhe user ke local ISP network se stream hoti hai (Zero buffering, zero transit cost!).

---

### Q2: Netflix Open Connect CDN kaise kaam karta hai aur video files OCAs par kaise pre-populate hoti hain?
**Answer:**
* **Nightly Pre-Positioning (Off-Peak Push):**
  - Din me jab log video dekh rahe hote hain, OCAs par koi naya content upload nahi hota.
  - Raat ko (2 AM - 5 AM) jab internet traffic low hota hai, Netflix control plane algorithms predict karte hain ki agle din is specific city/ISP me kaunsi movies aur shows dekhe jayenge (e.g. *Stranger Things Season 5*).
  - AWS se un popular video chunks ko OCAs par push kar diya jata hai. Peak evening me 100% video local hard drives se stream hoti hai!

---

### Q3: Per-Title Video Encoding kya hai aur yeh streaming quality kaise optimize karta hai?
**Answer:**
* **Pehle ka Fixed Bitrate Model (Bad):**
  - Sabhi 1080p videos ke liye fixed 5 Mbps bitrate set karna.
  - *Problem:* Animated cartoon (e.g. *BoJack Horseman*) me flat colors hote hain, uske liye 1.5 Mbps kafi hai (3.5 Mbps waste!). Action movie (e.g. *Extraction*) me car chase aur explosions hote hain, uske liye 5 Mbps par pixelation aur artifacts aate hain.
* **Per-Title & Per-Shot Encoding (Netflix Innovation):**
  - Har video title aur har scene ka visual complexity analyze hota hai (VMAF - Video Multi-Method Assessment Fusion score).
  - Dynamic encoding profile banti hai. Isse same visual quality 30-40% kam bandwidth par achieve hoti hai!

---

### Q4: Cross-Device "Resume Where You Left Off" Playback Bookmark Sync kaise design karein?
**Answer:**
* **Challenge:** User TV par movie pause karta hai minute `42:15` par, aur bedroom me mobile app kholte hi movie exact wahi se resume honi chahiye.
* **Architecture:**
  1. Client video player har **10 seconds** me aur `Pause` event par background telemetry ping bhejta hai:
     `{"userId": "U101", "movieId": "M99", "bookmarkMs": 2535000}`.
  2. Gateway request ko fast in-memory cache (**EVCache - Netflix's distributed Memcached**) aur persistent **Apache Cassandra** me save karta hai.
  3. Cassandra table:
     ```sql
     CREATE TABLE viewing_history (
         user_id UUID,
         movie_id UUID,
         last_playback_position_ms BIGINT,
         updated_at TIMESTAMP,
         PRIMARY KEY (user_id, movie_id)
     );
     ```
  4. Mobile app open hote hi EVCache se sub-millisecond me exact timestamp fetch ho jata hai.

---

### Q5: Dynamic UI Artwork Personalization: Har user ko alag movie thumbnail poster kyun dikhta hai?
**Answer:**
* **The Psychology:** Agar user romantic comedies pasand karta hai, toh use *Good Will Hunting* ka poster Matt Damon aur Minnie Driver ki smiling photo dikhayega. Agar user Robin Williams ka fan hai, toh use Robin Williams ka poster dikhayega!
* **Multi-Armed Bandit (MAB) Algorithm:**
  - Machine learning pipeline har title ke 10-15 candidate artwork posters generate karti hai.
  - Contextual Bandit algorithm user ke past viewing history, genre preference aur actor affinity ke hisaab se dynamically personalize poster render karta hai, jisse Click-Through Rate (CTR) 20%+ increase hoti hai.

---

### Q6: Edge API Gateway (Zuul / Spring Cloud Gateway) ka architecture kya hota hai?
**Answer:**
Zuul dynamic filter pipeline par operate karta hai:
1. **Pre-Filters:** Authentication (JWT / Netflix Passport), Rate limiting, Geo-blocking, Canary traffic routing.
2. **Route-Filters:** Request ko specific backend microservice (Search, Billing, Playback) par route karna via Ribbon / Eureka.
3. **Post-Filters:** Response compression (GZIP), metrics emission, access logging.
4. **Error-Filters:** Downstream failure hone par graceful fallback response return karna.

---

### Q7: Chaos Engineering (The Simian Army / Chaos Monkey) Netflix me kyun zaroori hai?
**Answer:**
* **Core Philosophy:** *"The best way to avoid failure is to fail constantly!"*
* **The Simian Army Suite:**
  - **Chaos Monkey:** Production environment me randomly live EC2 instances aur microservice pods ko bina bataye kill kar deta hai. Isse developers microservices ko stateless aur self-healing banane par majboor hote hain.
  - **Latency Monkey:** Artificial network lag aur packet loss inject karta hai to verify circuit breakers (Hystrix / Resilience4j).
  - **Chaos Kong:** Pura ek entire AWS availability zone ya Region evacuate karke failover test karta hai!

---

### Q8: Client Playback Telemetry Pipeline (Quality of Experience - QoE) kaise monitor hoti hai?
**Answer:**
* Video streaming me buffer underruns, rebuffering ratio aur video start time (VST) critical metrics hote hain.
* **Telemetry Streaming Architecture:**
```
[ Millions of Smart TVs ] ──Pings every 30s──> [ Kafka Topic: 'playback-telemetry' ]
                                                            │
                                                            ▼
                                                 [ Apache Flink Engine ]
                                                 (Compute P99 Rebuffer Rate per ISP)
                                                            │
                                                            ▼
                                                 [ Apache Druid / Pinot ]
                                                 (Real-time OLAP Dashboards)
```
Agar kisi specific ISP (e.g. Jio Mumbai) me rebuffering achanak spike kare, Netflix automated traffic steering use karke traffic alternative CDN par switch kar deta hai.

---

### Q9: Offline Downloads & DRM (Digital Rights Management) License Architecture:
**Answer:**
* Video files direct MP4 nahi hoti; woh encrypted hoti hain using **Common Encryption (CENC)**.
* **DRM Systems:** Apple devices ke liye **FairPlay**, Android/Chrome ke liye **Widevine**, Windows ke liye **PlayReady**.
* **Offline Download Protocol:**
  1. Client encrypted video chunks S3 se local disk par download karta hai.
  2. Client DRM license server se ek time-bounded **Offline DRM License** fetch karta hai (Stored in phone's secure hardware enclave).
  3. License me expiration policy hoti hai: *"Valid for 30 days, or 48 hours once play is pressed"*. Phone offline hone par bhi hardware decryption chip license rules enforce karti hai.

---

### Q10: Global Traffic Steering & Region Evacuation (Active-Active Multi-Region Failover):
**Answer:**
Netflix teen AWS regions (US-East, US-West, EU-West) me active-active run karta hai.
* **Region Evacuation Protocol:**
  - Agar AWS US-East region me power outage ho jaye:
  - **Route 53 DNS & Zuul Edge Gateway** traffic steering policies trigger hoti hain.
  - US-East ka 100% traffic 5 minute ke andar seamlessly US-West aur EU-West me shift kar diya jata hai.
  - Multi-region Cassandra asynchronous replication ensure karti hai ki user sessions aur watch history already doosre region me present hon!
