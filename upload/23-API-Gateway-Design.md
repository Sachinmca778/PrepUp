# 🚪 System Design: Enterprise API Gateway (Kong / Spring Cloud Gateway)

> **Important Concepts:** Reactive Non-Blocking I/O (Netty), Edge Authentication (JWT), Dynamic Routing, Circuit Breaking, Request Aggregation (BFF), Canary Traffic Splitting.

---

## 🏛️ High-Level Architecture

```
[ Clients (Web, Mobile, 3rd Party) ]
                  │ (HTTPS / TLS 1.3 Termination)
                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    ENTERPRISE API GATEWAY                       │
│                                                                 │
│  ┌───────────────────────┐             ┌─────────────────────┐  │
│  │ SSL / WAF / DDoS Guard│             │ Global Rate Limiter │  │
│  └───────────┬───────────┘             └──────────┬──────────┘  │
│              │                                    │             │
│              ▼                                    ▼             │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │               JWT AUTHENTICATION & VALIDATION             │  │
│  │  (Verify signature, extract roles, inject X-User-Id header)│  │
│  └───────────────────────────┬───────────────────────────────┘  │
│                              │                                  │
│                              ▼                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                 DYNAMIC ROUTING & LOAD BALANCING          │  │
│  │         (Service Discovery: Eureka / Consul / K8s DNS)    │  │
│  └───────────┬───────────────────────┬───────────────────────┘  │
└──────────────┼───────────────────────┼──────────────────────────┘
               │                       │
               ▼                       ▼
      [ Order Service Pods ]   [ Inventory Service ]
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: API Gateway ka primary purpose kya hota hai aur Monolith vs Microservices me iska role kaise badalta hai?
**Answer:**
Microservices me agar client (Mobile App) 50 alag microservices se direct baat kare, toh:
1. 50 alag network calls se mobile battery aur mobile data waste hoga.
2. Har microservice me alag se Authentication, CORS, Rate Limiting ka boilerplate code duplicate hoga.
3. Internal microservice endpoints change hone par mobile app break ho jayegi.
* **API Gateway Role:**
  Single unified front door (Reverse Proxy) jo edge concerns handle karta hai:
  - **Security:** SSL termination, JWT verification, DDoS protection.
  - **Routing:** Path-based (`/api/v1/orders` $\rightarrow$ Order Service) and Header-based routing.
  - **Traffic Control:** Rate limiting, circuit breakers, retry logic.

---

### Q2: Reactive Non-Blocking I/O (Netty): Gateway par Tomcat 1-thread-per-request model kyun fail hota hai?
**Answer:**
* **Blocking Servlet Container (Tomcat):**
  - Har incoming connection ek OS thread consume karta hai (Default ~200 threads).
  - Agar downstream service 2 second slow ho, 200 threads sleep/wait me block ho jayenge $\rightarrow$ **Thread Starvation**, naye users ko 504 Gateway Timeout!
* **Non-Blocking Event Loop (Netty / Spring Cloud Gateway):**
  - **Epoll Event Loop Model:** Sirf CPU cores ke barabar threads hote hain (e.g. 8 ya 16 threads).
  - Request aati hai, network socket register hota hai, aur thread turant doosre user ko serve karne chala jata hai. Downstream se data aane par OS event trigger hota hai aur response stream ho jata hai.
  - A single gateway node can comfortably handle **100,000+ concurrent idle connections** with minimal RAM!

---

### Q3: Edge Authentication & Claims Propagation: Downstream microservices ko user identity kaise pata chalti hai?
**Answer:**
* **Centralized Verification at Gateway:**
  1. Client bhejta hai: `Authorization: Bearer eyJhbGciOi...`
  2. Gateway JWT token ka cryptographic signature (RSA/HMAC) aur expiration check karta hai.
* **Header Enrichment Pattern:**
  - Gateway verified claims ko decode karta hai aur downstream internal network request me custom trusted headers inject karta hai:
    ```http
    X-User-Id: 10928
    X-User-Roles: ROLE_CUSTOMER,ROLE_PREMIUM
    X-Tenant-Id: enterprise_org_99
    ```
  - Downstream services ko heavy cryptographic verification dubara nahi karni padti; woh seedhe `@RequestHeader("X-User-Id")` read karti hain!

---

### Q4: Dynamic Route Discovery (Service Registry Integration):
**Answer:**
Static IP addresses config file me hardcode karna Kubernetes environment me fail ho jata hai (Pods randomly die and get new IPs).
* **Dynamic Resolution:**
  - Gateway **Kubernetes CoreDNS** ya **Netflix Eureka / HashiCorp Consul** se integrate hota hai.
  - Config:
    ```yaml
    spring:
      cloud:
        gateway:
          routes:
            - id: order-service
              uri: lb://order-service # lb:// triggers client-side load balancing
              predicates:
                - Path=/api/v1/orders/**
    ```
  - Incoming request load-balancer ke zariye healthy downstream pods me round-robin distribute ho jaati hai.

---

### Q5: Circuit Breaking & Graceful Fallback at Gateway:
**Answer:**
Agar Recommendation Service crash ho jaye:
* Gateway par **Resilience4j Circuit Breaker Filter** configured hota hai:
  - Agar failure rate $> 50\%$ ho, circuit breaker **OPEN** ho jata hai.
  - Gateway downstream call karna band kar deta hai aur instant local fallback execute karta hai:
    `GET /api/v1/recommendations` $\rightarrow$ Returns static cached trending items (`200 OK`) instead of letting the user see an ugly 500 error!

---

### Q6: Backend For Frontend (BFF) Pattern & Response Aggregation:
**Answer:**
* **The Problem:** Mobile screen ko render karne ke liye 3 cheezein chahiye: User Profile, Active Orders, Loyalty Points.
* **BFF Gateway Aggregator:**
  - Client sends **1 single HTTP request:** `GET /mobile/dashboard`.
  - Gateway internally 3 microservices ko **parallel reactive calls (`Mono.zip`)** karta hai:
    $$\text{Parallel Calls: } \text{Profile Service} \ || \ \text{Order Service} \ || \ \text{Loyalty Service}$$
  - Teeno responses ko single compact JSON payload me stitch karke mobile ko bhejta hai in < 150ms.

---

### Q7: Centralized CORS, HSTS & Security Headers:
**Answer:**
Individual microservice developers CORS headers configure karna bhool sakte hain.
* Gateway central level par strict security headers enforce karta hai:
  ```http
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Access-Control-Allow-Origin: https://myfrontend.com
  ```
  Internal services external browser vulnerabilities se immune rehti hain.

---

### Q8: Canary Deployment & Weighted Traffic Splitting:
**Answer:**
Zero-downtime release me naye version (v2) ko 100% users par ek sath release karna risky hai.
* **Weight-Based Predicate in Gateway:**
  ```yaml
  routes:
    - id: order-service-v1
      uri: lb://order-service-v1
      predicates:
        - Weight=orders_group, 90 # 90% traffic to stable v1
    - id: order-service-v2
      uri: lb://order-service-v2
      predicates:
        - Weight=orders_group, 10 # 10% canary traffic to v2
  ```
  DevOps team Grafana me v2 ke error rates monitor karti hai; sab stable hone par weight 100% kar diya jata hai.

---

### Q9: Protocol Translation (HTTP/JSON to Internal gRPC):
**Answer:**
* External clients (Browsers/Mobile) standard JSON over HTTP REST API pasand karte hain.
* Internal microservices high-performance binary **gRPC over HTTP/2** use karti hain (7x faster serialization, multiplexed single TCP connection).
* API Gateway **Protocol Translation Engine** ka kaam karta hai: Incoming JSON ko Protocol Buffers (Protobuf) me convert karke internal gRPC microservice ko bhejta hai.

---

### Q10: Distributed Tracing Injection at Edge:
**Answer:**
Har request jab pehli baar internet se Gateway par aati hai:
- Gateway check karta hai kya client ke paas `traceparent` header hai.
- Agar nahi hai, toh Gateway ek globally unique **Trace ID** generate karta hai aur request context me bind karta hai.
- Yeh Trace ID downstream sabhi microservices, Kafka topics aur logs me propagate hota hai for complete end-to-end request auditability.
