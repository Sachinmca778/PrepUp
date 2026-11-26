import type { SeedTopic } from './types'

export const s1: SeedTopic[] = [
  {
    name: '1. Core Java for Backend',
    description: 'Java 17+ fundamentals every Spring Boot 3 backend developer must be solid on: collections, streams, concurrency, records, exceptions.',
    color: 'amber',
    icon: 'code',
    order: 1,
    questions: [
      {
        question: `What is the difference between JDK, JRE and JVM?`,
        answer: `Three nested boxes, biggest to smallest:

- **JDK** — build kit: JRE + compiler (~javac~), debugger, tools → for *developers*
- **JRE** — runtime: JVM + core libraries → to *run* apps
- **JVM** — the engine that actually executes bytecode

==JDK contains JRE, JRE contains JVM.==`,
        answerHi: `Teen dabbe, ek doosre ke andar:

- **JDK** — build ka kit: JRE + compiler (~javac~), debugger, tools → developers ke liye
- **JRE** — runtime: JVM + libraries → app *chalane* ke liye
- **JVM** — asli engine jo bytecode chalati hai

==JDK ke andar JRE, JRE ke andar JVM.==`,
        explanation: `### Think of it like a kitchen

- **JVM** is the *stove* — it actually cooks (executes bytecode)
- **JRE** is the *kitchen* — stove + ingredients (core libraries). Enough to serve food, i.e. run an app
- **JDK** is the *full restaurant setup* — kitchen + recipes + knives (compiler, debugger, ~jshell~). What the *chef* (developer) needs

### Side by side

| | JVM | JRE | JDK |
|---|---|---|---|
| Executes bytecode | yes | yes | yes |
| Core libraries | no | yes | yes |
| ~javac~ compiler | no | no | yes |
| You need it to... | — | run apps | build apps |

### What interviewers dig for

- ==Since Java 11, Oracle ships only the JDK — there is no separate JRE download anymore==
- The JVM is a *specification*; **HotSpot** is the most common implementation
- Its four jobs: class loading → bytecode verification → **JIT compilation** → garbage collection

> TIP: Answer in one line first — "JDK = JRE + dev tools, JRE = JVM + libraries" — then
> unpack. The nested-dolls one-liner is what interviewers remember.`,
        explanationHi: `### Kitchen ki tarah socho

- **JVM** = *chulha* — asli pakna (bytecode execute) yahin hota hai
- **JRE** = *kitchen* — chulha + saamagri (core libraries). App chalane ke liye kaafi
- **JDK** = *poora restaurant setup* — kitchen + recipes + chaaku (compiler, debugger, ~jshell~). *Chef* (developer) ko yahi chahiye

### Side by side

| | JVM | JRE | JDK |
|---|---|---|---|
| Bytecode chalata hai | haan | haan | haan |
| Core libraries | nahi | haan | haan |
| ~javac~ compiler | nahi | nahi | haan |
| Kab chahiye | — | app chalane | app banane |

### Interviewer kya poochte hain

- ==Java 11 ke baad Oracle sirf JDK deta hai — alag JRE download ab nahi milta==
- JVM ek *specification* hai; **HotSpot** sabse common implementation hai
- JVM ke 4 kaam: class loading → bytecode verification → **JIT compilation** → garbage collection

> TIP: Pehle ek line mein bolo — "JDK = JRE + dev tools, JRE = JVM + libraries" — phir
> detail mein kholo. Nested dolls wali line interviewer ko yaad rehti hai.`,
        diagram: `┌─────────── JDK (developer ka kit) ───────────┐
│  ┌───────── JRE (runtime) ─────────┐          │
│  │  ┌────── JVM (engine) ─────┐    │          │
│  │  │  executes bytecode      │    │          │
│  │  │  GC, JIT, class loading │    │          │
│  │  └─────────────────────────┘    │          │
│  └─────────────────────────────────┘          │
└───────────────────────────────────────────────┘
  JDK extras: javac, jshell, javadoc, debugger
  JRE extras: core libraries`,
        memoryHook: `Nesting dolls: JVM sits inside JRE, JRE sits inside JDK. Kit > Runtime > Engine.`,
        hint: `Which box contains the compiler javac?`,
        tags: `core-java, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `Why is String immutable in Java? What breaks if it were mutable?`,
        answer: `Three big reasons:

- **Security** — paths and URLs are checked, then used; a mutable String could be swapped *after* the check
- **String pool** — identical literals share one object; that only works if nobody can edit it
- **Thread safety** — immutable objects are shared freely, no locks needed

==Every "change" (concat, replace) returns a NEW String.== Bonus: String caches its hashCode, so HashMap keys stay fast.`,
        answerHi: `Teen bade reasons:

- **Security** — path/URL pehle check hota hai, phir use hota hai; mutable String check ke *baad* badal sakta hai
- **String pool** — same literals ek hi object share karte hain; yeh tabhi chalta hai jab koi edit na kar sake
- **Thread safety** — immutable object bina lock ke threads mein share hota hai

==Har "change" (concat, replace) NAYA String deta hai.== Bonus: String apna hashCode cache karta hai, isliye HashMap keys fast rehti hain.`,
        explanation: `### Think of it like a shared poster

The literal ~"hello"~ lives in the **String pool** — one shared copy. Ten variables point at the *same* poster on the wall. Now imagine the poster is written in pencil. One naughty roommate edits it — and *everyone* sees the change. ==Java avoids this mess by making Strings immutable: once created, never edited.==

### What "immutable" actually means

- ~s.concat(" world")~ does **not** modify ~s~ — it returns a brand-new String
- The pool only works because a shared object can never change
- String caches its **hashCode** on first call — safe only because the value is frozen

### What breaks if String were mutable

| Area | What goes wrong |
|---|---|
| Security | a path passes the check, then gets swapped to something evil |
| String pool | one edit changes the value for every user of that literal |
| Threads | every read would need locking — slow, painful code |
| HashMap keys | cached hash stops matching the value — keys get lost |

### Where it bites in real code

- Loop concatenation ~csv += p~ builds a **new String every round** → O(n²)
- Fix: ~StringBuilder~ — one editable buffer → **O(n)**

> INTERVIEW: "Why is + inside a loop slow?" — each += copies the whole string built
> so far into a new object. StringBuilder keeps one buffer and just appends.`,
        explanationHi: `### Shared poster ki tarah socho

Literal ~"hello"~ **String pool** mein rehta hai — ek hi shared copy. Das variables *ek hi* poster ko point karte hain. Ab socho poster pencil se likha hai. Koi shararti roommate edit kar de — *sabko* change dikhega. ==Java yeh mess avoid karta hai — String immutable hai: ban gaya, to badlega nahi.==

### "Immutable" ka matlab

- ~s.concat(" world")~ se ~s~ **nahi badalta** — bilkul naya String return hota hai
- Pool tabhi kaam karta hai jab shared object kabhi change na ho
- String apna **hashCode** pehli call pe cache karta hai — value frozen hai isliye safe

### Mutable hota to kya tota

| Area | Kya problem hoti |
|---|---|
| Security | path check pass karke phir badal jata — danger |
| String pool | ek edit se us literal ke sab users ka value change |
| Threads | har read pe locking lagti — slow code |
| HashMap keys | cached hash value se match karna band — keys lost |

### Real code mein kahan dikhta hai

- Loop mein ~csv += p~ har round **naya String** banata hai → O(n²)
- Fix: ~StringBuilder~ — ek editable buffer → **O(n)**

> INTERVIEW: "Loop mein + slow kyun hai?" — har += ab tak bani poori string copy
> karke naya object banata hai. StringBuilder ek buffer rakhta hai, bas append karta hai.`,
        diagram: `String pool (one shared copy per literal):

  s1 ──┐
       ├──> [ "hello" ]     one object, many users
  s2 ──┘

Every "change" makes a NEW object:

  s = "hello";
  s.concat(" world");

  s ──────> [ "hello" ]          original, untouched
  result ─> [ "hello world" ]    fresh object returned`,
        memoryHook: `S.P.T. — Security, Pool, Thread-safety. Changeless = safe, shareable, cacheable.`,
        hint: `Think about what would happen to the String pool and hashCode caching.`,
        tags: `core-java, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample: 'String s = "hello";\ns.concat(" world");   // new object, s is still "hello"\ns = s.concat(" world"); // reassign the reference\n// Loop anti-pattern:\nString csv = "";\nfor (String p : parts) csv += p;      // O(n^2)\nStringBuilder sb = new StringBuilder();\nfor (String p : parts) sb.append(p);  // O(n)',
      },
      {
        question: `What is the contract between equals() and hashCode()? Why must both be overridden together?`,
        answer: `The contract in plain words:

- Equal objects **must** have equal hash codes
- Unequal objects *may* share a hash code — that is just a **collision**, allowed

~hashCode~ picks the bucket, ~equals~ confirms the key inside it.
==Override one without the other and HashMap/HashSet silently misbehave.==`,
        answerHi: `Contract, simple words mein:

- Equal objects ke hash codes **barabar hone chahiye**
- Unequal objects ka hash same ho sakta hai — bas **collision** hai, allowed hai

~hashCode~ bucket dhundta hai, ~equals~ us bucket ke andar exact key confirm karta hai.
==Ek ko akela override kiya to HashMap/HashSet chupchaap galat kaam karne lagte hain.==`,
        explanation: `### Think of it like a hostel delivery

A parcel arrives. The **pin code** (hashCode) decides which *street* (bucket) the courier visits. Then the **house number** (equals) finds the exact house. Street first, house second. ==HashMap works exactly like this: hashCode picks the bucket, equals confirms the match inside it.==

### The contract, in plain words

- If ~a.equals(b)~ returns true → their hash codes **must** be equal too
- Unequal objects *may* still share a hash code — that is a **collision**, perfectly allowed
- Follow both rules and every hash-based collection behaves

### Break it and watch it break

| You override only | Symptom |
|---|---|
| equals | equal keys land in different buckets — ~containsKey~ says false |
| hashCode | collisions everywhere but "not equal" — HashSet fills with duplicates |

### Do it right, once

- Let your IDE generate both, or use ~Objects.equals~ / ~Objects.hash~
- Even better: a **record** (or Lombok ~@EqualsAndHashCode~) writes both correctly for you

> WARNING: The bug is silent — no exception, no error log. Your map simply starts
> lying. This is a classic production bug.`,
        explanationHi: `### Hostel delivery ki tarah socho

Parcel aata hai. **Pin code** (hashCode) decide karta hai courier *kis street* (bucket) jayega. Phir **house number** (equals) exact ghar dhundta hai. Pehle street, phir ghar. ==HashMap bilkul aise hi kaam karta hai: hashCode bucket chunta hai, equals uske andar ka match confirm karta hai.==

### Contract, simple words mein

- Agar ~a.equals(b)~ true hai → dono ka hash code **zaroor** barabar hona chahiye
- Unequal objects ka hash same ho sakta hai — **collision** hai, allowed hai
- Dono rules maano to har hash-based collection sahi chalega

### Toda to yeh hoga

| Sirf yeh override | Symptom |
|---|---|
| equals | equal keys alag buckets mein — ~containsKey~ false bolta hai |
| hashCode | collision hote hain par "not equal" — HashSet mein duplicates |

### Sahi tarika, ek hi baar

- IDE se dono generate karwao, ya ~Objects.equals~ / ~Objects.hash~ use karo
- Aur better: **record** (ya Lombok ~@EqualsAndHashCode~) dono sahi likh deta hai

> WARNING: Bug bilkul chup hota hai — na exception, na error log. Map bas jhooth
> bolna shuru kar deta hai. Classic production bug.`,
        diagram: `map.get(key) — the two-step search:

  key.hashCode()
       │
       ▼
  bucket = (n-1) & hash      WHICH locker?
       │
       ▼
  walk that bucket's entries
       │
       ├── equals() true ──> FOUND
       └── all false ─────> "not present"`,
        memoryHook: `Equal must hash equal. hashCode finds the bucket, equals confirms the match.`,
        hint: `HashMap first finds a bucket using hashCode, then compares keys with equals.`,
        tags: `core-java, collections, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample: 'class User {\n  String email;\n  @Override public boolean equals(Object o) {\n    return o instanceof User u && Objects.equals(email, u.email);\n  }\n  @Override public int hashCode() { return Objects.hash(email); }\n}',
      },
      {
        question: `How does HashMap work internally in Java 8+?`,
        answer: `HashMap is an **array of buckets**.

- ~put~: hash the key → ~bucket = (n - 1) & hash~ → drop the entry there
- Collision? Entries form a **list**; at 8+ nodes (table ≥ 64) it becomes a **red-black tree** → worst case O(log n)
- More than 75% full? Table **doubles** and entries are re-split

==Average get/put is O(1); the treeify trick saves the worst case.==`,
        answerHi: `HashMap **buckets ka array** hai.

- ~put~: key ka hash → ~bucket = (n - 1) & hash~ → entry wahan girao
- Collision? Entries **list** banati hain; 8+ nodes (table ≥ 64) pe **red-black tree** → worst case O(log n)
- 75% se zyada bhar gaya? Table **double** hota hai, entries re-split hoti hain

==Average get/put O(1); treeify worst case ko bachaata hai.==`,
        explanation: `### Think of it like a library

HashMap is a big **cupboard of numbered shelves** (an array of buckets). Each key's hash decides its shelf. Most shelves hold one or two books. If one shelf gets crowded (8+ books), the librarian **sorts those books into a small tree** so any of them is found in a few steps. ==Hash finds the shelf. The shelf stays fast even when crowded — that is the Java 8 trick.==

### What put(k, v) does, step by step

1. Compute ~hash(k)~ — Java spreads the high bits so similar keys land apart
2. Pick the shelf: ~index = (n - 1) & hash~ (n = table length, always a power of 2)
3. Shelf empty? Place the entry there
4. Collision? Join the linked list on that shelf
5. List hits **8 nodes** and table size ≥ 64? The list becomes a **red-black tree** — worst-case lookup drops from O(n) to **O(log n)**

### When it grows

- Load factor = **0.75**: once ~size > capacity × 0.75~, the table **doubles**
- On resize, Java 8 splits each list in place — cheaper than rehashing every node

### Speed summary

| Operation | Average | Worst (after treeify) |
|---|---|---|
| get / put / remove | O(1) | O(log n) |

> INTERVIEW: "Why is capacity always a power of 2?" — so ~(n - 1) & hash~ replaces
> the slower ~hash % n~ and gives the same answer.`,
        explanationHi: `### Library ki tarah socho

HashMap ek bada **numbered shelves ka almirah** hai (buckets ka array). Har key ka hash uski shelf decide karta hai. Zyada tar shelves pe ek-do books hote hain. Agar ek shelf pe bheed ho jaye (8+ books), librarian unhe **chhote tree mein sort** kar deta hai taaki koi bhi book kuch hi steps mein mil jaye. ==Hash shelf dhundta hai. Bheed bhali shelf bhi fast rehti hai — yahi Java 8 ka trick hai.==

### put(k, v) kya karta hai, step by step

1. ~hash(k)~ nikalo — Java high bits spread karta hai taaki similar keys alag shelf pe jaayein
2. Shelf chuno: ~index = (n - 1) & hash~ (n = table length, hamesha power of 2)
3. Shelf khali? Entry wahin rakho
4. Collision? Us shelf ki linked list mein judo
5. List **8 nodes** pe pahunchi aur table ≥ 64? List **red-black tree** ban gayi — worst case O(n) se **O(log n)**

### Grow kab hota hai

- Load factor = **0.75**: ~size > capacity × 0.75~ hote hi table **double**
- Resize pe Java 8 har list in-place split karta hai — har node rehash karne se sasta

### Speed ka summary

| Operation | Average | Worst (treeify ke baad) |
|---|---|---|
| get / put / remove | O(1) | O(log n) |

> INTERVIEW: "Capacity hamesha power of 2 kyun?" — taaki ~(n - 1) & hash~ slow
> ~hash % n~ ki jagah chale, result same rehta hai.`,
        diagram: `put(k, v):
  h = hash(k)                  (bits spread)
  index = (n - 1) & h          (n = power of 2)

  table[]          bucket chains
  ┌────┐
  │ 0  │
  │ 1  │→ k1 → k5            short list, fine
  │ 2  │
  │ 3  │→ k7 → k2 → k9 → …   8+ nodes, table ≥ 64?
  │ …  │          │
  └────┘          ▼
            red-black tree    O(log n)

  size > capacity × 0.75?
       → resize ×2, re-split buckets`,
        memoryHook: `Hash → bucket. List till 8, then tree (log n). Grow at 75% full.`,
        hint: `What happens when many keys land in the same bucket?`,
        tags: `core-java, collections, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `ArrayList vs LinkedList — internal structure and when does LinkedList actually win?`,
        answer: `- **ArrayList** = dynamic array: ~get(i)~ is **O(1)**, middle insert/remove is O(n) — elements shift
- **LinkedList** = doubly linked: add/remove at the **ends is O(1)**, but random access walks nodes → O(n)
- LinkedList wins only for repeated add/remove at head/tail while iterating (queue/deque) — and even then **ArrayDeque** beats it
- ==In real backend code ArrayList wins almost always — the CPU cache loves contiguous memory.==`,
        answerHi: `- **ArrayList** = dynamic array: ~get(i)~ **O(1)**, beech mein insert/remove O(n) — shift karna padta hai
- **LinkedList** = doubly linked: **dono ends** pe add/remove O(1), par random access nodes walk karta hai → O(n)
- LinkedList sirf iterate karte waqt ends pe add/remove (queue/deque) mein jeetta hai — wahan bhi **ArrayDeque** better hai
- ==Real backend code mein ArrayList har baar jeet-ta hai — CPU cache ko contiguous memory bhaata hai.==`,
        explanation: `### Think of it like cinema seats vs a human chain

- **ArrayList** is a *row of numbered cinema seats* — walk straight to seat 42 (O(1)). But seating someone in the middle means everyone shifts one place (O(n))
- **LinkedList** is a *human chain* — each person holds hands with two neighbours. Adding or removing at the ends is instant. But to find person #5000 you walk the whole chain (O(n))

### Side by side

| | ArrayList | LinkedList |
|---|---|---|
| get(i) | **O(1)** jump | O(n) walk |
| add at end | O(1) amortized | O(1) |
| insert/remove in middle | O(n) shift | O(n) to find + O(1) unlink |
| Memory | compact, cache-friendly | 2 extra pointers per node |
| Best at | almost everything | frequent add/remove at the ends |

==LinkedList wins only when you add/remove at the ends while iterating — queue/deque work.==

### The plot twist

- Even for middle edits, LinkedList usually *loses* in wall-clock time
- Reason: its nodes are scattered around memory — the CPU cache hates that
- Need a queue or stack? Use **ArrayDeque**, not LinkedList

> INTERVIEW: "When would you actually pick LinkedList?" — honestly, almost never.
> Saying "rarely — ArrayDeque covers it" shows real project experience.`,
        explanationHi: `### Cinema seats vs insani chain

- **ArrayList** = *numbered cinema seats ki row* — seedha seat 42 pe jao (O(1)). Par beech mein kisi ko bithaya to sabko ek seat shift karni padegi (O(n))
- **LinkedList** = *insani chain* — har banda dono padosiyon ka haath pakadta hai. Ends pe jodna ya hatana instant. Par #5000 banda dhundhne ke liye poori chain walk karo (O(n))

### Side by side

| | ArrayList | LinkedList |
|---|---|---|
| get(i) | **O(1)** jump | O(n) walk |
| end pe add | O(1) amortized | O(1) |
| beech mein insert/remove | O(n) shift | O(n) dhundhna + O(1) unlink |
| Memory | compact, cache-friendly | har node pe 2 extra pointers |
| Best at | almost sab kuch | ends pe repeat add/remove |

==LinkedList sirf tab jeetta hai jab iterate karte waqt ends pe add/remove kar rahe ho — queue/deque ka kaam.==

### Plot twist

- Middle edits mein bhi LinkedList wall-clock time mein *haarta* hai
- Wajah: uske nodes memory mein bikhre hote hain — CPU cache inse nafrat karta hai
- Queue ya stack chahiye? **ArrayDeque** lo, LinkedList nahi

> INTERVIEW: "Kab LinkedList loge?" — sach bolein to almost kabhi nahi. "Rarely —
> ArrayDeque kaam sambhal leta hai" bolna real project experience dikhata hai.`,
        diagram: `ArrayList — one contiguous block:

  [ 0 ][ 1 ][ 2 ][ 3 ][ 4 ]
         ↑
      get(2): jump = O(1)
  insert at 1: shift everyone = O(n)

LinkedList — nodes holding hands:

  head <--> [A] <--> [B] <--> [C] <--> tail

  addFirst / addLast: O(1)
  get(5000): walk 5000 hops = O(n)`,
        memoryHook: `Array = fast read, slow middle edits. Linked = fast ends, slow random access.`,
        hint: `Which one needs to traverse nodes to reach index 5000?`,
        tags: `core-java, collections`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What are Java Streams? Explain intermediate vs terminal operations and lazy evaluation.`,
        answer: `A **Stream** is a pipeline, not a data structure:

- **Intermediate ops** (~filter~, ~map~, ~sorted~, ~limit~) are *lazy* — they only describe steps
- **Terminal op** (~collect~, ~forEach~, ~findFirst~) actually runs the whole line

==Nothing executes until the terminal op fires.== Elements flow one by one
through all stages, so ~limit(10)~ can stop early.`,
        answerHi: `**Stream** ek pipeline hai, data structure nahi:

- **Intermediate ops** (~filter~, ~map~, ~sorted~, ~limit~) *lazy* hain — bas steps likhte hain
- **Terminal op** (~collect~, ~forEach~, ~findFirst~) poori line chalata hai

==Terminal op aane tak kuch execute nahi hota.== Elements ek-ek karke saare
stages se guzarte hain, isliye ~limit(10)~ jaldi ruk sakta hai.`,
        explanation: `### Think of a restaurant order

Writing ~filter().map().limit()~ is writing a **recipe**. Nothing is cooking yet. The moment ~collect()~ (the terminal op) is called, the kitchen fires up. ==Intermediate ops are lazy — they only describe steps; the terminal op actually runs the line.==

### The two kinds of operations

| Type | Examples | Nature |
|---|---|---|
| Intermediate | filter, map, sorted, distinct, limit | lazy, returns a new Stream |
| Terminal | collect, forEach, reduce, findFirst, anyMatch | triggers execution |

### Lazy is smart, not slow

- Elements flow **one by one** through all stages — filter and map fuse together per element
- So ~findFirst~ can stop the whole pipeline the moment it has an answer
- A ~limit(10)~ on a million-item stream may touch only ~10 items~

### Rules that trip people

- A stream is **single-use** — reusing it throws IllegalStateException
- Streams never mutate the source collection
- Avoid ~parallelStream~ for IO-bound work — it shares the common ForkJoinPool with your web server threads

> WARNING: A parallel stream inside a Spring Boot request thread can starve the
> shared pool and stall *other* requests. Measure before you use it.`,
        explanationHi: `### Restaurant order ki tarah socho

~filter().map().limit()~ likhna = **recipe** likhna. Abhi kuch nahi pak raha. Jaise hi ~collect()~ (terminal op) aata hai, kitchen on ho jaata hai. ==Intermediate ops lazy hain — wo bas steps batate hain; terminal op asli line chalata hai.==

### Do tarah ke operations

| Type | Examples | Nature |
|---|---|---|
| Intermediate | filter, map, sorted, distinct, limit | lazy, naya Stream return karta hai |
| Terminal | collect, forEach, reduce, findFirst, anyMatch | execution trigger karta hai |

### Lazy smart hai, slow nahi

- Elements **ek-ek karke** saare stages se guzarte hain — filter aur map per element fuse ho jaate hain
- Isliye ~findFirst~ ko jawab milte hi poori pipeline ruk sakti hai
- Million items pe ~limit(10)~ shayad sirf ~10 items~ chhue

### Jin rules pe log fisalte hain

- Stream **single-use** hai — dobara use karoge to IllegalStateException
- Stream source collection ko kabhi mutate nahi karta
- IO-bound kaam pe ~parallelStream~ mat karo — common ForkJoinPool web server ke threads ke saath share hota hai

> WARNING: Spring Boot request thread ke andar parallel stream shared pool bhookha
> bana sakta hai aur *dusre* requests atka sakta hai. Pehle measure karo.`,
        diagram: `users.stream()
   │
   ▼
 [ filter u -> isActive ]   intermediate, lazy
   ▼
 [ map User::getName ]      intermediate, lazy
   ▼
 [ limit 10 ]               lazy, can stop early
   ▼
 [ collect toList ]         TERMINAL - now it runs!

 nothing moves until collect() is called`,
        memoryHook: `Recipe (intermediate) vs cooking (terminal). Nothing cooks until someone orders.`,
        hint: `When does filter() actually execute — at declaration or at collect()?`,
        tags: `core-java, streams, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample: 'List<String> names = users.stream()\n    .filter(u -> u.isActive())          // lazy\n    .map(User::getName)                 // lazy\n    .sorted()                           // lazy\n    .limit(10)                          // lazy + short-circuit\n    .collect(Collectors.toList());      // terminal - now it runs',
      },
      {
        question: `map() vs flatMap() in Streams — with example?`,
        answer: `- **map** reshapes **one into one**: ~Stream<String> → Stream<Integer>~
- **flatMap** turns each element into a stream, then **flattens** all of them into one

==map on orders gives Stream<List<Item>>; flatMap gives Stream<Item>.==
Rule: does your lambda return a collection or an Optional? You want flatMap.`,
        answerHi: `- **map** **ek ko ek** reshape karta hai: ~Stream<String> → Stream<Integer>~
- **flatMap** har element se stream banata hai, phir sabko **flatten** kar ke ek stream deta hai

==orders pe map deta hai Stream<List<Item>>, flatMap deta hai Stream<Item>.==
Rule: lambda collection ya Optional return karta hai? flatMap chahiye.`,
        explanation: `### Think of gifts and boxes

- **map** = *gift-wrap* every item. One item in, one reshaped item out
- **flatMap** = *open every box and pour the contents onto one belt* — many items per input, then **flattened** into a single stream

==map keeps the nesting, flatMap removes it.==

### See the difference

| | map | flatMap |
|---|---|---|
| Shape | 1 → 1 | 1 → N, flattened |
| Mapper returns | a value | a Stream (or Optional) |
| orders → items | Stream of List | Stream of Item |
| Use when | reshape each element | each element hides a collection |

### Where backend code uses flatMap

- Merging lists of lists (each order → its items)
- Splitting sentences into words: ~flatMap(s -> Arrays.stream(s.split(" ")))~
- Chaining Optionals: ~opt.flatMap(User::getAddress)~

> TIP: Quick rule — "does my lambda return a collection or an Optional?"
> Yes → flatMap. No → map.`,
        explanationHi: `### Gifts aur boxes ki tarah socho

- **map** = har item ko *gift-wrap* karo. Ek andar, ek reshaped bahar
- **flatMap** = *har box kholo aur saara content ek belt pe daal do* — per input kai items, phir sab **flatten** ho ke ek stream

==map nesting rakhta hai, flatMap hata deta hai.==

### Farak dekho

| | map | flatMap |
|---|---|---|
| Shape | 1 → 1 | 1 → N, flattened |
| Mapper return karta hai | value | Stream (ya Optional) |
| orders → items | List ka Stream | Item ka Stream |
| Kab use karein | har element reshape karna ho | element ke andar collection chhupi ho |

### Backend code mein flatMap kahan

- Lists of lists merge karna (har order → uske items)
- Sentences ko words mein todna: ~flatMap(s -> Arrays.stream(s.split(" ")))~
- Optional chain karna: ~opt.flatMap(User::getAddress)~

> TIP: Quick rule — "kya mera lambda collection ya Optional return karta hai?"
> Haan → flatMap. Nahi → map.`,
        diagram: `map: one in, one out (just reshape)

  [a]   [b]   [c]
   │     │     │       map(x -> f(x))
   ▼     ▼     ▼
  [f a][f b][f c]

flatMap: one in, stream out, then FLATTEN

  [list1]       [list2]
     │             │      flatMap(l -> l.stream())
     ▼             ▼
    a1 a2 a3      b1 b2
     └──────┬──────┘
            ▼
  one flat stream: a1 a2 a3 b1 b2`,
        memoryHook: `map = reshape one. flatMap = open the box and pour contents into one stream.`,
        hint: `What do you get if you map a String into chars() without flattening?`,
        tags: `core-java, streams, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample: 'orders.stream().map(Order::getItems)        // Stream<List<Item>>\norders.stream().flatMap(o -> o.getItems().stream()) // Stream<Item>\n// words per sentence -> all words\nsentences.stream().flatMap(s -> Arrays.stream(s.split(" ")))',
      },
      {
        question: `What is Optional? Show correct and incorrect usage.`,
        answer: `**Optional<T>** is a box that makes "no value" explicit in the return type.

- **Use as a return type**: ~Optional<User> findById(id)~ with ~map / orElseGet / ifPresentOrElse~
- **Never** as a field, as a method parameter, or a bare ~get()~ (throws when empty)

==It replaces null-returning methods — absence is now visible in the signature.==`,
        answerHi: `**Optional<T>** ek dabba hai jo return type mein hi bata deta hai — "value ho bhi sakti hai, nahi bhi".

- **Return type ke roop mein**: ~Optional<User> findById(id)~ ke saath ~map / orElseGet / ifPresentOrElse~
- **Kabhi nahi** field, method parameter ya bina check ka ~get()~ (khali ho to throw)

==Ye null-return wale methods ki jagah hai — absence ab signature mein dikhta hai.==`,
        explanation: `### Think of a parcel, not a booby trap

A method returning ~null~ is a booby trap — you step on it (call a method) and *boom*, NullPointerException. An **Optional** is a clearly labelled parcel: you can see from outside that it might be empty, so you check before opening. ==Optional moves "might be absent" from a comment into the method signature.==

### Correct vs incorrect

| Use | Verdict |
|---|---|
| Return type (~findById~) | best use — Spring Data does exactly this |
| map / orElseGet / ifPresentOrElse | great — chain instead of if-checks |
| Field inside a class | wrong — plays badly with serialization |
| Method parameter | wrong — forces awkward call sites |
| Bare ~get()~ | wrong — throws NoSuchElementException if empty |

### Two details interviewers love

- ~orElse(x)~ **always** builds x, even when the value is present
- ~orElseGet(() -> x)~ builds x **only when needed** — use it for expensive fallbacks

> WARNING: ~optional.get()~ without a check is the new NullPointerException. If you
> write ~isPresent()~ then ~get()~, you are doing it the hard way — chain instead.`,
        explanationHi: `### Parcel socho, trap nahi

~null~ return karne wala method ek trap hai — tum uspe step karte ho (method call) aur *boom*, NullPointerException. **Optional** saaf-labelled parcel hai: bahar se hi dikh jaata hai ki khali ho sakta hai, isliye kholne se pehle check karoge. ==Optional "ho nahi bhi sakta" ko comment se nikaal ke signature mein laata hai.==

### Sahi vs galat

| Use | Verdict |
|---|---|
| Return type (~findById~) | best use — Spring Data yehi karta hai |
| map / orElseGet / ifPresentOrElse | great — if-check ki jagah chain |
| Class ke andar field | galat — serialization ke saath problematic |
| Method parameter | galat — call sites ajeeb ban jaate hain |
| Bina check ka ~get()~ | galat — khali ho to NoSuchElementException |

### Do details jo interviewer pasand karte hain

- ~orElse(x)~ x ko **hamesha** banata hai, value present ho tab bhi
- ~orElseGet(() -> x)~ x ko **sirf zaroorat pe** banata hai — mehenga fallback ho to yeh lo

> WARNING: Bina check ka ~optional.get()~ naya NullPointerException hai. Agar
> ~isPresent()~ + ~get()~ likh rahe ho to mushkil raasta le rahe ho — chain karo.`,
        diagram: `repo.findById(id)      Optional<User>
   │
   ▼  .map(User::getAddress)     Optional<Address>
   ▼  .map(Address::getCity)     Optional<String>
   ▼  .orElse("UNKNOWN")         String - always safe

 chain mein kahin bhi khali dabba?
 orElse / orElseGet sambhal lega - no NPE`,
        memoryHook: `Return type only. Never a field, never a parameter, never a bare get().`,
        hint: `Where does Spring Data already return Optionals?`,
        tags: `core-java, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample: '// Correct\nUser u = repo.findById(id)\n    .orElseGet(() -> loadFromCache(id));\nString city = repo.findById(id)\n    .map(User::getAddress)\n    .map(Address::getCity)\n    .orElse("UNKNOWN");\n// Wrong\nOptional<User> o;  // as field\nvoid m(Optional<String> p); // as param\noptional.get(); // without check',
      },
      {
        question: `Checked vs unchecked exceptions — when to use which in backend code?`,
        answer: `- **Checked** (extends Exception): compiler forces catch-or-declare — when the caller can *recover* (file missing, retry later)
- **Unchecked** (extends RuntimeException): no forcing — for bugs and **business rule breaks** (~BusinessException~ → 400 response)
- **Error** (OutOfMemoryError): JVM-level fatal — never catch

==Modern backend style: custom unchecked exceptions + @RestControllerAdvice.==`,
        answerHi: `- **Checked** (Exception ka child): compiler catch-or-declare force karta hai — jab caller *recover* kar sake
- **Unchecked** (RuntimeException): force nahi — bugs aur **business rules** ke liye (~BusinessException~ → 400 response)
- **Error** (OutOfMemoryError): JVM-level — kabhi catch mat karo

==Aaj ka backend style: custom unchecked exceptions + @RestControllerAdvice.==`,
        explanation: `### Think: registered post vs a pothole

- **Checked** exception = *registered post*. The courier (compiler) refuses to deliver unless you sign — you must catch or declare it
- **Unchecked** exception = *a pothole on the road*. Nobody warns you. It is there because someone made a mistake — fix the code, do not wrap everything in try-catch

==Rule of thumb: recoverable? checked. A bug or a broken business rule? unchecked.==

### The family tree

Throwable splits into **Error** (JVM-level, never catch) and **Exception**. Exception covers checked ones (IOException, SQLException) and RuntimeException (unchecked: NPE, IllegalStateException, your BusinessException).

### Which one in backend code?

| Situation | Choose |
|---|---|
| Caller can realistically recover (retry, fallback) | checked |
| Programming bug (NPE, illegal state) | unchecked |
| Business rule broken (insufficient balance) | unchecked custom → 400 response |
| The JVM is dying (OutOfMemoryError) | Error — never catch |

### Modern Spring style

- JDBC/JPA wrap checked SQL exceptions into Spring's unchecked **DataAccessException**
- App-level problems: custom unchecked exceptions handled by ~@RestControllerAdvice~
- Never use exceptions for normal control flow

> INTERVIEW: "Why did Spring make DataAccessException unchecked?" — so repository
> methods stay clean; you catch only where you can actually react.`,
        explanationHi: `### Registered post vs sadak ka gadha

- **Checked** exception = *registered post*. Courier (compiler) tabhi dega jab tum sign karoge — catch ya declare karna padega
- **Unchecked** exception = *sadak mein gadha*. Koi warning nahi. Kisi ki galti (bug) se aata hai — code theek karo, har jagah try-catch mat lagao

==Rule of thumb: recover ho sakta hai? checked. Bug ya business rule toota? unchecked.==

### Family tree

Throwable do mein banta hai: **Error** (JVM-level, kabhi catch nahi) aur **Exception**. Exception mein checked (IOException, SQLException) aur RuntimeException (unchecked: NPE, IllegalStateException, tumhara BusinessException) aate hain.

### Backend code mein kaunsa?

| Situation | Choose |
|---|---|
| Caller realistically recover kar sake (retry, fallback) | checked |
| Programming bug (NPE, illegal state) | unchecked |
| Business rule toota (balance kam hai) | unchecked custom → 400 |
| JVM mar raha hai (OutOfMemoryError) | Error — kabhi catch nahi |

### Modern Spring style

- JDBC/JPA checked SQL exceptions ko Spring ke unchecked **DataAccessException** mein wrap karte hain
- App-level problems: custom unchecked exceptions, handle ~@RestControllerAdvice~ se
- Exceptions ko normal control flow ke liye kabhi use mat karo

> INTERVIEW: "Spring ne DataAccessException unchecked kyun rakha?" — taaki
> repository methods saaf rahein; tum sirf wahan catch karo jahan react kar sakte ho.`,
        diagram: `Throwable
 ├── Error                  JVM-level, never catch
 │    └── OutOfMemoryError
 └── Exception
      ├── IOException             CHECKED
      │    (compiler: catch or declare)
      └── RuntimeException        UNCHECKED
           ├── NullPointerException   (bug)
           └── BusinessException      (your rules)`,
        memoryHook: `Checked = caller can fix it, compiler enforces. Unchecked = bug or business rule. Error = JVM funeral.`,
        hint: `Which one does the compiler force you to handle?`,
        tags: `core-java, exceptions`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What problem does try-with-resources solve? What interface is required?`,
        answer: `It **auto-closes** resources — no leaky ~finally~ blocks.

- Works with anything **AutoCloseable** (its single method: ~close()~)
- Closes in **reverse order**, even when an exception is thrown
- If the body *and* ~close()~ both throw, the second is kept as a **suppressed** exception

==Leaked DB connections drain the pool — this syntax makes leaks impossible.==`,
        answerHi: `Ye resources **auto-close** kar deta hai — leak-prone ~finally~ khatam.

- Koi bhi **AutoCloseable** chalega (uska single method: ~close()~)
- **Reverse order** mein close hote hain, exception aaye tab bhi
- Body *aur* ~close()~ dono throw karein to dusra exception **suppressed** ban ke saath chalta hai

==Leaked DB connections pool khaa jaate hain — ye syntax leak namumkin banata hai.==`,
        explanation: `### Think of a hotel key card

Whatever happens in the room — even if you break the TV (an exception!) — the door **auto-locks** the moment you step out. ==try-with-resources is that auto-lock for connections, streams and statements.==

### What it does

- Every resource declared in ~try (...)~ must implement **AutoCloseable** (one method: ~close()~)
- Java calls ~close()~ for you, in **reverse order** of declaration
- Resources close even when the body throws
- If the body *and* ~close()~ both throw, the second exception is kept as **suppressed**, not lost

### Before vs after

| Old way | try-with-resources |
|---|---|
| finally + null checks + nested closes | one clean block |
| leak if you forget finally | close is guaranteed |
| close() exception hides the body exception | suppressed keeps both |

### Backend reality

- Every ~Connection~, ~PreparedStatement~, ~ResultSet~ in good tutorials is wrapped this way
- Leaked connections are why pools "die" at 3am — HikariCP even has leak detection for this

> TIP: Since Java 9 you can pass an already-declared effectively-final variable
> into the try parentheses — no need to re-declare it.`,
        explanationHi: `### Hotel key card ki tarah socho

Room mein kuch bhi ho jaye — TV tod do (exception!) — bahar nikalte hi door **auto-lock** ho jaata hai. ==try-with-resources connections, streams aur statements ke liye wahi auto-lock hai.==

### Ye kya karta hai

- ~try (...)~ mein declared resource ko **AutoCloseable** hona chahiye (ek method: ~close()~)
- Java ~close()~ khud call karta hai, declaration ke **reverse order** mein
- Body throw kare tab bhi resources close hote hain
- Body *aur* ~close()~ dono throw karein to dusra exception **suppressed** ban jaata hai, kho nahi jaata

### Pehle vs ab

| Purana tarika | try-with-resources |
|---|---|
| finally + null checks + nested closes | ek saaf block |
| finally bhool gaye to leak | close guaranteed |
| close() ka exception body wale ko dabaata hai | suppressed dono rakhta hai |

### Backend reality

- Achhe tutorials mein har ~Connection~, ~PreparedStatement~, ~ResultSet~ isi mein wrapped hota hai
- Leaked connections wajah hain pools ke 3 baje "marne" ki — HikariCP ka leak detection isi liye hai

> TIP: Java 9 se pehle se declared effectively-final variable bhi try (...)
> mein pass kar sakte ho — dobara declare karne ki zaroorat nahi.`,
        diagram: `try (Connection c = ...;
     PreparedStatement ps = ...) {
     ... body ...          may even throw!
 }
   │
   ▼   close() called for you, REVERSE order:
 ps.close()    (declared last, closed FIRST)
 c.close()
   │
   ▼
 no leak - even if the body threw`,
        memoryHook: `Resources in try = guaranteed close. AutoCloseable is the ticket.`,
        hint: `Which single method does AutoCloseable declare?`,
        tags: `core-java, exceptions`,
        difficulty: `EASY`,
        codeExample: 'try (Connection c = dataSource.getConnection();\n     PreparedStatement ps = c.prepareStatement(SQL)) {\n  ps.setLong(1, id);\n  try (ResultSet rs = ps.executeQuery()) {\n    while (rs.next()) { /* ... */ }\n  }\n} // closed automatically, reverse order',
      },
      {
        question: `volatile vs synchronized — what does each guarantee?`,
        answer: `- **volatile** = *visibility only*: every thread sees the latest write, no instruction reordering — but **no atomicity**
- **synchronized** = visibility + **one thread at a time** (mutual exclusion)

==count++ is broken even with volatile — it is read-modify-write, three steps.==
Fix: ~AtomicInteger~, ~LongAdder~, or synchronized.`,
        answerHi: `- **volatile** = sirf *visibility*: har thread ko latest write dikhti hai, reordering nahi — par **atomicity nahi**
- **synchronized** = visibility + **ek waqt mein ek thread** (mutual exclusion)

==volatile ke saath bhi count++ toota hai — read-modify-write, teen step ka kaam.==
Fix: ~AtomicInteger~, ~LongAdder~, ya synchronized.`,
        explanation: `### Think: whiteboard vs meeting-room key

- **volatile** = the team *whiteboard*. The moment anyone updates it, everyone looking sees the fresh value. **Visibility** — but ten people trying to update the numbers at once still make a mess
- **synchronized** = the *meeting-room key*. Only one person inside at a time. Whatever they wrote is visible to the next person who enters

==volatile makes writes visible; synchronized additionally makes access one-at-a-time.==

### Why count++ breaks even with volatile

~count++~ is not one operation. It is read → add → write. Two threads can both read 5, both write 6 — one update vanishes. volatile makes the reads fresh, but the race stays.

### Side by side

| | volatile | synchronized |
|---|---|---|
| Visibility (fresh values) | yes | yes |
| Mutual exclusion | no | yes |
| Makes count++ safe | **no** | yes |
| Threads block each other | never | yes, they queue |
| Typical use | status flags, double-checked locking | counters, compound updates |

### What to actually use

- Flags like ~volatile boolean running~ → volatile is perfect
- Counters → ~AtomicInteger~ or ~LongAdder~
- Compound updates on shared state → synchronized or explicit locks

> INTERVIEW: The formal term behind both guarantees is the **happens-before**
> relationship — naming it instantly upgrades your answer.`,
        explanationHi: `### Whiteboard vs meeting-room key

- **volatile** = team ka *whiteboard*. Koi bhi update kare, sabko turant fresh value dikhti hai. **Visibility** — par das log saath mein numbers update karein to phir bhi gadbad
- **synchronized** = *meeting-room ki chaabi*. Ek waqt mein ek hi insaan andar. Jisne andar likha, agli baar aane wale ko dikhta hai

==volatile writes visible banata hai; synchronized uske upar one-at-a-time access bhi deta hai.==

### count++ volatile ke saath kyun toota hai

~count++~ ek operation nahi hai. Ye hai read → add → write. Dono threads 5 padh sakte hain, dono 6 likh sakte hain — ek update gayab. volatile reads fresh banata hai, par race waisi ki waisi rehti hai.

### Side by side

| | volatile | synchronized |
|---|---|---|
| Visibility (fresh values) | haan | haan |
| Mutual exclusion | nahi | haan |
| count++ safe banata hai | **nahi** | haan |
| Threads block | kabhi nahi | haan, queue lagti hai |
| Typical use | status flags, double-checked locking | counters, compound updates |

### Asli mein kya use karein

- Flags jaise ~volatile boolean running~ → volatile perfect hai
- Counters → ~AtomicInteger~ ya ~LongAdder~
- Shared state pe compound updates → synchronized ya explicit locks

> INTERVIEW: Dono guarantees ke peeche formal naam hai **happens-before**
> relationship — ye bolte hi answer upgrade ho jaata hai.`,
        diagram: `count++ is really THREE steps:

  Thread A          Thread B
    read 5
                  read 5      <- both saw 5!
    add 1
                  add 1
    write 6
                  write 6     <- one update LOST

 volatile  = everyone sees fresh values
             but this race still happens
 real fix  = synchronized / AtomicInteger`,
        memoryHook: `volatile = loudspeaker (everyone hears it). synchronized = one-at-a-time door.`,
        hint: `Is count++ atomic if count is volatile?`,
        tags: `core-java, concurrency, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `How does ConcurrentHashMap achieve thread safety without locking the whole map?`,
        answer: `It locks **per bucket**, never the whole map:

- Empty bin → **CAS** insert (compare-and-swap) — no lock at all
- Busy bin → a small ~synchronized~ block on that bin's **head node** only
- Reads never lock (volatile semantics)

So threads on different buckets never block each other.
==No null keys/values, and iterators are weakly consistent (fail-safe).==`,
        answerHi: `Ye **per bucket** lock karta hai, poora map kabhi nahi:

- Khali bin → **CAS** (compare-and-swap) se insert — lock hi nahi
- Bhara bin → us bin ke **head node** pe chhota ~synchronized~ block
- Reads kabhi lock nahi karte (volatile semantics)

Matlab alag buckets pe kaam karne wale threads ek doosre ko block nahi karte.
==Null keys/values nahi, iterators weakly consistent (fail-safe).==`,
        explanation: `### Think: one guard vs flat-wise locks

- ~Collections.synchronizedMap~ = *one guard at the main gate*. Only one person may enter the whole building at a time. Safe, but a queue forms instantly
- **ConcurrentHashMap** = *every flat has its own lock*. You lock only the flat (bin) you are working in. People in other flats never even notice you

==Lock the bucket, not the map.==

### How Java 8+ actually does it

- Empty bin? Insert with **CAS** — a hardware-level "set only if still empty" — zero locking
- Bin occupied? A small ~synchronized~ block on that bin's **head node** only
- Reads (~get~) never lock — volatile fields mean reads always see fresh values
- No ~null~ keys or values: under concurrency, "key absent" and "mapped to null" would be indistinguishable

### CHM vs synchronizedMap

| | synchronizedMap | ConcurrentHashMap |
|---|---|---|
| Locking | whole map, every operation | per-bin (+ CAS) |
| Reads during writes | blocked | mostly non-blocking |
| Iteration | fail-fast, needs manual sync | weakly consistent, safe |
| null key/value | allowed | not allowed |

> INTERVIEW: "Why no nulls?" — with two threads, a ~get(k)~ returning null is
> ambiguous: is the key absent, or did another thread just put null? CHM refuses
> the risk.`,
        explanationHi: `### Ek guard vs flat-wise locks

- ~Collections.synchronizedMap~ = *main gate pe ek guard*. Ek waqt mein ek hi insaan poore building mein. Safe, par turant queue lag jaati hai
- **ConcurrentHashMap** = *har flat ka apna lock*. Tum sirf apni flat (bin) lock karte ho. Baaki flats walon ko farak hi nahi padta

==Bucket lock karo, map nahi.==

### Java 8+ asal mein kya karta hai

- Bin khali? **CAS** se insert — hardware-level "khali hai tabhi daalo" — zero locking
- Bin bhara? Us bin ke **head node** pe chhota ~synchronized~ block
- Reads (~get~) kabhi lock nahi — volatile fields, isliye hamesha fresh dikhta hai
- ~null~ key ya value allowed nahi: concurrency mein "key hai hi nahi" aur "null mapped hai" alag karna mushkil ho jaata hai

### CHM vs synchronizedMap

| | synchronizedMap | ConcurrentHashMap |
|---|---|---|
| Locking | poora map, har operation | per-bin (+ CAS) |
| Reads during writes | block | mostly non-blocking |
| Iteration | fail-fast, manual sync chahiye | weakly consistent, safe |
| null key/value | allowed | allowed nahi |

> INTERVIEW: "Null kyun nahi?" — do threads ke saath ~get(k)~ ka null do matlab ho
> sakta hai: key hai hi nahi, ya kisi ne abhi null daala? CHM ye risk hi nahi leta.`,
        diagram: `Collections.synchronizedMap:
  ONE lock -> [ entire map ]      one at a time

ConcurrentHashMap (Java 8+):
  [bin0]  [bin1]  [bin2]  [bin3]
     |       ^        |
     |       |        +-- Thread B: sync on bin3 head
     +---------------- Thread A: works on bin0

  empty bin?  CAS insert (no lock at all)
  reads?      no locking (volatile)`,
        memoryHook: `Lock the bucket, not the map. CAS for empty slots. No nulls allowed.`,
        hint: `What is locked — the whole table or a single bin?`,
        tags: `core-java, concurrency, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `Which Java 17+ features does Spring Boot 3 code actually use? (records, sealed, switch expressions, text blocks)`,
        answer: `Boot 3 requires Java 17, so use these freely:

- **record** — 1-line immutable DTO (constructor, accessors, equals, hashCode, toString auto-generated)
- **sealed** — closed hierarchies for strategy/result types
- **switch expressions** with pattern matching — no break bugs
- **text blocks** — readable SQL/JSON; plus ~var~ for locals

==R-S-S-T: Record, Sealed, Switch, Text block — the Java 17 starter pack.==`,
        answerHi: `Boot 3 ko Java 17 chahiye, to ye free mein unlocked hain:

- **record** — 1 line ka immutable DTO (constructor, accessors, equals, hashCode, toString sab auto)
- **sealed** — closed hierarchies, strategy/result types ke liye
- **switch expressions** + pattern matching — break bhoolne ka khatra khatam
- **text blocks** — SQL/JSON saaf padhe jaate hain; saath mein ~var~ bhi

==R-S-S-T: Record, Sealed, Switch, Text block — Java 17 starter pack.==`,
        explanation: `### Think of a phone upgrade

Spring Boot 3 requires Java 17. That is like getting the new phone — the new camera features are unlocked whether you use them or not. Learn four and you cover most modern Boot code. ==R-S-S-T: Record, Sealed, Switch, Text block — the starter pack.==

### The starter pack

| Feature | Replaces | Where you use it |
|---|---|---|
| record | 40-line DTO boilerplate | DTOs, event payloads, JPA projections |
| sealed interface | loose open hierarchies | strategy / result types (all cases known) |
| switch expression | brittle if-else + break | pattern-matched handling |
| text block | string + string + string mess | SQL / JSON strings in tests |

Plus ~var~ for local variables — less typing, same types.

### Two records gotchas

- Records are **shallow-immutable**: a record holding a ~List~ can still have that list mutated — copy defensively if needed
- Jackson supports records as JSON DTOs, and they shine as JPA projections too

> INTERVIEW: "What can a record NOT do?" — extend a class, or have non-final
> fields. It is a data carrier, not a bean.`,
        explanationHi: `### Phone upgrade ki tarah socho

Spring Boot 3 ko Java 17 chahiye. Naya phone mil gaya — naye features unlocked hain, use karo ya na karo. Chaar seekh lo, modern Boot code ka zyada tar hissa cover ho jaata hai. ==R-S-S-T: Record, Sealed, Switch, Text block — starter pack.==

### Starter pack

| Feature | Replace karta hai | Kahan use hota hai |
|---|---|---|
| record | 40-line DTO boilerplate | DTOs, event payloads, JPA projections |
| sealed interface | khuli hierarchies | strategy / result types (saare cases pata) |
| switch expression | tod-phod if-else + break | pattern-matched handling |
| text block | string + string + string ka jungle | tests mein SQL / JSON |

Saath mein ~var~ local variables ke liye — kam typing, same types.

### Record ke do gotchas

- Records **shallow-immutable** hain: record ke andar ~List~ ho to wo list badal sakti hai — zaroorat ho to defensive copy karo
- Jackson records ko JSON DTO ki tarah support karta hai, JPA projections mein bhi chamakte hain

> INTERVIEW: "Record kya NAHI kar sakta?" — kisi class ko extend nahi kar sakta,
> non-final fields nahi ho sakte. Ye data carrier hai, bean nahi.`,
        diagram: `Before Java 17 - one DTO = about 40 lines:

  class OrderDto {
    private Long id; ...
    constructor, getters,
    equals, hashCode, toString ...
  }

Java 17:

  public record OrderDto(Long id, ...) {}

  1 line. ctor + accessors + equals
  + hashCode + toString: all generated.`,
        memoryHook: `R-S-S-T: Record, Sealed, Switch, Text block — the Java 17 starter pack.`,
        hint: `What one-line declaration replaces a 40-line DTO class?`,
        tags: `core-java, java17`,
        difficulty: `MEDIUM`,
        codeExample: 'public record OrderDto(Long id, String status, BigDecimal total) {}\n\nsealed interface PayResult permits Ok, Failed {}\nrecord Ok(String txId) implements PayResult {}\nrecord Failed(String reason) implements PayResult {}\n\nString msg = switch (result) {\n  case Ok r -> "paid: " + r.txId();\n  case Failed f -> "failed: " + f.reason();\n};\nString sql = """\n    select id, name from users\n    where status = :s""";',
      },
      {
        question: `How do you create a truly immutable class in Java?`,
        answer: `- **final class** + **private final fields** + no setters
- Mutable fields (List, Date, arrays) → **defensive copy** in and out (~List.copyOf~)
- Or simply use a **record** with immutable field types

==The classic bug: holding the caller's List directly — your "immutable" object can still be edited through that reference.==`,
        answerHi: `- **final class** + **private final fields** + setters nahi
- Mutable fields (List, Date, arrays) → andar-bahar **defensive copy** (~List.copyOf~)
- Ya seedha **record** use karo — immutable field types ke saath

==Classic bug: caller ki List seedha rakh li — "immutable" object us reference se badla ja sakta hai.==`,
        explanation: `### Think of a laminated card

Once laminated, the card never changes — anyone can photocopy it, share it, pin it to a notice board. ==An immutable object is that laminated card: safe to share between threads, safe as a HashMap key, safe to cache.==

### The recipe

1. Class is **final** — no subclass can sneak in and change behaviour
2. All fields **private final** — set exactly once, in the constructor
3. **No setters** — nothing can edit it after birth
4. Mutable fields (List, Date, arrays) → **defensive copy** in, copy out
5. Lazy option: just use a **record** whose fields are all immutable types

### The classic trap

- You store the caller's ~List~ directly inside your "immutable" object
- The caller keeps a reference and mutates it later — your object silently changes
- Fix: ~this.items = List.copyOf(items)~ in the constructor

| Rule | Protects against |
|---|---|
| final class | subclass overriding your methods |
| final fields | reassignment |
| copy in / copy out | mutation through leaked references |

> INTERVIEW: "Why does immutability matter in backend code?" — immutable objects
> are inherently thread-safe (no locks), cacheable, and reliable map keys. That is
> exactly why records exist.`,
        explanationHi: `### Laminated card ki tarah socho

Laminate ho gaya to card kabhi nahi badlega — koi bhi photocopy kare, share kare, notice board pe lagaye. ==Immutable object wahi laminated card hai: threads ke beech share karna safe, HashMap key banana safe, cache karna safe.==

### Recipe

1. Class **final** ho — koi subclass chupke se behaviour na badle
2. Saare fields **private final** — constructor mein ek hi baar set
3. **Setters nahi** — birth ke baad koi edit nahi
4. Mutable fields (List, Date, arrays) → **defensive copy** in, copy out
5. Aasaan raasta: **record** lo jiske saare fields immutable types hon

### Classic trap

- Tum "immutable" object mein caller ki ~List~ seedha rakh dete ho
- Caller apna reference badalta rehta hai — tumhara object chupchaap badal jaata hai
- Fix: constructor mein ~this.items = List.copyOf(items)~

| Rule | Kis se bachaata hai |
|---|---|
| final class | subclass ke overrides |
| final fields | reassignment |
| copy in / copy out | leaked references se mutation |

> INTERVIEW: "Backend mein immutability kyun matter karti hai?" — immutable
> objects inherently thread-safe (no locks), cacheable, aur reliable map keys. Isi
> liye records exist karte hain.`,
        diagram: `The immutable checklist:

  final class      -> no sneaky subclass
  private final    -> set once, in ctor
  no setters       -> nothing can edit
  mutable field?   -> COPY IN, COPY OUT

  caller's List ──copy──> List.copyOf ──> field
       │                                     │
  keeps changing                    frozen forever`,
        memoryHook: `Final class, final fields, copy in, copy out. Nothing leaks.`,
        hint: `What must you do when an immutable object holds a List?`,
        tags: `core-java, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample: 'public final class Order {\n  private final long id;\n  private final List<String> items;\n  public Order(long id, List<String> items) {\n    this.id = id;\n    this.items = List.copyOf(items); // defensive copy\n  }\n  public List<String> getItems() { return items; } // unmodifiable already\n}',
      },
      {
        question: `What are fail-fast and fail-safe iterators?`,
        answer: `- **Fail-fast** (ArrayList, HashMap): the iterator checks ~modCount~; if the collection changed behind its back → **ConcurrentModificationException**
- **Fail-safe** (ConcurrentHashMap, CopyOnWriteArrayList): iterates over a snapshot or live copy → never throws CME, but may miss the latest changes

==Classic bug: list.remove inside a for-each. Fix: removeIf or iterator.remove().==`,
        answerHi: `- **Fail-fast** (ArrayList, HashMap): iterator ~modCount~ check karta hai; collection ne peeche se change kiya → **ConcurrentModificationException**
- **Fail-safe** (ConcurrentHashMap, CopyOnWriteArrayList): snapshot ya copy pe iterate → CME kabhi nahi, par latest changes miss ho sakte hain

==Classic bug: for-each ke andar list.remove. Fix: removeIf ya iterator.remove().==`,
        explanation: `### Think: the guard vs the old photograph

- **Fail-fast** iterator = a *strict security guard*. The moment you rearrange the shop's shelves behind his back, he shouts — **ConcurrentModificationException**
- **Fail-safe** iterator = *working from an old photograph* of the shop (a snapshot or a copy). Nobody shouts, but you might be looking at yesterday's layout

### How fail-fast detects it

- Every collection keeps a **modCount** — a change counter
- The iterator remembers the count it was born with
- A direct change → counts mismatch → CME on the next ~next()~

### Side by side

| | Fail-fast | Fail-safe |
|---|---|---|
| Collections | ArrayList, HashMap | ConcurrentHashMap, CopyOnWriteArrayList |
| Detects change | yes, throws CME | no, iterates a copy |
| Cost | free | copy / memory |
| Sees latest data | yes (until it throws) | maybe not |

### The bug everyone has written

~~~
for (String s : list)
  if (s.startsWith("x")) list.remove(s);  // CME!
~~~

==Never remove from a collection while for-eaching over it — that is what removeIf is for.==

> WARNING: CME detection is *best-effort*, not guaranteed. Code that "works by
> luck" is still broken — fix it, do not ignore it.`,
        explanationHi: `### Guard vs purani photo

- **Fail-fast** iterator = *sakht security guard*. Tumne peeche se shop ki shelves badli, guard turant chillata hai — **ConcurrentModificationException**
- **Fail-safe** iterator = shop ki *purani photo* se kaam (snapshot ya copy). Koi nahi chillata, par ho sakta hai kal ka layout dekh rahe ho

### Fail-fast pakadta kaise hai

- Har collection ek **modCount** rakhti hai — change counter
- Iterator apne birth ka count yaad rakhta hai
- Direct change → count mismatch → agle ~next()~ pe CME

### Side by side

| | Fail-fast | Fail-safe |
|---|---|---|
| Collections | ArrayList, HashMap | ConcurrentHashMap, CopyOnWriteArrayList |
| Change detect | haan, CME throw karta hai | nahi, copy pe chalta hai |
| Cost | free | copy / memory |
| Latest data dikhta hai | haan (jab tak throw na ho) | shayad nahi |

### Wo bug jo sab likh chuke hain

~~~
for (String s : list)
  if (s.startsWith("x")) list.remove(s);  // CME!
~~~

==Jis collection pe for-each chal raha hai usme se remove mat karo — isi liye removeIf hai.==

> WARNING: CME detection *best-effort* hai, guarantee nahi. "Luck se chal raha hai"
> wala code phir bhi toota hua hai — fix karo, ignore nahi.`,
        diagram: `for (String s : list) {    iterator remembers
  list.remove(s);          its birth modCount
}
        │
        ▼
 expected modCount != actual modCount
        │
        ▼
 ConcurrentModificationException
 (fail-fast: shouts at once)

 fix: list.removeIf(...) or iterator.remove()`,
        memoryHook: `Fail-fast = complains loudly. Fail-safe = works on an old photo.`,
        hint: `Which exception does a for-each loop throw when you remove items mid-loop?`,
        tags: `core-java, collections`,
        difficulty: `MEDIUM`,
        codeExample: '// Broken - CME\nfor (String s : list) if (s.startsWith("x")) list.remove(s);\n// Fixed\nlist.removeIf(s -> s.startsWith("x"));\n// or\nIterator<String> it = list.iterator();\nwhile (it.hasNext()) { if (it.next().startsWith("x")) it.remove(); }',
      },
      {
        question: `What is the functional interface behind a lambda, and what are the four core built-in ones?`,
        answer: `A **lambda** is an instance of a *functional interface* — an interface with exactly **one abstract method** (~@FunctionalInterface~ checks this).

- **Supplier** — nothing in, T out (factory)
- **Consumer** — T in, nothing out (eats it)
- **Function<T,R>** — T in, R out (transforms)
- **Predicate** — T in, boolean out (yes/no)

Streams run on these: ~filter~ takes a Predicate, ~map~ a Function.`,
        answerHi: `**Lambda** ek *functional interface* ka instance hai — interface jisme **exactly ek abstract method** ho (~@FunctionalInterface~ ye check karta hai).

- **Supplier** — kuch nahi leta, T deta hai (factory)
- **Consumer** — T leta hai, kuch nahi deta (khaa jaata hai)
- **Function<T,R>** — T leta hai, R deta hai (transform)
- **Predicate** — T leta hai, boolean deta hai (haan/na)

Streams inhi pe chalte hain: ~filter~ = Predicate, ~map~ = Function.`,
        explanation: `### Think: one socket, one plug

A **functional interface** has exactly **one abstract method** — one socket. A **lambda** is the appliance you plug into it: ~u -> u.isActive()~ is a Predicate instance. A **method reference** (~User::getName~) is just a pre-built appliance. ==A lambda is not magic — it is an instance of a functional interface.==

### The core four

| Interface | Takes | Returns | Think of it as |
|---|---|---|---|
| Supplier<T> | nothing | T | a factory |
| Consumer<T> | T | nothing | an eater |
| Function<T,R> | T | R | a transformer |
| Predicate<T> | T | boolean | a yes/no question |

~@FunctionalInterface~ is just the annotation that *checks* the one-method rule at compile time (default and static methods are fine — they have bodies).

### Streams run on these

- ~filter~ takes a **Predicate**
- ~map~ takes a **Function**
- ~forEach~ takes a **Consumer**
- ~generate~ takes a **Supplier**

Primitive variants (~IntPredicate~, ~ToLongFunction~) exist to avoid boxing.

> TIP: When you see a lambda in stream code, ask "which of the four is this?"
> Recognizing them makes stream chains read like plain English.`,
        explanationHi: `### Ek socket, ek plug

**Functional interface** mein **exactly ek abstract method** hota hai — ek socket. **Lambda** wo appliance hai jo usme plug hota hai: ~u -> u.isActive()~ ek Predicate instance hai. **Method reference** (~User::getName~) pehle se bana hua appliance hai. ==Lambda jadoo nahi hai — wo functional interface ka instance hai.==

### Core four

| Interface | Leta hai | Deta hai | Samjho ise |
|---|---|---|---|
| Supplier<T> | kuch nahi | T | factory |
| Consumer<T> | T | kuch nahi | khaane wala |
| Function<T,R> | T | R | transformer |
| Predicate<T> | T | boolean | haan/na sawaal |

~@FunctionalInterface~ sirf ek annotation hai jo compile time pe one-method rule *check* karta hai (default aur static methods allowed — unke bodies hain).

### Streams inhi pe chalte hain

- ~filter~ leta hai **Predicate**
- ~map~ leta hai **Function**
- ~forEach~ leta hai **Consumer**
- ~generate~ leta hai **Supplier**

Boxing bachaane ke liye primitive variants bhi hain (~IntPredicate~, ~ToLongFunction~).

> TIP: Stream code mein lambda dikhe to poocho "chaaron mein se kaun hai?"
> Pehchan lo, stream chains English jaisi padhne lagti hain.`,
        diagram: `filter(?)   <- Predicate   T -> boolean
map(?)      <- Function    T -> R
forEach(?)  <- Consumer    T -> void
generate(?) <- Supplier    () -> T

functional interface = exactly ONE abstract method
lambda = the appliance you plug into that socket`,
        memoryHook: `SPCP: Supplier = supply, Predicate = question, Consumer = eat, Function = transform.`,
        hint: `Which annotation guarantees "exactly one abstract method"?`,
        tags: `core-java, streams`,
        difficulty: `EASY`,
        codeExample: 'Supplier<List<String>> maker = ArrayList::new;\nConsumer<String> printer = System.out::println;\nFunction<String, Integer> len = String::length;\nPredicate<String> empty = String::isEmpty;',
      },
      {
        question: `What happens in the JVM when you call a method — how does JIT compilation affect performance?`,
        answer: `- Bytecode is **interpreted** first — runs anywhere, but slowly
- "Hot" methods get **JIT-compiled to native machine code**, then optimized (inlining, loop unrolling, escape analysis)
- ==That is why the 100th call is faster than the 1st — and why microbenchmarks need warmup (JMH)==
- Serverless twist: cold start hurts, so GraalVM AOT trades peak speed for instant startup`,
        answerHi: `- Bytecode pehle **interpret** hota hai — kahin bhi chalta hai, par dheere
- "Hot" methods **JIT se native machine code** ban jaate hain + optimize (inlining, loop unrolling, escape analysis)
- ==Isliye 100th call pehli call se fast hai — aur microbenchmarks ko warmup + JMH chahiye==
- Serverless twist: cold start dukhta hai, GraalVM AOT peak speed ke badle instant startup deta hai`,
        explanation: `### Think: the new cook vs the expert cook

- **Interpreter** = the *new cook*: reads the recipe (bytecode) line by line. Starts instantly, but slow
- **JIT compiler** = the cook who has made the same dish 10,000 times: the recipe is now *muscle memory* (native machine code)

==The JVM starts slow and gets faster: hot code gets compiled, cold code stays interpreted.==

### How a method earns native speed

1. Your ~.java~ compiles to bytecode (~.class~) — platform-independent
2. The JVM starts and **interprets** bytecode — instant start, no compile wait
3. A profiler counts executions; a "hot" method crosses a threshold
4. **JIT compiles it to native code** with optimizations: inlining, loop unrolling, escape analysis (stack allocation, lock elision)
5. All later calls run at machine speed

| | Interpreter | JIT-compiled |
|---|---|---|
| Starts | instantly | after a warmup count |
| Runs at | bytecode-reading speed | native machine speed |
| Good for | rare / cold code | hot loops and methods |

### Why this matters at work

- Services genuinely get faster a few minutes after traffic starts — that is JIT warming up
- Microbenchmarks lie without warmup — that is why we use **JMH**
- Serverless cold starts hurt — **GraalVM native image** (AOT) trades peak throughput for instant startup, and Boot 3 supports it natively

> INTERVIEW: "Why is the 100th call faster than the 1st?" — early calls are
> interpreted, and the JIT optimizes from *observed behaviour* — like inlining the
> one implementation that actually runs.`,
        explanationHi: `### Naya cook vs expert cook

- **Interpreter** = *naya cook*: recipe (bytecode) line by line padhta hai. Turant shuru, par dheere
- **JIT compiler** = wo cook jisne wahi dish 10,000 baar banayi hai: recipe ab *muscle memory* hai (native machine code)

==JVM dheere shuru hoti hai aur tez hoti jaati hai: hot code compile hota hai, thanda code interpreted rehta hai.==

### Method native speed kaise kamaata hai

1. Tumhara ~.java~ bytecode (~.class~) banta hai — platform-independent
2. JVM start hoti hai aur bytecode **interpret** karti hai — instant start, compile ka wait nahi
3. Profiler executions ginta hai; koi method "hot" ho ke threshold cross karta hai
4. **JIT use native code mein compile** karta hai, optimizations ke saath: inlining, loop unrolling, escape analysis (stack allocation, lock elision)
5. Uske baad ki calls machine speed pe chalti hain

| | Interpreter | JIT-compiled |
|---|---|---|
| Start | turant | warmup ke baad |
| Speed | dheemi (bytecode padhna) | native machine speed |
| Kiske liye | rare / thanda code | hot loops aur methods |

### Kaam mein kyun matter karta hai

- Traffic shuru hone ke kuch minute baad services sach mein fast ho jaati hain — JIT warm ho raha hai
- Warmup ke bina microbenchmarks jhooth bolte hain — isliye **JMH** use karte hain
- Serverless cold start dukhta hai — **GraalVM native image** (AOT) peak throughput ke badle instant startup deta hai, Boot 3 ise natively support karta hai

> INTERVIEW: "100th call 1st se fast kyun?" — shuruaati calls interpreted hain, aur
> JIT *dekhe hue behaviour* se optimize karta hai — jaise jo implementation
> actually chal raha hai wahi inline karna.`,
        diagram: `Order.java ──javac──> Order.class (bytecode)
                          │
                          ▼
      JVM starts: INTERPRET each instruction
                          │
      profiler: "this method runs a LOT" (hot!)
                          │
                          ▼
      JIT compiles it to native machine code
      (+ inlining, loop unrolling, lock elision)
                          │
                          ▼
      later calls run at machine speed`,
        memoryHook: `Interpreter warms up, JIT sprints. Hot code gets compiled, cold code stays interpreted.`,
        hint: `Why is the 100th call to a method faster than the first?`,
        tags: `core-java, jvm`,
        difficulty: `HARD`,
      },
      {
        question: `How does garbage collection work at a high level? What is generational hypothesis?`,
        answer: `- **Generational hypothesis**: most objects die young → the heap is split by age
- **Young gen** (Eden + 2 survivors): fast, frequent **minor GC** using copying
- Survivors get **promoted** to **old gen**, cleaned by rarer **major GC**
- Collectors: **G1** (default, region-based, pause targets), **ZGC/Shenandoah** (sub-ms pauses), Serial/Parallel (simple)

==Backend symptom: GC pauses show up as latency spikes — check GC logs.==`,
        answerHi: `- **Generational hypothesis**: zyada tar objects jawan marte hain → heap umar se bati hai
- **Young gen** (Eden + 2 survivors): tez, frequent **minor GC** (copying)
- Bachne wale **old gen** mein **promote** hote hain, wahan rare **major GC**
- Collectors: **G1** (default, region-based, pause targets), **ZGC/Shenandoah** (sub-ms pause), Serial/Parallel (simple)

==Backend symptom: GC pauses latency spikes ban ke dikhte hain — GC logs dekho.==`,
        explanation: `### Think of your study table

Most papers on your table today are junk — in the bin by tonight. A few (certificates, marksheets) go into the **file cabinet** and stay for years. ==The JVM bets on the same pattern: most objects die young. That bet is the generational hypothesis.==

### The heap, by age

- **Young generation** — Eden (where every new object is born) + two Survivor spaces
- **Minor GC** runs here: fast, frequent, copies survivors between the two survivor spaces
- Objects that survive a few minor GCs get **promoted** to the old generation
- **Major GC** cleans old gen — rarer, with bigger pauses

### The collectors, one glance

| Collector | Style | Good for |
|---|---|---|
| Serial | single-threaded | tiny apps |
| Parallel | throughput | batch jobs |
| **G1** (default) | region-based, pause targets | most services |
| ZGC / Shenandoah | concurrent, sub-ms pauses | huge heaps, low latency |

### Backend symptom kit

- Regular latency spikes? Suspect GC pauses — check ~-Xlog:gc~ or ~jstat -gcutil~
- ~OutOfMemoryError: Java heap space~? Bigger heap, or a leak — take a heap dump (~jmap~ or ~-XX:+HeapDumpOnOutOfMemoryError~) and open it in Eclipse MAT

> INTERVIEW: "Why two survivor spaces?" — copying collection: live objects bounce
> between S0 and S1, the dead ones are simply left behind. No tombstones needed.`,
        explanationHi: `### Study table ki tarah socho

Aaj table pe zyada tar kachra hai — raat tak bin mein. Kuch cheezein (certificates, marksheets) **file cabinet** mein jaati hain aur saalon tak rehti hain. ==JVM ka bhi yahi pakad hai: zyada tar objects jawan marte hain. Yahi generational hypothesis hai.==

### Heap, umar ke hisaab se

- **Young generation** — Eden (har naya object yahan paida hota hai) + do Survivor spaces
- **Minor GC** yahan chalta hai: fast, frequent, survivors dono survivor spaces ke beech copy hote hain
- Kai minor GC bach jaane wale objects **old generation** mein **promote** ho jaate hain
- **Major GC** old gen saaf karta hai — rare, bade pauses

### Collectors, ek nazar mein

| Collector | Style | Kiske liye |
|---|---|---|
| Serial | single-threaded | chhote apps |
| Parallel | throughput | batch jobs |
| **G1** (default) | region-based, pause targets | zyada tar services |
| ZGC / Shenandoah | concurrent, sub-ms pauses | bade heaps, low latency |

### Backend symptom kit

- Regular latency spikes? GC pauses ka shak — ~-Xlog:gc~ ya ~jstat -gcutil~ dekho
- ~OutOfMemoryError: Java heap space~? Heap badhao, ya leak hai — heap dump lo (~jmap~ ya ~-XX:+HeapDumpOnOutOfMemoryError~) aur Eclipse MAT mein kholo

> INTERVIEW: "Do survivor spaces kyun?" — copying collection: zinda objects S0
> aur S1 ke beech bounce hote hain, mare hue peeche chhod diye jaate hain.`,
        diagram: `                 THE HEAP
 ┌─────────── young ────────────┐ ┌──── old ────┐
 │ [Eden] -> [Survivor S0|S1]   │ │  tenured    │
 │ objects born here            │ │  long-lived │
 │ minor GC: fast + frequent    │ │  major GC   │
 └──────────────────────────────┘ └─────────────┘
   survive a few minor GCs -> promoted

 rule of thumb: most objects die young`,
        memoryHook: `Most objects die young. Eden → Survivor → Old. G1 = default janitor.`,
        hint: `Where do new objects get allocated first?`,
        tags: `core-java, jvm`,
        difficulty: `HARD`,
      },
      {
        question: `How do you expose a REST API list without N+1 issues — what Java-side collection choice helps, and when do you use Set vs List in entities?`,
        answer: `- The collection *type* is not the real fix — the **fetch strategy** is
- Keep @OneToMany **LAZY** by default; use ~join fetch~ / ~@EntityGraph~ only where children are needed; **page at the query level**
- In entities: **List** when order matters, **Set** when uniqueness matters
- ==Avoid unbounded entity collections — query big child sets with pagination instead of navigating.==`,
        answerHi: `- Collection ka *type* asli fix nahi hai — **fetch strategy** asli fix hai
- @OneToMany default **LAZY** rakho; jahan children chahiye wahan ~join fetch~ / ~@EntityGraph~; query level pe **pagination**
- Entities mein: order matter kare to **List**, uniqueness chahiye to **Set**
- ==Unbounded entity collections se bacho — bade child sets ko paginate karke query karo, navigate mat karo.==`,
        explanation: `### Think of ordering chai for the team

- **N+1**: the intern asks each of the 100 people separately "what will you have?" — 101 conversations (1 query for orders + 100 lazy queries for items)
- **join fetch**: one group order form — a single round trip, everything arrives together

==The fix is the fetch strategy, not the collection type.==

### The three real rules

1. Keep @OneToMany **LAZY** by default — children load only when asked
2. For endpoints that need children: ~join fetch~ or ~@EntityGraph~ — one query
3. Big child sets (thousands of rows)? Do not navigate the collection — query the children directly **with pagination**

### List vs Set inside entities

| | List | Set |
|---|---|---|
| Order matters | yes | no |
| Duplicates | possible (bag semantics) | impossible |
| join fetch results | parents can duplicate | Set dedups cleanly |
| Use when | ordered children (by date, etc.) | uniqueness matters |

### Why this question gets asked

It mixes Java collections with JPA behaviour. Interviewers check that you *apply* collection knowledge, not recite it. Loading 50,000 rows into an entity's List is a memory bomb — query instead.

> WARNING: A bag (~List~ without ~@OrderColumn~) can be inefficient on some lazy
> loads and breaks with ~addAll~ on detached entities — Set avoids those quirks.`,
        explanationHi: `### Team ke liye chai order karne ki tarah

- **N+1**: intern 100 logo ko alag-alag poochta hai "kya loge?" — 101 baatein (orders ke 1 query + items ke 100 lazy queries)
- **join fetch**: ek group order form — ek hi round trip, sab saath aata hai

==Asli fix fetch strategy hai, collection type nahi.==

### Teen asli rules

1. @OneToMany default **LAZY** rakho — children sirf maangne pe aayein
2. Jis endpoint ko children chahiye: ~join fetch~ ya ~@EntityGraph~ — ek query
3. Bade child sets (hazaaron rows)? Collection navigate mat karo — children ko directly **pagination** ke saath query karo

### Entities ke andar List vs Set

| | List | Set |
|---|---|---|
| Order matter karta hai | haan | nahi |
| Duplicates | possible (bag semantics) | impossible |
| join fetch results | parents duplicate ho sakte hain | Set saaf dedup karta hai |
| Kab | ordered children (date waghera) | uniqueness chahiye |

### Ye question kyun poocha jaata hai

Ye Java collections ko JPA behaviour se milaata hai. Interviewer check karta hai ki tum collection knowledge *apply* karte ho, ratte nahi. 50,000 rows entity ki List mein load karna memory bomb hai — query karo.

> WARNING: Bag (~List~ bina ~@OrderColumn~) kuch lazy loads mein inefficient ho
> sakta hai aur ~addAll~ pe detached entities ke saath toot sakta hai — Set in
> quirks se bachaata hai.`,
        diagram: `N+1 problem:

 GET /orders
   select * from orders      (1 query, 100 rows)
   │  lazy load fires PER order:
   ├─ select * from items where order_id=1
   ├─ select * from items where order_id=2
   └─ ... x100               (100 more queries!)

Fix - one round trip:

   select o.*, i.* from orders o
   join fetch o.items        (1 query, everything)`,
        memoryHook: `Entity collections = lazy and bounded. Big data = query, do not navigate.`,
        hint: `What happens to memory when an entity loads 50,000 child rows into a List?`,
        tags: `core-java, collections, jpa`,
        difficulty: `HARD`,
      },
    ],
  },
]
