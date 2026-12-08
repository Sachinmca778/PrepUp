# AWS RDS + Multi-AZ + Read Replicas

Let's learn how to manage databases in AWS from a **production and backend developer's perspective**.

Since you're working with **Spring Boot and MySQL**, we'll use a **Spring Boot + Amazon RDS MySQL** application throughout the examples.

First, understand the three concepts:

1. **Amazon RDS** — Managed relational database service.
2. **Multi-AZ** — Provides high availability through a standby database in another Availability Zone.
3. **Read Replicas** — Provides additional database copies to handle read traffic.

These concepts solve different problems: **database management**, **availability**, and **read scalability**.

---

## 1. What is Amazon RDS?

![Aws Rds Icon (SVG, PNG) – Free Download](https://images.openai.com/static-rsc-4/Lan3qJePJ42vbb9i88EqWylWG4awehU6EEU4btEBSHPbtNvSglmYawWBv6S-Hs3iXRV5o75xVwAS9pCYaHQTCNnil9Z9WrsxMoWJNq75flWCNFc--XEP-bjAEkUfomaComS6MRq6nYL4nctJoFRkpwzPQJ5GP88LVibwKK_lslE?purpose=inline)

**Amazon Relational Database Service (RDS)** is a **managed relational database service by AWS**.

Normally, if you install MySQL on an EC2 instance, you are responsible for managing almost everything:

- Installing MySQL
- Configuring database settings
- Managing backups
- Applying patches
- Monitoring storage
- Managing database availability
- Handling database failures

With **Amazon RDS**, AWS manages much of the underlying database infrastructure and routine operations.

You still manage important things such as:

- Database schema and tables
- SQL queries and indexes
- Database users and permissions
- Connection limits and performance
- Application-level backup and recovery strategy
- Security configuration and data retention

---

## 2. MySQL on EC2 vs Amazon RDS

Imagine your **Gym CRM** application is running on EC2 and uses MySQL.

#### Option A: MySQL installed on EC2

```text
EC2 Instance
  ├── Spring Boot Application
  └── MySQL Database
```

You manage both the application server and the database server.

#### Option B: Spring Boot on EC2 + Amazon RDS

```text
EC2 – Spring Boot  ──►  Amazon RDS – MySQL
```

AWS manages much of the database infrastructure.

| Feature | MySQL on EC2 | Amazon RDS |
| :--- | :--- | :--- |
| Installation | You manage | AWS manages |
| Database patching | You manage | AWS provides managed maintenance |
| Backups | Configure yourself | Managed automated backups |
| Monitoring | Configure yourself | CloudWatch integration |
| Database failover | Build yourself | Multi-AZ options |
| OS access | Yes | No underlying host access |
| Infrastructure control | More control | Less control |

> **Interview answer:**
> "Amazon RDS is a managed relational database service that simplifies database provisioning, backups, patching, monitoring, and high availability."

---

## 3. Which database engines does RDS support?

Amazon RDS supports multiple relational database engines:

![Amazon Aurora | 亚马逊AWS官方博客](https://images.openai.com/static-rsc-4/JJpApMlcODthZA5IyYTfAJQkobaYTRw88aFtODFVJP0UDuVqGJXQG-2SupgEqSJF350zYtYh-oUUcAcbmsYrhkGJkQEIYiltUPq2hoBCQ9fpx1pZV09W-T4ABCDFcKVsoGgmySF2Yftxw7RS3abLl8Re5kfRnChG5KaAFm64lhg?purpose=inline)

- **Amazon Aurora** — AWS-built relational database compatible with MySQL and PostgreSQL.

![Infix Systems](https://images.openai.com/static-rsc-4/IvTYLJK9p1DEwh7lr1TRkKQrBCtLzDgVgbsBMK11_kIJsIaMc9ShNePL1NFvWc-TyxKd5mgocofnEuUSDCy54VByWZNouM7D_hSAO3nZxKFU0P6BTteSXf5QMIH93P1dfMHrIFNvPGYgI3LJrMQmQsrIJ2TvAQrL83lRYWVZxzc?purpose=inline)

- **MySQL** — Popular open-source relational database engine.

![Exploring PostgreSQL Data Directory](https://images.openai.com/static-rsc-4/Sxxtl-9KYfSRb_htGi7nkszJTXelhE2AjP3eiL5Bcdc3nrdnQa-pC58i0muO3DIrrkaMAdWUY_rQn_VNVmF7DmZkiPfAfIH06sXB3WnMAPCaotWUB8C7JpJ4AAsHWvrtR-JrR3JMrJ_6Vg7UgM9F27Vdrjo91yzKtCkZ1DyRK2g?purpose=inline)

- **PostgreSQL** — Advanced open-source relational database.

![Difference between bacpac and dacpac for SQL Server](https://images.openai.com/static-rsc-4/lV1Vo0JyMOUtoK0AZhZ5kVbrAcukC7wYd4gM76KzR0E_zrUEbus5IDioihz9575L0O3NNlj9YA6o9hDd4eI_vH5C-jn6wvV21TXsvj_bqxjDFAPFUwuoemTBngKwImGtgiHC4lVM50aG7XzsJUK3njIJPH5gb_UW7Z0We9HVH4w?purpose=inline)

- **Microsoft SQL Server** — Microsoft relational database engine.

![Oracle là gì? Tìm hiểu về hệ thống quản trị cơ sở dữ liệu Oracle Database](https://images.openai.com/static-rsc-4/RCSETDbvqUIjun_ULDJ-A9tSMqcjOPwLKldQ_f-wzuoMfai23y5kPXhHzjJq0JZ8jvFfLzjdnhps3Q4b4J3gfyRyN7R5utUB7XVi8MKBgdc4002rUg07WgoAeh_3vCuun3Kg2lkW68t59dhox4OZ4Gxj3gCWsndp3RdJVRP4Ne4?purpose=inline)

- **Oracle** — Enterprise relational database engine.

![MariaDB accelera le distribuzioni cloud, aggiunge IA agenziale e capacità serverless con l'acquisizione di SkySQL](https://images.openai.com/static-rsc-4/rRIBtN_wiWmL-z3yrW0HexgxeNw5doakB5PZto5AuiqMxa6ep_xnnnIBjzFJhxqsEYN1IiNaHKsyqCdgjlzOT_zMhZDYDmnCLdzXbc9od40902zvqu7PXZsqFg9Ufi50QP9xsARs4LO-iA-grtAusKuJW2-py4uort1q1MaXu5E?purpose=inline)

- **MariaDB** — Open-source relational database.

For your Spring Boot projects, **MySQL** and **PostgreSQL** are common choices.

---

## 4. How does Amazon RDS work?

Let's take a real-world example. You have a **Gym CRM** application:

- 500 gym owners
- 50,000 registered members
- Member login
- Attendance tracking
- Fee payments
- Monthly revenue reports

Your Spring Boot application needs a database to store all this information.

#### Architecture

```text
Users / Mobile App
        │
        ▼
Application Load Balancer
        │
        ▼
Spring Boot EC2 Instances (EC2 1, EC2 2)
        │
        ▼
Amazon RDS – MySQL (Members · Attendance · Payments · Plans)
```

Both EC2 instances connect to the **same RDS database**.

This is important: when you scale your application from 2 EC2 instances to 10, you generally don't want each EC2 instance to maintain its own separate database. All instances should use the **same database endpoint** and shared data.

---

## 5. RDS Endpoint

When you create an RDS database, AWS gives you an **endpoint**:

```text
gymdb.abc123xyz.ap-south-1.rds.amazonaws.com
```

Your Spring Boot application connects using this endpoint.

#### Example `application.properties`

```properties
spring.datasource.url=jdbc:mysql://gymdb.abc123xyz.ap-south-1.rds.amazonaws.com:3306/gym_crm
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=false
```

> Do not hardcode database credentials in GitHub. Use **AWS Secrets Manager** or another secure secret-management approach.

> **Important:** Keep RDS in **private subnets** for a typical production setup. Allow database port `3306` only from the EC2 application's security group, not from the entire internet.

---

## 6. What is Multi-AZ in Amazon RDS?

> **Goal:** High availability

**Multi-AZ** means deploying your RDS database across multiple **Availability Zones (AZs)** within an AWS Region.

First, understand two AWS terms:

- **Region:** A geographical AWS location, such as Mumbai (`ap-south-1`).
- **Availability Zone:** An isolated location within a Region, with independent power, networking, and infrastructure.

For example, the Mumbai Region has multiple Availability Zones.

#### Why do we need Multi-AZ?

Imagine your Gym CRM application uses one RDS MySQL database in `AZ-A`.
Suddenly, `AZ-A` experiences an infrastructure failure.
Your database may become unavailable, and your application may stop serving database requests.
Multi-AZ is designed to reduce this availability risk.

#### Single-AZ architecture

```text
AWS Mumbai Region
  └── Availability Zone A
        └── RDS Primary Database (Active)
```

If this database or AZ has a failure, the database may become unavailable until recovery.

#### Multi-AZ architecture

In a traditional RDS Multi-AZ DB instance deployment:

```text
AWS Mumbai Region
  ├── Availability Zone A: RDS Primary (Handles read/write requests)
  │        │
  │        │ Synchronous replication
  │        ▼
  └── Availability Zone B: RDS Standby (Failover target)

One RDS endpoint for the application
```

The **primary database** handles application traffic. The **standby database** is maintained for failover; it is **not** normally used for application read traffic.

#### What happens if the primary database fails?

1. AWS detects a failure.
2. RDS initiates a **failover** to the standby.
3. The standby becomes the new primary.
4. The RDS endpoint is redirected to the new primary.
5. Your application reconnects and resumes database operations.

You generally don't need to manually change the database endpoint in your Spring Boot configuration.

> **Important:** Failover is not instantaneous. There can be a temporary interruption, and your application should handle connection failures and retry safely.

---

## 7. What is an RDS Read Replica?

> **Goal:** Read scalability

A **Read Replica** is a copy of your source database that receives replicated data and can handle **read-only queries**.

#### Why do we need it?

Imagine your Gym CRM application has these operations:

- Member login
- Attendance check-in
- Fee payment
- View member details
- Monthly revenue reports
- Download attendance reports

Most applications have a mix of read and write operations. If many users run reports and view dashboards simultaneously, the primary database may become overloaded.
Instead of sending every read query to the primary database, you can distribute some read queries to **Read Replicas**.

#### Architecture without Read Replica

```text
Spring Boot Application (EC2 1, EC2 2)
        │
        │ All reads + writes
        ▼
RDS Primary
```

#### Architecture with Read Replica

```text
Spring Boot Application (EC2 1, EC2 2)
   ├── Writes ──► RDS Primary (Read + Write)
   │                   │
   │                   │ Asynchronous data replication
   │                   ▼
   └── Reads  ──► Read Replica (Read only)
```

The primary database handles writes. Changes are **asynchronously replicated** to the Read Replica, which handles selected read queries.

---

## 8. How Read Replica works: Real example

Suppose your Gym CRM has 10,000 users. During peak hours:

- 2,000 users view dashboards
- 1,000 users view attendance reports
- 500 users view payment history
- 200 users make payments

You can route reporting and dashboard reads to a **Read Replica**, while payment writes go to the **Primary**:

| Operation | Database |
| :--- | :--- |
| Create member | Primary |
| Update member | Primary |
| Make payment | Primary |
| Check-in attendance | Primary |
| View member list | Read Replica |
| Monthly attendance report | Read Replica |
| Dashboard analytics | Read Replica |

This reduces read workload on the primary database.

> **Important:** Read Replicas use **asynchronous replication**. This means there can be **replication lag**: a recent write on the primary might not be visible on the replica immediately.

Example timeline:

```text
10:00:00 - User makes payment
10:00:01 - Primary database saves payment
10:00:02 - User opens payment history
10:00:02 - Replica may not have received payment yet
```

For operations where the user must immediately see their latest update, read from the **primary database**.

---

## 9. Multi-AZ vs Read Replica

This is one of the most important AWS interview questions:

| Feature | Multi-AZ DB Instance | Read Replica |
| :--- | :--- | :--- |
| **Main purpose** | High availability | Read scalability |
| **Replication** | Synchronous | Asynchronous |
| **Primary** | Yes | Source database has primary |
| **Secondary** | Standby | Read-only replica |
| **Read traffic** | Standby doesn't serve reads | Can serve reads |
| **Automatic failover** | Yes, to standby | Not automatic in the same way |
| **Application endpoint** | Same DB endpoint after failover | Separate replica endpoint |
| **Common use** | Production availability | Read-heavy workloads |

**Easy way to remember:**

- **Multi-AZ** = Protect your database against infrastructure failure.
- **Read Replica** = Reduce read workload on your primary database.
- A standard Multi-AZ DB instance standby is **not** a Read Replica.

---

## 10. Can we use Multi-AZ and Read Replicas together?

**Yes.** This is a common production architecture.

For example, your application can have:

- One **Multi-AZ primary** database deployment
- One or more **Read Replicas**
- Application writes routed to the primary
- Reporting queries routed to Read Replicas

```text
Spring Boot Application
  ├── Write operations (Payments · Attendance) ──► Multi-AZ RDS: Primary (AZ-A) ◄──► Standby (AZ-B)
  │                                                               │
  └── Read operations (Reports · Dashboards)  ──► Read Replica (AZ-C example · Read-only workload)
```

> Conceptual architecture. Actual AZ placement depends on the Region and deployment configuration.

This gives you both **high availability** and **additional read capacity**.

---

## 11. Another important concept: Multi-AZ DB Cluster

There is a distinction worth knowing for modern AWS deployments. RDS offers different Multi-AZ deployment types:

### A. Multi-AZ DB Instance Deployment

- One primary DB instance
- One standby DB instance in another AZ
- Synchronous replication
- Standby does not serve normal read traffic
- Automatic failover

### B. Multi-AZ DB Cluster Deployment

- One writer DB instance
- Two reader DB instances across three Availability Zones
- Reader instances **can serve read traffic**
- Reader instances can also act as **failover targets**

```text
Multi-AZ DB Cluster
  ├── Writer (AZ-A)   — Handles reads and writes
  ├── Reader 1 (AZ-B) — Handles read traffic & failover capacity
  └── Reader 2 (AZ-C) — Handles read traffic & failover capacity
```

AWS provides a **writer endpoint** and a **reader endpoint** for this cluster deployment. This is different from a traditional Multi-AZ DB instance with one standby.

---

## 12. How does Spring Boot connect to Primary and Read Replica?

This is especially important for backend developers. You need two database connection configurations:

- Primary database connection
- Read Replica connection

#### Example endpoints

```text
Primary:      gym-primary.abc123.ap-south-1.rds.amazonaws.com
Read Replica: gym-read-replica.abc123.ap-south-1.rds.amazonaws.com
```

Your application uses the primary for writes and the replica for selected reads.

#### Example `application.properties`

```properties
# Primary database
app.datasource.primary.jdbc-url=${PRIMARY_DB_URL}
app.datasource.primary.username=${DB_USERNAME}
app.datasource.primary.password=${DB_PASSWORD}

# Read replica
app.datasource.replica.jdbc-url=${REPLICA_DB_URL}
app.datasource.replica.username=${DB_USERNAME}
app.datasource.replica.password=${DB_PASSWORD}
```

You can implement routing using Spring's `AbstractRoutingDataSource`:

```java
public class RoutingDataSource extends AbstractRoutingDataSource {
    @Override
    protected Object determineCurrentLookupKey() {
        return TransactionSynchronizationManager.isCurrentTransactionReadOnly()
                ? "REPLICA"
                : "PRIMARY";
    }
}
```

Then your service can use:

```java
@Transactional
public void createPayment(Payment payment) {
    paymentRepository.save(payment);
}
```

For read-only operations:

```java
@Transactional(readOnly = true)
public List<Member> getAllMembers() {
    return memberRepository.findAll();
}
```

> **Important:** `@Transactional(readOnly = true)` does **not** automatically route a query to a Read Replica. You must configure the routing data source and transaction integration correctly. Also, not every read-only transaction should go to a replica: some reads require immediate consistency after a write.

For a real production implementation, account for:

- Connection pooling with separate pools
- Transaction routing before the transaction begins
- Replica lag
- Retry and failover handling
- Read-after-write consistency

---

## 13. RDS Backups and Snapshots

Database availability is **not** the same as database backup.
Even if you have Multi-AZ, you still need backups.

**Why?** Imagine someone accidentally executes:

```sql
DELETE FROM members;
```

Multi-AZ replicates database changes to the standby. It does **not** protect you from accidental SQL deletion. This is why backups are important.

### A. Automated Backups

Amazon RDS can automatically create database backups and transaction logs for **point-in-time recovery**, within the configured backup retention period:

```text
Monday    - Automated backup
Tuesday   - Automated backup
Wednesday - Automated backup
Thursday  - Automated backup
```

You can configure a backup retention period, subject to engine and deployment limits.

### B. Manual Snapshots

You can create a manual snapshot whenever you want:

- Before a major database migration
- Before changing the database engine version
- Before deploying a risky schema change

```text
RDS Database ──► Create Snapshot ──► Snapshot Stored ──► Restore a new RDS database when required
```

| Automated Backup | Manual Snapshot |
| :--- | :--- |
| Managed automatically by RDS | Created by you |
| Supports point-in-time recovery | Restores to snapshot time |
| Retention period configured | Kept until you delete it |
| Useful for regular recovery | Useful before important changes |

---

## 14. RDS Monitoring with CloudWatch

You have already learned CloudWatch. Now connect it to RDS.

| Metric | Meaning |
| :--- | :--- |
| `CPUUtilization` | Database CPU usage |
| `FreeableMemory` | Available memory |
| `FreeStorageSpace` | Remaining storage |
| `DatabaseConnections` | Number of DB connections |
| `ReadIOPS` | Read operations per second |
| `WriteIOPS` | Write operations per second |
| `ReadLatency` | Average read latency |
| `WriteLatency` | Average write latency |
| `ReplicaLag` | Replication delay on supported replicas |

#### Example: Connection Pool Math

Suppose your Spring Boot application has **10 EC2 instances**.
Each instance uses a **HikariCP** connection pool with a maximum of **20 connections**.

Potential maximum application connections:

$$10 \times 20 = 200$$

If your database cannot handle that many connections comfortably, you may face **connection exhaustion**.

> **Remember:** More EC2 instances can increase database connection demand. Scaling the application tier without planning database capacity can create a new bottleneck.

---

## 15. Practical: Create an RDS MySQL Database

Let's understand the AWS Console steps.

![How to Connect to AWS RDS MySQL Database](https://images.openai.com/static-rsc-4/GD4H8giY4goXqxmjUZXGU8ueqM-tNj7-Y_0nLPvSAPD3nNJJpvZj4v6QJJyfbLsP2wKtpFpPZO8Lv7IcDhEOksvWKiRMHUx7CuNGDkwvbbWij392cEhArvFBUKKsg8tovre0C0IJ00F2OZVB1kfmHo1CamhLVSwxKYurW_I8cD4?purpose=inline)

Source: [devart.com](https://www.devart.com/dbforge/mysql/studio/amazon-rds.html?utm_source=chatgpt.com)

1. Open **AWS Console**.
2. Search for **RDS** and select **Databases**.
3. Click **Create database** → select **Standard create**.
4. Choose **MySQL** as the engine and select a supported engine version.
5. Choose a **DB instance class**.
6. Configure the database identifier, username, and password.
7. Select your **VPC** and **DB subnet group**.
8. Disable public access for a typical production database.
9. Configure the **RDS security group**, storage, and backup retention.
10. Choose the required **Availability and durability** option and click **Create database**.

#### Important security group configuration

| Security Group | Role | Inbound Rule |
| :--- | :--- | :--- |
| **EC2 Security Group** | Application servers | HTTPS / application traffic allowed as required |
| **RDS Security Group** | Database server | **MySQL TCP `3306`** from **EC2 SG only** |

> Do **not** expose port `3306` to `0.0.0.0/0`.

After RDS becomes available, copy its endpoint and configure it in Spring Boot.

#### How to enable Multi-AZ?

1. Go to **RDS → Databases** and select your database.
2. Click **Modify**.
3. Find the **Availability and durability** section and select the **Multi-AZ deployment** option.
4. Review the changes and apply immediately or during the maintenance window.

AWS provisions and manages the standby and replication.

#### How to create a Read Replica?

1. Go to **RDS → Databases** and select your source DB instance.
2. Open the **Actions** menu and select **Create read replica**.
3. Enter the replica identifier and choose the instance class and storage settings.
4. Configure networking and security groups, then create the Read Replica.
5. Wait until its status becomes **Available**, copy the replica endpoint, and configure your application to use it for selected reads.

---

## 16. Common Production Problems

| Problem | Possible solution |
| :--- | :--- |
| Database CPU is high | Optimize queries, indexes, or scale DB capacity |
| Too many connections | Tune HikariCP connection pools |
| Read queries are slow | Optimize SQL or use Read Replicas |
| Database becomes unavailable | Use Multi-AZ and application retry |
| Replica shows old data | Check replication lag; read critical data from primary |
| Database storage is full | Monitor `FreeStorageSpace` and increase storage |
| Accidental data deletion | Restore using backups or snapshots |
| EC2 cannot connect to RDS | Check VPC, security groups, port, and endpoint |

#### Important production practices

- Keep RDS in **private subnets**.
- Enable **automated backups**.
- Use **Multi-AZ** for workloads requiring high availability.
- Use **Read Replicas** for suitable read-heavy workloads.
- Monitor CPU, storage, connections, and replication lag.
- Use **Secrets Manager** for credentials.
- Use **connection pooling** (e.g., HikariCP).
- Test database failover and recovery procedures.
- Keep database and application in the same Region when possible.
- Never assume a Read Replica is immediately consistent with the primary.

---

## 17. Interview Questions and Answers

**Q1. What is Amazon RDS?**
Amazon RDS is a managed relational database service that helps manage database provisioning, backups, patching, monitoring, and availability.

**Q2. What is Multi-AZ?**
Multi-AZ maintains database availability by replicating the primary database to another Availability Zone and supporting automatic failover.

**Q3. What is a Read Replica?**
A Read Replica is an asynchronously replicated database copy used to handle read-only workloads and improve read scalability.

**Q4. Does Multi-AZ improve read performance?**
A traditional Multi-AZ DB instance standby does not serve read traffic. Its purpose is high availability. Multi-AZ DB clusters have readable reader instances.

**Q5. What is the difference between synchronous and asynchronous replication?**
Synchronous replication waits for the required replication acknowledgement as part of the commit process. Asynchronous replication does not wait for the replica to apply every change before the primary commits.

**Q6. What happens when the primary database fails in Multi-AZ?**
RDS automatically performs failover to the standby. The database endpoint remains the same, but the application may need to reconnect.

**Q7. Can Read Replica be promoted to a standalone database?**
Yes. A supported RDS Read Replica can be manually promoted to become a standalone DB instance. This is different from automatic Multi-AZ failover.

**Q8. What is Replica Lag?**
Replica Lag is the delay between a database change on the primary and its application on the Read Replica.

**Q9. Why do we need RDS backups if Multi-AZ is enabled?**
Multi-AZ protects against certain infrastructure failures. Backups help recover from accidental deletion, unwanted changes, and other data recovery scenarios.

**Q10. Can we use Multi-AZ and Read Replicas together?**
Yes. You can use a Multi-AZ source database for high availability and additional Read Replicas for read scalability.

**Q11. What is the difference between a DB snapshot and automated backup?**
Automated backups support point-in-time recovery within the retention period. Manual snapshots are user-created recovery points that remain until deleted.

**Q12. How would you improve database performance in a high-traffic application?**
I would analyze CloudWatch metrics, optimize SQL queries and indexes, tune connection pools, scale database resources where needed, and use Read Replicas for suitable read-heavy workloads.

---

## 18. Quick Revision Notes

| AWS concept | Remember this |
| :--- | :--- |
| **RDS** | Managed relational database |
| **Multi-AZ** | High availability |
| **Standby** | Failover support |
| **Read Replica** | Read scalability |
| **Synchronous replication** | Primary and standby consistency |
| **Asynchronous replication** | Replica can lag behind |
| **RDS Endpoint** | Database connection address |
| **Automated Backup** | Point-in-time recovery |
| **Snapshot** | Manual recovery point |
| **Replica Lag** | Replication delay |
| **CloudWatch** | Database monitoring |

---

## 19. Test your understanding

**RDS Interview Quiz (5 Questions)**

1. **What is the primary purpose of traditional RDS Multi-AZ?**
   - Read scalability
   - High availability
   - Query caching
   - Load balancing

2. **Which replication type is commonly used by RDS MySQL Read Replicas?**
   - Synchronous
   - Asynchronous
   - No replication
   - Manual replication only

3. **Your application needs to distribute reporting queries. What should you consider?**
   - Read Replica
   - Route 53
   - IAM User
   - EC2 AMI

4. **What happens to a traditional Multi-AZ standby during normal operation?**
   - It handles writes
   - It handles all reads
   - It waits as a failover standby
   - It replaces the primary every hour

5. **What does Replica Lag indicate?**
   - CPU usage
   - Database storage size
   - Delay in replication
   - Number of EC2 instances

> **Answers:** 1. High availability | 2. Asynchronous | 3. Read Replica | 4. It waits as a failover standby | 5. Delay in replication

---

#### Official AWS Documentation

- [Amazon RDS User Guide](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html?utm_source=chatgpt.com)
- [RDS Multi-AZ DB Instance](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html?utm_source=chatgpt.com)
- [RDS Read Replicas](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html?utm_source=chatgpt.com)
- [RDS Automated Backups](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.html?utm_source=chatgpt.com)

#### Your AWS Learning Sequence So Far

1. **AMI** — Server image and configuration
2. **Launch Template** — EC2 launch configuration
3. **Auto Scaling Group** — Automatically manages EC2 capacity
4. **ALB** — Distributes application traffic
5. **CloudWatch + Scaling Policies** — Monitoring and automatic scaling
6. **RDS + Multi-AZ + Read Replicas** — Database management, availability, and read scalability

> **Next recommended topic:** **AWS S3 + IAM Roles + Secrets Manager** — how your Spring Boot application securely stores files, accesses AWS services, and manages database credentials.
