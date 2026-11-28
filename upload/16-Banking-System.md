# 🏦 System Design: Core Banking System (ACID Ledger, Serializability & EOD Batch)

> **Important Concepts:** Core Banking System (CBS), Strict Serializability & ACID Transactions, Double-Entry General Ledger (GL), End-of-Day (EOD) Batch Interest Calculation, RTGS / NEFT / SWIFT Interbank Settlement, Anti-Money Laundering (AML).

---

## 🏛️ High-Level Architecture

```
[ Customer / Branch ATM / Interbank ]
                  │
                  ▼
         [ CBS API Gateway ]
                  │
                  ├── 1. Real-Time Transaction ──> [ Transaction Processing Engine ]
                  │                                         │
                  │                                         ├──> [ Account Master DB ] (Row Lock)
                  │                                         └──> [ General Ledger (GL) ] (Double-Entry)
                  │
                  ├── 2. End-of-Day (EOD) Batch ──> [ Batch Processing Cluster (Spring Batch) ]
                  │                                         │
                  │                                         ├── Interest Accrual Job
                  │                                         └── Daily Ledger Balancing
                  │
                  └── 3. Compliance & Auditing ───> [ AML Stream Processor (Kafka / Flink) ]
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Core Banking System (CBS) ka high-level architecture aur core subsystems kya hote hain?
**Answer:**
CBS (jaise Finacle by Infosys, BaNCS by TCS, Flexcube by Oracle) bank ka central nervous system hota hai:
* **Core Subsystems:**
  1. **Customer Information File (CIF):** Central KYC, identity, and customer relationship records.
  2. **Deposit & Loans Engine:** Savings, Current, Fixed Deposits, and loan amortization schedules.
  3. **General Ledger (GL):** The ultimate double-entry accounting source of truth.
  4. **Payment Engine:** RTGS, NEFT, IMPS, UPI, and SWIFT clearing interfaces.
  5. **Batch Processing Engine:** Midnight End-of-Day (EOD) calculations.

---

### Q2: Strict Serializability & ACID Guarantees: Banking systems me NoSQL eventual consistency allow kyun nahi hoti?
**Answer:**
NoSQL databases (Cassandra/DynamoDB) high availability ke liye **Eventual Consistency** choose karte hain. Banking me ye catastrophic ho sakta hai:
* **Why Eventual Consistency Fails:**
  - User ke account me ₹50,000 hain. Agar wo simultanously 2 alag ATMs se ₹50,000 withdraw karta hai, eventual replication lag ki wajah se dono ATMs paise dispense kar denge (**Double Spending**).
* **Strict Serializability Requirement:**
  - Banking transactions must execute under **Serializability Isolation Level** (ACID).
  - Every transaction behaves as if they ran one after another in a strict sequential order, eliminating dirty reads, non-repeatable reads, and phantom anomalies.

---

### Q3: General Ledger (GL) & Chart of Accounts: Balance Sheet balancing rules kya hain?
**Answer:**
General Ledger bank ke pure financial status ka master record hota hai:
* **Accounting Equation:**
  $$\text{Assets} = \text{Liabilities} + \text{Equity}$$
* **Rules of Debit and Credit:**
  - Customer ka savings account bank ke liye **Liability** hota hai (Bank owes money to customer).
  - Jab customer paise deposit karta hai:
    - `DEBIT Cash_Vault_Account` (Asset Increases).
    - `CREDIT Customer_Savings_Account` (Liability Increases).
  - Jab customer loan leta hai:
    - `DEBIT Loan_Receivable_Account` (Asset Increases).
    - `CREDIT Customer_Savings_Account` (Liability Increases).
  - End of day balance: Total Debits across all GL accounts must equal Total Credits down to the last paisa!

---

### Q4: End-of-Day (EOD) Batch Interest Calculation: 50 Million accounts par bina system down kiye interest kaise calculate hota hai?
**Answer:**
Har din bank ko savings account balances par daily interest accrue karna hota hai:
$$\text{Daily Interest} = \frac{\text{Daily Closing Balance} \times \text{Rate}}{365 \times 100}$$
* **The Scale Problem:** 50 Million accounts par row-by-row updates karne me 8 hours lag jayenge agar un-optimized ho.
* **Architecture Solution (Distributed Spring Batch / Spark):**
  1. **Account Partitioning:** Accounts ko Account Number range se 100 worker nodes me chunk kiya jaata hai.
  2. **Read-Only Snapshot Copy:** Day-end cutoff (e.g. 11:59 PM) par DB snapshot create hota hai. EOD batch snapshot par run karta hai, online CBS branch operations disturb nahi hote.
  3. **Bulk Ingestion:** Computed interest values individual `UPDATE` statements ke bajaye bulk temporary staging table me write hote hain aur single set-based SQL operation se ledger me commit hote hain.

---

### Q5: Account Balance Holds / Reserves (Pre-Authorization): Hotel deposits aur Petrol pump holds kaise kaam karte hain?
**Answer:**
Jab aap hotel me check-in karte hain, hotel ₹5,000 security hold lagata hai:
* **Available Balance vs Ledger Balance:**
  - **Ledger Balance:** Physical balance currently in account (₹50,000).
  - **Held Balance:** Active temporary authorizations (₹5,000).
  - **Available Balance:**
    $$\text{Available} = \text{Ledger Balance} - \text{Held Balance} = ₹45,000$$
* Customer sirf ₹45,000 spend kar sakta hai.
* Checkout par actual bill ₹3,200 aata hai:
  - System hold release karta hai, ₹3,200 deduct karta hai, aur bacha hua ₹1,800 instantly available balance me restore ho jata hai.

---

### Q6: Interbank Money Transfer Protocols: RTGS vs NEFT vs SWIFT differences kya hain?
**Answer:**

| Parameter | RTGS (Real-Time Gross) | NEFT (National Electronic Fund) | SWIFT (Cross-Border) |
| :--- | :--- | :--- | :--- |
| **Settlement Type** | Real-time continuous gross settlement (No batching) | Half-hourly deferred net settlement batches | Messaging protocol between correspondent banks |
| **Use Case** | High-value urgent transactions (> ₹2,00,000) | Retail payments of any amount | International cross-currency remittances |
| **Settlement Agent** | Central Bank (Reserve Bank of India) | Central Bank (RBI) | Nostro / Vostro accounts between banks |

---

### Q7: Millions of Account Statement PDFs generation pipeline:
**Answer:**
Har month ke 1st date ko 10 Million customers ko monthly account statement email karna hota hai:
* **Architecture Pipeline:**
  - Storage: Historical transactions S3/Glacier me Apache Parquet format me archived rehte hain.
  - Worker cluster Apache PDFBox / iText se headless containerized environments me parallel PDFs compile karta hai.
  - Multi-tenant email dispatch pipeline (SendGrid / AWS SES) authenticated SPF/DKIM domains se deliver karti hai.

---

### Q8: Anti-Money Laundering (AML) & Suspicious Activity Reports (SAR):
**Answer:**
Regulatory bodies (FATF, RBI, FinCEN) banks ko illegal money flows detect karne ke liye bind karti hain:
* **Real-time Kafka + Apache Flink Rules:**
  1. **Structuring / Smurfing:** Agar user reporting threshold (₹10,00,000) se bachne ke liye ₹9,90,000 ke multiple small transactions 3 dino me karta hai $\rightarrow$ Automated SAR Alert flagged.
  2. **High-Risk Geographies:** Sudden transaction surge from sanctioned nations.
  3. Compliance officers ke review dashboard par automated case create ho jata hai.

---

### Q9: Historical Transaction Archiving (10-Year Retention): Primary DB performance kaise bachti hai?
**Answer:**
Banks ko legally 10 saal ka transaction data retain karna padta hai, lekin active DB me trillions of rows rakhne se queries slow ho jati hain:
* **Tiered Storage Architecture:**
  - **Hot Tier (Last 12 Months):** Primary PostgreSQL / Oracle RAC cluster on NVMe SSDs.
  - **Warm Tier (1 to 3 Years):** Read-only replica databases on cheaper storage.
  - **Cold Tier (3 to 10 Years):** Compressed immutable Parquet / ORC files in Amazon S3 Glacier.
  - Customer statement request agar 5 saal purana ho, asynchronous Athena / Presto query run hoti hai and user ko 10 minute me download link email ho jata hai.

---

### Q10: Disaster Recovery & Zero RPO (Recovery Point Objective): Data loss kaise zero rakhte hain?
**Answer:**
Agar Mumbai datacenter par earthquake ya flood aa jaye:
* **Zero RPO Mandate:** Bank ek single transaction ka data bhi lose nahi kar sakta ($RPO = 0$).
* **Synchronous Replication (Metropolitan Distance < 50 km):**
  - Primary Site aur Secondary Site ke beech dedicated direct fiber lines hoti hain.
  - Database commit tabhi successful return karta hai jab transaction log dono datacenters ki disks par synchronously write ho chuka ho (**2-Phase Commit / Oracle Data Guard Max Protection Mode**).
  - Failover hone par zero transactions lost hote hain.
