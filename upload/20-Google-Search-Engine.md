# 🔍 System Design: Google Search Engine & Web Crawler

> **Important Concepts:** Distributed Web Crawler, URL Frontier, Inverted Index (Posting Lists), PageRank Algorithm, BM25 Ranking, Inverted Index Compression.

---

## 🏛️ High-Level Architecture

```
[ Web Crawler Workers ] ──Fetch Pages──> [ Raw HTML Storage (Bigtable) ]
           ▲                                          │
           │                                          ▼
[ URL Frontier (Priority Queue) ]             [ Document Parser & Tokenizer ]
                                                      │
                                                      ▼
                                           [ Inverted Indexer (MapReduce) ]
                                                      │
                                                      ▼
[ User Query ] ──> [ Query Processor & Spell Check ] ──> [ Distributed Inverted Index ]
                                                                      │ (Match Posting Lists)
                                                                      ▼
                                                           [ Ranking Engine ]
                                                           (BM25 + PageRank + ML Signals)
                                                                      │
                                                                      ▼
                                                           [ Top 10 Search Results ]
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Google Search Engine ke 4 core building blocks kya hain aur unka data flow kya hai?
**Answer:**
1. **Web Crawler (Googlebot):** Internet ke billions of web pages ko discover aur download karta hai.
2. **Indexer:** Raw HTML pages ko parse karke text extract karta hai aur **Inverted Index** build karta hai.
3. **Query Processor:** User ke natural language query ko tokenize karta hai, spelling mistakes correct karta hai, aur synonyms expand karta hai.
4. **Ranking Engine (PageRank + BM25):** Billions of matching web pages me se sabse high-authority, relevant Top 10 links compute karta hai in < 200 milliseconds.

---

### Q2: Distributed Web Crawler: URL Frontier architecture (Priority + Politeness) kaise design karein?
**Answer:**
Crawler ko internet par trillions of URLs visit karne hote hain bina kisi web server ko crash kiye (**Politeness**).
* **URL Frontier Architecture:**
```
[ Incoming Seed URLs ] ──> [ Dedup Check (Bloom Filter) ]
                                      │
                                      ▼
                        [ Priority Queue (Host-Unaware) ]
                        (Categorizes URLs by PageRank & Authority)
                                      │
                                      ▼
                        [ Politeness Queue (Host-Aware) ]
                        (Queue 1: cnn.com, Queue 2: wikipedia.org)
                                      │
                                      ▼
                        [ Delay Manager (robots.txt delay) ]
                        (Ensures min 500ms delay between 2 requests to same domain)
                                      │
                                      ▼
                         [ Crawler Worker Thread ]
```
1. **Deduplication:** Bloom Filter verify karta hai ki koi URL dubara crawl na ho.
2. **Politeness:** Har domain ke liye dedicated FIFO queue hoti hai with a rate limit taaki target server par DDoS na ho jaye.

---

### Q3: Inverted Index kya hota hai aur Posting Lists kaise structure hoti hain?
**Answer:**
* **Forward Index (Slow for Search):**
  `Document 1 -> ["java", "spring", "backend"]`
  Agar user search kare `"spring"`, toh pure internet ke saare documents scan karne padenge!
* **Inverted Index (Super Fast):**
  Word (Term) se Document IDs ki mapping:

```text
"java"       ──> [Doc 1, Doc 4, Doc 10, Doc 88]
"spring"     ──> [Doc 1, Doc 2, Doc 10, Doc 92]
"backend"    ──> [Doc 1, Doc 3, Doc 10]
```
* **Search Execution for "java AND spring":**
  - `"java"` ki posting list aur `"spring"` ki posting list ko memory me load karo.
  - Dono lists sorted hoti hain $\rightarrow$ **Two-Pointer Intersection Algorithm** chalao in $O(N + M)$ time!
  - Matching Documents: `[Doc 1, Doc 10]`.

---

### Q4: Inverted Index Compression: Billions of words ko RAM me kaise fit karein?
**Answer:**
Agar raw integer Document IDs store karein, toh terabytes of RAM lag jayegi.
* **Delta Encoding + Variable Byte Encoding (VByte):**
  - Absolute Doc IDs store karne ke bajaye unke beech ka **Gap (Delta)** store karo:
    - Raw IDs: `[1000, 1004, 1007, 1012]`
    - Deltas: `[1000, 4, 3, 5]`
  - Chhote numbers (`4, 3, 5`) 4 bytes ke bajaye sirf **1 single byte** me fit ho jaate hain.
  - Storage space **75% reduce** ho jata hai!

---

### Q5: PageRank Algorithm kaise kaam karta hai aur Dead Ends / Spider Traps kaise handle hote hain?
**Answer:**
* **Core Intuition:** *"Ek page tab important hota hai jab doosre important pages use link karte hain."* (Web democracy/voting system).
* **Random Surfer Model:**
  $$PR(A) = \frac{1 - d}{N} + d \sum_{i \in Inbound(A)} \frac{PR(i)}{Outbound(i)}$$
  - $d$: Damping factor (Aamtaur par 0.85). 85% probability surfer link click karega, 15% probability random naye page par jump karega.
* **Edge Cases:**
  - **Dead Ends (Pages with 0 outbound links):** Surfer fas na jaye, isliye dead ends se probability uniform redistribute ki jaati hai.
  - **Spider Traps (Looping pages: A $\leftrightarrow$ B):** Damping factor $1 - d$ surfer ko loop se bahar nikaal leta hai.

---

### Q6: Search Query Parsing & Spell Check ("Did you mean...?") kaise implement karein?
**Answer:**
User search karta hai: `"spriing booot"`.
1. **Tokenization & Normalization:** Lowercasing, punctuation stripping.
2. **Stemming (Porter Stemmer):** Words ko unke root form me lana (`"running"` $\rightarrow$ `"run"`, `"books"` $\rightarrow$ `"book"`).
3. **Spell Correction via Levenshtein Distance & N-gram Frequency:**
   - Pre-computed dictionary me lookup: `"spriing"` se 1 edit distance par sabse high-frequency word kaunsa hai? $\rightarrow$ `"spring"`.
   - Query rewrite ho jati hai: `"spring boot"`.

---

### Q7: Search Result Ranking: BM25 vs TF-IDF me kya antar hai?
**Answer:**
* **TF-IDF (Term Frequency - Inverse Document Frequency):**
  - Page par word jitni baar aayega score badhega, aur word pure web me jitna common hoga (e.g. `"the"`, `"is"`) score penalty milegi.
  - *Problem:* Keyword Stuffing! Agar koi page 10,000 baar `"Java"` likh de, TF-IDF use top rank de deta tha.
* **BM25 (Best Matching 25 - Industry Standard):**
  - **Term Frequency Saturation:** Word frequency badhne par score logarithmic curve follow karta hai aur saturate ho jata hai (100 times word aane par 10 times se zyada benefit nahi milta).
  - **Document Length Normalization:** Chhote specific articles ko lambi kitaabon ke mukable fair chance deta hai.

---

### Q8: Tiered Indexing & Sharding: Document Partitioning vs Term Partitioning:
**Answer:**
* **Term Partitioning (Sharding by Words: A-C on Shard 1, D-F on Shard 2):**
  - *Cons:* Single point of failure aur high hotspot! Agar koi `"Google"` ya `"COVID"` search kare, toh single shard choke ho jayega.
* **Document Partitioning (Sharding by Document ID - Google Choice):**
  - Web pages ko randomly shards me baanta jata hai (Shard 1 has 1M docs, Shard 2 has 1M docs).
  - Search query aane par query sabhi shards ko broadcast (scatter) hoti hai. Har shard local Top 10 nikalta hai, aur Root Aggregator unhe merge (gather) karke Global Top 10 return karta hai.

---

### Q9: Google Instant Search Autocomplete (< 10ms latency) kaise design karein?
**Answer:**
* **Trie Data Structure in Memory:**
  - Prefixes ko n-ary tree me store kiya jata hai (`"s"` $\rightarrow$ `"sp"` $\rightarrow$ `"spr"`).
  - Har node par pre-computed Top 5 most searched queries cache rehti hain.
* **Redis Caching:**
  - Hot prefixes Redis me pre-cached rehte hain:
    `GET autocomplete:spr` $\rightarrow$ `["spring boot", "spring framework", "spring security"]`.
  - Zero DB lookup, response in 2-3 milliseconds.

---

### Q10: Crawling Freshness: Breaking News vs Static Blogs ko crawl karne ka schedule kaise decide hota hai?
**Answer:**
* Har web page ki **Change Frequency Probability ($\lambda$)** calculate ki jaati hai:
  - News sites (NDTV, BBC, Twitter): Har 5 minute me update hoti hain $\rightarrow$ High-priority crawler queue me rehti hain.
  - Wikipedia historical page ya personal blog: Mahine me ek baar update hota hai $\rightarrow$ Crawled once every 30 days.
* **HTTP Headers:** Crawler `If-Modified-Since` header bhejta hai. Agar server `304 Not Modified` return kare, toh download bandwidth zero waste hoti hai!
