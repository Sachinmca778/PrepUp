import type { SeedTopic } from './types'

export const s6: SeedTopic[] = [
  {
    name: '6. Transactions & Data Integrity',
    description: '@Transactional internals, rollback rules, propagation, isolation levels, locking decisions, self-invocation traps.',
    color: 'rose',
    icon: 'calculator',
    order: 6,
    questions: [
      {
        question: `What does @Transactional actually do under the hood?`,
        answer: `It is **Spring AOP**: a proxy (a stand-in object) wraps your bean.

- Method entry → proxy asks ~PlatformTransactionManager~ to begin a tx, and binds the connection to the thread (**ThreadLocal**)
- Inside → every repository call reuses that SAME connection
- Normal exit → **commit**; matching exception → **rollback**

==It is proxy magic, not method magic — that is why this.method() bypasses it.==`,
        answerHi: `Yeh **Spring AOP** hai: tumhare bean ke aage ek proxy (nakli stand-in object) baitha hai.

- Method entry pe proxy ~PlatformTransactionManager~ se transaction shuru karwata hai, connection thread ke saath jud jaata hai (**ThreadLocal**)
- Andar ke saare repository calls wahi SAME connection use karte hain
- Normal exit → **commit**; exception → **rollback**

==Yeh proxy ka jaadu hai, method ka nahi — isliye this.method() ise bypass kar deta hai.==`,
        explanation: `### Think of it like a bank counter

You walk in. The guard (the **proxy**) opens one ledger page for you — that is the transaction. Everything you do at the counter goes on that same page (one DB connection). Walk out calmly → the page gets stamped (**commit**). Run out shouting an error → the page is torn up (**rollback**).

### What actually happens, step by step

1. Spring sees ~@Transactional~ and wraps your bean in a **proxy** — Spring AOP, a generated class sitting in front of your real object.
2. The proxy runs a ~TransactionInterceptor~: it asks the **PlatformTransactionManager** (JPA: ~JpaTransactionManager~, plain JDBC: ~DataSourceTransactionManager~) to begin a transaction and grab a connection from the pool.
3. That connection is bound to the current thread via ~TransactionSynchronizationManager~ — a **ThreadLocal**, i.e. a per-thread storage box.
4. Every repository call inside the method silently reuses that same connection.
5. Normal exit → **commit**. Matching exception → **rollback**.

~~~
 caller -> PROXY
             |-- BEGIN tx, bind connection to thread
             +-- run your method
             |      repo calls reuse ONE connection
             |-- normal exit -> COMMIT
             +-- exception   -> ROLLBACK
~~~

### Why the "proxy" detail matters

- The magic lives in the wrapper, not inside your method.
- So ~this.someTransactionalMethod()~ (self-invocation) skips the proxy → no transaction.
- Non-public methods, final classes, objects made with ~new~: the proxy cannot intercept those either.

> WARNING: with JPA, the connection is held from the FIRST database access until commit. ==A slow HTTP call inside the transaction holds a pool connection the whole time== — that is exactly how apps die under load.`,
        explanationHi: `### Bank counter ki tarah socho

Tum andar jaate ho. Guard (**proxy**) tumhare liye ek ledger page kholta hai — wahi transaction hai. Counter pe jo bhi karo usi page pe likha jaata hai (ek hi DB connection). Shaanti se bahar → page pe stamp (**commit**). Error lekar bhaago → page phaad diya (**rollback**).

### Asal mein step by step kya hota hai

1. Spring ~@Transactional~ dekhte hi tumhare bean ko ek **proxy** mein wrap kar deta hai — Spring AOP, asli object ke saamne baithi hui generated class.
2. Proxy ka ~TransactionInterceptor~ **PlatformTransactionManager** se kehta hai: transaction shuru karo, pool se connection uthao (JPA: ~JpaTransactionManager~, plain JDBC: ~DataSourceTransactionManager~).
3. Wahi connection current thread ke saath ~TransactionSynchronizationManager~ mein bandh jaata hai — **ThreadLocal**, yaani har thread ka apna dabba.
4. Method ke andar har repository call chupchaap wahi connection reuse karta hai.
5. Normal exit → **commit**. Matching exception → **rollback**.

~~~
 caller -> PROXY
             |-- BEGIN tx, connection thread se bind
             +-- tumhara method chalao
             |      repo calls EK hi connection use
             |-- normal exit -> COMMIT
             +-- exception   -> ROLLBACK
~~~

### "Proxy" wali detail kyun matter karti hai

- Jaadu wrapper mein rehta hai, tumhare method ke andar nahi.
- Isliye ~this.someTransactionalMethod()~ (self-invocation) proxy ko skip karta hai → transaction nahi banta.
- Non-public methods, final classes, ~new~ se banaya object — proxy inhe bhi intercept nahi kar sakta.

> WARNING: JPA mein connection pehle DB access se lekar commit tak held rehta hai. ==Transaction ke andar ka slow HTTP call poora time ek pool connection rok ke rakhta hai== — load mein app isi se marti hai.`,
        diagram: `        caller
           |
           v
   +------------------+
   |   PROXY (AOP)    |  1. BEGIN transaction
   |  Interceptor     |  2. connection -> ThreadLocal
   +------------------+  3. call real method
           |
           v
   your @Transactional method
   (every repo call reuses
    the SAME connection)
        |        |
   normal exit  exception
        |        |
        v        v
      COMMIT  ROLLBACK`,
        memoryHook: `The proxy opens the transaction, ThreadLocal carries the connection, commit/rollback happens at the door.`,
        hint: `Why does calling this.someTransactionalMethod() not start a transaction?`,
        tags: `transactions, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `Which exceptions trigger rollback by default? How do you change that?`,
        answer: `The default surprises everyone:

- **Unchecked** (~RuntimeException~, ~Error~) → **rollback**
- **Checked** (~IOException~...) → ==COMMIT!== Spring commits half-done work

Fix: ~@Transactional(rollbackFor = Exception.class)~ rolls back on checked too; ~noRollbackFor = X.class~ commits despite a runtime exception.`,
        answerHi: `Default sabko surprise karta hai:

- **Unchecked** (~RuntimeException~, ~Error~) → **rollback**
- **Checked** (~IOException~...) → ==COMMIT!== Spring adhura kaam bhi commit kar deta hai

Fix: ~@Transactional(rollbackFor = Exception.class)~ checked pe bhi rollback karega; ~noRollbackFor = X.class~ runtime exception ke bawajood commit karega.`,
        explanation: `### Think of it like a fire alarm vs a complaint letter

- An **unchecked exception** (like ~IllegalStateException~ or an NPE) is a **fire alarm**. Everyone runs, everything is undone — rollback.
- A **checked exception** (like ~IOException~) is a **polite complaint letter**. Spring reads it, nods... and commits your half-done work anyway!

### The surprising default

| Exception thrown | Example | Default result |
|---|---|---|
| Unchecked (RuntimeException / Error) | IllegalStateException | ROLLBACK |
| Checked | IOException | COMMIT (yes, really) |

Why this rule? Checked exceptions were meant to say "the caller can recover from this". But in DB code, a failed business rule usually means: undo everything. ==In practice the default is the opposite of what you want.==

### How to change it

- ~@Transactional(rollbackFor = Exception.class)~ — roll back on checked exceptions too. Most teams standardize on this.
- ~@Transactional(noRollbackFor = BusinessException.class)~ — commit even on a runtime exception.

### The classic bug

You parse a file inside a ~@Transactional~ method, an ~IOException~ flies out, and you assume rollback happened. Wrong — the data was committed. Hours of debugging later, someone finds this rule.

> TIP: In any real project, put ~rollbackFor = Exception.class~ on DB-writing methods, or keep your exception hierarchy unchecked.`,
        explanationHi: `### Fire alarm vs complaint letter ki tarah socho

- **Unchecked exception** (~IllegalStateException~ ya NPE jaisa) = **fire alarm**. Sab bhaagte hain, sab undho — rollback.
- **Checked exception** (~IOException~ jaisa) = **polite complaint letter**. Spring padhta hai, sar hilaata hai... aur tumhara adhura kaam commit kar deta hai!

### Surprise wala default

| Exception | Example | Default result |
|---|---|---|
| Unchecked (RuntimeException / Error) | IllegalStateException | ROLLBACK |
| Checked | IOException | COMMIT (haan, sach mein) |

Rule aisa kyun? Checked exceptions ka matlab tha "caller isse recover kar sakta hai". Par DB code mein failed business rule ka matlab hota hai: sab undo karo. ==Practice mein default tumhari zaroorat ka ulta hai.==

### Kaise badlein

- ~@Transactional(rollbackFor = Exception.class)~ — checked exceptions pe bhi rollback. Zyada tar teams yahi standard rakhti hain.
- ~@Transactional(noRollbackFor = BusinessException.class)~ — runtime exception ke bawajood commit.

### Classic bug

~@Transactional~ method ke andar file parse kar rahe ho, ~IOException~ ud gaya, aur tumhe laga rollback ho gaya. Galat — data commit ho chuka tha. Ghanton ki debugging ke baad koi yeh rule dhoondhta hai.

> TIP: Real project mein DB likhne wale methods pe ~rollbackFor = Exception.class~ lagao, ya apni exception hierarchy unchecked rakho.`,
        diagram: `exception thrown inside method
           |
           v
  +---------------------------+
  | RuntimeException / Error  |--> ROLLBACK
  | (unchecked)               |
  +---------------------------+
  | IOException etc (checked) |--> COMMIT (!!)
  +---------------------------+

  rollbackFor = Exception.class
    -> checked bhi ROLLBACK ho jaate hain`,
        memoryHook: `Runtime rolls back, checked rolls ON. rollbackFor flips it.`,
        hint: `Does a thrown checked exception roll back by default?`,
        tags: `transactions, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `Explain transaction propagation — REQUIRED vs REQUIRES_NEW vs NESTED vs MANDATORY vs SUPPORTS vs NEVER vs NOT_SUPPORTED.`,
        answer: `Propagation = what to do when a transaction ALREADY exists:

- **REQUIRED** (default) — join it, else start one
- **REQUIRES_NEW** — suspend it, run in a FRESH tx (inner commits on its own)
- **NESTED** — a savepoint inside the current tx
- **MANDATORY** — must already be in a tx, else throw
- **SUPPORTS** — join if one exists, else run without
- **NEVER** — throw if a tx exists
- **NOT_SUPPORTED** — suspend any tx, run without one

==REQUIRES_NEW = the audit log that survives an outer rollback.==`,
        answerHi: `Propagation = jab transaction PEHLE SE hi khula ho, to kya karna hai:

- **REQUIRED** (default) — join karo, warna naya banao
- **REQUIRES_NEW** — suspend karke FRESH tx mein chalo (inner apne aap commit)
- **NESTED** — current tx ke andar savepoint
- **MANDATORY** — pehle se tx mein hona zaroori, warna error
- **SUPPORTS** — hai to join, nahi to bina tx ke chalo
- **NEVER** — tx mila to error
- **NOT_SUPPORTED** — tx suspend, bina tx ke chalo

==REQUIRES_NEW = wo audit log jo outer rollback mein bhi zinda rehta hai.==`,
        explanation: `### Think of it like meetings in an office

You are already sitting in a meeting (= an open transaction). Now another method wants to run:

- **REQUIRED**: "I'll join your meeting." Same room, same conclusion.
- **REQUIRES_NEW**: "Let me book my OWN room." Their meeting ends (commits) on its own — even if yours collapses.
- **NESTED**: same meeting, but with a checkpoint (savepoint). You can rewind to the checkpoint without ending the meeting.
- **MANDATORY**: refuses to start unless already inside a meeting.
- **SUPPORTS**: joins if one exists, otherwise works alone.
- **NEVER**: refuses to work if a meeting exists.
- **NOT_SUPPORTED**: steps out of any meeting and works alone.

### Side by side

| Propagation | If a tx exists | If not | Remember as |
|---|---|---|---|
| REQUIRED (default) | join | create one | the joiner |
| REQUIRES_NEW | suspend, new tx | create one | own room |
| NESTED | savepoint inside | create one | checkpoint |
| MANDATORY | join | throw error | must be invited |
| SUPPORTS | join | run non-tx | whatever |
| NEVER | throw error | run non-tx | hates tx |
| NOT_SUPPORTED | suspend | run non-tx | tx-free zone |

### How the code example plays out

~~~
register()  [tx A: REQUIRED]
 |  userRepo.save(u)        -> joins A
 |  auditService.log(...)   [tx B: REQUIRES_NEW]
 |                             B COMMITS right here
 throw new IllegalStateException("boom")
    -> A ROLLS BACK

DB: no user row... but the audit row EXISTS
~~~

### The REQUIRES_NEW bill

- The outer tx is only suspended — it keeps holding its connection.
- The inner tx takes a SECOND connection from the pool.
- One thread now holds two connections. ==Deep stacks of REQUIRES_NEW can drain the whole pool== — the classic deadlock: everyone holds one connection and waits for another.

> INTERVIEW: "Which propagation makes an audit-log write survive a failed business operation?" — REQUIRES_NEW. And remember: NESTED needs savepoint support, which not every DB/dialect gives you.`,
        explanationHi: `### Office meeting ki tarah socho

Tum already ek meeting mein baithe ho (= khula transaction). Ab doosra method chalna chahta hai:

- **REQUIRED**: "main tumhari meeting mein aa jaata hoon." Wahi room, wahi conclusion.
- **REQUIRES_NEW**: "main apna ALAG room book karta hoon." Uski meeting apne aap commit ho jaati hai — chahe tumhari doob jaaye.
- **NESTED**: wahi meeting, bas ek checkpoint (savepoint) ke saath. Checkpoint tak rewind kar sakte ho, meeting khatam kiye bina.
- **MANDATORY**: meeting ke bina shuru hi nahi hota — error.
- **SUPPORTS**: meeting hai to join, nahi to akela kaam.
- **NEVER**: meeting mili to kaam hi nahi — error.
- **NOT_SUPPORTED**: meeting se bahar nikal ke akela kaam.

### Side by side

| Propagation | Tx hai to | Nahi hai to | Yaad rakho |
|---|---|---|---|
| REQUIRED (default) | join karo | naya banao | the joiner |
| REQUIRES_NEW | suspend, naya tx | naya banao | apna room |
| NESTED | savepoint andar | naya banao | checkpoint |
| MANDATORY | join karo | error | invite zaroori |
| SUPPORTS | join karo | non-tx chalo | jo bhi ho |
| NEVER | error | non-tx chalo | tx se nafrat |
| NOT_SUPPORTED | suspend | non-tx chalo | tx-free zone |

### Code example kaise chalta hai

~~~
register()  [tx A: REQUIRED]
 |  userRepo.save(u)        -> A se juda
 |  auditService.log(...)   [tx B: REQUIRES_NEW]
 |                             B yahin COMMIT
 throw new IllegalStateException("boom")
    -> A ROLLBACK

DB: user row nahi... par audit row ZINDA hai
~~~

### REQUIRES_NEW ka bill

- Outer tx sirf suspend hota hai — apna connection pakde rehta hai.
- Inner tx pool se DOOSRA connection uthata hai.
- Ek thread ke haath mein do connections. ==REQUIRES_NEW ki gehri nesting pool khali kar sakti hai== — classic deadlock: sab ek connection pakde baithe hain, doosre ka wait karte hain.

> INTERVIEW: "Kaunsa propagation audit-log ko outer rollback mein bhi zinda rakhta hai?" — REQUIRES_NEW. Aur yaad rakho: NESTED ke liye savepoint support chahiye, jo har DB/dialect nahi deta.`,
        diagram: `register()               [tx A]
  |-- save(user)          joins A
  |-- audit.log(...)      [tx B - REQUIRES_NEW]
  |                          B commits NOW
  +-- throw "boom"        A rolls back

DB: user row GONE, audit row ALIVE`,
        memoryHook: `REQUIRED = join. REQUIRES_NEW = own room. NESTED = savepoint. MANDATORY = must be inside.`,
        hint: `Which propagation makes an audit-log write survive an outer rollback?`,
        tags: `transactions, frequently-asked`,
        difficulty: `HARD`,
        codeExample:
          '@Transactional\nvoid register(User u) {\n  userRepo.save(u);        // REQUIRED - joins\n  auditService.log("register", u); // REQUIRES_NEW - survives rollback\n  throw new IllegalStateException("boom");\n} // user insert rolled back, audit row committed',
      },
      {
        question: `Explain isolation levels and the anomalies they prevent (dirty read, non-repeatable read, phantom read).`,
        answer: `Three anomalies, one more killed per level:

- **Dirty read** — you read UNCOMMITTED data that may vanish
- **Non-repeatable read** — same row read twice, different value
- **Phantom read** — same query run twice, NEW rows appear

==READ_UNCOMMITTED → READ_COMMITTED → REPEATABLE_READ → SERIALIZABLE: each step up kills one more anomaly==, at the cost of speed. Defaults: Postgres/Oracle = READ_COMMITTED, MySQL = REPEATABLE_READ.`,
        answerHi: `Teen anomalies, har level ek aur maar deta hai:

- **Dirty read** — UNCOMMITTED data padh liya jo gayab ho sakta hai
- **Non-repeatable read** — same row do baar padha, value alag
- **Phantom read** — same query do baar chalayi, NAYE rows aa gaye

==READ_UNCOMMITTED → READ_COMMITTED → REPEATABLE_READ → SERIALIZABLE: har step up ek aur anomaly maarta hai==, speed ke cost pe. Defaults: Postgres/Oracle = READ_COMMITTED, MySQL = REPEATABLE_READ.`,
        explanation: `### Think of it like a WhatsApp group

- **Dirty read**: you see a message while the sender is STILL TYPING (uncommitted). They delete it — you saw something that never existed.
- **Non-repeatable read**: you read a message, the sender EDITS it, you read again — same message, new content.
- **Phantom read**: you search the group for "invoice" — 3 hits. Someone posts a new invoice; you search again — 4 hits. New rows appeared like ghosts.

### The matrix — learn this table

| Isolation level | Dirty read | Non-repeatable | Phantom |
|---|---|---|---|
| READ_UNCOMMITTED | possible | possible | possible |
| READ_COMMITTED | blocked | possible | possible |
| REPEATABLE_READ | blocked | blocked | possible* |
| SERIALIZABLE | blocked | blocked | blocked |

(*) MySQL InnoDB gap locks actually stop phantoms too, and Postgres REPEATABLE_READ is snapshot isolation — it also stops phantoms, but may throw serialization failures you must RETRY.

### What to say in the interview

- Name YOUR database default: Postgres/Oracle = READ_COMMITTED, MySQL = REPEATABLE_READ.
- Spring syntax: ~@Transactional(isolation = Isolation.SERIALIZABLE)~.
- Higher levels are usually implemented with MVCC snapshots, not real blocking — ==they throw serialization failures that you must retry==, instead of just waiting quietly.

> WARNING: jumping to SERIALIZABLE "for safety" without a retry strategy = production incidents at 2 AM.`,
        explanationHi: `### WhatsApp group ki tarah socho

- **Dirty read**: sender abhi TYPING kar raha hai (uncommitted) aur tumhe message dikh gaya. Usne delete kar diya — tumne aisi cheez dekhi jo kabhi hui hi nahi.
- **Non-repeatable read**: message padha, sender ne EDIT kar diya, dobara padha — same message, naya content.
- **Phantom read**: group mein "invoice" search kiya — 3 results. Koi naya invoice post kar deta hai; dobara search — 4 results. Naye rows bhoot ki tarah aa gaye.

### Matrix — yeh table ratta maar lo

| Isolation level | Dirty read | Non-repeatable | Phantom |
|---|---|---|---|
| READ_UNCOMMITTED | possible | possible | possible |
| READ_COMMITTED | blocked | possible | possible |
| REPEATABLE_READ | blocked | blocked | possible* |
| SERIALIZABLE | blocked | blocked | blocked |

(*) MySQL InnoDB ke gap locks phantom bhi rok dete hain, aur Postgres ka REPEATABLE_READ snapshot isolation hai — wo bhi phantom rokta hai, par serialization failure phenk sakta hai jise RETRY karna padta hai.

### Interview mein kya bolna hai

- Apne DB ka default batao: Postgres/Oracle = READ_COMMITTED, MySQL = REPEATABLE_READ.
- Spring syntax: ~@Transactional(isolation = Isolation.SERIALIZABLE)~.
- Upar wale levels aksar MVCC snapshots se bante hain, asli blocking se nahi — ==wo serialization failure phenkte hain jo tumhe retry karne padte hain==, chupchaap wait nahi hota.

> WARNING: "Safety" ke liye SERIALIZABLE lagana bina retry strategy ke = raat 2 baje ka production incident.`,
        diagram: `SAFEST / SLOWEST
+------------------+
| SERIALIZABLE     | as if one-by-one
+------------------+
| REPEATABLE_READ  | same row reads the
+------------------+  same (MySQL default)
| READ_COMMITTED   | only committed data
+------------------+  (Postgres/Oracle default)
| READ_UNCOMMITTED | can see drafts!
+------------------+
FASTEST / RISKIEST

anomaly ladder:
dirty -> non-repeatable -> phantom`,
        memoryHook: `Dirty (uncommitted) → non-repeatable (row changed) → phantom (rows added). Each level up kills one anomaly.`,
        hint: `Reading a row twice and getting two different values — which anomaly?`,
        tags: `transactions, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `What is the @Transactional self-invocation problem and every way to fix it?`,
        answer: `A @Transactional method called from ANOTHER method of the SAME bean goes through the raw ~this~ — the proxy never sees the call, so the annotation is silently ignored.

Fixes:
- **Split into two beans** (cleanest)
- Self-inject the bean, or ~ObjectProvider~ / ~AopContext.currentProxy()~
- Move the boundary to the outer method
- ~TransactionTemplate~ for programmatic control

==Same trap hits @Async, @Cacheable, @Retryable — anything proxy-based.==`,
        answerHi: `SAME bean ke doosre method se @Transactional method call karo, to call raw ~this~ pe jaati hai — proxy ko pata hi nahi chalta, annotation chupchaap ignore ho jaati hai.

Fixes:
- **Do beans mein todo** (sabse saaf)
- Bean khud ko inject karo, ya ~ObjectProvider~ / ~AopContext.currentProxy()~
- Boundary outer method pe le jao
- ~TransactionTemplate~ se programmatic control

==Wahi trap @Async, @Cacheable, @Retryable pe bhi — jo bhi proxy-based hai.==`,
        explanation: `### Think of it like an office with a security gate

The proxy is the gate at the building entrance. Everyone entering from OUTSIDE passes the gate — the transaction begins there. But you are already inside, just walking to another desk (~this.method()~). You never cross the gate. ==No gate, no transaction.==

### What actually happens

- Caller → proxy → your method: the annotation works.
- Inside one bean, ~methodA()~ calls ~this.methodB()~: the call goes straight to the real object. The proxy is skipped. ~@Transactional~ on ~methodB~ does NOTHING.

### Every fix, ranked

1. **Split into two beans** — cleanest, and usually better design too.
2. Self-inject the bean (or ~ObjectProvider~ / ~AopContext.currentProxy()~) — works, but smells.
3. Move ~@Transactional~ to the outer method — often the real boundary anyway.
4. ~TransactionTemplate~ — programmatic begin/commit inside one bean.

| Fix | Trade-off |
|---|---|
| split into two beans | extra class, best design |
| self-inject / currentProxy | works, but smells |
| @Transactional on outer method | moves the boundary |
| TransactionTemplate | flexible, more code |

### Same disease, other annotations

~@Async~, ~@Cacheable~, ~@Retryable~ — all proxy-based, all silently skipped on self-invocation. The senior answer: keep cross-cutting boundaries BETWEEN beans, not inside one.

> TIP: Debug logging on ~org.springframework.transaction~ shows whether a transaction actually started — five minutes that save hours.`,
        explanationHi: `### Security gate wali office ki tarah socho

Proxy building ke entrance pe laga gate hai. Bahar se aane wala har banda gate se guzarta hai — transaction wahin shuru hota hai. Par tum already andar ho, bas doosre desk tak chal rahe ho (~this.method()~). Tum gate cross hi nahi karte. ==Gate nahi, transaction nahi.==

### Asal mein kya hota hai

- Caller → proxy → tumhara method: annotation kaam karti hai.
- Ek hi bean ke andar ~methodA()~ ~this.methodB()~ ko call karta hai: call seedhi asli object pe jaati hai. Proxy skip. ~methodB~ pe ~@Transactional~ ka koi asar NAHI.

### Saare fixes, ranking ke saath

1. **Do beans mein todo** — sabse saaf, design bhi aksar behtar ho jaata hai.
2. Bean khud ko inject karo (~ObjectProvider~ / ~AopContext.currentProxy()~) — chalta hai, par smell aata hai.
3. ~@Transactional~ outer method pe le jao — asli boundary aksar wahi hoti hai.
4. ~TransactionTemplate~ — ek hi bean mein programmatic begin/commit.

| Fix | Trade-off |
|---|---|
| do beans mein todo | extra class, best design |
| self-inject / currentProxy | chalta hai, par smell |
| outer method pe @Transactional | boundary shift |
| TransactionTemplate | flexible, thoda code |

### Wahi bimari, doosre annotations

~@Async~, ~@Cacheable~, ~@Retryable~ — sab proxy-based, sab self-invocation pe chup. Senior wala jawab: cross-cutting boundaries beans ke BEECH rakho, ek ke andar nahi.

> TIP: ~org.springframework.transaction~ pe debug logging se pata chal jaata hai ki transaction shuru hua ya nahi — paanch minute jo ghante bacha lete hain.`,
        diagram: `      caller
        |
        v
  +-----------+
  |   PROXY   |  <-- transaction begins here
  +-----------+
        |
        v
   methodA()
        |
        | this.methodB()   (arrow SKIPS proxy)
        +-----------------------> methodB()
                                 @Transactional
                                 silently IGNORED`,
        memoryHook: `this.method() skips the proxy = annotation vanishes. Split the bean.`,
        hint: `What object receives the call — the proxy or the raw bean?`,
        tags: `transactions, frequently-asked`,
        difficulty: `HARD`,
        codeExample:
          '@Service\nclass OrderService {\n  private final AuditService audit; // separate bean\n  void place(Order o) {\n    saveOrder(o);        // outer @Transactional starts here\n    audit.log(o);        // REQUIRES_NEW inside AuditService works\n  }\n}',
      },
      {
        question: `When does @Transactional silently NOT work? (top failures checklist)`,
        answer: `The silent killers:
- ~this.method()~ self-invocation — proxy bypassed
- **non-public** / **final** methods — CGLIB cannot proxy them
- object created with ~new~ — never met Spring
- checked exception without ~rollbackFor~ — commits by default
- exception **caught** inside the method — proxy never sees it
- wrong transaction manager (multi-DataSource apps)
- ~@Transactional~ on an interface with CGLIB proxying

==Sneakiest: inner REQUIRED marks rollback-only, you catch it and continue — commit then throws UnexpectedRollbackException.==`,
        answerHi: `Silent killers ki list:
- ~this.method()~ self-invocation — proxy bypass
- **non-public** / **final** methods — CGLIB proxy nahi kar sakta
- ~new~ se banaya object — Spring bean hi nahi
- checked exception, ~rollbackFor~ nahi — default commit
- method ke andar exception **pakad liya** — proxy ko pata nahi chala
- galat transaction manager (multi-DataSource apps)
- interface pe ~@Transactional~ + CGLIB proxying

==Sabse chalak: inner REQUIRED rollback-only mark karta hai, tum catch karke aage badh jaate ho — commit pe UnexpectedRollbackException.==`,
        explanation: `### Think of it like a doctor's checklist

The patient ("my transaction does nothing") almost always has one of these symptoms. Check them in order — one of them will match.

### Quick triage first

- Call went through ~this~ inside one class? → killer 1
- Method private / final / on a ~new~-ed object? → killers 2, 3, 4
- Exception was checked, or caught inside? → killers 5, 6

### The checklist

| # | Failure | Why it kills the tx |
|---|---|---|
| 1 | ~this.method()~ self-invocation | proxy bypassed |
| 2 | non-public method | CGLIB cannot proxy it |
| 3 | final method / class | CGLIB cannot subclass |
| 4 | object made with ~new~ | not a Spring bean |
| 5 | checked exception, no rollbackFor | default commits |
| 6 | exception caught inside the method | proxy never sees it |
| 7 | wrong transaction manager | multi-DataSource apps |
| 8 | @Transactional on an interface + CGLIB | annotation never read |

### The sneakiest one: number 6

~~~
outer @Transactional
  |
  +-- inner REQUIRED method throws
  |        -> tx marked rollback-only (poisoned!)
  |
  +-- you catch the exception and continue
  |
  +-- method ends normally
           |
           v
     proxy tries COMMIT
           |
           v
  UnexpectedRollbackException !!
~~~

The inner call poisoned the transaction. Your calm "catch and continue" cannot save it — ==the commit attempt itself explodes==.

> TIP: If you must swallow an exception, make the inner call REQUIRES_NEW (its own tx), or rethrow and decide at the outer boundary.`,
        explanationHi: `### Doctor ke checklist ki tarah socho

Patient ("mera transaction kuch nahi karta") ke lagbhag hamesha in symptoms mein se ek hota hai. Order mein check karo — ek na ek match ho jaayega.

### Pehle quick triage

- Call ek hi class ke andar ~this~ se gayi? → killer 1
- Method private / final / ~new~ wale object pe? → killers 2, 3, 4
- Exception checked tha, ya andar hi pakda gaya? → killers 5, 6

### Checklist

| # | Failure | Tx kyun marta hai |
|---|---|---|
| 1 | ~this.method()~ self-invocation | proxy bypass ho gaya |
| 2 | non-public method | CGLIB proxy nahi kar sakta |
| 3 | final method / class | CGLIB subclass nahi kar sakta |
| 4 | ~new~ se banaya object | Spring bean hi nahi hai |
| 5 | checked exception, rollbackFor nahi | default commit ho jaata hai |
| 6 | method ke andar exception pakda | proxy ko pata hi nahi chala |
| 7 | galat transaction manager | multi-DataSource apps |
| 8 | interface pe @Transactional + CGLIB | annotation padha hi nahi gaya |

### Sabse chalak number: 6

~~~
outer @Transactional
  |
  +-- inner REQUIRED method throw karta hai
  |        -> tx rollback-only mark (poison!)
  |
  +-- tum exception catch karke aage badh jaate ho
  |
  +-- method normal end
           |
           v
     proxy COMMIT try karta hai
           |
           v
  UnexpectedRollbackException !!
~~~

Inner call ne transaction zeher de diya tha. Tumhara shaant "catch karke aage badho" use bacha nahi sakta — ==commit ka attempt khud phat jaata hai==.

> TIP: Exception swallow karna hi hai to inner call REQUIRES_NEW karo (apna alag tx), ya rethrow karke boundary pe decision lo.`,
        diagram: `+--------------------------------------+
| SEVEN SILENT KILLERS                 |
| 1 this.method()   5 checked + no     |
|   self-call          rollbackFor     |
| 2 non-public      6 caught exception |
| 3 final           7 wrong tx manager |
| 4 new-ed object   (+8 iface + CGLIB) |
+--------------------------------------+`,
        memoryHook: `Self-call, private, final, new(), caught exception, checked default, wrong manager — the seven silent killers.`,
        hint: `You caught the exception and continued — why does commit now throw UnexpectedRollbackException?`,
        tags: `transactions, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `Why are long transactions bad, and what is the prescription for keeping them short?`,
        answer: `An open transaction holds a **pool connection** (only 10 by default in HikariCP), **row locks**, and the DB's undo/MVCC snapshot. Long tx under load = pool exhaustion, lock queues, replication lag.

Keep them short:
- HTTP / Kafka / email BEFORE or AFTER — never inside
- Only DB work inside the boundary
- Big job = **chunks**, one tx per chunk
- Watch duration: Hikari metrics, ~pg_stat_activity~`,
        answerHi: `Khula transaction apne paas rakhta hai: ek **pool connection** (HikariCP default ~10~), **row locks**, aur DB ka undo/MVCC snapshot. Load mein lamba tx = pool exhaustion, lock queues, replication lag.

Chhota rakho:
- HTTP / Kafka / email PEHLE ya BAAD mein — andar kabhi nahi
- Boundary ke andar sirf DB ka kaam
- Bada job = **chunks**, har chunk apna tx
- Duration watch karo: Hikari metrics, ~pg_stat_activity~`,
        explanation: `### Think of it like holding the shop door

While your transaction is open, you are holding the door — with everything in your hands:

- a **connection** from the pool (HikariCP default: only 10)
- **row locks** — other writers queue behind you
- in Postgres, the **MVCC snapshot** — vacuum cannot clean up while you hold it

Now imagine stopping mid-door for a 30-second phone call (an HTTP call to a slow API). Everyone queues. Multiply by traffic. ==The app is "down" although nothing crashed.==

### The prescription

1. Open the transaction LATE — read inputs, call external APIs BEFORE it.
2. Keep only DB reads/writes inside.
3. Use join fetch so you don't add round trips inside.
4. Big batches (100k rows) = pages of ids, each page its own short tx (a ~@Transactional~ chunk method).
5. Never do HTTP/Kafka/email inside.
6. Monitor: Hikari metrics, ~pg_stat_activity~ for long-running tx.

### Bad vs good, side by side

~~~
BAD:
[begin]--read--HTTP call (30s!)--write--[commit]
  connection + locks held the WHOLE time

GOOD:
read input--HTTP call (30s!)--[begin]--write--[commit]
                              short and sweet
~~~

> INTERVIEW: "Process 100k rows nightly" — read ids in pages, then per page run a short @Transactional chunk. If it dies at page 37, resume from there.`,
        explanationHi: `### Dukaan ka darwaza pakadne ki tarah socho

Transaction khula hai = tum darwaza pakde khade ho, aur haath mein sab kuch:

- pool se ek **connection** (HikariCP default: sirf 10)
- **row locks** — doosre writers tumhare peeche queue mein
- Postgres mein **MVCC snapshot** — tumhare pakadte hue vacuum saaf nahi kar sakta

Ab socho: tum darwaza pakde hue 30 second ka phone call kar rahe ho (slow API ka HTTP call). Sab queue. Traffic se multiply karo. ==App "down" hai, jabki crash kuch nahi hua.==

### Prescription

1. Transaction LATE kholo — inputs padho, external APIs PEHLE call karo.
2. Andar sirf DB ke reads/writes.
3. join fetch use karo taaki andar extra round trips na ho.
4. Bade batches (100k rows) = pages of ids, har page apna chhota tx (~@Transactional~ chunk method).
5. Andar kabhi HTTP/Kafka/email nahi.
6. Monitor: Hikari metrics, lambi chalne wali tx ke liye ~pg_stat_activity~.

### Bura vs accha, saath saath

~~~
BAD:
[begin]--read--HTTP call (30s!)--write--[commit]
  connection + locks POORA time held

GOOD:
read input--HTTP call (30s!)--[begin]--write--[commit]
                              chhota aur sweet
~~~

> INTERVIEW: "Roz raat ko 100k rows process karni hain" — ids ko pages mein padho, phir har page ke liye chhota @Transactional chunk chalao. Page 37 pe mara? Wahan se resume karo.`,
        diagram: `BAD:
[begin]--read--HTTP 30s!--write--[commit]
  ^ connection + locks held HERE

GOOD:
read--HTTP 30s!--[begin]--write--[commit]
                      ^ held only HERE`,
        memoryHook: `Tx = holding the door. Do everything else OUTSIDE the door. Chunk big jobs.`,
        hint: `What happens to the whole app when a transaction waits 30s on an HTTP call?`,
        tags: `transactions, performance, production`,
        difficulty: `MEDIUM`,
      },
      {
        question: `Optimistic vs pessimistic locking — how do you decide for a real feature?`,
        answer: `Decide by how often conflicts happen:

- **Rare** (profile edits, metadata) → optimistic: ~@Version~ column, no locks, retry on ~OptimisticLockException~ (or 409 to the client)
- **Frequent / correctness-critical** (seat booking, balance transfer) → pessimistic: ~SELECT ... FOR UPDATE~ blocks others until commit
- **Simple counter/decrement** → ==atomic UPDATE with a WHERE guard (... where qty >= n) — no locks, no retries==`,
        answerHi: `Conflict kitni baar hota hai, usse decide karo:

- **Rare** (profile edit, metadata) → optimistic: ~@Version~ column, koi lock nahi, ~OptimisticLockException~ pe retry (ya client ko 409)
- **Baar-baar / correctness critical** (seat booking, balance transfer) → pessimistic: ~SELECT ... FOR UPDATE~ commit tak doosron block
- **Simple counter/decrement** → ==WHERE guard ke saath atomic UPDATE (... where qty >= n) — na locks, na retries==`,
        explanation: `### Think of it like Google Docs vs booking a room

- **Optimistic** = editing a shared Google Doc. Everyone types freely. At save time, if someone beat you to it: "conflict — refresh and retry". That is a ~@Version~ column.
- **Pessimistic** = booking the meeting room. The room is YOURS until you leave (~SELECT ... FOR UPDATE~). Others wait outside.
- **Secret third option** = the counter trick: one atomic UPDATE with a WHERE guard. Zero locks, zero retries.

### The timelines

~~~
OPTIMISTIC (@Version)
T1: read qty=10, ver=0 -- write ver 0->1 --> OK
T2: read qty=10, ver=0 --- write ver 0->1 --> 0 rows!
                                        OptimisticLockException

PESSIMISTIC (SELECT ... FOR UPDATE)
T1: lock row -- update -- commit (lock released)
T2: ......... waiting ......... --> now gets the lock
~~~

### How to decide

| Situation | Pick |
|---|---|
| Conflicts rare (profile edit) | optimistic + retry |
| Same row hammered (hot stock item, seats) | pessimistic |
| Simple decrement/counter | atomic UPDATE with WHERE guard |

### The interview gem

Most "concurrent decrement" problems need no locks at all: ~update inventory set qty = qty - 1 where sku = ? and qty > 0~ — if 0 rows came back, you were out of stock. ==The atomicity of a single UPDATE does the whole job.==

> TIP: Save pessimistic locks for multi-row invariants — e.g. a transfer must debit A and credit B together.`,
        explanationHi: `### Google Docs vs room booking ki tarah socho

- **Optimistic** = shared Google Doc edit karna. Sab aazadi se type karte hain. Save ke time pe koi pehle le gaya to: "conflict — refresh karke retry". Wahi ~@Version~ column hai.
- **Pessimistic** = meeting room book karna. Jab tak tum bahar nahi jaate, room TUMHARA hai (~SELECT ... FOR UPDATE~). Baaki bahar wait karte hain.
- **Secret teesra option** = counter trick: WHERE guard ke saath ek atomic UPDATE. Zero locks, zero retries.

### Timelines

~~~
OPTIMISTIC (@Version)
T1: read qty=10, ver=0 -- write ver 0->1 --> OK
T2: read qty=10, ver=0 --- write ver 0->1 --> 0 rows!
                                        OptimisticLockException

PESSIMISTIC (SELECT ... FOR UPDATE)
T1: lock row -- update -- commit (lock release)
T2: ......... waiting ......... --> ab lock mila
~~~

### Decision kaise lo

| Situation | Pick |
|---|---|
| Conflicts rare (profile edit) | optimistic + retry |
| Same row pe martabaal (hot stock, seats) | pessimistic |
| Simple decrement/counter | WHERE guard ke saath atomic UPDATE |

### Interview ka gem

Zyada tar "concurrent decrement" problems ko lock ki zaroorat hi nahi: ~update inventory set qty = qty - 1 where sku = ? and qty > 0~ — 0 rows aaye to stock out tha. ==Ek hi UPDATE ki atomicity poora kaam kar deti hai.==

> TIP: Pessimistic locks bachao multi-row invariants ke liye — jaise transfer mein A se debit aur B pe credit saath hona chahiye.`,
        diagram: `     conflicts?
   rare /        frequent /
   read-mostly   same row hammered
      |               |
      v               v
  OPTIMISTIC     PESSIMISTIC
  @Version       FOR UPDATE
  retry on       others wait
  conflict       until commit

  simple counter?
     -> atomic UPDATE
        ... where qty >= n`,
        memoryHook: `Rare conflict = optimistic + retry. Constant conflict = pessimistic. Simple counter = atomic UPDATE ... WHERE qty > 0.`,
        hint: `What single SQL statement decrements stock safely without any lock API?`,
        tags: `transactions, concurrency, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample:
          '@Modifying\n@Query("update Inventory i set i.qty = i.qty - :n where i.sku = :sku and i.qty >= :n")\nint decrement(@Param("sku") String sku, @Param("n") int n);\n// returns 0 → out of stock → no retry machinery needed',
      },
      {
        question: `What are ACID properties, and what replaces "A" in distributed systems?`,
        answer: `- **A — Atomicity**: all steps or nothing (debit + credit, both or neither)
- **C — Consistency**: rules/constraints hold before and after — no money created
- **I — Isolation**: nobody sees half-done work
- **D — Durability**: committed data survives crashes (WAL on disk)

Across services, one ~@Transactional~ cannot span two databases. ==Replace atomicity with Saga (compensating actions) + outbox + idempotent consumers + eventual consistency (BASE).==`,
        answerHi: `- **A — Atomicity**: sab steps ya kuch nahi (debit + credit, dono ya koi nahi)
- **C — Consistency**: rules/constraints pehle aur baad mein valid — paise create nahi hue
- **I — Isolation**: koi adha-adha kaam nahi dikhta
- **D — Durability**: committed data crash se bacha rehta hai (WAL disk pe)

Services ke across ek ~@Transactional~ do databases cover nahi kar sakta. ==Atomicity ki jagah: Saga (compensating actions) + outbox + idempotent consumers + eventual consistency (BASE).==`,
        explanation: `### Think of it like a UPI transfer to a friend

You send 500 rupees:

- **Atomicity**: the debit from you AND the credit to your friend happen together — or not at all. Never debit-without-credit.
- **Consistency**: the total money in the system is the same before and after. 500 left you, 500 reached them. No rule broken.
- **Isolation**: while the transfer is mid-way, your friend's balance check sees "before" or "after" — never the half-done state.
- **Durability**: the moment the app says "success", it survives even a power cut — the DB already wrote it to the WAL (write-ahead log) on disk.

### The four, side by side

| Letter | Property | Promise | In the transfer |
|---|---|---|---|
| A | Atomicity | all or nothing | both legs or none |
| C | Consistency | rules always hold | no money created |
| I | Isolation | no half-done views | never "in between" |
| D | Durability | commit survives crash | receipt = truth |

### What replaces "A" in distributed systems?

A transaction cannot span two services' databases — there is no shared commit. So you trade to **eventual consistency**:

- **Saga**: do step 1, then step 2; if step 2 fails, run a **compensating action** (refund step 1).
- **Outbox pattern**: write the event in the SAME db tx; a relay publishes it later.
- **Idempotent consumers**: duplicates must be harmless.
- Reconciliation jobs as the safety net.

This trade-off is called **BASE** — Basically Available, Soft state, Eventually consistent. Two-phase commit (XA/JTA) CAN give distributed atomicity, but the coordinator blocks and latency hurts — modern stacks avoid it.

> INTERVIEW: One line to remember: ==ACID inside one DB, sagas across services.==`,
        explanationHi: `### Dost ko UPI transfer ki tarah socho

Tum 500 rupaye bhejte ho:

- **Atomicity**: tumse debit aur dost pe credit SAATH honge — ya kuch nahi. Kabhi debit-without-credit nahi.
- **Consistency**: system ka total paison mein wahi rahega. 500 tumse gaya, 500 dost tak pahuncha. Koi rule toota nahi.
- **Isolation**: transfer beech raaste mein ho, to dost ka balance check "pehle" ya "baad" dekhega — adha-adha kabhi nahi.
- **Durability**: app ne "success" bola, to power cut aaye bhi transfer zinda rahega — DB ne pehle hi WAL (write-ahead log) mein disk pe likh diya.

### Chaaron, side by side

| Letter | Property | Promise | Transfer mein |
|---|---|---|---|
| A | Atomicity | all or nothing | dono legs ya kuch nahi |
| C | Consistency | rules hamesha valid | paise create nahi hue |
| I | Isolation | adha kaam nahi dikhta | "in between" kabhi nahi |
| D | Durability | commit crash se bacha | receipt = sach |

### Distributed systems mein "A" ki jagah kya hai?

Do services ke databases ke across transaction span nahi karta — koi shared commit nahi hota. Isliye **eventual consistency** pe shift karte ho:

- **Saga**: step 1 karo, phir step 2; step 2 fail ho to **compensating action** chalao (step 1 refund).
- **Outbox pattern**: event usi db tx mein likho; relay baad mein publish karega.
- **Idempotent consumers**: duplicates ka koi asar na ho.
- Reconciliation jobs safety net ka kaam karte hain.

Is trade-off ka naam **BASE** hai — Basically Available, Soft state, Eventually consistent. Two-phase commit (XA/JTA) distributed atomicity de SAKTA hai, par coordinator block hota hai aur latency marti hai — modern stacks ise avoid karte hain.

> INTERVIEW: Ek line yaad rakho: ==ACID ek DB ke andar, sagas services ke across.==`,
        diagram: `ONE DATABASE
+----------------------------------+
| @Transactional                   |
|   debit A --> credit B           |  ACID: both or
+----------------------------------+  neither

TWO SERVICES (no shared tx!)
 Service 1 DB        Service 2 DB
+--------------+   +--------------+
| debit A  OK  |-->| credit B ... |
+--------------+   +--------------+
        step 2 fails?
        -> COMPENSATION (refund A)`,
        memoryHook: `ACID in one DB. Across services = saga + outbox + idempotency + eventual consistency.`,
        hint: `Why can't two microservices share one @Transactional?`,
        tags: `transactions, distributed, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `What is the transactional outbox pattern and why is "save entity then publish event" broken?`,
        answer: `"Save, then publish" has two broken windows:
- publish inside the tx + commit fails → consumers saw a **ghost event**
- commit first + app dies before publish → event **lost forever**

Outbox fix:
- Write the event as a ROW in an **outbox table**, in the SAME transaction as the business data
- A relay (poller or **Debezium** CDC) publishes later and marks it sent
- ==Consumers must be idempotent — at-least-once delivery means duplicates==`,
        answerHi: `"Save, phir publish" ke do toote windows hain:
- tx ke andar publish + commit fail → consumers ne **ghost event** dekha
- pehle commit + publish se pehle app death → event **hamesha ke liye lost**

Outbox fix:
- Event ko **outbox table** ki ROW banao, business data ke usi transaction mein
- Ek relay (poller ya **Debezium** CDC) baad mein publish karke mark karta hai
- ==Consumers idempotent hone chahiye — at-least-once delivery mein duplicates aate hi hain==`,
        explanation: `### Why "save then publish" is broken

Two windows of failure, both directions:

- You publish INSIDE the method, then the COMMIT fails → consumers reacted to an event for an order that does not exist (a ghost).
- You publish AFTER commit, but the app crashes in between → the order exists, the event is lost forever.

Either way, downstream systems are now lying to you.

### Think of it like a receipt in the same envelope

Do not shout the event. Write it as a **row in an outbox table**, inside the SAME transaction as your business data. ==ACID now guarantees: the business row and the event row live together or die together.== A separate relay reads the outbox later and publishes.

### How it flows

~~~
place order
   |
   v
ONE transaction:
   orders  -> INSERT order row
   outbox  -> INSERT OrderPlaced event
   |
 COMMIT  (both rows, or neither)
   |
relay (poller or Debezium CDC)
   -> publish to Kafka -> mark row sent
   |
consumers (idempotent - duplicates WILL happen)
~~~

### Where it matters

- THE standard answer to "how do I reliably publish events after a DB write?"
- Debezium turns the outbox into CDC streams — no polling loop needed.
- Consumers dedupe with an idempotency table or a dedup key per event.

> WARNING: at-least-once delivery means a consumer CAN see the same event twice. An idempotent consumer is part of the pattern, not an optional extra.`,
        explanationHi: `### "Save phir publish" toota kyun hai

Do failure windows, dono direction mein:

- Tum method ke ANDAR publish karte ho, phir COMMIT fail → consumers us event pe react kar gaye jo exist hi nahi karti (ghost).
- Commit ke BAAD publish karte ho, par beech mein app crash → order hai, event hamesha ke liye lost.

Kisi bhi case mein downstream systems ab tumse jhooth bolne lagenge.

### Envelope ke andar receipt ki tarah socho

Event chillana mat. Use **outbox table** ki ROW banao, aur business data ke usi transaction mein likho. ==ACID ab guarantee deta hai: business row aur event row saath jiyo, saath maro.== Ek alag relay baad mein outbox padh ke publish karta hai.

### Flow

~~~
place order
   |
   v
EK transaction:
   orders  -> INSERT order row
   outbox  -> INSERT OrderPlaced event
   |
 COMMIT  (dono rows, ya koi nahi)
   |
relay (poller ya Debezium CDC)
   -> Kafka pe publish -> row mark sent
   |
consumers (idempotent - duplicates AAYENGE)
~~~

### Kahan matter karta hai

- "DB write ke baad reliably event kaise publish karu?" — is sawaal ka standard jawab yahi hai.
- Debezium outbox ko CDC streams bana deta hai — polling loop ki zaroorat nahi.
- Consumers idempotency table ya dedup key se duplicates handle karte hain.

> WARNING: at-least-once delivery ka matlab hai ki consumer SAME event do baar dekh sakta hai. Idempotent consumer pattern ka hissa hai, optional extra nahi.`,
        diagram: `BROKEN:
save order --> publish event --> COMMIT FAILS
                   ghost event!

save order --> COMMIT --> (app dies) ... publish?
                                   event lost!

OUTBOX:
ONE TX: save order + save outbox row -> COMMIT
relay:  read outbox -> publish -> mark sent
        (crash? row still there, try again)`,
        memoryHook: `Same transaction = business row + outbox row. Relay publishes later. Consumer dedupes.`,
        hint: `Where does the event go first if it must live or die with the transaction?`,
        tags: `transactions, messaging, advanced`,
        difficulty: `HARD`,
        codeExample:
          '@Transactional\nvoid place(Order o) {\n  orderRepo.save(o);\n  outboxRepo.save(new OutboxEvent("OrderPlaced", json(o), Instant.now()));\n}\n// separate @Scheduled relay: select unpublished order by id limit 100 → publish → mark sent',
      },
    ],
  },
]
