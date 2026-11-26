import type { SeedQuestion } from './types'

// Extra questions for topics 33 & 34 — keyed by exact topic name.
export const qa11: Record<string, SeedQuestion[]> = {
  '33. QA: SQL for Testers': [
    {
      question: `What is a SELF JOIN? Explain with the classic employees-and-managers example.`,
      answer: `A table joined **with itself** using two aliases — one table playing two roles.

Every employee row has ~manager_id~ pointing at another employee. To show each employee WITH their manager's name:

~~~
SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id;
~~~

==Same physical table, two aliases, one JOIN — that is a self join.== The ~LEFT JOIN~ keeps the CEO, whose ~manager_id~ is NULL.`,
      answerHi: `Ek hi table **khud se** join hoti hai, do aliases ke saath — ek table do role nibhati hai.

Har employee row ka ~manager_id~ kisi doosre employee ki taraf ishara karta hai. Har employee ko uske MANAGER ke naam ke saath dikhane ke liye:

~~~
SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id;
~~~

==Same physical table, do aliases, ek JOIN — yahi self join hai.== ~LEFT JOIN~ CEO ko bhi rakhta hai, jiska ~manager_id~ NULL hai.`,
      explanation: `### The family tree analogy

One registry book holds every family member. To answer "who is Rahul's father?", you do not need a second book — you find Rahul's row, follow the ~father_id~ pointer, and look up that row **in the same book**. The book joins itself.

### The data

~~~
id | name  | manager_id
---|-------|------------
1  | Anita | NULL        <- CEO, no manager
2  | Rahul | 1
3  | Priya | 1
4  | Sunil | 2
~~~

### The dry run

| employee | ON clause looks for | manager |
|---|---|---|
| Anita | ~m.id = NULL~ → no match | NULL (LEFT JOIN keeps her) |
| Rahul | ~m.id = 1~ → Anita's row | Anita |
| Priya | ~m.id = 1~ → Anita's row | Anita |
| Sunil | ~m.id = 2~ → Rahul's row | Rahul |

Result: 4 rows, every employee with their manager's name — all from ONE table.

### Interview variations they ask next

- **Who has the most reportees?** ~GROUP BY manager_id~ + ~ORDER BY COUNT(*) DESC LIMIT 1~ (exclude NULL)
- **Employees with no reportees?** ~LEFT JOIN~ the manager side + ~WHERE m2.id IS NULL~ (anti-join)
- **IN vs JOIN here:** a self join is still just a join — the "self" is only about aliases

> WARNING: Using ~INNER JOIN~ silently drops the CEO. In QA data verification,
> a row count that is "coincidentally" one short is usually a NULL eaten by an
> inner join.`,
      explanationHi: `### Family tree wali analogy

Ek registry book mein poora parivaar likha hai. "Rahul ka pita kaun?" — doosri book nahi chahiye: Rahul ki row lo, ~father_id~ pointer follow karo, **usi book** mein wahi row dekho. Book khud se judti hai.

### Data

~~~
id | name  | manager_id
---|-------|------------
1  | Anita | NULL        <- CEO, manager nahi
2  | Rahul | 1
3  | Priya | 1
4  | Sunil | 2
~~~

### Dry run

| employee | ON clause dhoondta hai | manager |
|---|---|---|
| Anita | ~m.id = NULL~ → match nahi | NULL (LEFT JOIN ne bacha liya) |
| Rahul | ~m.id = 1~ → Anita ki row | Anita |
| Priya | ~m.id = 1~ → Anita ki row | Anita |
| Sunil | ~m.id = 2~ → Rahul ki row | Rahul |

Result: 4 rows, har employee apne manager ke naam ke saath — SAB ek hi table se.

### Aage ke interview variations

- **Sabse zyada reportees kiske?** ~GROUP BY manager_id~ + ~ORDER BY COUNT(*) DESC LIMIT 1~ (NULL hatao)
- **Jinke reportees nahi?** ~LEFT JOIN~ manager side + ~WHERE m2.id IS NULL~ (anti-join)
- **Yahan IN vs JOIN:** self join bhi to bas join hai — "self" sirf aliases ka khel hai

> WARNING: ~INNER JOIN~ lagaoge to CEO chupchap gayab. QA data verification mein
> "achhanak" ek kam row count — aamtaur pe kisi inner join ka NULL kha jaata hai.`,
      diagram: `One table, two roles

  employees e (as employee)      employees m (as manager)
  ┌────┬───────┬───────────┐     ┌────┬───────┐
  │ id │ name  │ manager_id│     │ id │ name  │
  ├────┼───────┼───────────┤     ├────┼───────┤
  │ 2  │ Rahul │     1     │────>│ 1  │ Anita │
  │ 4  │ Sunil │     2     │────>│ 2  │ Rahul │
  └────┴───────┴───────────┘     └────┴───────┘

  e.manager_id ──── ON ────> m.id
  (same physical table, read twice)`,
      memoryHook: `One book, two bookmarks: employee-book and manager-book are the same pages.`,
      hint: `If manager_id of the CEO is NULL, which join keeps that row in the result?`,
      tags: `sql, joins, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: '-- Every employee with their manager (NULL-safe)\nSELECT e.name AS employee,\n       m.name AS manager\nFROM   employees e\nLEFT JOIN employees m ON e.manager_id = m.id;\n\n-- Who manages the most people? (CEO excluded via manager_id IS NOT NULL)\nSELECT m.name AS manager,\n       COUNT(*) AS reportees\nFROM   employees e\nJOIN   employees m ON e.manager_id = m.id\nGROUP  BY m.name\nORDER  BY reportees DESC\nLIMIT  1;\n\n-- Employees who manage NO ONE (potential individual contributors)\nSELECT e.name\nFROM   employees e\nLEFT JOIN employees r ON r.manager_id = e.id\nWHERE  r.id IS NULL;',
    },
    {
      question: `What is the difference between UNION and UNION ALL? When do you use each?`,
      answer: `Both **stack** two result sets vertically (same column count, compatible types):

- **UNION** — removes duplicate rows (needs an internal sort/hash → slower)
- **UNION ALL** — keeps everything, including duplicates (faster)

~~~
SELECT email FROM customers
UNION ALL
SELECT email FROM suppliers;   -- duplicates kept, fast
~~~

==Default to UNION ALL. Reach for UNION only when duplicates are a real problem you need solved.==`,
      answerHi: `Dono result sets ko **vertical** mein jodte hain (column count same, types compatible):

- **UNION** — duplicate rows hata deta hai (internal sort/hash chahiye → dheema)
- **UNION ALL** — sab kuch rakhta hai, duplicates samet (tez)

~~~
SELECT email FROM customers
UNION ALL
SELECT email FROM suppliers;   -- duplicates rahenge, tez
~~~

==Default UNION ALL. UNION tab jab duplicates sach mein problem hon.==`,
      explanation: `### The laundry analogy

You have clothes from two suitcases. **UNION ALL** = dump both piles into one basket — quick, but you might have two identical shirts. **UNION** = also check every item against the rest and keep only one of each — cleaner, slower.

### Side by side

| | UNION | UNION ALL |
|---|---|---|
| Duplicates | removed | kept |
| Speed | slower (dedup work) | faster |
| Output rows | ≤ sum of inputs | = sum of inputs |
| Use when | you need a distinct list | you just need everything stacked |

### A dry run

~~~
customers emails:   a@x.com, b@x.com
supplier emails:    b@x.com, c@x.com

UNION       -> a@x.com, b@x.com, c@x.com     (3 rows, b appears once)
UNION ALL   -> a@x.com, b@x.com, b@x.com, c@x.com   (4 rows)
~~~

### Where a QA really uses this

1. **Migration verification** — counts from old and new systems stacked and compared
2. **"Same email in two tables?"** — ~UNION ALL ... GROUP BY email HAVING COUNT(*) > 1~ finds cross-table duplicates fast
3. **Building a combined test report** — manual + automated results stacked

### The classic trap

~~~
SELECT COUNT(*) FROM (
  SELECT id FROM orders UNION SELECT id FROM refunds
) t;   -- if this equals your "expected total",
        -- maybe duplicates were silently eaten by UNION!
~~~

Using UNION inside a COUNT can hide duplicate ids — ==a deduplication you did not ask for can make a wrong count look right.==

> INTERVIEW: "UNION vs JOIN?" — JOIN stitches sideways (wide result, matching
> rows), UNION stacks vertically (tall result, all rows). Mixing them up in an
> interview is nearly fatal, so say it crisply.`,
      explanationHi: `### Laundry wali analogy

Do suitcase ke kapde hain. **UNION ALL** = dono ek hi token mein daal do — jaldi, par do same shirt aa sakti hain. **UNION** = har kapde ko baaki sab se compare karke ek hi rakho — saaf, dheema.

### Side by side

| | UNION | UNION ALL |
|---|---|---|
| Duplicates | hata deta hai | rakhta hai |
| Speed | dheema (dedup ka kaam) | tez |
| Output rows | ≤ dono ka jod | = dono ka jod |
| Kab | distinct list chahiye | sab stack karna hai |

### Ek dry run

~~~
customers emails:   a@x.com, b@x.com
supplier emails:    b@x.com, c@x.com

UNION       -> a@x.com, b@x.com, c@x.com     (3 rows, b ek baar)
UNION ALL   -> a@x.com, b@x.com, b@x.com, c@x.com   (4 rows)
~~~

### QA yahan asal mein kahan use karta hai

1. **Migration verification** — purane aur naye system ke counts stack karke compare
2. **"Do table mein same email?"** — ~UNION ALL ... GROUP BY email HAVING COUNT(*) > 1~ se cross-table duplicates turant
3. **Combined test report** — manual + automated results stack

### Classic trap

~~~
SELECT COUNT(*) FROM (
  SELECT id FROM orders UNION SELECT id FROM refunds
) t;   -- agar yeh "expected total" ke barabar lag raha hai,
        -- shayad UNION ne duplicates chupke kha liye hain!
~~~

COUNT ke andar UNION galat count ko **sahi dikha sakta hai** — ==bina maangi gayi dedup galat ko sahi bana sakti hai.==

> INTERVIEW: "UNION vs JOIN?" — JOIN side se seenta hai (chauda result, matching
> rows), UNION upar se stack karta hai (lamba result, sab rows). Interview mein
> confuse karna lagbhag fatal hai — crisp bolo.`,
      diagram: `UNION vs UNION vs UNION ALL

  set A: {a, b}      set B: {b, c}

  JOIN (sideways, needs ON):   UNION (stack, dedup):    UNION ALL (stack, raw):
  a|b  matched rows only        a                        a
                                b                        b
                                c                        b
                                                         c
  wide & fewer rows             3 rows                   4 rows`,
      memoryHook: `UNION dedups and pays for it. UNION ALL stacks everything and keeps the change.`,
      hint: `You need a fast combined count of two tables that may share ids — which one and why?`,
      tags: `sql, union, frequently-asked`,
      difficulty: `EASY`,
      codeExample: '-- Emails present in BOTH tables (cross-table duplicates)\nSELECT email, COUNT(*) AS occurrences\nFROM (\n    SELECT email FROM customers\n    UNION ALL                    -- keep duplicates so we can count them\n    SELECT email FROM suppliers\n) all_emails\nGROUP BY email\nHAVING COUNT(*) > 1;\n\n-- Distinct marketing list (dedup wanted)\nSELECT email FROM customers\nUNION                          -- duplicates removed\nSELECT email FROM subscribers;',
    },
    {
      question: `What is the difference between COUNT(*), COUNT(1) and COUNT(column)?`,
      answer: `- ~COUNT(*)~ — counts **every row** (NULLs included)
- ~COUNT(1)~ — same as ~COUNT(*)~ in every modern database
- ~COUNT(column)~ — counts only **non-NULL** values of that column
- ~COUNT(DISTINCT column)~ — unique, non-NULL values

~~~
SELECT COUNT(*) AS total_rows,
       COUNT(email) AS with_email
FROM users;   -- gap between them = users with NULL email
~~~

==The difference between COUNT(*) and COUNT(col) is a free NULL detector — QA uses this daily for data completeness checks.==`,
      answerHi: `- ~COUNT(*)~ — **har row** ginta hai (NULL samet)
- ~COUNT(1)~ — modern databases mein ~COUNT(*)~ jaisa hi
- ~COUNT(column)~ — us column ke sirf **non-NULL** values ginta hai
- ~COUNT(DISTINCT column)~ — unique, non-NULL values

~~~
SELECT COUNT(*) AS total_rows,
       COUNT(email) AS with_email
FROM users;   -- dono ka farak = email NULL wale users
~~~

==COUNT(*) aur COUNT(col) ka farak muft ka NULL detector hai — QA data completeness check mein roz use karta hai.==`,
      explanation: `### The attendance analogy

The teacher counts **heads** (~COUNT(*)~) — everyone physically present. Then she counts **homework copies** (~COUNT(email)~) — only those who brought one. Same class, two numbers, and the gap is exactly the students with no homework.

### A dry run

~~~
users table:
id | name  | email
1  | Anita | a@x.com
2  | Rahul | NULL
3  | Priya | p@x.com
4  | Sunil | NULL

COUNT(*)         -> 4   (all rows)
COUNT(1)         -> 4   (same thing)
COUNT(email)     -> 2   (NULLs skipped)
COUNT(DISTINCT email) -> 2 (both distinct anyway)
COUNT(name)      -> 4   (no NULL names)
~~~

### Why this matters for QA — the completeness check

~~~
SELECT COUNT(*) AS total,
       COUNT(email) AS with_email,
       COUNT(phone) AS with_phone
FROM users;
~~~

- total = 1000, with_email = 940 → **60 users have no email** — is that a migration bug or expected?
- This one query is a whole data-quality report. It replaces 60 minutes of eyeballing.

### The traps

| Trap | What happens |
|---|---|
| ~COUNT(email) = 0~ conclusion | maybe rows exist but ALL emails are NULL — check ~COUNT(*)~ too |
| Counting a nullable FK | "no orders for this customer" vs "orders exist but customer_id is NULL" |
| ~WHERE email IS NULL~ assumptions | empty string is NOT NULL — count both separately |

> INTERVIEW: "COUNT(*) vs COUNT(1) — performance?" — in MySQL/Postgres/Oracle
> (modern versions) they are optimized to the same plan. Older Oracle folklore
> said COUNT(1) was faster — it is not true anymore. Saying "they are equivalent,
> COUNT(*) is clearer" is the senior answer.`,
      explanationHi: `### Attendance wali analogy

Teacher **sir** ginti hai (~COUNT(*)~) — jo hazir hai. Phir **homework copies** ginti hai (~COUNT(email)~) — jinke paas hai. Class ek hi hai, number do, aur farak = jinke paas homework nahi.

### Ek dry run

~~~
users table:
id | name  | email
1  | Anita | a@x.com
2  | Rahul | NULL
3  | Priya | p@x.com
4  | Sunil | NULL

COUNT(*)         -> 4   (sab rows)
COUNT(1)         -> 4   (wahi cheez)
COUNT(email)     -> 2   (NULL chhod ke)
COUNT(DISTINCT email) -> 2 (dono distinct hain)
COUNT(name)      -> 4   (name NULL nahi kisi ka)
~~~

### QA ke liye matlab — completeness check

~~~
SELECT COUNT(*) AS total,
       COUNT(email) AS with_email,
       COUNT(phone) AS with_phone
FROM users;
~~~

- total = 1000, with_email = 940 → **60 users ka email nahi** — migration bug hai ya expected?
- Ek hi query poora data-quality report hai. 60 minute ki aankh-michauli ki jagah.

### Traps

| Trap | Kya hota hai |
|---|---|
| ~COUNT(email) = 0~ ka conclusion | shayad rows hain par SAB email NULL — ~COUNT(*)~ bhi dekho |
| Nullable FK gina | "is customer ka order nahi" vs "order hai par customer_id NULL" |
| ~WHERE email IS NULL~ ka assumption | empty string NULL NAHI hai — dono alag ginо |

> INTERVIEW: "COUNT(*) vs COUNT(1) — performance?" — MySQL/Postgres/Oracle
> (naye versions) mein dono ka plan same hai. Purana Oracle folklore ki COUNT(1)
> tez — ab sach nahi. "Dono barabar hain, COUNT(*) zyada clear hai" — yahi
> senior wala jawab hai.`,
      diagram: `COUNT(*) vs COUNT(email) on the same table

  rows:      [id=1 email] [id=2 NULL] [id=3 email] [id=4 NULL]
              |            |            |            |
  COUNT(*)    +1           +1           +1           +1        = 4
  COUNT(email)+1           skip         +1           skip      = 2

  gap = 2  ->  exactly two rows have email IS NULL
  (free data-quality report in one query)`,
      memoryHook: `COUNT(*) counts heads, COUNT(col) counts hands raised. The gap is your NULL report.`,
      hint: `COUNT(*) says 500 rows but COUNT(email) says 500 too — what did you just learn about the email column?`,
      tags: `sql, aggregation, frequently-asked`,
      difficulty: `EASY`,
    },
    {
      question: `Write the date queries a QA actually needs: last 7 days, this month, and a range — what is the BETWEEN trap?`,
      answer: `~~~
-- last 7 days (MySQL)
SELECT * FROM orders
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY);

-- this month
SELECT * FROM orders
WHERE created_at >= DATE_FORMAT(NOW(), '%Y-%m-01');

-- a range (SAFE version — never BETWEEN on datetime)
SELECT * FROM orders
WHERE created_at >= '2024-01-01'
  AND created_at <  '2024-02-01';
~~~

==BETWEEN '2024-01-01' AND '2024-01-31' misses everything after 2024-01-31 00:00:00 on a datetime column — use >= and <.==`,
      answerHi: `~~~
-- pichle 7 din (MySQL)
SELECT * FROM orders
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY);

-- is mahine
SELECT * FROM orders
WHERE created_at >= DATE_FORMAT(NOW(), '%Y-%m-01');

-- range (SAFE version — datetime pe BETWEEN kabhi nahi)
SELECT * FROM orders
WHERE created_at >= '2024-01-01'
  AND created_at <  '2024-02-01';
~~~

==BETWEEN '2024-01-01' AND '2024-01-31' datetime column pe 2024-01-31 00:00:00 ke baad sab chhod deta hai — >= aur < use karo.==`,
      explanation: `### The hotel checkout analogy

"Stay between Jan 1 and Jan 31" — does the guest staying Jan 31 2 PM count? Ambiguous, right? Dates are a **day-long box**; datetimes are a **point in time**. ~BETWEEN~ includes both endpoints, so ~BETWEEN '2024-01-01' AND '2024-01-31'~ means "up to Jan 31 **00:00:00 exactly**" — the rest of Jan 31's day is gone.

### The trap, visualized

~~~
created_at values:  ... Jan 30 23:10 | Jan 31 09:00 | Jan 31 18:45

BETWEEN '2024-01-01' AND '2024-01-31'
  -> includes Jan 31 00:00:00.000 EXACTLY
  -> Jan 31 09:00 and Jan 31 18:45 are EXCLUDED     <- silent bug

WHERE created_at >= '2024-01-01'
  AND created_at <  '2024-02-01'
  -> includes the WHOLE of Jan 31                     <- correct
~~~

This is the single most common QA SQL bug — the report "looks" right because it has January data, it is just missing one day's worth.

### The QA date toolkit

| Task | MySQL | Postgres |
|---|---|---|
| Now | ~NOW()~ | ~NOW()~ / ~CURRENT_TIMESTAMP~ |
| Today | ~CURDATE()~ | ~CURRENT_DATE~ |
| Date only | ~DATE(col)~ | ~col::date~ |
| Add/sub days | ~DATE_SUB(NOW(), INTERVAL 7 DAY)~ | ~NOW() - INTERVAL '7 days'~ |
| Difference | ~DATEDIFF(d1, d2)~ | ~d1 - d2~ |
| Month start | ~DATE_FORMAT(NOW(), '%Y-%m-01')~ | ~date_trunc('month', NOW())~ |

### Where a QA uses each

- **Last 7 days** — "verify no order stuck in PENDING for over a week"
- **Month boundaries** — monthly reports, billing checks
- **Half-open ranges (>=, <)** — ANY report over a period on a ~datetime~ column
- **Ordering** — always ~ORDER BY created_at DESC~ when eyeballing latest rows

> TIP: When a count "looks a bit low", print ~MIN(created_at)~ and ~MAX(created_at)~
> for the range first. Nine times out of ten, the boundary ate a day.`,
      explanationHi: `### Hotel checkout wali analogy

"1 aur 31 Jan ke beech stay" — kya 31 Jan 2 PM wale guest count honge? Confusing hai na? Date **poore din ka dabba** hai; datetime **pal** hai. ~BETWEEN~ dono endpoints include karta hai, isliye ~BETWEEN '2024-01-01' AND '2024-01-31'~ ka matlab "31 Jan **exactly 00:00:00** tak" — 31 Jan ka baaki din gaya.

### Trap, dikhta hua

~~~
created_at values:  ... Jan 30 23:10 | Jan 31 09:00 | Jan 31 18:45

BETWEEN '2024-01-01' AND '2024-01-31'
  -> Jan 31 00:00:00.000 EXACTLY tak include
  -> Jan 31 09:00 aur Jan 31 18:45 BAHAR     <- chupchaap bug

WHERE created_at >= '2024-01-01'
  AND created_at <  '2024-02-01'
  -> 31 Jan ka POORA din andar                <- sahi
~~~

Yahi QA SQL ka sabse common bug hai — report "sahi" lagti hai kyunki January ka data hai, bas ek din kam hai.

### QA ka date toolkit

| Kaam | MySQL | Postgres |
|---|---|---|
| Abhi | ~NOW()~ | ~NOW()~ / ~CURRENT_TIMESTAMP~ |
| Aaj | ~CURDATE()~ | ~CURRENT_DATE~ |
| Sirf date | ~DATE(col)~ | ~col::date~ |
| Din jod/ghatao | ~DATE_SUB(NOW(), INTERVAL 7 DAY)~ | ~NOW() - INTERVAL '7 days'~ |
| Farak | ~DATEDIFF(d1, d2)~ | ~d1 - d2~ |
| Mahine ka start | ~DATE_FORMAT(NOW(), '%Y-%m-01')~ | ~date_trunc('month', NOW())~ |

### QA har ek ka kahan use karta hai

- **Pichle 7 din** — "ek haftе se zyada PENDING mein phansa order to nahi"
- **Month boundary** — monthly reports, billing checks
- **Half-open range (>=, <)** — ~datetime~ column pe koi bhi period report
- **Ordering** — latest rows dekhne ke liye hamesha ~ORDER BY created_at DESC~

> TIP: Count "thoda kam" lage to pehle range ka ~MIN(created_at)~ aur
> ~MAX(created_at)~ print karo. Das mein nau baar boundary ne din kha liya hota hai.`,
      diagram: `The BETWEEN boundary trap (datetime column)

  Jan 1 .............. Jan 31 00:00 ......... Jan 31 23:59
  |======================|xxxxxxxxxxxxxxxxxxxxx|
   BETWEEN includes      silently EXCLUDED
                          (all of Jan 31 after midnight!)

  half-open range:
  |======================|======================|
  >= Jan 1              < Feb 1
  (the whole of Jan 31 is included)`,
      memoryHook: `Dates are boxes, datetimes are points. For ranges: >= start AND < day-after-end.`,
      hint: `Why does BETWEEN on a datetime column silently lose the last day?`,
      tags: `sql, dates, frequently-asked, gotcha`,
      difficulty: `MEDIUM`,
      codeExample: '-- Orders from the last 7 days, newest first (MySQL)\nSELECT id, status, total, created_at\nFROM   orders\nWHERE  created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)\nORDER  BY created_at DESC;\n\n-- Stuck-order check: PENDING longer than 48 hours\nSELECT id, created_at,\n       TIMESTAMPDIFF(HOUR, created_at, NOW()) AS hours_stuck\nFROM   orders\nWHERE  status = \'PENDING\'\n  AND  created_at < DATE_SUB(NOW(), INTERVAL 48 HOUR);\n\n-- SAFE monthly report (half-open range — no BETWEEN!)\nSELECT COUNT(*) AS jan_orders, SUM(total) AS jan_revenue\nFROM   orders\nWHERE  created_at >= \'2024-01-01\'\n  AND  created_at <  \'2024-02-01\';',
    },
    {
      question: `What are ACID properties? Why should a QA engineer care about transactions?`,
      answer: `- **A**tomicity — all or nothing (debit + credit both happen, or neither)
- **C**onsistency — rules never broken (total money in the bank stays the same)
- **I**solation — concurrent transactions do not see each other's half-done work
- **D**urability — once committed, data survives crash/power loss

==QA's job: prove money never vanishes — kill the app mid-payment and verify the rollback.== That is atomicity testing.`,
      answerHi: `- **A**tomicity — sab ya kuch nahi (debit + credit dono honge, ya dono nahi)
- **C**onsistency — rules kabhi nahi tootte (bank ka total paisa same rehta hai)
- **I**solation — saath chal rahe transactions ek doosre ka adhoora kaam nahi dekhte
- **D**urability — commit ke baad crash/power loss mein bhi data bachta hai

==QA ka kaam: prove karo paisa kabhi gayab nahi hota — payment ke beech app maar do aur rollback verify karo.== Yahi atomicity testing hai.`,
      explanation: `### The wedding analogy

Atomicity: the ceremony — pheras complete or the wedding is off; there is no "half married". Consistency: both families' guest lists must balance. Isolation: two weddings on the same lawn must not share a stage mid-ceremony. Durability: the registered marriage certificate survives even if the venue burns down.

### The transfer everyone explains with

~~~
BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE id = 1;  -- debit A
UPDATE accounts SET balance = balance + 500 WHERE id = 2;  -- credit B
COMMIT;    -- or ROLLBACK if anything failed
~~~

- Crash after debit, before credit? Atomicity rolls the debit back — ==no money created or destroyed==
- Two users book the LAST seat simultaneously? Isolation serializes them — one wins, one gets "sold out"
- Power cut right after COMMIT? Durability — the committed data is on disk (WAL/redo log)

### What each property means for YOUR tests

| Property | QA test idea |
|---|---|
| Atomicity | Kill the app between steps → no partial state; force an error mid-flow → full rollback |
| Consistency | After any run: ~SUM(balances)~ unchanged; no negative stock; FKs intact |
| Isolation | Two users, same seat/voucher/coupon simultaneously → exactly one succeeds |
| Durability | Restart DB right after success → the order is still there |

### Real bugs QA catches here

- Coupon applied (discount written) but order creation failed — and the coupon is now **consumed**
- Two parallel payments, both "success" for the same last inventory unit
- Money deducted in the payment gateway but order stuck in CREATED (integration without a transaction boundary)

> INTERVIEW: "What isolation levels do you know?" — Read Uncommitted (dirty
> reads), Read Committed (default in Postgres/Oracle), Repeatable Read (default
> MySQL), Serializable. One line each is enough — then steer to the QA angle:
> "and I test these by running concurrent bookings".`,
      explanationHi: `### Shadi wali analogy

Atomicity: ceremony — phere poore ya shadi cancel; "aadhi shadi" nahi hoti. Consistency: dono pariwar ki list balance honi chahiye. Isolation: same lawn pe do shadiyan ek doosre ki stage beech mein nahi baant sakti. Durability: registered certificate venue jal jaane ke baad bhi bachta hai.

### Wahi transfer jise sab samjhate hain

~~~
BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE id = 1;  -- A se debit
UPDATE accounts SET balance = balance + 500 WHERE id = 2;  -- B mein credit
COMMIT;    -- ya kuch fail hua to ROLLBACK
~~~

- Debit ke baad, credit se pehle crash? Atomicity debit wapas laata hai — ==paisa bana ya gaya nahi==
- Do users AKHRI seat ek saath book karein? Isolation unhe line mein lagata hai — ek jeeta, ek ko "sold out"
- COMMIT ke turant baad power cut? Durability — committed data disk pe hai (WAL/redo log)

### Har property ka AAPKE test se kya lena-dena

| Property | QA test idea |
|---|---|
| Atomicity | Steps ke beech app maaro → koi partial state nahi; beech mein error → poora rollback |
| Consistency | Har run ke baad: ~SUM(balances)~ same; stock negative nahi; FK intact |
| Isolation | Do users, same seat/voucher/coupon ek saath → exactly ek jeete |
| Durability | Success ke turant baad DB restart → order abhi bhi wahan |

### QA jo asli bugs yahan pakadta hai

- Coupon apply hua (discount likha gaya) par order create fail — aur coupon ab **consume** ho chuka
- Do parallel payments, dono "success", wahi aakhri inventory unit
- Payment gateway se paisa kat gaya par order CREATED mein phansa (bina transaction boundary wala integration)

> INTERVIEW: "Isolation levels?" — Read Uncommitted (dirty reads), Read
> Committed (Postgres/Oracle ka default), Repeatable Read (MySQL default),
> Serializable. Ek-ek line kaafi — phir QA angle pe le jao: "aur main yeh
> concurrent bookings chala kar test karta hoon".`,
      diagram: `Atomicity: the transfer that must not half-happen

  BEGIN ──> debit A (-500) ──> credit B (+500) ──> COMMIT
                 |                                  |
              crash here                        power cut here
                 |                                  |
           ROLLBACK: A gets                    order still saved
           its 500 back                       (WAL/redo log)

  invariant QA checks after ANY failure:
  SUM(balance) BEFORE == SUM(balance) AFTER`,
      memoryHook: `All-or-nothing, rules intact, blind to neighbours, survives the crash.`,
      hint: `Two users grab the last movie ticket at the same millisecond — which property decides the outcome?`,
      tags: `sql, transactions, acid, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: '-- QA verification: money conservation across all accounts\nSELECT SUM(balance) AS total_money FROM accounts;\n-- run BEFORE tests, run AFTER tests: the two totals must match\n\n-- Isolation test setup: last item, two concurrent buyers\n-- session 1                             -- session 2\nBEGIN;                                   BEGIN;\nSELECT stock FROM items                  SELECT stock FROM items\n WHERE id=7;  -- 1                        WHERE id=7;  -- 1\nUPDATE items SET stock = 0                UPDATE items SET stock = 0\n WHERE id=7;                              WHERE id=7;  -- blocks or fails\nCOMMIT;                                   COMMIT;     -- exactly one succeeds\n\n-- Atomicity check after killing app mid-payment:\nSELECT * FROM orders WHERE status = \'PAYMENT_PENDING\'\n  AND created_at < DATE_SUB(NOW(), INTERVAL 10 MINUTE);\n-- stuck half-states = atomicity bug or missing reconciliation job',
    },
  ],

  '34. QA: Selenium WebDriver & Java': [
    {
      question: `How do you configure the browser before launch? Explain ChromeOptions and the options QA actually uses.`,
      answer: `Pass options to the driver before it opens:

~~~
ChromeOptions o = new ChromeOptions();
o.addArguments("--headless=new", "--start-maximized");
o.addArguments("--disable-notifications");
driver = new ChromeDriver(o);
~~~

The QA greatest hits: **headless** (CI servers), **start-maximized**, **disable-notifications** (that notification popup that eats clicks), custom **download dir**, **incognito** (clean session), mobile **emulation**.

==Whatever you can click through Chrome's settings page, you can preset via ChromeOptions.==`,
      answerHi: `Driver ko khulne se pehle options do:

~~~
ChromeOptions o = new ChromeOptions();
o.addArguments("--headless=new", "--start-maximized");
o.addArguments("--disable-notifications");
driver = new ChromeDriver(o);
~~~

QA ke hits: **headless** (CI servers), **start-maximized**, **disable-notifications** (wo popup jo clicks kha jaata hai), apna **download dir**, **incognito** (saaf session), mobile **emulation**.

==Chrome ki settings page pe jo click kar sakte ho, sab ChromeOptions se pehle se set kar sakte ho.==`,
      explanation: `### The hotel check-in analogy

You can arrive and argue about the room (floor, view, extra towels) at the desk — or send your preferences ahead so the room is ready. ChromeOptions is the **preference form sent before check-in**: the browser opens exactly how your test needs it.

### The options that matter

| Option | Why QA uses it |
|---|---|
| ~--headless=new~ | CI has no display; the "new" mode uses the real Chrome engine |
| ~--start-maximized~ | elements can be hidden at small sizes (click intercepted) |
| ~--disable-notifications~ | location/notification popups steal clicks and break tests |
| ~prefs: download.default_directory~ | file-download tests find the file at a known path |
| ~--incognito~ | clean session — no cached login, no old cookies |
| ~--window-size=375,812~ | responsive checks without real devices |
| ~setProxy~ | route tests through a proxy to capture network traffic |

### Download directory — the proper way

~~~
ChromeOptions o = new ChromeOptions();
o.addArguments("--start-maximized");
Map<String, Object> prefs = new HashMap<>();
prefs.put("download.default_directory",
          System.getProperty("user.dir") + "/downloads");
o.setExperimentalOption("prefs", prefs);
~~~

Download tests then poll that folder until the expected file appears (with a timeout).

### Read options from config, not code

Hardcoding ~--headless~ means the local debug run is also headless — painful. The senior pattern:

~~~
// config.properties:  headless=true  (qa env) / false (local debug)
if (Boolean.parseBoolean(Config.get("headless")))
    o.addArguments("--headless=new");
~~~

> WARNING: Old advice says ~--headless~; on modern Chrome use ~--headless=new~ —
> the old mode was a separate rendering path that behaved differently from real
> Chrome (fonts, viewport). ==A test that passes only in old headless is a test
> that lies.==`,
      explanationHi: `### Hotel check-in wali analogy

Pahunch ke desk pe lad sakte ho kamre ke liye (floor, view, extra towels) — ya pehle hi preferences bhej do ki kamra ready mile. ChromeOptions wahi **check-in se pehle ka preference form** hai: browser waise khulta hai jaise test ko chahiye.

### Jo options matter karte hain

| Option | QA kyun use karta hai |
|---|---|
| ~--headless=new~ | CI mein display nahi hota; "new" mode asli Chrome engine use karta hai |
| ~--start-maximized~ | chhote size pe elements chhupe ho sakte hain (click intercepted) |
| ~--disable-notifications~ | location/notification popups clicks churaate hain |
| ~prefs: download.default_directory~ | file-download test ko file known path pe mile |
| ~--incognito~ | saaf session — purana login/cookies nahi |
| ~--window-size=375,812~ | bina real device ke responsive checks |
| ~setProxy~ | network traffic pakadne ke liye proxy se test |

### Download directory — sahi tarika

~~~
ChromeOptions o = new ChromeOptions();
o.addArguments("--start-maximized");
Map<String, Object> prefs = new HashMap<>();
prefs.put("download.default_directory",
          System.getProperty("user.dir") + "/downloads");
o.setExperimentalOption("prefs", prefs);
~~~

Phir download test us folder ko timeout ke saath poll karta hai jab tak expected file na aa jaaye.

### Options config se padho, code se nahi

~--headless~ hardcode karoge to local debug bhi headless chalega — dard. Senior pattern:

~~~
// config.properties:  headless=true  (qa env) / false (local debug)
if (Boolean.parseBoolean(Config.get("headless")))
    o.addArguments("--headless=new");
~~~

> WARNING: Purani salah ~--headless~ bolti hai; naye Chrome pe ~--headless=new~
> lo — purana mode alag rendering path tha jo asli Chrome se alag behave karta
> tha (fonts, viewport). ==Jo test sirf purane headless mein pass ho, woh jhooth
> bolta hai.==`,
      diagram: `Launch flow with options

  config.properties ──> BaseTest reads
        |                     |
        |             ChromeOptions assembled
        |                     |
   headless=true      "--headless=new", "--start-maximized",
   downloadDir=/dl    prefs: download.default_directory
        |                     |
        └────> new ChromeDriver(options)
                              |
                        browser opens EXACTLY
                        as the test needs`,
      memoryHook: `Set the room before check-in: options go into the driver constructor, never clicked later.`,
      hint: `A notification popup keeps eating the first click of every test — which option fixes it?`,
      tags: `selenium, chrome-options, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: 'ChromeOptions options = new ChromeOptions();\noptions.addArguments("--start-maximized");\noptions.addArguments("--disable-notifications");\noptions.addArguments("--disable-popup-blocking");\n\n// headless only when config says so (CI = true, local debug = false)\nif (Boolean.parseBoolean(ConfigReader.get("headless"))) {\n    options.addArguments("--headless=new");\n    options.addArguments("--window-size=1920,1080"); // headless has no "maximized"\n}\n\n// deterministic download folder for file-download tests\nMap<String, Object> prefs = new HashMap<>();\nprefs.put("download.default_directory", System.getProperty("user.dir") + "/target/downloads");\nprefs.put("download.prompt_for_download", false);\noptions.setExperimentalOption("prefs", prefs);\n\ndriver = new ChromeDriver(options);',
    },
    {
      question: `The element is VISIBLE in DevTools but your locator throws NoSuchElementException. What is Shadow DOM and how do you automate it?`,
      answer: `Web components (Material, Salesforce Lightning, YouTube) hide internals inside a **shadow root** — an encapsulated sub-tree that normal CSS/XPath cannot see through.

Selenium 4 gives you the key:

~~~
WebElement host = driver.findElement(By.cssSelector("my-widget"));
SearchContext shadow = host.getShadowRoot();     // enter the shadow
shadow.findElement(By.cssSelector("button.pay"));
~~~

==If DevTools shows the element but your locator fails: suspect shadow DOM (or an iframe) — check the ~#shadow-root (open)~ node above it.==`,
      answerHi: `Web components (Material, Salesforce Lightning, YouTube) apna andar ka maal **shadow root** mein chhupate hain — ek encapsulated sub-tree jismein normal CSS/XPath ghus nahi sakti.

Selenium 4 ki chaabi:

~~~
WebElement host = driver.findElement(By.cssSelector("my-widget"));
SearchContext shadow = host.getShadowRoot();     // shadow ke andar
shadow.findElement(By.cssSelector("button.pay"));
~~~

==DevTools element dikhata hai par locator fail: shadow DOM (ya iframe) shak karo — uske upar ~#shadow-root (open)~ node dekho.==`,
      explanation: `### The apartment analogy

Your CSS selector is a courier with an address: "Flat 4B". But the building is a gated complex — the guard (shadow boundary) says "you cannot enter; give the parcel to me". The flat exists, the courier can see it on the map, but only an authorized path (~getShadowRoot()~) gets inside.

### What the DOM actually looks like

~~~
<body>
  <my-login-form>              <- the HOST element
    #shadow-root (open)        <- the boundary line
      <input name="user">
      <button>Sign in</button> <- invisible to normal selectors
  </my-login-form>
</body>

driver.findElement(By.cssSelector("button"))  -> NoSuchElementException
~~~

### Selenium 4 — the clean way

~~~
SearchContext root = driver
    .findElement(By.cssSelector("my-login-form"))
    .getShadowRoot();
root.findElement(By.cssSelector("button")).click();
~~~

Nested shadow roots (component inside component): chain ~getShadowRoot()~ calls, host → shadow → host → shadow.

### The fallback: JavascriptExecutor

~~~
driver.executeScript(
    "return document.querySelector('my-login-form')"
  + ".shadowRoot.querySelector('button')") ;
~~~

Works — but returns a **plain WebElement snapshot**; prefer ~getShadowRoot()~ first.

### Open vs closed

| | Open shadow root | Closed |
|---|---|---|
| ~element.shadowRoot~ in JS | returns the root | returns ~null~ |
| Selenium 4 ~getShadowRoot()~ | works | works (via driver internals) |
| Automation advice | normal chaining | often needs JS fallback or vendor APIs |

> WARNING: ~switchTo().frame()~ is for IFRAMES, not shadow DOM — mixing these up
> is the classic mid-interview mistake. iframe = another document; shadow root =
> an encapsulated part of THIS document.`,
      explanationHi: `### Apartment wali analogy

CSS selector courier hai jiske paas address hai: "Flat 4B". Par building gated complex hai — guard (shadow boundary) bolta hai "andar nahi, parcel mujhe do". Flat hai, courier map pe dekh sakta hai, par authorized raasta (~getShadowRoot()~) hi andar jaata hai.

### DOM asal mein kaisa dikhta hai

~~~
<body>
  <my-login-form>              <- HOST element
    #shadow-root (open)        <- boundary line
      <input name="user">
      <button>Sign in</button> <- normal selectors ko invisible
  </my-login-form>
</body>

driver.findElement(By.cssSelector("button"))  -> NoSuchElementException
~~~

### Selenium 4 — saaf tarika

~~~
SearchContext root = driver
    .findElement(By.cssSelector("my-login-form"))
    .getShadowRoot();
root.findElement(By.cssSelector("button")).click();
~~~

Nested shadow (component ke andar component): ~getShadowRoot()~ chain karo, host → shadow → host → shadow.

### Fallback: JavascriptExecutor

~~~
driver.executeScript(
    "return document.querySelector('my-login-form')"
  + ".shadowRoot.querySelector('button')") ;
~~~

Chalta hai — par **plain WebElement snapshot** milta hai; pehle ~getShadowRoot()~ try karo.

### Open vs closed

| | Open shadow root | Closed |
|---|---|---|
| JS mein ~element.shadowRoot~ | root milta hai | ~null~ milta hai |
| Selenium 4 ~getShadowRoot()~ | kaam karta hai | kaam karta hai (driver internals se) |
| Automation salah | normal chaining | aksar JS fallback ya vendor API |

> WARNING: ~switchTo().frame()~ IFRAME ke liye hai, shadow DOM ke liye nahi —
> yeh mix karna classic mid-interview galti hai. iframe = doosra document;
> shadow root = IS document ka encapsulated hissa.`,
      diagram: `Normal DOM vs shadow DOM reachability

 normal DOM:
   body > my-login-form > input        <- locator reaches everything

 shadow DOM:
   body > my-login-form > [ #shadow-root ]
                              > input  <- STOPPED at the boundary

 Selenium 4 route:
   findElement("my-login-form")          (host)
        .getShadowRoot()                 (cross the gate)
        .findElement("input")            (now it works)`,
      memoryHook: `Host -> shadowRoot -> inner element. The gate only opens with getShadowRoot().`,
      hint: `DevTools shows your button but CSS selector fails — name two structural reasons this happens.`,
      tags: `selenium, shadow-dom, frequently-asked`,
      difficulty: `HARD`,
      codeExample: '// Selenium 4 — shadow DOM, the clean way\nimport org.openqa.selenium.SearchContext;\n\nWebElement host = driver.findElement(By.cssSelector("my-login-form"));\nSearchContext shadow = host.getShadowRoot();          // cross the boundary\nWebElement signIn = shadow.findElement(By.cssSelector("button[type=submit]"));\nsignIn.click();\n\n// Nested shadow roots: host -> shadow -> host -> shadow\nSearchContext inner = shadow\n        .findElement(By.cssSelector("my-input-box"))\n        .getShadowRoot();\ninner.findElement(By.cssSelector("input")).sendKeys("rahul");\n\n// JS fallback when the chain is awkward\nWebElement btn = (WebElement) driver.executeScript(\n    "return document.querySelector(\'my-login-form\')" +\n    ".shadowRoot.querySelector(\'button[type=submit]\')");',
    },
    {
      question: `What is Selenium Grid 4? How does it work and when would you run your suite on it?`,
      answer: `Grid = run tests on **many browser/OS combinations in parallel**, on machines you control.

Grid 4 architecture: **Router → Session Queue → Distributor → Nodes** (each Node registers browsers). Your test just points at ~http://grid-host:4444~ with ~RemoteWebDriver~ and capabilities like ~browserName=firefox~.

==Grid turns "works on my machine" into "works on every machine" — and N nodes cut suite time roughly by N.==`,
      answerHi: `Grid = tests ko **kai browser/OS combinations pe parallel** chalana, apne machines pe.

Grid 4 architecture: **Router → Session Queue → Distributor → Nodes** (har Node browsers register karta hai). Test bas ~http://grid-host:4444~ ki taraf ~RemoteWebDriver~ se point karta hai, capabilities jaise ~browserName=firefox~ ke saath.

==Grid "works on my machine" ko "works on every machine" mein badalta hai — aur N nodes suite time lagbhag N se kaat dete hain.==`,
      explanation: `### The call-centre analogy

One number (Router) receives every call. Calls wait in a queue (Session Queue). A supervisor (Distributor) knows which agents (Nodes) speak which languages (browsers) and routes each call to a free agent qualified for it. You never call an agent directly — you call the one number.

### How your test reaches the Grid

~~~
ChromeOptions options = new ChromeOptions();      // or FirefoxOptions...
options.setCapability("platformName", "linux");
driver = new RemoteWebDriver(
    new URL("http://grid-host:4444"), options);   // that is the only change
~~~

Local runs keep ~new ChromeDriver()~; CI runs point at the Grid URL — the test code does not change.

### Grid 4 components (know these names)

| Component | Role |
|---|---|
| Router | entry point, receives the new-session request |
| Session Queue | waiting line when all nodes are busy |
| Distributor | matches session to a node with a free browser of the right type |
| Node | the machine actually running browsers (chrome/firefox containers) |
| (Event Bus) | internal chat between components |

### The usual deployment

~~~
docker compose up   # one file: router + distributor + queue
                    #   + node-chrome (7 sessions)
                    #   + node-firefox (5 sessions)
~~~

Cloud grids (BrowserStack, Sauce Labs, LambdaTest) are the same idea, rented — no infra to babysit, but per-minute costs and external data policies.

### When Grid vs local

- **Local single browser** — debugging one flaky test
- **Own Grid** — nightly cross-browser regression, data cannot leave your network
- **Cloud Grid** — real devices + exotic browsers, distributed team, no ops team

> INTERVIEW: "How do you cut a 3-hour suite to 40 minutes?" — parallelize: Grid
> with 4-6 nodes (or CI matrix shards), TestNG ~parallel="tests"~ +
> ~thread-count~, ThreadLocal WebDriver, independent tests. Say the ThreadLocal
> part — that is where the follow-up lands.`,
      explanationHi: `### Call-centre wali analogy

Ek number (Router) har call leta hai. Calls queue mein wait karti hain (Session Queue). Supervisor (Distributor) jaanta hai kaunse agents (Nodes) kaunsi bhasha (browser) bolte hain, aur har call ko free aur qualified agent ko bhejta hai. Aap agent ko seedha call nahi karte — ek number pe call karte ho.

### Test Grid tak kaise pahunchta hai

~~~
ChromeOptions options = new ChromeOptions();      // ya FirefoxOptions...
options.setCapability("platformName", "linux");
driver = new RemoteWebDriver(
    new URL("http://grid-host:4444"), options);   // bas yahi badla
~~~

Local pe ~new ChromeDriver()~ rehta hai; CI Grid URL pe point karti hai — test code nahi badalta.

### Grid 4 ke components (naam yaad rakho)

| Component | Kaam |
|---|---|
| Router | entry point, new-session request leta hai |
| Session Queue | sab nodes busy hon to line |
| Distributor | session ko sahi browser wale free node se milaata hai |
| Node | asal mein browser chalane wali machine (chrome/firefox containers) |
| (Event Bus) | components ka internal chat |

### Aamtaur pe deployment

~~~
docker compose up   # ek file: router + distributor + queue
                    #   + node-chrome (7 sessions)
                    #   + node-firefox (5 sessions)
~~~

Cloud grids (BrowserStack, Sauce Labs, LambdaTest) wahi idea kiraya pe — infra sambhalna nahi, par per-minute cost aur bahar data jaane ke rules.

### Kab Grid, kab local

- **Local single browser** — ek flaky test debug karna
- **Apna Grid** — nightly cross-browser regression, data network se bahar nahi ja sakta
- **Cloud Grid** — real devices + rare browsers, bikhri hui team, ops team nahi

> INTERVIEW: "3 ghante ka suite 40 minute mein kaise?" — parallelize: Grid pe
> 4-6 nodes (ya CI matrix shards), TestNG ~parallel="tests"~ + ~thread-count~,
> ThreadLocal WebDriver, independent tests. ThreadLocal zaroor bolo — follow-up
> wahin girta hai.`,
      diagram: `Grid 4 session flow

   your test (RemoteWebDriver, browserName=firefox)
        |
        v
     ROUTER :4444  ──all sessions enter here
        |
        v
   SESSION QUEUE  (all nodes busy? wait here)
        |
        v
    DISTRIBUTOR ──picks a node with a free firefox
        |
   ┌────┴─────────┐
   v              v
 NODE-chrome   NODE-firefox ──> your test runs there
   └─ sessions     └─ sessions`,
      memoryHook: `One door in (Router), one queue, a distributor that knows every node's browsers.`,
      hint: `Your test code is identical locally and on Grid — what is the ONE thing that changes?`,
      tags: `selenium, grid, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: '// The only change to run on a Grid: point the driver at the hub\nChromeOptions options = new ChromeOptions();\noptions.setCapability("platformName", "linux");\noptions.setCapability("se:name", "nightly regression"); // Grid 4 metadata\n\nURL grid = new URL("http://grid.internal:4444");\nWebDriver driver = new RemoteWebDriver(grid, options);\n\n// docker-compose.yml sketch (Grid 4):\n//   router:        selenium/router:4.25        ports 4444\n//   distributor:   selenium/distributor:4.25\n//   queue:         selenium/session-queue:4.25\n//   events:        selenium/event-bus:4.25\n//   node-chrome:   selenium/node-chrome:4.25   (7 sessions)\n//   node-firefox:  selenium/node-firefox:4.25  (5 sessions)\n// all wired with SE_EVENT_BUS_HOST etc.',
    },
    {
      question: `Cheat sheet: the Selenium exceptions every QA must know cold — what does each mean and what is your first fix?`,
      answer: `| Exception | Meaning | First fix |
|---|---|---|
| ~NoSuchElementException~ | locator matched nothing (yet) | check locator / iframe / shadow / wait |
| ~TimeoutException~ | explicit wait expired | increase or wait for the RIGHT condition |
| ~StaleElementReference~ | element re-rendered after you found it | re-find just before the action |
| ~ElementNotInteractable~ | hidden or zero-size | wait for visibility, scroll into view |
| ~ElementClickIntercepted~ | something ELSE covers it | dismiss cookie banners/overlays, JS click |
| ~NoAlertPresentException~ | switched to a non-existent alert | wait for alert with ExpectedConditions |
| ~NoSuchFrameException~ | frame name/index wrong or not loaded | wait for frameToBeAvailableAndSwitchToIt |
| ~SessionNotFoundException~ | driver was quit or crashed | one driver per test, no use after quit |

==Read the exception NAME slowly — Selenium names are embarrassingly honest.==`,
      answerHi: `| Exception | Matlab | Phla fix |
|---|---|---|
| ~NoSuchElementException~ | locator se kuch mila hi nahi (abhi) | locator / iframe / shadow / wait check |
| ~TimeoutException~ | explicit wait khatam | badhao ya SAHI condition ka wait lo |
| ~StaleElementReference~ | milne ke baad element dobara bana | action se pehle dobara find karo |
| ~ElementNotInteractable~ | chhupa ya zero-size | visibility ka wait, scroll into view |
| ~ElementClickIntercepted~ | upar se KUCH AUR dhakta hai | cookie banner/overlay hatao, JS click |
| ~NoAlertPresentException~ | jo alert hai hi nahi uspe switch | ExpectedConditions se alert ka wait |
| ~NoSuchFrameException~ | frame ka naam/index galat ya load nahi | frameToBeAvailableAndSwitchToIt |
| ~SessionNotFoundException~ | driver quit ho chuka ya crash | ek test ek driver, quit ke baad use nahi |

==Exception ka NAAM dheere padho — Selenium ke naam sharmingly imaandaar hain.==`,
      explanation: `### The doctor analogy

Exceptions are symptoms, not diseases. ~ElementClickIntercepted~ is not "the test is broken" — it is a fever reading: something covers the element. Diagnose the SYMPTOM, then treat the CAUSE. Doctors who prescribe paracetamol for everything are testers who add ~Thread.sleep(5000)~ everywhere.

### The big four in detail (80% of failures)

**1. ~NoSuchElementException~** — the element was not found *at the moment you looked*

- Locator wrong? Test in DevTools: ~$$("css")~ must return 1 node
- Inside an **iframe**? ~driver.switchTo().frame(...)~ first
- Inside **shadow DOM**? ~getShadowRoot()~
- Just slow? explicit wait for ~visibilityOfElementLocated~

**2. ~TimeoutException~** — you waited, condition never became true

- Waiting for the wrong thing (visibility when element is ~display:none~ but clickable)
- Spinner never disappears → app bug, not test bug — ==file it, don't fix the test==

**3. ~StaleElementReference~** — you found the element, then the DOM re-rendered (React re-mount, list refresh)

- Fix: re-find right before acting, or ~ExpectedConditions.refreshed(...)~

**4. ~ElementClickIntercepted~** — element exists and visible, but a cookie banner / sticky header / spinner overlay eats the click

- Fix: dismiss the overlay, scroll so nothing overlaps, or as last resort JS click

### The 3-minute debugging drill

~~~
1. Read the exception name out loud (seriously)
2. Screenshot + page source at failure (TestNG listener does this)
3. Check: iframe? shadow root? overlay? re-render?
4. Reproduce with the SAME data manually
5. Only then: wait or locator fix — never blind sleep
~~~

> TIP: In interviews, narrate this drill on a REAL failure story — "we had a
> sticky footer intercepting checkout clicks on staging only" — story beats
> theory every single time.`,
      explanationHi: `### Doctor wali analogy

Exceptions symptoms hain, bimari nahi. ~ElementClickIntercepted~ ka matlab "test kharab" nahi — bukhaar ka reading hai: element pe kuch dhakka hua. SYMPTOM padho, CAUSE ka ilaaj karo. Har cheez ke liye paracetamol likhne wale doctor = har jagah ~Thread.sleep(5000)~ lagane wale tester.

### Bade chaar detail mein (80% failures)

**1. ~NoSuchElementException~** — jis pal aapne dekha, us pal element mila nahi

- Locator galat? DevTools mein test karo: ~$$("css")~ se 1 node aana chahiye
- **iframe** ke andar? pehle ~driver.switchTo().frame(...)~
- **shadow DOM** ke andar? ~getShadowRoot()~
- Bas slow hai? ~visibilityOfElementLocated~ ka explicit wait

**2. ~TimeoutException~** — wait kiya, condition kabhi sahi nahi hui

- Galat cheez ka wait (element ~display:none~ hai par aap visibility ka wait lagaye)
- Spinner gaya hi nahi → app bug, test bug nahi — ==test mat theek karo, ticket karo==

**3. ~StaleElementReference~** — element mila, phir DOM dobara bana (React re-mount, list refresh)

- Fix: action se theek pehle dobara find, ya ~ExpectedConditions.refreshed(...)~

**4. ~ElementClickIntercepted~** — element hai, dikhta hai, par cookie banner / sticky header / spinner click kha jaata hai

- Fix: overlay band karo, scroll karo ki kuch overlap na kare, last resort JS click

### 3-minute debugging drill

~~~
1. Exception ka naam zor se padho (seriously)
2. Failure par screenshot + page source (TestNG listener karta hai)
3. Check: iframe? shadow root? overlay? re-render?
4. SAME data se manually reproduce karo
5. Tab jaake: wait ya locator fix — kabhi andha sleep nahi
~~~

> TIP: Interview mein yeh drill kisi ASLI failure story pe sunao — "staging pe
> sticky footer checkout ke click kha raha tha, sirf staging pe" — story har
> baar theory ko haraati hai.`,
      diagram: `Failure triage flow

 click fails
    |
 is element FOUND? --no--> locator right? -> iframe? -> shadow? -> wait
    |yes
 visible? --no--> display:none / zero size -> wait visibility, scroll
    |yes
 something covering it? --yes--> banner? overlay? -> dismiss / JS click
    |no
 stale? --yes--> re-render happened -> re-find / refreshed()
    |
 works manually? --no--> APP BUG -> file ticket, not a test fix`,
      memoryHook: `Read the name, check frame/shadow/overlay, re-find before acting, never blind-sleep.`,
      hint: `An element is visible, enabled, and your click still throws — what is covering it?`,
      tags: `selenium, exceptions, frequently-asked, cheat-sheet`,
      difficulty: `MEDIUM`,
    },
    {
      question: `How do you handle COOKIES in Selenium? Give the login-reuse trick and the security checks a QA does with them.`,
      answer: `All through ~driver.manage()~:

~~~
Set<Cookie> all = driver.manage().getCookies();     // read
driver.manage().addCookie(new Cookie("k", "v"));    // inject
driver.manage().deleteCookieNamed("session");       // remove one
~~~

**Login-reuse trick**: login once → save cookies → inject into a fresh driver → you are logged in without touching the login page. Smoke suites get dramatically faster.

**Security checks**: session cookie must be ~Secure~ + ~HttpOnly~; logout must delete it.

==Cookies are the app's memory of you — QA reads that memory, writes it, and checks it keeps secrets.==`,
      answerHi: `Sab kuch ~driver.manage()~ se:

~~~
Set<Cookie> all = driver.manage().getCookies();     // padho
driver.manage().addCookie(new Cookie("k", "v"));    // inject karo
driver.manage().deleteCookieNamed("session");       // ek hatao
~~~

**Login-reuse trick**: ek baar login → cookies save → naye driver mein inject → login page chhue bina logged in. Smoke suite dhamake se tez.

**Security checks**: session cookie ~Secure~ + ~HttpOnly~ hona chahiye; logout usse delete kare.

==Cookie app ki AAPKI memory hai — QA us memory ko padhta hai, likhta hai, aur check karta hai ki woh raaz rakhe.==`,
      explanation: `### The hotel keycard analogy

The session cookie IS your keycard: the hotel (server) issued it, you show it every time you enter, and it expires at checkout. ~getCookies()~ photocopies your card, ~addCookie()~ hands a copied card to a friend, ~deleteCookie~ is checkout.

### The login-reuse pattern (the practical gold)

~~~
1. Login test (or setup): authenticate once
2. Set<Cookie> cookies = driver.manage().getCookies();
   -> serialize to cookies.json
3. Next test, fresh driver:
   driver.get(baseUrl);              // domain must be loaded FIRST
   for (Cookie c : saved) driver.manage().addCookie(c);
   driver.get(baseUrl + "/dashboard");
   -> logged in. No login page, no 2FA, no OTP wait.
~~~

Why it matters: a 40-test smoke suite where every test logs in (with OTP!) takes 30+ minutes of pure login. With cookie injection, login happens **once** — the suite drops to minutes. (Playwright's ~storageState~ is this same idea, productized.)

### The security checks (the interview gold)

| Check | How | Expected |
|---|---|---|
| Session cookie ~Secure~ flag | inspect via ~getCookieNamed~ / DevTools | ~secure=true~ (HTTPS only) |
| ~HttpOnly~ | try ~document.cookie~ in JS console | session cookie NOT readable by JS → XSS cannot steal it |
| Logout | click logout, then ~getCookies() | session cookie gone (or invalidated server-side) |
| Expiry | check ~getExpiry()~ | reasonable absolute/cap, not year 2099 |
| Scope | cookie ~domain~ / ~path~ | not accidentally set on ~.example.com~ root when it should be scoped |

> WARNING: ~addCookie~ throws ~UnableToAddCookieException~ if the current page
> is a different domain than the cookie's. ==Load the base URL first, then inject
> — this ordering mistake is the #1 bug in every first cookie-reuse attempt.==
> And use the trick on staging with test accounts only — injecting a session you
> scraped from production is a security incident, not a hack.`,
      explanationHi: `### Hotel keycard wali analogy

Session cookie HI aapki keycard hai: hotel (server) ne di, har entry pe dikhao, checkout pe expire. ~getCookies()~ card ki photocopy, ~addCookie()~ dost ko copy dena, ~deleteCookie~ checkout.

### Login-reuse pattern (asli sona)

~~~
1. Login test (ya setup): ek baar authenticate
2. Set<Cookie> cookies = driver.manage().getCookies();
   -> cookies.json mein save
3. Agla test, naya driver:
   driver.get(baseUrl);              // domain PEHLE load hona chahiye
   for (Cookie c : saved) driver.manage().addCookie(c);
   driver.get(baseUrl + "/dashboard");
   -> logged in. Login page nahi, 2FA nahi, OTP wait nahi.
~~~

Kyun matter karta hai: 40-test smoke suite jisme har test login karta hai (OTP samet!) — 30+ minute sirf login. Cookie injection se login **ek baar** — suite minute mein. (Playwright ka ~storageState~ yahi idea product banake hai.)

### Security checks (interview ka sona)

| Check | Kaise | Expected |
|---|---|---|
| Session cookie ~Secure~ flag | ~getCookieNamed~ / DevTools se | ~secure=true~ (sirf HTTPS) |
| ~HttpOnly~ | JS console mein ~document.cookie~ | session cookie JS se padha NA ja sake → XSS chura nahi sakta |
| Logout | logout click, phir ~getCookies()~ | session cookie gaya (ya server-side invalid) |
| Expiry | ~getExpiry()~ dekho | theek absolute/cap, year 2099 nahi |
| Scope | cookie ka ~domain~ / ~path~ | ~.example.com~ root pe galti se na laga ho |

> WARNING: Current page cookie ke domain se alag ho to ~addCookie~
> ~UnableToAddCookieException~ dega. ==Pehle base URL load karo, phir inject —
> yahi ordering ki galti har pehli cookie-reuse attempt mein #1 bug hai.== Aur
> trick sirf staging pe test accounts se — production ka session inject karna
> security incident hai, hack nahi.`,
      diagram: `Login-reuse flow

 test 1 (setup):  login -> getCookies() -> cookies.json
                                     |
 test 2..N:  open baseUrl   <- domain must be loaded FIRST!
             addCookie(each saved cookie)
             open /dashboard -> ALREADY LOGGED IN
             (login page, 2FA, OTP: all skipped)

 logout test: click logout -> getCookies() -> session gone?
              = security check + functional check in one`,
      memoryHook: `Read cookies, inject cookies, but load the domain first — and always check Secure + HttpOnly.`,
      hint: `Why must you load the site before addCookie() works?`,
      tags: `selenium, cookies, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: '// SETUP: login once and save cookies\ndriver.get("https://staging.example.com/login");\n// ... perform login ...\nSet<Cookie> cookies = driver.manage().getCookies();\n// serialize cookies (name, value, domain, path, expiry) to JSON for reuse\n\n// REUSE: fresh driver skips login\nWebDriver driver2 = new ChromeDriver();\ndriver2.get("https://staging.example.com");          // domain first!\ndriver2.manage().addCookie(new Cookie("sid", savedSidValue));\ndriver2.get("https://staging.example.com/dashboard"); // logged in\n\n// SECURITY CHECKS\nCookie sid = driver.manage().getCookieNamed("sid");\n// sid.isSecure() must be true (HTTPS-only)\n// document.cookie must NOT contain sid -> HttpOnly\nString jsCookies = (String) ((JavascriptExecutor) driver)\n        .executeScript("return document.cookie");\n// logout must remove/invalidate session\ndriver.findElement(By.id("logout")).click();\nboolean gone = driver.manage().getCookieNamed("sid") == null;',
    },
  ],
}
