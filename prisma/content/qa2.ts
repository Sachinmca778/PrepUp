import type { SeedTopic } from './types'

export const qa2: SeedTopic[] = [
  {
    name: '30. QA: Test Design Techniques',
    description: 'How to actually design tests: Equivalence Partitioning, BVA, decision tables, state transitions, coverage types — plus the classic "test a login page / elevator" practicals.',
    color: 'violet',
    icon: 'brain',
    order: 30,
    questions: [
      {
        question: `What is Equivalence Partitioning? Explain with an example.`,
        answer: `Divide all possible inputs into **groups (partitions) that the system should treat the same way** — then test just ONE value from each group, because:

- If one value in a partition works, the others should too
- If one fails, the whole partition likely fails

**Example** — age field accepts 18–60:
- Valid partition: ~18–60~ → test ~25~
- Invalid: below 18 → test ~10~
- Invalid: above 60 → test ~75~

==3 tests replace thousands. That's the whole trick.==`,
        answerHi: `Saare possible inputs ko **aise groups (partitions) mein baanto jinko system same tarike se treat kare** — phir har group se sirf EK value test karo, kyunki:

- Partition ka ek value chala to baaki bhi chalny chahiye
- Ek fail hua to poora partition fail hoga

**Example** — age field 18–60 accept karta hai:
- Valid partition: ~18–60~ → test ~25~
- Invalid: 18 se kam → test ~10~
- Invalid: 60 se zyada → test ~75~

==3 tests hazaaron ki jagah. Pura trick yahi hai.==`,
        explanation: `### The buffet analogy

A buffet has 50 dishes, but only 5 counters: starters, main course, breads, desserts, drinks. To know if the buffet is good, you taste **one dish per counter** — not all 50. If the dessert counter's cake is stale, likely the whole dessert counter is bad.

Partitions = counters. Test values = one taste each.

### Designing partitions properly

For an age field accepting **18–60**:

| Partition | Range | Test value | Expected |
|---|---|---|---|
| Invalid — too low | < 18 | 10 | error message |
| Valid | 18–60 | 25 | accepted |
| Invalid — too high | > 60 | 75 | error message |

- Ranges are partitions, single values work the same way: "card type ∈ {VISA, MC, RUPAY}" → 3 partitions
- Output-based partitions also exist: order total = 0, 1–999, ≥ 1000 (free shipping) → test each

### Why interviewers love this question

It's the cheapest way to check if you can **reduce infinite testing to smart sampling** (principle #2: exhaustive testing is impossible). Bonus points when you say:

- "I always pair EP with **BVA**, because partition *edges* are where developers write their off-by-one bugs"
- "EP + BVA together decided our table-driven test data in TestNG ~@DataProvider~"

> INTERVIEW: Follow-up — "How do you know partitions are correct?" — from the
> requirement. If the requirement doesn't say what's valid, THAT is a requirement
> defect — raise it before writing a single test.`,
        explanationHi: `### Buffet wali analogy

Buffet mein 50 dishes hain, par counters sirf 5: starters, main course, breads, desserts, drinks. Buffet achha hai ya nahi, **har counter se ek** taste karo — 50 nahi. Dessert ka cake besura hai to poora dessert counter hi kharab hoga.

Partitions = counters. Test values = har ek ka ek taste.

### Partition sahi design karna

Age field jo **18–60** accept karta hai:

| Partition | Range | Test value | Expected |
|---|---|---|---|
| Invalid — bahut kam | < 18 | 10 | error message |
| Valid | 18–60 | 25 | accept |
| Invalid — bahut zyada | > 60 | 75 | error message |

- Ranges partition hain; single values bhi: "card type ∈ {VISA, MC, RUPAY}" → 3 partitions
- Output-based bhi hote hain: order total = 0, 1–999, ≥ 1000 (free shipping) → har ek test karo

### Interviewer ko yeh sawal kyun pasand hai

Isse sabse saste mein pata chalta hai ki aap **infinite testing ko smart sampling** mein badal sakte ho (principle #2: exhaustive impossible). Bonus points jab bolo:

- "Main EP ke saath hamesha **BVA** lagata hoon, kyunki partition ke *kinare* pe hi developers apne off-by-one bugs likhte hain"
- "EP + BVA ne humaare TestNG ~@DataProvider~ ka table-driven test data decide kiya"

> INTERVIEW: Follow-up — "Partitions sahi hain, kaise pata?" — requirement se.
> Requirement mein valid kya hai likha hi nahi, to WOH requirement defect hai —
> ek test likhne se pehle raise karo.`,
        diagram: `Number line for age (18–60):

   invalid          valid           invalid
◄────────┬──────────────────────┬────────►
    10  17│ 18   25        60   │61   75
          ▲                      ▲
      boundary              boundary
      (test with BVA too!)

Test ONE from each zone:
  10 ✗ expected error
  25 ✓ expected pass
  75 ✗ expected error`,
        memoryHook: `Partition = buffet counter. One taste per counter. Edges belong to BVA.`,
        hint: `Group inputs the system treats the same, pick one representative each.`,
        tags: `test-design, frequently-asked, ep`,
        difficulty: `EASY`,
      },
      {
        question: `What is Boundary Value Analysis (BVA)? Why are boundaries so bug-prone?`,
        answer: `**BVA** tests the *edges* of each partition — exactly where off-by-one bugs live.

For a field accepting **18–60**, the values to test are:

- ~17~ (just below), ~18~ (edge), ~19~ (just above)
- ~59~, ~60~, ~61~

==Developers write ~age > 18~ instead of ~age >= 18~ — BVA exists to catch exactly this.==`,
        answerHi: `**BVA** har partition ke *kinare* test karta hai — wahi jahan off-by-one bugs rehte hain.

Field jo **18–60** accept karta hai, test values:

- ~17~ (bas pehle), ~18~ (edge), ~19~ (bas baad)
- ~59~, ~60~, ~61~

==Developer ~age > 18~ likh deta hai ~age >= 18~ ki jagah — BVA yehi pakadne ke liye hai.==`,
        explanation: `### Why bugs love edges

When a developer writes validation, they must translate "18 to 60" into code. Common mistakes:

- ~age > 18~ — excludes exactly 18 (a 60-year-old gets in, an 18-year-old doesn't!)
- ~age >= 61~ for rejection — lets 61 slip through
- Loop ~for (i = 0; i <= list.size()~) — ArrayIndexOutOfBounds at the last element

All of these hide at the **boundary**. The middle of a range almost never breaks.

### The 3-point and 5-point versions

| Version | Test values for edge 18 | When to use |
|---|---|---|
| 3-point | 17, 18, 19 | quick, standard |
| 5-point | 16, 17, 18, 19, 20 | money / security critical |

For range 18–60, 3-point on both edges: **17, 18, 19, 59, 60, 61**.

### Classic interview example — the full answer

"Username accepts 6–12 characters":

- ~5~ chars → reject, ~6~ → accept, ~7~ → accept
- ~11~ → accept, ~12~ → accept, ~13~ → reject

Then go beyond: what about **empty**, **spaces**, **unicode/emoji** (1 char in Java can be 2 chars in some DBs)? That last sentence is what earns the "senior" nod.

> INTERVIEW: "Where do you apply BVA in automation?" — table-driven tests:
> TestNG ~@DataProvider~ feeds 5, 6, 12, 13 into the same login test. One script,
> boundary coverage done.`,
        explanationHi: `### Bugs kinare se kyun pyaar karte hain

Developer validation likhte waqt "18 se 60" ko code mein translate karta hai. Common galtiyan:

- ~age > 18~ — exactly 18 ko bahar kar deta hai (60 saal ka andar, 18 saal ka bahar!)
- reject ke liye ~age >= 61~ — 61 ko nikal deta hai
- Loop ~for (i = 0; i <= list.size()~) — last element pe ArrayIndexOutOfBounds

Yeh sab **boundary** pe chhupe hote hain. Range ka beech almost kabhi nahi tootta.

### 3-point aur 5-point version

| Version | Edge 18 ke liye values | Kab use karein |
|---|---|---|
| 3-point | 17, 18, 19 | quick, standard |
| 5-point | 16, 17, 18, 19, 20 | money / security critical |

Range 18–60 ke liye dono edges pe 3-point: **17, 18, 19, 59, 60, 61**.

### Classic interview example — poora jawab

"Username 6–12 characters accept karta hai":

- ~5~ chars → reject, ~6~ → accept, ~7~ → accept
- ~11~ → accept, ~12~ → accept, ~13~ → reject

Phir aage bhi: **empty**, **spaces**, **unicode/emoji** kya (Java mein 1 char kuch DBs mein 2 chars ho sakta hai)? Yeh aakhri line hi "senior" wali nod dilati hai.

> INTERVIEW: "Automation mein BVA kahan lagate ho?" — table-driven tests:
> TestNG ~@DataProvider~ same login test mein 5, 6, 12, 13 feed karta hai. Ek script,
> boundary coverage done.`,
        diagram: `Range 18–60 under the microscope

 ...16  17 | 18  19 ...... 58  59 | 60  61...
           ▲               ▲
    edge of invalid   edge of valid
           │               │
 test:  17 ✗ 18 ✓ 19 ✓   59 ✓ 60 ✓ 61 ✗

Why here? Dev wrote:  if (age > 18 && age < 60)   ← BUG!
                      should be:    >= 18 ... <= 60`,
        memoryHook: `Bugs don't live in the middle of the range, they live at the fences. Test both sides of every fence.`,
        hint: `Look at the edges of every valid/invalid range — and one step past them.`,
        tags: `test-design, frequently-asked, bva`,
        difficulty: `EASY`,
      },
      {
        question: `What is Decision Table testing? When is it more useful than EP/BVA?`,
        answer: `A **decision table** maps *combinations of conditions* to actions — used when behavior depends on **multiple factors at once**.

Example — forgot-password flow: *account exists?* × *email verified?*

| Exists | Verified | Result |
|---|---|---|
| Y | Y | send reset link |
| Y | N | "verify email first" |
| N | – | "no account found" |

==EP/BVA test one field in isolation; decision tables test conditions TOGETHER — where real business rules live.==`,
        answerHi: `**Decision table** *conditions ke combinations* ko actions se map karta hai — jab behavior **ek saath kai factors** pe depend kare.

Example — forgot-password flow: *account hai?* × *email verified?*

| Exists | Verified | Result |
|---|---|---|
| Y | Y | reset link bhejo |
| Y | N | "pehle email verify karo" |
| N | – | "account nahi mila" |

==EP/BVA ek field ko alag test karte hain; decision table conditions EK SAATH test karta hai — jahan asli business rules rehte hain.==`,
        explanation: `### Why this technique exists

EP and BVA assume fields are independent. But business rules are usually about *combinations*:

- Discount = f(order value, coupon, membership tier, festival sale?)
- Refund = f(days since purchase, item category, payment method)

One field at a time never explores these. ==The combination space is where the expensive bugs hide== — "coupon + festival discount double-applied and made the order negative".

### Building one, step by step

Rule: *"If order > ₹500 AND customer is premium, free shipping; if festival sale is on, free shipping for everyone else too."*

1. List conditions: **A** = order > 500? **B** = premium? **C** = festival?
2. List actions: free shipping / charged
3. Enumerate combinations — with 3 yes/no conditions, up to 2³ = 8 columns
4. Collapse impossible/duplicate columns → 4-5 unique rules
5. Each column = one test case

| A (>500) | B (premium) | C (festival) | Shipping |
|---|---|---|---|
| Y | Y | N | FREE |
| Y | Y | Y | FREE |
| Y | N | Y | FREE |
| Y | N | N | charged |
| N | Y | N | FREE |
| N | N | Y | FREE |
| N | N | N | charged |

### The senior move: column collapse

Notice rules 1 and 2 give the same result — if A=Y and B=Y, C doesn't matter. Collapse them with "–" (don't care). A 16-row table often shrinks to 5-6 meaningful tests. Mention this; it shows you test *rules*, not permutations.

> INTERVIEW: "Where did you use it in your project?" — payment rules, refund
> matrices, eligibility checks. One honest example beats theory: "Our refund
> policy had 4 conditions; the decision table found we never tested 'COD order
> + returned after 7 days'."`,
        explanationHi: `### Yeh technique kyun hai

EP aur BVA maante hain ki fields independent hain. Par business rules aksar *combinations* ke hote hain:

- Discount = f(order value, coupon, membership tier, festival sale?)
- Refund = f(kitne din pehle purchase, item category, payment method)

Ek-ek field kabhi yeh explore nahi karta. ==Combination space mein hi mehnge bugs chhupe hote hain== — "coupon + festival discount double-apply hua aur order negative ho gaya".

### Step by step banate hain

Rule: *"Order > ₹500 AUR customer premium ho to free shipping; festival sale chal rahi ho to baaki sabko bhi free."*

1. Conditions list karo: **A** = order > 500? **B** = premium? **C** = festival?
2. Actions list karo: free shipping / charged
3. Combinations banao — 3 yes/no conditions, 2³ = 8 columns tak
4. Impossible/duplicate columns merge karo → 4-5 unique rules
5. Har column = ek test case

| A (>500) | B (premium) | C (festival) | Shipping |
|---|---|---|---|
| Y | Y | N | FREE |
| Y | Y | Y | FREE |
| Y | N | Y | FREE |
| Y | N | N | charged |
| N | Y | N | FREE |
| N | N | Y | FREE |
| N | N | N | charged |

### Senior wala move: column collapse

Dhyan do — rule 1 aur 2 ka result same hai; agar A=Y, B=Y to C matter nahi karta. "–" (don't care) se merge karo. 16-row table aksar 5-6 meaningful tests mein simat jata hai. Yeh mention karo; isse lagta hai aap *rules* test karte ho, permutations nahi.

> INTERVIEW: "Project mein kahan use kiya?" — payment rules, refund matrices,
> eligibility checks. Ek imaandar example theory se acha hai: "Humaari refund
> policy mein 4 conditions the; decision table se pata chala 'COD order + 7 din
> baad return' kabhi test hi nahi kiya tha."`,
        diagram: `3 conditions → 2×2×2 = 8 cells

           C=N           C=Y
        ┌────────┬────────┐
   A=Y   │ rule1  │ rule2  │   B=Y column:
   B=Y   │ FREE   │ FREE   │   same → collapse
        ├────────┼────────┤          │
   A=Y   │ rule3  │ rule4  │          ▼
   B=N   │charged │ FREE   │   test RULES,
        ├────────┼────────┤   not permutations
   A=N   │ ...    │ ...    │
        └────────┴────────┘`,
        memoryHook: `EP = one field. BVA = one edge. Decision table = when rules need MULTIPLE fields holding hands.`,
        hint: `Think combinations of yes/no conditions and what action each combo produces.`,
        tags: `test-design, decision-table, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What is State Transition testing? Explain with the classic example.`,
        answer: `Testing an app as a **state machine**: states, transitions (events), and the actions they trigger.

Classic — **ATM PIN**:
- States: *idle → PIN entered (1st try) → 2nd try → 3rd try → card blocked*
- Test not just valid PIN → money, but ==wrong PIN exactly 3 times → blocked on the 3rd, not the 4th==

Used wherever the system "remembers": login attempts, order status, booking flows.`,
        answerHi: `App ko **state machine** ki tarah test karna: states, transitions (events), aur unke actions.

Classic — **ATM PIN**:
- States: *idle → PIN entered (1st try) → 2nd try → 3rd try → card blocked*
- Sirf valid PIN → paisa nahi, ==galat PIN exactly 3 baar → 3ri pe block, 4ri pe nahi==

Jahan system "yaad rakhta hai" wahin use hota hai: login attempts, order status, booking flows.`,
        explanation: `### Why it exists

Some bugs are invisible to EP/BVA because they're not about a single input — they're about **history**. The app behaves differently based on what happened *before*:

- Enter wrong PIN twice, then the correct one → some buggy systems still block you
- Cancel payment after entering OTP → does the order return to "pending" or die in "processing"?

Only a state model catches these.

### The ATM example, drawn out

States: **S0 idle → S1 (1st wrong) → S2 (2nd wrong) → S3 blocked**

| Current state | Event | Next state |
|---|---|---|
| S0 | wrong PIN | S1 |
| S1 | wrong PIN | S2 |
| S2 | wrong PIN | S3 blocked |
| any S0–S2 | correct PIN | dispense cash → idle |
| S3 | correct PIN | ==still blocked!== |

### Two levels of coverage

1. **All transitions** (0-switch coverage) — every arrow in the diagram at least once: standard QA bar
2. **All pairs of transitions** (1-switch / N-switch) — for safety-critical: "wrong-wrong-right", "wrong-right-wrong" sequences

### Where you've already used it

- **Order lifecycle**: created → paid → shipped → delivered; plus cancelled from some states but NOT others (can't cancel after shipped!)
- **Session**: active → idle (timeout) → logged out; refresh in each state
- ==The bug everyone misses: transitions that should NOT exist== — e.g., "can I pay again for an already-paid order by replaying the request?" That's a state bug AND a security bug.

> INTERVIEW: Draw the diagram on paper/whiteboard unprompted — states as circles,
> events as arrows. For a QA interview, that 30-second sketch is worth more than
> five minutes of theory.`,
        explanationHi: `### Yeh kyun zaroori hai

Kuch bugs EP/BVA ko dikhti hi nahi kyunki woh ek input ke baare mein nahi — **history** ke baare mein hote hain. App *pehle kya hua* uspe alag behave karta hai:

- Do baar galat PIN, phir sahi PIN → kuch buggy systems phir bhi block kar dete hain
- OTP daalne ke baad payment cancel → order "pending" pe lautega ya "processing" mein mar jayega?

Yeh sirf state model pakadta hai.

### ATM example, bana ke dikhao

States: **S0 idle → S1 (1st galat) → S2 (2nd galat) → S3 blocked**

| Current state | Event | Next state |
|---|---|---|
| S0 | galat PIN | S1 |
| S1 | galat PIN | S2 |
| S2 | galat PIN | S3 blocked |
| S0–S2 | sahi PIN | cash → idle |
| S3 | sahi PIN | ==phir bhi blocked!== |

### Coverage ke do level

1. **All transitions** (0-switch) — diagram ka har arrow kam se ek baar: standard QA bar
2. **Transition pairs** (1-switch / N-switch) — safety-critical ke liye: "galat-galat-sahi", "galat-sahi-galat" sequences

### Aap pehle se kahan use kar chuke ho

- **Order lifecycle**: created → paid → shipped → delivered; kuch states se cancel ho sakta hai, kuch se NAHI (shipped ke baad cancel nahi!)
- **Session**: active → idle (timeout) → logged out; har state mein refresh
- ==Jo bug sab chhod jaate hain: aise transitions jo hone hi NAHI chahiye== — "already-paid order pe dobara payment request bhej ke pay kar sakta hoon?" Yeh state bug AUR security bug hai.

> INTERVIEW: Diagram whiteboard pe bina kaha khud banao — states circles, events
> arrows. QA interview mein woh 30-second sketch paanch minute theory se zyada
> ki keemat rakhta hai.`,
        diagram: `ATM PIN state machine

 ┌────┐ wrongPIN ┌────┐ wrongPIN ┌────┐ wrongPIN ┌────────┐
 │ S0 │─────────►│ S1 │─────────►│ S2 │─────────►│S3:BLOCK │
 └────┘          └────┘          └────┘          └────────┘
    │  correctPIN  │  correctPIN   │ correctPIN     │ any PIN
    ▼              ▼               ▼                ▼
 CASH ✔          CASH ✔          CASH ✔        still blocked ✗
                                                     (test this!)`,
        memoryHook: `States = moods, events = triggers, transitions = arrows. Test every arrow — including the arrows that shouldn't exist.`,
        hint: `Where does the app remember what happened before? Model it as circles and arrows.`,
        tags: `test-design, state-transition, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What is the difference between Statement, Branch and Path coverage?`,
        answer: `Three depths of white-box coverage:

- **Statement coverage** — every *line* of code ran at least once (weakest)
- **Branch coverage** — every *decision* went both ways: each ~if~ taken AND skipped
- **Path coverage** — every possible *route* through the code (strongest, usually impossible)

==100% statement coverage can miss a bug that 100% branch coverage catches — a line can run while its else-branch never does.==`,
        answerHi: `White-box coverage ke teen depth:

- **Statement coverage** — code ki har *line* kam se ek baar chali (sabse weak)
- **Branch coverage** — har *decision* dono taraf gayi: ~if~ chala AUR skip hua
- **Path coverage** — code ka har possible *raasta* (strongest, aksar impossible)

==100% statement coverage woh bug chhod sakta hai jo 100% branch pakadta hai — line chal sakti hai jab uska else-branch kabhi chala hi na ho.==`,
        explanation: `### The road analogy

- **Statement** = you drove on every *road segment* in town
- **Branch** = at every *fork*, you went both left and right
- **Path** = you drove every possible *route* through all forks (exponential — quickly becomes millions)

### See the difference in 6 lines

~~~
if (isPremium && orderValue > 500) {
    applyFreeShipping();      // line A
} else {
    chargeShipping();         // line B
}
sendEmail();                  // line C
~~~

- Test 1: premium user, order 900 → runs A + C → **100% statement? No — B never ran.** Add Test 2 (normal user) → now 100% statement AND 100% branch
- Sneaky case: Test 1 = premium with order 900, Test 2 = premium with order 100 → both skip A? No — T2 hits B... but a *composite* condition bug still hides: ~isPremium && orderValue > 500~ — what about premium + exactly 500? That's why you also test **condition** combinations (MC/DC in avionics-grade testing)

### Why QA (not just devs) should know this

- When you review automation code or unit-test reports, "80% coverage" is meaningless without knowing *which* metric
- ==JaCoCo reports branch coverage separately — if branch is 60% while line is 90%, the else-paths are untested — exactly where your negative-scenario bugs live==

### The numbers to quote

- Statement < Branch < Path in strength
- Path coverage: with just 10 sequential if-statements → 2¹⁰ = 1024 paths; real methods → practically untestable → why teams target 80-90% *branch* coverage as the sweet spot

> INTERVIEW: One-liner — "Statement proves the code ran; branch proves the
> decisions were exercised both ways; path is the dream that loops and
> combinations make impossible."`,
        explanationHi: `### Road wali analogy

- **Statement** = sheher ka har *road segment* pe gaadi chalayi
- **Branch** = har *morp* pe left bhi gaye right bhi
- **Path** = saare forks se guzarne ka har possible *route** (exponential — jaldi millions ho jata hai)

### 6 line mein difference dekho

~~~
if (isPremium && orderValue > 500) {
    applyFreeShipping();      // line A
} else {
    chargeShipping();         // line B
}
sendEmail();                  // line C
~~~

- Test 1: premium user, order 900 → A + C chale → **100% statement? Nahi — B kabhi nahi chala.** Test 2 add karo (normal user) → ab 100% statement AUR 100% branch
- Sneaky case: ~isPremium && orderValue > 500~ — premium + exactly 500? Isliye **condition** combinations bhi test karte hain (avionics-grade MC/DC)

### QA ko (sirf dev ko nahi) kyun aana chahiye

- Automation code ya unit-test report review karte waqt "80% coverage" ka koi matlab nahi jab tak metric ka *naam* na pata ho
- ==JaCoCo branch coverage alag dikhata hai — line 90% aur branch 60% hai to else-paths untested hain — wahin aapke negative-scenario bugs rehte hain==

### Quote karne ke numbers

- Statement < Branch < Path — strength ka order
- Path: sirf 10 sequential if-statements → 2¹⁰ = 1024 paths; asli methods → practically untestable → isliye teams 80-90% *branch* coverage ko sweet spot maanti hain

> INTERVIEW: One-liner — "Statement prove karta hai code chala; branch prove
> karta hai decisions dono taraf se chale; path woh sapna hai jo loops aur
> combinations impossible bana dete hain."`,
        diagram: `STRENGTH
 statement ──── branch ──── path ────►
   4 lines      4 lines     4 lines
   1 test       2 tests     2^n tests

       if (x) ── A ──┐
                     ├── end
       else  ── B ───┘

 statement: {A} or {B} — just visit lines
 branch:    {A, B}  — both arms
 path:      {A,B} × loop counts × ... explodes`,
        memoryHook: `Statement = every road. Branch = every turn both ways. Path = every possible journey (impossible).`,
        hint: `Line vs decision vs full route.`,
        tags: `test-design, white-box, coverage`,
        difficulty: `HARD`,
      },
      {
        question: `What is Error Guessing? What "guesses" come from 3 years of experience?`,
        answer: `**Error guessing** = a trained tester's intuition checklist — testing spots where bugs *usually* live, based on experience, not documents.

Classic guess list:
- **Null / empty / blank** inputs
- **Boundaries** ±1 (0, -1, max, max+1)
- **Special chars & emoji** in every text field
- **Duplicates** — same email registered twice
- **Concurrency** — two users, same seat
- **Network failures** — submit with airplane mode on

==It looks unscientific, but a senior tester's guesses are just crystallized defect history.==`,
        answerHi: `**Error guessing** = trained tester ka intuition checklist — wahi jagah test karna jahan bugs *aksar* rehte hain, experience se, documents se nahi.

Classic guess list:
- **Null / empty / blank** inputs
- **Boundaries** ±1 (0, -1, max, max+1)
- **Special chars aur emoji** har text field mein
- **Duplicates** — same email do baar register
- **Concurrency** — do users, same seat
- **Network failures** — airplane mode on karke submit

==Dekhne mein unscientific lagta hai, par senior tester ke guesses bas crystallized defect history hote hain.==`,
        explanation: `### Why it works: bugs rhyme

New testers think every bug is unique. After 3 years you learn bugs **repeat in patterns** across totally different products:

- The date-picker that lets you pick a return date *before* the departure date (logic gap)
- The form that validates on blur but not on paste (validation gap)
- The download that works on Chrome, dies on Safari (compat gap)

Your brain quietly builds a defect taxonomy. Error guessing = querying it.

### A battle-tested guessing checklist

| Category | Guesses |
|---|---|
| Data | null, "", whitespace-only, very long strings, emoji, script tags (~<script>~), mixed languages |
| Numbers | 0, negative, decimal, thousand separators, ₹ 1,00,000 vs 100000 |
| Dates | 29 Feb, past dates in DOB, tomorrow in delivery date, timezone |
| State | refresh mid-flow, back button after payment, double submit |
| Session | expiry mid-checkout, two tabs, login/logout races |
| Files | 0-byte, 10 GB, wrong type renamed to .pdf, filename with spaces/emoji |
| Concurrency | two admins edit the same record |

### How to sound senior in the interview

Don't say "I guess randomly." Say:

> "My error-guess list is basically my defect history. Before every release I run a 45-minute checklist pass — nulls, boundaries, unicode, double-submits, session expiry. ==In the last project, 3 of my last 5 Sev-1s came from this pass, not from the scripted suite.=="

That sentence converts "guessing" into a measurable, repeatable technique.

> TIP: Keep a personal "bug pattern journal". Every interesting bug you find, write
> the pattern in one line. In 6 months you own a checklist no book can teach.`,
        explanationHi: `### Kaam kaise karta hai: bugs rhyme karte hain

Naye tester sochte hain har bug unique hai. 3 saal baad pata chalta hai bugs **patterns mein repeat** hote hain — bilkul alag products mein bhi:

- Date-picker jo return date departure se *pehle* lene deta hai (logic gap)
- Form jo typing pe validate karta hai par paste pe nahi (validation gap)
- Download jo Chrome pe chalta hai, Safari pe mar jaata hai (compat gap)

Dimaag chupke se defect taxonomy bana leta hai. Error guessing = usko query karna.

### Battle-tested guessing checklist

| Category | Guesses |
|---|---|
| Data | null, "", sirf-spaces, bahut lambe strings, emoji, script tags (~<script>~), mixed languages |
| Numbers | 0, negative, decimal, thousand separators, ₹ 1,00,000 vs 100000 |
| Dates | 29 Feb, DOB mein past, delivery mein kal, timezone |
| State | flow ke beech refresh, payment ke baad back button, double submit |
| Session | checkout ke beech expiry, do tabs, login/logout race |
| Files | 0-byte, 10 GB, galat type ka naam .pdf karke, naam mein spaces/emoji |
| Concurrency | do admins same record edit kar rahe |

### Interview mein senior kaise lagein

"Main random guess karta hoon" mat bolo. Bolo:

> "Mera error-guess list bas mera defect history hai. Har release se pehle main 45-minute ka checklist pass chalata hoon — nulls, boundaries, unicode, double-submits, session expiry. ==Pichhle project mein mere aakhri 5 Sev-1 mein se 3 isi pass se aaye, scripted suite se nahi.=="

Yeh line "guessing" ko measurable, repeatable technique bana deti hai.

> TIP: Apna personal "bug pattern journal" rakho. Jo bhi interesting bug mile, ek
> line mein pattern likho. 6 mahine mein aapke paas aisi checklist hogi jo koi
> kitab nahi sikha sakta.`,
        diagram: `Scripted suite:      Error-guess pass:
requirements → tests  experience → guesses

covers the SPEC       covers the DE FACTO
                      bug hotspots:
                      • null/empty
                      • ±1 boundaries
                      • unicode/emoji
                      • double submit
                      • session expiry
                      • refresh/back mid-flow`,
        memoryHook: `Error guessing = your defect history on shuffle. Every bug you found becomes a place to look next time.`,
        hint: `Where have you seen bugs before? Go look there first.`,
        tags: `test-design, error-guessing, experience-based`,
        difficulty: `EASY`,
      },
      {
        question: `How would you test a Login page? (the classic practical)`,
        answer: `Structure the answer in layers — UI, functional, negative, security, performance:

- **Functional**: valid login, "remember me", forgot-password link, show/hide password
- **Negative**: wrong password, non-existent user, empty fields, SQL injection in fields
- **UI/UX**: tab order, Enter key submits, error messages, mobile layout
- **Security**: password masked, case-sensitivity, account lockout after N tries, session handling
- **Data**: trimmed spaces, unicode names, email case (~User@X.com~ vs ~user@x.com~)

==The trick: organize by category, don't dump a random list of 40 cases.==`,
        answerHi: `Jawab layers mein do — UI, functional, negative, security, performance:

- **Functional**: valid login, "remember me", forgot-password link, show/hide password
- **Negative**: galat password, non-existent user, empty fields, SQL injection
- **UI/UX**: tab order, Enter se submit, error messages, mobile layout
- **Security**: password masked, case-sensitivity, N tries ke baad lockout, session handling
- **Data**: spaces trim, unicode names, email case (~User@X.com~ vs ~user@x.com~)

==Trick: category se organize karo, 40 cases ki random list mat thopo.==`,
        explanation: `### Why interviewers ask this

It's the cheapest possible simulation of your actual work. A 3-yr tester doesn't list cases — they *structure* coverage. A great answer sounds like a mental test plan in 90 seconds.

### The 5-layer answer (memorize the skeleton)

**1. Happy paths first**
- Valid email + password → dashboard, session created
- "Remember me" → session survives browser restart
- Forgot password → reset email arrives, new password works

**2. Negative / validation**
- Wrong password (check error copy — no "user doesn't exist" leak!)
- Non-existent email → generic error (security!)
- Empty fields, spaces only, malformed email (~abc@~)
- Password shown/hidden toggle works on both states

**3. Security (this layer earns your salary)**
- **SQL injection**: ~' OR '1'='1~ in both fields
- **Case sensitivity**: is ~Password1~ = ~password1~?
- **Lockout**: 3-5 wrong tries → account locked/temp-blocked; correct PIN after block still denied
- **Masked input + autocomplete off** on password field
- **Session**: logout → back button → should NOT show logged-in pages
- **Browser password save** prompts: acceptable or not per policy

**4. UI/UX & compatibility**
- Tab order, Enter submits, focus after error
- Error messages: clear, same position, don't wipe the email
- Mobile + lowest supported resolution, dark mode

**5. Performance & API layer (grey box)**
- Login API response < ~1-2s under load; measure via Postman
- ==Grey-box move: hit the login API directly — bypasses UI and proves where a failure lives==

### The closer that wins the room

> "Finally, I'd automate the top 10 of these as the smoke suite — login is the entry
> point of every E2E flow, so it must never break silently."

That single sentence connects manual thinking → automation value → business impact.

> INTERVIEW: If they say "you missed X" — great, absorb it. The follow-up habit of
> gracefully integrating feedback IS the tester skill they're watching for.`,
        explanationHi: `### Interviewer yeh kyun poochte hain

Yeh aapke asli kaam ka sabse sasta simulation hai. 3-saal ka tester cases list nahi karta — woh coverage *structure* karta hai. Acha jawab 90 second ka mental test plan lagta hai.

### 5-layer jawab (skeleton yaad rakho)

**1. Happy paths pehle**
- Valid email + password → dashboard, session bana
- "Remember me" → browser restart ke baad bhi session
- Forgot password → reset email aaye, naya password chale

**2. Negative / validation**
- Galat password (error copy dekho — "user nahi mila" leak na ho!)
- Non-existent email → generic error (security!)
- Empty fields, sirf spaces, kharab email (~abc@~)
- Password show/hide toggle dono state mein kaam kare

**3. Security (yahi layer salary dilata hai)**
- **SQL injection**: dono fields mein ~' OR '1'='1~
- **Case sensitivity**: ~Password1~ = ~password1~?
- **Lockout**: 3-5 galat tries → lock/temp-block; block ke baad sahi PIN bhi mana
- **Masked input + autocomplete off** password field pe
- **Session**: logout → back button → logged-in page NAHI dikhna chahiye
- **Browser password save** prompt: policy ke hisaab se theek ya nahi

**4. UI/UX & compatibility**
- Tab order, Enter se submit, error ke baad focus
- Error messages: saaf, same jagah, email wipe na kare
- Mobile + lowest resolution, dark mode

**5. Performance & API layer (grey box)**
- Login API response load ke neeche ~1-2s; Postman se measure
- ==Grey-box move: login API seedha maaro — UI bypass, failure kahan hai pata chal jata hai==

### Room jeetne wala closer

> "Aakhir mein, inme top 10 ko smoke suite ke roop mein automate karun gi — login har
> E2E flow ka entry point hai, yeh chupke se kabhi toota nahi chahiye."

Yeh ek line manual soch → automation value → business impact — teeno jod deti hai.

> INTERVIEW: Agar bolein "X miss kar diya" — badhiya, samet lo. Feedback aaram se
> accept karne ki aadat HI woh tester skill hai jo woh dekh rahe hain.`,
        diagram: `LOGIN PAGE — 5-layer attack plan
┌─────────────────────────────────────┐
│ 1 Happy │ 2 Negative │ 3 Security   │
│ valid ✓ │ wrong pwd  │ SQLi, lock   │
│ remember│ empty      │ session/back │
├─────────┴────────────┴──────────────┤
│ 4 UI/UX │ tab, Enter, msgs, mobile  │
├─────────────────────────────────────┤
│ 5 Perf/API │ Postman timing, direct │
└─────────────────────────────────────┘
        ▼ then
  automate top 10 as smoke suite`,
        memoryHook: `Happy → Negative → Security → UI → Perf. Five fingers, one page, then automate the best bits.`,
        hint: `Don't list randomly — bucket into functional, negative, security, UI, performance.`,
        tags: `test-design, practical, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `How would you test something like an elevator, a water bottle, or a pen?`,
        answer: `These test **structured thinking with no requirements**. Use a framework — don't brainstorm randomly:

1. **Understand purpose** — who uses it, where, how often
2. **Functional** — does the core job work (elevator moves, door opens)
3. **Safety/negative** — overload, door blocked, power cut, emergency button
4. **Usability** — button sizes, floor indicators, wheelchair access
5. **Performance/limits** — max load, speed, 24×7 duty cycle
6. **Edge/environment** — fire, earthquake, kids pressing all buttons

==Interviewers grade your STRUCTURE, not the number of cases you shout.==`,
        answerHi: `Yeh **bina requirements ke structured soch** test karta hai. Framework use karo — random brainstorm mat karo:

1. **Purpose samjho** — kaun use karta hai, kahan, kitni baar
2. **Functional** — core kaam chalta hai (elevator chalti hai, darwaza khulta hai)
3. **Safety/negative** — overload, door block, power cut, emergency button
4. **Usability** — button sizes, floor indicator, wheelchair access
5. **Performance/limits** — max load, speed, 24×7 duty cycle
6. **Edge/environment** — aag, earthquake, bachche saare buttons daba dein

==Interviewer aapke STRUCTURE ko number deta hai, gine-gine cases nahi.==`,
        explanation: `### Elevator — the model answer, compressed

- **Functional**: goes to pressed floor; correct direction logic; door open/close; stops level with floor
- **Negative**: door blocked by hand — reopens; over-capacity — alarm, no move; press same floor twice; all buttons pressed
- **Safety**: emergency stop, intercom, power failure → cabin light stays + brake holds; fire mode → ground floor return
- **Usability**: braille buttons, audio floor announcements, waiting time
- **Performance**: max load ×1.25 safety margin, door reopening cycle time, peak-hour throughput
- **Environment**: heat, humidity, power fluctuations (lift shaft electronics!)

### Water bottle — the same skeleton, different object

- Functional: holds water, cap seals, straw works
- Negative: upside down in bag → no leak; hot liquid; carbonated drinks
- Safety: BPA-free, food-grade material, small parts choking hazard for kids
- Usability: one-hand open, fits car holder, grip when sweaty
- Performance: drop test, dishwasher cycles, insulation keeps temp
- Edge: freezer (expansion), sunlight (algae), airplane pressure

### Why this question is really asked

It simulates **day-one testing**: a new domain lands, no requirements, no product knowledge. They're checking:

- Can you build your own structure? (test model)
- Do you think of the *user* first? (purpose before features)
- Do safety and negative cases appear **without prompting**?

### The magic sentence to include

> "Before testing, I'd spend 10 minutes writing my own mini-requirements from the user's perspective — then test against those, and share the doc so we all agree on what 'correct' means."

That's the difference between a case-generator and a *quality owner*.

> TIP: Whatever object they pick, reuse the SAME 6-part skeleton. Practicing one
> skeleton beats practicing ten objects.`,
        explanationHi: `### Elevator — model answer, compressed

- **Functional**: dabaya floor pe jaye; direction logic sahi; door open/close; floor ke saath level ruke
- **Negative**: door mein haath — dobara khule; over-capacity — alarm, na chale; same floor do baar; saare buttons daba dein
- **Safety**: emergency stop, intercom, power fail → cabin light jale + brake pakde; fire mode → ground floor wapas
- **Usability**: braille buttons, audio floor announcement, waiting time
- **Performance**: max load ×1.25 safety margin, door reopen cycle time, peak-hour throughput
- **Environment**: garmi, nami, power fluctuation (lift shaft ka electronics!)

### Water bottle — wahi skeleton, naya object

- Functional: paani rakhe, cap seal kare, straw chale
- Negative: bag mein ulta — leak na ho; garam liquid; carbonated drinks
- Safety: BPA-free, food-grade material, bachchon ke liye chhote parts ka risk
- Usability: ek haath se khule, car holder mein fit, paseene mein grip
- Performance: drop test, dishwasher cycles, insulation temperature rakhe
- Edge: freezer (expansion), dhoop (kai), airplane pressure

### Yeh sawal asal mein kyun poocha jata hai

Yeh **day-one testing** simulate karta hai: naya domain aaya, requirements nahi, product knowledge zero. Woh check kar rahe hain:

- Kya aap apna khud ka structure bana sakte ho? (test model)
- Kya aap *user* pehle sochte ho? (features se pehle purpose)
- Kya safety aur negative cases **bina kahe** aate hain?

### Wo magic line jo add karni hai

> "Test karne se pehle main 10 minute user ke perspective se apni mini-requirements likhungi — unhi ke against test karun gi, aur doc share karun gi taaki 'correct' ka matlab sab pe agree karein."

Yahi difference hai case-generator aur *quality owner* mein.

> TIP: Jo bhi object de, wahi 6-part skeleton dobara use karo. Ek skeleton practice
> karna das objects practice karne se better hai.`,
        diagram: `THE UNIVERSAL 6-SLOT GRID (any object fits)
┌──────────┬──────────┬──────────┐
│ FUNCTION │ NEGATIVE │  SAFETY  │
│ core job │ overload │ emergenc.│
├──────────┼──────────┼──────────┤
│ USABILITY│ PERF/LIM │ EDGE/ENV │
│ comfort  │ load,life│ fire,heat│
└──────────┴──────────┴──────────┘
 + always start: WHO uses it, WHY?`,
        memoryHook: `Purpose → Function → Negative → Safety → Usability → Performance → Environment. Same grid for elevator, bottle, pen, ATM.`,
        hint: `Build a grid of test types and pour the object into it.`,
        tags: `test-design, practical, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `What makes a GOOD test case? Walk me through the fields of a test case template.`,
        answer: `A good test case is one a **new joiner can execute correctly without asking anyone**. Standard fields:

- **ID + Title** — unique, searchable (~TC_LOGIN_014~)
- **Precondition** — state before the test (user exists, logged out)
- **Steps** — numbered, atomic, one action per step
- **Test data** — exact values, where to get them
- **Expected result** — precise and observable ("dashboard shows username"), not "works fine"
- **Priority** — P1 (must run) to P4

==The title + expected result carry 80% of the quality. If those are vague, the case is dead weight.==`,
        answerHi: `Acha test case woh hai jo **naya joiner kisi se pooche bina sahi chala sake**. Standard fields:

- **ID + Title** — unique, searchable (~TC_LOGIN_014~)
- **Precondition** — test se pehle ki state (user exist karta hai, logged out hai)
- **Steps** — numbered, atomic, ek step ek kaam
- **Test data** — exact values, kahan se laaye
- **Expected result** — precise aur observable ("dashboard pe username dikhe"), "works fine" nahi
- **Priority** — P1 (zaroor chalao) se P4

==Title aur expected result mein 80% quality hoti hai. Woh vague hue to case bekaar hai.==`,
        explanation: `### The good vs bad table

| Field | Bad | Good |
|---|---|---|
| Title | "Test login" | "Verify error when password is wrong 3rd time (account locks)" |
| Precondition | (missing) | "User ~qa_test3@x.com~ exists, is logged out, 0 failed attempts so far" |
| Steps | "Login with wrong data" | 1. Open /login 2. Enter ~qa_test3@x.com~ 3. Enter wrong pwd 4. Click Sign in 5. Repeat 3× |
| Expected | "Should show error" | "3rd attempt: toast 'Account locked for 15 min'; email alert received; correct password now also rejected" |

The difference: the good version is **reproducible by a stranger**, and its expected result is **verifiable** — a stranger can say pass/fail without calling you.

### Rules the best teams follow

- **One scenario per case** — if a case has "and then also check...", split it
- **Steps are actions, not verifications** — keep expected results next to the step that proves them
- **No code/UI coupling in intent** — write "user sees their name" not "~header span[3]~ shows..." (that belongs in automation, not manual cases)
- **Test data separate from steps** — so data can grow (BVA values!) without rewriting steps
- **Traceable** — every case links to a requirement ID in the RTM; orphan cases get deleted or justified

### Review culture (the 3-yr marker)

Junior QA writes cases → senior QA reviews them against:

1. RTM coverage — every requirement has cases?
2. Negative & boundary cases present, not just happy paths?
3. Will a *new* person run these unaided?

> INTERVIEW: When asked "how many test cases have you written?", don't just give a
> number — add how you kept them ALIVE: "Suite of 800 cases; every release we
> deleted ~10% stale ones and added cases around new code. A suite that only grows
> becomes noise." That's pesticide-paradox awareness in action.`,
        explanationHi: `### Good vs bad table

| Field | Kharab | Acha |
|---|---|---|
| Title | "Test login" | "Galat password 3ri baar pe error verify (account lock)" |
| Precondition | (missing) | "~qa_test3@x.com~ user exist karta hai, logged out, 0 failed attempts" |
| Steps | "galat data se login karo" | 1. /login kholo 2. ~qa_test3@x.com~ dalo 3. galat pwd dalo 4. Sign in 5. 3× repeat |
| Expected | "error dikhna chahiye" | "3ri try: toast 'Account locked 15 min'; email alert; ab sahi password bhi reject" |

Farak: acha version **ajnabi bhi reproduce** kar sakta hai, aur uska expected result **verifiable** hai — koi stranger bhi bina aapse pooche pass/fail bol sakta hai.

### Best teams ke rules

- **Ek case = ek scenario** — case mein "aur phir yeh bhi check..." hai to tod do
- **Steps = actions, verification alag** — expected result usi step ke saath likho jo usko prove karta hai
- **Intent mein UI/code coupling nahi** — "user ko apna naam dikhe" likho, "~header span[3]~..." nahi (woh automation ka kaam hai)
- **Test data steps se alag** — taaki data badh sake (BVA values!) steps dobara likhe bina
- **Traceable** — har case requirement ID se juda RTM mein; anath cases delete ya justify

### Review culture (3-saal ka marker)

Junior QA cases likhta hai → senior QA review karta hai:

1. RTM coverage — har requirement ke cases hain?
2. Negative aur boundary cases hain, sirf happy paths nahi?
3. Koi *naya* insaan inhe bina madad chala sakta hai?

> INTERVIEW: "Kitne test cases likhe?" — sirf number mat do — batana unko ZINDA kaise
> rakha: "800 cases ki suite; har release pe ~10% stale delete, naye code ke around
> cases add. Sirf badhti suite shor ban jati hai." Yahi pesticide-paradox awareness hai.`,
        diagram: `TEST CASE ANATOMY
┌────────────────────────────────────┐
│ TC_LOGIN_014  [P1]                 │
│ Title: 3rd wrong pwd locks account │
├────────────────────────────────────┤
│ Precondition: user exists, 0 tries │
│ Steps:   1. open  2. email         │
│          3. wrong pwd  4. submit   │
│          5. repeat ×3              │
│ Data:    qa_test3@x.com / Xyz@12   │
│ Expected: lock toast + email alert │
│          + correct pwd now fails   │
└────────────────────────────────────┘
 Judged by: can a stranger run it
 and say pass/fail unaided?`,
        memoryHook: `A test case is a recipe for a stranger: preconditions = kitchen state, steps = recipe, expected result = photo of the dish.`,
        hint: `Reproducible by a new joiner, verifiable without asking you.`,
        tags: `manual-testing, test-case-design, frequently-asked`,
        difficulty: `EASY`,
      },
    ],
  },
]
