# 💡 System Design: Quora (Q&A, Ranking, Taxonomy & Duplicate Detection)

> **Important Concepts:** Q&A Data Model, Semantic Duplicate Question Detection, Answer Quality Ranking, Topic Taxonomy DAG, Personalized Feed Generation, "Ask to Answer" (A2A) Routing Engine.

---

## 🏛️ High-Level Architecture

```
[ Quora Web / Mobile Client ]
              │
              ▼
      [ API Gateway / CDN ]
              │
              ├── 1. Post Question ────────> [ Duplicate Detection Engine ]
              │                                      │
              │                                      ├──> [ Vector DB (Faiss / Milvus) ]
              │                                      └──> Semantic Similarity < 0.85
              │                                             │ (Unique)
              │                                             ▼
              │                                   [ Question Metadata DB ]
              │
              ├── 2. Answer Question ──────> [ Content Ingestion Service ]
              │                                      │
              │                                      ▼
              │                                [ Moderation & ML Scorer ]
              │                                      │
              │                                      ▼
              │                                [ Primary DB (PostgreSQL / MySQL) ]
              │
              └── 3. View Feed / Question ─> [ Ranking & Feed Aggregator ]
                                                     │
                                                     ▼
                                            [ Redis Cache Tier ]
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Quora ka high-level system architecture aur core entities kya hoti hain?
**Answer:**
Quora ek crowdsourced knowledge-sharing platform hai jo high-quality text content par focus karta hai:
* **Core Entities:**
  1. **Question:** Title, context, author, associated topics/tags.
  2. **Answer:** Rich text, images, author credentials, upvotes, downvotes, views, comments.
  3. **Topic:** Hierarchical categorization (e.g. `Machine Learning` $\rightarrow$ `Deep Learning` $\rightarrow$ `Transformers`).
  4. **User Profile:** Knowledge interests, expertise areas, follower graph.
* **Architecture Highlights:**
  - High read-to-write ratio ($> 50:1$).
  - Heavy reliance on ML models for ranking answers, detecting duplicates, and personalizing user feeds.

---

### Q2: Duplicate Question Detection: Semantically identical questions ko scale par kaise detect kiya jaata hai?
**Answer:**
Users aksar ek hi sawaal ko alag shabdo me puchte hain:
- *"How do I learn Java in 2026?"* vs *"What is the best roadmap to master Java programming?"*
* **Architecture Solution (Dense Semantic Embeddings):**
  1. **Sentence Embeddings:** Question text ko deep transformer model (e.g. `all-MiniLM-L6-v2` ya custom fine-tuned BERT) se 384-dimensional dense vector me convert kiya jaata hai.
  2. **Vector Index Search:** In-memory vector database (Milvus / Pinecone / Faiss HNSW index) me Top-5 nearest questions query hote hain via Cosine Similarity:
     $$\text{Similarity}(u, v) = \frac{u \cdot v}{\|u\| \|v\|}$$
  3. **Threshold Logic:**
     - Agar Similarity $> 0.88$: User ko prompt dikhaya jata hai: *"This question has already been answered. Redirecting..."*
     - Agar $0.70 < \text{Similarity} \le 0.88$: UI me related questions suggestions trigger hoti hain.
     - Agar Similarity $< 0.70$: Question unique mark karke database me save ho jata hai.

---

### Q3: Answer Ranking Algorithm: Quora answers ko feed aur question page par kaise rank karta hai?
**Answer:**
Sirf upvote count par rank karna fail ho jata hai kyunki sabse pehla answer sabse zyada upvotes gain kar leta hai (**First-Mover Advantage**).
* **Multi-Factor Ranking Formula:**
  $$\text{Answer Score} = w_1 \cdot \text{NetUpvotes} + w_2 \cdot \text{AuthorExpertise} + w_3 \cdot \text{ContentQuality} - w_4 \cdot \text{Downvotes}$$
* **Factor Breakdown:**
  1. **Author Expertise Score:** Agar question `Cardiology` topic par hai aur answer likhne wala registered doctor hai jiske us topic par pehle ke answers high-rated hain, toh usko massive multiplier milta hai.
  2. **Dwell Time & Reading Completion Rate:** Agar visitors answer par 2-3 minutes ruk kar pura padhte hain, ye high-quality signal mark hota hai.
  3. **Negative Signal Dampening:** High downvotes ya user reporting par answer ko automatically page ke bottom me "Collapsed" state me shift kar diya jata hai.

---

### Q4: Topic Taxonomy & Knowledge Graph: Hierarchical topics ko kaise model kiya jaata hai?
**Answer:**
Quora topics ek simple tree nahi balki ek **Directed Acyclic Graph (DAG)** hote hain:
* *Example:* `Autonomous Vehicles` dono `Artificial Intelligence` aur `Automotive Engineering` ka child topic hai.
* **Data Model (Adjacency Matrix / Closure Table):**
```sql
CREATE TABLE topic_hierarchy (
    ancestor_topic_id BIGINT,
    descendant_topic_id BIGINT,
    depth INT,
    PRIMARY KEY (ancestor_topic_id, descendant_topic_id)
);
```
* **Benefits:**
  - Jab koi user `Computer Science` follow karta hai, DAG traversal se wo automatically uske saare sub-topics ke high-ranking questions apne personalized feed me explore kar sakta hai.

---

### Q5: Personalized User Feed: Interest-based retrieval aur Exploration vs Exploitation kaise balance hota hai?
**Answer:**
* **Two-Stage Feed Generation:**
  1. **Candidate Retrieval (Offline / Fast Path):**
     - User ke followed topics, followed authors, aur past upvoted categories se 5,000 candidate answers retrieve hote hain.
  2. **ML Re-Ranking (Real-Time):**
     - GBDT (Gradient Boosted Decision Trees) aur Deep Neural Networks har candidate ko predict karte hain: $P(\text{Upvote}) + 2 \times P(\text{DwellTime} > 60s) - 3 \times P(\text{Pass})$.
* **Exploration vs Exploitation (Multi-Armed Bandit):**
  - Agar user sirf Tech content padhta hai, feed monotonous ho sakti hai.
  - Quora 10-15% slots random trending topics (e.g. Psychology, History) ko allocate karta hai user ke latent interests discover karne ke liye.

---

### Q6: "Ask to Answer" (A2A) Routing Engine: Sawaal ke liye best writers ko kaise recommend kiya jaata hai?
**Answer:**
Jab naya question post hota hai, platform ko un writers ko invite karna hota hai jo actually answer denge:
* **Recommendation Pipeline:**
  1. Question ke extracted topics ko author profiles se match kiya jata hai.
  2. **Author Activity & Acceptance Probability Model:**
     - Kya author pichle 7 dino me active tha?
     - Author ka historical response rate kya hai requested answers ke liye?
  3. Quora question creator ko Top 10 suggested writers dikhata hai with 1-click "Request" button.

---

### Q7: Content Moderation & Spam Detection: Low-quality aur toxic content ko kaise filter karte hain?
**Answer:**
* **Automated Pipeline:**
  - NLP classifier incoming answers ko check karta hai for:
    - Hate speech / Toxicity.
    - Affiliate link spamming.
    - Low-effort bot responses (e.g. 5-word answers).
* **Answer Collapsing (Shadow Demotion):**
  - Downvote ratio $> 40\%$ hone par answer delete nahi hota, balki "Collapsed" state me daala jata hai jise user explicitly expand karke hi dekh sakta hai. Isse platform ki open-forum philosophy retain rehti hai while keeping the main feed clean.

---

### Q8: Quora Digest Email Pipeline: Millions of personalized emails weekly batch me kaise generate hoti hain?
**Answer:**
Quora Digest unka primary user retention driver hai:
* **Batch Architecture (Apache Spark + Distributed Task Queue):**
  1. Offline Spark cluster run hota hai har user ke primary timezone ke mutabik.
  2. User ke weekly top-performing topics aur personalized candidates se Top 5 answers pick hote hain.
  3. Dynamic HTML template render hota hai with pre-signed tracking URLs.
  4. Workload Amazon SES / SendGrid clusters ko batch me push hota hai using token-bucket rate limiters to avoid email provider blacklisting.

---

### Q9: Answer Views & Reading Metrics: Fake / Bot views ko kaise filter kiya jaata hai?
**Answer:**
* **Dwell Time Verification:**
  - Sirf HTTP GET page load ko view count nahi mana jaata.
  - Client-side JavaScript beacon fire hota hai jab user answer par at least 5 seconds dwell karta hai aur minimum 30% viewport scroll karta hai.
* **Deduplication:**
  - Redis HyperLogLog use hota hai: `HLL_ADD view:answer_12345 user_session_token`.
  - Isse same user ka baar baar refresh karna counter ko artificially inflate nahi kar sakta ($< 1\%$ memory overhead).

---

### Q10: Comments on Answers: Nested discussions ko scale par kaise store kiya jaata hai?
**Answer:**
Answers ke neeche comments generally flat ya 1-level deep hote hain (unlike Reddit's infinite nesting):
* **Data Model:**
  - Partition key: `answer_id`.
  - Relational / Document Store (MongoDB or PostgreSQL sharded by `answer_id`).
  - Index on `(answer_id, created_at ASC)`.
  - Page size = 20 comments with cursor-based pagination (`cursor = last_comment_id`).
