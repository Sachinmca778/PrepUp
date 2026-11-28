# 👛 System Design: Paytm Wallet (Stored-Value, Double-Entry Ledger & Soundbox)

> **Important Concepts:** Stored-Value Digital Wallet, Double-Entry Bookkeeping Ledger, Concurrency Row Locks, P2P Money Transfers, Merchant Soundbox Broadcast, Daily Settlement & Reconciliation.

---

## 🏛️ High-Level Architecture

```
[ Customer / Merchant App ]
             │
             ├── 1. Pay via QR Code ─────────> [ Wallet Transaction Gateway ]
             │                                              │
             │                                              ├──> [ Balance Cache (Redis) ]
             │                                              └──> [ Core Ledger Service ]
             │                                                         │
             │                                                         ├──> DB Row Lock (SELECT FOR UPDATE)
             │                                                         └──> Post Balanced Debit & Credit
             │
             ├── 2. Top-Up Wallet (PG) ──────> [ Payment Ingestion Callback ]
             │                                              │
             │                                              └──> Credit User Wallet + Debit Escrow
             │
             └── 3. Soundbox Live Audio ─────> [ MQTT / WebSocket Broker ] ──> [ Physical Soundbox Device ]
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Paytm Wallet ka high-level system architecture aur core entities kya hoti hain?
**Answer:**
Paytm Wallet ek **Prepaid Payment Instrument (PPI)** hai jahan user pehle se paisa load karke rakhta hai:
* **Core Entities:**
  1. **Wallet Account:** User ID, Account Number, Status (ACTIVE/FROZEN), KYC Tier.
  2. **Double-Entry Ledger:** Immutable journal entries containing balanced debit and credit transactions.
  3. **Escrow Pool Account:** Partner bank (e.g. Axis Bank, Yes Bank) ke paas physically rakha hua customer balance.
  4. **Soundbox / POS IoT Gateway:** Real-time audio alerts for merchants.
* **Key Architecture Rule:** Wallet balance database me kabhi bhi ek editable single column (`balance = balance - 100`) ki tarah store nahi hota! It is strictly derived from ledger entries.

---

### Q2: Double-Entry Bookkeeping: Wallet system me single balance column anti-pattern kyun hai?
**Answer:**
Single column update (`UPDATE accounts SET balance = balance - 50`) failure ke waqt money auditability destroy kar deta hai. Paise kahan gaye aur kahan se aaye, iska koi mathematical proof nahi rehta.
* **Double-Entry Principles:**
  - Har financial event ke kam se kam 2 sides hote hain: **Debit** aur **Credit**.
  - **Fundamental Equation:**
    $$\sum \text{Debits} = \sum \text{Credits}$$
* **Example (User A pays ₹500 to Merchant B):**
  1. Entry 1: `DEBIT User_A_Wallet ₹500` (User asset decreases).
  2. Entry 2: `CREDIT Merchant_B_Wallet ₹500` (Merchant asset increases).
  - Sum of transaction $= +500 - 500 = 0$.
  - Koi bhi missing penny instant audit mismatch trigger kar deti hai!

---

### Q3: Concurrency Control in Wallet Balances: High-frequency race conditions ko kaise prevent karte hain?
**Answer:**
User A ke wallet me ₹1,000 hain. Agar user do alag phones ya simultaneous tabs se ₹800 ke do transactions ek hi millisecond me fire kare:
* **Negative Balance Vulnerability:** Dono threads check karenge `1000 >= 800` (True), aur wallet se ₹1600 nikal jayenge.
* **Solutions Compared:**
  1. **Pessimistic Row Locking (`SELECT FOR UPDATE`):**
     ```sql
     BEGIN TRANSACTION;
     SELECT balance FROM wallet_accounts WHERE user_id = 101 FOR UPDATE;
     -- Row is locked; concurrent queries wait in line
     IF balance >= 800 THEN
         INSERT INTO ledger_entries ...;
         UPDATE wallet_accounts SET balance = balance - 800 WHERE user_id = 101;
     END IF;
     COMMIT;
     ```
  2. **Optimistic Locking with Versioning:**
     `UPDATE wallet_accounts SET balance = balance - 800, version = version + 1 WHERE user_id = 101 AND version = 5;`
     - Agar version match nahi karta, retry loop trigger hota hai.
  3. **Production Standard:** Wallets me **Pessimistic Row Locking** with strict sub-second query timeouts use hota hai taaki absolute consistency guarantee ho sake.

---

### Q4: Adding Money to Wallet (Top-Up): PG callback and asynchronous credit guarantees.
**Answer:**
Jab user Netbanking / Debit card se ₹2,000 wallet me load karta hai:
* **Asynchronous Webhook Callback:**
  - User ka browser disconnect ho sakta hai, isliye credit client redirect par depend nahi karta.
  - PG webhook callback handler idempotency check karta hai:
    - Kya ye `payment_id` pehle process ho chuka hai?
  - Ledger Transaction:
    - `DEBIT PG_Clearing_Account ₹2000`
    - `CREDIT User_Wallet_Account ₹2000`
  - Balance update hone ke baad user ke app ko silent push notification chali jaati hai to refresh UI.

---

### Q5: Peer-to-Peer (P2P) Wallet Transfer: Deadlocks ko kaise avoid karte hain?
**Answer:**
Jab User A transfer karta hai User B ko, aur simultaneously User B transfer karta hai User A ko:
- Thread 1 locks User A, tries to lock User B.
- Thread 2 locks User B, tries to lock User A.
- **Result:** Classic Database Deadlock!
* **Deterministic Lock Ordering:**
  - Database row locking se pehle Account IDs ko sort kiya jaata hai:
    `first_lock = min(account_A, account_B)`
    `second_lock = max(account_A, account_B)`
  - Ab dono threads hamesha smaller ID ko pehle lock karenge, eliminating circular dependency deadlocks completely!

---

### Q6: Merchant Soundbox: Real-time "Paytm par ₹50 praapt hue" audio alert kaise transmit hota hai?
**Answer:**
Merchant Soundbox ek low-cost IoT device hai jisme SIM card, audio chip, aur microcontroller laga hota hai.
* **Protocol: MQTT over TLS:**
  - HTTP long polling IoT device ki battery aur 2G data bohot waste karegi.
  - **MQTT** lightweight publish-subscribe protocol hai jisme packet header sirf 2 bytes ka hota hai.
* **Broadcast Flow:**
  1. Payment confirm hote hi backend MQTT Broker (EMQX / HiveMQ) ko message publish karta hai on topic: `devices/{soundbox_imei}/audio_play`.
  2. Payload:
     `{ "txn_id": "T123", "amount": 50, "currency": "INR", "lang": "hi-IN" }`.
  3. Device par pre-recorded audio snippets (Numbers 1-100, Currency words) cached rehte hain. Microcontroller instant dynamic audio assemble karke speaker par play kar deta hai (< 1.5 seconds latency).

---

### Q7: Wallet Limits & RBI KYC Tiers Enforcement:
**Answer:**
* **KYC Tiers:**
  1. **Minimum KYC:** Maximum balance limit ₹10,000; validity 12 months; cannot transfer to bank accounts.
  2. **Full Video KYC:** Maximum balance ₹2,00,000; unlimited monthly transactions; P2P and bank transfers allowed.
* **Enforcement:**
  - Check transaction limits in-memory via Redis cache before acquiring DB row locks to keep hot-path latency low.

---

### Q8: Daily Midnight Settlement & Escrow Bank Reconciliation:
**Answer:**
Merchants din bhar wallet payments collect karte hain. Unka paisa bank account me kab jata hai?
* **Settlement Engine (Batch Pipeline):**
  - Midnight par batch processor merchant ke eligible captured funds calculate karta hai (Minus MDR fees).
  - NEFT / RTGS / IMPS API call trigger hoti hai to transfer money from **Paytm Escrow Bank** to **Merchant's Current Account**.
  - Settlement report PDF/CSV generate hokar merchant dashboard par publish ho jaata hai.

---

### Q9: Multi-Region Active-Active Wallet Routing: Cross-region data sync challenge.
**Answer:**
Financial ledgers ko active-active multi-region deploy karna difficult hota hai kyunki latency speed-of-light constraint se limited hoti hai (Mumbai to Delhi ~20ms RTT).
* **Partitioned Active-Active (Cellular Architecture):**
  - Users ko unke Home Region ke hisab se shard kiya jaata hai:
    - User ID % 2 == 0 $\rightarrow$ Mumbai Datacenter.
    - User ID % 2 == 1 $\rightarrow$ Delhi Datacenter.
  - Har user ka primary master DB ek single region me rehta hai. Cross-region transfers asynchronous 2-phase commit ya Saga orchestrator se route hote hain.

---

### Q10: Transaction Rollbacks aur Compensating Transactions in Distributed Failures:
**Answer:**
Agar debit ho gaya lekin downstream notification service crash ho gayi:
* **Financial Rule:** Hard SQL `ROLLBACK` completed debit par nahi kiya ja sakta agar wo external systems me trigger ho chuka ho.
* **Compensating Transaction (Reversal Entry):**
  - System ek fresh entry insert karta hai:
    `DEBIT Escrow_Adjustment_Account ₹500`
    `CREDIT User_Wallet_Account ₹500`
  - Reference note: `"REVERSAL FOR TXN_98765"`.
  - Isse audit log continuous rehta hai aur financial integrity intact rehti hai.
