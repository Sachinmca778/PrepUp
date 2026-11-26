# PrepUp Content Rewrite Spec (READ COMPLETELY BEFORE WRITING)

You are rewriting interview-prep content for **PrepUp**, a learning app used by an early-career
Java backend developer. English is NOT their first language. They told us the current solutions
feel like boring walls of text — "padhne ka mann nahi karta" (don't feel like reading).
Your job: make every solution so clear, friendly and well-formatted that reading it feels easy.

---

## 1. THE GOLDEN RULES OF LANGUAGE

1. **Short sentences.** Max ~15 words per sentence. If a sentence feels long, split it.
2. **Explain jargon the FIRST time it appears.** Example: "Dependency Injection (Spring creates
   and hands you the objects — you never write `new Service()` yourself)".
3. **Analogy first, tech second.** Daily-life comparisons (kitchen, WhatsApp, lockers, traffic,
   sock matching, school bags) BEFORE the technical wording.
4. **Talk TO the reader.** "Think of it like...", "Here is the trick...", "Careful — this is
   where most people slip".
5. **Every paragraph max 3 lines.** Prefer bullets over prose. Walls of text are FORBIDDEN.
6. **Bold** key terms as they appear. Use ==highlight== for THE one key insight per section
   (1-3 per question, not more).
7. Numbers in dry runs MUST be correct. Trace the actual code on a small input before writing
   a dry run. Double-check every arithmetic step.

## 2. FILE FORMAT RULES (TypeScript) — CRITICAL

The target file is a TypeScript module exporting `SeedTopic[]` (see the source file for the
exact shape). Breaking these rules breaks the build:

1. **All prose fields** (`question`, `answer`, `answerHi`, `explanation`, `explanationHi`,
   `diagram`, `memoryHook`, `hint`) **must use template literals** — backtick strings with REAL
   newlines inside:

   ```ts
   explanation: `### Problem in one line

   Pick **two numbers** whose sum is ~target~.`,
   ```

2. Inside a template literal:
   - Apostrophes `'` and quotes `"` are fine as-is (NO escaping).
   - **A raw backtick ` is FORBIDDEN.** Use `~code~` syntax instead (see Section 3).
   - **The sequence `${` is FORBIDDEN** in prose.
   - A literal backslash must be written `\\` (rare — e.g. write `\\n` to show the two
     characters backslash-n).
3. **`codeExample`: COPY VERBATIM from the source file.** Do NOT retype, do NOT reformat, do
   NOT convert its string style. Copy the existing single-quoted string exactly, character for
   character, including all `\n` and `\'` escapes. If a question has no codeExample, keep it
   that way.
4. Keep the topic metadata (`name`, `description`, `color`, `icon`, `order`) and the question
   list (same count, same order, same `question` text, same `difficulty`, same `tags`) EXACTLY
   as in the source file. `hint` and `memoryHook`: keep the idea, you may polish the wording.
5. `diagram` (ASCII visual): keep the existing diagram unless you have a clearly better one.
   It is plain ASCII text (no markdown), rendered in a monospace box. Keep lines ≤ 60 chars
   wide so they don't overflow on mobile.

## 3. RICH FORMATTING SYNTAX (rendered by our RichContent component)

Use this syntax inside `answer`, `answerHi`, `explanation`, `explanationHi`:

| You write | Renders as |
|---|---|
| `### Heading text` | small bold section heading with amber bar |
| `- item` | bullet with amber dot |
| `1. step` / `2. step` | numbered steps with amber chips |
| `> TIP: text` | green callout box |
| `> WARNING: text` | red callout box (mistakes, gotchas) |
| `> NOTE: text` | blue callout box |
| `> INTERVIEW: text` | violet callout box (what interviewers ask) |
| `\| a \| b \|` + separator row `\|---\|---\|` | styled table |
| `**bold text**` | strong emphasis |
| `==highlighted==` | yellow marker highlight (the key insight) |
| `~code~` | inline code chip (variables, methods, expressions) |
| `~~~` fence lines around a block | monospace block for dry runs / traces |

Rules for using them:

- Inline code `~x~`: no spaces just inside the tildes. `~nums[i]~` ok, `~ nums[i] ~` broken.
- **Never nest** markers (`**bold ==with highlight==**` is forbidden).
- Tables: header row, then `|---|---|` separator, then data rows. Keep cells short.
- `~~~` blocks: only for dry runs / step traces / small ascii flows. Raw text inside — inline
  markers do NOT work inside them.
- Every explanation needs at least: 2-4 `###` sections, at least one list, one `==highlight==`,
  and one table or `~~~` dry run where it genuinely helps (DSA: almost always; Spring: when
  comparing things or showing a flow).

## 4. STRUCTURE TEMPLATES

### DSA questions — `explanation` shape

```
### Problem in one line        (1-2 sentences, simplest words + tiny example input)

### The boring way             (brute force + why it is slow — 2-4 bullets, keep it kind and short)

### The smart idea             (analogy + the trick, this is the heart — bullets allowed)

### Dry run                    (table or ~~~ block on a small input — MUST match the code)

### Steps                      (numbered list mirroring the code, 3-6 steps)

### Complexity
- **Time: O(...)** — one line why
- **Space: O(...)** — one line why

> INTERVIEW: follow-up question they often ask + one-line answer.
```

For very easy problems you may merge sections, but never drop "Complexity".

### Spring Boot questions — `explanation` shape

```
### Think of it like ...       (daily-life analogy, 2-4 sentences)

### What it actually is        (the technical truth, bullets, jargon explained on first use)

### Side by side / How it flows   (table comparing options OR ~~~ flow diagram OR steps 1-4)

### Where it matters           (2-3 bullets: real project use, what breaks without it)

> WARNING: the classic mistake people make here.     (or > TIP / > INTERVIEW)
```

Adapt section names to the question — these are shapes, not laws. But ALWAYS: analogy first,
a table or flow when comparing, a callout at the end.

### `answer` field (both DSA and Spring)

The 15-second version. 2-5 lines, bullets encouraged, may use `**bold**` / `~code~` /
`==highlight==`. NO sections, NO headings, NO tables. Someone reading ONLY this should be
able to answer the interview question.

### `answerHi` / `explanationHi` (Hinglish)

- SAME structure and SAME formatting markers as the English version (headings may be Hinglish:
  `### Ek line mein`, `### Dry run`, `### Complexity`).
- Roman-script Hindi mixed with English tech terms: "HashMap", "bucket", "transaction" stay
  English. Grammar is Hindi, casual and warm: "socho", "kaam ho gaya", "yaad rakho".
- Tech terms keep their English names inside ~code~ chips exactly like the English version.
- Do NOT translate word-for-word — write it the way a friendly senior would explain it on a
  video call in India. Keep all numbers/arithmetic identical to the English version.
- `answerHi` = short Hinglish version of the answer. `explanationHi` = the full Hinglish
  teaching. Both REQUIRED for every question.

## 5. GOLDEN EXAMPLE — DSA (Two Sum)

```ts
{
  question: `Two Sum (LC 1) — return indices of the two numbers that add up to target.`,
  answer: `Keep a **HashMap** of numbers seen so far: ~value → index~.
For each number ~x~, ask the map: "is ~target - x~ already inside?"

- **Yes** → return ~[index of partner, current index]~
- **No** → store ~x~ with its index, keep going

==One pass, O(n) time, O(n) space.==`,
  answerHi: `Ek **HashMap** rakho — ~number → index~. Har number ~x~ ke liye map se poocho:
"kya ~target - x~ pehle se map mein hai?"

- **Haan** → dono indices return kar do
- **Nahi** → ~x~ ko index ke saath map mein daalo, aage badho

==Ek hi pass, O(n) time, O(n) space.==`,
  explanation: `### Problem in one line

Given ~nums = [2, 7, 11, 15]~ and ~target = 9~, find the **positions** of two numbers that add
up to the target. Here ~2 + 7 = 9~, so the answer is ~[0, 1]~.

### The boring way

- Try **every pair** with two nested loops
- That is **O(n^2)** — for 100,000 numbers that is about 5 billion checks
- Works, but the interviewer will politely ask for better

### The smart idea: "where is my partner?"

Think of **sock matching**. You are holding one sock (say ~2~) and you need its partner
(~7~, because ~2 + 7 = 9~). Instead of searching the whole drawer every time, keep a **box**
(the HashMap) of socks you have already seen. One glance in the box and you know.

### Dry run

| i | num | partner needed | partner in map? | action |
|---|-----|----------------|-----------------|--------|
| 0 | 2   | 9 − 2 = **7**  | no              | store 2 → 0 |
| 1 | 7   | 9 − 7 = **2**  | ==yes! (index 0)== | return [0, 1] |

Done after 2 steps. We never even looked at 11 and 15.

### Steps

1. Create an empty HashMap ~value → index~
2. For each ~x~ at index ~i~, compute ~need = target - x~
3. If ~need~ is in the map → return ~[map.get(need), i]~
4. Otherwise store ~x → i~ and continue

### Complexity

- **Time: O(n)** — one pass, each map operation is O(1) on average
- **Space: O(n)** — in the worst case the map holds every number

> INTERVIEW: "What if the array is sorted?" — then skip the map and use **two pointers**
> (left/right sum check), O(1) extra space. That is exactly Two Sum II (LC 167).`,
  explanationHi: `### Ek line mein problem

~nums = [2, 7, 11, 15]~, ~target = 9~. Aise **do numbers ke positions** dhundo jinke jod
(sum) 9 bane. Yahan ~2 + 7 = 9~, matlab answer ~[0, 1]~.

### Boring wala tarika

- Do loops chala ke **har pair** check karo — **O(n^2)**
- 100,000 numbers pe about 5 billion checks — interviewer politely better maangega

### Smart idea: "mera jodi kahan hai?"

**Sock matching** ki tarah socho. Haath mein ek sock hai (~2~) aur partner chahiye (~7~,
kyunki ~2 + 7 = 9~). Poori drawer ghusna mat, ek **box** (HashMap) rakho jisme ab tak dekhe
hue socks pade hain. Ek nazar, pata chal gaya.

### Dry run

| i | num | partner chahiye | map mein hai? | kaam |
|---|-----|-----------------|---------------|------|
| 0 | 2   | 9 − 2 = **7**   | nahi          | 2 → 0 store |
| 1 | 7   | 9 − 7 = **2**   | ==haan! (index 0)== | return [0, 1] |

2 step mein done. 11 aur 15 ko dekha tak nahi.

### Steps

1. Khali HashMap banao ~value → index~
2. Har ~x~ (index ~i~) ke liye ~need = target - x~ nikalo
3. ~need~ map mein hai? → return ~[map.get(need), i]~
4. Nahi? → ~x → i~ store karo, aage badho

### Complexity

- **Time: O(n)** — ek hi pass, map operations average O(1)
- **Space: O(n)** — worst case map mein sab numbers

> INTERVIEW: "Agar array sorted hota to?" — map ki zaroorat nahi, **two pointers** use karo
> (left/right sum check), O(1) space. Wahi Two Sum II (LC 167) hai.`,
  diagram: `nums = [2, 7, 11, 15], target = 9

   x=2 ──need──> 7 ?  map{} empty → store {2:0}
   x=7 ──need──> 2 ?  map{2:0}    → HIT → [0,1]

   [ 2 ][ 7 ][11 ][15 ]
     ↑    ↑
   idx0  idx1`,
  memoryHook: `Need = target − me. Map remembers what I SAW, so it can answer what I NEED.`,
  hint: `While scanning, what ONE number would complete the pair for the current element?`,
  tags: `dsa, arrays, hashing, frequently-asked`,
  difficulty: `EASY`,
  codeExample: 'public int[] twoSum(int[] nums, int target) {\n    Map<Integer, Integer> idx = new HashMap<>(); // value -> index\n    for (int i = 0; i < nums.length; i++) {\n        int need = target - nums[i];\n        if (idx.containsKey(need)) return new int[]{idx.get(need), i};\n        idx.put(nums[i], i);\n    }\n    return new int[]{};\n}',
},
```

(Note how `codeExample` stays the ORIGINAL single-quoted escaped string, copied verbatim —
only the prose fields become template literals.)

## 6. GOLDEN EXAMPLE — Spring Boot (JDK vs JRE vs JVM)

```ts
{
  question: `What is the difference between JDK, JRE and JVM?`,
  answer: `Three nested boxes, biggest to smallest:

- **JDK** — build kit: JRE + compiler (~javac~), debugger, tools → for *developers*
- **JRE** — runtime: JVM + core libraries → to *run* apps
- **JVM** — the engine that actually executes bytecode

==JDK contains JRE, JRE contains JVM.==`,
  answerHi: `Teen dabbe, ek doosre ke andar:

- **JDK** — build ka kit: JRE + compiler (~javac~) → developers ke liye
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

- Since **Java 11**, Oracle ships only the JDK — there is no separate JRE download anymore
- JVM is a *specification*; **HotSpot** is the most common implementation
- JVM's four jobs: class loading → bytecode verification → **JIT compilation** → garbage collection

> TIP: Answer in one line first — "JDK is JRE plus dev tools, JRE is JVM plus libraries" —
> then unpack. Interviewers love the nested-dolls one-liner.`,
  explanationHi: `### Kitchen ki tarah socho

- **JVM** = *chulha* — asli pakta (bytecode execute) yahi hai
- **JRE** = *kitchen* — chulha + saamagri (libraries). App chalane ke liye kaafi
- **JDK** = *poora restaurant setup* — kitchen + recipes + chaaku (compiler, debugger, ~jshell~). *Chef* (developer) ko yeh chahiye

### Side by side

| | JVM | JRE | JDK |
|---|---|---|---|
| Bytecode chalata hai | haan | haan | haan |
| Core libraries | nahi | haan | haan |
| ~javac~ compiler | nahi | nahi | haan |
| Kab chahiye | — | app chalane | app banane |

### Interviewer kya poochte hain

- **Java 11** ke baad Oracle sirf JDK deta hai — alag JRE download ab nahi hota
- JVM ek *specification* hai; **HotSpot** sabse common implementation hai
- JVM ke 4 kaam: class loading → bytecode verification → **JIT compilation** → garbage collection

> TIP: Pehle ek line mein bolo — "JDK = JRE + dev tools, JRE = JVM + libraries" — phir
> detail mein kholo. Nested dolls wali line interviewer ko pasand aati hai.`,
  diagram: `┌─────────── JDK (developer ka kit) ───────────┐
│  ┌───────── JRE (runtime) ─────────┐          │
│  │  ┌────── JVM (engine) ─────┐    │          │
│  │  │  executes bytecode      │    │ libraries│  javac, jshell,
│  │  │  GC, JIT, class loading │    │          │  debugger, javadoc
│  │  └─────────────────────────┘    │          │
│  └─────────────────────────────────┘          │
└───────────────────────────────────────────────┘`,
  memoryHook: `Nested dolls: JDK ⊃ JRE ⊃ JVM. Kit > Runtime > Engine.`,
  hint: `Which box contains the compiler javac?`,
  tags: `core-java, frequently-asked`,
  difficulty: `EASY`,
  codeExample: `javac MyApp.java   // JDK tool: compiles .java -> .bytecode .class
java MyApp         // JRE/JVM tool: runs the bytecode
jshell             // JDK 9+ REPL for quick experiments`,
},
```

## 7. CHECKLIST — run this on EVERY question before you finish

- [ ] `explanation` has 3-6 `###` sections, a list, at least one `==highlight==`
- [ ] `explanationHi` + `answerHi` exist and mirror the English (numbers identical)
- [ ] DSA: dry run (table or ~~~ block) matches the actual code output
- [ ] `answer` is short (2-5 lines), no headings
- [ ] All prose strings are backtick template literals; NO raw backtick, NO ~${~ inside
- [ ] `codeExample` copied verbatim from the source file
- [ ] Topic metadata, question text, difficulty, tags unchanged; same question count
- [ ] TypeScript compiles: `cd /home/z/my-project && bunx tsc --noEmit 2>&1 | grep "prisma/content"`
      must print NOTHING (errors from `examples/` and `skills/` folders are pre-existing noise,
      ignore them). Re-run until clean.
