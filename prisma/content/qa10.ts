import type { SeedQuestion } from './types'

// Extra questions for topics 31 & 32 — keyed by exact topic name.
export const qa10: Record<string, SeedQuestion[]> = {
  '31. QA: Agile & Scrum Testing': [
    {
      question: `What are the Agile Testing Quadrants? How do you use them to check test coverage of a sprint?`,
      answer: `A 2x2 map of ALL testing, on two axes: **business-facing vs technology-facing** and **supporting the team vs critiquing the product**.

- **Q1** (tech + support): unit, component tests — devs
- **Q2** (business + support): story tests, functional, UX — QA + dev
- **Q3** (business + critique): exploratory, UAT, usability — QA + users
- **Q4** (tech + critique): performance, security, recovery — QA + ops

==Use it as a gap checklist: a sprint with zero Q3/Q4 activity is a release waiting to surprise you.==`,
      answerHi: `Saari testing ka 2x2 naksha, do axis pe: **business-facing vs technology-facing** aur **team ko support vs product ko critique**.

- **Q1** (tech + support): unit, component tests — devs
- **Q2** (business + support): story tests, functional, UX — QA + dev
- **Q3** (business + critique): exploratory, UAT, usability — QA + users
- **Q4** (tech + critique): performance, security, recovery — QA + ops

==Gap checklist ki tarah use karo: jis sprint mein Q3/Q4 zero hai, wahi release surprise dene ke liye baithi hai.==`,
      explanation: `### The restaurant analogy

A kitchen team tastes as they cook (Q1, Q2 — supporting: catching problems early, helping build). But before service, someone must order the dish like a customer, send back a cold plate, and check the kitchen survives a Friday rush (Q3, Q4 — critiquing: judging the finished thing).

### The quadrants

| | Supports the team | Critiques the product |
|---|---|---|
| **Technology-facing** | Q1: unit, component, contract tests | Q4: performance, security, chaos, recovery |
| **Business-facing** | Q2: story tests, functional, examples | Q3: exploratory, UAT, usability |

### How a QA actually uses it

1. During sprint planning, list planned tests per quadrant
2. Ask the hard question: ==which quadrant is EMPTY this sprint?==
3. Empty Q2 → stories are not really tested against acceptance criteria
4. Empty Q3 → nobody is questioning the product — bugs will be found by users
5. Empty Q4 → non-functional risk is silently carried to release day

### Real sprint balance

~~~
Story: payment retries
Q1: dev unit tests for retry logic
Q2: API test - failed payment returns to pending state (AC check)
Q3: exploratory - double-click Pay during a slow network
Q4: perf - 500 concurrent retries don't duplicate charges
~~~

> INTERVIEW: Credit the model when asked — Brian Marick's original matrix,
> popularized as the Agile Testing Quadrants by Lisa Crispin and Janet Gregory.`,
      explanationHi: `### Restaurant wali analogy

Kitchen team pakate pakate chakhti hai (Q1, Q2 — support: jaldi pakadna, banane mein madad). Par service se pehle koi customer ki tarah order kare, thali thandi ho to bhejde, aur Friday ki bheed mein kitchen tikta hai ya nahi dekhe (Q3, Q4 — critique: banai cheez ka judgement).

### Quadrants

| | Team ko support | Product ko critique |
|---|---|---|
| **Technology-facing** | Q1: unit, component, contract tests | Q4: performance, security, chaos, recovery |
| **Business-facing** | Q2: story tests, functional, examples | Q3: exploratory, UAT, usability |

### QA asal mein kaise use karta hai

1. Sprint planning mein har quadrant ke planned tests likho
2. Sakht sawaal poocho: ==is sprint mein kaunsa quadrant KHALI hai?==
3. Q2 khali → stories AC ke against sach mein test nahi ho rahi
4. Q3 khali → product ko koi sawaal nahi pooch raha — bugs users dhoondhenge
5. Q4 khali → non-functional risk chupke release tak le ja rahe ho

### Asli sprint ka balance

~~~
Story: payment retries
Q1: dev ka retry logic unit test
Q2: API test - fail hone pe payment pending state mein aaye (AC check)
Q3: exploratory - slow network mein Pay pe double-click
Q4: perf - 500 concurrent retries pe charge duplicate na ho
~~~

> INTERVIEW: Model ka credit dena mat bhoolo — Brian Marick ka original matrix,
> Lisa Crispin aur Janet Gregory ne Agile Testing Quadrants banaya popular.`,
      diagram: `                    supports the team
                          |
        Q2                |              Q1
  business-facing         |        technology-facing
  story tests             |        unit tests
  functional, examples    |        component tests
  (manual + automated)    |        (automated, devs)
                          |
  ────────────────────────┼───────────────────────
  Q3                      |            Q4
  exploratory, UAT        |        performance
  usability               |        security, recovery
  (mostly manual)         |        (tools + automation)
                          |
                    critiques the product`,
      memoryHook: `Left side builds confidence, right side finds trouble. A healthy sprint touches all four.`,
      hint: `If a sprint only has unit tests and story tests, which quadrants are empty?`,
      tags: `agile, test-strategy, quadrants, frequently-asked`,
      difficulty: `MEDIUM`,
    },
    {
      question: `It's day 9 of a 10-day sprint. Dev finishes stories late and QA gets them tomorrow. What do you do?`,
      answer: `Triage, negotiate, and surface risk — never silently absorb it:

1. **Shrink to critical**: test each story's acceptance criteria first, skip gold-plating
2. **Negotiate scope** with the PO — descoping is THEIR call, not yours
3. **Ask for help**: another QA or a dev pair-reviews test results
4. **Log the sacrifice**: skipped cases become follow-up tickets, visible to all
5. **State residual risk** in sprint review, in writing

==Silently staying late and "testing everything badly" hides the process problem forever.==`,
      answerHi: `Triage karo, negotiate karo, risk dikhao — chupchap nigal mat jaao:

1. **Critical pe simto**: har story ke acceptance criteria pehle test karo, gold-plating chhodo
2. **PO se scope negotiate karo** — descoping unka call hai, aapka nahi
3. **Madad maango**: doosra QA ya dev test results pair-review kare
4. **Qurbani log karo**: chhode gaye cases follow-up tickets bane, sabko dikhein
5. **Residual risk** sprint review mein, likh kar bolo

==Chupchat late baith kar "sab kuch buri tarah test karna" process ka masla hamesha ke liye chhupa deta hai.==`,
      explanation: `### The airport analogy

A flight boards in 40 minutes and the kitchen has 100 meals to prepare. The chef does not attempt all 100 badly — they cook the first-class and diabetic meals first, tell the manager what will be late, and the manager decides what to cut. ==Communicate, then let the decision-owner decide.==

### The 5-step playbook

1. **Triage by risk, not by FIFO** — story order in Jira is not your test order. Payments before tooltips
2. **Negotiate with the PO** — "story C needs 2 days to test properly, 4 hours gets you the happy path only. Which do you want?" That is a business decision, made by the business owner
3. **Borrow hands** — a dev can run scripted regression while you do exploratory; review their results
4. **Make the cut visible** — every skipped case = a ticket with ~follow-up~ label. Invisible cuts become invisible production bugs
5. **Written residual risk** — "checkout edge cases untested; probability of escape: medium" in the review. No drama, just facts

### What NOT to do

- **Do not** fake test results to look complete — the one unforgivable QA sin
- **Do not** make "hero overtime" the routine fix — if it repeats 3 sprints in a row, the problem is WIP limits and dev-test handoff, raise it in the retro
- **Do not** unilaterally descope — that oversteps your role and burns trust

> INTERVIEW: Expect the follow-up — "what if the release still ships?" — answer:
> risk sign-off by PO, staging smoke on the top flows, and the follow-up tickets
> first in the next sprint. You cannot stop a release; you can make sure nobody
> can say they were not warned.`,
      explanationHi: `### Airport wali analogy

Flight 40 minute mein board karegi, kitchen mein 100 meals. Chef 100 buri tarah nahi banata — pehle first-class aur diabetic meals, manager ko batata hai kya late hoga, aur manager decide karta hai kya kaatna hai. ==Communicate karo, phir faisla karne wale ko faisla karne do.==

### 5-step playbook

1. **Risk se triage, FIFO se nahi** — Jira mein story ka order aapka test order nahi. Payments pehle, tooltips baad mein
2. **PO se negotiate** — "story C ko theek se test karne ke liye 2 din, 4 ghante mein sirf happy path milega. Kya chahiye?" Business decision, business owner kare
3. **Haath udhaar lo** — ek dev scripted regression chala sakta hai jab aap exploratory karo; unke results review karo
4. **Kaata hua dikhe** — har chhoda gaya case = ~follow-up~ label wala ticket. Chhupa hua cut = chhupa hua production bug
5. **Residual risk likhit mein** — review mein: "checkout edge cases untested; escape ka chance: medium". Drama nahi, facts

### Kya NAHI karna

- Results **fake mat karo** — QA ka ek na maaf gunaah
- **Hero overtime** ko routine fix mat banao — 3 sprint chal raha hai to problem WIP limits aur dev-test handoff mein hai, retro mein uthao
- **Akela descope mat karo** — role se bahar, bharosa khatam

> INTERVIEW: Aage poochenge — "release phir bhi ship ho rahi hai to?" — jawab:
> PO ka risk sign-off, staging pe top flows ka smoke, aur follow-up tickets
> agle sprint mein sabse pehle. Aap release rok nahi sakte; ensure kar sakte ho
> ki koi "warn nahi kiya" na bole.`,
      diagram: `Day 9 of 10, 3 stories landed late

  [ story A - payment ]  [ story B - export ]  [ story C - tooltip ]
        |                       |                    |
     risk: HIGH            risk: MEDIUM          risk: LOW
        |                       |                    |
     AC tests +           happy path +           log ticket,
     edge cases           1 negative             next sprint
        |                       |
  ──────┴───────────────────────┴──────────> PO decides: C dropped?
                                             retro: why did dev slip 3 days?`,
      memoryHook: `Triage by risk, negotiate scope with the PO, log every cut, put residual risk in writing.`,
      hint: `When time is fixed and work is not, whose decision is it to cut scope?`,
      tags: `agile, frequently-asked, process, prioritization`,
      difficulty: `MEDIUM`,
    },
    {
      question: `What do you check as QA during backlog refinement? What is INVEST?`,
      answer: `Refinement = shaping stories BEFORE the sprint. QA's job: make every story **testable** before it is committed.

**INVEST** — a good story is:

- **I**ndependent, **N**egotiable, **V**aluable, **E**stimable, **S**mall, **T**estable

QA's biggest win: catch the untestable story now — "make it fast" with no number is not testable.

==A 30-minute refinement question saves a mid-sprint crisis.==`,
      answerHi: `Refinement = sprint se PEHLE stories ko shape karna. QA ka kaam: har committed story **testable** banwana.

**INVEST** — achhi story:

- **I**ndependent, **N**egotiable, **V**aluable, **E**stimable, **S**mall, **T**estable

QA ka sabse bada catch: abhi pakdo untestable story ko — "fast karo" bina number ke testable nahi hai.

==30 minute ka refinement sawaal sprint ke beech ka crisis bachata hai.==`,
      explanation: `### The IKEA analogy

IKEA gives you a parts list, a picture, and steps BEFORE you start screwing. Refinement is the parts list for a story. If the allen key is missing from the list, you want to know at the store, not with a half-built wardrobe at 11 pm.

### QA's refinement checklist

| INVEST letter | QA question in the meeting |
|---|---|
| **I**ndependent | "Can we test this without story X landing first?" |
| **N**egotiable | "Is this a solution or a need? Can we discuss the how?" |
| **V**aluable | "Who uses this? What changes for them?" |
| **E**stimable | "Do we know the rules well enough to estimate testing?" |
| **S**mall | "Can this fit in one sprint INCLUDING test time?" |
| **T**estable | "What are the acceptance criteria? How do we PROVE it works?" |

### What QA brings to the table

- **AC drafts** — propose acceptance criteria; devs refine, BA approves
- **Edge cases surfaced early** — "what if the network drops mid-upload?" — now, not on day 8
- **NFRs** — performance and security needs attached to the story
- **Test data and env needs** — "this needs a sandbox UPI credentials — 2-week lead time, raise it today"
- **Estimation input** — testing effort counted in the story points, not discovered after

> TIP: Push for **3-amigo sessions** (BA + dev + QA, 15 minutes per story). The
> cheapest defect-prevention meeting that exists — most "mid-sprint surprises"
> die right there.`,
      explanationHi: `### IKEA wali analogy

IKEA shuru karne se PEHLE parts list, tasveer aur steps deta hai. Refinement story ka wahi parts list hai. Allen key list mein nahi hai to store mein hi pata chalna chahiye — raat 11 baje aadha wardrobe ke saath nahi.

### QA ka refinement checklist

| INVEST letter | Meeting mein QA ka sawaal |
|---|---|
| **I**ndependent | "Story X ke bina test ho sakta hai?" |
| **N**egotiable | "Yeh solution hai ya zaroorat? 'kaise' pe baat ho sakti hai?" |
| **V**aluable | "Kaun use karega? Unke liye kya badlega?" |
| **E**stimable | "Rules utne clear hain ki test estimate kar sakein?" |
| **S**mall | "Test time SAMET ek sprint mein fit hoga?" |
| **T**estable | "Acceptance criteria kya hain? KAISE PROVE karenge?" |

### QA table pe kya laata hai

- **AC drafts** — acceptance criteria propose karo; devs refine karein, BA approve
- **Edge cases jaldi** — "upload ke beech network gir gaya to?" — abhi, day 8 pe nahi
- **NFRs** — performance aur security needs story ke saath chipkao
- **Test data aur env** — "sandbox UPI credentials chahiye — 2 hafte ka lead time, aaj raise karo"
- **Estimation ka hissa** — testing effort story points mein gina jaata hai, baad mein discover nahi hota

> TIP: **3-amigo sessions** maango (BA + dev + QA, har story 15 minute). Sabse
> sasti defect-prevention meeting — zyadatar "mid-sprint surprises" wahin marte hain.`,
      diagram: `The 3 amigos huddle (15 min per story)

     BA                DEV                QA
  knows the WHY     knows the HOW     knows the BREAKS
      \                 |                 /
       \                |                /
        ▼               ▼               ▼
      story + acceptance criteria + edge cases
                     |
        story enters sprint ALREADY testable

without it: story enters sprint vague
            -> day 8: "wait, what did they mean by fast?"`,
      memoryHook: `INVEST, and the T is yours: Testable. No acceptance criteria = no sprint commitment.`,
      hint: `A story says "the search should be fast". Which INVEST letter is screaming?`,
      tags: `agile, refinement, invest, frequently-asked`,
      difficulty: `MEDIUM`,
    },
    {
      question: `How does REGRESSION fit into Agile? Describe your sprint-level regression strategy.`,
      answer: `You cannot manually re-test everything every sprint — the strategy is the **test pyramid + cadence**:

- **Per commit**: fast unit + API smoke (minutes, in CI)
- **Nightly**: full API/service regression, automated
- **Sprint end**: automated UI smoke + manual exploratory on new areas
- **Pre-release**: full UI regression on staging + impacted-area deep tests

==In Agile, regression is not a phase at the end — it is a layer that runs continuously.==`,
      answerHi: `Har sprint manually sab dobara test nahi kar sakte — strategy hai **test pyramid + cadence**:

- **Per commit**: tez unit + API smoke (minute mein, CI ke andar)
- **Nightly**: poora API/service regression, automated
- **Sprint end**: automated UI smoke + naye areas pe manual exploratory
- **Pre-release**: staging pe poora UI regression + impacted-area deep tests

==Agile mein regression end ka phase nahi — continuously chalne wali layer hai.==`,
      explanation: `### The gym analogy

You do not do a full body checkup every day. Daily: brushing teeth (fast checks). Monthly: blood work (deeper). Yearly: full scan. Regression testing works the same — **frequency inversely proportional to cost and depth**.

### The pyramid and what lives where

~~~
        /  UI  \\       few E2E journeys: login-checkout-refund
       /--------\\      (slow, flaky, expensive -> keep THIN)
      /   API   \\     business-rule regression: orders, payments,
     /------------\\    calculations (fast, stable -> BULK lives here)
    /   Unit     \\   dev-owned (QA influences via review)
   ‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾
~~~

### Cadence table

| When | What runs | Who | Time |
|---|---|---|---|
| Per commit | unit + API smoke (top 20 flows) | CI | < 10 min |
| Nightly | full API regression + UI smoke | CI, scheduled | 1-2 h |
| Sprint end | new-feature exploratory + impacted UI | QA | 1-2 days |
| Pre-release | full regression on staging, config tests | QA + CI | days |

### How do you know what "impacted" means?

- Map automated tests to modules/stories via **tags** (~@checkout~, ~@search~)
- A change in the payment service? Run ~@checkout~ + ~@payment~ suites first
- Keep the mapping alive in code review — a PR touching service X must say which suites cover X

> WARNING: automation debt grows silently. If every sprint the answer is "no time
> to automate", the manual mountain never shrinks. Budget a fixed slice — 20% of
> QA capacity every sprint — for converting the previous sprint's regression into
> automated suites.`,
      explanationHi: `### Gym wali analogy

 roz full body checkup nahi karte. Daily: brush (tez check). Monthly: blood test (deep). Yearly: full scan. Regression bhi waise hi — **frequency ulata hai cost/depth ke**.

### Pyramid aur kya kahan rehta hai

~~~
        /  UI  \\       kuch hi E2E journeys: login-checkout-refund
       /--------\\      (dheema, flaky, mehenga -> PATLA rakho)
      /   API   \\     business-rule regression: orders, payments,
     /------------\\    calculations (tez, stable -> BULK yahan)
    /   Unit     \\   dev ka (QA review se influence)
   ‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾
~~~

### Cadence table

| Kab | Kya chalta hai | Kaun | Time |
|---|---|---|---|
| Per commit | unit + API smoke (top 20 flows) | CI | < 10 min |
| Nightly | poora API regression + UI smoke | CI, scheduled | 1-2 ghante |
| Sprint end | naye features exploratory + impacted UI | QA | 1-2 din |
| Pre-release | staging pe poora regression, config tests | QA + CI | din |

### "Impacted" kaise pata chale?

- Automated tests ko modules/stories se **tags** se jodo (~@checkout~, ~@search~)
- Payment service badla? ~@checkout~ + ~@payment~ suite pehle chalao
- Mapping code review mein zinda rakho — service X chhue wale PR mein likha ho ki kaunsi suite X cover karti hai

> WARNING: Automation ka karza chupke badhta hai. Har sprint ka jawab "automate
> karne ka time nahi" hai to manual ka pahad kabhi nahi ghatgega. Fixed slice
> rakkho — QA capacity ka 20% har sprint — pichle sprint ka regression automate
> karne mein.`,
      diagram: `Continuous regression in a sprint

 commit ──> unit + API smoke (10 min) ──┐
    (many/day)                          │ green?
                                         ▼
 night ──> full API regression + UI smoke (CI cron)
    │
 day 8 ──> exploratory on new stories (QA brain)
    │
 day 10 ──> sprint review ──> merge to release branch
    │
 pre-release ──> full staging regression ──> GO / NO-GO

frequency: high ▓▓▓▓▓▓▓▓  cost: low
           low  ▓         cost: high`,
      memoryHook: `Regression is a heartbeat, not a funeral: fast checks constantly, deep checks occasionally.`,
      hint: `Which regression runs automatically while you sleep?`,
      tags: `agile, regression, automation-pyramid, frequently-asked`,
      difficulty: `MEDIUM`,
    },
  ],

  '32. QA: API Testing & Postman': [
    {
      question: `How do you test API SECURITY? Give your checklist (IDOR, broken auth, mass assignment...).`,
      answer: `My core checklist:

- **Broken auth**: missing token → 401, expired token → 401, tampered signature → 401
- **IDOR** (the big one): user A's token + user B's ~orderId~ → must be **403**, never 200
- **Mass assignment**: send ~role: "admin"~ in the PUT body → role must NOT change
- **Injection**: SQLi/XSS payloads in every input field
- **Data exposure**: passwords, internal IDs, PII in responses

==IDOR is the #1 API bug a QA catches: swap the IDs and see who else's data leaks.==`,
      answerHi: `Mera core checklist:

- **Broken auth**: token nahi → 401, expired token → 401, sign tampered → 401
- **IDOR** (sabse bada): user A ka token + user B ka ~orderId~ → **403** chahiye, 200 kabhi nahi
- **Mass assignment**: PUT body mein ~role: "admin"~ bhejo → role badalna NAHI chahiye
- **Injection**: har input field mein SQLi/XSS payloads
- **Data exposure**: response mein password, internal ID, PII nahi

==IDOR wo #1 API bug hai jo QA pakadta hai: ID badal ke dekho kiska data leak ho raha hai.==`,
      explanation: `### The hotel keycard analogy

Your keycard (token) opens YOUR room, not room 502. If you can walk to room 502, try your card, and the door opens — that is IDOR. The hotel validated the card but never checked it against THE ROOM.

### The checklist, testable

| Check | How I test | Expected |
|---|---|---|
| No token | strip the ~Authorization~ header | 401 |
| Expired token | use a token past expiry | 401 |
| IDOR | user A token + user B's resource ID | **403 / 404**, never 200 |
| Mass assignment | add ~role~, ~isVerified~, ~price~ fields to PUT body | ignored / 400 |
| SQL injection | ~admin'--~ in login, ~1 OR 1=1~ in query params | sanitized, 400 |
| XSS stored | ~script~ tag in profile name field | escaped on GET |
| Verbose errors | trigger a 500 | generic message, no stack trace |
| Rate limit | burst 200 requests | 429 (throttling works) |

### The IDOR deep-dive (interviewers probe here)

~~~
1. Login as user A -> GET /orders/1001  -> 200 (own order, fine)
2. Login as user B -> GET /orders/1001  -> ???
   - 200 = IDOR! B read A's order       -> CRITICAL bug
   - 403 = correct (knows it exists, denies)
   - 404 = also fine (hides existence)
3. Repeat for PUT/DELETE - read AND write both!
~~~

IDOR is invisible in the UI — the UI never shows you someone else's order ID. ==You only catch it by attacking the API directly.== That is exactly why API security testing is a QA skill, not an optional one.

> WARNING: test only on staging with your own test accounts, and tell the team
> before you run injection payloads — a pentest surprise helps nobody.`,
      explanationHi: `### Hotel keycard wali analogy

Aapki keycard (token) AAPKA kamra kholti hai, room 502 nahi. Agar aap room 502 pe jaake card lagao aur darwaza khul jaaye — yeh IDOR hai. Hotel ne card validate kiya, par US KAMRE se check nahi kiya.

### Checklist, test-able

| Check | Main kaise test karta hoon | Expected |
|---|---|---|
| Token nahi | ~Authorization~ header hatao | 401 |
| Expired token | expiry ke baad ka token use karo | 401 |
| IDOR | user A token + user B ka resource ID | **403 / 404**, 200 kabhi nahi |
| Mass assignment | PUT body mein ~role~, ~isVerified~, ~price~ daalo | ignore / 400 |
| SQL injection | login mein ~admin'--~, query param mein ~1 OR 1=1~ | sanitize, 400 |
| XSS stored | profile name mein ~script~ tag | GET pe escape |
| Verbose errors | 500 trigger karo | generic message, stack trace nahi |
| Rate limit | 200 requests burst karo | 429 |

### IDOR deep-dive (yahi pe interviewer khudta hai)

~~~
1. User A login -> GET /orders/1001  -> 200 (apna order, theek)
2. User B login -> GET /orders/1001  -> ???
   - 200 = IDOR! B ne A ka order padh liya -> CRITICAL
   - 403 = sahi (existence batayi, mana kiya)
   - 404 = bhi theek (existence chhupayi)
3. PUT/DELETE pe bhi karo - read AUR write dono!
~~~

IDOR UI mein dikhta hi nahi — UI aapko kisi aur ka order ID dikhata hi nahi. ==Yeh sirf direct API pe attack karke pakda jaata hai.== Isi liye API security testing QA ki skill hai, optional nahi.

> WARNING: Sirf staging pe, apne test accounts se test karo, aur injection
> payloads chalane se pehle team ko bata do — achanak pentest kisi ka kaam nahi
> aata.`,
      diagram: `IDOR in one picture

   User B (attacker)          Server
        |                       |
        |--- GET /orders/1001   |
        |    (token: user B)    |
        |                       |-- check token? valid. room? ...skipped!
        |<-- 200 + ORDER DATA --|   <-- BUG (IDOR)
        |                       |
   correct behaviour:
        |<-- 403 Forbidden -----|   door checked against YOUR room`,
      memoryHook: `Swap the ID, keep your token. 200 = leak, 403/404 = safe.`,
      hint: `You have user A's token and user B's order ID. What request do you send first?`,
      tags: `api-testing, security, idor, frequently-asked`,
      difficulty: `HARD`,
    },
    {
      question: `What is Contract Testing? How is it different from end-to-end integration testing?`,
      answer: `Consumer and provider agree on a **contract** (expected schema: fields, types, mandatory/optional). Then:

- **Consumer tests** run against a mock that honours the contract
- **Provider** runs a verification: "my real API still satisfies every consumer contract"

Tools: **Pact**, Spring Cloud Contract; lightweight version: JSON Schema validation.

==Contract testing lets both teams deploy independently — the integration breaks BEFORE production, in CI, not on release night.==`,
      answerHi: `Consumer aur provider ek **contract** pe settle hote hain (expected schema: fields, types, mandatory/optional). Phir:

- **Consumer ke tests** contract maanne wale mock ke against chalte hain
- **Provider** verification chalata hai: "meri asli API har consumer ka contract poori karti hai"

Tools: **Pact**, Spring Cloud Contract; halka version: JSON Schema validation.

==Dono teams alag-alag deploy kar sakte hain — integration production se PEHLE, CI mein tootta hai, release night pe nahi.==`,
      explanation: `### The charger analogy

Phone makers and charger makers agree on the **USB-C spec** (the contract). A phone maker tests against the spec, not against every charger on earth. A charger maker proves their output matches the spec. Nobody needs a warehouse of every phone+charger combination — the spec guarantees compatibility.

### The problem it solves

Without contracts: provider renames ~orderId~ to ~id~ in v2 → consumer's parser breaks → discovered **on release night**, in the shared staging environment, during the end-to-end test, while everyone is tired.

With contracts: provider's CI runs ~pact verify~ → the rename **fails the provider's build** the same afternoon it was written.

### How Pact works (the loop)

~~~
Consumer team                    Provider team
     |                                  |
  write tests against                 publish
  a MOCK (pact stub)                  the API
     |                                  |
  generates pact.json  ──broker──>  mvn verify
  "I need orderId: string"            runs consumer's
     |                                pacts against
     |                                REAL provider
     |                                  |
  CI green: deploy free            fails? -> rename blocked!
~~~

### Contract vs E2E integration

| | Contract testing | End-to-end |
|---|---|---|
| Environment | none (mock) + provider CI | shared staging, all services up |
| Speed | seconds | minutes to hours |
| Flakiness | low | high (many moving parts) |
| Catches | schema breaks | business flow breaks |
| Coverage per test | one integration point | whole journey |

They are **complements**: contracts kill schema surprises cheaply; a few E2E journeys still validate the business flow end to end.

> INTERVIEW: "We already have E2E, why contracts?" — because E2E tests only run
> when BOTH services are deployed, in one shared env, slowly and flakily.
> Contracts fail the build the moment the breaking change is written.`,
      explanationHi: `### Charger wali analogy

Phone aur charger banane wale **USB-C spec** (contract) pe settle karte hain. Phone maker har charger ke against nahi test karta — spec ke against karta hai. Charger maker apna output spec se match sabit karta hai. Poore phone+charger ka godown nahi chahiye — spec compatibility guarantee karta hai.

### Yeh kya masla suljhata hai

Contract ke bina: provider v2 mein ~orderId~ ko ~id~ kar deta hai → consumer ka parser toot gaya → pakda gaya **release night** ko, shared staging mein, E2E test ke dauran, sab thake hue.

Contract ke saath: provider ka CI ~pact verify~ chalata hai → rename usi dopahar **provider ka build fail** kar deta hai.

### Pact ka loop

~~~
Consumer team                     Provider team
     |                                  |
  MOCK (pact stub) ke                  API
  against tests likho                  publish karo
     |                                  |
  pact.json banta ──broker──>         mvn verify
  "mujhe orderId: string chahiye"      consumer ke
     |                                 pacts ASLI
     |                                 provider pe
     |                                  |
  CI green: azaad deploy             fail? -> rename block!
~~~

### Contract vs E2E

| | Contract testing | End-to-end |
|---|---|---|
| Environment | nahi (mock) + provider CI | shared staging, sab services up |
| Speed | seconds | minute se ghante |
| Flakiness | kam | zyada (kai moving parts) |
| Pakadta hai | schema tootna | business flow tootna |
| Ek test ka coverage | ek integration point | poora journey |

Dono **complement** hain: contract sasti mehngi surprises maarta hai; kuch E2E journeys business flow ko poora validate karte hain.

> INTERVIEW: "E2E already hai, contract kyun?" — E2E tab chalta hai jab DONO
> services deploy hon, ek shared env mein, dheere aur flaky. Contract breaking
> change likhte hi build fail karta hai.`,
      diagram: `Without contracts:

 provider renames field ──> deploys ──> staging E2E fails ──> release night fire

With contracts:

 provider renames field ──> CI: pact verify FAILS ──> fix same afternoon ──> zzz

 mock ─(consumer tests)── pact.json ──> broker ──> provider verify
  ^                                                     |
  └────────── schema drift blocked at source ───────────┘`,
      memoryHook: `E2E checks the journey; contracts check the promises. Fail them in CI, not on release night.`,
      hint: `A provider renames a response field. Which test fails FIRST in a contract-testing setup — and whose CI is it?`,
      tags: `api-testing, contract-testing, pact, frequently-asked`,
      difficulty: `HARD`,
    },
    {
      question: `How do you test a GraphQL API? What is different from testing REST?`,
      answer: `One **POST /graphql** endpoint; the CLIENT writes the query and asks for exactly the fields it needs. So you test **queries and mutations**, not endpoints.

Key differences to verify:

- Response is **200 even on errors** — check the ~errors~ array
- **No over-fetching** — query asks for 2 fields, response has exactly 2
- **Depth/complexity limits** — deeply nested query should be rejected (DoS protection)

==In GraphQL the client builds the query — so you test queries, not URLs.==`,
      answerHi: `Ek hi **POST /graphql** endpoint; **CLIENT** query likhta hai aur exactly wahi fields maangta hai jo chahiye. Isliye aap **queries aur mutations** test karte ho, endpoints nahi.

Jo farak check karna hai:

- Error pe bhi response **200** aata hai — ~errors~ array dekho
- **Over-fetch nahi** — query 2 field maangti hai, response mein exactly 2
- **Depth/complexity limit** — gehri nested query reject honi chahiye (DoS protection)

==GraphQL mein client query banata hai — to aap queries test karte ho, URLs nahi.==`,
      explanation: `### The thali analogy

REST is a fixed thali — the kitchen decides the portions; you get the whole plate whether you want dessert or not. GraphQL is **order-by-item** — you ask for exactly dal, rice and one roti, and that is all that arrives. Testing must confirm the kitchen respects the order, not the menu.

### REST vs GraphQL — QA view

| | REST | GraphQL |
|---|---|---|
| Endpoints | many (~GET /orders/1~) | one (~POST /graphql~) |
| Response shape | server decides | client's query decides |
| Error status | 404 / 400 / 500 | **200 with ~errors~ array** |
| Over-fetch | common | should be zero |
| Input | params + body | query + variables |

### My test checklist

1. **Query correctness** — valid query returns exact requested fields (no extra, no missing)
2. **Error shape** — bad field / bad type → 200 + ~errors~ array with message, path, locations
3. **Mutations** — create/update actually persist + return what they promise
4. **Variables** — pass inputs via ~variables~ (like params), verify injection is sanitized
5. **Authorization per field** — user without ~ADMIN~ role must not read ~users { salary }~
6. **Depth attack** — 100-level nested ~friends of friends~ query → rejected (complexity limit)
7. **Introspection** — should be **disabled in production** (it maps your whole API for attackers)

> WARNING: The classic GraphQL QA trap — asserting on status code only. A query
> for a missing order returns 200 with ~errors: [...]~. Your assertion must check
> BOTH ~data~ and ~errors~.`,
      explanationHi: `### Thali wali analogy

REST fixed thali hai — kitchen portion decide karta hai; dessert chahiye ya nahi, poora plate aata hai. GraphQL **item-by-item order** hai — sirf dal, chawal ek roti maanga, wahi aayega. Testing mein confirm karna hai kitchen ORDER ko maane, menu ko nahi.

### REST vs GraphQL — QA nazariya

| | REST | GraphQL |
|---|---|---|
| Endpoints | kai (~GET /orders/1~) | ek (~POST /graphql~) |
| Response ka shape | server decide karta hai | client ki query decide karti hai |
| Error status | 404 / 400 / 500 | **errors array ke saath 200** |
| Over-fetch | aam hai | zero hona chahiye |
| Input | params + body | query + variables |

### Mera test checklist

1. **Query sahi hai** — valid query exact maange gaye fields de (extra nahi, missing nahi)
2. **Error ka shape** — galat field / type → 200 + ~errors~ array (message, path, locations)
3. **Mutations** — create/update sach mein persist ho + jo promise hai wapas de
4. **Variables** — input ~variables~ se do (params jaisa), injection sanitize ho
5. **Per-field authorization** — ~ADMIN~ role ke bina user ~users { salary }~ na padh paye
6. **Depth attack** — 100-level nested ~friends of friends~ → reject (complexity limit)
7. **Introspection** — production mein **band** hona chahiye (poora API map kar deta hai attackers ke liye)

> WARNING: GraphQL ka classic QA trap — sirf status code assert karna. Missing
> order ki query bhi ~errors: [...]~ ke saath 200 deti hai. Assertion ~data~ AUR
> ~errors~ dono check kare.`,
      diagram: `Same data, two ways

REST:   GET /orders/1        -> { id, user, items, total, date, status, ... }  (take it all)
                                     |
GraphQL: POST /graphql { query: 'query { order(id:1) { id total } }' }
                              -> { "data": { "order": { "id": 1, "total": 999 } } }
                                     |                exactly what was asked

error case (both must be checked):
GraphQL -> 200 { "data": null, "errors": [{ "message": "not found" }] }`,
      memoryHook: `GraphQL returns 200 even when it cries — always check the errors array.`,
      hint: `A GraphQL response has status 200. What two things must your assertion still check?`,
      tags: `api-testing, graphql, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: '// GraphQL request in Postman body (POST to /graphql)\n{\n  "query": "query Order($id: Int!) { order(id: $id) { id total status } }",\n  "variables": { "id": 1001 }\n}\n\n// Postman test script — status 200 does NOT mean success!\npm.test("order fetched or clean error", () => {\n  const json = pm.response.json();\n  // happy path: data present\n  if (json.data && json.data.order) {\n    pm.expect(json.data.order.total).to.eql(999);\n    pm.expect(json.errors).to.be.undefined;\n  } else {\n    // error path: STILL 200, but errors array must explain\n    pm.expect(json.errors).to.be.an("array").that.is.not.empty;\n    pm.expect(json.errors[0].message).to.eql("not found");\n  }\n});',
    },
    {
      question: `How do you test RATE LIMITING (throttling) of an API?`,
      answer: `Rate limit = max N requests per window (e.g., 100/minute per user). My test:

1. Fire **N + a few** requests fast (Postman Runner / loop)
2. The first N succeed; beyond that → **~429 Too Many Requests~**
3. Check ~Retry-After~ header tells me when to retry
4. Wait for the window to reset → request succeeds again

Also verify: limit is **per user/IP**, not global (or another user's traffic blocks me).

==Rate limiting is a security feature — QA proves it with a burst, not by reading the docs.==`,
      answerHi: `Rate limit = per window max N requests (jaise 100/minute per user). Mera test:

1. **N + kuch** requests tezi se fire karo (Postman Runner / loop)
2. Pehle N pass; uske baad → **~429 Too Many Requests~**
3. ~Retry-After~ header bataye kab dobara try karna hai
4. Window reset hone tak wait → request phir pass

Yeh bhi check karo: limit **per user/IP** hai, global nahi (ya doosre user ka traffic mujhe block kar dega).

==Rate limiting security feature hai — QA isse burst se PROVE karta hai, docs padh ke nahi.==`,
      explanation: `### The ATM analogy

The machine allows 3 PIN attempts, then locks for 24 hours. That is a rate limit with a purpose: brute-force becomes pointless. APIs do the same — 100 req/min stops a script from hammering login, OTP, or payment endpoints millions of times.

### The test, step by step

~~~
Assume: documented limit = 100 requests / minute per user

1. Login, capture the token
2. Postman Runner: 110 iterations of GET /profile (or a
   small JMeter loop with 1 thread)  -> burst, not gentle
3. Collect results:
   requests 1..100  -> 200
   requests 101..110 -> 429  (all of them, consistently)
4. Inspect a 429 response:
   - headers: Retry-After: 37  (or X-RateLimit-Remaining: 0)
   - body: readable message, not a stack trace
5. Wait past the window -> 200 again  (counter actually reset)
6. Second user, same moment -> 200   (limit is per user, not global)
~~~

### What can go WRONG (the bugs you hunt)

| Symptom | Actual bug |
|---|---|
| Request 105 passes | limit is "about" 100 — off-by-one / race |
| 429 without ~Retry-After~ | client cannot back off politely, hammers more |
| 429 body leaks stack trace | information disclosure |
| Limit shared across users | one tenant's load blocks everyone |
| No limit on OTP resend | SMS-bombing a phone number, real money lost |
| Window never resets | permanent lockout after one burst |

> WARNING: Coordinate with the team before load-bursting on shared staging —
> a naive 10,000-request burst can trip shared infrastructure (WAF, gateway) and
> block the whole team. Use your own test account and a controlled count.`,
      explanationHi: `### ATM wali analogy

Machine 3 PIN attempts deti hai, phir 24 ghante lock. Yeh purpose wala rate limit hai: brute-force bekaar ho jaata hai. API same kaam karti hai — 100 req/min login, OTP ya payment endpoint ko lakhon baar hammer hone se bachata hai.

### Test, step by step

~~~
Maano: documented limit = 100 requests / minute per user

1. Login karo, token lo
2. Postman Runner: GET /profile ki 110 iterations (ya
   chhota JMeter loop, 1 thread)  -> burst, dheere nahi
3. Results:
   requests 1..100  -> 200
   requests 101..110 -> 429  (consistently sab)
4. 429 response inspect karo:
   - headers: Retry-After: 37  (ya X-RateLimit-Remaining: 0)
   - body: readable message, stack trace nahi
5. window ke baad -> phir 200  (counter sach mein reset hua)
6. Doosra user, usi waqt -> 200   (limit per user hai, global nahi)
~~~

### Kya GALAT ho sakta hai (jo bug dhundte ho)

| Symptom | Asli bug |
|---|---|
| Request 105 pass ho gayi | limit "approx" 100 hai — off-by-one / race |
| 429 mein ~Retry-After~ nahi | client politely ruk nahi payega, aur pitega |
| 429 body mein stack trace | information disclosure |
| Saare users ka limit shared | ek tenant ka load sabko block karta hai |
| OTP resend pe limit nahi | ek number pe SMS-bombing, asli paisa doobta hai |
| Window reset hi nahi hota | ek burst ke baad permanent lockout |

> WARNING: Shared staging pe load-burst se pehle team ko batao — bina soche
> 10,000 requests poora shared infrastructure (WAF, gateway) tripped kar sakti
> hain aur poori team block ho jaayegi. Apna test account aur controlled count.`,
      diagram: `Rate limit timeline (limit: 100/min)

 req#   1 ............ 100 | 101 102 ... 110
        ─────────────────┬──────────────────
 resp   200 200 ...  200 | 429 429 ... 429
                        |
             window boundary
                        |
        wait Retry-After seconds...
                        |
 req#  111 -----------> 200   (reset worked)

bugs to hunt: 101 = 200? | no Retry-After? | never resets? | shared across users?`,
      memoryHook: `Burst past the limit, read the 429's manners (Retry-After, clean body), watch the window reset.`,
      hint: `After hitting 429, what tells the client how long to wait?`,
      tags: `api-testing, rate-limiting, security, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: '// Postman test script for a rate-limited endpoint (run via Collection Runner x110)\npm.test("rate limit behaviour", () => {\n  const status = pm.response.code;\n  const remaining = pm.response.headers.get("X-RateLimit-Remaining");\n\n  if (status === 200) {\n    pm.expect(Number(remaining)).to.be.at.least(0);\n  }\n\n  if (status === 429) {\n    // 1. must come with a retry hint\n    const retryAfter = pm.response.headers.get("Retry-After");\n    pm.expect(retryAfter).to.not.be.undefined;\n\n    // 2. body must be a clean message, not a stack trace\n    const body = pm.response.text();\n    pm.expect(body).to.not.include("Exception");\n    pm.expect(body).to.not.include("at com.");\n  }\n});\n\n// JMeter alternative: Thread Group (1 thread, 110 loops) on the endpoint,\n// then a Response Assertion + listener to count 200 vs 429.',
    },
  ],
}
