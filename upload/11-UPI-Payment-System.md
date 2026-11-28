# 🇮🇳 System Design: UPI Payment System (NPCI, VPA, MPIN & Distributed Saga)

> **Important Concepts:** NPCI Central Switch, Virtual Payment Address (VPA / UPI ID), 2FA Hardware Security Module (HSM) MPIN Verification, Distributed 4-Party Saga Transaction, UPI Lite On-Device Wallet, Remitter & Beneficiary Banks.

---

## 🏛️ High-Level Architecture

```
[ Payer (Google Pay / PhonePe) ]
              │
              ▼
   [ Remitter PSP (App Backend) ]
              │
              ▼
    [ NPCI Central UPI Switch ] ── 1. Resolve VPA (VPA Directory Cache)
              │
              ├── 2. Auth & Debit ──> [ Remitter Bank (CBS) ]
              │                             │
              │                             └── Validate MPIN via HSM
              │
              └── 3. Credit ────────> [ Beneficiary Bank (CBS) ]
                                            │
                                            └── Credit Account via IMPS Backbone
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: UPI ka high-level ecosystem architecture kya hai aur iske 4 major pillars kaun se hain?
**Answer:**
UPI (Unified Payments Interface) ek interoperable payment system hai jise **NPCI (National Payments Corporation of India)** operate karta hai:
* **The 4 Major Pillars:**
  1. **Payer PSP (Payment Service Provider):** Frontend apps jaise Google Pay, PhonePe, Paytm, CRED.
  2. **NPCI UPI Switch:** Central routing hub jo transaction orchestration, VPA resolution, aur interbank settlement sambhalta hai.
  3. **Remitter Bank (Payer Bank):** Jahan se paisa debit hota hai. Iske paas Core Banking System (CBS) aur HSM hota hai.
  4. **Beneficiary Bank (Payee Bank):** Jahan paisa credit hota hai.

---

### Q2: VPA (Virtual Payment Address) resolution scale par kaise kaam karta hai?
**Answer:**
VPA ek human-readable alias hota hai (e.g. `sachin@okhdfcbank` ya `9876543210@paytm`):
* **Resolution Flow at NPCI:**
  1. Payer app NPCI Switch ko VPA resolution query bhejta hai: `ResolveVPA(sachin@okhdfcbank)`.
  2. NPCI central directory cache check karta hai:
     `sachin@okhdfcbank -> { BankIFSC: "HDFC0001234", AccountType: "SAVINGS", MaskedAccount: "XXXX5678", Name: "Sachin Sharma" }`.
  3. NPCI payee ka verified legal name payer app ko return karta hai taaki customer transaction initiate karne se pehle recipient ka naam screen par dekh sake.

---

### Q3: 2-Factor Authentication & MPIN: Remitter Bank HSM par MPIN kaise verify hota hai?
**Answer:**
Customer ka 4 ya 6-digit MPIN bank servers ya NPCI par plain-text me kabhi travel nahi karta:
* **Encrypted Pin Block:**
  1. Client app ke andar NPCI ka signed **Common Library (CL)** module embed hota hai.
  2. User jab MPIN enter karta hai, CL module use Remitter Bank ki public RSA key se encrypt karke **Encrypted Pin Block** banata hai.
  3. Yeh encrypted payload Remitter Bank ke **Hardware Security Module (HSM)** ke andar jata hai. HSM dedicated tamper-proof hardware appliance hai jo private key se decrypt karke user ke stored credential se verify karta hai. Server operating system ya developers bhi MPIN nahi dekh sakte.

---

### Q4: Distributed Transaction Flow (Pay / Push Request): 4-Party Saga Orchestration kaise execute hota hai?
**Answer:**
```
[Payer PSP] ──(1. Initiate Pay)──> [NPCI Switch]
                                        │
                                        ├──(2. ReqDebit)──> [Remitter Bank]
                                        │                         │ (Debits A/C)
                                        │<──(3. RespDebit: OK)────┘
                                        │
                                        ├──(4. ReqCredit)─> [Beneficiary Bank]
                                        │                         │ (Credits A/C)
                                        │<──(5. RespCredit: OK)───┘
                                        │
[Payer PSP] <──(6. Final Success)───────┘
```
* **Failure Scenarios (Saga Compensating Actions):**
  - Agar Remitter Bank Debit fail ho gaya $\rightarrow$ Transaction abort, zero money moved.
  - Agar Debit SUCCESS ho gaya lekin Beneficiary Bank Credit TIMEOUT ho gaya:
    - NPCI auto-reversal flow trigger karta hai: `ReqReversal` Remitter Bank ko bheja jata hai to credit back the user.

---

### Q5: Collect Request (Pull Flow) aur Mandates: Real-time authorization handling kaise hoti hai?
**Answer:**
Merchant jab customer se paisa request karta hai (e.g. Swiggy checkout par "Enter UPI ID"):
* **Collect Flow:**
  1. Merchant $\rightarrow$ Beneficiary Bank $\rightarrow$ NPCI $\rightarrow$ Payer PSP App.
  2. Customer ke phone par high-priority push notification aati hai: *"Swiggy requests ₹450"*.
  3. Customer request approve karke MPIN enter karta hai.
  4. **Timeout Handling:** Collect requests me strict expiry window hota hai (typically 5 to 10 minutes). Agar customer respond nahi karta, request automatically expire ho jaati hai.

---

### Q6: "Payment Pending" State aur Deemed Approval: Bank timeouts ko kaise reconcile kiya jaata hai?
**Answer:**
Core banking systems (CBS) peak hours me slow ho sakte hain, jisse network timeout ho jata hai:
* **The "Deemed Settlement" Rule:**
  - Agar Debit successful tha lekin Credit acknowledgment drop ho gaya, transaction status **PENDING** mark hota hai.
  - NPCI background **Auto-Polling Engine** har 15-30 minute me beneficiary bank se query karta hai: `GetTxnStatus`.
  - Agar T+1 working day tak status resolve nahi hota, RBI guidelines ke mutabik bank ko customer ko ₹100/day penalty pay karni padti hai for delayed compensation!

---

### Q7: UPI Lite: Small-value transactions (< ₹500) ke liye on-device wallet architecture.
**Answer:**
UPI transactions ka 50%+ volume ₹200 se kam ka hota hai (Tea, groceries, snacks). Isse Core Banking Systems (CBS) par massive overload hota tha:
* **UPI Lite Innovation:**
  - Remitter Bank se ₹2,000 ek bar me user ke phone ke secure on-device hardware wallet me transfer hote hain.
  - Small transactions par **Zero Core Banking Hit**:
    - Zero MPIN required.
    - Local client signature verify hota hai.
    - Offline local balance decrement hota hai.
  - End of day, phone client batch log NPCI ko sync karta hai single consolidated clearing ke liye.

---

### Q8: UPI AutoPay: Recurring Subscriptions (Netflix, SIP, Electricity) execution engine.
**Answer:**
* **Mandate Creation:**
  - User initial 1-time MPIN authentication se recurring rule setup karta hai (e.g. "Max ₹1,000 on 5th of every month").
* **Execution Window:**
  - Billing date se 24-48 hours pehle pre-debit SMS warning trigger hoti hai.
  - Settlement cut-off par NPCI automated batch runner bank ko debit instruction dispatch karta hai without user intervention.

---

### Q9: Peak Festival Concurrency (Diwali / Big Billion Days): System traffic surges ko kaise survive karta hai?
**Answer:**
Diwali evening par UPI switch 50,000+ TPS handle karta hai:
* **CBS Throttling & Priority Queues:**
  - NPCI har partner bank ke liye dynamic connection pool quota set karta hai based on their CBS capacity.
  - Banks ke aage asynchronous Kafka buffer queues lagti hain.
  - Non-critical requests (Balance Enquiry) ko rate-limit kar diya jata hai taaki payment transfers drop na hon.

---

### Q10: Security & SIM Binding: Fraud prevention through Device Fingerprinting.
**Answer:**
Kisi aur ke phone par UPI login karke OTP churana possible kyun nahi hai?
* **Cryptographic SIM Binding:**
  1. UPI app registration ke waqt phone ke SIM slot se encrypted silent SMS send karta hai bank/NPCI verification gateway ko.
  2. Bank SIM ka IMSI (International Mobile Subscriber Identity) aur device hardware fingerprint ko account se bind kar leta hai.
  3. Agar user SIM doosre phone me daalta hai, ya virtual emulator use karta hai, signature match fail ho jata hai aur account immediately de-register ho jata hai.
