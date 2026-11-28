# 🚖 System Design: Uber / Ola (Ride-Hailing Platform)

> **Important Concepts:** Geospatial Indexing (GeoHash / Quadtree / Google S2), Real-Time Driver Location Streaming, Driver-Rider Matching Engine, Dynamic Surge Pricing, ETA Calculation Graph.

---

## 🏛️ High-Level Architecture

```
[ Driver App ] ──Location Ping (every 4s)──> [ Location Ingestion Gateway ]
                                                       │
                                                       ▼
                                            [ Kafka: 'driver-locations' ]
                                                       │
                                                       ▼
                                            [ Geospatial Service ] ──> [ Redis GEO / In-Memory Grid ]
                                                                       (Key: "drivers:geohash_6")
                                                                                  ▲
[ Rider App ] ──POST /api/v1/rides/request──> [ Ride Matching Service ] <─────────┘
                                                       │ (Find nearest drivers within 3km)
                                                       ▼
                                            [ Driver Dispatch Engine ]
                                            (Send push invite to driver phone via WebSockets)
                                                       │
                                                       ▼
                                            [ Trip Lifecycle Service ] ──> [ PostgreSQL / Cassandra ]
                                            (CREATED, ASSIGNED, COMPLETED)
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Uber ka high-level architecture aur core functional/non-functional requirements kya hote hain?
**Answer:**
* **Functional Requirements:**
  1. Riders can view nearby drivers in real-time on map.
  2. Rider requests a ride with pickup and drop location.
  3. System matches the optimal driver nearby.
  4. Real-time live trip tracking with smooth car movement animation and ETA.
  5. Trip completion and automated fare deduction.
* **Non-Functional Requirements:**
  1. **Ultra Low Latency:** Matching < 3 seconds; location updates < 1 second.
  2. **High Availability:** 99.99% availability (Downtime = massive business revenue loss).
  3. **High Consistency for Trip State:** Single driver cannot be assigned to two riders simultaneously.
* **Scale Numbers:**
  - 1 Million active drivers sending GPS coordinates every 4 seconds:
    $$\text{Location Ingestion Throughput} = \frac{1,000,000}{4} = \mathbf{250,000 \text{ QPS!}}$$
  - Direct database writes would destroy any traditional SQL database.

---

### Q2: Geospatial Indexing: GeoHash vs Quadtree vs Google S2 me kya difference hai aur driver search kaise hoti hai?
**Answer:**
Latitude aur Longitude continuous floating-point numbers hote hain. Agar SQL me `WHERE lat BETWEEN ... AND lon BETWEEN ...` chalayein, toh 2D indexing index scan fail karti hai.
* **Comparison of Geospatial Indexing:**

| Approach | Mechanics | Pros | Cons |
| :--- | :--- | :--- | :--- |
| **GeoHash** | Earth ko recursively hierarchical rectangles me baantta hai; base32 string (e.g. `te7u1p`). | Prefix matching: Same prefix = geographically close. Fits easily in Redis. | Edge boundary problem (do close points alag rectangle borders par ho sakte hain). |
| **QuadTree** | 2D space ko recursively 4 quadrants (NW, NE, SW, SE) me divide karta hai jab tak node capacity cross na ho. | Dynamic resolution (dense cities me deep tree, deserts me shallow). | In-memory tree structure; distributed rebalancing difficult. |
| **Google S2 (Uber Choice)** | Earth ko 3D sphere se 6 cube faces par project karta hai using **Hilbert Space-Filling Curve** (64-bit cell IDs). | Uniform cell area, arbitrary shapes, super fast bitwise range queries. | Complex mathematical implementation. |

* **Redis GEO Commands in Production:**
  Redis internally Sorted Sets (ZSET) me 52-bit integer Geohash use karta hai:
  ```bash
  # Driver coordinates save karna
  GEOADD active_drivers 77.5946 12.9716 "driver_991"
  
  # 3 KM radius me nearest 10 drivers dhoondna (Sub-millisecond latency!)
  GEOSEARCH active_drivers FROMLONLAT 77.5946 12.9716 BYRADIUS 3 km ASC COUNT 10 WITHDIST
  ```

---

### Q3: 1 Million Drivers ke real-time location updates (250,000 QPS) ko backend me kaise handle karein?
**Answer:**
* **The Anti-Pattern:** Har GPS ping par PostgreSQL update karna (`UPDATE driver SET lat=..., lon=...`). 250k write QPS database ko seconds me kill kar dega.
* **Stream-Buffered Ingestion Pipeline:**
```
[ Driver Phone ] ──WebSocket/UDP──> [ Netty Gateway ] ──> [ Kafka Topic: 'driver-locations' ]
                                                                      │
                                                                      ▼
                                                          [ Apache Flink / Spark ]
                                                          ├── 1. In-Memory Redis GEO update (Hot data)
                                                          └── 2. Batched append to Cassandra (Cold historical audit)
```
- Driver ki current location sirf **Redis memory** me rehti hai.
- Relational database me trip khatam hone ke baad sirf final route summary save hoti hai.

---

### Q4: Driver-Rider Matching Engine: Closest Driver vs Batch Matching (Hungarian Algorithm) me kya fark hai?
**Answer:**
* **Naive Greedy Approach (Closest Driver):**
  - Rider request aate hi jo driver sabse paas hai (100 meter door), use ride assign kar do.
  - *Problem:* Local optimum $\ne$ Global optimum.
    Agar Driver A Rider 1 ko mil gaya (distance 200m), toh 1 second baad aane wale Rider 2 ke liye sabse paas ka driver 4km door hoga!
* **Batch Matching (Uber's Modern Approach):**
  - Rides ko instant assign karne ke bajaye **5-second rolling windows** me accumulate karte hain.
  - Region ke saare unassigned riders aur idle drivers ka bipartite graph banta hai.
  - **Hungarian Algorithm / Kuhn-Munkres Algorithm** minimize karta hai:
    $$\min \sum \text{Estimated Pick-up Time (ETA for all riders)}$$
  - Overall city-wide wait time 20-30% drop ho jata hai aur cancellation rates drastically kam hote hain.

---

### Q5: Dynamic Surge Pricing Engine kaise kaam karta hai?
**Answer:**
* **Economic Principle:** Surge pricing ka maksad sirf paise kamana nahi hai, balki **Supply aur Demand ko balance karna** hai (Jyada drivers ko us area me attract karna aur price-sensitive riders ko delay karne par majboor karna).
* **Surge Calculation Mechanics:**
  1. City ko Google S2 Level 8 cells (~2-3 km²) me divide kiya jata hai.
  2. Har cell me har 10 seconds me compute hota hai:
     $$\text{Surge Multiplier} = f\left(\frac{\text{Demand (App opens + Ride Requests)}}{\text{Supply (Available Idle Drivers)}}\right)$$
  3. Agar Demand/Supply ratio $> 2.0$, surge multiplier $1.5\times$ ya $2.0\times$ ho jata hai.
  4. Multiplier smooth decay karta hai taaki cell boundaries par artificial cliff jumps na hon.

---

### Q6: Trip Lifecycle State Machine aur Concurrency Control:
**Answer:**
Trip lifecycle strict state machine follow karta hai:
```
[ REQUESTED ] ──> [ DRIVER_MATCHED ] ──> [ DRIVER_ARRIVED ] ──> [ IN_TRIP ] ──> [ COMPLETED ]
      │                    │
      └──> [ CANCELLED ] <─┘
```
* **Double Assignment Prevention:**
  Jab driver ko ride invite bhejte hain, driver ke paas 15 seconds ka timer hota hai.
  Driver ke accept dabane par Redis me **Atomic Distributed Lock** lagta hai:
  ```bash
  SET lock:ride:9921 "driver_101" NX EX 15
  ```
  Agar do drivers ek sath accept dabayein, sirf pehla lock jeetega; doosre ko response milega: *"Ride already taken by another driver"*.

---

### Q7: Rider App par live car moving animation smooth kaise render hoti hai bina battery drain kiye?
**Answer:**
* **Problem:** Driver ka GPS har 4 second me aata hai. Agar car seedhe jump kare, toh jerky aur unrealistic lagega.
* **Client-Side Dead Reckoning & Interpolation:**
  1. Server driver ka coordinate + heading angle (bearing) bhejta hai.
  2. Rider app ka frontend animation engine do points ke beech **Bezier Curve interpolation** chalata hai.
  3. Car map road geometry par smoothly glide karti hai.
  4. Network packet drop hone par car speed aur heading ke hisaab se position extrapolate karti hai jab tak naya coordinate na aaye.

---

### Q8: Driver phone reboot ho jaye ya Rider app crash ho jaye toh Trip state recover kaise hoti hai?
**Answer:**
* **State Resiliency Architecture:**
  - Active trip metadata Redis me replicated store hota hai:
    `active_trip:{trip_id} -> {rider_id, driver_id, state: "IN_TRIP", pickup, dest}`.
  - Driver ya Rider app restart hote hi backend se poochti hai: `GET /api/v1/trips/current-active`.
  - Backend Redis se active trip fetch karta hai aur client app instant resume ho jaati hai (Zero data loss).

---

### Q9: ETA (Estimated Time of Arrival) Calculation Engine kaise design karte hain?
**Answer:**
* **Routing Graph:** Road networks ko **Directed Weighted Graph** me represent kiya jata hai (Intersections = Nodes, Roads = Edges, Weight = Travel Time).
* **Algorithms:**
  - Standard Dijkstra / A* algorithm continent-wide map par bohot slow ($O(V \log V)$) hota hai.
  - **Contraction Hierarchies (CH) & Custom Contraction:** Road graph ko pre-process karke highways aur expressways ki shortcuts hierarchy banayi jaati hai.
  - Query time: 200 milliseconds se gir kar **1-2 milliseconds** me real-time traffic-adjusted shortest path nikal aata hai!

---

### Q10: Database Storage Tiering: Hot Active Rides vs Historical Analytics:
**Answer:**
* **Tier 1 (Hot In-Memory - Redis):**
  - Live driver coordinates, active trip sessions, surge multipliers.
* **Tier 2 (Operational DB - PostgreSQL with PostGIS):**
  - User profiles, Driver KYC documents, payment methods, active trip master state.
* **Tier 3 (Historical Trip Archive - Cassandra / ScyllaDB):**
  - Past completed trips, GPS coordinate breadcrumb logs for billing disputes and safety audits.
  - Partition key: `(driver_id, trip_date)`.
