import type { SeedTopic } from './types'

export const qa7: SeedTopic[] = [
  {
    name: '37. QA: CI/CD, Git & Jenkins',
    description: 'Git workflows for QA (merge vs rebase, conflicts, stash), what CI/CD actually gives testing, Jenkins pipelines, Docker basics — the engineer-QA package.',
    color: 'cyan',
    icon: 'file',
    order: 37,
    questions: [
      {
        question: `What is CI/CD? What does each stage do — and where does testing fit?`,
        answer: `- **CI (Continuous Integration)** — every push → automated build + test. Catch breakage in minutes, not Friday night
- **CD (Continuous Delivery)** — every green build is automatically packaged and deployed to staging, ready to release
- **CD (Continuous Deployment)** — green build auto-deploys to PRODUCTION (no human gate)

The pipeline:

~~~
commit → build → unit tests → code quality → package →
deploy staging → automated E2E/smoke → manual gate? →
(canary/prod deploy) → post-deploy monitoring
~~~

==Testing isn't a stage in CI/CD — it's the ENGINE of every gate. Each stage exists to answer "is it safe to move forward?"==`,
        answerHi: `- **CI (Continuous Integration)** — har push → automated build + test. Breakage minute mein pakdo, Friday raat mein nahi
- **CD (Continuous Delivery)** — har green build automatically package aur staging deploy, release ke ready
- **CD (Continuous Deployment)** — green build auto-deploy PRODUCTION pe (human gate nahi)

Pipeline:

~~~
commit → build → unit tests → code quality → package →
deploy staging → automated E2E/smoke → manual gate? →
(canary/prod deploy) → post-deploy monitoring
~~~

==Testing CI/CD ka ek stage nahi — har gate ka ENGINE hai. Har stage ka jawab: "aage badhna safe hai?"==`,
        explanation: `### The feedback-loop economics

| Bug caught at | Cost | Feedback time |
|---|---|---|
| Developer's machine | seconds | instant |
| CI (per-commit tests) | minutes | ~10 min |
| Staging E2E | hours | same day |
| Production | customers | too late |

==CI/CD is a machine for shrinking the gap between "mistake made" and "mistake known".== QA's job in it: make each gap-measuring layer fast and trustworthy.

### Where each test type lives (the placement map)

~~~
on every PUSH (≤ 10 min):
  build + unit + lint + API contract tests

on MERGE to main (≤ 30 min):
  integration tests + smoke E2E on container

NIGHTLY:
  full regression on Grid + visual diffs + performance smoke

PRE-RELEASE:
  full E2E on staging build + manual exploratory pass

POST-DEPLOY:
  synthetic checks + monitoring + alerts
~~~

===The cardinal rule: the per-commit suite must be FAST. A 90-minute suite on every push and devs start batching commits — batching defeats CI's whole purpose.===

### QA's role, stated for interviews

"I own the pipeline's test gates: which tests run per-commit vs nightly (time-budgeted suites), keeping flake-rate low so red means RED, and the post-deploy smoke that pages us if production breaks. ==If the pipeline is green but production is broken, the pipeline is lying — my job is making it honest.=="

> INTERVIEW: "CI vs CD difference?" — CI = integrate + test continuously;
> CDelivery = always release-ready (staging); CDeployment = auto to prod.
> The second D's difference is a HUMAN GATE, not technology.`,
        explanationHi: `### Feedback-loop ki economics

| Bug pakda gaya | Cost | Feedback time |
|---|---|---|
| Dev ki machine pe | seconds | instant |
| CI (per-commit tests) | minutes | ~10 min |
| Staging E2E | hours | usi din |
| Production | customers | bahut late |

==CI/CD ek machine hai jo "galti hui" aur "galti pata chali" ke beech ka gap chhota karti hai.== QA ka kaam isme: har gap-naapne wali layer ko fast aur bharosemand banana.

### Har test type kahan rehta hai (placement map)

~~~
har PUSH pe (≤ 10 min):
  build + unit + lint + API contract tests

main pe MERGE (≤ 30 min):
  integration tests + smoke E2E container pe

NIGHTLY:
  full regression Grid pe + visual diffs + performance smoke

RELEASE se pehle:
  staging build pe full E2E + manual exploratory pass

DEPLOY ke baad:
  synthetic checks + monitoring + alerts
~~~

===Cardinal rule: per-commit suite FAST honi chahiye. Har push pe 90-minute suite — devs commits batch karna shuru kar dete hain — batching CI ka poora maksad tod deti hai.===

### QA ka role, interview ke liye likha hua

"Main pipeline ke test gates ka malik hoon: kaunse tests per-commit vs nightly (time-budgeted suites), flake-rate kam taaki laal ka matlab LAAL rahe, aur post-deploy smoke jo production toote to hamein jaga de. ==Pipeline green hai par production toota hai to pipeline jhooth bol rahi hai — mera kaam use imaandaar banana hai.=="

> INTERVIEW: "CI vs CD ka fark?" — CI = continuously integrate + test;
> CDelivery = hamesha release-ready (staging); CDeployment = prod pe auto.
> Doosre D ka fark HUMAN GATE hai, technology nahi.`,
        diagram: `CI/CD PIPELINE, QA's view

push ─► build ─► unit/API ─► [GATE 1] ─┐
merge ─► deploy staging ─► smoke E2E ►[GATE 2]──► release
nightly ─► full regression ─► [GATE 3]
prod deploy ─► synthetics + alerts ─► [GATE 4]

every gate = tests answering
"safe to move forward?"
slow gate = devs batch = CI dies`,
        memoryHook: `CI builds and tests every push; CD keeps it always-shippable; the gates are tests, and QA owns the gates.`,
        hint: `Integrate continuously, deliver always-ready, deploy automatically — testing powers every gate.`,
        tags: `ci-cd, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `Walk me through your daily Git workflow as a QA automation engineer.`,
        answer: `~~~
# morning: sync
git checkout main && git pull origin main

# feature: isolated branch
git checkout -b feature/checkout-page-object

# work + commit often (small, meaningful units)
git add pages/CheckoutPage.java
git commit -m "POM: checkout page with coupon flow"

# sync before pushing (avoid surprise conflicts)
git fetch origin
git rebase origin/main        # or merge — team convention

# share + review
git push -u origin feature/checkout-page-object
# → open Pull Request → review → CI must be green → merge
~~~

==Branch → commit small → rebase/merge fresh → PR → green CI → merge. Never commit straight to main.==`,
        answerHi: `~~~
# subah: sync
git checkout main && git pull origin main

# feature: isolated branch
git checkout -b feature/checkout-page-object

# kaam + chhote commits (chhote, matlab ke units)
git add pages/CheckoutPage.java
git commit -m "POM: checkout page with coupon flow"

# push se pehle sync (achanak conflict se bacho)
git fetch origin
git rebase origin/main        # ya merge — team convention

# share + review
git push -u origin feature/checkout-page-object
# → Pull Request kholo → review → CI green hona chahiye → merge
~~~

==Branch → chhote commits → fresh rebase/merge → PR → green CI → merge. main pe seedha commit kabhi nahi.==`,
        explanation: `### Why QA owns Git hygiene as much as devs

The automation repo IS production code for CI — it builds the pipeline everyone depends on. ==Broken commit to main = every dev's push fails the pipeline for hours.== Your Git discipline is team infrastructure.

### The commit-message convention that pays off

~~~
fix(waits): explicit wait on coupon apply button

was Thread.sleep(5000) — flaked on slow envs
closes flaky-ticket #112
~~~

- ~type(scope): summary~ → greppable history: ==~git log --grep="fix(waits)"~ finds every wait fix in seconds — archaeology becomes search==
- Why-line > what-line (diff shows what; message should say WHY)

### The commands beyond the basics (QA daily set)

~~~
git stash              # "someone needs my machine's attention NOW"
git stash pop          # resume where you left
git checkout -- file   # discard local changes to one file
git reset --soft HEAD~1   # undo last commit, keep changes
git revert <sha>       # safe undo on SHARED branches (new commit)
git log --oneline --graph --all    # visualize the mess
git diff main          # what exactly will this PR change?
~~~

### The PR etiquette that makes reviews fast

1. Small PRs (< 400 lines-ish) — reviewable in one coffee
2. Description: what + why + screenshots of failing report BEFORE the fix
3. ==Self-review first~ (open your own diff before requesting others)
4. CI green BEFORE tagging reviewers
5. Delete branch after merge (stale branches rot)

### The .gitignore that matters for QA repos

~~~
target/            # maven build
reports/           # generated — CI publishes fresh ones
screenshots/       # artifacts, not code
test-results/      # playwright traces
*.log
config-local.properties   # YOUR env secrets, never push
~~~

==One ~config-local.properties~ with real credentials pushed to a public repo = a security incident and a very bad week.==

> INTERVIEW: "Merge conflict in testng.xml from a colleague — how do you
> resolve?" — pull fresh, open the file, keep BOTH suites' entries (they're
> usually additive), run the suite locally, push. Conflicts in shared config
> deserve a team convention (alphabetical, or sections per feature) to stop
> recurring.`,
        explanationHi: `### QA ko dev jitni hi Git hygiene kyun

Automation repo CI ke liye PRODUCTION code hai — jis pipeline sab depend karte hain. ==main pe toota commit = har dev ka push ghanton ke liye pipeline fail.== Aapki Git discipline team infrastructure hai.

### Commit-message convention jo paisa vasooli hai

~~~
fix(waits): explicit wait on coupon apply button

was Thread.sleep(5000) — flaked on slow envs
closes flaky-ticket #112
~~~

- ~type(scope): summary~ → greppable history: ==~git log --grep="fix(waits)"~ har wait fix seconds mein dhoondhta hai — archaeology search ban gayi==
- Why-line > what-line (diff kya dikhata hai; message KYUN batana chahiye)

### Basics se aage ke commands (QA daily set)

~~~
git stash              # "machine pe abhi kisi ko dhyan chahiye"
git stash pop          # wahi se resume
git checkout -- file   # ek file ke local changes phenko
git reset --soft HEAD~1   # aakhri commit undo, changes rakho
git revert <sha>       # SHARED branch pe safe undo (naya commit)
git log --oneline --graph --all    # uljhan visualize karo
git diff main          # yeh PR exactly kya badlega?
~~~

### PR etiquette jo review fast banata hai

1. Chhote PRs (~400 lines) — ek coffee mein review
2. Description: kya + kyun + fix se PEHLE ki report ka screenshot
3. ==Pehle self-review~ (doosron se pehle apna diff kholo)
4. Reviewers tag karne se PEHLE CI green
5. Merge ke baad branch delete (sad branches sasti hain)

### QA repos ke liye zaroori .gitignore

~~~
target/            # maven build
reports/           # generated — CI fresh publish karta hai
screenshots/       # artifacts, code nahi
test-results/      # playwright traces
*.log
config-local.properties   # AAPKE env secrets, kabhi push nahi
~~~

==Ek asli credentials wali ~config-local.properties~ public repo mein push = security incident aur bahut bura hafta.==

> INTERVIEW: "testng.xml mein colleague se conflict — kaise resolve?" — fresh
> pull, file kholo, DONO suites ki entries rakho (usually additive hote hain),
> suite locally chalao, push. Shared config ke conflicts deserve team convention
> (alphabetical, ya feature-wise sections) taaki baar-baar na aaye.`,
        diagram: `QA's GIT DAY
main ──●───●───●───●──
        \       
         ●───●───● feature/waits-fix
         commit small, rebase fresh
                │
             push → PR
                │
      CI: build+smoke must be GREEN
                │
             review → merge → delete branch

never: push to main / push secrets /
       commit target/ or screenshots/`,
        memoryHook: `Branch, commit small, rebase, PR with green CI, merge, delete. Secrets and artifacts never get pushed.`,
        hint: `Branch per feature, small commits, PR with green CI, merge, clean up.`,
        tags: `git, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `git merge vs git rebase — explain the difference. Which does your team use?`,
        answer: `Both bring branch changes together — the HISTORY differs:

- **merge** — creates a merge commit, both histories preserved:
~~~
main   ●───●─────────⨂ (merge commit)
                \        /
feature         ●───●───
~~~
- **rebase** — replays YOUR commits on top of main, linear history, rewritten commits:
~~~
main            ●───●───●
                        \
feature (rebased)       ●'───●'   (yours, replayed on top)
~~~

| | merge | rebase |
|---|---|---|
| History | true, branching | linear, clean |
| Rewrites commits? | no | ==yes — dangerous on shared branches== |
| Conflict handling | once, at merge | per replayed commit |

==Golden rule: rebase your PRIVATE branch before sharing; merge shared/main branches. Rebase = "make my branch look like it was written today."==`,
        answerHi: `Dono branch changes jodte hain — HISTORY ka fark hai:

- **merge** — merge commit banata hai, dono histories bachi rehti hain
- **rebase** — AAPKE commits main ke upar REPLAY hote hain, linear history, commits rewrite:

| | merge | rebase |
|---|---|---|
| History | sachi, branching | linear, saaf |
| Commits rewrite? | nahi | ==haan — shared branches pe khatarnak== |
| Conflict handling | ek baar, merge pe | har replayed commit pe |

==Golden rule: PRIVATE branch share karne se pehle rebase; shared/main branches merge. Rebase = "mera branch aisa dikhe jaise aaj likha gaya."==`,
        explanation: `### The picture that settles it forever

~~~
MERGE (true history):
main    ●───●─────────⨂───●   ← merge commit
             \        /
feature       ●───●───

REBASE (rewritten history):
main    ●───●───●
                 \
feature (rebased) ●'───●'      ← your commits, replayed on top
~~~

- Merge says: "these two lines of work ran in parallel and joined" — honest, but the log looks like braided hair
- Rebase says: "I wrote my branch AFTER all of main" — clean line, but it's a small historical fiction

### The golden rule (and WHY it exists)

- **Rebase your own unshared branch** — nobody saw those commits; rewriting them harms no one. Result: PR shows only YOUR changes, no "Merge branch 'main'" noise commits
- ==**Never rebase a branch others have pulled** — rewriting shared history means their next pull explodes into duplicate-commit chaos== (the single most important Git safety rule)
- Team conventions: "PRs should be clean" → rebase-before-PR + squash-merge; "history is sacred" → merge commits everywhere

### Conflict behavior (the daily difference)

~~~
git merge main          # conflicts: resolve ONCE → merge commit
git rebase main         # conflicts: resolve per commit (3 commits
                        #   = potentially 3 rounds of the same conflict!)
git rebase --continue   # after each resolution
git rebase --abort      # "nope, take me back"
~~~

### Squash merge (the modern PR default worth knowing)

~~~
5 messy WIP commits ──squash──► 1 clean commit on main
"feat(checkout): coupon flow POM + tests"
~~~

Best of both: linear history + small readable commits on main + your messy process stays in your branch.

> INTERVIEW: "You rebased a shared branch by mistake — now what?" — honest
> damage control: 1) tell the team IMMEDIATELY, 2) coordinate a single sync
> (everyone re-pulls with reset), 3) the reflog (~git reflog~) is your undo
> journal. Owning it fast beats hiding it — and mention you now rebase only
> unpushed commits. This question is really about incident honesty.`,
        explanationHi: `### Woh picture jo hamesha ke liye settle kar de

~~~
MERGE (sachi history):
main    ●───●─────────⨂───●   ← merge commit
             \        /
feature       ●───●───

REBASE (rewrite hui history):
main    ●───●───●
                 \
feature (rebased) ●'───●'      ← aapke commits, upar replay
~~~

- Merge bolta hai: "ye do lines parallel chali aur judi" — imaandar, par log mein gauge jaisi uljhan
- Rebase bolta hai: "main apna branch main ke BAAD likha" — saaf line, par chhoti historical kalpana

### Golden rule (aur KYUN hai)

- **Apni unshared branch rebase karo** — kisi ne woh commits nahi dekhe; rewrite se kisi ka nuksan nahi. Result: PR mein sirf AAPKE changes, "Merge branch 'main'" wala shor nahi
- ==**Jo branch doosron ne pull ki hai use kabhi rebase mat karo** — shared history rewrite matlab unka agla pull duplicate-commit hungame mein phatega== (Git ka sabse important safety rule)
- Team conventions: "PR saaf hone chahiye" → PR se pehle rebase + squash-merge; "history pavitra hai" → har jagah merge commits

### Conflict behavior (roz ka fark)

~~~
git merge main          # conflicts: EK baar resolve → merge commit
git rebase main         # conflicts: har commit pe resolve (3 commits
                        #   = wahi conflict 3 baar!)
git rebase --continue   # har resolution ke baad
git rebase --abort      # "nahi, wapas le jao"
~~~

### Squash merge (modern PR default, jaanne layak)

~~~
5 gande WIP commits ──squash──► main pe 1 saaf commit
"feat(checkout): coupon flow POM + tests"
~~~

Dono ka best: linear history + main pe chhote padhne-layak commits + aapka ganda process branch mein hi rehta hai.

> INTERVIEW: "Shared branch galti se rebase kar di — ab?" — imaandar damage
> control: 1) team ko TURANT batao, 2) ek single sync coordinate karo (sab
> reset ke saath re-pull), 3) reflog (~git reflog~) aapka undo journal hai.
> Jaldi maan lena chhupane se behtar — aur mention karo ki ab sirf unpushed
> commits rebase karte ho. Yeh sawaal asal mein incident honesty ka hai.`,
        diagram: `WHEN TO REBASE vs MERGE

your branch, unpushed ──► REBASE onto main
                        (clean PR, no one hurt)
main / shared branch  ──► MERGE only
                        (history is public — rewriting = chaos)
PR merge              ──► squash-merge (modern default)

golden rule:
 rebase = private cleaning
 merge  = public joining`,
        memoryHook: `Rebase rewrites (private branches only), merge preserves (shared branches). Squash-merge gets you both.`,
        hint: `Merge preserves, rebase rewrites — and rewriting history others have is the sin.`,
        tags: `git, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `A merge conflict has your name on it. Walk me through resolving one step by step.`,
        answer: `~~~
1. git status                  # which files conflict?
2. open the file, find:
   <<<<<<< HEAD
   your local line
   =======
   incoming line
   >>>>>>> feature/x

3. edit: keep the RIGHT code (often BOTH sides)
   — delete all <<<<</====/>>>> markers
4. git add <file>
5. git commit                  # finish the merge
   (or git rebase --continue if mid-rebase)
~~~

==Rule: a conflict resolution you don't UNDERSTAND is a bug you're committing. Run the tests after resolving.==`,
        answerHi: `~~~
1. git status                  # kaunsi files conflict?
2. file kholo, dhundo:
   <<<<<<< HEAD
   tumhari local line
   =======
   aane wali line
   >>>>>>> feature/x

3. edit: SAHI code rakho (aksar DONO sides)
   — saare <<<<</====/>>>> markers delete karo
4. git add <file>
5. git commit                  # merge complete
   (ya git rebase --continue agar rebase ke beech)
~~~

==Rule: jo conflict resolution AAP SAMAJH nahi rahe, woh bug commit kar rahe ho. Resolve ke baad tests chalao.==`,
        explanation: `### The conflict markers, decoded

~~~
<<<<<<< HEAD
timeout=10
=======
timeout=30
>>>>>>> feature/perf-waits
~~~

- ~HEAD~ = where YOU are (current branch)
- the other side = the incoming change
- Git's message: "both branches changed this line differently — you decide"

### The four resolution strategies (not just "keep one")

1. **Keep yours**: local change was right
2. **Keep theirs**: incoming is right
3. **Keep both** (very common in additive configs — testng.xml suites, package lists):
   ~~~
   timeout=10
   timeout=30        ← WRONG for values, RIGHT for new list entries
   ~~~
4. **Write something new** — the real merge of both intents

===The classic QA-repo conflict: testng.xml — both branches added a suite class. Resolution: keep BOTH lines (Git marks the whole block). Forgetting one suite = silent test loss — check the file against both branches before committing.===

### The pro tools (mention one, look equipped)

~~~
# 3-way merge view inside your editor:
git config merge.tool vscode
git mergetool

# see each side cleanly:
git diff            # current conflict state
git log --merge -p <file>   # the commits that CAUSED it
~~~

~git log --merge -p~ is the underrated gem: ==it shows exactly which two commits fought, with their messages — context that turns guessing into deciding.==

### After resolving — the verification ritual

~~~
git add .
git commit                  # or rebase --continue
# NOW the part everyone skips:
mvn clean test -Dsuite=smoke # did the resolution break the code?
~~~

A conflict can textually "resolve" while logically breaking (both sides kept = duplicate key). ==The test run is the only honest referee.==

### The prevention habits (end your answer here)

- Pull/rebase frequently (small conflicts beat week-old monsters)
- Pair on conflicts in shared config (testng.xml, pom) — 5 minutes together kills recurring battles
- Team conventions for shared files (sections per feature, alphabetical suites)

> INTERVIEW: "What if you resolve wrongly and already pushed?" — fix-forward
> (new commit correcting it) on shared branches; reserve force-push for truly
> private branches, and shout before you do. Same incident-honesty theme as
> the rebase question — they're testing your judgment, not your Git trivia.`,
        explanationHi: `### Conflict markers, decode kiye hue

~~~
<<<<<<< HEAD
timeout=10
=======
timeout=30
>>>>>>> feature/perf-waits
~~~

- ~HEAD~ = jahan AAP ho (current branch)
- doosri side = aane wala change
- Git ka message: "dono branches ne yeh line alag badli — aap decide karo"

### Chaar resolution strategies (sirf "ek rakho" nahi)

1. **Apna rakho**: local change sahi tha
2. **Unka rakho**: incoming sahi hai
3. **Dono rakho** (additive configs mein bahut common — testng.xml suites, package lists):
   ~~~
   timeout=10
   timeout=30        ← values ke liye GALAT, nayi list entries ke liye SAHI
   ~~~
4. **Kuch naya likho** — dono intents ka asli merge

===Classic QA-repo conflict: testng.xml — dono branches ne suite class add ki. Resolution: DONO lines rakho (Git poora block mark karta hai). Ek suite bhool gaye = chuppa test loss — commit se pehle file dono branches se compare karo.===

### Pro tools (ek mention karo, equipped lagо)

~~~
# editor ke andar 3-way merge view:
git config merge.tool vscode
git mergetool

# dono sides saaf dekho:
git diff            # current conflict state
git log --merge -p <file>   # jo commits LAD rahe the, woh
~~~

~git log --merge -p~ underrated gem hai: ==dusra kaunse commits ladе, apne messages ke saath — context jo guess ko decision banata hai.==

### Resolve ke baad — verification ritual

~~~
git add .
git commit                  # ya rebase --continue
# AB woh hissa jo sab skip karta hai:
mvn clean test -Dsuite=smoke # resolution ne code toda to nahi?
~~~

Conflict textually "resolve" ho sakta hai par logically tod sakta hai (dono rakhe = duplicate key). ==Test run hi imaandar referee hai.==

### Prevention aadatein (jawab yahan khatam karo)

- frequently pull/rebase (chhote conflicts, hafte purane rakshas se behtar)
- shared config (testng.xml, pom) ke conflicts pe pair karo — 5 minute saath recurring ladai maarta hai
- shared files ke liye team conventions (feature-wise sections, alphabetical suites)

> INTERVIEW: "Galat resolve karke push kar diya — ab?" — shared branch pe
> fix-forward (new commit se theek); force-push sirf truly private branches ke
> liye, aur karne se pehle chillao. Rebase sawaal jaisi hi incident-honesty
> theme — woh aapka judgment test kar rahe hain, Git trivia nahi.`,
        diagram: `CONFLICT ANATOMY

<<<<<<< HEAD
timeout=10      ← yours (current)
=======
timeout=30      ← theirs (incoming)
>>>>>>> branch

resolve: yours │ theirs │ both │ new
  └─► delete markers ─► git add
       └─► commit / rebase --continue
            └─► RUN THE SUITE (the referee)

git log --merge -p = who fought, and why`,
        memoryHook: `Ours, theirs, both, or new — delete the markers, add, commit, and let the test suite referee.`,
        hint: `Markers mean "you decide" — resolve with understanding, then prove it with a test run.`,
        tags: `git, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `git fetch vs pull, reset vs revert, and stash — the safety-net commands.`,
        answer: `**fetch vs pull:**
- ~fetch~ — download remote changes, DON'T touch your branch (look first)
- ~pull~ = fetch + merge (changes your branch immediately)

**reset vs revert:**
- ~reset~ — moves branch pointer BACK, history rewritten (local/private only)
- ~revert~ — new commit that UNDOES an old one (safe for shared branches)

**stash** — shelf your uncommitted work:
~~~
git stash push -m "wip: coupon fix"
git stash list
git stash pop        # back where you were
~~~

==fetch before you pull; revert when shared; reset only on commits nobody has seen; stash when interrupted.==`,
        answerHi: `**fetch vs pull:**
- ~fetch~ — remote changes download karo, branch ko CHHOO mat (pehle dekho)
- ~pull~ = fetch + merge (branch turant badal jaati hai)

**reset vs revert:**
- ~reset~ — branch pointer PEECHE, history rewrite (sirf local/private)
- ~revert~ — NAYA commit jo purane ko UNDO karta hai (shared branches ke liye safe)

**stash** — adhoora kaam shelf pe:
~~~
git stash push -m "wip: coupon fix"
git stash list
git stash pop        # wahin wapas jahan the
~~~

==pull se pehle fetch; shared ho to revert; reset sirf un commits pe jo kisi ne nahi dekha; interrupt hua to stash.==`,
        explanation: `### fetch first — the habit that saves you

~~~
git fetch origin
git log HEAD..origin/main --oneline    # what's coming?
git diff HEAD origin/main              # what exactly changes?
# THEN decide:
git pull            # or rebase, or look more
~~~

==~git pull~ blind = "merge whatever exists into my half-done work right now" — the source of half the surprise conflicts people complain about.==

### reset's three modes (know the difference!)

~~~
git reset --soft HEAD~1   # undo commit, KEEP changes staged
git reset --mixed HEAD~1  # undo commit + unstage (default)
git reset --hard HEAD~1   # ⚠ DESTROY the changes entirely
~~~

- ~--soft~: "I want to recommit differently" — the safe daily undo
- ~--hard~: surgical destruction — ==fine on junk commits, catastrophic on uncommitted work== (that work exists NOWHERE else)

### revert — the shared-branch undo

~~~
git revert <bad-commit-sha>
# creates: "Revert 'feat: checkout coupon (broke staging)'"
~~~

- History moves FORWARD (no rewrite) — everyone's clones stay valid
- Perfect for: "last night's release branch needs that one commit undone"

===The one-liner that wins interviews: "reset changes history, revert adds history — so reset is for commits only I have, revert is for commits the team has."===

### stash — the interruption shield

~~~
git stash push -m "wip: flaky login fix"
git checkout main                     # urgent prod bug
...fix, commit, push...
git checkout feature/login-fix
git stash pop                          # your WIP returns
~~~

- Stashes survive branch switches (they live in a stack)
- ~git stash list~ + messages = your shelved-work inventory
- ⚠ ~pop~ conflicts if main changed the same lines — resolve like any merge

### The recovery tool nobody tells juniors about

~~~
git reflog     # EVERY pointer move recorded: resets, checkouts...
               # find the SHA before your mistake:
git checkout <sha>     # or branch it: git switch -c rescue <sha>
~~~

==With reflog, almost NOTHING in Git is truly lost — the "panic" commands have an undo journal.==

> INTERVIEW: "You did git reset --hard and lost a day's work?" — calm answer:
> ~git reflog~ → find the pre-reset SHA → ~git checkout -b rescue <sha>~ →
> work recovered. Panic is optional; the journal exists.`,
        explanationHi: `### Pehle fetch — wo aadat jo bachati hai

~~~
git fetch origin
git log HEAD..origin/main --oneline    # kya aa raha hai?
git diff HEAD origin/main              # exactly kya badlega?
# PHIR decide karo:
git pull            # ya rebase, ya aur dekho
~~~

==Andha ~git pull~ = "jo bhi hai mere adhoore kaam mein abhi merge kar do" — aadhe surprise conflicts ki wajah yahi hai.==

### reset ke teen mode (fark jaano!)

~~~
git reset --soft HEAD~1   # commit undo, changes STAGED bache
git reset --mixed HEAD~1  # commit undo + unstage (default)
git reset --hard HEAD~1   # ⚠ changes POORE destroy
~~~

- ~--soft~: "differently recommit karna hai" — safe daily undo
- ~--hard~: surgical tabaahi — ==junk commits pe theek, uncommitted kaam pe katastrofik== (woh kaam KAHIN aur exist nahi karta)

### revert — shared branch ka undo

~~~
git revert <bad-commit-sha>
# banata hai: "Revert 'feat: checkout coupon (staging toda)'"
~~~

- History AAGE badhti hai (rewrite nahi) — sabke clones valid rehte hain
- Perfect: "kal raat ki release branch se woh ek commit hatao"

===Woh one-liner jo interview jeet-ta hai: "reset history badalta hai, revert history JODTA hai — isliye reset sirf mere commits ke liye, revert team ke commits ke liye."===

### stash — interruption ka dhal

~~~
git stash push -m "wip: flaky login fix"
git checkout main                     # urgent prod bug
...fix, commit, push...
git checkout feature/login-fix
git stash pop                          # WIP wapas
~~~

- Stashes branch switch survive karte hain (stack mein rehte hain)
- ~git stash list~ + messages = shelved kaam ki inventory
- ⚠ ~pop~ conflict karega agar main ne wahi lines badli — merge ki tarah resolve

### Recovery tool jo juniors ko koi nahi batata

~~~
git reflog     # HAR pointer move recorded: reset, checkout...
               # galti se pehle ka SHA dhoondo:
git checkout <sha>     # ya branch banao: git switch -c rescue <sha>
~~~

==Reflog ke saath Git mein kuch bhi SACH MEIN lost nahi hota — "panic" commands ka undo journal exist karta hai.==

> INTERVIEW: "git reset --hard kar diya, din bhar ka kaam gaya?" — shant jawab:
> ~git reflog~ → pre-reset SHA → ~git checkout -b rescue <sha>~ → kaam wapas.
> Panic optional hai; journal exist karta hai.`,
        diagram: `SAFETY-NET CHEAT CARD

fetch  = look, don't touch │ pull = fetch+merge
reset --soft = recommit    │ reset --hard = destroy ⚠
revert = NEW undo commit   │ (shared-safe ★)
stash  = shelf WIP, switch, fix, pop back

PANIC BUTTON:
git reflog → SHA before mistake → checkout -b rescue <sha>
almost nothing is truly lost`,
        memoryHook: `Fetch looks, pull changes. Reset rewrites (private), revert appends (shared). Stash shelves, reflog resurrects.`,
        hint: `Look before merge, undo forward on shared branches, shelf interruptions, reflog as the panic button.`,
        tags: `git, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What is Docker, and why should a QA engineer care? Image vs container, and the QA use-cases.`,
        answer: `**Docker** = package an app + everything it needs (JDK, DB, config) into a portable unit.

- **Image** — the frozen recipe/snapshot (~app + deps~), versioned, shareable
- **Container** — a RUNNING instance of an image (start/stop/throwaway)

~~~
docker run -d -p 5432:5432 postgres:16    # QA DB in 10 seconds
docker compose up                          # whole test env: app+db+mocks
~~~

QA's killer uses:
- **Reproducible test environments** — "works on my machine" dies
- **Selenium/Grid in containers** — parallel browser farms
- **Test the real deployment artifact** — the same image that goes to prod

==If your test env is a Docker Compose file, any teammate gets your exact setup with one command. That's the dream.==`,
        answerHi: `**Docker** = app + usko jo chahiye sab (JDK, DB, config) ek portable unit mein pack karna.

- **Image** — frozen recipe/snapshot (~app + deps~), versioned, shareable
- **Container** — image ka CHALTA HUA instance (start/stop/disposable)

~~~
docker run -d -p 5432:5432 postgres:16    # 10 second mein QA DB
docker compose up                          # poora test env: app+db+mocks
~~~

QA ke killer uses:
- **Reproducible test environments** — "meri machine pe chalta hai" marta hai
- **Selenium/Grid containers mein** — parallel browser farms
- **Asli deployment artifact test karo** — wahi image jo prod jaati hai

==Test env ek Docker Compose file ho to koi bhi teammate ek command mein aapka exact setup le leta hai. Sapna yahi hai.==`,
        explanation: `### The shipping-container analogy (why it conquered the world)

Before containers: every machine needed manual setup — "install Java 17, Postgres 16, run migration script, pray." App worked on the machine that had the right incantations. ==Docker = move the app WITH its environment.== Same container = same behavior, laptop or prod.

### The 10 commands of QA Docker fluency

~~~
docker pull postgres:16          # fetch image from registry
docker run -d -p 5432:5432 \
  -e POSTGRES_PASSWORD=qa \
  --name qa-db postgres:16        # start container (detached, port map)
docker ps                         # what's running?
docker exec -it qa-db psql -U postgres
                                  # go INSIDE: run SQL!
docker logs qa-db                 # container stdout
docker stop qa-db && docker rm qa-db     # cleanup
docker images                     # what's on disk?

docker compose up -d              # whole stack from docker-compose.yml
docker compose down -v            # teardown + volumes
~~~

===The killer QA moment: ~docker exec -it qa-db psql~ — the database your tests are hitting, in one command, no GUI install, no credentials hunt.===

### The docker-compose.yml that IS your test env

~~~
services:
  app:
    build: .                      # the app under test
    ports: ["8080:8080"]
    depends_on: [db]
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: qa
  wiremock:
    image: wiremock/wiremock      # mock third-party APIs!
    ports: ["9090:8080"]
~~~

- ~docker compose up -d~ → app + DB + mocks, healthy and wired
- ==Third-party sandboxes (payment gateways) flaky? WireMock container returns canned responses — deterministic tests, zero vendor dependency==

### The three levels of QA Docker involvement (know where you are)

| Level | QA does | Skills |
|---|---|---|
| 1. User | run compose files devs wrote | up/down/logs/exec |
| 2. Builder | extend compose: add mocks, seeders, browsers | write services, healthchecks |
| 3. Owner | CI runs the suite in containers; maintain Grid images | Dockerfiles, caching, versions |

3-yr sweet spot: solid level 2, touching 3.

### The honest gotchas

- Containers are EPHEMERAL — data dies with ~docker rm~ unless volumes (~-v~ flags, ~volumes:~ section) — ==your seeded test data needs a volume or a seeding step in CI==
- Pin image versions (~postgres:16.2~, not ~:latest~) — "it worked yesterday" = latest silently changed overnight

> INTERVIEW: "How is Docker different from a VM?" — VM virtualizes HARDWARE
> (its own OS, gigabytes, slow boot); containers share the host kernel
> (megabytes, second boot). VM = house; container = room in a shared building.`,
        explanationHi: `### Shipping-container wali analogy (duniya kyu jeeti)

Containers se pehle: har machine pe manual setup — "Java 17, Postgres 16 install karo, migration chalao, prarthna karo." App us machine pe chalti thi jahan sahi mantre the. ==Docker = app ko uske environment ke SAATH utha lo.== Same container = same behavior, laptop ya prod.

### QA Docker fluency ke 10 commands

~~~
docker pull postgres:16          # registry se image lo
docker run -d -p 5432:5432 \
  -e POSTGRES_PASSWORD=qa \
  --name qa-db postgres:16        # container start (detached, port map)
docker ps                         # kya chal raha hai?
docker exec -it qa-db psql -U postgres
                                  # ANDAR jao: SQL chalao!
docker logs qa-db                 # container ka stdout
docker stop qa-db && docker rm qa-db     # saaf
docker images                     # disk pe kya hai?

docker compose up -d              # docker-compose.yml se poora stack
docker compose down -v            # teardown + volumes
~~~

===Killer QA moment: ~docker exec -it qa-db psql~ — jis DB pe aapke tests chal rahe hain, ek command mein, koi GUI install nahi, credentials ka shikaar nahi.===

### Woh docker-compose.yml jo APKA test env hai

~~~
services:
  app:
    build: .                      # test hone wali app
    ports: ["8080:8080"]
    depends_on: [db]
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: qa
  wiremock:
    image: wiremock/wiremock      # third-party APIs mock!
    ports: ["9090:8080"]
~~~

- ~docker compose up -d~ → app + DB + mocks, healthy aur wired
- ==Third-party sandboxes (payment gateways) flaky? WireMock container canned responses deta hai — deterministic tests, vendor dependency zero==

### QA Docker involvement ke teen level (jaano kahan ho)

| Level | QA karta hai | Skills |
|---|---|---|
| 1. User | devs ki compose files chalana | up/down/logs/exec |
| 2. Builder | compose extend: mocks, seeders, browsers | services, healthchecks likhna |
| 3. Owner | CI suite containers mein chalati hai; Grid images maintain | Dockerfiles, caching, versions |

3-saal ka sweet spot: solid level 2, level 3 ko chhootе.

### Imaandar gotchas

- Containers EPHEMERAL — ~docker rm~ ke saath data marta hai jab tak volumes na hon (~-v~ flags, ~volumes:~ section) — ==aapke seeded test data ko volume ya CI mein seeding step chahiye==
- Image versions pin karo (~postgres:16.2~, ~:latest~ nahi) — "kal chal raha tha" = latest raat bhar chupke badal gaya

> INTERVIEW: "Docker VM se kaise alag?" — VM HARDWARE virtualize karta hai
> (apna OS, gigabytes, slow boot); containers host kernel share karte hain
> (megabytes, second boot). VM = ghar; container = shared building ka kamra.`,
        diagram: `IMAGE vs CONTAINER
  recipe  ──run──►  running dish
 (frozen)          (ephemeral)

docker compose = your whole test env:
  app + db + wiremock(mocks) + selenium grid
  one file, one command, everyone same

QA levels: run it ► extend it ► own it
gotcha: no volume = no data after rm`,
        memoryHook: `Image = recipe, container = running dish. Compose = the whole test env in one file. Pin versions, mind the volumes.`,
        hint: `Portable environments, throwaway databases, browser farms — reproducibility for testing.`,
        tags: `docker, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `How does Jenkins actually run your suite? Explain jobs, nodes, and what a pipeline file looks like.`,
        answer: `**Jenkins = a butler with a trigger finger:**

- **Job/Project** — a runnable unit: "pull repo → mvn test → publish reports"
- **Node/Agent** — the machine work runs ON (master orchestrates, agents execute — your Grid usually lives on agent nodes)
- **Pipeline (Jenkinsfile)** — the job as CODE in your repo:

~~~
pipeline {
  agent any
  stages {
    stage('Test') {
      steps { sh 'mvn clean test -Pstaging -Dsuite=smoke' }
    }
  }
  post {
    always { junit '**/surefire-reports/*.xml' }
    failure { echo 'Suite FAILED — Slack time' }
  }
}
~~~

Triggers: webhook (on push), cron (nightly ~0 2 * * *~), manual.
==Jenkinsfile lives in Git with your tests — pipeline changes are versioned, reviewed, tested.==`,
        answerHi: `**Jenkins = trigger wali butler:**

- **Job/Project** — runnable unit: "repo pull → mvn test → reports publish"
- **Node/Agent** — machine jahan kaam CHALTA hai (master orchestra karta hai, agents execute — aapka Grid aksar agent nodes pe rehta hai)
- **Pipeline (Jenkinsfile)** — job CODE ki tarah repo mein:

~~~
pipeline {
  agent any
  stages {
    stage('Test') {
      steps { sh 'mvn clean test -Pstaging -Dsuite=smoke' }
    }
  }
  post {
    always { junit '**/surefire-reports/*.xml' }
    failure { echo 'Suite FAILED — Slack time' }
  }
}
~~~

Triggers: webhook (push pe), cron (nightly ~0 2 * * *~), manual.
==Jenkinsfile aapke tests ke saath Git mein rehta hai — pipeline changes versioned, reviewed, tested.==`,
        explanation: `### The execution anatomy (what happens when you hit Build)

~~~
1. Trigger fires (webhook from Git / cron / you clicked)
2. Master picks a free AGENT (label-matched: 'linux && docker')
3. Agent clones the repo into a WORKSPACE
4. Stages run in order — each step is just shell/Maven/Gradle
5. post block: reports published, artifacts archived, Slack pinged
6. Build gets a number + status; trend graphs update
7. Workspace persists (or wiped, per config) for the next build
~~~

===Why agents matter to YOU: your 4-parallel-worker suite needs a machine with the RAM for it. Label your agents (~docker~, ~chrome-heavy~) and pin the job to the right one — the "works in job A, OOMs in job B" mystery is almost always an agent mismatch.===

### Declarative pipeline, stage by stage (QA edition)

~~~
pipeline {
  agent { label 'docker && linux' }

  options {
    timestamps()                    // when did what happen
    timeout(time: 90, unit: 'MINUTES')  // don't hog agents forever
    buildDiscarder(logRotator(numToKeepStr: '30'))  // disk hygiene
  }

  parameters {
    choice(name: 'SUITE', choices: ['smoke', 'regression'])
    string(name: 'BRANCH', defaultValue: 'main')
  }

  stages {
    stage('Checkout') { steps {
      git branch: params.BRANCH, url: 'git@github:org/qa-suite.git' } }

    stage('Env Up') { steps {
      sh 'docker compose -f env/staging-mock.yml up -d' } }

    stage('Tests') { steps {
      sh 'mvn clean test -Pstaging -Dsuite=\${SUITE}' } }

    stage('Report') { steps {
      publishHTML(target: [reportDir: 'reports',
        reportFiles: 'Extent.html', reportName: 'Automation'])
      archiveArtifacts 'screenshots/**/*.png'
      junit '**/surefire-reports/*.xml'    // trend graphs
    } }
  }

  post {
    success { slackSend(channel: '#qa', message: "✔ \${SUITE} green") }
    failure  { slackSend(channel: '#qa-alerts',
               message: "✘ FAILED \${env.BUILD_URL}") }
    always   { sh 'docker compose -f env/staging-mock.yml down -v' }
  }
}
~~~

Notice the QA-grade details: ==environment spun up in a stage and TORN DOWN in post.always~ — no leftover containers poisoning the next build; ==parameters make one job serve smoke AND regression== — no job duplication.

### Cron syntax for the nightly (they DO ask)

~~~
triggers { cron('0 2 * * 1-5') }   // 2 AM, Mon-Fri
// min hour day month weekday
~~~

> INTERVIEW: "Pipeline is red but tests passed — why?" — post-processing
> failed: report path wrong, artifact pattern matched nothing, junit step
> threw. The suite and the pipeline are separate systems — debug the step,
> not the tests.`,
        explanationHi: `### Execution anatomy (Build dabane pe kya hota hai)

~~~
1. Trigger fire (Git se webhook / cron / aapne click kiya)
2. Master khali AGENT chunta hai (label se: 'linux && docker')
3. Agent repo ko WORKSPACE mein clone karta hai
4. Stages order mein chalte hain — har step bas shell/Maven/Gradle
5. post block: reports publish, artifacts archive, Slack
6. Build ko number + status milta hai; trend graphs update
7. Workspace agle build ke liye rehta hai (ya wipe, config ke hisaab se)
~~~

===Agents aapke liye kyun matter karte hain: aapki 4-parallel-worker suite ko aisi machine chahiye jisme uska RAM ho. Agents label karo (~docker~, ~chrome-heavy~) aur job sahi pe pin karo — "job A mein chalta hai, job B mein OOM" wala mystery almost hamesha agent mismatch hai.===

### Declarative pipeline, stage by stage (QA edition)

~~~
pipeline {
  agent { label 'docker && linux' }

  options {
    timestamps()                    // kab kya hua
    timeout(time: 90, unit: 'MINUTES')  // agents hamesha na jkhadpо
    buildDiscarder(logRotator(numToKeepStr: '30'))  // disk hygiene
  }

  parameters {
    choice(name: 'SUITE', choices: ['smoke', 'regression'])
    string(name: 'BRANCH', defaultValue: 'main')
  }

  stages {
    stage('Checkout') { steps {
      git branch: params.BRANCH, url: 'git@github:org/qa-suite.git' } }

    stage('Env Up') { steps {
      sh 'docker compose -f env/staging-mock.yml up -d' } }

    stage('Tests') { steps {
      sh 'mvn clean test -Pstaging -Dsuite=\${SUITE}' } }

    stage('Report') { steps {
      publishHTML(target: [reportDir: 'reports',
        reportFiles: 'Extent.html', reportName: 'Automation'])
      archiveArtifacts 'screenshots/**/*.png'
      junit '**/surefire-reports/*.xml'    // trend graphs
    } }
  }

  post {
    success { slackSend(channel: '#qa', message: "✔ \${SUITE} green") }
    failure  { slackSend(channel: '#qa-alerts',
               message: "✘ FAILED \${env.BUILD_URL}") }
    always   { sh 'docker compose -f env/staging-mock.yml down -v' }
  }
}
~~~

QA-grade details dekho: ==environment stage mein upar aur post.always mein NEECHE — agle build ko zeher dene wale bache hue containers nahi; ==parameters ek job ko smoke AUR regression dono banate hain== — job duplication nahi.

### Nightly ka cron syntax (wo SACH mein poochte hain)

~~~
triggers { cron('0 2 * * 1-5') }   // raat 2 baje, Som-Shukra
// minute ghanta din mahina weekday
~~~

> INTERVIEW: "Pipeline laal hai par tests pass hain — kyun?" — post-processing
> fail hua: report path galat, artifact pattern kuch match nahi, junit step
> phenka. Suite aur pipeline alag systems hain — step debug karo, tests nahi.`,
        diagram: `JENKINS ANATOMY

trigger ─► master ─► agent(label: docker)
webhook │               │
cron 2AM│          clone workspace
  │     │               ▼
  │     │      stages: env-up → mvn test → report
  │     │               ▼
  │     └── post: junit trend + slack + compose down
  ▼
build #214 ✔/✘ → history graphs

Jenkinsfile in git = pipeline as code`,
        memoryHook: `Job = recipe, agent = kitchen, Jenkinsfile = recipe stored with the food. Parameters turn one job into many suites.`,
        hint: `Jobs run on agents, pipelines live in Git, parameters fan out suites, post blocks clean up.`,
        tags: `jenkins, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What runs WHERE: per-commit vs nightly vs pre-release? (suite placement strategy)`,
        answer: `Time-budget-driven placement:

| Gate | Budget | Runs |
|---|---|---|
| Per-commit | ≤ 10 min | build, unit, lint, API contract, UI smoke (top 10 flows) |
| Merge-to-main | ≤ 30 min | integration, broader smoke |
| Nightly | hours OK | full regression, visual diffs, perf smoke, full cross-browser |
| Pre-release | as needed | staging full E2E + manual exploratory |
| Post-deploy | always-on | synthetic checks, monitoring, alerts |

==The rule that decides: feedback delay vs coverage. Fast gates need small suites; deep coverage can wait for nightly.==`,
        answerHi: `Time-budget-driven placement:

| Gate | Budget | Kya chalta hai |
|---|---|---|
| Per-commit | ≤ 10 min | build, unit, lint, API contract, UI smoke (top 10 flows) |
| Merge-to-main | ≤ 30 min | integration, broad smoke |
| Nightly | ghante chale | full regression, visual diffs, perf smoke, cross-browser |
| Pre-release | jaisa chahiye | staging full E2E + manual exploratory |
| Post-deploy | hamesha-on | synthetic checks, monitoring, alerts |

==Deciding rule: feedback delay vs coverage. Fast gates chhoti suites maangte hain; gehri coverage nightly tak ruk sakti hai.==`,
        explanation: `### Why time budgets (not test counts) drive placement

A dev who pushes and waits 90 minutes stops pushing granularly — batches 5 features, breaks 3, blames the suite. ==Per-commit speed protects the integration habit, which is CI's entire value.== Everything else can be scheduled around it.

### The placement quiz (how to reason in the interview)

| Test | Where? | Why |
|---|---|---|
| Login works | per-commit | everything depends on it, it's fast |
| 50 payment data variants | nightly (API) | broad, stable, hours-appropriate |
| Visual regression screenshots | nightly | expensive, diffs need eyes anyway |
| New-feature exploratory | pre-release manual | curiosity ≠ automation |
| "Homepage returns 200" prod | post-deploy synthetic | catches prod-only breakage |
| Cross-browser full matrix | nightly grid | cost too high per commit |

===The anti-pattern to call out: "everything on every push" — the suite nobody waits for. The opposite anti-pattern: "only nightly" — you integrate blind all day.===

### The promotion ladder (how a test moves up)

New feature flow:
1. **Sprint**: manual + exploratory while it's unstable
2. **Hardening**: automate the top flows → goes into pre-release E2E
3. **Stabilized**: promoted to nightly regression
4. **Critical** (broke prod once?): top-10 smoke, per-commit

==Tests EARN their way into faster gates — it's a privilege bought with stability, not a birthright.===

### Metrics per gate (the senior wrap-up)

- Per-commit: duration p95 (keep under 10), failure = REAL bug rate
- Nightly: flake rate (retry-passed %), coverage trend
- Post-deploy: MTTR — mean time from deploy to detection

> INTERVIEW: "Your per-commit suite takes 40 minutes — fix it?" — split it:
  parallelize (workers/agents), move data-heavy variants to nightly, replace
  slow UI setup with API arrangement, cache Maven/Docker layers. Number the
  goal: "back under 10 minutes without losing the smoke value."`,
        explanationHi: `### Time budgets (test count nahi) placement kyun chalate hain

Dev jo push karta hai aur 90 minute wait karta hai, woh granular push karna chhod deta hai — 5 features batch, 3 tode, suite ko blame. ==Per-commit speed integration ki aadat bachati hai, aur wahi CI ki poori value hai.== Baaki sab uske aage-peeche schedule ho sakta hai.

### Placement quiz (interview mein kaise socho)

| Test | Kahan? | Kyun |
|---|---|---|
| Login chalta hai | per-commit | sab uspe dependent hai, fast hai |
| 50 payment variants | nightly (API) | broad, stable, ghante ke layak |
| Visual regression screenshots | nightly | mehenge, diff ko waise bhi aankh chahiye |
| Naya feature exploratory | pre-release manual | curiosity ≠ automation |
| "Homepage 200 de raha" prod | post-deploy synthetic | sirf-prod tootna pakadta hai |
| Cross-browser full matrix | nightly grid | per commit cost bahut |

===Jo anti-pattern bolna hai: "har push pe sab kuch" — jiski suite koi wait nahi karta. Ulta anti-pattern: "sirf nightly" — din bhar andhe integrate.===

### Promotion ladder (test upar kaise jaati hai)

Naya feature flow:
1. **Sprint**: manual + exploratory jab unstable hai
2. **Hardening**: top flows automate → pre-release E2E mein
3. **Stabilize**: nightly regression mein promote
4. **Critical** (ek baar prod toda?): top-10 smoke, per-commit

==Tests fast gates mein APNI jagah KAMATI hain — stability se khareedi hui privilege hai, janmasiddhi nahi.===

### Har gate ke metrics (senior wrap-up)

- Per-commit: duration p95 (10 se neeche), failure = REAL bug rate
- Nightly: flake rate (retry-passed %), coverage trend
- Post-deploy: MTTR — deploy se detection tak ka average time

> INTERVIEW: "Per-commit suite 40 minute le rahi — fix?" — split karo:
  parallelize (workers/agents), data-heavy variants nightly mein, slow UI
  setup ki jagah API arrangement, Maven/Docker layers cache. Goal ka number:
  "smoke value khoye bina 10 minute ke neeche."`,
        diagram: `TEST PLACEMENT LADDER

per-commit ◄ 10min budget: top smoke + unit + API
merge-main ◄ 30min: integration
nightly    ◄ hours: full regression + visual + grid
pre-release◄ staging E2E + human exploratory
post-deploy◄ synthetics + alerts

tests are PROMOTED into faster gates
by stability — never born there`,
        memoryHook: `Budgets place tests: 10 minutes per commit, hours nightly, humans pre-release, robots post-deploy. Tests earn promotion.`,
        hint: `Fast gates need small suites; deep coverage goes nightly; humans explore pre-release; synthetics guard production.`,
        tags: `ci-cd, strategy, frequently-asked`,
        difficulty: `MEDIUM`,
      },
    ],
  },
  {
    name: '38. QA: Performance Testing Basics',
    description: 'JMeter and performance concepts for functional QA going 3-yr+: load vs stress vs soak, key metrics (p90/p95, TPS), think time, parameterization, bottleneck hunting.',
    color: 'violet',
    icon: 'calculator',
    order: 38,
    questions: [
      {
        question: `What is the difference between Load, Stress, Soak and Spike testing?`,
        answer: `Four questions, four test types:

| Type | Question | Load |
|---|---|---|
| **Load** | handles EXPECTED peak traffic? | ~1× projected peak, sustained |
| **Stress** | where does it BREAK? | ramp 1× → 2× → 4× until collapse |
| **Soak/Endurance** | does it survive LONG runs? | ~70% peak, for 8-24 hrs |
| **Spike** | survives sudden surges? | flat 100 → instant 5000 (flash sale) |

==Each finds a different failure: Load→capacity gaps, Stress→breaking point + failure mode, Soak→memory leaks/degrading connections, Spike→autostart/queueing collapse.==`,
        answerHi: `Chaar sawaal, chaar test types:

| Type | Sawaal | Load |
|---|---|---|
| **Load** | EXPECTED peak traffic sambhalta hai? | ~1× projected peak, sustained |
| **Stress** | kahan TOOTTA hai? | ramp 1× → 2× → 4× todne tak |
| **Soak/Endurance** | LAMBE run survive karta hai? | ~70% peak, 8-24 ghante |
| **Spike** | achanak bhaad sambhalta hai? | flat 100 → instant 5000 (flash sale) |

==Har ek alag failure dhoondhti hai: Load→capacity gaps, Stress→breaking point + failure mode, Soak→memory leaks/degrading connections, Spike→autostart/queueing collapse.==`,
        explanation: `### The gym analogy

- **Load test** — carry your usual heavy shopping bags up 4 floors. Can you do it daily? (expected work, expected performance)
- **Stress test** — keep adding bags until your knees buckle. ==You're not testing IF you break, but WHERE and HOW GRACEFULLY.==
- **Soak** — carry 70% weight all DAY. Slow fatigue (slow leaks) that a single trip never reveals
- **Spike** — someone throws 10 bags at you at once. Do you drop everything or catch most?

### What each type has caught (real failure signatures)

| Test | Classic catches |
|---|---|
| Load | 200ms API at 1 user → 8s at 300; DB connection pool exhausted at expected peak |
| Stress | Breaking point = 450 users; after break: error rate 100%, recovery only after restart (ungraceful!) |
| Soak | Memory climbs 2GB→6GB over 12 hrs (leak); connection pool slowly drains; cache never evicts |
| Spike | Queue backs up, latency never recovers after the surge passes; autoscaling adds machines too late |

===The insight juniors miss: stress testing isn't about the break — it's about RECOVERY. A system that breaks at 2× load and recovers automatically is fine; one that stays broken until manual restart is a pager at 2 AM.===

### The ramp shapes, visualized

~~~
LOAD      ▁▂▃▄▅▅▅▅▅▅▄▃▂▁    (reach peak, hold, exit)
STRESS    ▁▂▃▄▅▆▇█▇█▇██▓▓▓  (keep pushing past break)
SOAK      ▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃   (moderate, for hours)
SPIKE     ▁▁▁█▇█▁▁▁          (instant wall, recovery watch)
~~~

> INTERVIEW: "Which first?" — Load. Prove the expected capacity before
> exploring the edges. And always define EXPECTED numbers from business data
> (peak orders/hour, concurrent users) — a load test without a target number
> is just an expensive way to heat a server room.`,
        explanationHi: `### Gym wali analogy

- **Load test** — roz ka bhaari shopping bag 4 floor chadhna. Roz kar sakte ho? (expected kaam, expected performance)
- **Stress test** — bag badhte jao ghutno ke murrhе tak. ==Aap IF nahi, KAHAN aur KITNI SHAAN se toote test kar rahe ho.==
- **Soak** — din bhar 70% wajan uthaо. Ek trip mein na dikhne wali dheemi thakaan (leak)
- **Spike** — koi ek saath 10 bag phenk de. Sab chhodoge ya zyada tar pakdoge?

### Har type ne kya pakda hai (asli failure signatures)

| Test | Classic catches |
|---|---|
| Load | 1 user pe 200ms API → 300 pe 8s; expected peak pe DB connection pool khatam |
| Stress | Breaking point = 450 users; tootne ke baad: error rate 100%, restart ke baad hi recovery (ugly!) |
| Soak | Memory 12 ghante mein 2GB→6GB (leak); connection pool dheere-dheere khali; cache kabhi evict nahi |
| Spike | Queue jam, surge nikalne ke baad bhi latency wapas nahi aati; autoscaling machines late laata hai |

===Juniors jo miss karte hain: stress testing break ke baare mein nahi — RECOVERY ke baare mein hai. 2× load pe toota aur khud recover hua = theek; manual restart tak toota = raat 2 baje pager.===

### Ramp shapes, picture mein

~~~
LOAD      ▁▂▃▄▅▅▅▅▅▅▄▃▂▁    (peak pahucho, hold, baharo)
STRESS    ▁▂▃▄▅▆▇█▇█▇██▓▓▓  (tod ke paar dhakelo)
SOAK      ▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃   (moderate, ghanton tak)
SPIKE     ▁▁▁█▇█▁▁▁          (instant deewar, recovery watch)
~~~

> INTERVIEW: "Pehla kaunsa?" — Load. Expected capacity sabit karo, phir kinare
> explore karo. Aur EXPECTED numbers business data se define karo (peak
> orders/hour, concurrent users) — target number ke bina load test bas server
> room garam karne ka mehenga tarika hai.`,
        diagram: `FOUR LOAD SHAPES, four questions

LOAD  ▁▃▅▅▅▃▁   expected peak: ok?
STRESS▁▃▅▇█▓▓▓ break WHERE? recover HOW?
SOAK  ▃▃▃▃▃▃▃▃  hours: leaks? decay?
SPIKE ▁▁█▁▁     flash sale: survive?

each catches what the
others cannot — run the
one that answers your
current risk question`,
        memoryHook: `Load = expected peak, stress = find the break + recovery, soak = leaks over hours, spike = the flash-sale wall.`,
        hint: `Expected capacity vs breaking point vs long-run decay vs sudden surge.`,
        tags: `performance, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `Which metrics do you report after a performance test? Explain p90/p95/p99 honestly.`,
        answer: `The report card:

- **Response time**: report **p90/p95/p99**, not just average — ==average hides the 5% of users having a terrible time==
- **Throughput (TPS/RPS)** — requests/sec achieved
- **Error rate %** — failed/total (any >1% at target load = investigate)
- **Resource utilization** — CPU%, memory, DB connections, GC pauses
- **Concurrent users** — the load level where numbers were taken

Percentiles decoded: **p95 = 95% of requests were FASTER than this**. The slowest 5% lived above it.

~~~
50 requests: 48 fast (100ms), 2 slow (9s)
average = 458ms  ← sounds fine ✗
p95    = 9s      ← the truth ✓
~~~`,
        answerHi: `Report card:

- **Response time**: **p90/p95/p99** report karo, sirf average nahi — ==average un 5% users ko chhupa deta hai jinka time kharab hai==
- **Throughput (TPS/RPS)** — requests/sec achieved
- **Error rate %** — failed/total (target load pe >1% = investigate)
- **Resource utilization** — CPU%, memory, DB connections, GC pauses
- **Concurrent users** — jis load level pe numbers liye

Percentiles decoded: **p95 = 95% requests ISSE fast the**. Sabse slow 5% iske upar rehte hain.

~~~
50 requests: 48 fast (100ms), 2 slow (9s)
average = 458ms  ← theek sunai deta ✗
p95    = 9s      ← sach ✓
~~~`,
        explanation: `### Why averages lie (the table that convinces anyone)

| Metric | 48×100ms + 2×9000ms |
|---|---|
| Average | 458ms — "we're fine!" |
| p50 (median) | 100ms |
| p95 | **9000ms** — 2 slow = 4% of requests... just under p95 |
| p99 | 9000ms |

==Two users waited 9 seconds and the average didn't blink. That's why every SLA worth anything is written in p95/p99.==

### Reading the percentile LADDER together

~~~
p50  120ms   — typical experience (median user)
p90  400ms   — 1 in 10 slower than this
p95  800ms   — 1 in 20
p99  3.5s    — 1 in 100 (the tail)
~~~

- Small gaps (p50→p99 within ~5×): healthy, uniform performance
- ==Huge gaps: a subset of requests takes a different code path — GC pauses, lock contention, missing index, cache miss to disk. The tail IS the diagnosis.==

### The full report template (what seniors produce)

~~~
PERF REPORT — checkout flow @ 300 concurrent users (1hr)
  Throughput:    412 TPS sustained (target 400 ✓)
  Response p50/p95/p99:  180ms / 640ms / 2.1s
  Error rate:    0.3% (all 408s, retried)
  App servers:   CPU 68%, heap stable
  DB:            92% CPU ⚠, 4 connection waits
  VERDICT: meets SLA, but DB CPU is the next bottleneck
~~~

Every number answers a business question: can we take the traffic, does it feel fast, do things fail, WHERE does the next wall live.

### The interview nuance that earns points

- Percentiles of a TEST ≠ percentiles of production: your load profile models reality only as well as its data and pacing
- Report percentiles **per endpoint** — p99 of a mixed batch is meaningless
- ==Correlate the tail with server telemetry at the same timestamps — "p99 spike at 14:32" + "GC pause 1.8s at 14:32" = case closed==

> INTERVIEW: "Average is 200ms, p99 is 8s — what do you tell stakeholders?"
> — the honest translation: "Most users are fine, but 1 in 100 has an 8-second
> checkout. If we do 10k orders/day, that's 100 angry customers daily — here's
> where the tail comes from." Numbers → business impact → diagnosis.`,
        explanationHi: `### Average jhooth kyun bolta hai (wo table jo sab convince karta hai)

| Metric | 48×100ms + 2×9000ms |
|---|---|
| Average | 458ms — "hum theek hain!" |
| p50 (median) | 100ms |
| p95 | **9000ms** — 2 slow = 4% requests... p95 ke bilkul neeche |
| p99 | 9000ms |

==Do users 9 second wait kar rahe the aur average ne palak nahi jhapki. Isliye har SLA p95/p99 mein likha jaata hai.==

### Percentile LADDER saath padhna

~~~
p50  120ms   — typical experience (median user)
p90  400ms   — 10 mein 1 isse slow
p95  800ms   — 20 mein 1
p99  3.5s    — 100 mein 1 (the tail)
~~~

- Chhote gaps (p50→p99 ~5× ke andar): healthy, uniform performance
- ==Bade gaps: requests ka ek subset alag code path leta hai — GC pauses, lock contention, missing index, cache miss to disk. Tail HI diagnosis hai.==

### Poora report template (seniors jo banate hain)

~~~
PERF REPORT — checkout flow @ 300 concurrent users (1hr)
  Throughput:    412 TPS sustained (target 400 ✓)
  Response p50/p95/p99:  180ms / 640ms / 2.1s
  Error rate:    0.3% (sab 408, retried)
  App servers:   CPU 68%, heap stable
  DB:            92% CPU ⚠, 4 connection waits
  VERDICT: SLA meet, par DB CPU agli deewar
~~~

Har number business sawaal ka jawab: traffic le sakte hain, fast lagta hai, cheezein fail hoti hain, agli deewar kahan hai.

### Woh interview nuance jo point dilata hai

- Test ke percentiles ≠ production ke percentiles: aapka load profile utna hi sahi hai jitna uska data aur pacing
- Percentiles **per endpoint** report karo — mixed batch ka p99 matlab hi nahi
- ==Tail ko server telemetry ke saath same timestamp pe correlate karo — "p99 spike 14:32 pe" + "GC pause 1.8s 14:32 pe" = case closed==

> INTERVIEW: "Average 200ms, p99 8s — stakeholders ko kya bologe?"
> — imaandar translation: "Zyada tar users theek hain, par 100 mein 1 ke
> checkout 8 second ke hain. 10k orders/day = roz 100 naraz customers — tail
> yahan se aata hai." Numbers → business impact → diagnosis.`,
        diagram: `THE LIE OF AVERAGES

48×▁ + 2×█  →  avg ▂  (looks fine!)
                 p95 █  (truth!)

report: p50│p90│p95│p99 per endpoint
        + TPS + error% + CPU/DB
        + correlate tail spikes
          with GC/DB telemetry

SLAs are written in p95/p99 —
learn to read the tail`,
        memoryHook: `Averages lie, percentiles testify: p95 = the experience of your slowest 1-in-20. Report the tail, correlate it with server telemetry.`,
        hint: `Percentiles per endpoint, throughput, error rate, resources — averages are decorations.`,
        tags: `performance, metrics, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What are the main JMeter components? Build a test plan structure.`,
        answer: `The component stack:

~~~
Test Plan
└─ Thread Group           ← the USERS: count, ramp-up, loop, duration
   ├─ Config: HTTP Request Defaults, CSV Data Set Config (parameterize!)
   ├─ Samplers            ← actual requests (HTTP Request, JDBC)
   ├─ Pre-Processors      ← extract/prepare (run before sampler)
   ├─ Assertions          ← "response must contain X" (else it's not a test!)
   ├─ Post-Processors     ← JSON Extractor (chaining: capture token/id)
   └─ Listeners           ← results (View Results Tree = debug,
                            Aggregate Report = numbers)
└─ Timer: Constant Timer  ← think time between requests
~~~

==Thread Group = how many users; Sampler = what they do; Assertion = whether it worked; Listeners = proof. No assertion = the test only proved the server responded, not that it responded RIGHT.==`,
        answerHi: `Component stack:

~~~
Test Plan
└─ Thread Group           ← USERS: count, ramp-up, loop, duration
   ├─ Config: HTTP Request Defaults, CSV Data Set Config (parameterize!)
   ├─ Samplers            ← asli requests (HTTP Request, JDBC)
   ├─ Pre-Processors      ← extract/prepare (sampler se pehle)
   ├─ Assertions          ← "response mein X hona chahiye" (warna test nahi!)
   ├─ Post-Processors     ← JSON Extractor (chaining: token/id capture)
   └─ Listeners           ← results (View Results Tree = debug,
                            Aggregate Report = numbers)
└─ Timer: Constant Timer  ← requests ke beech think time
~~~

==Thread Group = kitne users; Sampler = kya karte hain; Assertion = sahi hua ya nahi; Listeners = saboot. Assertion nahi = test ne sirф server ne response diya sabit kiya, sahi diya nahi.==`,
        explanation: `### The load model lives in the Thread Group

~~~
Thread Group (the crowd you control):
  Number of Threads: 300      ← virtual users
  Ramp-up: 300 seconds        ← 1 user/sec (not a stampede!)
  Duration: 3600 sec          OR Loop Count: forever + duration
~~~

- ==Ramp-up is the most misconfigured field: 300 threads in 1 second isn't a load test, it's a DDoS you built yourself.== Real traffic grows gradually
- Each thread = one independent user looping your samplers

### The components that make it a real test

**1. CSV Data Set Config — parameterization:**

~~~
login.csv:  user1@test.com,pass1
            user2@test.com,pass2
            ...
(sampler references \${username}, \${password})
~~~

300 threads all logging in as the SAME user = cache-distorted fantasy. Real users are different — CSV makes them so.

**2. Timers — think time:**

~~~
Constant Timer: 3000ms     // humans read, click, hesitate
~~~

Without think time, 300 threads machine-gun requests — you're testing a DDoS, not Diwali traffic.

**3. Assertions (the difference between load generation and load TESTING):**

~~~
Response Assertion: contains "order CONFIRMED"
JSON Assertion: $.status == 201
Duration Assertion: < 2000ms
~~~

==A 200-status flood without assertions proves your server can return errors FAST. Assert the business outcome.==

**4. Correlation — the login flow pattern:**

~~~
POST /login  →  JSON Extractor: token = $.accessToken
GET /orders  →  Authorization: Bearer \${token}
~~~

First request's response feeds the next — sessions, tokens, dynamic IDs.

### Run it like a pro (non-GUI!)

~~~
jmeter -n -t checkout.jmx -l results.jtl -e -o report/
# -n non-GUI (GUI is for BUILDING, never LOAD GENERATING)
# -e -o auto-generate the HTML dashboard
~~~

==The #1 JMeter performance sin: generating load from the GUI. GUI itself eats CPU — your numbers become fiction. Also: JMeter on the same machine as the server = measuring your own loopback.==

### Where JMeter stops (know the boundary)

- JMeter measures HTTP-level: it is NOT a real browser — no JS execution, one-thread-per-user model
- For browser-rendering bottlenecks, pair with Playwright/Lighthouse checks
- Massive scale → distributed JMeter (multiple load generators) or k6/Gatling

> INTERVIEW: "How do you know results are valid?" — the checklist: load
> generated from a separate machine, non-GUI mode, assertions on, error rate
> sane, server resources monitored DURING the run. An unmonitored load test
> is just a story with numbers.`,
        explanationHi: `### Load model Thread Group mein rehta hai

~~~
Thread Group (aapki controlled bheed):
  Number of Threads: 300      ← virtual users
  Ramp-up: 300 seconds        ← 1 user/sec (danga nahi!)
  Duration: 3600 sec          YA Loop Count: forever + duration
~~~

- ==Ramp-up sabse zyada galat config: 1 second mein 300 threads load test nahi, aapne khud banaya DDoS hai.== Asli traffic dheere badhti hai
- Har thread = ek independent user aapke samplers loop karta hua

### Wo components jo ise ASLI test banate hain

**1. CSV Data Set Config — parameterization:**

~~~
login.csv:  user1@test.com,pass1
            user2@test.com,pass2
            ...
(sampler \${username}, \${password} use karta hai)
~~~

300 threads sab SAME user = cache-distorted kalpana. Asli users alag hote hain — CSV waisa banata hai.

**2. Timers — think time:**

~~~
Constant Timer: 3000ms     // insaan padhte hain, click karte hain, sochte hain
~~~

Think time ke bina 300 threads machine-gun marti hain — aap DDoS test kar rahe ho, Diwali traffic nahi.

**3. Assertions (load generation aur load TESTING ka fark):**

~~~
Response Assertion: contains "order CONFIRMED"
JSON Assertion: $.status == 201
Duration Assertion: < 2000ms
~~~

==Bina assertion ke 200-status flood sirf yeh sabit karta hai ki server errors FAST de sakta hai. Business outcome assert karo.==

**4. Correlation — login flow pattern:**

~~~
POST /login  →  JSON Extractor: token = $.accessToken
GET /orders  →  Authorization: Bearer \${token}
~~~

Pehli request ka response agli ko khilata hai — sessions, tokens, dynamic IDs.

### Pro ki tarah chalao (non-GUI!)

~~~
jmeter -n -t checkout.jmx -l results.jtl -e -o report/
# -n non-GUI (GUI banane ke liye, load generate karne ke liye KABHI NAHI)
# -e -o HTML dashboard apne aap banta hai
~~~

==JMeter ka #1 performance paap: GUI se load generate karna. GUI khud CPU khata hai — numbers kalpana ban jaate hain. Aur: server ke hi machine pe JMeter = apna loopback napna.==

### JMeter kahan rukta hai (boundary jaano)

- JMeter HTTP-level naptа hai: real browser NAHI — JS execution nahi, one-thread-per-user model
- Browser-rendering bottleneck ke liye Playwright/Lighthouse checks saath lagao
- Bada scale → distributed JMeter (kai load generators) ya k6/Gatling

> INTERVIEW: "Results valid kaise pata?" — checklist: load alag machine se,
> non-GUI mode, assertions on, error rate sane, run ke DURAAN server resources
> monitor. Unmonitored load test bas numbers wali kahani hai.`,
        diagram: `JMETER TEST PLAN = a crowd with rules

Thread Group (300 users, ramp 300s)
 ├ CSV Data Set  → real different users
 ├ Sampler: POST /login
 │   └ JSON Extractor: token
 ├ Sampler: GET /orders (Bearer \${token})
 │   └ Assertion: status=201, <2s
 └ Constant Timer: 3s think time

run: jmeter -n (never GUI for load!)
     + separate machine + monitor server`,
        memoryHook: `Threads are the crowd, samplers the actions, CSV makes them individuals, assertions make it a test, timers make it human, non-GUI makes it true.`,
        hint: `Thread group models users; samplers act; assertions verify; CSV differentiates; timers humanize.`,
        tags: `jmeter, performance, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What are think time and pacing? Why do they decide whether your load test is realistic?`,
        answer: `- **Think time** — pause BETWEEN requests (humans read, hesitate): ~1-5s typically
- **Pacing** — pause between TRANSACTION/iterations (each user does a checkout every, say, 60s — the business rate)

~~~
Thread loop: login → browse → add → pay  (≈ 20s of actions)
  think times: 2-3s between steps
  pacing: transaction target 60s → wait 40s → repeat
~~~

==Without think time: 300 users = machine-gun storm, unrealistically brutal. With pacing: your test generates the SAME orders/minute the business forecasts — apples-to-apples with reality.==`,
        answerHi: `- **Think time** — requests ke BEECH pause (insaan padhta hai, sochta hai): aksar ~1-5s
- **Pacing** — TRANSACTION/iterations ke beech pause (har user har, maano, 60s mein ek checkout kare — business rate)

~~~
Thread loop: login → browse → add → pay  (≈ 20s ke actions)
  think times: steps ke beech 2-3s
  pacing: transaction target 60s → 40s wait → repeat
~~~

==Think time ke bina: 300 users = machine-gun toofan, unrealistically brutal. Pacing ke saath: aapka test wahi orders/minute banata hai jo business forecast karta hai — reality ke saath apples-to-apples.==`,
        explanation: `### The math that shows why this matters

Business forecast: "Diwali peak = 5,000 orders/hour" ≈ **1.4 orders/second**.

~~~
WITHOUT pacing: 300 threads × loop (20s, no pauses)
  → 15 orders/sec = 54,000/hr = 10× reality
  → you load-tested a stampede, not Diwali

WITH pacing: target 1.4 orders/sec total
  → ~30 threads, each paced to checkout every ~21s
  → exact business load, meaningful results
~~~

==Pacing converts "how many users" into "what RATE of business transactions" — the only unit the business actually cares about.==

### How to implement in JMeter

~~~
Think time:
  Constant Timer 3000ms          (or better: Uniform Random 2-5s —
                                  humans aren't metronomes)

Pacing (the classic pattern):
  Flow Control Action / Constant Throughput Timer
  = "X samples per minute per thread"

  Target 5,000 orders/hr ≈ 83/min ≈ Flow Control: 84 samples/min
~~~

- Randomize think times (Gaussian/Uniform) — ==metronome users create artificial synchronization waves (thundering herd) that real traffic doesn't have==
- Iterations often end with a "wait" sampler to burn the remaining pacing time

### The realism checklist (say it in this order)

1. **Transaction rate from business** (orders/hr, searches/min) — pacing
2. **User behavior mixture** — 70% browse, 20% search, 8% cart, 2% buy (not everyone checks out!) — multiple thread groups with proportions
3. **Think times randomized**, matching observed user behavior (analytics!)
4. **Data variety** — CSV users, different products (else caches fake your speed)

===A load test is a simulation of people. The closer the crowd's behavior to analytics, the more your numbers mean.===

> INTERVIEW: "Your load test passed but production died at the same traffic —
> what went wrong?" — classic: pacing/think times made test traffic gentler
> (or data uniform so caches absorbed it), or the mixture missed the write-heavy
> paths. The follow-up: calibrate the model from production analytics before
> rerunning.`,
        explanationHi: `### Woh math jo dikhata hai yeh kyun matter karta hai

Business forecast: "Diwali peak = 5,000 orders/hour" ≈ **1.4 orders/second**.

~~~
Pacing KE BINA: 300 threads × loop (20s, bina pause)
  → 15 orders/sec = 54,000/hr = reality se 10×
  → aapne Diwali nahi, danga test kiya

Pacing KE SAATH: total target 1.4 orders/sec
  → ~30 threads, har ek ~21s pe checkout paced
  → exact business load, matlab ke results
~~~

==Pacing "kitne users" ko "business transactions ki RATE" mein badalta hai — business ki asli unit yahi hai.==

### JMeter mein kaise implement karein

~~~
Think time:
  Constant Timer 3000ms          (ya better: Uniform Random 2-5s —
                                  insaan metronome nahi hote)

Pacing (classic pattern):
  Flow Control Action / Constant Throughput Timer
  = "per thread per minute X samples"

  Target 5,000 orders/hr ≈ 83/min ≈ Flow Control: 84 samples/min
~~~

- Think times randomize karo (Gaussian/Uniform) — ==metronome users artificial synchronization waves banate hain (thundering herd) jo real traffic mein nahi hoti==
- Iterations aksar "wait" sampler pe khatam hoti hain bacha hua pacing time jalaane ke liye

### Realism checklist (isi order mein bolo)

1. **Business se transaction rate** (orders/hr, searches/min) — pacing
2. **User behavior mixture** — 70% browse, 20% search, 8% cart, 2% buy (sab checkout nahi karte!) — proportions wale kai thread groups
3. **Think times randomized**, dekhe gaye user behavior se match (analytics!)
4. **Data variety** — CSV users, alag products (warna caches speed jhooth bolte hain)

===Load test logon ka simulation hai. Bheed ka behavior jitna analytics ke kareeb, aapke numbers utne matlab ke.===

> INTERVIEW: "Load test pass hui par utne hi traffic pe production mar gayi —
> kya galat hua?" — classic: pacing/think times ne test traffic naram banaya
> (ya data uniform tha to caches sab nigal gaye), ya mixture se write-heavy
> paths miss ho gaye. Follow-up: production analytics se model calibrate karke
> rerun.`,
        diagram: `THINK TIME vs PACING

click──2s──click──3s──click     think = human pauses
└──────── 60s ────────┘└─wait─┘ pacing = business rate

300 users, no pauses = 10× forecast = fake
paced threads = 1.4 orders/sec = Diwali, simulated

realism = rate(pacing) + mixture + random think
          + varied data — from ANALYTICS`,
        memoryHook: `Think time humanizes, pacing business-izes. Model the rate the business forecasts, not the stampede your threads can produce.`,
        hint: `Think time between clicks; pacing between transactions — matching real user rates.`,
        tags: `jmeter, performance, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `How do you find a performance BOTTLENECK? Give your debugging methodology.`,
        answer: `The funnel, top-down:

1. **Reproduce with monitoring ON** — app + DB + infra dashboards during the run
2. **Where does time go?** — p99 by endpoint: which ONE flow is slow?
3. **Which tier?** — the golden pattern:
   - App CPU pegged → app-layer (GC? inefficient loop?)
   - **DB CPU pegged / slow queries** → 60% of bottlenecks live here (missing index, N+1)
   - Neither high but latency high → **waiting**: connection pool exhausted, lock contention, external API
4. **Fix → re-run → compare** (never trust a single run)

==The pattern that finds most: low app CPU + low DB CPU + high latency = threads WAITING on something (pool, lock, or a slow third party). Utilization shows WORK; latency shows PAIN.==`,
        answerHi: `Funnel, upar se neeche:

1. **Monitoring ON karke reproduce** — run ke dauran app + DB + infra dashboards
2. **Time kahan jaata hai?** — endpoint-wise p99: kaunsa EK flow slow hai?
3. **Kaunsa tier?** — golden pattern:
   - App CPU pegged → app-layer (GC? kharab loop?)
   - **DB CPU pegged / slow queries** — 60% bottlenecks yahin rehte hain (missing index, N+1)
   - Dono low par latency high → **waiting**: connection pool khatam, lock contention, external API
4. **Fix → re-run → compare** (ek run pe bharosa kabhi nahi)

==Sabse zyada dhoondhne wala pattern: app CPU low + DB CPU low + latency high = threads KISI pe wait kar rahe (pool, lock, ya slow third party). Utilization KAAM dikhata hai; latency DARD dikhata hai.==`,
        explanation: `### The diagnostic table (memorize this shape)

| Symptom | Likely layer | First check |
|---|---|---|
| App CPU 90%+, latency up | app tier | GC logs (pauses?), hot loops, thread dump |
| DB CPU 90%+ | database | ==slow query log==, EXPLAIN the top offenders |
| CPU low everywhere, latency high | WAITING | connection pool stats, thread dumps (BLOCKED?), external calls |
| Latency fine, errors rising | overload edge | queue depths, timeouts, circuit breakers |
| Only p99 bad, p50 fine | tail-only issue | GC pauses, lock contention, cache-miss path |

### The thread dump trick (app-layer "waiting" proof)

~~~
jstack <pid>   → sample twice, 5s apart
  150 of 200 threads in WAITING on connectionPool.getConnection()
  → THERE is your bottleneck: pool too small / queries too slow
~~~

==A thread dump showing 150 threads waiting on the same lock/pool is a smoking gun — no guesswork survives that.==

### The DB drill (where 60% of answers live)

~~~
-- what's actually slow right now?
SELECT query, avg_time, calls
FROM pg_stat_statements        -- or slow query log
ORDER BY total_time DESC LIMIT 10;

-- then EXPLAIN the winner:
EXPLAIN ANALYZE SELECT ... ;
-- Seq Scan on orders  (rows=8,000,000)  ← WHERE IS YOUR INDEX
~~~

Classic catch: an endpoint doing **N+1 queries** (ORM loop) — 1 API call = 201 DB queries. Latency fine at 1 user, catastrophic at 100. Fix: batch/join.

### Re-run discipline (the scientist part)

- Baseline BEFORE the fix; same load AFTER — one variable changed
- ==Run the load test 2-3 times — first runs warm caches and JIT; "it got faster on run 3" is physics, not your fix==
- Report the comparison as before/after table at the same load level

### When it's NOT your app (the mature realization)

External API in the critical path (payment gateway averaging 2.5s)? ==Your p95 is THEIR p95 — no code fix helps. Options: timeout+circuit breaker, async flow, cache their responses, or negotiate SLA.== Knowing when the bottleneck is a vendor is a senior skill.

> INTERVIEW: "Checkout p95 is 4s — where do you start?" — the funnel answer:
> per-endpoint breakdown first (is it ONE endpoint?), then CPU triage (app?
> DB?), then thread dump for waits, then EXPLAIN for queries. Diagnosis is a
> funnel, not a hunch.`,
        explanationHi: `### Diagnostic table (yeh shape yaad karo)

| Symptom | Sambhav layer | Pehla check |
|---|---|---|
| App CPU 90%+, latency up | app tier | GC logs (pauses?), hot loops, thread dump |
| DB CPU 90%+ | database | ==slow query log==, top offenders EXPLAIN |
| Har jagah CPU low, latency high | WAITING | connection pool stats, thread dumps (BLOCKED?), external calls |
| Latency theek, errors badh rahe | overload kinara | queue depths, timeouts, circuit breakers |
| Sirf p99 kharab, p50 theek | tail-only issue | GC pauses, lock contention, cache-miss path |

### Thread dump trick (app-layer "waiting" ka saboot)

~~~
jstack <pid>   → 5s ke gap pe do baar sample
  200 mein se 150 threads WAITING on connectionPool.getConnection()
  → BOTTLENECK wahi hai: pool chhota / queries slow
~~~

==Same lock/pool pe 150 threads wait karte hue thread dump = smoking gun — guesswork uske baad zinda nahi rehta.==

### DB drill (60% jawab yahan rehte hain)

~~~
-- abhi actually kya slow hai?
SELECT query, avg_time, calls
FROM pg_stat_statements        -- ya slow query log
ORDER BY total_time DESC LIMIT 10;

-- phir jeetne wale ko EXPLAIN:
EXPLAIN ANALYZE SELECT ... ;
-- Seq Scan on orders  (rows=8,000,000)  ← TUMHARA INDEX KAHAN HAI
~~~

Classic catch: endpoint jo **N+1 queries** kar raha hai (ORM loop) — 1 API call = 201 DB queries. 1 user pe latency theek, 100 pe katastrofik. Fix: batch/join.

### Re-run discipline (scientist wala hissa)

- Fix se PEHLE baseline; fix ke BAAD same load — ek variable badla
- ==Load test 2-3 baar chalao — pehli runs caches aur JIT garam karti hain; "run 3 pe fast hua" physics hai, aapka fix nahi==
- Comparison before/after table ki tarah same load level pe report karo

### Jab aapki app NAHI hai (paki realization)

Critical path mein external API (payment gateway average 2.5s)? ==Aapka p95 UNKA p95 hai — code fix madad nahi karega. Options: timeout+circuit breaker, async flow, unke responses cache, ya SLA negotiate.== Vendor ka bottleneck pehchanna senior skill hai.

> INTERVIEW: "Checkout p95 4s — kahan se shuru?" — funnel jawab:
> pehle per-endpoint breakdown (EK endpoint hai?), phir CPU triage (app?
> DB?), phir waits ke liye thread dump, phir queries ke liye EXPLAIN.
> Diagnosis funnel hai, hunch nahi.`,
        diagram: `BOTTLENECK FUNNEL

latency ↑ ──► which ENDPOINT?
                │
        ┌───────┼────────┐
     app CPU  DB CPU   both LOW?
        │        │        │
      GC/loops EXPLAIN   WAITING (smoking gun:
      thread   slow log  150 threads on one pool)
      dump     +index
                │
        fix ──► rerun ×3 ──► before/after table

utilization = work; latency = pain`,
        memoryHook: `Endpoint → tier → wait. CPU shows work, latency shows pain, thread dumps find who's waiting, EXPLAIN finds who's scanning.`,
        hint: `Isolate the endpoint, then the tier: app CPU, DB CPU, or threads waiting.`,
        tags: `performance, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `Your API must handle 10× traffic next quarter. How do you build confidence with performance testing? (scenario question)`,
        answer: `The 6-step plan:

1. **Define targets from business** — current peak (analytics) × 10 = concrete numbers: X TPS, p95 < 800ms, error < 1%
2. **Baseline today** — load test CURRENT traffic: know your headroom
3. **Step-load to find the wall** — 1×→3×→5×... where does p95 cross SLA / errors spike?
4. **Fix the first bottleneck** (usually DB index / pool size), re-run
5. **Soak at ~70% of target** — 12+ hrs: leaks before launch day
6. **Spike rehearsal** — the flash-sale moment: sudden 5× jump

==Deliverable: a capacity table — "current wall = 3×; bottleneck = DB CPU; fix scheduled; re-test 8× confirmed green." Numbers, dates, owners.==`,
        answerHi: `6-step plan:

1. **Business se targets define karo** — current peak (analytics) × 10 = concrete numbers: X TPS, p95 < 800ms, error < 1%
2. **Aaj ka baseline** — CURRENT traffic ka load test: headroom pata karo
3. **Step-load se deewar dhoondo** — 1×→3×→5×... p95 SLA kahan cross karta hai / errors kahan spike?
4. **Pehla bottleneck fix karo** (aksar DB index / pool size), re-run
5. **~70% target pe soak** — 12+ ghante: launch se pehle leaks
6. **Spike rehearsal** — flash-sale moment: achanak 5× jump

==Deliverable: capacity table — "abhi ki deewar = 3×; bottleneck = DB CPU; fix scheduled; re-test 8× green confirm." Numbers, dates, owners.==`,
        explanation: `### Why this question is the real 3-yr interview

It's not "do you know JMeter" — it's "can you turn a business fear into an engineering plan." Every step converts anxiety into evidence.

### Step 1: numbers BEFORE tools (the part that separates seniors)

~~~
Business says: "10× next quarter"
Analytics: current peak = 340 orders/min, 1,200 concurrent users
  → targets: 3,400 orders/min @ p95 < 800ms, errors < 1%
  → plus read-heavy paths: search ~8× writes (browsed per order)
~~~

==A targetless performance test is tourism. Get the rates, ratios and SLAs in writing first — from analytics, not vibes.==

### Steps 2-3: baseline + finding the wall

~~~
Run 1: 1×  current peak   → p95 210ms   (healthy baseline)
Run 2: 2×                → p95 380ms   (linear — fine)
Run 3: 3×                → p95 1.9s ⚠  errors 0.4%
        ↑ the wall is at ~3×, DB CPU 94%
~~~

The knee in the curve IS your current capacity. Everything before it is headroom.

### Steps 4-5: fix, verify, endure

- Fix #1 (typically): missing index on hot query / pool 20→100 / N+1 in the search service
- Re-run the step ladder: wall moves 3× → 8×?
- ==Soak at 7× for 12 hours: memory flat? connections stable? GC pauses sane? A leak at 10× traffic = launch-day incident, found today instead==

### Step 6: spike + failure-mode rehearsal

- Flash-sale spike: 1× → 6× in 30 seconds. Watch: does latency RECOVER after the surge, or stay degraded?
- Kill a node mid-test (chaos-lite): does the system degrade gracefully?

### The capacity table (the actual deliverable)

| Load level | p95 | Errors | State |
|---|---|---|---|
| 1× | 210ms | 0% | ✓ baseline |
| 3× | 1.9s ⚠ | 0.4% | ✗ first wall (DB CPU) |
| 5× (post-fix) | 640ms | 0.1% | ✓ |
| 8× (post-fix) | 780ms | 0.2% | ✓ near SLA edge |
| 10× | — | — | **capacity decision: scale-out needed** |

==Honest ending: maybe you CAN'T cheaply reach 10× vertical — the test may prove horizontal scaling (2 app nodes + read replica) is the answer. The table makes that conversation factual, not political.==

> INTERVIEW: "We have 2 weeks, not a quarter" — prioritize: targets (day 1),
> baseline + wall (week 1), the ONE biggest fix (week 2), soak+spike the night
> before launch. Ship with a monitoring dashboard and a rollback plan.
> Performance testing under deadline = risk triage, not perfection.`,
        explanationHi: `### Yeh sawaal asli 3-yr interview kyun hai

Yeh "JMeter aata hai" nahi — "business ke darr ko engineering plan mein badal sakte ho?" har step anxiety ko evidence mein badalta hai.

### Step 1: tools se PEHLE numbers (jo senior ko alag karta hai)

~~~
Business bole: "agle quarter 10×"
Analytics: current peak = 340 orders/min, 1,200 concurrent users
  → targets: 3,400 orders/min @ p95 < 800ms, errors < 1%
  → plus read-heavy paths: search ~8× writes (per order browse)
~~~

==Bina target ke performance test tourism hai. Rates, ratios aur SLAs pehle likhit lo — analytics se, andhvishwas se nahi.==

### Steps 2-3: baseline + deewar dhoondna

~~~
Run 1: 1×  current peak   → p95 210ms   (healthy baseline)
Run 2: 2×                → p95 380ms   (linear — theek)
Run 3: 3×                → p95 1.9s ⚠  errors 0.4%
        ↑ deewar ~3× par, DB CPU 94%
~~~

Curve ka ghutna HI aapki current capacity hai. Usse pehle sab headroom.

### Steps 4-5: fix, verify, endure

- Fix #1 (typical): hot query pe missing index / pool 20→100 / search service ka N+1
- Step ladder re-run: deewar 3× → 8×?
- ==7× pe 12 ghante soak: memory flat? connections stable? GC pauses sane? 10× pe leak = launch-day incident, aaj pakda==

### Step 6: spike + failure-mode rehearsal

- Flash-sale spike: 30 second mein 1× → 6×. Dekho: surge ke BAAD latency recover hoti hai ya degraded rehti hai?
- Test ke beech ek node marо (chaos-lite): system pyaar se degrade hoti hai?

### Capacity table (asli deliverable)

| Load level | p95 | Errors | State |
|---|---|---|---|
| 1× | 210ms | 0% | ✓ baseline |
| 3× | 1.9s ⚠ | 0.4% | ✗ pehli deewar (DB CPU) |
| 5× (fix ke baad) | 640ms | 0.1% | ✓ |
| 8× (fix ke baad) | 780ms | 0.2% | ✓ SLA kinare |
| 10× | — | — | **capacity decision: scale-out chahiye** |

==Imaandar ending: shayad 10× vertical SASTA nahi milega — test yeh bhi sabit kar sakta hai ki horizontal scaling (2 app nodes + read replica) jawab hai. Table us baat ko factual banata hai, political nahi.==

> INTERVIEW: "Quarter nahi, 2 hafte hain" — prioritize: targets (din 1),
> baseline + deewar (hafta 1), sabse BADA ek fix (hafta 2), launch se pehli
> raat soak+spike. Monitoring dashboard aur rollback plan ke saath ship.
> Deadline ke neeche performance testing = risk triage, perfection nahi.`,
        diagram: `10× CONFIDENCE PLAN

targets ──► baseline ──► step-load wall
  (analytics ×10)   (find the knee)
        │
        ▼
   fix #1 ──► re-ladder (wall 3× → 8×)
        │
        ▼
   soak 12h @7x ──► spike rehearsal
        │
        ▼
CAPACITY TABLE + monitoring + rollback
= business fear → engineering facts`,
        memoryHook: `Targets from analytics, baseline, find the wall, fix, soak, spike — deliver a capacity table with owners and dates.`,
        hint: `Business targets → baseline → find the wall → fix → soak → spike → capacity table.`,
        tags: `performance, scenario, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `Cheat sheet: JMeter vs k6 vs Gatling vs LoadRunner — which tool when?`,
        answer: `| Tool | Language/Style | Sweet spot | Watch out |
|---|---|---|---|
| **JMeter** | GUI + XML, threads | free, ubiquitous, protocol breadth (HTTP/JDBC/JMS), team standard | GUI load-gen sin, thread-memory heavy at scale |
| **k6** | JavaScript, code-first | dev-friendly, CI-native, low resource per VU | protocol scope smaller, no GUI |
| **Gatling** | Scala DSL, code-first | beautiful reports, high VUs per machine | Scala learning curve |
| **LoadRunner** | enterprise | protocols (Citrix/SAP/mainframe), vendor support | very expensive license |

==Interview short: JMeter = default team answer; k6 = CI/dev culture; Gatling = scale+reports; LoadRunner = enterprise legacy protocols.== The tool matters less than pacing, assertions and monitored runs.`,
        answerHi: `| Tool | Language/Style | Sweet spot | Sambhal ke |
|---|---|---|---|
| **JMeter** | GUI + XML, threads | free, har jagah, protocol breadth (HTTP/JDBC/JMS), team standard | GUI load-gen paap, scale pe thread-memory bhaari |
| **k6** | JavaScript, code-first | dev-friendly, CI-native, per-VU resource kam | protocol scope chhota, GUI nahi |
| **Gatling** | Scala DSL, code-first | shaandar reports, per machine zyada VUs | Scala seekhne ka dhaala |
| **LoadRunner** | enterprise | protocols (Citrix/SAP/mainframe), vendor support | license bahut mehenga |

==Interview short: JMeter = default team jawab; k6 = CI/dev culture; Gatling = scale+reports; LoadRunner = enterprise legacy protocols.== Tool se kam, pacing/assertions/monitored runs se zyada mayne.==`,
        explanation: `### How each one thinks (the architecture difference)

- **JMeter** — one thread = one user (thread-per-user). Simple mental model; 5,000 threads = 5,000 stacks of memory. Scale needs many load generators
- **k6 / Gatling** — async/event-loop: one OS thread runs THOUSANDS of virtual users. ==A laptop simulates what needs a JMeter cluster==
- **LoadRunner** — the OG enterprise tool: any protocol ever invented, certified support, price to match

### The decision, in interview-friendly sentences

~~~
"Our team: JMeter — analysts and QA all know the GUI, protocol support
covers our DB and JMS needs, and it's free. We run non-GUI in CI.

If we were 8 devs and no manual testers? k6 — perf tests as code,
in the same repo, in the same review flow.

If we needed 100k concurrent on-prem with fancy dashboards? Gatling.

If we had to test a SAP GUI + mainframe flow? LoadRunner, because
literally nothing else speaks those protocols."
~~~

===Saying "the team and the problem decide the tool" beats reciting feature lists — that judgment IS the senior answer.===

### The k6 taste (worth 5 lines of knowledge)

~~~
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '2m', target: 100 },   // ramp up
    { duration: '5m', target: 100 },   // hold
    { duration: '1m', target: 0 },     // ramp down
  ],
};

export default function () {
  const res = http.get('https://staging.app/api/products');
  check(res, { 'status 200': r => r.status === 200,
               'fast':     r => r.timings.duration < 500 });
  sleep(2);                             // think time
}
~~~

Code-as-load-test, thresholds as CI gates (~--quiet && exit code non-zero on failure~) — ==k6 failing the pipeline on a p95 breach is where modern shops live.==

### What actually decides success (any tool)

1. Pacing/think time from analytics
2. Assertions on business outcomes
3. Load from separate machine(s)
4. Server monitoring during the run
5. Baseline + repeat runs

> INTERVIEW: "You've only used JMeter — will that be a problem?" — honest
> answer: "The concepts transfer completely — load models, percentiles,
> correlation. Give me a day with k6's docs and I'm productive; the hard part
> (realistic scenarios + diagnosis) is tool-independent." Confidence backed
> by transferable fundamentals.`,
        explanationHi: `### Har ek kaise sochta hai (architecture ka fark)

- **JMeter** — ek thread = ek user (thread-per-user). Simple model; 5,000 threads = 5,000 memory stacks. Scale ke liye kai load generators
- **k6 / Gatling** — async/event-loop: ek OS thread HAZAARON virtual users chalata hai. ==Laptop wahi simulate karta hai jiske liye JMeter cluster chahiye==
- **LoadRunner** — OG enterprise tool: duniya ka har protocol, certified support, usi ke barabar price

### Decision, interview-friendly lines mein

~~~
"Hamari team: JMeter — analyst aur sab QA GUI jaante hain, protocol support
DB aur JMS cover karta hai, aur free hai. CI mein non-GUI chalate hain.

Agar hum 8 devs hon aur koi manual tester nahi? k6 — perf tests as code,
usi repo mein, usi review flow mein.

100k concurrent on-prem fancy dashboards ke saath chahiye? Gatling.

SAP GUI + mainframe flow test karna ho? LoadRunner, kyunki wahi
protocols bolta hai."
~~~

==="Team aur problem tool decide karte hain" — feature list ratne se behtar; woh judgment HI senior jawab hai.===

### k6 ka taste (5 line ki knowledge)

~~~
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '2m', target: 100 },   // ramp up
    { duration: '5m', target: 100 },   // hold
    { duration: '1m', target: 0 },     // ramp down
  ],
};

export default function () {
  const res = http.get('https://staging.app/api/products');
  check(res, { 'status 200': r => r.status === 200,
               'fast':     r => r.timings.duration < 500 });
  sleep(2);                             // think time
}
~~~

Code-as-load-test, thresholds CI gates (~p95 breach pe pipeline fail~) — ==modern shops yahin rehte hain.==

===Safalta (kisi bhi tool pe) kya decide karti hai

1. Analytics se pacing/think time
2. Business outcomes pe assertions
3. Alag machine se load
4. Run ke dauraan server monitoring
5. Baseline + repeat runs

> INTERVIEW: "Sirf JMeter use kiya — problem hogi?" — imaandar
> jawab: "Concepts poore transfer hote hain — load models, percentiles,
> correlation. Din bhar k6 docs ke saath productive ho jaunga; mushkil hissa
> (realistic scenarios + diagnosis) tool-independent hai." Transferable
> fundamentals pe tika bharosa.`,
        diagram: `TOOL PICKER

team of mixed QA+analysts ──► JMeter (GUI, standard)
dev-heavy, CI culture ─────► k6 (JS, code-first)
huge VUs + pretty reports ─► Gatling (Scala)
SAP/Citrix/mainframe ─────► LoadRunner ($$$)

all four still need:
pacing + assertions + separate
loadgen + monitoring + baselines
(the tool is 20% of the result)`,
        memoryHook: `JMeter = team standard, k6 = code-first CI, Gatling = scale with reports, LoadRunner = enterprise protocols. Fundamentals transfer.`,
        hint: `Team composition, CI culture, scale and protocols decide the tool.`,
        tags: `performance, tools, cheat-sheet`,
        difficulty: `EASY`,
      },
    ],
  },
]
