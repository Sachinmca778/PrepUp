# 🏨 System Design: Hotel Reservation System (Booking.com / Airbnb)

> **Important Concepts:** Date-Range Inventory Grid, Double-Booking Concurrency (Pessimistic vs Optimistic Locking), 15-Minute Reservation Holds, Overbooking Strategy, Multi-Currency Pricing.

---

## 🏛️ High-Level Architecture

```
[ Traveler (Web / App) ]
            │
            ├── 1. Search Hotels (City, Dates: Dec 20 - Dec 25) ──> [ Search & Cache Service ] ──> [ Redis / Elasticsearch ]
            │                                                                                         (Hotel listings, amenities)
            │
            ├── 2. Select Room & Hold (15-Min Timer) ─────────────> [ Reservation Service ]
            │                                                              │
            │                                                              ├── Atomic Date-Range Inventory Lock
            │                                                              ▼
            │                                                   [ PostgreSQL Master DB ]
            │                                                   (Table: room_type_inventory)
            │
            └── 3. Confirm Payment (Within 15 Min) ───────────────> [ Payment & Booking Engine ] ──> [ Booking Confirmed ]
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Hotel Reservation System ka core data model kya hona chahiye (Individual Room Numbers vs Room Type Inventory)?
**Answer:**
* **The Rookie Mistake:** Database me physical room numbers par booking karna:
  `Table: bookings (room_number = '304', check_in, check_out)`.
  *Problem:* 500 rooms wale hotel me har search par complex date overlapping joins chalane padenge. Customer ko room number se matlab nahi hota; customer ko **Room Type (Deluxe / Suite / Standard)** se matlab hota hai!
* **The Date-Wise Inventory Grid Pattern (Production Standard):**
  Hotel inventory ko **Date $\times$ RoomType** matrix me store kiya jata hai:

```sql
CREATE TABLE room_type_inventory (
    hotel_id BIGINT NOT NULL,
    room_type_id BIGINT NOT NULL,
    date DATE NOT NULL,
    total_inventory INT NOT NULL,      -- Total rooms of this type in hotel (e.g. 50)
    reserved_rooms INT DEFAULT 0,      -- Currently booked + held
    price NUMERIC(10, 2) NOT NULL,
    PRIMARY KEY (hotel_id, room_type_id, date)
);
```
Agar user 5 nights ke liye book karta hai, toh sirf 5 rows check aur update hoti hain!

---

### Q2: Date-Range Overlap Query: User ke diye huye Check-in aur Check-out dates ke beech room availability kaise check karein?
**Answer:**
* **User Query:** Check-in: `2026-12-20`, Check-out: `2026-12-25` (Total 5 nights).
* **SQL Availability Query:**
  ```sql
  SELECT room_type_id, MIN(total_inventory - reserved_rooms) AS available_rooms
  FROM room_type_inventory
  WHERE hotel_id = :hotelId
    AND date >= '2026-12-20' AND date < '2026-12-25'
  GROUP BY room_type_id
  HAVING MIN(total_inventory - reserved_rooms) >= :requestedRooms;
  ```
  Agar in 5 dino me se kisi **ek bhi din** `available_rooms < 1` hua, toh query zero result degi! Sub-millisecond execution with B-Tree primary index.

---

### Q3: Concurrency & Double-Booking Prevention: Do users ek sath aakhri bacha hua Deluxe room book karein toh race condition kaise rokein?
**Answer:**
* **Pessimistic Locking with Single Atomic SQL Statement (BEST):**
  ```sql
  BEGIN;
  
  -- Atomic conditional update across date range
  UPDATE room_type_inventory
  SET reserved_rooms = reserved_rooms + 1
  WHERE hotel_id = :hotelId 
    AND room_type_id = :roomTypeId
    AND date >= :checkIn AND date < :checkOut
    AND (total_inventory - reserved_rooms) >= 1;
    
  -- Check affected rows count in Java:
  -- int rowsUpdated = statement.executeUpdate();
  -- If rowsUpdated == numberOfNights -> SUCCESS!
  -- Else -> Rollback transaction, Throw "Sold Out"!
  
  COMMIT;
  ```
  Is single SQL atomic statement se dirty reads aur race conditions ka zero chance rehta hai!

---

### Q4: 15-Minute Temporary Reservation Hold: User payment details bhar raha ho tab tak room hold kaise karein?
**Answer:**
1. **Hold Creation:**
   - User jab "Book Now" click karta hai, system inventory me `reserved_rooms = reserved_rooms + 1` karta hai.
   - `reservations` table me entry banti hai with status `'HELD'` aur `expires_at = NOW() + INTERVAL '15 minutes'`.
   - Redis me key set hoti hai:
     ```bash
     SET reservation:RES-9912 "HELD" EX 900
     ```
2. **Payment Success:**
   - Payment 15 minute ke andar complete hone par status `'CONFIRMED'` ho jata hai.
3. **Auto-Release on Abandonment:**
   - Agar 15 minute me payment nahi hui, Redis TTL expire hota hai ya cleanup background cron inventory ko revert kar deta hai:
     ```sql
     UPDATE room_type_inventory SET reserved_rooms = reserved_rooms - 1
     WHERE hotel_id = :hotelId AND date >= :checkIn AND date < :checkOut;
     ```

---

### Q5: Optimistic Locking with `@Version` vs Pessimistic Locking me kab kya use karein?
**Answer:**
* **Optimistic Locking:**
  - Table me `version INT` column hota hai.
  - *Best For:* Low contention hotels (e.g. 95% regular days jahan ek room par ek sath 20 log hit nahi karte). Lock overhead nahi hota.
* **Pessimistic Locking (`FOR UPDATE`):**
  - *Best For:* High contention boutique hotels / Flash sales (New Year Eve in Goa).
  - Transactions line me lag kar execute hoti hain, retry storms se CPU waste nahi hota.

---

### Q6: Caching Room Availability: Stale Cache se overselling hone se kaise bachein?
**Answer:**
* **Two-Level Caching Architecture:**
  - **Level 1 (Search Results Cache - Redis/Elasticsearch):**
    - Hotel lists, amenities, photos, approximate pricing.
    - Cached with 5-10 minutes TTL.
    - User ko list dikhane ke liye use hota hai (High scale reads).
  - **Level 2 (Room Detail & Checkout Page - Zero Cache / Direct DB):**
    - Jab user specific hotel ka checkout page open karta hai, exact availability direct **PostgreSQL Master Inventory Table** se check hoti hai!
    - Isse 99% browse traffic cache se serve hota hai aur actual booking par 100% accurate live inventory milti hai.

---

### Q7: The Overbooking Strategy (Airlines & Enterprise Hotel Chains):
**Answer:**
* **The Business Reality:** 5% se 10% customers last minute par cancel karte hain ya no-show (aate hi nahi) hote hain. Agar 100 rooms hain aur hotel sirf 100 rooms beche, toh hotel ka occupancy rate 90% par gir jayega (Loss!).
* **Mathematical Overbooking Buffer:**
  - Historical cancellation distribution ke basis par hotel **105% capacity** tak bechta hai (100 rooms ke liye 105 bookings accept karta hai).
* **Bumped Customer Protocol (Compensation Handling):**
  - Agar rare case me 100% log aa gaye:
  - Hotel overbooked customer ko nearby sister-hotel me free upgraded suite provide karta hai + free dinner + voucher compensation deta hai.

---

### Q8: Dynamic Pricing Engine: Weekend Surges aur Seasonality kaise calculate karein?
**Answer:**
$$\text{Room Price} = \text{Base Price} \times \text{Seasonality Factor} \times \text{Occupancy Multiplier} \times \text{Lead Time Factor}$$
- **Occupancy Multiplier:** Jaise-jaise hotel 80% fill ho jata hai, bache huye 20% rooms ka price dynamically 25% badh jata hai.
- **Lead Time Factor:** Last-minute booking (today night) par price premium hota hai.

---

### Q9: Multi-Currency & International Exchange Rates:
**Answer:**
* System me base price hamesha **Hotel ki Local Currency** (e.g., INR for Indian hotel, EUR for Paris hotel) me store hoti hai.
* User agar USD me browse kar raha hai:
  - System daily Central Bank exchange rates cache se convert karke USD estimate dikhata hai.
  - Final payment settlement ke waqt exact current exchange rate lock-in hota hai to protect against currency fluctuations.

---

### Q10: Database Sharding Strategy for Global Hotel Platforms:
**Answer:**
* **Sharding Key:** `hotel_id` ya `city_id` / `country_id`.
* **Why Sharding by `hotel_id` works perfectly:**
  - Reservation transaction me check-in aur check-out dates ki saari inventory rows **same hotel** ki hoti hain!
  - Single shard ke andar relational ACID transaction execute ho sakti hai (Zero distributed 2PC cross-shard transactions needed!).
