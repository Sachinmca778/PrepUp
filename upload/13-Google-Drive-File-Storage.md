# 📁 System Design: Google Drive / Dropbox (Cloud File Storage)

> **Important Concepts:** Block Storage (S3) vs Metadata DB, File Chunking (4MB), Content-Addressable Storage (CAS), Delta Sync, Conflict Resolution, Desktop Sync Watcher.

---

## 🏛️ High-Level Architecture

```
[ Desktop / Mobile Client ]
       │
       ├── 1. Chunking Engine: Split file into 4MB chunks & compute SHA-256
       │
       ├── 2. POST /api/v1/files/upload-plan ──> [ Metadata Service ] ──> [ PostgreSQL / CockroachDB ]
       │   (Send list of chunk hashes)                     │              (Files, Folders, Chunks metadata)
       │                                                   ▼
       │                                     Check Existing Chunks?
       │                                     (Deduplication check)
       │                                                   │
       │<── 3. Return: Upload only Chunks #3 & #7 ─────────┘
       │
       └── 4. Parallel Binary Upload ──────────> [ S3 / Block Storage (Ceph) ]
                                                   (Raw chunks indexed by SHA-256)
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Google Drive ka fundamental architectural split kya hota hai (Block Storage vs Metadata Database)?
**Answer:**
Google Drive / Dropbox me **File Content** aur **File Metadata** ko strictly alag rakha jata hai:
* **Block Storage (Amazon S3 / Ceph / Google Cloud Storage):**
  - Raw binary bytes store karta hai.
  - Highly durable (99.999999999% durability).
  - Searchable ya queryable nahi hota.
* **Metadata Database (PostgreSQL / CockroachDB):**
  - File names, directory hierarchies, permissions, user ownership, chunk mappings aur versions store karta hai.
  - ACID transactions provide karta hai taaki folder rename ya move operations instant aur atomic hon.

---

### Q2: File Chunking aur Content-Addressable Storage (CAS) se global storage 50%+ kaise save hoti hai?
**Answer:**
* **Chunking Mechanics:**
  - Files ko fixed-size (e.g. **4 MB**) blocks me divide kiya jata hai.
  - Har chunk ka cryptographic hash (e.g. SHA-256) compute hota hai:
    `chunk_hash = SHA256(chunk_bytes)`.
* **Global Deduplication (CAS):**
  - Agar 10,000 users same 500MB movie ya Ubuntu ISO upload karein:
  - System S3 me us file ke chunks **sirf ek baar** store karega!
  - Metadata DB me 10,000 rows create hongi jo same underlying S3 chunk hashes ko point karengi.
  - Storage cost 99% drop ho jati hai!

---

### Q3: Delta Sync Algorithm kya hai aur yeh bandwidth kaise bachata hai?
**Answer:**
* **Scenario:** User ke paas ek 1GB ka presentation file hai. User ne slide 4 par ek spelling fix ki aur save dabaya.
* **Naive Approach:** Pura 1GB re-upload karo (Slow, bandwidth waste).
* **Delta Sync Approach:**
  1. Client local file ko 4MB chunks me todta hai aur sabhi chunks ke SHA-256 hashes generate karta hai.
  2. Client server ko chunk hashes ki nayi list bhejta hai.
  3. Server purani version ke hashes se compare karta hai:
     - Chunks 1 to 249 $\rightarrow$ **Unchanged (Hashes match)**.
     - Chunk 250 $\rightarrow$ **Modified (Hash mismatch!)**.
  4. Server client ko reply karta hai: *"Sirf Chunk #250 upload karo (4MB)"*.
  5. 1GB upload ke bajaye **sirf 4MB upload hota hai** (250x bandwidth & time savings!).

---

### Q4: Metadata Database Schema design: Directory Tree structure aur Permissions kaise model karein?
**Answer:**
```sql
CREATE TABLE files (
    id BIGINT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    parent_folder_id BIGINT,          -- Points to parent folder (Tree structure)
    name VARCHAR(255) NOT NULL,
    is_folder BOOLEAN NOT NULL,
    current_version INT DEFAULT 1,
    file_size BIGINT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);

CREATE TABLE file_versions (
    file_id BIGINT,
    version_num INT,
    chunk_order INT,                  -- 0, 1, 2...
    chunk_hash VARCHAR(64),           -- SHA-256 pointing to S3
    PRIMARY KEY (file_id, version_num, chunk_order)
);

CREATE TABLE file_shares (
    file_id BIGINT,
    shared_with_user_id BIGINT,
    permission VARCHAR(16),           -- 'READ', 'WRITE', 'ADMIN'
    PRIMARY KEY (file_id, shared_with_user_id)
);
```

---

### Q5: Conflict Resolution: Jab do devices offline mode me same file edit karke ek sath sync karein toh kya hoga?
**Answer:**
* **Problem:** Laptop par User A ne offline file edit ki; Mobile par bhi usi file ko edit kiya. Dono online aate hain.
* **Strategies:**
  1. **Last-Write-Wins (LWW) (❌ Data Loss Risk):** Jo request 1 millisecond baad aayi woh pehli ko overwrite kar degi. Documents me content lose ho sakta hai.
  2. **Branching / Conflict Copy (✅ Google Drive / Dropbox Approach):**
     - Server version number check karta hai.
     - Pehla sync accept ho jata hai as `Version 2`.
     - Doosra sync jab aayega aur dekhega ki base version mismatch hai, server use overwrite karne ke bajaye ek **Conflict File** create kar deta hai:
       `ProjectPlan (Conflicted copy from Rahul's MacBook).docx`.
     - User dono files ko compare karke manually merge kar sakta hai.
  3. **Operational Transformation (OT) / CRDT:** Google Docs real-time collaborative text editing ke liye use hota hai (character-by-character live merge).

---

### Q6: Large File Upload / Download Optimization: Resumable chunk upload flow kaise kaam karta hai?
**Answer:**
1. Client file ke 10 chunks parallel HTTP worker threads me upload karta hai using S3 Pre-signed URLs.
2. Direct S3 upload application server ke memory aur network sockets ko free rakhta hai.
3. Checksum Verification: Har chunk ke sath Client `Content-MD5` header bhejta hai taaki network bit-flip corrupt hone par S3 reject kar sake.
4. Download optimization: Client multiple chunks ko parallel streams me download karke local disk par assemble karta hai.

---

### Q7: Real-time File Sync Notification: Desktop client ko doosre device ke changes kaise pata chalte hain?
**Answer:**
* **Long Polling / WebSockets with Notification Service:**
  - Client start hone par Notification Service ke sath persistent connection banata hai.
  - Jab Web client par koi file rename ya upload hoti hai, server database update karta hai aur Notification Service ko signal bhejta hai.
  - Notification Service desktop client ko lightweight payload push karti hai:
    `{"event": "FILE_MODIFIED", "fileId": 9921, "version": 3}`.
  - Desktop client local sync engine trigger karta hai aur missing chunks fetch kar leta hai.

---

### Q8: Garbage Collection Pipeline: Orphan Chunks ko S3 se kaise delete karein?
**Answer:**
* **The Problem:** Agar ek file delete ho jaye ya version 1 se version 2 update ho jaye, toh kya S3 ke chunks delete kar dein?
  - Nahi! Kyunki wahi chunk kisi doosre user ki file me use ho raha ho sakta hai (**De-duplication mapping**).
* **Reference Counting Garbage Collection:**
  1. Har chunk hash ke sath ek `reference_count` maintain hota hai.
  2. Jab koi file delete hoti hai, uske chunk hashes ka `reference_count` decrement hota hai.
  3. Background batch job (cron/Spark) run hoti hai:
     ```sql
     SELECT chunk_hash FROM chunks WHERE reference_count = 0;
     ```
  4. Zero reference count wale orphan chunks ko S3 se delete kar diya jata hai.

---

### Q9: Security, End-to-End Encryption aur Access Control kaise ensure karein?
**Answer:**
1. **Encryption In-Transit:** All client-to-server traffic over TLS 1.3.
2. **Encryption At-Rest:** S3 Server-Side Encryption (SSE-KMS) with AES-256. Har user ka master key alag KMS hardware security module (HSM) me managed hota hai.
3. **Download Token Authorization:**
   - Private files ke direct public S3 URLs nahi hote.
   - User pehle auth token bhejta hai $\rightarrow$ Server permission verify karta hai $\rightarrow$ 15-minute expiration wala **Pre-signed Download URL** issue karta hai.

---

### Q10: Local File System Watcher Desktop client me bina 100% CPU khaye changes kaise detect karta hai?
**Answer:**
* **Polling Disk (❌ Disaster):** Har 1 second me pure disk ke 1 lakh files scan karna laptop battery aur CPU ko 100% drain kar dega.
* **OS-Level Kernel Event Hooks (✅):**
  - **Linux:** `inotify` / `fanotify` system calls.
  - **macOS:** `FSEvents` API.
  - **Windows:** `ReadDirectoryChangesW`.
  - Kernel client application ko OS interrupt ke zariye batata hai: *"File X was written at offset Y"*. Client sirf tab react karta hai jab actual disk write event fire hota hai.
