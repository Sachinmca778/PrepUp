# ⏰ System Design: Distributed Job Scheduler (Quartz / Temporal / Redis ZSET)

> **Important Concepts:** Distributed Workers, Single-Node Cron Failure, Delayed Queues via Redis ZSET, Leader Election, Hierarchical Timing Wheels, At-Least-Once Execution.

---

## 🏛️ High-Level Architecture

```
[ Job Producer Service ] ──Schedule Job ("Run in 2 hours")──> [ Scheduler API Gateway ]
                                                                        │
                                                                        ▼
                                                             [ Central Job Store ]
                                                             (PostgreSQL / Redis ZSET)
                                                             Score = Execution Epoch Timestamp
                                                                        │
                                                                        ▼
                                                             [ Distributed Coordinator ]
                                                             (Leader Election via Raft/Etcd)
                                                                        │
                                     ┌──────────────────────────────────┴──────────────────────────────────┐
                                     ▼                                                                     ▼
                          [ Worker Node 1 ]                                                     [ Worker Node 2 ]
                          (Heartbeat every 5s)                                                  (Heartbeat every 5s)
                                     │                                                                     │
                                     ▼                                                                     ▼
                          [ Execute Job Task ]                                                  [ Execute Job Task ]
                          (Send Email / Billing)                                                (DB Cleanup / Report)
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Distributed Job Scheduler ki zaroorat kyun hoti hai aur single-node `@Scheduled` Spring cron kyun fail hota hai?
**Answer:**
* **The Single-Node Failure:**
  Agar aap Spring Boot me likhte hain `@Scheduled(cron = "0 0 * * * *")` (Run hourly billing job):
  Jab aap application ko Kubernetes me scale karke **5 pods** chalate hain, toh har ghante **5 pods ek sath同一 billing job execute kar denge**! Customers ko 5 baar bill debit ho jayega (**Catastrophic Duplicate Execution**).
* **Distributed Scheduler Core Needs:**
  1. **Coordination:** Job exactly ek worker node par execute honi chahiye.
  2. **Fault Tolerance:** Agar worker job ke beech me crash ho jaye, toh doosra worker use takeover kare.
  3. **High Scale:** Millions of delayed jobs (e.g. "Send reminder after 24 hours") ko efficiently track karna.

---

### Q2: Delayed Tasks vs Recurring Cron Jobs me kya architectural difference hai?
**Answer:**
* **1. Recurring Cron Jobs (Fixed Schedule):**
  - Example: *"Every Monday at 9:00 AM"* ya *"Every 15 minutes"*.
  - Handled via Cron Expression parsing. Job complete hone par agla trigger time calculate karke store kiya jata hai.
* **2. Point-in-Time Delayed Tasks (Ad-hoc Dynamic Schedule):**
  - Example: *"Cancel unpaid order if not paid in 15 minutes"* ya *"Send follow-up email 3 days after signup"*.
  - Millions of dynamic timestamps create hote hain jo continuous priority queue me manage karne padte hain.

---

### Q3: Redis Sorted Set (`ZSET`) se high-performance Delayed Job Queue kaise implement karein? (With Code)
**Answer:**
Redis Sorted Set ka **Score** item ki ranking decide karta hai. Hum Score ko **Target Execution Timestamp (Epoch Milliseconds)** bana dete hain!

```
Redis Key: "delayed_jobs_queue"
ZSET:
  - Score: 1732791600000 (10:00 AM) -> Value: "job_id_101"
  - Score: 1732791605000 (10:05 AM) -> Value: "job_id_102"
  - Score: 1732795200000 (11:00 AM) -> Value: "job_id_103"
```

* **Worker Polling via Atomic Lua Script:**
  Worker har 500ms par current time (`now = System.currentTimeMillis()`) se ready jobs fetch karta hai:

```lua
-- Fetch and atomically pop jobs whose timestamp <= now
local jobs = redis.call('ZRANGEBYSCORE', KEYS[1], 0, ARGV[1], 'LIMIT', 0, 10)
if #jobs > 0 then
    redis.call('ZREM', KEYS[1], unpack(jobs))
    return jobs
else
    return {}
end
```
Jobs atomically queue se remove ho jaate hain $\rightarrow$ Zero race condition between multiple worker pods!

---

### Q4: Leader Election aur Distributed Coordination: Master-Worker vs Peer-to-Peer architecture:
**Answer:**
* **Master-Worker Pattern:**
  - Ek Leader node jobs schedule aur coordinate karti hai, baaki nodes execute karte hain.
  - **Leader Election:** ZooKeeper / Etcd / Consul me ephemeral node lock ya Redis Redlock se leader select hota hai. Agar leader die kare, agla follower instant leader ban jata hai.
* **Peer-to-Peer Pattern (ShedLock / Quartz):**
  - Koi permanent leader nahi hota.
  - Sabhi worker pods shared database row par distributed lock lene ki koshish karte hain (`shedlock` table). Jo lock jeetega wahi us specific minute ki job run karega.

---

### Q5: Worker Node crash ho jaye mid-execution toh Job Recovery aur Heartbeats kaise manage karein?
**Answer:**
1. Worker job start karte waqt status update karta hai: `status = 'RUNNING', locked_by = 'worker_2', heartbeat = NOW()`.
2. Worker job run karte waqt background thread se har 5 second me heartbeat refresh karta hai:
   `UPDATE jobs SET heartbeat = NOW() WHERE id = :jobId`.
3. **Orphan Job Reaper Cron:**
   - Central supervisor check karta hai:
     ```sql
     SELECT * FROM jobs 
     WHERE status = 'RUNNING' AND heartbeat < NOW() - INTERVAL '30 seconds';
     ```
   - Agar 30 seconds se heartbeat missing hai $\rightarrow$ Worker node mar chuka hai!
   - Job status ko reset karke `QUEUED` kar diya jata hai taaki doosra healthy worker use retry kar sake.

---

### Q6: Exactly-Once vs At-Least-Once Delivery: Double billing se kaise bachein?
**Answer:**
* Distributed systems me network partitions ki wajah se pure **"Exactly-Once Execution" theoretically impossible** hota hai (Two Generals' Problem).
* **Industry Standard Solution: At-Least-Once Execution + Idempotent Consumer:**
  - Scheduler guarantee karta hai ki job **kam se kam ek baar zaroor chalegi**.
  - Job worker code ko **Idempotent** banaya jata hai:
    Agar subscription billing job chal rahi hai, toh worker database me pehle check karta hai:
    `SELECT * FROM invoices WHERE user_id = :uid AND billing_month = '2026-11'`.
    Agar invoice already generated hai, worker silently exit kar jata hai. Zero double charge!

---

### Q7: Priority Scheduling aur Worker Starvation Prevention:
**Answer:**
Agar 5,000 heavy CSV report generation jobs queue me aa jayein, toh chhoote 1-second ke urgent payment reminder tasks block ho sakte hain (**Starvation**).
* **Multi-Queue Priority Architecture:**
  - Queue 1: `Critical / High Priority` (70% worker capacity reserved)
  - Queue 2: `Medium Priority` (20% capacity)
  - Queue 3: `Low Priority / Bulk Batch` (10% capacity)
* High priority jobs hamesha dedicated worker pool par instant execute hoti hain.

---

### Q8: Hierarchical Timing Wheels Algorithm: 10 Million timers ko $O(1)$ memory aur time me kaise scale karein?
**Answer:**
* Priority Queue (`Min-Heap`) me naya timer insert karne ki complexity $O(\log N)$ hoti hai. 10 Million timers par insertion slow ho jata hai.
* **Timing Wheel (Analog Clock Analogy):**
  - Ek circular array of buckets jahan har bucket 1 second represent karti hai (60 buckets = 1 minute).
  - Pointer har second agle bucket par tick karta hai ($O(1)$ constant time execution!).
* **Hierarchical Wheels (Kafka / Netty HashedWheelTimer):**
  - Wheel 1: Seconds wheel (60 slots)
  - Wheel 2: Minutes wheel (60 slots)
  - Wheel 3: Hours wheel (24 slots)
  - 10 Million timers bina kisi CPU overhead ke microsecond precision par schedule aur cancel ho jaate hain.

---

### Q9: Long-Running vs Short-Running Jobs: Resource Exhaustion se kaise bachein?
**Answer:**
* Agar ek worker thread 2 ghante tak heavy data processing kare, toh uska connection pool aur CPU block ho jata hai.
* **Decoupling Pattern:**
  - Scheduler worker khud heavy computation nahi karta!
  - Scheduler worker sirf ek trigger message **Kafka ya AWS SQS queue** me push karta hai.
  - Dedicated auto-scaling worker fleet (Kubernetes Jobs / Celery workers) actual heavy lifting perform karti hai.

---

### Q10: Job Auditing, Retry Policies & Dead Letter Queue (DLQ):
**Answer:**
* **Job Execution History Schema:**
  Har job execution ka immutable audit trail hona chahiye:
  `job_id, attempt_number, started_at, finished_at, status ('SUCCESS'/'FAILED'), exception_stacktrace, execution_duration_ms`.
* **Max Retries & DLQ:**
  - Job fail hone par Exponential Backoff se 3 baar retry hoti hai.
  - 3 failures ke baad job ko `DLQ_FAILED` mark karke Engineering On-Call Slack channel par alert bheja jata hai.
