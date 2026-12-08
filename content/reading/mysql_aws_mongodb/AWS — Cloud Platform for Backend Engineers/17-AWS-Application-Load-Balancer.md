# AWS Application Load Balancer (ALB) – Complete Notes

> **AWS Learning – Beginner to Production & Interview Level**

Let's learn **Application Load Balancer (ALB)** from scratch, using your Spring Boot backend application as a real-world example.

We'll cover what ALB is, why we need it, how it works, its architecture, listeners, rules, target groups, health checks, practical AWS configuration, and interview questions.

---

## PART 1: Understanding Application Load Balancer

### 1. What is a Load Balancer?

A **Load Balancer** distributes incoming application traffic across multiple servers.

Imagine your Spring Boot application is running on one EC2 instance.

- Initially, 100 users access your application. Everything works fine.
- But suddenly, 50,000 users start sending requests.
- One EC2 instance might not be able to handle all these requests.

**Solution:** Run multiple EC2 instances and use a Load Balancer to distribute incoming traffic between them.

![How to Create an Auto-Scaling Group of EC2 Instances for High Availability! | by Chanel | Nerd For Tech | Medium](https://images.openai.com/static-rsc-4/L2gCUZuVxguBcnNsuL5mKYM5BHdN-cFO3rqFtuzOSKD2kJHOdyzCf3IbtQ8btntabkz8zSiGVXJHdNVTEbb7KbigJl_S96HmkfcvZ1E32zzJYk5KPKkQKYA7szuVQg4j3cFN33rhfppI3RGRROcxc-mY1_WwiQJTQflwy2815QY?purpose=inline)

Source: [medium.com](https://medium.com/nerd-for-tech/how-to-create-an-auto-scaling-group-of-ec2-instances-for-high-availability-2931042789ad?utm_source=chatgpt.com)

#### Simple real-life example

Imagine a bank with three counters:

- **Counter 1:** Handles customer requests.
- **Counter 2:** Handles customer requests.
- **Counter 3:** Handles customer requests.

A person at the entrance directs customers to available counters.
The person at the entrance is like a **Load Balancer**.
Instead of sending everyone to one counter, customers are distributed across all three counters.

Similarly, **ALB** distributes incoming requests across multiple EC2 instances.

---

### 2. What is AWS Application Load Balancer?

**ALB** stands for **Application Load Balancer**.

It is an AWS Elastic Load Balancing service that distributes incoming **HTTP** and **HTTPS** traffic across multiple targets based on application-level information.

It operates at **Layer 7 (Application Layer)** of the OSI model.

It understands HTTP/HTTPS requests and can route traffic based on:

- URL path
- Hostname
- HTTP headers
- Query strings
- HTTP request methods
- Source IP address

#### Example

Suppose your application has these APIs:

```text
api.example.com/users
api.example.com/payments
api.example.com/products
```

You can configure ALB rules to route requests to different backend target groups.
This is one of the biggest advantages of ALB.

![Use of API Gateway, Load Balancer, and Service Mesh in Modern Microservices Architecture](https://images.openai.com/static-rsc-4/wWri6Q3cxAFcW9wObp9PRIl9xTcbqA3vNZNV4kGD347yv4v-Mw8AdXkCBthzOIB6VT9Wp2JLLC9K1ug9octqMxdSW1gEIcLKBkdpmOQ582TfcRrU-UxM-wn9nEMnNAB3YWrdnT6jVKydEe1F8I15Et9SyD5YPHJuELLb5Gi2mlg?purpose=inline)

Source: [linkedin.com](https://www.linkedin.com/pulse/use-api-gateway-load-balancer-service-mesh-modern-anand-manikiam?utm_source=chatgpt.com)

> **Interview answer:**
> "Application Load Balancer is an AWS-managed Layer 7 load balancing service. It distributes HTTP and HTTPS traffic across multiple targets and supports intelligent routing based on URL paths, hostnames, headers and other application-level information."

---

### 3. Why do we need ALB?

Let's understand the problems without ALB.

#### Without Load Balancer

Suppose you have three EC2 instances:

- `EC2-A`
- `EC2-B`
- `EC2-C`

Users need to know which EC2 instance to access.

**Problems:**

- You need to manage server endpoints.
- Traffic may become unevenly distributed.
- If one server fails, users may still send requests to it.
- Adding and removing servers becomes more complicated.
- SSL/TLS certificate management becomes harder across multiple servers.

#### With ALB

- Users access one common endpoint.
- ALB distributes requests to healthy targets.
- Unhealthy targets stop receiving new requests.
- ALB integrates with Auto Scaling Groups.
- SSL/TLS termination can happen at the Load Balancer.

**Main benefit:** High availability, intelligent routing, traffic distribution, and simplified backend management.

---

## PART 2: Complete ALB Architecture

### 4. How does ALB work internally?

This is the most important diagram to understand:

```text
Users / Clients (Browser, Android app, iOS app, API clients)
        │
        ▼
Route 53 (DNS resolves api.example.com to the ALB endpoint)
        │
        ▼
Application Load Balancer (Layer 7 — Receives HTTP/HTTPS requests)
        │
        ▼
Listener (Port 80 / 443) ──► Rules (Path / Host / Header)
        │
        ▼
Target Groups (Backend target collections)
   ├── EC2-A (Healthy · Spring Boot)
   ├── EC2-B (Healthy · Spring Boot)
   └── EC2-C (Healthy · Spring Boot)
```

ALB selects a healthy registered target from the matching Target Group.

Let's understand every component one by one.

---

### 5. What is a Listener?

A **Listener** is a process that checks for incoming connection requests on a specified protocol and port.

Think of a Listener as the **entry gate** of your ALB.

| Listener | Purpose |
| :--- | :--- |
| `HTTP : 80` | Accepts HTTP requests |
| `HTTPS : 443` | Accepts secure HTTPS requests |

Suppose a user visits:

```text
https://api.example.com
```

The request reaches ALB on port `443`.
The **HTTPS Listener** receives the request and evaluates its configured rules.

![Creating a web application using AWS Auto Scaling and Elastic Load Balancer (ELB) - DEV Community](https://images.openai.com/static-rsc-4/7UhMym1TqtpBDuWKzL6OvzxrmBQmH87i8Iw_GATgvMvrYFF2cEvQaVk2SLyc9EzwDLHAzXswsGsVPvtGbEzqP9OF5Afh_ck7M6pFrjmz7WpZXpQwpJT6yBySU5QflcPFFWjrbE0OZyXJrnrcMruA_HYGEyL1NlRjPgTN7NPAFfE?purpose=inline)

Source: [dev.to](https://dev.to/dhee-cloud/creating-a-web-application-using-aws-auto-scaling-and-elastic-load-balancer-elb-4j60?utm_source=chatgpt.com)

#### How does a Listener work?

1. Client sends a request.
2. Request reaches ALB.
3. Listener accepts the request on its configured port.
4. Listener evaluates its rules.
5. ALB performs the configured action.
6. Request is forwarded to a Target Group or another configured destination.

> **Important:** A Listener does not itself represent an EC2 instance. It is the entry point that determines what ALB should do with incoming requests.

---

### 6. What are Listener Rules?

**Listener Rules** determine where requests should go based on request conditions.
This is one of the most powerful features of ALB.

Let's use a real application example.
Suppose your company has three backend services:

- **User Service**
- **Payment Service**
- **Product Service**

You can route requests based on URL paths:

```text
Incoming requests
        │
        ▼
Application Load Balancer (HTTPS Listener : 443)
        │
        ├── Rule 1 (Priority 10): Path = /users/*    ──► User Target Group (User Service EC2 instances)
        ├── Rule 2 (Priority 20): Path = /payments/* ──► Payment Target Group (Payment Service EC2 instances)
        └── Rule 3 (Priority 30): Path = /products/* ──► Product Target Group (Product Service EC2 instances)
```

#### Example requests

| Incoming URL | Destination |
| :--- | :--- |
| `/users/101` | User Target Group |
| `/payments/501` | Payment Target Group |
| `/products/25` | Product Target Group |

#### Different types of routing conditions

| Routing condition | Example |
| :--- | :--- |
| Path-based | `/users/*` |
| Host-based | `admin.example.com` |
| HTTP Header | `X-App-Version: v2` |
| Query string | `?version=2` |
| HTTP method | `GET`, `POST` |
| Source IP | Specific client IP range |

#### What is a Default Rule?

Every Listener has a **default rule**.
If no other rule matches the request, ALB executes the default action.

For example:

```text
If path = /users/*    → User Target Group
If path = /payments/* → Payment Target Group
Otherwise             → Default Target Group
```

Rules are evaluated in **priority order**, with lower numerical priority values evaluated first. The default rule is evaluated last.

---

### 7. What is a Target Group?

A **Target Group** is a logical collection of backend targets where ALB forwards incoming requests.

Think of it as a group of backend servers.

For example: `springboot-backend-target-group` contains:

- `EC2-A`
- `EC2-B`
- `EC2-C`

All three instances are running your Spring Boot application on port `8080`.

![How I Built a Self-Healing Scalable System on AWS with Auto Scaling and ALB | by Bhagya Rana | Medium](https://images.openai.com/static-rsc-4/mR563M7xo5AFDVFEVPTgveY_K5pBLEdbefi75oOIqjVbmmzRkvIwPemrpm5jsFIPRcB4OGyidUChHnk6Cf0NyjUb7QFtDAXIf_5aE9RZeNxZQdvH616ZokhhnTDkucS8t8M5i3glEHXgZxrGOzaCH_XKpFQntgNDsJz-07OR9jE?purpose=inline)

Source: [medium.com](https://medium.com/%40bhagyarana80/how-i-built-a-self-healing-scalable-system-on-aws-with-auto-scaling-and-alb-2e526d02deb8?utm_source=chatgpt.com)

#### Target Group configuration

| Configuration | Example |
| :--- | :--- |
| Target Group Name | `backend-tg` |
| Target Type | `Instances` |
| Protocol | `HTTP` |
| Port | `8080` |
| Health Check Protocol | `HTTP` |
| Health Check Path | `/actuator/health` |
| VPC | Your application VPC |

#### Types of targets

ALB Target Groups support different target types:

- **Instances:** EC2 instances registered using instance IDs.
- **IP addresses:** Backend targets registered using IP addresses.
- **Lambda functions:** Requests can be forwarded to Lambda functions.

For your Spring Boot EC2 architecture, **Instance** target type is a good starting point.

> **Important:** The Target Group is not the same as an Auto Scaling Group.

| Target Group | Auto Scaling Group |
| :--- | :--- |
| Manages registered traffic destinations | Manages EC2 instance capacity |
| Routes requests to healthy targets | Launches and terminates EC2 |
| Works with ALB | Works with Launch Templates |
| Can register targets from an ASG | Can automatically register instances with a Target Group |

#### How ASG and Target Group connect

```text
Launch Template (AMI + EC2 configuration)
        │
        ▼
Auto Scaling Group (Launches and manages EC2 instances)
        │
        ▼
Target Group (Registers ASG instances as targets)
        │
        ▼
Application Load Balancer (Routes requests to healthy targets)
```

When an ASG launches a new instance, it can automatically register that instance with its associated Target Group. When the instance is removed, it is deregistered.

---

### 8. What is a Health Check in ALB?

A **Health Check** is a mechanism that checks whether a registered target is healthy and able to handle requests.

This is extremely important in production.

Let's assume you have three EC2 instances:

| EC2 | Application status |
| :--- | :--- |
| `EC2-A` | Running |
| `EC2-B` | Running |
| `EC2-C` | Application crashed |

All three EC2 instances may be running at the infrastructure level, but `EC2-C`'s Spring Boot application is not responding.

**How will ALB know?** Through **Health Checks**.

![ALBがサポートしたヘルスチェックログをCloudFormationで設定して確認してみた | DevelopersIO](https://images.openai.com/static-rsc-4/LFv4BOZZR3a8SJ-38JsoNyc9kTaA2mMYdLXSvi7QiiUtpLZIzGEfzHR6jcnnfOtquESWHSYxudgqNamX_4fdJe9-GRwDnGZGbnvH9EM6p0e9MstTZcHCGaibttLWVzKxqKlnTMlaBrXVs4LJbV8RNlbcCWcLJ_z5zOkonjTPBg8?purpose=inline)

Source: [dev.classmethod.jp](https://dev.classmethod.jp/articles/alb-health-check-logs-release/?utm_source=chatgpt.com)

#### How does it work?

Suppose your Spring Boot application provides this endpoint:

```http
GET /actuator/health
```

It returns:

```json
{ "status": "UP" }
```

ALB sends health-check requests to registered targets at configured intervals.

```text
EC2-A → HTTP 200 → Healthy
EC2-B → HTTP 200 → Healthy
EC2-C → Timeout  → Unhealthy
```

ALB stops routing normal requests to `EC2-C` while it is unhealthy, assuming healthy targets are available.

#### Important Health Check configurations

| Setting | Example | Meaning |
| :--- | :--- | :--- |
| Protocol | `HTTP` | Health-check protocol |
| Port | `Traffic port` | Uses target's traffic port |
| Path | `/actuator/health` | Endpoint to check |
| Interval | `30 seconds` | Time between checks |
| Timeout | `5 seconds` | Maximum response time |
| Healthy threshold | `2` | Consecutive successes |
| Unhealthy threshold | `2` | Consecutive failures |
| Success codes | `200` | Accepted HTTP response |

> These are example settings; actual defaults and allowed ranges depend on the target group configuration.

#### Target Health Status

| Status | Meaning |
| :--- | :--- |
| `Initial` | Registration or initial checks in progress |
| `Healthy` | Target passed health checks |
| `Unhealthy` | Target failed health checks |
| `Draining` | Target is being deregistered |
| `Unused` | Target is not currently eligible for traffic |

> **Interview question: What happens when an EC2 instance becomes unhealthy?**
> "ALB detects the failure through target group health checks and stops routing new requests to that target. If the Target Group is associated with an Auto Scaling Group and ELB health checks are enabled, ASG can replace the unhealthy instance."

---

## PART 3: Important ALB Features

### 9. What is SSL/TLS Termination?

This is an important concept for backend developers.

Suppose your users access:

```text
https://api.example.com
```

HTTPS means communication is encrypted using TLS.
But where should SSL/TLS encryption be handled?

- One option is to configure HTTPS individually on every EC2 instance.
- Another option is to configure HTTPS at ALB.

This is called **SSL/TLS Termination**.

![Data-in-transit Encryption on AWS - CloudTechPro Knowledge Base](https://images.openai.com/static-rsc-4/98OcvbnIxtCb7LRQoorNVpDmJlYEBBDgjZP_4ujLSU-Iz8csO-qeeSr7oHAhnjmmYwLcAKrl3nvvokM4RZOwffOoBGjIJl5BcnV44FwLWEQJlwm8k1bkzezg7oeEVnCLE8_zl3qGEFmDq8sxOBO7LtvKuzRwOhZUUcCEN9_8jSQ?purpose=inline)

Source: [cloudtechpro.com.hk](https://cloudtechpro.com.hk/kbase/cloud-security-on-aws/data-in-transit-encryption-on-aws/?utm_source=chatgpt.com)

#### How does it work?

1. User sends an HTTPS request.
2. ALB receives the encrypted request on port `443`.
3. ALB uses an SSL/TLS certificate to establish a secure connection.
4. ALB decrypts the request.
5. ALB forwards the request to your backend EC2 instance.

```text
User
  │
  │ HTTPS : 443
  ▼
Application Load Balancer
  │
  │ HTTP : 8080
  ▼
Spring Boot EC2
```

#### Where do we get the SSL certificate?

**AWS Certificate Manager (ACM).**

Example:

- **Domain:** `api.example.com`
- **Certificate:** ACM certificate
- **Listener:** `HTTPS 443`
- **Target Group:** `HTTP 8080`

> **Important:** HTTPS between the client and ALB does not automatically mean traffic between ALB and EC2 is encrypted. For end-to-end encryption, configure HTTPS between ALB and backend targets as well.

> **Interview answer:**
> "SSL/TLS termination means handling HTTPS encryption and decryption at the Load Balancer instead of configuring SSL certificates individually on every backend server. We can use AWS Certificate Manager to attach a certificate to the ALB HTTPS Listener."

---

### 10. What is Sticky Session?

**Sticky Sessions** are also called **Session Affinity**.

Normally, ALB distributes requests across registered targets:

```text
Request 1 → EC2-A
Request 2 → EC2-B
Request 3 → EC2-C
```

But suppose a particular user needs to keep communicating with the same backend instance.
Sticky Sessions help route that user's subsequent requests to the same target using **cookies**.

![Stop Crashing on Black Friday: A Deep Dive into L4 vs. L7 Load Balancing | by Codeshbhai | Jan, 2026 | Medium](https://images.openai.com/static-rsc-4/gfpAE9i1ppaiYYXoPM7_i3LrP0NSr3AzvOHqSPFoT1YfJDr5-TBIEbmLsgyUTLWvEMHWluxVHA3k0kqSAtwIbznNVoyVQy8krQmCJlxbTvfaLS8NdffNx-vUW_-Nhhiup29-1zTX96ENyFN3-hBrFoR1FCPMaT-Vv-ZmskakNEI?purpose=inline)

Source: [medium.com](https://medium.com/%40codeshbhai/stop-crashing-on-black-friday-a-deep-dive-into-l4-vs-l7-load-balancing-768c536a6956?utm_source=chatgpt.com)

#### Example

```text
User A → EC2-A
User A → EC2-A
User A → EC2-A
User B → EC2-B
User B → EC2-B
```

#### Why do we need Sticky Sessions?

Suppose your application stores login session information in the local memory of `EC2-A`.
If the next request reaches `EC2-B`, that instance might not know the user's session.
Sticky Sessions can help keep requests on the same instance.

However, sticky sessions are **not** the best solution for scalable session management.

For a Spring Boot production application, prefer:

- **Stateless JWT authentication**
- **Shared session storage** such as **Redis**
- **Shared persistent storage** where required

Sticky sessions can create uneven traffic distribution and do not protect sessions if the selected instance fails.

---

### 11. What is Path-Based Routing?

**Path-based routing** allows ALB to send different URL paths to different backend services.
This is particularly useful for microservices architecture.

```text
One domain: api.example.com
        │
        ▼
Application Load Balancer (HTTPS : 443)
        │
        ├── /users/*    ──► User Service (EC2 instances)
        └── /payments/* ──► Payment Service (EC2 instances)
```

Example API endpoints:

```text
https://api.example.com/users
https://api.example.com/payments
https://api.example.com/products
```

Each service can have its own Target Group.

**Benefits:**

- One common domain
- Different backend services
- Independent scaling
- Centralized HTTPS entry point
- Easier microservices traffic management

---

### 12. What is Host-Based Routing?

**Host-based routing** sends traffic to different Target Groups based on the hostname.

Example:

- `admin.example.com`
- `api.example.com`
- `seller.example.com`

| Hostname | Target Group |
| :--- | :--- |
| `admin.example.com` | Admin Service |
| `api.example.com` | Backend API |
| `seller.example.com` | Seller Service |

![amazon web services - How to do port forwarding in AWS ALB - Stack Overflow](https://images.openai.com/static-rsc-4/uCNhvTM5KmXvFX8GW-NnAA1ShpZ8f7nzchQHWF95xTw79d0YJ7c1qy9GdDE4Y5KfDgJb3kn2TxO4ccr9f5qdXfEw3DoBNgjHcpQFccNVpD-DRxRmypBZD9YkAGRuXF92H9DfXQ5Mst7kajaarn9e2Dg_PDbxWpt-linGeGnVRbA?purpose=inline)

Source: [stackoverflow.com](https://stackoverflow.com/questions/57922025/how-to-do-port-forwarding-in-aws-alb?utm_source=chatgpt.com)

#### Difference between Path-Based and Host-Based Routing

| Path-based routing | Host-based routing |
| :--- | :--- |
| Checks URL path | Checks hostname |
| `/users/*` | `api.example.com` |
| `/payments/*` | `admin.example.com` |
| Useful for service paths | Useful for multiple domains |

---

## PART 4: Types of AWS Load Balancers

### 13. ALB vs NLB vs Gateway Load Balancer vs Classic Load Balancer

AWS provides different types of Load Balancers:

#### Application Load Balancer (ALB)

![AWS Application Load Balancer (ALB) 使用時の注意点 | 大阪のAWSパートナー | ターン・アンド・フロンティア](https://images.openai.com/static-rsc-4/5fbOAgdONQgXRE6Z03PCMu1d7OHXttmaAjCUjdYNd4rw3vtZvvGOtu_VYtbbTJyVMWEWQ4yUBMrYP-H2B7QIrxV3nJfsoziMNAWJ4npbSsEhHGMeENXiLUDeRpU63VwyQZiiE4LfGogFFHbwytR_6ZMWTRPK8oYNRlKtCZB_HhU?purpose=inline)

- **Layer 7**
- HTTP, HTTPS, path-based routing, host-based routing.

#### Network Load Balancer (NLB)

![Workload Architecture - ELB Best Practices Guides](https://images.openai.com/static-rsc-4/B3EWhJ8MLlQ3RW71YQWBM-Jr6LkE1Im-iYr__BGr1CTVjFqdhGrRf3HdYlwpqbN5MU2-QTjkB6b19TTAWXFCYTY7wrMeOwanWHcnM48hBun1Jze9rbpMnDdp_9iA74tNk3QYyow3-v8OCj1upVwv24m5lzqd_UOcmtZIRQ2HYEw?purpose=inline)

- **Layer 4**
- TCP, UDP, TLS, and QUIC traffic, high-performance network-level load balancing.

#### Gateway Load Balancer (GWLB)

![AWS Gateway Load Balancer 1O1. Digital equipment such as firewalls… | by Piyush Jalan | Medium](https://images.openai.com/static-rsc-4/su8vh5PJ5OYmLR3xQQunpWW2mxvP5DR7DRSRo2aKF9ip3e6Ywf_VFTAJnpZiYkuMV480YI7fAUZJG9LrfQTZHk4Vvv9EVCVphhsnI7rBvIuIIoxByI5HyJsxV27mR49r3agejB5Kn672R1pEQARDA6XpLigw4-AJOlz1qpuRFs0?purpose=inline)

- **Layer 3**
- Distributes traffic to virtual network appliances, such as firewalls.

#### Classic Load Balancer (CLB)

![Aws Icon Png at GetDrawings | Free download](https://images.openai.com/static-rsc-4/hYct6q5GIEvjupE4oR2EW-XQNhlS1DFJBh7h6JE0Y_fFJNtFR_yUAp0Sz7k0-yKSruSZ2MncI52J2N3HHRDFbTmgRB3II-ljaXb9kTMSDhIhxZ3U2VQlvpd4pY0tbN_TAAQZDXQ5xhNHZ7W6g1A_LIKpUWTWFDQSvrD6MhX-kiI?purpose=inline)

- **Legacy**
- Older generation supporting basic Layer 4 and Layer 7 load balancing.

#### Comparison table

| Feature | ALB | NLB |
| :--- | :--- | :--- |
| OSI Layer | `7` | `4` |
| HTTP/HTTPS | Yes | TCP/TLS-based forwarding |
| Path-based routing | Yes | No |
| Host-based routing | Yes | No |
| Protocols | HTTP/HTTPS | TCP/UDP/TLS/QUIC |
| Main use | Web applications, APIs | High-performance network traffic |

#### Which one should you use?

- Spring Boot REST API → **ALB**
- Microservices using HTTP → **ALB**
- TCP-based application needing Layer 4 routing → **NLB**
- Security appliance fleet → **GWLB**

---

### 14. What is Internet-Facing vs Internal ALB?

There are two important ALB schemes.

#### A. Internet-Facing ALB

An **Internet-facing ALB** is reachable from the internet through its public-facing addresses.

```text
Public Internet
       │
       ▼
Internet-facing ALB
       │
       ▼
Private EC2 instances
```

**Use cases:**

- Public websites
- Mobile application APIs
- Public e-commerce websites

#### B. Internal ALB

An **Internal ALB** is accessible through private network connectivity, such as within a VPC.

```text
Internal Application
       │
       ▼
Internal ALB
       │
       ▼
Private EC2 instances
```

**Use cases:**

- Internal company dashboards
- Private microservices
- Internal APIs

![Bot Verification](https://images.openai.com/static-rsc-4/FdM4pqafRuv_fWmYq3_hNK9F9cUkTPTzGvfBWw1JXQ02xADFwHwfyFXrB1UCGXglrT28wo3yK6NYNeK1mQ-BebaY5rCryXl4i2B4MI_52zaCyA2RJ2xMNWU08H7SA4kTiU-3s9Bm4wT-CEcD8Xq08FTcms1HSarkYVkrZ6Ml4y4?purpose=inline)

Source: [shiftgearx.com](https://shiftgearx.com/automate-sap-web-dispatcher-deployment-with-aws-launch-wizard/?utm_source=chatgpt.com)

> **Important:** An Internet-facing ALB does not mean your EC2 instances need public IP addresses. You can keep backend EC2 instances in private subnets and allow traffic from the ALB security group.

---

## PART 5: Security Configuration

### 15. ALB Security Groups

This is one of the most important practical topics.

Suppose your architecture is:

```text
Internet
   │
   ▼
ALB : 443
   │
   ▼
EC2 : 8080
```

You should configure two Security Groups.

#### ALB Security Group

| Direction | Protocol | Port | Source |
| :--- | :--- | :--- | :--- |
| Inbound | HTTPS | `443` | `0.0.0.0/0` |
| Outbound | HTTP | `8080` | `Backend SG` |

#### EC2 Security Group

| Direction | Protocol | Port | Source |
| :--- | :--- | :--- | :--- |
| Inbound | Custom TCP | `8080` | `ALB Security Group` |
| Inbound | SSH | `22` | Trusted admin IP, if needed |

![The Most Incredible Article About AWS Networking Essentials](https://images.openai.com/static-rsc-4/-7xxmPPhCvzgTxIETDCQq5wV2GbLs1ODRHMeOndnHQzRdEXdmHe04z_3msDwQ-EfkphMhroQa_DYGKH_GsQr6kCGEQIK1cA-W0x1r4NpO02vGVRhE8BbCVzy-X7TTj23K0c92NO4zVXq0xqVWXCURFebCs45uE7VFrmfw-mOXwk?purpose=inline)

Source: [dzone.com](https://dzone.com/articles/the-most-incredible-article-about-aws-networking-e?utm_source=chatgpt.com)

#### Why use ALB Security Group as EC2 source?

Because we want users to access our application through ALB, not directly through EC2.
The EC2 instance should accept application traffic only from the ALB security group.
This gives us better network isolation.

**Remember:**

- ALB SG allows public HTTPS traffic.
- EC2 SG allows application traffic from ALB SG.
- EC2 instances can remain in private subnets.

---

## PART 6: Practical – Create ALB Using AWS Console

### 16. Step-by-step implementation

Let's create an ALB for your Spring Boot backend.

#### Hands-on AWS project prerequisites

- An AWS VPC
- Two suitable subnets in different Availability Zones
- Two EC2 instances running your Spring Boot application, or an ASG
- A backend Security Group
- A Target Group

#### Step 1: Open EC2 Dashboard

Navigate:

`AWS Console → EC2 → Load Balancers`

Click **Create Load Balancer**.

![How to create an Application Load Balancer on AWS](https://images.openai.com/static-rsc-4/L3CE4Kb3WRbfyBdOR-3gG3-Z8f01bjfJkY1mhqWd5XV6OT9iP5GnRpzo1Lg4ThzHB_f4MScZ2ZXlIYY7qG-iFD22W0U_mdM_Uw90aK3q37_2TL4okousvN5NQdZ4aPyK9KpZed9_6zWWysgyROgl7UWwuXT959KBPrNLKW52mwA?purpose=inline)

Source: [howtoforge.com](https://www.howtoforge.com/how-to-create-an-application-load-balancer-on-aws/?utm_source=chatgpt.com)

Select: `Application Load Balancer → Create`

#### Step 2: Basic Configuration

| Field | Value |
| :--- | :--- |
| Load Balancer Name | `springboot-alb` |
| Scheme | `Internet-facing` |
| IP Address Type | `IPv4` |
| Load Balancer Type | `Application Load Balancer` |

#### Step 3: Configure Network Mapping

Select:

- Your VPC
- Availability Zone A – Public Subnet A
- Availability Zone B – Public Subnet B

![Guided Lab: Creating Your First Application Load Balancer - Tutorials Dojo](https://images.openai.com/static-rsc-4/DYaKA-44drDOz9v7Tt2aPpYj4zCpMWyMb_WUSBTXsiPQUfoaadpzFpx_NmLgkpqa136Ex_RGF0rPLh3NGmQcUY-uWI08W-vGnAdVFN1t8NNj9DGzzdGv5IXmhPYlaEqieLpGiOcVAv-KPnw01MhPMjBm1GX23D-TazOztY3uLAQ?purpose=inline)

Source: [portal.tutorialsdojo.com](https://portal.tutorialsdojo.com/courses/playcloud-sandbox-aws/lessons/creating-your-first-application-load-balancer/?utm_source=chatgpt.com)

For an internet-facing ALB, use suitable public subnets with routes to an Internet Gateway.
Your EC2 instances can remain in private subnets.

#### Step 4: Configure Security Groups

Create or select: `springboot-alb-sg`

Inbound rule:

- **Type:** `HTTPS` | **Port:** `443` | **Source:** `0.0.0.0/0`

If you also want HTTP-to-HTTPS redirection, add HTTP port `80`.

#### Step 5: Configure Listener

| Protocol | Port |
| :--- | :--- |
| `HTTP` | `80` |
| `HTTPS` | `443` |

For HTTPS, select an appropriate **ACM certificate**.

#### Step 6: Create Target Group

![Load Balancing with EC2 Apache and ALB: A Step-by-Step Guide](https://images.openai.com/static-rsc-4/T5DQIegDg7PZ_mzuTgOVu678IKim_M25zK6HaIVxv4DG67rK5n-txATQlXjllRO4vRfF72EDor8vbO-arakzRPuBq3gDK-H6C-KFOHuDpCf9eiExucuZCE3NNKVhmevuF4nO2vr3M28Q22UcKOLGOYXqzYbzZKWHe3OuQnoi0ZA?purpose=inline)

Source: [devxblog.hashnode.dev](https://devxblog.hashnode.dev/setting-up-an-application-load-balancer-with-aws-ec2?utm_source=chatgpt.com)

Navigate: `EC2 → Target Groups → Create Target Group`

| Field | Value |
| :--- | :--- |
| Target Type | `Instances` |
| Target Group Name | `springboot-backend-tg` |
| Protocol | `HTTP` |
| Port | `8080` |
| VPC | Your VPC |
| Health Check Path | `/actuator/health` |

Click **Next**.

#### Step 7: Register Targets

Select your EC2 instances:

- `EC2-A → Port 8080`
- `EC2-B → Port 8080`

Click **Include as pending below** and create the Target Group.

#### Step 8: Connect Target Group to ALB

Go back to your ALB Listener configuration.
Select:

`Default Action → Forward to → springboot-backend-tg`

Save the configuration.

#### Step 9: Verify Target Health

Navigate: `EC2 → Target Groups → springboot-backend-tg → Targets`

| Target | Group Health |
| :--- | :--- |
| `EC2-A` | `Healthy` |
| `EC2-B` | `Healthy` |

Both targets are ready to receive traffic.

#### Step 10: Test ALB DNS

Navigate: `EC2 → Load Balancers → springboot-alb`

Copy the DNS name. It will look similar to:

```text
springboot-alb-123456.ap-south-1.elb.amazonaws.com
```

Test it:

```bash
curl -i https://your-alb-dns-name/
```

If your application has an API:

```bash
curl -i https://your-alb-dns-name/api/users
```

If your Listener, Target Group, health checks, Security Groups, and application are configured correctly, your request should reach your Spring Boot backend.

Official practical guide: [Create an Application Load Balancer](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/create-application-load-balancer.html?utm_source=chatgpt.com)

---

## PART 7: Spring Boot Developer Perspective

### 17. How does Spring Boot work behind ALB?

Suppose your Spring Boot application runs on:

- `EC2-A → Port 8080`
- `EC2-B → Port 8080`
- `EC2-C → Port 8080`

ALB listens on port `443`.

#### Request flow

```text
Browser / Mobile App
        │
        │ HTTPS : 443
        ▼
Application Load Balancer
        │
        │ HTTP : 8080
        ▼
Spring Boot Application
        │
        ▼
Controller
        │
        ▼
Service
        │
        ▼
Repository
        │
        ▼
MySQL / RDS
```

#### What happens when a user calls an API?

Example: `GET https://api.example.com/gym/members/all`

1. DNS resolves the domain to ALB.
2. ALB receives the HTTPS request.
3. Listener processes the request.
4. Listener rule selects the backend Target Group.
5. ALB forwards the request to a healthy EC2 instance.
6. Spring Boot Controller processes the API request.
7. Response returns through ALB to the client.

#### Important backend consideration: JWT authentication

Suppose your Spring Boot backend uses JWT authentication.
Your application should validate the JWT regardless of which EC2 instance receives the request.

```text
Request 1 → EC2-A → JWT validation
Request 2 → EC2-B → JWT validation
Request 3 → EC2-C → JWT validation
```

With **stateless JWT authentication**, every instance can independently validate the token using the appropriate shared signing key or public key.
You don't need sticky sessions just for JWT authentication.

#### Important backend consideration: Database

All EC2 instances should connect to the same persistent database service, such as **Amazon RDS**.

```text
EC2-A ──┐
EC2-B ──┼── RDS MySQL
EC2-C ──┘
```

Don't store important user data only inside one EC2 instance.

---

## PART 8: Common Production Problems

### 18. Why does ALB show 502 Bad Gateway?

This is a common production issue.

Suppose you open your application `https://api.example.com`, but receive:

```http
HTTP/1.1 502 Bad Gateway
```

**Possible reasons:**

- Backend application is not responding correctly.
- Incorrect target port.
- Backend connection is being reset.
- Backend returns malformed HTTP responses.
- Incorrect protocol between ALB and target.
- Security Group or network configuration problems.

**Debugging steps:**

- Check Target Group health.
- Check Spring Boot application logs.
- Verify the target port.
- Verify Security Group rules.
- Check ALB access logs and CloudWatch metrics.

---

### 19. Why does ALB show 503 Service Unavailable?

A common cause is that the selected Target Group has **no healthy registered targets**.

```text
ALB
 │
 ▼
Target Group
 ├── EC2-A: Unhealthy
 ├── EC2-B: Unhealthy
 └── EC2-C: Unhealthy
```

**Check:**

- Are EC2 instances running?
- Is Spring Boot running?
- Is the health-check path correct?
- Does the endpoint return an accepted status code?
- Are Security Groups allowing traffic?

---

### 20. Why does ALB show 504 Gateway Timeout?

A **504** commonly indicates that ALB did not receive a timely response from the backend.

**Possible reasons:**

- Slow database queries.
- Application processing takes too long.
- Backend connection problems.
- Long-running APIs.
- Application thread or resource exhaustion.

```text
Client → ALB → Spring Boot API → Slow MySQL query → Timeout
```

#### Interview tip: Know the difference

| Error | Common meaning |
| :--- | :--- |
| `502` | Invalid or failed response from target |
| `503` | No suitable healthy targets or service unavailable |
| `504` | Target did not respond within the configured timeout |

> These are common causes, not exclusive explanations. Always check ALB access logs and backend logs.

---

## PART 9: Important Interview Questions

### 21. ALB Interview Q&A

**Q1. What is Application Load Balancer?**
ALB is an AWS Layer 7 load balancing service that distributes HTTP and HTTPS requests across multiple targets.

**Q2. At which OSI layer does ALB work?**
Layer 7 – Application Layer.

**Q3. What is a Listener?**
A Listener checks incoming connection requests on a configured protocol and port, such as HTTP 80 or HTTPS 443.

**Q4. What is a Target Group?**
A Target Group is a logical collection of backend targets where ALB forwards requests.

**Q5. What is Path-Based Routing?**
It routes requests to different Target Groups based on URL paths.

**Q6. What is Host-Based Routing?**
It routes requests based on hostname, such as `api.example.com` or `admin.example.com`.

**Q7. What is SSL Termination?**
It is the process of handling HTTPS encryption and decryption at the Load Balancer.

**Q8. What happens when a target becomes unhealthy?**
ALB stops routing normal traffic to the unhealthy target while healthy targets are available.

**Q9. What is Sticky Session?**
It is a feature that routes a user's subsequent requests to the same backend target using cookies.

**Q10. Can ALB work with Auto Scaling Group?**
Yes. ASG can automatically register new EC2 instances with the associated Target Group and deregister instances being removed.

**Q11. What is the difference between ALB and NLB?**
ALB operates at Layer 7 and supports application-level routing. NLB operates at Layer 4 and supports transport-level traffic handling.

**Q12. Can we use ALB without EC2?**
Yes. ALB supports other target types, including IP addresses and Lambda functions.

**Q13. Can ALB distribute traffic across multiple Availability Zones?**
Yes. ALB supports multiple Availability Zones and distributes traffic across eligible targets.

**Q14. What is the default rule in ALB?**
It is the fallback listener rule executed when no other listener rule matches.

**Q15. Does ALB replace unhealthy EC2 instances?**
No. ALB identifies unhealthy targets and stops routing traffic to them. ASG can replace unhealthy EC2 instances when configured with appropriate ELB health checks.

---

## PART 10: Complete Revision Diagram

### 22. Remember the complete AWS architecture

This is the architecture you should be able to draw in your interview:

```text
Users
  │
  ▼
Route 53 (DNS)
  │
  ▼
Application Load Balancer (HTTPS 443 · Listener · Rules · SSL/TLS)
  │
  ▼
Target Group (Health checks · Registered targets)
  │
  ▼
Auto Scaling Group
  ├── AZ-A: EC2-A (Spring Boot)
  └── AZ-B: EC2-B (Spring Boot)
          │
          ▼
     Amazon RDS (Shared persistent MySQL database)

Infrastructure provisioning: AMI ──► Launch Template ──► ASG
```

---

### 23. Final short notes for revision

| Term | One-line meaning |
| :--- | :--- |
| **ALB** | Distributes HTTP/HTTPS traffic |
| **Layer 7** | Application Layer |
| **Listener** | Accepts incoming connections |
| **Listener Rule** | Decides where requests go |
| **Target Group** | Collection of backend targets |
| **Health Check** | Checks backend target health |
| **SSL Termination** | Handles HTTPS at ALB |
| **Sticky Session** | Routes a user to the same target |
| **Path Routing** | Routes based on URL path |
| **Host Routing** | Routes based on domain |
| **ASG** | Manages EC2 capacity |
| **ACM** | Manages SSL/TLS certificates |

---

### 24. Official AWS documentation

Save these links in your notes:

- [Application Load Balancer – Overview](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/?utm_source=chatgpt.com)
- [Create Application Load Balancer](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/create-application-load-balancer.html?utm_source=chatgpt.com)
- [Target Groups](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-target-groups.html?utm_source=chatgpt.com)
- [Target Group Health Checks](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html?utm_source=chatgpt.com)
- [ALB Security Groups](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-update-security-groups.html?utm_source=chatgpt.com)
- [Load Balancer Integration with ASG](https://docs.aws.amazon.com/en_en/autoscaling/ec2/userguide/autoscaling-load-balancer.html?utm_source=chatgpt.com)

---

### 25. Test your ALB knowledge

**ALB Practice Test (6 Questions)**

1. **At which OSI layer does ALB operate?**
   - Layer 3
   - Layer 4
   - Layer 7
   - Layer 2

2. **Which component accepts requests on port 443?**
   - Target Group
   - Listener
   - AMI
   - ASG

3. **Which feature routes `/users/*` to a User Service?**
   - Sticky Session
   - Path-Based Routing
   - Health Check
   - Scale In

4. **Which component checks whether EC2 targets are healthy?**
   - Launch Template
   - Route 53
   - Target Group Health Check
   - AMI

5. **Which service replaces unhealthy EC2 instances?**
   - ALB alone
   - ASG
   - ACM
   - Route 53

6. **Where can you configure an SSL certificate for ALB?**
   - HTTPS Listener
   - EC2 User Data
   - Target Group only
   - AMI

> **Answers:** 1. Layer 7 | 2. Listener | 3. Path-Based Routing | 4. Target Group Health Check | 5. ASG | 6. HTTPS Listener

---

> **Next topic in your AWS learning sequence:** CloudWatch + Scaling Policies.
> This will complete the connection between ALB, Target Groups, ASG, and automatic scaling in a real production environment.
