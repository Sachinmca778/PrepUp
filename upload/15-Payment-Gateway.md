# 💳 System Design: Payment Gateway (Stripe / Razorpay)

> **Important Concepts:** Double-Entry Bookkeeping Ledger, Idempotency Key Pattern, Two-Step Auth & Capture, Asynchronous Webhook Engine, PCI-DSS Card Vault, Reconciliation Jobs.

---

## 🏛️ High-Level Architecture

```
[ Customer / Merchant ] ──POST /api/v1/payments (Idempotency-Key)──> [ API Gateway / TLS 1.3 ]
                                                                               │
                                                                               ▼
                                                                    [ Payment Core Service ]
                                                                               │
                                    ┌──────────────────────────────────────────┴──────────────────────────────────────────┐
                                    ▼                                                                                     ▼
                         [ Card Tokenization Vault ]                                                          [ Double-Entry Ledger DB ]
                         (PCI-DSS Compliant HSM)                                                              (Immutable Append-Only Log)
                                    │                                                                                     │
                                    ▼                                                                                     ▼
                       [ Smart Payment Router ]                                                                 [ Reconciliation Engine ]
                       (Routes to best processor)                                                               (Daily Bank Statement Sync)
                                    │
           ┌────────────────────────┼────────────────────────┐
           ▼                        ▼                        ▼
  [ Stripe / Adyen ]       [ Visa / Mastercard ]        [ HDFC / Chase ]
   (Acquiring Bank)            (Card Network)            (Issuing Bank)
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Payment Ecosystem ke 5 core entities kya hote hain aur payment lifecycle kaise kaam karti hai?
**Answer:**
1. **Merchant:** Jo product/service bech raha hai (e.g. Swiggy, Amazon).
2. **Customer / Cardholder:** Jo card ya UPI se pay kar raha hai.
3. **Payment Gateway (Hamara System - Stripe/Razorpay):** Secure checkout UI, encryption, routing aur tokenization provide karta hai.
4. **Acquiring Bank (Acquirer):** Merchant ka bank jo merchant ke behalf par transactions process karta hai.
5. **Card Network (Visa / Mastercard / RuPay):** Transaction ko Acquirer se Issuing bank tak route karta hai.
6. **Issuing Bank (Issuer):** Customer ka bank (e.g. HDFC, Chase) jo balance check karke approve/decline karta hai.

---

### Q2: Idempotency Key Pattern: Network timeout par user retry kare toh Double Debit prevent karne ka complete design kya hai?
**Answer:**
* **The Scenario:** Customer ne Pay button dabaya. Bank ne ₹1,000 deduct kar liye, lekin response aate waqt mobile network drop ho gaya. Customer ko laga payment fail hua aur usne dobara Pay daba diya.
* **Idempotency Architecture:**
```
[ Client Request ] ── (Header: Idempotency-Key: e81-9921) ──> [ Payment Service ]
                                                                      │
                                     ┌────────────────────────────────┴────────────────────────────────┐
                                     ▼ (Check Redis Cache)                                             ▼ (Check Database)
                                [ Redis NX Lock ]                                             [ Payment Records Table ]
                                Key: "idem:e81-9921"                                          WHERE idempotency_key = :key
                                     │                                                                 │
                   ┌─────────────────┴─────────────────┐                                               │
                   ▼ (Key Acquired - First Time)       ▼ (Key Exists - Duplicate!)                     │
        [ Status: 'PROCESSING' ]            [ Check Current State ] <──────────────────────────────────┘
        Proceed to Charge Bank              ├── If 'PROCESSING' ──> Return 409 Conflict ("In Progress")
                   │                        └── If 'SUCCESS'    ──> Return Cached Previous Payment Response!
                   ▼
        [ Update DB & Redis to 'SUCCESS' ]
```
Kabhi bhi duplicate debit call upstream card network ko nahi jayegi!

---

### Q3: Double-Entry Bookkeeping Ledger kya hai aur yeh hawa me paise gayab hone se kaise rokta hai?
**Answer:**
Accounting ka golden rule: **"Paisa na kabhi create hota hai, na destroy; sirf ek account se doosre account me transfer hota hai."**
* **The Law of Double Entry:**
  Har financial transaction me kam se kam do entries hoti hain: **Debit (DR)** aur **Credit (CR)**.
  $$\sum \text{Debits} = \sum \text{Credits}$$
* **Immutable Append-Only Ledger Table:**
  Ledger table me `UPDATE` ya `DELETE` chalana **Strictly Prohibited** hai! Agar galti hui toh nayi reversing entry daali jaati hai.

```sql
CREATE TABLE ledger_entries (
    entry_id BIGSERIAL PRIMARY KEY,
    transaction_id VARCHAR(64) NOT NULL,
    account_id VARCHAR(64) NOT NULL,
    amount NUMERIC(15, 2) NOT NULL,
    entry_type VARCHAR(6) NOT NULL,     -- 'DEBIT' or 'CREDIT'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Example: User A transfers ₹500 to Merchant B
-- Entry 1: User A Account is DEBITED ₹500 (-500)
-- Entry 2: Merchant B Account is CREDITED ₹500 (+500)
-- Net Balance Difference = 0!
```

---

### Q4: Two-Step Payment Flow: Authorization vs Capture me kya difference hai?
**Answer:**
* **Step 1: Authorization (Auth):**
  - Cardholder ke account me balance check karke funds ko **Hold / Reserve** kar liya jata hai (Available balance kam ho jata hai, par paisa merchant ko nahi milta).
  - Auth aamtaur par 7 days tak valid rehta hai.
  - *Example:* Uber ride start hone par ₹300 hold karta hai, ya Hotel check-in par room security deposit hold karta hai.
* **Step 2: Capture:**
  - Jab service actual complete ho jaye (Uber ride finish hui aur bill ₹240 bana), merchant **Capture API** call karta hai ₹240 ke liye, aur bacha hua ₹60 automatically customer ko release ho jata hai.
* **Step 3: Void / Refund:**
  - Agar ride cancel ho jaye, `VoidAuthorization` se hold instant release ho jata hai bina kisi settlement fee ke.

---

### Q5: Asynchronous Payment Status: Timeouts, Webhooks aur Daily Reconciliation Batch Jobs kaise handle karein?
**Answer:**
UPI ya NetBanking me user third-party bank app par chala jata hai. Gateway ko instant synchronous response nahi milta.
* **3-Pronged Status Resolution Strategy:**
  1. **Webhook Listener:** Bank gateway ko asynchronous HTTP POST webhook bhejta hai: `{"paymentId": "P101", "status": "CAPTURED"}`.
  2. **Active Polling Cron (Fallback 1):** Agar 5 minute tak webhook na aaye, background worker bank status inquiry API call karta hai (`GET /bank/v1/status?txn=P101`).
  3. **Daily End-of-Day Reconciliation (Final Truth):**
     - Har raat bank 12 baje ek **Settlement CSV File (MIS file)** bhejta hai jisme pure din ke successful transactions hote hain.
     - Automated Spring Batch / Spark job bank statement ko hamare internal DB se compare karti hai. Mismatch hone par auto-refunds trigger hote hain.

---

### Q6: PCI-DSS Compliance & Card Tokenization Vault kaise architect karein?
**Answer:**
PCI-DSS (Payment Card Industry Data Security Standard) rule hai: **Aapka regular backend server aur database kabhi bhi raw 16-digit Card Number (PAN) ya CVV store nahi kar sakta!**
* **The Tokenization Vault Architecture:**
```
[ Customer Browser ] ──> Card details directly sent to [ Isolated Token Vault ]
                                                                 │
                                                                 ├── 1. Store encrypted PAN with AES-256 in HSM
                                                                 ▼
                                                  [ Generate Random Token ]
                                                  "tok_visa_4921_xxxx"
                                                                 │
[ Your Backend Microservices ] <─────────────────────────────────┘
(Only sees and stores safe token "tok_visa_4921_xxxx", ZERO raw card liability!)
```

---

### Q7: Reliable Webhook Delivery Engine (Merchants ko events deliver karna) kaise banayein?
**Answer:**
Merchants (e.g. Swiggy) ko batana ki payment success ho gayi:
1. **Guaranteed Delivery via Kafka:**
   - Event `payment-events` topic me push hota hai.
   - Webhook worker merchant ke endpoint par HTTP POST call karta hai.
2. **Security & Integrity (HMAC Signature):**
   - Payload ke sath header bhejte hain: `X-Signature: HMAC-SHA256(payload, merchant_secret)`.
   - Merchant verify karta hai ki webhook sach me Stripe se aaya hai aur beech me tamper nahi hua.
3. **Exponential Backoff Retries:**
   - Agar merchant server 500 error ya timeout de:
   - Worker retry schedule karta hai: 15s, 1m, 5m, 1h, 6h, 24h.
   - 24 ghante tak fail hone par alert dashboard me mark hota hai.

---

### Q8: Digital Wallet Concurrency: User Wallet balance negative hone se kaise bachayein?
**Answer:**
Agar user ke wallet me ₹500 hain, aur user do alag phones se ek hi millisecond me do ₹400 ke payments trigger kare:
* **Database Row Lock (Pessimistic - Best for Wallets):**
  ```sql
  BEGIN;
  SELECT balance FROM user_wallets WHERE user_id = :uid FOR UPDATE;
  -- Row locked! Second thread waits.
  IF balance >= 400 THEN
      UPDATE user_wallets SET balance = balance - 400 WHERE user_id = :uid;
      COMMIT;
  ELSE
      ROLLBACK; -- Insufficient funds!
  END IF;
  ```
* **Database Check Constraint:**
  Table level par hard constraint lagayein: `ALTER TABLE user_wallets ADD CONSTRAINT chk_balance_positive CHECK (balance >= 0);`
  Agar concurrency leak ho bhi jaye, DB error throw kar dega aur balance kabhi negative nahi hoga!

---

### Q9: Smart Payment Routing Engine: Success Rate aur Fees ke basis par Processor kaise pick karein?
**Answer:**
Stripe, Adyen, Razorpay aur Cybersource multiple acquiring processors available hote hain.
* **Routing Decision Factors:**
  1. **Issuer Affinity:** HDFC card hai toh HDFC Direct payment gateway par route karo (Higher success rate, lower fees).
  2. **Real-time Health Monitoring:** Agar pichhle 5 minute me Adyen ka success rate 95% se gir kar 40% ho gaya (Bank outage), circuit breaker Adyen ko bypass karke Stripe par traffic divert kar deta hai.
  3. **Cost Optimization:** Low-fee processor ko preference do agar dono healthy hon.

---

### Q10: Real-time Fraud Detection Pipeline kaise operate karti hai?
**Answer:**
Payment authorize hone se pehle < 100ms ke andar fraud checks pass hone chahiye:
1. **Velocity Rules (In-Memory Redis Check):**
   - *Rule:* Ek hi card number se pichhle 2 minute me 3 se zyada transactions? $\rightarrow$ **Block!**
   - *Rule:* 5 alag-alag IP addresses se same user account par checkout attempt? $\rightarrow$ **Trigger OTP / 3D-Secure!**
2. **Geo-Location Anomaly:**
   - 10 minute pehle card Delhi me swipe hua, aur abhi card US me swipe hua $\rightarrow$ Physical impossible travel velocity $\rightarrow$ **Decline!**
3. **Machine Learning Risk Score (Radar / Sift):**
   - Risk score `0 to 100`. Score > 85 par direct transaction decline; score between 60-85 par Mandatory 3D-Secure OTP challenge enforce hota hai.
