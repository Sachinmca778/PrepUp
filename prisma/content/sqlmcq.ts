// 50 SQL interview MCQs — practice directly in the app.
// correctIndex: 0 = A, 1 = B, 2 = C, 3 = D

export type SeedMcq = {
  question: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
  correctIndex: number
  explanation: string
  explanationHi?: string
  codeExample?: string
  difficulty: 'EASY' | 'MEDIUM' | 'HARD'
  tags?: string
}

export const sqlMcqTopic = {
  name: '40. SQL: 50 Practice MCQs',
  description: 'Solve 50 real interview SQL MCQs right here — joins, grouping, indexes, ACID, windows. Instant answers with simple explanations.',
  color: 'teal',
  icon: 'database',
  order: 40,
  category: 'SQL & Database',
}

export const sqlMcqs: SeedMcq[] = [
  {
    question: 'Which statement removes ALL rows from a table but keeps the table structure, and is fastest?',
    optionA: 'DELETE FROM employees',
    optionB: 'DROP TABLE employees',
    optionC: 'TRUNCATE TABLE employees',
    optionD: 'ALTER TABLE employees REMOVE ROWS',
    correctIndex: 2,
    explanation:
      'TRUNCATE deallocates the data pages instead of deleting row-by-row, so it is much faster than DELETE and keeps the table (columns, indexes, constraints). DROP removes the whole table itself. Remember: TRUNCATE is DDL, DELETE is DML.',
    explanationHi:
      'TRUNCATE poore data pages ko hi release kar deta hai — row by row delete nahi karta, isliye sabse fast hai. Table structure safe rehta hai. DROP pura table hata deta hai.',
    difficulty: 'EASY',
    tags: 'ddl,truncate,basics',
  },
  {
    question: 'Inside an open transaction, which of these can NOT be rolled back in most databases (MySQL/SQL Server)?',
    optionA: 'DELETE',
    optionB: 'UPDATE',
    optionC: 'INSERT',
    optionD: 'TRUNCATE',
    correctIndex: 3,
    explanation:
      'DELETE, UPDATE and INSERT are DML — they can all be undone with ROLLBACK before COMMIT. TRUNCATE is DDL and commits implicitly in MySQL/SQL Server, so it cannot be rolled back like DML. (PostgreSQL is an exception — its TRUNCATE is transactional.)',
    explanationHi:
      'DML (INSERT/UPDATE/DELETE) ko ROLLBACK kar sakte ho. TRUNCATE DDL hai — wo aksar auto-commit ho jata hai, isliye wapas nahi laa sakte.',
    codeExample:
      'BEGIN;\nDELETE FROM orders WHERE id = 5;  -- undo possible\nTRUNCATE TABLE orders;              -- committed, no undo in MySQL\nROLLBACK;                           -- row 5 stays deleted!',
    difficulty: 'MEDIUM',
    tags: 'transactions,ddl',
  },
  {
    question: 'A column "bonus" has values (500, NULL, 300, NULL). What do COUNT(bonus) and COUNT(*) return?',
    optionA: '4 and 4',
    optionB: '2 and 4',
    optionC: '4 and 2',
    optionD: '2 and 2',
    correctIndex: 1,
    explanation:
      'COUNT(column) skips NULLs, COUNT(*) counts every row. So COUNT(bonus) = 2 (only 500 and 300) while COUNT(*) = 4. All aggregates (SUM, AVG, MIN, MAX) also ignore NULL values.',
    explanationHi:
      'COUNT(column) NULL ko skip karta hai, COUNT(*) sab rows ginta hai. Isliye 2 aur 4. SUM/AVG/MIN/MAX bhi NULL ignore karte hain.',
    difficulty: 'MEDIUM',
    tags: 'aggregates,null',
  },
  {
    question: 'Which query correctly finds the SECOND highest salary from employees(salary)?',
    optionA: 'SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees)',
    optionB: 'SELECT salary FROM employees ORDER BY salary DESC LIMIT 1',
    optionC: 'SELECT MAX(salary) FROM employees WHERE salary = salary',
    optionD: 'SELECT TOP 1 salary FROM employees ORDER BY salary ASC',
    correctIndex: 0,
    explanation:
      'Option A: first find the max, then find the max of everything BELOW it — that is exactly the 2nd highest. Option B returns the highest. The modern way is DENSE_RANK() OVER (ORDER BY salary DESC) and pick rank = 2.',
    explanationHi:
      'Pehla subquery MAX nikalta hai, phir usse chhoti salaries me se MAX = 2nd highest. DENSE_RANK() se bhi hota hai: rank 2 wali row lo.',
    codeExample:
      "-- classic way\nSELECT MAX(salary) FROM employees\nWHERE salary < (SELECT MAX(salary) FROM employees);\n\n-- modern window function way\nSELECT DISTINCT salary FROM (\n  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk\n  FROM employees\n) t WHERE rnk = 2;",
    difficulty: 'HARD',
    tags: 'subqueries,scenarios',
  },
  {
    question: 'Which JOIN returns every row of the LEFT table, with NULLs where the right table has no match?',
    optionA: 'INNER JOIN',
    optionB: 'LEFT JOIN',
    optionC: 'RIGHT JOIN',
    optionD: 'CROSS JOIN',
    correctIndex: 1,
    explanation:
      'LEFT JOIN (LEFT OUTER JOIN) keeps all left rows; unmatched right-side columns come back as NULL. INNER JOIN drops unmatched rows, RIGHT JOIN is the mirror image, CROSS JOIN pairs every row with every row.',
    explanationHi:
      'LEFT JOIN = left table ki saari rows guaranteed. Right side match na mile to NULL. Yaad rakho: LEFT JOIN + WHERE right.id IS NULL = "sirf unmatched rows" (anti-join).',
    codeExample:
      'SELECT c.name, o.total\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id;\n-- customers without orders appear with o.total = NULL',
    difficulty: 'EASY',
    tags: 'joins',
  },
  {
    question: 'Table A has 5 rows, table B has 4 rows. CROSS JOIN A and B — how many rows come back?',
    optionA: '9',
    optionB: '20',
    optionC: '5',
    optionD: 'Depends on matching keys',
    correctIndex: 1,
    explanation:
      'CROSS JOIN is the Cartesian product: every row of A paired with every row of B = 5 × 4 = 20 rows. It needs no ON condition. Forgetting a JOIN condition in an INNER JOIN gives the same accidental explosion.',
    explanationHi:
      'CROSS JOIN = Cartesian product = 5 × 4 = 20 rows, har row har row ke saath. JOIN me ON condition bhool jao to yahi hota hai — beware!',
    difficulty: 'EASY',
    tags: 'joins,cross-join',
  },
  {
    question: 'Which query finds duplicate emails in users(email)?',
    optionA: "SELECT email FROM users WHERE email = email",
    optionB: 'SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1',
    optionC: 'SELECT email FROM users ORDER BY email HAVING COUNT(*) > 1',
    optionD: 'SELECT DISTINCT email FROM users WHERE COUNT(email) > 1',
    correctIndex: 1,
    explanation:
      'Group by email, then filter groups with more than one row using HAVING. WHERE cannot be used here because it filters rows BEFORE grouping — aggregates need HAVING.',
    explanationHi:
      'GROUP BY email se same emails ek group me aa jate hain, phir HAVING COUNT(*) > 1 se sirf duplicates milte hain. WHERE kaam nahi karega kyunki wo grouping se pehle chalta hai.',
    codeExample:
      'SELECT email, COUNT(*) AS times\nFROM users\nGROUP BY email\nHAVING COUNT(*) > 1;',
    difficulty: 'MEDIUM',
    tags: 'group-by,scenarios',
  },
  {
    question: 'What is the difference between WHERE and HAVING?',
    optionA: 'No difference, they are aliases',
    optionB: 'WHERE filters rows before grouping; HAVING filters groups after aggregation',
    optionC: 'HAVING runs before WHERE',
    optionD: 'WHERE can only be used with JOINs',
    correctIndex: 1,
    explanation:
      'WHERE filters individual rows before GROUP BY runs. HAVING filters after aggregation, so it can use COUNT/SUM/AVG. Rule: use WHERE whenever possible — it shrinks data earlier and is faster.',
    explanationHi:
      'WHERE = grouping se pehle row filter. HAVING = grouping ke baad, aggregate functions ke saath. Tip: jahan WHERE chale wahan HAVING mat likho — performance better.',
    difficulty: 'MEDIUM',
    tags: 'group-by,where-having',
  },
  {
    question: 'What is the correct logical order of execution of a SELECT query?',
    optionA: 'SELECT → FROM → WHERE → GROUP BY → ORDER BY',
    optionB: 'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT',
    optionC: 'WHERE → FROM → SELECT → GROUP BY → LIMIT',
    optionD: 'FROM → SELECT → WHERE → HAVING → ORDER BY',
    correctIndex: 1,
    explanation:
      'SQL is written SELECT-first but executed FROM-first: FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT (aliases, aggregates) → ORDER BY → LIMIT/OFFSET. That is why you cannot use a SELECT alias inside WHERE, but you CAN in ORDER BY.',
    explanationHi:
      'Likhte ho SELECT pehle, par chalta hai FROM pehle: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. Isliye WHERE me column alias use nahi hota.',
    difficulty: 'MEDIUM',
    tags: 'basics,order-of-execution',
  },
  {
    question: 'What does the expression "NULL = NULL" return in SQL?',
    optionA: 'TRUE (1)',
    optionB: 'FALSE (0)',
    optionC: 'NULL',
    optionD: 'Error',
    correctIndex: 2,
    explanation:
      'NULL means "unknown", and comparing unknown with unknown gives unknown — the result is NULL, not TRUE. To test for NULL you must use IS NULL / IS NOT NULL.',
    explanationHi:
      'NULL ka matlab "unknown". Unknown = unknown bhi unknown hai, isliye result NULL. Null check karne ke liye IS NULL likhna zaroori hai, "=" nahi.',
    codeExample:
      'SELECT * FROM t WHERE col = NULL;   -- returns 0 rows, always\nSELECT * FROM t WHERE col IS NULL;   -- correct way',
    difficulty: 'MEDIUM',
    tags: 'null,basics',
  },
  {
    question: 'COALESCE(bonus, 0) does what?',
    optionA: 'Adds 0 to every bonus',
    optionB: 'Returns bonus; if bonus is NULL, returns 0 instead',
    optionC: 'Sets bonus column default to 0 permanently',
    optionD: 'Removes rows where bonus is NULL',
    correctIndex: 1,
    explanation:
      'COALESCE takes a list of values and returns the FIRST non-NULL one. COALESCE(bonus, 0) is the classic way to make NULL-safe math: SUM(salary + COALESCE(bonus, 0)).',
    explanationHi:
      'COALESPE pehli non-NULL value return karta hai. NULL bonus ko 0 bana deta hai — calculations safe ho jaate hain.',
    difficulty: 'EASY',
    tags: 'null,functions',
  },
  {
    question: 'Which statement about PRIMARY KEY vs UNIQUE KEY is TRUE?',
    optionA: 'Both allow NULLs and duplicates',
    optionB: 'A table can have many primary keys but only one unique key',
    optionC: 'Primary key: one per table, no NULLs; unique key: many per table, NULL allowed (once in most DBs)',
    optionD: 'Unique key cannot be used in joins',
    correctIndex: 2,
    explanation:
      'A table has exactly ONE primary key (NOT NULL + unique) — it is the row identity. UNIQUE constraints can be many, and most databases allow a single NULL in a unique column (MySQL allows multiple). Both can back indexes and be join keys.',
    explanationHi:
      'Primary key = table ki identity: sirf ek, NULL nahi. Unique key = kitne bhi ho sakte hain, NULL allow karta hai. Dono join me use ho sakte hain.',
    difficulty: 'EASY',
    tags: 'keys,constraints',
  },
  {
    question: 'FOREIGN KEY with ON DELETE CASCADE means:',
    optionA: 'Deleting the parent row is blocked if children exist',
    optionB: 'Deleting the parent row automatically deletes its child rows too',
    optionC: 'Child rows are set to NULL when parent is deleted',
    optionD: 'The child table cannot be truncated',
    correctIndex: 1,
    explanation:
      'CASCADE = the delete flows down to children. ON DELETE SET NULL nulls the foreign key column instead, and the default (NO ACTION/RESTRICT) blocks the parent delete while children exist.',
    explanationHi:
      'ON DELETE CASCADE: parent delete hua to children bhi auto-delete. SET NULL = child ka FK NULL ho jata hai. Default = parent delete block.',
    codeExample:
      'CREATE TABLE orders (\n  id INT PRIMARY KEY,\n  customer_id INT,\n  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE\n);',
    difficulty: 'MEDIUM',
    tags: 'keys,constraints',
  },
  {
    question: 'Partial dependency (a non-key column depending on only PART of a composite key) is removed in:',
    optionA: '1NF',
    optionB: '2NF',
    optionC: '3NF',
    optionD: 'BCNF',
    correctIndex: 1,
    explanation:
      '1NF: atomic values, no repeating groups. 2NF: 1NF + no partial dependency on a composite key. 3NF: 2NF + no transitive dependency (non-key → non-key). BCNF: every determinant is a candidate key.',
    explanationHi:
      '1NF = atomic values. 2NF = partial dependency hatao (composite key ka ek part se column depend). 3NF = transitive dependency hatao. BCNF = har determinant candidate key ho.',
    difficulty: 'MEDIUM',
    tags: 'normalization,design',
  },
  {
    question: 'A non-key column depending on another non-key column (A → B → C) is called a:',
    optionA: 'Partial dependency — fixed in 2NF',
    optionB: 'Transitive dependency — fixed in 3NF',
    optionC: 'Join dependency',
    optionD: 'Multivalued dependency',
    correctIndex: 1,
    explanation:
      'If zip_code → city and city → weather_zone, then zip transitively decides weather_zone. 3NF removes such non-key → non-key chains. Interview one-liner: "the key, the whole key, and nothing but the key".',
    explanationHi:
      'Non-key se non-key ka depend = transitive dependency. 3NF me hatati hai. Yaad rakhne ka mantra: "the key, the whole key, nothing but the key".',
    difficulty: 'MEDIUM',
    tags: 'normalization,design',
  },
  {
    question: 'ACID stands for:',
    optionA: 'Atomic, Consistent, Isolated, Durable',
    optionB: 'Automated, Concurrent, Indexed, Distributed',
    optionC: 'Atomic, Clustered, Incremental, Deterministic',
    optionD: 'Append, Commit, Insert, Delete',
    correctIndex: 0,
    explanation:
      'Atomicity: all-or-nothing. Consistency: valid state to valid state. Isolation: parallel transactions do not see each other half-done. Durability: once committed, data survives crashes.',
    explanationHi:
      'A = sab kuch ya kuch nahi (all-or-nothing). C = data hamesha valid state me. I = parallel transactions ek dusre ko disturb nahi karte. D = commit ke baad crash bhi data safe.',
    difficulty: 'EASY',
    tags: 'transactions,acid',
  },
  {
    question: 'Which isolation level allows DIRTY READS (reading uncommitted data of another transaction)?',
    optionA: 'READ COMMITTED',
    optionB: 'SERIALIZABLE',
    optionC: 'READ UNCOMMITTED',
    optionD: 'REPEATABLE READ',
    correctIndex: 2,
    explanation:
      'READ UNCOMMITTED reads even uncommitted rows — fastest but unsafe. READ COMMITTED (default in Oracle/Postgres) reads only committed rows. REPEATABLE READ keeps the same snapshot. SERIALIZABLE behaves like one-at-a-time execution.',
    explanationHi:
      'READ UNCOMMITTED = doosre ke uncommitted data bhi padh leta hai (dirty read). SERIALIZABLE = sabse strict, ek-ek karke. Default Postgres/Oracle me READ COMMITTED hota hai.',
    difficulty: 'MEDIUM',
    tags: 'transactions,isolation',
  },
  {
    question: 'Which clause implements pagination in MySQL/PostgreSQL?',
    optionA: 'SKIP ... TAKE',
    optionB: 'LIMIT 10 OFFSET 20',
    optionC: 'ROWNUM 20 TO 30',
    optionD: 'PAGE 3 OF 10',
    correctIndex: 1,
    explanation:
      'LIMIT says how many rows, OFFSET says how many to skip. Page 3 with size 10 = LIMIT 10 OFFSET 20. (SQL Server uses OFFSET ... FETCH NEXT, Oracle uses FETCH FIRST.)',
    explanationHi:
      'LIMIT = kitni rows, OFFSET = kitni skip. Page 3 (size 10) = LIMIT 10 OFFSET 20. Deep pages get slow — keyset pagination better hai.',
    codeExample:
      'SELECT id, name FROM products\nORDER BY id\nLIMIT 10 OFFSET 20;  -- page 3, 10 per page',
    difficulty: 'MEDIUM',
    tags: 'basics,pagination',
  },
  {
    question: 'Is BETWEEN 10 AND 20 inclusive of both 10 and 20?',
    optionA: 'No, only 10 is included',
    optionB: 'No, only 20 is included',
    optionC: 'Yes, both endpoints are included',
    optionD: 'No, neither endpoint is included',
    correctIndex: 2,
    explanation:
      'BETWEEN is inclusive on both ends: it is short for col >= 10 AND col <= 20. Classic trap for date ranges — BETWEEN \'2024-01-01\' AND \'2024-12-31\' misses 31 Dec evening rows if the column is a datetime.',
    explanationHi:
      'BETWEEN dono ends include karta hai (>= aur <=). Date range me dhyan: datetime column pe last day ka evening data miss ho sakta hai.',
    difficulty: 'EASY',
    tags: 'basics,where',
  },
  {
    question: 'The users(id) table is small, orders(user_id) is huge. Which is usually faster: WHERE user_id IN (SELECT id FROM small) or WHERE EXISTS (...)?',
    optionA: 'IN is always faster, no matter what',
    optionB: 'EXISTS is always faster, no matter what',
    optionC: 'It depends — IN shines on small/static lists, EXISTS can short-circuit per row on large subqueries',
    optionD: 'They compile to exactly the same plan in every database, always',
    correctIndex: 2,
    explanation:
      'IN builds a list/hash once — great for small subquery results. EXISTS probes per outer row and stops at the first match (semi-join) — usually better when the subquery table is big or correlated. Modern optimizers often rewrite one into the other, but the safe interview answer is "it depends; check the plan".',
    explanationHi:
      'IN chhoti list pe badhiya hai (ek baar hash banta hai). EXISTS bade/correlated subquery me pehla match milte hi ruk jata hai. Interview me bolo: "depends — EXPLAIN plan dekho".',
    difficulty: 'HARD',
    tags: 'subqueries,performance',
  },
  {
    question: 'What is a CORRELATED subquery?',
    optionA: 'A subquery that runs once, independently of the outer query',
    optionB: 'A subquery that references columns from the outer query, re-evaluated for each outer row',
    optionC: 'Any subquery inside a JOIN',
    optionD: 'A subquery that returns exactly one row',
    correctIndex: 1,
    explanation:
      'A correlated subquery depends on the current outer row (e.g. WHERE salary > (SELECT AVG(salary) FROM e2 WHERE e2.dept = e1.dept)), so it is logically executed once per outer row — watch for performance. A non-correlated subquery runs once.',
    explanationHi:
      'Correlated subquery outer query ke column use karta hai — har outer row ke liye dobara chalta hai. Non-correlated ek baar me ho jata hai.',
    codeExample:
      'SELECT e1.name\nFROM employees e1\nWHERE e1.salary > (\n  SELECT AVG(e2.salary) FROM employees e2\n  WHERE e2.dept_id = e1.dept_id   -- correlated!\n);',
    difficulty: 'HARD',
    tags: 'subqueries',
  },
  {
    question: 'UNION vs UNION ALL — what is the difference?',
    optionA: 'UNION ALL removes duplicates and is faster',
    optionB: 'UNION removes duplicates (needs a sort); UNION ALL keeps everything but is faster',
    optionC: 'They are identical',
    optionD: 'UNION only works on the same table',
    correctIndex: 1,
    explanation:
      'UNION de-duplicates the combined result, which forces the database to sort/hash — extra cost. UNION ALL skips de-dup and is cheaper. If the two sets cannot overlap (or you want duplicates), prefer UNION ALL.',
    explanationHi:
      'UNION duplicates hata deta hai (sort karna padta hai — costly). UNION ALL sab keep karta hai, isliye fast. Overlap possible nahi hai to UNION ALL use karo.',
    codeExample:
      'SELECT city FROM customers\nUNION           -- dedup (slower)\nSELECT city FROM suppliers;\n\nSELECT city FROM customers\nUNION ALL       -- no dedup (faster)\nSELECT city FROM suppliers;',
    difficulty: 'EASY',
    tags: 'set-operations',
  },
  {
    question: 'Which aggregate does NOT ignore NULLs?',
    optionA: 'SUM(column)',
    optionB: 'AVG(column)',
    optionC: 'COUNT(*)',
    optionD: 'MIN(column)',
    correctIndex: 2,
    explanation:
      'COUNT(*) counts rows, and a row exists even if all its columns are NULL — so it never skips anything. COUNT(column), SUM, AVG, MIN, MAX all ignore NULL inputs.',
    explanationHi:
      'COUNT(*) row ginta hai, values nahi — NULL columns bhi row to hai hi. Baaki aggregates NULL ko ignore karte hain.',
    difficulty: 'MEDIUM',
    tags: 'aggregates,null',
  },
  {
    question: 'Which query lists departments whose AVERAGE salary is above 50000?',
    optionA: 'SELECT dept FROM employees WHERE AVG(salary) > 50000 GROUP BY dept',
    optionB: 'SELECT dept, AVG(salary) FROM employees GROUP BY dept HAVING AVG(salary) > 50000',
    optionC: 'SELECT dept, AVG(salary) FROM employees HAVING AVG(salary) > 50000',
    optionD: 'SELECT dept FROM employees GROUP BY dept WHERE AVG(salary) > 50000',
    correctIndex: 1,
    explanation:
      'Aggregates cannot appear in WHERE (WHERE runs before grouping). You GROUP BY dept, then filter the aggregate with HAVING. Option C is invalid because dept is neither grouped nor aggregated.',
    explanationHi:
      'Aggregate function WHERE me nahi chal sakta. GROUP BY dept likho, phir HAVING AVG(salary) > 50000. Ye classic interview question hai!',
    codeExample:
      'SELECT dept, AVG(salary) AS avg_sal\nFROM employees\nGROUP BY dept\nHAVING AVG(salary) > 50000;',
    difficulty: 'MEDIUM',
    tags: 'group-by,scenarios',
  },
  {
    question: 'employees(id, name, manager_id). How do you list each employee with their manager name?',
    optionA: 'LEFT JOIN employees ON id = id',
    optionB: 'Self join: join employees to itself on e.manager_id = m.id',
    optionC: 'CROSS JOIN employees, employees',
    optionD: 'UNION employees with employees',
    correctIndex: 1,
    explanation:
      'The table stores the manager as an id in the same table, so you join employees to itself with two aliases: one playing the employee, one playing the manager. Use LEFT JOIN so the CEO (no manager) is not lost.',
    explanationHi:
      'Self JOIN = table khud se apne hi saath. Do aliases do (e aur m), join on e.manager_id = m.id. LEFT JOIN rakho warna top boss (manager NULL) gayab.',
    codeExample:
      'SELECT e.name AS employee, m.name AS manager\nFROM employees e\nLEFT JOIN employees m ON e.manager_id = m.id;',
    difficulty: 'MEDIUM',
    tags: 'joins,self-join',
  },
  {
    question: 'What is the main difference between a CLUSTERED and a NON-CLUSTERED index?',
    optionA: 'Clustered indexes are always slower',
    optionB: 'Clustered index decides the physical row order of the table (one per table); non-clustered is a separate lookup structure (many allowed)',
    optionC: 'Non-clustered indexes store the full row data',
    optionD: 'There can be only one non-clustered index per table',
    correctIndex: 1,
    explanation:
      'A clustered index IS the table — rows are stored in its key order (that is why a table has only one, usually the primary key). A non-clustered index is a separate structure holding key + pointer/row-id; the DB follows it back to the row (bookmark lookup).',
    explanationHi:
      'Clustered index = table ki rows usi order me physically stored (sirf ek hota hai, usually PK). Non-clustered = alag structure, key + row pointer. MySQL InnoDB me PK hi clustered index hai.',
    difficulty: 'MEDIUM',
    tags: 'indexes',
  },
  {
    question: 'Which query can still use an index on last_name efficiently?',
    optionA: "WHERE last_name LIKE '%son'",
    optionB: "WHERE last_name LIKE 'A%'",
    optionC: "WHERE UPPER(last_name) = 'SMITH'",
    optionD: "WHERE SUBSTRING(last_name, 1, 2) = 'Sm'",
    correctIndex: 1,
    explanation:
      'An index works when the search key is a plain, unmodified column with a known prefix. Wrapping the column in a function (UPPER, SUBSTRING) or a leading % wildcard destroys index order usage. (A function-based/expression index can fix case-insensitive search.)',
    explanationHi:
      'Index tab use hota hai jab column as-is ho aur prefix pata ho. Leading % ya column pe function (UPPER etc.) = index skip. \'A%\' sahi hai — prefix search.',
    difficulty: 'HARD',
    tags: 'indexes,performance',
  },
  {
    question: 'An index exists on (last_name, first_name). Which WHERE can use it?',
    optionA: 'WHERE first_name = \'Asha\'',
    optionB: 'WHERE last_name = \'Patel\'',
    optionC: 'Both A and B equally',
    optionD: 'Neither — it only works with both columns together',
    correctIndex: 1,
    explanation:
      'Composite indexes follow the LEFTMOST PREFIX rule: the query must constrain the first column(s) of the index. Searching only by first_name cannot ride this index; searching by last_name (or last_name + first_name) can.',
    explanationHi:
      'Composite index ka rule: leftmost column pehle aana chahiye. (last_name, first_name) index me sirf first_name search = index use nahi hoga.',
    difficulty: 'HARD',
    tags: 'indexes,performance',
  },
  {
    question: 'What is a VIEW?',
    optionA: 'A stored copy of the table data',
    optionB: 'A saved, named SELECT query that behaves like a virtual table',
    optionC: 'A backup of the schema only',
    optionD: 'A graphical UI for the database',
    correctIndex: 1,
    explanation:
      'A view stores the QUERY, not the data — every select runs the underlying select fresh. Use it to simplify complex joins, hide columns (security), and give a stable API over changing schema.',
    explanationHi:
      'View = saved query jo virtual table jaisa dikhta hai. Data store nahi hota, har baar query chalti hai. Complex joins simplify karne aur columns hide karne ke liye use hota hai.',
    codeExample:
      'CREATE VIEW active_customers AS\nSELECT id, name FROM customers WHERE status = \'ACTIVE\';\n\nSELECT * FROM active_customers; -- just like a table',
    difficulty: 'EASY',
    tags: 'views',
  },
  {
    question: 'A MATERIALIZED VIEW differs from a normal view because it:',
    optionA: 'Stores no data at all',
    optionB: 'Physically stores the result set and must be refreshed to reflect changes',
    optionC: 'Can only be read by admins',
    optionD: 'Automatically updates in real time without any refresh',
    correctIndex: 1,
    explanation:
      'A materialized view persists the query result on disk — reads are fast, but the data is a snapshot until you REFRESH it (PostgreSQL) or it is rebuilt. Great for expensive aggregates/dashboards.',
    explanationHi:
      'Materialized view = result disk pe store hota hai, fast reads. Lekin data snapshot rehta hai — REFRESH karna padta hai update ke liye.',
    difficulty: 'MEDIUM',
    tags: 'views',
  },
  {
    question: 'What does ROLLBACK TO SAVEPOINT sp1 do?',
    optionA: 'Undoes the whole transaction',
    optionB: 'Undoes work done after sp1, keeping work before it and the transaction alive',
    optionC: 'Commits everything up to sp1',
    optionD: 'Deletes the savepoint and its data',
    correctIndex: 1,
    explanation:
      'SAVEPOINT sp1 marks a point; ROLLBACK TO SAVEPOINT sp1 rewinds to that point only — earlier work stays and the transaction continues. A bare ROLLBACK (no TO) cancels the entire transaction.',
    explanationHi:
      'SAVEPOINT ke baad ka kaam undo hota hai, pehle ka safe rehta hai, transaction zinda rehta hai. Plain ROLLBACK poora transaction cancel kar deta hai.',
    codeExample:
      'BEGIN;\nUPDATE a SET x = 1;\nSAVEPOINT sp1;\nUPDATE b SET y = 2;   -- mistake!\nROLLBACK TO SAVEPOINT sp1;  -- only this undone\nCOMMIT;                -- a.x = 1 saved',
    difficulty: 'MEDIUM',
    tags: 'transactions',
  },
  {
    question: 'Which CASE expression correctly labels salaries as bands?',
    optionA:
      "SELECT salary, CASE WHEN salary >= 80000 THEN 'HIGH' WHEN salary >= 40000 THEN 'MEDIUM' ELSE 'LOW' END AS band FROM employees",
    optionB:
      "SELECT salary, CASE salary >= 80000 THEN 'HIGH' ELSE 'LOW' END FROM employees",
    optionC:
      "SELECT salary, IF(salary, 'HIGH', 'MEDIUM', 'LOW') FROM employees",
    optionD:
      "SELECT salary, CASE WHEN salary THEN 'HIGH' END FROM employees",
    correctIndex: 0,
    explanation:
      'CASE WHEN conditions are evaluated top to bottom and the FIRST true branch wins — so order your thresholds high-to-low (or low-to-high) consistently. Every CASE needs at least one WHEN ... THEN, and ELSE is optional (default NULL).',
    explanationHi:
      'CASE WHEN upar se neeche check hota hai, pehla TRUE jeet jata hai — isliye order dhyan se rakho (80k pehle, phir 40k). ELSE optional hai.',
    codeExample:
      "SELECT name, salary,\n  CASE\n    WHEN salary >= 80000 THEN 'HIGH'\n    WHEN salary >= 40000 THEN 'MEDIUM'\n    ELSE 'LOW'\n  END AS band\nFROM employees;",
    difficulty: 'MEDIUM',
    tags: 'case,scenarios',
  },
  {
    question: 'Salaries: 90000, 90000, 70000. What do ROW_NUMBER, RANK and DENSE_RANK give the third row (70000)?',
    optionA: '3, 3, 3',
    optionB: '3, 3, 2',
    optionC: '3, 2, 2',
    optionD: '2, 3, 2',
    correctIndex: 1,
    explanation:
      'ROW_NUMBER always increments (1,2,3). RANK repeats ties and SKIPS after them (1,1,3 — gap). DENSE_RANK repeats ties with NO gap (1,1,2). Pick DENSE_RANK for "Nth highest salary" style problems.',
    explanationHi:
      'ROW_NUMBER = 1,2,3 (hamesha increment). RANK = tie me same number, phir GAP (1,1,3). DENSE_RANK = tie me same, no gap (1,1,2). Nth highest ke liye DENSE_RANK best.',
    codeExample:
      'SELECT salary,\n  ROW_NUMBER() OVER (ORDER BY salary DESC) AS rn,\n  RANK()       OVER (ORDER BY salary DESC) AS rnk,\n  DENSE_RANK() OVER (ORDER BY salary DESC) AS drnk\nFROM employees;\n-- 90000 -> 1, 1, 1 | 90000 -> 2, 1, 1 | 70000 -> 3, 3, 2',
    difficulty: 'HARD',
    tags: 'window-functions',
  },
  {
    question: 'Which is the correct use of a window function?',
    optionA: 'SUM(salary) OVER (PARTITION BY dept) — total salary per dept shown on each row',
    optionB: 'SUM(salary) GROUP BY dept — same thing, just shorter',
    optionC: 'WINDOW(salary) BY dept',
    optionD: 'OVER SUM(salary, dept)',
    correctIndex: 0,
    explanation:
      'OVER (...) turns an aggregate into a window function: it computes per-partition totals WITHOUT collapsing rows — every employee keeps their row and gains the dept total. GROUP BY collapses rows (one output row per group).',
    explanationHi:
      'OVER(PARTITION BY dept) = har row apni jagah rehti hai, saath me dept ka total bhi milta hai. GROUP BY rows collapse kar deta hai — yahi farak hai.',
    codeExample:
      'SELECT name, dept, salary,\n  SUM(salary) OVER (PARTITION BY dept) AS dept_total,\n  AVG(salary) OVER (PARTITION BY dept) AS dept_avg\nFROM employees;',
    difficulty: 'HARD',
    tags: 'window-functions',
  },
  {
    question: 'Which query deletes only customers who have never placed an order?',
    optionA: 'DELETE c FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL',
    optionB: 'DELETE FROM customers WHERE id NOT IN (SELECT customer_id FROM orders WHERE customer_id IS NOT NULL)',
    optionC: 'Both A and B work',
    optionD: 'DELETE FROM customers WHERE orders = 0',
    correctIndex: 2,
    explanation:
      'Both patterns are valid anti-joins. The LEFT JOIN ... IS NULL version is the classic performant one. If you use NOT IN, remember the NULL trap: if the subquery returns even one NULL, NOT IN matches nothing — hence the IS NOT NULL guard.',
    explanationHi:
      'Dono tarika sahi hain anti-join ke. LEFT JOIN + IS NULL classic hai. NOT IN me NULL ka dhyan — subquery me ek NULL bhi aaya to koi row match nahi karega.',
    difficulty: 'HARD',
    tags: 'joins,scenarios',
  },
  {
    question: 'Which of these is a DDL statement?',
    optionA: 'INSERT',
    optionB: 'MERGE',
    optionC: 'ALTER TABLE users ADD COLUMN age INT',
    optionD: 'TRUNCATE log',
    correctIndex: 2,
    explanation:
      'DDL (Data Definition Language): CREATE, ALTER, DROP, TRUNCATE — they change structure and usually auto-commit. DML: INSERT, UPDATE, DELETE, MERGE — they change data and are transactional. DCL: GRANT, REVOKE. TCL: COMMIT, ROLLBACK, SAVEPOINT.',
    explanationHi:
      'DDL = structure change (CREATE, ALTER, DROP, TRUNCATE) — auto-commit. DML = data change (INSERT, UPDATE, DELETE) — transactional. DCL = GRANT/REVOKE. TCL = COMMIT/ROLLBACK.',
    difficulty: 'EASY',
    tags: 'ddl,basics',
  },
  {
    question: 'Why should you never build SQL by string concatenation of user input?',
    optionA: 'It is slower',
    optionB: 'It enables SQL injection — attackers can escape the string and run their own SQL',
    optionC: 'It breaks the index',
    optionD: 'It only matters in stored procedures',
    correctIndex: 1,
    explanation:
      "Input like ' OR '1'='1 turns a login check into always-true, or '; DROP TABLE users; -- destroys data. The fix: parameterized queries / prepared statements, where the driver sends SQL and values separately. As a QA note: SQL injection is a top test scenario for any input field.",
    explanationHi:
      "String concat se user input direct SQL me chala jata hai — ' OR '1'='1 se login bypass ho sakta hai. Solution: parameterized queries (prepared statements). QA me yeh top security test case hai.",
    codeExample:
      "// UNSAFE\n\"SELECT * FROM users WHERE name='\" + input + \"'\"\n// SAFE (parameterized)\nSELECT * FROM users WHERE name = ?",
    difficulty: 'MEDIUM',
    tags: 'security,qa-focus',
  },
  {
    question: 'Which query finds employees earning more than their DEPARTMENT average?',
    optionA:
      'SELECT name FROM employees e WHERE salary > (SELECT AVG(salary) FROM employees e2 WHERE e2.dept_id = e.dept_id)',
    optionB: 'SELECT name FROM employees WHERE salary > AVG(salary)',
    optionC:
      'SELECT name FROM employees e WHERE salary > (SELECT AVG(salary) FROM employees e2 WHERE e2.id = e.id)',
    optionD: 'SELECT name, AVG(salary) FROM employees GROUP BY dept_id HAVING salary > AVG(salary)',
    correctIndex: 0,
    explanation:
      'This is the classic correlated subquery: for each employee, compute the average of THEIR department and compare. Option B fails because you cannot use a bare aggregate in WHERE; Option C compares to the average of the same single employee.',
    explanationHi:
      'Har employee ke liye uske hi dept ka AVG nikalo (correlated subquery) aur compare karo. B galat hai — WHERE me direct aggregate nahi chalta.',
    difficulty: 'HARD',
    tags: 'subqueries,scenarios',
  },
  {
    question: 'A stored FUNCTION differs from a stored PROCEDURE mainly because a function:',
    optionA: 'Cannot take parameters',
    optionB: 'MUST return a value and can be used inside SELECT/WHERE, while a procedure is called with CALL and returns result sets/out params',
    optionC: 'Runs only at night',
    optionD: 'Cannot touch any table',
    correctIndex: 1,
    explanation:
      'A function returns exactly one value and can be embedded in SQL expressions (SELECT dbo.get_total(id) ...). A procedure is invoked with CALL, may return multiple result sets and OUT parameters, and is preferred for multi-step admin logic. Rule of thumb: function = compute, procedure = do.',
    explanationHi:
      'Function = value return karta hai, SELECT ke andar use hota hai. Procedure = CALL se chalta hai, result sets/out params deta hai, multi-step logic ke liye. Yaad rakho: function compute karta hai, procedure kaam karta hai.',
    difficulty: 'MEDIUM',
    tags: 'procedures,functions',
  },
  {
    question: 'When does a TRIGGER fire?',
    optionA: 'Only when the server restarts',
    optionB: 'Automatically on a defined event — e.g. AFTER INSERT ON orders — without being called explicitly',
    optionC: 'When a user clicks a button in the UI',
    optionD: 'Only during backups',
    correctIndex: 1,
    explanation:
      'A trigger is logic attached to a table event: BEFORE/AFTER INSERT/UPDATE/DELETE. Typical uses: audit logging, keeping derived totals fresh, enforcing cross-table rules. Test it as a QA: an UPDATE on the parent should automatically create an audit row.',
    explanationHi:
      'Trigger = table event pe auto-fire (AFTER INSERT etc.), koi CALL nahi karta. Audit log aur derived totals ke liye popular hai.',
    codeExample:
      'CREATE TRIGGER log_salary_change\nAFTER UPDATE ON employees\nFOR EACH ROW\n  INSERT INTO audit(emp_id, old_sal, new_sal)\n  VALUES (NEW.id, OLD.salary, NEW.salary);',
    difficulty: 'MEDIUM',
    tags: 'triggers,qa-focus',
  },
  {
    question: 'SELECT dept, COUNT(*) FROM employees GROUP BY dept ORDER BY COUNT(*) DESC LIMIT 3; — what does it return?',
    optionA: 'The 3 largest departments by headcount',
    optionB: 'The 3 smallest departments',
    optionC: 'The first 3 departments alphabetically',
    optionD: 'All departments with more than 3 employees',
    correctIndex: 0,
    explanation:
      'GROUP BY builds per-department counts, ORDER BY COUNT(*) DESC sorts biggest first, LIMIT 3 keeps the top three. This "top N per group with plain SQL" pattern is a favourite warm-up interview question.',
    explanationHi:
      'GROUP BY se counts, ORDER BY ... DESC se sabse bade pehle, LIMIT 3 se top 3. Ye "top N groups" pattern interview ka favourite hai.',
    difficulty: 'MEDIUM',
    tags: 'group-by,scenarios',
  },
  {
    question: 'What is a DEADLOCK?',
    optionA: 'A query that never returns because of a missing index',
    optionB: 'Two transactions each holding a lock the other needs, so both wait forever until the DB kills one',
    optionC: 'A table locked for backup',
    optionD: 'Two users reading the same row',
    correctIndex: 1,
    explanation:
      'T1 locks row A and wants row B; T2 locks row B and wants row A — neither can proceed. Databases detect the cycle and abort one transaction (deadlock victim). Prevention: access tables/rows in a consistent order and keep transactions short.',
    explanationHi:
      'Do transactions ek dusre ka lock wait karte hain — circular wait. DB ek ko victim bana kar abort kar deta hai. Bachao: same order me rows lock karo, transactions chhote rakho.',
    difficulty: 'HARD',
    tags: 'transactions,concurrency',
  },
  {
    question: 'What is the result of SELECT 10 / 3 in standard SQL integer division (e.g. PostgreSQL)?',
    optionA: '3.33',
    optionB: '3',
    optionC: '4',
    optionD: 'Error',
    correctIndex: 1,
    explanation:
      'Integer / integer = integer — the fraction is TRUNCATED, not rounded (10/3 = 3). To get decimals, cast one side: 10 / 3.0, or 10.0 / 3, or CAST(10 AS DECIMAL) / 3. This silent truncation is a classic bug source in report queries.',
    explanationHi:
      'Integer / integer = integer (truncate hota hai, round nahi): 10/3 = 3. Decimal chahiye to ek side ko decimal banao: 10/3.0.',
    difficulty: 'MEDIUM',
    tags: 'data-types,scenarios',
  },
  {
    question: 'QA scenario: you must verify a nightly job that moved 10000 rows from staging to orders. Best single query check?',
    optionA: 'SELECT COUNT(*) FROM orders — compare with yesterday',
    optionB: 'SELECT COUNT(*) FROM orders o JOIN staging s ON s.id = o.staging_id — count matches moved rows',
    optionC: 'SELECT * FROM orders ORDER BY id DESC LIMIT 10',
    optionD: 'SELECT MAX(id) FROM orders',
    correctIndex: 1,
    explanation:
      'A count alone cannot prove WHICH rows arrived. Joining orders back to the staging ids proves both presence and correctness of the copy (row count = moved count, and you can extend it to compare amounts). Data validation = compare source against target on the key.',
    explanationHi:
      'Sirf COUNT se proof nahi hota ki sahi rows aayi hain. Staging ke saath JOIN karke verify karo — presence + correctness dono. QA data validation ka rule: source vs target compare.',
    difficulty: 'MEDIUM',
    tags: 'qa-focus,validation',
  },
  {
    question: 'EXPLAIN (or EXPLAIN ANALYZE) a query shows:',
    optionA: 'The result of the query with formatting',
    optionB: 'The execution plan — which indexes are used, join types, estimated rows and cost',
    optionC: 'A list of syntax errors only',
    optionD: 'The database version',
    correctIndex: 1,
    explanation:
      'EXPLAIN prints the plan the optimizer chose: scan type (index vs full table), join algorithm (nested loop / hash / merge), estimated rows, cost. EXPLAIN ANALYZE actually RUNS the query and adds real timings. This is the first tool for "why is my query slow?" — know it for QA + dev interviews.',
    explanationHi:
      'EXPLAIN = query ka plan dikhata hai: kaunsa index, kaunsa join, cost kitna. EXPLAIN ANALYZE chala kar real timing bhi deta hai. Slow query ka pehla tool yahi hai.',
    difficulty: 'MEDIUM',
    tags: 'performance,qa-focus',
  },
  {
    question: 'What is a CTE (Common Table Expression)?',
    optionA: 'A permanent table created once and shared by all users',
    optionB: 'A named temporary result defined with WITH that exists only for one statement',
    optionC: 'A type of index',
    optionD: 'A column whose value is computed automatically',
    correctIndex: 1,
    explanation:
      'WITH my_cte AS (SELECT ...) gives that subquery a name you can reference in the main query — it makes multi-step logic readable (no deeply nested subqueries) and can be recursive (walking trees). Unlike a temp table, it is not stored: it is just syntax.',
    explanationHi:
      'CTE = WITH naam AS (query) — ek statement ke liye named subquery. Nested subqueries ko readable banata hai. Store nahi hota, sirf query ka hissa hai.',
    codeExample:
      'WITH dept_avg AS (\n  SELECT dept_id, AVG(salary) AS avg_sal\n  FROM employees GROUP BY dept_id\n)\nSELECT e.name, e.salary, d.avg_sal\nFROM employees e\nJOIN dept_avg d ON d.dept_id = e.dept_id\nWHERE e.salary > d.avg_sal;',
    difficulty: 'MEDIUM',
    tags: 'cte,basics',
  },
  {
    question: 'CHAR(10) vs VARCHAR(10) — what is the difference?',
    optionA: 'No difference at all',
    optionB: 'CHAR pads shorter values with spaces to the full length; VARCHAR stores only the actual length (plus a length prefix)',
    optionC: 'VARCHAR cannot store letters',
    optionD: 'CHAR is always slower to read',
    correctIndex: 1,
    explanation:
      'CHAR(10) with value \'AB\' stores \'AB        \' (padded, always 10 bytes) — good for fixed codes like country codes. VARCHAR(10) stores \'AB\' (2-3 bytes) — good for variable text like names. VARCHAR never wastes space on padding, which is why it is the default choice.',
    explanationHi:
      'CHAR(10) = hamesha 10 bytes, chhoti value pe space padding. VARCHAR(10) = jitni value utna hi store. Fixed-length codes ke liye CHAR, baaki sab ke liye VARCHAR.',
    difficulty: 'EASY',
    tags: 'data-types',
  },
  {
    question: 'What is DENORMALIZATION and when is it acceptable?',
    optionA: 'A bug that must always be fixed',
    optionB: 'Deliberately adding redundant/duplicated data to speed up reads, accepting slower writes — e.g. storing order_count on customers',
    optionC: 'Deleting all indexes',
    optionD: 'Splitting one table into many tables',
    correctIndex: 1,
    explanation:
      'Normalization removes duplicates to keep writes safe; denormalization adds a controlled copy back so hot reads avoid joins (report tables, counters, cached names). It is a valid trade-off for read-heavy systems — the risk is data drift, so the redundant copy must be kept in sync (trigger, job, or event).',
    explanationHi:
      'Denormalization = jaan-boojh kar redundant data rakhna taaki reads fast ho (joins bacho). Cost: writes me sync rakhna padta hai. Read-heavy dashboards/reporting me valid hai.',
    difficulty: 'MEDIUM',
    tags: 'normalization,design',
  },
  {
    question: 'What is a COVERING index?',
    optionA: 'An index that includes every column of the table',
    optionB: 'An index that contains all columns a query needs, so the table itself is never touched (index-only scan)',
    optionC: 'An index that covers the whole database',
    optionD: 'A primary key with a foreign key combined',
    correctIndex: 1,
    explanation:
      'If the query needs only columns present in the index, the engine answers straight from the index — no bookmark lookup back to the rows, which is dramatically faster. Example: for SELECT email FROM users WHERE name = ?, an index on (name, email) covers it.',
    explanationHi:
      'Covering index = query ki saari columns index me hi hain, table touch hi nahi karna padta (index-only scan). Bahut fast. SELECT email ... WHERE name=? ke liye (name, email) index covering hai.',
    codeExample:
      '-- index covers both columns -> index-only scan\nCREATE INDEX idx_users_name_email ON users (name, email);\nSELECT email FROM users WHERE name = \'Asha\';',
    difficulty: 'HARD',
    tags: 'indexes,performance',
  },
  {
    question: 'What does SELECT DISTINCT department FROM employees return?',
    optionA: 'All departments, one row per employee',
    optionB: 'Each unique department value once — duplicates removed',
    optionC: 'Only departments that appear exactly once',
    optionD: 'The first department found',
    correctIndex: 1,
    explanation:
      'DISTINCT de-duplicates the SELECTed columns — same effect as GROUP BY department. Under the hood it needs a sort/hash, so on big tables GROUP BY/DISTINCT can be a hotspot. DISTINCT applies to the whole row of selected columns, not just the first one.',
    explanationHi:
      'DISTINCT = duplicate rows hata do, har unique combination ek baar. GROUP BY department jaisa hi result. Cost: sort/hash hota hai.',
    codeExample:
      'SELECT DISTINCT department FROM employees;\n-- same result as:\nSELECT department FROM employees GROUP BY department;',
    difficulty: 'EASY',
    tags: 'basics,distinct',
  },
]

