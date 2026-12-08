# **AWS Launch Template & Auto Scaling Group (ASG) – Complete Guide (Beginner to Production Level)**

Let's connect all three concepts:

- **AMI (Amazon Machine Image)** – What should be installed on my server?
- **Launch Template** – How should AWS launch my server?
- **Auto Scaling Group (ASG)** – How many servers should AWS maintain?

These three services work together to build scalable, highly available applications in AWS.

We'll use a real-world example throughout: **Your Spring Boot application running on AWS EC2.**

---

## **PART 1: AWS Launch Template**

### **1. What is a Launch Template?**

A **Launch Template** is a configuration blueprint that tells AWS **how to launch an EC2 instance**.

Instead of selecting all EC2 configurations manually every time, we save them in a Launch Template and reuse them.

**Example:** Suppose you want to launch an EC2 instance with:

- **AMI:** Your custom Spring Boot AMI
- **Instance type:** `t3.medium`
- **Key pair:** `my-key`
- **Security group:** `backend-sg`
- **Storage:** `20 GB EBS`
- **IAM Role:** `EC2-Backend-Role`

You can save all these configurations in one Launch Template. Next time you need another EC2 instance, AWS can use that same configuration.

### **2. Visual explanation – How Launch Template works**

```text
[ AMI ]              Amazon Linux + Java 21 + Nginx + Spring Boot
   │
   ▼
[ Launch Template ]  AMI ID + Instance Type + Security Group + Key Pair + Storage + IAM Role
   │
   ▼
[ New EC2 Instance ] Launched using the saved configuration
```

**Understand the difference:** AMI contains the server image. Launch Template contains the instructions and configuration for launching that server.

### **3. What information does a Launch Template contain?**

| Configuration | Explanation | Example |
| ------------- | ----------- | ------- |
| **AMI ID** | Which server image? | `ami-012345` |
| **Instance type** | How much CPU/RAM? | `t3.medium` |
| **Key pair** | SSH access | `my-key` |
| **Security group** | Network permissions | `backend-sg` |
| **Storage** | Disk configuration | `20 GB` |
| **IAM Role** | AWS permissions | `EC2-Backend-Role` |
| **User Data** | Startup commands | Install/start services |

#### **Important: What is User Data?**

User Data is a script that EC2 can execute during instance initialization.

For example, suppose your AMI contains Java, but you want to start your Spring Boot application automatically whenever a new instance launches. You can configure User Data:

```bash
#!/bin/bash
systemctl enable nginx
systemctl start nginx
cd /opt/myapp
java -jar app.jar
```

> **NOTE:** This is a simplified example. In production, configure the application as a `systemd` service rather than relying on a foreground shell command.

**Interview question:** *What is the difference between AMI and Launch Template?*

> **Answer:** "AMI contains the operating system and preconfigured software environment, whereas Launch Template contains the configuration required to launch an EC2 instance, including AMI ID, instance type, security groups, storage, IAM role and User Data."

### **4. Launch Template Versions – Very Important**

Suppose your application has different versions:

| Version | Configuration |
| ------- | ------------- |
| Version 1 | Java 17 + Spring Boot v1 |
| Version 2 | Java 21 + Spring Boot v2 |
| Version 3 | Java 21 + Spring Boot v3 |

Instead of creating a completely new Launch Template every time, you can create new versions of the existing template (`backend-template`):

- **Version 1** (`Old version`): `AMI: backend-v1 · Instance: t3.medium`
- **Version 2** (`Default version`): `AMI: backend-v2 · Instance: t3.medium`
- **Version 3** (`Latest version`): `AMI: backend-v3 · Instance: t3.large`

**Why is versioning useful?** Suppose your new application deployment has a problem. You can switch the Auto Scaling Group back to a previous known-good Launch Template version and perform a rollback using an **Instance Refresh**.

> **IMPORTANT:** Creating a new Launch Template version does not automatically update existing EC2 instances or change the ASG's selected version. Launch Templates are immutable: changes are made by creating new versions.

---

## **PART 2: AWS Auto Scaling Group (ASG)**

### **5. What is Auto Scaling Group?**

An **Auto Scaling Group (ASG)** is an AWS service that automatically manages the number of EC2 instances running for your application. It helps maintain the required server capacity based on your configuration and scaling policies.

**Simple example:**

Imagine your Spring Boot application is running on one EC2 instance. Normally, 500 users access your application. Suddenly, 50,000 users start accessing it. One EC2 instance may not handle the increased workload — you need additional EC2 instances. Auto Scaling Group can automatically increase or decrease the number of EC2 instances based on demand.

![AWS Auto Scaling Group Architecture & Hands-on Lab](https://images.openai.com/static-rsc-4/3QG1xRYS1hR2lbPPEslIxAFxGNpLiR19eEnlgLhLKnCGBm_C9lO81BhA9WuGHnJ3pvtfpDRAdlsAMpLBMDFqZQMU6H2hNvhaTbqIcgYCJuyiv6NP2eeLHZndYgYVACQ-wK-VtJWpI3z6o2EYbQh_u-wZN-2OT3aQwxJahsy11E0?purpose=inline)

Source: [play.whizlabs.com](https://play.whizlabs.com/site/task_details?lab_type=1&quest_id=36&task_id=176&utm_source=chatgpt.com)

### **6. Why do we need ASG?**

**Without Auto Scaling:**

- You monitor server traffic manually.
- You launch EC2 instances manually.
- You terminate unnecessary instances manually.
- If an EC2 instance crashes, you must replace it yourself.

**With Auto Scaling:**

- Automatically launches new EC2 instances.
- Automatically terminates unnecessary instances when scaling in.
- Replaces unhealthy instances.
- Maintains your desired capacity.
- Helps handle changing traffic.

**Main objective:** Maintain application availability while adjusting server capacity according to demand.

### **7. Three most important ASG configurations**

This is the foundation of Auto Scaling. There are three important values:

| Setting | Example | Meaning |
| ------- | ------- | ------- |
| **Minimum capacity** | `2` Servers | ASG should not scale below 2 instances |
| **Desired capacity** | `3` Servers | ASG initially tries to maintain 3 instances |
| **Maximum capacity** | `10` Servers | ASG cannot scale above 10 instances |

The desired capacity can change automatically through scaling policies, within the configured limits.

**Visual understanding:**

```text
Minimum capacity = 2   ->  [EC2 1] [EC2 2]
Desired capacity = 3   ->  [EC2 1] [EC2 2] [EC2 3]
Maximum capacity = 10  ->  [1] [2] [3] [4] [5] [6] [7] [8] [9] [10]
```

**Interview question:** *What is the difference between minimum, desired and maximum capacity?*

> "Minimum capacity defines the lowest number of EC2 instances, desired capacity defines the number of instances ASG tries to maintain, and maximum capacity defines the upper limit of instances."

### **8. How does Auto Scaling work? (Scale Out and Scale In)**

#### **A. Scale Out**

Scale Out means **increasing** the number of EC2 instances.

- Current instances = `2`, CPU utilization increases to `80%`.
- Scaling policy detects high CPU utilization.
- ASG increases desired capacity to `4` → two new EC2 instances are launched (`2 → 4 EC2 instances`).

```text
Before Scale Out: [EC2 1] [EC2 2]
   ── Traffic increases ──▶
After Scale Out:  [EC2 1] [EC2 2] [EC2 3] [EC2 4]
```

#### **B. Scale In**

Scale In means **decreasing** the number of EC2 instances.

- Current instances = `4`, traffic decreases, CPU utilization becomes `15%`.
- Scaling policy detects low utilization.
- ASG reduces desired capacity to `2` → two instances are terminated (`4 → 2 EC2 instances`).

```text
Before Scale In:  [EC2 1] [EC2 2] [EC2 3] [EC2 4]
   ── Traffic decreases ──▶
After Scale In:   [EC2 1] [EC2 2]
```

**Remember:** `Scale Out` = Add EC2 instances. `Scale In` = Remove EC2 instances.

### **9. Types of Auto Scaling policies**

| Scaling policy | Explanation |
| -------------- | ----------- |
| **Target Tracking** | Maintains a target metric |
| **Step Scaling** | Scales based on CloudWatch alarm thresholds and adjustment steps |
| **Simple Scaling** | Scales based on an alarm and waits for cooldown |
| **Scheduled Scaling** | Scales at predefined times |
| **Predictive Scaling** | Uses historical patterns to forecast future demand |

**Example: Target Tracking Scaling**

Suppose you configure: **Average CPU Utilization = 50%**.

- CPU rises above target → ASG can add instances.
- CPU falls below target → ASG can remove instances.

![When Traffic Spikes Stop Being Incidents: A Practical Guide to AWS Auto Scaling | by Vishal | Medium](https://images.openai.com/static-rsc-4/UmkOAbGVF5qgwIH1xbq4VcgFyrPm8a0QdJSl9fXcf8FQmVonDK371JeBDEGYfRzFbpEnPGTVSsiBa7jmf5VJUi-7QuS6ti1VQ1Ynz-7HoMnVeEniTQ2_p4tZrmCKRxAr3ZKV5Fie337vYUXNHm4GwgfpQoGmtHuSP1cK746RoVA?purpose=inline)

Source: [medium.com](https://medium.com/%40vishal2159/when-traffic-spikes-stop-being-incidents-a-practical-guide-to-aws-auto-scaling-69be98260d15?utm_source=chatgpt.com)

> **Interview answer:** "Target tracking scaling automatically adjusts the number of EC2 instances to maintain a specified CloudWatch metric target, such as average CPU utilization of 50%."

---

## **PART 3: Real Production Architecture**

### **10. How AMI + Launch Template + ASG work together**

We want: multiple EC2 instances, automatic scaling, high availability, load distribution, and automatic replacement of failed servers.

```text
Users / Clients (Mobile, Browser, API)
   │
   ▼
Route 53 / DNS
   │
   ▼
Application Load Balancer (ALB)
   │
   ├──▶ Availability Zone A: [EC2 #1 - Spring Boot]  ◀──┐
   └──▶ Availability Zone B: [EC2 #2 - Spring Boot]  ◀──┼── Auto Scaling Group (AMI + Launch Template)
                                                        │
   ▼
Amazon RDS / MySQL (Shared Persistent Database)
```

| Component | Responsibility |
| --------- | -------------- |
| **Route 53** | Domain name resolution |
| **ALB** | Distributes incoming HTTP/HTTPS traffic |
| **ASG** | Maintains and scales EC2 instances |
| **Launch Template** | Defines EC2 launch configuration |
| **AMI** | Contains OS and application environment |
| **EC2** | Runs the Spring Boot application |
| **RDS** | Stores persistent database information |

> **IMPORTANT:** ALB and ASG are different services. **ALB** distributes incoming traffic. **ASG** manages the number and health of EC2 instances.

### **11. Why do we use Application Load Balancer with ASG?**

Without a Load Balancer, you would need to manage how users reach each instance (`EC2-A`, `EC2-B`, `EC2-C`). With an **ALB**:

1. Users send requests to one application endpoint.
2. ALB selects a healthy registered target inside its **Target Group** (`backend-target-group`).
3. The request reaches the selected EC2 instance.

![Diagram Concept: AWS Load Balancing Architecture](https://images.openai.com/static-rsc-4/8RNt5SWQihexkXHIpk9vmXQzAONA1YF4FDGBBjD5XIK2OxNBjtibQp7Cqfaze-XqXHiT6hH9VdqVrbNo6zc0DR_LGIkWi_Bm-3HT-NT7p8F9YlSGsKmNddolqniJjdVULFXoA8mh8h41vyEkywDTR3ZCIcqz5Y1m2y6-XlKw09c?purpose=inline)

Source: [linkedin.com](https://www.linkedin.com/feed/update/urn%3Ali%3Ashare%3A7392516813680558080/?utm_source=chatgpt.com)

#### **What is a Health Check?**

ALB periodically checks whether registered targets are healthy (e.g., `GET /actuator/health`).

- Suppose `EC2-B` stops responding → ALB detects it is unhealthy and stops sending new requests to it.
- If **ELB health checks** are enabled for your ASG, ASG terminates and replaces that unhealthy instance.

![Achieving Zero-Downtime Deploys on Amazon EC2 Instances | Medium](https://images.openai.com/static-rsc-4/9MzPxeDFHsVZOt-N1f1mKeDLip8_pGwJ3Ms7z2lZZJzmy5jl8tF3TjGEDVKpVwbyV4SbhwnY7_6PtcTwlOCBLXPmCnHSYmE2wsTZ-XSeLos1krm1OH-AJ8tx_BHvZlLWAz06HIBXp1TEBZvAa1IUnS_oSNcWfqX8pLzYNYM0guo?purpose=inline)

Source: [medium.com](https://medium.com/cwan-engineering/achieving-zero-downtime-deploys-on-amazon-ec2-instances-50731f9d7df0?utm_source=chatgpt.com)

> **Very important interview distinction:** **ALB health checks** decide whether a target receives traffic. **ASG health checks** determine whether an instance should be replaced.

### **12. Why do we use Multiple Availability Zones?**

An **Availability Zone (AZ)** is an isolated location within an AWS Region. If you deploy all EC2 instances in one AZ and that AZ has an outage, your application becomes unavailable.

![Static Stability & Multi-AZ Resilient Architecture](https://images.openai.com/static-rsc-4/7HdbUoewq7Vkzipg0v7vG_k8OJdXxE_KArqc5iP2MDoscZk30Bd-MOxwjCQeXq3iWVjcShzfqrkGWpdI-_UFRA248EhkdXJw1imhkLsRaoJ2QJzYGvCO-sSBJvga8hTMblAT2dzBelLSk9WykaQTYWWoxcA6nlVdwzeaNdIITQ0?purpose=inline)

Source: [element7.io](https://element7.io/2021/12/how-to-use-static-stability-to-design-a-resilient-architecture/?utm_source=chatgpt.com)

| Availability Zone | EC2 Instance |
| ----------------- | ------------ |
| `ap-south-1a` | `EC2-A` |
| `ap-south-1b` | `EC2-B` |
| `ap-south-1c` | `EC2-C` |

> **Interview answer:** "We deploy EC2 instances across multiple Availability Zones using an Auto Scaling Group to improve availability and reduce the risk of a single-AZ failure."

---

## **PART 4: How to Create ASG Practically**

### **13. Step-by-step AWS Console process**

**Prerequisites:** A custom AMI, a Launch Template, a VPC with at least two subnets in different AZs, an EC2 security group, and an IAM role.

#### **Step 1: Create Launch Template**

![Set Up AWS Auto Scaling with Launch Templates for EC2](https://images.openai.com/static-rsc-4/rLCYBRZUA9w1m3PpJTovVD5RDoxJ-gTz4FXLm0ABRkH4NL9yl3Oo8tNYtOtbNfv3wie9hoL41L8UF3ws-a1fNLLFRZHzGP9PfH3tr6UcPFlxjRDpaII8M_UC_z7HPij-dJtd2cBwC0cxA-yDwR6KaNe5bqtWVYZy3mYWDj8ijN8?purpose=inline)

Source: [c-sharpcorner.com](https://www.c-sharpcorner.com/article/set-up-aws-auto-scaling-with-launch-templates-for-ec2/?utm_source=chatgpt.com)

Navigate: `AWS Console → EC2 → Launch Templates → Create launch template`

| Field | Example |
| ----- | ------- |
| Name | `springboot-backend-template` |
| AMI | Custom backend AMI |
| Instance type | `t3.medium` |
| Key pair | `my-key` |
| Security group | `backend-sg` |
| IAM instance profile | `Backend-EC2-Role` |
| Storage | `20 GB` |

#### **Step 2: Create Auto Scaling Group**

![Auto Scaling group and Launch Template configuration - DEV Community](https://images.openai.com/static-rsc-4/rW6KXN_N4CcH-mC7DmIiXNsUuSSu_ANg5zIXP-IEevHEEQITmZFu7waHPSRXlmZKjREj8pp8JOj5rZ1bxLfRS56h0dYXT8GAzxYX_CMurjsAuxUMUzydmoF4IeL51uVE9Hw5D8OHI5E3ANBBzwiu5EVKVtPpHE0GirQkPEj6jv4?purpose=inline)

Source: [dev.to](https://dev.to/zahraajawad/auto-scaling-group-and-launch-template-configuration-4glh?utm_source=chatgpt.com)

Navigate: `EC2 → Auto Scaling Groups → Create Auto Scaling Group` → Enter `springboot-backend-asg` and select your Launch Template.

#### **Step 3: Choose Network**

![Amazon EC2 Auto Scaling Network & Subnets](https://images.openai.com/static-rsc-4/RJYv8Gvl1oL2Vv_87HvS7b_RG6GxRLfpkjAYhKilZlZfPQ887xrtOlEIy5K00kUUnIhi6_2kgZwMdfTxtAXQrpeWqpiB_alXbSk2dfeBjC7nwOk4ofU5fGsC-IyNsKHKrxtvgx8moZfAgli8-I7hwo3Joc8iWC4_P7x4lGzxv7Y?purpose=inline)

Select your **VPC**, **Subnet in AZ-A**, and **Subnet in AZ-B**.

#### **Step 4: Configure Load Balancer (recommended for web apps)**

![Leveraging high availability by creating an AWS Auto scaling group & application load balancer | Medium](https://images.openai.com/static-rsc-4/RdFjU9TYZPn_YPVMOMjaZbhai3J9HVU9gdsTuTpJgCKlhWeEGCRkTgQupbFUe0OK-3rAT4RVFHyGOeKNUp3tBKjRF-ov2ZtTUo5GR3_p3zlGb4OLl5JOLECkEEUP3bDJVR8ETHgPg47qDgMVOJbiwWXreMUW9CUfAMFZDlYn7EU?purpose=inline)

Source: [medium.com](https://medium.com/%40aaloktrivedi/leveraging-high-availability-by-creating-an-aws-auto-scaling-group-application-load-balancer-2ea1f31a746?utm_source=chatgpt.com)

Choose **Attach to an existing Load Balancer** and select your ALB Target Group.

#### **Step 5: Configure Group Size**

| Setting | Value |
| ------- | ----- |
| Minimum capacity | `2` |
| Desired capacity | `2` |
| Maximum capacity | `6` |

#### **Step 6: Configure Scaling Policy**

Choose **Target Tracking Scaling Policy**: `Average CPU Utilization = 50%`.

#### **Step 7: Configure Health Checks**

- **EC2 health checks:** enabled by default.
- **ELB health checks:** enable when using a Load Balancer so ASG replaces instances failing app health checks.

#### **Step 8: Review and Create**

Click **Create Auto Scaling Group**. Check `EC2 → Auto Scaling Groups → Instance Management` to see launched instances.

---

## **PART 5: Real Production Scenarios**

### **14. Scenario 1 – What happens when an EC2 instance crashes?**

With `Min = 2`, `Desired = 2`, `Max = 6`:

1. `EC2-A` (Healthy) and `EC2-B` (Healthy).
2. `EC2-B` fails its health check.
3. ASG detects the unhealthy instance, terminates `EC2-B`, and launches `EC2-C` to restore desired capacity to `2`.

### **15. Scenario 2 – What happens when traffic increases?**

| Stage | Desired capacity | Action |
| ----- | ---------------- | ------ |
| Normal traffic | `2` | Run 2 instances |
| Traffic increases | `2` | CPU rises |
| Scaling action | `4` | Launch 2 instances |
| Traffic increases further | `6` | Launch 2 more instances (hits Max=6) |
| Traffic decreases | `3` | Scale in to 3 |

> **NOTE:** These numbers are illustrative; actual scaling depends on metric evaluation, instance launch time, health checks, warm-up settings, and capacity.

### **16. Scenario 3 – How to deploy a new application version?**

Production deployment workflow (`Spring Boot v1 → v2`):

1. **Build Spring Boot v2** → create new application artifact.
2. **Create AMI v2** → prepare the updated server image.
3. **Create Launch Template v2** → update AMI ID.
4. **Update ASG configuration** → select new Launch Template version.
5. **Start Instance Refresh** → ASG gradually replaces old instances with new `AMI v2` instances while maintaining capacity.

> **IMPORTANT:** Updating the Launch Template alone does not update existing EC2 instances. **Instance Refresh** applies the new configuration to existing ASG instances.

---

## **PART 6: Important ASG Concepts**

### **17. Health Checks in Auto Scaling**

| Health check | What it checks |
| ------------ | -------------- |
| **EC2 health check** | EC2 instance and underlying infrastructure status |
| **ELB health check** | Whether the instance is healthy according to the Load Balancer |

> **Remember:** Running EC2 does not always mean your application is healthy. Enable ELB health checks so ASG replaces crashed Spring Boot apps!

### **18. What is Instance Warm-up?**

When ASG launches a new EC2 instance (OS boot + JVM + Spring Boot startup), it may temporarily spike CPU. **Instance warm-up** (e.g., `180` seconds) tells ASG to let a new instance stabilize before using its metrics for scaling decisions.

### **19. What is Cooldown Period?**

Cooldown (e.g., `300` seconds) is a waiting period used by **Simple Scaling** policies after a scaling activity to prevent scaling too quickly.

- **Warm-up:** Gives a new instance time to initialize.
- **Cooldown:** Prevents repeated Simple Scaling actions too quickly.

### **20. What is Termination Policy?**

When scaling in, ASG does not pick random instances — it follows a **Termination Policy**: `Default` (considers AZ balance, launch config, age), `OldestInstance`, `NewestInstance`, `OldestLaunchTemplate`, or `ClosestToNextInstanceHour`.

### **21. What happens to application data during Scale In?**

If a user uploads a file to local EC2 disk and ASG terminates that instance during Scale In, **the file is lost**.

| Data | Recommended production storage |
| ---- | ------------------------------ |
| User images / uploads | Amazon S3 |
| Application database | Amazon RDS |
| Shared files | Amazon EFS or S3 |
| Session data | Redis / ElastiCache (or stateless JWT) |
| Logs | CloudWatch Logs |

---

## **PART 7: Important Interview Questions**

### **Basic Questions**

- **Q1. What is a Launch Template?** Stores the configuration required to launch EC2 instances (AMI, instance type, security groups, storage, IAM role, User Data).
- **Q2. What is an Auto Scaling Group?** Automatically manages EC2 instance capacity and replaces unhealthy instances to maintain desired capacity.
- **Q3. Can ASG work without a Launch Template?** Historically ASG supported Launch Configurations, but Launch Templates are recommended and support versioning and more features.
- **Q4. Scale Out vs Scale In?** Scale Out increases EC2 instances; Scale In decreases EC2 instances.
- **Q5. What is desired capacity?** The number of instances ASG attempts to maintain.

### **Intermediate Questions**

- **Q6. What happens if an EC2 instance becomes unhealthy?** ASG detects it via health checks, terminates it, and launches a replacement.
- **Q7. What is Target Tracking Scaling?** Automatically adjusts EC2 capacity to maintain a target CloudWatch metric (e.g., 50% average CPU utilization).
- **Q8. Difference between ALB and ASG?** ALB distributes application traffic across healthy targets; ASG manages the number and health of EC2 instances.
- **Q9. What is Instance Refresh?** Gradually replaces existing instances with instances launched using an updated Launch Template version.
- **Q10. Why use multiple Availability Zones?** Improves availability and reduces the impact of a single-AZ failure.

### **Scenario-Based Questions**

- **Q11. What happens if traffic suddenly increases?** ASG detects the scaling condition via CloudWatch metrics, increases desired capacity, and launches new instances.
- **Q12. What happens if all EC2 instances fail?** ASG attempts to launch replacement instances to restore desired capacity (does not guarantee zero downtime by itself).
- **Q13. How do you deploy a new version without manually updating every EC2?** Create a new AMI → new Launch Template version → update ASG → run Instance Refresh.
- **Q14. How do you handle user sessions when EC2 instances scale?** Use stateless JWT authentication or shared Redis/ElastiCache session storage.
- **Q15. Horizontal vs Vertical Scaling:**

| Horizontal Scaling | Vertical Scaling |
| ------------------ | ---------------- |
| Add more servers (`2 → 5 EC2`) | Increase server resources (`t3.medium → t3.large`) |
| Used with ASG | Change instance type |
| Distributes workload | Increases individual capacity |

---

## **PART 8: Complete Revision Notes**

### **22. Remember these three concepts**

| Service | Question it answers | Role |
| ------- | ------------------- | ---- |
| **AMI** | What to install? | OS, software, and application environment |
| **Launch Template** | How to launch? | AMI, instance type, security groups, storage, IAM role |
| **Auto Scaling Group** | How many servers? | Automatically maintains and scales EC2 capacity |

### **23. Complete Spring Boot Production Setup to Memorize**

| AWS Service | Configuration |
| ----------- | ------------- |
| **AMI** | Amazon Linux + Java 21 + Spring Boot |
| **Launch Template** | AMI + `t3.medium` + Security Group |
| **ASG** | Min `2`, Desired `2`, Max `10` |
| **ALB + Target Group** | Distributes traffic to healthy EC2 targets |
| **CloudWatch + Policy** | Target Tracking at `50%` CPU |
| **RDS + Multi-AZ** | Persistent DB + EC2s spread across multiple AZs |

Flow: **Users → Route 53 → ALB → Target Group → Healthy EC2 instances (managed by ASG using Launch Template + AMI) → RDS**

### **24. Official AWS Documentation**

- [EC2 Launch Templates](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-launch-templates.html?utm_source=chatgpt.com)
- [Create a Launch Template](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/create-launch-template.html?utm_source=chatgpt.com)
- [Auto Scaling Groups](https://docs.aws.amazon.com/autoscaling/ec2/userguide/auto-scaling-groups.html?utm_source=chatgpt.com)
- [Minimum, Desired and Maximum Capacity](https://docs.aws.amazon.com/autoscaling/ec2/userguide/asg-capacity-limits.html?utm_source=chatgpt.com)
- [Amazon EC2 Auto Scaling Guide](https://docs.aws.amazon.com/autoscaling/ec2/userguide/?utm_source=chatgpt.com)
