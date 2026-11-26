import type { SeedTopic } from './types'

export const qa1: SeedTopic[] = [
  {
    name: '29. QA: Manual Testing & STLC',
    description: 'Manual testing core for 3-yr QA engineers: SDLC vs STLC, smoke/sanity, regression vs retesting, test levels, 7 principles — the interview classics.',
    color: 'cyan',
    icon: 'beaker',
    order: 29,
    questions: [
      {
        question: `What is the difference between SDLC and STLC?`,
        answer: `Two different journeys:

- **SDLC** — how the *whole product* is built, dev-focused: requirement → design → code → test → deploy
- **STLC** — how *testing only* runs inside it, QA-focused: plan → design cases → execute → report → closure

==STLC is not a separate phase — it runs in parallel with SDLC, not after it.==`,
        answerHi: `Do alag safar:

- **SDLC** — *poora product* kaise banta hai, dev-focused: requirement → design → code → test → deploy
- **STLC** — uske andar *sirf testing* kaise chalti hai, QA-focused: plan → cases design → execute → report → closure

==STLC alag phase nahi hai — yeh SDLC ke saath parallel chalti hai, baad mein nahi.==`,
        explanation: `### The apartment analogy

- **SDLC** = building the *entire apartment complex* — land, bricks, wiring, paint, handover
- **STLC** = the *quality inspector's* own workflow — what he checks, when, with what checklist

The inspector doesn't wait for the whole building to finish. He checks the foundation early, wiring during construction, paint before handover. ==Testing early = catching cheap bugs.==

### Quick map — where STLC sits inside SDLC

| SDLC phase | STLC activity running in parallel |
|---|---|
| Requirements | Testers review requirements, write test plan draft |
| Design | Test case design starts, test data planning |
| Coding | Test cases ready, environment setup |
| Testing | Test execution, defect logging, retesting |
| Deployment | Regression, sanity on production/staging |
| Maintenance | Regression on patches, hotfix validation |

### What interviewers dig for

- "Testing is a phase" is the *wrong* answer — ==it's an activity spread across every phase==
- In Agile there are no big phase gates, but STLC thinking still applies per story: analyze → write cases → execute → close

> INTERVIEW: If asked "can STLC start before SDLC coding?" — YES. Requirement
> analysis and test planning start on day one. That's shift-left thinking.`,
        explanationHi: `### Apartment wali analogy

- **SDLC** = *poora apartment complex* banana — zameen, bricks, wiring, paint, handover
- **STLC** = *quality inspector* ka apna workflow — kya check karna hai, kab, kis checklist se

Inspector poora building khane ke liye ready hone ka wait nahi karta. Foundation early check karta hai, wiring construction ke time, paint handover se pehle. ==Early testing = sasta bug catching.==

### Quick map — STLC kahan baithta hai SDLC mein

| SDLC phase | Saath chalne wali STLC activity |
|---|---|
| Requirements | Testers requirements review karte hain, test plan draft |
| Design | Test case design shuru, test data planning |
| Coding | Test cases ready, environment setup |
| Testing | Execution, defect logging, retesting |
| Deployment | Regression, sanity on staging/production |
| Maintenance | Patches pe regression, hotfix validation |

### Interviewer kya check karte hain

- "Testing ek phase hai" — *galat* jawab; ==yeh har phase mein faili hui activity hai==
- Agile mein bade phase gates nahi hote, par STLC soch har story pe lagti hai: analyze → cases → execute → close

> INTERVIEW: Agar poochhe "STLC, SDLC coding se pehle start ho sakti hai?" — HAAN.
> Requirement analysis aur test planning din ek se shuru. Yahi shift-left hai.`,
        diagram: `SDLC (building the product)
┌──────────────────────────────────────────────────┐
│ Requirements → Design → Code → Test → Deploy      │
└──────────────────────────────────────────────────┘
        ↕ runs in parallel, not after
STLC (checking the product)
┌──────────────────────────────────────────────────┐
│ Req analysis → Plan → Case design → Env setup →   │
│ Execute → Defect cycle → Report → Closure         │
└──────────────────────────────────────────────────┘`,
        memoryHook: `SDLC builds the house, STLC inspects it — inspector starts when the first brick is laid, not after the housewarming.`,
        hint: `One is the full journey, the other is testing's own mini-journey inside it.`,
        tags: `manual-testing, frequently-asked, stlc`,
        difficulty: `EASY`,
      },
      {
        question: `Walk me through all the STLC phases. What does QA actually do in each?`,
        answer: `Six phases, in order:

1. **Requirement Analysis** — read requirements, spot untestable/vague items
2. **Test Planning** — strategy, scope, effort, schedule, tools → *Test Plan doc*
3. **Test Case Design** — write cases, prepare test data, get reviews done
4. **Environment Setup** — test env, builds deployed, smoke check
5. **Test Execution** — run cases, log defects, retest fixes
6. **Test Closure** — reports, metrics, lessons learned

==Entry criteria decide when a phase starts, exit criteria when it ends.==`,
        answerHi: `Chhe phases, order mein:

1. **Requirement Analysis** — requirements padho, untestable/vague cheezein pakdo
2. **Test Planning** — strategy, scope, effort, schedule, tools → *Test Plan doc*
3. **Test Case Design** — cases likho, test data banao, review karao
4. **Environment Setup** — test env, build deploy, smoke check
5. **Test Execution** — cases chalao, defects log karo, fixes retest karo
6. **Test Closure** — reports, metrics, lessons learned

==Entry criteria batata hai phase kab start, exit criteria kab khatam.==`,
        explanation: `### Phase by phase, like a cricket match

| Phase | QA's actual work | Key output |
|---|---|---|
| Requirement analysis | Ask "how do I test this? what's ambiguous?" | RTM draft, list of queries |
| Test planning | Decide scope, who tests what, timelines | Test Plan document |
| Case design | Write cases using techniques (BVA, EP...) | Test cases + test data |
| Env setup | Verify build deployed, DB seeded, access works | Ready-to-test environment |
| Execution | Pass/fail cases, log bugs, retest fixes | Execution report, defect log |
| Closure | Metrics, what went wrong, what to improve | Test closure report |

### The two words interviewers love

- **Entry criteria** — "I can start only if the build is deployed and cases are approved"
- **Exit criteria** — "I can stop when all P1 cases pass, no open critical bugs, coverage ≥ 95%"

### Real-world flavor

- Env setup is where most *delays* happen — flaky test environments are the #1 QA complaint
- Closure is the most *skipped* phase in real projects — but mention metrics like defect density and defect leakage; it makes you look senior

> TIP: Don't recite the phases like a poem. Pick 2 phases and describe YOUR real work
> in them — "In planning I estimated X story points of testing effort..." Interviewers
> hire storytellers, not poem reciters.`,
        explanationHi: `### Phase by phase, cricket match ki tarah

| Phase | QA ka asli kaam | Main output |
|---|---|---|
| Requirement analysis | Poochho "main ise test kaise karun? kya vague hai?" | RTM draft, queries ki list |
| Test planning | Scope, kaun kya test karega, timeline | Test Plan document |
| Case design | Techniques use karke cases likhna (BVA, EP...) | Test cases + test data |
| Env setup | Build deploy, DB ready, access verify | Ready-to-test environment |
| Execution | Pass/fail, bug log, fixes ka retest | Execution report, defect log |
| Closure | Metrics, kya galat hua, sudhaar | Test closure report |

### Do words jo interviewer pasand karte hain

- **Entry criteria** — "Main start tabhi karungi jab build deploy aur cases approved hon"
- **Exit criteria** — "Main rukungi jab saare P1 cases pass hon, koi critical bug open na ho, coverage ≥ 95%"

### Real-world funda

- Env setup mein sabse zyada *delay* hota hai — flaky test env QA ki #1 complaint hai
- Closure sabse zyada *skip* hota hai — par defect density, defect leakage jaise metrics mention karo; senior lagoge

> TIP: Phases poem ki tarah mat ratto. 2 phases uthao aur apna ASLI kaam batao —
> "Planning mein maine testing effort estimate kiya tha..." Interviewer storyteller
> ko hire karta hai, poem reciter ko nahi.`,
        diagram: `STLC in one view
─────────────────────────────────────────────────
 Requirement Analysis  ──►  RTM + queries
        │  entry: requirements frozen
        ▼
 Test Planning         ──►  Test Plan
        │  entry: scope confirmed
        ▼
 Test Case Design      ──►  Cases + data
        │  entry: cases reviewed
        ▼
 Environment Setup     ──►  Smoke-tested env
        │  entry: build deployed
        ▼
 Test Execution        ──►  Reports + defects
        │  exit: no critical bugs
        ▼
 Test Closure          ──►  Metrics + lessons`,
        memoryHook: `Real Plan Cases, Environment Execute Close — Requirements, Planning, Cases, Environment, Execution, Closure.`,
        hint: `Start from reading requirements, end with lessons learned.`,
        tags: `manual-testing, stlc, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `What is the difference between Verification and Validation?`,
        answer: `Both check quality, but they ask different questions:

- **Verification** — "Are we building the product **right**?" → checks documents/designs against requirements. No code needed. *Reviews, walkthroughs, static testing*
- **Validation** — "Are we building the **right product**?" → checks the actual software against user needs. *Actual test execution, dynamic testing*

==Verification happens BEFORE code runs. Validation happens ON the running code.==`,
        answerHi: `Dono quality check karte hain, par sawal alag hote hain:

- **Verification** — "Kya hum product **sahi tarike se** bana rahe hain?" → documents/design ko requirements se compare. Code chalana zaroori nahi. *Reviews, walkthroughs, static testing*
- **Validation** — "Kya hum **sahi product** bana rahe hain?" → actual software ko user ki zaroorat se compare. *Asli test execution, dynamic testing*

==Verification code chalne se PEHLE. Validation chalte hue code PE.==`,
        explanation: `### The tailor analogy

You give the tailor a design (your requirement).

- **Verification** — tailor checks the *pattern on paper* against your design before cutting cloth. Catching a wrong pattern costs nothing.
- **Validation** — you try the stitched shirt on. If it doesn't fit YOU, the pattern was "correctly followed" but the *requirement itself was wrong*.

### Static vs dynamic

| | Verification | Validation |
|---|---|---|
| Question | Building the product right? | Building the right product? |
| On | Documents, designs, code reviews | Running software |
| Type | Static testing | Dynamic testing |
| Done by | QA + devs + BA in reviews | QA while executing tests |
| Catches | Wrong design, missing details | Wrong behavior, broken flows |

### Why 3-yr engineers must know this

- Requirement defects found in verification cost **1x**; the same defect escaping to production costs **100x**
- A requirement review (verification) once caught a "date format" mismatch that would have broken a bank reconciliation — 10 minutes of review saved a week of hotfixes

> INTERVIEW: Follow-up you'll get: "Which one finds more bugs?" — Verification,
> percentage-wise, is cheaper per bug; Validation finds behavior bugs verification
> never can. You need both — that's the V-model's whole point.`,
        explanationHi: `### Darzi wali analogy

Aap darzi ko design dete hain (aapka requirement).

- **Verification** — darzi kapda kaatne se pehle *paper wale pattern* ko design se check karta hai. Galat pattern pakadne ki cost zero.
- **Validation** — aap taihari shirt pehen kar dekhte ho. Agar woh AAP pe fit na aaye, pattern "correctly follow" hua tha par *requirement hi galat thi*.

### Static vs dynamic

| | Verification | Validation |
|---|---|---|
| Sawaal | Product sahi tarike se? | Sahi product? |
| Kis pe | Documents, designs, code reviews | Chalta hua software |
| Type | Static testing | Dynamic testing |
| Kaun kare | QA + dev + BA reviews mein | QA test execute karte waqt |
| Pakadta hai | Galat design, missing details | Galat behavior, toote flows |

### 3 saal ke engineer ko yeh kyun zaroori hai

- Verification mein mila requirement defect ki cost **1x**; production tak gaya to **100x**
- Ek requirement review (verification) ne date format mismatch pakda tha jo bank reconciliation tod deta — 10 minute review, ek hafta hotfix bacha

> INTERVIEW: Follow-up aayega: "Kisme zyada bugs milte hain?" — Verification,
> per-bug cost ke hisaab se sasta hai; Validation wahi behavior bugs pakadta hai
> jo verification kabhi nahi pakad sakta. Dono chahiye — yahi V-model ka funda hai.`,
        diagram: `        Requirements
      ┌─────────────┐
      │ VERIFICATION│  paper checks (reviews, walkthrough)
      │ "right way?"│  before code runs
      └──────┬──────┘
             ▼
      ┌─────────────┐
      │  VALIDATION │  real runs (test execution)
      │ "right thing"│ on actual software
      └─────────────┘`,
        memoryHook: `Verification = paper check ("right way"). Validation = product check ("right thing"). V before V — paper before product.`,
        hint: `One checks documents, the other checks running software.`,
        tags: `manual-testing, frequently-asked, v-model`,
        difficulty: `EASY`,
      },
      {
        question: `What is the difference between Smoke testing and Sanity testing?`,
        answer: `Both are quick checks on a new build, but with different goals:

- **Smoke** — "Is the build *stable enough to test at all*?" Broad & shallow: can app open, login work, main page load? Done on **every** new build
- **Sanity** — "Did the *specific fix/change* work?" Narrow & deep: after a bugfix or small change, test only that area and its close neighbours

==Smoke = wide and shallow. Sanity = narrow and deep.==`,
        answerHi: `Dono naye build pe quick checks hain, par goal alag:

- **Smoke** — "Kya build *test karne layak hi hai*?" Broad aur shallow: app khulta hai, login chalta hai, main page load hota hai? **Har** naye build pe hota hai
- **Sanity** — "Kya *concrete fix/change* kaam kiya?" Narrow aur deep: bugfix ke baad sirf us area aur uske aas-paas test karo

==Smoke = wide aur shallow. Sanity = narrow aur deep.==`,
        explanation: `### The medical analogy

- **Smoke test** = the paramedic's first check — pulse, breathing, consciousness. Is this patient *alive enough* to treat?
- **Sanity test** = the follow-up after treatment — the leg was operated on, so can the patient now *walk that leg*? Nobody rechecks the eyes.

### Side by side

| | Smoke | Sanity |
|---|---|---|
| Goal | Build is testable | Particular change works |
| Scope | All main modules, shallow | Only changed area, deeper |
| When | Every new build | After small fixes/minor releases |
| By whom | Build verification team / QA | QA |
| Decision | Build *rejected* if smoke fails | Fix accepted / sent back |
| Documentation | Usually a checklist/script | Often ad-hoc, unscripted |

### Why this question is asked in EVERY QA interview

It checks whether you've actually *received builds*. Real-world answer sounds like:

- "Smoke suite runs in 10 minutes via Jenkins on every commit — build fails, dev gets it back immediately"
- "Last release the search fix came in, I ran a sanity on search + filters + pagination, not the whole suite"

> INTERVIEW: One-liner if interviewer says "aren't they the same?" — "Smoke decides
> whether to ACCEPT the build for testing; sanity decides whether the FIX can be
> accepted. Different decisions, different tests."`,
        explanationHi: `### Medical wali analogy

- **Smoke test** = paramedic ka pehla check — pulse, saans, hosh. Kya patient *treat karne layak zinda* hai?
- **Sanity test** = treatment ke baad ka follow-up — pair pe operation hua tha, to ab patient us *pair se chal sakta hai*? Aankhen dobara check koi nahi karta.

### Side by side

| | Smoke | Sanity |
|---|---|---|
| Goal | Build testable hai | Particular change chala |
| Scope | Saare main modules, shallow | Sirf changed area, deeper |
| Kab | Har naye build pe | Chhoti fixes/minor releases ke baad |
| Decision | Smoke fail → build *reject* | Fix accept ya wapas |
| Documentation | Usually checklist/script | Aksar ad-hoc |

### Yeh sawal har QA interview mein kyun aata hai

Isse pata chalta hai aapne *builds actually receive kiye hain* ya nahi. Real-world jawab aisa sunta hai:

- "Smoke suite Jenkins mein har commit pe 10 minute chalti hai — fail hui to build wapas dev ko"
- "Pichle release mein search fix aaya, maine search + filters + pagination ka sanity kiya, poori suite nahi"

> INTERVIEW: Agar interviewer bole "same hi to hai?" — "Smoke decide karta hai build
> TESTING ke liye accept karna hai ya nahi; sanity decide karti hai FIX accept ho
> ya nahi. Decision alag, test alag."`,
        diagram: `New build arrives
      │
      ▼
┌──────────────┐   fail   build REJECTED
│ SMOKE (wide) │──────────► back to dev
│ app, login,  │
│ home, pay    │
└──────┬───────┘
       │ pass
       ▼
  full testing
       │
       │ bugfix build arrives
       ▼
┌──────────────┐   fail   fix REJECTED
│SANITY(narrow)│──────────► back to dev
│ only search  │
│ + neighbours │
└──────────────┘`,
        memoryHook: `Smoke = "is the house on fire?" (whole house). Sanity = "is the repaired tap dry?" (one tap).`,
        hint: `One is about the whole build, the other about one fix.`,
        tags: `manual-testing, frequently-asked, build-testing`,
        difficulty: `EASY`,
      },
      {
        question: `What is the difference between Retesting and Regression testing?`,
        answer: `Different triggers, different targets:

- **Retesting** — the *failed* test case is re-run on the *fixed* build to confirm THAT bug is gone. Planned, tracked per defect
- **Regression** — *previously passing* areas are re-run to confirm the fix didn't *break something else*

==Retesting proves the fix works. Regression proves the fix broke nothing else.==`,
        answerHi: `Trigger alag, target alag:

- **Retesting** — jo test case *fail* hua tha, wahi *fixed* build pe dobara chalao taaki confirm ho ki BUG gaya. Har defect ke liye planned
- **Regression** — pehle se *pass* hote areas dobara chalao taaky confirm ho ki fix ne *kuch aur toda nahi*

==Retesting proves fix kaam karta hai. Regression proves fix ne kuch aur nahi toda.==`,
        explanation: `### The plumbing analogy

A pipe leaked in the kitchen. The plumber fixes it.

- **Retesting** — you check the kitchen pipe: is it dry now? *That exact spot.*
- **Regression** — you also check the bathroom and the wall behind the kitchen: did his "fix" push the leak somewhere else?

### Side by side

| | Retesting | Regression |
|---|---|---|
| Focus | The fixed defect | Everything the fix may have touched |
| Test cases | Only the failed case (plus its variants) | Old passing cases, smoke, impacted modules |
| Can automate? | Usually manual, defect-specific | ==The #1 target for automation== |
| Timing | Before regression, on the fixed build | Before every release |

### Why regression is automation's home

- Retesting is *one defect, one case* — writing automation for it costs more than it saves
- Regression is the *same hundreds of cases, run again and again* every build — perfect for Selenium/Playwright suites in Jenkins
- That's why every "why automate?" interview answer should land on regression

### Real-world structure

1. Bugfix build arrives → **retest the defect** (fail? → reopen)
2. Fix confirmed → **regression**: core flows + impacted modules
3. Release candidate → **full regression** (or risk-based subset if time is short)

> INTERVIEW: Twist question — "A bug is fixed, do you retest or run regression?"
> Answer: BOTH, in that order. Retest the fix first — no point regressing a build
> where the fix itself didn't work.`,
        explanationHi: `### Plumbing wali analogy

Kitchen ka pipe leak ho gaya. Plumber ne fix kiya.

- **Retesting** — kitchen pipe check karo: ab dry hai? *Wahi exact jagah.*
- **Regression** — bathroom aur kitchen ke peeche wali wall bhi check karo — usne "fix" karke leak *kahin aur* to nahi dhakela?

### Side by side

| | Retesting | Regression |
|---|---|---|
| Focus | Jo defect fix hua | Jahan fix ne asar dal sakta hai |
| Test cases | Sirf failed case (+ variants) | Purane passing cases, smoke, impacted modules |
| Automation? | Usually manual, defect-specific | ==Automation ka #1 target== |
| Timing | Regression se pehle, fixed build pe | Har release se pehle |

### Regression automation ka ghar kyun hai

- Retesting = *ek defect, ek case* — automation likhne ki cost zyada
- Regression = *wahi sau cases, baar-baar* har build pe — Selenium/Playwright + Jenkins ke liye perfect
- Isliye "automation kyun?" ka jawab hamesha regression pe land karna chahiye

### Real-world flow

1. Bugfix build aaya → **defect ka retest** (fail? → reopen)
2. Fix confirm → **regression**: core flows + impacted modules
3. Release candidate → **full regression** (ya time kam ho to risk-based subset)

> INTERVIEW: Twist — "Bug fix hua, retest karoge ya regression?" 
> Jawab: DONO, isi order mein. Pehle fix ka retest — jis build mein fix hi kaam
> nahi kar raha uska regression karna bekaar hai.`,
        diagram: `Bug #101 fixed ──► RETEST bug #101
                        │
                 fail ──┴── pass
                  │             │
              REOPEN           REGRESSION
                  │        (search, login, checkout,
               dev fixes      neighbours of the fix)
                                │
                          all pass → CLOSE bug
                              + release confidence`,
        memoryHook: `Retest = the same test again. Regress = go BACK and check old ground. "Re" for the bug, "re-" for everything else.`,
        hint: `One verifies the fix; the other verifies the side-effects of the fix.`,
        tags: `manual-testing, frequently-asked, regression`,
        difficulty: `EASY`,
      },
      {
        question: `Explain the levels of testing: Unit, Integration, System and UAT. Who does each?`,
        answer: `Four levels, from smallest piece to business reality:

- **Unit** — one method/class in isolation → *developer* (JUnit/Mockito)
- **Integration** — pieces talking to each other (service + DB) → *developer + QA*
- **System** — the full application end-to-end against requirements → *QA*
- **UAT** — real *business users* verify it fits their real workflow

==Each level catches what the previous one cannot.==`,
        answerHi: `Chaar level, sabse chhote tukde se business reality tak:

- **Unit** — ek method/class alag-thag se → *developer* (JUnit/Mockito)
- **Integration** — tukde aapas mein baat kar rahe (service + DB) → *developer + QA*
- **System** — poora app end-to-end, requirements ke against → *QA*
- **UAT** — asli *business users* verify karte hain ki unke asli workflow pe fit hota hai

==Har level woh pakadta hai jo pichla nahi pakad saka.==`,
        explanation: `### The car factory analogy

- **Unit** — test each *part* alone: does the bolt hold? does the bulb glow?
- **Integration** — assemble the *door*: bulb + switch + wiring — do they work *together*?
- **System** — test the *whole car*: drive it, brake it, in real conditions
- **UAT** — the *customer* takes a test drive: "does this car fit MY daily life?"

### Comparison table

| Level | Scope | Who | Example (e-commerce) |
|---|---|---|---|
| Unit | One method | Developer | ~calculateDiscount()~ returns 20% for coupon CODE20 |
| Integration | Module-to-module | Dev (+ QA) | Cart service saves item AND DB row appears |
| System | Whole app, prod-like env | QA | Full journey: browse → add → pay → get email |
| UAT | Business fitness | End users / client | Client's ops team runs *their* daily orders |

### The detail that separates seniors

- ==Testing pyramid==: keep LOTS of unit tests (fast, cheap), some integration, few slow UI tests on top
- Inverted pyramid (everything as UI tests) = slow, flaky, expensive — a common disease in teams with weak dev-test culture
- QA's best leverage at integration level: catch contract mismatches before UI even exists

> INTERVIEW: "Where do you find most bugs?" — honest 3-yr answer: integration
> seams (service A sends amount in paise, service B reads rupees). Unit tests pass
> on both sides; only integration testing exposes the mismatch.`,
        explanationHi: `### Car factory wali analogy

- **Unit** — har *part* alag test: bolt pakadta hai? bulb jalti hai?
- **Integration** — *door* assemble karo: bulb + switch + wiring — sab *saath* kaam kar rahe?
- **System** — *poori car* test karo: chalao, brake karo, real conditions mein
- **UAT** — *customer* test drive le: "kya yeh car MERI daily life pe fit hoti hai?"

### Comparison table

| Level | Scope | Kaun | Example (e-commerce) |
|---|---|---|---|
| Unit | Ek method | Developer | ~calculateDiscount()~ CODE20 pe 20% de |
| Integration | Module-to-module | Dev (+ QA) | Cart service item save kare AUR DB row bane |
| System | Poora app, prod jaisa env | QA | Poora safar: browse → add → pay → email |
| UAT | Business fitness | End users / client | Client ki ops team apni *daily orders* chalaye |

### Wo detail jo senior banata hai

- ==Testing pyramid==: bahut saare unit tests (fast, sasta), kuch integration, upar thode slow UI tests
- Ulta pyramid (sab kuch UI tests) = slow, flaky, mehenga — weak dev-test culture ki bimari
- QA ka best leverage integration level pe hai: UI bane se pehle hi contract mismatch pakdo

> INTERVIEW: "Sabse zyada bugs kahan milte?" — 3 saal ka imaandar jawab:
> integration seams pe (service A amount paise mein bhejta hai, service B rupees
> mein padhta hai). Dono taraf unit tests pass honge; mismatch sirf integration
> testing pakadti hai.`,
        diagram: `        ▲  UAT          few, business-driven
       ▲▲  System        QA end-to-end
      ▲▲▲  Integration   dev + QA, seams
     ▲▲▲▲  Unit          many, fast, cheap
   ────────────────
    Testing pyramid:
    base wide (unit), top narrow (UAT)`,
        memoryHook: `U-I-S-U going up: Unit (dev) → Integration (seams) → System (QA, whole app) → UAT (user smiles).`,
        hint: `Think small to big: one method → modules → whole app → real users.`,
        tags: `manual-testing, test-levels, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `What is the difference between Black box, White box and Grey box testing?`,
        answer: `It's about HOW MUCH of the internals you can see:

- **Black box** — you see only *input and output*. No code access. Functional testing, BVA, EP
- **White box** — you see *all the code*. Test paths, branches, statements. Developers' unit tests
- **Grey box** — you know the *architecture/DB/API contracts* partially, and test from outside. ==What most real QA engineers actually do==`,
        answerHi: `Yeh baat hai ki internals KITNA dikhta hai:

- **Black box** — sirf *input aur output* dikhta hai. Code ka access nahi. Functional testing, BVA, EP
- **White box** — *poora code* dikhta hai. Paths, branches, statements test karo. Developers ke unit tests
- **Grey box** — *architecture/DB/API contracts* ka partial pata hai, aur bahar se test karte ho. ==Asli QA engineers ka yahi karta hai==`,
        explanation: `### The house analogy

- **Black box** — you test the house from *outside*: knock, door opens; press switch, light on. You don't know the wiring.
- **White box** — you are the *electrician*: you check the wiring diagram itself, every wire and joint.
- **Grey box** — you have the *floor plan* but not the wiring: you know where the kitchen is, so you test smarter — "bathroom switch probably shares a line with the bedroom".

### What each enables

| | Black | White | Grey |
|---|---|---|---|
| Code access | None | Full | Partial (docs, DB, APIs) |
| Typical tester | QA | Developer | QA in modern teams |
| Techniques | BVA, EP, decision tables | Statement/branch/path coverage | API testing, SQL data checks + UI flows |
| Example | Login works? | Does ~if-else~ branch 3 execute? | Response saved in DB correctly? |

### Why grey box is the real-world answer

As a 3-yr QA you constantly do grey box:

- See a 500 error → open **Postman**, hit the API directly → check **DB** row → tell the dev "the service writes null status when the payment webhook times out"
- That's grey box: outside-in testing, inside knowledge. ==It shrinks bug-finding time from hours to minutes.==

> INTERVIEW: "Which is best?" is a trap. Answer: "They solve different problems.
> I test black box for user behavior, but I keep grey-box tools (API logs, DB
> access) ready to localize defects fast."`,
        explanationHi: `### Ghar wali analogy

- **Black box** — ghar ko *bahar se* test karo: dastak, darwaza khula; switch dabao, light jali. Wiring ka pata nahi.
- **White box** — aap *electrician* ho: wiring diagram hi check karo, har taar aur joint.
- **Grey box** — aapke paas *floor plan* hai par wiring nahi: kitchen kahan hai pata hai, isliye smart test — "bathroom switch shayad bedroom ke saath line share karta hai".

### Kaun kya enable karta hai

| | Black | White | Grey |
|---|---|---|---|
| Code access | Zero | Poora | Partial (docs, DB, APIs) |
| Typical tester | QA | Developer | Modern teams ka QA |
| Techniques | BVA, EP, decision tables | Statement/branch/path coverage | API testing, SQL checks + UI flows |
| Example | Login chala? | ~if-else~ branch 3 chala? | Response DB mein sahi save hua? |

### Grey box hi real-world jawab kyun hai

3 saal ka QA constantly grey box karta hai:

- 500 error dikha → **Postman** kholo, API seedha maaro → **DB** row dekho → dev ko bolo "payment webhook timeout hone par service null status likh rahi hai"
- Yahi grey box hai: bahar se testing, andar ka knowledge. ==Bug dhundhne ka time ghanton se minute ho jata hai.==

> INTERVIEW: "Kaunsa best hai?" — trap hai. Jawab: "Teeno alag problem solve karte
> hain. User behavior ke liye black box, par grey-box tools (API logs, DB access)
> ready rakhta hoon defects jaldi localize karne ke liye."`,
        diagram: `BLACK BOX        WHITE BOX        GREY BOX
┌────────┐      ┌────────┐      ┌────────┐
│ in → ?? │      │code,code│      │ in → API│
│ ?? → out│      │code,code│      │  ↓ DB chk│
└────────┘      │code,code│      │ out ▓▓  │
 no internals    └────────┘      └────────┘
                 full internals   partial peek
                 (dev's job)      (modern QA)`,
        memoryHook: `Black = blindfolded. White = X-ray eyes. Grey = floor plan in hand — QA's daily reality.`,
        hint: `The difference is simply what you can see: nothing, everything, or something.`,
        tags: `manual-testing, frequently-asked, test-types`,
        difficulty: `EASY`,
      },
      {
        question: `What are the 7 principles of software testing? Which ones have you actually seen in your projects?`,
        answer: `The ISTQB seven:

1. **Testing shows presence of defects**, not their absence
2. **Exhaustive testing is impossible**
3. **Early testing saves time and money** (shift-left)
4. **Defect clustering** — few modules hold most bugs
5. **Pesticide paradox** — same tests stop finding new bugs
6. **Testing is context dependent** — banking app ≠ gaming app
7. **Absence-of-errors fallacy** — a bug-free wrong product still fails

==Numbers 2, 4, 5 are what you quote when asked "why not test everything?"==`,
        answerHi: `ISTQB ke saat:

1. **Testing defects ki presence dikhati hai**, absence nahi
2. **Exhaustive testing impossible hai**
3. **Early testing time aur paisa bachati hai** (shift-left)
4. **Defect clustering** — thode modules mein zyada bugs
5. **Pesticide paradox** — wahi tests naye bugs dhundhna band kar dete hain
6. **Testing context pe depend karti hai** — banking app ≠ gaming app
7. **Absence-of-errors fallacy** — bug-free galat product phir bhi fail hai

==2, 4, 5 wahi hain jo quote karo jab poochhe "sab test kyun nahi kar sakte?"==`,
        explanation: `### Each principle, with the real-project smell

| # | Principle | What it looked like in my project |
|---|---|---|
| 1 | Presence, not absence | 500 cases passed, one payment bug still hit production |
| 2 | Exhaustive impossible | A date field: 10 years × 3 formats × 2 timezones — must use BVA, not all values |
| 3 | Early testing | A 30-min requirement review caught a currency-rounding gap worth 3 days |
| 4 | Clustering | 60% of defects came from the legacy invoice module |
| 5 | Pesticide paradox | Old suite kept passing while new code rotted — had to add/refresh cases |
| 6 | Context | Fintech project: audit trails tested hard; gaming project: latency over perfection |
| 7 | Absence-of-errors | Flawless app — for the WRONG user flow; users still left |

### The two that make you sound senior

- **Defect clustering** drives *risk-based testing*: put your best testers and automation where bugs historically live
- **Pesticide paradox** is the argument for *reviewing and upgrading* your regression suite every few sprints — delete dead cases, add ones around new code

### How to use them in interviews

Don't recite seven lines. Say: *"The three that shape my daily work are 2, 4 and 5 — I can't test everything, so I use BVA; bugs cluster, so I prioritize the invoice module; and my suite needs refreshing or it goes blind."*

> INTERVIEW: "We found zero bugs, are we good to release?" — perfect setup for
> principle 1 (presence, not absence) plus principle 7 (maybe you built the wrong
> thing right). Mention coverage gaps and risk before saying yes.`,
        explanationHi: `### Har principle, asli project ke saath

| # | Principle | Mere project mein kaisa dikha |
|---|---|---|
| 1 | Presence, not absence | 500 cases pass, phir bhi ek payment bug production mein gaya |
| 2 | Exhaustive impossible | Date field: 10 saal × 3 formats × 2 timezones — sab values nahi, BVA lagana padta hai |
| 3 | Early testing | 30 minute ki requirement review ne 3 din ka currency-rounding gap pakda |
| 4 | Clustering | 60% defects legacy invoice module se aaye |
| 5 | Pesticide paradox | Purani suite pass hoti rahi, naya code gale — cases add/refresh karne pade |
| 6 | Context | Fintech: audit trails pe hard testing; gaming: latency > perfection |
| 7 | Absence-of-errors | Bilkul sahi app — GALAT user flow ke liye; users phir bhi chale gaye |

### Do jo senior banate hain

- **Defect clustering** se *risk-based testing* banti hai: jahan bugs historically rehte hain wahan best testers aur automation lagao
- **Pesticide paradox** regression suite har kuch sprint mein *review aur upgrade* karne ka argument hai — murda cases delete, naye code ke around cases add

### Interview mein kaise use karein

Saaton lines mat ratto. Bolo: *"Mere roz ke kaam ko 2, 4, 5 shape karte hain — sab test nahi kar sakta isliye BVA; bugs cluster karte hain isliye invoice module priority; aur suite ko refresh karna padta hai warna woh andhi ho jati hai."*

> INTERVIEW: "Humne zero bugs diye, release kar dein?" — principle 1 (presence,
> not absence) + 7 (galat cheez sahi banai ho sakti ho) ka perfect setup. Haan
> bolne se pehle coverage gaps aur risk batao.`,
        diagram: `Defect clustering, visualized
Module       Defects
─────────────────────────────
Invoice    ████████████████ 60% ← put your best
Legacy     ██████           20%   tests here
Payments   ████              8%
Others     ████████         12%

Pesticide paradox
──────────────────────
sprint 1: suite finds 25 bugs
sprint 8: same suite finds 0  ← time to refresh cases!`,
        memoryHook: `7 principles = "PEE-DCAPE": Presence, Exhaustive-impossible, Early, Defect-clustering, Context, Absence-of-errors, Pesticide.`,
        hint: `Think: what did testing prove, what can't it cover, where do bugs hide, why do suites go stale.`,
        tags: `manual-testing, istqb, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `How do you decide when to STOP testing? (Exit criteria)`,
        answer: `You never stop because "it feels done" — you stop when **exit criteria** are met:

- All **planned test cases executed** (or a signed-off risk decision on the skipped ones)
- **No open critical/blocker defects**; minor ones documented with a go/no-go
- **Coverage targets met** — requirements traceability ≥ agreed %
- **Regression + smoke green** on the final release candidate build
- **Deadline/budget** — with risks explicitly signed off by stakeholders

==Testing stops by decision + evidence, not by exhaustion.==`,
        answerHi: `"Lagta hai ho gaya" se testing nahi rukti — **exit criteria** meet hone par rukti hai:

- Saare **planned test cases execute** (ya skipped cases ka signed-off risk decision)
- **Koi critical/blocker defect open nahi**; minor documented with go/no-go
- **Coverage targets meet** — requirements traceability ≥ agreed %
- Final release candidate pe **regression + smoke green**
- **Deadline/budget** — risks stakeholders se explicitly sign off

==Testing decision + evidence se rukti hai, thak ke nahi.==`,
        explanation: `### The flight analogy

A plane doesn't land when the fuel "feels low enough". It lands when the checklist says: gear down, runway in sight, clearance received. ==QA release decisions need the same checklist mentality.==

### A real exit-criteria list from a mid-size project

1. 100% of P1 cases, ≥ 95% of P2 cases executed
2. 0 open Sev-1, 0 open Sev-2 defects
3. Sev-3/4 defects: documented, deferred with product-owner sign-off
4. Requirements traceability: every requirement mapped to ≥ 1 test case result
5. Full regression green on the FINAL build (not a build from 3 days ago)
6. Automation suite pass rate ≥ 98% (known flakes documented)
7. Test summary report published

### The honest part interviewers want to hear

- Deadlines DO force stops — the professional move is to *stop with a risk memo*: "untested area X, because Y; my risk rating: medium; recommend monitoring post-release"
- ==A tester who says "I finished testing" hides risk. A tester who says "here's what's tested, what's not, and the risk" gets trusted.==

> INTERVIEW: "Time is short, what do you cut?" — risk-based answer: cut breadth,
> never depth on money-flows/security; automate-prioritize P1 paths; explicitly
> report what you didn't cover.`,
        explanationHi: `### Flight wali analogy

Plane tab nahi utarta jab fuel "kam lag raha ho". Checklist bolta hai tab utarta hai: gear down, runway dikh raha, clearance mila. ==QA release decisions mein bhi wahi checklist wala soch chahiye.==

### Ek asli mid-size project ka exit-criteria list

1. 100% P1 cases, ≥ 95% P2 cases execute
2. 0 open Sev-1, 0 open Sev-2 defects
3. Sev-3/4 defects: documented, product-owner ke sign-off ke saath deferred
4. Requirements traceability: har requirement ≥ 1 test case result se mapped
5. FINAL build pe full regression green (3 din purane build pe nahi)
6. Automation suite pass rate ≥ 98% (known flakes documented)
7. Test summary report publish

### Wo imaandar hissa jo interviewer sunna chahta hai

- Deadlines SACH mein rok deti hain — professional move hai *risk memo ke saath rukna*: "area X untested, kyunki Y; risk rating: medium; release ke baad monitoring recommend"
- =="Maine testing complete kar di" bolne wala tester risk chhupata hai. "Yeh test hua, yeh nahi, yeh risk hai" bolne wala pe trust hota hai.==

> INTERVIEW: "Time kam hai, kya kaatoge?" — risk-based jawab: breadth kaato,
> money-flows/security pe depth kabhi nahi; P1 paths pe automation focus; jo cover
> nahi kiya woh explicitly report karo.`,
        memoryHook: `Stop = CORD-R: Cases done, Open criticals zero, Requirements traced, Deadline signed-off with Risks.`,
        hint: `It's a checklist + sign-off, not a feeling.`,
        tags: `manual-testing, exit-criteria, release-readiness`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What is Exploratory Testing? How is it different from scripted testing?`,
        answer: `**Exploratory testing** = designing and executing tests *at the same time*, guided by curiosity and learning — no pre-written scripts.

- **Scripted** — steps written earlier, executed mechanically; good for *coverage & regression*
- **Exploratory** — think, probe, follow hunches *now*; good for *discovering the unknown*

==Scripted proves what you knew. Exploration finds what you didn't.== Best teams run both.`,
        answerHi: `**Exploratory testing** = test design aur execution *ek saath*, curiosity aur learning se chalaye — pehle se likhe scripts ke bina.

- **Scripted** — steps pehle likhe, mechanically execute; *coverage aur regression* ke liye
- **Exploratory** — abhi socho, ghusedo, hunch follow karo; *unknown cheezein dhoondhne* ke liye

==Scripted wahi dikhata jo pata tha. Exploration wahi dhoondta jo pata nahi tha.== Best teams dono chalate hain.`,
        explanation: `### The city analogy

- **Scripted testing** = a bus tour. Fixed route, you see the listed spots, nothing more.
- **Exploratory testing** = wandering the city on foot with a vague goal ("find good street food"). You turn where it smells interesting — and find places no tour visits.

### Why it finds bugs scripts never do

Scripts encode *yesterday's understanding*. But bugs live in:

- Weird **combinations** — back button mid-payment, refresh after submit
- **Timing** — double-click, slow network, session timeout at the wrong moment
- **Data shapes** — emoji in names, 10-digit phone with +91, negative quantities

A scripted suite almost never covers these; a curious human in 60 minutes does.

### Making it professional (this is the 3-yr level)

Random clicking is NOT exploratory testing. The professional version:

1. **Chart the area** — "today: checkout with saved cards, edge amounts"
2. **Time-box** — 60-90 min focused bursts (pomodoro style)
3. **Note & log** — every finding becomes a bug or a NEW scripted test case
4. **Debrief** — what did you learn about the product?

This is exactly **session-based test management (SBTM)** — charter, time-box, debrief.

> INTERVIEW: "Isn't exploratory just unstructured testing?" — No: it's *simultaneous
> learning and testing*, done in time-boxed charters. The proof: my exploratory
> findings feed new regression cases — exploration without capture is just tourism.`,
        explanationHi: `### Sheher wali analogy

- **Scripted testing** = bus tour. Fixed route, listed jagah dikhti hai, bas.
- **Exploratory testing** = sheher mein paidal ghoomna, halka sa goal ke saath ("achha street food dhundo"). Jahan khushboo aaye mud jao — aur aisi jagah milti hai jo koi tour nahi dikhata.

### Yeh aise bugs kaise pakadta hai jo scripts kabhi nahi pakadte

Scripts *kal ke samajh* ko encode karte hain. Par bugs rehte hain:

- Ajeeb **combinations** mein — payment ke beech back button, submit ke baad refresh
- **Timing** mein — double-click, slow network, galat waqt pe session timeout
- **Data shapes** mein — naam mein emoji, +91 ke saath 10-digit phone, negative quantity

Scripted suite yeh almost cover nahi karti; ek curious insaan 60 minute mein kar leta hai.

### Professional kaise banaye (yahi 3-saal level hai)

Random clicking exploratory testing NAHI hai. Professional version:

1. **Charter banao** — "aaj: saved cards ke saath checkout, edge amounts"
2. **Time-box** — 60-90 minute ke focused bursts
3. **Note & log** — har finding ya to bug bane ya NAYA scripted test case
4. **Debrief** — product ke baare mein kya naya seekha?

Yahi **session-based test management (SBTM)** hai — charter, time-box, debrief.

> INTERVIEW: "Exploratory matlab bina structure wali testing?" — Nahi: yeh
> *simultaneous learning + testing* hai, time-boxed charters mein. Proof: mere
> exploratory findings naye regression cases ban jaate hain — capture ke bina
> exploration bas tourism hai.`,
        diagram: `SCRIPTED                 EXPLORATORY
─────────────            ─────────────
steps written            idea
    │                      │
    ▼                      ▼
execute steps          probe → learn
    │                      │
    ▼                      ▼
expected result        new hunch ──┐
                                 │  follow
    coverage ✔          ◄─────────┘
    regression ✔          discoveries ✔
                         (feed back into
                          new scripted cases)`,
        memoryHook: `Scripted = bus tour. Exploratory = street-food walk. Every finding becomes a scripted case — exploration feeds the map.`,
        hint: `One follows yesterday's map; the other draws today's map while walking.`,
        tags: `manual-testing, exploratory, frequently-asked`,
        difficulty: `MEDIUM`,
      },
    ],
  },
]
