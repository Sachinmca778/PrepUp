# 📦 System Design: Amazon Inventory (Stock States, Oversell Prevention & FC Allocation)

> **Important Concepts:** 3-State Stock Model (Physical, Reserved, Available), Flash Sale Oversell Prevention, Redis Lua Atomic Reservation, 15-Minute Reservation TTL, Fulfillment Center (FC) Allocation, Kafka Inventory Sync.

---

## 🏛️ High-Level Architecture

```
[ Customer Checkout Flow ]
             │
             ├── 1. Reserve Stock ───────────> [ Inventory Allocation Service ]
             │                                              │
             │                                              ├──> [ Redis Inventory Cache ]
             │                                              │    (Atomic Lua Script Decrement)
             │                                              └──> [ Delayed Kafka Topic (15m TTL) ]
             │
             ├── 2. Payment Success ─────────> [ Stock Commit Service ]
             │                                              │
             │                                              └──> Mark Stock 'COMMITTED' in DB
             │
             └── 3. Payment Failed / Expired ─> [ Stock Release Worker ]
                                                            │
                                                            └──> Atomic Increment back to Redis & DB
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Amazon Inventory management ka 3-State Stock Model kya hai?
**Answer:**
Inventory ko simple integer count rakhne se e-commerce fail ho jata hai. Amazon 3 distinct stock states maintain karta hai:
1. **Physical Stock ($S_{\text{physical}}$):** Warehouse me physically shelves/bins par rakha actual item count.
2. **Reserved Stock ($S_{\text{reserved}}$):** Jo items customers ke active checkout/cart reservation me hain ya jin par payment in-progress hai.
3. **Available Stock ($S_{\text{available}}$):** Jo naye customers purchase kar sakte hain:
   $$S_{\text{available}} = S_{\text{physical}} - S_{\text{reserved}}$$
* **Core Rule:** Customer sirf tab tak order place kar sakta hai jab tak $S_{\text{available}} > 0$. Physical stock tab tak decrement nahi hota jab tak warehouse worker item ko pack karke dispatch na kare.

---

### Q2: Flash Sale / Lightning Deals: 100 iPhone stock par 100,000 concurrent checkouts me overselling kaise prevent hoti hai?
**Answer:**
RDBMS database row updates (`UPDATE inventory SET stock = stock - 1`) peak concurrency par lock contention aur deadlocks se crash ho jate hain.
* **In-Memory Redis Atomic Lua Script:**
  - Redis single-threaded execution guarantees karta hai ki script race-condition-free chalegi:
  ```lua
  -- Keys: [1] inventory_key (e.g. stock:item_iphone15)
  -- Args: [1] requested_qty (e.g. 1)
  local current_stock = tonumber(redis.call('GET', KEYS[1]) or "0")
  local requested = tonumber(ARGV[1])

  if current_stock >= requested then
      redis.call('DECRBY', KEYS[1], requested)
      return 1 -- SUCCESS: Stock Reserved
  else
      return 0 -- FAILED: Out of Stock
  end
  ```
* **Performance:** Single Redis instance 80,000+ atomic reservations per second execute kar sakta hai with sub-millisecond response time.

---

### Q3: Multi-Warehouse Fulfillment Center (FC) Bin Allocation kaise kaam karta hai?
**Answer:**
Ek country me Amazon ke 50+ Fulfillment Centers (Warehouses) hote hain:
* **Allocation Pipeline:**
  1. **Geographical Distance (Pin Code Routing):** Customer delivery pincode se nearest FCs identify kiye jaate hain (e.g. Delhi customer $\rightarrow$ Manesar FC).
  2. **Multi-Item Consolidation:** Agar cart me 3 items hain, system preference deta hai us FC ko jahan teeno items available hon to avoid split shipments (Delivery cost optimization).
  3. **Stock Balancing:** Agar nearest FC me stock critically low hai, system regional mother-hub FC se item allocate karta hai.

---

### Q4: 15-Minute Temporary Stock Reservation & TTL Expiration kaise kaam karta hai?
**Answer:**
User cart me item add karke payment page par chala gaya, lekin usne browser band kar diya. Kya wo stock hamesha lock rahega?
* **Two-Phase Commit with Delayed Queue:**
  1. Jab stock reserve hota hai, reservation record banta hai: `{ reservation_id, sku_id, qty, expires_at = NOW() + 15m }`.
  2. **Delayed Kafka / RabbitMQ Dead Letter Exchange:**
     - Ek delayed message publish hota hai with 15-minute TTL.
  3. **Release Worker:**
     - 15 minutes baad worker message consume karta hai aur database check karta hai: "Kya order PAID status me convert hua?".
     - Agar status abhi bhi `PENDING` hai, worker reservation cancel karta hai aur Redis + DB me stock increment kar deta hai:
       `INCRBY stock:item_iphone15 1`.

---

### Q5: Distributed Locking: Inventory reservation me Redlock vs DB Row Locking ke trade-offs kya hain?
**Answer:**
* **Database Row Locking (`FOR UPDATE`):**
  - *Pros:* Strongest ACID consistency, zero drift with primary database.
  - *Cons:* Extremely slow at high concurrency, blocks DB connection pool.
* **Redlock (Distributed Redis Lock):**
  - *Pros:* High throughput, distributed consensus across multi-node Redis clusters.
  - *Cons:* Clock drift aur GC pause edge cases me lock safety violate ho sakti hai.
* **Amazon's Best Practice:** Hot items ke liye **Redis Atomic Lua Scripts** (decrement directly in cache) use karte hain, aur background Kafka workers primary DB ko asynchronously sync karte hain.

---

### Q6: Warehouse Inbound Receiving & Barcode Placement pipeline:
**Answer:**
Supplier se jab 10,000 units warehouse gate par aati hain:
1. **Inbound Scan:** Barcode scan hote hi SKU identify hota hai.
2. **Chaotic Storage Algorithm:** Amazon items ko category-wise store nahi karta (books with books). Wo items ko kisi bhi empty bin me place kar deta hai:
   `Bin_ID_A39 -> (SKU_123, SKU_999, SKU_444)`.
3. System database me map kar leta hai exact bin location. Picker robot ya worker ko shortest walking path route generate hota hai to retrieve the item.

---

### Q7: Backorders & "Notify Me When Available" System:
**Answer:**
* **Backorders:** System customer ko purchase allow karta hai even if stock = 0, provided supplier se shipment transit me ho with verified ETA.
* **Notification Queue at Scale:**
  - Item restock hote hi thousands of users ko email/SMS bhejna hota hai.
  - Users Redis Set me stored hote hain: `restock_subscribers:sku_101`.
  - Batching worker batch me subscribers ko pull karta hai aur throttled push notifications bhejta hai to prevent instant flash crash of the restocked inventory.

---

### Q8: Returns & Refurbished / Resellable Stock State Machine:
**Answer:**
Customer jab item return karta hai:
```
[ Return Initiated ] ──> [ Physical Item Received at FC ]
                                     │
                                     ▼
                            [ Quality Inspection ]
                                     │
                    ┌────────────────┴────────────────┐
                    ▼                                 ▼
             [ Mint Condition ]             [ Damaged / Opened ]
                    │                                 │
                    ▼                                 ▼
         [ Restocked to Available ]        [ Sent to Amazon Warehouse Deals /
                                             Liquidated at Discount ]
```

---

### Q9: Cross-Docking aur Inter-Warehouse Transit Tracking:
**Answer:**
Kuch items warehouse storage shelves me gaye bina direct incoming truck se outgoing customer delivery van me transfer ho jaate hain (**Cross-Docking**):
* **Transit Inventory State:**
  - Stock marked as `IN_TRANSIT`.
  - Central inventory service real-time GPS telemetry se transit stock ko track karti hai aur estimated customer arrival date calculate karti hai.

---

### Q10: Inventory Audits & Physical Cycle Counting:
**Answer:**
Physical items theft (shrinkage), damage, ya misplacement ki wajah se DB count aur shelf count me mismatch ho sakta hai:
* **Continuous Cycle Counting:**
  - Amazon saare warehouses ko ek sath audit nahi karta.
  - Algorithmic scheduler har din 2-3% bins ko randomly pick karta hai for physical human verification.
  - Agar discrepancy milti hai, automated adjustment ledger entry pass hoti hai: `WRITE_OFF_SHRINKAGE` with supervisor approval.
