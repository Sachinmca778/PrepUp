# 🔔 System Design: Notification System (Multi-Channel)

> **Important Concepts:** Multi-channel Delivery (Email, SMS, Push, In-App), Priority Queues, Idempotency Deduplication, DND & Quiet Hours, Rate Limiting 3rd Party Providers.

---

## 🏛️ High-Level Architecture

```
[ Internal Microservices ] ──POST /api/v1/notify──> [ Notification API Service ]
(Order, Auth, Marketing)                                   │
                                                           ▼
                                                [ Rate Limiter & Validator ]
                                                           │
                                                           ▼
                                            [ Kafka Topic Routing by Priority ]
                                                           │
         ┌─────────────────────────────────────────────────┼─────────────────────────────────────────────────┐
         ▼                                                 ▼                                                 ▼
[ Topic: 'otp-urgent' ]                        [ Topic: 'orders-transactional' ]              [ Topic: 'marketing-bulk' ]
(High Priority Workers)                        (Medium Priority Workers)                      (Low Priority Workers)
         │                                                 │                                                 │
         └─────────────────────────────────────────────────┼─────────────────────────────────────────────────┘
                                                           ▼
                                            [ Notification Dispatch Engine ]
                                            ├── Check DND / User Preferences
                                            ├── Template Engine (Thymeleaf/Handlebars)
                                            ├── Redis Idempotency Check
                                            └── 3rd Party Provider Invocation
                                                           │
              ┌────────────────────────────┬───────────────┴───────────────┬────────────────────────────┐
              ▼                            ▼                               ▼                            ▼
      [ Apple APNs / FCM ]         [ Twilio / SMS ]               [ SendGrid / Email ]          [ In-App WebSockets ]
         (Push Notif)                   (SMS)                           (Email)                     (In-App Bell)
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Multi-Channel Notification System ka core architecture aur message routing kaise design karte hain?
**Answer:**
* **Components:**
  1. **Notification Gateway API:** Validation, Auth, aur Client Idempotency-Key check.
  2. **User Preferences & DND Service:** User ke settings (`email_opt_in=true`, `push_opt_in=false`, `quiet_hours=22:00-08:00`).
  3. **Template Engine:** Variables inject karta hai (`{{user_name}}`, `{{otp_code}}`).
  4. **Kafka Message Bus:** Separate topics based on priority.
  5. **Provider Workers:** Specialized workers for Apple APNs, Google FCM, Twilio SMS, SendGrid Email.

---

### Q2: Notification Priorities aur Kafka Topic Partitioning Strategy kya honi chahiye?
**Answer:**
Agar Diwali sale par Marketing team 10 Million promotional push notifications trigger kare, aur usi time kisi user ka Login OTP queue me fas jaye (Head-of-Line Blocking), toh system commercial disaster ban jayega!
* **Priority Isolation Pattern:**
  - **Topic 1 (`notify-high-prio`):** Login OTP, Fraud Alerts, Password Reset. (Dedicated K8s worker pool with auto-scaling, zero queue lag).
  - **Topic 2 (`notify-medium-prio`):** Order Shipped, Delivery Status, Payment Receipt.
  - **Topic 3 (`notify-bulk-marketing`):** Discounts, Offers, Newsletters. (Processed at leisure, throttled).
* **Kafka Keying:**
  `kafkaRecordKey = userId` $\rightarrow$ Ensure karta hai ki ek user ke notifications strictly in-order deliver hon!

---

### Q3: Message Deduplication aur Idempotency kaise guarantee karein taaki user ko duplicate SMS/Email na jaye?
**Answer:**
* **Problem:** Network glitch ya retry hone par user ko payment ka confirmation SMS 3 baar ja sakta hai (Customer panic!).
* **Idempotency Architecture with Redis & DB:**
  1. Producer request me `idempotency_key` bhejta hai:
     $$\text{idempotency\_key} = \text{MD5}(\text{userId} + \text{eventType} + \text{orderId})$$
     Example: `IDEM-USER101-ORDER-9921`
  2. Dispatch worker execute karne se pehle Redis me atomic check karta hai:
     ```bash
     SET notification:IDEM-USER101-ORDER-9921 "PROCESSING" NX EX 86400
     ```
  3. Agar key already present hai, worker immediately skip (ACK) kar deta hai $\rightarrow$ Duplicate execution prevented!

---

### Q4: User Notification Preferences aur Quiet Hours (DND) cross-timezone kaise calculate karein?
**Answer:**
* **Challenge:** User A London me hai (GMT), User B Mumbai me (IST). Global promotional message rat ko 2 baje user ko push notification se nahi jagana chahiye!
* **DND Execution Logic:**
  1. User database me `timezone` store hota hai (e.g., `Asia/Kolkata`).
  2. Non-critical / Promotional notifications ke liye worker current UTC time ko user ke local timezone me convert karta hai:
     ```java
     ZonedDateTime userLocalTime = ZonedDateTime.now(ZoneId.of(user.getTimezone()));
     int hour = userLocalTime.getHour();
     if (hour >= 22 || hour < 8) { // 10 PM to 8 AM
         // Defer notification: Push into Delayed Kafka Topic or Redis ZSET with future epoch score!
     }
     ```
  3. Urgent OTPs DND rules ko bypass karte hain.

---

### Q5: Third-party Providers (Twilio, SendGrid) ke Rate Limits aur Outages ko kaise handle karein?
**Answer:**
* **Token Bucket Provider Limiter:**
  - Twilio agar 100 SMS/sec limit karta hai, toh Twilio worker pool ke aage ek Redis Token Bucket limiter laga hota hai.
* **Multi-Provider Fallback Architecture:**
  - SMS ke liye do providers rakhein: Primary (Twilio) aur Backup (AWS SNS / Gupshup).
  - Agar Twilio se 5xx errors ya timeouts aate hain, **Resilience4j Circuit Breaker** open ho jata hai aur traffic automatically backup provider par switch ho jata hai!

---

### Q6: Apple APNs aur Google FCM Push Notification Pipeline me Device Tokens kaise manage karein?
**Answer:**
* **Device Token Lifecycle:**
  - User app install karta hai $\rightarrow$ Apple/Google device token return karta hai $\rightarrow$ App backend ko token bhejti hai.
  - Table: `user_devices (user_id, device_token, platform, is_active, updated_at)`.
* **Invalid Token Cleanup:**
  - Jab user app uninstall kar deta hai, APNs/FCM send API error throw karta hai: `UNREGISTERED_DEVICE` / `BadDeviceToken`.
  - Worker is error ko catch karke background me us device token ko `is_active = FALSE` mark karta hai taaki future me dead tokens par network calls na hon.

---

### Q7: Dead Letter Queue (DLQ) aur Exponential Backoff Retry Strategy kya honi chahiye?
**Answer:**
* Transient failures (e.g. temporary network drop) par turant retry karne se thundering herd problem aati hai.
* **Exponential Backoff with Full Jitter Formula:**
  $$\text{Delay} = \text{Random}(0, \min(300, 2^{\text{retryCount}} \times 2)) \text{ seconds}$$
* **DLQ (Dead Letter Queue):**
  - Agar 5 retries ke baad bhi message deliver nahi hua:
  - Message ko `notification-dlq` topic me bhej diya jata hai with error reason.
  - Support dashboard par un-delivered notifications visible hote hain for manual audit.

---

### Q8: Dynamic Personalization aur Template Engine high throughput par kaise execute karein?
**Answer:**
* **Pre-compiled Templates in Memory:**
  - Handlebars / Mustache / Thymeleaf templates ko application startup par memory me compile karke cache rakhein.
* **Variable Replacement:**
  ```json
  {
    "templateId": "ORDER_CONFIRMATION_V2",
    "params": { "name": "Sachin", "orderId": "ORD-5501", "amount": "₹1,499" }
  }
  ```
  In-memory string substitution executes in microseconds (< 50 microseconds per message).

---

### Q9: Delivery Status Tracking & Webhooks Analytics (Delivered, Opened, Clicked) kaise track karein?
**Answer:**
```
[ User opens Email / SMS link ]
              │
              ▼
[ SendGrid / Twilio Webhook HTTP POST ]
              │
              ▼
[ Webhook Ingestion Gateway ] ──> [ Kafka Topic: 'notification-events' ]
                                                │
                                                ▼
                                     [ ClickHouse OLAP DB ]
                                     (Query: Delivery Rate, Open Rate, Bounce Rate)
```
Email me 1x1 transparent tracking pixel aur unique redirect link wrapping se email opens aur click-through rates (CTR) track hote hain.

---

### Q10: 10 Million Users ko Flash Sale Notification 10 minute me deliver karne ke liye Fan-out kaise scale karein?
**Answer:**
* **The Math:**
  $$10,000,000 \text{ notifications} / 600 \text{ seconds} \approx \mathbf{16,666 \text{ notifications/second}}.$$
* **Distributed Batch Fan-out:**
  1. Main job user table ko pagination me nahi, balki **ID ranges** me split karti hai (Worker 1: User 1-100k, Worker 2: User 100k-200k).
  2. FCM / APNs ke **Batch APIs** use karein (FCM allows up to 500 device tokens in a single HTTP/2 request!).
  3. Instead of 10M network calls, sirf $\frac{10,000,000}{500} = 20,000 \text{ batch API calls}$ lagti hain!
  4. 50 parallel worker pods 20,000 batch requests ko 2 minute ke andar easily dispatch kar dete hain.
