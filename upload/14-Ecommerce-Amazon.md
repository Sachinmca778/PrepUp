# 🛒 System Design: E-Commerce Platform (Amazon / Flipkart)

> **Important Concepts:** Microservices Architecture, Flash Sale Inventory Concurrency, Distributed Saga Pattern, Shopping Cart Session Merge, Idempotent Checkout.

---

## 🏛️ High-Level Architecture

```
[ Customer / Web / App ] ──> [ API Gateway ]
                                   │
         ┌─────────────────────────┼─────────────────────────┬─────────────────────────┐
         ▼                         ▼                         ▼                         ▼
[ Product Catalog Service ]  [ Cart Service ]       [ Order Service ]       [ Inventory Service ]
(Elasticsearch + Postgres)   (Redis + DynamoDB)     (Postgres / Saga)       (Redis Lua + Postgres)
         │                         │                         │                         │
         └─────────────────────────┼─────────────────────────┼─────────────────────────┘
                                   │                         │
                                   ▼                         ▼
                           [ Kafka Event Bus ] ───> [ Payment Gateway ]
                           (Topic: order-events)    (Stripe / Razorpay)
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: E-Commerce platform ka Microservices Domain Decomposition kaise hota hai?
**Answer:**
Enterprise e-commerce platform monolithic architecture me scale nahi ho sakta. Core bounded contexts:
1. **Product Catalog Service:** Read-heavy. Product details, images, reviews. Backed by PostgreSQL + Elasticsearch for fast text search.
2. **Cart Service:** Ultra-low latency temporary storage. Backed by Redis with TTL + DynamoDB for persistence.
3. **Inventory Service:** High-contention transactional service. Stock reservation, warehouse allocation.
4. **Order Service:** Central orchestrator for order lifecycles (`CREATED`, `PAID`, `CANCELLED`).
5. **Payment Service:** External gateway integrations with strict idempotency and double-entry ledger.
6. **Fulfillment / Shipping Service:** Courier tracking, dispatch manifests.

---

### Q2: Flash Sale me "Overselling Problem" kaise solve karein (Pessimistic vs Optimistic vs Redis Lua)?
**Answer:**
* **Problem:** iPhone flash sale me 100 phones bache hain, aur 10,000 log ek hi second me checkout dabate hain. Agar concurrency control nahi kiya, toh 500 orders place ho jayenge (**Overselling Nightmare!**).

* **Comparison of 3 Approaches:**
  1. **Pessimistic Locking (`SELECT FOR UPDATE` in SQL):**
     - DB row par exclusive lock lagata hai.
     - *Cons:* 10,000 concurrent threads DB connection pool exhaust kar denge $\rightarrow$ High latency, timeout errors.
  2. **Optimistic Locking (`@Version` in JPA):**
     - Row update tabhi hoti hai jab version match kare:
       `UPDATE inventory SET stock = stock - 1, version = version + 1 WHERE id = :id AND version = :oldVersion;`
     - *Cons:* 10,000 requests me se sirf 1 jeetega, 9,999 transactions fail hokar retry karengi $\rightarrow$ Heavy CPU waste!
  3. **Atomic Redis Lua Script (Production Standard):**
     - Stock ko Redis me rakhein: `SET product:iphone:stock 100`.
     - Redis single-threaded in-memory execution deta hai:
     ```lua
     local stock = tonumber(redis.call('get', KEYS[1]))
     if stock and stock >= tonumber(ARGV[1]) then
         redis.call('decrby', KEYS[1], ARGV[1])
         return 1 -- RESERVED SUCCESS
     else
         return 0 -- OUT OF STOCK
     end
     ```
     - 50,000 requests/sec execute hoti hain without touching relational database!

---

### Q3: Order placement me Distributed Transactions kaise handle karein (2PC vs Saga Pattern)?
**Answer:**
* **Why 2PC Fails:** Microservices me Two-Phase Commit databases ko lock karta hai, network failure par blocking ho jati hai, aur availability (CAP theorem) sacrifice ho jati hai.
* **The Saga Pattern (Compensating Transactions):**
  - Sequence of local transactions:
```
[ Step 1: Order Service ] ──> Create Order (PENDING)
                                      │
                                      ▼
[ Step 2: Inventory Service ] ─> Reserve Stock (Success)
                                      │
                                      ▼
[ Step 3: Payment Service ] ───> Charge Card (FAILED! Card Declined)
                                      │
                                      ▼
       [ COMPENSATING ROLLBACK TRANSACTIONS TRIGGERED ]
       ├── 1. Inventory Service ──> Release Reserved Stock (+1)
       └── 2. Order Service ──────> Update Order Status to FAILED
```
* **Orchestration vs Choreography:**
  - *Choreography:* Kafka events ke zariye services react karti hain.
  - *Orchestration (Recommended):* Central Orchestrator (Temporal / Camunda / AWS Step Functions) state machine drive karta hai with clear audit logs.

---

### Q4: Shopping Cart Service: Anonymous User Cart ko Logged-in Cart ke sath kaise merge karein?
**Answer:**
1. **Guest User Cart:**
   - User bina login kiye browse karta hai $\rightarrow$ Frontend local storage ya cookie me `guest_cart_id` bhejta hai.
   - Backend Redis me store karta hai: `cart:guest_abc123` with 7 days TTL.
2. **Login / Checkout Event (Cart Merge):**
   - Jaise hi user login karta hai, Cart Service ko `MergeCart(guestCartId, userId)` request aati hai.
   - Redis Transaction / Pipeline:
     - Guest cart items aur existing user cart items ko fetch karo.
     - Quantities merge karo (Duplicates combine ho jaate hain).
     - New cart ko `cart:user_9921` me save karo aur guest cart delete kar do.

---

### Q5: Product Catalog Search: Million products par fast Faceted Search (Filters) kaise implement karein?
**Answer:**
* **Elasticsearch / OpenSearch Inverted Index:**
  - PostgreSQL primary system of record hai. Jab product update hota hai, **Debezium CDC (Change Data Capture)** ya Kafka event se change Elasticsearch me sync hota hai.
* **Faceted Search Indexing:**
  ```json
  {
    "productId": "PROD-1092",
    "title": "Nike Air Zoom Pegasus 40",
    "category": "Shoes",
    "brand": "Nike",
    "price": 11999.00,
    "rating": 4.5,
    "attributes": {
      "size": ["8", "9", "10"],
      "color": ["Black", "White"]
    }
  }
  ```
* Elasticsearch aggregation queries se 1 millisecond me dynamic price ranges, brand counts aur size facets calculate ho jaate hain.

---

### Q6: Order State Machine: Inconsistent status transitions ko kaise enforce karein?
**Answer:**
Order transitions ko hardcode `if-else` se handle karne ke bajaye **Finite State Machine (FSM)** use karein:
* **Valid State Transitions:**
  - `CREATED` $\rightarrow$ `PAYMENT_PENDING` $\rightarrow$ `PAID` $\rightarrow$ `PROCESSING` $\rightarrow$ `SHIPPED` $\rightarrow$ `DELIVERED`
  - `CREATED` $\rightarrow$ `CANCELLED`
  - `PAYMENT_PENDING` $\rightarrow$ `PAYMENT_FAILED`
* **Invalid Transitions Blocked:**
  - Agar shipping provider se webhook late aaye aur order already `CANCELLED` ho, toh `SHIPPED` update reject ho jayega!
  - Implementation: Spring Statemachine ya lightweight Java Enum State Pattern.

---

### Q7: Double-Click Checkout Prevention: Client Idempotency Key Pattern kaise implement karein?
**Answer:**
* **Scenario:** User checkout button par do baar click kar deta hai ya network timeout par page refresh karta hai.
* **Architecture:**
  1. Frontend checkout page open hote hi unique UUID generate karta hai:
     `Idempotency-Key: e8a91-492a-8812`.
  2. Order Service request receive karte hi Redis me check karti hai:
     ```bash
     SET idempotency:e8a91-492a-8812 "IN_PROGRESS" NX EX 120
     ```
  3. Agar key pehle se exist karti hai:
     - Agar status `"IN_PROGRESS"` hai: 409 Conflict return karo: *"Order placement in progress, please wait"*.
     - Agar status `"COMPLETED"` hai: Cached previous order response return kar do without re-charging card!

---

### Q8: Pricing & Promotion Engine: Dynamic coupons aur volume discounts scale par kaise calculate karein?
**Answer:**
* **Rules Engine (Drools / Custom JSON Expression Tree):**
  - Rules: *"Buy 2 Get 1 Free"*, *"10% off with HDFC Card above ₹5000"*, *"VIP Member 5% cashback"*.
* **Isolation from Cart Service:**
  - Pricing logic cart me hardcode nahi hoti. Cart Service `POST /api/pricing/calculate` call karti hai with items, user tier aur applied coupons.
  - Calculation stateless hoti hai, jisse pricing engine independently horizontally scale hota hai.

---

### Q9: Order Database Sharding Strategy: `user_id` vs `order_id` me se kis par shard karein?
**Answer:**
* **Sharding by `user_id` (Amazon Standard):**
  - **Pros:** User jab apna "My Orders" page kholta hai, saare orders ek hi physical DB shard me mil jaate hain (Fast single-shard query).
  - **Cons:** Agar merchant/seller ko order ID se search karna ho (`order_id = 'ORD-99'`), toh system ko saare shards me broadcast (scatter-gather) query karni padegi.
* **Secondary Lookup Index Service:**
  - Global Key-Value store (DynamoDB / Redis) maintain karta hai mapping:
    `ORD-99 -> user_id_101`.
  - Seller query `order_id` se pehle lookup service se `user_id` fetch karti hai, fir direct target user shard ko hit karti hai!

---

### Q10: Amazon Prime Day / Diwali Sale Peak Concurrency: Traffic spike ko absorb karne ke liye Queue-based Checkout Buffer kaise kaam karta hai?
**Answer:**
Agar normal traffic 5,000 QPS hai aur sale start hote hi 200,000 QPS ka spike aa jaye, toh database collapse ho jayega.
* **Virtual Waiting Room & Queue-Buffered Checkout:**
```
[ 200,000 Users Hit Checkout ]
              │
              ▼
    [ Cloudflare / CDN Waiting Room ] ──> (Throttles entrance to 50,000 QPS)
              │
              ▼
    [ API Gateway (Token Bucket) ]
              │
              ▼
    [ Kafka Topic: 'checkout-requests' ] ──> (Acts as massive shock absorber!)
              │
              ▼
    [ Worker Fleet (Paced at 10,000 QPS) ]
    (Consumes safely within DB capacity limits)
              │
              ▼
    [ PostgreSQL Sharded Cluster ]
```
User ko screen par dikhta hai: *"Your order is being processed, position in queue: 452"*, aur background me system bina crash huye smoothly orders process karta hai!
