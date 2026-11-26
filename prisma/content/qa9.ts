import type { SeedQuestion } from './types'

// Extra questions for topics 29 & 30 — keyed by exact topic name.
export const qa9: Record<string, SeedQuestion[]> = {
  '29. QA: Manual Testing & STLC': [
    {
      question: `What is the difference between Positive and Negative testing? How much of each do you do?`,
      answer: `**Positive** — give VALID input, expect the system to do its job (login with correct password → dashboard).

**Negative** — give INVALID or abusive input, expect a graceful rejection (wrong password 3 times → clear error + account lock message).

==Negative testing is where a QA earns their salary — the happy path the developer already tried.==`,
      answerHi: `**Positive** — VALID input do, system ka kaam expect karo (sahi password se login → dashboard).

**Negative** — INVALID ya abusive input do, graceful rejection expect karo (3 baar galat password → clear error + lock message).

==Negative testing mein hi QA apni salary kamata hai — happy path developer ne khud try kar liya hota hai.==`,
      explanation: `### The security guard analogy

A guard checks two kinds of people:

- **Positive case** — an employee with a valid badge → wave through
- **Negative cases** — expired badge, someone else's badge, no badge, fake badge → stop politely

Most of the guard's skill is in the **second list**. Same for QA.

### Side by side

| | Positive | Negative |
|---|---|---|
| Input | Valid, expected | Invalid, missing, extreme, hostile |
| Expectation | Feature works | Clear error, no crash, no data leak |
| Found by | Developer (mostly) | QA (mostly) |
| Example (login) | Correct creds → dashboard | SQLi in password, empty fields, 20k-char email |

### How much of each?

- There is **one** happy path but **dozens** of ways to break — so negative cases naturally outnumber positive ones
- Practical split: cover every AC with at least one positive test, then go negative where damage is high — **money, data, security**
- New feature? Positive first (it must work at all). Mature feature? Negative and edge cases deepen it

> INTERVIEW: "How do you decide when to STOP adding negative cases?" — risk-based.
> Around payments and personal data, keep digging; around the profile avatar color picker, a few are enough.`,
      explanationHi: `### Security guard wali analogy

Guard do tarah ke log check karta hai:

- **Positive case** — employee valid badge ke saath → aane do
- **Negative cases** — expired badge, kisi aur ka badge, badge nahi, nakli badge → politely roko

Guard ki asli skill **dusri list** mein hai. QA bhi wahi hai.

### Side by side

| | Positive | Negative |
|---|---|---|
| Input | Valid, expected | Invalid, missing, extreme, hostile |
| Expectation | Feature kaam kare | Clear error, crash nahi, data leak nahi |
| Kisne pakda | Developer (zyadatar) | QA (zyadatar) |
| Example (login) | Sahi creds → dashboard | Password mein SQLi, khali fields, 20k-char email |

### Kitna kitna?

- **Ek** happy path hota hai, todne ke **das** tarike — isliye negative cases natural hi zyada hote hain
- Practical rule: har AC ka kam se kam ek positive test, phir wahan negative ghusein jahan nuksan bada ho — **paisa, data, security**
- Naya feature? Pehle positive (chale to na). Mature feature? Negative aur edge cases depth dete hain

> INTERVIEW: "Negative cases kab rokne hain?" — risk-based. Payments aur personal
> data ke aage khudte raho; avatar ka color picker chhod do thoda jaldi.`,
      diagram: `Input ──> [ System ]
           │
   ┌───────┴────────┐
   ▼                ▼
VALID            INVALID
(happy path)     (the fun part)
   │                │
expected:        expected:
feature works    graceful error
                 + no crash
                 + no data leak`,
      memoryHook: `Positive proves it works. Negative proves it survives. Devs do the first — you get paid for the second.`,
      hint: `Think about what a guard does: validating badge (positive) vs rejecting bad badges (negative).`,
      tags: `manual-testing, frequently-asked, test-types`,
      difficulty: `EASY`,
    },
    {
      question: `How do you plan Compatibility / Cross-Browser testing? How do you decide the matrix?`,
      answer: `Verify the app behaves the same across **browsers, OS, devices and screen sizes** — but only where your users actually are.

The matrix comes from **analytics**, not fear:

- **P1** (test every release): top browsers from Google Analytics — usually Chrome + Safari + one Android
- **P2** (automate): Firefox, Edge, common resolutions
- **P3** (risk-based / on demand): old browsers, exotic devices

==Analytics decides the matrix, not "test everything".==`,
      answerHi: `App har **browser, OS, device aur screen size** pe same behave kare — lekin sirf wahan jahan aapke users hain.

Matrix **analytics** se banti hai, dar se nahi:

- **P1** (har release pe test): Google Analytics ke top browsers — aamtaur pe Chrome + Safari + ek Android
- **P2** (automate): Firefox, Edge, common resolutions
- **P3** (risk-based / zarurat pe): purane browser, alag devices

==Matrix analytics decide karti hai, "sab test karo" nahi.==`,
      explanation: `### The food delivery analogy

One kitchen, three delivery modes — bike, car, on foot. The **food is the same**, but the journey differs. A leaky container survives the car but not the bike. Your web app is the food; browsers are the vehicles.

### Building the matrix — data sources

| Source | What it tells you |
|---|---|
| Google Analytics | Which browsers/OS/devices users ACTUALLY use |
| Past defect data | Where bugs historically leaked (often Safari/iOS) |
| Client contract | "Must support IE11" — even if analytics says nobody uses it |
| Market share | Fallback when analytics is missing |

### Execution plan

1. **P1 manual exploratory** — new features, on real devices for mobile
2. **P2 automation** — Selenium Grid or BrowserStack cross-browser suite in CI
3. **P3 on demand** — before a big release or after a risky UI change
4. **Responsive checks** — DevTools breakpoints (375 / 768 / 1440) rather than 20 physical devices

> WARNING: Safari + iOS is where most web bugs hide — date handling, input focus,
> CSS grid quirks. If analytics says 15% iPhone users, Safari is P1, not optional.`,
      explanationHi: `### Food delivery wali analogy

Ek kitchen, teen delivery modes — bike, car, paidal. **Khana same hai**, safar alag. Leak ho raha dabba car mein bach gaya, bike mein nahi. Web app khana hai; browsers wahi vehicles hain.

### Matrix banana — data kahan se

| Source | Kya batata hai |
|---|---|
| Google Analytics | Users asal mein kaunse browser/OS/device use karte hain |
| Purane defects ka data | Bugs historically kahan leak hue (aksar Safari/iOS) |
| Client contract | "IE11 support must hai" — chahe analytics kahe koi use nahi karta |
| Market share | Analytics na ho to fallback |

### Execution plan

1. **P1 manual exploratory** — naye features, mobile pe real devices pe
2. **P2 automation** — Selenium Grid ya BrowserStack cross-browser suite CI mein
3. **P3 zarurat pe** — bade release se pehle ya risky UI change ke baad
4. **Responsive checks** — DevTools breakpoints (375 / 768 / 1440), 20 physical devices nahi

> WARNING: Safari + iOS mein zyadatar web bugs chhupe hain — date handling, input
> focus, CSS grid quirks. Analytics kahe 15% iPhone users, to Safari P1 hai, optional nahi.`,
      diagram: `The compatibility pyramid

        /  P1  \\        manual, every release
       / Chrome \\       (real devices for mobile)
      /  Safari  \\
     /────────────\\
    /     P2      \\     automated, CI
   / FF / Edge /分辨率\\
  /──────────────────\\
 /        P3         \\  risk-based, on demand
/ IE11, old Android.. \\
‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾`,
      memoryHook: `Users vote with their browsers — check the analytics, then test the top of the pyramid first.`,
      hint: `How would you decide which browsers matter if the client says "test everything"?`,
      tags: `manual-testing, compatibility, test-planning`,
      difficulty: `MEDIUM`,
    },
    {
      question: `What is the difference between Static and Dynamic testing?`,
      answer: `**Static** — find defects WITHOUT running the code: requirement reviews, design walkthroughs, code inspections, SonarQube scans.

**Dynamic** — RUN the software and observe behaviour: functional testing, UAT, performance.

==A requirement bug caught in review costs minutes; caught in UAT it costs sprints. Static testing is the cheapest testing you will ever do.==`,
      answerHi: `**Static** — code chalaye BINA defects dhundo: requirement reviews, design walkthroughs, code inspections, SonarQube scans.

**Dynamic** — software ko CHALAKE dekho: functional testing, UAT, performance.

==Review mein pakda requirement bug minute leta hai; UAT mein pakda to poora sprint. Static testing sabse sasti testing hai.==`,
      explanation: `### The recipe analogy

- **Static** = reading the recipe on paper before cooking. "500g salt instead of 500g sugar" — you catch it without touching the stove.
- **Dynamic** = actually cooking and tasting. Some problems (oven too hot) only reveal themselves when you run it.

### Static testing types — by formality

| Type | Led by | Prep | Goal |
|---|---|---|---|
| Informal review | anyone | none | quick sanity |
| Walkthrough | author | none | shared understanding |
| Technical review | peers | material read | consensus on approach |
| Inspection | trained moderator | entry criteria, checklist | find MAX defects, measured |

### What QA finds in requirement reviews

- Ambiguity: "the page should load fast" — how fast, measured where?
- Missing NFRs: security, performance, browser support
- **Testability**: can this even be verified? If not — that is a requirement defect

### Why this matters for your interviews

Static testing is the backbone of **shift-left** — you test requirements and designs before a line of code exists.

> INTERVIEW: "Walkthrough vs Inspection?" — walkthrough is author-led, no entry
> criteria, aims at learning; inspection is moderator-led, checklist-driven,
> collects metrics, aims at maximum defect detection.`,
      explanationHi: `### Recipe wali analogy

- **Static** = pakane se pehle recipe paper pe padhna. "500g cheeni ki jagah 500g namak" — chulha chhue bina pakad liya.
- **Dynamic** = asal mein pakana aur chakhna. Kuch problems (oven zyada garam) chalane pe hi dikhti hain.

### Static testing ke types — formality ke hisaab se

| Type | Kisne lead | Prep | Goal |
|---|---|---|---|
| Informal review | koi bhi | kuch nahi | jaldi sanity |
| Walkthrough | author | kuch nahi | samajh banana |
| Technical review | peers | material padha | approach pe consensus |
| Inspection | trained moderator | entry criteria, checklist | MAX defects, measured |

### Requirement review mein QA kya pakadta hai

- Ambiguity: "page fast load hona chahiye" — kitna fast, kahan measure?
- Missing NFRs: security, performance, browser support
- **Testability**: verify ho hi nahi sakta? — to wahi requirement defect hai

### Interview ke liye

Static testing **shift-left** ki reedh ki haddi hai — code likhe se pehle requirements aur design test karna.

> INTERVIEW: "Walkthrough vs Inspection?" — walkthrough author-led, entry criteria
> nahi, seekhne ke liye; inspection moderator-led, checklist-driven, metrics
> collect karta hai, max defect pakadne ke liye.`,
      diagram: `Static vs Dynamic — when bugs are found

Requirement ──> Design ──> Code ──> Build ──> Test ──> Release
    │            │         │                   │
  review      design    SonarQube          dynamic
  (static)    review    scan (static)      testing
    │            │         │                   │
  ₹1           ₹3        ₹10                ₹100+   (relative fix cost)

        earlier = cheaper = static zone
        later   = costlier = dynamic zone`,
      memoryHook: `Static = read it. Dynamic = run it. Reviews are testing that never opens the app.`,
      hint: `Can you test something without executing it?`,
      tags: `manual-testing, static-testing, reviews, frequently-asked`,
      difficulty: `MEDIUM`,
    },
    {
      question: `Testing is done. What are test closure activities and what goes into a Test Summary Report?`,
      answer: `Closure = the disciplined wind-down:

- Confirm **exit criteria** are met, every defect has a status
- Archive artifacts (cases, results, reports, automation)
- Write the **Test Summary Report**
- Run the **lessons-learned** retro

The report = your cycle's receipt: scope tested, metrics, defects in/out, **residual risk**, sign-off.

==A test cycle without a closure report is a rumor, not a record.==`,
      answerHi: `Closure = disciplined bandobaast:

- **Exit criteria** confirm karo, har defect ka status clear ho
- Artifacts archive karo (cases, results, reports, automation)
- **Test Summary Report** likho
- **Lessons-learned** retro chalao

Report = cycle ka receipt: kya test hua, metrics, defects, **residual risk**, sign-off.

==Closure report ke bina test cycle awaaz hai, record nahi.==`,
      explanation: `### The exam analogy

You do not walk out of the exam hall the second you finish writing. You revise (exit criteria), tie your supplementary sheets (artifacts), and hand in the answer sheet properly (report). The invigilator needs PROOF you attempted everything — so does your stakeholder.

### Closure checklist

1. Exit criteria check — planned vs actual execution %, must-fix defects closed
2. Defect reconciliation — every logged defect is fixed / deferred-with-approval / rejected-with-reason
3. Artifacts archived — test cases, execution logs, automation reports in the repo, not someone's laptop
4. Test Summary Report written and circulated
5. Lessons-learned meeting — 30 minutes, action items not complaints

### Inside the Test Summary Report

| Section | What goes in |
|---|---|
| Objective & scope | What was tested, what was NOT |
| Test metrics | planned vs executed vs passed, pass rate |
| Defect summary | by severity, open vs closed, deferred list |
| Residual risk | What was not covered and why — the honest part |
| Conclusion | Go / no-go recommendation with reasons |

> TIP: Write the report WHILE testing, not after. A weekly snapshot means the final
> report takes 30 minutes instead of a painful Friday evening.`,
      explanationHi: `### Exam wali analogy

Exam khatam hote hi aap hall se nahi nikalte. Revision karte ho (exit criteria), supplementary sheets baandhte ho (artifacts), answer sheet theek se submit karte ho (report). Invigilator ko PROOF chahiye — stakeholder ko bhi.

### Closure checklist

1. Exit criteria check — planned vs actual execution %, must-fix defects closed
2. Defect reconciliation — har defect fixed / approved-deferred / reason-ke-saath-rejected
3. Artifacts archive — test cases, execution logs, automation reports repo mein, kisi ke laptop pe nahi
4. Test Summary Report likho aur circulate karo
5. Lessons-learned meeting — 30 minute, action items, complaint session nahi

### Test Summary Report ke andar

| Section | Kya jaata hai |
|---|---|
| Objective & scope | Kya test hua, kya NAHI hua |
| Test metrics | planned vs executed vs passed, pass rate |
| Defect summary | severity-wise, open vs closed, deferred list |
| Residual risk | Kya cover nahi hua aur kyun — imaandaar hissa |
| Conclusion | Go / no-go recommendation wajah ke saath |

> TIP: Report testing ke DAURAN likho, baad mein nahi. Weekly snapshot ka matlab —
> final report 30 minute ka kaam hai, painful Friday evening nahi.`,
      diagram: `Closure flow

  exit criteria met? ──no──> keep testing / renegotiate scope
        │yes
        ▼
  defect reconciliation (nothing in limbo)
        ▼
  archive artifacts (cases, logs, reports)
        ▼
  Test Summary Report ──> stakeholders
        ▼
  lessons learned ──> action items ──> next cycle's plan`,
      memoryHook: `Close the loop: criteria, defects, artifacts, report, retro — in that order.`,
      hint: `What would a stakeholder need to see to believe testing is genuinely finished?`,
      tags: `manual-testing, test-closure, reporting, stlc`,
      difficulty: `MEDIUM`,
    },
  ],

  '30. QA: Test Design Techniques': [
    {
      question: `What is Pairwise (all-pairs) testing? When do you use it and what tools help?`,
      answer: `When many parameters combine (browser × OS × payment), full coverage explodes: 4 × 3 × 4 = **48 tests**. Pairwise says: most bugs are triggered by a **single bad value or one bad PAIR** — so cover every pair of values at least once, and ~**12 tests** usually do it.

Tools: **Microsoft PICT**, Pairwiser, or AllPairs.

==Pairwise gives 100% pair coverage with a fraction of the tests — the smart shortcut when combinations explode.==`,
      answerHi: `Jab kai parameters combine hote hain (browser × OS × payment), full coverage phat jaata hai: 4 × 3 × 4 = **48 tests**. Pairwise kehta hai: zyadatar bugs **ek kharab value ya ek kharab JODI** se aate hain — to har pair ek baar cover karo, aamtaur pe ~**12 tests** kaafi.

Tools: **Microsoft PICT**, Pairwiser, AllPairs.

==Pairwise thode tests mein 100% pair coverage deta hai — combinations phatne pe kaam ki shortcut.==`,
      explanation: `### The pizza analogy

A pizza has 3 sizes × 4 crusts × 10 toppings = 120 combos. You do not need to eat all 120 to trust the kitchen. If the oven handles any size and any crust fine, and any topping with any crust fine — you have covered every PAIR. A bug caused by size+crust+topping TOGETHER is rare.

### The math that sells it

| Parameters | Full combination | Pairwise (approx) |
|---|---|---|
| 3 × 4 = 12 | 12 tests | 12 (same — few params, no win) |
| 4 × 3 × 4 = 48 | 48 tests | ~12-16 tests |
| 10 params × 4 values | 1,048,576 | ~30 tests |

More parameters → the gap becomes absurd. That last row is the money row.

### PICT in practice

Write a model file:

~~~
browser: chrome, firefox, safari, edge
os: win, mac, linux
payment: upi, card, nb, cod
~~~

Run ~pict model.txt > cases.txt~ and it emits a table — each row = one test configuration. Feed that CSV straight into a TestNG ~@DataProvider~ or a Selenium capability factory.

### When NOT to use pairwise

- **Known-risky interactions** — encryption/encoding combos, timezone × currency — go full combination there
- Safety-critical software — coverage standards may demand more

> INTERVIEW: "What does pairwise actually guarantee?" — every PAIR of parameter
> values appears in at least one test. It does NOT guarantee triple coverage.
> Say this precisely and you instantly sound senior.`,
      explanationHi: `### Pizza wali analogy

Pizza: 3 sizes × 4 crusts × 10 toppings = 120 combos. Kitchen pe bharosa karne ke liye 120 khaane ki zaroorat nahi. Oven kisi bhi size aur crust se nibhata hai, aur koi bhi topping kisi bhi crust ke saath theek hai — matlab har PAIR cover ho gaya. Size+crust+topping TEENO se milke bug aana rare hai.

### Jo math bikta hai

| Parameters | Full combination | Pairwise (approx) |
|---|---|---|
| 3 × 4 = 12 | 12 tests | 12 (same — kam params, faayda nahi) |
| 4 × 3 × 4 = 48 | 48 tests | ~12-16 tests |
| 10 params × 4 values | 10,48,576 | ~30 tests |

Zyada parameters → difference absurd ho jaata hai. Pehli baar dekhne wale ka reaction wahi last row kharidti hai.

### PICT practically

Model file likho:

~~~
browser: chrome, firefox, safari, edge
os: win, mac, linux
payment: upi, card, nb, cod
~~~

~pict model.txt > cases.txt~ chalao — table milegi, har row = ek test configuration. Wahi CSV seedha TestNG ~@DataProvider~ ya Selenium capability factory mein daal do.

### Pairwise kab NAHI

- **Known risky interactions** — encryption combos, timezone × currency — wahan full combination
- Safety-critical software — coverage standards zyada maangte hain

> INTERVIEW: "Pairwise guarantee kya hai?" — har parameter-value ka PAIR kam se kam
> ek test mein aata hai. TRIPLE coverage guarantee NAHI. Yeh precisely bolo to
> senior lagte ho turant.`,
      diagram: `Full combos vs pairs (browser x os x payment)

FULL (48):  chrome-win-upi, chrome-win-card, chrome-win-nb, ... x48
PAIRS: cover every (browser,os), (browser,payment), (os,payment)

  browser | os    | payment     <- ~12 rows covers ALL pairs
  --------|-------|--------
  chrome  | win   | upi
  firefox | win   | card
  safari  | mac   | nb
  ...     | ...   | ...

48 tests  ──pairwise──>  ~12 tests, same pair coverage`,
      memoryHook: `Bugs are lonely or in pairs — rarely in threes. Cover every pair, skip the crowd.`,
      hint: `If testing all combinations is 48 tests, what is the minimum that still covers every pair?`,
      tags: `test-design, pairwise, combinatorial, frequently-asked`,
      difficulty: `MEDIUM`,
    },
    {
      question: `What is Risk-Based Testing? How do you build a risk matrix and prioritize?`,
      answer: `Rank features by **risk = probability of failure × impact of failure**, then test the riskiest first and deepest.

- Payment checkout breaks → company loses money every minute → **test deep, test first**
- Avatar crop tool glitches → user mildly annoyed → **test if time permits**

==When time shrinks you never "test less" — you re-test the top of the risk list.==`,
      answerHi: `Features ko **risk = fail hone ka chance × fail hone ka nuksan** se rank karo, phir sabse risky ko pehle aur sabse gehraai se test karo.

- Payment checkout toota → company har minute paisa doobati hai → **pehle aur deep test**
- Avatar crop kharab → user thoda irritable → **time mile to test**

==Time kam padne pe "kam test karo" nahi hota — risk list ke top pe re-test hota hai.==`,
      explanation: `### The doctor analogy

A hospital triages: chest pain goes first, sprained ankle waits. Not because the ankle does not matter — but with limited doctors, treating the chest pain first saves lives. Limited QA time is your ER shift; the risk matrix is triage.

### The 2x2 matrix

| | Impact HIGH | Impact LOW |
|---|---|---|
| **Probability HIGH** | Test FIRST, deepest | Test normally |
| **Probability LOW** | Test before release | If time permits |

- **Impact** — money, data, legal, reputation
- **Probability** — new code, complex logic, third-party dependency, history of defects

### Where probability intel comes from

- Code churn — files that change every sprint are bug factories
- Defect history — module that leaked twice will leak a third time
- New tech / new integration — never exercised in production
- Dev confidence — "it is tricky" is a risk flag worth logging

### Keeping the matrix alive

~~~
Release start:  draft risk list with devs + PO (30 min)
Per sprint:     update — new feature? new vendor? incident? re-rank
Time crunch:    cut from the BOTTOM of the list, never silently
~~~

> WARNING: A risk list made once and never re-ranked is worse than none — it gives
> false confidence. Revisit every sprint review.`,
      explanationHi: `### Doctor wali analogy

Hospital triage karta hai: chest pain pehle, mocch ka dard baad mein. Isliye nahi ki mocch matter nahi karti — doctors limited hain, chest pain pehle sambhalna jaan bachata hai. QA ka limited time wahi ER shift hai; risk matrix wahi triage.

### 2x2 matrix

| | Impact HIGH | Impact LOW |
|---|---|---|
| **Probability HIGH** | PEHLE test, sabse deep | Normal test |
| **Probability LOW** | Release se pehle test | Time mile to |

- **Impact** — paisa, data, legal, reputation
- **Probability** — naya code, complex logic, third-party, purana defect record

### Probability ki khabar kahan se

- Code churn — jo files har sprint badalti hain wahi bug factory hain
- Defect history — do baar leak hua module toh teesri baar bhi karega
- Naya tech / naya integration — production mein kabhi nahi chala
- Dev ka confidence — "thoda tricky hai" — yeh risk flag hai, log kar lo

### Matrix zinda kaise rakhein

~~~
Release start:  devs + PO ke saath risk list draft (30 min)
Har sprint:     update — naya feature? naya vendor? incident? re-rank
Time crunch:    list ke BOTTOM se kaato, chupchap kabhi nahi
~~~

> WARNING: Ek baar bana ke kabhi update na hui risk list, bina wali se bhi bura
> hai — jhoota bharosa deti hai. Har sprint review mein dobara dekho.`,
      diagram: `Risk matrix (probability x impact)

  impact
  HIGH │  release-gate      │  TEST FIRST,
       │  tests             │  DEEPEST
       ├────────────────────┼──────────────
  LOW  │  if time permits   │  normal suite
       │                    │
       └────────────────────┴──────────────
         LOW                HIGH
              probability

  payment: impact=H, prob=M  -> top-right zone
  avatar:   impact=L, prob=L  -> bottom-left zone`,
      memoryHook: `Risk = how likely × how much it hurts. Cut from the bottom of the list, never silently.`,
      hint: `Two features break in production — payment gateway and the FAQ search bar. Which do you test deepest and why?`,
      tags: `test-design, risk-based, prioritization, frequently-asked`,
      difficulty: `MEDIUM`,
    },
    {
      question: `What is Use Case testing and how is it different from testing user stories?`,
      answer: `A **use case** describes an actor chasing a goal: main flow, alternate flows, exception flows. Each flow becomes at least one test.

- *Withdraw cash*: main (PIN ok → cash), alternate (wrong PIN → retry), exception (network down mid-transaction)

A **user story** is a slice of value ("As a user I can transfer money") — use cases add the **flow detail** underneath.

==One use case spawns a test family: every alternate and exception flow is a test waiting to be written.==`,
      answerHi: `**Use case** ek actor ka goal pechta hai: main flow, alternate flows, exception flows. Har flow kam se kam ek test banta hai.

- *Cash withdraw*: main (PIN sahi → cash), alternate (galat PIN → retry), exception (transaction ke beech network down)

**User story** value ka slice hai ("user ke roop mein paisa bhej sakta hoon") — use case uske neeche **flow ka detail** bharta hai.

==Ek use case poori test family banata hai: har alternate aur exception flow ek intezaar karta hua test hai.==`,
      explanation: `### The Google Maps analogy

"Ways to reach the office" is the goal. The **main flow** is the highway route. **Alternates** are the detours (metro, bike lane). **Exceptions** are the roadblocks (flooded underpass, cab cancelled). You know the city only when you know all three.

### Anatomy of a use case

~~~
Use case:   Withdraw cash
Actor:      Card holder
Precondition: Card valid, ATM has cash
Main flow:    insert card -> PIN ok -> choose amount -> dispense
Alternate:    wrong PIN (x2) -> prompt again
              amount > balance -> suggest lower amount
Exception:    network down after debit -> rollback, show apology
Postcondition: Balance reduced, cash in hand
~~~

### Flows to tests

| Flow | Test case |
|---|---|
| Main | Valid card + PIN + amount → cash + correct balance |
| Alternate | Wrong PIN twice → third attempt allowed, then card blocked |
| Alternate | Amount above balance → clear error, no partial dispense |
| Exception | Kill network after debit → money RETURNS, receipt prints |

### User story vs use case

| | User story | Use case |
|---|---|---|
| Size | small slice of value | full goal with flows |
| Format | As a... I want... so that... | actor, flows, pre/post |
| Lives in | backlog | design docs / acceptance criteria |
| QA use | negotiation of scope | the flows behind the AC |

> TIP: In Agile teams nobody hands you use cases. Write them yourself from the
> acceptance criteria — that table of flows IS your test design, and gaps in it
> are questions for the BA.`,
      explanationHi: `### Google Maps wali analogy

"Office kaise pahunche" — yeh goal hai. **Main flow** highway wala route hai. **Alternates** detour hain (metro, bike lane). **Exceptions** roadblock hain (underpass doob gaya, cab cancel). Teeno pata ho tab sheher pata hai.

### Use case ki anatomy

~~~
Use case:   Cash withdraw karna
Actor:      Card holder
Precondition: Card valid, ATM mein cash
Main flow:    card daalo -> PIN sahi -> amount chuno -> cash
Alternate:    galat PIN (2 baar) -> dobara poocho
              amount > balance -> kam amount suggest karo
Exception:    debit ke baad network down -> rollback, sorry message
Postcondition: Balance kam, haath mein cash
~~~

### Flows se tests

| Flow | Test case |
|---|---|
| Main | Valid card + PIN + amount → cash + sahi balance |
| Alternate | 2 baar galat PIN → teesra try allowed, phir card block |
| Alternate | Balance se zyada amount → clear error, adhha dispense nahi |
| Exception | Debit ke baad network kaat do → paisa WAPAS, receipt print |

### User story vs use case

| | User story | Use case |
|---|---|---|
| Size | value ka chhota slice | poora goal, flows ke saath |
| Format | As a... I want... so that... | actor, flows, pre/post |
| Kahan rehta | backlog | design docs / acceptance criteria |
| QA use | scope ka negotiation | AC ke peeche ke flows |

> TIP: Agile team aapko use case thodi degi. Khud likho acceptance criteria se —
> flows ki wahi table HI aapka test design hai, aur uske gaps BA ke liye sawaal hain.`,
      diagram: `Use case "Withdraw cash" as a tree

                 [ insert card ]
                       |
              valid? --no--> eject (exception)
                       |yes
                 [ enter PIN ]
              correct? --no(2x)--> retry (alternate)
                       |yes
                [ choose amount ]
         amount<=balance? --no--> suggest lower (alternate)
                       |yes
                 [ dispense cash ]
        network ok? --no--> rollback (exception)
                       |yes
                  cash + receipt`,
      memoryHook: `Main flow is the highway. Alternates are detours. Exceptions are roadblocks. Test all three roads.`,
      hint: `For an ATM withdrawal — what could go wrong besides the happy path?`,
      tags: `test-design, use-cases, frequently-asked`,
      difficulty: `EASY`,
    },
    {
      question: `Practical: design the COMPLETE test data for a registration form (name, email, password, phone, DOB). Show your method.`,
      answer: `Method = **EP + BVA per field, then cross-field and flow-level negatives**:

- Each field: 1 valid representative + boundary pair + invalid representative
- Cross-field: confirm-password mismatch, DOB in the future
- Flow-level: already-registered email, all fields empty, submit twice (duplicate account?)

==One well-designed data table replaces a hundred random attempts.==`,
      answerHi: `Method = **har field pe EP + BVA, phir cross-field aur flow-level negative**:

- Har field: 1 valid representative + boundary pair + invalid representative
- Cross-field: confirm-password mismatch, DOB future mein
- Flow-level: pehle se registered email, sab khali, do baar submit (duplicate account?)

==Ek achhi data table sau random koshishon ki jagah leti hai.==`,
      explanation: `### The field rules (assume)

~~~
name:     3-40 chars, letters + spaces
email:    valid format, must be unique
password: 8-16 chars, 1 upper, 1 digit, 1 special
phone:    exactly 10 digits, starts 6-9 (India)
DOB:      user must be 18+ (age >= 18 at registration)
~~~

### Per-field design (EP + BVA)

| Field | Valid | Boundaries | Invalid |
|---|---|---|---|
| name | ~Rahul Kumar~ | ~abc~ (3), ~abcd~ (4), 39, 40, **41** | ~ab~ (2), ~ab@1~ (bad chars), empty |
| email | ~rahul@test.com~ | — | ~rahul@~ , ~@test.com~, ~rahul..k@test~, spaces |
| password | ~Passw0rd!~ | 7, **8**, 9, 15, **16**, 17 | all-lower, no digit, no special |
| phone | ~9876543210~ | **9 digits**, 10, **11 digits** | letters, ~0123456789~ (starts 0), +91 prefix |
| DOB (age 18) | any adult date | exactly 18 today, 17y 364d | 17 years, tomorrow's date |

Note the pattern — **boundary PAIRS**: (min-1, min) and (max, max+1). Off-by-one bugs live exactly there.

### Cross-field and flow negatives

- **Cross-field**: password ≠ confirm password; DOB valid but underage; terms checkbox unticked
- **Flow**: submit with ALL fields empty → field-level errors, not a stack trace; registered email → "email exists" message (and NO password hint — security); double-click submit → one account, not two; refresh after submit → no duplicate

### How this becomes automation

~~~
@Test(dataProvider = "regData")
public void register(String name, String email, String pwd, String phone,
                     String dob, String expected) { ... }
~~~

The table above IS the data provider — same rows run manually first, then get automated.

> INTERVIEW: They will push — "what about 1000-char name? XSS in name? Unicode
> (Devanagari) name?" — have answers: max-length + sanitization + unicode are
> separate negative families, each gets one representative test.`,
      explanationHi: `### Field ke rules (maan lo)

~~~
name:     3-40 chars, letters + spaces
email:    valid format, unique hona chahiye
password: 8-16 chars, 1 upper, 1 digit, 1 special
phone:    exactly 10 digits, 6-9 se start (India)
DOB:      18+ (registration ke din age >= 18)
~~~

### Har field ka design (EP + BVA)

| Field | Valid | Boundaries | Invalid |
|---|---|---|---|
| name | ~Rahul Kumar~ | ~abc~ (3), ~abcd~ (4), 39, 40, **41** | ~ab~ (2), ~ab@1~ (kharab chars), khali |
| email | ~rahul@test.com~ | — | ~rahul@~ , ~@test.com~, ~rahul..k@test~, spaces |
| password | ~Passw0rd!~ | 7, **8**, 9, 15, **16**, 17 | sab-lower, digit nahi, special nahi |
| phone | ~9876543210~ | **9 digits**, 10, **11 digits** | letters, ~0123456789~ (0 se start), +91 |
| DOB (18) | koi bhi adult date | aaj exactly 18, 17y 364d | 17 saal, kal ki date |

Pattern dekho — **boundary JODI**: (min-1, min) aur (max, max+1). Off-by-one bugs wahin rehte hain.

### Cross-field aur flow negatives

- **Cross-field**: password ≠ confirm; DOB valid par underage; terms checkbox unticked
- **Flow**: SAB khali submit → field-level errors, stack trace nahi; registered email → "exists" message (password hint NAHI — security); double-click submit → ek account, do nahi; submit ke baad refresh → duplicate nahi

### Yeh automation kaise banta hai

~~~
@Test(dataProvider = "regData")
public void register(String name, String email, String pwd, String phone,
                     String dob, String expected) { ... }
~~~

Upar wali table HI data provider hai — pehle manually chalao, phir automate karo.

> INTERVIEW: Aage dhakenge — "1000-char name? name mein XSS? Unicode (Devanagari)
> naam?" — jawab ready rakho: max-length + sanitization + unicode alag negative
> families hain, har ek ka ek representative test.`,
      diagram: `One field, one mini-table (name: 3-40)

  invalid   | valid            | invalid
  (< 3)     | (3 ... 40)       | (> 40)
  ----------|------------------|----------
  "ab" ✗    | "abc" ✓ (min)    | 41 chars ✗
            | "Rahul" ✓        |
            | 40 chars ✓ (max) |

  x5 fields -> 5 mini-tables -> cross-field -> flow-level
  = a complete, defensible registration suite`,
      memoryHook: `Per field: EP + boundary pairs. Then cross-field. Then whole-flow. Never random attempts.`,
      hint: `For a 3-40 char name field, which exact lengths do you test?`,
      tags: `test-design, practical, ep, bva, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: '@DataProvider(name = "regData")\npublic Object[][] regData() {\n    return new Object[][] {\n        // name,        email,              password,     phone,       dob,         expected\n        {"Rahul Kumar", "rahul@t.com",      "Passw0rd!",  "9876543210", "2000-05-10", "PASS"},\n        {"ab",          "ab@t.com",         "Passw0rd!",  "9876543210", "2000-05-10", "NAME_ERR"},   // 2 chars < 3\n        {"abc",         "abc@t.com",        "Passw0rd!",  "9876543210", "2000-05-10", "PASS"},       // boundary min\n        {"rahul",       "not-an-email",     "Passw0rd!",  "9876543210", "2000-05-10", "EMAIL_ERR"},\n        {"rahul",       "rahul@t.com",      "pass",       "9876543210", "2000-05-10", "PWD_ERR"},    // 8-16 + rules\n        {"rahul",       "r2@t.com",         "Passw0rd!",  "12345",      "2000-05-10", "PHONE_ERR"},  // not 10 digits\n        {"rahul",       "r3@t.com",         "Passw0rd!",  "9876543210", "2025-01-01", "DOB_ERR"}     // underage\n    };\n}',
    },
    {
      question: `What is Cyclomatic Complexity? How do you compute it and why should QA care?`,
      answer: `The number of **independent paths** through a piece of code.

Three equivalent formulas:

- ~V(G) = E − N + 2~ (edges − nodes + 2)
- ~V(G) = P + 1~ (decision points + 1)
- ~V(G) = regions of the flow graph~

**QA payoff**: ~V(G)~ = the **minimum number of tests** for full branch coverage. A method with 3 ~if~ statements needs at least **4** tests.

==Cyclomatic complexity tells you the minimum test count AND smells out unmaintainable code (>10 = refactor).==`,
      answerHi: `Code ke through guzarne wale **independent paths** ki ginti.

Teen barabar formulas:

- ~V(G) = E − N + 2~ (edges − nodes + 2)
- ~V(G) = P + 1~ (decision points + 1)
- ~V(G) = flow graph ke regions~

**QA ka faayda**: ~V(G)~ = full branch coverage ke liye **minimum tests** ki sankhya. 3 ~if~ wale method ke kam se kam **4** tests chahiye.

==Cyclomatic complexity minimum test count batata hai AUR kharab code ki smell bhi (>10 = refactor).==`,
      explanation: `### The city map analogy

A city with no forks has exactly 1 route. Every roundabout (decision point) adds a new independent way through. Count the roundabouts, add 1 — that is how many distinct journeys exist. To say "I have driven this city", you must drive each journey once.

### Worked example

~~~
String fee(int age) {
    String r = "0";
    if (age < 5)  r = "free";        // decision 1
    if (age > 60) r = "half";        // decision 2
    if (r.equals("0")) r = "full";   // decision 3
    return r;
}
~~~

- Decisions: 3 → ~V(G) = 3 + 1 = **4**~
- Minimum tests: 1 that is free (age 2), 1 half (age 65), 1 full (age 30), 1 for the fourth path combination — e.g. a path where decisions interleave differently

### Three ways to compute (same answer)

| Method | Count what | Example above |
|---|---|---|
| Decisions + 1 | ~if~, ~while~, ~for~, ~case~, ~catch~, ~&&~, ~||~ | 3 + 1 = 4 |
| Edges − nodes + 2 | flow graph E and N | 9 − 7 + 2 = 4 |
| Regions | enclosed areas + outer | 4 |

Compound conditions count each: ~if (a && b)~ = **2** decisions.

### Why QA cares

1. **Test count floor** — you can defend "why 4 tests for this method" with math, not feelings
2. **Review radar** — ~V(G) > 10~ means the method is a bug nest; flag it for refactoring AND test it harder
3. **Tooling** — SonarQube reports it per method; JaCoCo coverage vs V(G) shows if paths are actually exercised

> INTERVIEW: "Two methods both V(G) = 4 — one has 3 sequential ifs, other has 3
> nested ifs. Same minimum tests?" — YES, V(G) is the same 4. But the nested one
> is harder to read and maintain — complexity measures paths, not readability.`,
      explanationHi: `### Sheher ke map wali analogy

Bina kisi modh wale sheher mein exactly 1 raasta hota hai. Har gol chakkar (decision point) ek naya independent raasta jodta hai. Gol chakkar gino, 1 jodo — utne alag safar hain. "Maine poora sheher chalaya hai" kehne ke liye har safar ek baar chalao.

### Worked example

~~~
String fee(int age) {
    String r = "0";
    if (age < 5)  r = "free";        // decision 1
    if (age > 60) r = "half";        // decision 2
    if (r.equals("0")) r = "full";   // decision 3
    return r;
}
~~~

- Decisions: 3 → ~V(G) = 3 + 1 = **4**~
- Minimum tests: ek free (age 2), ek half (age 65), ek full (age 30), aur chautha path combination

### Tin tarike ginne ke (jawab same)

| Method | Kya ginte ho | Upar wala example |
|---|---|---|
| Decisions + 1 | ~if~, ~while~, ~for~, ~case~, ~catch~, ~&&~, ~||~ | 3 + 1 = 4 |
| Edges − nodes + 2 | flow graph ka E aur N | 9 − 7 + 2 = 4 |
| Regions | band areas + bahar wala | 4 |

Compound conditions alag-alag gine jaate hain: ~if (a && b)~ = **2** decisions.

### QA ko kyun farak padta hai

1. **Test count ka floor** — "is method ke 4 tests kyun" — math se bolo, feeling se nahi
2. **Review radar** — ~V(G) > 10~ matlab method bug ka ghosla; refactor flag karo AUR deep test karo
3. **Tooling** — SonarQube har method pe report karta hai; JaCoCo coverage vs V(G) batata hai paths sach mein chale ya nahi

> INTERVIEW: "Do methods, dono V(G) = 4 — ek mein 3 sequential ifs, doosre mein 3
> nested ifs. Minimum tests same?" — HAAN, V(G) = 4 hi hai. Par nested wala padhna
> mushkil hai — complexity paths napta hai, readability nahi.`,
      diagram: `Flow graph of fee(int age)

      (start)
         |
     [age<5?]──yes──> r="free"
         |no               |
     [age>60?]──yes──> r="half"
         |no               |
     [r=="0"?]──yes──> r="full"
         |no               |
       (return)

nodes N=7, edges E=9  ->  V(G) = 9 - 7 + 2 = 4
decisions P=3         ->  V(G) = 3 + 1 = 4   (same!)
minimum branch tests  = 4`,
      memoryHook: `Every decision point adds a path. Decisions + 1 = your minimum test count.`,
      hint: `If a method has 2 ifs and one for loop, what is the minimum number of branch tests?`,
      tags: `test-design, white-box, cyclomatic-complexity, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: '// V(G) = decisions + 1 -> this method needs AT LEAST 5 branch tests\nString shipping(int total, boolean express, boolean international) {\n    String mode = "standard";\n    if (total > 999) mode = "free";              // decision 1\n    if (express) mode = mode + "-express";       // decision 2\n    if (international) mode = mode + "-intl";    // decision 3\n    if (total <= 0) throw new IllegalArgumentException(); // decision 4\n    return mode;\n}\n// SonarQube would report cyclomatic complexity = 5 here.\n// Test data must hit: free, express, intl, <=0 throws, and standard = 5 paths.',
    },
  ],
}
