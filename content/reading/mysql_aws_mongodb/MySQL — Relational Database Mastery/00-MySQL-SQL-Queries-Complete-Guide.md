# MySQL SQL Queries — Complete Guide (Basic → Advanced)

## Status: Complete

> "MySQL internals samajhna important hai, lekin **daily kaam aur interviews dono SQL queries se hi chalte hain**. Ye file ek hi sample database par basic se advanced tak har query type cover karti hai."
>
> **Naye ho?** Har section ki aasan bhasha mein explanation (real-life examples + sample data par actual output) ke liye saath mein [00-MySQL-SQL-Queries-Easy-Explanation.md](./00-MySQL-SQL-Queries-Easy-Explanation.md) kholo — section numbers same hain.

---

## Table of Contents

1. [SQL Commands ke Types (DDL, DML, DQL, DCL, TCL)](#1-sql-commands-ke-types)
2. [Database Commands](#2-database-commands)
3. [Sample Database Setup (Practice ke liye)](#3-sample-database-setup)
4. [CREATE TABLE & Constraints](#4-create-table--constraints)
5. [ALTER, DROP, TRUNCATE, RENAME](#5-alter-drop-truncate-rename)
6. [INSERT — Data Daalna](#6-insert--data-daalna)
7. [SELECT Basics — Data Nikalna](#7-select-basics--data-nikalna)
8. [WHERE Clause & Operators](#8-where-clause--operators)
9. [ORDER BY, LIMIT, OFFSET (Sorting & Pagination)](#9-order-by-limit-offset)
10. [UPDATE & DELETE](#10-update--delete)
11. [Aggregate Functions, GROUP BY, HAVING](#11-aggregate-functions-group-by-having)
12. [JOINs — Tables Jodna](#12-joins--tables-jodna)
13. [Subqueries](#13-subqueries)
14. [UNION, UNION ALL, INTERSECT, EXCEPT](#14-union-union-all-intersect-except)
15. [CASE, IF, IFNULL, COALESCE, NULLIF](#15-case-if-ifnull-coalesce-nullif)
16. [String Functions](#16-string-functions)
17. [Date & Time Functions](#17-date--time-functions)
18. [Numeric Functions](#18-numeric-functions)
19. [Window Functions](#19-window-functions)
20. [CTE (WITH) & Recursive CTE](#20-cte-with--recursive-cte)
21. [Views](#21-views)
22. [Stored Procedures, Functions, Triggers, Events](#22-stored-procedures-functions-triggers-events)
23. [Transactions Commands](#23-transactions-commands)
24. [Index Commands](#24-index-commands)
25. [Users & Privileges (DCL)](#25-users--privileges-dcl)
26. [SQL Query Execution Order](#26-sql-query-execution-order)
27. [Top 20 Interview SQL Queries](#27-top-20-interview-sql-queries)
28. [Common Pitfalls](#28-common-pitfalls)
29. [Cheat Sheet](#29-cheat-sheet)

---

## 1. SQL Commands ke Types

SQL commands ko 5 categories mein divide karte hain:

| Category | Full Form | Kaam | Commands |
|----------|-----------|------|----------|
| **DDL** | Data Definition Language | Structure banana/badalna | `CREATE`, `ALTER`, `DROP`, `TRUNCATE`, `RENAME` |
| **DML** | Data Manipulation Language | Data change karna | `INSERT`, `UPDATE`, `DELETE` |
| **DQL** | Data Query Language | Data padhna | `SELECT` |
| **DCL** | Data Control Language | Permissions | `GRANT`, `REVOKE` |
| **TCL** | Transaction Control Language | Transactions | `START TRANSACTION`, `COMMIT`, `ROLLBACK`, `SAVEPOINT` |

**Yaad rakhne ka trick:**

```text
DDL → table ka "dhancha" (structure)
DML → table ka "saamaan" (data)
DQL → saamaan "dekhna"
DCL → kaun dekh/badal sakta hai
TCL → changes ko "pakka" ya "cancel" karna
```

**Important:** DDL commands MySQL mein **implicit commit** karte hain — matlab `ALTER TABLE` chalate hi pichla open transaction commit ho jaata hai, aur DDL ko rollback nahi kar sakte.

---

## 2. Database Commands

```sql
-- Saare databases dekho
SHOW DATABASES;

-- Naya database banao
CREATE DATABASE company_db;

-- Agar pehle se exist na kare tabhi banao (error se bachne ke liye)
CREATE DATABASE IF NOT EXISTS company_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

-- Database select karo (iske baad saari queries isi DB par chalengi)
USE company_db;

-- Abhi kaunsa database selected hai
SELECT DATABASE();

-- Database ki tables dekho
SHOW TABLES;

-- Table ka structure dekho
DESCRIBE employees;      -- ya DESC employees;
SHOW CREATE TABLE employees;

-- Database delete karo (⚠️ saara data chala jaayega)
DROP DATABASE IF EXISTS old_db;
```

**Tip:** Hamesha `utf8mb4` use karo, `utf8` nahi. MySQL ka purana `utf8` sirf 3 bytes tak support karta hai — emojis (😀) store nahi hote.

---

## 3. Sample Database Setup

Is poori file mein **ek hi sample database** use hoga. Neeche ka script MySQL Workbench / CLI mein ek baar run karo, phir har query khud try karo.

### Schema Diagram

```text
departments (1) ────< employees (N)        employees.manager_id → employees.id (self)

customers (1) ────< orders (1) ────< order_items (N) >──── (1) products
```

### Setup Script

```sql
CREATE DATABASE IF NOT EXISTS company_db;
USE company_db;

-- ---------- departments ----------
CREATE TABLE departments (
    id        INT AUTO_INCREMENT PRIMARY KEY,
    name      VARCHAR(50) NOT NULL UNIQUE,
    location  VARCHAR(50)
);

-- ---------- employees ----------
CREATE TABLE employees (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(100) UNIQUE,
    salary      DECIMAL(10,2) NOT NULL CHECK (salary > 0),
    dept_id     INT,
    manager_id  INT,
    hire_date   DATE NOT NULL,
    status      ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_emp_dept    FOREIGN KEY (dept_id)    REFERENCES departments(id) ON DELETE SET NULL,
    CONSTRAINT fk_emp_manager FOREIGN KEY (manager_id) REFERENCES employees(id)
);

-- ---------- customers ----------
CREATE TABLE customers (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    city        VARCHAR(50),
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------- products ----------
CREATE TABLE products (
    id        INT AUTO_INCREMENT PRIMARY KEY,
    name      VARCHAR(100) NOT NULL,
    category  VARCHAR(50),
    price     DECIMAL(10,2) NOT NULL,
    stock     INT DEFAULT 0
);

-- ---------- orders ----------
CREATE TABLE orders (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    customer_id   INT NOT NULL,
    order_date    DATE NOT NULL,
    status        VARCHAR(20) NOT NULL,
    total_amount  DECIMAL(10,2) NOT NULL,
    CONSTRAINT fk_order_customer FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- ---------- order_items ----------
CREATE TABLE order_items (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    order_id    INT NOT NULL,
    product_id  INT NOT NULL,
    quantity    INT NOT NULL,
    unit_price  DECIMAL(10,2) NOT NULL,
    CONSTRAINT fk_item_order   FOREIGN KEY (order_id)   REFERENCES orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_item_product FOREIGN KEY (product_id) REFERENCES products(id)
);

-- ---------- data ----------
INSERT INTO departments (name, location) VALUES
('IT', 'Pune'), ('HR', 'Mumbai'), ('Sales', 'Delhi'), ('Finance', 'Bengaluru');

-- Managers pehle insert (self foreign key ki wajah se)
INSERT INTO employees (id, name, email, salary, dept_id, manager_id, hire_date) VALUES
(1, 'Rahul',  'rahul@corp.com',  90000, 1, NULL, '2019-03-15'),
(4, 'Sneha',  'sneha@corp.com',  60000, 2, NULL, '2018-11-20'),
(6, 'Neha',   'neha@corp.com',   70000, 3, NULL, '2019-08-12');

INSERT INTO employees (id, name, email, salary, dept_id, manager_id, hire_date) VALUES
(2, 'Priya',  'priya@corp.com',  75000, 1, 1,    '2020-07-01'),
(3, 'Amit',   'amit@corp.com',   75000, 1, 1,    '2021-01-10'),
(5, 'Vikas',  'vikas@corp.com',  45000, 2, 4,    '2022-05-05'),
(7, 'Karan',  'karan@corp.com',  52000, 3, 6,    '2023-02-01'),
(8, 'Anjali', 'anjali@corp.com', 40000, NULL, NULL, '2024-01-15');

INSERT INTO customers (name, city) VALUES
('Ravi', 'Pune'), ('Pooja', 'Mumbai'), ('Arjun', 'Delhi'), ('Meera', 'Pune');

INSERT INTO products (name, category, price, stock) VALUES
('Laptop', 'Electronics', 55000, 10),
('Mouse',  'Electronics',   500, 200),
('Chair',  'Furniture',    4000, 30),
('Desk',   'Furniture',    8000, 15),
('Pen',    'Stationery',     20, 1000);

INSERT INTO orders (customer_id, order_date, status, total_amount) VALUES
(1, '2026-01-05', 'DELIVERED', 55500),
(2, '2026-01-20', 'DELIVERED',  8000),
(1, '2026-02-10', 'CANCELLED',  4000),
(3, '2026-02-15', 'PENDING',    1040);

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
(1, 1, 1, 55000), (1, 2, 1, 500),
(2, 4, 1, 8000),
(3, 3, 1, 4000),
(4, 2, 2, 500), (4, 5, 2, 20);
```

### Data ka Quick Overview

| id | name | salary | dept | manager |
|----|------|--------|------|---------|
| 1 | Rahul | 90000 | IT | — |
| 2 | Priya | 75000 | IT | Rahul |
| 3 | Amit | 75000 | IT | Rahul |
| 4 | Sneha | 60000 | HR | — |
| 5 | Vikas | 45000 | HR | Sneha |
| 6 | Neha | 70000 | Sales | — |
| 7 | Karan | 52000 | Sales | Neha |
| 8 | Anjali | 40000 | (none) | — |

Note: **Finance** department mein koi employee nahi hai, **Anjali** ka koi department nahi hai, aur customer **Meera** ne koi order nahi kiya — ye cases JOINs samajhne mein kaam aayenge.

---

## 4. CREATE TABLE & Constraints

### Syntax

```sql
CREATE TABLE table_name (
    column_name  DATA_TYPE  [constraints],
    ...
    [table_constraints]
);
```

### Constraints

| Constraint | Matlab | Example |
|------------|--------|---------|
| `PRIMARY KEY` | Unique + NOT NULL, har row ki pehchaan | `id INT PRIMARY KEY` |
| `AUTO_INCREMENT` | Number apne aap badhta hai | `id INT AUTO_INCREMENT` |
| `NOT NULL` | Value khali nahi ho sakti | `name VARCHAR(100) NOT NULL` |
| `UNIQUE` | Duplicate allowed nahi (NULL multiple allowed) | `email VARCHAR(100) UNIQUE` |
| `DEFAULT` | Value na di to default | `status VARCHAR(10) DEFAULT 'ACTIVE'` |
| `CHECK` | Condition true honi chahiye (MySQL 8.0.16+ enforce) | `CHECK (salary > 0)` |
| `FOREIGN KEY` | Doosri table ke column ko refer kare | `FOREIGN KEY (dept_id) REFERENCES departments(id)` |

### Composite Primary Key

```sql
CREATE TABLE enrollments (
    student_id INT,
    course_id  INT,
    enrolled_on DATE,
    PRIMARY KEY (student_id, course_id)   -- dono milkar unique
);
```

### Foreign Key Actions

| Action | Parent row delete/update hone par child ka kya hoga |
|--------|------------------------------------------------------|
| `RESTRICT` / `NO ACTION` (default) | Parent delete block ho jaayega agar child exist kare |
| `CASCADE` | Child rows bhi delete/update ho jaayengi |
| `SET NULL` | Child ka FK column NULL ho jaayega |

```sql
-- order delete karo → uske order_items automatically delete (CASCADE)
DELETE FROM orders WHERE id = 3;
```

### Table Copy Karna

```sql
-- Structure + data copy (constraints/indexes copy NAHI hote)
CREATE TABLE employees_backup AS SELECT * FROM employees;

-- Sirf structure copy (indexes ke saath)
CREATE TABLE employees_template LIKE employees;
```

### Temporary Table

```sql
CREATE TEMPORARY TABLE temp_high_salary AS
SELECT * FROM employees WHERE salary > 60000;
-- Session khatam hote hi apne aap delete
```

---

## 5. ALTER, DROP, TRUNCATE, RENAME

### ALTER TABLE

```sql
-- Column add karo
ALTER TABLE employees ADD COLUMN phone VARCHAR(15);

-- Specific position par add karo
ALTER TABLE employees ADD COLUMN city VARCHAR(50) AFTER email;

-- Column ka data type change karo
ALTER TABLE employees MODIFY COLUMN phone VARCHAR(20) NOT NULL DEFAULT '';

-- Column rename + type change dono
ALTER TABLE employees CHANGE COLUMN phone mobile VARCHAR(20);

-- Sirf rename (MySQL 8+)
ALTER TABLE employees RENAME COLUMN mobile TO phone_number;

-- Column delete karo
ALTER TABLE employees DROP COLUMN phone_number;

-- Constraint add / remove
ALTER TABLE employees ADD CONSTRAINT uq_emp_email UNIQUE (email);
ALTER TABLE employees DROP INDEX uq_emp_email;
ALTER TABLE employees DROP FOREIGN KEY fk_emp_manager;

-- Table rename
ALTER TABLE employees_backup RENAME TO employees_old;
-- ya
RENAME TABLE employees_old TO employees_archive;
```

### DELETE vs TRUNCATE vs DROP (Interview Favourite)

| Feature | `DELETE` | `TRUNCATE` | `DROP` |
|---------|----------|------------|--------|
| Type | DML | DDL | DDL |
| Kya hatata hai | Rows (WHERE ke saath selected bhi) | Saari rows | Poori table (structure bhi) |
| WHERE clause | Haan | Nahi | Nahi |
| Rollback | Haan (transaction mein) | Nahi (implicit commit) | Nahi |
| AUTO_INCREMENT reset | Nahi | Haan | Table hi gayab |
| Triggers fire | Haan | Nahi | Nahi |
| Speed | Slow (row by row) | Fast | Fast |

```sql
DELETE FROM employees_archive WHERE salary < 50000; -- selected rows
TRUNCATE TABLE employees_archive;                    -- saari rows, structure rahega
DROP TABLE IF EXISTS employees_archive;              -- table hi khatam
```

---

## 6. INSERT — Data Daalna

```sql
-- Single row (column names dena best practice hai)
INSERT INTO customers (name, city) VALUES ('Rohit', 'Nagpur');

-- Multiple rows ek saath (fast — ek round trip)
INSERT INTO customers (name, city) VALUES
('Simran', 'Pune'),
('Dev', 'Mumbai');

-- Doosri table se data copy
INSERT INTO employees_template (name, email, salary, dept_id, hire_date)
SELECT name, email, salary, dept_id, hire_date
FROM employees
WHERE dept_id = 1;

-- Last insert ka auto-increment id
SELECT LAST_INSERT_ID();
```

### Duplicate Handle Karna (UPSERT)

```sql
-- 1) INSERT IGNORE → duplicate key aaye to error nahi, row skip
INSERT IGNORE INTO departments (name, location) VALUES ('IT', 'Hyderabad');

-- 2) ON DUPLICATE KEY UPDATE → duplicate ho to update kar do (UPSERT)
INSERT INTO products (id, name, category, price, stock)
VALUES (2, 'Mouse', 'Electronics', 550, 250) AS new
ON DUPLICATE KEY UPDATE
    price = new.price,
    stock = stock + new.stock;

-- 3) REPLACE → purani row DELETE karke nayi INSERT (⚠️ id/related data issue)
REPLACE INTO departments (id, name, location) VALUES (4, 'Finance', 'Chennai');
```

| Method | Duplicate par kya hota hai | Kab use kare |
|--------|----------------------------|--------------|
| `INSERT IGNORE` | Row skip (warning) | Bulk load, duplicates ignore karne ho |
| `ON DUPLICATE KEY UPDATE` | Existing row update | UPSERT, counters |
| `REPLACE` | Delete + Insert | Rarely — FK CASCADE se child rows ud sakti hain |

**Note:** Purana syntax `VALUES(col)` (jaise `price = VALUES(price)`) MySQL 8.0.20 se deprecated hai — naya `AS new` alias wala syntax use karo.

---

## 7. SELECT Basics — Data Nikalna

```sql
-- Saare columns (⚠️ production mein avoid, sirf zaroori columns lo)
SELECT * FROM employees;

-- Specific columns
SELECT name, salary FROM employees;

-- Alias (AS) — column ka display naam
SELECT name AS employee_name, salary * 12 AS annual_salary
FROM employees;

-- Table alias
SELECT e.name, e.salary FROM employees e;

-- DISTINCT — duplicate values hatao
SELECT DISTINCT salary FROM employees;
SELECT DISTINCT dept_id, status FROM employees;  -- combination unique

-- Calculation / expression
SELECT name, salary, salary * 0.10 AS bonus FROM employees;

-- Bina table ke bhi SELECT
SELECT 10 + 5 AS result, NOW() AS now_time;
```

---

## 8. WHERE Clause & Operators

### Comparison Operators

| Operator | Matlab | Example |
|----------|--------|---------|
| `=` | Equal | `salary = 75000` |
| `!=` / `<>` | Not equal | `status != 'INACTIVE'` |
| `>` `<` `>=` `<=` | Compare | `salary >= 60000` |
| `BETWEEN a AND b` | Range (dono inclusive) | `salary BETWEEN 50000 AND 80000` |
| `IN (...)` | List mein se koi | `dept_id IN (1, 3)` |
| `LIKE` | Pattern match | `name LIKE 'A%'` |
| `IS NULL` / `IS NOT NULL` | NULL check | `dept_id IS NULL` |

### Logical Operators

```sql
SELECT * FROM employees WHERE dept_id = 1 AND salary > 80000;
SELECT * FROM employees WHERE dept_id = 1 OR dept_id = 2;
SELECT * FROM employees WHERE NOT dept_id = 1;

-- AND ki priority OR se zyada hoti hai — brackets lagao!
SELECT * FROM employees
WHERE (dept_id = 1 OR dept_id = 3) AND salary > 60000;
```

### LIKE Patterns

| Pattern | Matlab |
|---------|--------|
| `'A%'` | A se start |
| `'%a'` | a par end |
| `'%ar%'` | Kahin bhi "ar" |
| `'_a%'` | Doosra character "a" |
| `'____'` | Exactly 4 characters |

```sql
SELECT name FROM employees WHERE name LIKE 'A%';   -- Amit, Anjali
SELECT name FROM employees WHERE name LIKE '%a';   -- Priya, Sneha, Neha
SELECT name FROM employees WHERE email LIKE '%@corp.com';

-- Literal % ya _ search karne ke liye escape
SELECT * FROM products WHERE name LIKE '%50\%%';
```

**Performance Tip:** `LIKE 'abc%'` index use kar sakta hai, lekin `LIKE '%abc'` (leading wildcard) **full table scan** karta hai.

### NULL ke Saath Dhyaan

```sql
-- ❌ Galat — kabhi koi row nahi aayegi
SELECT * FROM employees WHERE dept_id = NULL;

-- ✅ Sahi
SELECT * FROM employees WHERE dept_id IS NULL;      -- Anjali
SELECT * FROM employees WHERE dept_id IS NOT NULL;
```

NULL = "unknown value". `NULL = NULL` bhi true nahi hota, result NULL (unknown) hota hai.

### REGEXP

```sql
SELECT name FROM employees WHERE name REGEXP '^[AP]';   -- A ya P se start
```

---

## 9. ORDER BY, LIMIT, OFFSET

```sql
-- Ascending (default)
SELECT name, salary FROM employees ORDER BY salary;

-- Descending
SELECT name, salary FROM employees ORDER BY salary DESC;

-- Multiple columns: pehle salary DESC, same salary ho to name ASC
SELECT name, salary FROM employees ORDER BY salary DESC, name ASC;

-- Alias / expression se sort
SELECT name, salary * 12 AS annual FROM employees ORDER BY annual DESC;

-- Top 3 highest paid
SELECT name, salary FROM employees ORDER BY salary DESC LIMIT 3;

-- Pagination: page size 3, page 2 (rows 4-6)
SELECT name, salary FROM employees ORDER BY id LIMIT 3 OFFSET 3;
-- Short form: LIMIT offset, count
SELECT name, salary FROM employees ORDER BY id LIMIT 3, 3;
```

### Pagination Formula

```text
OFFSET = (page_number - 1) × page_size
```

**Important:** Badi tables mein deep OFFSET (jaise `OFFSET 1000000`) slow hota hai kyunki MySQL itni rows padh ke phenkta hai. Uske liye **keyset pagination** use karo:

```sql
-- Last page ka last id = 5 tha
SELECT id, name FROM employees WHERE id > 5 ORDER BY id LIMIT 3;
```

**NULL sorting:** MySQL mein `ASC` order mein NULL sabse pehle aate hain, `DESC` mein sabse last.

---

## 10. UPDATE & DELETE

### UPDATE

```sql
-- Single column
UPDATE employees SET salary = 80000 WHERE id = 2;

-- Multiple columns
UPDATE employees SET salary = salary * 1.10, status = 'ACTIVE' WHERE dept_id = 1;

-- CASE ke saath conditional update
UPDATE employees
SET salary = CASE
    WHEN salary < 50000 THEN salary * 1.15
    WHEN salary < 70000 THEN salary * 1.10
    ELSE salary * 1.05
END;

-- JOIN ke saath UPDATE (MySQL syntax)
UPDATE employees e
JOIN departments d ON e.dept_id = d.id
SET e.salary = e.salary + 5000
WHERE d.name = 'Sales';
```

### DELETE

```sql
DELETE FROM customers WHERE id = 5;

-- Condition ke saath
DELETE FROM orders WHERE status = 'CANCELLED' AND order_date < '2026-01-01';

-- JOIN ke saath DELETE
DELETE oi
FROM order_items oi
JOIN orders o ON oi.order_id = o.id
WHERE o.status = 'CANCELLED';

-- Limited rows delete (batch delete — badi tables ke liye, loop mein chalao)
DELETE FROM orders WHERE status = 'CANCELLED' ORDER BY id LIMIT 1000;
```

### ⚠️ Safety Rules

```sql
-- WHERE bhool gaye to SAARI rows update/delete ho jaayengi!
UPDATE employees SET status = 'INACTIVE';   -- 😱 saare employees inactive

-- Safe updates mode ON karo (bina key wale WHERE ke UPDATE/DELETE block)
SET SQL_SAFE_UPDATES = 1;
```

**Best Practice:** Pehle same WHERE ke saath `SELECT` chalao, rows confirm karo, phir `UPDATE/DELETE` karo. Production mein transaction ke andar karo taaki galti par `ROLLBACK` kar sako.

**MySQL Error 1093:** Jis table ko update kar rahe ho, usi ko same query ke subquery mein directly SELECT nahi kar sakte:

```sql
-- ❌ Error 1093
UPDATE employees SET salary = salary + 1000
WHERE salary < (SELECT AVG(salary) FROM employees);

-- ✅ Derived table mein wrap karo
UPDATE employees SET salary = salary + 1000
WHERE salary < (SELECT avg_sal FROM (SELECT AVG(salary) AS avg_sal FROM employees) t);
```

---

## 11. Aggregate Functions, GROUP BY, HAVING

### Aggregate Functions

| Function | Kaam |
|----------|------|
| `COUNT(*)` | Saari rows count (NULL bhi) |
| `COUNT(col)` | Sirf non-NULL values count |
| `COUNT(DISTINCT col)` | Unique non-NULL values |
| `SUM(col)` | Total |
| `AVG(col)` | Average (NULL ignore) |
| `MIN(col)` / `MAX(col)` | Smallest / largest |
| `GROUP_CONCAT(col)` | Values ko comma-separated string mein jodna |

```sql
SELECT
    COUNT(*)              AS total_employees,   -- 8
    COUNT(dept_id)        AS with_department,   -- 7 (Anjali NULL)
    COUNT(DISTINCT salary) AS unique_salaries,  -- 7
    SUM(salary)           AS total_salary,
    AVG(salary)           AS avg_salary,
    MIN(salary)           AS min_salary,        -- 40000
    MAX(salary)           AS max_salary         -- 90000
FROM employees;
```

### GROUP BY

Rows ko groups mein baant ke har group par aggregate lagata hai.

```sql
-- Department-wise employee count aur average salary
SELECT dept_id, COUNT(*) AS emp_count, AVG(salary) AS avg_salary
FROM employees
GROUP BY dept_id;
```

| dept_id | emp_count | avg_salary |
|---------|-----------|------------|
| NULL | 1 | 40000 |
| 1 | 3 | 80000 |
| 2 | 2 | 52500 |
| 3 | 2 | 61000 |

```sql
-- Multiple columns par group
SELECT dept_id, status, COUNT(*) FROM employees GROUP BY dept_id, status;

-- GROUP_CONCAT: har department ke employee names
SELECT dept_id, GROUP_CONCAT(name ORDER BY name SEPARATOR ', ') AS employees
FROM employees
GROUP BY dept_id;
```

**Rule (ONLY_FULL_GROUP_BY):** SELECT mein jo column aggregate function ke andar nahi hai, wo GROUP BY mein hona chahiye. MySQL 8 default mein ye enforce karta hai.

```sql
-- ❌ Error: name na aggregate hai na GROUP BY mein
SELECT dept_id, name, COUNT(*) FROM employees GROUP BY dept_id;
```

### HAVING

Groups ko filter karta hai (aggregate ke baad).

```sql
-- Sirf woh departments jinme 2 se zyada employees hain
SELECT dept_id, COUNT(*) AS emp_count
FROM employees
GROUP BY dept_id
HAVING COUNT(*) > 2;          -- sirf dept 1 (IT)

-- WHERE + GROUP BY + HAVING ek saath
SELECT dept_id, AVG(salary) AS avg_salary
FROM employees
WHERE status = 'ACTIVE'       -- pehle rows filter
GROUP BY dept_id
HAVING AVG(salary) > 55000    -- phir groups filter
ORDER BY avg_salary DESC;
```

### WHERE vs HAVING

| | WHERE | HAVING |
|--|-------|--------|
| Kab chalta hai | Grouping se **pehle** | Grouping ke **baad** |
| Kya filter karta hai | Individual rows | Groups |
| Aggregate use kar sakte? | Nahi | Haan |
| Performance | Better (rows jaldi kam) | Baad mein filter |

### WITH ROLLUP (Subtotal + Grand Total)

```sql
SELECT dept_id, SUM(salary) AS total
FROM employees
GROUP BY dept_id WITH ROLLUP;
-- Last row mein dept_id = NULL aur grand total aata hai
```

---

## 12. JOINs — Tables Jodna

JOIN do ya zyada tables ko common column ke basis par jodta hai.

```text
employees (A)                departments (B)
Rahul  → IT                  IT
Priya  → IT                  HR
...                          Sales
Anjali → (NULL)              Finance (koi employee nahi)

INNER JOIN → sirf matching pairs          (Anjali ❌, Finance ❌)
LEFT JOIN  → A ki saari rows + match      (Anjali ✅ dept NULL, Finance ❌)
RIGHT JOIN → B ki saari rows + match      (Anjali ❌, Finance ✅ employee NULL)
FULL JOIN  → dono ki saari rows           (Anjali ✅, Finance ✅)
```

| JOIN | Result |
|------|--------|
| `INNER JOIN` | Sirf matching rows (dono tables mein) |
| `LEFT JOIN` | Left table ki saari rows + matching right (na mile to NULL) |
| `RIGHT JOIN` | Right table ki saari rows + matching left |
| `FULL OUTER JOIN` | Dono ki saari rows — **MySQL mein directly nahi**, UNION se banate hain |
| `CROSS JOIN` | Har row × har row (Cartesian product) |
| `SELF JOIN` | Table ko khud se jodna |

### INNER JOIN

```sql
SELECT e.name, d.name AS department
FROM employees e
INNER JOIN departments d ON e.dept_id = d.id;
-- 7 rows — Anjali (no dept) aur Finance (no employee) nahi aayenge
```

### LEFT JOIN

```sql
-- Saare employees, department ho ya na ho
SELECT e.name, d.name AS department
FROM employees e
LEFT JOIN departments d ON e.dept_id = d.id;
-- Anjali bhi aayegi, department = NULL

-- Jin employees ka department nahi hai
SELECT e.name
FROM employees e
LEFT JOIN departments d ON e.dept_id = d.id
WHERE d.id IS NULL;            -- Anjali

-- Jin customers ne kabhi order nahi kiya
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;            -- Meera
```

### RIGHT JOIN

```sql
-- Saare departments, employee ho ya na ho
SELECT d.name AS department, e.name
FROM employees e
RIGHT JOIN departments d ON e.dept_id = d.id;
-- Finance bhi aayega, employee = NULL
```

**Tip:** RIGHT JOIN ko hamesha tables swap karke LEFT JOIN mein likh sakte ho — zyada readable hota hai.

### FULL OUTER JOIN (MySQL Emulation)

```sql
SELECT e.name, d.name AS department
FROM employees e
LEFT JOIN departments d ON e.dept_id = d.id
UNION
SELECT e.name, d.name
FROM employees e
RIGHT JOIN departments d ON e.dept_id = d.id;
-- Anjali (dept NULL) + Finance (employee NULL) dono aayenge
```

### SELF JOIN

```sql
-- Har employee ke saath uske manager ka naam
SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id;
```

| employee | manager |
|----------|---------|
| Rahul | NULL |
| Priya | Rahul |
| Amit | Rahul |
| Vikas | Sneha |
| ... | ... |

### CROSS JOIN

```sql
-- Har customer × har product (combinations generate karne ke liye)
SELECT c.name, p.name FROM customers c CROSS JOIN products p;   -- 4 × 5 = 20 rows
```

### Multiple Tables JOIN

```sql
-- Order mein customer ne kaunse products kitne liye
SELECT o.id AS order_id, c.name AS customer, p.name AS product,
       oi.quantity, oi.quantity * oi.unit_price AS line_total
FROM orders o
JOIN customers c    ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
JOIN products p     ON oi.product_id = p.id
ORDER BY o.id;
```

### JOIN + GROUP BY

```sql
-- Department-wise employee count (empty department bhi dikhe)
SELECT d.name, COUNT(e.id) AS emp_count
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
GROUP BY d.id, d.name;
-- Finance → 0 (COUNT(e.id) NULL ko count nahi karta; COUNT(*) yahan 1 deta!)
```

### ⚠️ LEFT JOIN Trap: ON vs WHERE

```sql
-- ❌ WHERE right table par filter lagaya → LEFT JOIN INNER JOIN ban gaya
SELECT c.name, o.id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'DELIVERED';      -- Meera aur Arjun gayab

-- ✅ Right table ki condition ON mein daalo
SELECT c.name, o.id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'DELIVERED';
-- Saare customers aayenge, delivered order na ho to NULL
```

---

## 13. Subqueries

Query ke andar query. Bracket `()` mein likhte hain.

### Scalar Subquery (single value return)

```sql
-- Average se zyada salary wale employees
SELECT name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees);
```

### IN Subquery (multiple values)

```sql
-- Pune location wale departments ke employees
SELECT name FROM employees
WHERE dept_id IN (SELECT id FROM departments WHERE location = 'Pune');
```

### EXISTS / NOT EXISTS

```sql
-- Jin customers ne kam se kam ek order kiya
SELECT c.name FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);

-- Jin customers ne koi order nahi kiya
SELECT c.name FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);   -- Meera
```

### Correlated Subquery

Inner query har outer row ke liye chalti hai (outer ka column use karti hai).

```sql
-- Apne department ki average salary se zyada kamane wale
SELECT e.name, e.salary, e.dept_id
FROM employees e
WHERE e.salary > (
    SELECT AVG(e2.salary)
    FROM employees e2
    WHERE e2.dept_id = e.dept_id
);
-- Rahul (IT avg 80000), Sneha (HR avg 52500), Neha (Sales avg 61000)
```

### Derived Table (FROM mein subquery)

```sql
SELECT dept_id, avg_salary
FROM (
    SELECT dept_id, AVG(salary) AS avg_salary
    FROM employees
    GROUP BY dept_id
) AS dept_avg            -- alias mandatory hai
WHERE avg_salary > 55000;
```

### ANY / ALL

```sql
-- HR ke kisi bhi employee se zyada salary
SELECT name FROM employees
WHERE salary > ANY (SELECT salary FROM employees WHERE dept_id = 2);

-- HR ke saare employees se zyada salary
SELECT name FROM employees
WHERE salary > ALL (SELECT salary FROM employees WHERE dept_id = 2);
```

### IN vs EXISTS vs JOIN

| | `IN` | `EXISTS` | `JOIN` |
|--|------|----------|--------|
| Best for | Chhoti list | "Row exist karti hai?" check | Dono tables ke columns chahiye |
| Stops early | Nahi | Haan (pehla match milte hi) | — |
| NULL issue | `NOT IN` + NULL = trap | Safe | Safe |

**⚠️ NOT IN + NULL Trap:**

```sql
-- Agar subquery mein ek bhi NULL hai, NOT IN koi row return nahi karega!
SELECT name FROM employees
WHERE id NOT IN (SELECT manager_id FROM employees);   -- manager_id mein NULL hai → 0 rows

-- ✅ Fix 1: NULL filter karo
WHERE id NOT IN (SELECT manager_id FROM employees WHERE manager_id IS NOT NULL);

-- ✅ Fix 2: NOT EXISTS use karo (recommended)
SELECT e.name FROM employees e
WHERE NOT EXISTS (SELECT 1 FROM employees x WHERE x.manager_id = e.id);
```

---

## 14. UNION, UNION ALL, INTERSECT, EXCEPT

Do SELECT ke results ko combine karte hain. **Dono queries mein column count aur compatible types same hone chahiye.**

```sql
-- UNION → duplicates hata deta hai (sort/dedup cost)
SELECT city FROM customers
UNION
SELECT location FROM departments;

-- UNION ALL → duplicates rakhta hai (fast)
SELECT city FROM customers
UNION ALL
SELECT location FROM departments;
```

| | `UNION` | `UNION ALL` |
|--|---------|-------------|
| Duplicates | Remove | Keep |
| Speed | Slower | Faster |
| Kab use kare | Unique result chahiye | Duplicates possible nahi ya chahiye |

### INTERSECT & EXCEPT (MySQL 8.0.31+)

```sql
-- Dono mein common cities
SELECT city FROM customers
INTERSECT
SELECT location FROM departments;

-- Department locations jahan koi customer nahi
SELECT location FROM departments
EXCEPT
SELECT city FROM customers;              -- Bengaluru
```

Purane MySQL versions mein INTERSECT ke liye `INNER JOIN` / `IN`, aur EXCEPT ke liye `LEFT JOIN ... IS NULL` / `NOT EXISTS` use karte the.

---

## 15. CASE, IF, IFNULL, COALESCE, NULLIF

### CASE (SQL ka if-else)

```sql
-- Searched CASE
SELECT name, salary,
    CASE
        WHEN salary >= 80000 THEN 'High'
        WHEN salary >= 55000 THEN 'Medium'
        ELSE 'Low'
    END AS salary_band
FROM employees;

-- Simple CASE
SELECT name,
    CASE dept_id
        WHEN 1 THEN 'Tech'
        WHEN 2 THEN 'People'
        ELSE 'Other'
    END AS team
FROM employees;
```

### Conditional Aggregation (Pivot) — Bahut Useful

```sql
-- Har department mein High/Low earners ka count ek hi row mein
SELECT dept_id,
    SUM(CASE WHEN salary >= 60000 THEN 1 ELSE 0 END) AS high_earners,
    SUM(CASE WHEN salary <  60000 THEN 1 ELSE 0 END) AS low_earners
FROM employees
GROUP BY dept_id;
```

### IF, IFNULL, COALESCE, NULLIF

| Function | Kaam | Example | Result |
|----------|------|---------|--------|
| `IF(cond, a, b)` | Condition true to a, warna b | `IF(salary > 60000, 'Y', 'N')` | 'Y'/'N' |
| `IFNULL(a, b)` | a NULL ho to b | `IFNULL(dept_id, 0)` | 0 for Anjali |
| `COALESCE(a, b, c...)` | Pehli non-NULL value | `COALESCE(phone, email, 'N/A')` | — |
| `NULLIF(a, b)` | a = b ho to NULL | `NULLIF(qty, 0)` | Divide-by-zero se bachao |

```sql
SELECT name, COALESCE(dept_id, 'No Department') AS dept FROM employees;

-- Divide by zero safe
SELECT total_amount / NULLIF(quantity, 0) FROM some_table;
```

---

## 16. String Functions

| Function | Kaam | Example | Result |
|----------|------|---------|--------|
| `CONCAT(a, b, ...)` | Jodna | `CONCAT('Hi ', name)` | `Hi Rahul` |
| `CONCAT_WS(sep, a, b)` | Separator ke saath jodna (NULL skip) | `CONCAT_WS('-', 'A', 'B')` | `A-B` |
| `UPPER()` / `LOWER()` | Case change | `UPPER('abc')` | `ABC` |
| `LENGTH()` | Bytes count | `LENGTH('हि')` | 6 |
| `CHAR_LENGTH()` | Characters count | `CHAR_LENGTH('हि')` | 2 |
| `SUBSTRING(s, pos, len)` | Hissa nikalna (1-based) | `SUBSTRING('Hello', 2, 3)` | `ell` |
| `LEFT(s, n)` / `RIGHT(s, n)` | Shuru/aakhri n chars | `LEFT('Hello', 2)` | `He` |
| `TRIM()` / `LTRIM()` / `RTRIM()` | Spaces hatana | `TRIM('  hi  ')` | `hi` |
| `REPLACE(s, from, to)` | Replace | `REPLACE('a-b', '-', '_')` | `a_b` |
| `INSTR(s, sub)` / `LOCATE(sub, s)` | Position dhundhna | `INSTR('hello', 'l')` | 3 |
| `LPAD(s, n, c)` / `RPAD()` | Padding | `LPAD('7', 3, '0')` | `007` |
| `REVERSE(s)` | Ulta | `REVERSE('abc')` | `cba` |
| `SUBSTRING_INDEX(s, delim, n)` | Delimiter tak ka hissa | `SUBSTRING_INDEX('a@b.com', '@', 1)` | `a` |
| `FORMAT(n, d)` | Number formatting | `FORMAT(1234567.8, 2)` | `1,234,567.80` |

```sql
-- Email se username aur domain nikalo
SELECT email,
       SUBSTRING_INDEX(email, '@', 1)  AS username,
       SUBSTRING_INDEX(email, '@', -1) AS domain
FROM employees;

-- Name ka pehla letter capital, baaki small
SELECT CONCAT(UPPER(LEFT(name, 1)), LOWER(SUBSTRING(name, 2))) AS proper_name
FROM employees;

-- Employee code: EMP-001
SELECT CONCAT('EMP-', LPAD(id, 3, '0')) AS emp_code, name FROM employees;
```

---

## 17. Date & Time Functions

### Current Date/Time

| Function | Result Example |
|----------|----------------|
| `NOW()` | `2026-11-12 22:35:10` |
| `CURDATE()` | `2026-11-12` |
| `CURTIME()` | `22:35:10` |
| `UTC_TIMESTAMP()` | UTC date-time |

### Parts Nikalna

```sql
SELECT hire_date,
       YEAR(hire_date)      AS yr,
       MONTH(hire_date)     AS mon,
       DAY(hire_date)       AS dy,
       MONTHNAME(hire_date) AS month_name,
       DAYNAME(hire_date)   AS day_name,
       QUARTER(hire_date)   AS qtr,
       EXTRACT(YEAR_MONTH FROM hire_date) AS yr_mon      -- 201903
FROM employees;
```

### Date Arithmetic

```sql
SELECT DATE_ADD('2026-01-31', INTERVAL 1 MONTH);   -- 2026-02-28
SELECT DATE_SUB(CURDATE(), INTERVAL 7 DAY);         -- 7 din pehle
SELECT CURDATE() + INTERVAL 30 DAY;                 -- 30 din baad

-- DATEDIFF(end, start) → din ka difference
SELECT DATEDIFF('2026-03-01', '2026-02-01');         -- 28

-- TIMESTAMPDIFF(unit, start, end) → kisi bhi unit mein
SELECT name, TIMESTAMPDIFF(YEAR, hire_date, CURDATE()) AS experience_years
FROM employees;

-- Month ka last day
SELECT LAST_DAY('2026-02-10');                       -- 2026-02-28
```

### Formatting & Parsing

```sql
SELECT DATE_FORMAT(hire_date, '%d-%m-%Y') FROM employees;    -- 15-03-2019
SELECT DATE_FORMAT(NOW(), '%W, %d %M %Y %h:%i %p');           -- Thursday, 12 November 2026 10:35 PM
SELECT STR_TO_DATE('15/03/2019', '%d/%m/%Y');                 -- string → DATE
```

| Format | Matlab |
|--------|--------|
| `%Y` / `%y` | 2026 / 26 |
| `%m` / `%M` | 03 / March |
| `%d` | 01-31 |
| `%H` / `%h` | 24-hr / 12-hr hour |
| `%i` / `%s` | Minutes / Seconds |
| `%p` | AM/PM |
| `%W` | Day name |

### Common Date Queries

```sql
-- Is saal join karne wale
SELECT name FROM employees WHERE YEAR(hire_date) = YEAR(CURDATE());

-- Last 30 din ke orders (index-friendly tareeka)
SELECT * FROM orders WHERE order_date >= CURDATE() - INTERVAL 30 DAY;

-- Month-wise revenue
SELECT DATE_FORMAT(order_date, '%Y-%m') AS month, SUM(total_amount) AS revenue
FROM orders
WHERE status <> 'CANCELLED'
GROUP BY month
ORDER BY month;
```

**Performance Tip:** `WHERE YEAR(order_date) = 2026` column par function lagata hai → index use nahi hota. Range likho:

```sql
WHERE order_date >= '2026-01-01' AND order_date < '2027-01-01'
```

---

## 18. Numeric Functions

| Function | Example | Result |
|----------|---------|--------|
| `ROUND(n, d)` | `ROUND(123.456, 2)` | 123.46 |
| `TRUNCATE(n, d)` | `TRUNCATE(123.456, 2)` | 123.45 |
| `CEIL(n)` / `FLOOR(n)` | `CEIL(4.1)` / `FLOOR(4.9)` | 5 / 4 |
| `ABS(n)` | `ABS(-10)` | 10 |
| `MOD(a, b)` / `a % b` | `MOD(10, 3)` | 1 |
| `POWER(a, b)` | `POWER(2, 10)` | 1024 |
| `SQRT(n)` | `SQRT(16)` | 4 |
| `RAND()` | `RAND()` | 0-1 random |

```sql
SELECT name, ROUND(salary / 12, 2) AS monthly_salary FROM employees;

-- Random 2 employees (⚠️ badi table par slow)
SELECT name FROM employees ORDER BY RAND() LIMIT 2;
```

---

## 19. Window Functions

(MySQL 8+. Detail ke liye `09-MySQL-8-New-Features.md` bhi dekho.)

**GROUP BY vs Window Function:** GROUP BY rows ko ek row mein collapse karta hai; window function **har row rakhta hai** aur saath mein calculation jodta hai.

### Syntax

```sql
function_name() OVER (
    [PARTITION BY col]   -- groups (optional)
    [ORDER BY col]       -- order within group
    [frame]              -- ROWS BETWEEN ... (optional)
)
```

### ROW_NUMBER, RANK, DENSE_RANK

```sql
SELECT name, salary,
       ROW_NUMBER() OVER (ORDER BY salary DESC) AS row_num,
       RANK()       OVER (ORDER BY salary DESC) AS rnk,
       DENSE_RANK() OVER (ORDER BY salary DESC) AS dense_rnk
FROM employees;
```

| name | salary | row_num | rnk | dense_rnk |
|------|--------|---------|-----|-----------|
| Rahul | 90000 | 1 | 1 | 1 |
| Priya | 75000 | 2 | 2 | 2 |
| Amit | 75000 | 3 | 2 | 2 |
| Neha | 70000 | 4 | **4** | **3** |
| Sneha | 60000 | 5 | 5 | 4 |

| Function | Tie par | Gap after tie |
|----------|---------|---------------|
| `ROW_NUMBER()` | Alag number | — |
| `RANK()` | Same rank | Haan (2, 2, 4) |
| `DENSE_RANK()` | Same rank | Nahi (2, 2, 3) |

### PARTITION BY

```sql
-- Har department ke andar salary rank
SELECT name, dept_id, salary,
       DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS dept_rank
FROM employees;

-- Har row ke saath uske department ki average (GROUP BY ke bina)
SELECT name, dept_id, salary,
       AVG(salary) OVER (PARTITION BY dept_id) AS dept_avg,
       salary - AVG(salary) OVER (PARTITION BY dept_id) AS diff_from_avg
FROM employees;
```

### LAG / LEAD (Previous / Next Row)

```sql
SELECT id, order_date, total_amount,
       LAG(total_amount)  OVER (ORDER BY order_date) AS prev_order_amount,
       LEAD(total_amount) OVER (ORDER BY order_date) AS next_order_amount
FROM orders;
```

### Running Total & Moving Average

```sql
SELECT id, order_date, total_amount,
       SUM(total_amount) OVER (ORDER BY order_date) AS running_total,
       AVG(total_amount) OVER (ORDER BY order_date
                               ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS moving_avg_2
FROM orders;
```

### Other Window Functions

| Function | Kaam |
|----------|------|
| `NTILE(n)` | Rows ko n buckets mein baantna (quartiles) |
| `FIRST_VALUE(col)` | Window ki pehli value |
| `LAST_VALUE(col)` | Window ki aakhri value (frame dhyaan se) |
| `PERCENT_RANK()` | Relative rank 0-1 |
| `CUME_DIST()` | Cumulative distribution |

**Note:** Window function ko `WHERE` mein directly use nahi kar sakte — CTE/subquery mein wrap karke filter karo (Section 20 dekho).

---

## 20. CTE (WITH) & Recursive CTE

### Simple CTE

CTE = query ke andar ek named temporary result. Readable, reusable subquery.

```sql
WITH dept_avg AS (
    SELECT dept_id, AVG(salary) AS avg_salary
    FROM employees
    GROUP BY dept_id
)
SELECT e.name, e.salary, d.avg_salary
FROM employees e
JOIN dept_avg d ON e.dept_id = d.dept_id
WHERE e.salary > d.avg_salary;
```

### Multiple CTEs

```sql
WITH
order_totals AS (
    SELECT customer_id, SUM(total_amount) AS spent
    FROM orders
    WHERE status <> 'CANCELLED'
    GROUP BY customer_id
),
ranked AS (
    SELECT customer_id, spent,
           RANK() OVER (ORDER BY spent DESC) AS rnk
    FROM order_totals
)
SELECT c.name, r.spent, r.rnk
FROM ranked r
JOIN customers c ON c.id = r.customer_id;
```

### Window Function Filter (CTE ke through)

```sql
-- Har department ka top 1 earner
WITH ranked AS (
    SELECT name, dept_id, salary,
           ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn
    FROM employees
    WHERE dept_id IS NOT NULL
)
SELECT name, dept_id, salary FROM ranked WHERE rn = 1;
```

### Recursive CTE

Hierarchical data (org chart, categories tree) ya number series ke liye.

```sql
-- 1 se 10 tak numbers generate karo
WITH RECURSIVE nums AS (
    SELECT 1 AS n              -- anchor (start)
    UNION ALL
    SELECT n + 1 FROM nums     -- recursive part
    WHERE n < 10               -- stop condition (zaroori!)
)
SELECT n FROM nums;

-- Org chart: har employee ka level (CEO/top = 1)
WITH RECURSIVE org AS (
    SELECT id, name, manager_id, 1 AS level, CAST(name AS CHAR(200)) AS path
    FROM employees
    WHERE manager_id IS NULL

    UNION ALL

    SELECT e.id, e.name, e.manager_id, o.level + 1, CONCAT(o.path, ' > ', e.name)
    FROM employees e
    JOIN org o ON e.manager_id = o.id
)
SELECT name, level, path FROM org ORDER BY path;
```

**Important:** Recursive CTE mein stop condition na ho to infinite loop — MySQL `cte_max_recursion_depth` (default 1000) par error de deta hai.

---

## 21. Views

View = saved SELECT query jo virtual table ki tarah use hoti hai. Data store nahi karti (MySQL mein materialized views nahi hote).

```sql
-- View banao
CREATE VIEW v_employee_details AS
SELECT e.id, e.name, e.salary, d.name AS department, m.name AS manager
FROM employees e
LEFT JOIN departments d ON e.dept_id = d.id
LEFT JOIN employees m   ON e.manager_id = m.id;

-- Table ki tarah use karo
SELECT * FROM v_employee_details WHERE department = 'IT';

-- Update / replace
CREATE OR REPLACE VIEW v_high_earners AS
SELECT id, name, salary FROM employees WHERE salary > 70000;

-- Delete
DROP VIEW IF EXISTS v_high_earners;

-- Saare views dekho
SHOW FULL TABLES WHERE Table_type = 'VIEW';
```

### Views ke Fayde

| Fayda | Explain |
|-------|---------|
| Simplicity | Complex JOIN ek baar likho, baar-baar use karo |
| Security | Sensitive columns (salary) hide karke sirf view ka access do |
| Abstraction | Table structure badle to bhi view same interface de sakta hai |

**WITH CHECK OPTION:** Updatable view mein aisi row insert/update nahi hone deta jo view ki condition ke bahar ho.

```sql
CREATE VIEW v_it_employees AS
SELECT * FROM employees WHERE dept_id = 1
WITH CHECK OPTION;
```

---

## 22. Stored Procedures, Functions, Triggers, Events

**Note:** MySQL CLI mein multi-statement body ke liye `DELIMITER` change karna padta hai, kyunki body ke andar `;` hota hai. Workbench mein bhi same syntax kaam karta hai.

### Stored Procedure

```sql
DELIMITER $$

CREATE PROCEDURE get_employees_by_dept(IN p_dept_id INT)
BEGIN
    SELECT id, name, salary
    FROM employees
    WHERE dept_id = p_dept_id;
END $$

DELIMITER ;

CALL get_employees_by_dept(1);
```

### IN, OUT, INOUT Parameters

```sql
DELIMITER $$

CREATE PROCEDURE dept_salary_stats(
    IN  p_dept_id INT,
    OUT p_total   DECIMAL(12,2),
    OUT p_count   INT
)
BEGIN
    SELECT SUM(salary), COUNT(*)
    INTO p_total, p_count
    FROM employees
    WHERE dept_id = p_dept_id;
END $$

DELIMITER ;

CALL dept_salary_stats(1, @total, @cnt);
SELECT @total, @cnt;      -- 240000, 3
```

### Variables, IF, LOOP

```sql
DELIMITER $$

CREATE PROCEDURE give_raise(IN p_emp_id INT, IN p_percent DECIMAL(5,2))
BEGIN
    DECLARE v_salary DECIMAL(10,2);

    SELECT salary INTO v_salary FROM employees WHERE id = p_emp_id;

    IF v_salary IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Employee not found';
    ELSEIF p_percent > 30 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Raise too high';
    ELSE
        UPDATE employees
        SET salary = salary * (1 + p_percent / 100)
        WHERE id = p_emp_id;
    END IF;
END $$

DELIMITER ;

CALL give_raise(5, 10);
```

### Stored Function

Function **ek value return** karta hai aur SELECT ke andar use ho sakta hai.

```sql
DELIMITER $$

CREATE FUNCTION annual_salary(p_monthly DECIMAL(10,2))
RETURNS DECIMAL(12,2)
DETERMINISTIC
BEGIN
    RETURN p_monthly * 12;
END $$

DELIMITER ;

SELECT name, annual_salary(salary) FROM employees;
```

### Procedure vs Function

| | Procedure | Function |
|--|-----------|----------|
| Return | 0 ya multiple (OUT params / result sets) | Exactly 1 value |
| Call | `CALL proc()` | `SELECT func()` |
| SELECT ke andar use | Nahi | Haan |
| DML (INSERT/UPDATE) | Haan | Limited / avoid |
| Transaction control | Haan | Nahi |

### Triggers

Table par INSERT/UPDATE/DELETE hone par apne aap chalne wala code.

```sql
-- Audit table
CREATE TABLE salary_audit (
    id INT AUTO_INCREMENT PRIMARY KEY,
    emp_id INT,
    old_salary DECIMAL(10,2),
    new_salary DECIMAL(10,2),
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

DELIMITER $$

-- AFTER UPDATE: salary change ka log
CREATE TRIGGER trg_salary_audit
AFTER UPDATE ON employees
FOR EACH ROW
BEGIN
    IF OLD.salary <> NEW.salary THEN
        INSERT INTO salary_audit (emp_id, old_salary, new_salary)
        VALUES (OLD.id, OLD.salary, NEW.salary);
    END IF;
END $$

-- BEFORE INSERT: email lowercase
CREATE TRIGGER trg_email_lower
BEFORE INSERT ON employees
FOR EACH ROW
BEGIN
    SET NEW.email = LOWER(NEW.email);
END $$

DELIMITER ;

SHOW TRIGGERS;
DROP TRIGGER IF EXISTS trg_email_lower;
```

| Keyword | Matlab |
|---------|--------|
| `BEFORE` / `AFTER` | Operation se pehle / baad |
| `NEW.col` | Nayi value (INSERT, UPDATE) |
| `OLD.col` | Purani value (UPDATE, DELETE) |

**Caution:** Triggers "hidden logic" hote hain — debugging mushkil, bulk operations slow. Business logic app layer mein rakhna usually better hai; triggers audit/simple consistency ke liye theek hain.

### Events (Scheduled Jobs)

```sql
SET GLOBAL event_scheduler = ON;

CREATE EVENT ev_cleanup_cancelled_orders
ON SCHEDULE EVERY 1 DAY
STARTS '2026-11-13 02:00:00'
DO
    DELETE FROM orders
    WHERE status = 'CANCELLED' AND order_date < CURDATE() - INTERVAL 1 YEAR;

SHOW EVENTS;
DROP EVENT IF EXISTS ev_cleanup_cancelled_orders;
```

---

## 23. Transactions Commands

(Theory — ACID, isolation levels, MVCC — `05-Transactions-and-ACID.md` mein hai. Yahan sirf commands.)

```sql
START TRANSACTION;      -- ya BEGIN;

UPDATE products SET stock = stock - 1 WHERE id = 1;
INSERT INTO orders (customer_id, order_date, status, total_amount)
VALUES (2, CURDATE(), 'PENDING', 55000);

COMMIT;                 -- changes permanent
-- ya
ROLLBACK;               -- saare changes cancel
```

### SAVEPOINT

```sql
START TRANSACTION;

UPDATE employees SET salary = salary + 1000 WHERE dept_id = 1;
SAVEPOINT after_it;

UPDATE employees SET salary = salary + 1000 WHERE dept_id = 2;
ROLLBACK TO SAVEPOINT after_it;    -- sirf HR wala change undo

COMMIT;                            -- IT wala change save
```

### Autocommit

```sql
SELECT @@autocommit;     -- 1 = har statement apne aap commit
SET autocommit = 0;      -- manual COMMIT chahiye
```

### Row Locking ke Saath (Concurrency safe)

```sql
START TRANSACTION;
SELECT stock FROM products WHERE id = 1 FOR UPDATE;   -- row lock
UPDATE products SET stock = stock - 1 WHERE id = 1;
COMMIT;
```

---

## 24. Index Commands

(Theory `03-Indexing-Deep-Dive.md` mein. Yahan commands.)

```sql
-- Index banao
CREATE INDEX idx_emp_dept ON employees(dept_id);

-- Composite index
CREATE INDEX idx_orders_cust_date ON orders(customer_id, order_date);

-- Unique index
CREATE UNIQUE INDEX uq_product_name ON products(name);

-- Table ke indexes dekho
SHOW INDEX FROM employees;

-- Index hatao
DROP INDEX idx_emp_dept ON employees;

-- Query index use kar rahi hai ya nahi
EXPLAIN SELECT * FROM orders WHERE customer_id = 1;
```

---

## 25. Users & Privileges (DCL)

```sql
-- User banao
CREATE USER 'app_user'@'%' IDENTIFIED BY 'Str0ng#Pass';

-- Permissions do
GRANT SELECT, INSERT, UPDATE, DELETE ON company_db.* TO 'app_user'@'%';

-- Read-only user
CREATE USER 'report_user'@'localhost' IDENTIFIED BY 'R3port#Pass';
GRANT SELECT ON company_db.* TO 'report_user'@'localhost';

-- Permissions dekho
SHOW GRANTS FOR 'app_user'@'%';

-- Permission wapas lo
REVOKE DELETE ON company_db.* FROM 'app_user'@'%';

-- Password change
ALTER USER 'app_user'@'%' IDENTIFIED BY 'N3w#Pass';

-- User delete
DROP USER 'report_user'@'localhost';
```

**Rule:** App user ko kabhi `ALL PRIVILEGES` ya `SUPER` mat do — least privilege. (Detail: `12-MySQL-Security.md`.)

---

## 26. SQL Query Execution Order

Hum query jis order mein **likhte** hain, MySQL use us order mein **chalata nahi**.

```text
Likhne ka order:              Logical execution order:
SELECT                        1. FROM / JOIN      → tables lao, jodo
FROM                          2. WHERE            → rows filter
JOIN                          3. GROUP BY         → groups banao
WHERE                         4. HAVING           → groups filter
GROUP BY                      5. SELECT           → columns / expressions / window functions
HAVING                        6. DISTINCT         → duplicates hatao
ORDER BY                      7. ORDER BY         → sort
LIMIT                         8. LIMIT / OFFSET   → rows kaato
```

### Iska Matlab

```sql
-- ❌ WHERE mein SELECT ka alias use nahi kar sakte (WHERE pehle chalta hai)
SELECT name, salary * 12 AS annual FROM employees WHERE annual > 800000;

-- ✅ Expression repeat karo
SELECT name, salary * 12 AS annual FROM employees WHERE salary * 12 > 800000;

-- ✅ ORDER BY mein alias chalega (ORDER BY baad mein chalta hai)
SELECT name, salary * 12 AS annual FROM employees ORDER BY annual DESC;
```

MySQL extension ke taur par `HAVING` mein bhi SELECT alias allow karta hai, lekin standard SQL mein ye portable nahi hai.

---

## 27. Top 20 Interview SQL Queries

Sab queries upar wale sample database par chalti hain.

### Q1: Second highest salary

```sql
-- Method 1: LIMIT OFFSET
SELECT DISTINCT salary
FROM employees
ORDER BY salary DESC
LIMIT 1 OFFSET 1;                    -- 75000

-- Method 2: Subquery (agar 2nd na ho to NULL)
SELECT MAX(salary) AS second_highest
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);

-- Method 3: DENSE_RANK (Nth ke liye best)
WITH r AS (
    SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
    FROM employees
)
SELECT DISTINCT salary FROM r WHERE rnk = 2;
```

**DISTINCT kyun?** Priya aur Amit dono 75000 kamate hain — bina DISTINCT ke `OFFSET 1` bhi 75000 deta, lekin `OFFSET 2` (third highest) galat 75000 de deta.

### Q2: Nth highest salary (N = 3)

```sql
WITH r AS (
    SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
    FROM employees
)
SELECT DISTINCT salary FROM r WHERE rnk = 3;     -- 70000
```

### Q3: Har department ki highest salary aur woh employee

```sql
WITH r AS (
    SELECT e.name, d.name AS dept, e.salary,
           RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rnk
    FROM employees e
    JOIN departments d ON e.dept_id = d.id
)
SELECT dept, name, salary FROM r WHERE rnk = 1;
```

### Q4: Har department ke top 2 earners

```sql
WITH r AS (
    SELECT name, dept_id, salary,
           DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
    FROM employees
    WHERE dept_id IS NOT NULL
)
SELECT * FROM r WHERE rnk <= 2;
```

### Q5: Duplicate records dhundhna

```sql
-- Same salary wale
SELECT salary, COUNT(*) AS cnt
FROM employees
GROUP BY salary
HAVING COUNT(*) > 1;                 -- 75000 → 2

-- Duplicate rows ki details
SELECT * FROM employees
WHERE salary IN (
    SELECT salary FROM employees GROUP BY salary HAVING COUNT(*) > 1
);
```

### Q6: Duplicate rows delete karna (ek copy rakhna)

```sql
-- Same email wale duplicates mein se sabse chhota id rakho
DELETE e1
FROM employees e1
JOIN employees e2
  ON e1.email = e2.email
 AND e1.id > e2.id;

-- Window function wala tareeka
DELETE FROM employees
WHERE id IN (
    SELECT id FROM (
        SELECT id, ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) AS rn
        FROM employees
    ) t
    WHERE rn > 1
);
```

### Q7: Employees jo apne manager se zyada kamate hain

```sql
SELECT e.name AS employee, e.salary, m.name AS manager, m.salary AS manager_salary
FROM employees e
JOIN employees m ON e.manager_id = m.id
WHERE e.salary > m.salary;
```

### Q8: Jo employees manager hain

```sql
SELECT DISTINCT m.name
FROM employees m
JOIN employees e ON e.manager_id = m.id;     -- Rahul, Sneha, Neha
```

### Q9: Customers jinhone kabhi order nahi kiya

```sql
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;                          -- Meera
```

### Q10: Departments jinme koi employee nahi

```sql
SELECT d.name
FROM departments d
WHERE NOT EXISTS (SELECT 1 FROM employees e WHERE e.dept_id = d.id);  -- Finance
```

### Q11: Department-wise total salary, sabse zyada wala pehle

```sql
SELECT d.name, SUM(e.salary) AS total_salary
FROM departments d
JOIN employees e ON e.dept_id = d.id
GROUP BY d.id, d.name
ORDER BY total_salary DESC;
```

### Q12: Average se zyada salary wale employees

```sql
SELECT name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees);
```

### Q13: Har customer ka total spend (cancelled chhod ke)

```sql
SELECT c.name, COALESCE(SUM(o.total_amount), 0) AS total_spent
FROM customers c
LEFT JOIN orders o
       ON o.customer_id = c.id
      AND o.status <> 'CANCELLED'
GROUP BY c.id, c.name
ORDER BY total_spent DESC;
-- Ravi 55500, Pooja 8000, Arjun 1040, Meera 0
```

### Q14: Best-selling product (quantity ke hisaab se)

```sql
SELECT p.name, SUM(oi.quantity) AS total_qty
FROM order_items oi
JOIN products p ON p.id = oi.product_id
GROUP BY p.id, p.name
ORDER BY total_qty DESC
LIMIT 1;
```

### Q15: Running total of revenue

```sql
SELECT order_date, total_amount,
       SUM(total_amount) OVER (ORDER BY order_date, id) AS running_revenue
FROM orders
WHERE status <> 'CANCELLED';
```

### Q16: Month-wise order count aur revenue (pivot style)

```sql
SELECT
    DATE_FORMAT(order_date, '%Y-%m') AS month,
    COUNT(*) AS total_orders,
    SUM(CASE WHEN status = 'DELIVERED' THEN 1 ELSE 0 END) AS delivered,
    SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelled,
    SUM(CASE WHEN status <> 'CANCELLED' THEN total_amount ELSE 0 END) AS revenue
FROM orders
GROUP BY month
ORDER BY month;
```

### Q17: Consecutive login days (classic "islands" problem)

```sql
-- logins(user_id, login_date) table maan ke
WITH g AS (
    SELECT user_id, login_date,
           DATE_SUB(login_date,
                    INTERVAL ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) DAY) AS grp
    FROM (SELECT DISTINCT user_id, login_date FROM logins) d
)
SELECT user_id, MIN(login_date) AS streak_start, MAX(login_date) AS streak_end,
       COUNT(*) AS streak_days
FROM g
GROUP BY user_id, grp
HAVING COUNT(*) >= 3;
```

**Logic:** Lagataar dates mein se row_number minus karo to har lagataar streak ke liye same "group date" aata hai.

### Q18: Values swap karna (M ↔ F) ek UPDATE mein

```sql
UPDATE users
SET gender = CASE gender WHEN 'M' THEN 'F' WHEN 'F' THEN 'M' ELSE gender END;
```

### Q19: Even/odd position wali rows

```sql
-- id even
SELECT * FROM employees WHERE MOD(id, 2) = 0;

-- Actual position even (ids mein gaps ho tab bhi)
SELECT * FROM (
    SELECT e.*, ROW_NUMBER() OVER (ORDER BY id) AS rn FROM employees e
) t
WHERE MOD(rn, 2) = 0;
```

### Q20: Har employee ki salary uske department average ke saath compare

```sql
SELECT name, dept_id, salary,
       ROUND(AVG(salary) OVER (PARTITION BY dept_id), 2) AS dept_avg,
       CASE
           WHEN salary > AVG(salary) OVER (PARTITION BY dept_id) THEN 'Above Avg'
           WHEN salary = AVG(salary) OVER (PARTITION BY dept_id) THEN 'Average'
           ELSE 'Below Avg'
       END AS comparison
FROM employees
WHERE dept_id IS NOT NULL;
```

---

## 28. Common Pitfalls

| # | Galti | Sahi Tareeka |
|---|-------|--------------|
| 1 | `WHERE col = NULL` | `WHERE col IS NULL` |
| 2 | `NOT IN` subquery mein NULL | `NOT EXISTS` use karo |
| 3 | UPDATE/DELETE bina WHERE | Pehle SELECT se check, `SQL_SAFE_UPDATES` |
| 4 | LEFT JOIN ke baad right table ka filter WHERE mein | Condition `ON` mein daalo |
| 5 | `COUNT(*)` with LEFT JOIN empty groups ke liye | `COUNT(right_table.id)` |
| 6 | `SELECT *` production mein | Sirf zaroori columns |
| 7 | Column par function (`YEAR(date) = 2026`) | Range condition (index use hoga) |
| 8 | `LIKE '%abc'` badi table par | Full-text index / alag search engine |
| 9 | Deep `OFFSET` pagination | Keyset pagination (`WHERE id > last_id`) |
| 10 | Money ke liye FLOAT | `DECIMAL(10,2)` |
| 11 | WHERE mein SELECT alias | Expression repeat ya subquery/CTE |
| 12 | `UNION` jab duplicates possible hi nahi | `UNION ALL` (fast) |
| 13 | String concat ke liye `+` | `CONCAT()` (MySQL mein `+` numeric add karta hai) |
| 14 | `utf8` charset | `utf8mb4` |
| 15 | App queries mein string concatenation se values daalna | Parameterized queries (SQL injection se bachao) |

---

## 29. Cheat Sheet

### Query Template

```sql
SELECT   [DISTINCT] col1, agg(col2) AS alias
FROM     table1 t1
[INNER|LEFT|RIGHT] JOIN table2 t2 ON t1.id = t2.t1_id
WHERE    row_condition
GROUP BY col1
HAVING   group_condition
ORDER BY alias DESC
LIMIT    n OFFSET m;
```

### Quick Reference

| Kaam | Query |
|------|-------|
| Table structure | `DESC table;` |
| Rows count | `SELECT COUNT(*) FROM table;` |
| Top N | `ORDER BY col DESC LIMIT N` |
| Unique values | `SELECT DISTINCT col` |
| Group count | `GROUP BY col` + `COUNT(*)` |
| Group filter | `HAVING COUNT(*) > 1` |
| Missing relation | `LEFT JOIN ... WHERE right.id IS NULL` |
| Nth highest | `DENSE_RANK() OVER (ORDER BY col DESC)` |
| Top N per group | `ROW_NUMBER() OVER (PARTITION BY g ORDER BY col DESC)` |
| Running total | `SUM(col) OVER (ORDER BY date)` |
| Previous row | `LAG(col) OVER (ORDER BY date)` |
| Pivot | `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` |
| Hierarchy | `WITH RECURSIVE` |
| UPSERT | `INSERT ... ON DUPLICATE KEY UPDATE` |
| Safe change | `START TRANSACTION; ... COMMIT/ROLLBACK;` |

### JOIN Yaad Rakhne ka Tareeka

```text
INNER  → dono mein ho
LEFT   → left ka sab
RIGHT  → right ka sab
FULL   → LEFT UNION RIGHT (MySQL mein)
CROSS  → sab × sab
SELF   → table khud se (manager-employee)
```

---

## Practice

1. Sample database setup karo aur Section 7-14 ki har query run karke output dekho.
2. "Har customer ne kaunsi category mein kitna kharch kiya" — 4 tables JOIN + GROUP BY se likho.
3. `NOT IN` aur `NOT EXISTS` dono se "employees who are not managers" likho — NULL trap khud dekho.
4. Department-wise salary report banao: total, average, min, max, employee count, `WITH ROLLUP` ke saath.
5. `give_raise` procedure mein transaction add karo aur salary audit trigger fire hote dekho.
6. Recursive CTE se org chart print karo (indentation ke saath `LPAD`/`REPEAT` use karke).
7. Section 27 ke 20 interview queries bina dekhe khud likhne ki koshish karo.

> "SQL ka asli test syntax nahi, **logic** hai — pehle socho 'kaunsi rows, kaise groups, kaunsa order', phir query likho."
