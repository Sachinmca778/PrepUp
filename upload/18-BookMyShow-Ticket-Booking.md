# 🎟️ System Design: Ticket Booking System (BookMyShow / Ticketmaster)

> **Important Concepts:** Seat Matrix Concurrency, Distributed Locking (Redis Redlock), Temporary Hold Timers (TTL), Seat Bitmaps, ColdPlay/Avengers Virtual Waiting Room.

---

## 🏛️ High-Level Architecture

```
[ User Browser / App ] ──> [ Virtual Waiting Room / Rate Limiter ]
                                      │
                                      ▼
[ Web Servers / Gateway ] ──> [ Seat Matrix Service ] ──> [ Redis Seat Bitmap ]
                                      │                   (Fast in-memory visual status)
                                      ▼
                           [ Booking & Lock Service ]
                                      │
              ┌───────────────────────┴───────────────────────┐
              ▼ (Atomic 8-Min Hold)                           ▼ (Permanent Record)
     [ Redis Distributed Lock ]                      [ PostgreSQL Master DB ]
     Key: "lock:show_101:seat_A12"                   (Tables: Shows, Bookings, ShowSeats)
              │                                               │
              ├── User completes payment in 8 min ────────────┴──> Status: BOOKED
              └── User abandons / Timer expires ─────────────────> Auto-release seat to AVAILABLE
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: BookMyShow ka core booking flow aur state machine kya hoti hai?
**Answer:**
* **Seat State Machine:**
```
[ AVAILABLE (Green) ] ──User Clicks──> [ LOCKED / HOLD (Yellow - 8 Mins) ]
                                                      │
                       ┌──────────────────────────────┴──────────────────────────────┐
                       ▼ (Payment Success)                                           ▼ (Payment Timeout / Abandon)
               [ BOOKED (Grey) ]                                             [ AVAILABLE (Green) ]
```
* **Step-by-Step Flow:**
  1. User selects cinema, showtime, and views real-time visual seat layout.
  2. User selects seats (e.g. `A12, A13`) and clicks "Proceed to Pay".
  3. System atomically locks seats for **8 to 10 minutes** (Hold period).
  4. User enters payment info. If payment succeeds, seats become permanently **BOOKED**.
  5. If user closes browser or payment fails, seats are automatically released back to **AVAILABLE**.

---

### Q2: Concurrency & Double-Booking Problem: Do log ek sath Seat A12 select karein toh race condition kaise rokein?
**Answer:**
* **Database Row Locking vs Redis Distributed Lock:**
  - **Approach A: DB Pessimistic Lock (`SELECT FOR UPDATE`):**
    ```sql
    BEGIN;
    SELECT * FROM show_seats WHERE show_id = 101 AND seat_number = 'A12' FOR UPDATE;
    -- Check if status is AVAILABLE, update to LOCKED
    UPDATE show_seats SET status = 'LOCKED', locked_until = NOW() + INTERVAL '8 minutes'
    WHERE show_id = 101 AND seat_number = 'A12';
    COMMIT;
    ```
    *Cons:* Avengers ya Coldplay ticket open hone par 50,000 users ek second me lock try karenge $\rightarrow$ DB thread pool freeze ho jayega!
  - **Approach B: Redis Distributed Atomic Lock with Lua Script (Production Standard):**
    ```bash
    # Atomic Multi-Seat Lock with 8-minute TTL (480 seconds)
    SET lock:show_101:seat_A12 "user_9912" NX EX 480
    ```
    Agar key pehle se exist karti hai, command returns `nil` (Lock Failed). Zero database load!

---

### Q3: Temporary 8-Minute Hold Timer: User payment page chhod kar bhag jaye toh seat auto-release kaise hoti hai?
**Answer:**
* **Anti-Pattern:** Har 5 second me cron job se pure database ko scan karna (`SELECT * FROM show_seats WHERE locked_until < NOW()`). Continuous table lock aur CPU burn.
* **Solution 1: Redis Key Expiration (TTL):**
  - Redis lock key 480 seconds ke baad automatically evaporate ho jati hai.
* **Solution 2: Redis Keyspace Notifications / Delayed Kafka Queue:**
  - Jab Redis key expire hoti hai (`__keyevent@0__:expired`), Redis event emit karta hai.
  - Booking service event catch karke UI WebSockets ko notify karti hai: *"Seat A12 is now available!"*.
  - Database me update:
    ```sql
    UPDATE show_seats SET status = 'AVAILABLE', user_id = NULL 
    WHERE show_id = 101 AND seat_number = 'A12' AND status = 'LOCKED';
    ```

---

### Q4: 10,000 log ek sath seat layout map refresh karte hain; Database choke hone se kaise bachayein?
**Answer:**
* **Seat Bitmap / Bitset in Redis:**
  - Multiplex hall me aamtaur par 200 se 500 seats hoti hain.
  - 500 seats ke status (`0 = Available, 1 = Booked/Locked`) ko represent karne ke liye sirf **500 bits ($\approx 64 \text{ Bytes}!$)** chahiye!
  - Redis command:
    ```bash
    # Seat index 42 ko Booked (1) mark karo
    SETBIT show_101:seats_bitmap 42 1
    
    # Check karo seat 42 available hai ya nahi
    GETBIT show_101:seats_bitmap 42
    ```
  - Jab user seat map kholta hai, backend direct 64 bytes ka bitmap Redis se return karta hai. Memory footprint is microscopic!

---

### Q5: Blockbuster Concert (Coldplay / Avengers) Ticket Rush: Virtual Waiting Room kaise design karein?
**Answer:**
Jab 10 Lakh log ek sath 50,000 tickets ke liye aate hain:
* **The Virtual Queue Architecture:**
```
[ 1,000,000 Users Hit BMS ]
             │
             ▼
[ Cloudflare Virtual Waiting Room / Redis Sorted Set Queue ]
(User gets assigned Queue Token: #45,120)
             │
             ▼
(Paced Admission: Admit only 500 users every 10 seconds into the Booking Gateway)
             │
             ▼
[ Booking Service ] ──> (System operates at normal relaxed capacity!)
```
- Users ko screen par countdown dikhta hai: *"You are in queue. Expected wait time: 4 minutes"*.
- Backend core microservices crash hone se 100% bachi rehti hain.

---

### Q6: Database Schema Design for Multiplex Theatres:
**Answer:**
```sql
CREATE TABLE shows (
    id BIGINT PRIMARY KEY,
    movie_id BIGINT NOT NULL,
    cinema_id BIGINT NOT NULL,
    screen_id BIGINT NOT NULL,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL
);

CREATE TABLE show_seats (
    id BIGSERIAL PRIMARY KEY,
    show_id BIGINT NOT NULL,
    seat_row VARCHAR(4) NOT NULL,       -- 'A', 'B'...
    seat_number INT NOT NULL,           -- 1, 2, 12...
    seat_tier VARCHAR(16) NOT NULL,     -- 'RECLINER', 'GOLD', 'PLATINUM'
    price NUMERIC(8, 2) NOT NULL,
    status VARCHAR(16) NOT NULL,        -- 'AVAILABLE', 'LOCKED', 'BOOKED'
    locked_by_user_id BIGINT,
    locked_until TIMESTAMP,
    version INT DEFAULT 0,              -- For Optimistic Locking
    UNIQUE(show_id, seat_row, seat_number)
);

CREATE TABLE bookings (
    id BIGINT PRIMARY KEY,
    booking_reference VARCHAR(32) UNIQUE,
    user_id BIGINT NOT NULL,
    show_id BIGINT NOT NULL,
    total_amount NUMERIC(10, 2) NOT NULL,
    payment_status VARCHAR(16) NOT NULL, -- 'PENDING', 'SUCCESS', 'REFUNDED'
    created_at TIMESTAMP
);
```

---

### Q7: Idempotency & Payment Recovery: Bank se paisa kat gaya lekin internet band ho gaya toh ticket confirm kaise ho?
**Answer:**
1. Payment initiate karte waqt `booking_id` ko payment gateway (Razorpay/Stripe) ki request me as `order_id / merchant_ref` pass kiya jata hai.
2. Jab bank se paisa deduct hota hai, payment gateway webhook bhejta hai:
   `POST /api/webhooks/payment { "orderId": "BMS-9921", "status": "SUCCESS" }`.
3. Webhook worker:
   - Check karta hai kya seat abhi bhi hold par hai.
   - Status update karta hai: `ShowSeat.status = 'BOOKED'`.
   - Customer ko email aur WhatsApp par ticket PDF dispatch karta hai.
4. **Edge Case (Seat Expired Before Webhook Arrived):**
   - Agar 8 minute exceed ho gaye aur seat kisi doosre user ne book kar li, toh automated webhook worker detect karke **Auto-Refund** API trigger kar deta hai.

---

### Q8: Dynamic Surge Pricing Engine for Weekend Night Shows:
**Answer:**
- Pricing static nahi hoti.
- **Rules Engine:**
  - Agar Friday 8 PM show ke 70% seats pehle 2 ghante me lock ho jayein, algorithm agle 30% seats ka base price 15% increase kar deta hai.
  - Price change hone par already locked seats ka price lock-in rehta hai (User bait-and-switch protection).

---

### Q9: Read Replicas vs Master Database: Split Strategy:
**Answer:**
* **Read Traffic (95%):**
  - Cinema listings, movie synopses, reviews, available show timings.
  - Routed to **PostgreSQL Read Replicas** with CDN caching.
* **Write Traffic (5%):**
  - Seat locking, booking confirmation, payment updates.
  - Routed strictly to **PostgreSQL Master Primary Instance** to prevent replication lag anomalies.

---

### Q10: Physical Cinema Box Office (Offline Counter) aur Online App Inventory Sync:
**Answer:**
Multiplex ke physical ticket counter par baitha staff aur BookMyShow mobile app dono **same central cloud inventory** access karte hain.
- Counter PC local software ke bajaye secure dedicated leased-line par BookMyShow Cloud API call karta hai.
- Counter staff jab ticket print karta hai, wahi standard Redis Lock + DB write trigger hota hai, jisse online user aur offline counter ke beech zero double-booking hoti hai!
