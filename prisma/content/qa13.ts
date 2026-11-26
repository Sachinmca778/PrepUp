import type { SeedQuestion } from './types'

// Extra questions for topics 37, 38 & 39 — keyed by exact topic name.
export const qa13: Record<string, SeedQuestion[]> = {
  '37. QA: CI/CD, Git & Jenkins': [
    {
      question: `Which branching strategy does your team use — GitFlow, GitHub Flow or trunk-based? Compare them.`,
      answer: `- **GitFlow** — main + develop + feature + release + hotfix branches. Heavy, for versioned releases
- **GitHub Flow** — main + short feature branches + PR. Simple, deploy anytime
- **Trunk-based** — everyone commits to main tiny changes behind feature flags. The CD elite move

| | GitFlow | GitHub Flow | Trunk |
|---|---|---|---|
| Release speed | slow | fast | fastest |
| Branch life | days-weeks | hours-days | minutes |

==For QA automation repos, GitHub Flow is almost always enough.== Branch strategy = release speed.`,
      answerHi: `- **GitFlow** — main + develop + feature + release + hotfix branches. Bhaari, versioned releases ke liye
- **GitHub Flow** — main + chhote feature branches + PR. Saada, kabhi bhi deploy
- **Trunk-based** — sab log main pe chhote-chhote commits, feature flags ke peeche. CD elite ka raasta

| | GitFlow | GitHub Flow | Trunk |
|---|---|---|---|
| Release speed | dheemi | tez | sabse tez |
| Branch ki umar | din-hafte | ghante-din | minute |

==QA automation repo ke liye GitHub Flow lagbhag hamesha kaafi hai.== Branch strategy = release speed.`,
      explanation: `### The highway analogy

- **GitFlow** = city with ring roads, flyovers, service lanes (5+ branch types) — organized, but every trip needs merges at three tolls
- **GitHub Flow** = one main road with short driveways (branches) merging back quickly
- **Trunk-based** = everyone drives on the main road; cautious drivers (unfinished features) put a cover on their cargo (feature flags) instead of taking a side road

### Side by side

| | GitFlow | GitHub Flow | Trunk-based |
|---|---|---|---|
| Branches | main, develop, feature, release, hotfix | main + feature | main (mostly) |
| Merges per feature | 2+ (feature→develop, develop→release→main) | 1 (PR to main) | ~0 (direct, small) |
| Best for | versioned on-prem software, mobile apps | SaaS web apps, automation repos | elite CD orgs, big teams |
| QA angle | test release branches | test PRs + main | test flags, canary |

### Why QA automation repos prefer GitHub Flow

- Automation code is internal tooling — no release train, no hotfix drama
- Every PR runs the smoke suite in CI; ~main~ must stay green because nightly regression runs FROM main
- ==A red main = blocked nightly for everyone== — so PR checks gate every merge

### The one rule that survives every strategy

**Short-lived branches.** The longer a branch lives:

- the bigger the merge conflict
- the staler your tests against it
- the more "worked on my branch" bugs

> INTERVIEW: "When would you actually pick GitFlow?" — versioned on-prem
> software with long support of old versions (banks, hospital systems), mobile
> apps needing store review. Saying "it depends on the release model" beats
> reciting one favorite.`,
      explanationHi: `### Highway wali analogy

- **GitFlow** = aisa sheher jisme ring road, flyover, service lane (5+ branch types) — organized, par har trip pe teen toll pe merge
- **GitHub Flow** = ek main road, chhote driveways (branches) jaldi wapas judte hain
- **Trunk-based** = sab main road pe chalte hain; ehtiyat wale (adhoore features) apne saamaan pe cover daal dete hain (feature flags), side road nahi lete

### Side by side

| | GitFlow | GitHub Flow | Trunk-based |
|---|---|---|---|
| Branches | main, develop, feature, release, hotfix | main + feature | main (zyadatar) |
| Feature pe merges | 2+ (feature→develop, develop→release→main) | 1 (PR se main) | ~0 (seedha, chhota) |
| Best for | versioned on-prem software, mobile apps | SaaS web apps, automation repos | elite CD orgs, badi teams |
| QA angle | release branches test karo | PR + main test karo | flags, canary test karo |

### QA automation repo ko GitHub Flow kyun pasand

- Automation code internal tooling hai — release train nahi, hotfix drama nahi
- Har PR CI mein smoke suite chalata hai; ~main~ green rehna zaroori kyunki nightly regression MAIN se hi chalti hai
- ==Laal main = sabki nightly block== — isliye har merge pe PR checks ka gate

### Wo ek rule jo har strategy mein chalta hai

**Chhoti umar wali branches.** Branch jitni lamgi jiyegi:

- utna bada merge conflict
- utne purane (stale) tests uske against
- utne zyada "mere branch pe chala tha" bugs

> INTERVIEW: "GitFlow kab chunoge asal mein?" — versioned on-prem software jisme
> purane versions ka lamba support (banks, hospital systems), store review wali
> mobile apps. "Release model pe depend karta hai" kehna kisi ek favourite ki
> ratna se behtar hai.`,
      diagram: `GitHub Flow (the QA-repo default)

 main ──●────●────●────●────●──>  (always green, nightly runs here)
          \    /\        /
           \  /  \      /
   feature  ●──    ●───   (short branches, PR + CI checks,
                            squash-merge back)

GitFlow (heavy, versioned releases)

 main ──●─────────●──────────●──>  (tags v1.0, v1.1...)
          \       /\         /
    develop ●──●──●  release ●
            /\                   hotfix ──●──> main
     feature  ●`,
      memoryHook: `Heavy branches, slow releases. Short branches, green main.`,
      hint: `Why must main stay green in a QA automation repo even more strictly than in app code?`,
      tags: `git, branching, frequently-asked`,
      difficulty: `MEDIUM`,
    },
    {
      question: `How do you use git bisect and git cherry-pick? Give practical QA scenarios for each.`,
      answer: `- **bisect** — binary search over commits: mark a known-good and known-bad commit, Git checks out the middle, you test, ~git bisect good/bad~ — ~log2(n)~ steps find the culprit. Automate with ~git bisect run mvn test~
- **cherry-pick** — copy ONE commit onto another branch (hotfix from feature → release branch)

==bisect + your failing test = a bug-finding machine: 1,000 commits, ~10 steps.==`,
      answerHi: `- **bisect** — commits pe binary search: ek known-good aur ek known-bad commit mark karo, Git beech wala checkout karta hai, aap test karo, ~git bisect good/bad~ — ~log2(n)~ step mein culprit. ~git bisect run mvn test~ se automate
- **cherry-pick** — EK commit doosri branch pe copy (feature → release branch hotfix)

==bisect + aapka fail hone wala test = bug-dhoondhne ki machine: 1,000 commits, ~10 step.==`,
      explanation: `### The dictionary analogy

You know a word existed on page 100 and is missing on page 900. You do not read pages 101-899 — you open the middle, check, halve, repeat. Ten peeks find the page where it vanished. That is bisect; commits are pages, your test is "does the word exist?".

### bisect, step by step

~~~
git bisect start
git bisect bad HEAD                  # nightly suite fails here
git bisect good v1.4.0               # this tag was green
# git checks out the middle commit
mvn test -Dsuite=smoke               # or npm test / one spec
git bisect good                      # or: git bisect bad
# repeat ~log2(n) times...
# Git prints: "abc123 is the first bad commit"
git bisect reset                     # back to normal
~~~

For 1,000 commits that is ~**10** test runs instead of 1,000.

### The automation flex: bisect run

~~~
git bisect start HEAD v1.4.0
git bisect run mvn test -Dtest=CheckoutTest
# exit 0 = good, non-zero = bad — Git drives itself to the culprit
~~~

Your test script IS the oracle. ==This is the strongest argument for keeping one focused failing test per bug: bisect becomes fully automatic.==

### cherry-pick — the surgical copy

~~~
# bugfix committed on feature branch, needed in release NOW
git checkout release-2.4
git cherry-pick abc123              # copies just that one commit
# push release-2.4 after CI passes
~~~

| Scenario | Tool |
|---|---|
| "Nightly was green Tuesday, red today, 300 commits" | bisect |
| "Hotfix must ship in release branch without the rest of develop" | cherry-pick |
| "Which commit doubled the suite runtime?" | bisect (time as the signal) |

> WARNING: cherry-pick creates a **copy** with a new hash — the original commit
> still lands later via its branch. Expect the conflict to appear twice, and
> never cherry-pick a long chain; merge the branch instead.`,
      explanationHi: `### Dictionary wali analogy

Pata hai word page 100 pe tha aur page 900 pe gayab hai. Page 101-899 nahi padhte — beech kholo, check karo, aadha karo, repeat. Das jhaanki se woh page mil jaata hai jahan word gaya. Yahi bisect hai; commits wahi pages, aapka test "word hai?" wala sawaal.

### bisect, step by step

~~~
git bisect start
git bisect bad HEAD                  # nightly yahan fail hai
git bisect good v1.4.0               # yeh tag green tha
# git beech ka commit checkout karta hai
mvn test -Dsuite=smoke               # ya npm test / ek spec
git bisect good                      # ya: git bisect bad
# ~log2(n) baar repeat...
# Git bolta hai: "abc123 is the first bad commit"
git bisect reset                     # wapas normal
~~~

1,000 commits ke liye ~**10** test runs, 1,000 nahi.

### Automation ka flex: bisect run

~~~
git bisect start HEAD v1.4.0
git bisect run mvn test -Dtest=CheckoutTest
# exit 0 = good, non-zero = bad — Git khud culprit tak chala jaata hai
~~~

Aapka test script hi oracle hai. ==Har bug ka ek focused failing test rakhne ka sabse mazboot argument yahi hai: bisect poora automatic ho jaata hai.==

### cherry-pick — surgery wali copy

~~~
# bugfix feature branch pe commit hua, release mein ABHI chahiye
git checkout release-2.4
git cherry-pick abc123              # sirf woh ek commit copy
# CI pass hone ke baad release-2.4 push
~~~

| Scenario | Tool |
|---|---|
| "Nightly Tuesday green, aaj red, 300 commits" | bisect |
| "Hotfix release branch mein chahiye, develop ka baaki nahi" | cherry-pick |
| "Kis commit ne suite ka time double kiya?" | bisect (signal = time) |

> WARNING: cherry-pick **copy** banata hai naye hash ke saath — original commit
> apni branch se baad mein phir aayega. Conflict do baar aayega, aur lambi
> chain kabhi cherry-pick mat karo; branch merge karo.`,
      diagram: `bisect: 1000 commits, ~10 steps

 c1 .............. c500 .............. c1000
 good                              bad
         |<-- check middle -->|
              c500: test -> bad
         |<---  --->|             (halve left half)
              c250: test -> good
                    |<--->|       (halve right of 250)
              c375: test -> bad ... until ONE commit remains
                                            |
                          "first bad commit: c313"

cherry-pick: one commit, transplanted

 feature:  A──B──C──D
               \
                C'  <- git cherry-pick C  (C copied, new hash)
 release: ●──●──C'──>   (hotfix shipped without A,B,D)`,
      memoryHook: `bisect halves the haystack, cherry-pick transplants one needle.`,
      hint: `Suite was green at tag v2.0 and red at HEAD — describe the exact first command you type.`,
      tags: `git, bisect, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: '#!/bin/bash\n# find-the-regression.sh — automated bisect with your own suite\nset -e\ngit bisect start HEAD v2.0.0          # bad = HEAD, good = tag v2.0.0\ngit bisect run mvn -q test -Dtest=CheckoutPayTest -DfailIfNoTests=false\n# after Git prints the first bad commit:\ngit bisect reset\n\n# cherry-pick a hotfix into the release branch\ngit checkout release/2.4\ngit cherry-pick 9f3a2b1               # the fix commit\nmvn -q test -Dsuite=smoke             # prove the release branch is green\ngit push origin release/2.4',
    },
    {
      question: `What do YOU check when reviewing a teammate's test automation code (PR review)?`,
      answer: `Test code is production code — my checklist:

- **Locators**: stable (id, role), no absolute XPath, no index-based luck
- **Waits**: explicit only; any ~Thread.sleep~ = question it
- **Assertions**: they assert, they do not swallow (no empty ~catch~)
- **Structure**: POM respected, no page internals leaking into tests
- **Data**: nothing hardcoded — env, users, amounts come from config/data files
- **Independence**: test passes when run ALONE and in ANY order
- **Failure message**: when it fails at 2 AM, will the log tell me WHY?

==A flaky test merged today is everyone's lost Friday for the next year — the review is where you stop it.==`,
      answerHi: `Test code bhi production code hai — mera checklist:

- **Locators**: stable (id, role), absolute XPath nahi, index ke bharose nahi
- **Waits**: sirf explicit; ~Thread.sleep~ dikha to sawaal
- **Assertions**: assert kare, nigal na jaaye (khali ~catch~ nahi)
- **Structure**: POM respected, page ka andar ka maal tests mein leak nahi
- **Data**: kuch hardcoded nahi — env, users, amounts config/data se
- **Independence**: test AKELA aur KISI bhi order mein pass ho
- **Failure message**: raat 2 baje fail ho to log batayega KYUN?

==Aaj merge hua flaky test agle saal sabka gaya Friday hai — review wahi rokta hai.==`,
      explanation: `### The airport-security analogy

Every bag on the belt gets the same scan, whether the passenger is a fresher or the architect. Same in review: the checklist is the scanner — it is not personal, it catches the same dangerous items every time: sleeps, swallowed exceptions, brittle locators.

### The checklist, red flag → fix

| Category | Red flag | What I ask for |
|---|---|---|
| Locators | ~By.xpath("/html/body/div[2]/div[1]/...")~ | id, name, role, or a data-testid |
| Waits | ~Thread.sleep(5000)~ | explicit wait for a condition |
| Assertions | test ends without asserting anything | assert on the outcome, not on "no exception" |
| Errors | ~catch (Exception e) {}~ | let it fail loudly, or assert the catch |
| Structure | ~driver.findElement~ inside a test | move it into the page object |
| Data | ~"https://qa..."~ and ~"Passw0rd!"~ in code | config + env vars |
| Independence | test depends on test #3 having run | create its own data, clean up |
| Reports | failure log = one stack trace | step messages + screenshot on failure |

### The review etiquette that keeps the team healthy

1. **Ask questions, not orders**: "what happens if the API is slow here?" beats "add a wait"
2. **Praise the clever bit** — reviews that only criticize train people to hide work
3. **Distinguish blocking vs nit**: ~Blocking:~ swallowed exception. ~Nit:~ variable naming. Label them
4. **Run the branch yourself** for anything touching setup, waits, or CI

### What I do NOT block on

Formatting (the formatter owns it), personal style preferences, minor refactors that work. ==A review that blocks on everything gets ignored; the scanner must alarm on real threats only.==

> INTERVIEW: Bring one real story — "we caught a hidden ~Thread.sleep~ that was
> masking a race condition; the test was green for 6 months while the bug grew".
> A story is worth ten checklist items.`,
      explanationHi: `### Airport-security wali analogy

Belt pe har baga same scan hota hai — passenger fresher ho ya architect. Review mein bhi wahi: checklist wahi scanner hai — personal nahi, wahi khatarnak cheezein har baar pakadta hai: sleeps, nigale gaye exceptions, brittle locators.

### Checklist, red flag → fix

| Category | Red flag | Main kya maangta hoon |
|---|---|---|
| Locators | ~By.xpath("/html/body/div[2]/div[1]/...")~ | id, name, role, ya data-testid |
| Waits | ~Thread.sleep(5000)~ | condition ka explicit wait |
| Assertions | test bina assert ke khatam | outcome pe assert, "exception nahi aaya" nahi |
| Errors | ~catch (Exception e) {}~ | zor se fail hone do, ya catch assert karo |
| Structure | test ke andar ~driver.findElement~ | page object mein le jao |
| Data | code mein ~"https://qa..."~, ~"Passw0rd!"~ | config + env vars |
| Independence | test #3 ke chalne pe depend | apna data banaye, saaf kare |
| Reports | failure log = ek stack trace | step messages + failure pe screenshot |

### Review etiquette jo team healthy rakhta hai

1. **Order nahi, sawaal**: "yahan API slow hui to kya hoga?" — "wait lagao" se behtar
2. **Clever cheez ki tareef** — sirf criticism wale review se log kaam chhupana seekhte hain
3. **Blocking vs nit alag**: ~Blocking:~ nigala gaya exception. ~Nit:~ naming. Label karo
4. **Branch khud chalao** — setup, waits ya CI chhue ho to

### Jis pe main rok nahi lagata

Formatting (formatter ka kaam), personal style, chhote refactors jo chal rahe hain. ==Har cheez pe rok laga review ignore ho jaata hai; scanner sirf asli khatre pe baja.==

> INTERVIEW: Ek asli story le jao — "ek chhupa ~Thread.sleep~ pakda tha jo race
> condition chhupa raha tha; 6 mahine test green tha, bug badhta raha". Ek story
> das checklist items ke barabar hai.`,
      diagram: `PR review scan (blocking vs nit)

  PR opened: "added 12 checkout tests"
        |
  [BLOCKING SCAN]
   absolute XPath? ......... yes -> fix locator
   Thread.sleep? ........... yes -> explicit wait
   swallow in catch? ....... yes -> fail loudly
   no assertion? ........... yes -> assert outcome
   hardcoded env/pwd? ...... yes -> config
        | (all clear)
  [NIT ZONE]
   naming, format, minor style -> comments, not blockers
        |
  approve + run the branch once myself`,
      memoryHook: `Scan for: sleeps, swallows, brittle locators, silent tests, hardcoded data. Everything else is a nit.`,
      hint: `A PR has catch (Exception e) {} around the main flow and no assertion — what do you say?`,
      tags: `code-review, automation-quality, frequently-asked`,
      difficulty: `EASY`,
    },
    {
      question: `Jenkins vs GitHub Actions — which CI would you pick for a QA automation suite today, and why?`,
      answer: `- **Jenkins** — self-hosted, plugin for everything, you own the servers. Infinite flexibility, real maintenance cost
- **GitHub Actions** — SaaS, YAML lives in the repo, matrix builds, zero servers. Less exotic customization

| | Jenkins | GH Actions |
|---|---|---|
| Hosting | your servers | GitHub's cloud |
| Config | Groovy UI/Jenkinsfile | ~.github/workflows/*.yml~ |
| Setup cost | high | minutes |

==Pick by ownership: if the repo is on GitHub and no on-prem constraint exists, Actions wins on upkeep. The best CI is the one your team actually maintains.==`,
      answerHi: `- **Jenkins** — self-hosted, har cheez ka plugin, servers aapke. Ato-flexibility, asli maintenance cost
- **GitHub Actions** — SaaS, YAML repo ke andar, matrix builds, zero servers. Exotic customization kam

| | Jenkins | GH Actions |
|---|---|---|
| Hosting | aapke servers | GitHub ka cloud |
| Config | Groovy UI/Jenkinsfile | ~.github/workflows/*.yml~ |
| Setup cost | high | minute |

==Ownership se chuno: repo GitHub pe hai aur on-prem zaroori nahi, to Actions upkeep jeet jaata hai. Best CI wahi hai jo team sach mein sambhalti hai.==`,
      explanation: `### The owned-kitchen vs cloud-kitchen analogy

Jenkins is your own kitchen: any dish, any spice, but YOU fix the stove at 2 AM and buy the groceries. GitHub Actions is a cloud kitchen: turnkey, scales on demand, but the menu has rules and you pay per use.

### What a QA suite actually needs from CI

1. Run tests on PR + nightly schedule
2. Parallel workers (shard the suite)
3. Secrets (passwords) stored safely
4. Reports published (Allure/Extent) on failure
5. Docker for the app under test — both do all five

### The comparison that matters

| | Jenkins | GitHub Actions |
|---|---|---|
| Infra | you build/patch it | none |
| Config lives | Jenkinsfile (Groovy) | YAML in repo (versioned with code) |
| Parallelism | nodes you own | matrix + paid runners, instantly |
| Secrets | credentials plugin | repo/org secrets UI |
| Cost model | server + your time | free tier, then per-minute |
| Custom hardware | yes (real devices, on-prem DB) | needs self-hosted runners |
| Plugin sprawl | 1,800+ plugins, update roulette | marketplace actions, lighter |

### A modern Actions workflow for a QA suite

~~~
name: nightly
on:
  schedule: [{ cron: '0 18 * * *' }]   # 18:00 UTC
  workflow_dispatch:                    # manual button
jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix: { shard: [1, 2, 3, 4] }  # 4 parallel runners
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { distribution: temurin, java-version: '21' }
      - run: mvn test -Dsuite=regression
              -Dshard=\${{ matrix.shard }}/4
      - uses: actions/upload-artifact@v4
        if: always()                     # reports even when red
        with: { name: report-\${{ matrix.shard }}, path: target/reports }
~~~

### When Jenkins still wins

- Code never leaves your network (banking, healthcare)
- You need exotic hardware: real devices, on-prem mainframes
- The org already has a Jenkins team and 200 working jobs — ==greenfield opinions do not beat a working farm==

> INTERVIEW: The strongest answer names a constraint, not a favourite: "our
> repos are on GitHub and there is no on-prem requirement, so Actions; if data
> policy forced self-hosting, Jenkins — or self-hosted Actions runners, which is
> the hybrid."`,
      explanationHi: `### Apna kitchen vs cloud-kitchen wali analogy

Jenkins aapka apna kitchen hai: koi bhi dish, koi bhi masala, par stove aap hi raat 2 baje theek karo aur saamagri aap khareedo. GitHub Actions cloud kitchen hai: turnkey, demand pe scale, par menu ke rules hain aur use ka paisa hai.

### QA suite ko CI se asal mein kya chahiye

1. PR pe + nightly schedule pe tests
2. Parallel workers (suite ka tukda-tukda)
3. Secrets (passwords) mehfooz
4. Failure pe reports publish (Allure/Extent)
5. Docker app ke liye — dono paanch karte hain

### Jo comparison matter karta hai

| | Jenkins | GitHub Actions |
|---|---|---|
| Infra | aap banao/patch karo | kuch nahi |
| Config kahan | Jenkinsfile (Groovy) | repo mein YAML (code ke saath versioned) |
| Parallelism | aapke nodes | matrix + paid runners, turant |
| Secrets | credentials plugin | repo/org secrets UI |
| Cost | server + aapka time | free tier, phir per-minute |
| Custom hardware | haan (real devices, on-prem DB) | self-hosted runners chahiye |
| Plugin ka jungle | 1,800+ plugins, update ka casino | marketplace actions, halka |

### QA suite ke liye ek modern Actions workflow

~~~
name: nightly
on:
  schedule: [{ cron: '0 18 * * *' }]   # 18:00 UTC
  workflow_dispatch:                    # manual button
jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix: { shard: [1, 2, 3, 4] }  # 4 parallel runners
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { distribution: temurin, java-version: '21' }
      - run: mvn test -Dsuite=regression
              -Dshard=\${{ matrix.shard }}/4
      - uses: actions/upload-artifact@v4
        if: always()                     # red pe bhi report
        with: { name: report-\${{ matrix.shard }}, path: target/reports }
~~~

### Jenkins kab abhi bhi jeet

- Code network se bahar nahi jaata (banking, healthcare)
- Exotic hardware chahiye: real devices, on-prem systems
- Org ke paas pehle se Jenkins team aur 200 chalte hue jobs hain — ==naye zamane ki raye chalte hue farm se aage nahi nikalti==

> INTERVIEW: Sabse mazboot jawab constraint naam leta hai, favourite nahi:
> "repo GitHub pe hai, on-prem zaroori nahi, to Actions; data policy ne self-host
> kaha to Jenkins — ya self-hosted Actions runners, jo hybrid hai".`,
      diagram: `Same suite, two engines

 PR ──> smoke suite ──> green? ──> merge
 |                                |
 |  Jenkins: agents you own        |  GH Actions: hosted runners
 |  Jenkinsfile (Groovy)           |  .github/workflows/ci.yml
 |  server patching = yours        |  zero servers, per-minute cost
 v                                v
 18:00 nightly: regression + report artifact upload

 hybrid reality: many orgs run BOTH
 (Actions for PRs, Jenkins for on-prem hardware)`,
      memoryHook: `Jenkins = own kitchen (freedom, upkeep). Actions = cloud kitchen (turnkey, per-use). Pick by constraint.`,
      hint: `Your company banks demand test code never leaves their network — which CI, and what variant?`,
      tags: `ci-cd, jenkins, github-actions, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: '# .github/workflows/qa.yml — PR smoke + nightly regression\nname: QA\n\non:\n  pull_request:\n  schedule:\n    - cron: \'0 18 * * *\'        # nightly, UTC\n  workflow_dispatch:             # manual trigger button\n\njobs:\n  smoke:\n    if: github.event_name == \'pull_request\'\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-java@v4\n        with: { distribution: temurin, java-version: \'21\', cache: maven }\n      - run: mvn -q test -Dsuite=smoke -Denv=staging\n        env:\n          QA_PWD: \${{ secrets.QA_PWD }}      # secret from repo settings\n      - uses: actions/upload-artifact@v4\n        if: always()\n        with: { name: smoke-report, path: target/reports }\n\n  regression:\n    if: github.event_name == \'schedule\'\n    runs-on: ubuntu-latest\n    strategy:\n      fail-fast: false\n      matrix: { shard: [1, 2, 3, 4] }       # 4 parallel runners\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-java@v4\n        with: { distribution: temurin, java-version: \'21\', cache: maven }\n      - run: mvn -q test -Dsuite=regression -Dshard=\${{ matrix.shard }}/4\n      - uses: actions/upload-artifact@v4\n        if: always()\n        with: { name: report-\${{ matrix.shard }}, path: target/reports }',
    },
  ],

  '38. QA: Performance Testing Basics': [
    {
      question: `Explain parameterization vs correlation in JMeter — the two things every load test needs.`,
      answer: `- **Parameterization** — different INPUT data per virtual user (CSV Data Set Config: 100 users, 100 usernames). Without it, you load-test ONE user a hundred times
- **Correlation** — capturing DYNAMIC values the server generates (session id, CSRF token, auth token) from one response and injecting them into later requests (Regular/JSON Extractor)

~~~
login response -> [JSON Extractor: $.token] -> \${token} in next request
~~~

==Parameterization feeds DIFFERENT data; correlation feeds BACK the server's own values.== Hardcode a token and your 100 users all fail after user 1.`,
      answerHi: `- **Parameterization** — har virtual user ka alag INPUT data (CSV Data Set Config: 100 users, 100 usernames). Iske bina aap EK user ko sau baar test karte ho
- **Correlation** — server ki DYNAMIC values (session id, CSRF token, auth token) ek response se pakad ke agli requests mein daalna (Regular/JSON Extractor)

~~~
login response -> [JSON Extractor: $.token] -> agli request mein \${token}
~~~

==Parameterization ALAG data khilata hai; correlation server ki apni values WAPAS khilata hai.== Token hardcode kiya to user 1 ke baad 99 sab fail.`,
      explanation: `### The wedding-gate analogy

**Parameterization** = every guest has their own invitation with THEIR name — the guard checks each against the list; without it, 100 photocopies of one invitation look suspicious (and the app caches/behaves differently). **Correlation** = the guard hands you a wristband (server token) at entry; every stall inside checks the wristband, not the invitation. A photocopied wristband (hardcoded token) fails instantly.

### Where each breaks

| Symptom | Root cause | Fix |
|---|---|---|
| 100 users, but logs show ONE user a hundred times | no parameterization | CSV Data Set Config |
| User 1 passes, users 2-100 get 401/403 | no correlation | extract token → reuse |
| Works in the GUI, fails in real load | cached single session | both of the above |

### Parameterization — CSV Data Set Config

~~~
users.csv:
username,password
rahul,Passw0rd!
priya,Passw0rd!
...

CSV Data Set Config:
  Filename: users.csv
  Variable Names: username,password
  Sharing Mode: All threads       <- each thread takes the next row
  Recycle on EOF: False           <- 100 rows = max 100 realistic users
~~~

Then reference ~\${username}~ / ~\${password}~ in the login request.

### Correlation — the extractor chain

~~~
POST /login  -> response: { "token": "a9f3..." }

  JSON Extractor (on login):
    Names of created variables: authToken
    JSON Path: $.token

  HTTP Header Manager (on every next request):
    Authorization: Bearer \${authToken}
~~~

Each virtual user gets its OWN token — that is the whole trick. ==Load testing without correlation tests your error handler, not your app.==

### Debugging when it fails

- ~View Results Tree~ → look at the failing request: is ~\${token}~ literally in the payload? The extractor did not fire
- Check the JSON path against the REAL response (paths drift when the API changes)

> INTERVIEW: "Why does the recorded script pass once and fail on replay?" —
> because the recording hardcoded a session/token that expired. Correlation is
> the answer; saying exactly this is the classic pass-mark line.`,
      explanationHi: `### Shadi ke gate wali analogy

**Parameterization** = har mehman ki apni invitation, USKA naam likha hai — guard list se check karta hai; iske bina ek invitation ki 100 photocopy shakki lagti hai (aur app cache/alag behave karti hai). **Correlation** = guard entry pe wristband (server token) thamaata hai; andar har stall wristband dekhta hai, invitation nahi. Photocopy wala wristband (hardcoded token) turant fail.

### Har ek kahan tootta hai

| Symptom | Asli wajah | Fix |
|---|---|---|
| 100 users, par logs mein EK user sau baar | parameterization nahi | CSV Data Set Config |
| User 1 pass, users 2-100 ko 401/403 | correlation nahi | token extract → reuse |
| GUI mein chala, asli load pe fail | ek session cache | dono upar wale |

### Parameterization — CSV Data Set Config

~~~
users.csv:
username,password
rahul,Passw0rd!
priya,Passw0rd!
...

CSV Data Set Config:
  Filename: users.csv
  Variable Names: username,password
  Sharing Mode: All threads       <- har thread agli row leta hai
  Recycle on EOF: False           <- 100 rows = max 100 realistic users
~~~

Phir login request mein ~\${username}~ / ~\${password}~.

### Correlation — extractor ki chain

~~~
POST /login  -> response: { "token": "a9f3..." }

  JSON Extractor (login pe):
    Names of created variables: authToken
    JSON Path: $.token

  HTTP Header Manager (har agli request pe):
    Authorization: Bearer \${authToken}
~~~

Har virtual user ka APNA token — poori trick yahi hai. ==Correlation ke bina load testing aapke error handler ka test hai, app ka nahi.==

### Fail hone pe debugging

- ~View Results Tree~ → failing request dekho: payload mein ~\${token}~ literal likha hai? Extractor chala hi nahi
- JSON path ASLI response se milao (API badle to path badalta hai)

> INTERVIEW: "Recorded script ek baar chalta hai, replay pe kyun fail?" — kyunki
> recording ne aisa session/token hardcode kiya jo expire ho gaya. Jawab
> correlation hai; yeh line bolna hi classic pass-mark hai.`,
      diagram: `One virtual user's journey (with both)

 thread-1 (user: rahul)
    |
 POST /login  (username=\${rahul}  <- parameterized)
    |---- response: {"token":"a9f3"} ---- JSON Extractor ----> \${authToken}
    v
 GET /cart  Header: Authorization: Bearer a9f3...  <- correlated
    |
 GET /pay   Header: Authorization: Bearer a9f3...

 thread-2 (user: priya) -> own row from CSV -> own token -> own session
 100 threads = 100 genuinely different users`,
      memoryHook: `CSV feeds what the USER knows; extractors feed what the SERVER said.`,
      hint: `User 1 succeeds and users 2-100 all get 401 — parameterization or correlation problem?`,
      tags: `jmeter, performance, correlation, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: '// 1) users.csv next to the test plan\n// username,password\n// rahul@qa.com,Passw0rd!\n// priya@qa.com,Passw0rd!\n\n// 2) CSV Data Set Config element:\n//    Filename: users.csv\n//    Variable Names: username,password\n//    Sharing Mode: All threads, Recycle on EOF: False\n\n// 3) HTTP Request "login" -> POST /api/login\n//    body: { "username": "${username}", "password": "${password}" }\n\n// 4) JSON Extractor (child of login):\n//    Reference Name: authToken\n//    JSON Path: $.token\n//    Default Value: TOKEN_NOT_FOUND   <- makes failures obvious\n\n// 5) HTTP Header Manager (on subsequent requests):\n//    Authorization: Bearer ${authToken}\n\n// 6) Debug Sampler + View Results Tree -> confirm ${authToken} resolves per thread',
    },
    {
      question: `Why do load tests from your own laptop lie? What is distributed load testing and what do you monitor during the run?`,
      answer: `Your laptop is **both the load generator and the bottleneck**:

- One machine, one IP, limited CPU/RAM — JMeter itself starves
- 1,000 threads on 8 GB = JMeter GC storms → **fake** 503s and slow times that the server never caused

Real load = **distributed JMeter** (1 controller + N load generators) + **server-side monitoring** (CPU, memory, GC, DB slow queries, APM).

==Numbers from a maxed-out generator are fiction — always ask what machine generated them.==`,
      answerHi: `Aapka laptop **load generator bhi hai aur bottleneck bhi**:

- Ek machine, ek IP, limited CPU/RAM — JMeter khud bhooka mar jaata hai
- 8 GB pe 1,000 threads = JMeter ke GC storms → **nakli** 503 aur dheemi timings jo server ne cause nahi kiye

Asli load = **distributed JMeter** (1 controller + N load generators) + **server-side monitoring** (CPU, memory, GC, DB slow queries, APM).

==Bhar chuke generator ke numbers kalpana hain — hamesha poocho kaunsi machine ne banaye.==`,
      explanation: `### The pressure-cooker analogy

Testing whether the kitchen survives 500 orders is pointless if your ONE waiter (the laptop) can only carry 20 plates at a time. The waiter collapses and you write a report saying "kitchen slow". No — ==waiter slow.== Hire more waiters (generators) and watch the KITCHEN's meters, not the waiter's pulse.

### What actually breaks on a single laptop

| Symptom on the laptop | Real cause | What juniors wrongly conclude |
|---|---|---|
| Response times rise at 200 users | JMeter thread scheduling + GC | "app degrades at 200 users" |
| Random 503/timeouts | generator out of sockets/ports | "server unstable" |
| Throughput plateaus | generator CPU at 100% | "server max throughput" |

### Distributed JMeter — the shape

~~~
controller (jmeter server mode, no load of its own)
   ├── generator-1 (docker: jmeter base, 300 threads)
   ├── generator-2 (docker: jmeter base, 300 threads)
   └── generator-3 (docker: jmeter base, 400 threads)
        -> total 1,000 realistic users, 3 IPs, 3 machines' CPU
~~~

- All generators run the SAME test plan (~-G~ flags for shared props)
- Results merge on the controller (~-r~ remote hosts)
- Cloud option: k6/Gatling SaaS, Blazemeter, or generator containers in K8s

### What you monitor WHILE it runs

~~~
Load side:      active threads, hits/sec, error %, connect time
App servers:    CPU %, memory, GC pause count/time, thread pools
JVM:            heap after GC, full-GC frequency (is it climbing?)
DB:             slow query log, connection pool saturation, locks
Infrastructure: network in/out, disk I/O, queue depths (Kafka/Rabbit)
~~~

The magic is CORRELATING them: "errors jump exactly when DB connection pool hits max — that, not the CPU, is our bottleneck."

### The report discipline

Every perf number carries its context: ==how many generators, which regions, what did the server meters show at that moment.== A p95 without its monitoring graph is a rumour.

> INTERVIEW: "How many users can one JMeter generator handle?" — the honest
> answer: "it depends on the protocol and script; I CALIBRATE — ramp one
> generator until its own CPU crosses ~70%, and that ceiling sets how many
> generators I need for the target load."`,
      explanationHi: `### Pressure-cooker wali analogy

Kitchen 500 orders mein tikti hai ya nahi — test karna bekaar hai agar aapka EK waiter (laptop) ek saath 20 plate hi utha sakta hai. Waiter girenge aur aap report likhoge "kitchen dheemi hai". Nahi — ==waiter dheemi hai.== Waiter badhao (generators) aur KITCHEN ke meters dekho, waiter ki pulse nahi.

### Laptop pe asal mein kya tootta hai

| Laptop ka symptom | Asli wajah | Junior ka galat conclusion |
|---|---|---|
| 200 users pe response badhne lage | JMeter thread scheduling + GC | "app 200 pe girta hai" |
| Random 503/timeout | generator ke sockets/ports khatam | "server unstable" |
| Throughput plateau | generator ka CPU 100% | "server ki max capacity" |

### Distributed JMeter — shape

~~~
controller (jmeter server mode, khud load nahi)
   ├── generator-1 (docker: jmeter base, 300 threads)
   ├── generator-2 (docker: jmeter base, 300 threads)
   └── generator-3 (docker: jmeter base, 400 threads)
        -> kul 1,000 realistic users, 3 IP, 3 machines ka CPU
~~~

- Sab generators wahi test plan (~-G~ flags shared props)
- Results controller pe merge (~-r~ remote hosts)
- Cloud option: k6/Gatling SaaS, Blazemeter, ya K8s mein generator containers

### Run ke DAURAN kya monitor karna hai

~~~
Load side:      active threads, hits/sec, error %, connect time
App servers:    CPU %, memory, GC pause count/time, thread pools
JVM:            GC ke baad heap, full-GC ki frequency (badh rahi hai?)
DB:             slow query log, connection pool ki bharpoor, locks
Infrastructure: network in/out, disk I/O, queue depths (Kafka/Rabbit)
~~~
 
Jaadu unhe MILAANE mein hai: "errors bilkul tab jump karte hain jab DB connection pool max chhooti — wahi bottleneck hai, CPU nahi."

### Report ka anushasan

Har perf number apna context laaye: ==kitne generators, kaunse region, us waqt server meters kya keh rahe the.== Monitoring graph ke bina p95 afwah hai.

> INTERVIEW: "Ek JMeter generator kitne users handle karega?" — imaandaar jawab:
> "protocol aur script pe depend; main CALIBRATE karta hoon — ek generator ko
> ramp karta hoon jab tak uska apna CPU ~70% cross kare, wahi ceiling batati hai
> target load ke liye kitne generators chahiye".`,
      diagram: `The lie, and the fix

 SINGLE LAPTOP (the lie):
   1000 threads ──> [JMeter: CPU 100%, GC storm] ──> "slow app"?
                     generator itself is the bottleneck

 DISTRIBUTED (the truth):
                    [controller]
                   /      |      \
   [gen-1 300u] [gen-2 300u] [gen-3 400u]   -> 1000 users, 3 IPs
                   \      |      /
                    v     v     v
                 [app servers]  <- meters watched: CPU, GC, DB pool
                 = results you can defend in a meeting`,
      memoryHook: `Generator maxed = numbers made up. Spread the load, watch the server meters, correlate the graphs.`,
      hint: `Errors spike exactly when the DB connection pool saturates — what is the bottleneck?`,
      tags: `performance, jmeter, distributed, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: '# 1) On EACH generator machine (docker makes this repeatable):\n# jmeter -n -s -Jserver.rmi.localport=50000 -Jserver.rmi.ssl.disable=true\n\n# 2) On the controller — drive all remote generators at once:\n# jmeter -n -t regression.jmx \\\n#      -R gen1.internal:1099,gen2.internal:1099,gen3.internal:1099 \\\n#      -Gusers=333 -Gduration=600 \\\n#      -l results.jtl -e -o dashboard/\n#    -G = property pushed to ALL generators (each runs its share)\n#    -R = remote host list; results merge into results.jtl\n\n# 3) Calibrate ONE generator first (before trusting any number):\n# ramp users until generator CPU > 70% -> that is its ceiling.\n#    ceiling 350 users + target 1000 users  =  3 generators minimum.\n\n# 4) While it runs, snapshot the server side (Prometheus/Grafana or top):\n#    watch: app CPU%, JVM GC pause total, DB pool active/max, slow query log.',
    },
    {
      question: `How do you add performance testing to CI — lightweight performance gates on every PR?`,
      answer: `A tiny, fast **perf smoke** on every PR — not the full load test:

- ~10 virtual users, ~30 seconds, on the deploy preview
- Budgets as code: **p95 < 400 ms, error rate < 1%**
- Exceed a budget → **the pipeline fails**, like any unit test

~~~
thresholds: { http_req_duration: ['p(95)<400'], http_req_failed: ['rate<0.01'] }
~~~

==Don't wait for the big performance test — a 30-second gate catches regressions while the code is still warm.== Full load stays nightly/pre-release.`,
      answerHi: `Har PR pe chhota, tez **perf smoke** — poora load test nahi:

- ~10 virtual users, ~30 second, deploy preview pe
- Budgets code mein: **p95 < 400 ms, error rate < 1%**
- Budget cross → **pipeline fail**, unit test ki tarah

~~~
thresholds: { http_req_duration: ['p(95)<400'], http_req_failed: ['rate<0.01'] }
~~~

==Bade performance test ka wait mat karo — 30 second ka gate regression ko tab pakadta hai jab code garam hai.== Poora load nightly/pre-release pe hi.`,
      explanation: `### The smoke-detector analogy

You do not call the fire brigade every hour to inspect the house (full load test). You install a smoke detector that beeps instantly at the first sign of trouble (perf gate). The detector is cheap, always on, and catches the fire while it is still a pan — the brigade still exists for the big inspection.

### The k6 gate — the whole thing

~~~
import http from 'k6/http';
import { check } from 'k6';

export const options = {
    vus: 10,            // 10 concurrent users
    duration: '30s',    // short by design
    thresholds: {
        http_req_duration: ['p(95)<400'],   // 95% under 400 ms
        http_req_failed:   ['rate<0.01'],   // <1% errors
    },
};

export default function () {
    const res = http.get('https://preview-shop.example.com/api/products');
    check(res, { 'status 200': (r) => r.status === 200 });
}
~~~

Exit code non-zero when a threshold fails → CI marks the PR red. ==Budgets in code = performance is a test, not an opinion.==

### Where it runs

~~~
PR opened -> CI deploys preview env -> k6 gate (2 min) -> pass/fail
nightly   -> full regression + medium load on staging
pre-rel.  -> the real load test (distributed, monitored)
~~~

### The pyramid

| Level | What | Where | Time |
|---|---|---|---|
| Gate | 10 VUs, budgets | every PR | ~1-2 min |
| Nightly | 30-60 min soak, medium load | staging | nightly |
| Load test | target x N users, monitored | pre-release | days |

### Setting budgets that do not lie

- Baseline from CURRENT production p95 — if prod p95 is 350 ms, a 400 ms gate makes sense; a 50 ms gate screams from day one and gets deleted
- Separate budgets per endpoint class: ~read~ endpoints strict, ~report/export~ loose
- Review budgets like code — they rot as the product grows

> WARNING: The gate must run against an environment that resembles prod in
> data volume and hardware, or the 400 ms means nothing. A preview with 12 test
> rows will pass anything — seed it with production-shaped data.`,
      explanationHi: `### Smoke-detector wali analogy

Har ghante fire brigade ko ghar check karne nahi bulate (full load test). Ek smoke detector lagate ho jo pehle dhuan pe turant baja uthta hai (perf gate). Detector sasta, hamesha on, aur aag tabhi pakadta hai jab woh kadhai tak simti hai — brigade bade inspection ke liye hi hai.

### k6 gate — poora code

~~~
import http from 'k6/http';
import { check } from 'k6';

export const options = {
    vus: 10,            // 10 concurrent users
    duration: '30s',    // jaan-boojh ke chhota
    thresholds: {
        http_req_duration: ['p(95)<400'],   // 95% 400 ms se neeche
        http_req_failed:   ['rate<0.01'],   // <1% errors
    },
};

export default function () {
    const res = http.get('https://preview-shop.example.com/api/products');
    check(res, { 'status 200': (r) => r.status === 200 });
}
~~~

Threshold fail → exit code non-zero → CI PR ko laal. ==Budgets code mein = performance ek TEST hai, raya nahi.==

### Kahan chalta hai

~~~
PR khula -> CI preview env deploy karta -> k6 gate (2 min) -> pass/fail
nightly   -> staging pe poora regression + medium load
pre-rel.  -> asli load test (distributed, monitored)
~~~

### Pyramid

| Level | Kya | Kahan | Time |
|---|---|---|---|
| Gate | 10 VUs, budgets | har PR | ~1-2 min |
| Nightly | 30-60 min soak, medium load | staging | nightly |
| Load test | target x N users, monitored | pre-release | din |

### Budget jo jhooth na bole

- Baseline ABHI ke production p95 se — prod p95 350 ms hai to 400 ka gate theek; 50 ms wala gate din 1 se chillayega aur log usse uda denge
- Endpoint class ke hisaab se alag budget: ~read~ strict, ~report/export~ dheela
- Budgets ko code ki tarah review karo — product badhe to yeh sadte hain

> WARNING: Gate wahan chale jahan prod jaisa data volume aur hardware ho, warna
> 400 ms ka matlab zero. 12 test rows wala preview kuch bhi pass karwa lega —
> production jaisa data bharo.`,
      diagram: `Performance testing pyramid in CI

            /  full load test  \\     pre-release, distributed,
           / (target x N users) \\    monitored, days
          /──────────────────────\\
         /   nightly medium load  \\   staging, 30-60 min,
        /   + soak, trend graphs   \\  catches slow rot
       /────────────────────────────\\
      /   PR GATE: k6, 10 VUs, 30s,  \\   every PR, ~2 min,
     /    budgets: p95<400, err<1%    \\  blocks the merge
    ‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾`,
      memoryHook: `Unit test for speed: small VUs, hard budgets, every PR — the fire alarm, not the brigade.`,
      hint: `Why is a p95 budget of 50 ms a bad gate if production's p95 is 350 ms today?`,
      tags: `performance, k6, ci-cd, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: "// perf-gate.js — the k6 script CI runs on every PR\nimport http from 'k6/http';\nimport { check, sleep } from 'k6';\n\nexport const options = {\n  vus: 10,\n  duration: '30s',\n  thresholds: {\n    // budgets reviewed like code — baseline comes from CURRENT prod p95\n    http_req_duration: ['p(95)<400'],\n    http_req_failed:   ['rate<0.01'],\n  },\n};\n\nconst BASE = __ENV.TARGET_URL || 'https://preview.example.com';\n\nexport default function () {\n  const products = http.get(BASE + '/api/products');\n  check(products, {\n    'products 200': (r) => r.status === 200,\n  });\n\n  const cart = http.post(BASE + '/api/cart', JSON.stringify({ sku: 'SKU-1' }),\n    { headers: { 'Content-Type': 'application/json' } });\n  check(cart, {\n    'cart add ok': (r) => r.status === 201 || r.status === 200,\n  });\n\n  sleep(1);   // think time keeps the gate realistic\n}\n\n// CI: k6 run --exit-tags-dry-run -e TARGET_URL=$PREVIEW_URL perf-gate.js\n// exit code != 0  ->  PR fails, just like a unit test",
    },
  ],

  '39. QA: Defects & QA Process': [
    {
      question: `A defect escaped to production. How do you run the Root Cause Analysis — 5 Whys, fishbone?`,
      answer: `RCA asks **why the process let it through** — not who to blame:

- **5 Whys** — keep asking "why" until you hit a PROCESS cause, not a person
- **Fishbone (Ishikawa)** — group causes: People, Process, Tools, Environment, Data, Requirements

~~~
bug escaped -> why? no test -> why? env difference
-> why? staging lacks the config -> FIX: env-parity checklist in exit criteria
~~~

==People do not cause leaks — processes do. Fix the process and the whole CLASS of bug dies.==`,
      answerHi: `RCA poochta hai **process ne kaise nikalne diya** — kis ko dosh do, yeh nahi:

- **5 Whys** — "kyun" tab tak poochte raho jab tak PROCESS ka karan mile, insaan nahi
- **Fishbone (Ishikawa)** — karon ko group karo: People, Process, Tools, Environment, Data, Requirements

~~~
bug nikla -> kyun? test nahi hua -> kyun? env ka farak
-> kyun? staging mein config nahi -> FIX: exit criteria mein env-parity checklist
~~~

==Process ki khaami se leak hoti hai, logon se nahi. Process theek karo — poora CLASS ka bug mar jaata hai.==`,
      explanation: `### The leaking-roof analogy

A tenant kept mopping the floor every rainy day. Blaming the tenant (or the mop) fixes nothing. The 5 Whys walk up: wet floor → roof leaks → cracked tile → no annual roof inspection → ==inspection checklist missing from building maintenance==. Fix the checklist and every future storm stops at the roof.

### 5 Whys, worked on a real escaped bug

~~~
Escaped bug: promo price wrong in production for 2 hours

1. Why missed?      -> no test covered the new promo rule
2. Why no test?     -> AC did not mention price rounding edge
3. Why not in AC?   -> refinement happened without QA (BA + dev only)
4. Why no QA?       -> QA pulled into release crunch that week
5. Why crunch?      -> QA capacity not planned in the release calendar
                                                |
ROOT CAUSE (process): release calendar has no QA capacity buffer
FIX: QA hours reserved per release week + refinement needs QA sign-off
~~~

Notice: the chain ends at a **process**, and the fix changes what happens NEXT TIME — not a scolding.

### The fishbone — when causes fan out

~~~
                People          Process
                   \                \
                    \   (missing    \  (no env parity
                     \   QA in ref.) \   checklist)
                      ───────────────────────────> escaped defect
                     /                /
                    /                /
                Tools             Environment
             (suite can't      (staging config
              run promo         differs from prod)
              rules)
~~~

Use fishbone when multiple causes mix (usually they do); use 5 Whys to drill a single suspicious thread deeper.

### The action-item format that makes RCAs real

| What | Who | When | Verified how |
|---|---|---|---|
| Add env-parity checklist to exit criteria | QA lead | this sprint | next release audit |
| QA sign-off required in refinement | Scrum team | this week | DoR updated |

> TIP: Keep it blameless — if RCA turns into naming people, next incident gets
> HIDDEN and you learn nothing. ==Psychological safety is a defect-detection
> tool.==`,
      explanationHi: `### Chhat ka leak wali analogy

Kirayedaar har baarish ke din farsh pochte raha. Kirayedaar (ya mop) ko dosh dena kuch theek nahi karta. 5 Whys upar chalte hain: geela farsh → chhat leak → tile crack → saal bhar chhat check nahi hui → ==building maintenance mein checklist hi nahi==. Checklist theek karo — agli every toofan chhat pe hi ruk jaata hai.

### 5 Whys, ek asli nikle hue bug pe

~~~
Escaped bug: production mein 2 ghante promo price galat

1. Kyun miss hua?   -> naye promo rule ka koi test nahi
2. Test kyun nahi?  -> AC mein price rounding edge likha hi nahi
3. AC mein kyun nahi? -> refinement mein QA nahi tha (sirf BA + dev)
4. QA kyun nahi?    -> QA us hafte release crunch mein tha
5. Crunch kyun?     -> release calendar mein QA capacity plan hi nahi
                                                |
ROOT CAUSE (process): release calendar mein QA ka capacity buffer nahi
FIX: har release week mein QA ke ghante reserved + refinement mein QA sign-off
~~~

Dhyan do: chain EK **process** pe khatam hoti hai, aur fix agli BAAR kuch badalta hai — daant nahi.

### Fishbone — jab karon ki kataar hoti hai

~~~
                People          Process
                   \                \
                    \   (refinement \   (env parity
                     \   mein QA nahi)\   checklist nahi)
                      ───────────────────────────> escaped defect
                     /                /
                    /                /
                Tools             Environment
             (suite promo       (staging config
              rules nahi chala   prod se alag)
              sakti)
~~~

Fishbone tab jab kai kaaran mile jayein (aksar hote hain); 5 Whys ek shakki dhaage ko gehraai mein jaane ke liye.

### Action-item ka format jo RCA ko asli banata hai

| Kya | Kaun | Kab | Kaise verify |
|---|---|---|---|
| Exit criteria mein env-parity checklist | QA lead | is sprint | agle release ka audit |
| Refinement mein QA sign-off zaroori | Scrum team | is hafte | DoR update |

> TIP: Blameless rakho — RCA naam lene ki sabha bani to agli ghatna CHHUPAYI
> jaayegi aur kuch seekhenge hi nahi. ==Psychological safety bhi ek
> defect-detection tool hai.==`,
      diagram: `5 Whys ladder (each rung asks WHY once)

 symptom:    promo price wrong in prod
 why 1:      no test for the promo rule
 why 2:      AC missed the rounding edge
 why 3:      QA absent from refinement
 why 4:      QA stuck in release crunch
 why 5:      no QA capacity in release calendar   <- ROOT (process)
                                                |
                              fix here, once, for the whole class
 (blame layer: "Rahul should have tested it" fixes nothing and hides the next one)`,
      memoryHook: `Ask why until the answer is a process, not a person. Then fix the process.`,
      hint: `Your 5-Why chain ends at "Rahul forgot" — what is wrong with that root cause?`,
      tags: `rca, defects, process, frequently-asked`,
      difficulty: `MEDIUM`,
    },
    {
      question: `Walk me through a blameless POSTMORTEM after a production defect — what are the steps and the deliverable?`,
      answer: `Sequence: **mitigate first, then learn**:

1. Mitigate — fix/rollback, data repair
2. Communicate — timeline to stakeholders, honest
3. Facts — timeline, impact (users, orders, money)
4. Gate analysis — why each test layer missed it (unit? review? automation? UAT? monitoring?)
5. Action items — each with owner, date, and a regression test added FIRST

Deliverable: one-page report — impact, timeline, root cause, action items.

==The goal is not "never happens again" — it is "this CLASS of bug cannot happen again".==`,
      answerHi: `Kram: **pehle rokna, phir seekhna**:

1. Mitigate — fix/rollback, data repair
2. Communicate — stakeholders ko timeline, imaandaar
3. Facts — timeline, impact (users, orders, paisa)
4. Gate analysis — har test layer ne kyun miss kiya (unit? review? automation? UAT? monitoring?)
5. Action items — har ek ka owner, date, aur regression test SABSE PEHLE add

Deliverable: ek page ka report — impact, timeline, root cause, action items.

==Goal "phir kabhi nahi hoga" nahi — "is CLASS ka bug phir nahi ho sakta" hai.==`,
      explanation: `### The flight-incident analogy

Aviation is the gold standard: after an incident, the industry does not fire the pilot and move on — the black box is read, the checklist is amended, and every pilot worldwide flies safer. ==Blameless is not softness; it is engineering honesty.== If pilots hid mistakes, planes would keep crashing the same way.

### The sequence, hour by hour

~~~
H+0   detect (monitoring / support ticket / customer tweet)
H+1   mitigate: feature-flag OFF / rollback / hotfix
      ^ stabilise FIRST - learning is useless while bleeding
H+2   communicate: what, impact, ETA, next update time
H+24  facts-only meeting: timeline from logs, no interpretations yet
H+48  postmortem meeting: gate analysis + RCA (5 whys)
H+72  report published, action items tracked to closure
~~~

### Gate analysis — the heart of the document

| Gate | Question | Typical answer |
|---|---|---|
| Unit tests | did the dev's test cover this path? | "no test for null promo" |
| Code review | could a reviewer have caught it? | "diff was 40 files, reviewer skimmed" |
| Automation | does a regression exist? why red/green? | "no test for promo at all" |
| UAT/exploratory | was this scenario ever run manually? | "rounding edge unknown to QA" |
| Monitoring | how fast did WE learn vs customers? | "customer told us - alert missing" |

Each "miss" becomes an action item — ==every gate you strengthen kills a whole class of future bugs.==

### The one-page report skeleton

~~~
INCIDENT: wrong promo prices in prod, 14:10-16:10
IMPACT:   312 orders mispriced, ~Rs 40k refunds
TIMELINE: deploy 14:05 -> first wrong order 14:10 ->
          support ticket 15:20 -> flag off 15:35 -> fix 16:10
ROOT CAUSE: rounding rule not in AC -> not coded -> not tested
WHAT WENT WELL: flag-off in 15 min
ACTION ITEMS:
  1. regression test for promo rounding - QA - TODAY
  2. price-change alert on order total - dev - this sprint
  3. QA sign-off in refinement - team - this week
~~~

> WARNING: A postmortem without tracked action items is theatre — schedule the
> review of the action items 2 weeks out, or they evaporate. And add the
> regression test BEFORE the fix merges: the fix should have to pass it.`,
      explanationHi: `### Flight-incident wali analogy

Aviation ka gold standard hai: ghatna ke baad pilot ko nikaal ke chup nahi baithte — black box padha jaata hai, checklist sanshodhit hoti hai, aur duniya ka har pilot surakshit udta hai. ==Blameless narami nahi hai; engineering ki imaandaari hai.== Pilots galtiyan chhupate toh planes ek hi tarah se girte rehte.

### Kram, ghante ke hisaab se

~~~
H+0   detect (monitoring / support ticket / customer ka tweet)
H+1   mitigate: feature-flag OFF / rollback / hotfix
      ^ pehle rokna - khoon behte hue seekhna bekaar hai
H+2   communicate: kya, impact, ETA, agli update kab
H+24  sirf-facts meeting: logs se timeline, abhi interpretation nahi
H+48  postmortem meeting: gate analysis + RCA (5 whys)
H+72  report publish, action items closure tak track
~~~

### Gate analysis — document ka dil

| Gate | Sawaal | Aam jawab |
|---|---|---|
| Unit tests | dev ke test ne yeh path cover kiya? | "null promo ka test nahi" |
| Code review | reviewer pakad sakta tha? | "40 files ka diff, reviewer ne skip kiya" |
| Automation | regression hai? red/green kyun? | "promo ka koi test hi nahi" |
| UAT/exploratory | yeh scenario manually kabhi chala? | "rounding edge QA ko pata hi nahi tha" |
| Monitoring | CUSTOMER se seekha ya humne pakda? | "customer ne bataya - alert missing" |

Har "miss" ek action item banta hai — ==jo gate mazboot karte ho, poora class ka bug marta hai.==

### Ek-page report ka dhancha

~~~
INCIDENT: prod mein galat promo price, 14:10-16:10
IMPACT:   312 orders galat price, ~40k refund
TIMELINE: deploy 14:05 -> pehla galat order 14:10 ->
          support ticket 15:20 -> flag off 15:35 -> fix 16:10
ROOT CAUSE: rounding rule AC mein nahi -> code nahi -> test nahi
ACHHA HUA: flag-off 15 minute mein
ACTION ITEMS:
  1. promo rounding ka regression test - QA - AAJ
  2. order total pe price-change alert - dev - is sprint
  3. refinement mein QA sign-off - team - is hafte
~~~

> WARNING: Bina tracked action items ka postmortem drama hai — action items ka
> review 2 hafte baad schedule karo, warna bhaap ho jaayenge. Aur regression
> test fix se PEHLE add karo: fix ko usse pass hona chahiye.`,
      diagram: `Postmortem timeline

 detect ── mitigate ── communicate ── facts ── analysis ── report
   |         |            |            |          |          |
 15:20     15:35        16:00        H+24       H+48       H+72
 (how did  (stop the    (honest      (logs,     (gates +   (one page,
  we find  bleeding)     ETA)        no blame)  5 whys)    tracked items)

 gates under the microscope:
 unit ─ review ─ automation ─ UAT ─ monitoring
   ?      ?          ?          ?        ?
 each miss -> one action item -> one class of bug eliminated`,
      memoryHook: `Stop the bleeding, tell the truth, interrogate every gate, track every action to closure.`,
      hint: `Why must the regression test be added before the hotfix merges?`,
      tags: `defects, postmortem, process, frequently-asked`,
      difficulty: `MEDIUM`,
    },
    {
      question: `How do you manage TEST DATA? Where does your data come from and what happens when it runs out or clashes?`,
      answer: `Test data is a designed asset, not leftovers. Sources, best-first:

- **API-seeded** — each test creates its own data via API (deterministic, self-cleaning)
- **DB inserts / fixtures** — fast bulk setup before a suite
- **Shared pools** — pre-created users with known states (careful: parallel clashes)
- **Masked prod copies** — realistic volume, but PII must be scrubbed

==Bad test data strategy = flaky suite. Two tests grabbing the same user = random red builds.== Rules: unique per test (~rahul+timestmap~), no PII in non-prod, documented ownership.`,
      answerHi: `Test data design ki cheez hai, bacha-khucha nahi. Sources, best pehle:

- **API-seeded** — har test apna data API se banata hai (deterministic, khud saaf)
- **DB inserts / fixtures** — suite se pehle tez bulk setup
- **Shared pools** — pehle se bane users, known states ke saath (sambhal: parallel clash)
- **Masked prod copies** — asli volume, par PII saaf karni padti hai

==Kharab test data strategy = flaky suite. Do tests ek hi user pakad lein = random laal builds.== Rules: har test ka unique (~rahul+timestmap~), non-prod mein PII nahi, ownership likha hua.`,
      explanation: `### The shared-office-cab analogy

A shared cab (shared test users) is cheap — until two teams book it for the same 9 AM slot and neither reaches the airport. Own cab (API-created data per test) costs a little more but never clashes. ==Flaky tests are usually two tests in one cab.==

### The four sources, honestly compared

| Source | Speed | Isolation | Realism | Cost |
|---|---|---|---|---|
| API-created per test | medium | perfect | medium | a bit of setup code |
| DB fixtures/inserts | fast | good | medium | SQL to maintain |
| Shared pool of users | fastest | poor (clashes!) | good | coordination overhead |
| Masked prod copy | slow to refresh | n/a | perfect | PII scrubbing, legal |

### The clash, and the fix

~~~
TEST A (chrome)  : login rahul@qa.com -> place order
TEST B (firefox) : login rahul@qa.com -> delete address
RUN IN PARALLEL  : A's order half-created when B deletes the address
                 -> A fails. Sometimes. "Flaky".                  <- the crime scene
~~~

Fix — uniqueness as a rule, not luck:

~~~
String user = "qa_" + System.currentTimeMillis() + "@testmail.com";
// or per-suite: qa_build742_tc3@testmail.com
~~~

### Ownership and lifecycle

- Every dataset has an **owner** and a README: what it is, which suites use it, how to refresh
- Cleanup strategy decided upfront: delete at test end / nightly purge job / staging reset each weekend
- Data documented in the repo, not in one senior's head

### PII — the rule that keeps you employed

Prod copies carry real customer data: names, phones, PAN/Aadhaar-like IDs. Masking is not optional:

- Names/emails: deterministic fake (~user_1048@testmail.com~)
- Phone: valid-format fakes, SMS never sent
- ==Legal question first: is copying prod data to staging even allowed here?== Sometimes the answer is no, and that kills the option

> INTERVIEW: "Your suite flakes only in parallel runs — where do you look
> first?" — shared test data. Say it with the cab story; it is the answer they
> are fishing for.`,
      explanationHi: `### Office cab wali analogy

Shared cab (shared test users) sasta hai — jab tak do team 9 AM ki slot ek hi book na kar lein aur koi airport na pahunche. Apni cab (har test ka API-created data) thodi mehngi par kabhi clash nahi. ==Flaky tests aamtaur pe ek cab mein do tests hote hain.==

### Chaar sources, imaandaar comparison

| Source | Speed | Isolation | Realism | Cost |
|---|---|---|---|---|
| Har test ka API-created | medium | perfect | medium | thoda setup code |
| DB fixtures/inserts | tez | achhi | medium | SQL sambhalna padta hai |
| Shared user pool | sabse tez | kharab (clash!) | achhi | coordination ka jhanjhat |
| Masked prod copy | refresh slow | n/a | perfect | PII scrubbing, legal |

### Clash, aur fix

~~~
TEST A (chrome)  : login rahul@qa.com -> order banao
TEST B (firefox) : login rahul@qa.com -> address delete karo
PARALLEL CHALA    : A ka order aadha bana jab B ne address uda diya
                 -> A fail. Kabhi kabhi. "Flaky".                  <- crime scene
~~~

Fix — uniqueness rule hai, bhagya nahi:

~~~
String user = "qa_" + System.currentTimeMillis() + "@testmail.com";
// ya per-suite: qa_build742_tc3@testmail.com
~~~

### Ownership aur lifecycle

- Har dataset ka **owner** aur README: kya hai, kaunsi suite use karti hai, kaise refresh karein
- Cleanup pehle se decide: test ke end pe delete / nightly purge / weekend reset
- Data repo mein documented, kisi senior ke dimaag mein nahi

### PII — naukri bachane wala rule

Prod copies mein asli customer data hota hai: naam, phone, IDs. Masking optional nahi:

- Naam/email: deterministic fake (~user_1048@testmail.com~)
- Phone: valid-format nakli, SMS kabhi nahi
- ==Pehle legal sawaal: prod data staging mein laana allowed bhi hai?== Kabhi jawab 'nahi' hota hai, aur option khatam.

> INTERVIEW: "Suite sirf parallel runs mein flake karta hai — sabse pehle kahan
> dekhoge?" — shared test data. Cab wali story ke saath bolo; yahi jawab woh
> maang rahe hain.`,
      diagram: `Data sources by suite need

 every PR suite ───> API-created per test (unique, self-cleaning)
 nightly regression ─> DB fixtures (fast bulk) + API-created
 UAT / staging ──────> shared pools (owned, documented, quota per suite)
 perf / migration ───> masked prod copy (volume that tells the truth)

 clash rule:
   unique = "qa_" + timestamp + "@testmail.com"
   shared = calendar + lock + prayer  <- don't do this one`,
      memoryHook: `Unique data per test, an owner per dataset, PII never in non-prod.`,
      hint: `Tests pass alone but fail in parallel — which data problem is this?`,
      tags: `test-data, process, frequently-asked`,
      difficulty: `MEDIUM`,
    },
    {
      question: `You join a new project as the QA engineer. Walk me through your first 30-60-90 days.`,
      answer: `**First 30 — learn, don't judge:**
- Use the product like a user; map the system (services, envs, data flow)
- Find the artifacts: test repo, plans, Jira history, dashboards, past incidents
- Run the automation suite yourself, break it gently, fix one small thing
- Ask everyone: ==where do bugs usually come from?==

**60 — contribute:** design cases for new stories, start exploratory sessions on the riskiest area, propose one small improvement.
**90 — own:** your area's regression strategy, automation roadmap input, metrics that matter.

==The fastest way to credibility: ship one genuinely useful fix in week one, not a rewrite proposal in week two.==`,
      answerHi: `**Pehle 30 — seekho, judge mat karo:**
- Product ko user ki tarah use karo; system map karo (services, envs, data flow)
- Artifacts dhoondo: test repo, plans, Jira history, dashboards, purani ghatnayein
- Automation suite khud chalao, dheere-dheere todo, ek chhoti cheez theek karo
- Sabse poocho: ==bugs aamtaur pe kahan se aate hain?==

**60 — yogdaan do:** nayi stories ke cases design karo, sabse risky area pe exploratory shuru, ek chhota improvement propose.
**90 — own karo:** apne area ka regression strategy, automation roadmap ka input, metrics jo matter karti hain.

==Credibility ka sabse tez raasta: pehle hafte ek kaam ki cheez theek karo, doosre hafte rewrite ka proposal nahi.==`,
      explanation: `### The new-city analogy

Moving to a new city, you do not immediately rewrite the traffic rules. First you learn the routes — which roads flood, which canteen rocks, which neighbour knows everything. ==The QA who arrives with a rewrite plan in week one is a tourist giving directions.==

### Days 1-30: the learning stack

| Week | Focus | Concrete output |
|---|---|---|
| 1 | product as a user; env access; run the suite | personal notes of 10 confusions (future test ideas!) |
| 2 | read Jira history: last 6 months of defects | defect heat-map: which module leaks |
| 3 | meet devs, PO, support: what scares THEM | list of risk areas + "who owns what" map |
| 4 | trace one user journey end-to-end across services | architecture sketch + data flow |

The questions that unlock everything:

- Where do bugs usually come from? (ask devs AND support)
- Which tests are flaky, and which are load-bearing?
- What did the last production incident teach?
- What does nobody test because "it's always worked"?

### Days 31-60: contribute visibly

- Write test cases for the CURRENT sprint stories — fastest trust builder with devs
- Run structured exploratory sessions on the leakiest module from your heat-map; log findings with evidence
- Fix ONE automation pain: a flaky test, a broken report, a missing README — small, real, shipped

### Days 61-90: own your lane

- Propose the regression strategy for your area (pyramid fit, what to automate next and WHY)
- Bring metrics, not vibes: "checkout leaked 3 bugs last quarter; here is the test gap and the plan"
- Become the person the team pings BEFORE a risky change

> WARNING: Do not rewrite the existing framework in month one, even if it is
> ugly and you are right. ==Every legacy suite has an owner with feelings and a
> history you do not know yet.== Improve by subtraction later — one flaky test
> at a time — with data.`,
      explanationHi: `### Naye sheher wali analogy

Naye sheher mein aate hi traffic rules nahi likh dete. Pehle raaste seekhte hain — kaunsa road doobta hai, kaunsa canteen best hai, kaunsa neighbour sab jaanta hai. ==Jo QA hafte 1 mein rewrite ka plan laata hai, woh directions deta hua tourist hai.==

### Din 1-30: seekhne ka stack

| Hafte | Focus | Concrete output |
|---|---|---|
| 1 | product user ki tarah; env access; suite chalao | 10 confusions ki notes (bhavishya ke test ideas!) |
| 2 | Jira history: pichle 6 mahine ke defects | defect heat-map: kaunsa module leak karta hai |
| 3 | devs, PO, support se milo: unhe KYUN dar lagta hai | risk areas + "kiskya kya hai" ka naksha |
| 4 | ek user journey services ke aar-paar trace karo | architecture sketch + data flow |

Wo sawaal jo sab khol dete hain:

- Bugs aamtaur pe kahan se aate hain? (devs AUR support dono se poocho)
- Kaunse tests flaky hain, aur kaunse load-bearing?
- Pichhli production incident ne kya sikhaya?
- Kya koi test nahi karta kyunki "hamesha chala hai"?

### Din 31-60: dikhta hua yogdaan

- CURRENT sprint ki stories ke test cases likho — devs ke saath sabse tez bharosa
- Heat-map ke sabse leaky module pe structured exploratory chalao; evidence ke saath findings log karo
- automation ka EK dard theek karo: flaky test, toota report, missing README — chhota, asli, shipped

### Din 61-90: apni lane own karo

- Apne area ka regression strategy propose karo (pyramid fit, agla kya automate karna hai aur KYUN)
- Raya nahi, metrics lao: "pichhle quarter checkout se 3 bug nikle; yeh test gap hai aur yeh plan"
- Bano woh insaan jise risky change se PEHLE ping karte hain

> WARNING: Mahine 1 mein existing framework rewrite mat karo, chahe kaisa bhi
> bura ho aur aap sahi hon. ==Har legacy suite ka koi owner hai, jiske feelings
> aur history aapko abhi pata nahi.== Baad mein ek-ek flaky test kaat ke sudharo
> — data ke saath.`,
      diagram: `30-60-90 ramp

 30 days: LEARN (no verdicts)
   use product -> read Jira -> meet people -> map architecture
   output: defect heat-map, risk list, 1 tiny fix shipped

 60 days: CONTRIBUTE
   test cases for current stories
   exploratory on the leakiest module
   fix 1 automation pain
   output: earned trust + evidence-backed findings

 90 days: OWN
   regression strategy for your area
   metrics + automation roadmap input
   output: team pings YOU before risky changes

 week-1 trap: "this framework is garbage, let me rewrite it"
              <- the fastest way to make 3 enemies`,
      memoryHook: `Learn the city before redrawing the roads. Ship one small fix early. Data before opinions.`,
      hint: `Why is "where do bugs usually come from?" the best question to ask in week one?`,
      tags: `process, career, frequently-asked`,
      difficulty: `EASY`,
    },
  ],
}
