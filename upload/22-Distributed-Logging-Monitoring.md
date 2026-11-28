# 📊 System Design: Distributed Logging & Observability (ELK / Prometheus / OpenTelemetry)

> **Important Concepts:** ELK / EFK Pipeline, OpenTelemetry Distributed Tracing (Trace ID / Span ID), Push vs Pull Metrics (Prometheus), High Cardinality Explosion, Hot-Warm-Cold Storage Tiering.

---

## 🏛️ High-Level Architecture

```
[ Microservice Pods ] ──Writes JSON Logs to Disk──> [ Fluentbit / Filebeat DaemonSet ]
                                                              │
                                                              ▼
                                                   [ Kafka Ingestion Buffer ]
                                                   (Topic: 'application-logs')
                                                              │
                                                              ▼
                                                   [ Logstash / Vector Workers ]
                                                   (PII Masking, Enrich, GeoIP)
                                                              │
                                                              ▼
                                                [ Elasticsearch / OpenSearch ]
                                                (Hot SSD -> Warm HDD -> Cold S3)
                                                              │
                                                              ▼
                                                    [ Kibana Dashboards ]
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: The 3 Pillars of Observability (Metrics, Logs, Traces) me kya difference hai?
**Answer:**
* **1. Metrics (Aggregated Numbers - What is broken?):**
  - Time-series numeric values (e.g. CPU usage = 82%, HTTP 500 error rate = 4.2%).
  - Ultra-cheap to store; great for high-level alerting. Tool: **Prometheus / Grafana**.
* **2. Logs (Discrete Events - Why is it broken?):**
  - Detailed textual timestamped events emitted by code (`"NullPointerException at line 42"`).
  - Heavy in storage; great for deep debugging. Tool: **ELK Stack (Elasticsearch, Logstash, Kibana)**.
* **3. Distributed Traces (Request Journey - Where is it broken?):**
  - Ek user request ka 10 microservices ke cross-network journey ka complete flame-graph. Tool: **OpenTelemetry / Jaeger / Zipkin**.

---

### Q2: Distributed Tracing me Trace ID, Span ID aur Context Propagation kaise kaam karta hai?
**Answer:**
```
[ User Request ] ──> [ API Gateway ] ──> [ Order Service ] ──> [ Payment Service ]
Trace ID:               T-9999                 T-9999                  T-9999
Span ID:                S-001                  S-002                   S-003
Parent Span ID:         null                   S-001                   S-002
```
* **W3C TraceContext Standard Header:**
  - Microservices aapas me HTTP/gRPC call karte waqt header pass karti hain:
    `traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01`
  - Har service naya `SpanId` banati hai aur `trace_id` ko unchanged aage forward karti hai.
  - Kibana ya Jaeger me ek click se pure request ka waterfall timeline graph dikh jata hai.

---

### Q3: Push vs Pull Model for Metrics: Prometheus vs OpenTelemetry/StatsD:
**Answer:**
* **Pull Model (Prometheus):**
  - Microservice apne local port par `/metrics` endpoint expose karti hai.
  - Prometheus server har 15 second me network par jaakar metrics "scrape" (pull) karta hai.
  - *Pros:* Server decides load; agar application slow ho, Prometheus scraper delay ho sakta hai bina app crash kiye.
* **Push Model (StatsD / Datadog / OpenTelemetry):**
  - Application background thread se metrics collector ko UDP/gRPC par push karti hai.
  - *Pros:* Ephemeral short-lived jobs (AWS Lambda, batch scripts) ke liye best hai kyunki woh scrape hone se pehle terminate ho sakti hain.

---

### Q4: Million Log Lines per second par Ingestion Queue (Kafka) kyun mandatory hai?
**Answer:**
* **The Anti-Pattern:** Application seedhe Elasticsearch cluster ko log bhejti hai (`POST /logs/_doc`).
  - Agar Elasticsearch me GC pause ho ya cluster re-indexing se slow ho, toh application threads block ho jayengi aur customer-facing APIs timeout ho jayengi!
* **The Shock Absorber (Kafka):**
  - Pods local disk par stdout/JSON likhti hain.
  - **Fluentbit DaemonSet** local disk se tail karke Kafka topic me batch push karta hai.
  - Agar Elasticsearch 30 minute ke liye down bhi ho jaye, logs Kafka me safe rehte hain (Zero data loss!).

---

### Q5: High Cardinality Problem in Metrics: Prometheus crash hone se kaise bachayein?
**Answer:**
* **What is Cardinality?** Metric labels ke unique combinations ki total sankhya.
* **❌ The Disaster Metric:**
  ```text
  http_requests_total{service="orders", user_id="U1092831", order_id="ORD-99128"} 1
  ```
  Agar 1 Crore users hain, toh Prometheus me **1 Crore naye time-series streams** ban jayenge! Prometheus RAM 100% exhaust ho kar crash ho jayegi.
* **Rule:** Metric labels me hamesha **Low-Cardinality Values** use karein (e.g. `status_code="200"`, `method="POST"`, `region="us-east-1"`). `userId` aur `orderId` ko strictly **Logs aur Traces** me daalein!

---

### Q6: Hot-Warm-Cold Storage Architecture (Index Lifecycle Management - ILM):
**Answer:**
Elasticsearch me 1 saal ka log data NVMe SSD par rakhna impossible expensive hai.
* **3-Tier Storage Lifecycle:**
  1. **Hot Tier (Last 7 Days):** Fast NVMe SSDs, Read/Write active, primary replicas enabled. Fast sub-second search.
  2. **Warm Tier (Day 8 to 30):** Cheap SATA HDDs, Read-only indices, shrinked shards, zero write operations.
  3. **Cold / Frozen Tier (Day 31 to 365):** Indices searchable snapshot ke roop me **AWS S3 / GCS Object Storage** me compress hokar chali jaati hain. Storage cost **90% sasti** ho jati hai!

---

### Q7: Tail-Based Sampling in Distributed Tracing:
**Answer:**
High-traffic system me 100% requests trace karna storage impossible bana deta hai.
* **Head-Based Sampling (Naive):**
  - Request enter hote hi random 1% traffic trace karo.
  - *Problem:* Agar koi 500 Internal Error request aayi jo sample me nahi thi, toh uska trace hamesha ke liye miss ho gaya!
* **Tail-Based Sampling (Smart):**
  - Trace ko collector memory buffer me hold karo jab tak request poori na ho jaye.
  - **Rule:**
    - Agar request ka status $\ge 400$ hai (ERROR) $\rightarrow$ **100% Trace Save Karo!**
    - Agar latency $> 2.0$ seconds hai (SLOW) $\rightarrow$ **100% Trace Save Karo!**
    - Agar normal 200 OK fast request hai $\rightarrow$ Sirf **0.1% Sample Save Karo!**

---

### Q8: PII Data Masking in Logging Pipeline:
**Answer:**
Compliance (GDPR, PCI-DSS) ke tahat customer ke Credit Card, Aadhaar, ya Passwords logs me nahi dikhne chahiye.
* **Regex Filtering inside Fluentbit / Logstash:**
  - Log processor pipeline me regex interceptor lagta hai:
    ```ruby
    # Mask 16-digit credit cards
    filter {
      mutate {
        gsub => [ "message", "\b(?:\d[ -]*?){13,16}\b", "XXXX-XXXX-XXXX-XXXX" ]
      }
    }
    ```
  - Data disk par ya Elasticsearch me store hone se pehle hi anonymize ho jata hai.

---

### Q9: Structured Logging (JSON) vs Raw Text String:
**Answer:**
* **Raw Text (❌ Terrible):**
  `[2026-11-28 10:00:00] ERROR User 101 failed to pay order 551 on stripe`
  Isme query karne ke liye slow regex parsing karni padegi.
* **Structured JSON (✅ Production Standard):**
  ```json
  {
    "@timestamp": "2026-11-28T10:00:00.124Z",
    "level": "ERROR",
    "service": "payment-service",
    "trace_id": "99a812bf",
    "userId": 101,
    "orderId": 551,
    "gateway": "stripe",
    "error_code": "INSUFFICIENT_FUNDS"
  }
  ```
  Kibana me query execute hoti hai: `service: payment-service AND error_code: INSUFFICIENT_FUNDS` in 5 milliseconds!

---

### Q10: Alerting Fatigue se kaise bachein (Deduplication & Grouping):
**Answer:**
Agar production database 1 minute ke liye down ho jaye aur 50 microservices har second 1,000 error alerts bhejein, toh engineer ko 50,000 PagerDuty notifications milenge (**Alert Fatigue**).
* **Alertmanager Grouping & Ingestion Window:**
  - Alerts ko label ke hisaab se group kiya jata hai: `group_by: ['alertname', 'cluster', 'service']`.
  - Alertmanager pehle 30 seconds wait karta hai aur saare related alerts ko ek single consolidated Slack/PagerDuty notification me merge kar deta hai:
    *"CRITICAL: Database down affecting 12 downstream services (1,490 errors suppressed)"*.
