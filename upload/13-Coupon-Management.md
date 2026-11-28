# 🎟️ System Design: Coupon Management (Distributed Locking, Limits & Rule Engine)

> **Important Concepts:** Distributed Locking on Redemption, Coupon Usage Caps (Per-User / Global), Flexible Promo Rule Engine, Two-Phase Claim (Reserve vs Burn), Fraud & Multi-Account Abuse Prevention.

---

## 🏛️ High-Level Architecture

```
[ Customer Cart / Checkout ]
              │
              ├── 1. POST /api/v1/coupons/apply ──> [ Coupon Application Engine ]
              │                                              │
              │                                              ├──> [ Rule Validator Engine ]
              │                                              │    (Cart Value, Categories, Bank)
              │                                              └──> [ Usage Cap Checker (Redis) ]
              │                                                   (Per-User & Global Quota)
              │
              ├── 2. Reserve Coupon on Checkout ──> [ Distributed Lock (Redis Redlock) ]
              │                                              │
              │                                              └──> Temporary Hold Token (10m TTL)
              │
              └── 3. Payment Confirmation ────────> [ Coupon Burn Worker ]
                                                             │
                                                             └──> Mark Burned in SQL Ledger
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Coupon Management System ka high-level architecture aur core entities kya hoti hain?
**Answer:**
* **Core Entities:**
  1. **Coupon Campaign:** Campaign Name, Start/End Date, Total Budget, Global Claim Limit.
  2. **Coupon Code:** Alphanumeric code (e.g. `DIWALI500`, `WELCOME50`), Discount Type (Percentage vs Flat Amount), Max Discount Cap.
  3. **Eligibility Rules:** Min cart value, whitelist/blacklist categories, eligible payment methods (e.g. HDFC Credit Cards only).
  4. **Usage Ledger:** Immutable redemption audit table tracking `(user_id, coupon_id, order_id, redeemed_at)`.
* **Key Challenges:** High concurrency race conditions (global limit oversubscription), abuse by multiple fake accounts, and abandoned cart rollbacks.

---

### Q2: Race Condition in Redemption: Limited coupons (e.g. First 1,000 users get ₹500 off) ko accurately kaise handle karte hain?
**Answer:**
Agar 10,000 users ek sath midnight par coupon apply karte hain:
* **The Oversubscription Bug:** Database check `SELECT count(*) FROM coupon_usage WHERE coupon_id = 'X'` run hone se pehle hi 2,000 orders pass ho sakte hain.
* **Redis Atomic Token Bucket Implementation:**
  ```lua
  -- KEYS[1]: coupon:global_count:DIWALI500
  -- ARGV[1]: max_limit (1000)
  local current = redis.call('GET', KEYS[1])
  if current and tonumber(current) >= tonumber(ARGV[1]) then
      return 0 -- Limit Reached
  else
      redis.call('INCR', KEYS[1])
      return 1 -- Allowed to Claim
  end
  ```
  - Global claim counter Redis RAM me atomic sub-millisecond evaluate hota hai, guaranteeing exactly 1,000 successful claims.

---

### Q3: User-Level Usage Caps: "Valid 1 Time Per User" rule ko scale par kaise enforce karte hain?
**Answer:**
* **Redis Set with User IDs:**
  - Key: `coupon:redeemed_users:DIWALI500`.
  - Lua Script with `SADD`:
    ```lua
    local is_new = redis.call('SADD', KEYS[1], ARGV[1])
    if is_new == 1 then
        return 1 -- First time claim granted
    else
        return 0 -- Already used by this user!
    end
    ```
  - `SADD` returns `0` agar user ID set me pehle se present ho. Single atomic operation eliminates race conditions between multiple parallel requests from the same user.

---

### Q4: Flexible Promo Rule Engine: Complex validation conditions kaise evaluate hoti hain?
**Answer:**
Rules dynamically change hoti rehti hain: *"Get 20% off up to ₹200 on Groceries, Min Cart ₹1,000, Valid only on ICICI Netbanking, Not applicable on Baby Food"*.
* **Architecture (Abstract Syntax Tree - AST / Rule Engine):**
  - Rules ko JSON / DSL (Domain Specific Language) format me store kiya jaata hai:
  ```json
  {
    "and": [
      { ">=": [{ "var": "cart.total_amount" }, 1000] },
      { "in": ["GROCERY", { "var": "cart.categories" }] },
      { "not_in": ["BABY_FOOD", { "var": "cart.excluded_items" }] },
      { "==": [{ "var": "payment.method" }, "ICICI_NETBANKING"] }
    ]
  }
  ```
  - Engine in-memory JSON logic evaluator (e.g. JsonLogic in Java/Node) se rules evaluate karta hai in < 1ms without recompiling code.

---

### Q5: Two-Phase Coupon Lifecycle: Reserve vs Burn vs Release pattern kya hai?
**Answer:**
User ne coupon apply kiya, discount screen par dikha, lekin usne payment complete nahi ki. Kya coupon consumed mana jayega?
```
1. Cart Apply      ──> RESERVE Coupon (Hold Token created in Redis with 10m TTL)
2. Payment Success ──> BURN Coupon (Committed permanently to Relational DB Ledger)
3. Payment Failed  ──> RELEASE Coupon (Hold Token deleted, quota refunded immediately)
```
* **Failure Handling:**
  - Agar user checkout page close kar deta hai, 10-minute Redis TTL expire hone par hold token automatically drop ho jata hai, aur coupon quota wapas restore ho jata hai without any manual database cleanup.

---

### Q6: Multi-Coupon Stacking & Conflict Resolution:
**Answer:**
Kya customer Store Discount + Bank Coupon + Free Shipping coupon ek sath apply kar sakta hai?
* **Stacking Policy Engine:**
  - Har coupon ke metadata me `stackable: true/false` aur `priority_group` hota hai (e.g., `GROUP_BANK`, `GROUP_STORE`, `GROUP_SHIPPING`).
  - **Rule:** Ek group me se maximum 1 coupon allow hota hai:
    `Allowed = Max(1 Bank Promo) + Max(1 Store Promo) + Max(1 Shipping Promo)`.
  - Non-stackable coupon apply karne par system user ko prompt deta hai: *"Applying this will remove your previous coupon. Proceed?"*.

---

### Q7: Fraud Detection: Multiple fake accounts banakar referral coupons abuse karne walo ko kaise rokte hain?
**Answer:**
Frauds aksar temporary phone numbers ya emulators se 100 naye accounts banakar "First Order Free" promo loot te hain (**Sybil Attack**):
* **Risk Engine Checks:**
  1. **Device Fingerprinting:** Device ID, Canvas Hash, IMEI, OS build number tracking. Agar 1 single phone se 5 accounts use ho rahe hain $\rightarrow$ Block coupon.
  2. **Payment Card & VPA Hashing:** Alag user accounts me same credit card ya same UPI handle use ho raha hai $\rightarrow$ Block coupon.
  3. **Address Normalization:** Machine learning address parser detect karta hai ki `"Flat 402, Sunshine Apts"` aur `"Flat No. 402, Sunshine Apartments"` same household hain.

---

### Q8: Bulk Unique Voucher Generation: Millions of single-use codes efficiently kaise generate aur store hote hain?
**Answer:**
Brand campaigns (e.g. Google Pay Scratch Card partners) ke liye 50 Million unique voucher codes chahiye hote hain:
* **Generation Algorithm:**
  - Feistel Cipher / Format-Preserving Encryption (FPE) over sequential integers:
    `VoucherCode = FPE_Encrypt(sequence_counter, encryption_key)`.
  - *Benefits:* Alphanumeric codes unique hote hain, zero collision testing required, aur sequence predict nahi kiya ja sakta.
* **Storage:** Codes Cassandra / PostgreSQL me store hote hain with status (`AVAILABLE`, `CLAIMED`, `EXPIRED`).

---

### Q9: Partner Promo Codes: External API integrations (e.g. Swiggy x Cred voucher):
**Answer:**
* **Mutual JWT / Signed Verification:**
  - Cred Swiggy ke API ko hit karke pre-generated voucher pool claim karta hai.
  - Rate limiting & HMAC signature ensure karti hai ki partner endpoints abuse na hon.

---

### Q10: Coupon Analytics & Marketing Attribution:
**Answer:**
* **Attribution Pipeline:**
  - Order success event Kafka topic `order-attributed-events` me jata hai with `coupon_code` and `discount_amount`.
  - ClickHouse / Snowflake OLAP warehouse me ingest hota hai to calculate:
    - **Customer Acquisition Cost (CAC) reduction**.
    - **Burn Rate:** Budget spent vs remaining campaign budget in real-time.
