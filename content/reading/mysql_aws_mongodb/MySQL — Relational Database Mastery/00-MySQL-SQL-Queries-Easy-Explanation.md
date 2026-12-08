# MySQL SQL Queries — Aasan Bhasha Mein Poori Explanation

> Ye file [00-MySQL-SQL-Queries-Complete-Guide.md](./00-MySQL-SQL-Queries-Complete-Guide.md) ki **companion** hai. Guide mein queries hain; yahan har cheez ko **bilkul shuru se, aasan Hinglish mein** samjhaya gaya hai — real-life example, query ka line-by-line matlab, aur sample data par **actual output** kya aayega.
>
> **Kaise padhein:** Guide aur ye file side-by-side kholo. Section numbers dono mein same hain (Section 12 = JOINs dono jagah).

---

## Table of Contents

0. [Bilkul Basics — Database, Table, SQL kya hai?](#0-bilkul-basics)
1. [SQL Commands ke Types](#1-sql-commands-ke-types)
2. [Database Commands](#2-database-commands)
3. [Sample Database ko Samjho](#3-sample-database-ko-samjho)
4. [CREATE TABLE & Constraints](#4-create-table--constraints)
5. [ALTER, DELETE vs TRUNCATE vs DROP](#5-alter-delete-vs-truncate-vs-drop)
6. [INSERT aur UPSERT](#6-insert-aur-upsert)
7. [SELECT Basics](#7-select-basics)
8. [WHERE — Filter Lagana](#8-where--filter-lagana)
9. [ORDER BY, LIMIT, Pagination](#9-order-by-limit-pagination)
10. [UPDATE & DELETE](#10-update--delete)
11. [Aggregate, GROUP BY, HAVING](#11-aggregate-group-by-having)
12. [JOINs](#12-joins)
13. [Subqueries](#13-subqueries)
14. [UNION, INTERSECT, EXCEPT](#14-union-intersect-except)
15. [CASE, IF, COALESCE](#15-case-if-coalesce)
16. [String Functions](#16-string-functions)
17. [Date & Time Functions](#17-date--time-functions)
18. [Numeric Functions](#18-numeric-functions)
19. [Window Functions](#19-window-functions)
20. [CTE & Recursive CTE](#20-cte--recursive-cte)
21. [Views](#21-views)
22. [Procedures, Functions, Triggers, Events](#22-procedures-functions-triggers-events)
23. [Transactions](#23-transactions)
24. [Indexes](#24-indexes)
25. [Users & Privileges](#25-users--privileges)
26. [Query Execution Order](#26-query-execution-order)
27. [Top 20 Interview Queries — Logic Samjho](#27-top-20-interview-queries--logic-samjho)
28. [Common Pitfalls — Kyun Galat Hain](#28-common-pitfalls--kyun-galat-hain)
29. [Cheat Sheet Kaise Use Karein](#29-cheat-sheet-kaise-use-karein)

---

## ⚠️ Shuru Karne se Pehle: Data Reset Karna

Guide mein kuch queries data **badal deti hain** (UPDATE, DELETE, ALTER, REPLACE). Unhe chalane ke baad output is file se match nahi karega. Original data wapas chahiye to:

```sql
DROP DATABASE IF EXISTS company_db;
-- phir Guide ke Section 3 ka poora setup script dobara chalao
```

**Is file ke saare outputs original sample data par based hain.** "Aaj ki date" wale examples mein aaj = **2026-11-12** maana hai.

---

## 0. Bilkul Basics

### Database kya hai?

Socho tumhare paas ek **Excel file** hai:

| Excel | Database |
|-------|----------|
| Poori Excel file (workbook) | **Database** (jaise `company_db`) |
| Ek sheet | **Table** (jaise `employees`) |
| Sheet ki ek line | **Row** / Record (ek employee) |
| Sheet ka ek column heading | **Column** / Field (jaise `salary`) |

Fark ye hai ki database **lakhon-crore rows** fast handle karta hai, ek saath bahut log use kar sakte hain, aur rules (jaise "salary negative nahi ho sakti") khud enforce karta hai.

### MySQL kya hai?

MySQL ek **software** hai jo database chalata hai (jaise Excel ek software hai jo spreadsheets chalata hai).

### SQL kya hai?

**SQL (Structured Query Language)** = database se baat karne ki **language**. Tum English jaisa command likhte ho, MySQL use samajh ke kaam karta hai.

```sql
SELECT name FROM employees WHERE salary > 70000;
```

Isko English mein padho: *"employees table se un logon ke naam do jinki salary 70000 se zyada hai."* Bas — SQL itni hi readable hai.

### Query kya hai?

Database ko diya gaya **ek command/sawaal** = query. Har query `;` (semicolon) se khatam hoti hai — jaise sentence full stop se.

### Kuch Chhoti Baatein

- SQL keywords (`SELECT`, `FROM`) **case-insensitive** hain — `select` bhi chalega. Readability ke liye CAPITAL likhte hain.
- Text values **single quotes** mein: `'Pune'`. Numbers bina quotes: `75000`.
- `--` ke baad jo likha hai wo **comment** hai (MySQL ignore karta hai, sirf insaan ke padhne ke liye).

---

## 1. SQL Commands ke Types

**Ek line mein:** SQL commands ko unke "kaam" ke hisaab se 5 group mein baanta gaya hai.

### Real-Life Example — Ek Library

| Group | Library mein kya | SQL Example |
|-------|------------------|-------------|
| **DDL** (Definition) | Naya shelf banana, shelf hataana | `CREATE TABLE`, `DROP TABLE` |
| **DML** (Manipulation) | Shelf mein kitaab rakhna, badalna, nikaalna | `INSERT`, `UPDATE`, `DELETE` |
| **DQL** (Query) | Kitaab dhundh ke padhna | `SELECT` |
| **DCL** (Control) | Kis member ko kaunsa section allowed | `GRANT`, `REVOKE` |
| **TCL** (Transaction) | "Ye saare kaam ek saath pakke karo ya koi bhi nahi" | `COMMIT`, `ROLLBACK` |

### Sabse Important Fark: DDL vs DML

- **DDL** table ke **dhaanche** (structure) se khelta hai — kaunse columns hain, kaunsa data type.
- **DML** table ke **andar ke data** se khelta hai — rows add/change/delete.

### "Implicit Commit" ka Matlab

Normally tum changes karke `ROLLBACK` se undo kar sakte ho. Lekin MySQL mein jaise hi koi **DDL** command (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`) chalti hai:

1. Pehle se chal raha transaction **apne aap commit** (pakka) ho jaata hai.
2. Wo DDL command khud bhi **undo nahi** ho sakti.

Isliye `DROP TABLE` galti se chala diya to `ROLLBACK` se wapas nahi aayega — backup hi bachaega.

---

## 2. Database Commands

**Ek line mein:** Database banana, select karna, dekhna aur delete karna.

| Command | Simple Matlab |
|---------|---------------|
| `SHOW DATABASES;` | "Mere paas kaunse-kaunse databases hain, list dikhao" |
| `CREATE DATABASE company_db;` | "company_db naam ka naya database banao" |
| `CREATE DATABASE IF NOT EXISTS ...` | "Agar pehle se nahi hai tabhi banao" (warna error aata) |
| `USE company_db;` | "Ab se main isi database mein kaam karunga" |
| `SELECT DATABASE();` | "Abhi main kaunse database mein hoon?" |
| `SHOW TABLES;` | "Is database mein kaunsi tables hain?" |
| `DESCRIBE employees;` | "employees table mein kaunse columns hain, unka type kya hai?" |
| `SHOW CREATE TABLE employees;` | "Ye table jis command se bani thi, wo poori command dikhao" |
| `DROP DATABASE IF EXISTS old_db;` | "Ye database poora delete karo" ⚠️ |

### `USE` kyun zaroori hai?

MySQL server par bahut saare databases ho sakte hain. `USE company_db;` ke bina agar tum `SELECT * FROM employees;` likhoge to MySQL poochega — *"kaunse database ki employees?"* (error: No database selected).

### CHARACTER SET aur COLLATE — Aasan Matlab

- **CHARACTER SET `utf8mb4`** = kaunse characters store ho sakte hain. `utf8mb4` mein **sab kuch** aata hai: English, Hindi (नमस्ते), emojis (😀).
  - MySQL ka purana `utf8` sirf 3 bytes per character support karta hai, isliye emojis (4 bytes) usme fail ho jaate hain. Hamesha `utf8mb4` lo.
- **COLLATE `utf8mb4_0900_ai_ci`** = text ko **compare aur sort** kaise karna hai.
  - `ci` = **case insensitive** → `'rahul' = 'RAHUL'` TRUE hoga.
  - `ai` = **accent insensitive** → `'e' = 'é'` TRUE hoga.

---

## 3. Sample Database ko Samjho

**Ek line mein:** Ek chhoti company ka database — departments, employees, customers, products aur orders.

### Tables aur Unka Rishta (Relationship)

```text
departments (1) ────< employees (N)
```

Padhne ka tareeka: **1 department mein bahut (N) employees** ho sakte hain, lekin ek employee ek hi department mein hai. Ise **one-to-many** relationship kehte hain. `────<` ka `<` wala side "many" hai.

```text
employees.manager_id → employees.id (self)
```

Employee ka manager bhi ek employee hi hai — isliye `employees` table **khud ko hi refer** karti hai (self reference).

```text
customers (1) ────< orders (1) ────< order_items (N) >──── (1) products
```

- 1 customer → bahut orders
- 1 order → bahut order_items (ek order mein kai products)
- 1 product → bahut order_items mein aa sakta hai

### `order_items` table kyun chahiye?

Ek order mein Laptop + Mouse dono ho sakte hain. `orders` table ki ek row mein do products kaise rakhoge? Isliye har product ki alag line `order_items` mein jaati hai. Ye "bill ki line items" jaisa hai:

```text
Bill #1 (Ravi)
  1 × Laptop  @ 55000 = 55000
  1 × Mouse   @   500 =   500
  Total               = 55500
```

**`unit_price` alag kyun store kiya, jab `products.price` already hai?** Kyunki price kal badal sakta hai. Order ko yaad rehna chahiye ki **khareedte waqt** kya price tha — jaise purana bill nahi badalta.

### Managers ko Pehle Insert Kyun Kiya?

`manager_id` ek **foreign key** hai jo `employees.id` ko point karta hai. Agar Priya (manager_id = 1) ko pehle insert karte aur Rahul (id 1) abhi exist hi nahi karta, to MySQL error deta: *"id 1 wala employee hai hi nahi!"* Isliye pehle Rahul, Sneha, Neha (jinke manager nahi), phir baaki.

### Saara Sample Data (Yaad Rakhne ke Liye)

**departments**

| id | name | location |
|----|------|----------|
| 1 | IT | Pune |
| 2 | HR | Mumbai |
| 3 | Sales | Delhi |
| 4 | Finance | Bengaluru |

**employees**

| id | name | salary | dept_id | manager_id | hire_date |
|----|------|--------|---------|------------|-----------|
| 1 | Rahul | 90000 | 1 (IT) | NULL | 2019-03-15 |
| 2 | Priya | 75000 | 1 (IT) | 1 (Rahul) | 2020-07-01 |
| 3 | Amit | 75000 | 1 (IT) | 1 (Rahul) | 2021-01-10 |
| 4 | Sneha | 60000 | 2 (HR) | NULL | 2018-11-20 |
| 5 | Vikas | 45000 | 2 (HR) | 4 (Sneha) | 2022-05-05 |
| 6 | Neha | 70000 | 3 (Sales) | NULL | 2019-08-12 |
| 7 | Karan | 52000 | 3 (Sales) | 6 (Neha) | 2023-02-01 |
| 8 | Anjali | 40000 | NULL | NULL | 2024-01-15 |

Saare employees ka `status` = `'ACTIVE'` (default) aur email = `naam@corp.com`.

**customers**

| id | name | city |
|----|------|------|
| 1 | Ravi | Pune |
| 2 | Pooja | Mumbai |
| 3 | Arjun | Delhi |
| 4 | Meera | Pune |

**products**

| id | name | category | price | stock |
|----|------|----------|-------|-------|
| 1 | Laptop | Electronics | 55000 | 10 |
| 2 | Mouse | Electronics | 500 | 200 |
| 3 | Chair | Furniture | 4000 | 30 |
| 4 | Desk | Furniture | 8000 | 15 |
| 5 | Pen | Stationery | 20 | 1000 |

**orders**

| id | customer | order_date | status | total_amount |
|----|----------|------------|--------|--------------|
| 1 | Ravi | 2026-01-05 | DELIVERED | 55500 |
| 2 | Pooja | 2026-01-20 | DELIVERED | 8000 |
| 3 | Ravi | 2026-02-10 | CANCELLED | 4000 |
| 4 | Arjun | 2026-02-15 | PENDING | 1040 |

**order_items**

| order_id | product | quantity | unit_price |
|----------|---------|----------|------------|
| 1 | Laptop | 1 | 55000 |
| 1 | Mouse | 1 | 500 |
| 2 | Desk | 1 | 8000 |
| 3 | Chair | 1 | 4000 |
| 4 | Mouse | 2 | 500 |
| 4 | Pen | 2 | 20 |

### Jaan-Boojh kar Rakhe Gaye "Special Cases"

| Case | Kyun rakha |
|------|-----------|
| **Finance** department mein koi employee nahi | RIGHT JOIN / "khaali department" samajhne ke liye |
| **Anjali** ka koi department nahi (`dept_id = NULL`) | LEFT JOIN aur NULL ka behaviour samajhne ke liye |
| **Meera** ne koi order nahi kiya | "Jinhone kabhi order nahi kiya" type queries ke liye |
| **Priya aur Amit** dono ki salary 75000 | Ranking mein tie (RANK vs DENSE_RANK) samajhne ke liye |
| Order 3 **CANCELLED** hai | Revenue mein cancelled orders hatana sikhne ke liye |

---

## 4. CREATE TABLE & Constraints

**Ek line mein:** Nayi table banana — kaunse columns honge, unme kis type ka data jaayega, aur kya rules honge.

### `employees` Table Line-by-Line

```sql
CREATE TABLE employees (
    id          INT AUTO_INCREMENT PRIMARY KEY,
```
- `id` = column ka naam
- `INT` = poora number (1, 2, 3...)
- `AUTO_INCREMENT` = tumhe id dene ki zaroorat nahi, MySQL khud 1, 2, 3... dega
- `PRIMARY KEY` = ye har row ki **unique pehchaan** hai (do employees ki same id nahi ho sakti, aur khaali bhi nahi)

```sql
    name        VARCHAR(100) NOT NULL,
```
- `VARCHAR(100)` = text, **maximum 100 characters** tak
- `NOT NULL` = naam dena **compulsory** hai (form ka `*` wala field)

```sql
    email       VARCHAR(100) UNIQUE,
```
- `UNIQUE` = do employees ka same email nahi ho sakta

```sql
    salary      DECIMAL(10,2) NOT NULL CHECK (salary > 0),
```
- `DECIMAL(10,2)` = exact number with decimal. **10 total digits, unme se 2 decimal ke baad** → maximum `99999999.99`
- Paise ke liye hamesha `DECIMAL` (FLOAT mein `0.1 + 0.2` jaisi chhoti galtiyan aati hain)
- `CHECK (salary > 0)` = rule: salary 0 ya negative nahi ho sakti

```sql
    dept_id     INT,
    manager_id  INT,
```
- Inme `NOT NULL` nahi hai, isliye ye khaali (NULL) ho sakte hain — Anjali ka dept_id NULL hai

```sql
    hire_date   DATE NOT NULL,
```
- `DATE` = sirf date `'2019-03-15'` (format: saal-mahina-din)

```sql
    status      ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
```
- `ENUM` = sirf yahi values allowed — `'ACTIVE'` ya `'INACTIVE'`. `'HOLIDAY'` daaloge to error.
- `DEFAULT 'ACTIVE'` = insert karte waqt status nahi diya to `'ACTIVE'` apne aap

```sql
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
```
- `TIMESTAMP` = date + time. `DEFAULT CURRENT_TIMESTAMP` = row bante hi us waqt ka time apne aap bhar jaayega

```sql
    CONSTRAINT fk_emp_dept FOREIGN KEY (dept_id) REFERENCES departments(id) ON DELETE SET NULL,
```
- `CONSTRAINT fk_emp_dept` = is rule ka naam (baad mein hataana ho to naam se)
- `FOREIGN KEY (dept_id) REFERENCES departments(id)` = `dept_id` mein sirf wahi value aa sakti hai jo `departments.id` mein exist karti ho. `dept_id = 99` daalo → error, kyunki department 99 hai hi nahi.
- `ON DELETE SET NULL` = agar department delete hua, to uske employees ka `dept_id` NULL ho jaayega (employees delete nahi honge)

### Constraints — Real-Life Examples

| Constraint | Real-life jaisa |
|------------|-----------------|
| `PRIMARY KEY` | Aadhaar number — har insaan ka unique, khaali nahi |
| `AUTO_INCREMENT` | Token machine — agla number apne aap |
| `NOT NULL` | Form ka compulsory field (`*`) |
| `UNIQUE` | Mobile number — do accounts par same nahi |
| `DEFAULT` | Form mein pehle se bhara hua option |
| `CHECK` | "Age 18 se zyada honi chahiye" jaisa rule |
| `FOREIGN KEY` | Admission form mein "class" wahi likh sakte ho jo school mein exist karti ho |

### Composite Primary Key

```sql
PRIMARY KEY (student_id, course_id)
```

**Matlab:** Akela `student_id` unique nahi (ek student kai courses le sakta hai), akela `course_id` bhi unique nahi (ek course mein kai students). Lekin **dono milkar** unique hain — ek student ek course mein ek hi baar enroll ho sakta hai.

| student_id | course_id | Allowed? |
|-----------|-----------|----------|
| 1 | 101 | ✅ |
| 1 | 102 | ✅ (same student, alag course) |
| 2 | 101 | ✅ (alag student, same course) |
| 1 | 101 | ❌ (ye combination pehle se hai) |

### Foreign Key Actions — Hamare Database Mein

| Kya delete kiya | Rule | Kya hoga |
|-----------------|------|----------|
| Department "IT" | `ON DELETE SET NULL` | Rahul, Priya, Amit ka `dept_id` NULL ho jaayega |
| Order 3 | `ON DELETE CASCADE` (order_items par) | Order 3 ka Chair wala item bhi apne aap delete |
| Customer Ravi | Koi action nahi likha = `RESTRICT` | **Error** — Ravi ke orders hain, pehle unhe hatao |

**CASCADE = domino effect** — parent gira to bachche bhi gire. Powerful hai, lekin sochke use karo.

### Table Copy

| Command | Kya copy hota hai |
|---------|-------------------|
| `CREATE TABLE b AS SELECT * FROM a;` | Columns + data. ⚠️ PRIMARY KEY, indexes, foreign keys **copy nahi** hote |
| `CREATE TABLE b LIKE a;` | Sirf khaali structure, indexes ke saath. Data nahi |

### Temporary Table

Ek **kachi copy** jo sirf tumhare current connection ke liye hai. Connection band → table gayab. Koi aur user use dekh bhi nahi sakta. Rough work ke liye best.

---

## 5. ALTER, DELETE vs TRUNCATE vs DROP

### ALTER TABLE — Ghar ka Renovation

Table bana ke baad usme badlaav karna ho (naya column, column ka type badalna) to `ALTER TABLE`.

| Command | Matlab |
|---------|--------|
| `ADD COLUMN phone VARCHAR(15)` | Naya column `phone` jodo (purani rows mein NULL rahega) |
| `ADD COLUMN city ... AFTER email` | Naya column `email` ke theek baad lagao |
| `MODIFY COLUMN phone VARCHAR(20) ...` | Naam wahi, sirf type/rules badlo |
| `CHANGE COLUMN phone mobile VARCHAR(20)` | Naam bhi badlo + type bhi dobara likhna padega |
| `RENAME COLUMN mobile TO phone_number` | Sirf naam badlo (MySQL 8+) |
| `DROP COLUMN phone_number` | Column hatao (uska saara data bhi gaya) |
| `ADD CONSTRAINT uq_emp_email UNIQUE (email)` | Naya rule jodo |
| `DROP FOREIGN KEY fk_emp_manager` | Foreign key rule hatao (naam se) |

**MODIFY vs CHANGE vs RENAME COLUMN — confusion clear:**

```text
MODIFY → "Naam same, type badlo"
CHANGE → "Naam bhi badlo, type bhi (type dobara likhna zaroori)"
RENAME COLUMN → "Sirf naam badlo"
```

### DELETE vs TRUNCATE vs DROP — Notebook Example

Socho tumhari ek **notebook** hai jisme likha hai:

| Command | Notebook ke saath kya kiya | Table ke saath kya hua |
|---------|---------------------------|------------------------|
| `DELETE ... WHERE` | Kuch lines **rubber se mitaayi** | Selected rows gayi, baaki bachi |
| `DELETE` (bina WHERE) | Saari lines ek-ek karke mitaayi | Saari rows gayi, table bachi |
| `TRUNCATE` | Saare **pages phaad diye**, cover rakha | Saari rows gayi (bahut fast), table ka structure bacha |
| `DROP` | Poori **notebook phenk di** | Table hi khatam — structure bhi |

**Table ke points ka matlab:**

- **Rollback:** `DELETE` transaction ke andar undo ho sakta hai. `TRUNCATE`/`DROP` nahi (DDL hain — implicit commit).
- **AUTO_INCREMENT reset:** 100 rows thi, `DELETE` se sab hata di → agla insert id **101** se shuru. `TRUNCATE` ke baad agla id **1** se shuru.
- **Triggers:** `DELETE` har row par trigger chalata hai, `TRUNCATE` nahi (isliye fast).
- **Speed:** `DELETE` row-by-row hataata hai (slow), `TRUNCATE` seedha table khaali karke nayi bana deta hai (fast).

---

## 6. INSERT aur UPSERT

**Ek line mein:** Table mein nayi rows daalna.

### Basic INSERT

```sql
INSERT INTO customers (name, city) VALUES ('Rohit', 'Nagpur');
```

Padho: *"customers table mein, `name` aur `city` column mein, `'Rohit'` aur `'Nagpur'` daalo."*

- `id` nahi diya → AUTO_INCREMENT khud dega (5)
- `created_at` nahi diya → DEFAULT (current time) apne aap

**Column names kyun likhe?** `INSERT INTO customers VALUES (...)` bhi chalta hai, lekin tab har column ki value **sahi order mein** deni padegi. Kal koi naya column jud gaya to purani query toot jaayegi. Column names likhna safe hai.

### Ek Saath Kai Rows

```sql
INSERT INTO customers (name, city) VALUES
('Simran', 'Pune'),
('Dev', 'Mumbai');
```

100 alag INSERT ke bajaye ek INSERT mein 100 rows = bahut fast (database tak ek hi baar jaana padta hai).

### INSERT ... SELECT

```sql
INSERT INTO employees_template (name, email, salary, dept_id, hire_date)
SELECT name, email, salary, dept_id, hire_date
FROM employees
WHERE dept_id = 1;
```

`VALUES` ki jagah ek `SELECT` — jo bhi rows SELECT laaye, wo seedhe nayi table mein chali jaayengi. Yahan IT ke 3 employees (Rahul, Priya, Amit) copy honge.

### `LAST_INSERT_ID()`

Abhi-abhi jo row insert hui, uski auto-generated `id` batata hai. Use case: order insert kiya, ab us order ki id chahiye taaki `order_items` mein daal sako.

### UPSERT — "Hai to Update, Nahi to Insert"

Problem: Row pehle se hai (same PRIMARY KEY ya UNIQUE value), aur tum dobara insert karo → **Duplicate entry error**. Teen tareeke hain:

#### 1) `INSERT IGNORE` — "Hai to chhod do"

```sql
INSERT IGNORE INTO departments (name, location) VALUES ('IT', 'Hyderabad');
```

`departments.name` UNIQUE hai aur `'IT'` pehle se hai → MySQL **chupchaap skip** kar dega (sirf warning). IT ki location Pune hi rahegi.

#### 2) `ON DUPLICATE KEY UPDATE` — "Hai to update kar do"

```sql
INSERT INTO products (id, name, category, price, stock)
VALUES (2, 'Mouse', 'Electronics', 550, 250) AS new
ON DUPLICATE KEY UPDATE
    price = new.price,
    stock = stock + new.stock;
```

- Product id 2 (Mouse) pehle se hai → insert ki jagah **update** hoga
- `AS new` = jo nayi values bheji, unka nickname `new`
- `price = new.price` → price **550** ho jaayega
- `stock = stock + new.stock` → `stock` (purana 200) + `new.stock` (250) = **450**

| | Pehle | Baad mein |
|--|-------|-----------|
| Mouse price | 500 | 550 |
| Mouse stock | 200 | 450 |

Use case: inventory mein naya maal aaya — product hai to stock badhao, nahi hai to naya product banao.

#### 3) `REPLACE` — "Purana hatao, naya daalo"

```sql
REPLACE INTO departments (id, name, location) VALUES (4, 'Finance', 'Chennai');
```

Andar se ye **DELETE + INSERT** karta hai. Danger: delete hone par foreign key actions chal jaate hain. Agar Finance mein employees hote, `ON DELETE SET NULL` ki wajah se unka `dept_id` NULL ho jaata! Isliye `REPLACE` rarely use karo.

---

## 7. SELECT Basics

**Ek line mein:** Table se data **padhna/dekhna**. Ye sabse zyada use hone wali command hai.

### `SELECT *`

`*` = "saare columns". Seekhne ke liye theek, lekin real app mein avoid karo — bekaar columns bhi aate hain (network + memory waste), aur table mein naya column judne par app ka behaviour badal sakta hai.

### Alias (AS) — Nickname

```sql
SELECT name AS employee_name, salary * 12 AS annual_salary
FROM employees;
```

| employee_name | annual_salary |
|---------------|---------------|
| Rahul | 1080000 |
| Priya | 900000 |
| Amit | 900000 |
| ... | ... |

- `salary * 12` = har row ki salary ko 12 se guna (calculation) — table mein data nahi badla, sirf result mein dikhaya
- `AS annual_salary` = result ke column ka naam (warna heading `salary * 12` dikhti)

### Table Alias

```sql
SELECT e.name, e.salary FROM employees e;
```

`employees e` = "employees ko short mein `e` bulao". JOINs mein jab do tables ho aur dono mein `name` column ho, tab `e.name` vs `d.name` se clear hota hai kaunsa.

### DISTINCT — Duplicate Hatao

```sql
SELECT DISTINCT salary FROM employees;
```

8 employees hain lekin Priya aur Amit dono 75000 → result mein **7** unique salaries: 90000, 75000, 60000, 45000, 70000, 52000, 40000.

```sql
SELECT DISTINCT dept_id, status FROM employees;
```

Yahan **dono columns ka combination** unique hota hai, sirf ek column nahi. (Saare ACTIVE hain, to result: (1, ACTIVE), (2, ACTIVE), (3, ACTIVE), (NULL, ACTIVE).)

### Bina Table ke SELECT

```sql
SELECT 10 + 5 AS result, NOW() AS now_time;
```

MySQL ko calculator ki tarah bhi use kar sakte ho. Result: `15` aur current date-time.

---

## 8. WHERE — Filter Lagana

**Ek line mein:** `WHERE` ek **chhanni (filter)** hai — sirf wahi rows aage jaati hain jinke liye condition **TRUE** ho.

### Comparison Operators — Outputs

| Query (WHERE ...) | Result |
|-------------------|--------|
| `salary = 75000` | Priya, Amit |
| `salary >= 70000` | Rahul, Priya, Amit, Neha |
| `salary BETWEEN 50000 AND 80000` | Priya, Amit, Sneha, Neha, Karan |
| `dept_id IN (1, 3)` | Rahul, Priya, Amit, Neha, Karan |
| `dept_id IS NULL` | Anjali |

- `BETWEEN 50000 AND 80000` mein **dono end include** hain — 50000 aur 80000 wale bhi aayenge.
- `IN (1, 3)` = `dept_id = 1 OR dept_id = 3` ka short form.
- `!=` aur `<>` dono ka matlab "barabar nahi" — same cheez.

### AND, OR, NOT

| Query | Matlab | Result |
|-------|--------|--------|
| `dept_id = 1 AND salary > 80000` | **Dono** conditions true | Rahul |
| `dept_id = 1 OR dept_id = 2` | **Koi ek** true | Rahul, Priya, Amit, Sneha, Vikas |
| `NOT dept_id = 1` | IT wale **nahi** | Sneha, Vikas, Neha, Karan |

**Dhyaan do:** `NOT dept_id = 1` mein **Anjali nahi aayi**! Kyunki uska dept_id NULL hai, aur NULL ke saath koi bhi comparison "pata nahi" (UNKNOWN) deta hai — TRUE nahi. (NULL ka poora concept neeche hai.)

### Brackets Kyun Zaroori Hain

`AND` pehle chalta hai, `OR` baad mein (jaise maths mein × pehle, + baad mein).

```sql
-- Bina brackets
WHERE dept_id = 1 OR dept_id = 3 AND salary > 80000
```
MySQL isko aise padhta hai: `dept_id = 1 OR (dept_id = 3 AND salary > 80000)`
→ IT ke **saare** (Rahul, Priya, Amit) + Sales ke 80000 se upar wale (koi nahi) = **Rahul, Priya, Amit**

```sql
-- Brackets ke saath
WHERE (dept_id = 1 OR dept_id = 3) AND salary > 80000
```
→ IT ya Sales mein se jinki salary 80000 se upar = **sirf Rahul**

Ek bracket se result badal gaya. **Rule: AND aur OR saath ho to hamesha brackets lagao.**

### LIKE — Pattern Search

Do special symbols:
- `%` = **kitne bhi characters** (0, 1, ya zyada)
- `_` = **exactly ek character**

| Pattern | Matlab | Hamare data mein result |
|---------|--------|-------------------------|
| `'A%'` | A se shuru, aage kuch bhi | Amit, Anjali |
| `'%a'` | Kuch bhi, end mein a | Priya, Sneha, Neha |
| `'%ar%'` | Kahin bhi "ar" | Karan |
| `'_a%'` | Pehla koi bhi ek letter, doosra "a" | Rahul, Karan |
| `'____'` | Exactly 4 letters (4 underscores) | Amit, Neha |

**Escape (`\%`):** Agar sach mein `%` symbol dhundhna hai (jaise "50% off"), to `\%` likho — warna MySQL use wildcard samjhega.

**Performance:** `LIKE 'Ra%'` fast hai (index use ho sakta hai, jaise dictionary mein "Ra" wala page seedha khol lo). `LIKE '%ul'` slow hai — shuru ka pata nahi, to har row check karni padti hai.

### NULL — Sabse Confusing Cheez, Aasan Bhasha Mein

**NULL ka matlab 0 ya khaali text nahi hai. NULL = "pata nahi" (unknown).**

Socho: Anjali ka department **pata nahi**. Ab koi pooche: *"Kya Anjali ka department = NULL hai?"* Jawab: *"Pata nahi ko pata nahi se compare kaise karoon? — pata nahi!"*

SQL mein bhi yahi hota hai: `dept_id = NULL` ka result TRUE nahi, **UNKNOWN** aata hai. Aur WHERE sirf TRUE wali rows rakhta hai. Isliye:

| Query | Result |
|-------|--------|
| `WHERE dept_id = NULL` | ❌ Koi row nahi (hamesha) |
| `WHERE dept_id IS NULL` | ✅ Anjali |
| `WHERE dept_id IS NOT NULL` | ✅ Baaki 7 |

**Rule: NULL check ke liye hamesha `IS NULL` / `IS NOT NULL`.**

### REGEXP — Advanced Pattern

```sql
WHERE name REGEXP '^[AP]'
```
- `^` = shuruaat
- `[AP]` = A **ya** P
- Matlab: naam A ya P se shuru → **Priya, Amit, Anjali**

---

## 9. ORDER BY, LIMIT, Pagination

### ORDER BY — Sorting

| Query | Matlab |
|-------|--------|
| `ORDER BY salary` | Chhoti se badi (ASC — default) |
| `ORDER BY salary DESC` | Badi se chhoti (DESC = descending) |
| `ORDER BY salary DESC, name ASC` | Pehle salary se; **same salary** ho to naam A-Z |

`ORDER BY salary DESC, name ASC` ka output:

| name | salary |
|------|--------|
| Rahul | 90000 |
| **Amit** | 75000 |
| **Priya** | 75000 |
| Neha | 70000 |
| Sneha | 60000 |
| Karan | 52000 |
| Vikas | 45000 |
| Anjali | 40000 |

Amit aur Priya ki salary same hai, to doosre rule (naam A-Z) se Amit pehle aaya.

### LIMIT — Kitni Rows Chahiye

```sql
SELECT name, salary FROM employees ORDER BY salary DESC LIMIT 3;
```
Top 3: Rahul (90000), aur phir Priya + Amit (75000).

**⚠️ Tie trap:** Priya aur Amit ki salary same hai, to unka aapas ka order **guaranteed nahi**. `LIMIT 3` mein dono aa gaye, lekin `LIMIT 2` hota to Rahul ke saath **Priya aayegi ya Amit — pata nahi**, har baar alag ho sakta hai. Fix order chahiye to tie-breaker do: `ORDER BY salary DESC, id`.

### Pagination — Pages Mein Data Dikhana

Website par "Page 1, 2, 3..." — har page par 3 employees.

```text
OFFSET = (page_number - 1) × page_size
```

| Page | OFFSET | Query | Result (id order) |
|------|--------|-------|-------------------|
| 1 | 0 | `LIMIT 3 OFFSET 0` | Rahul, Priya, Amit |
| 2 | 3 | `LIMIT 3 OFFSET 3` | Sneha, Vikas, Neha |
| 3 | 6 | `LIMIT 3 OFFSET 6` | Karan, Anjali |

- `LIMIT 3 OFFSET 3` = "pehli 3 chhodo, agli 3 do"
- `LIMIT 3, 3` = same cheez short form mein (**pehla number offset, doosra count** — ulta lagta hai, dhyaan rakho)

### Deep OFFSET Slow Kyun Hai? — Keyset Pagination

`OFFSET 1000000` ka matlab: MySQL ko **10 lakh rows padhni** padti hain, phir unhe phenkna padta hai, tab jaake agli 10 deta hai. Jaise kitaab ka page 1000 dhundhne ke liye shuru se ek-ek page palatna.

**Keyset pagination = bookmark lagana:**

```sql
-- Pichle page ki aakhri id 5 thi
SELECT id, name FROM employees WHERE id > 5 ORDER BY id LIMIT 3;
```

Result: Neha (6), Karan (7), Anjali (8). MySQL index se **seedha id 5 ke baad** jump karta hai — kitni bhi badi table ho, fast.

### NULL Sorting

MySQL mein NULL ko "sabse chhota" maana jaata hai: `ASC` mein sabse **upar**, `DESC` mein sabse **neeche**.

---

## 10. UPDATE & DELETE

**Ek line mein:** `UPDATE` = existing rows ka data badalna. `DELETE` = rows hataana.

### UPDATE ka Structure

```sql
UPDATE employees      -- kaunsi table
SET salary = 80000    -- kya badalna hai
WHERE id = 2;         -- kaunsi rows (sirf Priya)
```
Priya: 75000 → **80000**

```sql
UPDATE employees SET salary = salary * 1.10, status = 'ACTIVE' WHERE dept_id = 1;
```
- `salary = salary * 1.10` → "nayi salary = purani salary × 1.10" (10% raise)
- Ek saath kai columns comma se

### CASE ke Saath UPDATE — Alag Logon ko Alag Raise

```sql
UPDATE employees
SET salary = CASE
    WHEN salary < 50000 THEN salary * 1.15   -- 15%
    WHEN salary < 70000 THEN salary * 1.10   -- 10%
    ELSE salary * 1.05                        -- 5%
END;
```

**CASE upar se neeche check karta hai — jo pehli condition TRUE mili, wahi lagegi, baaki skip.**

| Employee | Purani | Kaunsa rule | Nayi |
|----------|--------|-------------|------|
| Anjali | 40000 | < 50000 → 15% | 46000 |
| Vikas | 45000 | < 50000 → 15% | 51750 |
| Karan | 52000 | < 70000 → 10% | 57200 |
| Sneha | 60000 | < 70000 → 10% | 66000 |
| Neha | 70000 | 70000 < 70000? Nahi → ELSE 5% | 73500 |
| Priya, Amit | 75000 | ELSE 5% | 78750 |
| Rahul | 90000 | ELSE 5% | 94500 |

Is query mein WHERE nahi hai — jaan-boojh kar, kyunki sabko raise dena hai.

### JOIN ke Saath UPDATE

```sql
UPDATE employees e
JOIN departments d ON e.dept_id = d.id
SET e.salary = e.salary + 5000
WHERE d.name = 'Sales';
```

Problem: employees table mein department ka **naam** nahi, sirf `dept_id` hai. "Sales walon ko raise do" ke liye departments table jodni padi.
Result: Neha 70000 → 75000, Karan 52000 → 57000.

### DELETE

```sql
DELETE FROM orders WHERE status = 'CANCELLED' AND order_date < '2026-01-01';
```
2026 se pehle ke cancelled orders hatao. (Hamare data mein aisa koi nahi → 0 rows.)

```sql
DELETE oi
FROM order_items oi
JOIN orders o ON oi.order_id = o.id
WHERE o.status = 'CANCELLED';
```
- `DELETE oi` = JOIN mein do tables hain, **sirf `oi` (order_items) ki rows** delete karo, orders ki nahi
- Result: Order 3 (cancelled) ka Chair wala item delete

```sql
DELETE FROM orders WHERE status = 'CANCELLED' ORDER BY id LIMIT 1000;
```
Badi table mein 50 lakh rows ek saath delete karne se database lambe time tak lock/slow ho jaata hai. Isliye **1000-1000 ke batches** mein, loop mein chalate hain.

### Safety Rules — Ye Galti Sabse Common Hai

```sql
UPDATE employees SET status = 'INACTIVE';
```
WHERE bhool gaye → **saare 8 employees INACTIVE**. Koi warning nahi.

**Bachne ke tareeke:**
1. `SET SQL_SAFE_UPDATES = 1;` — iske baad bina key-wale WHERE ke UPDATE/DELETE MySQL block kar dega.
2. Pehle `SELECT * FROM employees WHERE ...` chalao, dekho kaunsi rows aayi, **tab** usi WHERE se UPDATE/DELETE.
3. `START TRANSACTION;` ke andar karo — galti hui to `ROLLBACK;`.

### Error 1093 — Aasan Matlab

```sql
UPDATE employees SET salary = salary + 1000
WHERE salary < (SELECT AVG(salary) FROM employees);   -- ❌ Error 1093
```

MySQL ki dikkat: *"Tum employees table **badal** bhi rahe ho aur usi waqt usi ko **padh** bhi rahe ho — average beech mein badal sakta hai, main confuse ho jaunga."* Isliye mana kar deta hai.

**Fix:**
```sql
WHERE salary < (SELECT avg_sal FROM (SELECT AVG(salary) AS avg_sal FROM employees) t);
```
Andar wala `(SELECT AVG ...) t` ek **derived table** hai — MySQL pehle average nikaal ke ek temporary jagah rakh leta hai (63375), phir update karta hai. Ab confusion nahi.

---

## 11. Aggregate, GROUP BY, HAVING

### Aggregate Functions — Class ke Marks Example

Socho class ke marks ka register hai. Tum poochte ho: kitne students? total marks? average? topper ke marks? — ye sab **bahut rows ko ek number mein** badalte hain. Yahi aggregate functions hain.

```sql
SELECT COUNT(*), COUNT(dept_id), COUNT(DISTINCT salary),
       SUM(salary), AVG(salary), MIN(salary), MAX(salary)
FROM employees;
```

| Function | Result | Kyun |
|----------|--------|------|
| `COUNT(*)` | 8 | Saari rows gino |
| `COUNT(dept_id)` | **7** | Sirf jahan dept_id NULL **nahi** — Anjali chhoot gayi |
| `COUNT(DISTINCT salary)` | 7 | 75000 do baar hai, ek baar gina |
| `SUM(salary)` | 507000 | Sabki salary ka total |
| `AVG(salary)` | 63375 | 507000 ÷ 8 |
| `MIN(salary)` | 40000 | Anjali |
| `MAX(salary)` | 90000 | Rahul |

**`COUNT(*)` vs `COUNT(column)` — interview favourite:** `COUNT(*)` rows ginta hai, `COUNT(col)` sirf wahi rows jinme us column ki value NULL nahi.

**AVG aur NULL:** AVG NULL values ko **ignore** karta hai (unhe 0 nahi maanta). 3 values: 10, 20, NULL → AVG = 15 (30÷2), 10 nahi.

### GROUP BY — Rows ko Dabbon (Buckets) Mein Baantna

```sql
SELECT dept_id, COUNT(*) AS emp_count, AVG(salary) AS avg_salary
FROM employees
GROUP BY dept_id;
```

MySQL andar se ye karta hai:

```text
Step 1: dept_id ke hisaab se dabbe banao
  Dabba NULL : [Anjali 40000]
  Dabba 1    : [Rahul 90000, Priya 75000, Amit 75000]
  Dabba 2    : [Sneha 60000, Vikas 45000]
  Dabba 3    : [Neha 70000, Karan 52000]

Step 2: Har dabbe par COUNT aur AVG lagao → har dabba = 1 row
```

| dept_id | emp_count | avg_salary |
|---------|-----------|------------|
| NULL | 1 | 40000 |
| 1 | 3 | 80000 |
| 2 | 2 | 52500 |
| 3 | 2 | 61000 |

Note: NULL walon ka bhi apna ek alag group banta hai.

### GROUP_CONCAT — Dabbe ke Naam Ek Line Mein

```sql
SELECT dept_id, GROUP_CONCAT(name ORDER BY name SEPARATOR ', ') AS employees
FROM employees GROUP BY dept_id;
```

| dept_id | employees |
|---------|-----------|
| NULL | Anjali |
| 1 | Amit, Priya, Rahul |
| 2 | Sneha, Vikas |
| 3 | Karan, Neha |

### ONLY_FULL_GROUP_BY Error — Kyun?

```sql
SELECT dept_id, name, COUNT(*) FROM employees GROUP BY dept_id;   -- ❌
```

IT ke dabbe mein **3 naam** hain (Rahul, Priya, Amit), lekin result mein IT ki **ek hi row** banegi. MySQL pooch raha hai: *"Us ek row mein kaunsa naam dikhaun? Main random nahi chunta."* Isliye error.

**Rule:** SELECT mein har column ya to **GROUP BY mein ho**, ya kisi **aggregate function ke andar** (COUNT, SUM, MAX, GROUP_CONCAT...).

### HAVING — Dabbon par Filter

`WHERE` rows par filter lagata hai, `HAVING` **dabbon (groups)** par.

```sql
SELECT dept_id, COUNT(*) AS emp_count
FROM employees
GROUP BY dept_id
HAVING COUNT(*) > 2;
```
Sirf woh dabbe jinme 2 se zyada log → **sirf dept 1 (IT, 3 log)**.

### WHERE + GROUP BY + HAVING Ek Saath

```sql
SELECT dept_id, AVG(salary) AS avg_salary
FROM employees
WHERE status = 'ACTIVE'
GROUP BY dept_id
HAVING AVG(salary) > 55000
ORDER BY avg_salary DESC;
```

```text
1. WHERE   → sirf ACTIVE rows (saare 8 active hain, sab bache)
2. GROUP BY → 4 dabbe (NULL, 1, 2, 3)
3. HAVING  → average > 55000 wale dabbe: 1 (80000), 3 (61000)
             HR (52500) aur NULL (40000) hat gaye
4. ORDER BY → badi average pehle
```

| dept_id | avg_salary |
|---------|------------|
| 1 | 80000 |
| 3 | 61000 |

**WHERE vs HAVING ek line mein:** WHERE = "kaun dabbe mein **jaayega**", HAVING = "kaunsa dabba result mein **dikhega**". `WHERE AVG(salary) > ...` error dega, kyunki WHERE ke time dabbe bane hi nahi, to average kiska?

### WITH ROLLUP — Subtotal + Grand Total

```sql
SELECT dept_id, SUM(salary) AS total FROM employees GROUP BY dept_id WITH ROLLUP;
```

| dept_id | total |
|---------|-------|
| NULL | 40000 ← Anjali ka group |
| 1 | 240000 |
| 2 | 105000 |
| 3 | 122000 |
| NULL | **507000** ← Grand Total (ROLLUP ne joda) |

Do NULL dikh rahe hain — confusing! Pehchaan ke liye `GROUPING()` function:

```sql
SELECT IF(GROUPING(dept_id), 'GRAND TOTAL', dept_id) AS dept, SUM(salary) AS total
FROM employees GROUP BY dept_id WITH ROLLUP;
```

`GROUPING(dept_id)` = 1 sirf ROLLUP wali total row ke liye, baaki ke liye 0.

---

## 12. JOINs

### JOIN Kya Hai? — Do Registers Milaana

School mein do register hain:
- **Register A (employees):** naam aur department number
- **Register B (departments):** department number aur department ka naam

Tumhe chahiye: *"Har employee ke saath uske department ka naam."* Tum A ki har line ka department number lete ho, B mein wahi number dhundhte ho, aur dono ko **side-by-side** jod dete ho. Yahi JOIN hai.

```sql
SELECT e.name, d.name AS department
FROM employees e
INNER JOIN departments d ON e.dept_id = d.id;
```

- `FROM employees e` = Register A (nickname `e`)
- `JOIN departments d` = Register B (nickname `d`)
- `ON e.dept_id = d.id` = **milaane ka rule**: A ka dept_id = B ki id

### INNER JOIN — Sirf Jinka Jodi Mila

| name | department |
|------|------------|
| Rahul | IT |
| Priya | IT |
| Amit | IT |
| Sneha | HR |
| Vikas | HR |
| Neha | Sales |
| Karan | Sales |

**7 rows.** Anjali gayab (uska dept_id NULL — koi jodi nahi mili). Finance gayab (koi employee uska dept_id nahi rakhta).

### LEFT JOIN — Left Wali Table ka Sab Kuch

```sql
FROM employees e LEFT JOIN departments d ON e.dept_id = d.id
```

"Left" = `FROM` ke baad wali table (employees). Uski **har row aayegi**, jodi mile ya na mile. Jodi na mile to right side ke columns **NULL**.

| name | department |
|------|------------|
| Rahul | IT |
| ... (7 matched rows) | ... |
| **Anjali** | **NULL** |

**8 rows.** Finance ab bhi nahi aaya (wo right side hai, aur LEFT JOIN right ki sirf matched rows laata hai).

### LEFT JOIN + IS NULL — "Jinka Jodi NAHI Mila"

Ye pattern bahut kaam ka hai:

```sql
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
```

```text
Step 1 (LEFT JOIN):
  Ravi  → order 1
  Ravi  → order 3
  Pooja → order 2
  Arjun → order 4
  Meera → NULL      ← koi order nahi mila, to o.id NULL

Step 2 (WHERE o.id IS NULL):
  Sirf Meera bachi
```

Result: **Meera** — jisne kabhi order nahi kiya. Isi tarah "employees without department" = Anjali.

### RIGHT JOIN — Right Wali Table ka Sab Kuch

```sql
FROM employees e RIGHT JOIN departments d ON e.dept_id = d.id
```

Ab departments (right) ki har row aayegi:

| department | name |
|------------|------|
| IT | Rahul |
| IT | Priya |
| IT | Amit |
| HR | Sneha |
| HR | Vikas |
| Sales | Neha |
| Sales | Karan |
| **Finance** | **NULL** |

Anjali nahi aayi (wo left side ki unmatched row hai).

**Tip:** `A RIGHT JOIN B` = `B LEFT JOIN A`. Zyadatar log sirf LEFT JOIN use karte hain — padhne mein aasan.

### FULL OUTER JOIN — Dono Taraf ka Sab Kuch

MySQL mein `FULL OUTER JOIN` keyword **nahi hai**. Trick: LEFT JOIN ka result + RIGHT JOIN ka result, `UNION` se jodo.

```text
LEFT JOIN  result: 7 matched + Anjali
RIGHT JOIN result: 7 matched + Finance
UNION      → duplicate (7 matched) ek baar → 7 + Anjali + Finance = 9 rows
```

`UNION` duplicates hata deta hai, isliye matched rows do baar nahi aati. (`UNION ALL` lagate to matched rows double ho jaati.)

### SELF JOIN — Table Khud se

Manager bhi employee hi hai, to `employees` table ko **do alag nicknames** dekar do baar use karte hain — jaise ek hi register ki **do photocopy**:

```sql
SELECT e.name AS employee, m.name AS manager
FROM employees e                              -- copy 1: employee ke roop mein
LEFT JOIN employees m ON e.manager_id = m.id; -- copy 2: manager ke roop mein
```

"Employee ka `manager_id` = manager wali copy ki `id`":

| employee | manager |
|----------|---------|
| Rahul | NULL |
| Priya | Rahul |
| Amit | Rahul |
| Sneha | NULL |
| Vikas | Sneha |
| Neha | NULL |
| Karan | Neha |
| Anjali | NULL |

LEFT JOIN isliye ki jinka manager nahi (Rahul, Sneha, Neha, Anjali) wo bhi list mein rahein.

### CROSS JOIN — Har Kisi ka Har Kisi se Jod

```sql
SELECT c.name, p.name FROM customers c CROSS JOIN products p;
```

Koi `ON` rule nahi. 4 customers × 5 products = **20 rows** (Ravi-Laptop, Ravi-Mouse, ..., Meera-Pen). Use: saare combinations banana (jaise har size × har colour). Badi tables par dhyaan — 10,000 × 10,000 = 10 crore rows!

### Multiple Tables — Chain Ki Tarah

```sql
FROM orders o
JOIN customers c    ON o.customer_id = c.id      -- order ka customer
JOIN order_items oi ON oi.order_id = o.id        -- order ki items
JOIN products p     ON oi.product_id = p.id      -- item ka product
```

Ek-ek karke jodte jao, jaise chain:

| order_id | customer | product | quantity | line_total |
|----------|----------|---------|----------|------------|
| 1 | Ravi | Laptop | 1 | 55000 |
| 1 | Ravi | Mouse | 1 | 500 |
| 2 | Pooja | Desk | 1 | 8000 |
| 3 | Ravi | Chair | 1 | 4000 |
| 4 | Arjun | Mouse | 2 | 1000 |
| 4 | Arjun | Pen | 2 | 40 |

### JOIN + GROUP BY — `COUNT(e.id)` vs `COUNT(*)`

```sql
SELECT d.name, COUNT(e.id) AS emp_count
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
GROUP BY d.id, d.name;
```

| name | emp_count |
|------|-----------|
| IT | 3 |
| HR | 2 |
| Sales | 2 |
| Finance | **0** |

LEFT JOIN ke baad Finance ki **ek row** banti hai jisme employee columns NULL hain. `COUNT(*)` us row ko gin leta → Finance = **1 (galat)**. `COUNT(e.id)` NULL ko nahi ginta → **0 (sahi)**.

### ⚠️ LEFT JOIN Trap — Filter ON mein ya WHERE mein?

Sawaal: *"Saare customers dikhao, aur agar unka delivered order hai to wo bhi."*

**Galat:**
```sql
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'DELIVERED'
```
```text
LEFT JOIN ke baad: Ravi-1(DELIVERED), Ravi-3(CANCELLED), Pooja-2(DELIVERED),
                   Arjun-4(PENDING), Meera-NULL
WHERE status = 'DELIVERED': sirf Ravi-1, Pooja-2 bache
```
Arjun aur Meera **gayab** — LEFT JOIN ka poora fayda khatam, ye INNER JOIN ban gaya. (Meera ka status NULL hai, `NULL = 'DELIVERED'` TRUE nahi.)

**Sahi:**
```sql
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'DELIVERED'
```
Ab condition **jodi banate waqt** lagti hai: "sirf delivered orders se jodi banao, na mile to NULL":

| name | order id |
|------|----------|
| Ravi | 1 |
| Pooja | 2 |
| Arjun | NULL |
| Meera | NULL |

**Rule:** LEFT JOIN mein **right table** ki condition `ON` mein daalo, `WHERE` mein nahi.

---

## 13. Subqueries

**Ek line mein:** Query ke andar ek aur query. Andar wali pehle chalti hai, uska result bahar wali use karti hai.

### Scalar Subquery — Ek Number Lautaati Hai

Sawaal: *"Average se zyada kamane wale kaun?"* — Ye do step ka sawaal hai: pehle average nikalo, phir compare karo.

```sql
SELECT name, salary FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees);
```

```text
Step 1: Andar wali query → 63375
Step 2: Bahar wali ban gayi → WHERE salary > 63375
```

Result: **Rahul (90000), Priya (75000), Amit (75000), Neha (70000)**

### IN Subquery — List Lautaati Hai

```sql
SELECT name FROM employees
WHERE dept_id IN (SELECT id FROM departments WHERE location = 'Pune');
```
```text
Step 1: Pune wale departments ki id → (1)
Step 2: WHERE dept_id IN (1) → Rahul, Priya, Amit
```

### EXISTS — "Kam se Kam Ek Mila?"

```sql
SELECT c.name FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
```

Har customer ke liye MySQL poochta hai: *"Kya iska koi order exist karta hai?"* Haan → customer result mein.
Result: **Ravi, Pooja, Arjun**. `NOT EXISTS` → **Meera**.

**`SELECT 1` kyun?** EXISTS ko sirf "hai ya nahi" se matlab hai, kaunsa column laaye usse nahi. Isliye `1` (kuch bhi) likh dete hain.

**EXISTS fast kyun?** Pehla match milte hi ruk jaata hai — Ravi ke 2 orders hain, lekin pehla milte hi "haan" bol diya.

### Correlated Subquery — Har Row ke Liye Alag

Sawaal: *"Kaun apne **khud ke department** ki average se zyada kamata hai?"* — har employee ka department alag hai, to average bhi har baar alag.

```sql
SELECT e.name, e.salary, e.dept_id
FROM employees e
WHERE e.salary > (
    SELECT AVG(e2.salary) FROM employees e2
    WHERE e2.dept_id = e.dept_id     -- ← bahar wali row ka dept_id use kiya
);
```

```text
Rahul (IT)   → IT ka avg 80000    → 90000 > 80000 ✅
Priya (IT)   → IT ka avg 80000    → 75000 > 80000 ❌
Amit (IT)    → 80000              → ❌
Sneha (HR)   → HR ka avg 52500    → 60000 > 52500 ✅
Vikas (HR)   → 52500              → ❌
Neha (Sales) → Sales ka avg 61000 → 70000 > 61000 ✅
Karan (Sales)→ 61000              → ❌
Anjali (NULL)→ e2.dept_id = NULL kabhi TRUE nahi → avg NULL → ❌
```

Result: **Rahul, Sneha, Neha**. "Correlated" = andar wali query bahar wali row se **judi** hai, isliye har row ke liye dobara chalti hai (badi tables par slow ho sakti hai — wahan JOIN/window function better).

### Derived Table — FROM mein Subquery

```sql
SELECT dept_id, avg_salary
FROM (
    SELECT dept_id, AVG(salary) AS avg_salary FROM employees GROUP BY dept_id
) AS dept_avg
WHERE avg_salary > 55000;
```

Andar wali query ek **temporary table** bana deti hai (dept-wise averages), phir bahar wali usse normal table ki tarah padhti hai. Result: dept 1 (80000), dept 3 (61000).
**Alias (`AS dept_avg`) compulsory hai** — har table ka naam hona chahiye, MySQL bina naam ke error deta hai.

### ANY / ALL

HR ki salaries: **60000, 45000**

| Query | Matlab | Effectively | Result |
|-------|--------|-------------|--------|
| `salary > ANY (HR salaries)` | Kisi **ek** HR wale se bhi zyada | `> 45000` (sabse chhoti) | Rahul, Priya, Amit, Sneha, Neha, Karan |
| `salary > ALL (HR salaries)` | **Saare** HR walon se zyada | `> 60000` (sabse badi) | Rahul, Priya, Amit, Neha |

### NOT IN + NULL Trap — Aasan Explanation

Sawaal: *"Kaun manager **nahi** hai?"*

```sql
WHERE id NOT IN (SELECT manager_id FROM employees)
```

`manager_id` ki values: `NULL, 1, 1, NULL, 4, NULL, 6, NULL`. To query ban gayi:

```text
id NOT IN (1, 4, 6, NULL)
= id != 1 AND id != 4 AND id != 6 AND id != NULL
                                       ↑
                         "id != NULL" hamesha UNKNOWN
→ poori condition kabhi TRUE nahi → 0 rows!
```

Ek NULL ne poori query bigaad di. **Fix:** `NOT EXISTS` use karo (NULL se fark nahi padta), ya subquery mein `WHERE manager_id IS NOT NULL` lagao.
Sahi result: **Priya, Amit, Vikas, Karan, Anjali**.

---

## 14. UNION, INTERSECT, EXCEPT

### JOIN vs UNION — Sabse Bada Fark

| | JOIN | UNION |
|--|------|-------|
| Tables kaise judti hain | **Side-by-side** (columns badhte hain) | **Upar-neeche** (rows badhti hain) |
| Example | Employee + uske department ka naam | Customers ki cities + departments ki locations ek list mein |

### Hamare Data

```text
customers.city       : Pune, Mumbai, Delhi, Pune
departments.location : Pune, Mumbai, Delhi, Bengaluru
```

| Operation | Matlab | Result |
|-----------|--------|--------|
| `UNION` | Dono lists jodo, duplicate hatao | Pune, Mumbai, Delhi, Bengaluru (4) |
| `UNION ALL` | Dono lists jodo, duplicate rakho | 8 rows |
| `INTERSECT` | Jo **dono** mein hai | Pune, Mumbai, Delhi |
| `EXCEPT` | Pehli mein hai, doosri mein nahi | (locations − cities) → Bengaluru |

**Rules:**
- Dono SELECT mein **columns ki ginti same** honi chahiye (1 = 1, 2 = 2).
- Result ke column ka naam **pehli query** se aata hai.
- `UNION` duplicates hataane ke liye extra kaam karta hai → `UNION ALL` fast hai. Duplicate possible hi nahi ya chahiye, to `UNION ALL` lo.
- `INTERSECT`/`EXCEPT` MySQL **8.0.31+** mein hi hain.

---

## 15. CASE, IF, COALESCE

### CASE — SQL ka if-else

```sql
CASE
    WHEN salary >= 80000 THEN 'High'
    WHEN salary >= 55000 THEN 'Medium'
    ELSE 'Low'
END AS salary_band
```

Java/JS ke `if-else if-else` jaisa. **Upar se neeche — pehla TRUE mila, wahi answer.**

| name | salary | salary_band | Kyun |
|------|--------|-------------|------|
| Rahul | 90000 | High | ≥ 80000 |
| Priya | 75000 | Medium | 80000 nahi, ≥ 55000 haan |
| Amit | 75000 | Medium | |
| Sneha | 60000 | Medium | |
| Vikas | 45000 | Low | dono nahi → ELSE |
| Neha | 70000 | Medium | |
| Karan | 52000 | Low | |
| Anjali | 40000 | Low | |

**Simple CASE** — ek column ki value dekh ke:
```sql
CASE dept_id WHEN 1 THEN 'Tech' WHEN 2 THEN 'People' ELSE 'Other' END
```
Java ka `switch` jaisa. Dept 3 aur NULL dono → `'Other'`.

### Conditional Aggregation (Pivot) — Trick Samjho

```sql
SUM(CASE WHEN salary >= 60000 THEN 1 ELSE 0 END) AS high_earners
```

**Trick:** CASE har row ke liye `1` (condition true) ya `0` deta hai. Phir `SUM` un 1s ko jod deta hai = **kitni rows condition match karti hain**.

```text
IT dabba: Rahul 90000→1, Priya 75000→1, Amit 75000→1 → SUM = 3
```

| dept_id | high_earners | low_earners |
|---------|--------------|-------------|
| NULL | 0 | 1 |
| 1 | 3 | 0 |
| 2 | 1 | 1 |
| 3 | 1 | 1 |

Isse alag-alag counts **ek hi row mein columns** ki tarah aa jaate hain — reports ke liye bahut kaam ka.

### IF, IFNULL, COALESCE, NULLIF

| Function | Aasan Matlab | Example |
|----------|--------------|---------|
| `IF(cond, a, b)` | Chhota if-else (sirf do options) | `IF(salary > 60000, 'Y', 'N')` → Rahul 'Y', Vikas 'N' |
| `IFNULL(a, b)` | "a NULL hai to b de do" | `IFNULL(dept_id, 0)` → Anjali ka 0 |
| `COALESCE(a, b, c)` | "Pehli value jo NULL nahi hai" | `COALESCE(phone, email, 'N/A')` → phone na ho to email, wo bhi na ho to 'N/A' |
| `NULLIF(a, b)` | "a aur b barabar hain to NULL de do" | `NULLIF(qty, 0)` → qty 0 hai to NULL |

**NULLIF ka asli use — zero se divide:** `100 / 0` maths mein galat hai. MySQL default mein NULL de deta hai (warning ke saath), lekin doosre databases error dete hain aur strict mode mein INSERT/UPDATE fail ho sakta hai. `100 / NULLIF(qty, 0)` likhne se intent clear hai: "qty 0 hai to result NULL".

(Guide mein `some_table` sirf example naam hai, sample database ki table nahi.)

---

## 16. String Functions

**Ek line mein:** Text (string) ke saath kaam karne ke tools — jodna, todna, badalna, dhundhna.

**Yaad rakho: MySQL mein position 1 se shuru hoti hai, 0 se nahi** (Java/JS se alag).

```text
H e l l o
1 2 3 4 5
SUBSTRING('Hello', 2, 3) → position 2 se, 3 characters → "ell"
```

### Har Function Ek Line Mein

| Function | Kya karta hai |
|----------|---------------|
| `CONCAT('Hi ', name)` | Text jodta hai → "Hi Rahul" |
| `CONCAT_WS('-', 'A', 'B')` | Beech mein separator lagake jodta hai → "A-B" (WS = With Separator) |
| `UPPER` / `LOWER` | CAPITAL / small |
| `LENGTH` | **Bytes** ginta hai |
| `CHAR_LENGTH` | **Letters** ginta hai |
| `LEFT('Hello', 2)` | Shuru ke 2 → "He" |
| `RIGHT('Hello', 2)` | Aakhri 2 → "lo" |
| `TRIM('  hi  ')` | Dono taraf ke spaces hata deta hai → "hi" |
| `REPLACE('a-b', '-', '_')` | "-" ko "_" se badlo → "a_b" |
| `INSTR('hello', 'l')` | Pehla "l" kahan hai → 3 |
| `LPAD('7', 3, '0')` | Left side '0' bharo jab tak length 3 na ho → "007" |
| `REVERSE('abc')` | Ulta → "cba" |
| `FORMAT(1234567.8, 2)` | Commas + 2 decimal → "1,234,567.80" |

### LENGTH vs CHAR_LENGTH

`'हि'` mein **2 letters** hain, lekin utf8mb4 mein har Hindi letter **3 bytes** leta hai:
- `CHAR_LENGTH('हि')` = **2** (letters)
- `LENGTH('हि')` = **6** (bytes)

English mein dono same aate hain (1 letter = 1 byte). Isliye "naam kitne letters ka hai" check karna ho to `CHAR_LENGTH` use karo.

### SUBSTRING_INDEX — Email Todna

```sql
SUBSTRING_INDEX('rahul@corp.com', '@', 1)    -- 'rahul'
SUBSTRING_INDEX('rahul@corp.com', '@', -1)   -- 'corp.com'
```
- `1` = **pehle** `@` se **pehle** ka hissa
- `-1` = **aakhri** `@` ke **baad** ka hissa (minus = right se ginna)

| email | username | domain |
|-------|----------|--------|
| rahul@corp.com | rahul | corp.com |
| priya@corp.com | priya | corp.com |

### Functions ke Andar Functions

```sql
CONCAT(UPPER(LEFT(name, 1)), LOWER(SUBSTRING(name, 2)))
```
Andar se bahar padho, naam `'rAHUL'` maan ke:
```text
LEFT(name, 1)       → 'r'      → UPPER → 'R'
SUBSTRING(name, 2)  → 'AHUL'   → LOWER → 'ahul'
CONCAT('R', 'ahul') → 'Rahul'
```

```sql
CONCAT('EMP-', LPAD(id, 3, '0'))
```
id 1 → LPAD → '001' → 'EMP-001'. id 8 → 'EMP-008'.

---

## 17. Date & Time Functions

### Date Types Yaad Karo

| Type | Kya store karta hai | Example |
|------|---------------------|---------|
| `DATE` | Sirf date | `2019-03-15` |
| `TIME` | Sirf time | `22:35:10` |
| `DATETIME` / `TIMESTAMP` | Date + time | `2019-03-15 10:30:00` |

MySQL date ka format hamesha **saal-mahina-din** (`YYYY-MM-DD`) hota hai.

### Aaj ki Date/Time

| Function | Result (aaj 2026-11-12 raat 10:35 maan ke) |
|----------|--------------------------------------------|
| `NOW()` | 2026-11-12 22:35:10 |
| `CURDATE()` | 2026-11-12 |
| `CURTIME()` | 22:35:10 |

### Date ke Hisse Nikalna — Rahul (`2019-03-15`)

| Function | Result |
|----------|--------|
| `YEAR(hire_date)` | 2019 |
| `MONTH(hire_date)` | 3 |
| `DAY(hire_date)` | 15 |
| `MONTHNAME(hire_date)` | March |
| `DAYNAME(hire_date)` | Friday |
| `QUARTER(hire_date)` | 1 (Jan-Mar = Q1) |
| `EXTRACT(YEAR_MONTH FROM hire_date)` | 201903 |

### Date mein Jodna/Ghatana

| Query | Result | Matlab |
|-------|--------|--------|
| `DATE_ADD('2026-01-31', INTERVAL 1 MONTH)` | 2026-02-28 | Feb mein 31 nahi hota, to MySQL mahine ka aakhri din de deta hai |
| `DATE_SUB(CURDATE(), INTERVAL 7 DAY)` | 2026-11-05 | 7 din pehle |
| `CURDATE() + INTERVAL 30 DAY` | 2026-12-12 | 30 din baad (short form) |
| `LAST_DAY('2026-02-10')` | 2026-02-28 | Us mahine ka aakhri din |

### Do Dates ka Difference

```sql
DATEDIFF('2026-03-01', '2026-02-01')   -- 28
```
**Order dhyaan se: (baad wali date, pehle wali date).** Ulta likhoge to -28 aayega. Ye sirf **din** deta hai.

```sql
TIMESTAMPDIFF(YEAR, hire_date, CURDATE())
```
Kisi bhi unit (YEAR, MONTH, DAY, HOUR) mein. **Order: (unit, pehle wali, baad wali)** — DATEDIFF se ulta!

| name | hire_date | experience_years (aaj 2026-11-12) |
|------|-----------|-----------------------------------|
| Sneha | 2018-11-20 | 7 (8 saal 20 Nov ko poore honge) |
| Rahul | 2019-03-15 | 7 |
| Neha | 2019-08-12 | 7 |
| Priya | 2020-07-01 | 6 |
| Amit | 2021-01-10 | 5 |
| Vikas | 2022-05-05 | 4 |
| Karan | 2023-02-01 | 3 |
| Anjali | 2024-01-15 | 2 |

`TIMESTAMPDIFF` sirf **poore** saal ginta hai — adhoora saal nahi.

### DATE_FORMAT — Date ko Apne Format Mein Dikhana

```sql
DATE_FORMAT('2019-03-15', '%d-%m-%Y')   -- 15-03-2019
```
`%` wale codes ko actual value se badal deta hai: `%d` → 15, `%m` → 03, `%Y` → 2019. Beech ke `-` waise hi rehte hain.

**STR_TO_DATE** iska ulta: text `'15/03/2019'` ko asli DATE mein badalta hai — batana padta hai text kis format mein hai (`'%d/%m/%Y'`).

### Month-wise Revenue

```sql
SELECT DATE_FORMAT(order_date, '%Y-%m') AS month, SUM(total_amount) AS revenue
FROM orders WHERE status <> 'CANCELLED'
GROUP BY month ORDER BY month;
```

```text
Cancelled (order 3) hataya → order 1, 2, 4 bache
'%Y-%m' se har date ko "2026-01" jaisa banaya → mahine ke dabbe:
  2026-01: 55500 + 8000 = 63500
  2026-02: 1040
```

| month | revenue |
|-------|---------|
| 2026-01 | 63500 |
| 2026-02 | 1040 |

### Index Wala Performance Tip

```sql
WHERE YEAR(order_date) = 2026          -- ❌ slow
WHERE order_date >= '2026-01-01' AND order_date < '2027-01-01'   -- ✅ fast
```

Index sorted dates ki list hai (jaise phonebook). Pehli query mein MySQL ko **har row ka YEAR() calculate** karna padta hai, index kaam nahi aata. Doosri mein MySQL index mein seedha 2026-01-01 par jump karke 2027 se pehle ruk jaata hai.

---

## 18. Numeric Functions

| Function | Example | Result | Aasan Matlab |
|----------|---------|--------|--------------|
| `ROUND(123.456, 2)` | | 123.46 | 2 decimal tak **round** (5 ya upar to upar) |
| `TRUNCATE(123.456, 2)` | | 123.45 | 2 decimal ke baad **kaat do** (round nahi) |
| `CEIL(4.1)` | | 5 | Hamesha **upar** wala poora number |
| `FLOOR(4.9)` | | 4 | Hamesha **neeche** wala poora number |
| `ABS(-10)` | | 10 | Minus hata do |
| `MOD(10, 3)` | | 1 | Bhaag dene ke baad **bacha hua** (remainder) |
| `POWER(2, 10)` | | 1024 | 2 ki power 10 |
| `SQRT(16)` | | 4 | Square root |
| `RAND()` | | 0.73... | 0 aur 1 ke beech random number |

**MOD ka common use:** Even/odd check — `MOD(id, 2) = 0` matlab even.

**CEIL ka common use:** Pages ginna — 23 items, 10 per page → `CEIL(23/10)` = 3 pages.

```sql
SELECT name, ROUND(salary / 12, 2) AS monthly_salary FROM employees;
```
Rahul: 90000/12 = **7500.00**, Karan: 52000/12 = 4333.333... → **4333.33**.

**`ORDER BY RAND()` badi table par slow kyun?** Har row ko random number dena padta hai, phir poori table sort — 10 lakh rows ho to 10 lakh numbers sort.

---

## 19. Window Functions

### GROUP BY vs Window Function — Marksheet Example

- **GROUP BY:** Principal ko ek sheet do jisme har class ka **sirf average** ho. Students ke naam gayab — rows collapse ho gayi.
- **Window function:** Har student ki marksheet par **uske marks + uski class ka average** dono likh do. Har student ki row bachi, saath mein group ki info bhi.

```sql
SELECT name, dept_id, salary,
       AVG(salary) OVER (PARTITION BY dept_id) AS dept_avg
FROM employees;
```

| name | dept_id | salary | dept_avg |
|------|---------|--------|----------|
| Rahul | 1 | 90000 | 80000 |
| Priya | 1 | 75000 | 80000 |
| Amit | 1 | 75000 | 80000 |
| Sneha | 2 | 60000 | 52500 |
| Vikas | 2 | 45000 | 52500 |
| Neha | 3 | 70000 | 61000 |
| Karan | 3 | 52000 | 61000 |
| Anjali | NULL | 40000 | 40000 |

8 ki 8 rows bachi — GROUP BY hota to sirf 4 rows aati.

### `OVER (...)` ke Hisse

| Hissa | Matlab |
|-------|--------|
| `OVER ()` | Poori table ek hi "window" hai |
| `PARTITION BY dept_id` | Har department ki **alag window** (GROUP BY jaisa, lekin rows collapse nahi hoti) |
| `ORDER BY salary DESC` | Window ke andar kis order mein chalna hai (ranking, running total ke liye zaroori) |
| `ROWS BETWEEN 1 PRECEDING AND CURRENT ROW` | Har row ke liye kitni rows dekhni hain (pichli 1 + current) |

### ROW_NUMBER, RANK, DENSE_RANK — Race Example

Race mein Priya aur Amit **ek saath** doosre number par aaye. Teesra kaun?

| Function | Rahul | Priya | Amit | Neha | Sneha | Rule |
|----------|-------|-------|------|------|-------|------|
| `ROW_NUMBER()` | 1 | 2 | 3 | 4 | 5 | Tie ho to bhi alag number (seedhi ginti) |
| `RANK()` | 1 | 2 | 2 | **4** | 5 | Tie = same rank, phir **gap** (Olympics jaisa — do silver ke baad bronze nahi, 4th) |
| `DENSE_RANK()` | 1 | 2 | 2 | **3** | 4 | Tie = same rank, **gap nahi** |

**Kab kaunsa:**
- "Exactly top 3 rows chahiye" → `ROW_NUMBER`
- "3rd highest **salary** (value)" → `DENSE_RANK`
- "Competition jaisa ranking" → `RANK`

### PARTITION BY ke Saath Ranking

```sql
DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS dept_rank
```
Har department mein ranking **1 se dobara shuru** hoti hai:

| name | dept_id | salary | dept_rank |
|------|---------|--------|-----------|
| Anjali | NULL | 40000 | 1 |
| Rahul | 1 | 90000 | 1 |
| Priya | 1 | 75000 | 2 |
| Amit | 1 | 75000 | 2 |
| Sneha | 2 | 60000 | 1 |
| Vikas | 2 | 45000 | 2 |
| Neha | 3 | 70000 | 1 |
| Karan | 3 | 52000 | 2 |

### LAG / LEAD — Pichli / Agli Row

```sql
SELECT id, order_date, total_amount,
       LAG(total_amount)  OVER (ORDER BY order_date) AS prev_amount,
       LEAD(total_amount) OVER (ORDER BY order_date) AS next_amount
FROM orders;
```

| id | order_date | total_amount | prev_amount | next_amount |
|----|------------|--------------|-------------|-------------|
| 1 | 2026-01-05 | 55500 | NULL | 8000 |
| 2 | 2026-01-20 | 8000 | 55500 | 4000 |
| 3 | 2026-02-10 | 4000 | 8000 | 1040 |
| 4 | 2026-02-15 | 1040 | 4000 | NULL |

Pehli row ka "pichla" nahi hai → NULL. Aakhri ka "agla" nahi → NULL.
Use: "pichle mahine se kitni growth hui" (`amount - LAG(amount)`).

### Running Total & Moving Average

```sql
SUM(total_amount) OVER (ORDER BY order_date) AS running_total
AVG(total_amount) OVER (ORDER BY order_date ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS moving_avg_2
```

| order_date | amount | running_total | moving_avg_2 |
|------------|--------|---------------|--------------|
| 01-05 | 55500 | 55500 | 55500 (sirf khud) |
| 01-20 | 8000 | 63500 (55500+8000) | 31750 ((55500+8000)/2) |
| 02-10 | 4000 | 67500 | 6000 ((8000+4000)/2) |
| 02-15 | 1040 | 68540 | 2520 ((4000+1040)/2) |

- **Running total** = ab tak ka total (bank passbook ka balance jaisa)
- **Moving average** = sirf pichli 1 + current row ka average — window "khisakti" rehti hai

### Baaki Window Functions

| Function | Aasan Matlab |
|----------|--------------|
| `NTILE(4)` | Rows ko 4 barabar hisson mein baanto (top 25%, next 25%...) |
| `FIRST_VALUE(col)` | Window ki pehli row ki value (jaise dept ka topper) |
| `LAST_VALUE(col)` | Window ki aakhri value (frame dhyaan se — default frame sirf current row tak jaata hai) |
| `PERCENT_RANK()` | Rank ko 0 se 1 ke beech mein (percentile jaisa) |

### Window Function WHERE mein Kyun Nahi?

```sql
WHERE ROW_NUMBER() OVER (...) = 1   -- ❌ Error
```
WHERE pehle chalta hai, window functions baad mein (Section 26). WHERE ke time ranking bani hi nahi. Isliye CTE/subquery mein ranking banao, phir bahar filter lagao (Section 20).

---

## 20. CTE & Recursive CTE

### CTE Kya Hai? — Rough Work ko Naam Dena

Maths mein lambi problem ho to pehle rough work karte ho: *"Maan lo x = ..."*, phir x use karte ho. CTE wahi hai — ek query ke result ko **naam** do, phir use table ki tarah use karo.

```sql
WITH dept_avg AS (                       -- "maan lo dept_avg = ye result"
    SELECT dept_id, AVG(salary) AS avg_salary
    FROM employees GROUP BY dept_id
)
SELECT e.name, e.salary, d.avg_salary    -- ab dept_avg ko table ki tarah use karo
FROM employees e
JOIN dept_avg d ON e.dept_id = d.dept_id
WHERE e.salary > d.avg_salary;
```

```text
Step 1 (CTE): dept_avg = { 1: 80000, 2: 52500, 3: 61000, NULL: 40000 }
Step 2: Har employee ko uske dept ke average se jodo, zyada wale rakho
```

| name | salary | avg_salary |
|------|--------|------------|
| Rahul | 90000 | 80000 |
| Sneha | 60000 | 52500 |
| Neha | 70000 | 61000 |

Ye Section 13 ki correlated subquery jaisa hi result hai, lekin padhna **bahut aasan** hai.

**CTE vs Subquery:** Kaam same, lekin CTE **upar naam ke saath** likha hota hai (kahani ki tarah upar se neeche padho), aur ek CTE ko query mein **kai baar** use kar sakte ho.

### Multiple CTEs — Step by Step Pipeline

```sql
WITH
order_totals AS (...),   -- Step 1: har customer ka total (cancelled chhod ke)
ranked AS (...)          -- Step 2: Step 1 ke result par ranking
SELECT ...               -- Step 3: naam jodo
```

```text
order_totals: Ravi(1) 55500, Pooja(2) 8000, Arjun(3) 1040   (Meera ka koi order nahi)
ranked:       Ravi rank 1, Pooja rank 2, Arjun rank 3
```

| name | spent | rnk |
|------|-------|-----|
| Ravi | 55500 | 1 |
| Pooja | 8000 | 2 |
| Arjun | 1040 | 3 |

Har CTE pichle CTE ko use kar sakta hai — jaise assembly line.

### CTE se Window Function Filter

```sql
WITH ranked AS (
    SELECT name, dept_id, salary,
           ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn
    FROM employees WHERE dept_id IS NOT NULL
)
SELECT name, dept_id, salary FROM ranked WHERE rn = 1;
```
CTE ke andar ranking ban gayi (`rn` ek normal column ban gaya), ab bahar WHERE laga sakte ho. Result: **Rahul (IT), Sneha (HR), Neha (Sales)**.

### Recursive CTE — Seedhi (Ladder) Chadhna

Recursive = **khud ko baar-baar call karna**. Teen hisse:

```sql
WITH RECURSIVE nums AS (
    SELECT 1 AS n              -- 1) ANCHOR: pehli seedhi (start)
    UNION ALL
    SELECT n + 1 FROM nums     -- 2) RECURSIVE: pichli seedhi se agli banao
    WHERE n < 10               -- 3) STOP: kab rukna hai
)
SELECT n FROM nums;
```

```text
Round 1 (anchor):   n = 1
Round 2: 1 < 10 ✓ → n = 2
Round 3: 2 < 10 ✓ → n = 3
...
Round 10: 9 < 10 ✓ → n = 10
Round 11: 10 < 10 ✗ → ruk jao
Result: 1, 2, 3, ..., 10
```

**Stop condition bhool gaye?** Infinite loop → MySQL 1000 rounds (`cte_max_recursion_depth`) ke baad error de deta hai.

### Org Chart — Recursive CTE ka Asli Use

Sawaal: *"Har employee kis level par hai aur uski reporting chain kya hai?"* — kitne levels honge pata nahi, isliye normal JOIN se nahi hoga.

```text
Anchor (level 1): jinka koi manager nahi → Rahul, Sneha, Neha, Anjali
Round 2 (level 2): jinka manager level 1 mein hai →
                   Priya, Amit (Rahul ke), Vikas (Sneha ka), Karan (Neha ka)
Round 3: jinka manager level 2 mein hai → koi nahi → ruk gaya
```

| name | level | path |
|------|-------|------|
| Anjali | 1 | Anjali |
| Neha | 1 | Neha |
| Karan | 2 | Neha > Karan |
| Rahul | 1 | Rahul |
| Amit | 2 | Rahul > Amit |
| Priya | 2 | Rahul > Priya |
| Sneha | 1 | Sneha |
| Vikas | 2 | Sneha > Vikas |

`ORDER BY path` se tree jaisi shape aati hai — har manager ke neeche uski team.

**`CAST(name AS CHAR(200))` kyun?** Column ka size **anchor** wali row se tay hota hai ("Rahul" = chhota). Recursive rounds mein path lamba hota jaata hai ("Rahul > Priya"). Pehle se bada size (200) de diya taaki lamba path cut na ho / error na aaye.

---

## 21. Views

### View Kya Hai? — Saved Search

Phone mein tum ek search filter save kar lete ho — "Unread emails from boss". Har baar kholne par **latest** emails dikhte hain, emails ki copy nahi bani. **View bhi yahi hai — ek saved SELECT query jo table jaisi dikhti hai, lekin khud data store nahi karti.**

```sql
CREATE VIEW v_employee_details AS
SELECT e.id, e.name, e.salary, d.name AS department, m.name AS manager
FROM employees e
LEFT JOIN departments d ON e.dept_id = d.id
LEFT JOIN employees m   ON e.manager_id = m.id;
```

Ab 3-table JOIN baar-baar likhne ki zaroorat nahi:

```sql
SELECT * FROM v_employee_details WHERE department = 'IT';
```

| id | name | salary | department | manager |
|----|------|--------|------------|---------|
| 1 | Rahul | 90000 | IT | NULL |
| 2 | Priya | 75000 | IT | Rahul |
| 3 | Amit | 75000 | IT | Rahul |

Kal Priya ki salary badli → view mein bhi **apne aap** nayi dikhegi (kyunki view har baar asli table se padhta hai).

### Views ke Fayde — Examples

| Fayda | Example |
|-------|---------|
| **Simplicity** | Junior developer ko complex JOIN nahi samajhna, bas view se SELECT |
| **Security** | Reception wale user ko ek view do jisme naam + department ho, **salary nahi**. Table ka access mat do |
| **Abstraction** | Table ka structure badla, view ki query update kar di — app ko pata bhi nahi chala |

### WITH CHECK OPTION

```sql
CREATE VIEW v_it_employees AS
SELECT * FROM employees WHERE dept_id = 1
WITH CHECK OPTION;
```
Is view ke through agar koi `dept_id = 2` wala employee insert/update kare → **error**. View ka rule hai "sirf IT", to view ke raaste IT ke bahar ka data nahi ghus sakta.

| Command | Matlab |
|---------|--------|
| `CREATE OR REPLACE VIEW` | Hai to badal do, nahi hai to bana do |
| `DROP VIEW IF EXISTS` | View hatao (asli table ka data safe rehta hai) |

---

## 22. Procedures, Functions, Triggers, Events

### DELIMITER — Pehle Ye Samjho

Normally `;` = "command khatam, chalao". Lekin procedure ke **andar** bhi kai `;` hote hain. Agar `;` dekhte hi MySQL chala de, to aadha procedure hi chalega.

```sql
DELIMITER $$          -- "ab se command ka end $$ hai, ; nahi"
CREATE PROCEDURE ...
BEGIN
    SELECT ...;       -- ye ; ab command khatam nahi karega
END $$                -- poora procedure yahan khatam
DELIMITER ;           -- wapas normal
```

`$$` koi special cheez nahi — bas ek aisa symbol jo body mein na aaye. `//` bhi chalega.

### Stored Procedure — Saved Recipe

Ek recipe database mein save kar di, ab naam lekar kabhi bhi bana lo. Baar-baar wahi lambi query likhne ki zaroorat nahi.

```sql
CREATE PROCEDURE get_employees_by_dept(IN p_dept_id INT)
BEGIN
    SELECT id, name, salary FROM employees WHERE dept_id = p_dept_id;
END $$

CALL get_employees_by_dept(1);   -- Rahul, Priya, Amit
```

- `IN p_dept_id INT` = input parameter (jaise Java method ka argument). `p_` prefix sirf convention hai taaki column naam se confuse na ho.
- `CALL` = procedure chalao.

### IN, OUT Parameters — Input Box, Output Box

```sql
CREATE PROCEDURE dept_salary_stats(
    IN  p_dept_id INT,            -- andar aane wala
    OUT p_total   DECIMAL(12,2),  -- bahar jaane wala
    OUT p_count   INT             -- bahar jaane wala
)
BEGIN
    SELECT SUM(salary), COUNT(*) INTO p_total, p_count
    FROM employees WHERE dept_id = p_dept_id;
END $$

CALL dept_salary_stats(1, @total, @cnt);
SELECT @total, @cnt;      -- 240000, 3
```

- `SELECT ... INTO p_total, p_count` = result ko variables mein daalo (screen par mat dikhao)
- `@total` = **session variable** — tumhare connection mein ek dabba jisme procedure result rakh deta hai
- `INOUT` = andar value bhi aaye aur badal ke wapas bhi jaaye

### `give_raise` Procedure Line-by-Line

```sql
DECLARE v_salary DECIMAL(10,2);
```
Procedure ka apna **local variable** (sirf procedure ke andar). `v_` = variable.

```sql
SELECT salary INTO v_salary FROM employees WHERE id = p_emp_id;
```
Employee ki current salary variable mein. Employee mila hi nahi → `v_salary` NULL rahega.

```sql
IF v_salary IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Employee not found';
```
`SIGNAL` = **error throw karna** (Java ka `throw new Exception("...")`). `'45000'` = "user ka apna error" ka standard code.

```sql
ELSEIF p_percent > 30 THEN
    SIGNAL ... 'Raise too high';
ELSE
    UPDATE employees SET salary = salary * (1 + p_percent / 100) WHERE id = p_emp_id;
END IF;
```
Validation pass → update. `CALL give_raise(5, 10);` → Vikas 45000 × 1.10 = **49500**.
`CALL give_raise(99, 10);` → error "Employee not found".

### Stored Function — Ek Value Lautaata Hai

```sql
CREATE FUNCTION annual_salary(p_monthly DECIMAL(10,2))
RETURNS DECIMAL(12,2)
DETERMINISTIC
BEGIN
    RETURN p_monthly * 12;
END $$

SELECT name, annual_salary(salary) FROM employees;   -- Rahul 1080000 ...
```

- `RETURNS DECIMAL(12,2)` = kis type ki value lautayega
- `DETERMINISTIC` = "same input pe hamesha same output" (MySQL ko optimization + replication ke liye batana padta hai)
- Function ko `UPPER()` ki tarah **SELECT ke andar** use kar sakte ho — procedure ko nahi

**Procedure vs Function ek line mein:** Function = calculator (value do, value lo, SELECT mein use karo). Procedure = poora kaam karne wala script (CALL karo, andar kuch bhi kar sakta hai).

### Triggers — Automatic Reaction (CCTV / Doorbell)

Darwaza khula → bell apne aap baji. Kisi ne bell dabaayi nahi. **Trigger = table par INSERT/UPDATE/DELETE hote hi apne aap chalne wala code.**

```sql
CREATE TRIGGER trg_salary_audit
AFTER UPDATE ON employees      -- kab: employees mein UPDATE ke BAAD
FOR EACH ROW                   -- har badli hui row ke liye
BEGIN
    IF OLD.salary <> NEW.salary THEN
        INSERT INTO salary_audit (emp_id, old_salary, new_salary)
        VALUES (OLD.id, OLD.salary, NEW.salary);
    END IF;
END $$
```

- `OLD.salary` = update se **pehle** ki value
- `NEW.salary` = update ke **baad** ki value
- `IF OLD.salary <> NEW.salary` = sirf tab log karo jab salary sach mein badli (naam badla ho to nahi)

Ab koi bhi `UPDATE employees SET salary = 80000 WHERE id = 2;` chalaye → `salary_audit` mein apne aap row: `(2, 75000, 80000, <time>)`. Koi bhool nahi sakta, koi chhupa nahi sakta.

```sql
CREATE TRIGGER trg_email_lower
BEFORE INSERT ON employees
FOR EACH ROW
SET NEW.email = LOWER(NEW.email);
```
`BEFORE` = save hone se **pehle** data badal sakte ho. `'TEST@CORP.COM'` insert karo → save hoga `'test@corp.com'`.

| | OLD | NEW |
|--|-----|-----|
| INSERT | ❌ (purani row thi hi nahi) | ✅ |
| UPDATE | ✅ | ✅ |
| DELETE | ✅ | ❌ (nayi row hai hi nahi) |

**Caution:** Triggers "chhupa hua code" hain — koi naya developer UPDATE chalaye aur doosri table mein data aa jaaye, to wo confuse ho jaayega. Audit log jaise simple kaam ke liye theek; business logic app code mein rakho.

### Events — Alarm Clock / Scheduled Job

```sql
SET GLOBAL event_scheduler = ON;     -- alarm system chalu karo

CREATE EVENT ev_cleanup_cancelled_orders
ON SCHEDULE EVERY 1 DAY              -- roz
STARTS '2026-11-13 02:00:00'         -- raat 2 baje se shuru
DO
    DELETE FROM orders
    WHERE status = 'CANCELLED' AND order_date < CURDATE() - INTERVAL 1 YEAR;
```

Roz raat 2 baje, 1 saal se purane cancelled orders apne aap delete. Linux ke cron job jaisa, lekin database ke andar. `event_scheduler` OFF hai to event chalega hi nahi.

---

## 23. Transactions

### Transaction Kya Hai? — Bank Transfer

Ravi Pooja ko ₹1000 bhejta hai. Do kaam hain:
1. Ravi ke account se ₹1000 **ghatao**
2. Pooja ke account mein ₹1000 **jodo**

Agar step 1 ke baad server crash ho gaya? Ravi ke paise kat gaye, Pooja ko mile nahi — paisa **hawa mein gayab**! Transaction ye guarantee deta hai: **dono kaam honge, ya koi bhi nahi** (all or nothing).

```sql
START TRANSACTION;                        -- "ab jo karunga, abhi pakka mat karna"
UPDATE products SET stock = stock - 1 WHERE id = 1;
INSERT INTO orders (...) VALUES (...);
COMMIT;                                   -- "sab theek, pakka karo"
-- ya
ROLLBACK;                                 -- "kuch gadbad, sab cancel karo"
```

`COMMIT` se pehle tak changes **sirf tumhe** dikhte hain; doosre users ko purana data dikhta hai. `COMMIT` ke baad sabko dikhte hain aur permanent ho jaate hain.

### SAVEPOINT — Game ka Checkpoint

```sql
START TRANSACTION;
UPDATE employees SET salary = salary + 1000 WHERE dept_id = 1;   -- IT +1000
SAVEPOINT after_it;                                              -- checkpoint 🚩
UPDATE employees SET salary = salary + 1000 WHERE dept_id = 2;   -- HR +1000
ROLLBACK TO SAVEPOINT after_it;    -- checkpoint par wapas → HR wala undo
COMMIT;                            -- IT wala pakka
```

Video game mein mar gaye to **shuru se nahi**, pichle checkpoint se. Yahan bhi poora transaction cancel nahi, sirf checkpoint ke baad ka.

Result: IT walon ko +1000 mila, HR ko kuch nahi.

### Autocommit

`@@autocommit = 1` (default) = har akeli query **apne aap commit**. Isliye normal UPDATE turant permanent ho jaata hai. `START TRANSACTION` likhne par us transaction ke liye autocommit band ho jaata hai jab tak COMMIT/ROLLBACK na karo.

### `FOR UPDATE` — Last Seat Problem

Movie ki **last seat**. Do log ek saath book kar rahe hain:

```text
Bina lock:
  User A: seat free hai? → haan
  User B: seat free hai? → haan
  User A: book!
  User B: book!   ← ek seat, do booking 😱

FOR UPDATE ke saath:
  User A: SELECT ... FOR UPDATE → seat lock 🔒
  User B: SELECT ... FOR UPDATE → wait... (A ke COMMIT tak ruka)
  User A: book, COMMIT → lock khula
  User B: ab dekha → seat booked → "sold out"
```

`SELECT ... FOR UPDATE` = "ye row padh raha hoon aur badalne wala hoon, mere COMMIT tak koi aur ise mat chhue."

---

## 24. Indexes

### Index Kya Hai? — Kitaab ka Index

500 page ki kitaab mein "JOIN" topic dhundhna hai:
- **Bina index:** Page 1 se 500 tak ek-ek page palto (**full table scan**)
- **Index ke saath:** Peeche ka index dekho → "JOIN: page 342" → seedha wahan jao

Database index bhi yahi hai — ek **sorted list** jo batati hai kaunsi value kis row mein hai.

```sql
CREATE INDEX idx_emp_dept ON employees(dept_id);
```
Ab `WHERE dept_id = 2` wali query poori table nahi padhegi, index se seedha HR walon tak jaayegi.

### Composite Index — Phone Directory

```sql
CREATE INDEX idx_orders_cust_date ON orders(customer_id, order_date);
```

Purani phone directory **(surname, first name)** se sorted hoti thi:
- "Sharma" dhundhna → ✅ fast (surname pehle sorted hai)
- "Sharma, Rahul" → ✅ fast
- Sirf "Rahul" (surname pata nahi) → ❌ poori directory padho

Waise hi ye index:
- `WHERE customer_id = 1` → ✅
- `WHERE customer_id = 1 AND order_date > '2026-01-01'` → ✅
- Sirf `WHERE order_date > '2026-01-01'` → ❌ index kaam nahi aayega

Isse **leftmost prefix rule** kehte hain (detail `03-Indexing-Deep-Dive.md` mein).

### Index Free Nahi Hai

Kitaab mein naya page jodo to index bhi update karna padta hai. Har INSERT/UPDATE/DELETE par index bhi update hota hai → **writes slow** + extra disk space. Isliye sirf un columns par index lagao jo WHERE / JOIN / ORDER BY mein baar-baar aate hain.

| Command | Matlab |
|---------|--------|
| `CREATE UNIQUE INDEX` | Index + duplicate allowed nahi |
| `SHOW INDEX FROM employees` | Table ke saare indexes dikhao |
| `DROP INDEX idx ON table` | Index hatao (data safe) |
| `EXPLAIN SELECT ...` | MySQL batata hai query index use karegi ya nahi (`key` column dekho) |

---

## 25. Users & Privileges

### Kyun Alag Users? — Hotel Key Card

Hotel mein tumhara key card **sirf tumhara room** kholta hai, poora hotel nahi. Database mein bhi har app/insaan ko **sirf utni permission** do jitni zaroori — isse **least privilege** kehte hain. Agar app hack hui, to hacker sirf utna hi kar paayega.

```sql
CREATE USER 'app_user'@'%' IDENTIFIED BY 'Str0ng#Pass';
```

| Hissa | Matlab |
|-------|--------|
| `'app_user'` | Username |
| `@'%'` | **Kahan se** connect kar sakta hai — `%` = kisi bhi machine se |
| `@'localhost'` | Sirf usi machine se jahan MySQL chal raha hai |
| `IDENTIFIED BY '...'` | Password |

MySQL mein user = **naam + host** ka combination. `'app_user'@'%'` aur `'app_user'@'localhost'` do **alag** users hain.

```sql
GRANT SELECT, INSERT, UPDATE, DELETE ON company_db.* TO 'app_user'@'%';
```
- `company_db.*` = company_db ki **saari tables** (`company_db.employees` = sirf ek table)
- App ko data padhna/likhna hai, to ye 4 permissions. Table DROP karne ki permission nahi di.

```sql
GRANT SELECT ON company_db.* TO 'report_user'@'localhost';
```
Report banane wale ko **sirf padhne** ki permission — galti se bhi kuch delete nahi kar sakta.

| Command | Matlab |
|---------|--------|
| `SHOW GRANTS FOR user` | Is user ke paas kya-kya permissions hain |
| `REVOKE DELETE ON ... FROM user` | Permission wapas lo |
| `ALTER USER ... IDENTIFIED BY` | Password badlo |
| `DROP USER` | User hatao |

---

## 26. Query Execution Order

### Likhna Ek Order Mein, Chalna Doosre Mein — Restaurant Example

Menu card par likha hai: *"Paneer Tikka — grilled, marinated, fresh paneer"*. Lekin kitchen mein order ulta hai: pehle **fresh paneer lao**, phir **marinate**, phir **grill**. SQL bhi waise hi hai — hum `SELECT` pehle likhte hain, lekin MySQL use kaafi **baad** mein chalata hai.

```text
1. FROM / JOIN  → tables lao, jodo
2. WHERE        → rows filter
3. GROUP BY     → dabbe banao
4. HAVING       → dabbe filter
5. SELECT       → columns chuno, calculations, window functions
6. DISTINCT     → duplicates hatao
7. ORDER BY     → sort
8. LIMIT        → utni rows kaato
```

### Ek Query Step-by-Step Chalao

```sql
SELECT dept_id, AVG(salary) AS avg_sal
FROM employees
WHERE salary > 45000
GROUP BY dept_id
HAVING COUNT(*) >= 2
ORDER BY avg_sal DESC
LIMIT 2;
```

```text
1. FROM employees
   → 8 rows

2. WHERE salary > 45000
   → Vikas (45000) aur Anjali (40000) hat gaye → 6 rows
     Rahul, Priya, Amit, Sneha, Neha, Karan

3. GROUP BY dept_id
   → Dabba 1: Rahul, Priya, Amit
     Dabba 2: Sneha            (Vikas pehle hi hat gaya tha!)
     Dabba 3: Neha, Karan

4. HAVING COUNT(*) >= 2
   → Dabba 2 mein sirf 1 → hat gaya
     Bache: Dabba 1, Dabba 3

5. SELECT dept_id, AVG(salary)
   → 1: 80000,  3: 61000

7. ORDER BY avg_sal DESC
   → 80000, 61000

8. LIMIT 2
   → dono
```

| dept_id | avg_sal |
|---------|---------|
| 1 | 80000 |
| 3 | 61000 |

### Iska Practical Fayda — Errors Samajh Aate Hain

| Situation | Chalega? | Kyun |
|-----------|----------|------|
| WHERE mein SELECT ka alias (`WHERE annual > ...`) | ❌ | WHERE (step 2) ke time SELECT (step 5) chala hi nahi, alias bana hi nahi |
| ORDER BY mein alias (`ORDER BY annual`) | ✅ | ORDER BY (step 7) SELECT ke baad chalta hai |
| WHERE mein `AVG()` | ❌ | Dabbe (step 3) bane hi nahi |
| HAVING mein `AVG()` | ✅ | HAVING (step 4) dabbe banne ke baad |
| WHERE mein window function | ❌ | Window functions step 5 mein bante hain |

---

## 27. Top 20 Interview Queries — Logic Samjho

Har sawaal ke liye: **socho kaise solve karna hai**, phir output.

### Q1: Second Highest Salary

**Logic:** Saari unique salaries badi se chhoti sort karo, pehli chhodo, agli lo.

```text
DISTINCT salaries (DESC): 90000, 75000, 70000, 60000, 52000, 45000, 40000
                           ↑ skip   ↑ ye chahiye
```

- **Method 1 (`LIMIT 1 OFFSET 1`):** Ek skip, ek lo → **75000**
- **Method 2 (`MAX < MAX`):** "Sabse badi (90000) se chhoti salaries mein sabse badi" → **75000**. Fayda: agar second highest hai hi nahi (sirf ek employee), to NULL aata hai — empty result nahi.
- **Method 3 (`DENSE_RANK`):** Har salary ko rank do, rank 2 wali lo → **75000**. Nth highest ke liye sabse flexible.

**DISTINCT kyun zaroori?** Bina DISTINCT ke list: 90000, 75000, **75000**, 70000... Third highest maangte (`OFFSET 2`) to 75000 aata — galat! Sahi 70000 hai.

### Q2: Nth (3rd) Highest

DENSE_RANK: 90000→1, 75000→2, 70000→**3**. Result: **70000**.
(RANK use karte to 70000 ko rank 4 milta — kyunki do log 2nd par tie hain. Isliye "Nth highest value" ke liye DENSE_RANK.)

### Q3: Har Department ka Highest Earner

**Logic:** Har department ke andar salary se ranking, rank 1 wale lo.

| dept | name | salary |
|------|------|--------|
| IT | Rahul | 90000 |
| HR | Sneha | 60000 |
| Sales | Neha | 70000 |

`RANK` use kiya — agar do log top par tie hote, dono aate.

### Q4: Har Department ke Top 2

DENSE_RANK ≤ 2:

| name | dept_id | salary | rnk |
|------|---------|--------|-----|
| Rahul | 1 | 90000 | 1 |
| Priya | 1 | 75000 | 2 |
| Amit | 1 | 75000 | 2 |
| Sneha | 2 | 60000 | 1 |
| Vikas | 2 | 45000 | 2 |
| Neha | 3 | 70000 | 1 |
| Karan | 3 | 52000 | 2 |

IT mein **3 log** aaye kyunki Priya-Amit tie hain. Agar har department se **exactly 2 rows** chahiye to `ROW_NUMBER` use karo. Interview mein ye fark batana bonus point hai.

### Q5: Duplicate Records

**Logic:** Value ke hisaab se group karo, jin groups mein 1 se zyada rows → duplicates.

```text
GROUP BY salary → 75000 wale dabbe mein 2 log (Priya, Amit) → HAVING COUNT(*) > 1 ✓
```
Result: **75000 (count 2)**. Doosri query details deti hai: Priya, Amit.

### Q6: Duplicates Delete (Ek Copy Rakhna)

**Logic (self join):** Do copies `e1`, `e2`. Same email ho **aur** `e1.id > e2.id` → e1 baad wali copy hai → delete.

Example (maan lo galti se id 9 = `rahul@corp.com` bhi insert ho gaya):
```text
e1 = id 9, e2 = id 1 → email same, 9 > 1 ✓ → id 9 delete
e1 = id 1, e2 = id 9 → 1 > 9 ✗ → id 1 bach gaya
```
Sabse chhoti id wali (original) bachti hai.

**Note:** Hamare schema mein `email` UNIQUE hai, to duplicate email insert hi nahi hoga — ye query un tables ke liye hai jinme UNIQUE constraint nahi lagaya gaya tha (real life mein bahut common).

### Q7: Manager se Zyada Kamane Wale

**Logic:** Self join — employee ki salary vs uske manager ki salary.

Hamare data mein **koi nahi** (Priya 75000 < Rahul 90000, Vikas < Sneha, Karan < Neha). Test karna ho: Karan ki salary 75000 kar do → Karan aayega (75000 > Neha 70000).

### Q8: Kaun Manager Hai?

**Logic:** Jiski id kisi ke `manager_id` mein aati hai.
Result: **Rahul, Sneha, Neha**.
`DISTINCT` kyun? Rahul 2 logon (Priya, Amit) ka manager hai → bina DISTINCT ke Rahul **do baar** aata.

### Q9: Kabhi Order Nahi Kiya

LEFT JOIN + IS NULL (Section 12) → **Meera**.

### Q10: Khaali Department

NOT EXISTS: "Kya koi employee is department ka hai?" Nahi → **Finance**.

### Q11: Department-wise Total Salary

| name | total_salary |
|------|--------------|
| IT | 240000 |
| Sales | 122000 |
| HR | 105000 |

INNER JOIN liya, isliye Finance (0 employees) nahi aaya. Finance bhi chahiye ho to LEFT JOIN + `COALESCE(SUM(...), 0)`.

### Q12: Average se Zyada Salary

Average 63375 → **Rahul, Priya, Amit, Neha**. (Section 13 jaisa.)

### Q13: Har Customer ka Total Spend

```text
LEFT JOIN (cancelled ko ON mein hataya):
  Ravi  → order 1 (55500)         [order 3 cancelled, ON ne hata diya]
  Pooja → order 2 (8000)
  Arjun → order 4 (1040)
  Meera → NULL
SUM → Meera ka NULL → COALESCE(NULL, 0) → 0
```

| name | total_spent |
|------|-------------|
| Ravi | 55500 |
| Pooja | 8000 |
| Arjun | 1040 |
| Meera | 0 |

Teen important cheezein: **LEFT JOIN** (Meera bhi aaye), cancelled filter **ON mein** (WHERE mein hota to Meera gayab), **COALESCE** (NULL ki jagah 0).

### Q14: Best-Selling Product

```text
Mouse: order 1 mein 1 + order 4 mein 2 = 3
Pen:   2
Laptop, Desk, Chair: 1-1
```
Result: **Mouse (3)**.

### Q15: Running Revenue

Cancelled hata ke:

| order_date | total_amount | running_revenue |
|------------|--------------|-----------------|
| 2026-01-05 | 55500 | 55500 |
| 2026-01-20 | 8000 | 63500 |
| 2026-02-15 | 1040 | 64540 |

`ORDER BY order_date, id` — agar do orders same date ke hon to `id` se fix order milta hai.

### Q16: Month-wise Report (Pivot)

| month | total_orders | delivered | cancelled | revenue |
|-------|--------------|-----------|-----------|---------|
| 2026-01 | 2 | 2 | 0 | 63500 |
| 2026-02 | 2 | 0 | 1 | 1040 |

Feb mein 2 orders: ek cancelled (revenue mein nahi gina), ek pending (revenue mein gina, delivered mein nahi).

### Q17: Lagataar Login Days (Islands Problem) — Trick Samjho

Ye sabse tricky hai. Example data (`logins` table maan ke):

```text
user 1 login dates: Jan 1, Jan 2, Jan 3, Jan 5
```

**Trick:** Har date ko row number do, phir **date − row number** karo:

| login_date | row_number | date − row_number |
|------------|------------|-------------------|
| Jan 1 | 1 | Dec 31 |
| Jan 2 | 2 | Dec 31 |
| Jan 3 | 3 | Dec 31 |
| Jan 5 | 4 | **Jan 1** |

**Lagataar dates mein date aur row number dono 1-1 se badhte hain, to unka difference same rehta hai.** Gap aaya (Jan 4 missing) to difference badal gaya.

Ab `grp` (Dec 31 / Jan 1) se GROUP BY:
- Dec 31 group: 3 din (Jan 1 – Jan 3) → `HAVING COUNT(*) >= 3` ✓ → **3-din ki streak**
- Jan 1 group: 1 din → ✗

Andar `SELECT DISTINCT user_id, login_date` isliye ki ek din mein do baar login karne se streak galat na gine.

### Q18: M ↔ F Swap Ek UPDATE Mein

```sql
SET gender = CASE gender WHEN 'M' THEN 'F' WHEN 'F' THEN 'M' ELSE gender END
```
Do alag UPDATE karte (`M → F`, phir `F → M`) to doosre UPDATE mein **sab M** ban jaate (pehle wale F bhi wapas M). CASE ek hi baar mein har row ki purani value dekh ke decide karta hai. `ELSE gender` = koi aur value ho to waisi hi rakho (warna NULL ho jaati).

### Q19: Even Rows

- `MOD(id, 2) = 0` → ids 2, 4, 6, 8 → **Priya, Sneha, Neha, Anjali**
- Lekin agar ids mein gaps hon (1, 2, 5, 9...), to "even id" ≠ "even position". Tab `ROW_NUMBER()` se position banao, us par MOD lagao.

### Q20: Department Average se Comparison

| name | dept_id | salary | dept_avg | comparison |
|------|---------|--------|----------|------------|
| Rahul | 1 | 90000 | 80000 | Above Avg |
| Priya | 1 | 75000 | 80000 | Below Avg |
| Amit | 1 | 75000 | 80000 | Below Avg |
| Sneha | 2 | 60000 | 52500 | Above Avg |
| Vikas | 2 | 45000 | 52500 | Below Avg |
| Neha | 3 | 70000 | 61000 | Above Avg |
| Karan | 3 | 52000 | 61000 | Below Avg |

Window function + CASE ka combo — GROUP BY ke bina har row ke saath group ki info.

---

## 28. Common Pitfalls — Kyun Galat Hain

| # | Galti | Kyun galat hai (aasan bhasha) |
|---|-------|-------------------------------|
| 1 | `WHERE col = NULL` | NULL = "pata nahi". "Pata nahi = pata nahi?" ka jawab bhi "pata nahi" → koi row nahi aati |
| 2 | `NOT IN` mein NULL | Ek NULL poori condition ko UNKNOWN bana deta hai → 0 rows |
| 3 | UPDATE/DELETE bina WHERE | MySQL poochta nahi — saari rows badal deta hai |
| 4 | LEFT JOIN ke baad right table ka filter WHERE mein | NULL wali rows filter ho jaati hain → LEFT JOIN INNER JOIN ban jaata hai |
| 5 | LEFT JOIN ke baad `COUNT(*)` | Khaali group ki NULL row bhi gin leta hai → 0 ki jagah 1 |
| 6 | `SELECT *` | Bekaar data, slow, aur table badalne par app toot sakti hai |
| 7 | `WHERE YEAR(date) = 2026` | Har row par function → index bekaar |
| 8 | `LIKE '%abc'` | Shuru ka pata nahi → poori table padhni padti hai |
| 9 | Deep OFFSET | Lakhon rows padh ke phenkta hai → keyset (`id > last_id`) use karo |
| 10 | Paise ke liye FLOAT | `0.1 + 0.2` exactly `0.3` nahi hota → `DECIMAL` |
| 11 | WHERE mein SELECT alias | WHERE pehle chalta hai, alias baad mein banta hai |
| 12 | Bina zaroorat `UNION` | Duplicate hatane ka extra kaam → `UNION ALL` fast |
| 13 | `'a' + 'b'` se text jodna | MySQL mein `+` sirf numbers jodta hai → result 0. `CONCAT()` use karo |
| 14 | `utf8` charset | Emojis store nahi hote → `utf8mb4` |
| 15 | App code mein user input seedha query mein jodna | Hacker `' OR 1=1 --` daal ke poora data le sakta hai (SQL injection) → parameterized queries (`?` placeholders) |

### SQL Injection — Ek Example

```java
// ❌ Khatarnaak
String sql = "SELECT * FROM users WHERE name = '" + input + "'";
// input = "' OR '1'='1"  →  WHERE name = '' OR '1'='1'  → saare users!

// ✅ Safe (PreparedStatement)
PreparedStatement ps = con.prepareStatement("SELECT * FROM users WHERE name = ?");
ps.setString(1, input);   // input sirf value banta hai, code nahi
```

---

## 29. Cheat Sheet Kaise Use Karein

### Query Template — Har Query ka Dhaancha

```sql
SELECT   [DISTINCT] col1, agg(col2) AS alias   -- 5. kya dikhana hai
FROM     table1 t1                             -- 1. kahan se
JOIN     table2 t2 ON t1.id = t2.t1_id         -- 1. kya jodna hai
WHERE    row_condition                         -- 2. kaunsi rows
GROUP BY col1                                  -- 3. dabbe kaise
HAVING   group_condition                       -- 4. kaunse dabbe
ORDER BY alias DESC                            -- 7. kis order mein
LIMIT    n OFFSET m;                           -- 8. kitne
```

Har hissa optional hai (sirf `SELECT` zaroori), lekin **order yahi rehna chahiye** — `WHERE` ko `GROUP BY` ke baad nahi likh sakte.

### Koi Bhi Sawaal Aaye to Ye 5 Sawaal Khud se Poocho

```text
1. Data kaunsi table(s) mein hai?            → FROM / JOIN
2. Kaunsi rows chahiye?                       → WHERE
3. Kya "har X ke liye" type sawaal hai?       → GROUP BY X
   (har department, har mahine, har customer)
4. Groups par koi condition?                  → HAVING
5. Ranking / top N / running total / pichli row? → Window function
```

**Example:** *"Har department mein 60000 se zyada kamane wale kitne log hain, sirf woh departments jinme aise 2+ log hon"*

```text
1. employees (+ departments naam ke liye)
2. salary > 60000                       → WHERE
3. "har department"                     → GROUP BY dept_id
4. "2+ log"                             → HAVING COUNT(*) >= 2
```

```sql
SELECT d.name, COUNT(*) AS cnt
FROM employees e
JOIN departments d ON e.dept_id = d.id
WHERE e.salary > 60000
GROUP BY d.id, d.name
HAVING COUNT(*) >= 2;
-- IT: 3 (Rahul, Priya, Amit)
-- HR mein koi nahi (Sneha exactly 60000 hai, 60000 se ZYADA nahi), Sales mein sirf Neha → dono hat gaye
```

### Quick Reference — Sawaal → Pattern

| Sawaal mein ye words | Pattern |
|----------------------|---------|
| "kitne", "total", "average" | Aggregate function |
| "har ___ ke liye" | `GROUP BY` |
| "jinka ___ nahi hai", "kabhi nahi" | `LEFT JOIN ... IS NULL` ya `NOT EXISTS` |
| "Nth highest" | `DENSE_RANK()` |
| "har group ke top N" | `ROW_NUMBER() OVER (PARTITION BY ...)` + CTE |
| "ab tak ka total" | `SUM() OVER (ORDER BY ...)` |
| "pichle din/mahine se compare" | `LAG()` |
| "alag-alag counts ek row mein" | `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` |
| "tree", "hierarchy", "chain" | `WITH RECURSIVE` |
| "hai to update, nahi to insert" | `ON DUPLICATE KEY UPDATE` |
| "dono kaam ya koi nahi" | Transaction |

### JOIN Yaad Rakhne ka Tareeka

```text
INNER  → sirf jinka jodi mila
LEFT   → left table ke sab + jodi (na mile to NULL)
RIGHT  → right table ke sab + jodi
FULL   → dono ke sab (MySQL mein LEFT UNION RIGHT)
CROSS  → sabka sabse jod (combinations)
SELF   → table ki do copy (employee-manager)
```

---

## Seekhne ka Suggested Order

```text
Din 1: Section 0-3   → basics + sample database setup karo
Din 2: Section 4-6   → tables banana, data daalna
Din 3: Section 7-10  → SELECT, WHERE, ORDER BY, UPDATE/DELETE
Din 4: Section 11    → GROUP BY + HAVING (sabse important)
Din 5: Section 12    → JOINs (sabse important)
Din 6: Section 13-15 → Subqueries, UNION, CASE
Din 7: Section 16-18 → Functions (string, date, number)
Din 8: Section 19-20 → Window functions + CTE (interviews mein bahut poochte hain)
Din 9: Section 21-26 → Views, procedures, transactions, indexes, execution order
Din 10: Section 27   → 20 interview queries khud likho, phir yahan check karo
```

> "SQL ratne ki cheez nahi — **har query ko is file ke data par chala ke output khud dekho**. Jab output samajh aa jaaye ki 'ye row kyun aayi aur wo kyun nahi', tab SQL aa gaya."
