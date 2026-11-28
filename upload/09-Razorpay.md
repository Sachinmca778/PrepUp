# 💳 System Design: Razorpay (Payment Processing, Smart Routing & Webhooks)

> **Important Concepts:** Payment Gateway Aggregator, Multi-Acquirer Dynamic Smart Routing, PCI-DSS Compliant Card Vault, Idempotency State Machine, Outbound Webhook Delivery, Financial Reconciliation.

---

## 🏛️ High-Level Architecture

```
[ Customer / Mobile SDK ]
             │
             ├── 1. POST /api/v1/orders ───────> [ Order & Checkout Service ]
             │                                              │
             ├── 2. POST /api/v1/payments (Pay) ──> [ Payment Processing Engine ]
             │                                              │
             │                                              ├──> [ Idempotency Layer (Redis) ]
             │                                              ├──> [ PCI Card Vault (Tokenization) ]
             │                                              └──> [ Smart Routing Engine ]
             │                                                         │
             │                                         ┌───────────────┼───────────────┐
             │                                         ▼               ▼               ▼
             │                                     [ Bank A ]      [ Bank B ]      [ Bank C ]
             │                                     (HDFC Acquirer) (ICICI)         (Axis)
             │
             └── 3. Async Webhook Delivery ───> [ Webhook Worker Pool ] ──> [ Merchant Server ]
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Razorpay ka high-level system architecture aur payment lifecycle kya hai?
**Answer:**
Razorpay ek **Payment Aggregator (PA)** hai jo merchants aur multiple banking networks/card networks (Visa, Mastercard, RuPay, Banks) ke beech mediator ka kaam karta hai.
* **Core Payment Lifecycle:**
  1. **Order Creation:** Merchant server creates order with amount, currency, and receipt ID.
  2. **Payment Ingestion:** Customer card/UPI/Netbanking details enter karta hai Razorpay Checkout SDK par.
  3. **Authorization & Routing:** Engine best-performing acquiring bank select karta hai aur 2FA OTP page redirect karta hai.
  4. **Capture:** Bank se payment successful hone ke baad amount capture hota hai.
  5. **Settlement:** Captured funds merchant ke virtual account se unke actual bank account me T+1 / T+2 days par settle hote hain.

---

### Q2: Multi-Acquirer Smart Routing Engine: Success rate maximize karne ke liye dynamically route kaise hota hai?
**Answer:**
Agar HDFC Gateway ka success rate 40% gir jaye, toh Razorpay automatically traffic Axis ya ICICI par divert kar deta hai without customer realizing it.
* **Smart Routing Algorithm:**
  1. **Telemetry & Real-Time Probing:**
     - Har acquiring bank ka sliding window success rate (e.g. last 100 transactions) aur P99 latency continuously track hoti hai.
  2. **Rule-Based Pre-Filters:**
     - Specific BIN routing: Agar card HDFC ka hai, toh direct HDFC On-Us gateway par bhejne se 3-5% success rate badhta hai.
     - International cards: Exclusive international gateways (e.g. Stripe, Standard Chartered).
  3. **Multi-Armed Bandit (MAB) / Reinforcement Learning:**
     - Algorithm 95% traffic best-performing gateway ko deta hai (**Exploitation**), aur 5% traffic alternative banks par test karta rehta hai (**Exploration**) to detect recovery.

---

### Q3: PCI-DSS Compliant Card Vault: Tokenization aur Card-on-File (CoF) regulations kaise implement hoti hain?
**Answer:**
PCI-DSS Level 1 compliance ke mutabik raw credit/debit card numbers (PAN), CVV, aur expiry date ko general application databases me store karna strictly prohibited hai:
* **Architecture Solution:**
  1. **Isolated Card Vault (DMZ):** Card details ek physically isolated, highly restricted micro-environment me encrypt hoti hain using AES-256 with Hardware Security Modules (HSM).
  2. **CVV Never Stored:** Transaction complete hote hi CVV memory se shred ho jata hai.
  3. **RBI Tokenization Mandate:**
     - Raw 16-digit PAN ko replace karke card networks (Visa/Mastercard) se **Token** fetch kiya jaata hai:
       `Token = f(CardNumber, MerchantID, DeviceID)`.
     - Merchant database sirf Token aur Card ka last 4 digits store karta hai (`XXXX-XXXX-XXXX-1234`).

---

### Q4: Idempotency in Payment APIs: Duplicate charges ko zero percent kaise guarantee karte hain?
**Answer:**
Network timeout hone par user ya client app baar baar "Pay" button dabata hai. Duplicate deduct hone se rokne ke liye:
* **Idempotency Key Pattern:**
  - Client har payment request me unique header bhejta hai:
    `Idempotency-Key: e8a12d3c-6234-4a57-b27a-8f85f1c99f12`.
* **State Machine & Atomic Lock in Redis:**
  ```lua
  -- Redis Lua Script
  local key = "idempotency:" .. KEYS[1]
  local existing = redis.call('GET', key)
  if existing then
      return existing -- Returns existing transaction status (PROCESSING / SUCCESS)
  else
      redis.call('SET', key, "IN_PROGRESS", "EX", 120) -- Lock for 120 seconds
      return "NEW"
  end
  ```
* Agar status `IN_PROGRESS` hai, concurrent duplicate request immediately reject ho jaati hai (`409 Conflict`).
* Jab bank transaction commit ho jata hai, key me permanent response payload store ho jata hai.

---

### Q5: Merchant Webhook Delivery: Millions of webhook events reliably deliver kaise kiye jaate hain?
**Answer:**
Jab payment success ho jati hai, merchant backend ko notify karna critical hota hai (e.g. order fulfillment ke liye).
* **Outbound Webhook Pipeline:**
  1. **Event Ingestion:** Payment service event publish karti hai Kafka topic `merchant-webhook-events` me.
  2. **HMAC Signature for Security:**
     - Razorpay payload ko sign karta hai using merchant secret:
       `X-Razorpay-Signature = HMAC-SHA256(payload, merchant_secret)`.
     - Isse merchant verify kar sakta hai ki webhook genuinely Razorpay se aaya hai.
  3. **Exponential Backoff Worker:**
     - Agar merchant server `500 Internal Error` ya timeout return karta hai:
       - Retries: 1s, 5s, 15s, 1m, 15m, 1h, 6h, 24h.
     - Final failure ke baad event Dead Letter Queue (DLQ) me jata hai, jise merchant dashboard se manually replay kar sakta hai.

---

### Q6: Refund Management & Instant Refunds: Normal vs Instant refund ka liquidity design kya hai?
**Answer:**
* **Normal Refunds (T+5 to T+7 Days):**
  - Banking clearing house cycle (NPCI / Visa batch files) se route hota hai. Gateway transaction reverse file bank ko settlement cut-off time par bhejta hai.
* **Instant Refunds (Sub-3 Seconds):**
  - Instant refund bank clearing ka wait nahi karta.
  - Razorpay IMPS / UPI transfer use karke direct customer ke bank account me paise credit karta hai from **Razorpay's Liquidity Float / Pool Account**.
  - Risk engine evaluate karta hai: Kya merchant ka escrow balance positive hai? Agar haan, instant refund trigger hota hai with a small convenience fee.

---

### Q7: Bank Gateway Downtimes & Circuit Breaker Pattern: Outages ko kaise handle karte hain?
**Answer:**
* **Circuit Breaker States:**
  - **CLOSED:** Sabhi requests normally bank gateway ko jaati hain.
  - **OPEN:** Agar bank consecutive 5xx errors ya $> 15s$ timeouts deta hai (Failure Threshold $> 50\%$ in 10s window), circuit OPEN ho jata hai.
    - Incoming requests fail-fast ho jaati hain aur smart routing instantly alternative bank gateway par failover kar deti hai.
  - **HALF-OPEN:** 30 seconds ke baad 5 test transactions bheje jaate hain. Agar wo succeed hote hain, circuit wapas CLOSED ho jata hai.

---

### Q8: Subscriptions & Recurring Mandates: RBI E-Mandate compliance kaise handle hoti hai?
**Answer:**
* **Pre-Debit Notifications:**
  - Regulatory mandate: Recurring debit hone se at least 24 hours pehle customer ko SMS/Email notification bhejna mandatory hai.
* **Mandate Execution Pipeline:**
  - Scheduled batch scheduler (Quartz / Temporal) har midnight un subscriptions ko scan karta hai jinki billing date kal hai.
  - Pre-debit notification fire hota hai with an opt-out link.
  - Exactly 24 hours baad authorization engine bank ko debit request bhejta hai. Agar amount > ₹15,000 hai, additional OTP step trigger hota hai.

---

### Q9: Real-time Fraud Detection & Risk Scoring Engine: Card Velocity Checks.
**Answer:**
* **Velocity Rules Engine (In-Memory Redis Sliding Window):**
  - *Rule 1:* Same card number se last 5 minutes me $> 3$ transactions? $\rightarrow$ Flag.
  - *Rule 2:* Ek hi IP address se 10 alag alag credit cards test ho rahe hain? (Card Testing Attack) $\rightarrow$ Block IP range.
  - *Rule 3:* Location mismatch (Card issued in India, transaction originating from high-risk proxy IP in another continent) $\rightarrow$ Trigger 3D Secure mandatory step-up challenge.

---

### Q10: Financial Reconciliation (Recon): Internal DB vs Bank Settlement MIS mismatch kaise fix hota hai?
**Answer:**
Real world me banks daily evening me ek CSV file (**MIS / Settlement File**) provide karte hain.
* **Three-Way Matching Algorithm:**
  1. `Razorpay Internal DB` (Transactions marked Success).
  2. `Bank Gateway API Logs` (Immediate response).
  3. `Bank MIS Settlement Sheet` (Actual money credited to bank account).
* **Discrepancy Resolution:**
  - **Case A (False Positive):** Gateway ne Success kaha tha, lekin Bank MIS me missing hai $\rightarrow$ Bank support dispute auto-raised.
  - **Case B (Late Capture):** Gateway timed-out tha, lekin Bank MIS me paisa deduct ho gaya $\rightarrow$ Auto-credit to customer ya auto-capture to merchant.
