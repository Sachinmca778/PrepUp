# AWS CloudWatch + Auto Scaling Policies

These two services work together to make your application **monitor itself** and **automatically adjust server capacity**.

Imagine your Spring Boot application is running on 2 EC2 instances behind an Application Load Balancer (ALB):

- **CloudWatch** monitors what is happening on your servers and application.
- **Scaling Policies** decide when to add or remove EC2 instances based on metrics and rules.
- **Auto Scaling Group (ASG)** performs the actual scaling action.

Let's understand them from basics to production and interview level.

---

## 1. What is Amazon CloudWatch?

![Aws Cloudwatch PNG Logo — Download Free Transparent Logo](https://images.openai.com/static-rsc-4/XqfVDZBcUnbm8_lzhkb1beisiWeUjqAthnEuiTSpKszydZv7OCi7pIkjMDvaqXOETbK4pIX4cR3iiQlbQOQvbB-ZD7TqydthH7zNKAmCXvz_Rp38_rSb8RrwGHDn3JvkPfMvuV9UpsV4kE9N1nug93as64x-794A3VPZC9z7dDc?purpose=inline)

**Amazon CloudWatch** is the **monitoring and observability service in AWS**.

CloudWatch collects and monitors **metrics, logs, and events** from AWS resources and applications.

For example, it can help you answer:

- How much CPU is my EC2 instance using?
- How much network traffic is coming in?
- Is my application producing errors?
- Is my API response time increasing?
- When should ASG launch another EC2 instance?

#### Simple example

Suppose your Spring Boot application normally uses **30% CPU**, but during peak traffic it reaches **85%**.
CloudWatch detects the high CPU utilization. A scaling policy can use that metric to tell ASG to launch another EC2 instance.

---

## 2. What does CloudWatch monitor?

There are three important areas:

1. **Metrics** — Numerical measurements over time.
   - *Example:* CPU utilization = `85%`.
2. **Logs** — Application and system log records.
   - *Example:* Spring Boot exceptions and error messages.
3. **Alarms** — Rules that watch metrics and trigger actions when thresholds are met.
   - *Example:* CPU above `80%` for `5 minutes`.

---

## 3. CloudWatch Metrics

A **metric** is a measurement that AWS records over time.

#### Common EC2 metrics

| Metric | Meaning |
| :--- | :--- |
| `CPUUtilization` | CPU usage percentage |
| `NetworkIn` | Incoming network bytes |
| `NetworkOut` | Outgoing network bytes |
| `DiskReadOps` | Disk read operations |
| `DiskWriteOps` | Disk write operations |
| `StatusCheckFailed` | EC2 status check failures |

> **Important:** Standard EC2 monitoring does not automatically provide every operating-system metric. For example, **memory** and **filesystem usage** generally require the **CloudWatch Agent**.

#### Example: CPU utilization

```text
Example EC2 CPU utilization (Illustrative CPU usage over time, not live AWS data)

100% │                         ╭───╮
 80% │ - - - - - - - - - - - -╭╯ - ╰╮- - - Alarm Threshold (80%)
 60% │                      ╭─╯     ╰─╮
 40% │     ╭───╮           ╭╯         ╰─╮
 20% │ ────╯   ╰───────────╯            ╰────
  0% └──────────────────────────────────────── Time
```

Here, CPU usage increases significantly. A properly configured alarm and scaling policy could respond to this rise.

---

## 4. CloudWatch Logs

Metrics tell you **what** is happening. Logs help you understand **why** it is happening.

#### Example Spring Boot application log

```text
2026-12-08 10:00:01 INFO  User login successful
2026-12-08 10:00:05 INFO  Payment request received
2026-12-08 10:00:07 ERROR Database connection timeout
2026-12-08 10:00:10 ERROR NullPointerException
```

You can configure the **CloudWatch Agent** to send application log files and system logs from EC2 to CloudWatch Logs.

#### Typical structure

```text
CloudWatch
  └── Log Group (e.g., /springboot/production)
        ├── Log Stream - EC2 Instance 1
        ├── Log Stream - EC2 Instance 2
        └── Log Stream - EC2 Instance 3
```

- **Log Group:** A logical collection of logs, e.g. `/springboot/production`.
- **Log Stream:** A sequence of log events from a particular source, often one EC2 instance.
- **Log Event:** An individual log entry with a timestamp and message.

---

## 5. What is a CloudWatch Alarm?

A **CloudWatch Alarm** continuously evaluates a metric against a configured threshold.

```text
Metric: CPUUtilization
Threshold: Greater than 80%
Evaluation period: 5 minutes

If CPU > 80% for the configured period:
        │
        ▼
CloudWatch Alarm enters ALARM state
        │
        ▼
Configured action can be triggered
```

#### Alarm states

| State | Meaning |
| :--- | :--- |
| `OK` | Metric is within the configured threshold |
| `ALARM` | Threshold condition has been met |
| `INSUFFICIENT_DATA` | Not enough metric data to evaluate |

#### Example alarm configuration

- **Metric:** EC2 CPU utilization
- **Statistic:** Average
- **Period:** 1 minute
- **Threshold:** Greater than `80%`
- **Evaluation periods:** `5`

This means the alarm evaluates the average CPU metric over five one-minute periods. The exact alarm behavior depends on the configured evaluation and datapoint settings.

---

## 6. What is Auto Scaling?

**Auto Scaling** automatically adjusts the number of EC2 instances according to your application's demand.

Suppose your Spring Boot application normally needs **2 servers**.
During a sale, traffic increases significantly. Two servers may not be enough, so ASG launches additional instances.
When traffic decreases, ASG can terminate unnecessary instances.

#### Example: EC2 capacity changes with traffic

```text
Normal traffic  ──► 2 EC2 instances
High traffic    ──► 5 EC2 instances
Traffic drops   ──► 2 EC2 instances
```

> Illustrative example. Actual capacity depends on your ASG configuration and scaling policy.

---

## 7. How CloudWatch and ASG work together

This is the most important architecture to understand:

```text
Users / Application Traffic
        │
        ▼
Application Load Balancer (ALB) — Distributes incoming requests
        │
        ▼
Auto Scaling Group — Maintains the desired number of EC2 instances
   ├── EC2 1
   ├── EC2 2
   └── EC2 3
        │
        │ Metrics and scaling decisions
        ▼
Amazon CloudWatch — Metrics → Alarm (if configured) → Scaling action
```

#### The flow

1. Users send requests to **ALB**.
2. **ALB** forwards requests to healthy EC2 instances.
3. **CloudWatch** collects metrics such as CPU utilization.
4. A **scaling policy** evaluates the metric, sometimes using a CloudWatch alarm.
5. **ASG** launches or terminates instances as required.
6. New instances become registered with the **ALB Target Group** and receive traffic when healthy.

> **Note:** Not every scaling policy uses a CloudWatch alarm in the same way. For example, target tracking manages the alarm mechanism for you.

---

## 8. Types of Auto Scaling Policies

AWS provides several scaling approaches. These are important for production and interviews.

### A. Target Tracking Scaling *(Common production choice)*

Target tracking tries to maintain a metric near a **target value**.

```text
Target CPU utilization = 50%

Current CPU = 80% ──► ASG increases EC2 capacity ──► CPU utilization decreases
Current CPU = 30% ──► ASG may reduce EC2 capacity ──► CPU utilization moves toward target
```

Imagine you configure:

- **Minimum capacity:** `2`
- **Desired capacity:** `2`
- **Maximum capacity:** `10`
- **Target CPU utilization:** `50%`

ASG tries to keep average CPU utilization around `50%` while respecting capacity limits.

> **Important:** Target tracking does not guarantee CPU will always equal exactly 50%. Scaling takes time, and traffic can change rapidly.

### B. Step Scaling

Step scaling uses CloudWatch alarms and **different actions for different metric ranges**.

| Average CPU utilization | Scaling action |
| :--- | :--- |
| `60–70%` | Add `1` EC2 |
| `70–80%` | Add `2` EC2 |
| `Above 80%` | Add `3` EC2 |

For example:

```text
CPU = 65% → Add 1 EC2
CPU = 75% → Add 2 EC2
CPU = 90% → Add 3 EC2
```

You configure CloudWatch alarms and scaling adjustments for the different thresholds.
**When useful?** When you want different scaling responses for different levels of demand.

### C. Simple Scaling

Simple scaling uses **one CloudWatch alarm** and **one scaling adjustment**.

```text
If CPU > 80% ──► Add 2 EC2 instances
```

It generally waits for the scaling process and cooldown period before another simple scaling action.

> **Difference:** Step scaling supports different adjustment levels; simple scaling uses a single adjustment per policy.

### D. Scheduled Scaling

Scheduled scaling changes capacity at **known times**.

Example — your application has predictable traffic:
- `9 AM`: Office traffic starts.
- `10 AM`: Traffic becomes high.
- `8 PM`: Traffic decreases.

| Time | Desired capacity |
| :--- | :--- |
| `8 AM` | `2` |
| `9 AM` | `5` |
| `8 PM` | `2` |

This is useful when traffic patterns are predictable, such as business-hour applications.

### E. Predictive Scaling

Predictive scaling uses **historical load patterns** to forecast future demand and schedule capacity ahead of time.

Example: Your application usually receives high traffic every weekday around `10 AM`. Instead of waiting for CPU to rise, predictive scaling can forecast the demand and prepare capacity in advance.

It is useful for recurring, predictable traffic patterns. It is not a replacement for dynamic scaling when unexpected spikes happen.

---

## 9. Compare all scaling policies

| Policy | How it works | Example |
| :--- | :--- | :--- |
| **Target Tracking** | Maintains a target metric | CPU around `50%` |
| **Step Scaling** | Different actions at different thresholds | CPU `70%` → add `2` |
| **Simple Scaling** | One alarm and adjustment | CPU above `80%` → add `2` |
| **Scheduled Scaling** | Changes capacity at a set time | `9 AM` → `5` instances |
| **Predictive Scaling** | Forecasts future demand | Prepare for `10 AM` traffic |

> **Interview tip:** For a typical web application with changing traffic, **target tracking** is a common starting point. Scheduled or predictive scaling can complement it when traffic is predictable.

---

## 10. Scale Out vs Scale In

These two terms are frequently asked in AWS interviews:

- **Scale Out** (`2 → 5`): Increase the number of EC2 instances when demand increases.
- **Scale In** (`5 → 2`): Decrease the number of EC2 instances when demand decreases.

Other useful terminology:

- **Horizontal scaling:** Add or remove servers (EC2 instances).
- **Vertical scaling:** Increase or decrease the capacity of one server, such as changing from `t3.small` to `t3.large`.

ASG primarily provides **horizontal scaling** of EC2 instances.

---

## 11. Important ASG Scaling Concepts

These are important because a scaling policy does not instantly make a new server ready.

### A. Instance Warm-up

When ASG launches a new EC2 instance, the application needs time to start.
For example, your Spring Boot application might take **60 seconds** to start:

- EC2 is booting.
- Java is starting.
- Spring Boot is initializing.
- The application is becoming ready to serve requests.

**Instance warm-up** tells ASG how long a newly launched instance should be treated as warming up for scaling purposes.

```text
New EC2 launched
       │
       ▼
Spring Boot starts
       │
       ▼
Application initializes
       │
       ▼
Warm-up period ends
       │
       ▼
Instance contributes to scaling metrics
```

### B. Cooldown Period

**Cooldown** is a waiting period used by simple scaling policies after a scaling activity before another simple scaling action is initiated.

```text
CPU > 80% ──► Add 2 EC2 instances ──► Cooldown period ──► Wait before another simple scaling action
```

#### Warm-up vs Cooldown

| Instance Warm-up | Cooldown |
| :--- | :--- |
| Gives a new instance time to initialize | Delays another simple scaling action |
| Used by target tracking and step scaling | Mainly associated with simple scaling |
| Focuses on new instance readiness | Focuses on spacing out scaling actions |

> Don't confuse instance warm-up with ALB health checks. An instance can be warming up while the ALB independently checks whether its application is healthy.

### C. Minimum, Desired and Maximum Capacity

Suppose you configure an ASG like this:

```text
Minimum capacity = 2
Desired capacity = 2
Maximum capacity = 10
```

| Setting | Meaning |
| :--- | :--- |
| **Minimum** | ASG should maintain at least `2` instances |
| **Desired** | ASG tries to maintain `2` instances initially |
| **Maximum** | ASG should not scale above `10` instances |

If a scaling policy increases desired capacity to `5`, ASG tries to maintain `5` instances.

> **Remember:** Maximum capacity is a hard upper limit for normal ASG scaling activities.

---

## 12. CloudWatch Custom Metrics

AWS provides standard metrics, but sometimes you need to monitor something specific to your application.

For example, your Spring Boot application may need to monitor:

- Number of active users
- Pending payment requests
- Queue size
- API request count
- Number of failed transactions

These can be published as **custom metrics** to CloudWatch:

```text
Spring Boot Application
        │
        ▼
Collect application metric
        │
        ▼
Publish custom metric
        │
        ▼
Amazon CloudWatch
        │
        ▼
Create Dashboard / Alarm
```

For example, you might publish:

- **Metric Name:** `PendingPaymentRequests`
- **Namespace:** `MyApplication/Production`
- **Value:** `500`

Then create an alarm when pending requests exceed a threshold.
You can publish custom metrics using **AWS SDKs** or the **CloudWatch Agent**, depending on the metric source.

---

## 13. CloudWatch Agent: Why Do We Need It?

A common interview question:

> **Does EC2 automatically send memory utilization to CloudWatch?**
> **Not by default.**

EC2 basic monitoring provides standard infrastructure metrics such as CPU, network, and disk I/O. Operating-system-level **memory** and **filesystem** metrics generally require the **CloudWatch Agent**.

```text
EC2 Instance
  ├── CPU utilization
  ├── Memory utilization
  ├── Disk usage
  ├── Application logs
  └── System logs
```

The **CloudWatch Agent** can collect memory, disk, and log information and send it to CloudWatch.
This is particularly useful for Java applications because high memory usage or heap pressure can cause application performance problems.

---

## 14. Production Architecture: Spring Boot + ALB + ASG + CloudWatch

Let's combine everything you have learned:

```text
Users / Mobile App / Browser
        │
        ▼
Application Load Balancer (HTTPS listener · Target Group)
        │
        ▼
Auto Scaling Group
   ├── EC2 1 (Spring Boot)
   ├── EC2 2 (Spring Boot)
   └── EC2 3 (Spring Boot)
        │
        ▼
Amazon RDS MySQL (Shared application database)

CloudWatch Monitoring: Metrics · Logs · Alarms
  └── Scaling policies use monitored metrics to adjust ASG capacity.
```

#### Example production configuration

> These are illustrative starting values, not universal production settings.

| Configuration | Value |
| :--- | :--- |
| Launch Template | Spring Boot application AMI |
| Instance type | `t3.medium` |
| Minimum capacity | `2` |
| Desired capacity | `2` |
| Maximum capacity | `10` |
| Load Balancer | Application Load Balancer |
| Target Group | Spring Boot port `8080` |
| Scaling policy | Target Tracking |
| Target CPU | `50%` |
| CloudWatch | Metrics, Logs, Alarms |
| Database | RDS MySQL |

#### What happens during high traffic?

Suppose 10,000 users start using your application:

1. Requests reach the **ALB**.
2. ALB forwards requests to healthy EC2 instances.
3. EC2 CPU utilization increases.
4. **CloudWatch** collects CPU metrics.
5. **Target tracking** detects that the target metric needs more capacity.
6. **ASG** launches additional EC2 instances.
7. New instances start the Spring Boot application.
8. **ALB health checks** confirm when the targets are healthy.
9. ALB begins sending traffic to the new healthy instances.
10. When traffic decreases, ASG can scale in, while respecting its minimum capacity.

> **Important production consideration:** Scaling EC2 does not automatically scale RDS capacity. Database connections, query performance, connection pools, and database limits must also be monitored.

---

## 15. How to Configure Target Tracking in AWS Console

Let's understand the practical steps:

1. Open **AWS Console**.
2. Go to **EC2 → Auto Scaling Groups**.
3. Select your existing Auto Scaling Group.
4. Open the **Automatic scaling** tab.
5. Choose **Create dynamic scaling policy**.
6. Select **Target tracking scaling policy**.
7. Enter the policy name: `cpu-target-tracking`.
8. Select the metric: **Average CPU utilization**.
9. Set the target value: `50`.
10. Configure **instance warm-up** according to your application's startup time.
11. Save the policy.

![Amazon EC2 Auto Scaling 与 EC2 Spot 实例](https://images.openai.com/static-rsc-4/T-FwVYRypvSARE7Cs3J2dpvLiyMhFrp77WvudGJCSc057G-gi_1NmzSqmLQ4dvsqBSoisBnt_6qs_oLJJLoq3ik-pe5N_WT36kIcibzFFx2t-SZJbRtmsFvICo1L0l36V8fn-I0wBweupeW4ja-T0KARGPOU7D3BHyZb0BxXwcY?purpose=inline)

![What is AWS EC2 Auto Scaling?](https://images.openai.com/static-rsc-4/-zyo6NXmOHs5AsMUltSfywYJfDdnpV5HzbEA69blZXJGh-vdI5yRkfQuuXPS4c9bPGKhnoAAgjf8j-Gi0oTyOB71yoIp6rKk88bUb-S83vA2loci0Y89Syx-8YOzmVU8aIXO-taEpZdwE_Iy5RquTphsqOYCU72JLmWyQw6MRrM?purpose=inline)

![What is AWS EC2 Auto Scaling?](https://images.openai.com/static-rsc-4/0BgwJLhQ6Ohx_XyH7M7RBYmCH3M3VAY_P0IT9kjIOR262ANP3iUa6JJIBT29OwxwhTRlTD6IHZAu-ER1jz6Wtd6hsHiXViM_8TrIoVlslIWSBCR2l2ckrV3vzL3EBegkEs-upbYO7icQl5qEB8K4vR6EYgwfkzM3V9CNyRInaiw?purpose=inline)

Your ASG will now use average CPU utilization as its scaling signal.

> Console labels and layout may change over time.

---

## 16. Common Production Mistakes

| Mistake | Why it is a problem |
| :--- | :--- |
| No minimum capacity | Application may have insufficient baseline capacity |
| Maximum capacity too low | ASG cannot handle larger traffic spikes |
| No warm-up configuration | Scaling decisions can react to misleading metrics |
| No memory monitoring | Java memory problems may go unnoticed |
| No application logs | Difficult to investigate production errors |
| No database monitoring | More EC2 instances can overload the database |
| No scaling notifications | Teams may not know about capacity changes |
| No health checks | Bad application instances may receive traffic |

> **Important point:** Don't scale only because CPU is high. Your application might be slow because of database connections, external APIs, memory pressure, or a queue backlog. Monitor the right metrics for your workload.

---

## 17. Interview Questions and Answers

**Q1. What is Amazon CloudWatch?**
CloudWatch is an AWS monitoring and observability service used to collect metrics, logs, and alarms from AWS resources and applications.

**Q2. What is a CloudWatch Metric?**
A metric is a time-ordered measurement of a resource or application, such as EC2 CPU utilization or network traffic.

**Q3. What is a CloudWatch Alarm?**
An alarm monitors a metric and changes its state when configured threshold conditions are met. It can trigger configured actions.

**Q4. Does CloudWatch automatically monitor EC2 memory utilization?**
No. Memory utilization generally requires installing and configuring the CloudWatch Agent.

**Q5. What is Auto Scaling?**
Auto Scaling automatically adjusts the number of EC2 instances according to application demand and configured capacity limits.

**Q6. What is Target Tracking Scaling?**
It maintains a selected metric around a target value, such as average CPU utilization around 50%.

**Q7. Difference between Scale Out and Scale In?**
Scale Out increases the number of instances. Scale In decreases the number of instances.

**Q8. Difference between Step Scaling and Target Tracking?**
Step scaling uses different scaling adjustments at different metric thresholds. Target tracking automatically adjusts capacity to maintain a target metric.

**Q9. What is Instance Warm-up?**
It gives newly launched instances time to initialize before their metrics are fully considered in certain scaling decisions.

**Q10. What happens when traffic decreases?**
A scaling policy can reduce desired capacity, and ASG terminates instances according to its termination policies while maintaining the configured minimum capacity.

**Q11. Can CloudWatch monitor application logs?**
Yes. With the CloudWatch Agent or supported log integrations, application logs can be sent to CloudWatch Logs.

**Q12. Does ASG automatically register EC2 instances with ALB?**
Yes, when the ASG is configured to use the ALB Target Group, it can automatically register new instances and deregister terminated instances.

---

## 18. Quick Revision Notes

| AWS Component | Responsibility |
| :--- | :--- |
| **CloudWatch Metrics** | Collect numerical measurements |
| **CloudWatch Logs** | Store and analyze logs |
| **CloudWatch Alarms** | Evaluate thresholds and trigger actions |
| **CloudWatch Agent** | Collect OS-level metrics and logs |
| **Auto Scaling Group** | Maintain EC2 capacity |
| **Target Tracking** | Maintain a target metric |
| **Step Scaling** | Scale based on different thresholds |
| **Scheduled Scaling** | Scale at predefined times |
| **Predictive Scaling** | Forecast future demand |
| **Instance Warm-up** | Allow new instances to initialize |

#### Complete AWS Flow

```text
AMI ──► Launch Template ──► Auto Scaling Group ──► EC2 Instances ──► Application Load Balancer ──► Users

CloudWatch     → Monitors metrics and logs
Scaling Policy → Decides capacity changes
ASG            → Launches or terminates EC2 instances
ALB            → Routes requests to healthy targets
```

#### Official AWS Documentation

- [Amazon CloudWatch overview](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html?utm_source=chatgpt.com)
- [Target Tracking Scaling Policies](https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html?utm_source=chatgpt.com)
- [Step and Simple Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-simple-step.html?utm_source=chatgpt.com)
- [Predictive Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-predictive-scaling.html?utm_source=chatgpt.com)

---

### Test your understanding

**AWS CloudWatch & Scaling Quiz (4 Questions)**

1. **Which service collects EC2 CPU utilization metrics?**
   - Amazon RDS
   - CloudWatch
   - Route 53
   - IAM

2. **Your application CPU stays high and you want ASG to maintain average CPU around 50%. Which policy should you use?**
   - Scheduled Scaling
   - Simple Scaling
   - Target Tracking
   - Predictive Scaling

3. **Which component actually launches additional EC2 instances?**
   - CloudWatch Logs
   - Auto Scaling Group
   - ALB Listener
   - Route 53

4. **Does standard EC2 monitoring automatically provide memory utilization?**
   - Yes
   - No, generally requires CloudWatch Agent

> **Answers:** 1. CloudWatch | 2. Target Tracking | 3. Auto Scaling Group | 4. No, generally requires CloudWatch Agent

---

> **Next topic in your AWS learning sequence:** AWS RDS + Multi-AZ + Read Replicas — how to make your Spring Boot application's database reliable and scalable.
