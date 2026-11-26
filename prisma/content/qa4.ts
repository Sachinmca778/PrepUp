import type { SeedTopic } from './types'

export const qa4: SeedTopic[] = [
  {
    name: '33. QA: SQL for Testers',
    description: 'The SQL every QA gets interviewed on: SELECT to JOINs, WHERE vs HAVING, the classic find-duplicates and second-highest-salary queries, NULL traps.',
    color: 'teal',
    icon: 'database',
    order: 33,
    questions: [
      {
        question: `What SQL do QA engineers actually need? Walk me through the core SELECT toolkit.`,
        answer: `A QA's SQL = **read + verify data**, occasionally help devs debug:

- ~SELECT ... FROM ... WHERE~ — find the rows you're looking for
- ~ORDER BY / LIMIT~ — scan results sanely
- ~DISTINCT~ — what unique values exist (great for data-quality checks)
- ~LIKE~ — pattern search (~'%gmail%'~)
- ~IN / BETWEEN~ — clean multi-value filters
- ~COUNT/SUM/AVG~ + ~GROUP BY~ — aggregate checks ("did all 500 rows migrate?")
- ~JOIN~ — verify data across tables

==QA rarely writes INSERT/UPDATE — QA READS to verify what the app wrote.==`,
        answerHi: `QA ka SQL = **data padhna + verify karna**, kabhi-kabhi dev ki debugging mein help:

- ~SELECT ... FROM ... WHERE~ — jo rows chahiye woh dhoondo
- ~ORDER BY / LIMIT~ — results samajhdari se dekho
- ~DISTINCT~ — kaunse unique values hain (data-quality checks ke liye best)
- ~LIKE~ — pattern search (~'%gmail%'~)
- ~IN / BETWEEN~ — saaf multi-value filters
- ~COUNT/SUM/AVG~ + ~GROUP BY~ — aggregate checks ("kya saare 500 rows migrate hue?")
- ~JOIN~ — tables ke paar data verify karo

==QA kabhi-kabhi hi INSERT/UPDATE likhta hai — QA PADHTA hai app ne kya likha, yeh verify karne.==`,
        explanation: `### Why this is interview currency

A 3-yr QA who can't open the DB and verify "did the order actually get saved with the right status?" depends on developers for every check. ==SQL independence = debugging speed = your daily superpower.==

### The daily-driver examples

~~~
-- 1. Verify a specific order (the most-run QA query ever)
SELECT * FROM orders
WHERE order_id = 'ORD-98765';

-- 2. Did today's test run leave stuck payments?
SELECT order_id, status, created_at
FROM orders
WHERE status = 'PAYMENT_PENDING'
  AND created_at < NOW() - INTERVAL 1 HOUR;

-- 3. Data quality: which weird statuses exist?
SELECT DISTINCT status FROM orders;

-- 4. Search by pattern — find all my test users
SELECT id, email FROM users
WHERE email LIKE '%qa_test%';

-- 5. Aggregate sanity: orders per status today
SELECT status, COUNT(*) AS cnt
FROM orders
WHERE created_at >= CURDATE()
GROUP BY status;
~~~

### The logical-order secret (worth saying in interviews)

SQL is written ~SELECT...FROM...WHERE~ but **executed** ~FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY~. That's why:

- you can't use a column alias in ~WHERE~ (it doesn't exist yet)
- you CAN use it in ~ORDER BY~ (it exists by then)
- ==~WHERE~ filters rows, ~HAVING~ filters groups== — directly follows from this order

| Written order | Execution order |
|---|---|
| SELECT | 5 (last-ish) |
| FROM | 1 |
| WHERE | 2 |
| GROUP BY | 3 |
| HAVING | 4 |
| ORDER BY | 6 |
| LIMIT | 7 |

> INTERVIEW: "Write a query you use daily" — have the stuck-payments one ready.
> It shows you test real flows (pending state + time), not just SELECT *.`,
        explanationHi: `### Yeh interview currency kyun hai

3-saal ka QA jo DB khol ke verify nahi kar sakta "order sach mein sahi status se save hua?", woh har chhoti check ke liye developer pe depend karta hai. ==SQL independence = debugging speed = aapka roz ka superpower.==

### Daily-driver examples

~~~
-- 1. Ek specific order verify karo (sabse zyada chalne wala QA query)
SELECT * FROM orders
WHERE order_id = 'ORD-98765';

-- 2. Aaj ke test run ne stuck payments chhode?
SELECT order_id, status, created_at
FROM orders
WHERE status = 'PAYMENT_PENDING'
  AND created_at < NOW() - INTERVAL 1 HOUR;

-- 3. Data quality: kaunse ajeeb statuses exist karte hain?
SELECT DISTINCT status FROM orders;

-- 4. Pattern search — mere saare test users
SELECT id, email FROM users
WHERE email LIKE '%qa_test%';

-- 5. Aggregate sanity: aaj status-wise orders
SELECT status, COUNT(*) AS cnt
FROM orders
WHERE created_at >= CURDATE()
GROUP BY status;
~~~

### Logical-order ka raaz (interview mein bolne layak)

SQL likha jaata hai ~SELECT...FROM...WHERE~ par **execute** hota hai ~FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY~. Isi liye:

- ~WHERE~ mein column alias use nahi kar sakte (abhi bana hi nahi)
- ~ORDER BY~ mein kar sakte ho (tab tak ban chuka)
- ==~WHERE~ rows filter karta hai, ~HAVING~ groups filter karta hai== — seedha isi order se aata hai

| Likhne ka order | Execution order |
|---|---|
| SELECT | 5 (aakhir-ish) |
| FROM | 1 |
| WHERE | 2 |
| GROUP BY | 3 |
| HAVING | 4 |
| ORDER BY | 6 |
| LIMIT | 7 |

> INTERVIEW: "Roz ka query likho" — stuck-payments wala ready rakho. Isse lagta
> hai aap asli flows test karte ho (pending state + time), sirf SELECT * nahi.`,
        diagram: `QA's SQL usage pie (reality)
┌────────────────────────────┐
│ SELECT/WHERE      ████████ 60%  verify rows
│ JOIN              ███     20%  cross-table checks
│ GROUP BY + aggs   ██      15%  migration/sanity counts
│ everything else   █        5%  (devs' job)
└────────────────────────────┘`,
        memoryHook: `QA reads, apps write. FROM → WHERE → GROUP → HAVING → SELECT → ORDER → LIMIT is how the machine thinks.`,
        hint: `Read-heavy toolkit: filter, search, aggregate, join — to verify what the app wrote.`,
        tags: `sql, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `Explain JOINs: INNER, LEFT, RIGHT, FULL. When does a QA use each?`,
        answer: `JO INs combine tables on a key:

- **INNER** — only rows present in BOTH tables
- **LEFT** — all rows from the left table; missing right side = NULL
- **RIGHT** — mirror of LEFT
- **FULL OUTER** — everything from both sides (MySQL: emulate with UNION)

==QA's favorite: LEFT JOIN + IS NULL — "find orphans": orders whose user was deleted, rows that failed to migrate.==`,
        answerHi: `JOIN tables ko key pe jodte hain:

- **INNER** — sirf woh rows jo DONO tables mein hain
- **LEFT** — left table ki saari rows; right side missing = NULL
- **RIGHT** — LEFT ka mirror
- **FULL OUTER** — dono ki sab kuch (MySQL: UNION se emulate)

==QA ka favourite: LEFT JOIN + IS NULL — "orphans dhundo": jinke user delete ho gaye, jo rows migrate nahi hui.==`,
        explanation: `### The two-lists analogy

Two Excel sheets: **orders** and **users**.

- INNER = only orders whose user exists in the users sheet (matched pairs)
- LEFT = every order, with user columns empty (NULL) where no user found
- ==LEFT + IS NULL = every order that has NO user — the orphans, the data-integrity goldmine==

### The canonical picture (memorize it)

~~~
users (U)              orders (O)
   ┌───┐                 ┌───┐
   │ 1 │◄───────────────►│101│  U1 has O101
   │ 2 │◄───────────────►│102│  U2 has O102
   │ 3 │                 └───┘  U3 has NO order
   └───┘

INNER JOIN  → O101, O102            (both sides exist)
LEFT (orders) → O101, O102          (all orders, user cols)
LEFT (users) → U1✓, U2✓, U3-NULL    (all users, order cols)
RIGHT (users as right) → same view mirrored
~~~

### The queries, with QA intent baked in

~~~
-- 1. INNER: orders WITH their user emails (the everyday join)
SELECT o.order_id, u.email
FROM orders o
INNER JOIN users u ON o.user_id = u.user_id;

-- 2. LEFT + IS NULL: orphan orders (integrity bug hunt)
SELECT o.order_id, o.user_id
FROM orders o
LEFT JOIN users u ON o.user_id = u.user_id
WHERE u.user_id IS NULL;

-- 3. Users who never ordered (churn/activation analysis)
SELECT u.user_id, u.email
FROM users u
LEFT JOIN orders o ON u.user_id = o.user_id
WHERE o.order_id IS NULL;
~~~

### Interview follow-ups, pre-answered

- **"Why IS NULL and not = NULL?"** — ~NULL = NULL~ evaluates to UNKNOWN, never true. NULL is "unknown", not a value. (Classic trap, guaranteed asked)
- **"Can LEFT JOIN return MORE rows than the left table?"** — YES: one user with 3 orders → the user row appears 3×. Joins multiply by matches, people forget this
- **"Duplicate column names?"** — qualify: ~u.user_id~, ~o.user_id~ — the ON clause compared them but SELECT needs disambiguation

> TIP: In interviews, DRAW the two circles/tables. A QA who sketches the join
> diagram before writing SQL is instantly credible — it's what seniors do on
> whiteboards.`,
        explanationHi: `### Do-lists wali analogy

Do Excel sheets: **orders** aur **users**.

- INNER = sirf woh orders jinke user users sheet mein hain (matched pairs)
- LEFT = har order, user columns khali (NULL) jahan user nahi mila
- ==LEFT + IS NULL = woh orders jinka koi user HI nahi — orphans, data-integrity ka sona==

### Canonical picture (yaad kar lo)

~~~
users (U)              orders (O)
   ┌───┐                 ┌───┐
   │ 1 │◄───────────────►│101│  U1 ke paas O101
   │ 2 │◄───────────────►│102│  U2 ke paas O102
   │ 3 │                 └───┘  U3 ke paas order NAHI
   └───┘

INNER JOIN  → O101, O102            (dono side exist)
LEFT (orders) → O101, O102          (saare orders, user cols)
LEFT (users) → U1✓, U2✓, U3-NULL    (saare users, order cols)
RIGHT (users) → wahi mirror view
~~~

### Queries, QA intent ke saath

~~~
-- 1. INNER: orders apne user emails ke saath (roz ka join)
SELECT o.order_id, u.email
FROM orders o
INNER JOIN users u ON o.user_id = u.user_id;

-- 2. LEFT + IS NULL: orphan orders (integrity bug hunt)
SELECT o.order_id, o.user_id
FROM orders o
LEFT JOIN users u ON o.user_id = u.user_id
WHERE u.user_id IS NULL;

-- 3. Jin users ne kabhi order nahi kiya (churn/activation)
SELECT u.user_id, u.email
FROM users u
LEFT JOIN orders o ON u.user_id = o.user_id
WHERE o.order_id IS NULL;
~~~

### Interview follow-ups, pehle se jawabit

- **"IS NULL kyun, = NULL kyun nahi?"** — ~NULL = NULL~ UNKNOWN hota hai, kabhi true nahi. NULL "unknown" hai, value nahi. (Classic trap, pakka aayega)
- **"LEFT JOIN left table se zyada rows de sakta hai?"** — HAAN: ek user ke 3 orders → user row 3 baar. Joins matches se multiply hote hain, log bhool jaate hain
- **"Duplicate column names?"** — qualify karo: ~u.user_id~, ~o.user_id~ — ON clause ne compare kiya par SELECT ko disambiguation chahiye

> TIP: Interview mein do circles/tables DRAW karo. SQL likhne se pehle join
> diagram banane wala QA turant credible lagta hai — seniors whiteboard pe yahi
> karte hain.`,
        diagram: `     users              orders
    ┌──────┐          ┌──────┐
    │  U1  │◄────────►│ O101 │
    │  U2  │◄────────►│ O102 │
    │  U3  │          └──────┘
    └──────┘

INNER  = {O101✓, O102✓}          matched only
LEFT u = {U1✓, U2✓, U3∅NULL}     + orphans visible
RIGHT o = {O101✓, O102✓}         (mirror)
FULL   = everything, gaps NULL

QA weapon: LEFT JOIN ... WHERE right IS NULL
           = "orphans report"`,
        memoryHook: `INNER = the overlap. LEFT = everyone on the left, gaps as NULL. LEFT + IS NULL = the orphan-finder.`,
        hint: `Who keeps unmatched rows, and how the gaps show up.`,
        tags: `sql, joins, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What is the difference between WHERE and HAVING?`,
        answer: `Same word "filter", different targets:

- **WHERE** — filters **rows BEFORE grouping** (individual records)
- **HAVING** — filters **groups AFTER GROUP BY** (can use aggregates)

~~~
SELECT status, COUNT(*)
FROM orders
WHERE created_at >= CURDATE()      -- row filter
GROUP BY status
HAVING COUNT(*) > 10;              -- group filter
~~~

==Rule: no aggregate in WHERE, ever. Aggregate condition → HAVING.==`,
        answerHi: `Wohi lafz "filter", target alag:

- **WHERE** — grouping se PEHLE **rows** filter karta hai (individual records)
- **HAVING** — GROUP BY ke BAAD **groups** filter karta hai (aggregates use kar sakta hai)

~~~
SELECT status, COUNT(*)
FROM orders
WHERE created_at >= CURDATE()      -- row filter
GROUP BY status
HAVING COUNT(*) > 10;              -- group filter
~~~

==Rule: WHERE mein aggregate kabhi nahi. Aggregate condition → HAVING.==`,
        explanation: `### Why two keywords at all?

Remember execution order: ~FROM → WHERE → GROUP BY → HAVING → SELECT~.

- Filtering happens TWICE: before grouping (WHERE) and after (HAVING)
- ==You can't filter on ~COUNT(*)~ in WHERE because when WHERE runs, the groups don't EXIST yet== — the rows haven't been squeezed into groups

### The interview version (write it in one breath)

~~~
-- "Which statuses have MORE THAN 10 orders today?"
SELECT status, COUNT(*) AS cnt
FROM orders
WHERE created_at >= CURDATE()
GROUP BY status
HAVING COUNT(*) > 10;
~~~

- ~WHERE~ keeps only today's rows (cheap, runs first, on every row)
- ~GROUP BY~ squeezes them into one row per status
- ~HAVING~ then throws away the small groups

### The performance point that earns respect

==WHERE filters early and cheaply; HAVING works after the grouping work is done.== If a condition doesn't need an aggregate, put it in WHERE — filtering 10M rows down to 50K before grouping beats grouping 10M rows and discarding the results. Interviewers LOVE this distinction — it shows you understand SQL is executed, not just written.

### Edge cases interviewers slide in

1. **HAVING without GROUP BY** — legal! Whole table = one group: ~HAVING COUNT(*) > 1000~ (rare, but valid)
2. **Alias in HAVING?** — MySQL allows ~HAVING cnt > 10~; standard/portable SQL says repeat ~COUNT(*)~. In interviews: use the full expression, mention MySQL's leniency
3. **Both in one query** — normal and correct: WHERE for row conditions, HAVING for aggregate conditions

> INTERVIEW: "Can you use WHERE and HAVING together?" — yes, and you usually
> SHOULD: WHERE trims rows early, HAVING trims groups late. One query, two
> different sieves.`,
        explanationHi: `### Do keywords kyun?

Execution order yaad karo: ~FROM → WHERE → GROUP BY → HAVING → SELECT~.

- Filtering DO baar hoti hai: grouping se pehle (WHERE) aur baad mein (HAVING)
- ==~COUNT(*)~ WHERE mein nahi likh sakte kyunki WHERE chalne ke waqt groups EXIST hi nahi karte== — rows ab tak groups mein nahi bani

### Interview version (ek saans mein likho)

~~~
-- "Aaj kin statuses mein 10 se ZYADA orders hain?"
SELECT status, COUNT(*) AS cnt
FROM orders
WHERE created_at >= CURDATE()
GROUP BY status
HAVING COUNT(*) > 10;
~~~

- ~WHERE~ sirf aaj ki rows rakhta hai (sasta, pehle chalta hai, har row pe)
- ~GROUP BY~ unhe status-wise ek row mein nichod deta hai
- ~HAVING~ phir chhote groups phenk deta hai

### Wo performance point jo izzat dilata hai

==WHERE jaldi aur sasta filter karta hai; HAVING grouping ke kaam ke BAAD chalta hai.== Agar condition ko aggregate nahi chahiye to WHERE mein dalo — 10M rows ko pehle 50K tak laana, 10M groups bana ke phenkne se better hai. Interviewers yeh fark PASAND karte hain — isse lagta hai aap samajhte ho SQL execute hota hai, sirf likha nahi jaata.

### Edge cases jo interviewer ghusedte hain

1. **HAVING bina GROUP BY** — legal! Poori table = ek group: ~HAVING COUNT(*) > 1000~ (rare, par valid)
2. **HAVING mein alias?** — MySQL ~HAVING cnt > 10~ chalta hai; standard SQL poora ~COUNT(*)~ maangta hai. Interview mein: full expression use karo, MySQL ki chhut mention karo
3. **Dono ek query mein** — normal aur sahi: WHERE row conditions, HAVING aggregate conditions

> INTERVIEW: "WHERE aur HAVING saath use kar sakte hain?" — haan, aur aksar
> KARNA chahiye: WHERE rows jaldi kaat-ta hai, HAVING groups late. Ek query, do
> alag chhalni.`,
        diagram: `1 crore rows ──WHERE──► 50k rows ──GROUP BY──► 40 groups
                                                        │
                                        HAVING COUNT>10 │
                                                        ▼
                                                 5 groups ✔

WHERE  = row sieve (before grouping, cheap)
HAVING = group sieve (after, can touch aggregates)`,
        memoryHook: `WHERE sieves rows, HAVING sieves groups. Aggregates only live past GROUP BY.`,
        hint: `One runs before grouping, the other after — and only one may use COUNT().`,
        tags: `sql, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `Write a query to find DUPLICATE rows. Then: how do you delete duplicates keeping one copy?`,
        answer: `**Find** — group by the key, keep groups with count > 1:

~~~
SELECT email, COUNT(*) AS cnt
FROM users
GROUP BY email
HAVING COUNT(*) > 1;
~~~

**Delete keeping one** (MySQL, the self-join trick):

~~~
DELETE u1 FROM users u1
JOIN users u2
  ON u1.email = u2.email
 AND u1.user_id > u2.user_id;   -- keep the smallest id
~~~

==The ~u1.id > u2.id~ condition is the whole trick: every duplicate deletes itself except the one with the smallest id.==`,
        answerHi: `**Dhoondo** — key pe group banao, count > 1 wale rakho:

~~~
SELECT email, COUNT(*) AS cnt
FROM users
GROUP BY email
HAVING COUNT(*) > 1;
~~~

**Ek rakh ke delete** (MySQL, self-join trick):

~~~
DELETE u1 FROM users u1
JOIN users u2
  ON u1.email = u2.email
 AND u1.user_id > u2.user_id;   -- sabse chhota id rakho
~~~

==~u1.id > u2.id~ wali condition poora trick hai: har duplicate khud ko delete karta hai, sabse chhote id ko chhod ke.==`,
        explanation: `### Step 1 — find (interviewers accept this instantly)

~~~
SELECT email, COUNT(*) AS cnt
FROM users
GROUP BY email
HAVING COUNT(*) > 1;
~~~

Variation: see the FULL rows, not just counts — join back:

~~~
SELECT u.*
FROM users u
JOIN (SELECT email FROM users
      GROUP BY email HAVING COUNT(*) > 1) d
  ON u.email = d.email
ORDER BY u.email;
~~~

### Step 2 — delete keeping ONE (the part that separates candidates)

**MySQL** (no window functions in DELETE directly):

~~~
DELETE u1 FROM users u1
JOIN users u2
  ON u1.email = u2.email         -- same email = duplicate group
 AND u1.user_id > u2.user_id;    -- but only the LATER ids die
~~~

Walk through it with data — this is how you *explain* it, not recite it:

~~~
user_id │ email
   5    │ a@x.com   ← smallest → u2 wins → KEPT
   9    │ a@x.com   ← 9 > 5 → deleted
   11   │ a@x.com   ← 11 > 5 → deleted
~~~

**PostgreSQL/Oracle/modern MySQL 8** — window function (elegant):

~~~
DELETE FROM users
WHERE user_id IN (
  SELECT user_id FROM (
    SELECT user_id,
           ROW_NUMBER() OVER (PARTITION BY email
                              ORDER BY user_id) rn
    FROM users
  ) t WHERE rn > 1          -- everything except the first
);
~~~

### QA reality check (say this, get remembered)

As a QA, in production-adjacent data you almost never run DELETE yourself:

1. **SELECT first, always** — turn the DELETE's WHERE into a SELECT and review every row you're about to kill
2. Run inside a **transaction**: ~BEGIN; DELETE...; SELECT count...; ROLLBACK;~ — then commit only with confidence
3. On shared envs: ==the duplicate is often a SYMPTOM (missing unique constraint, race condition in the app) — file the bug, not just the cleanup==

> INTERVIEW: "How do you PREVENT duplicates?" — UNIQUE constraint on the column
> (~ALTER TABLE users ADD UNIQUE (email)~) + API-level check. DB constraint is
> the last line of defense; the app check is UX. Both. Always both.`,
        explanationHi: `### Step 1 — dhoondo (interviewer turant man lete hain)

~~~
SELECT email, COUNT(*) AS cnt
FROM users
GROUP BY email
HAVING COUNT(*) > 1;
~~~

Variation: sirf counts nahi, POORI rows dekho — wapas join karo:

~~~
SELECT u.*
FROM users u
JOIN (SELECT email FROM users
      GROUP BY email HAVING COUNT(*) > 1) d
  ON u.email = d.email
ORDER BY u.email;
~~~

### Step 2 — ek rakh ke DELETE (woh hissa jo candidates mein fark karta hai)

**MySQL** (DELETE mein direct window functions nahi):

~~~
DELETE u1 FROM users u1
JOIN users u2
  ON u1.email = u2.email         -- same email = duplicate group
 AND u1.user_id > u2.user_id;    -- par sirf BAAD wale ids marenge
~~~

Data ke saath chalo — aise SAMJHAO, ratta nahi:

~~~
user_id │ email
   5    │ a@x.com   ← sabse chhota → u2 jeeta → BACHA
   9    │ a@x.com   ← 9 > 5 → deleted
   11   │ a@x.com   ← 11 > 5 → deleted
~~~

**PostgreSQL/Oracle/naya MySQL 8** — window function (shaandaar):

~~~
DELETE FROM users
WHERE user_id IN (
  SELECT user_id FROM (
    SELECT user_id,
           ROW_NUMBER() OVER (PARTITION BY email
                              ORDER BY user_id) rn
    FROM users
  ) t WHERE rn > 1          -- pehla chhodke sab
);
~~~

### QA reality check (yeh bolo, yaad rakhenge)

QA ke roop mein, production ke paas wale data pe aap almost kabhi khud DELETE nahi chalate:

1. **Pehle SELECT, hamesha** — DELETE ki WHERE ko SELECT bana ke har row dekho jo marne wali hai
2. **Transaction** mein chalao: ~BEGIN; DELETE...; SELECT count...; ROLLBACK;~ — bharosa hone par hi commit
3. Shared envs pe: ==duplicate aksar SYMPTOM hota hai (unique constraint missing, app mein race condition) — cleanup ke saath bug bhi file karo==

> INTERVIEW: "Duplicates ROKE kaise?" — column pe UNIQUE constraint
> (~ALTER TABLE users ADD UNIQUE (email)~) + API-level check. DB constraint
> aakhri linha hai; app check UX hai. Dono. Hamesha dono.`,
        diagram: `FIND                      DELETE (keep smallest id)
email    cnt              user_id │ email
a@x.com   3  ◄─ dupes!       5    │ a@x.com  KEEP (smallest)
b@x.com   1                 9    │ a@x.com  kill (9>5)
                             11   │ a@x.com  kill (11>5)

SELECT first → transaction → DELETE
→ then ask: WHY did dupes exist?
   (missing UNIQUE constraint = the real bug)`,
        memoryHook: `GROUP + HAVING COUNT>1 to find; self-join with > id to purge; UNIQUE constraint to prevent.`,
        hint: `Group and count to find; keep the smallest id when deleting; prevent with constraints.`,
        tags: `sql, frequently-asked, classic-query`,
        difficulty: `HARD`,
      },
      {
        question: `Write a query to find the SECOND highest salary. Then Nth highest.`,
        answer: `**Second highest (the classic):**

~~~
SELECT MAX(salary)
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);
~~~

**Nth highest — the general way (window function):**

~~~
SELECT salary FROM (
  SELECT salary,
         DENSE_RANK() OVER (ORDER BY salary DESC) rnk
  FROM employees
) t
WHERE rnk = 2;   -- change 2 → any N
~~~

==Tie-safe answer is DENSE_RANK; the MAX trick is fine for interviews but breaks phrasing-wise at "3rd" — that's when you show the window function.==`,
        answerHi: `**Doosri sabse badi salary (classic):**

~~~
SELECT MAX(salary)
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);
~~~

**Nth highest — general tarika (window function):**

~~~
SELECT salary FROM (
  SELECT salary,
         DENSE_RANK() OVER (ORDER BY salary DESC) rnk
  FROM employees
) t
WHERE rnk = 2;   -- 2 ki jagah koi bhi N
~~~

==Tie-safe jawab hai DENSE_RANK; MAX wala trick interview ke liye theek hai par "3rd" pe atak jaata hai — wahin window function dikhao.==`,
        explanation: `### Solution 1 — MAX under MAX (the "no features" answer)

~~~
SELECT MAX(salary)
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);
~~~

- Inner query: the top salary (say 90k)
- Outer: the max among everything *below* 90k → the 2nd (say 80k)
- Works everywhere, no window functions needed. **The LIMIT gotcha:** ~ORDER BY salary DESC LIMIT 1 OFFSET 1~ also works in MySQL — but with ties (two people on 90k) it returns 90k as "2nd" — WRONG

### Solution 2 — DENSE_RANK (the "I'm current" answer)

~~~
SELECT salary FROM (
  SELECT salary,
         DENSE_RANK() OVER (ORDER BY salary DESC) rnk
  FROM employees
) t
WHERE rnk = 2;
~~~

With salaries 90, 90, 80, 70:

~~~
salary │ DENSE_RANK │ ROW_NUMBER
  90   │     1      │     1
  90   │     1      │     2      ← same salary, same rank
  80   │     2      │     3      ← TRUE 2nd highest
  70   │     3      │     4
~~~

==DENSE_RANK gives equal salaries equal ranks with no gaps — that's what "Nth highest *salary*" means.== ROW_NUMBER would call the second 90k the "2nd" — a different (and usually wrong) question.

### The three-way tie breaker (say this, win the room)

| Function | 90,90,80 ranks | Use when |
|---|---|---|
| ROW_NUMBER | 1, 2, 3 | you want distinct ROWS (pagination) |
| RANK | 1, 1, 3 (gap!) | ties share rank, next skips |
| DENSE_RANK | 1, 1, 2 (no gap) | "Nth highest salary" — the classic |

### QA twist interviewers actually ask

"The app shows 'Top 3 earners' — write the QA check query":

~~~
-- expected: the 3 distinct top salaries' users
SELECT name, salary FROM employees
WHERE salary IN (
  SELECT DISTINCT salary FROM employees
  ORDER BY salary DESC LIMIT 3
)
ORDER BY salary DESC;
~~~

==That's the real QA pattern: don't just know the query — know the query that VERIFIES the app's answer.==

> INTERVIEW: If asked "which is fastest?" — on big tables, window functions scan
> once; MAX-under-MAX runs two passes (fine on indexed salary, bad on analytics
> tables). Mention indexes; don't claim a universal winner.`,
        explanationHi: `### Solution 1 — MAX ke neeche MAX ("bina features" wala jawab)

~~~
SELECT MAX(salary)
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);
~~~

- Inner query: sabse upar wali salary (maan lo 90k)
- Outer: 90k ke *neeche* sab mein max → doosri (80k)
- Har jagah chalta hai, window function nahi chahiye. **LIMIT gotcha:** ~ORDER BY salary DESC LIMIT 1 OFFSET 1~ bhi MySQL mein chalta hai — par ties pe (do log 90k pe) woh 90k ko hi "2nd" bol dega — GALAT

### Solution 2 — DENSE_RANK ("main updated hoon" wala jawab)

~~~
SELECT salary FROM (
  SELECT salary,
         DENSE_RANK() OVER (ORDER BY salary DESC) rnk
  FROM employees
) t
WHERE rnk = 2;
~~~

Salaries 90, 90, 80, 70 ke saath:

~~~
salary │ DENSE_RANK │ ROW_NUMBER
  90   │     1      │     1
  90   │     1      │     2      ← same salary, same rank
  80   │     2      │     3      ← SACH MEIN 2nd highest
  70   │     3      │     4
~~~

==DENSE_RANK barabar salary ko barabar rank deta hai, gap ke bina — "Nth highest *salary*" ka matlab yahi hai.== ROW_NUMBER doosre 90k ko "2nd" bol dega — alag (aur aksar galat) sawaal.

### Teen-way tie breaker (yeh bolo, room jeet lo)

| Function | 90,90,80 ranks | Kab use karein |
|---|---|---|
| ROW_NUMBER | 1, 2, 3 | alag ROWS chahiye (pagination) |
| RANK | 1, 1, 3 (gap!) | ties share, next skip |
| DENSE_RANK | 1, 1, 2 (no gap) | "Nth highest salary" — classic |

### QA twist jo interviewer sach mein poochte hain

"App 'Top 3 earners' dikhati hai — QA check query likho":

~~~
-- expected: 3 distinct top salaries wale users
SELECT name, salary FROM employees
WHERE salary IN (
  SELECT DISTINCT salary FROM employees
  ORDER BY salary DESC LIMIT 3
)
ORDER BY salary DESC;
~~~

==Yahi asli QA pattern hai: sirf query na jaano — WOH query jaano jo app ke jawab ko VERIFY kare.==

> INTERVIEW: "Sabse fast kaunsa?" — bade tables pe window functions ek baar
> scan karte hain; MAX-under-MAX do baar (indexed salary pe theek, analytics
> tables pe kharab). Index mention karo; universal winner claim mat karo.`,
        diagram: `salaries: 90, 90, 80, 70

MAX<MAX:      max of (below 90) = 80 ✓ 2nd
LIMIT OFFSET: rows #2 = 90 ✗ wrong on ties!

        DENSE_RANK  RANK  ROW_NUMBER
  90 →     1         1        1
  90 →     1         1        2
  80 →     2  ✓      3        3
  70 →     3         4        4

"Nth highest SALARY" = DENSE_RANK = 2 → 80`,
        memoryHook: `MAX-below-MAX for quick 2nd; DENSE_RANK for the honest Nth (ties share ranks, no gaps).`,
        hint: `Skip the top, then take the top of what's left — but handle ties with DENSE_RANK.`,
        tags: `sql, frequently-asked, classic-query`,
        difficulty: `HARD`,
      },
      {
        question: `What is the difference between DELETE, TRUNCATE and DROP?`,
        answer: `Three levels of destruction:

| | DELETE | TRUNCATE | DROP |
|---|---|---|---|
| Removes | rows (can filter) | ALL rows | the table itself |
| WHERE | ✅ yes | ❌ no | ❌ |
| Rollback | ✅ (transactional) | ⚠ often not | ⚠ often not |
| Speed | slow (row by row) | fast (page-level) | instant |
| Structure | kept | kept | GONE |
| Reset AUTO_INCREMENT | no | **yes** | n/a |

==QA memory: DELETE = eraser, TRUNCATE = new notebook, DROP = burn the notebook.==`,
        answerHi: `Tabaahi ke teen level:

| | DELETE | TRUNCATE | DROP |
|---|---|---|---|
| Hataata hai | rows (filter kar sakte) | SAB rows | table khud |
| WHERE | ✅ haan | ❌ nahi | ❌ |
| Rollback | ✅ (transactional) | ⚠ aksar nahi | ⚠ aksar nahi |
| Speed | slow (row by row) | fast (page-level) | instant |
| Structure | rehti hai | rehti hai | GAYAB |
| AUTO_INCREMENT reset | nahi | **haan** | n/a |

==QA memory: DELETE = eraser, TRUNCATE = naya notebook, DROP = notebook jala do.==`,
        explanation: `### The notebook analogy

- **DELETE** = erasing specific lines (or all lines if no WHERE) — notebook stays, you can stop midway, undo a page
- **TRUNCATE** = tearing out ALL pages — notebook cover remains, instantly, no "tear only pages with X"
- **DROP** = burning the notebook — the *table definition*, indexes, constraints, everything is gone

### The details that make answers complete

1. **DELETE is DML, TRUNCATE/DROP are DDL**
   - DELETE writes row-by-row to the transaction log → rollback possible → triggers fire → slower
   - TRUNCATE deallocates data pages → fast → in MySQL it **commits implicitly** (no rollback!), in PostgreSQL it CAN roll back — ==know your database, interviewers love this nuance==

2. **Triggers**: DELETE fires them; TRUNCATE doesn't. A bug hunt tip: "cleanup script used TRUNCATE, the audit trigger never fired, audit rows missing" — a real-world QA catch

3. **AUTO_INCREMENT**: TRUNCATE resets the counter to 1; DELETE keeps it. QA use-case: reset test data between runs so IDs are predictable (~ORDER-1, ORDER-2~...)

4. **Foreign keys**: all three can be blocked if other tables reference the rows/table

### QA's real-world rules with these commands

- You'll mostly **SELECT**; DELETE in test envs to reset data; TRUNCATE in disposable test DBs; DROP almost never (that's a dev/DBA act)
- ==Golden habit: any destructive command starts life as a SELECT~ — write the WHERE, run it as SELECT, count the rows, THEN change SELECT→DELETE — inside a transaction
- In interviews, one sentence: "I've never met a production incident caused by a SELECT" — let them smile, then explain your transaction habit

> INTERVIEW: "TRUNCATE rollback ho sakta hai?" — the safe, senior answer:
> "It's engine-specific: MySQL commits immediately (no rollback), PostgreSQL
> treats it as transactional (rollback possible), Oracle = no. I verify the
> engine before I promise anything."`,
        explanationHi: `### Notebook wali analogy

- **DELETE** = specific lines mitana (ya WHERE na ho to sab) — notebook rehta hai, beech mein ruk sakte ho, page undo kar sakte ho
- **TRUNCATE** = SAB pages phaad dena — notebook ka cover rehta hai, instant, "sirf X wale page phaadо" jaisa kuch nahi
- **DROP** = notebook jala dena — *table definition*, indexes, constraints, sab gaya

### Wo details jo jawab complete banate hain

1. **DELETE DML hai, TRUNCATE/DROP DDL**
   - DELETE row-by-row transaction log likhta hai → rollback possible → triggers chalte hain → slow
   - TRUNCATE data pages deallocate karta hai → fast → MySQL mein **turant commit** (rollback nahi!), PostgreSQL mein rollback HO SAKTA hai — ==apna database jaano, interviewer ko yeh nuance pasand hai==

2. **Triggers**: DELETE chalata hai; TRUNCATE nahi. Bug hunt tip: "cleanup script ne TRUNCATE use kiya, audit trigger chala hi nahi, audit rows gayab" — asli duniya ka QA catch

3. **AUTO_INCREMENT**: TRUNCATE counter 1 pe reset; DELETE rakhta hai. QA use-case: runs ke beech test data reset taaki IDs predictable hon (~ORDER-1, ORDER-2~...)

4. **Foreign keys**: teeno block ho sakte hain agar doosri tables rows/table ko reference karti hain

### QA ke asli rules in commands ke saath

- Aap zyada tar **SELECT** karoge; test envs mein data reset ke liye DELETE; disposable test DBs mein TRUNCATE; DROP almost kabhi nahi (woh dev/DBA ka kaam hai)
- ==Golden aadat: koi bhi destructive command pehle SELECT ban~ — WHERE likho, SELECT chalao, rows gino, PHIR SELECT→DELETE karo — transaction ke andar
- Interview mein ek line: "SELECT se production incident hote dekha nahi kabhi" — smile karwa lo, phir apni transaction aadat batao

> INTERVIEW: "TRUNCATE rollback ho sakta hai?" — safe, senior jawab:
> "Engine-specific hai: MySQL turant commit karta hai (rollback nahi),
> PostgreSQL transactional maanta hai (rollback possible), Oracle = nahi.
> Promise karne se pehle engine check karta hoon."`,
        diagram: `DESTRUCTION LEVELS

DELETE FROM t WHERE id=5   ◄ eraser: chosen lines
DELETE FROM t              ◄ all lines, slowly, logged
TRUNCATE TABLE t           ◄ tear all pages, fast, reset IDs
DROP TABLE t               ◄ burn notebook: structure gone

speed:  slow ──────────────────► instant
undo:   yes ──► engine-specific ──► usually no`,
        memoryHook: `DELETE = eraser (choose lines). TRUNCATE = tear all pages (fast, resets counter). DROP = burn the notebook.`,
        hint: `Rows vs all rows vs the table itself — speed and rollback follow.`,
        tags: `sql, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `What are Primary Key, Unique Key and Foreign Key? What's NULL's status in each?`,
        answer: `- **Primary key** — the table's identity: NOT NULL + UNIQUE, one per table, auto-indexed (~user_id~)
- **Unique key** — uniqueness with NULL allowed (MySQL: multiple NULLs!) — a second line of defense (~email~)
- **Foreign key** — referential integrity: ~orders.user_id~ must exist in ~users.user_id~; blocks orphans

| | PK | Unique | FK |
|---|---|---|---|
| NULL allowed | ❌ never | ✅ (usually) | ❌ (if enforced) |
| Count per table | 1 | many | many |
| Refers to other table | no | no | **yes** |

==FKs are why "order with a deleted user" should be impossible — QA tests that the app handles the block gracefully.==`,
        answerHi: `- **Primary key** — table ki identity: NOT NULL + UNIQUE, table pe ek, auto-indexed (~user_id~)
- **Unique key** — uniqueness, NULL allowed (MySQL: kai NULLs!) — doosri linha of defense (~email~)
- **Foreign key** — referential integrity: ~orders.user_id~ ko ~users.user_id~ mein exist karna padega; orphans block

| | PK | Unique | FK |
|---|---|---|---|
| NULL allowed | ❌ kabhi nahi | ✅ (aksar) | ❌ (enforced ho to) |
| Table pe count | 1 | kai | kai |
| Doosri table refer | nahi | nahi | **haan** |

==FK hi wajah hai ki "deleted user wala order" namumkin ho — QA test karta hai ki app is block ko gracefully handle kare.==`,
        explanation: `### The office analogy

- **Primary key** = your employee ID — one per person, mandatory, never reused
- **Unique key** = your company email — unique too, but a contractor *without* email (NULL) can exist
- **Foreign key** = on the expense form, your employee ID — the form REJECTS an ID that HR doesn't recognize

### Why QA cares more than they think

The DB constraints are your **silent QA allies**:

- App tries to insert a duplicate email → DB throws a unique-violation → ==does the app show a friendly "email already registered" or a raw 500 stack trace? That's YOUR test case==
- Delete a user who has orders → FK blocks it → does the UI say "user has active orders, can't delete" or crash?
- These constraint-error paths are the most commonly untested branches in every app

### Composite primary key (the 3-yr follow-up)

~~~
CREATE TABLE cart_items (
  user_id  INT,
  product_id INT,
  qty INT,
  PRIMARY KEY (user_id, product_id)   -- composite
);
~~~

- Same user + same product can't repeat (the PK blocks it!) — a real dedup mechanism
- ==QA insight: "add same item twice" — does qty increment (app logic) or explode (PK violation surfaced as 500)? Classic e-commerce bug==

### NULL corner cases to quote

- PK: NULL never allowed, always indexed
- Unique: MySQL allows MULTIPLE NULLs (two ~NULL~ emails pass!) — PostgreSQL also allows multiple. So unique does NOT enforce "email exists", only "no two same non-null values"
- FK: NULL in FK column = "not linked" — usually allowed! (~orders.user_id = NULL~ = guest order — valid design, worth testing)

> INTERVIEW: "Can a table have PK and multiple unique keys?" — yes, and it
> should when the domain demands it: ~users~ with PK user_id + unique email +
> unique phone. Constraints are free QA — the database checking your app's work.`,
        explanationHi: `### Office wali analogy

- **Primary key** = aapka employee ID — har insaan ka ek, zaroori, kabhi reuse nahi
- **Unique key** = company email — bhi unique, par email ke BINA (NULL) contractor exist kar sakta hai
- **Foreign key** = expense form pe aapka employee ID — form us ID ko REJECT karega jo HR nahi jaanta

### QA ko kyun parwah zyada hai

DB constraints aapke **chhupe QA mitra** hain:

- App duplicate email insert kare → DB unique-violation pheunke → ==app dostana "email already registered" dikhati hai ya kachcha 500 stack trace? Wahi aapka test case hai==
- Aise user ko delete karo jiske orders hain → FK roke → UI bole "user ke active orders hain, delete nahi" ya crash?
- Ye constraint-error paths har app ke sabse zyada untested branches hote hain

### Composite primary key (3-saal ka follow-up)

~~~
CREATE TABLE cart_items (
  user_id  INT,
  product_id INT,
  qty INT,
  PRIMARY KEY (user_id, product_id)   -- composite
);
~~~

- Wahi user + wahi product repeat nahi ho sakta (PK rokta hai!) — asli dedup mechanism
- ==QA insight: "same item do baar add karo" — qty badhta hai (app logic) ya phat-ta hai (PK violation 500 ban ke)? Classic e-commerce bug==

### NULL ke corner cases jo quote karo

- PK: NULL kabhi nahi, hamesha indexed
- Unique: MySQL KAI NULLs allow karta hai (do ~NULL~ emails pass!) — PostgreSQL bhi. To unique "email exists" enforce NAHI karta, sirf "do same non-null values nahi"
- FK: FK column mein NULL = "linked nahi" — aksar allowed! (~orders.user_id = NULL~ = guest order — valid design, test karne layak)

> INTERVIEW: "Table pe PK aur multiple unique keys ho sakte hain?" — haan, aur
> hone chahiye jab domain maange: ~users~ mein PK user_id + unique email +
> unique phone. Constraints free QA hain — database aapki app ki checking kar raha hai.`,
        diagram: `users                     orders
┌────────────────┐        ┌──────────────────┐
│ user_id  PK 🔑 │◄───────│ user_id  FK 🔗   │
│ email    UQ ✉  │        │ order_id PK 🔑   │
│ phone    UQ ☎  │        │ status           │
└────────────────┘        └──────────────────┘
PK  = identity, never null, one per table
UQ  = no dupes (nulls ok!)
FK  = must point at a real PK row
    → orphans impossible —
      IF the constraint exists (QA: verify it!)`,
        memoryHook: `PK = the face on the badge. Unique = the email alias. FK = the expense form that only accepts known employees.`,
        hint: `Identity vs no-duplicates vs must-exist-elsewhere — and each one's NULL policy.`,
        tags: `sql, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `What are the NULL traps in SQL? Why does NULL = NULL not work?`,
        answer: `**NULL is not a value — it's "unknown".** Comparisons with unknown return unknown, so:

- ~NULL = NULL~ → UNKNOWN, never true → matches nothing
- Use ~IS NULL~ / ~IS NOT NULL~ instead
- ~NOT IN (subquery with NULLs)~ → returns NOTHING (the deadliest trap)
- Aggregates (~COUNT/SUM/AVG~) **skip** NULLs — ~COUNT(*)~ counts rows, ~COUNT(col)~ counts non-null values

==NULL ≠ 0 ≠ '' (empty string). Three different things, three different tests.==`,
        answerHi: `**NULL koi value nahi — "unknown" hai.** Unknown se comparison unknown deta hai, isliye:

- ~NULL = NULL~ → UNKNOWN, kabhi true nahi → kuch match nahi karta
- Uski jagah ~IS NULL~ / ~IS NOT NULL~
- ~NOT IN (NULL wali subquery)~ → KUCH nahi return karta (sabse khatarnak trap)
- Aggregates (~COUNT/SUM/AVG~) NULLs **chod dete** hain — ~COUNT(*)~ rows ginta hai, ~COUNT(col)~ non-null values

==NULL ≠ 0 ≠ '' (khali string). Teen alag cheezein, teen alag tests.==`,
        explanation: `### The analogy that sticks

A form field left blank vs filled with 0 vs you never asked the question:

- ~salary = NULL~ → "I don't know" (unknown)
- ~salary = 0~ → "earns exactly zero"
- ~salary = ''~ → invalid anyway for numbers, but for a name column, empty ≠ unknown

Now the logic: "Is unknown-A equal to unknown-B?" Answer: **how would I know?** SQL agrees — the comparison isn't false, it's *unknown*, and ~WHERE~ keeps only TRUE rows. ==Two NULLs might be the same value or different ones — SQL refuses to guess, so it matches neither.==

### The four traps, in code

~~~
-- 1. Equality never matches NULL
SELECT * FROM users WHERE phone = NULL;      -- 0 rows, ALWAYS
SELECT * FROM users WHERE phone IS NULL;     -- ✓ the right way

-- 2. NOT IN + NULL = silent empty result (the production killer)
SELECT * FROM users
WHERE user_id NOT IN
  (SELECT referee_id FROM referrals);        -- if ANY referee_id is NULL
                                              -- → returns NOTHING, no error!

-- safe version:
WHERE user_id NOT IN
  (SELECT referee_id FROM referrals
   WHERE referee_id IS NOT NULL)
-- or better: NOT EXISTS (...)

-- 3. Aggregates skip NULLs
SELECT AVG(bonus) FROM employees;   -- ignores NULL rows entirely
SELECT COUNT(bonus) FROM employees; -- non-null count
SELECT COUNT(*) FROM employees;     -- row count

-- 4. NULL ≠ default in ORDER BY / concat
SELECT first_name || ' ' || last_name;
-- NULL last_name → whole result NULL in many DBs!
-- COALESCE(last_name, '') saves it
~~~

### The QA test cases hiding in NULL

| App behavior to test | The NULL question |
|---|---|
| Optional phone left empty | stored as NULL or ''? (be consistent!) |
| Search form: "phone = (blank)" | app sends ~IS NULL~ or ~= ''~? results differ |
| Report average response time | NULLs skipped — is the denominator what the business assumes? |
| Migration: 0 becomes NULL? | data-type semantics changed silently |

> INTERVIEW: "How do you replace NULL with a value?" — ~COALESCE(col, 0)~ (standard),
> ~IFNULL(col, 0)~ (MySQL), ~NVL(col, 0)~ (Oracle). Mention all three names and
> you've read more docs than most candidates.`,
        explanationHi: `### Woh analogy jo chipak jaati hai

Form ka field khali chhodna vs 0 bharna vs sawaal hi na poochna:

- ~salary = NULL~ → "pata nahi" (unknown)
- ~salary = 0~ → "bilkul zero kamata hai"
- ~salary = ''~ → numbers ke liye invalid hai, par name column ke liye khali ≠ unknown

Ab logic: "kya unknown-A barabar hai unknown-B se?" Jawab: **kaise bataun?** SQL maanta hai — comparison false nahi, *unknown* hai, aur ~WHERE~ sirf TRUE rows rakhta hai. ==Do NULL same value ho sakte hain ya alag — SQL guess karne se mana karta hai, isliye kisi ko match nahi karta.==

### Chaar traps, code mein

~~~
-- 1. Equality NULL se kabhi match nahi karti
SELECT * FROM users WHERE phone = NULL;      -- 0 rows, HAMESHA
SELECT * FROM users WHERE phone IS NULL;     -- ✓ sahi tarika

-- 2. NOT IN + NULL = chupke khali result (production killer)
SELECT * FROM users
WHERE user_id NOT IN
  (SELECT referee_id FROM referrals);        -- agar KOI referee_id NULL hai
                                              -- → KUCH nahi, error bhi nahi!

-- safe version:
WHERE user_id NOT IN
  (SELECT referee_id FROM referrals
   WHERE referee_id IS NOT NULL)
-- ya better: NOT EXISTS (...)

-- 3. Aggregates NULL chhod dete hain
SELECT AVG(bonus) FROM employees;   -- NULL rows poore ignore
SELECT COUNT(bonus) FROM employees; -- non-null count
SELECT COUNT(*) FROM employees;     -- row count

-- 4. ORDER BY / concat mein NULL
SELECT first_name || ' ' || last_name;
-- NULL last_name → kai DBs mein poora result NULL!
-- COALESCE(last_name, '') bachata hai
~~~

### NULL mein chhupe QA test cases

| App behavior jo test karna hai | NULL wala sawaal |
|---|---|
| Optional phone khali chhoda | NULL store hua ya ''? (consistent raho!) |
| Search form: "phone = (blank)" | app ~IS NULL~ bhejti hai ya ~= ''~? results alag |
| Report average response time | NULLs skip — denominator wahi hai jo business maanta hai? |
| Migration: 0 → NULL? | data-type ki meaning chupke badal gayi |

> INTERVIEW: "NULL ki jagah value kaise lagate ho?" — ~COALESCE(col, 0)~
> (standard), ~IFNULL(col, 0)~ (MySQL), ~NVL(col, 0)~ (Oracle). Teeno naam bolo
> — zyada candidates se zyada docs padhi hain.`,
        diagram: `NULL DECISION TABLE
NULL = NULL   → UNKNOWN (matches nothing)
NULL IS NULL  → TRUE ✓
NULL <> 5     → UNKNOWN (row dropped!)
NOT IN (…,NULL) → returns EMPTY ⚠ killer
COUNT(*)      → counts all rows
COUNT(col)    → skips NULLs
SUM/AVG       → skip NULLs
COALESCE(x,0) → NULL's stand-in

NULL ≠ 0 ≠ '' — three different planets`,
        memoryHook: `NULL is "I don't know", not zero. IS NULL is the only question it answers honestly. NOT IN + NULL is the silent killer.`,
        hint: `Unknown vs zero vs empty — and the comparison that returns neither true nor false.`,
        tags: `sql, frequently-asked, null`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What is the difference between a subquery and a JOIN? When would you use each?`,
        answer: `Both combine data, different mechanics:

- **Subquery** — a query inside a query: readable for "find rows matching some computed set". Best for step-by-step logic, EXISTS checks
- **JOIN** — side-by-side combination on a key. Best when you need **columns from both tables**

~~~
-- Subquery: users who never ordered
SELECT * FROM users u
WHERE NOT EXISTS
  (SELECT 1 FROM orders o
   WHERE o.user_id = u.user_id);

-- JOIN: orders WITH user emails
SELECT o.order_id, u.email
FROM orders o JOIN users u
  ON o.user_id = u.user_id;
~~~

==Rule of thumb: need other columns? JOIN. Need only a yes/no or a set? subquery/EXISTS.==`,
        answerHi: `Dono data jodte hain, mechanics alag:

- **Subquery** — query ke andar query: "kuch compute hue set se matching rows" ke liye padhne mein saaf. Step-by-step logic, EXISTS checks ke liye best
- **JOIN** — key pe side-by-side jod. Jab **dono tables ke columns** chahiye tab best

~~~
-- Subquery: jin users ne kabhi order nahi kiya
SELECT * FROM users u
WHERE NOT EXISTS
  (SELECT 1 FROM orders o
   WHERE o.user_id = u.user_id);

-- JOIN: orders user emails ke saath
SELECT o.order_id, u.email
FROM orders o JOIN users u
  ON o.user_id = u.user_id;
~~~

==Rule of thumb: doosri table ke columns chahiye? JOIN. Sirf haan/na ya set chahiye? subquery/EXISTS.==`,
        explanation: `### When each shines

| Need | Reach for |
|---|---|
| Columns from both tables | JOIN |
| "Does at least one exist?" | EXISTS (stops at first match — fast) |
| "Rows NOT in another set" | NOT EXISTS / NOT IN (careful: NOT IN + NULL = empty!) |
| Compare against an aggregate (max, avg) | subquery (~WHERE salary < (SELECT AVG(salary)...)~) |
| Top-N per group | subquery + window functions |

### The three subquery flavors

~~~
-- 1. Scalar: returns ONE value
SELECT name, salary,
       (SELECT AVG(salary) FROM employees) AS avg_all
FROM employees;

-- 2. List: feeds IN
SELECT * FROM users
WHERE user_id IN (SELECT user_id FROM banned_users);

-- 3. Correlated: inner query sees outer's row (per-row check)
SELECT u.* FROM users u
WHERE EXISTS (SELECT 1 FROM orders o
              WHERE o.user_id = u.user_id);
~~~

==Correlated EXISTS is the workhorse: "users having at least one order" — stops scanning at the first match per user.==

### JOIN version of the same questions

~~~
-- users with orders (JOIN + DISTINCT to dedup multi-order users)
SELECT DISTINCT u.* FROM users u
JOIN orders o ON o.user_id = u.user_id;

-- users WITHOUT orders (anti-join)
SELECT u.* FROM users u
LEFT JOIN orders o ON o.user_id = u.user_id
WHERE o.order_id IS NULL;
~~~

### The interview-level nuances

- **Modern optimizers rewrite many subqueries as joins** — the "subqueries are slow" advice is 15 years stale; readability often decides
- **NOT IN trap**: if the subquery can return NULL → empty result set. ~NOT EXISTS~ is the safe twin
- **JOIN duplication**: one user × 5 orders = 5 rows — wrap in DISTINCT or aggregate when you meant "the users", not "the pairs"
- In MySQL 8+, ~EXISTS~ / ~NOT EXISTS~ and ~JOIN...IS NULL~ plans are usually identical — ==choose the one the next engineer reads fastest==

> INTERVIEW: "Which is faster?" — honest answer: "For most queries the optimizer
> makes them the same plan; I verify with EXPLAIN when it matters. I pick by
> readability, then profile the slow ones." That answer is worth more than
> reciting folklore.`,
        explanationHi: `### Kab kaun sa best

| Zaroorat | Kya use karo |
|---|---|
| Dono tables ke columns | JOIN |
| "Kam se kam ek exist karta hai?" | EXISTS (pehle match pe rukta — fast) |
| "Jo doosre set mein NAHI hain" | NOT EXISTS / NOT IN (sambhal ke: NOT IN + NULL = khali!) |
| Aggregate se compare (max, avg) | subquery (~WHERE salary < (SELECT AVG(salary)...)~) |
| Per-group Top-N | subquery + window functions |

### Subquery ke teen flavors

~~~
-- 1. Scalar: EK value return karta hai
SELECT name, salary,
       (SELECT AVG(salary) FROM employees) AS avg_all
FROM employees;

-- 2. List: IN ko khilata hai
SELECT * FROM users
WHERE user_id IN (SELECT user_id FROM banned_users);

-- 3. Correlated: inner query outer ki row dekh sakta hai (per-row check)
SELECT u.* FROM users u
WHERE EXISTS (SELECT 1 FROM orders o
              WHERE o.user_id = u.user_id);
~~~

==Correlated EXISTS workhorse hai: "jinki kam se kam ek order hai" — har user pe pehle match pe scan ruk jaata hai.==

### Wahi sawaalon ka JOIN version

~~~
-- orders wale users (JOIN + DISTINCT, multi-order users dedup)
SELECT DISTINCT u.* FROM users u
JOIN orders o ON o.user_id = u.user_id;

-- BINA orders wale users (anti-join)
SELECT u.* FROM users u
LEFT JOIN orders o ON o.user_id = u.user_id
WHERE o.order_id IS NULL;
~~~

### Interview-level nuances

- **Aaj ke optimizer kai subqueries ko joins bana dete hain** — "subquery slow hai" ki salah 15 saal purani hai; aksar readability decide karti hai
- **NOT IN trap**: subquery NULL de sake → khali result. ~NOT EXISTS~ safe twin hai
- **JOIN duplication**: ek user × 5 orders = 5 rows — "users" matlab hai to DISTINCT ya aggregate lagao
- MySQL 8+ mein ~EXISTS~ / ~NOT EXISTS~ aur ~JOIN...IS NULL~ ke plans usually same — ==woh chuno jo agli engineer sabse tez padhe==

> INTERVIEW: "Kaunsa fast hai?" — imaandar jawab: "Zyada queries ke liye optimizer
> same plan bana deta hai; EXPLAIN se verify karta hoon jab matter kare.
> Readability se chunta hoon, phir slow ones profile karta hoon." Yeh jawab
> folklore rattne se zyada ki keemat rakhta hai.`,
        diagram: `SAME QUESTION, TWO TOOLS

"users with ≥1 order?"
  JOIN + DISTINCT      ✓ columns from both
  WHERE EXISTS (...)   ✓ fast yes/no

"orders with user email"
  JOIN  ✓ (only option)

"users with NO orders"
  NOT EXISTS      ✓ safe
  LEFT JOIN IS NULL ✓ anti-join
  NOT IN (…)      ⚠ NULL = empty trap!

pick by question shape,
verify with EXPLAIN`,
        memoryHook: `Need columns → JOIN. Need existence → EXISTS. Need absence → NOT EXISTS (never NOT IN with NULLs).`,
        hint: `Columns from both tables vs a yes/no about another table.`,
        tags: `sql, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `Write the classic GROUP BY interview queries: orders-per-customer, revenue-per-category, and count-per-status for TODAY.`,
        answer: `**The pattern: column to group on, aggregate to compute:**

~~~
-- 1. Orders per customer
SELECT u.email, COUNT(o.order_id) AS orders
FROM users u
JOIN orders o ON o.user_id = u.user_id
GROUP BY u.email
ORDER BY orders DESC;

-- 2. Revenue per category
SELECT c.category_name, SUM(oi.price * oi.qty) AS revenue
FROM order_items oi
JOIN products p ON p.product_id = oi.product_id
JOIN categories c ON c.category_id = p.category_id
GROUP BY c.category_name
HAVING SUM(oi.price * oi.qty) > 10000;

-- 3. Today's orders per status
SELECT status, COUNT(*) AS cnt
FROM orders
WHERE created_at >= CURDATE()
GROUP BY status;
~~~

==Every business report = the same skeleton: JOIN → GROUP BY → aggregate → HAVING → ORDER.==`,
        answerHi: `**Pattern: kis column pe group, kya aggregate compute karna:**

~~~
-- 1. Per customer orders
SELECT u.email, COUNT(o.order_id) AS orders
FROM users u
JOIN orders o ON o.user_id = u.user_id
GROUP BY u.email
ORDER BY orders DESC;

-- 2. Per category revenue
SELECT c.category_name, SUM(oi.price * oi.qty) AS revenue
FROM order_items oi
JOIN products p ON p.product_id = oi.product_id
JOIN categories c ON c.category_id = p.category_id
GROUP BY c.category_name
HAVING SUM(oi.price * oi.qty) > 10000;

-- 3. Aaj status-wise orders
SELECT status, COUNT(*) AS cnt
FROM orders
WHERE created_at >= CURDATE()
GROUP BY status;
~~~

==Har business report = wahi skeleton: JOIN → GROUP BY → aggregate → HAVING → ORDER.==`,
        explanation: `### The 5-step recipe (say it in this order, every time)

1. **Which tables?** (FROM + JOIN)
2. **Which column do rows collapse into?** (GROUP BY)
3. **What number per group?** (COUNT / SUM / AVG / MIN / MAX)
4. **Filter groups?** (HAVING)
5. **Display order?** (ORDER BY + LIMIT)

### The sneaky rules that fail people

- ==Every SELECT column must be either in GROUP BY or inside an aggregate== — ~SELECT email, status, COUNT(*)~ with ~GROUP BY email~ is illegal (which status? there are many!). MySQL's lax mode silently picks one — Postgres errors. Interviewers watch for this
- ~COUNT(o.order_id)~ vs ~COUNT(*)~ in a JOIN: with LEFT JOIN + missing matches, ~COUNT(column)~ counts only real matches (NULLs skipped) — the "customers AND their order counts, including zero-order customers" trick:

~~~
-- include zero-order customers (LEFT JOIN + COUNT(col))
SELECT u.email, COUNT(o.order_id) AS orders
FROM users u
LEFT JOIN orders o ON o.user_id = u.user_id
GROUP BY u.email;
-- new user → orders = 0, row still appears ✓
~~~

- Date filters: ~created_at >= CURDATE()~ (today from midnight). ~DATE(created_at) = CURDATE()~ also works but kills index usage on big tables — ==mention that, instant senior signal==

### The QA angle (your actual job with these queries)

| Business says | Your verification query |
|---|---|
| "Today we got 512 orders" | ~SELECT COUNT(*) FROM orders WHERE created_at >= CURDATE()~ |
| "Revenue dashboard shows ₹4.2L" | the SUM query above — match the dashboard |
| "PENDING orders look stuck" | status count query — is PENDING growing hour over hour? |

==Data verification is half of grey-box QA: the UI shows a number, SQL proves whether the number is real.== Mismatch = either a bug or a timing/caching issue — either way, you found it first.

> INTERVIEW: "Write revenue per category for last month" — they'll add: exclude
> cancelled orders (~WHERE o.status <> 'CANCELLED'~ — note: row-level WHERE, not
> HAVING, since it's not an aggregate). Watch where they try to trip you.`,
        explanationHi: `### 5-step recipe (har baar isi order mein bolo)

1. **Kaunsi tables?** (FROM + JOIN)
2. **Rows kis column mein dabi hain?** (GROUP BY)
3. **Har group ka kya number?** (COUNT / SUM / AVG / MIN / MAX)
4. **Groups filter?** (HAVING)
5. **Display order?** (ORDER BY + LIMIT)

### Wo sneaky rules jo log girate hain

- ==SELECT ka har column ya to GROUP BY mein ho ya aggregate ke andar~ — ~SELECT email, status, COUNT(*)~ with ~GROUP BY email~ illegal hai (kaunsa status? kai hain!). MySQL ka lax mode chupke koi ek utha leta hai — Postgres error deta hai. Interviewer yahi dekh rahe hote hain
- JOIN mein ~COUNT(o.order_id)~ vs ~COUNT(*)~: LEFT JOIN + missing matches pe ~COUNT(column)~ sirf asli matches ginta hai (NULLs skip) — "customers AUR unke order counts, zero-order customers samet" wala trick:

~~~
-- zero-order customers bhi include (LEFT JOIN + COUNT(col))
SELECT u.email, COUNT(o.order_id) AS orders
FROM users u
LEFT JOIN orders o ON o.user_id = u.user_id
GROUP BY u.email;
-- naya user → orders = 0, row phir bhi aayegi ✓
~~~

- Date filters: ~created_at >= CURDATE()~ (aaj midnight se). ~DATE(created_at) = CURDATE()~ bhi chalta hai par bade tables pe index maar deta — ==yeh mention karo, instant senior signal==

### QA angle (in queries ke saath aapka asli kaam)

| Business bole | Aapki verification query |
|---|---|
| "Aaj 512 orders aaye" | ~SELECT COUNT(*) FROM orders WHERE created_at >= CURDATE()~ |
| "Revenue dashboard ₹4.2L dikha raha" | upar wali SUM query — dashboard se match karo |
| "PENDING orders atke lagte hain" | status count query — PENDING hour-over-hour badh raha? |

==Data verification grey-box QA ka aadha kaam hai: UI number dikhati hai, SQL sabit karta hai number asli hai ya nahi.== Mismatch = ya to bug ya timing/caching issue — dono mein pehle aap ne pakda.

> INTERVIEW: "Pichle mahine ka category-wise revenue likho" — wo add karenge:
> cancelled orders exclude karo (~WHERE o.status <> 'CANCELLED'~ — dhyan: row-level
> WHERE, HAVING nahi, kyunki aggregate nahi hai). Jahan trip karwa rahe hain, dekho.`,
        diagram: `THE REPORT SKELETON

FROM / JOIN ──── pick tables
      ▼
WHERE ────────── trim rows (row-level)
      ▼
GROUP BY ─────── collapse rows → groups
      ▼
HAVING ───────── trim groups (aggregate-level)
      ▼
SELECT ───────── group cols + aggregates
      ▼
ORDER BY/LIMIT ─ presentation

"every business report
 ever written" ©`,
        memoryHook: `Tables → trim rows → group → trim groups → present. Five hops, every report query.`,
        hint: `JOIN the tables, GROUP the dimension, aggregate the measure, HAVING the threshold.`,
        tags: `sql, frequently-asked, group-by`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What are indexes? Why can they make a query slow too? What does a QA need to know about them?`,
        answer: `An **index** = a sorted lookup structure (like a book's index) so the DB can find rows without scanning the whole table.

- Query on indexed column → fast (B-tree seek)
- **Cost**: every INSERT/UPDATE/DELETE must also update indexes → slower writes + storage
- **Function on the column kills it**: ~WHERE DATE(created_at)=...~ or ~LIKE '%x'~ can't use the index

==QA relevance: "the app was fast in UAT, slow in prod" is usually missing indexes on big tables — you can catch it with EXPLAIN before customers do.==`,
        answerHi: `**Index** = sorted lookup structure (kitab ke index jaisa) taaki DB poori table scan kiye bina rows dhoondh sake.

- Indexed column pe query → fast (B-tree seek)
- **Cost**: har INSERT/UPDATE/DELETE ko bhi index update karna padta hai → writes slow + storage
- **Column pe function lagao to mar jaata hai**: ~WHERE DATE(created_at)=...~ ya ~LIKE '%x'~ index use nahi kar sakte

==QA relevance: "UAT mein fast thi, prod mein slow" — aksar bade tables pe missing indexes — aap EXPLAIN se pakad sakte ho, customers se pehle.==`,
        explanation: `### The phone-book analogy

A phone book sorts names A→Z: find "Sharma" by jumping straight to S. Now imagine finding everyone whose number *contains* a 7 — no ordering helps; you flip every page. That's:

- ~WHERE name = 'Sharma'~ → indexed, instant
- ~WHERE phone LIKE '%7%'~ → full table scan, slow

### The index tax (why DBAs say "indexes aren't free")

| Operation | Index effect |
|---|---|
| SELECT on indexed col | ⚡ fast |
| SELECT on non-indexed col | 🐢 full scan |
| INSERT | ✏️ slower (update every index too) |
| UPDATE on indexed col | ✏️ slower (delete + reinsert in index) |
| Storage | 📦 each index ≈ a copy of the column + pointers |

A table with 6 indexes = 6 extra structures maintained on EVERY write. Write-heavy tables (logs, events) keep few indexes on purpose.

### Index-killers (the queries that can't use them)

~~~
WHERE DATE(created_at) = CURDATE()      ✗ function on column
WHERE created_at >= CURDATE()           ✓ sargable — index works!

WHERE email LIKE '%gmail%'              ✗ leading wildcard
WHERE email LIKE 'riya%'                ✓ prefix works

WHERE age + 5 > 30                      ✗ computed
WHERE age > 25                          ✓ rewrite it
~~~

The magic word is **sargable** (Search ARGument ABLE) — the condition lets the index be used. ==Dropping a function from the column side is a one-line change that turns minutes into milliseconds.==

### What QA actually does with this knowledge

1. **EXPLAIN** — run ~EXPLAIN SELECT...~ before it ships: if it says ~type: ALL~ (full scan) on a million-row table with a ~WHERE~, flag it to dev
2. **Perf testing with realistic data volumes**: 1,000 test rows hide every missing index; generate 1M before believing "fast enough"
3. **Regression after schema changes**: a dropped index or a rewritten query can silently turn a 200ms endpoint into 30s

~~~
EXPLAIN SELECT * FROM orders
WHERE created_at >= CURDATE();
-- good: type=range, key=idx_orders_created
-- bad:  type=ALL, key=NULL  ← full scan, raise it
~~~

> INTERVIEW: "Too many indexes — what breaks?" — writes slow down and the
> optimizer wastes time choosing. "When do you NOT index?" — tiny tables, rarely
> queried columns, write-heavy log tables. Knowing when NOT to index is the
> senior half of the answer.`,
        explanationHi: `### Phone-book wali analogy

Phone book naam A→Z sort karta hai: "Sharma" seedha S pe jump karо. Ab socho jinke number mein *7 hai* sab dhoondo — koi sorting madad nahi karegi; har page palatna padega. Wahi hai:

- ~WHERE name = 'Sharma'~ → indexed, instant
- ~WHERE phone LIKE '%7%'~ → full table scan, slow

### Index ka tax (DBAs kyun kehte hain "index free nahi hai")

| Operation | Index ka asar |
|---|---|
| Indexed col pe SELECT | ⚡ fast |
| Non-indexed col pe SELECT | 🐢 full scan |
| INSERT | ✏️ slow (har index bhi update) |
| Indexed col pe UPDATE | ✏️ slow (index mein delete + reinsert) |
| Storage | 📦 har index ≈ column ki copy + pointers |

6 indexes wali table = har write pe 6 extra structures maintain karni padti hain. Write-heavy tables (logs, events) jaan-boojh ke kam indexes rakhti hain.

### Index-killers (wo queries jo use nahi kar sakte)

~~~
WHERE DATE(created_at) = CURDATE()      ✗ column pe function
WHERE created_at >= CURDATE()           ✓ sargable — index chalta hai!

WHERE email LIKE '%gmail%'              ✗ aage wildcard
WHERE email LIKE 'riya%'                ✓ prefix chalta hai

WHERE age + 5 > 30                      ✗ computed
WHERE age > 25                          ✓ rewrite karo
~~~

Magic word hai **sargable** (Search ARGument ABLE) — condition index use karne de. ==Column se function hatana one-line change hai jo minute ko millisecond bana deta hai.==

### QA is knowledge se asal mein kya karta hai

1. **EXPLAIN** — ~EXPLAIN SELECT...~ ship hone se pehle chalao: agar ~type: ALL~ (full scan) hai million-row table pe ~WHERE~ ke saath, dev ko flag karo
2. **Realistic data volume se perf testing**: 1,000 test rows har missing index chhupa dete hain; "fast hai" maanne se pehle 1M generate karo
3. **Schema change ke baad regression**: dropped index ya rewrite ki gayi query 200ms wale endpoint ko chupke 30s bana sakti hai

~~~
EXPLAIN SELECT * FROM orders
WHERE created_at >= CURDATE();
-- good: type=range, key=idx_orders_created
-- bad:  type=ALL, key=NULL  ← full scan, raise karo
~~~

> INTERVIEW: "Bahut zyada indexes — kya tootta hai?" — writes slow aur optimizer
> chunte hue time waste. "Kab index NAHI?" — chhoti tables, rarely queried columns,
> write-heavy log tables. Index NAHI karna jaanna jawab ka senior aadha hissa hai.`,
        diagram: `WITHOUT INDEX          WITH INDEX
scan 10M rows          B-tree seek:
██████████████         ▶ root → branch → leaf
~40 seconds             ~3 rows touched
                        ~5 ms

the tax: INSERT/UPDATE also
maintain the tree ✏️

index killers: fn(col), LIKE '%x'
index lovers: col >= X, LIKE 'x%'`,
        memoryHook: `Index = book index for the WHERE clause. Sargable conditions ride it; functions on columns burn it.`,
        hint: `Sorted shortcut for reads, tax on writes — and some queries can't use it at all.`,
        tags: `sql, indexes, performance`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What is a database VIEW? When have you used one as a QA?`,
        answer: `A **VIEW** = a saved, named SELECT — a virtual table built on the fly from real tables.

~~~
CREATE VIEW daily_order_summary AS
SELECT DATE(created_at) AS day, status, COUNT(*) cnt
FROM orders
GROUP BY DATE(created_at), status;

-- now query it like a table:
SELECT * FROM daily_order_summary WHERE day = CURDATE();
~~~

- Simplifies complex joins into one reusable object
- Security: expose a view (hide columns/rows) instead of the base table
- ==QA use: comparing the app's dashboard numbers against a vetted "expected" view — your golden-query library==`,
        answerHi: `**VIEW** = saved, named SELECT — asli tables se on-the-fly banna virtual table.

~~~
CREATE VIEW daily_order_summary AS
SELECT DATE(created_at) AS day, status, COUNT(*) cnt
FROM orders
GROUP BY DATE(created_at), status;

-- ab table ki tarah query karo:
SELECT * FROM daily_order_summary WHERE day = CURDATE();
~~~

- Complex joins ko ek reusable object mein simaata hai
- Security: base table ki jagah view do (columns/rows chhupa ke)
- ==QA use: app ke dashboard numbers ko ek jaancha-hua "expected" view se compare karna — aapki golden-query library==`,
        explanation: `### The macro analogy

A VIEW is to SQL what a function is to code: the 40-line join you wrote once, named, and reused. It stores the *query*, not the data — every SELECT on the view runs the underlying query fresh (data is always current, unlike a materialized view).

### What QA genuinely uses views for

1. **Golden queries** — the "known good" logic for verification:

~~~
CREATE VIEW expected_revenue AS
SELECT c.category_id,
       SUM(oi.price * oi.qty) AS revenue
FROM order_items oi
JOIN products p ON p.product_id = oi.product_id
JOIN categories c ON c.category_id = p.category_id
JOIN orders o ON o.order_id = oi.order_id
WHERE o.status <> 'CANCELLED'
GROUP BY c.category_id;
~~~

Then dashboard testing is one line: ~SELECT * FROM expected_revenue~ vs the UI number. ==The view becomes the single source of verification truth the whole QA team runs.==

2. **Simplified test-data pulls** — env setup scripts query the view instead of re-deriving the join correctly every time

3. **Access without exposure** — sometimes QA gets read access ONLY through views (dev hides PII columns like phone/aadhaar from the QA role) — if your query suddenly lacks a column you expected, check whether you're on the base table or a restricted view

### The interview distinctions to state

| | VIEW | MATERIALIZED VIEW | TEMP TABLE |
|---|---|---|---|
| Data stored? | no (runs query live) | yes (snapshot) | yes (session) |
| Freshness | always current | refresh time | whatever you put |
| Speed | underlying query | fast reads | fast, yours |
| Use | simplify/security | heavy reports | scratch work |

- Views don't speed anything up by existing (unless the DB has optimizations); they organize and protect
- You can't always INSERT through a view (only updatable views over single tables)

> INTERVIEW: "Why not just save the query in a file?" — shared naming, permissions
> and one place to fix: when the revenue definition changed, we updated ONE view
> and every QA script/report followed — a file would have drifted into 5 stale
> copies. Single source of truth is the real answer.`,
        explanationHi: `### Macro wali analogy

VIEW SQL ke liye wahi hai jo code ke liye function: wo 40-line ka join jo ek baar likha, naam diya, reuse kiya. Woh *query* store karta hai, data nahi — view pe har SELECT underlying query fresh chalata hai (data hamesha current, materialized view se alag).

### QA views se sach mein kya karta hai

1. **Golden queries** — verification ka "known good" logic:

~~~
CREATE VIEW expected_revenue AS
SELECT c.category_id,
       SUM(oi.price * oi.qty) AS revenue
FROM order_items oi
JOIN products p ON p.product_id = oi.product_id
JOIN categories c ON c.category_id = p.category_id
JOIN orders o ON o.order_id = oi.order_id
WHERE o.status <> 'CANCELLED'
GROUP BY c.category_id;
~~~

Phir dashboard testing ek line: ~SELECT * FROM expected_revenue~ vs UI number. ==View poori QA team ke liye verification ka single source of truth ban jaata hai.==

2. **Simple test-data pulls** — env setup scripts view se poochte hain, har baar join sahi derive karne ke bajaye

3. **Bina exposure ke access** — kabhi-kabhi QA ko sirf views se read access milta hai (dev QA role se phone/aadhaar jaise PII columns chhupa dete hain) — agar aapke query mein achanak koi column gayab hai, check karo base table pe ho ya restricted view pe

### Interview ke distinctions jo bolne hain

| | VIEW | MATERIALIZED VIEW | TEMP TABLE |
|---|---|---|---|
| Data store? | nahi (live query) | haan (snapshot) | haan (session) |
| Freshness | hamesha current | refresh time | jo aapne dala |
| Speed | underlying query | fast reads | fast, aapki |
| Use | simplify/security | heavy reports | scratch work |

- Views sirf exist karne se kuch fast NAHI karte (DB optimization ho tab alag); woh organize aur protect karte hain
- View ke through INSERT hamesha possible nahi (sirf updatable views, single tables)

> INTERVIEW: "Query file mein save kyun nahi?" — shared naming, permissions aur
> ek jagah fix: revenue definition badli, humne EK view update kiya, har QA
> script/report follow kar gayi — file 5 purani copies mein bikhhar jaati.
> Single source of truth hi asli jawab hai.`,
        diagram: `VIEW = named query wearing a table costume

   query file (5 stale copies ✗)
            vs
   CREATE VIEW expected_revenue ✓
            │
   QA scripts ─┬─ dashboard check
               ├─ migration compare
               └─ report verify
   one fix → all follow (SSOT)

   live data, no storage,
   permissions possible`,
        memoryHook: `A view is a saved query in a table's clothing — your team's shared golden-query library.`,
        hint: `Virtual table = reusable named SELECT — organization and controlled access, not speed.`,
        tags: `sql, views`,
        difficulty: `EASY`,
      },
      {
        question: `How do you verify DATA MIGRATION with SQL? (the classic QA scenario)`,
        answer: `The 4-count method:

1. **Row counts** — source vs target per table: ~SELECT COUNT(*)~
2. **Aggregate checksums** — ~SUM(amount)~, ~COUNT~ per status: totals must match
3. **Spot-check samples** — random rows, field by field
4. **Orphan & duplicate checks** — FKs intact, no dupes introduced

~~~
-- side by side, must match
SELECT
 (SELECT COUNT(*) FROM legacy.users) AS src_users,
 (SELECT COUNT(*) FROM new.users)    AS tgt_users;
~~~

==Count match + sum match + samples match + no orphans = migration confidence.==`,
        answerHi: `4-count method:

1. **Row counts** — source vs target har table pe: ~SELECT COUNT(*)~
2. **Aggregate checksums** — ~SUM(amount)~, ~COUNT~ status-wise: totals match hone chahiye
3. **Spot-check samples** — random rows, field by field
4. **Orphan aur duplicate checks** — FK intact, dupes nahi aaye

~~~
-- side by side, match hone chahiye
SELECT
 (SELECT COUNT(*) FROM legacy.users) AS src_users,
 (SELECT COUNT(*) FROM new.users)    AS tgt_users;
~~~

==Count match + sum match + sample match + orphan zero = migration ka bharosa.==`,
        explanation: `### Why this question lands well for 3-yr QA

Migrations (legacy → new system, DB split, cloud move) are QA's biggest data-verification battles. Interviewers check: do you verify beyond "the UI looks fine"?

### The layered verification (each layer catches different bugs)

**Layer 1 — Row counts (catches wholesale loss)**

~~~
SELECT
  (SELECT COUNT(*) FROM legacy.orders) AS src,
  (SELECT COUNT(*) FROM new.orders)    AS tgt,
  (SELECT COUNT(*) FROM legacy.orders) -
  (SELECT COUNT(*) FROM new.orders)    AS diff;
~~~

**Layer 2 — Aggregates (catches partial corruption counts miss)**

1,000 rows = 1,000 rows, but source ~SUM(total) = 5.2M~ vs target ~4.9M~ → ==rows migrated, VALUES corrupted (truncation? rounding? encoding?)==

~~~
-- per-status: any drift?
SELECT 'SRC' side, status, COUNT(*) cnt, SUM(total) amt
FROM legacy.orders GROUP BY status
UNION ALL
SELECT 'TGT', status, COUNT(*), SUM(total)
FROM new.orders GROUP BY status;
~~~

**Layer 3 — Field-level spot checks (catches mapping bugs)**

~~~
-- random 50 rows, joined on business key, differences exposed
SELECT s.order_id, s.total AS src_total, t.total AS tgt_total
FROM legacy.orders s
JOIN new.orders t ON t.order_id = s.order_id
WHERE s.total <> t.total
  OR t.total IS NULL
LIMIT 50;
~~~

==WHERE-diff queries (joined on the business key) are the real workhorses — they print the exact mismatching rows.==

**Layer 4 — Integrity (catches structural damage)**

~~~
-- orphans in target
SELECT COUNT(*) FROM new.orders o
LEFT JOIN new.users u ON u.user_id = o.user_id
WHERE u.user_id IS NULL;        -- must be 0

-- duplicates introduced?
SELECT order_id FROM new.orders
GROUP BY order_id HAVING COUNT(*) > 1;   -- must be empty
~~~

### The gotchas that make you look battle-tested

- **Type/precision drift**: DECIMAL(10,2) → DECIMAL(8,2) silently truncates — sums reveal it (layer 2 exists for this)
- **NULL vs 0 vs '' translation**: legacy blank → new NULL — spot checks reveal
- **Timestamps in different timezones** — migration ran in IST, stored in UTC: counts fine, dates off by 5:30
- **Trailing spaces** — CHAR padding: 'Riya ' ≠ 'Riya' in comparisons (use ~TRIM~ in the diff query)
- Run verification AFTER the cutover freeze — new writes during verification corrupt your math

> INTERVIEW: "Counts match but users complain" — layer 2/3 territory: ask which
> SPECIFIC record is wrong, diff THAT row field by field, find the mapping rule
> that broke. The debugging story matters more than the checklist.`,
        explanationHi: `### Yeh sawaal 3-saal QA pe kyun achha land karta hai

Migrations (legacy → naya system, DB split, cloud move) QA ki sabse badi data-verification ladaiyan hain. Interviewer check karte hain: kya aap "UI theek dikh raha" se aage verify karte ho?

### Layered verification (har layer alag bug pakadti hai)

**Layer 1 — Row counts (wholesale loss pakadta hai)**

~~~
SELECT
  (SELECT COUNT(*) FROM legacy.orders) AS src,
  (SELECT COUNT(*) FROM new.orders)    AS tgt,
  (SELECT COUNT(*) FROM legacy.orders) -
  (SELECT COUNT(*) FROM new.orders)    AS diff;
~~~

**Layer 2 — Aggregates (wo corruption pakadta hai jo count miss karti hai)**

1,000 rows = 1,000 rows, par source ~SUM(total) = 5.2M~ vs target ~4.9M~ → ==rows aayi, VALUES kharab (truncation? rounding? encoding?)==

~~~
-- status-wise drift?
SELECT 'SRC' side, status, COUNT(*) cnt, SUM(total) amt
FROM legacy.orders GROUP BY status
UNION ALL
SELECT 'TGT', status, COUNT(*), SUM(total)
FROM new.orders GROUP BY status;
~~~

**Layer 3 — Field-level spot checks (mapping bugs pakadta hai)**

~~~
-- random 50 rows, business key pe join, differences saaf
SELECT s.order_id, s.total AS src_total, t.total AS tgt_total
FROM legacy.orders s
JOIN new.orders t ON t.order_id = s.order_id
WHERE s.total <> t.total
  OR t.total IS NULL
LIMIT 50;
~~~

==WHERE-diff queries (business key pe join) asli workhorse hain — woh exact mismatching rows print karti hain.==

**Layer 4 — Integrity (structural nuksan pakadta hai)**

~~~
-- target mein orphans
SELECT COUNT(*) FROM new.orders o
LEFT JOIN new.users u ON u.user_id = o.user_id
WHERE u.user_id IS NULL;        -- 0 hona chahiye

-- duplicates aa gaye?
SELECT order_id FROM new.orders
GROUP BY order_id HAVING COUNT(*) > 1;   -- khali hona chahiye
~~~

### Wo gotchas jo battle-tested dikhate hain

- **Type/precision drift**: DECIMAL(10,2) → DECIMAL(8,2) chupke truncate — sums pakadte hain (layer 2 isi liye hai)
- **NULL vs 0 vs '' translation**: legacy blank → naya NULL — spot checks batate hain
- **Alag timezones mein timestamps** — migration IST mein chali, storage UTC mein: counts theek, dates 5:30 off
- **Trailing spaces** — CHAR padding: 'Riya ' ≠ 'Riya' comparisons mein (diff query mein ~TRIM~ lagao)
- Verification cutover freeze ke BAAD chalao — verification ke beech naye writes aapka math kharab karte hain

> INTERVIEW: "Counts match par users complain" — layer 2/3 ka ilaaka: poochho
> kaunsi SPECIFIC record galat hai, US row ko field-by-field diff karo, jo
> mapping rule toota hai use dhoondo. Debugging ki kahani checklist se zyada
> mayne rakhti hai.`,
        diagram: `MIGRATION VERIFICATION FUNNEL

counts ────────► catches missing tables/rows
  │ match
  ▼
aggregates ───► catches corrupted VALUES
  │ match
  ▼
row-diffs ────► catches mapping bugs (exact rows)
  │ clean
  ▼
integrity ────► orphans=0, dupes=0
  │ clean
  ▼
 ✓ migration certified by DATA, not vibes`,
        memoryHook: `Count → Sum → Diff → Orphan. Four layers, four different bug families, zero vibes.`,
        hint: `Counts, sums, row-level diffs, integrity — a funnel from coarse to fine.`,
        tags: `sql, data-migration, frequently-asked`,
        difficulty: `HARD`,
      },
    ],
  },
]
