import type { SeedTopic } from './types'

export const qa3: SeedTopic[] = [
  {
    name: '31. QA: Agile & Scrum Testing',
    description: 'QA inside a Scrum team: ceremonies, Definition of Done, TDD vs BDD, shift-left — the questions every 3-yr Agile QA faces.',
    color: 'emerald',
    icon: 'layers',
    order: 31,
    questions: [
      {
        question: `Walk me through the Scrum ceremonies and YOUR role as QA in each one.`,
        answer: `Five ceremonies, QA contributes in all:

- **Sprint Planning** — sizing stories, flagging testability, estimating QA effort
- **Daily Standup** — "tested X, blocked on Y, today Z" — raise blockers early
- **Sprint Review/Demo** — verify stories meet acceptance criteria BEFORE demo
- **Retrospective** — what broke our testing? environment issues, late requirements
- **Backlog Refinement** — the hidden 6th: ask "how do I test this?" while story is being written

==QA is not a gatekeeper at the end — QA is a voice in every ceremony.==`,
        answerHi: `Paanch ceremonies, QA sab mein contribute karti hai:

- **Sprint Planning** — stories ka sizing, testability flags, QA effort estimate
- **Daily Standup** — "X test kiya, Y pe blocked, aaj Z" — blockers jaldi uthao
- **Sprint Review/Demo** — demo se PEHLE acceptance criteria verify karo
- **Retrospective** — testing mein kya toota? env issues, late requirements
- **Backlog Refinement** — chhupa hua 6th: story likhte waqt poochho "main ise test kaise karun?"

==QA end mein gatekeeper nahi — har ceremony mein awaaz hai.==`,
        explanation: `### The QA-as-a-service vs QA-in-the-team shift

In old waterfall, QA received code after dev finished — 80% of sprint time was coding, testing got the leftovers. In Scrum, ==testing is parallel, not sequential== — story gets tested the same day dev marks it done.

### Ceremony by ceremony, with the sentences that prove experience

| Ceremony | What QA actually does | Line that lands in interviews |
|---|---|---|
| Refinement (grooming) | Challenge vague requirements, spot untestable stories | "I ask 'what should happen when payment fails?' before the story is committed" |
| Sprint planning | Size stories, flag risky ones, plan test approach | "If a story has no testable acceptance criteria, I push it back — that's a refinement debt" |
| Daily standup | Report testing progress + blockers, not a status essay | "Yesterday: 6 cases on search; blocked: staging build broken 2 days — needs infra attention" |
| Review/demo | Verify demo stories pass acceptance criteria first | "I pre-check demo data and flows — a failed demo is a QA failure too" |
| Retro | Raise patterns: late code drops, flaky envs | "Last retro I raised: builds arrive day 5 of sprint — we agreed on day-1 mid-build handoff" |

### Why "no QA in retro" is a smell

If QA stays silent in retros, testing problems repeat forever: flaky environments, requirements arriving mid-sprint, "dev-done" stories with zero testability. ==Retro is where QA fixes the SYSTEM, not just the product.==

> INTERVIEW: The strongest 3-yr signal — give ONE concrete retro outcome: "We
> raised that QA got builds too late; we moved to a mid-sprint deploy cut, and
> testing-in-sprint went from 40% to 90%." Numbers beat adjectives.`,
        explanationHi: `### QA-as-a-service vs QA-in-the-team shift

Purane waterfall mein QA ko code milta tha dev ke finish hone ke baad — sprint ka 80% coding, testing ko bache-kuchche. Scrum mein ==testing parallel hai, sequential nahi== — jis din dev story done bolta hai, usi din test hoti hai.

### Ceremony by ceremony, wo lines jo experience prove karti hain

| Ceremony | QA asal mein kya karti hai | Interview mein wali line |
|---|---|---|
| Refinement (grooming) | Vague requirements ko challenge karo, untestable stories pakdo | "Story commit hone se pehle main poochhti hoon 'payment fail hone par kya ho?'" |
| Sprint planning | Stories size karo, risky flag karo, test approach banao | "Story mein testable acceptance criteria nahi, to main wapas bhejti hoon — refinement debt hai" |
| Daily standup | Testing progress + blockers, status essay nahi | "Kal: search pe 6 cases; blocked: staging build 2 din se toota hai — infra dekhe" |
| Review/demo | Demo wali stories pehle acceptance criteria se verify | "Demo data aur flows pre-check karti hoon — fail demo QA ki failure bhi hai" |
| Retro | Patterns uthao: late code drops, flaky envs | "Pichle retro mein uthaya: builds sprint ke din 5 aate hain — day-1 mid-build handoff agree hua" |

### "Retro mein QA chup" kyun bura signal hai

Agar QA retro mein chup rahegi to testing ke problems hamesha repeat honge: flaky environments, mid-sprint aaye requirements, zero-testability wali "dev-done" stories. ==Retro mein QA SYSTEM theek karta hai, sirf product nahi.==

> INTERVIEW: 3-saal ka sabse strong signal — Ek concrete retro outcome do: "Humne
> uthaya ki QA ko builds late milti hain; mid-sprint deploy cut lagaya, aur
> testing-in-sprint 40% se 90% gaya." Numbers adjectives se aage.`,
        diagram: `SPRINT TIMELINE — QA everywhere
 Day 1  Planning .............. QA sizes + flags risk
 Day 1-9 Refine next stories .. "how do I test this?"
 Day 2+ code drops .......... QA tests same day
 Daily  Standup ............. blockers surface
 Day 10 Review .............. QA pre-verifies demo
 Day 10 Retro ............... QA fixes the SYSTEM
        ▲
        └─ testing parallel, not at the end`,
        memoryHook: `QA's calendar = plan, refine, standup, verify, retro — a voice in every room, not a gate at the exit.`,
        hint: `Think: before the sprint (refine/plan), during (test + standup), end (verify demo + retro).`,
        tags: `agile, scrum, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `What do you actually do as QA during a sprint, day by day?`,
        answer: `A 3-yr Agile QA's sprint rhythm:

- **Day 1** — plan test approach for committed stories, prepare test data
- **Dev coding** — review their unit tests, write/refresh test cases, keep env ready
- **As stories drop** — test them SAME DAY, log bugs early, sanity the bugfixes
- **Daily** — standup, update RTM, chase blockers
- **Sprint end** — regression on integrated work, verify demo stories, retro

==The skill: test stories continuously, not a mini-waterfall "testing week" at the end.==`,
        answerHi: `3-saal ke Agile QA ka sprint rhythm:

- **Day 1** — committed stories ka test approach, test data taiyar
- **Dev coding** — unke unit tests review karo, test cases likho/refresh karo, env ready rakho
- **Story girti hai** — US DIN test karo, bugs jaldi log karo, bugfix ka sanity
- **Roz** — standup, RTM update, blockers ka peecha
- **Sprint end** — integrated work ka regression, demo stories verify, retro

==Skill: stories continuously test karo, end mein "testing week" wala mini-waterfall nahi.==`,
        explanation: `### Anti-pattern first: the mini-waterfall sprint

Bad teams still run waterfalls inside sprints: dev codes days 1-8, QA tests days 9-10. Result: bugs found too late to fix, testing becomes the bottleneck, QA gets blamed for "slowing the sprint".

===Good teams test the day code exists — bugs surface while context is fresh.===

### A real day-by-day map (2-week sprint, 8 stories)

| Day | Dev is... | QA is... |
|---|---|---|
| 1 | planning | test plan per story, env + data prep, clarify ACs |
| 2-3 | coding story A/B | write/refresh cases, review dev unit tests |
| 3-4 | story A in test env | **test A same day**, log bugs, retest fixes |
| 5 | coding C/D | test B, automation maintenance window |
| 6-7 | stories C/D drop | test C/D, flag integration issues |
| 8 | bugfixes | regression on integrated stories |
| 9 | buffer | exploratory pass, verify demo flows + data |
| 10 | review/retro | pre-demo verification, metrics, retro |

### The habits that make this work

- **Pull, don't push**: ask dev to ping when a story is deployable to QA env — don't wait for "sprint end build"
- **Test data on day 1**: most "QA delays" are actually data/env delays
- **Time-box case writing**: cases grow while dev codes; they don't block testing
- **Automation slot**: keep a fixed daily/weekly slot (e.g., 1 hr) or automation never happens
- **Flag mid-sprint scope creep**: new requirement mid-sprint = swap something out, silently accepting it kills the sprint

> INTERVIEW: "How do you handle dev delivering everything on day 9?" — raise it as
> a process issue in retro with data ("80% of defects arrived in the last 2 days"),
> and negotiate mid-sprint code drops or WIP limits. That answer shows 3-yr maturity:
> you fix causes, not symptoms.`,
        explanationHi: `### Pehle anti-pattern: mini-waterfall sprint

Kharab teams sprint ke andar bhi waterfall chalate hain: dev din 1-8 code, QA din 9-10 test. Result: bugs itne late mile ki fix nahi hote, testing bottleneck banti hai, QA ko blame "sprint slow kiya".

===Ache teams code ke hote hi test karte hain — context taaza hota hai.===

### Asli day-by-day map (2-hafta sprint, 8 stories)

| Din | Dev... | QA... |
|---|---|---|
| 1 | planning | har story ka test plan, env + data prep, ACs clear |
| 2-3 | story A/B coding | cases likho/refresh, dev ke unit tests review |
| 3-4 | story A QA env mein | **A usi din test**, bugs log, fixes retest |
| 5 | C/D coding | B test, automation maintenance window |
| 6-7 | C/D drop | C/D test, integration issues flag |
| 8 | bugfixes | integrated stories pe regression |
| 9 | buffer | exploratory pass, demo flows + data verify |
| 10 | review/retro | pre-demo verification, metrics, retro |

### Wo aadatein jo ise chalati hain

- **Pull karo, push nahi**: dev ko bolo ki story QA env mein deploy hone pe ping kare — "sprint end build" ka wait mat karo
- **Day 1 pe test data**: zyada "QA delays" asal mein data/env delays hain
- **Case writing time-box**: dev ke code karte waqt cases badhte hain; testing block nahi hoti
- **Automation slot**: fixed daily/weekly slot (jaise 1 hr) warna automation kabhi nahi hoti
- **Mid-sprint scope creep flag karo**: naya requirement aaya = kuch bahar, chup-chaap accept karna sprint maarta hai

> INTERVIEW: "Dev sab din 9 pe de raha hai to?" — data ke saath retro mein process
> issue uthao ("80% defects aakhri 2 din mein aaye"), mid-sprint code drops ya WIP
> limits negotiate karo. Yeh jawab 3-saal ki maturity dikhata hai: cause theek
> karo, symptom nahi.`,
        diagram: `MINI-WATERFALL (bad)      CONTINUOUS (good)
─────────────────         ─────────────────
dev▓▓▓▓▓▓▓▓ QA░░          dev▓▓ QA░
dev▓▓▓▓▓▓▓▓ QA░░          dev▓▓ QA▓▓░
dev▓▓▓▓▓▓▓▓ QA▓▓!!        dev▓▓ QA▓▓▓░
        ▲                        ▲
  bugs explode              bugs found
  too late                  same day, cheap`,
        memoryHook: `Test the day code drops, prep data on day 1, automate in a fixed slot — sprint rhythm, not sprint squeeze.`,
        hint: `Describe testing as continuous parallel work, not a phase at the end.`,
        tags: `agile, scrum, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What is the difference between Definition of Done (DoD) and Acceptance Criteria (AC)?`,
        answer: `Two different levels of "done":

- **Acceptance Criteria** — *per story*: the specific conditions THIS story must satisfy ("user gets OTP on registered mobile")
- **Definition of Done** — *per team, global*: the quality checklist EVERY story must pass — code reviewed, unit tested, QA tested, docs updated, no critical bugs

==AC answers "is this story right?" DoD answers "is our quality bar met?" One story can meet AC and still fail DoD (no unit tests).==`,
        answerHi: `"Done" ke do level:

- **Acceptance Criteria** — *story-wise*: ISI story ki specific conditions ("user ko registered mobile pe OTP mile")
- **Definition of Done** — *team-wise, global*: quality checklist HAR story pass kare — code review, unit test, QA test, docs, koi critical bug nahi

==AC ka jawab "yeh story sahi hai?" DoD ka "humara quality bar meet hua?" Ek story AC pass karke bhi DoD fail kar sakti hai (unit tests nahi).==`,
        explanation: `### The restaurant analogy

- **AC** = this specific dish order: "paneer tikka, less spicy, no onions"
- **DoD** = the kitchen's universal standard: every plate leaves clean, at the right temperature, with the garnish, packed properly if takeaway

A dish can match the ORDER (AC) but violate kitchen standards (DoD) — served cold. It's not "done".

### A real team's DoD (steal this template)

- Code peer-reviewed and merged
- Unit tests written, ≥ 80% branch coverage on new code
- ==QA-tested on staging with all ACs verified==
- No open Sev-1/Sev-2 on the story
- Automation updated for affected regression flows
- Docs/README/changelog updated
- Deployed via CI pipeline (no manual builds)

### Why QA must own pushing on DoD

- Without a strong DoD, "done" means "dev finished coding" — and testing debt silently piles into a big-bang end
- ==DoD is QA's shield: "I'm not blocking your story, the DoD WE agreed as a team is blocking it"== — it depersonalizes the pushback
- Teams with weak DoD carry invisible debt: "story done but automation never updated" → regression holes months later

### Interview gold: the relationship in one line

> "AC is the contract for the story; DoD is the contract for the team. A story is shippable only when both are green — and DoD exists precisely so 'done' can't mean 'coded'."

> INTERVIEW: Follow-up — "Who writes DoD?" — the whole team, in a workshop, and
> it evolves via retros. If only QA or only the PO wrote it, it won't be honored.`,
        explanationHi: `### Restaurant wali analogy

- **AC** = isi dish ka order: "paneer tikka, kam teekha, pyaz nahi"
- **DoD** = kitchen ka universal standard: har plate saaf, sahi temperature, garnish ke saath, takeaway ho to achhe se packed

Dish ORDER (AC) se match kar sakti hai par kitchen standard (DoD) tod sakti hai — thandi serve hui. Woh "done" nahi hai.

### Ek asli team ka DoD (yeh template utha lo)

- Code peer-review aur merge ho
- Unit tests likhe, naye code pe ≥ 80% branch coverage
- ==Staging pe QA-test, saare AC verified==
- Story pe koi open Sev-1/Sev-2 nahi
- Affected regression flows ki automation update
- Docs/README/changelog update
- CI pipeline se deploy (manual build nahi)

### QA ko DoD pe zor kyun lagana chahiye

- Strong DoD nahi to "done" ka matlab "dev ne coding kar li" — aur testing ka debt chupke pile hota jata hai
- ==DoD QA ka dhal hai: "Main aapki story nahi rok rahi, HUMARI team ka agree kiya DoD rok raha hai"== — pushback personal nahi rehta
- Weak DoD wali teams invisible debt le ke chalti hain: "story done par automation update nahi" → mahino baad regression mein gaddhe

### Interview gold: rishta ek line mein

> "AC story ka contract hai; DoD team ka contract. Story tabhi shippable hai jab dono green hon — DoD isliye hai taaki 'done' ka matlab 'coded' na ho."

> INTERVIEW: Follow-up — "DoD kaun likhta hai?" — poori team, workshop mein, aur
> retros se evolve hota hai. Agar sirf QA ya sirf PO likhe, uski izzat nahi hogi.`,
        diagram: `STORY "DONE"?
 ├─ AC (this story's contract)
 │   ☑ OTP received  ☑ resend works  ☑ 10-min expiry
 └─ DoD (the team's contract)
     ☑ code review      ☑ unit tests 80%
     ☐ QA on staging    ☐ automation updated
            ▲
        NOT DONE —
        meets AC, fails DoD`,
        memoryHook: `AC = this order's receipt. DoD = the kitchen's hygiene certificate. Both green or nothing ships.`,
        hint: `One is per-story conditions; the other is a team-wide quality checklist.`,
        tags: `agile, frequently-asked, dod`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What are story points and velocity? How does QA participate in estimation?`,
        answer: `- **Story points** — relative size unit (1, 2, 3, 5, 8...) combining effort, complexity and uncertainty. NOT hours
- **Velocity** — the average points a team finishes per sprint, used to plan the NEXT sprint realistically

QA participates because testing effort is part of the story's size: a 3-point dev story with heavy test data needs could be a 5 overall.

==Points measure the whole team's work — if QA isn't estimating, testing is invisible in the plan.==`,
        answerHi: `- **Story points** — relative size ka unit (1, 2, 3, 5, 8...) — effort, complexity aur uncertainty mila ke. GHANTE nahi
- **Velocity** — team per sprint average kitne points khatam karti hai, agli sprint realistically plan karne ke liye

QA isliye participate karta hai kyunki testing effort story ke size ka hissa hai: dev ki 3-point story jise heavy test data chahiye, overall 5 ban sakti hai.

==Points pure team ke kaam ko napte hain — QA estimate nahi karega to plan mein testing gayab.==`,
        explanation: `### Why points, not hours?

Humans are bad at absolute estimates ("this takes 13 hours") but decent at relative ones ("this search story is about twice the login story"). Points + measured velocity turn that into a self-correcting forecast: ==the team doesn't guess how fast it is — it measures it.==

### Fibonacci and the "why"

Sizes go 1, 2, 3, 5, 8, 13... The gaps grow on purpose: as uncertainty grows, fake precision ("7 vs 8?") is worthless — jump to 8 or 13. A story estimated 13+ is usually split.

### Planning poker, with QA at the table

Everyone reveals a card simultaneously. Devs say 3, QA says 8 — **the gap IS the conversation**:

- QA: "AC doesn't cover payment failure — needs 4 negative flows and test cards from the bank"
- Dev: "true, and the sandbox is flaky"
- Team converges on 5 with a task "get test data early"

That two-minute argument is the entire value of estimation — surfacing hidden work BEFORE committing.

### What QA brings that others miss

- Test data/env dependencies (third-party sandboxes, bulk data)
- Regression impact — "this touches login, add regression effort"
- Testability — "no logs exposed? debugging will double our time"
- Automation updates the story forces

### Velocity facts to drop casually

- Velocity is for **planning**, never for comparing teams (a 40-point team isn't "worse" than a 60-point one — points are team-relative)
- New teams need 3-4 sprints before velocity stabilizes
- Velocity dropping for 3 sprints in a row = retro topic, not a scolding topic

> INTERVIEW: "QA estimates separately?" — no. One number per story, whole team.
> Separate "dev points + QA points" recreates the mini-waterfall inside planning.`,
        explanationHi: `### Points kyun, ghante kyun nahi?

Insaan absolute estimate mein kharab hai ("13 ghante lagenge") par relative mein theek hai ("search story login se lagbhag double hai"). Points + measured velocity isse self-correcting forecast bana dete hain: ==team guess nahi karti woh kitni fast hai — woh naapti hai.==

### Fibonacci aur "kyun"

Size chalte hain 1, 2, 3, 5, 8, 13... Gaps jaan-bujh ke badhte hain: uncertainty badhne par fake precision ("7 ya 8?") bekaar hai — seedha 8 ya 13. 13+ wali story usually split hoti hai.

### Planning poker, QA table pe

Sab log saath card kholte hain. Dev bole 3, QA bole 8 — **yeh gap HI conversation hai**:

- QA: "AC mein payment fail nahi hai — 4 negative flows aur bank ke test cards chahiye"
- Dev: "sahi bola, aur sandbox flaky hai"
- Team 5 pe agree, task likha "test data jaldi lao"

Yeh do-minute ki bahas estimation ki poori value hai — chhupe kaam ko commit se PEHLE bahar laana.

### QA kya laata hai jo log chhod jaate hain

- Test data/env dependencies (third-party sandboxes, bulk data)
- Regression impact — "yeh login ko chhoota hai, regression effort add karo"
- Testability — "logs nahi? debugging humara double time khaayegi"
- Story se aayi automation updates

### Velocity ke facts jo casual drop karo

- Velocity **planning** ke liye hai, teams compare karne ke liye kabhi nahi (40-point team 60-point se "kharab" nahi — points team-relative hote hain)
- Nayi team ko 3-4 sprint lagte hain velocity stable hone mein
- 3 sprint lagataar velocity gir rahi hai = retro topic, daantne ka topic nahi

> INTERVIEW: "QA alag se estimate karta hai?" — nahi. Har story ka EK number,
> poori team. Alag "dev points + QA points" planning ke andar mini-waterfall
> wapas laata hai.`,
        diagram: `PLANNING POKER — the gap is the value
 Dev:  3        QA:  8
      │           │
      └─────┬─────┘
            ▼
 "why 8?" → "bank test data + 4 negative
  flows + login regression impact"
            ▼
 team converges: 5
 (hidden work surfaced BEFORE sprint)`,
        memoryHook: `Points = size not hours. Velocity = measured speed, not promised speed. QA's card is where hidden test work becomes visible.`,
        hint: `Relative sizing for the whole team, measured pace across sprints.`,
        tags: `agile, estimation, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What is the difference between TDD, BDD and ATDD?`,
        answer: `Same "test-first" DNA, different focus:

- **TDD** (dev-driven) — write a failing *unit* test → write minimal code → refactor. Small fast inner loop, developer-owned
- **ATDD** (acceptance-driven) — team specifies *acceptance criteria as tests* BEFORE coding starts; drives design outward
- **BDD** (behavior-driven) — business-readable scenarios in **Given-When-Then** (~Gherkin~), shared language between PO, dev, QA — Cucumber is the tool

==TDD asks "is the code right?" BDD asks "is this the right behavior?" — unit circle vs business circle.==`,
        answerHi: `Wahi "test-first" DNA, focus alag:

- **TDD** (dev-driven) — pehle fail hone wala *unit* test likho → minimal code → refactor. Chhota fast inner loop, developer ka
- **ATDD** (acceptance-driven) — team coding se PEHLE *acceptance criteria ko tests* ke roop mein likhe; design bahar ki taraf chalta hai
- **BDD** (behavior-driven) — business-padhne-layak scenarios **Given-When-Then** (~Gherkin~) mein — PO, dev, QA ki shared language — Cucumber tool hai

==TDD poochta hai "code sahi hai?" BDD poochta hai "yeh sahi behavior hai?" — unit circle vs business circle.==`,
        explanation: `### The red-green-refactor loop (TDD's heart)

1. **Red** — write a tiny test for behavior that doesn't exist → it fails
2. **Green** — write the *minimum* code to pass it
3. **Refactor** — clean up while tests guard you

Repeat 20× a day. Benefits: by design, code is born tested, and you never write code without a failing test demanding it.

### BDD's Gherkin — read this, everyone understands it

~~~
Feature: Password reset
  Scenario: Reset link expires
    Given a reset link generated 30 minutes ago
    When the user clicks it
    Then they see "link expired, request a new one"
~~~

The magic: PO can read it, QA writes it (the "three amigos" — PO + dev + QA — write scenarios together BEFORE dev codes), Cucumber turns it into executable automation. ==One artifact = living documentation + automated test.==

### Comparison

| | TDD | ATDD | BDD |
|---|---|---|---|
| Who writes | Developer | Team (3 amigos) | Team, QA often leads |
| Granularity | Methods | Acceptance criteria | Business scenarios |
| Language | Code | Test-first ACs | Given-When-Then |
| Tool | JUnit, Mockito | FitNesse-ish | Cucumber, SpecFlow |
| Question | Code right? | Right acceptance? | Right behavior? |

### The honest reality (3-yr answer)

- Pure TDD discipline is rare in delivery teams — but its *habit* (test-first thinking) is gold
- BDD often fails when QA alone writes Gherkin after dev finishes — ==BDD's value is the conversation before the code, not the tool==
- If your team "does BDD" but PO never reads the scenarios, you have expensive Gherkin theatre

> INTERVIEW: "Have you done BDD?" — say what you truly did: "We used Cucumber for
> the checkout flows. QA and PO wrote scenarios in refinement; dev's step defs
> plugged into our Selenium layer. 60 odd scenarios doubled as living docs for
> new joiners." Specific > theoretical.`,
        explanationHi: `### Red-green-refactor loop (TDD ka dil)

1. **Red** — aisa chhota test likho jo aisi behavior ke liye hai jo exist nahi karti → fail
2. **Green** — pass karne ke liye *minimum* code likho
3. **Refactor** — tests ke guard ke saath saaf karo

Din mein 20 baar. Fayda: code janam se tested hota hai, aur bina fail-test ke code kabhi nahi likha jaata.

### BDD ka Gherkin — padho, sab samajh jayenge

~~~
Feature: Password reset
  Scenario: Reset link expires
    Given a reset link generated 30 minutes ago
    When the user clicks it
    Then they see "link expired, request a new one"
~~~

Magic: PO padh sakta hai, QA likhta hai ("three amigos" — PO + dev + QA — dev ke code karne se pehle scenarios likhte hain), Cucumber usse executable automation bana deta hai. ==Ek artifact = living documentation + automated test.==

### Comparison

| | TDD | ATDD | BDD |
|---|---|---|---|
| Kaun likhe | Developer | Team (3 amigos) | Team, QA aksar lead |
| Granularity | Methods | Acceptance criteria | Business scenarios |
| Language | Code | Test-first ACs | Given-When-Then |
| Tool | JUnit, Mockito | FitNesse-ish | Cucumber, SpecFlow |
| Sawaal | Code sahi? | Sahi acceptance? | Sahi behavior? |

### Imaandar sach (3-saal jawab)

- Delivery teams mein pure TDD discipline rare hai — par uski *aadat* (test-first soch) sona hai
- BDD aksar tab fail hota hai jab QA akela dev ke baad Gherkin likhta hai — ==BDD ki value code se PEHLE ki conversation hai, tool nahi==
- Agar team "BDD karti hai" par PO ne scenario kabhi nahi padhe, to mehngi Gherkin theatre hai

> INTERVIEW: "BDD kiya hai?" — jo sach kiya woh bolo: "Checkout flows ke liye
> Cucumber. Refinement mein QA aur PO ne scenarios likhe; dev ke step defs humari
> Selenium layer se judе. 60 scenarios naye joiners ke liye living docs ban gaye."
> Specific > theoretical.`,
        diagram: `        TEST-FIRST FAMILY

 TDD ─── unit circle ──── "is code right?"
  red → green → refactor (dev, daily loop)

 ATDD ── acceptance circle  "right acceptance?"
  ACs become tests before code (team)

 BDD ─── behavior circle ── "is this right behavior?"
  Given-When-Then, PO-readable
  (three amigos BEFORE dev codes)`,
        memoryHook: `TDD = developer's mirror. BDD = team's shared language. Both write the test BEFORE the thing exists.`,
        hint: `All three are test-first; they differ in who writes it and how business-readable it is.`,
        tags: `agile, bdd, tdd, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What is shift-left testing? Give practical examples of how YOU shifted left.`,
        answer: `**Shift-left** = moving testing activities EARLIER in the lifecycle — from "after coding" to "during requirements":

- Requirements review (testability check) instead of finding ambiguity at test time
- QA in refinement writing acceptance criteria
- Unit tests + early integration instead of big-bang system testing
- CI running smoke on every commit, not on release day

==Bugs found at requirement stage cost minutes; at production, they cost weekends.==`,
        answerHi: `**Shift-left** = testing ki activities PEHLE laana — "coding ke baad" se "requirements ke time":

- Requirements review (testability check) — ambiguity test-time pe nahi, abhi pakdo
- Refinement mein QA acceptance criteria likhe
- Unit tests + early integration — bade system testing ki jagah
- CI har commit pe smoke chalaye, release day pe nahi

==Requirement stage pe mila bug minute khaata hai; production pe weekend.==`,
        explanation: `### The cost curve, in one picture

A requirement bug found in refinement = 10-minute chat. The same bug found in UAT = design + code + retest + release cycle. In production = hotfix + downtime + customer complaints + trust damage. ==Shift-left is just the discipline of catching bugs at their cheapest point.==

### Concrete shift-left moves (pick 2-3 as YOUR examples)

| Move | What it looks like | Typical win |
|---|---|---|
| Requirement reviews | QA asks "what if the payment fails?" in refinement | kills 30% of defects before code exists |
| Test-first ACs | Given-When-Then written before dev starts | dev builds to the scenario, less rework |
| Early API testing | Test contracts in Postman while UI is still being built | UI devs test against stable expectations |
| CI smoke gates | Every commit triggers build + smoke automation | broken build never reaches QA |
| Dev pairing | QA reviews unit tests, suggests edge cases | fewer iteration cycles per story |
| Testability demands | logs, test flags, seed APIs in the story itself | debugging time cut in half |

### The 3-yr interview answer

Don't define shift-left abstractly. Narrate ONE story:

> "We kept finding currency-rounding bugs in UAT. I pushed for QA in requirement reviews — we added a rule: every money-related story must specify rounding + currency + timezone behavior in its AC. Next two sprints: zero UAT rounding bugs. That's when the team believed in shift-left."

Teams don't adopt shift-left because of definitions — they adopt it after one win like this.

### The other half people forget: shift-right

Modern QA also tests in PRODUCTION: monitoring, error rates, feature flags, canary releases, feedback loops from logs. ==Shift-left reduces defects entering; shift-right catches what escaped.== Mentioning both makes you look current.

> INTERVIEW: "Is shift-left about replacing manual QA with automation?" — no.
> It's about EARLIER human thinking + earlier automated feedback. A QA reviewing
> requirements is the cheapest automation that will ever exist.`,
        explanationHi: `### Cost curve, ek picture mein

Requirement bug refinement mein mila = 10 minute ki baat. Wahi bug UAT mein = design + code + retest + release cycle. Production mein = hotfix + downtime + customer complaints + trust ka nuksaan. ==Shift-left bas wo discipline hai — bug ko sabse saste point pe pakadna.==

### Concrete shift-left moves (2-3 apne example banao)

| Move | Kaisa dikhta hai | Typical win |
|---|---|---|
| Requirement reviews | Refinement mein QA poochhe "payment fail hua to?" | 30% defects code se pehle hi khatam |
| Test-first ACs | Dev start karne se pehle Given-When-Then likha | dev scenario ke hisaab se banata hai, rework kam |
| Early API testing | UI banta waqt Postman mein contracts test | UI devs stable expectations pe kaam karte hain |
| CI smoke gates | Har commit pe build + smoke automation | toota build QA tak pahunchta hi nahi |
| Dev pairing | QA unit tests review kare, edge cases suggest | per story iteration kam |
| Testability demands | story mein hi logs, test flags, seed APIs | debugging time aadha |

### 3-saal wala interview jawab

Shift-left ko abstractly define mat karo. EK kahani sunao:

> "Hum UAT mein baar-baar currency-rounding bugs le rahe the. Maine requirement
> reviews mein QA push kiya — rule bana: har money story apne AC mein rounding +
> currency + timezone behavior specify kare. Agle do sprint: zero UAT rounding
> bugs. Tab team ko shift-left pe bharosa hua."

Teams definitions se shift-left adopt nahi karte — aisi EK jeet ke baad karte hain.

### Doosra aadha hissa jo log bhool jaate hain: shift-right

Modern QA PRODUCTION mein bhi test karta hai: monitoring, error rates, feature flags, canary releases, logs se feedback loops. ==Shift-left andar jaane wale defects kam karta hai; shift-right jo nikal gaya wo pakadta hai.== Dono mention karoge to current lagoge.

> INTERVIEW: "Shift-left matlab manual QA ki jagah automation?" — nahi. Yeh PEHLE
> ki human soch + PEHLE ki automated feedback hai. Requirements review karne wala
> QA sabse sasti automation hai jo kabhi exist karegi.`,
        diagram: `COST OF A BUG (same bug, different homes)
 requirement ██ 10 min chat
 design      ████ rework
 coding      ███████ fix+retest
 UAT         █████████████ release cycle
 production  ██████████████████████ hotfix+downtime+trust

 SHIFT-LEFT: push finding bugs ←─────
 to where fixing is 10 minutes`,
        memoryHook: `The further left you find a bug, the cheaper it is to kill. Requirements reviews are the cheapest bug-hunting grounds.`,
        hint: `Testing earlier in the lifecycle — and the cost-curve math behind it.`,
        tags: `agile, shift-left, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `Cheat sheet: Cucumber + Gherkin — structure, keywords, and how QA uses them with Selenium.`,
        answer: `**Gherkin** = plain-language scenario format; **Cucumber** = the tool that executes it.

Keywords:
- **Feature** — what feature the file covers
- **Scenario** — one behavior case
- **Given** — precondition • **When** — action • **Then** — verifiable outcome
- **And/But** — continuations • **Background** — common preconditions • **Scenario Outline + Examples** — data-driven

Each step binds to a **step definition** (Java method) that drives Selenium.`,
        answerHi: `**Gherkin** = plain-language scenario format; **Cucumber** = use use karne wala tool.

Keywords:
- **Feature** — file kaunse feature ko cover karti hai
- **Scenario** — ek behavior case
- **Given** — precondition • **When** — action • **Then** — verifiable outcome
- **And/But** — continuation • **Background** — common preconditions • **Scenario Outline + Examples** — data-driven

Har step kisi **step definition** (Java method) se juda hota hai jo Selenium chalata hai.`,
        explanation: `### Anatomy of a feature file

~~~
Feature: Cart checkout
  Background:
    Given a logged-in user with an empty cart

  Scenario: Apply valid coupon
    Given a cart with items worth Rs. 1500
    When the user applies coupon "SAVE100"
    Then the cart total should be Rs. 1400
    And a "coupon applied" toast should be visible

  Scenario Outline: Coupon minimum order value
    When the user applies coupon "<code>" on a "<total>" cart
    Then the message should be "<msg>"

    Examples:
      | code    | total | msg                  |
      | SAVE100 | 99    | minimum order is 100 |
      | SAVE100 | 100   | coupon applied       |
~~~

### How it plugs into Java + Selenium

~~~
@When("the user applies coupon {string}")
public void applyCoupon(String code) {
    checkoutPage.enterCoupon(code);
    checkoutPage.clickApply();
}

@Then("the message should be {string}")
public void verifyMsg(String msg) {
    Assert.assertEquals(checkoutPage.getToast(), msg);
}
~~~

- Step definitions live in normal Java classes; the annotation pattern (~{string}~) matches the Gherkin text
- The Java methods call **Page Object** classes (no raw WebDriver in steps!) — clean layering
- JUnit/TestNG runner glues Cucumber to the build, so scenarios run in CI

### The rules that keep Gherkin useful

- **Declarative, not imperative**: "user applies coupon" ✅ — not "user clicks input#c, types X, clicks button#apply" ❌ (that's a script, not a behavior)
- **One behavior per scenario** — scenario with 5 Thens is 5 scenarios in a trenchcoat
- **Background sparingly** — it runs before EVERY scenario; heavy backgrounds slow everything
- ==Bad Gherkin is worse than no Gherkin== — if scenarios read like test scripts, the business will never read them

### Folder convention everyone uses

~~~
src/test/
 ├─ java/.../stepdefs/     → Java glue
 └─ resources/features/    → .feature files
~~~

> INTERVIEW: "Who writes the feature files?" — best answer: the three amigos in
> refinement, QA usually types. If you say "QA alone after dev finished", you've
> described Gherkin theatre, not BDD.`,
        explanationHi: `### Feature file ki anatomy

~~~
Feature: Cart checkout
  Background:
    Given a logged-in user with an empty cart

  Scenario: Apply valid coupon
    Given a cart with items worth Rs. 1500
    When the user applies coupon "SAVE100"
    Then the cart total should be Rs. 1400
    And a "coupon applied" toast should be visible

  Scenario Outline: Coupon minimum order value
    When the user applies coupon "<code>" on a "<total>" cart
    Then the message should be "<msg>"

    Examples:
      | code    | total | msg                  |
      | SAVE100 | 99    | minimum order is 100 |
      | SAVE100 | 100   | coupon applied       |
~~~

### Java + Selenium se judta kaise hai

~~~
@When("the user applies coupon {string}")
public void applyCoupon(String code) {
    checkoutPage.enterCoupon(code);
    checkoutPage.clickApply();
}

@Then("the message should be {string}")
public void verifyMsg(String msg) {
    Assert.assertEquals(checkoutPage.getToast(), msg);
}
~~~

- Step definitions normal Java classes mein; annotation pattern (~{string}~) Gherkin text se match hota hai
- Java methods **Page Object** classes call karte hain (steps mein raw WebDriver nahi!) — saaf layering
- JUnit/TestNG runner Cucumber ko build se jodta hai, scenarios CI mein chalti hain

### Rules jo Gherkin ko useful rakhte hain

- **Declarative, imperative nahi**: "user applies coupon" ✅ — "user clicks input#c, types X, clicks button#apply" ❌ (woh script hai, behavior nahi)
- **Ek scenario = ek behavior** — 5 Then wala scenario trenchcoat mein chhupe 5 scenarios hain
- **Background kam se** — HAR scenario se pehle chalta hai; bhaari background sab slow karta hai
- ==Kharab Gherkin no-Gherkin se bhi bura hai== — scenarios scripts jaise padhein to business kabhi nahi padhegi

### Folder convention sab use karte hain

~~~
src/test/
 ├─ java/.../stepdefs/     → Java glue
 └─ resources/features/    → .feature files
~~~

> INTERVIEW: "Feature files kaun likhta hai?" — best jawab: refinement mein three
> amigos, aksar QA type karta hai. "Dev ke baad QA akela" bola to aapne Gherkin
> theatre describe kiya, BDD nahi.`,
        diagram: `THE BDD STACK

  .feature file          ← business reads this
  ─────────────────────
  @When / @Then          ← QA+dev glue
  step definitions       (plain Java)
  ─────────────────────
  Page Object classes    ← automation
  (enterCoupon, clickApply)
  ─────────────────────
  Selenium WebDriver     ← browsers

 Gherkin sentence → Java method → page action → browser`,
        memoryHook: `Given = world before. When = the poke. Then = what must be true after. Everything else is plumbing.`,
        hint: `Plain-language scenarios on top, Java glue in the middle, Selenium at the bottom.`,
        tags: `bdd, cucumber, automation`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What is a bug bash? And what other creative team testing activities have you run?`,
        answer: `A **bug bash** = a short, scheduled, all-hands testing free-for-all — devs, PO, designers, support, everyone tests the app for 60-90 minutes, often with prizes for best bugs.

Other team formats worth knowing:
- **Test relay / tour testing** — each tester owns a "tour" (money tour, error-message tour)
- **Pair testing** — tester + dev exploring together
- **Usability pass** — support team walks through real customer complaints

==Purpose: fresh eyes + cross-role perspectives find what the daily QA team has gone blind to (pesticide paradox, weaponized).==`,
        answerHi: `**Bug bash** = chhota, scheduled, sab-logo-ka testing free-for-all — dev, PO, designers, support sab 60-90 minute app test karte hain, aksar best bugs ke prize ke saath.

Aur formats:
- **Test relay / tour testing** — har tester ek "tour" sambhale (money tour, error-message tour)
- **Pair testing** — tester + dev saath explore karein
- **Usability pass** — support team asli customer complaints pe chle

==Maqsad: nayi aankhein + cross-role perspectives — woh cheez jo roz wali QA team ke liye blind ho chuki hai (pesticide paradox ka weaponized version).==`,
        explanation: `### Why bug bashes work (the psychology)

After 6 sprints on the same app, QA's eyes *literally* stop seeing problems — your brain automates known flows (that's the pesticide paradox). A support engineer who answers angry calls all day uses the product completely differently, and ==fresh eyes catch the bugs familiarity hides==.

### Running one that actually produces bugs

1. **Scope it**: "checkout + search on the staging build" — not "test the app"
2. **Time-box**: 60-90 min, same slot for everyone (energy!)
3. **Rules**: every bug needs steps + screenshot; duplicates allowed (frequency = signal)
4. **Incentives**: small prizes — "best bug", "most bugs", "weirdest finding"
5. **Triage right after**: 30 min with QA + PO to severity-rank everything
6. **Close the loop**: publish results — "23 bugs, 4 Sev-2, fixed by Friday" — or people won't show up next time

### The tour testing menu (great for smaller teams)

Assign each person a different "tour":

- **Money tour** — everything involving prices, totals, refunds, rounding
- **Error-message tour** — break things and grade every error message
- **Landmark tour** — the 10 most-used user journeys, end to end
- **Supermodel tour** — pure UI: alignment, overflow, mobile, dark mode
- **Obsessive-compulsive tour** — one flow repeated absurdly (add/remove/add the same item 50 times)

Each tour's narrow focus produces weird bugs broad testing never finds.

### How to slide this into an interview

When asked "how do you keep improving quality in your team?", one line does it:

> "Beyond my regular suite, I run a quarterly bug bash and a support-team usability pass — ==the last bash surfaced 4 Sev-2s our regression had gone blind to.=="

That's initiative + team culture + measurable outcome in one sentence.

> TIP: If you've never run one, run it on your current project THIS sprint — it's
> 90 minutes, zero budget, and gives you a true story for every future interview.`,
        explanationHi: `### Bug bash kaam kyun karta hai (psychology)

Wahi app 6 sprint dekhne ke baad QA ki aankhein *literally* problems dekhna band kar deti hain — brain known flows automate kar leti hai (yahi pesticide paradox hai). Support engineer jo din bhaar gussa calls uthata hai, product bilkul alag tarike se use karta hai, aur ==nayi aankhein wahi bugs pakadti hain jo familiarity chhupa deti hai==.

### Aisa chalao jisme sach mein bugs niklein

1. **Scope do**: "staging build pe checkout + search" — "app test karo" nahi
2. **Time-box**: 60-90 minute, sab ke liye same slot (energy!)
3. **Rules**: har bug mein steps + screenshot; duplicate allowed (frequency = signal)
4. **Incentives**: chhote prize — "best bug", "most bugs", "ajeeb tarin finding"
5. **Turant triage**: QA + PO ke saath 30 minute sab severity-rank karein
6. **Loop band karo**: results publish karo — "23 bugs, 4 Sev-2, Friday tak fix" — warna agli baar koi nahi aayega

### Tour testing menu (chhoti teams ke liye best)

Har bande ko ek alag "tour":

- **Money tour** — price, total, refund, rounding se jude sab
- **Error-message tour** — cheezein todo aur har error message ko number do
- **Landmark tour** — 10 sabse zyada use hone wali journeys end-to-end
- **Supermodel tour** — pure UI: alignment, overflow, mobile, dark mode
- **Obsessive-compulsive tour** — ek flow absurd tak repeat (same item 50 baar add/remove)

Har tour ka narrow focus ajeeb bugs nikalta hai jo broad testing kabhi nahi dhoondhti.

### Interview mein kaise ghusaao

"Purpose team mein quality kaise improve karte ho?" — ek line kaafi hai:

> "Regular suite ke alawa main quarterly bug bash aur support-team usability pass chalata hoon — ==pichhle bash ne 4 Sev-2 nikale the jo humari regression ke liye blind ho chuke the.=="

Ek line mein initiative + team culture + measurable outcome.

> TIP: Kabhi chalaya nahi, to current project pe IS sprint mein chalao — 90 minute,
> zero budget, aur har future interview ke liye ek sachi kahani mil jayegi.`,
        diagram: `BUG BASH, timeline
 announce ──► 90 min all-hands ──► triage 30m ──► publish
 scope+rules   dev+PO+support      QA+PO rank     "23 bugs,
 prizes        find bugs           Sev-1 first!   4 Sev-2,
                                                   fixed Fri"
                                       └── trust ──┘
                                       (people return
                                        next quarter)`,
        memoryHook: `Bug bash = pesticide-paradox antidote. Fresh eyes, tight scope, prizes, fast triage, published results.`,
        hint: `Think scheduled chaos with fresh eyes — and a triage plan.`,
        tags: `agile, team-culture, exploratory`,
        difficulty: `EASY`,
      },
    ],
  },
  {
    name: '32. QA: API Testing & Postman',
    description: 'REST fundamentals, status codes, Postman collections & scripts, authentication, REST Assured — the API layer every modern QA must own.',
    color: 'orange',
    icon: 'globe',
    order: 32,
    questions: [
      {
        question: `What is API testing? Why test APIs at all when the UI already gets tested?`,
        answer: `**API testing** = validating the *contract between services* — requests you send, responses and side-effects you get back — directly, without the UI.

Why it beats UI-only testing:

- **Faster & stable** — no rendering, no flaky locators
- **Catches what UI hides** — UI shows "error", API tells you *which field, which code*
- **Tests earlier** — API ready before UI exists (shift-left)
- **Security/data checks** — SQL injection, response data leaks, DB side-effects

==If the API is broken, every UI above it lies. Test the foundation first.==`,
        answerHi: `**API testing** = services ke beech ka *contract* validate karna — bheja request, mila response aur side-effects — seedha, UI ke bina.

UI-only testing se kyun behtar:

- **Fast aur stable** — rendering nahi, flaky locators nahi
- **Woh pakadta hai jo UI chhupata hai** — UI "error" dikhata hai, API batata hai *kaunsa field, kaunsa code*
- **Pehle test karo** — UI banne se pehle API ready hoti hai (shift-left)
- **Security/data checks** — SQL injection, response data leaks, DB side-effects

==API tooti to upar ki har UI jhooth bolegi. Pehle foundation test karo.==`,
        explanation: `### The restaurant analogy

UI testing = judging the restaurant by the waiter and the plating. API testing = checking the kitchen — the order actually reaching the chef, the food actually being cooked right. ==A pretty dining room over a broken kitchen still serves bad food.==

### What exactly do you verify in API testing?

| Check | Example question |
|---|---|
| Status code | POST /orders → 201, not 200 or 500 |
| Response body | ~orderId~ present, ~status: "CONFIRMED"~ |
| Response schema | field names and types match the contract |
| Headers | ~Content-Type: application/json~, cookies set |
| Response time | under the agreed SLA (e.g. < 2s) |
| Side-effects | DB row created? email actually queued? |
| Negative paths | invalid token → 401; missing field → 400 with a *helpful* message |
| Security | other user's orderId → 403, never their data |

### The economics (why teams invest here)

- An API test runs in **milliseconds**; the equivalent UI journey takes a minute
- API layer is where 3-tier bugs actually live: validation gaps, wrong business rules, bad data handling — the UI just *displays* whatever comes back
- ==Grey-box workflow that halves debugging time: UI shows a bug → reproduce in Postman → if API fails, attach the request/response; if API passes, it's a UI defect.== Precise bug reports, no ping-pong.

### In the interview, structure it as layers

"I test pyramid-style: unit tests (dev), then a thick layer of API tests I own — fast and precise, then a thin UI E2E layer for the critical journeys. ==The API layer is where I find the most defects per hour of effort.=="

> TIP: The follow-up will be "which tool?" — Postman/Newman for exploration and
> suites, REST Assured when tests live inside the Java project next to Selenium.
> Know both directions of that answer.`,
        explanationHi: `### Restaurant wali analogy

UI testing = waiter aur plating se restaurant judge karna. API testing = kitchen check karna — order chef tak sach mein pahuncha, khaana sach mein sahi bana. ==Kharab kitchen ke upar sundar dining room bhi kharab khaana deti hai.==

### API testing mein exactly kya verify karte hain?

| Check | Example sawaal |
|---|---|
| Status code | POST /orders → 201, 200 ya 500 nahi |
| Response body | ~orderId~ present, ~status: "CONFIRMED"~ |
| Response schema | field names aur types contract se match |
| Headers | ~Content-Type: application/json~, cookies set |
| Response time | agreed SLA ke andar (jaise < 2s) |
| Side-effects | DB row bana? email queue mein gaya? |
| Negative paths | invalid token → 401; missing field → 400 *helpful* message ke saath |
| Security | doosre user ka orderId → 403, uska data kabhi nahi |

### Economics (teams yahan invest kyun karti hain)

- API test **milliseconds** mein chalti hai; barabar ki UI journey minute leti hai
- 3-tier bugs asal mein API layer mein rehte hain: validation gaps, galat business rules, kharab data handling — UI bas jo aaya woh *dikhati* hai
- ==Grey-box workflow jo debugging time aadha karta hai: UI pe bug dikha → Postman mein reproduce → API fail to request/response attach karo; API pass to UI defect.== Precise bug reports, ping-pong nahi.

### Interview mein layers ki tarah structure karo

"Main pyramid-style test karta hoon: unit tests (dev), phir moti API layer jo main sambhalta hoon — fast aur precise, phir patli UI E2E layer critical journeys ke liye. ==API layer mein main per-hour sabse zyada defects dhoondhta hoon.=="

> TIP: Follow-up aayega "kaunsa tool?" — exploration aur suites ke liye
> Postman/Newman, aur jab tests Selenium wale Java project ke andar rehti hain
> to REST Assured. Jawab ke dono raste aane chahiye.`,
        diagram: `        ┌─────────┐
        │   UI    │  thin E2E layer
        └────┬────┘
       ┌────┴─────┐
       │   API    │  ← thick, fast, precise
       │ (you)    │     MOST defects/hour
       └────┬─────┘
       ┌────┴─────┐
       │ services │  unit tests (dev)
       └──────────┘
UI says "error" — API says exactly which
field, which code, which row.`,
        memoryHook: `UI = the waiter, API = the kitchen. A broken kitchen can't be fixed by polishing the waiter.`,
        hint: `Contract between services, verified directly — faster, earlier, more precise than UI.`,
        tags: `api-testing, frequently-asked, rest`,
        difficulty: `EASY`,
      },
      {
        question: `What is the difference between REST and SOAP? Which do you test more and why?`,
        answer: `- **SOAP** — old XML protocol, strict contract (WSDL), built-in standards for security (WS-Security), heavy; banks/telecom legacy
- **REST** — architectural style over HTTP, JSON usually, uses standard HTTP verbs, lightweight, everywhere on the modern web

| | REST | SOAP |
|---|---|---|
| Format | JSON (usually) | XML only |
| Contract | OpenAPI/Swagger | WSDL |
| Verbs | GET/POST/PUT/DELETE | everything via POST |
| Testing | Postman, REST Assured | SoapUI |

==Modern product QA = REST 95% of the time; SOAP only in legacy integrations.==`,
        answerHi: `- **SOAP** — purana XML protocol, strict contract (WSDL), security ke built-in standards (WS-Security), bhaari; banks/telecom legacy
- **REST** — HTTP ke upar architectural style, aksar JSON, standard HTTP verbs, lightweight, aaj ki web har jagah

| | REST | SOAP |
|---|---|---|
| Format | JSON (aksar) | sirf XML |
| Contract | OpenAPI/Swagger | WSDL |
| Verbs | GET/POST/PUT/DELETE | sab kuch POST se |
| Testing | Postman, REST Assured | SoapUI |

==Aaj ki product QA = REST 95% baar; SOAP sirf legacy integrations mein.==`,
        explanation: `### The postal analogy

- **REST** = sending postcards: standard postal system (HTTP), light envelopes (JSON), address = the URL, what you do depends on the *method* (GET = read, POST = send)
- **SOAP** = sending registered legal mail: one strict envelope format, formal contract (WSDL), guaranteed formalities — heavy but banks trust it

### What changes for YOU as the tester

| Testing concern | REST | SOAP |
|---|---|---|
| Tool | Postman / REST Assured | SoapUI (XML assertions are painful in Postman) |
| Request body | small JSON | full XML envelope with ~<soap:Envelope>~ |
| Errors | HTTP status codes | 200 OK often even for faults! Fault lives in the XML body |
| Contract testing | OpenAPI spec | WSDL + XSD validation |

==The SOAP gotcha interviewers love: SOAP faults often travel with HTTP 200 — you must parse the body for ~<soap:Fault>~.== If you mention this, you've actually touched SOAP.

### Sample REST request (what you'll write daily)

~~~
POST /api/v1/orders  HTTP/1.1
Host: shop.example.com
Authorization: Bearer <token>
Content-Type: application/json

{ "items": [{"sku": "TSHIRT-42", "qty": 2}],
  "coupon": "SAVE100" }
~~~

Clean, readable, cheap to test — which is exactly why the industry moved to REST.

### If you've never touched SOAP, say it smartly

"I've tested REST heavily. I understand SOAP's model — WSDL contracts, XML envelopes, the HTTP-200-fault quirk — and could test it with SoapUI; my current products just don't expose SOAP." Honest + informed beats fake depth.

> INTERVIEW: "Why do banks still use SOAP?" — WS-Security standards, ACID-style
> guarantees and formal contracts predate REST tooling; switching costs more than
> the pain. Shows you understand WHY legacy survives.`,
        explanationHi: `### Postcard wali analogy

- **REST** = postcard bhejna: standard postal system (HTTP), patle lifafe (JSON), pata = URL, kaam *method* se decide hota hai (GET = padho, POST = bhejo)
- **SOAP** = registered legal letter: ek strict envelope format, formal contract (WSDL), formalities guaranteed — bhaari par banks bharosa karti hain

### AAPKE liye kya badalta hai (tester ke roop mein)

| Testing concern | REST | SOAP |
|---|---|---|
| Tool | Postman / REST Assured | SoapUI (Postman mein XML assertions painful) |
| Request body | chhota JSON | poora XML envelope ~<soap:Envelope>~ ke saath |
| Errors | HTTP status codes | faults ke liye bhi aksar 200 OK! Fault XML body mein |
| Contract testing | OpenAPI spec | WSDL + XSD validation |

==Wo SOAP gotcha jo interviewer pasand karte hain: SOAP faults aksar HTTP 200 ke saath aate hain — body mein ~<soap:Fault>~ parse karna padta hai.== Yeh bola to lagta hai aapne SOAP sach mein chhua hai.

### Sample REST request (jo roz likhoge)

~~~
POST /api/v1/orders  HTTP/1.1
Host: shop.example.com
Authorization: Bearer <token>
Content-Type: application/json

{ "items": [{"sku": "TSHIRT-42", "qty": 2}],
  "coupon": "SAVE100" }
~~~

Saaf, padhne-layak, test karna sasta — isi liye industry REST pe gayi.

### SOAP kabhi chhua nahi, to samajdaari se bolo

"Maine REST heavily test kiya hai. SOAP ka model samajhta hoon — WSDL contracts, XML envelopes, HTTP-200-fault quirk — aur SoapUI se test kar sakta hoon; mera current product SOAP expose nahi karta." Imaandar + jaanakaar, fake depth se behtar.

> INTERVIEW: "Banks SOAP kyun use karti hain?" — WS-Security standards, ACID-style
> guarantees aur formal contracts REST tooling se pehle se hain; switch ka kharcha
> dard se zyada hai. Isse lagta hai legacy KYUN zinda hai, woh pata hai.`,
        diagram: `REST                          SOAP
postcard 💌                   registered letter 📜
────────────────────         ────────────────────
JSON, light                   XML envelope, heavy
HTTP verbs = actions          all actions = POST
Postman/REST Assured          SoapUI
status codes = truth          200 OK even on fault! ⚠
the modern web                banks, telecom legacy`,
        memoryHook: `REST = postcards. SOAP = registered legal mail. Test REST daily, respect SOAP in banks.`,
        hint: `One is a lightweight style over HTTP; the other is a strict XML protocol.`,
        tags: `api-testing, rest, soap, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `Explain HTTP methods and idempotency. Which methods are safe vs idempotent?`,
        answer: `| Method | Job | Safe (no change)? | Idempotent? |
|---|---|---|---|
| GET | read | ✅ | ✅ |
| HEAD | read headers | ✅ | ✅ |
| OPTIONS | what's allowed | ✅ | ✅ |
| POST | create / trigger | ❌ | ❌ |
| PUT | full replace | ❌ | ✅ |
| PATCH | partial update | ❌ | ⚠ usually ✅ |
| DELETE | remove | ❌ | ✅ |

- **Safe** — server state untouched
- **Idempotent** — call it 1× or 5×, result is the same

==Idempotency is WHY you retry a PUT/DELETE safely but never blindly retry a POST.==`,
        answerHi: `| Method | Kaam | Safe (koi change nahi)? | Idempotent? |
|---|---|---|---|
| GET | padhna | ✅ | ✅ |
| HEAD | headers padhna | ✅ | ✅ |
| OPTIONS | kya allowed hai | ✅ | ✅ |
| POST | banana / trigger | ❌ | ❌ |
| PUT | poora replace | ❌ | ✅ |
| PATCH | partial update | ❌ | ⚠ aksar ✅ |
| DELETE | hataana | ❌ | ✅ |

- **Safe** — server ki state untouched
- **Idempotent** — 1 baar ya 5 baar bulao, result same

==Idempotency hi wajah hai ki PUT/DELETE retry safe hai par POST kabhi blind retry nahi.==`,
        explanation: `### Why a QA must own this (not just devs)

The classic production incident: user clicks "Pay", network is slow, user (or the retry library) fires the request again → ==two payments==. That's a POST that wasn't made idempotent. QA tests for this:

- Submit the same POST twice → expect ONE order (via idempotency key) or a clean 409
- Retry a PUT after timeout → data must stay consistent

### Each verb, the tester's lens

- **GET** — must NEVER change data. Sneaky bug: GET that increments a view counter *and* updates a row other endpoints read — race conditions love that. Also: pass sensitive data in GET? It lands in server logs and browser history — test for that too
- **POST** — creates. Test: missing field → 400 with the field named; duplicate → 201 or 409, never silent double
- **PUT** — full replace. ==Test the trap: PUT without an optional field should WIPE it (replace semantics). If the API keeps the old value, it's PATCH behavior mislabeled as PUT==
- **PATCH** — ~{"op": "replace", "path": "/email"}~ or simple partial JSON. Test two PATCHes racing
- **DELETE** — deleting twice: 1st → 204, 2nd → 204 or 404, either is defensible — but 500 is not

### Idempotency key (the industry fix)

~~~
POST /payments
Idempotency-Key: 7f3c-9a2b-...

→ retry with the SAME key: server returns the first
  result instead of charging again
~~~

Test: same key + different body → 422; same key after success → original response.

> INTERVIEW: "PATCH idempotent hai?" — nuance answer: ~PATCH {set email=X}~ is
> idempotent; ~PATCH {increment count}~ is NOT. So "usually yes, not guaranteed" —
> that nuance is exactly what they're fishing for.`,
        explanationHi: `### QA ko yeh kyun aana chahiye (sirf dev ko nahi)

Classic production incident: user "Pay" click karta hai, network slow, user (ya retry library) request dobara bhejta hai → ==do payment==. Woh idempotent na banaya gaya POST tha. QA iska test karti hai:

- Wahi POST do baar bhejo → EK order expect karo (idempotency key se) ya saaf 409
- Timeout ke baad PUT retry → data consistent rehna chahiye

### Har verb, tester ke nazariye se

- **GET** — kabhi data change NA kare. Sneaky bug: GET jo view counter badhata hai *aur* ek row update karta hai jise doosre endpoints padhte hain — race conditions isse pyaar karti hain. Aur: GET mein sensitive data? Server logs aur browser history mein jayega — woh bhi test karo
- **POST** — banata hai. Test: missing field → 400 field ka naam lekar; duplicate → 201 ya 409, chupke double kabhi nahi
- **PUT** — poora replace. ==Trap test: optional field ke bina PUT usse MITA de (replace semantics). API purani value rakhe to woh PATCH behavior hai jo PUT ke kapde mein hai==
- **PATCH** — ~{"op":"replace","path":"/email"}~ ya simple partial JSON. Do PATCH race karo
- **DELETE** — do baar delete: 1st → 204, 2nd → 204 ya 404, dono theek — par 500 nahi

### Idempotency key (industry ka fix)

~~~
POST /payments
Idempotency-Key: 7f3c-9a2b-...

→ SAME key se retry: server dobara charge karne ki
  jagah pehla result wapas deta hai
~~~

Test: same key + alag body → 422; success ke baad same key → original response.

> INTERVIEW: "PATCH idempotent hai?" — nuance wala jawab: ~PATCH {set email=X}~
> idempotent hai; ~PATCH {increment count}~ NAHI hai. Matlab "aksar haan, guarantee
> nahi" — yahi nuance woh dhoondh rahe hote hain.`,
        diagram: `           safe   idempotent
GET  📖     ✅       ✅        read freely, retry freely
POST 🆕     ✗        ✗        NEVER blind-retry (double pay!)
PUT  ♻️     ✗        ✅        retry = same final state
PATCH✂️    ✗        ⚠ usual   depends on operation
DELETE🗑️   ✗        ✅        2nd delete: 404, not 500

double-click on PAY button = the POST that
wasn't idempotent → two orders → QA's job`,
        memoryHook: `Safe = read-only. Idempotent = retry-proof. GET/PUT/DELETE forgive retries; POST never does.`,
        hint: `Two properties: does it change state, and do repeated calls change it further.`,
        tags: `api-testing, http, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `Explain HTTP status codes. Which ones must a QA know cold?`,
        answer: `Five families:

- **1xx** — informational (rare)
- **2xx** — success: **200** OK, **201** Created (POST), **204** No Content (DELETE)
- **3xx** — redirect: **301** permanent, **302** temporary, **304** Not Modified (cache!)
- **4xx** — client's fault: **400** bad request, **401** not authenticated, **403** authenticated but forbidden, **404** not found, **409** conflict, **429** rate-limited
- **5xx** — server's fault: **500** crash, **502** bad gateway, **503** unavailable, **504** gateway timeout

==The pair everyone mixes: 401 = "who are you?" vs 403 = "I know you, but no."==`,
        answerHi: `Paanch families:

- **1xx** — informational (rare)
- **2xx** — success: **200** OK, **201** Created (POST), **204** No Content (DELETE)
- **3xx** — redirect: **301** permanent, **302** temporary, **304** Not Modified (cache!)
- **4xx** — client ki galti: **400** bad request, **401** not authenticated, **403** authenticated par forbidden, **404** not found, **409** conflict, **429** rate-limited
- **5xx** — server ki galti: **500** crash, **502** bad gateway, **503** unavailable, **504** gateway timeout

==Jo pair sab mix karte hain: 401 = "aap kaun?" vs 403 = "jaanta hoon, par nahi."==`,
        explanation: `### The nightclub analogy (401 vs 403, forever memorable)

- **401** — bouncer asks for ID. You didn't show it (or it's fake/expired) → you're not even *identified*
- **403** — bouncer checks your ID, knows exactly who you are → "VIP section is not for you, sir." Identity fine, *permission* denied

Same in APIs: 401 = missing/invalid token → login again. 403 = valid token, wrong role → fix permissions, don't retry login.

### The QA-critical codes, with test triggers

| Code | Fire it by... | What you're really testing |
|---|---|---|
| 200 / 201 | happy path | right verb + right payload |
| 204 | DELETE success | no body returned — don't fail your test parsing JSON! |
| 400 | missing field, wrong type | error message *names the field* |
| 401 | no token / expired token | re-login flow works |
| 403 | user A's token on user B's order | **security: data isolation** |
| 404 | bad ID | doesn't leak "this ID exists" for other users |
| 409 | duplicate create | conflict handled, not silent |
| 429 | hammer the endpoint | rate limiter works + ~Retry-After~ header present |
| 500 | (shouldn't be able to!) | if YOU can trigger it with normal input, that's a bug |
| 502/504 | downstream dead/slow | graceful degradation, timeout handling |

### The assertions that make API tests great

Status code alone is shallow. A strong Postman/REST Assured suite asserts:

1. Status code — exact, not just "not 500"
2. Response body — key fields + values (order status == "CONFIRMED")
3. Schema — field names/types (JSON schema validation)
4. Response time — ~pm.responseTime < 2000~ or ~then().time(lessThan(2000))~
5. Side effect — DB row / follow-up GET shows the change

===Trap: DELETE returns 204 with an EMPTY body — a test that does response.json() on it will throw. Handle empties.===

> INTERVIEW: "You got a 500 — what do you do?" — don't just log it. Capture
> request, response, timestamp, correlation ID → check server logs → find the
> input that triggers it → one-line repro for the dev. 500s from normal user
> input are almost always validation gaps.`,
        explanationHi: `### Nightclub wali analogy (401 vs 403, hamesha yaad rahega)

- **401** — bouncer ID maangta hai. Aap dikhaya hi nahi (ya nakli/expired) → aap *identify* hi nahi hue
- **403** — bouncer ID dekh leta hai, exactly jaanta hai aap kaun ho → "VIP section aapke liye nahi, sir." Identity theek, *permission* nahi

API mein wahi: 401 = token missing/invalid → dobara login. 403 = token sahi, role galat → permission theek karo, login dobara mat karo.

### QA-critical codes, test triggers ke saath

| Code | Aise fire karo... | Asal mein test kya kar rahe ho |
|---|---|---|
| 200 / 201 | happy path | sahi verb + sahi payload |
| 204 | DELETE success | body nahi aati — JSON parse karoge to test fail! |
| 400 | field missing, type galat | error message *field ka naam* de |
| 401 | token nahi / expired | re-login flow chalta hai |
| 403 | user A ka token user B ke order pe | **security: data isolation** |
| 404 | galat ID | doosre users ke liye "yeh ID exist karti hai" leak na kare |
| 409 | duplicate create | conflict handle ho, chupchaap nahi |
| 429 | endpoint pe maarо | rate limiter + ~Retry-After~ header |
| 500 | (normal se na ho paye!) | aap normal input se kar sake to bug hai |
| 502/504 | downstream mara/slow | graceful degradation, timeout handling |

### Wo assertions jo API tests great banati hain

Sirf status code shallow hai. Strong Postman/REST Assured suite assert karti hai:

1. Status code — exact, sirf "not 500" nahi
2. Response body — key fields + values (order status == "CONFIRMED")
3. Schema — field names/types (JSON schema validation)
4. Response time — ~pm.responseTime < 2000~ ya ~then().time(lessThan(2000))~
5. Side effect — DB row / follow-up GET se change dikhe

===Trap: DELETE 204 ke saath EMPTY body deta hai — response.json() throw karega. Empty handle karo.===

> INTERVIEW: "500 aaya — kya karoge?" — sirf log nahi. Request, response,
> timestamp, correlation ID pakdo → server logs dekho → input dhoondo jo trigger
> karta hai → dev ke liye one-line repro. Normal user input se aaya 500 aksar
> validation gap hota hai.`,
        diagram: `STATUS CODE MAP (QA edition)

 1xx ▏info      (rarely seen)
 2xx ▏success   200 ok │ 201 created(POST) │ 204 empty(DELETE)
 3xx ▏redirect  301 │ 302 │ 304 cached!
 4xx ▏YOUR fault  400 bad req    401 who? → login again
                   403 no entry! 404 gone    409 dup  429 slow down
 5xx ▏SERVER fault 500 crash │ 502/504 gateway │ 503 down

 401 vs 403: no ID vs "not on the list"`,
        memoryHook: `4xx = your fault, 5xx = their fault. 401 = "who are you?", 403 = "I know you — still no."`,
        hint: `Five families — and the 401/403 difference is the interview favorite.`,
        tags: `api-testing, http, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `What is the difference between PUT and PATCH? Give a concrete bug each one catches.`,
        answer: `- **PUT** = *full replace*: send the complete object; missing fields are wiped
- **PATCH** = *partial update*: send only what changes; the rest stays

PUT bug it catches: PUT without ~email~ wipes the email — if the API keeps it, PUT is lying (it's behaving like PATCH)
PATCH bug it catches: PATCH ~{"email": null}~ — did null mean "clear the field" or "don't touch"? ==Ambiguity here is a real data-loss source.==`,
        answerHi: `- **PUT** = *poora replace*: poora object bhejo; missing fields mit jaati hain
- **PATCH** = *partial update*: sirf jo badalna hai bhejo; baaki waise rahegi

PUT ka bug: ~email~ ke bina PUT → email MITNI chahiye — API usse rakhe to PUT jhooth bol raha hai (PATCH jaisa behave kar raha hai)
PATCH ka bug: PATCH ~{"email": null}~ — null ka matlab "field clear karo" ya "mat chhedo"? ==Yahan ki ambiguity asli data-loss ka source hai.==`,
        explanation: `### The form analogy

- **PUT** = re-filling the entire application form with fresh values — every field, even the ones you didn't change. Submit with a blank field? That blank SAVES.
- **PATCH** = a correction slip: "change only the phone number" — nothing else is touched

### PUT in action

~~~
PUT /users/42
{ "name": "Riya", "phone": "9876543210" }
        ↑ email NOT sent → server clears it (replace semantics)
~~~

- Response shows ~email: null~ — correct PUT behavior
- ==The bug to file: a UI that loads the user, edits phone, but PUTs only {name, phone} — silently destroying the email.== This is a REAL production incident pattern

### PATCH in action

~~~
PATCH /users/42
{ "phone": "9876543210" }
        ↑ only phone changes; name/email untouched
~~~

- PATCH ambiguity: ~{"email": null}~ — JSON Patch (~RFC 6902: {op:"replace", path:"/email", value:null}~) is explicit; plain "partial JSON" PATCH is ambiguous per API
- Two simultaneous PATCHes → last-write-wins races; test concurrent updates

### Test cases a 3-yr QA writes for this pair

1. PUT with ALL fields → 200, all values updated
2. PUT with a missing optional field → ==field becomes null (verify this is INTENDED!)==
3. PATCH with one field → only that field changes
4. PATCH with ~null~ → contract says what? Test whatever the spec says, file a bug if the spec is silent
5. PUT/PATCH on another user's ID → 403
6. PUT/PATCH with a *readonly* field (~createdAt~) → ignored or 400, never silently accepted

### The interview one-liner

> "PUT replaces the whole photo; PATCH is a spot-fix on one corner. My job is to catch the UI that accidentally wipes data via a partial PUT — that bug ships more often than you'd think."

> INTERVIEW: "Which is more common in your projects?" — PATCH for edit forms,
> PUT rarely. But knowing PUT's wipe semantics is what separates testers who've
> read a spec from testers who've debugged a data-loss incident.`,
        explanationHi: `### Form wali analogy

- **PUT** = poora application form naye values se dobara bharna — har field, jo change nahi kiya woh bhi. Ek field blank chhoda? Woh blank SAVE ho jayegi.
- **PATCH** = correction slip: "sirf phone number badlo" — baaki kuch nahi chhedа

### PUT action mein

~~~
PUT /users/42
{ "name": "Riya", "phone": "9876543210" }
        ↑ email nahi bheja → server usse clear kar degi (replace semantics)
~~~

- Response mein ~email: null~ — sahi PUT behavior
- ==Jo bug file karna hai: UI jo user load karti hai, phone edit karti hai, par sirf {name, phone} PUT kar deti hai — email chupke destroy.== Yeh REAL production incident pattern hai

### PATCH action mein

~~~
PATCH /users/42
{ "phone": "9876543210" }
        ↑ sirf phone badla; name/email untouched
~~~

- PATCH ki ambiguity: ~{"email": null}~ — JSON Patch (~RFC 6902: {op:"replace", path:"/email", value:null}~) explicit hai; plain "partial JSON" PATCH API ke hisaab se ambiguous
- Do simultaneous PATCH → last-write-wins race; concurrent updates test karo

### 3-saal QA is pair ke liye jo cases likta hai

1. SAARE fields ke saath PUT → 200, sab values updated
2. Ek optional field missing rakh ke PUT → ==field null ban jaye (verify karo yeh INTENDED hai!)==
3. Ek field ke saath PATCH → sirf woh field badle
4. ~null~ ke saath PATCH → contract kya kehta hai? Spec jo bole test karo; spec chup ho to bug file karo
5. Doosre user ke ID pe PUT/PATCH → 403
6. *readonly* field (~createdAt~) ke saath PUT/PATCH → ignore ya 400, chupke accept kabhi nahi

### Interview one-liner

> "PUT poora photo replace karta hai; PATCH ek kone ka spot-fix. Mera kaam hai woh UI pakadna jo partial PUT se chupke data mita deti hai — yeh bug aapki soch se zyada ship hota hai."

> INTERVIEW: "Projects mein kaunsa common hai?" — edit forms ke liye PATCH,
> PUT rare. Par PUT ke wipe semantics jaanna hi fark hai — spec padhne wale tester
> aur data-loss incident debug karne wale tester mein.`,
        diagram: `PUT  (replace)            PATCH (partial)
─────────────────         ─────────────────
{name:"Riya",             {phone:"98..."}
 phone:"98..."}           → only phone changes
→ email WIPED ✂️           → email safe 🛡

UI loads user, edits phone,
sends PUT {name,phone}     PATCH {email: null}
= email silently gone      = clear or skip?? 🤷
REAL BUG — test for it!    contract must say!`,
        memoryHook: `PUT = full replacement photo. PATCH = one-corner spot-fix. Test the accidental PUT-wipe.`,
        hint: `Whole object vs only the changed fields — and what happens to the rest.`,
        tags: `api-testing, http, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What do you actually VERIFY in an API response? Give your complete checklist.`,
        answer: `Six layers, every response:

1. **Status code** — exact expected code
2. **Response body** — field values, not just "body exists"
3. **Schema** — field names, types, no unexpected fields
4. **Headers** — ~Content-Type~, cookies, ~Location~ on 201
5. **Timing** — within SLA (e.g. < 2s)
6. **Side effects** — DB row created, downstream event fired, cache invalidated

==Body-only testers miss half the bugs. Side-effects are where the truth lives.==`,
        answerHi: `Chhe layers, har response pe:

1. **Status code** — exact expected code
2. **Response body** — field values, sirf "body hai" nahi
3. **Schema** — field names, types, koi unexpected field nahi
4. **Headers** — ~Content-Type~, cookies, 201 pe ~Location~
5. **Timing** — SLA ke andar (jaise < 2s)
6. **Side effects** — DB row bani, downstream event gaya, cache invalidate hua

==Sirf body check karne wale aadhe bugs chhod dete hain. Side-effects mein sach rehta hai.==`,
        explanation: `### The checklist, expanded with real catches

**1. Status code** — exact: POST → 201 not 200; DELETE → 204; validation fail → 400 not 500

**2. Body assertions** — precise:
- ~order.status == "CONFIRMED"~ (value, not existence)
- ~order.total == 1400~ (the rounding — money bugs live here)
- arrays: empty list vs null — two different things, clients crash differently
- error responses: does the message *name the field*? ~"coupon: expired"~ > "invalid request"

**3. Schema validation**
- Type bugs: ~"total": "1400"~ (string!) vs ~1400~ (number) — JavaScript silently adds "1400" + 100 = "1400100" downstream
- Missing fields: response schema says ~email~ always present → test an edge (user without email) and assert it still is
- ==Extra fields: sensitive data leaking? ~internalNotes~ or ~costPrice~ in a public product API — a leak bug, not a convenience==

**4. Headers**
- ~Content-Type: application/json; charset=utf-8~ — missing charset has corrupted non-English names (é, नाम)
- 201 should carry ~Location: /orders/123~ — RESTful contract
- Security headers: ~Cache-Control: no-store~ on auth responses, ~X-Content-Type-Options: nosniff~
- Cookies: ~HttpOnly~, ~Secure~, ~SameSite~ flags

**5. Timing**
- Assert ~p95~ under SLA, not average (average hides the slow 5%)
- Watch first-call vs warmed-call (cold cache tells a different story)

**6. Side effects (the layer that separates juniors from seniors)**
- DB: the order row exists, status right, timestamps sane
- Downstream: email/notification actually queued
- Cache: after update, does the GET return fresh data?
- Logs: correlation ID present — debugging gift for future you

### Turn the checklist into code (Postman)

~~~
pm.test("201 created", () => pm.response.to.have.status(201));
pm.test("total is 1400", () =>
  pm.expect(pm.response.json().total).to.eql(1400));
pm.test("under 2s", () => pm.expect(pm.responseTime).to.be.below(2000));
pm.test("content-type json", () =>
  pm.response.to.have.header("Content-Type", "application/json"));
~~~

> INTERVIEW: "What's most often forgotten?" — side effects. Everyone asserts the
> body; the bug where API says 200 but never wrote to the DB is caught only by
> layer 6. Tell the story of any such bug you caught — instant senior points.`,
        explanationHi: `### Checklist, asli catches ke saath

**1. Status code** — exact: POST → 201, 200 nahi; DELETE → 204; validation fail → 500 nahi, 400

**2. Body assertions** — precise:
- ~order.status == "CONFIRMED"~ (value, sirf "exist karta hai" nahi)
- ~order.total == 1400~ (rounding — money bugs yahin rehte hain)
- arrays: khali list vs null — do alag cheezein, clients alag tarike se crash hote hain
- error responses: message *field ka naam* deta hai? ~"coupon: expired"~ > "invalid request"

**3. Schema validation**
- Type bugs: ~"total": "1400"~ (string!) vs ~1400~ (number) — JavaScript aage chalake "1400" + 100 = "1400100" bana dega
- Missing fields: response schema kehta hai ~email~ hamesha hogi → edge test karo (bina email wala user) aur dekho woh hai hi
- ==Extra fields: sensitive data leak? Public product API mein ~internalNotes~ ya ~costPrice~ — leak bug hai, suvidha nahi==

**4. Headers**
- ~Content-Type: application/json; charset=utf-8~ — charset missing hone pe non-English naam corrupt hue (é, नाम)
- 201 ke saath ~Location: /orders/123~ hona chahiye — RESTful contract
- Security headers: auth responses pe ~Cache-Control: no-store~, ~X-Content-Type-Options: nosniff~
- Cookies: ~HttpOnly~, ~Secure~, ~SameSite~ flags

**5. Timing**
- Average nahi, ~p95~ SLA ke neeche assert karo (average slow 5% ko chhupa deta hai)
- First-call vs warmed-call dekho (cold cache alag kahani)

**6. Side effects (woh layer jo junior aur senior mein fark karti hai)**
- DB: order row exist karti hai, status sahi, timestamps sane
- Downstream: email/notification sach mein queue mein gaya
- Cache: update ke baad GET fresh data deta hai?
- Logs: correlation ID — future ke aap ke liye debugging gift

### Checklist ko code banao (Postman)

~~~
pm.test("201 created", () => pm.response.to.have.status(201));
pm.test("total is 1400", () =>
  pm.expect(pm.response.json().total).to.eql(1400));
pm.test("under 2s", () => pm.expect(pm.responseTime).to.be.below(2000));
pm.test("content-type json", () =>
  pm.response.to.have.header("Content-Type", "application/json"));
~~~

> INTERVIEW: "Sabse zyada kya bhoola jaata hai?" — side effects. Body sab assert
> karte hain; API 200 bole par DB mein likha hi nahi — woh bug sirf layer 6
> pakadta hai. Aisa koi bug pakda ho to kahani sunao — instant senior points.`,
        diagram: `RESPONSE ONION — six layers
┌ status code ────────────────┐
│ ┌ body values ────────────┐ │
│ │ ┌ schema/types ───────┐ │ │
│ │ │ ┌ headers ────────┐ │ │ │
│ │ │ │ ┌ timing p95 ─┐ │ │ │ │
│ │ │ │ │ ┌side fx────┐│ │ │ │ │
│ │ │ │ │ │ DB│queue│ ││ │ │ │ │
│ │ │ │ │ │cache│logs│ ││ │ │ │ │
│ │ │ │ │ └────────────┘│ │ │ │ │
bug at layer 6 = API lies with a smile`,
        memoryHook: `Code → Body → Schema → Headers → Timing → Side-effects. The deeper the layer, the rarer the tester who checks it.`,
        hint: `Six layers — the response itself plus what it did to the world.`,
        tags: `api-testing, frequently-asked, postman`,
        difficulty: `MEDIUM`,
      },
      {
        question: `Explain request building blocks: path params vs query params vs headers vs body — where does what go?`,
        answer: `Four compartments, four purposes:

- **Path param** — identifies the RESOURCE: ~/orders/123~ (123 = which order)
- **Query param** — filters/sorts/pages the collection: ~/orders?status=paid&sort=desc&page=2~
- **Headers** — metadata & auth: ~Authorization~, ~Content-Type~, ~Accept~
- **Body** — the payload you're creating/updating: POST/PUT/PATCH JSON

==Resource identity → path. Options → query. Context/auth → headers. Data → body.==`,
        answerHi: `Chhe compartments... char compartments, char kaam:

- **Path param** — RESOURCE ki pehchaan: ~/orders/123~ (123 = kaunsa order)
- **Query param** — collection pe filter/sort/pagination: ~/orders?status=paid&sort=desc&page=2~
- **Headers** — metadata aur auth: ~Authorization~, ~Content-Type~, ~Accept~
- **Body** — jo bana/update kar rahe ho woh payload: POST/PUT/PATCH JSON

==Resource ki identity → path. Options → query. Context/auth → headers. Data → body.==`,
        explanation: `### The online-shopping delivery analogy

- **Path param** = the flat number in your address — which exact flat is receiving
- **Query param** = the instructions on the package — "leave at door", "call before"
- **Headers** = the shipping label metadata — sender, priority, package type
- **Body** = what's inside the box

### One request wearing all four

~~~
POST /api/v1/orders/123/coupons?dryRun=true
Authorization: Bearer eyJhbGci...
Content-Type: application/json
Accept: application/json

{ "code": "SAVE100" }
~~~

- ~123~ — path: which order
- ~dryRun=true~ — query: validate only, don't actually apply
- ~Authorization~ — header: who's asking
- body — the coupon data

### QA test angles per compartment

| Compartment | Bugs to hunt |
|---|---|
| Path | invalid/other-user's ID → 404 vs 403 (never leak data); string in numeric ID → 400 not 500 |
| Query | unknown param silently ignored? ~page=0~, ~page=-1~, ~limit=999999~ (DoS via pagination!) |
| Headers | missing ~Content-Type~ → 415 or 400; wrong ~Accept~ → 406; expired token → 401 not 500 |
| Body | extra fields — accepted or rejected? Empty object → 400 with message; wrong type → 400 naming the field |

### The traps interviewers probe

- ==Sensitive data in query params is a security bug==: ~?password=...~ or even ~?token=...~ lands in server access logs, browser history, proxies. Auth belongs in headers
- GET with a body? Technically possible, semantically wrong — some servers drop it. Test that your API rejects or ignores it predictably
- Pagination defaults: no ~limit~ → does it return ALL rows? That's a performance landmine

> INTERVIEW: "Where would you put a filter — path or query?" — if it identifies a
> *sub-resource* (/users/42/orders) it's path; if it selects *within* the
> collection (/orders?status=paid) it's query. Say it exactly like that.`,
        explanationHi: `### Online-shopping delivery wali analogy

- **Path param** = pata mein flat number — kaunsi exact flat receive kar rahi hai
- **Query param** = package pe instructions — "darwaze pe chhod do", "aake call karo"
- **Headers** = shipping label ka metadata — sender, priority, package type
- **Body** = box ke andar kya hai

### Ek request jo charo pehenta hai

~~~
POST /api/v1/orders/123/coupons?dryRun=true
Authorization: Bearer eyJhbGci...
Content-Type: application/json
Accept: application/json

{ "code": "SAVE100" }
~~~

- ~123~ — path: kaunsa order
- ~dryRun=true~ — query: sirf validate karo, apply mat karo
- ~Authorization~ — header: kaun pooch raha hai
- body — coupon ka data

### Har compartment ke QA test angles

| Compartment | Khojne wale bugs |
|---|---|
| Path | invalid/doosre user ka ID → 404 vs 403 (data leak kabhi nahi); numeric ID mein string → 500 nahi, 400 |
| Query | unknown param chupke ignore? ~page=0~, ~page=-1~, ~limit=999999~ (pagination se DoS!) |
| Headers | ~Content-Type~ missing → 415 ya 400; galat ~Accept~ → 406; expired token → 500 nahi, 401 |
| Body | extra fields — accept ya reject? Khali object → 400 message ke saath; galat type → field ka naam lekar 400 |

### Wo traps jo interviewer ghusedte hain

- ==Query params mein sensitive data security bug hai==: ~?password=...~ ya ~?token=...~ server access logs, browser history, proxies mein jata hai. Auth headers ka kaam hai
- GET ke saath body? Technically possible, semantically galat — kuch servers drop kar dete hain. Test karo aapki API predictable tarike se reject ya ignore kare
- Pagination defaults: ~limit~ nahi → kya SAB rows return? Performance landmine

> INTERVIEW: "Filter kahan daloge — path ya query?" — agar *sub-resource*
> identify karta hai (/users/42/orders) to path; collection ke *andar* select
> karta hai (/orders?status=paid) to query. Bilkul aise hi bolo.`,
        diagram: `POST /orders/123/items?priority=express
     │       │        │         │
     │       │        │         └─ query: options/filter
     │       │        └─────────── query: & more
     │       └──────────────────── path: WHICH resource
     └──────────────────────────── base + collection
Headers: Authorization, Content-Type  ← context
Body:    { "sku": "TSH-42", "qty": 2 } ← the payload`,
        memoryHook: `Path = which one. Query = how to slice. Headers = who and how. Body = what.`,
        hint: `Identity, options, context, payload — four different homes.`,
        tags: `api-testing, http, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `How does API authentication work? Explain Basic, API Key, Bearer/JWT and OAuth 2.0 — and how you test each.`,
        answer: `Four common schemes:

- **Basic** — ~username:password~ base64'd in the ~Authorization~ header. Only over HTTPS
- **API Key** — a static token (~X-API-Key: abc123~). Simple, machine-to-machine
- **Bearer/JWT** — signed token: ~header.payload.signature~. Stateless; server verifies signature, reads claims (expiry, role)
- **OAuth 2.0** — the *delegation* dance: you authorize an app to act on your behalf; app gets an ~access_token~ (+ ~refresh_token~)

==Test focus: expired tokens, wrong role, tampered signature, refresh flow, and 401 vs 403 correctness.==`,
        answerHi: `Chaar common schemes:

- **Basic** — ~username:password~ base64 ke saath ~Authorization~ header mein. Sirf HTTPS pe
- **API Key** — static token (~X-API-Key: abc123~). Simple, machine-to-machine
- **Bearer/JWT** — signed token: ~header.payload.signature~. Stateless; server signature verify karta hai, claims padhta hai (expiry, role)
- **OAuth 2.0** — *delegation* ka naach: aap kisi app ko apni taraf se kaam karne ka adhaar dete hain; app ko ~access_token~ (+ ~refresh_token~) milta hai

==Test focus: expired token, galat role, tampered signature, refresh flow, aur 401 vs 403 ki sahi-salamati.==`,
        explanation: `### The hotel analogy

- **Basic auth** = saying your name and password at the reception every single time
- **API key** = the gym membership card — one static card, anyone holding it gets in (so it must never leak)
- **Bearer JWT** = a stamped wristband from the front desk — bouncers (each microservice) just check the stamp, no calling reception. Stamped with expiry and zones (claims)
- **OAuth 2.0** = delegating: "let the travel agent book flights on MY card" — the agent never sees your card; they get a limited pass (scoped access token)

### JWT, the 3 dots decoded

~~~
eyJhbGciOi...  .  eyJzdWIiOiI0MiI...  .  SflKxwRJSMeK...
   header            payload              signature
 {alg:HS256}    {sub:42, role:USER,     HMAC(header+payload,
                 exp:1735689600}          secret)
~~~

- Payload is only **base64, not encrypted** — ==anyone can READ it; nobody can FORGE it without the secret==. Two implications: (1) never put secrets in the payload, (2) test tampering: change payload, keep signature → must get 401
- ~exp~ claim: expired token → 401 with a re-login message

### The OAuth 2.0 flow, compressed

1. You click "Login with Google" on SomeApp
2. Google authenticates YOU and asks "allow SomeApp to see your profile?"
3. Google gives SomeApp an **access token** (short-lived, e.g., 1 hr) + **refresh token** (long-lived)
4. SomeApp calls Google APIs with the access token
5. Token expires → SomeApp uses the refresh token to get a new one — you never log in again

The key insight: ==your password never touched SomeApp.== Delegation, not sharing.

### Your test matrix for auth (memorize this table)

| Test | Expected |
|---|---|
| No token | 401, never 500 |
| Expired token | 401 + clear error |
| Tampered signature | 401 |
| Valid token, wrong role | 403 (not 401!) |
| User A's token on user B's resource | 403/404 — never B's data |
| Refresh with old access token | new pair, old one invalidated |
| Token in URL instead of header | logs/history leak — file it |
| Brute force 100 bad tokens | 429 rate limiting |

> INTERVIEW: "Which is most secure?" is a trap — they solve different problems.
> JWT for stateless scale, OAuth 2.0 for delegation, API keys for simple M2M.
> Security comes from HTTPS everywhere + short expiry + proper secret storage.`,
        explanationHi: `### Hotel wali analogy

- **Basic auth** = har baar reception pe naam aur password bolna
- **API key** = gym membership card — ek static card, jiske bhi paas hai andar (isliye kabhi leak na ho)
- **Bearer JWT** = front desk se lagaya wristband — bouncer (har microservice) sirf stamp check karte hain, reception ko call nahi. Stamp mein expiry aur zones (claims)
- **OAuth 2.0** = delegation: "travel agent MERI taraf se flight book kare" — agent aapki card kabhi nahi dekhta; usse limited pass milta hai (scoped access token)

### JWT, teen dots decode karke

~~~
eyJhbGciOi...  .  eyJzdWIiOiI0MiI...  .  SflKxwRJSMeK...
   header            payload              signature
 {alg:HS256}    {sub:42, role:USER,     HMAC(header+payload,
                 exp:1735689600}          secret)
~~~

- Payload sirf **base64 hai, encrypted nahi** — ==koi bhi padh SAKTA hai; secret ke bina koi bana NAHI sakta==. Do baatein: (1) payload mein secrets kabhi nahi, (2) tampering test karo: payload badlo, signature wahi rakho → 401 aana chahiye
- ~exp~ claim: expired token → 401, clear message ke saath

### OAuth 2.0 flow, compressed

1. Aap SomeApp pe "Login with Google" click karte ho
2. Google AAPKO authenticate karta hai aur poochta hai "SomeApp ko profile dikhane do?"
3. Google SomeApp ko **access token** (short-lived, jaise 1 hr) + **refresh token** (long-lived) deta hai
4. SomeApp access token ke saath Google APIs call karta hai
5. Token expire → SomeApp refresh token se naya leta hai — aap dobara login nahi karte

Key insight: ==aapka password SomeApp tak gaya hi nahi.== Delegation, sharing nahi.

### Auth ka test matrix (yeh table yaad karo)

| Test | Expected |
|---|---|
| Token nahi | 401, 500 kabhi nahi |
| Expired token | 401 + saaf error |
| Tampered signature | 401 |
| Valid token, galat role | 403 (401 nahi!) |
| User A ka token user B ke resource pe | 403/404 — B ka data kabhi nahi |
| Purane access token se refresh | naya pair, purana invalid |
| Header ki jagah URL mein token | logs/history leak — file karo |
| 100 galat tokens ki maar | 429 rate limiting |

> INTERVIEW: "Sabse secure kaunsa?" — trap hai; sab alag problem solve karte hain.
> Stateless scale ke liye JWT, delegation ke liye OAuth 2.0, simple M2M ke liye
> API keys. Security aati hai: har jagah HTTPS + chhoti expiry + sahi secret storage.`,
        diagram: `AUTH SCHEMES, QA view

Basic    u:p base64 ──── HTTPS ONLY or plaintext!
API key  X-API-Key ───── static; leak = game over
JWT      Bearer eyJ...  .eyJ...  .Sfl...
              │header   │claims    │proof
              └─ readable by anyone,
                 forgeable by no one
OAuth2   you ──allow──► app ──gets──► token
         (password stays home!)

TEST: expired│tampered│wrong-role│cross-user → 401/401/403/403`,
        memoryHook: `Basic = password every time. Key = gym card. JWT = wristband. OAuth = sending the agent instead of your card.`,
        hint: `Who proves what: static secret, signed token, or delegated permission.`,
        tags: `api-testing, security, auth, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `What are Postman Collections, Environments and Variables? How do you organize a real project?`,
        answer: `**The trio:**

- **Collection** — a folder of organized requests (by feature) + tests + docs, shareable as one file
- **Environment** — a named set of variables: ~baseUrl~, ~token~ — one click switches dev ↔ staging ↔ prod
- **Variables** — ~{{baseUrl}}/orders/{{orderId}}~ — scopes: *global → collection → environment → local*

==One collection + multiple environments = same tests run everywhere. That's the whole organizational game.==`,
        answerHi: `**Trio:**

- **Collection** — organized requests ka folder (feature-wise) + tests + docs, ek file mein shareable
- **Environment** — variables ka named set: ~baseUrl~, ~token~ — ek click se dev ↔ staging ↔ prod
- **Variables** — ~{{baseUrl}}/orders/{{orderId}}~ — scopes: *global → collection → environment → local*

==Ek collection + multiple environments = wahi tests har jagah chalte hain. Poori organization ka game yahi hai.==`,
        explanation: `### Why environments save your weekends

Without variables, every URL is hardcoded: staging URL changes → you edit 200 requests, miss 3, test the wrong server, file "ghost" bugs. With ~{{baseUrl}}~: change once in the environment, everything follows. ==Testing the wrong environment is the most embarrassing QA bug there is.==

### A real project's structure (copy this)

~~~
Collection: ShopAPI
├─ 📁 Auth          (login, refresh — sets {{token}})
├─ 📁 Products      (list, search, details)
├─ 📁 Cart
├─ 📁 Orders
│   ├─ Create order
│   ├─ Get order   ← tests: status, schema, < 2s
│   └─ Cancel order
└─ 📁 Regression    (collection runner target)

Environments:
  • dev.json      (baseUrl: http://localhost:8080)
  • staging.json  (baseUrl: https://staging.api.shop.com)
  • prod.json     (read-only smoke tests only!)
~~~

### Variable scopes, and the precedence trick

Resolution order (most specific wins): **local → data → environment → collection → global**

- ~{{baseUrl}}~ → environment (switches per env)
- ~{{token}}~ → environment, set AUTOMATICALLY by the login request's test script:

~~~
// in Login request → Tests tab
const json = pm.response.json();
pm.environment.set("token", json.access_token);
~~~

- ~{{orderId}}~ → set by "Create order" test, consumed by "Get order" ==→ request chaining: one flow, variables flowing between requests==

### Level-up features to name-drop

- **Collection Runner** — run the whole collection with iterations, export results
- **Newman** — ==run collections from CLI: ~newman run shopapi.json -e staging.json~ → plugs straight into Jenkins/GitHub Actions CI==
- **Pre-request scripts** — generate timestamps, sign payloads, compute hashes
- **Data-driven**: Runner with a CSV — username,password columns → same login test × 20 users (BVA values!)
- **Monitors** — scheduled runs hitting prod, alerting on failures (poor man's uptime check)

> INTERVIEW: "How do you share with the team?" — collection + environments
> exported into the repo (or Postman workspace), variables that hold secrets stay
> in local/env files that are git-ignored. Showing you think about secret hygiene
> = instant credibility.`,
        explanationHi: `### Environments weekend kaise bachate hain

Variables ke bina har URL hardcode hai: staging URL badla → 200 requests edit karo, 3 miss, galat server pe test, "ghost" bugs file karo. ~{{baseUrl}}~ ke saath: environment mein ek baar badlo, sab badal jayega. ==Galat environment test karna sabse sharminda karne wala QA bug hai.==

### Asli project ka structure (copy karo)

~~~
Collection: ShopAPI
├─ 📁 Auth          (login, refresh — {{token}} set karta hai)
├─ 📁 Products      (list, search, details)
├─ 📁 Cart
├─ 📁 Orders
│   ├─ Create order
│   ├─ Get order   ← tests: status, schema, < 2s
│   └─ Cancel order
└─ 📁 Regression    (collection runner ka target)

Environments:
  • dev.json      (baseUrl: http://localhost:8080)
  • staging.json  (baseUrl: https://staging.api.shop.com)
  • prod.json     (sirf read-only smoke tests!)
~~~

### Variable scopes, aur precedence ka trick

Resolution order (sabse specific jeet-ta hai): **local → data → environment → collection → global**

- ~{{baseUrl}}~ → environment (per env switch)
- ~{{token}}~ → environment, login request ke test script se AUTOMATIC set:

~~~
// Login request → Tests tab mein
const json = pm.response.json();
pm.environment.set("token", json.access_token);
~~~

- ~{{orderId}}~ → "Create order" ke test se set, "Get order" mein use ==→ request chaining: ek flow, requests ke beech variables bahte hain==

### Level-up features jo naam se value dilate hain

- **Collection Runner** — poori collection iterations ke saath chalao, results export
- **Newman** — ==CLI se collections: ~newman run shopapi.json -e staging.json~ → seedha Jenkins/GitHub Actions CI mein==
- **Pre-request scripts** — timestamps banao, payloads sign karo, hashes compute
- **Data-driven**: CSV ke saath Runner — username,password columns → same login test × 20 users (BVA values!)
- **Monitors** — scheduled prod runs, failure pe alert (gharelu uptime check)

> INTERVIEW: "Team ke saath share kaise?" — collection + environments repo mein
> export (ya Postman workspace), secrets wale variables local/env files mein jo
> git-ignored hain. Secret hygiene ke baare mein sochna = instant credibility.`,
        diagram: `ONE COLLECTION, MANY WORLDS

            ShopAPI collection
                   │
     ┌─────────────┼─────────────┐
  dev.json     staging.json    prod.json
  localhost    staging.api     api.shop.com
     └────── all read {{baseUrl}} ──────┘

login test ──sets──► {{token}}
create test ─sets──► {{orderId}} ──► get order
(chained flow, zero hardcoding)

newman run shopapi.json -e staging.json
        └─► runs in Jenkins nightly`,
        memoryHook: `Collection = the suitcase, environments = the destinations, variables = the tickets. Pack once, travel anywhere.`,
        hint: `Same tests, different servers — that's what the trio buys you.`,
        tags: `api-testing, postman, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `How do you write tests and pre-request scripts in Postman? Show practical examples.`,
        answer: `Postman gives you **two JavaScript hooks per request**:

- **Pre-request Script** — runs BEFORE the request: generate data (timestamps, random emails), sign payloads
- **Tests** — runs AFTER: assertions via the ~pm~ object

~~~
// Pre-request: unique test user
pm.variables.set("email",
  "qa_" + Date.now() + "@test.com");

// Tests: 4-layer assertions
pm.test("201 created", () =>
  pm.response.to.have.status(201));
pm.test("schema ok", () => {
  const j = pm.response.json();
  pm.expect(j.id).to.be.a("number");
  pm.expect(j.status).to.eql("CONFIRMED");
});
pm.test("under 2s", () =>
  pm.expect(pm.responseTime).to.be.below(2000));
~~~

==Chaining: Tests can also ~pm.environment.set()~ — the response of one request feeds the next.==`,
        answerHi: `Postman har request ke liye **do JavaScript hooks** deta hai:

- **Pre-request Script** — request se PEHLE chalta hai: data banao (timestamps, random emails), payloads sign karo
- **Tests** — BAAD mein chalta hai: ~pm~ object se assertions

~~~
// Pre-request: unique test user
pm.variables.set("email",
  "qa_" + Date.now() + "@test.com");

// Tests: 4-layer assertions
pm.test("201 created", () =>
  pm.response.to.have.status(201));
pm.test("schema ok", () => {
  const j = pm.response.json();
  pm.expect(j.id).to.be.a("number");
  pm.expect(j.status).to.eql("CONFIRMED");
});
pm.test("under 2s", () =>
  pm.expect(pm.responseTime).to.be.below(2000));
~~~

==Chaining: Tests mein ~pm.environment.set()~ bhi — ek request ka response doosri ko khilata hai.==`,
        explanation: `### The pattern behind every great Postman test

1. **Name the test** as the expected behavior — the name is what shows in CI reports
2. **One assertion per test** — failures tell you exactly what broke
3. Use ~pm.expect()~ (Chai under the hood) for values, ~pm.response.to.have~ for response basics

### Pre-request scripts — the 3 everyday uses

~~~
// 1. Dynamic test data (never collide with yesterday's run)
pm.variables.set("email", "qa_" + Date.now() + "@test.com");
pm.variables.set("phone", "98" + _.random(10000000, 99999999));

// 2. Timestamps/signatures (many APIs need them)
pm.variables.set("ts", Date.now());

// 3. Pull a value from a file for data-driven runs
// (Runner's CSV columns arrive as {{username}}, {{password}})
~~~

### Tests — the full toolkit

~~~
// status
pm.test("400 on missing coupon field", () =>
  pm.response.to.have.status(400));

// body deep assertions
pm.test("error names the field", () => {
  pm.expect(pm.response.json().errors[0].field).to.eql("coupon");
});

// headers
pm.test("content-type json", () =>
  pm.response.to.have.header("Content-Type", "application/json"));

// response time
pm.test("SLA < 2s", () =>
  pm.expect(pm.responseTime).to.be.below(2000));

// JSON schema validation (contract testing lite)
const schema = {
  required: ["id", "status", "total"],
  properties: {
    id: { type: "number" },
    status: { type: "string" },
    total: { type: "number" }
  }
};
pm.test("schema valid", () => {
  pm.response.to.have.jsonSchema(schema);
});

// CHAINING — save for the next request
pm.environment.set("orderId", pm.response.json().id);
~~~

### Debugging trick people forget

~~~
console.log("response was:", pm.response.json());
~~~

Open **View → Show Postman Console** — your logs land there. Scripts failing "silently"? Console tells you why (usually an undefined field).

### From Postman to CI

Same collection, headless: ==~newman run shopapi.json -e staging.json --reporters cli,junit~== → JUnit XML feeds Jenkins. Write once, run everywhere.

> INTERVIEW: "How is this different from REST Assured?" — Postman scripts are
> great for exploration + collections + quick CI; REST Assured lives INSIDE the
> Java project: typed models, shared utils, versioned with the app code, and
> mixes with Selenium for UI+API flows. Teams usually run both.`,
        explanationHi: `### Har great Postman test ke peeche ka pattern

1. **Test ka naam** = expected behavior — wahi naam CI report mein dikhta hai
2. **Ek test = ek assertion** — failure se turant pata kya toota
3. Values ke liye ~pm.expect()~ (andar Chai hai), response basics ke liye ~pm.response.to.have~

### Pre-request scripts — roz ke 3 use

~~~
// 1. Dynamic test data (kal ke run se takkar kabhi nahi)
pm.variables.set("email", "qa_" + Date.now() + "@test.com");
pm.variables.set("phone", "98" + _.random(10000000, 99999999));

// 2. Timestamps/signatures (kai APIs maangti hain)
pm.variables.set("ts", Date.now());

// 3. Data-driven runs ke liye file se value
// (Runner ki CSV columns {{username}}, {{password}} ban ke aati hain)
~~~

### Tests — poora toolkit

~~~
// status
pm.test("coupon field missing pe 400", () =>
  pm.response.to.have.status(400));

// body deep assertions
pm.test("error field ka naam leta hai", () => {
  pm.expect(pm.response.json().errors[0].field).to.eql("coupon");
});

// headers
pm.test("content-type json", () =>
  pm.response.to.have.header("Content-Type", "application/json"));

// response time
pm.test("SLA < 2s", () =>
  pm.expect(pm.responseTime).to.be.below(2000));

// JSON schema validation (contract testing lite)
const schema = {
  required: ["id", "status", "total"],
  properties: {
    id: { type: "number" },
    status: { type: "string" },
    total: { type: "number" }
  }
};
pm.test("schema valid", () => {
  pm.response.to.have.jsonSchema(schema);
});

// CHAINING — agli request ke liye save
pm.environment.set("orderId", pm.response.json().id);
~~~

### Debugging trick jo sab bhool jaate hain

~~~
console.log("response tha:", pm.response.json());
~~~

**View → Show Postman Console** kholo — logs wahin. Script "chupke" fail ho rahi? Console batayega (aksar undefined field).

### Postman se CI tak

Wahi collection, headless: ==~newman run shopapi.json -e staging.json --reporters cli,junit~== → JUnit XML Jenkins ko milti hai. Ek baar likho, har jagah chalao.

> INTERVIEW: "Yeh REST Assured se kaise alag hai?" — Postman scripts
> exploration + collections + quick CI ke liye best; REST Assured Java project ke
> ANDAR rehti hai: typed models, shared utils, app code ke saath versioned, aur
> UI+API flows ke liye Selenium se mix hoti hai. Teams aksar dono chalati hain.`,
        diagram: `REQUEST LIFECYCLE in Postman

   ┌ pre-request script ─┐
   │ build dynamic data  │
   └─────────┬───────────┘
             ▼
        send request
             │
   ┌─────────▼───────────┐
   │      TESTS          │
   │ status │ body       │
   │ schema │ time       │
   └─────────┬───────────┘
             ▼
   pm.environment.set(...)
   → feeds the NEXT request (chaining)

newman run coll.json -e env.json
   └─ same tests, inside Jenkins`,
        memoryHook: `Pre-request = dress the request, Tests = judge the response, environment.set = feed the next one.`,
        hint: `JS before (prepare) and JS after (assert + chain).`,
        tags: `api-testing, postman, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What is REST Assured? Show its structure and how it fits in a Java automation framework.`,
        answer: `**REST Assured** = a Java library for API testing with a readable, given-when-then style:

~~~
given()
  .header("Authorization", "Bearer " + token)
  .body(orderPayload)
.when()
  .post("/api/orders")
.then()
  .statusCode(201)
  .body("status", equalTo("CONFIRMED"))
  .time(lessThan(2000L));
~~~

Lives in your Maven project next to Selenium + TestNG — ==API tests and UI tests in one framework, sharing data (e.g., API creates the record, UI verifies it).==`,
        answerHi: `**REST Assured** = API testing ki Java library — padhne-layak given-when-then style:

~~~
given()
  .header("Authorization", "Bearer " + token)
  .body(orderPayload)
.when()
  .post("/api/orders")
.then()
  .statusCode(201)
  .body("status", equalTo("CONFIRMED"))
  .time(lessThan(2000L));
~~~

Aapke Maven project mein Selenium + TestNG ke saath rehti hai — ==API tests aur UI tests ek framework mein, data share karte hue (API record banaye, UI verify kare).==`,
        explanation: `### Setup (Maven)

~~~
<dependency>
  <groupId>io.rest-assured</groupId>
  <artifactId>rest-assured</artifactId>
  <version>5.4.0</version>
  <scope>test</scope>
</dependency>
~~~

### The anatomy, block by block

- **given()** — prerequisites: base URI, headers, auth, cookies, request body, query params
- **when()** — the action: ~get()/post()/put()/delete()~ + path
- **then()** — verdicts: status code, body matchers (Hamcrest: ~equalTo~, ~hasSize~, ~everyItem~), headers, time SLA

### Assertions that show you're 3-yr level

~~~
.then()
  .statusCode(201)
  .body("id", notNullValue())
  .body("status", equalTo("CONFIRMED"))
  .body("items.size()", equalTo(2))          // JsonPath!
  .body("items.price", everyItem(greaterThan(0)))
  .body("total", equalTo(1400))
  .header("Content-Type", containsString("application/json"))
  .time(lessThan(2000L));
~~~

~JsonPath~ expressions (~items.size()~) + Hamcrest matchers = precise, readable claims.

### Deserialization — where Java maturity shows

~~~
Order response = given().when().get("/orders/123")
  .then().statusCode(200)
  .extract().as(Order.class);    // JSON → POJO

assertEquals(response.getStatus(), "CONFIRMED");
// pass it onward: response.getId() → feed the Selenium test
~~~

Strong typing catches renames at compile time — vs Postman, where a renamed field fails only at runtime.

### The hybrid pattern (the real interview winner)

==UI is slow, API is fast — use each for what it's good at:==

~~~
// 1. API creates test data FAST (no clicking through 6 screens)
String orderId = given().auth().oauth2(token)
  .body(newOrder("TSHIRT-42", 2))
  .when().post("/api/orders").jsonPath().get("id");

// 2. UI only verifies the interesting part
driver.get(BASE_URL + "/orders/" + orderId);
Assert.assertTrue(orderPage.showsStatus("CONFIRMED"));
~~~

Arranging test data via API cuts minutes off every test — the #1 practical trick for stable, fast suites.

### Structure inside the framework

~~~
src/test/java/
 ├─ apitests/        (REST Assured tests)
 ├─ steps/           (shared given-when-then builders)
 ├─ pojos/           (Order, User...)
 └─ uitests/         (Selenium + TestNG)
~~~

> INTERVIEW: "REST Assured vs Postman?" — Postman for exploration & manual
> regression; REST Assured when tests need versioning with app code, typed
> models, shared logic with Selenium, and heavy data-driven (TestNG DataProvider
> + API = 50 data variants in one method). Saying "I use both, for different
> jobs" is the correct senior answer.`,
        explanationHi: `### Setup (Maven)

~~~
<dependency>
  <groupId>io.rest-assured</groupId>
  <artifactId>rest-assured</artifactId>
  <version>5.4.0</version>
  <scope>test</scope>
</dependency>
~~~

### Anatomy, block by block

- **given()** — prerequisites: base URI, headers, auth, cookies, request body, query params
- **when()** — action: ~get()/post()/put()/delete()~ + path
- **then()** — verdicts: status code, body matchers (Hamcrest: ~equalTo~, ~hasSize~, ~everyItem~), headers, time SLA

### Wo assertions jo 3-saal level dikhati hain

~~~
.then()
  .statusCode(201)
  .body("id", notNullValue())
  .body("status", equalTo("CONFIRMED"))
  .body("items.size()", equalTo(2))          // JsonPath!
  .body("items.price", everyItem(greaterThan(0)))
  .body("total", equalTo(1400))
  .header("Content-Type", containsString("application/json"))
  .time(lessThan(2000L));
~~~

~JsonPath~ expressions (~items.size()~) + Hamcrest matchers = precise, padhne-layak claims.

### Deserialization — jahan Java maturity dikhti hai

~~~
Order response = given().when().get("/orders/123")
  .then().statusCode(200)
  .extract().as(Order.class);    // JSON → POJO

assertEquals(response.getStatus(), "CONFIRMED");
// aage bhejo: response.getId() → Selenium test ko do
~~~

Strong typing rename ko compile time pe pakad leti hai — Postman mein wahi field runtime pe fail hoti hai.

### Hybrid pattern (asli interview winner)

==UI slow hai, API fast — har ek ka apna kaam:==

~~~
// 1. API se test data FAST banaо (6 screens click karne ki zaroorat nahi)
String orderId = given().auth().oauth2(token)
  .body(newOrder("TSHIRT-42", 2))
  .when().post("/api/orders").jsonPath().get("id");

// 2. UI sirf interesting part verify kare
driver.get(BASE_URL + "/orders/" + orderId);
Assert.assertTrue(orderPage.showsStatus("CONFIRMED"));
~~~

API se test data banana har test se minute kaat-ta hai — stable, fast suite ka #1 practical trick.

### Framework ke andar structure

~~~
src/test/java/
 ├─ apitests/        (REST Assured tests)
 ├─ steps/           (shared given-when-then builders)
 ├─ pojos/           (Order, User...)
 └─ uitests/         (Selenium + TestNG)
~~~

> INTERVIEW: "REST Assured vs Postman?" — exploration aur manual regression ke
> liye Postman; jab tests ko app code ke saath versioning, typed models, Selenium
> se shared logic aur heavy data-driven (TestNG DataProvider + API = ek method
> mein 50 variants) chahiye — REST Assured. "Dono use karta hoon, alag kaam ke
> liye" — yahi sahi senior jawab hai.`,
        diagram: `REST ASSURED — the 3 blocks

given()                when()           then()
─────────────          ─────            ─────
baseURI, header        .get()           .statusCode(201)
auth, cookies          .post()          .body("status",
query params           .put()             equalTo("X"))
.body(payload)         .delete()        .time(<2s)
                                        .extract() ─► POJO
                                          │
HYBRID:                ┌─────────────────┘
API creates data ──► UI verifies ──► Assert
(fast arrange)      (interesting part)`,
        memoryHook: `given = setup, when = action, then = verdict. And API arranges, UI verifies.`,
        hint: `Given-When-Then in Java — library inside your Maven project.`,
        tags: `api-testing, rest-assured, automation`,
        difficulty: `MEDIUM`,
      },
      {
        question: `How do you perform data-driven API testing and chain requests together? (e.g., full E2E flow: create → verify → update → delete)`,
        answer: `**Chaining** = each request's response feeds the next via stored variables. **Data-driven** = the same flow runs for many data rows.

The E2E skeleton:
1. POST /orders → capture ~id~ + ~token~
2. GET /orders/{{id}} → verify persisted
3. PATCH /orders/{{id}} → verify updated
4. DELETE /orders/{{id}} → then GET → 404 proves the loop closes

==Each step asserts BEFORE moving on — a chained test that only checks the last step is a liar.==`,
        answerHi: `**Chaining** = har request ka response agle ko variable se milta hai. **Data-driven** = wahi flow kai data rows ke liye chalta hai.

E2E skeleton:
1. POST /orders → ~id~ + ~token~ capture
2. GET /orders/{{id}} → verify persist hua
3. PATCH /orders/{{id}} → verify update hua
4. DELETE /orders/{{id}} → phir GET → 404 proves loop band hua

==Har step aage badhne se PEHLE assert kare — sirf aakhri step check karne wala chained test jhootha hai.==`,
        explanation: `### The flow, in Postman (Collection Runner order matters!)

**Request 1 — Create**
~~~
POST {{baseUrl}}/orders    (body from CSV: {{sku}}, {{qty}})
Tests:
  pm.test("201", () => pm.response.to.have.status(201));
  const j = pm.response.json();
  pm.environment.set("orderId", j.id);        // ← the chain link
~~~

**Request 2 — Read back**
~~~
GET {{baseUrl}}/orders/{{orderId}}
Tests:
  pm.test("persisted with right total", () =>
    pm.expect(pm.response.json().total).to.eql(expectedTotal));
~~~

**Request 3 — Update**
~~~
PATCH {{baseUrl}}/orders/{{orderId}}
  { "coupon": "SAVE100" }
Tests: total reduced by 100; coupon field = "SAVE100"
~~~

**Request 4 — Delete + prove it**
~~~
DELETE {{baseUrl}}/orders/{{orderId}}
Tests: 204
Then GET /orders/{{orderId}} → pm.test("404 after delete", ...)
~~~

### The same chain in REST Assured + TestNG (data-driven)

~~~
@Test(dataProvider = "orders")
public void orderLifecycle(String sku, int qty, int expectedTotal) {
    // 1. create
    int id = given().auth().oauth2(token)
        .body(new Order(sku, qty))
    .when().post("/api/orders")
    .then().statusCode(201)
        .body("total", equalTo(expectedTotal))   // assert AT EACH STEP
        .extract().jsonPath().getInt("id");

    // 2. read
    when().get("/api/orders/{id}", id)
        .then().statusCode(200).body("id", equalTo(id));

    // 3. update + verify
    given().pathParam("id", id).body(Map.of("coupon","SAVE100"))
    .when().patch("/api/orders/{id}")
    .then().statusCode(200).body("total", equalTo(expectedTotal - 100));

    // 4. delete + prove
    when().delete("/api/orders/{id}", id).then().statusCode(204);
    when().get("/api/orders/{id}", id).then().statusCode(404);
}

@DataProvider(name = "orders")
Object[][] orders() {
  return new Object[][] {
    {"TSHIRT-42", 2, 800},     // normal
    {"MUG-1", 1, 200},         // minimum
    {"TSHIRT-42", 50, 20000}   // bulk — rounding risk!
  };
}
~~~

==BVA thinking leaked into API data: minimum, normal, bulk — rounding bugs live in the extremes.==

### Cleanup discipline (what seniors do)

- Chained tests can leave junk data → ==teardown in ~@AfterMethod~ or a final DELETE — or run the whole flow against a disposable test env that resets nightly==
- Independent beats chained when possible: chained tests fail together (one breaks, five go red) — keep true E2E chains few, and unit-ish API tests many

> INTERVIEW: "Your chained test failed at step 3 — what do you report?" — the
> exact step, the request/response pair at THAT step, plus what steps 1-2 created.
> The chain is your debugging breadcrumb — that's its second job.`,
        explanationHi: `### Flow, Postman mein (Collection Runner ka order matter karta hai!)

**Request 1 — Create**
~~~
POST {{baseUrl}}/orders    (CSV se body: {{sku}}, {{qty}})
Tests:
  pm.test("201", () => pm.response.to.have.status(201));
  const j = pm.response.json();
  pm.environment.set("orderId", j.id);        // ← chain ka link
~~~

**Request 2 — Wapas padho**
~~~
GET {{baseUrl}}/orders/{{orderId}}
Tests:
  pm.test("sahi total se persist", () =>
    pm.expect(pm.response.json().total).to.eql(expectedTotal));
~~~

**Request 3 — Update**
~~~
PATCH {{baseUrl}}/orders/{{orderId}}
  { "coupon": "SAVE100" }
Tests: total 100 kam; coupon field = "SAVE100"
~~~

**Request 4 — Delete + sabit karo**
~~~
DELETE {{baseUrl}}/orders/{{orderId}}
Tests: 204
Phir GET /orders/{{orderId}} → pm.test("delete ke baad 404", ...)
~~~

### Wahi chain REST Assured + TestNG mein (data-driven)

~~~
@Test(dataProvider = "orders")
public void orderLifecycle(String sku, int qty, int expectedTotal) {
    // 1. create
    int id = given().auth().oauth2(token)
        .body(new Order(sku, qty))
    .when().post("/api/orders")
    .then().statusCode(201)
        .body("total", equalTo(expectedTotal))   // HAR STEP pe assert
        .extract().jsonPath().getInt("id");

    // 2. read
    when().get("/api/orders/{id}", id)
        .then().statusCode(200).body("id", equalTo(id));

    // 3. update + verify
    given().pathParam("id", id).body(Map.of("coupon","SAVE100"))
    .when().patch("/api/orders/{id}")
    .then().statusCode(200).body("total", equalTo(expectedTotal - 100));

    // 4. delete + sabit
    when().delete("/api/orders/{id}", id).then().statusCode(204);
    when().get("/api/orders/{id}", id).then().statusCode(404);
}

@DataProvider(name = "orders")
Object[][] orders() {
  return new Object[][] {
    {"TSHIRT-42", 2, 800},     // normal
    {"MUG-1", 1, 200},         // minimum
    {"TSHIRT-42", 50, 20000}   // bulk — rounding ka risk!
  };
}
~~~

==BVA soch API data mein leak hui: minimum, normal, bulk — rounding bugs extremes mein rehte hain.==

### Cleanup discipline (seniors yeh karte hain)

- Chained tests junk data chhod sakti hain → ==~@AfterMethod~ mein teardown ya final DELETE — ya poora flow disposable test env pe chalao jo raat ko reset hota hai==
- Jab ho sake, chained se better independent: chained tests saath fail hoti hain (ek tooti, paanch red) — true E2E chains kam rakho, unit-ish API tests zyada

> INTERVIEW: "Chained test step 3 pe fail hui — kya report karoge?" — exact
> step, US step ka request/response pair, aur steps 1-2 ne kya banaya. Chain
> aapki debugging breadcrumb hai — woh uska doosra kaam hai.`,
        diagram: `E2E CHAIN (assert at EVERY link)

POST ──201──► [id] ──► GET ──200,total──►
                                    │
              DELETE ◄── PATCH ◄────┘
                │       200,-100
                204
                ▼
            GET → 404 ✓ (grave verified)

   × 3 data rows (min/normal/bulk)
   = data-driven lifecycle test`,
        memoryHook: `Chain the IDs, assert every link, prove the DELETE with a 404, and feed it BVA data.`,
        hint: `Variables carry IDs forward; assertions guard every step; a data file multiplies coverage.`,
        tags: `api-testing, postman, rest-assured, frequently-asked`,
        difficulty: `MEDIUM`,
      },
    ],
  },
]
