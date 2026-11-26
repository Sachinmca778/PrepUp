import type { SeedTopic } from './types'

export const qa8: SeedTopic[] = [
  {
    name: '39. QA: Defects & QA Process',
    description: 'Defect lifecycle, severity vs priority, bug reports that devs love, triage, RTM, test plans, metrics, and release readiness — the process maturity of a 3-yr QA.',
    color: 'rose',
    icon: 'pen',
    order: 39,
    questions: [
      {
        question: `Explain the defect lifecycle — every state and transition.`,
        answer: `~~~
NEW ──► ASSIGNED ──► FIXED ──► RETEST ──► VERIFIED ──► CLOSED
 │          │           │         │
 │          ├─ REJECTED │         └─ fail ──► REOPENED ──► (back to dev)
 │          ├─ DUPLICATE│
 │          ├─ DEFERRED │
 └─ invalid└─ NOT A BUG│
~~~

- **NEW** — tester logged it
- **ASSIGNED** — triage sent it to a dev
- **FIXED** — dev claims the fix (build given)
- **RETEST** — tester verifies; fail → **REOPENED**
- **VERIFIED → CLOSED** — fix + regression clean

==The states REJECTED / DUPLICATE / DEFERRED / REOPENED are where process maturity shows — each is a decision someone must own.==`,
        answerHi: `~~~
NEW ──► ASSIGNED ──► FIXED ──► RETEST ──► VERIFIED ──► CLOSED
 │          │           │         │
 │          ├─ REJECTED │         └─ fail ──► REOPENED ──► (dev wapas)
 │          ├─ DUPLICATE│
 │          ├─ DEFERRED │
 └─ invalid└─ NOT A BUG│
~~~

- **NEW** — tester ne log kiya
- **ASSIGNED** — triage ne dev ko bheja
- **FIXED** — dev ne fix ka dawa (build di)
- **RETEST** — tester verify kare; fail → **REOPENED**
- **VERIFIED → CLOSED** — fix + regression saaf

==REJECTED / DUPLICATE / DEFERRED / REOPENED — inhi states mein process maturity dikhti hai — har ek koi decision hai jise koi own kare.==`,
        explanation: `### The states people forget (and what they reveal)

**REOPENED** — the most politically sensitive state. Reopening says "your fix didn't work" — keep it factual: attach the repro on the NEW build. ==A reopen ratio > 10% of fixes signals devs are fixing without reproducing — that's a process conversation, not blame.==

**DEFERRED** — "valid, but not this release." A deferred bug needs: reason, target release, an owner, and a signature from product — ==deferred without a target release = a bug that lives forever in a spreadsheet nobody opens.==

**DUPLICATE** — you found what someone already found. Fine — it's evidence of frequency! Link the duplicates; the count strengthens the case for fixing.

**REJECTED / NOT A BUG** — the state that needs the most diplomacy (see the dedicated question below).

### Who moves what (the RACI every team runs)

| Transition | Owned by |
|---|---|
| NEW → ASSIGNED (triage decision) | triage: lead + PO + dev |
| ASSIGNED → FIXED | developer |
| FIXED → RETEST → VERIFIED/CLOSED | ==tester only== — the tester is the closer |
| DEFERRED | product owner (with QA's risk note) |
| REOPENED | tester (with evidence) |

===The principle worth saying: only QA closes bugs. If devs could close them, "works on my machine" would be a valid status.===

### Field hygiene in Jira (what a 3-yr QA fills)

~~~
Summary: [Checkout] 3rd wrong coupon shows stale "applied" toast
Environment: staging, build 218, Chrome 120
Steps: 1. apply SAVE100 ✓ 2. remove it 3. apply EXPIRED coupon
Expected: "coupon expired" error
Actual: "SAVE100 applied" toast persists; total unchanged
Severity: Major | Priority: High
Logs/screenshot: attached (console error at 14:32)
~~~

> INTERVIEW: "Who closes a defect?" — the tester, after retest AND regression
> on the fixed area. "Dev says 'fixed in build 218', QA verifies" is the
> minimum; strong teams also regression the neighbors before closing.`,
        explanationHi: `### Woh states jo log bhool jaate hain (aur woh kya dikhate hain)

**REOPENED** — sabse politically sensitive state. Reopen bolta hai "aapka fix kaam nahi kiya" — factual rakho: NAYE build pe repro attach karo. ==Fix ka reopen ratio 10% se zyada = devs reproduce kiye bina fix kar rahe hain — woh process ki baat hai, blame nahi.==

**DEFERRED** — "valid, par is release mein nahi." Deferred bug ko chahiye: wajah, target release, ek owner, aur product ka signature — ==bina target release ke defer = bug jo hamesha spreadsheet mein zinda rehta hai jise koi nahi kholta.==

**DUPLICATE** — aapne woh dhoondha jo kisi ko pehle mila. Theek — frequency ka saboot! Duplicates link karo; count fix karne ka case mazboot karta hai.

**REJECTED / NOT A BUG** — sabse diplomacy wali state (niche dedicated sawaal).

### Kaun kya chalata hai (har team ka RACI)

| Transition | Malik |
|---|---|
| NEW → ASSIGNED (triage decision) | triage: lead + PO + dev |
| ASSIGNED → FIXED | developer |
| FIXED → RETEST → VERIFIED/CLOSED | ==sirf tester== — band karne wala tester hai |
| DEFERRED | product owner (QA ke risk note ke saath) |
| REOPENED | tester (evidence ke saath) |

===Bolne layak principle: sirf QA bugs band karti hai. Dev band kar sake to "mere machine pe chalta hai" ek valid status ban jaata.===

### Jira field hygiene (3-saal QA kya bharta hai)

~~~
Summary: [Checkout] 3rd wrong coupon pe stale "applied" toast
Environment: staging, build 218, Chrome 120
Steps: 1. SAVE100 apply ✓ 2. remove 3. EXPIRED coupon apply
Expected: "coupon expired" error
Actual: "SAVE100 applied" toast bana rehta; total same
Severity: Major | Priority: High
Logs/screenshot: attached (14:32 pe console error)
~~~

> INTERVIEW: "Defect kaun close karta hai?" — tester, retest AUR regression
> ke baad fixed area pe. "Build 218 mein fixed, QA verify" minimum hai; strong
> teams band karne se pehle padosi areas ka regression bhi karti hain.`,
        diagram: `DEFECT LIFECYCLE
                    ┌──────────────────────┐
                    │  REOPENED ◄── fail   │
                    ▼                      │
NEW ─► ASSIGNED ─► FIXED ─► RETEST ─► VERIFIED ─► CLOSED
 │      │
 │      ├─► REJECTED (not a bug — negotiate!)
 │      ├─► DUPLICATE (link them!)
 │      └─► DEFERRED (needs: reason+release+owner)

only QA closes. reopening needs evidence.`,
        memoryHook: `New→Assigned→Fixed→Retest→Verified→Closed, with Rejected/Duplicate/Deferred as decision states — and only QA closes.`,
        hint: `Log, assign, fix, retest, verify, close — plus the four exit ramps.`,
        tags: `defect-management, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `Severity vs Priority — the classic. Give examples of ALL four combinations.`,
        answer: `- **Severity** — impact on the system (TECHNICAL pain): how badly it breaks. QA decides
- **Priority** — urgency to fix (BUSINESS call): fix NOW or later. Product decides

| | High Priority | Low Priority |
|---|---|---|
| **High Sev** | 💥 payment broken on launch day | 🔒 rare crash in legacy admin tool (no users) |
| **Low Sev** | 🔤 company logo misspelled on homepage | ✨ typo deep in FAQ page |

==Severity is what it DOES; priority is when we FIX it. They correlate but anyone can overrule the correlation — that's why two fields exist.==`,
        answerHi: `- **Severity** — system pe asar (TECHNICAL dard): kitna kharab todta. QA decide karta hai
- **Priority** — fix ki jaldi (BUSINESS call): ABHI ya baad mein. Product decide karta hai

| | High Priority | Low Priority |
|---|---|---|
| **High Sev** | 💥 launch day pe payment toota | 🔒 legacy admin tool mein rare crash (koi user nahi) |
| **Low Sev** | 🔤 homepage pe company ka naam galat | ✨ FAQ page ke andar typo |

==Severity hai jo woh KARTA hai; priority hai kab FIX karte hain. Dono correlate karte hain par koi bhi correlation ko overrule kar sakta hai — isi liye do fields hain.==`,
        explanation: `### Why two fields (the reasoning interviewers want)

If severity alone drove order, the logo typo would wait forever and the admin-tool crash would jump the queue. Business context reshuffles: launch date, audience, legal risk, marketing campaign. ==QA owns the technical truth (severity); the business owns the money truth (priority). When one field exists, one of those voices disappears.==

### The four quadrants with real stories

**High sev + High pri — the fire:** checkout payments failing on launch day. Everyone drops everything.

**High sev + LOW pri — the orphan:** a crash in the legacy admin module used by 2 internal users twice a month. Technically devastating, practically irrelevant. ==Fixed "when capacity allows" — the DEFERRED state with a reason.==

**Low sev + HIGH pri — the brand emergency:** misspelled company name on the homepage — nothing is broken, but the CEO is red. Ships in the next hour.

**Low sev + Low pri — the backlog dust:** typo in an FAQ nobody reads. Grooms itself out eventually.

### How severity is actually graded (a defensible scale)

| Level | Meaning | Example |
|---|---|---|
| Blocker/Critical | core flow dead, no workaround, data loss/corruption | cannot place any order; payment double-charged |
| Major | key feature broken, painful workaround exists | coupon rejected for valid users (manual override possible) |
| Minor | non-core broken, easy workaround | wrong date format on order history |
| Trivial | cosmetic | alignment, typo |

===The trap in the grading: data corruption is ALWAYS critical even if rare — money and data outrank frequency. A 1-in-1000 double payment is Blocker, not Minor.===

### The disagreement protocol (the mature answer)

When you grade High sev and PO says Low pri — that's not a fight, that's the system WORKING:

1. You document severity + evidence + affected users
2. PO sets priority with a business reason (on the record)
3. If it's deferred → target release + owner + your risk note attached
4. ==If it ships and bites production, the record shows the tradeoff was informed, not asleep==

> INTERVIEW: "Dev sets severity, QA sets priority — right?" — it's the reverse
> and it's a trick: QA grades severity (technical), business/Po grades priority
> (urgency). Correcting the mixup calmly IS the answer.`,
        explanationHi: `### Do fields kyun (wahi reasoning jo interviewer chahta hai)

Agar sirf severity order decide karti to logo typo hamesha wait karti aur admin-tool crash queue mein upar koodta. Business context reshuffle karta hai: launch date, audience, legal risk, marketing campaign. ==QA technical sach ka malik (severity); business paisa sach ka malik (priority). Ek field ho to in awaazon mein se ek gayab.==

### Chaar quadrants asli kahaniyon ke saath

**High sev + High pri — aag:** launch day pe checkout payment fail. Sab sab chhod kar aage.

**High sev + LOW pri — anath:** legacy admin module mein crash jo 2 internal users mahine mein do baar use karte. Technically tabaahi, practically bekaar. =="Jab time mile" fix — wajah ke saath DEFERRED.==

**Low sev + HIGH pri — brand emergency:** homepage pe company ka naam galat — kuch toota nahi, par CEO laal hai. Agle ghante ship.

**Low sev + Low pri — backlog ki dhool:** FAQ mein typo jo koi nahi padhta. Khud hi nikal jaata hai.

### Severity asl mein kaise grade hoti hai (defensible scale)

| Level | Matlab | Example |
|---|---|---|
| Blocker/Critical | core flow mara, workaround nahi, data loss/corruption | koi order hi nahi; payment double-charge |
| Major | key feature toota, dukh wala workaround | valid users ka coupon reject (manual override sambhav) |
| Minor | non-core toota, aasan workaround | order history mein galat date format |
| Trivial | cosmetic | alignment, typo |

===Grading ka trap: data corruption HAMESHA critical — paisa aur data frequency se upar. 1000 mein 1 double payment Blocker hai, Minor nahi.===

===Disagreement protocol (pakа jawab)

Jab aap High sev grade karo aur PO bole Low pri — yeh ladai nahi, system KAAM kar raha hai:

1. Aap severity + evidence + affected users document karo
2. PO priority business wajah ke saath set kare (record pe)
3. Defer hua to → target release + owner + aapka risk note attached
4. ==Ship hua aur production mein kaata to record dikhata hai tradeoff informed tha, soya hua nahi==

> INTERVIEW: "Dev severity set kare, QA priority — sahi?" — ulta hai aur yeh
> trick hai: QA severity grade karti (technical), business/PO priority
> (urgency). Mixup shantі se theek karna HI jawab hai.`,
        diagram: `SEVERITY × PRIORITY MATRIX

              HIGH PRIORITY      LOW PRIORITY
HIGH SEV   │ payments dead 💥   │ admin tool crash 🔒
           │ (launch day fire)  │ (2 users, legacy)
LOW SEV    │ misspelled brand 🔤│ FAQ typo ✨
           │ (CEO is red)       │ (nobody reads)

severity = technical damage (QA's call)
priority  = fix urgency   (business's call)
data corruption = always critical`,
        memoryHook: `Severity = how bad it hurts (QA). Priority = how fast we treat it (business). Two owners, four quadrants, one documented tradeoff.`,
        hint: `Technical impact vs business urgency — two fields, two owners, four quadrants.`,
        tags: `defect-management, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `What makes a GOOD bug report? Show the exact template you use.`,
        answer: `The test: ==a developer can reproduce it WITHOUT asking you anything.==

~~~
Title: [Checkout] Coupon "SAVE100" rejected for premium users on re-order

Environment: staging · build 218 · Chrome 120 · Win 11

Steps to Reproduce:
1. Login as a premium user with a PAST order
2. Re-order the same items (Order History → Reorder)
3. Apply coupon SAVE100

Expected: 10% premium discount + SAVE100 both applied
Actual:    "Coupon not applicable" error; UI total unchanged
             BUT API logs show discount was partially applied

Evidence: screenshot_1 (UI error), console log, HAR file
Repro rate: 4/5 (once it worked on a fresh session)

Severity: Major | Priority: High
Probably related: JIRA-1042 (coupon refactor, build 217+)
~~~

Golden rules: **specific title, exact steps, expected vs actual, environment, evidence, repro rate.**`,
        answerHi: `Test: ==developer aapse KUCH pooche bina reproduce kar sake.==

~~~
Title: [Checkout] Premium users ke re-order pe "SAVE100" coupon reject

Environment: staging · build 218 · Chrome 120 · Win 11

Steps to Reproduce:
1. Premium user se login karo jiski PAST order hai
2. Wahi items re-order karo (Order History → Reorder)
3. SAVE100 coupon apply karo

Expected: 10% premium discount + SAVE100 dono applied
Actual:    "Coupon not applicable" error; UI total same
             PAR API logs mein discount partially applied tha

Evidence: screenshot_1 (UI error), console log, HAR file
Repro rate: 4/5 (ek baar fresh session pe chalа)

Severity: Major | Priority: High
Shayad related: JIRA-1042 (coupon refactor, build 217+)
~~~

Golden rules: **specific title, exact steps, expected vs actual, environment, evidence, repro rate.**`,
        explanation: `### Why this question decides hires

Dev time is the most expensive resource in the team. ==A bug report is a HANDOFF DOCUMENT — its quality decides whether the fix takes 20 minutes (clear repro) or 2 hours (dev reverse-engineers what you meant).== Every hiring manager has been burned by "it doesn't work, please fix."

### The anatomy, field by field

**Title** — searchable, specific, location-tagged:

~~~
❌ "Coupon not working"
✓ "[Checkout] SAVE100 rejected for premium re-orders"
~~~

==The title is the bug's identity in every search, digest and triage list for weeks — make it findable.==

**Steps** — numbered, atomic, leaving NOTHING implicit (a "re-order" isn't a step, it's three clicks):

~~~
❌ "Re-order and apply coupon"
✓ "Order History → hover past order → Reorder button →
   cart screen → coupon field → type SAVE100 → Apply"
~~~

**Expected vs Actual** — side by side, never mixed. This pair is what converts "complaint" into "specification gap":

~~~
Expected (from REQ-482): premium users stack discount + coupon
Actual:                   error "not applicable"
~~~

===The hidden power move: reference the requirement. A bug tied to a requirement number is UNARGUABLE — it's not your opinion vs the dev's, it's the product's own contract.===

**Evidence pack** — screenshot with visible state, console errors, network HAR (for API bugs), test account credentials used, exact timestamps.

**Repro rate** — "4/5" changes everything: it's intermittent → race condition territory; dev needs the pattern, not just the steps.

**Environment** — build number above all: ==half of "cannot reproduce" cases are build mismatch.==

### The bad report, dissected (know what you're avoiding)

~~~
Title: Login issue
"Hi team, I was testing today and login is having some problems.
Sometimes it shows an error. Please check. Thanks!"
~~~

No build, no steps, no error text, no screenshot, no account, no rate. ==Cost: a meeting, three Slack messages, two hours.== All avoided by one disciplined minute.

### Senior touches (the difference at 3 yrs)

- **Isolation performed**: "works on fresh session, fails with past order — likely the reorder endpoint's coupon validation" (a diagnosis hint, clearly labeled as hypothesis)
- **Regression scope**: "may also affect SAVE50 (same code path — needs check)"
- **Impact statement**: "premium users = 40% of revenue; re-order = 12% of orders"

> INTERVIEW: "Dev can't reproduce your bug — what do you do?" — don't fight:
> pair WITH the dev (screen share), verify same build/env, check test data
> difference, capture HAR + logs live. If it's intermittent, document the
> pattern and set a repro-rate. Reproducing together turns conflict into data.`,
        explanationHi: `### Yeh sawaal hire kaise decide karta hai

Dev time team ka sabse mehenga resource hai. ==Bug report ek HANDOFF DOCUMENT hai — uski quality decide karti hai fix 20 minute leta (saaf repro) ya 2 ghante (dev reverse-engineer kare aapka matlab).== Har hiring manager "it doesn't work, please fix" se jala hua hai.

### Anatomy, field by field

**Title** — searchable, specific, location-tagged:

~~~
❌ "Coupon kaam nahi kar raha"
✓ "[Checkout] Premium re-order pe SAVE100 reject"
~~~

==Title bug ki pehchaan hai — har search, digest aur triage list mein hafton tak — dhoondhne layak banao.==

**Steps** — numbered, atomic, kuch implicit nahi ("re-order" step nahi, teen click hain):

~~~
❌ "Re-order karo aur coupon lagao"
✓ "Order History → past order pe hover → Reorder button →
   cart screen → coupon field → SAVE100 type → Apply"
~~~

**Expected vs Actual** — saath-saath, kabhi mix nahi. Yeh jodа "shikayat" ko "specification gap" mein badalta hai:

~~~
Expected (REQ-482 se): premium users discount + coupon stack
Actual:                error "not applicable"
~~~

===Chhupa power move: requirement reference. Requirement number se juda bug UNARGUABLE hai — aapki rayа dev ki nahi, product ka apna contract hai.===

**Evidence pack** — state dikhane wala screenshot, console errors, network HAR (API bugs ke liye), use kiya test account, exact timestamps.

**Repro rate** — "4/5" sab badal deta hai: intermittent hai → race condition ka ilaaka; dev ko pattern chahiye, sirf steps nahi.

**Environment** — sabse upar build number: =="reproduce nahi ho raha" ke aadhe cases build mismatch hain.==

===Kharab report, dissection kiya hua (jaanо kya avoid karna hai)

~~~
Title: Login issue
"Hi team, aaj main test kar rahi thi aur login mein kuch problem hai.
Kabhi kabhi error dikhata hai. Please check karo. Thanks!"
~~~

Build nahi, steps nahi, error text nahi, screenshot nahi, account nahi, rate nahi. ==Cost: ek meeting, teen Slack messages, do ghante.== Sab ek disciplined minute se bacha.

===Senior touches (3 saal pe fark)

- **Isolation kiya**: "fresh session pe chalta hai, past order ke saath fail — shayad reorder endpoint ka coupon validation" (diagnosis hint, saaf label ke saath hypothesis)
- **Regression scope**: "SAVE50 pe bhi ho sakta hai (same code path — check chahiye)"
- **Impact statement**: "premium users = 40% revenue; re-order = 12% orders"

> INTERVIEW: "Dev aapka bug reproduce nahi kar pa raha — kya karoge?" — ladai nahi:
> dev ke SAATH pair karo (screen share), same build/env verify, test data ka
> fark check, live HAR + logs capture. Intermittent hai to pattern document
> karo aur repro-rate set karo. Saath reproduce karna conflict ko data bana deta hai.`,
        diagram: `BUG REPORT = handoff contract

title    : [Area] specific failure — searchable
env      : build 218 · browser · os       ← build #1 culprit
steps    : numbered, atomic, nothing implied
expected : from REQ-482 (the contract!)
actual   : observed + evidence attached
rate     : 4/5 — intermittent? pattern!
bonus    : isolation done + impact %

TEST: dev reproduces without asking you anything`,
        memoryHook: `Specific title, exact steps, expected-vs-actual, build, evidence, repro rate — the report is a contract, not a complaint.`,
        hint: `Reproducible by a stranger: title, env, steps, expected/actual, evidence, rate.`,
        tags: `defect-management, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `The developer says "NOT A BUG — working as designed." You disagree. What do you do?`,
        answer: `The escalation ladder, ego-free:

1. **Re-check the requirement first** — maybe it IS by design (requirements changed and you missed it)
2. **Strengthen evidence** — exact requirement line + user impact + screenshots
3. **Talk, don't ticket-fight** — 5-min conversation beats 20 comments
4. **Still disagree? Route to the decider** — the BA/PO owns "as designed". You own "as specified vs as experienced"
5. **Document the decision** — whichever way it goes, the ticket records it

==You're not fighting the dev — you're both consulting the requirement. The PO is the referee, and the ticket is the court record.==`,
        answerHi: `Escalation ladder, ego-free:

1. **Pehle requirement dobara dekho** — shayad SACH mein by design hai (requirement badla aur aap miss kar gaye)
2. **Evidence mazboot karo** — exact requirement line + user impact + screenshots
3. **Baat karo, ticket-ladai nahi** — 5 minute ki baat 20 comments se behtar
4. **Phir bhi sehmat nahi? Decision dene wale ke paas** — BA/PO ka "as designed" hai. Aapka "as specified vs as experienced"
5. **Decision document karo** — jaise bhi jaye, ticket mein record

==Aap dev se nahi lad rahe — dono requirement se salah kar rahe ho. PO referee hai, ticket court record hai.==`,
        explanation: `### Why this question is REALLY asked

It's a behavioral question in technical clothes. They're testing: can you disagree without being difficult? Can you lose an argument gracefully when the PO rules against you? ==The QA who treats every "not a bug" as a personal insult burns out teams; the QA who treats it as a requirements question builds trust.==

### The ladder, in detail

**Step 1 — assume you might be wrong (the humility tax)**

- Requirements change mid-sprint; maybe the coupon rule genuinely changed to "no stacking"
- Check: latest requirement doc, AC in the story, release notes, the dev's linked commit message
- ==If the spec changed and you missed it: thank the dev, close the ticket yourself. That single act buys you credibility for the next 10 fights.==

**Step 2 — upgrade the ticket from opinion to contract**

~~~
Ref REQ-482, section 4.2: "Premium users CAN stack discount + coupon."
Actual behavior contradicts this.
Impact: 40% of users (premium), re-order = 12% of daily orders.
~~~

Now the ticket isn't "QA vs dev" — it's "behavior vs documented spec". Much harder to "not a bug" a quoted requirement.

**Step 3 — the 5-minute conversation**

In person/Slack huddle, not ticket comments. ==Comment wars harden positions; voices soften them.== Bring the spec, ask genuinely: "walk me through the design decision" — half the time you learn something, half the time the dev realizes the gap themselves.

**Step 4 — route to the referee**

If dev still says by-design and you still believe it hurts users: the ticket goes to BA/PO with BOTH positions stated fairly. ==Your job at this point is to represent the USER, not to win.== Present impact, not emotion.

**Step 5 — the graceful endings (both of them)**

- **You win**: dev fixes it. Thank publicly, no gloating.
- **You lose**: PO rules by-design. ==Update the ticket "closed as by-design per PO [name], [date]", update your test case to the NEW expectation, and move on.== The record protects everyone when users complain later.

### The sentence that wins this interview question

> "I've been overruled on severity plenty of times — my job is to make sure the decision is made with full information and recorded honestly, not to win arguments. When the same issue resurfaces from production users, the record shows we made a conscious tradeoff, not that QA was asleep."

> TIP: Have ONE real story ready — the time you were wrong (and closed it
> yourself) and the time the PO overruled you and production later validated
> your concern. Both stories, told without bitterness, is the 3-yr package.`,
        explanationHi: `### Yeh sawaal SACH MEIN kyun poocha jaata hai

Yeh technical kapdon mein behavioral sawaal hai. Test ho raha hai: kya aap bina mushkil banaye disagree kar sakte ho? PO ke against faisle hote waqt shantі se haar sakte ho? ==Har "not a bug" ko personal apmaan manane wala QA teams jala deta hai; use requirements ka sawaal manne wala QA bharosa banata hai.==

### Ladder, detail mein

**Step 1 — maan lo shayad aap galat ho (humility tax)**

- Requirements mid-sprint badalti hain; shayad coupon rule sach mein "no stacking" ho gaya
- Check: latest requirement doc, story ki AC, release notes, dev ka linked commit message
- ==Spec badla aur aap miss kar gaye: dev ko thanks, ticket KHUD band karo. Woh ek kaam agle 10 jhagdon ke liye credibility kharid leta hai.==

**Step 2 — ticket ko rayа se contract upgrade karo**

~~~
Ref REQ-482, section 4.2: "Premium users discount + coupon STACK kar sakte hain."
Actual behavior iske khilaf hai.
Impact: 40% users (premium), re-order = 12% daily orders.
~~~

Ab ticket "QA vs dev" nahi — "behavior vs documented spec" hai. Quoted requirement ko "not a bug" kehna mushkil hai.

**Step 3 — 5 minute ki baat**

Personal/Slack huddle mein, ticket comments mein nahi. ==Comment wars position sakht karti hain; awaaz narm karti hai.== Spec lekar jao, sach mein poochho: "design decision samjhao" — aadhi baar aap kuch seekhte ho, aadhi baar dev ko khud gap dikh jaata hai.

**Step 4 — referee ke paas**

Dev ab bhi by-design bole aur aap ab bhi manо ki user ko dukh: ticket BA/PO ke paas DONO positions imaandari se likhe hue. ==Is point pe aapka kaam USER ko represent karna hai, jeetna nahi.== Impact dikhao, emotion nahi.

**Step 5 — dono graceful endings

- **Aap jeete**: dev fix karta hai. Publicly thanks, jashn nahi.
- **Aap hare**: PO by-design bolta hai. ==Ticket update karo "PO [naam], [date] ke by-design mein closed", apna test case NAYE expectation pe update karo, aage badho.== Record sab ko bachata hai jab users baad mein complain karein.

### Woh sentence jo yeh interview sawaal jeet-ta hai

> "Mujhe severity pe kai baar overrule kiya gaya hai — mera kaam yeh ensure karna hai ki decision poori information aur imaandari se record ho, jhagda jeetna nahi. Jab wahi issue production users se dobara aata hai, record dikhata hai ki humne jaan-boojh ke tradeoff liya tha, QA so nahi rahi thi."

> TIP: EK asli kahani ready rakho — jab aap galat the (aur khud band kiya) aur
> jab PO ne overrule kiya aur production baad mein aapki chinta sach nikli.
> Dono kahaniyan, bina kadwe pan ke — yahi 3-saal ka package hai.`,
        diagram: `NOT-A-BUG PROTOCOL

dev: "working as designed"
  │
  ▼
1 re-check spec ──► I was wrong → I close it myself ✓
  │ still disagree
  ▼
2 quote requirement + impact (contract, not opinion)
  │
  ▼
3 talk live (5 min > 20 comments)
  │
  ▼
4 BA/PO decides — you represent the USER
  │
  ▼
5 record it either way, update test case
   (the ticket is the court record)`,
        memoryHook: `Re-check the spec, quote it, talk live, let the PO referee, record the verdict — you represent the user, not your ego.`,
        hint: `Verify spec, strengthen evidence, talk, escalate to PO, document — disagreement without drama.`,
        tags: `defect-management, frequently-asked, behavioral`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What happens in a defect triage meeting? How do you run one well?`,
        answer: `A time-boxed (30-60 min) decision meeting on open defects, with lead QA + dev lead + PO:

Per defect, decide:
- **Real?** — valid, duplicate, or not-a-bug
- **How bad?** — severity confirmed/corrected
- **When?** — this release (priority), deferred (target), or backlog
- **Who?** — owner assigned

~~~
Input:  the open-defect list, sorted by severity
Output: every defect has a decision + owner + release target
~~~

==The anti-pattern: reading every bug aloud. The meeting decides, it doesn't discover — pre-groomed list, pre-marked recommendations, only genuine disputes discussed live.==`,
        answerHi: `Time-boxed (30-60 min) decision meeting open defects pe, lead QA + dev lead + PO ke saath:

Har defect pe decide karo:
- **Asli hai?** — valid, duplicate, ya not-a-bug
- **Kitna kharab?** — severity confirm/correct
- **Kab?** — yeh release (priority), deferred (target), ya backlog
- **Kaun?** — owner assigned

~~~
Input:  open-defect list, severity se sorted
Output: har defect ka decision + owner + release target
~~~

==Anti-pattern: har bug zor se padhna. Meeting DECIDE karti hai, DISCOVER nahi — pre-groomed list, pre-marked recommendations, sirf asli vivad live discuss.==`,
        explanation: `### What triage ISN'T

- Not a debugging session ("why does it happen?" → parking lot, dev + QA after)
- Not a blaming forum ("who wrote this?" — banned question)
- Not a status meeting ("what are you working on?" → standup's job)
- ==Every minute spent on one of those steals decisions from 10 other bugs.==

### The pre-work (what the QA lead does before the meeting)

1. Every new defect pre-checked: valid, reproducible, deduplicated, severity-prefilled
2. Your RECOMMENDATION written on each (fix now / defer / reject) — ==the meeting reacts to proposals; blank tickets create 5-minute debates==
3. The list sorted: blockers first, then by business area grouping (checkout bugs together = faster decisions — same context)
4. Data ready: affected users, repro rate, related requirement

### Running it well (the clock discipline)

~~~
0:00-0:05  blockers + criticals (the non-negotiables)
0:05-0:20  majors, grouped by area
0:20-0:30  deferrals + disagreements needing PO
0:30       STOP — leftovers are pre-decided by recommendation
           unless someone objects async
~~~

- ==Blockers get decided first, always — if the meeting overruns, trivia dies, not the payment bug.==
- One person speaks per ticket: QA presents the recommendation, dev adds cost estimate, PO rules on priority — round robin, no monologues

### The outputs that make triage matter

- Every ticket leaves with: decision, owner, target release — no exceptions
- Deferred = reason + release + PO signoff (on the record)
- ==A triage summary in the release channel: "42 open → 18 fix-now, 12 deferred (v2.3), 8 rejected, 4 closed dupes" — transparency kills hallway lore==

### Metrics that show triage health

- Median time: NEW → decision (target: < 48h)
- Reopen rate after triage (misjudged severity shows here)
- Deferred-without-target count (should be ZERO)

> INTERVIEW: "PO wants to ship with a known blocker — what do you do in
> triage?" — state the risk clearly and in writing (users affected, money
> impact, rollback plan needed), ask for the decision ON the record, then
> support the decision. QA's superpower is informed consent, not veto power.`,
        explanationHi: `### Triage KYA NAHI hai

- Debugging session nahi ("kyun hota hai?" → parking lot, baad mein dev + QA)
- Blame forum nahi ("ye kisne likha?" — banned sawaal)
- Status meeting nahi ("kya kar rahe ho?" → standup ka kaam)
- ==In pe lagaya minute 10 doosre bugs ke decisions churaata hai.==

### Pre-work (QA lead meeting se pehle kya karta hai)

1. Har naya defect pre-checked: valid, reproducible, dedup, severity pre-filled
2. Har ek pe aapki RECOMMENDATION likhi (abhi fix / defer / reject) — ==meeting proposals pe react karti hai; khali tickets 5-minute ki behas banati hain==
3. List sorted: pehle blockers, phir business area grouping (checkout ke bugs saath = fast decisions — same context)
4. Data ready: affected users, repro rate, related requirement

### Achha chalana (clock discipline)

~~~
0:00-0:05  blockers + criticals (non-negotiables)
0:05-0:20  majors, area ke hisaab se grouped
0:20-0:30  deferrals + PO wale matlabдe
0:30       STOP — bache hue pre-decided by recommendation,
           objection ho to async
~~~

- ==Blockers pehle decide, hamesha — meeting lambi ho to trivia mare, payment bug nahi.==
- Ek ticket pe ek bolne wala: QA recommendation present kare, dev cost estimate de, PO priority ka faisla — round robin, monologue nahi

===Wo outputs jo triage ko mayne dilate hain

- Har ticket ke saath nikalti hai: decision, owner, target release — bina exception
- Deferred = wajah + release + PO signoff (record pe)
- ==Release channel mein triage summary: "42 open → 18 fix-now, 12 deferred (v2.3), 8 rejected, 4 dupes closed" — transparency corridor ki batein maarti hai==

===Triage health dikhati metrics

- Median time: NEW → decision (target: < 48h)
- Triage ke baad reopen rate (galat severity yahan dikhti hai)
- Bina-target deferred count (ZERO hona chahiye)

> INTERVIEW: "PO known blocker ke saath ship karna chahta hai — triage mein
> kya karoge?" — risk saaf aur likhit batao (affected users, paisa impact,
> rollback plan chahiye), decision ON the record maango, phir decision support
> karo. QA ki superpower informed consent hai, veto power nahi.`,
        diagram: `TRIAGE = decisions, not discovery

before: pre-groomed list + recommendations
during:
   blockers (5min) → majors by area (15m)
   → deferrals+disputes (10m) → STOP
after:  every ticket = decision+owner+release
        + channel summary + zero un-targeted defers

not-triage: why-does-it-happen / who-wrote-it /
            what-are-you-working-on`,
        memoryHook: `Pre-groomed list, blockers first, one voice per ticket, every ticket leaves with a decision. Parking lot everything else.`,
        hint: `Time-boxed decisions: real?, how bad?, when?, who? — with pre-groomed tickets and published outcomes.`,
        tags: `defect-management, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What is an RTM (Requirement Traceability Matrix)? Why do teams keep one alive?`,
        answer: `**RTM** = a table mapping every requirement → test cases → defects → status. The answer-machine:

~~~
Req ID │ Requirement        │ Test cases      │ Defects │ Status
─────────────────────────────────────────────────────────────
REQ-01 │ Premium stacking   │ TC-12, TC-13    │ BUG-44  │ Partial
REQ-02 │ OTP expiry 10 min  │ TC-20           │ —       │ Pass
REQ-03 │ Guest checkout     │ TC-31, TC-32    │ —       │ Pass
~~~

It answers in one glance:
- Which requirement has **no tests** (coverage gap)?
- Which tests trace to **no requirement** (dead weight)?
- Which requirement is **failing** (release risk concentrated where)?

==RTM is bidirectional tracing: forward (req → tests) and backward (bug → which req broke). In regulated domains (healthcare, banking) it's an audit REQUIREMENT.==`,
        answerHi: `**RTM** = table jo har requirement → test cases → defects → status map karti hai. Answer-machine:

~~~
Req ID │ Requirement        │ Test cases      │ Defects │ Status
─────────────────────────────────────────────────────────────
REQ-01 │ Premium stacking   │ TC-12, TC-13    │ BUG-44  │ Partial
REQ-02 │ OTP expiry 10 min  │ TC-20           │ —       │ Pass
REQ-03 │ Guest checkout     │ TC-31, TC-32    │ —       │ Pass
~~~

Ek nazar mein jawab:
- Kis requirement ke **tests nahi** (coverage gap)?
- Kaunse tests kisi **requirement se** nahi judе (bekaar wazan)?
- Kaunsi requirement **fail** (release risk kahan concentrated)?

==RTM bidirectional tracing hai: forward (req → tests) aur backward (bug → kaunsi req tooti). Regulated domains (healthcare, banking) mein yeh audit REQUIREMENT hai.==`,
        explanation: `### The three diseases RTM cures

**1. The untested requirement** — a requirement exists, nobody wrote a case for it. Ships untested, bites production. ==RTM's empty "Test cases" cell screams this before release, not after.==

**2. The orphan test** — a test case testing nothing in the current requirements (spec changed, the test never got the memo). It passes forever, guarding a door that no longer exists. RTM's empty "Req ID" cell exposes the zombie.

**3. The impact black hole** — "we changed REQ-42, what do we retest?" Without RTM: everyone shrugs, regression is vibes. With RTM: ==the column for REQ-42 lists the exact 5 cases — surgical regression, no fear-driven full-suite theater.==

### Building one without dying of spreadsheet poisoning

The manual Excel RTM works for ~100 requirements. Beyond that:

- **Test management tools** (Zephyr, TestRail, qTest) auto-generate the matrix from links: test ↔ story, defect ↔ story
- Jira-centric teams: each test case's "Tests" link on the story + bug's "relates to" — ==the matrix becomes a saved filter, always current, never hand-updated==
- Requirement tools (Jira stories with acceptance criteria) ARE the left column — don't duplicate them elsewhere

### What the RTM powers (beyond audit)

| Question asked by | RTM answer |
|---|---|
| "Are we ready to release?" | every req → tests → pass %? |
| "What does this change affect?" | the req's traced test list |
| "Why did production break?" | the bug's traced requirement → was it even tested? (defect leakage analysis) |
| "What do we cut for time?" | low-risk requirements' cases first (risk-based) |
| Audit (healthcare/fintech) | "show proof REQ-301 was tested" — one row |

===The defect-leakage postmortem move: a production bug maps BACKWARD through the RTM — if no test case existed, it's a coverage gap (fix: add case); if a case existed and passed, the test was weak (fix: strengthen it); if the case was skipped for time, it's a process decision (fix: the decision process). RTM turns blame into taxonomy.===

> INTERVIEW: "Is RTM agile or waterfall?" — the practice isn't, the FORMAT is:
> don't maintain a giant Excel; trace via links in Jira and generate the matrix
> when asked. The VALUE (coverage proof + impact analysis) is timeless — only
> the paperwork was ever waterfall.`,
        explanationHi: `### Teen bimariyan jo RTM ilaaj karti hai

**1. Untested requirement** — requirement exist karti hai, kisi ne case nahi likha. Untested ship hoti hai, production mein kaat-ti hai. ==RTM ka khali "Test cases" cell release se PEHLE chillata hai, baad mein nahi.==

**2. Orphan test** — test case jo current requirements mein kuch test nahi kar raha (spec badli, test ko khabar hi nahi mili). Woh hamesha pass hota hai, us darwaze ki guard jiska wajood nahi. RTM ka khali "Req ID" cell zombie expose karta hai.

**3. Impact black hole** — "humne REQ-42 badli, kya retest karein?" RTM ke bina: sab kandhe jhatakte hain, regression andhvishwas. RTM ke saath: ==REQ-42 ka column wahi 5 cases list karta hai — surgical regression, darr-se-full-suite natak nahi.==

### Bina spreadsheet zeher ke ek kaise banayein

Manual Excel RTM ~100 requirements tak chalti hai. Uske baad:

- **Test management tools** (Zephyr, TestRail, qTest) links se matrix auto-generate karte hain: test ↔ story, defect ↔ story
- Jira-centric teams: story pe har test ka "Tests" link + bug ka "relates to" — ==matrix ek saved filter ban jaati hai, hamesha current, kabhi haath se update nahi==
- Requirement tools (Jira stories AC ke saath) HI left column hain — kahin aur duplicate mat karo

### RTM kya chalati hai (audit se aage)

| Kiske sawaal | RTM ka jawab |
|---|---|
| "Release ke liye ready hain?" | har req → tests → pass %? |
| "Is change ka asar kya?" | us req ke traced test list |
| "Production kyun toota?" | bug ka traced requirement — test hui thi? (defect leakage analysis) |
| "Time kam, kya kaatein?" | low-risk requirements ke cases pehle (risk-based) |
| Audit (healthcare/fintech) | "REQ-301 test hui, saboot do" — ek row |

===Defect-leakage postmortem move: production bug RTM se PEECHHE map hoti hai — test case exist nahi karti tha to coverage gap (fix: case jodo); case thi aur pass hui to test kamzor thi (fix: mazboot karo); time ke liye skip hui to process decision (fix: decision process). RTM blame ko taxonomy banata hai.===

> INTERVIEW: "RTM agile hai ya waterfall?" — practice nahi, FORMAT hai:
> bada Excel maintain mat karo; Jira links se trace karo aur maangne pe matrix
> generate karo. VALUE (coverage proof + impact analysis) timeless hai — sirf
> paperwork waterfall tha.`,
        diagram: `RTM — the answer machine

REQ-01 ──► TC-12, TC-13 ──► BUG-44 ──► Partial
REQ-02 ──► TC-20 ───────────────────► Pass
REQ-03 ──► TC-31, TC-32 ────────────► Pass
REQ-04 ──► (nothing!)  ⚠ coverage gap
TC-99 ◄── (no req)      ⚠ zombie test

forward:  req → tests → status (coverage)
backward: bug → req (leakage analysis)
regulated? it's the audit's favorite document`,
        memoryHook: `Requirements down the left, tests across, defects in between — coverage gaps and zombie tests exposed, impact analysis one glance.`,
        hint: `Bidirectional mapping: requirements to tests to defects — coverage proof and impact analysis.`,
        tags: `qa-process, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `Test plan vs test strategy — and what's inside a real test plan?`,
        answer: `- **Test STRATEGY** — the org/project-level philosophy, written ONCE: what levels we test at, tools, environments, automation approach, quality gates. Changes rarely
- **Test PLAN** — the per-release (or per-project) execution document: scope, schedule, resources, entry/exit criteria, risks, deliverables. Changes per release

A real test plan's sections:
1. Scope (in + OUT) 2. Approach 3. Entry/Exit criteria 4. Test environment 5. Schedule + milestones 6. Roles 7. Risks + mitigation 8. Deliverables 9. Tools 10. Defect workflow

==The most-skipped section that matters most: "OUT of scope" — an explicit list of what you are NOT testing, signed off.== That's the section that saves you post-release.`,
        answerHi: `- **Test STRATEGY** — org/project-level philosophy, EK baar likhi jaati hai: kin levels pe test karte hain, tools, environments, automation approach, quality gates. Rarely badalti hai
- **Test PLAN** — per-release (ya per-project) execution document: scope, schedule, resources, entry/exit criteria, risks, deliverables. Har release badalti hai

Asli test plan ke sections:
1. Scope (in + OUT) 2. Approach 3. Entry/Exit criteria 4. Test environment 5. Schedule + milestones 6. Roles 7. Risks + mitigation 8. Deliverables 9. Tools 10. Defect workflow

==Sabse zyada skip hone wala sabse zaroori section: "OUT of scope" — jo aap test NAHI kar rahe uski explicit list, signed off.== Release ke baad yahi section bachata hai.`,
        explanation: `### Strategy vs plan — the dinner-party version

- **Strategy** = "In this house, we eat home-cooked, vegetarian, before 9pm" — the stable philosophy
- **Plan** = "This Friday's menu: paneer tikka, dal makhani, 6 guests, cooking starts 5pm" — the specific execution

==Strategy answers "how do we test things around here"; plan answers "how do we test THIS release."==

### The test plan sections, with what each is REALLY for

| Section | What it protects you from |
|---|---|
| Scope — in | "why didn't you test X?" (it's in) |
| ==Scope — OUT== | "why didn't you test X?" (you signed off) |
| Entry criteria | testing a dead build, wasting a day |
| Exit criteria | "are we done?" debates at release |
| Environment needs | blocked week one: no test data, no access |
| Schedule + staffing | "can QA take this extra feature?" (show the plan) |
| Risks + mitigation | surprises becoming disasters |
| Deliverables | "what did QA do all month?" — reports, metrics, RTM |

### The "out of scope" art (the 3-yr differentiator)

~~~
OUT OF SCOPE for v2.4:
• Safari < 17 (0.4% of users — signed off by PO, Oct 12)
• Print invoices > 5MB (known limitation, tracked in JIRA-2041)
• Load testing (scheduled separately, perf team, Nov sprint)
~~~

Each exclusion: **what + why + who signed off**. ==Vague out-of-scope ("minor issues") is how teams end up responsible for everything they didn't say.==

### Risks + mitigation, done honestly

~~~
RISK: bank sandbox flaky during UAT window (happened in v2.2)
MITIGATION: WireMock fallback prepared; dev contact on call
RISK: 1 QA on leave during final week
MITIGATION: test distribution plan in section 6; automation covers smoke
~~~

Risks named BEFORE the release are planning; the same risks named AFTER are excuses.

### Lightweight vs IEEE (the agile reality)

Nobody in an agile team wants a 40-page IEEE 829 document. The modern test plan:
- 1-2 pages, or a Confluence page, or a well-kept Jira epic
- The SECTIONS survive even when the document shrinks — ==entry/exit criteria and out-of-scope must exist SOMEWHERE, even as three bullet points in the sprint's wiki page==

> INTERVIEW: "Who approves the test plan?" — ideally: PO (scope), dev lead
> (technical approach), QA manager (process) — and the "out of scope" section
> has a NAME next to it, not a committee. Anonymous signoffs protect no one.`,
        explanationHi: `### Strategy vs plan — dinner-party version

- **Strategy** = "Is ghar mein ghar ka khana, vegetarian, 9 se pehle" — stable philosophy
- **Plan** = "Is Friday ka menu: paneer tikka, dal makhani, 6 mehman, khana 5 baje se" — specific execution

==Strategy ka jawab "yahan hum kaise test karte hain"; plan ka "IS release ko kaise test karte hain".==

### Test plan ke sections, har ek asal mein kiske liye hai

| Section | Kis se bachata hai |
|---|---|
| Scope — in | "X kyun nahi test kiya?" (andar hai) |
| ==Scope — OUT== | "X kyun nahi test kiya?" (aapne sign off kiya) |
| Entry criteria | murde build pe test, din barbaad |
| Exit criteria | release pe "ho gaya?" ki behas |
| Environment needs | pehla hafta blocked: data nahi, access nahi |
| Schedule + staffing | "QA ye extra feature le lega?" (plan dikhao) |
| Risks + mitigation | surprise ban jaate disaster |
| Deliverables | "QA ne mahine bhar kya kiya?" — reports, metrics, RTM |

### "Out of scope" ki kala (3-saal ka differentiator)

~~~
v2.4 ke liye OUT OF SCOPE:
• Safari < 17 (0.4% users — PO ne sign off, Oct 12)
• 5MB se bade print invoices (known limitation, JIRA-2041)
• Load testing (alag scheduled, perf team, Nov sprint)
~~~

Har exclusion: **kya + kyun + kisne sign off**. ==Vague out-of-scope ("minor issues") se teams us har cheez ke zimmedar ban jaate hain jo unhone nahi kaha.==

### Risks + mitigation, imaandari se

~~~
RISK: UAT window mein bank sandbox flaky (v2.2 mein hua tha)
MITIGATION: WireMock fallback taiyar; dev contact on call
RISK: aakhri hafte mein 1 QA leave pe
MITIGATION: section 6 mein test distribution plan; automation smoke cover
~~~

Release se PEHLE naam ki hui risks planning hain; BAAD mein naam ki hui wahi risks bahane hain.

===Lightweight vs IEEE (agile reality)

Agile team mein koi 40-page IEEE 829 document nahi chahta. Modern test plan:
- 1-2 page, ya Confluence page, ya achhe se rakha Jira epic
- Document chhota ho par SECTIONS zinda rahein — ==entry/exit criteria aur out-of-scope KAHIN bhi exist karein, sprint ke wiki page pe teen bullet ho sahi==

> INTERVIEW: "Test plan kaun approve karta hai?" — ideal: PO (scope), dev
> lead (technical approach), QA manager (process) — aur "out of scope" section
> ke aage EK NAAM ho, committee nahi. Anonymouse signoff kisi ko nahi bachate.`,
        diagram: `STRATEGY vs PLAN

STRATEGY (once, stable)      PLAN (per release)
levels, tools, gates    ──►  scope in/OUT ★
automation approach     ──►  entry/exit criteria
env philosophy          ──►  schedule, staffing
                              risks+mitigation
                              deliverables

★ out-of-scope = what + why
  + WHO signed off — the
  section that saves you`,
        memoryHook: `Strategy is the house rules; the plan is Friday's menu. And "out of scope" with names and signatures is the section that saves careers.`,
        hint: `Stable philosophy vs per-release execution — scope, criteria, schedule, risks, deliverables.`,
        tags: `qa-process, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `Which QA metrics do you actually track? Explain defect density, defect leakage, and escape rate.`,
        answer: `The metrics worth their spreadsheet:

- **Defect density** = defects ÷ size (per story/req/KLOC) — where quality concentrates
- **Defect leakage** = defects found in prod ÷ total defects (pre-prod + prod) — ==how much slipped past QA, THE effectiveness metric==
- **Test pass rate** = passed ÷ executed — suite health per run
- **Defect rejection rate** = rejected ÷ logged — ==are YOUR bugs real? QA's credibility metric==
- **MTTR / defect age** — how fast things actually get fixed

~~~
Release: 190 defects pre-prod, 10 in prod
Leakage = 10 / 200 = 5%   ← 95% caught before customers
~~~

==Metrics are a mirror, not a report card: each tells you where the PROCESS needs work — never use them to rank people.==`,
        answerHi: `Apni spreadsheet ke layak metrics:

- **Defect density** = defects ÷ size (per story/req/KLOC) — quality kahan concentrate hai
- **Defect leakage** = prod mein mile defects ÷ total defects (pre-prod + prod) — ==QA se kitna nikal gaya, THE effectiveness metric==
- **Test pass rate** = passed ÷ executed — har run ki suite health
- **Defect rejection rate** = rejected ÷ logged — ==aapke bugs asli hain? QA ki credibility metric==
- **MTTR / defect age** — cheezein actually kitni fast fix hoti hain

~~~
Release: 190 defects pre-prod, 10 prod mein
Leakage = 10 / 200 = 5%   ← 95% customers se pehle pakde
~~~

==Metrics aaina hain, report card nahi: har ek batati hai PROCESS ko kahan kaam chahiye — log ko rank karne ke liye kabhi use mat karo.==`,
        explanation: `### Each metric, decoded with its misuse

**Defect leakage (the big one):**

~~~
leakage % = prod defects / (pre-prod + prod defects) × 100
~~~

- Industry healthy zone: ≤ 5-10%
- ==THE post-release question: "QA ke through kyun nahi gaya?" Each leaked bug gets a mini-postmortem: no test case? weak case? skipped? environment difference? The answers build next quarter's test plan.==

**Defect density — the heat map:**

~~~
Payments module: 42 defects / 8 reqs = 5.25/req
Search module:   6 defects / 9 reqs = 0.67/req
~~~

Defect clustering made numerical (principle #4!). ==High-density areas get your best testers, more automation, and design-review attention — the metric DIRECTS resources.==

**Defect rejection rate — QA's own quality:**

~~~
rejected+dupes / total logged
~~~

- Above ~15%: your bug reports need work (missing repro, unclear specs)
- ==The only metric about QA itself — track it with humility and fix your own reports first==

**Test pass rate trends (not snapshots):**

- 98% today means nothing; ==98% for 3 sprints with rising flake means the suite is rotting while smiling==
- Track WITH flake rate and coverage — three lenses on one truth

### The dashboard a 3-yr QA runs per release

~~~
RELEASE v2.4 QUALITY SNAPSHOT
  Requirements: 64 │ Tests: 412 │ Coverage: 97%
  Defects: 190 pre-prod │ 10 prod (leak 5%) ▼ from 8%
  Defect density worst: Payments (5.2/req)
  Rejection rate: 9% │ Reopen rate: 6%
  Automation: 62% of regression, flake 1.1%
  Escape postmortems: 3 (2 env-diff, 1 no-case) → actions open
~~~

Every number has an OWNER and an ACTION — metrics without actions are decoration.

### The anti-metrics (call them out, look senior)

- **Test case count** — measuring effort, not value; breeds zombie cases
- **Defects per tester** — ranks people, kills honesty (who'll log a duplicate then?)
- **Automation % alone** — 90% automation of the wrong tests is worse than 40% of the right ones

> INTERVIEW: "Your leakage is 5%, is that good?" — "Relative to OUR history
> (was 8%) and our domain — yes. Absolute numbers lie; fintech targets 2-3%,
> a marketing site tolerates more. The trend and the postmortem actions matter
> more than the decimal."`,
        explanationHi: `### Har metric, misuse ke saath decode

**Defect leakage (badi wali):**

~~~
leakage % = prod defects / (pre-prod + prod defects) × 100
~~~

- Industry healthy zone: ≤ 5-10%
- ==POST-RELEASE ka sawaal: "QA se kyun nahi gaya?" Har leaked bug ka mini-postmortem: test case nahi thi? kamzor thi? skip hui? environment fark? Jawab agle quarter ki test plan banate hain.==

**Defect density — heat map:**

~~~
Payments module: 42 defects / 8 reqs = 5.25/req
Search module:   6 defects / 9 reqs = 0.67/req
~~~

Defect clustering number mein (principle #4!). ==High-density areas pe aapke best testers, zyada automation, aur design-review dhyan — metric RESOURCES direct karti hai.==

**Defect rejection rate — QA ki apni quality:**

~~~
rejected+dupes / total logged
~~~

- ~15% se upar: aapke bug reports kaam maangte hain (repro missing, spec unclear)
- ==Sirf QA ke baare mein ekla metric — humility se track karo aur pehle apne reports theek karo==

**Test pass rate trends (snapshot nahi):**

- Aaj 98% ka matlab zero; ==3 sprint se 98% aur flake badh rahi hai to suite muskurate hue sad rahi hai==
- Flake rate aur coverage ke SAATH track karo — ek sach pe teen lens

### 3-saal QA ki per-release dashboard

~~~
RELEASE v2.4 QUALITY SNAPSHOT
  Requirements: 64 │ Tests: 412 │ Coverage: 97%
  Defects: 190 pre-prod │ 10 prod (leak 5%) ▼ 8% se
  Defect density worst: Payments (5.2/req)
  Rejection rate: 9% │ Reopen rate: 6%
  Automation: regression ka 62%, flake 1.1%
  Escape postmortems: 3 (2 env-diff, 1 no-case) → actions open
~~~

Har number ka OWNER aur ACTION — action ke bina metrics decoration hain.

### Anti-metrics (unhe pakdo, senior lagо)

- **Test case count** — mehnat napta hai, value nahi; zombie cases paida karta hai
- **Defects per tester** — log ko rank karta hai, imaandari maarta hai (phir duplicate kaun log karega?)
- **Akela automation %** — galat tests ka 90% automation, sahi tests ke 40% se bura hai

> INTERVIEW: "Leakage 5% hai, achha hai?" — "HAMARE history ke relative (8%
> tha) aur domain ke — haan. Absolute numbers jhooth bolte hain; fintech 2-3%
> target karti hai, marketing site zyada seh leti hai. Trend aur postmortem
> actions decimal se zyada mayne rakhte hain."`,
        diagram: `THE METRIC STACK

leakage 5% ▼     │ did QA hold the door?
density 5.2/req  │ where to focus next?
rejection 9%     │ are MY bugs real?
pass+flake trend │ is the suite rotting?
MTTR/age         │ is the org responsive?

each = mirror for process fixes
never = weapon for ranking people
every number needs an OWNER+ACTION`,
        memoryHook: `Leakage = effectiveness, density = focus map, rejection = your credibility, trends = suite health. Metrics fix processes, never rank people.`,
        hint: `Leakage, density, rejection rate, pass-rate trends — mirrors for the process, not weapons.`,
        tags: `qa-process, metrics, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `"Is this release ready to ship?" — walk me through your release-readiness checklist.`,
        answer: `The go/no-go checklist:

1. **Exit criteria met** — planned cases executed (P1 100%), documented exceptions
2. **Zero open Sev-1/Sev-2** — Sev-3/4 deferred WITH signoff
3. **Full regression green** on the FINAL build (not last week's)
4. **Smoke passed on the release candidate in prod-like env**
5. **Leakage-risk areas retested** — the risky changes' neighbors
6. **Non-functional check** — perf smoke, security scan, cross-browser matrix done
7. **Data + migration verified** — RTM green, migration checks passed
8. **Rollback plan exists and TESTED** — deploy scripts rehearsed
9. **Monitoring armed** — dashboards, alerts, on-call knows
10. **The RISK MEMO** — what's not tested, known issues, signed off

==Green checklist + honest risk memo = "I recommend GO, with these known risks." That's the professional answer — never just "yes."==`,
        answerHi: `Go/no-go checklist:

1. **Exit criteria meet** — planned cases execute (P1 100%), exceptions documented
2. **Zero open Sev-1/Sev-2** — Sev-3/4 signoff ke saath deferred
3. **FINAL build pe full regression green** (pichle hafte wali pe nahi)
4. **Release candidate ka smoke prod-jaise env mein pass**
5. **Leakage-risk areas retest** — risky changes ke padosi
6. **Non-functional check** — perf smoke, security scan, cross-browser matrix
7. **Data + migration verified** — RTM green, migration checks pass
8. **Rollback plan hai aur TESTED** — deploy scripts rehearsed
9. **Monitoring armed** — dashboards, alerts, on-call ko pata
10. **RISK MEMO** — kya test nahi hua, known issues, signoff ke saath

==Green checklist + imaandar risk memo = "GO recommend karta hoon, in known risks ke saath." Yahi professional jawab hai — kabhi sirf "haan" nahi.==`,
        explanation: `### Why "yes" is the wrong answer

Anyone can say yes. ==The professional answer is a recommendation with conditions: green evidence + named residual risks + a mitigation for each.== That structure is what makes stakeholders trust QA's GO — and respect the rare NO.

### The checklist, tiered by who needs it

**Tier 1 — the ship-blockers (any red = no-go):**
- Sev-1/Sev-2 open (or explicitly accepted by PO, on record)
- Smoke fails on the release candidate
- Data migration unverified (if there is one)
- ==Rollback untested — deploying without a rehearsed reverse gear is the #1 release-day disaster==

**Tier 2 — the quality evidence:**
- Regression green on THE final build — ==the classic trap: full suite green on Tuesday's build, release build was cut Thursday with "just one small fix" — that fix is untested==
- Perf smoke + cross-browser matrix current
- RTM: every requirement Pass / Accepted-risk

**Tier 3 — the operational readiness:**
- Monitoring dashboards live, alert thresholds set, on-call briefed
- Support team has the known-issues list (before customers call THEM)
- Feature flags / kill switches ready for the risky features

### The risk memo (the document that defines senior QA)

~~~
RELEASE v2.4 — RISK MEMO (QA)
Untested / partially tested:
  • Print invoice > 5MB (out of scope, JIRA-2041)
  • Safari < 17 (0.4% users)
Known shipped defects (accepted):
  • BUG-2155: date format on old orders — cosmetic, PO accepted
Residual risks + mitigation:
  • New payment provider: feature flag OFF by default, enable 10%
    canary post-deploy, monitor 24h
Recommendation: GO (conditions: canary rollout, on-call staffed)
Signatures: PO ______ QA lead ______ Dev lead ______
~~~

Every risk: named + owned + mitigated. ==An unsigned risk memo is just a diary.==

### The post-ship loop that feeds the next release

48-72h after launch: synthetic checks, error rates, support tickets vs the risk memo. ==Each production escape updates next release's checklist — the readiness list is a living document, not a template you found online.==

> INTERVIEW: "Everything green but you have a gut feeling — what do you do?"
> — the answer that gets hired: "Gut feeling = unprocessed data. I name it:
> what changed late? what did we NOT test? I convert the feeling into checklist
> items and test them — or write them into the risk memo with a mitigation.
> Feelings are inputs; the memo is the output."`,
        explanationHi: `### "Haan" galat jawab kyun hai

Koi bhi haan bol sakta hai. ==Professional jawab conditions ke saath recommendation hai: green evidence + naam ki gayi residual risks + har ek ka mitigation.== Yahi structure stakeholders ko QA ke GO pe bharosa dilata hai — aur rare NO ki izzat.

### Checklist, tier-wise (kise kya chahiye)

**Tier 1 — ship-blockers (koi bhi laal = no-go):**
- Sev-1/Sev-2 open (ya PO ne explicitly accept kiya, record pe)
- Release candidate pe smoke fail
- Data migration unverified (agar hai)
- ==Rollback untested — rehearsed reverse gear ke bina deploy = release-day disaster #1==

**Tier 2 — quality evidence:**
- FINAL build pe regression green — ==classic trap: poori suite Tuesday ki build pe green, release build Thursday "chhote se fix" ke saath cut hui — woh fix untested hai==
- Perf smoke + cross-browser matrix current
- RTM: har requirement Pass / Accepted-risk

**Tier 3 — operational readiness:**
- Monitoring dashboards live, alert thresholds set, on-call briefed
- Support team ke paas known-issues list (customers se PEHLE unhe call aaye)
- Risky features ke liye feature flags / kill switches ready

### Risk memo (woh document jo senior QA define karta hai)

~~~
RELEASE v2.4 — RISK MEMO (QA)
Untested / partially tested:
  • 5MB se bade print invoice (out of scope, JIRA-2041)
  • Safari < 17 (0.4% users)
Known shipped defects (accepted):
  • BUG-2155: purane orders pe date format — cosmetic, PO ne accept kiya
Residual risks + mitigation:
  • Naya payment provider: feature flag default OFF, deploy ke baad
    10% canary enable, 24h monitor
Recommendation: GO (conditions: canary rollout, on-call staffed)
Signatures: PO ______ QA lead ______ Dev lead ______
~~~

Har risk: naam + owner + mitigation. ==Unsigned risk memo bas diary hai.==

### Post-ship loop jo agli release ko khilata hai

Launch ke 48-72h baad: synthetic checks, error rates, support tickets vs risk memo. ==Har production escape agli release ki checklist update karta hai — readiness list living document hai, internet se mila template nahi.==

> INTERVIEW: "Sab green par dil kuch keh raha hai — kya karoge?"
> — hire hone wala jawab: "Dil ka ehsaas = unprocessed data. Main use naam
> deta hoon: late kya badla? kya test NAHI kiya? Feeling ko checklist items
> mein badalta hoon aur test karta hoon — ya risk memo mein mitigation ke saath
> likhta hoon. Feelings input hain; memo output hai."`,
        diagram: `RELEASE GO/NO-GO

TIER 1 blockers: sev1/2=0 │ smoke ✓ │
                migration ✓ │ rollback TESTED ★
TIER 2 evidence: regression on FINAL build │
                perf+browser+RTM
TIER 3 ops: monitoring live │ support briefed │
            kill switches ready
        │
        ▼
  RISK MEMO: untested + accepted + mitigations
  → "GO, with conditions" + signatures

72h later: escape review → next checklist`,
        memoryHook: `Blockers zero, regression on the final build, rollback rehearsed, risks memoed and signed — GO is a recommendation with conditions, never a naked yes.`,
        hint: `Blockers, evidence on the final build, operational readiness, and a signed risk memo with conditions.`,
        tags: `qa-process, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `How do you estimate testing effort? And how do you decide what to test when time is cut in half? (risk-based testing)`,
        answer: `**Estimation (three anchors):**

1. **Historical** — similar feature took X days → baseline
2. **Breakdown** — test cases per requirement × time/case + setup + regression share
3. **Buffer 15-20%** — because env, data and retests always eat time

~~~
Feature: 12 requirements × ~8 cases × 15 min = 24 hrs case exec
+ design/data 8 hrs + regression 6 hrs + buffer 20% ≈ 46 hrs ≈ 6 days/QA
~~~

**When time halves — risk-based testing:**

1. Rank by RISK = probability × impact (money/security flows first)
2. Depth on critical paths > breadth everywhere
3. Cut breadth explicitly — document WHAT you didn't test
4. Automation carries the regression load

==You never "test faster" — you test SMARTER, and you put the skipped areas in writing. Untested-but-documented beats tested-but-shallow.==`,
        answerHi: `**Estimation (teen anchor):**

1. **Historical** — similar feature ne X din liye → baseline
2. **Breakdown** — per requirement test cases × time/case + setup + regression hissa
3. **15-20% buffer** — kyunki env, data aur retests hamesha time khaate hain

~~~
Feature: 12 requirements × ~8 cases × 15 min = 24 hrs case exec
+ design/data 8 hrs + regression 6 hrs + buffer 20% ≈ 46 hrs ≈ 6 din/QA
~~~

**Time aadha ho jaye — risk-based testing:**

1. Risk se rank karo = probability × impact (money/security flows pehle)
2. Critical paths pe depth > har jagah breadth
3. Breadth explicitly kaato — jo test NAHI kiya woh document karo
4. Regression ka bojh automation uthaye

==Aap kabhi "fast test" nahi karte — SMART test karte ho, aur chhode hue areas likh dete ho. Untested-but-documented, tested-but-shallow se behtar.==`,
        explanation: `### Estimation like a professional (not a guess with confidence)

**The decomposition method (show your math):**

~~~
New coupon engine:
  Test design: 12 reqs × 45 min review+design     = 9 hrs
  Test execution: ~96 cases × 15 min               = 24 hrs
  Test data setup (bank sandbox, cards)            = 4 hrs
  Automation of top 10 flows                      = 12 hrs
  Regression impact share (login+checkout touched) = 6 hrs
  Rework/retest buffer 20%                         = 11 hrs
                                                  ─────
  TOTAL                                            = 66 hrs
~~~

- ==Present a RANGE (5.5-7 days) not a point — ranges survive reality, points become "commitments"==
- Multiply-testers ≠ dividing time: parallel QA adds coordination cost and env contention
- Estimation improves when you LOG actual vs estimated for 3-4 features — your personal calibration curve

### Risk-based testing (the art under pressure)

**Step 1 — risk score every area:**

~~~
Risk = Probability of failure × Business impact

  Payments retry logic:  8 × 9 = 72  ← test deep (BVA, negative, races)
  Checkout happy path:   4 × 9 = 36  ← test fully
  FAQ page redesign:     3 × 1 = 3   ← smoke only
  Admin color scheme:    2 × 1 = 2   ← skip (documented)
~~~

**Step 2 — match test DEPTH to score:**

| Risk | Treatment |
|---|---|
| High | full cases + negative + BVA + exploratory hour |
| Medium | happy + top negatives |
| Low | smoke / one pass |
| Minimal | skip — in the not-tested memo |

**Step 3 — the time-cutdown script:**

1. Re-scope with the PO in the room: "2 days instead of 5 — here's what drops out"
2. Protect depth on top-quartile risk; cut breadth elsewhere
3. Automation runs the untouched regression (that's what it's FOR)
4. ==Ship with the memo: "Cut areas: X, Y, Z — recommend monitoring + hotfix window"==

===The counterintuitive truth juniors learn the hard way: spreading 2 days thin across everything finds NOTHING well. Concentrating 2 days on the money paths finds what matters.===

### The negotiation script (the 3-yr skill)

~~~
PO: "Can you finish testing in 2 days instead of 5?"
QA: "Here's what 2 days buys: full payments + checkout depth,
     smoke elsewhere. Cut: full admin regression, Safari matrix,
     edge-case coupons. Risks: [list]. Acceptable?"
PO: (decides with open eyes — that's THEIR job)
~~~

==You give options with consequences; the PO chooses. That's not pressure-handling — that's partnership.==

> INTERVIEW: "Deadline tomorrow, smoke fails — go or no-go?" — the spine
> answer: "Smoke fail on the release candidate = no-go by definition; we fix
> and re-cut. I'll give the time cost of that decision immediately so the
> business can choose: delay or ship with the failed area feature-flagged
> off. There's always a third option — my job is finding it fast."`,
        explanationHi: `### Professional estimation (bharosa wala andaza nahi)

**Decomposition method (math dikhao):**

~~~
Naya coupon engine:
  Test design: 12 reqs × 45 min review+design    = 9 hrs
  Test execution: ~96 cases × 15 min             = 24 hrs
  Test data setup (bank sandbox, cards)          = 4 hrs
  Top 10 flows ki automation                    = 12 hrs
  Regression impact share (login+checkout)       = 6 hrs
  Rework/retest buffer 20%                       = 11 hrs
                                                ─────
  TOTAL                                          = 66 hrs
~~~

- ==RANGE do (5.5-7 din), point nahi — ranges reality survive karte hain, points "commitment" ban jaate hain==
- Zyada testers ≠ time ka bantwara: parallel QA coordination cost aur env contention jodti hai
- Estimation sudharti hai jab aap 3-4 features ke actual vs estimated LOG karo — aapka personal calibration curve

===Risk-based testing (dabav ke neeche ki kala)

**Step 1 — har area ka risk score:**

~~~
Risk = Failure ki probability × Business impact

  Payments retry logic:  8 × 9 = 72  ← deep test (BVA, negative, races)
  Checkout happy path:   4 × 9 = 36  ← poora test
  FAQ page redesign:     3 × 1 = 3   ← sirf smoke
  Admin color scheme:    2 × 1 = 2   ← skip (documented)
~~~

**Step 2 — test DEPTH score se match karo:**

| Risk | Treatment |
|---|---|
| High | full cases + negative + BVA + ek exploratory hour |
| Medium | happy + top negatives |
| Low | smoke / ek pass |
| Minimal | skip — not-tested memo mein |

**Step 3 — time-cutdown script:**

1. PO ke saath room mein re-scope: "5 ki jagah 2 din — yeh bahar jayega"
2. Top-quartile risk pe depth protect; baaki breadth kaato
3. Untouched regression automation chalati hai (WOHI to uska kaam hai)
4. ==Memo ke saath ship: "Cut areas: X, Y, Z — monitoring + hotfix window recommend"==

===Woh ulta sach jo juniors mushkil se seekhte hain: 2 din sab kuch mein patla phailana KUCH achha nahi dhoondhta. 2 din money paths pe concentrate karna wahi dhoondhta hai jo mayne rakhta hai.===

===Negotiation script (3-saal skill)

~~~
PO: "5 ki jagah 2 din mein testing ho jayegi?"
QA: "2 din mein yeh milega: full payments + checkout depth,
     baaki smoke. Cut: full admin regression, Safari matrix,
     edge-case coupons. Risks: [list]. Chalega?"
PO: (khuli aankhon se decide karta hai — WOH unka kaam hai)
~~~

==Aap options with consequences dete ho; PO chunta hai. Yeh pressure-handling nahi — partnership hai.==

> INTERVIEW: "Kal deadline, smoke fail — go ya no-go?" — spеne wala
> jawab: "Release candidate pe smoke fail = by definition no-go; fix karke
> re-cut. Main us decision ka time cost turant dunga taaki business chune:
> delay ya failed area feature-flag off karke ship. Teesra option hamesha
> hota hai — mera kaam use jaldi dhoondhna hai."`,
        diagram: `ESTIMATION = math + history + buffer
  (12 req × 8 cases × 15min) + setup + regression
  + 20% buffer → present a RANGE

TIME CUT IN HALF = risk-based
  risk = probability × impact
  72 payments ──► deep  ★ protect
  36 checkout ──► full
   3 FAQ ───────► smoke
   2 admin ─────► skip + memo

concentrate, don't smear.
document what you skip.`,
        memoryHook: `Estimate with math + history + buffer. Under pressure: risk = probability × impact, protect depth on the top, memo what you skip.`,
        hint: `Decompose with buffers; when squeezed, rank by risk × impact and concentrate depth where it pays.`,
        tags: `qa-process, estimation, frequently-asked`,
        difficulty: `MEDIUM`,
      },
    ],
  },
]
