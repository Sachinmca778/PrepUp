import type { SeedTopic } from './types'

export const dsa7: SeedTopic[] = [
  {
    name: '23. DSA: 1-D Dynamic Programming',
    description: 'NeetCode 150 — 1-D DP: Fibonacci-style, house robber, palindromes, coin change, LIS, subset sum.',
    color: 'rose',
    icon: 'brain',
    order: 23,
    questions: [
      {
        question: `Climbing Stairs (LC 70) — distinct ways to climb n stairs taking 1 or 2 steps at a time.`,
        answer: `**Fibonacci in disguise**: ~ways(n) = ways(n-1) + ways(n-2)~ — the last move was a 1-step or a 2-step.

- Roll two variables: ~c = a + b~, then ~a = b~, ~b = c~
- ==O(n) time, O(1) space== — no recursion, no array`,
        answerHi: `**Staircase wali Fibonacci**: ~ways(n) = ways(n-1) + ways(n-2)~ — aakhri move ya 1-step tha ya 2-step.

- Do variables roll karo: ~c = a + b~, phir ~a = b~, ~b = c~
- ==O(n) time, O(1) space== — na recursion, na array`,
        explanation: `### Problem in one line

You are climbing ~n~ stairs. Each move is a 1-step or a 2-step. Count the **distinct ways** to reach the top. For ~n = 3~ the answer is 3: ~1+1+1~, ~1+2~, ~2+1~.

### The boring way

- Plain recursion: ~ways(n) = ways(n-1) + ways(n-2)~
- It re-solves the same subproblems again and again
- ~ways(3)~ gets computed inside ~ways(4)~ AND inside ~ways(5)~ — **O(2^n)** blow-up

### The smart idea: sticky notes

DP is just **writing answers on sticky notes** so you never solve the same subproblem twice.

The trick here: think about your **last move**. To stand on stair ~n~, you must have come from:

- stair ~n-1~ (you took a 1-step), or
- stair ~n-2~ (you took a 2-step)

So ==ways(n) = ways(n-1) + ways(n-2)== — Fibonacci in a staircase costume. You only ever need the last two notes, so two variables replace the whole array.

### Dry run

For ~n = 5~ (start: ~a = ways(0) = 1~, ~b = ways(1) = 1~):

| i | a (two back) | b (one back) | c = a + b |
|---|---|---|---|
| 2 | 1 | 1 | 2 |
| 3 | 1 | 2 | 3 |
| 4 | 2 | 3 | 5 |
| 5 | 3 | 5 | **8** |

Return ~b = 8~ — eight ways to climb 5 stairs.

### Steps

1. Set ~a = 1~ (ways for 0 stairs) and ~b = 1~ (ways for 1 stair)
2. For each ~i~ from 2 to ~n~: compute ~c = a + b~
3. Slide the notes: ~a = b~, then ~b = c~
4. Return ~b~ — the ways for ~n~ stairs

### Complexity

- **Time: O(n)** — one loop, constant work per stair
- **Space: O(1)** — two rolling variables, no DP array

> INTERVIEW: "What if each stair has a cost?" — that is Min Cost Climbing Stairs (LC 746): same recurrence, add ~cost[i]~,
> and finish with a min instead of the raw last value.`,
        explanationHi: `### Ek line mein problem

Aap ~n~ stairs chad rahe ho. Har move mein **1 ya 2 step**. Top tak pahunchne ke **total alag tarike** gino. ~n = 3~ pe answer 3 hai: ~1+1+1~, ~1+2~, ~2+1~.

### Boring wala tarika

- Seedha recursion: ~ways(n) = ways(n-1) + ways(n-2)~
- Yeh same subproblems baar-baar solve karta hai
- ~ways(3)~ andar ~ways(4)~ mein BHI aur ~ways(5)~ mein BHI — **O(2^n)** ka blast

### Smart idea: sticky notes

DP ka asli matlab: **answers sticky notes pe likh lo** — same subproblem dobara solve karna hi nahi.

Trick yeh hai — apni **aakhri move** ke baare mein socho. Stair ~n~ pe sirf do raste se aa sakte ho:

- stair ~n-1~ se (1-step liya), ya
- stair ~n-2~ se (2-step liya)

Isliye ==ways(n) = ways(n-1) + ways(n-2)== — staircase ke kapde pehni Fibonacci! Sirf last do notes chahiye, to poore array ki jagah do variables kaafi hain.

### Dry run

~n = 5~ ke liye (start: ~a = ways(0) = 1~, ~b = ways(1) = 1~):

| i | a (do peeche) | b (ek peeche) | c = a + b |
|---|---|---|---|
| 2 | 1 | 1 | 2 |
| 3 | 1 | 2 | 3 |
| 4 | 2 | 3 | 5 |
| 5 | 3 | 5 | **8** |

Return ~b = 8~ — paanch stairs chadhne ke 8 tarike.

### Steps

1. ~a = 1~ (0 stairs ke ways) aur ~b = 1~ (1 stair ke ways) rakho
2. ~i = 2~ se ~n~ tak: ~c = a + b~ nikalo
3. Notes slide karo: ~a = b~, phir ~b = c~
4. Return ~b~ — ~n~ stairs ke total ways

### Complexity

- **Time: O(n)** — ek loop, har stair pe constant kaam
- **Space: O(1)** — sirf do rolling variables, koi DP array nahi

> INTERVIEW: "Agar har stair pe cost ho to?" — wahi Min Cost Climbing Stairs (LC 746): same recurrence, ~cost[i]~ add karo,
> aur ant mein min lo.`,
        diagram: `ways:  n=1  n=2  n=3  n=4  n=5
        1    2    3    5    8
ways(3) = ways(2) + ways(1) = 3`,
        memoryHook: `Last step was 1 or 2 — sum the two futures.`,
        hint: `Think about only the FINAL move — what two possibilities exist?`,
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public int climbStairs(int n) {\n    int a = 1, b = 1; // ways(0), ways(1)\n    for (int i = 2; i <= n; i++) {\n        int c = a + b;\n        a = b;\n        b = c;\n    }\n    return b;\n}',
      },
      {
        question: `Min Cost Climbing Stairs (LC 746) — cost[i] to step on stair i; start at 0 or 1; reach the top; minimize total.`,
        answer: `~dp[i] = cost[i] + min(dp[i-1], dp[i-2])~ — cheapest cost to **stand** on stair ~i~.

- Base: ~dp[0] = cost[0]~, ~dp[1] = cost[1]~
- Answer = ==min(dp[n-1], dp[n-2])== — you may finish from either of the last two stairs
- Two rolling variables: **O(n) time, O(1) space**`,
        answerHi: `~dp[i] = cost[i] + min(dp[i-1], dp[i-2])~ — stair ~i~ pe **khade hone** ka sabse sasta cost.

- Base: ~dp[0] = cost[0]~, ~dp[1] = cost[1]~
- Answer = ==min(dp[n-1], dp[n-2])== — top dono last stairs se mil sakta hai
- Do rolling variables: **O(n) time, O(1) space**`,
        explanation: `### Problem in one line

Each stair has a **cost** to step on it. You may start at stair 0 or stair 1, climbing 1 or 2 stairs at a time. Reach the top (one past the last stair) with **minimum total cost**. For ~cost = [10, 15, 20]~ the answer is **15**.

### The boring way

- Try every path (recursion without memory) — each stair branches into 2 choices
- **O(2^n)** paths, and the same subproblems get re-solved constantly

### The smart idea: pay where you stand

Think of it as a **toll ladder**. You pay the toll of the stair you *stand* on, never the one you jump over.

Define ~dp[i]~ = cheapest cost to **arrive and stand** on stair ~i~. You reached it from ~i-1~ or ~i-2~, so:

==dp[i] = cost[i] + min(dp[i-1], dp[i-2])==

One trap: the "top" sits *beyond* the last stair and is free. You may finish from either of the last two stairs, so the answer is ~min(dp[n-1], dp[n-2])~ — **not** ~dp[n]~.

### Dry run

~cost = [10, 15, 20]~:

| i | cost[i] | dp[i] = cost[i] + min(prev two) |
|---|---|---|
| 0 | 10 | 10 (base) |
| 1 | 15 | 15 (base) |
| 2 | 20 | 20 + min(10, 15) = **30** |

Answer = ~min(dp[2], dp[1])~ = min(30, 15) = **15** — start at stair 1, jump straight to the top.

### Steps

1. Seed the two bases: ~a = cost[0]~, ~b = cost[1]~
2. For ~i = 2..n-1~: compute ~c = cost[i] + min(a, b)~
3. Slide: ~a = b~, then ~b = c~
4. Return ~min(a, b)~ — the cheaper of the two final stairs

### Complexity

- **Time: O(n)** — one pass over the stairs
- **Space: O(1)** — two rolling variables carry the whole DP

> INTERVIEW: "Why is the answer not dp[n]?" — the top is a virtual, cost-free stair; you may leap onto it from either of
> the last two real stairs, so take their min.`,
        explanationHi: `### Ek line mein problem

Har stair pe khade hone ka ek **cost** hai. Start stair 0 ya stair 1 se kar sakte ho, aur ek baar mein 1 ya 2 stair chadh sakte ho. Top (last stair ke ek aage) tak **minimum total cost** mein pahunchna hai. ~cost = [10, 15, 20]~ pe answer **15** hai.

### Boring wala tarika

- Har raasta try karo (bina memory wala recursion) — har stair pe 2 choices
- **O(2^n)** raaste, aur same subproblems baar-baar solve hote hain

### Smart idea: jahan khade ho, wahan paisa do

Ise **toll wali seedhi** samjho. Jis stair pe *khade* ho uska toll dete ho, jis stair ke upar se jump maara uska nahi.

~dp[i]~ = stair ~i~ pe **pahunch ke khade hone** ka sabse sasta cost. Wahan tum ~i-1~ ya ~i-2~ se aaye ho, isliye:

==dp[i] = cost[i] + min(dp[i-1], dp[i-2])==

Ek trap hai: "top" last stair ke **ek aage** hai aur free hai. Last do stairs me se kisi bhi se finish kar sakte ho, isliye answer ~min(dp[n-1], dp[n-2])~ hai — **dp[n] nahi**.

### Dry run

~cost = [10, 15, 20]~:

| i | cost[i] | dp[i] = cost[i] + min(pichle do) |
|---|---|---|
| 0 | 10 | 10 (base) |
| 1 | 15 | 15 (base) |
| 2 | 20 | 20 + min(10, 15) = **30** |

Answer = ~min(dp[2], dp[1])~ = min(30, 15) = **15** — stair 1 se start, seedha top pe jump.

### Steps

1. Do base values rakho: ~a = cost[0]~, ~b = cost[1]~
2. ~i = 2..n-1~ tak: ~c = cost[i] + min(a, b)~ nikalo
3. Slide karo: ~a = b~, phir ~b = c~
4. Return ~min(a, b)~ — last do stairs me se sasta wala

### Complexity

- **Time: O(n)** — stairs pe ek pass
- **Space: O(1)** — do rolling variables poora DP le jaate hain

> INTERVIEW: "Answer dp[n] kyun nahi?" — top ek virtual, free stair hai; uspe last do stairs me se kisi se bhi jump maara
> ja sakta hai, isliye unka min lo.`,
        diagram: `cost = [10, 15, 20]

dp[0]=10  dp[1]=15
dp[2] = 20 + min(10,15) = 30
answer = min(30, 15) = 15`,
        memoryHook: `Pay where you stand; arrive from the cheaper predecessor.`,
        hint: `You can finish from the LAST stair or the second-to-last — what does that mean for the answer?`,
        tags: 'dsa, dp',
        difficulty: 'EASY',
        codeExample:
          'public int minCostClimbingStairs(int[] cost) {\n    int n = cost.length;\n    int a = cost[0], b = cost[1];\n    for (int i = 2; i < n; i++) {\n        int c = cost[i] + Math.min(a, b);\n        a = b;\n        b = c;\n    }\n    return Math.min(a, b);\n}',
      },
      {
        question: `House Robber (LC 198) — rob non-adjacent houses maximizing loot.`,
        answer: `Take/skip DP: ==dp[i] = max(dp[i-1], dp[i-2] + nums[i])==

- **Skip** house ~i~ → carry ~dp[i-1]~
- **Rob** house ~i~ → ~dp[i-2] + nums[i]~ (the neighbour is untouchable)
- Two rolling variables: **O(n) time, O(1) space**`,
        answerHi: `Take/skip DP: ==dp[i] = max(dp[i-1], dp[i-2] + nums[i])==

- Ghar ~i~ **chhodo** → ~dp[i-1]~ le jao
- Ghar ~i~ **looto** → ~dp[i-2] + nums[i]~ (padosi pe haath nahi)
- Do rolling variables: **O(n) time, O(1) space**`,
        explanation: `### Problem in one line

Houses in a line hold cash ~nums[i]~. You cannot rob two **adjacent** houses (alarm!). Maximise the loot. For ~[2, 7, 9, 3, 1]~ the answer is **12**.

### The boring way

- Try every legal subset of houses — recursion with a "skip" branch per house
- **O(2^n)** subsets; the choices explode even at 40 houses

### The smart idea: plan house by house

Be a **calm thief planning house by house**. Standing at house ~i~, you have exactly two possible lives:

- **Skip it** → keep the best loot from houses ~0..i-1~
- **Rob it** → ~i-1~ had to be skipped, so take best of ~0..i-2~ plus ~nums[i]~

==dp[i] = max(dp[i-1], dp[i-2] + nums[i])== — take whichever life is richer. This "take/skip" recurrence is one of the most reused ideas in interviews.

### Dry run

~nums = [2, 7, 9, 3, 1]~:

| house | value | skip it (prev best) | rob it (two-back + value) | new best |
|---|---|---|---|---|
| 0 | 2 | 0 | 0 + 2 = 2 | 2 |
| 1 | 7 | 2 | 0 + 7 = 7 | 7 |
| 2 | 9 | 7 | 2 + 9 = 11 | 11 |
| 3 | 3 | 11 | 7 + 3 = 10 | 11 |
| 4 | 1 | 11 | 11 + 1 = 12 | **12** |

Best = **12** — rob houses 0, 2, 4 (2 + 9 + 1).

### Steps

1. Start with ~skip = 0~, ~rob = 0~ (nothing robbed yet)
2. For each house value ~n~: compute ~cur = max(skip, rob + n)~
3. Shift: ~rob = skip~ (old best becomes the "two back"), ~skip = cur~
4. Return ~skip~ — the best loot over all houses

### Complexity

- **Time: O(n)** — one pass, one decision per house
- **Space: O(1)** — two variables replace the whole dp array

> INTERVIEW: "What if the street is a circle?" — House Robber II (LC 213): first and last become neighbours, so run this
> solver on two shortened lines and take the max.`,
        explanationHi: `### Ek line mein problem

Line mein gharon mein cash ~nums[i]~ hai. Do **padosi** ghar nahi loot sakte (alarm!). Loot maximize karo. ~[2, 7, 9, 3, 1]~ pe answer **12** hai.

### Boring wala tarika

- Har legal subset try karo — recursion mein har ghar pe "skip" branch
- **O(2^n)** subsets; 40 gharon pe hi sab phat jaata hai

### Smart idea: ghar-ghar planning

**Shaant chor bano, ghar-ghar planning karo.** Ghar ~i~ pe khade ho, sirf do zindagiyan hain:

- **Skip karo** → gharon ~0..i-1~ ka best loot jeb mein
- **Loot karo** → ~i-1~ to skip karna hi pada, isliye ~0..i-2~ ka best + ~nums[i]~

==dp[i] = max(dp[i-1], dp[i-2] + nums[i])== — jo zindagi ameer ho wahi lo. Yeh "take/skip" recurrence interviews mein sabse zyada reuse hoti hai.

### Dry run

~nums = [2, 7, 9, 3, 1]~:

| ghar | value | skip (ab tak ka best) | rob (do peeche + value) | naya best |
|---|---|---|---|---|
| 0 | 2 | 0 | 0 + 2 = 2 | 2 |
| 1 | 7 | 2 | 0 + 7 = 7 | 7 |
| 2 | 9 | 7 | 2 + 9 = 11 | 11 |
| 3 | 3 | 11 | 7 + 3 = 10 | 11 |
| 4 | 1 | 11 | 11 + 1 = 12 | **12** |

Best = **12** — ghar 0, 2, 4 looto (2 + 9 + 1).

### Steps

1. ~skip = 0~, ~rob = 0~ se shuru (abhi kuch nahi loota)
2. Har ghar ke value ~n~ pe: ~cur = max(skip, rob + n)~
3. Shift: ~rob = skip~ (purana best ab "do peeche" ban gaya), ~skip = cur~
4. Return ~skip~ — sab gharon ka best loot

### Complexity

- **Time: O(n)** — ek pass, har ghar ek decision
- **Space: O(1)** — do variables poore dp array ki jagah le lete hain

> INTERVIEW: "Agar street circle ho?" — House Robber II (LC 213): pehla-aakhri padosi ban jaate hain, isliye solver ko do
> chhoti lines pe chalao aur max lo.`,
        diagram: `nums = [2, 7, 9, 3, 1]

dp:  2   7   11  11  12

rob houses 0,2,4 → 2+9+1 = 12`,
        memoryHook: `Rob it (jump two back) or skip it (carry one back) — take the better life.`,
        hint: `If you rob house i, which is the nearest house you could have robbed before it?`,
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int rob(int[] nums) {\n    int skip = 0, rob = 0;\n    for (int n : nums) {\n        int cur = Math.max(skip, rob + n); // skip vs rob\n        rob = skip;\n        skip = cur;\n    }\n    return skip;\n}',
      },
      {
        question: `House Robber II (LC 213) — same as robber but houses are in a CIRCLE (first and last adjacent).`,
        answer: `First and last houses are neighbours — ==they can never both be robbed==. So:

- World A: run linear robber on ~0..n-2~ (last house out)
- World B: run it on ~1..n-1~ (first house out)
- Answer = **max(A, B)**; edge case ~n == 1~ → ~nums[0]~

Two runs of House Robber, **O(n)**.`,
        answerHi: `Pehla aur aakhri ghar ab padosi hain — ==dono kabhi saath nahi loot sakte==. Isliye:

- World A: line ~0..n-2~ pe robber chalao (aakhri bahar)
- World B: line ~1..n-1~ pe chalao (pehla bahar)
- Answer = **max(A, B)**; ~n == 1~ → ~nums[0]~

Linear House Robber do baar, **O(n)**.`,
        explanation: `### Problem in one line

Same robbery, but the street is a **circle** — the first and last houses are now neighbours. Maximise loot with no two adjacent robberies. For ~[2, 3, 2]~ the answer is **3**.

### The boring way

- Try every subset again, now with an extra "first vs last" conflict check — messy and exponential
- Validating the circle condition for every path is easy to get wrong

### The smart idea: cut the ring

Here is the peaceful trick. House 0 and house ~n-1~ sit next to each other, so ==they can never BOTH be robbed==. That leaves only two possible worlds:

- **World A**: never rob the last house → solve a straight line on houses ~0..n-2~
- **World B**: never rob the first house → solve a straight line on houses ~1..n-1~

Run normal House Robber on both lines and take the max. ==A circle becomes two lines.==

### Dry run

Now a 4-house circle, ~nums = [1, 2, 3, 1]~:

| world | line used | robber trace | best |
|---|---|---|---|
| A (drop last) | [1, 2, 3] | 1, 2, then max(2, 1+3) = 4 | **4** |
| B (drop first) | [2, 3, 1] | 2, 3, then max(3, 2+1) = 3 | 3 |

Answer = max(4, 3) = **4** — rob houses 0 and 2.

### Steps

1. Edge case: ~n == 1~ → that lone house is the answer
2. Run the linear robber on ~nums[0..n-2]~ (last house excluded)
3. Run it again on ~nums[1..n-1]~ (first house excluded)
4. Return the **max** of the two worlds

### Complexity

- **Time: O(n)** — two linear passes
- **Space: O(1)** — each pass rolls two variables

> INTERVIEW: "Why not also drop BOTH ends?" — a plan that robs neither end already lives inside world A, so the max of
> two worlds covers every valid plan.`,
        explanationHi: `### Ek line mein problem

Wahi robbery, par ab street **circle** hai — pehla aur aakhri ghar ek doosre ke padosi. Adjacent ke bina loot maximize karo. ~[2, 3, 2]~ pe answer **3** hai.

### Boring wala tarika

- Har subset try karo, upar se "pehla vs aakhri" conflict check — ghinona aur exponential
- Har raaste ke liye circle condition verify karna aasan nahi

### Smart idea: ring ko kaato

Tameez wala trick: ghar 0 aur ghar ~n-1~ ab bagal mein hain, isliye ==dono kabhi saath nahi loot sakte==. Matlab sirf do duniya ban sakti hain:

- **World A**: aakhri ghar mat looto → gharon ~0..n-2~ ki seedhi line pe normal robber
- **World B**: pehla ghar mat looto → gharon ~1..n-1~ ki line pe robber

Dono lines pe normal House Robber chalao aur max le lo. ==Circle do lines ban gaya.==

### Dry run

Ab 4 gharon ka circle, ~nums = [1, 2, 3, 1]~:

| duniya | line | robber trace | best |
|---|---|---|---|
| A (aakhri bahar) | [1, 2, 3] | 1, 2, phir max(2, 1+3) = 4 | **4** |
| B (pehla bahar) | [2, 3, 1] | 2, 3, phir max(3, 2+1) = 3 | 3 |

Answer = max(4, 3) = **4** — ghar 0 aur 2 looto.

### Steps

1. Edge case: ~n == 1~ → wahi akela ghar answer hai
2. Linear robber chalao ~nums[0..n-2]~ pe (aakhri excluded)
3. Phir ~nums[1..n-1]~ pe chalao (pehla excluded)
4. Dono ka **max** return karo

### Complexity

- **Time: O(n)** — do linear passes
- **Space: O(1)** — har pass do variables roll karta hai

> INTERVIEW: "Dono ends hata ke kyun nahi try karte?" — jo plan koi end nahi looteta woh world A mein pehle se hai; do
> duniyon ka max har valid plan cover karta hai.`,
        diagram: `nums = [2, 3, 2]  (circle)

option A: houses [2, 3] → 3
option B: houses [3, 2] → 3
answer 3 (cannot take both 2s)`,
        memoryHook: `A circle is two lines: one without the tail, one without the head.`,
        hint: `Since house 0 and house n-1 cannot both be robbed, what two smaller problems cover all cases?`,
        tags: 'dsa, dp',
        difficulty: 'MEDIUM',
        codeExample:
          'public int rob(int[] nums) {\n    int n = nums.length;\n    if (n == 1) return nums[0];\n    return Math.max(robLine(nums, 0, n - 2), robLine(nums, 1, n - 1));\n}\n\nprivate int robLine(int[] nums, int lo, int hi) {\n    int rob = 0, skip = 0;\n    for (int i = lo; i <= hi; i++) {\n        int cur = Math.max(skip, rob + nums[i]);\n        rob = skip;\n        skip = cur;\n    }\n    return skip;\n}',
      },
      {
        question: `Longest Palindromic Substring (LC 5) — return the longest palindromic substring.`,
        answer: `**Expand around center**: every palindrome has a middle — a letter (odd) or a gap (even).

- Only **2n − 1 centers** exist; expand each outwards while chars match
- Track the longest span
- ==O(n^2) time, O(1) space== — Manacher's O(n) exists; name-drop it`,
        answerHi: `**Center se expand karo**: har palindrome ka beech hota hai — ya koi letter (odd) ya do letters ke beech ka gap (even).

- Total sirf **2n − 1 centers**; har center se bahar badho jab tak match ho
- Sabse lamba span track karo
- ==O(n^2) time, O(1) space== — Manacher ka O(n) bhi hai; naam batana kaafi hai`,
        explanation: `### Problem in one line

Find the longest chunk of ~s~ that reads the same forwards and backwards. For ~s = "babad"~ the answer is ~"bab"~ (~"aba"~ is equally long and also accepted).

### The boring way

- Check every substring for palindrome-ness
- ~O(n^2)~ substrings × ~O(n)~ check each = **O(n^3)** — painful for long strings
- A ~dp[i][j]~ table ("is s[i..j] a palindrome?") reaches O(n^2) but eats O(n^2) space

### The smart idea: grow from the middle

Every palindrome has a **center** — either a letter (~"aba"~) or a crack between letters (~"abba"~). A string of length ~n~ has exactly **2n − 1 centers**.

So instead of enumerating substrings, ==enumerate centers and expand outwards== while the characters mirror each other. Like ripples in a pond that stop when the banks mismatch.

### Dry run

~s = "babad"~ (best starts as ~"b"~):

| i | odd center (i, i) | even center (i, i+1) | best so far |
|---|---|---|---|
| 0 | "b" (len 1) | b vs a ✗ | "b" |
| 1 | "bab" (len 3) | a vs b ✗ | "bab" |
| 2 | "aba" (len 3) | b vs a ✗ | "bab" (first wins) |
| 3 | "a" (len 1) | a vs d ✗ | "bab" |
| 4 | "d" (len 1) | d vs — ✗ | "bab" |

Return **"bab"** — length 3. (At ~i = 2~, ~"aba"~ ties the record, but the code keeps the first winner.)

### Steps

1. For every index ~i~, try both centers: ~(i, i)~ for odd, ~(i, i+1)~ for even
2. Expand ~l--~, ~r++~ while ~s[l] == s[r]~ and both stay in bounds
3. After the loop the palindrome is ~s[l+1 .. r-1]~, length ~r - l - 1~
4. Keep the longest seen; return it at the end

### Complexity

- **Time: O(n^2)** — 2n − 1 centers, each expanding up to n/2 steps
- **Space: O(1)** — just two pointers, no table

> INTERVIEW: "Can you beat O(n^2)?" — Manacher's algorithm does O(n), but almost nobody is asked to code it; knowing it
> exists is the senior signal.`,
        explanationHi: `### Ek line mein problem

~s~ ka sabse lamba tukda dhundo jo aage-peeche same padhe. ~s = "babad"~ pe answer ~"bab"~ hai (~"aba"~ bhi utna hi lamba hai, woh bhi chalega).

### Boring wala tarika

- Har substring check karo palindrome hai ya nahi
- ~O(n^2)~ substrings × har ek pe ~O(n)~ check = **O(n^3)** — lambi strings pe torture
- ~dp[i][j]~ table ("kya s[i..j] palindrome hai?") isse O(n^2) kar deta hai par O(n^2) space kha jaata hai

### Smart idea: beech se grow karo

Har palindrome ka ek **center** hota hai — ya koi letter (~"aba"~) ya do letters ke beech ka gap (~"abba"~). Length ~n~ ki string mein exactly **2n − 1 centers** hote hain.

Isliye substrings gino mat — ==centers gino aur bahar ki taraf expand karo== jab tak characters mirror karte hain. Talaab mein ek kendra se phailti ripples jaisa — jab tak kinare match karte rahen.

### Dry run

~s = "babad"~ (best shuru mein ~"b"~):

| i | odd center (i, i) | even center (i, i+1) | ab tak ka best |
|---|---|---|---|
| 0 | "b" (len 1) | b vs a ✗ | "b" |
| 1 | "bab" (len 3) | a vs b ✗ | "bab" |
| 2 | "aba" (len 3) | b vs a ✗ | "bab" (pehla jeeta) |
| 3 | "a" (len 1) | a vs d ✗ | "bab" |
| 4 | "d" (len 1) | d vs — ✗ | "bab" |

Return **"bab"** — length 3. (~i = 2~ pe ~"aba"~ barabari karta hai, par code pehla winner yaad rakhta hai.)

### Steps

1. Har index ~i~ pe dono centers try karo: ~(i, i)~ odd, ~(i, i+1)~ even
2. ~l--~, ~r++~ karte raho jab tak ~s[l] == s[r]~ aur dono bounds ke andar
3. Loop ke baad palindrome hai ~s[l+1 .. r-1]~, length ~r - l - 1~
4. Sabse lamba yaad rakho; end mein return karo

### Complexity

- **Time: O(n^2)** — 2n − 1 centers, har ek n/2 tak expand ho sakta hai
- **Space: O(1)** — bas do pointers, koi table nahi

> INTERVIEW: "O(n^2) se better?" — Manacher's algorithm O(n) karta hai, par code likhwana kisi se expect nahi hota; naam
> pata hona hi senior signal hai.`,
        diagram: `s = "babad"

center at i=1 (a): b-a-b ✓ → "bab"
center at i=2 (b): a-b-a ✓ → "aba"

odd centers:  b a b a d
even gaps:    ^ ^ ^ ^

best "bab" (or "aba"), len 3`,
        memoryHook: `Stand on every letter and every crack between letters; grow outward symmetrically.`,
        hint: `How many distinct "centers" can a palindrome have in a string of length n?`,
        tags: 'dsa, dp, palindrome, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public String longestPalindrome(String s) {\n    int[] best = {0, 0};\n    for (int i = 0; i < s.length(); i++) {\n        expand(s, i, i, best);     // odd\n        expand(s, i, i + 1, best); // even\n    }\n    return s.substring(best[0], best[0] + best[1]);\n}\n\nprivate void expand(String s, int l, int r, int[] best) {\n    while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) { l--; r++; }\n    int len = r - l - 1;\n    if (len > best[1]) { best[0] = l + 1; best[1] = len; }\n}',
      },
      {
        question: `Palindromic Substrings (LC 647) — count all palindromic substrings.`,
        answer: `Same expand-around-center, but **count instead of track max**:

- Every matching expansion step ~(l, r)~ is itself one palindrome
- Sum the successful steps over all **2n − 1 centers**
- ==O(n^2) time, O(1) space==`,
        answerHi: `Wahi expand-around-center, par max ki jagah **COUNT** karo:

- Expansion ka har matching step ~(l, r)~ khud ek palindrome hai
- Saare **2n − 1 centers** ke steps jod do
- ==O(n^2) time, O(1) space==`,
        explanation: `### Problem in one line

Count **all** substrings of ~s~ that are palindromes (single letters count). For ~s = "aaa"~ the answer is **6**.

### The boring way

- Generate all ~O(n^2)~ substrings, test each in ~O(n)~
- **O(n^3)** total — the same pain as the previous problem

### The smart idea: every expansion step is a palindrome

Reuse expand-around-center, but change what you count. Here is the beautiful part: while expanding from a center, each time ~s[l] == s[r]~, ==that step itself is one new palindrome== (~s[l..r]~).

So each center does not return "the longest" — it returns **how many successful steps it took**. Sum those over all 2n − 1 centers.

### Dry run

~s = "aaa"~:

| i | odd (i, i) finds | even (i, i+1) finds | running count |
|---|---|---|---|
| 0 | "a" → 1 | "aa" → 1 | 2 |
| 1 | "a", "aaa" → 2 | "aa" → 1 | 5 |
| 2 | "a" → 1 | (out of range) → 0 | **6** |

Six palindromes: three "a", two "aa", one "aaa".

### Steps

1. For each index ~i~, expand from ~(i, i)~ and count every match
2. Expand from ~(i, i+1)~ and count again
3. Add both counts to the total
4. After the loop, return the total

### Complexity

- **Time: O(n^2)** — 2n − 1 centers, each expanding up to n/2
- **Space: O(1)** — counters only

> INTERVIEW: "Count the longest palindromic *subsequence* instead?" — different tool: interval DP ~dp[i][j]~ (LC 516);
> center expansion fails because subsequence letters need not be contiguous.`,
        explanationHi: `### Ek line mein problem

~s~ ke **saare** palindrome substrings gino (single letters bhi count hote hain). ~s = "aaa"~ pe answer **6** hai.

### Boring wala tarika

- Saare ~O(n^2)~ substrings banao, har ek ko ~O(n)~ mein test karo
- Total **O(n^3)** — pichle problem wahi dard hai

### Smart idea: har expansion step ek palindrome hai

Wahi expand-around-center use karo, bas ginti badal do. Pyara hissa yeh hai: center se expand karte waqt jab bhi ~s[l] == s[r]~ milta hai, ==to woh step khud hi ek naya palindrome hai== (~s[l..r]~).

Isliye har center "sabse lamba" nahi deta — woh deta hai **kitne successful steps hue**. Saare 2n − 1 centers ke steps jod do.

### Dry run

~s = "aaa"~:

| i | odd (i, i) mila | even (i, i+1) mila | total ab tak |
|---|---|---|---|
| 0 | "a" → 1 | "aa" → 1 | 2 |
| 1 | "a", "aaa" → 2 | "aa" → 1 | 5 |
| 2 | "a" → 1 | (range ke bahar) → 0 | **6** |

Chhe palindromes: teen "a", do "aa", ek "aaa".

### Steps

1. Har index ~i~ pe ~(i, i)~ se expand karo aur har match gino
2. ~(i, i+1)~ se expand karke phir gino
3. Dono counts total mein jodo
4. Loop ke baad total return karo

### Complexity

- **Time: O(n^2)** — 2n − 1 centers, har ek n/2 tak expand
- **Space: O(1)** — bas counters

> INTERVIEW: "Longest palindromic *subsequence* ka count?" — alag tool: interval DP ~dp[i][j]~ (LC 516); center expansion
> fail hota hai kyunki subsequence ke letters contiguous nahi hote.`,
        diagram: `s = "aaa"

center 0: "a" (1)
gap 0-1: "aa" (1)
center 1: "a", "aaa" (2)
gap 1-2: "aa" (1)
center 2: "a" (1)

total 6`,
        memoryHook: `Every successful outward step is one more palindrome born.`,
        hint: `When characters match during expansion, how many NEW palindromes did that step create?`,
        tags: 'dsa, dp, palindrome',
        difficulty: 'MEDIUM',
        codeExample:
          'public int countSubstrings(String s) {\n    int count = 0;\n    for (int i = 0; i < s.length(); i++) {\n        count += expand(s, i, i);\n        count += expand(s, i, i + 1);\n    }\n    return count;\n}\n\nprivate int expand(String s, int l, int r) {\n    int cnt = 0;\n    while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {\n        cnt++; l--; r++;\n    }\n    return cnt;\n}',
      },
      {
        question: `Decode Ways (LC 91) — "12" decodes as "AB" or "L"; count decode ways of a digit string.`,
        answer: `**Stairs with a bouncer**: take 1 digit or 2 digits, but only if the decode is legal.

- Single ~"1".."9"~ → ~dp[i-1]~; pair ~"10".."26"~ → ~dp[i-2]~
- ==dp[i] = single-ways + pair-ways== — zeros decide life or death
- **O(n) time, O(1) space**`,
        answerHi: `**Bouncer wali stairs**: 1 digit ya 2 digit uthao, par tabhi jab decoding valid ho.

- Single ~"1".."9"~ → ~dp[i-1]~; pair ~"10".."26"~ → ~dp[i-2]~
- ==dp[i] = single ke ways + pair ke ways== — zero sab decide karta hai
- **O(n) time, O(1) space**`,
        explanation: `### Problem in one line

A digit string maps to letters (~1→A~ … ~26→Z~). Count the ways to decode it. For ~"226"~ the answer is **3**: ~"2|2|6"~, ~"22|6"~, ~"2|26"~.

### The boring way

- Recurse: at each position, take 1 digit or 2 digits
- Two branches per position → **O(2^n)**; the same prefixes get re-decoded forever

### The smart idea: stairs with a bouncer

This is **Climbing Stairs with a bouncer** at the door. Each step (1 digit or 2 digits) is allowed only if the bouncer accepts it:

- 1 digit is valid when it is ~"1".."9"~ (never ~"0"~ alone)
- 2 digits are valid when the pair is ~10..26~

==dp[i] = (single ok ? dp[i-1]) + (pair ok ? dp[i-2])==. Zeros are the whole trap: ~"0"~ alone is invalid, ~"10"~ works only as a pair, ~"30"~ kills everything after it.

### Dry run

~s = "226"~ (start: ~dp[0] = 1~ for the empty prefix, ~dp[1] = 1~ for ~"2"~):

| i | char | single digit ok? | pair ok? | dp |
|---|---|---|---|---|
| 1 | 2 | "2" ✓ → +1 | "22" ✓ → +1 | dp[2] = 2 |
| 2 | 6 | "6" ✓ → +2 | "26" ✓ → +1 | dp[3] = **3** |

> WARNING: try ~"100"~ — at the final ~"0"~, single ✗ and pair ~"00"~ ✗, so ~cur = 0~ and the code returns
> **0** right there. Zero handling is the real test of this problem.

### Steps

1. If the first char is ~'0'~ → return 0 immediately
2. Seed ~prev2 = 1~ (empty prefix), ~prev1 = 1~ (first char decodes)
3. For each next char: start ~cur = 0~; add ~prev1~ if the single digit is 1-9; add ~prev2~ if the pair is 10-26
4. If ~cur == 0~ the string is dead → return 0
5. Slide ~prev2 = prev1~, ~prev1 = cur~; return ~prev1~

### Complexity

- **Time: O(n)** — one pass over the digits
- **Space: O(1)** — two rolling variables

> INTERVIEW: "What does "06" return?" — 0 instantly: a leading zero never decodes (the code's first check). And "27"?
> Only 2 and 7 separately — 27 > 26, so no pair.`,
        explanationHi: `### Ek line mein problem

Ek digit string letters mein map hoti hai (~1→A~ … ~26→Z~). Decode karne ke total tarike gino. ~"226"~ pe answer **3** hai: ~"2|2|6"~, ~"22|6"~, ~"2|26"~.

### Boring wala tarika

- Recursion: har position pe 1 digit ya 2 digits uthao
- Har position pe do branches → **O(2^n)**; same prefixes baar-baar decode hote hain

### Smart idea: bouncer wali stairs

Yeh **bouncer wali Climbing Stairs** hai. Har step (1 digit ya 2 digit) tabhi allowed hai jab bouncer use accept kare:

- 1 digit valid jab woh ~"1".."9"~ ho (akela ~"0"~ kabhi nahi)
- 2 digits valid jab pair ~10..26~ ho

==dp[i] = (single ok ? dp[i-1]) + (pair ok ? dp[i-2])==. Zero poora trap hai: ~"0"~ akela invalid, ~"10"~ sirf pair mein chalta hai, ~"30"~ aage ki poori string ko maar deta hai.

### Dry run

~s = "226"~ (start: ~dp[0] = 1~ khaali prefix ke liye, ~dp[1] = 1~ ~"2"~ ke liye):

| i | char | single digit ok? | pair ok? | dp |
|---|---|---|---|---|
| 1 | 2 | "2" ✓ → +1 | "22" ✓ → +1 | dp[2] = 2 |
| 2 | 6 | "6" ✓ → +2 | "26" ✓ → +1 | dp[3] = **3** |

> WARNING: ~"100"~ try karo — aakhri ~"0"~ pe single ✗ aur pair ~"00"~ ✗, to ~cur = 0~ aur code wahin **0** return kar
> deta hai. Zero handling hi is problem ka asli test hai.

### Steps

1. Pehla char ~'0'~ hai → turant 0 return karo
2. ~prev2 = 1~ (khaali prefix), ~prev1 = 1~ (pehla char decode hota hai) rakho
3. Har agle char pe: ~cur = 0~ se shuru; single 1-9 ho to ~prev1~ jodo; pair 10-26 ho to ~prev2~ jodo
4. ~cur == 0~ → string dead, 0 return karo
5. ~prev2 = prev1~, ~prev1 = cur~; end mein ~prev1~ return karo

### Complexity

- **Time: O(n)** — digits pe ek pass
- **Space: O(1)** — do rolling variables

> INTERVIEW: ""06" kya return karega?" — turant 0: leading zero kabhi decode nahi hota (code ka pehla check yahi hai).
> Aur "27"? Sirf 2 aur 7 alag-alag — 27 > 26, pair nahi banta.`,
        diagram: `s = "226"

dp[0]=1, dp[1]=1 ("2")
dp[2]: "2" ✓ → 1; "22" ✓ → 1 → 2
dp[3]: "6" ✓ → 2; "26" ✓ → 1 → 3

3 ways: B-B-F, B-Z, V-F`,
        memoryHook: `Take one digit or two — but only when the decoder accepts them.`,
        hint: `Which two-digit numbers are valid decodings, and what breaks when a zero appears?`,
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int numDecodings(String s) {\n    if (s.charAt(0) == \'0\') return 0;\n    int prev2 = 1, prev1 = 1;\n    for (int i = 1; i < s.length(); i++) {\n        int cur = 0;\n        if (s.charAt(i) != \'0\') cur += prev1;\n        int two = (s.charAt(i - 1) - \'0\') * 10 + (s.charAt(i) - \'0\');\n        if (two >= 10 && two <= 26) cur += prev2;\n        if (cur == 0) return 0;\n        prev2 = prev1;\n        prev1 = cur;\n    }\n    return prev1;\n}',
      },
      {
        question: `Coin Change (LC 322) — fewest coins summing to amount (unlimited supply); -1 if impossible.`,
        answer: `**Unbounded knapsack**: ~dp[a] = 1 + min(dp[a - coin])~ over all coins.

- ~dp[0] = 0~; unreachable amounts stay "infinity" (~amount + 1~)
- Greedy **fails**: [1,3,4] amount 6 → 4+1+1 (3 coins) vs optimal 3+3 (2)
- ==O(amount × coins) time, O(amount) space==`,
        answerHi: `**Unbounded knapsack**: ~dp[a] = 1 + min(dp[a - coin])~ — har coin try karo.

- ~dp[0] = 0~; jo amount nahi banta woh "infinity" (~amount + 1~) rehta hai
- Greedy **fail** hota hai: [1,3,4] amount 6 → 4+1+1 (3 coins) vs optimal 3+3 (2)
- ==O(amount × coins) time, O(amount) space==`,
        explanation: `### Problem in one line

Coins of given values, **unlimited supply** of each. Pay exactly ~amount~ using the **fewest coins**; impossible → ~-1~. For ~coins = [1, 3, 4]~, ~amount = 6~ the answer is **2** (3 + 3).

### The boring way

- Greedy: always grab the biggest coin that fits. Sounds smart, fails hard
- [1, 3, 4], amount 6: greedy takes 4 + 1 + 1 = **3 coins**, but 3 + 3 = **2 coins** exists
- Brute-force recursion over coin combos is exponential on top of that

### The smart idea: cheapest last coin

Picture a row of **lockers** labelled 0..amount. Locker ~a~ stores the fewest coins that make exactly ~a~.

To fill locker ~a~, ask each coin ~c~: "you were the *last* coin — how many coins did the rest need?" That answer is ~dp[a - c]~. So:

==dp[a] = 1 + min(dp[a - c]) over every coin c that fits==

Start with ~dp[0] = 0~ (zero coins make zero) and everything else "infinity". This is the classic **unbounded knapsack** — each coin is reusable any number of times.

### Dry run

~coins = [1, 3, 4]~, ~amount = 6~:

| a | best combo | dp[a] |
|---|---|---|
| 1 | 1 | 1 |
| 2 | 1+1 | 2 |
| 3 | 3 | 1 |
| 4 | 4 | 1 |
| 5 | 1+4 | 2 |
| 6 | 3+3 | **2** |

Check: ~dp[6] = 1 + min(dp[5], dp[3], dp[2]) = 1 + min(2, 1, 2) = 2~. Greedy's 3 coins was a trap.

### Steps

1. Create ~dp[0..amount]~, fill with ~amount + 1~ (our "infinity")
2. Set ~dp[0] = 0~
3. For each ~a~ from 1 to ~amount~, for each coin ~c <= a~: ~dp[a] = min(dp[a], dp[a-c] + 1)~
4. If ~dp[amount]~ is still "infinity" → return ~-1~; else return it

### Complexity

- **Time: O(amount × coins)** — every amount tries every coin once
- **Space: O(amount)** — one DP array

> INTERVIEW: "When IS greedy correct?" — only for canonical coin systems like {1, 5, 10, 25} (Indian/US coins). Arbitrary
> sets need the DP; quote the [1, 3, 4] amount-6 counterexample.`,
        explanationHi: `### Ek line mein problem

Diye gaye coins, har ek ka **unlimited supply**. ~amount~ exactly bharo, **sabse kam coins** mein; na ho paye to ~-1~. ~coins = [1, 3, 4]~, ~amount = 6~ pe answer **2** hai (3 + 3).

### Boring wala tarika

- Greedy: hamesha sabse bada coin uthao jo fit ho. Sunne mein smart, fail hone mein brutal
- [1, 3, 4], amount 6: greedy 4 + 1 + 1 = **3 coins**, par 3 + 3 = **2 coins** possible hai
- Upar se brute-force recursion bhi exponential hai

### Smart idea: sabse sasta aakhri coin

0 se amount tak label wale **lockers** ki line socho. Locker ~a~ mein rakha hai: exactly ~a~ banane ke liye **kitne coins** chahiye.

Locker ~a~ bharne ke liye har coin ~c~ se poocho: "tum *aakhri* coin the — baaki sab ne kitne use kiye?" Woh answer hai ~dp[a - c]~. Isliye:

==dp[a] = 1 + min(dp[a - c]) — jo coin fit ho uske liye==

~dp[0] = 0~ (zero banane ke liye zero coins) aur baaki sab "infinity" se shuru. Yeh classic **unbounded knapsack** hai — har coin baar-baar use ho sakta hai.

### Dry run

~coins = [1, 3, 4]~, ~amount = 6~:

| a | best combo | dp[a] |
|---|---|---|
| 1 | 1 | 1 |
| 2 | 1+1 | 2 |
| 3 | 3 | 1 |
| 4 | 4 | 1 |
| 5 | 1+4 | 2 |
| 6 | 3+3 | **2** |

Check: ~dp[6] = 1 + min(dp[5], dp[3], dp[2]) = 1 + min(2, 1, 2) = 2~. Greedy ka 3 coins sirf ek trap tha.

### Steps

1. ~dp[0..amount]~ banao, sab jagah ~amount + 1~ (humara "infinity") bharo
2. ~dp[0] = 0~ set karo
3. Har ~a~ = 1..amount ke liye, har coin ~c <= a~: ~dp[a] = min(dp[a], dp[a-c] + 1)~
4. ~dp[amount]~ ab bhi "infinity" → ~-1~ return karo; warna wahi return karo

### Complexity

- **Time: O(amount × coins)** — har amount har coin ko ek baar try karta hai
- **Space: O(amount)** — ek DP array

> INTERVIEW: "Greedy kab SAHI hai?" — sirf canonical coins pe jaise {1, 5, 10, 25} (Indian/US coins). Arbitrary sets ke
> liye DP chahiye; [1, 3, 4] amount-6 wala counterexample quote karo.`,
        diagram: `coins=[1,3,4], amount=6

dp:  0  1  2  3  4  5  6
     0  1  2  1  1  2  2

dp[6] = 1+min(dp[5],dp[3],dp[2]) = 2 (3+3)
greedy would give 3 ✗`,
        memoryHook: `Ask every amount: "which coin got me here cheapest?"`,
        hint: `Why does always taking the largest coin fail on coins {1,3,4}, amount 6?`,
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int coinChange(int[] coins, int amount) {\n    int[] dp = new int[amount + 1];\n    Arrays.fill(dp, amount + 1);\n    dp[0] = 0;\n    for (int a = 1; a <= amount; a++)\n        for (int c : coins)\n            if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);\n    return dp[amount] > amount ? -1 : dp[amount];\n}',
      },
      {
        question: `Maximum Product Subarray (LC 152) — max product of a contiguous subarray (negatives and zeros).`,
        answer: `Track **both** the max and the min product ending here:

- Candidates each step: ~num~, ~maxHere × num~, ~minHere × num~
- A negative flips roles — ==the old min becomes the new max==
- ~num~ alone is a candidate, so zeros reset for free
- **O(n) time, O(1) space**`,
        answerHi: `Ab tak ka **max AUR min product** dono track karo:

- Har step ke candidates: ~num~, ~maxHere × num~, ~minHere × num~
- Negative aane pe roles palat jaate hain — ==purana min naya max ban sakta hai==
- ~num~ akela bhi candidate hai, to zero ka reset free mein hota hai
- **O(n) time, O(1) space**`,
        explanation: `### Problem in one line

Find the contiguous subarray with the **largest product**. Negatives flip signs and zeros wipe everything. For ~[2, 3, -2, 4]~ the answer is **6** (2 × 3).

### The boring way

- Compute the product of every subarray — ~O(n^2)~ subarrays, each extendable in O(1)
- Correct, but ~O(n^2)~ is a lot; interviewers want the one-pass idea

### The smart idea: carry the hero and the villain

A single running product is not enough, because **a negative number swaps roles**: today's worst product can become tomorrow's best.

So walk the array carrying **two bags**:

- ~maxHere~ — biggest product ending at the current index
- ~minHere~ — smallest product ending here

Each step, the candidates are ~num~, ~maxHere × num~, ~minHere × num~ — the max refills the hero bag, the min the villain bag. ==The villain is fuel: the next negative turns it into a hero.== Zeros need no special case — ~num~ alone is always a candidate, so the run restarts by itself.

### Dry run

~nums = [2, 3, -2, 4]~:

| i | num | new maxHere | new minHere | best |
|---|---|---|---|---|
| 0 | 2 | 2 | 2 | 2 |
| 1 | 3 | max(3, 6, 6) = 6 | min(3, 6, 6) = 3 | 6 |
| 2 | -2 | max(-2, -12, -6) = -2 | min(-2, -12, -6) = -12 | 6 |
| 3 | 4 | max(4, -8, -48) = 4 | min(4, -8, -48) = -48 | **6** |

Bonus: ~[-2, 3, -4]~ → at the final ~-4~, the villain ~minHere = -6~ times ~-4~ gives **24** — the villain saved the day.

### Steps

1. Seed ~maxHere = minHere = best = nums[0]~
2. For each next ~num~, build the candidates ~num~, ~maxHere × num~, ~minHere × num~
3. New ~maxHere~ = max of candidates; new ~minHere~ = min of candidates
4. Update ~best~ with ~maxHere~; return ~best~

### Complexity

- **Time: O(n)** — single pass, constant work per element
- **Space: O(1)** — two bags, one trophy

> INTERVIEW: "Why does plain Kadane fail here?" — because with products the *minimum* is valuable information: a
> negative prefix is not dead weight, it is a loaded spring.`,
        explanationHi: `### Ek line mein problem

Contiguous subarray dhundo jiska **product sabse bada** ho. Negatives sign palat dete hain, zeros sab mita dete hain. ~[2, 3, -2, 4]~ pe answer **6** hai (2 × 3).

### Boring wala tarika

- Har subarray ka product nikaalo — ~O(n^2)~ subarrays
- Sahi chalta hai, par ~O(n^2)~ bahut hai; interviewer one-pass idea chahta hai

### Smart idea: hero aur villain dono uthao

Sirf ek running product kaafi nahi, kyunki **negative number roles palat deta hai**: aaj ka worst product kal ka best ban sakta hai.

Isliye array chalte waqt **do bags** ke saath chalo:

- ~maxHere~ — current index pe khatam hone wala sabse bada product
- ~minHere~ — current index pe khatam hone wala sabse chhota product

Har step ke candidates: ~num~, ~maxHere × num~, ~minHere × num~ — max se hero bag bharta hai, min se villain bag. ==Villain fuel hai: agla negative use hero bana deta hai.== Zero ka special case nahi chahiye — ~num~ akela hamesha candidate hai, isliye run apne aap restart ho jaata hai.

### Dry run

~nums = [2, 3, -2, 4]~:

| i | num | naya maxHere | naya minHere | best |
|---|---|---|---|---|
| 0 | 2 | 2 | 2 | 2 |
| 1 | 3 | max(3, 6, 6) = 6 | min(3, 6, 6) = 3 | 6 |
| 2 | -2 | max(-2, -12, -6) = -2 | min(-2, -12, -6) = -12 | 6 |
| 3 | 4 | max(4, -8, -48) = 4 | min(4, -8, -48) = -48 | **6** |

Bonus: ~[-2, 3, -4]~ → aakhri ~-4~ pe villain ~minHere = -6~ aur ~-4~ ka product **24** deta hai — villain hi din bacha laya.

### Steps

1. ~maxHere = minHere = best = nums[0]~ se shuru karo
2. Har agle ~num~ pe candidates banao: ~num~, ~maxHere × num~, ~minHere × num~
3. Naya ~maxHere~ = candidates ka max; naya ~minHere~ = min
4. ~best~ ko ~maxHere~ se update karo; end mein ~best~ return karo

### Complexity

- **Time: O(n)** — ek pass, har element pe constant kaam
- **Space: O(1)** — do bags, ek trophy

> INTERVIEW: "Plain Kadane yahan fail kyun hota hai?" — kyunki products mein *minimum* bhi valuable information hai:
> negative prefix dead weight nahi, loaded spring hai.`,
        diagram: `nums = [2, 3, -2, 4]

i:     2    3     -2     4
max:   2    6      -2    4
min:   2    3     -12   -48

answer 6 (2×3)
[-2,3,-4]: min -6 × -4 → max 24!`,
        memoryHook: `A big negative min is a loaded spring — the next negative fires it into a max.`,
        hint: `If the next number is negative, which previous product suddenly becomes the biggest?`,
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int maxProduct(int[] nums) {\n    int maxHere = nums[0], minHere = nums[0], best = nums[0];\n    for (int i = 1; i < nums.length; i++) {\n        int n = nums[i];\n        int candMax = Math.max(n, Math.max(maxHere * n, minHere * n));\n        minHere = Math.min(n, Math.min(maxHere * n, minHere * n));\n        maxHere = candMax;\n        best = Math.max(best, maxHere);\n    }\n    return best;\n}',
      },
      {
        question: `Word Break (LC 139) — can s be segmented into dictionary words (reuse allowed)?`,
        answer: `Segmentation DP: ~dp[i]~ = "first ~i~ chars can be built from dictionary words".

- ~dp[i]~ true if some ~dp[j]~ is true AND ~s[j..i)~ is a word
- ~dp[0] = true~; only look back ~maxLen~ characters
- ==Answer = dp[n]== — words may be reused freely`,
        answerHi: `Segmentation DP: ~dp[i]~ = "kya pehle ~i~ characters dictionary words se ban sakte hain?"

- ~dp[i]~ true agar koi ~j~ aisa ho ki ~dp[j]~ true ho AUR ~s[j..i)~ word ho
- ~dp[0] = true~; sirf ~maxLen~ tak peeche dekho
- ==Answer = dp[n]== — words dobara use ho sakte hain`,
        explanation: `### Problem in one line

Can ~s~ be cut into pieces where **every piece is a dictionary word**? Words may be reused. ~s = "leetcode"~ with dict ~{leet, code}~ → **true**.

### The boring way

- Recurse from index 0: try every dictionary word as a prefix, repeat on the rest
- The same suffixes get re-checked over and over → **exponential** in the worst case

### The smart idea: buildable prefixes

Think of a **train track under construction**. ~dp[i]~ answers: "can the first ~i~ characters be fully covered by words?"

To decide ~dp[i]~, look backwards: is there a cut point ~j~ where the track up to ~j~ is already buildable (**dp[j] = true**) AND the fresh piece ~s[j..i)~ is a dictionary word?

==dp[i] = any (dp[j] && dict contains s[j..i))==, with ~dp[0] = true~ (an empty track needs no words). Since no dictionary word is longer than ~maxLen~, ~j~ only needs to look back that far.

### Dry run

~s = "leetcode"~, dict = ~{leet, code}~, maxLen = 4:

| i | cut tried (j) | dp[i] |
|---|---|---|
| 4 | dp[0] && "leet" ✓ | true |
| 8 | dp[4] && "code" ✓ | true |

(dp[1..3] and dp[5..7] stay false — no word matches.) Return ~dp[8]~ = **true**.

### Steps

1. Put the dictionary into a ~HashSet~ for O(1) lookups; note ~maxLen~
2. Set ~dp[0] = true~; the rest start false
3. For each ~i~, try every cut ~j~ within ~maxLen~ of ~i~
4. If ~dp[j]~ is true and ~s[j..i)~ is a word → ~dp[i] = true~, stop trying
5. Return ~dp[s.length()]~

### Complexity

- **Time: O(n × maxLen^2)** — each position tries ≤ maxLen cuts, each substring costs ≤ maxLen
- **Space: O(n)** — the dp array plus the word set

> INTERVIEW: "Now return the actual sentences" — Word Break II (LC 140): use this DP to know buildable prefixes, then
> backtrack through the cuts collecting words.`,
        explanationHi: `### Ek line mein problem

Kya ~s~ aise tukdon mein kata ja sakta hai ki **har tukda dictionary word** ho? Words dobara use ho sakte hain. ~s = "leetcode"~, dict ~{leet, code}~ → **true**.

### Boring wala tarika

- Index 0 se recursion: har dictionary word ko prefix maan ke baaki string pe repeat karo
- Same suffixes baar-baar check hote hain → worst case **exponential**

### Smart idea: banne-wale prefixes

**Ban rahi railway track** samjho. ~dp[i]~ batata hai: "kya pehle ~i~ characters poore words se cover ho sakte hain?"

~dp[i]~ decide karne ke liye peeche dekho: kya koi cut point ~j~ hai jahan tak track already ban chuka hai (**dp[j] = true**) AUR naya piece ~s[j..i)~ dictionary word ho?

==dp[i] = koi bhi (dp[j] && dict mein s[j..i) ho)== — ~dp[0] = true~ (khaali track ko word nahi chahiye). Kyunki koi dictionary word ~maxLen~ se lamba nahi hai, ~j~ ko utna hi peeche dekhna hai.

### Dry run

~s = "leetcode"~, dict = ~{leet, code}~, maxLen = 4:

| i | try kiya (j) | dp[i] |
|---|---|---|
| 4 | dp[0] && "leet" ✓ | true |
| 8 | dp[4] && "code" ✓ | true |

(dp[1..3] aur dp[5..7] false rehte hain — koi word match nahi.) Return ~dp[8]~ = **true**.

### Steps

1. Dictionary ko ~HashSet~ mein daalo (O(1) lookup); ~maxLen~ note karo
2. ~dp[0] = true~; baaki sab false se shuru
3. Har ~i~ ke liye ~i - maxLen~ se ~i-1~ tak har cut ~j~ try karo
4. ~dp[j]~ true aur ~s[j..i)~ word → ~dp[i] = true~, aage mat dekho
5. Return ~dp[s.length()]~

### Complexity

- **Time: O(n × maxLen^2)** — har position maxLen cuts try karti hai, substring banana maxLen lagta hai
- **Space: O(n)** — dp array + word set

> INTERVIEW: "Ab saare sentences return karo" — Word Break II (LC 140): pehle DP se buildable prefixes pata karo, phir
> cuts pe backtrack karke words collect karo.`,
        diagram: `s = "leetcode", dict = {leet, code}

dp[0]=T
dp[4]: dp[0] && "leet" ✓ → T
dp[8]: dp[4] && "code" ✓ → T

answer true`,
        memoryHook: `A prefix is buildable if some earlier buildable prefix is followed by a dictionary word.`,
        hint: `For each position i, which earlier positions could be the START of the final word?`,
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean wordBreak(String s, List<String> wordDict) {\n    Set<String> dict = new HashSet<>(wordDict);\n    int maxLen = 0;\n    for (String w : dict) maxLen = Math.max(maxLen, w.length());\n\n    boolean[] dp = new boolean[s.length() + 1];\n    dp[0] = true;\n    for (int i = 1; i <= s.length(); i++)\n        for (int j = Math.max(0, i - maxLen); j < i; j++)\n            if (dp[j] && dict.contains(s.substring(j, i))) {\n                dp[i] = true;\n                break;\n            }\n    return dp[s.length()];\n}',
      },
      {
        question: `Longest Increasing Subsequence (LC 300) — length of the longest strictly increasing subsequence.`,
        answer: `**Patience sorting**: ~tails[k]~ = smallest tail of an increasing subsequence of length ~k+1~.

- Each number: binary-search its slot, **replace or extend**
- ~tails~ stays sorted, so each step costs ~O(log n)~
- ==tails.length = LIS length== (tails itself is NOT the LIS)
- **O(n log n) time**`,
        answerHi: `**Patience sorting**: ~tails[k]~ = length ~k+1~ ki increasing subsequence ka sabse chhota tail.

- Har number pe: binary search se slot dhundo, **replace ya extend**
- ~tails~ hamesha sorted rehta hai, isliye har step ~O(log n)~
- ==tails ki length = LIS ki length== (tails khud LIS nahi hota)
- **O(n log n) time**`,
        explanation: `### Problem in one line

Find the length of the longest **strictly increasing** subsequence (you may skip elements, order is kept). For ~[10, 9, 2, 5, 3, 7]~ the answer is **3** (e.g. 2, 3, 7).

### The boring way

- Classic DP: ~dp[i] = 1 + max(dp[j])~ over all ~j < i~ with ~nums[j] < nums[i]~
- Perfectly correct, but **O(n^2)** — fine to mention first, then improve

### The smart idea: patience sorting

Play **cards into piles**. ~tails[k]~ = the smallest possible tail of any increasing subsequence of length ~k + 1~.

For each new number: **binary search** ~tails~ for the first slot that is ≥ it, and replace that slot — a smaller tail of the same length is always better. If the number beats every tail, start a new pile.

Why binary search works: ==tails is always sorted== — a smaller tail never appears after a bigger one. Careful: ~tails~ is *not* the actual LIS; only its **length** is guaranteed.

### Dry run

~nums = [10, 9, 2, 5, 3, 7]~:

| num | action (binary search result) | tails |
|---|---|---|
| 10 | beats all → append | [10] |
| 9 | replaces 10 | [9] |
| 2 | replaces 9 | [2] |
| 5 | beats all → append | [2, 5] |
| 3 | replaces 5 | [2, 3] |
| 7 | beats all → append | [2, 3, 7] |

Length of tails = **3** = LIS length.

### Steps

1. Keep an empty list ~tails~
2. For each number, binary search for the first index with ~tails[idx] >= num~
3. No such index → append ~num~ (the LIS just grew)
4. Otherwise overwrite that slot with ~num~ (same length, smaller tail)
5. Return ~tails.size()~

### Complexity

- **Time: O(n log n)** — each number does one binary search
- **Space: O(n)** — the tails list

> INTERVIEW: "Where else does this trick live?" — Russian Doll Envelopes (LC 354): sort one dimension, run LIS on the
> other. The general pattern for chain problems.`,
        explanationHi: `### Ek line mein problem

Sabse lambi **strictly increasing** subsequence ki length nikalo (elements skip kar sakte ho, order same rakhna hai). ~[10, 9, 2, 5, 3, 7]~ pe answer **3** hai (jaise 2, 3, 7).

### Boring wala tarika

- Classic DP: ~dp[i] = 1 + max(dp[j])~ jahan ~j < i~ aur ~nums[j] < nums[i]~
- Bilkul sahi, par **O(n^2)** — pehle yeh bolna theek, phir better dikhana

### Smart idea: patience sorting

**Cards ko piles mein baanto.** ~tails[k]~ = length ~k + 1~ ki kisi bhi increasing subsequence ka sabse chhota possible tail.

Har naye number ke liye: ~tails~ mein **binary search** karke apna slot dhundo (pehla slot jo ≥ num ho) aur use replace kar do — same length ka chhota tail hamesha better hai. Number sab tails se bada ho to naya pile shuru karo.

Binary search kyun chalta hai: ==tails hamesha sorted rehta hai== — chhota tail kabhi bade tail ke baad nahi aata. Dhyan raho: ~tails~ asli LIS *nahi* hai; sirf uski **length** guaranteed hai.

### Dry run

~nums = [10, 9, 2, 5, 3, 7]~:

| num | action (binary search ka result) | tails |
|---|---|---|
| 10 | sabse bada → append | [10] |
| 9 | 10 ko replace karta hai | [9] |
| 2 | 9 ko replace karta hai | [2] |
| 5 | sabse bada → append | [2, 5] |
| 3 | 5 ko replace karta hai | [2, 3] |
| 7 | sabse bada → append | [2, 3, 7] |

tails ki length = **3** = LIS length.

### Steps

1. Khali list ~tails~ rakho
2. Har number pe binary search karo: pehla index jahan ~tails[idx] >= num~
3. Aisa index nahi → ~num~ append karo (LIS lamba hua)
4. Warna us slot ko ~num~ se overwrite karo (same length, chhota tail)
5. Return ~tails.size()~

### Complexity

- **Time: O(n log n)** — har number ek binary search karta hai
- **Space: O(n)** — tails list

> INTERVIEW: "Yeh trick aur kahan?" — Russian Doll Envelopes (LC 354): ek dimension pe sort karo, doosri pe LIS chalao.
> Chain problems ka general pattern yahi hai.`,
        diagram: `nums = [10, 9, 2, 5, 3, 7]

10 → [10]
9  → [9]
2  → [2]
5  → [2, 5]
3  → [2, 3]
7  → [2, 3, 7]

LIS length 3`,
        memoryHook: `Keep the smallest possible tail for each length — small tails leave big room.`,
        hint: `If you maintain the smallest ending value per subsequence length, what property does that array have?`,
        tags: 'dsa, dp, binary-search, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int lengthOfLIS(int[] nums) {\n    List<Integer> tails = new ArrayList<>();\n    for (int n : nums) {\n        int lo = 0, hi = tails.size();\n        while (lo < hi) {\n            int mid = (lo + hi) / 2;\n            if (tails.get(mid) < n) lo = mid + 1;\n            else hi = mid;\n        }\n        if (lo == tails.size()) tails.add(n);\n        else tails.set(lo, n);\n    }\n    return tails.size();\n}',
      },
      {
        question: `Partition Equal Subset Sum (LC 416) — can the array be split into two equal-sum subsets?`,
        answer: `Reduce to **subset sum** with ~target = total / 2~ (odd total → false at once):

- ~dp[s] |= dp[s - num]~, looping ~s~ **downwards** so each number counts once
- ==dp[target] is the answer== — the leftover numbers form the other half
- **O(n × target) time**; bitset trick: ~bits |= bits << num~`,
        answerHi: `**Subset sum** banao: ~target = total / 2~ (total odd → turant false):

- ~dp[s] |= dp[s - num]~, aur ~s~ ko **neeche se upar** chalao — warna same number do baar gina jayega
- ==dp[target] hi answer hai== — bache hue numbers khud doosra half ban jaate hain
- **O(n × target) time**; bitset trick: ~bits |= bits << num~`,
        explanation: `### Problem in one line

Can the array be split into **two groups with equal sums**? For ~[1, 5, 11, 5]~ → yes: ~{1, 5, 5}~ and ~{11}~, both sum to 11.

### The boring way

- Try every subset — **O(2^n)**; 40 numbers ≈ a trillion subsets
- Meet-in-the-middle shaves it to O(2^(n/2)) — still heavy

### The smart idea: chase half the total

If the total is **odd**, two equal halves are impossible — return false instantly. Otherwise the mission shrinks to one question: ==can some subset sum to exactly target = total / 2?== (the remaining numbers automatically form the other half.)

That is **subset sum**: a boolean DP over sums. ~dp[s]~ = true if some subset of the numbers seen so far sums to ~s~. For each number: ~dp[s] |= dp[s - num]~.

One life-or-death detail: iterate ~s~ **downwards**, from ~target~ to the number. Going upwards would let a number read the value it just wrote — and use itself twice. Downwards keeps every number to a single vote.

### Dry run

~nums = [1, 5, 11, 5]~, total = 22, target = 11 (showing true sums only):

| after number | reachable sums |
|---|---|
| — | {0} |
| 1 | {0, 1} |
| 5 | {0, 1, 5, 6} |
| 11 | {0, 1, 5, 6, **11**} ← hit! |

~dp[11]~ = true → **true**. Parts: ~{11}~ vs ~{1, 5, 5}~.

### Steps

1. Sum everything; if odd → return false
2. Set ~target = total / 2~; ~dp[0] = true~, rest false
3. For each number, loop ~s~ from ~target~ **down to** the number
4. If ~dp[s - num]~ is true, mark ~dp[s] = true~
5. Return ~dp[target]~

### Complexity

- **Time: O(n × target)** — each number sweeps the sum range once
- **Space: O(target)** — one boolean row

> INTERVIEW: "Make it 64x faster?" — the bitset trick: keep reachable sums as bits and do ~bits |= bits << num~; a Java
> ~long[]~ processes 64 sums per operation.`,
        explanationHi: `### Ek line mein problem

Kya array ko **do equal-sum groups** mein baanta ja sakta hai? ~[1, 5, 11, 5]~ → haan: ~{1, 5, 5}~ aur ~{11}~, dono ka sum 11.

### Boring wala tarika

- Har subset try karo — **O(2^n)**; 40 numbers pe karib trillion subsets
- Meet-in-the-middle se O(2^(n/2)) — phir bhi bhaari

### Smart idea: total ka aadha target banao

Total **odd** hai to do equal halves kabhi nahi banenge — turant false. Warna mission chhota ho jaata hai: ==kya koi subset exactly target = total / 2 banata hai?== (baaki numbers apne aap doosra half ban jaate hain.)

Yeh **subset sum** hai: sums pe boolean DP. ~dp[s]~ = "ab tak dekhe numbers me se koi subset ~s~ banata hai". Har number ke liye: ~dp[s] |= dp[s - num]~.

Ek zindagi-maut wali detail: ~s~ ko **neeche se upar (ulta)** chalao, ~target~ se number tak. Seedha chaloge to number khud hi apni abhi likhi value padh lega — aur khud ko dobara use kar lega. Ulta chalne se har number sirf ek vote deta hai.

### Dry run

~nums = [1, 5, 11, 5]~, total = 22, target = 11 (sirf true sums dikhaye):

| number ke baad | reachable sums |
|---|---|
| — | {0} |
| 1 | {0, 1} |
| 5 | {0, 1, 5, 6} |
| 11 | {0, 1, 5, 6, **11**} ← mil gaya! |

~dp[11]~ = true → **true**. Parts: ~{11}~ vs ~{1, 5, 5}~.

### Steps

1. Sab jodo; odd hai → false return karo
2. ~target = total / 2~; ~dp[0] = true~, baaki false
3. Har number ke liye ~s~ ko ~target~ se us number tak **neeche** chalao
4. ~dp[s - num]~ true hai to ~dp[s] = true~ mark karo
5. Return ~dp[target]~

### Complexity

- **Time: O(n × target)** — har number sum range par ek sweep
- **Space: O(target)** — ek boolean row

> INTERVIEW: "64x fast kaise?" — bitset trick: reachable sums ko bits banao aur ~bits |= bits << num~ karo; Java ka
> ~long[]~ ek operation mein 64 sums process karta hai.`,
        diagram: `nums = [1, 5, 11, 5], total 22, target 11

reachable sums (capped at 11):
{}        {0}
{1}       {0, 1}
{1,5}     {0, 1, 5, 6}
{1,5,11}  {0, 1, 5, 6, 11}  <- 11 found!

dp[11] = true -> TRUE
parts: {11} and {1,5,5}`,
        memoryHook: `Half the total is the bullseye; each number votes once — iterate sums downward.`,
        hint: `Which iteration direction lets the same coin be counted twice?`,
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean canPartition(int[] nums) {\n    int total = 0;\n    for (int n : nums) total += n;\n    if ((total & 1) == 1) return false;\n\n    int target = total / 2;\n    boolean[] dp = new boolean[target + 1];\n    dp[0] = true;\n    for (int n : nums)\n        for (int s = target; s >= n; s--)\n            if (dp[s - n]) dp[s] = true;\n\n    return dp[target];\n}',
      },
    ],
  },
  {
    name: '24. DSA: Greedy',
    description: 'NeetCode 150 — Greedy: Kadane, jump games, gas station, provable local decisions.',
    color: 'orange',
    icon: 'wrench',
    order: 24,
    questions: [
      {
        question: `Maximum Subarray (LC 53) — largest sum of a contiguous subarray (Kadane).`,
        answer: `**Kadane's algorithm**: ~cur = max(num, cur + num)~ — extend the run or restart here.

- A negative running sum is dead weight → ==drop it, start fresh==
- Track ~best~ separately; all-negative arrays still work
- **O(n) time, O(1) space**`,
        answerHi: `**Kadane**: ~cur = max(num, cur + num)~ — run extend karo ya yahin se fresh start.

- Negative running sum bojh hai → ==phenk do, naya start karo==
- ~best~ alag track karo; all-negative array mein bhi sahi chalta hai
- **O(n) time, O(1) space**`,
        explanation: `### Problem in one line

Find the contiguous subarray with the **largest sum**. For ~[-2, 1, -3, 4, -1, 2, 1, -5, 4]~ the answer is **6** — the subarray ~[4, -1, 2, 1]~.

### The boring way

- Sum every subarray: there are ~O(n^2)~ of them
- Correct but slow; interviewers wait for the one-pass trick

### The smart idea: the bag that resets

Imagine walking the array **carrying a bag** that holds the running sum.

At each number you choose: **extend** the bag (~cur + num~) or **drop it and start fresh** (~num~ alone). Take whichever is bigger. ==A negative bag is a burden — drop it.== Greedy at its purest: one locally-best choice, and the global answer falls out.

Keep a separate ~best~ trophy for the largest ~cur~ ever seen.

### Dry run

~nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]~:

| num | cur = max(num, cur + num) | best |
|---|---|---|
| -2 | -2 (start) | -2 |
| 1 | max(1, -1) = 1 ← restart | 1 |
| -3 | max(-3, -2) = -2 | 1 |
| 4 | max(4, 2) = 4 ← restart | 4 |
| -1 | 3 | 4 |
| 2 | 5 | 5 |
| 1 | 6 | **6** |
| -5 | 1 | 6 |
| 4 | 5 | 6 |

Answer **6** — the run ~[4, -1, 2, 1]~.

### Steps

1. Start with ~cur = best = nums[0]~
2. For each next ~num~: ~cur = max(num, cur + num)~ — extend or restart
3. Update ~best = max(best, cur)~
4. Return ~best~

### Complexity

- **Time: O(n)** — one pass, one decision per element
- **Space: O(1)** — two integers

> INTERVIEW: "Circular version?" (LC 918) — answer = max(normal Kadane, total - minimum subarray). Gotcha: if ALL
> numbers are negative, the wrap answer is invalid — return the normal Kadane result.`,
        explanationHi: `### Ek line mein problem

Contiguous subarray dhundo jiska **sum sabse bada** ho. ~[-2, 1, -3, 4, -1, 2, 1, -5, 4]~ pe answer **6** hai — subarray ~[4, -1, 2, 1]~.

### Boring wala tarika

- Har subarray ka sum nikaalo: ~O(n^2)~ subarrays
- Sahi par slow; interviewer one-pass trick ka wait karta hai

### Smart idea: bojh wala bag

Array chalte hue socho ki tum running sum ka **ek bag uthaye** ja rahe ho.

Har number pe choice hai: bag **extend** karo (~cur + num~) ya **bag phenk ke fresh start** karo (~num~ akela). Jo bada ho wahi lo. ==Negative bag bojh hai — phenk do.== Greedy apni purest form mein: ek locally-best choice, aur global answer khud nikal aata hai.

Sabse bade ~cur~ ke liye alag ~best~ trophy rakho.

### Dry run

~nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]~:

| num | cur = max(num, cur + num) | best |
|---|---|---|
| -2 | -2 (start) | -2 |
| 1 | max(1, -1) = 1 ← restart | 1 |
| -3 | max(-3, -2) = -2 | 1 |
| 4 | max(4, 2) = 4 ← restart | 4 |
| -1 | 3 | 4 |
| 2 | 5 | 5 |
| 1 | 6 | **6** |
| -5 | 1 | 6 |
| 4 | 5 | 6 |

Answer **6** — run ~[4, -1, 2, 1]~.

### Steps

1. ~cur = best = nums[0]~ se shuru karo
2. Har agle ~num~ pe: ~cur = max(num, cur + num)~ — extend ya restart
3. ~best = max(best, cur)~ update karo
4. Return ~best~

### Complexity

- **Time: O(n)** — ek pass, har element pe ek decision
- **Space: O(1)** — do integers

> INTERVIEW: "Circular version?" (LC 918) — answer = max(normal Kadane, total - minimum subarray). Gotcha: agar SAB
> numbers negative hain to wrap answer invalid hai — normal Kadane hi return karo.`,
        diagram: `nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]

bestEnd: -2  1  -2  4  3  5  6  1  5
              ↑restart   ↑restart

global 6 at [4,-1,2,1]`,
        memoryHook: `A negative past is baggage — carry it only if it beats starting fresh.`,
        hint: `Extend the current run or start anew — when is starting anew better?`,
        tags: 'dsa, greedy, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int maxSubArray(int[] nums) {\n    int best = nums[0], cur = nums[0];\n    for (int i = 1; i < nums.length; i++) {\n        cur = Math.max(nums[i], cur + nums[i]);\n        best = Math.max(best, cur);\n    }\n    return best;\n}',
      },
      {
        question: `Jump Game (LC 55) — nums[i] = max jump length; can you reach the last index from 0?`,
        answer: `Track the **farthest reach** while scanning: ~reach = max(reach, i + nums[i])~.

- Ever ~i > reach~? → ==stuck, return false==
- Survive the whole loop → true
- One pass, **O(n) time, O(1) space**`,
        answerHi: `**Farthest reach** track karte jao: ~reach = max(reach, i + nums[i])~.

- Kahin ~i > reach~ ho gaya? → ==phase gaye, return false==
- Poora loop nikal gaya → true
- Ek pass, **O(n) time, O(1) space**`,
        explanation: `### Problem in one line

~nums[i]~ = the maximum jump length from index ~i~. Starting at 0, can you reach the last index? For ~[3, 2, 1, 0, 4]~ → **false**.

### The boring way

- BFS/DFS from index 0 over every reachable index — O(n^2) edges in the worst case
- Or recursion with memo — correct, but why carry all that machinery?

### The smart idea: one expanding empire

Keep a single number: ~reach~ = the **farthest index you can touch so far**. Walk left to right:

- If the current index ~i~ is beyond ~reach~ → you stepped outside the empire → **false**
- Otherwise grow the frontier: ==reach = max(reach, i + nums[i])==

The frontier only expands. If it swallows every index, true. One glance per index — that is the whole algorithm.

### Dry run

~nums = [3, 2, 1, 0, 4]~:

| i | nums[i] | i > reach? | reach after |
|---|---|---|---|
| 0 | 3 | no | max(0, 0+3) = 3 |
| 1 | 2 | no | max(3, 1+2) = 3 |
| 2 | 1 | no | max(3, 2+1) = 3 |
| 3 | 0 | no | max(3, 3+0) = 3 |
| 4 | 4 | ==yes → return false== | — |

Index 4 sits outside reach 3 — the 0 at index 3 is a wall.

### Steps

1. Set ~reach = 0~
2. For each ~i~ in order: if ~i > reach~ → return false
3. Update ~reach = max(reach, i + nums[i])~
4. Survive the whole loop → return true

### Complexity

- **Time: O(n)** — one pass, constant work per index
- **Space: O(1)** — a single integer

> INTERVIEW: "Why is greedy safe here?" — reachability is monotone: touching index k means you can touch every index
> before k, so one running maximum loses no information.`,
        explanationHi: `### Ek line mein problem

~nums[i]~ = index ~i~ se maximum jump length. Index 0 se start karke last index tak pahunch sakte ho? ~[3, 2, 1, 0, 4]~ → **false**.

### Boring wala tarika

- Index 0 se BFS/DFS — worst case O(n^2) edges
- Ya memo ke saath recursion — sahi, par itni saari machinery kyun?

### Smart idea: ek phailta hua empire

Ek hi number rakho: ~reach~ = ab tak ka **sabse door ka index jahan tak haath lag sakta hai**. Left se right chalo:

- Agar current index ~i~, ~reach~ ke bahar hai → tum empire ke bahar khade ho → **false**
- Warna frontier badhao: ==reach = max(reach, i + nums[i])==

Yeh frontier sirf phailta hai. Woh har index ko nigal le → true. Har index pe ek nazar — bas yahi poora algorithm hai.

### Dry run

~nums = [3, 2, 1, 0, 4]~:

| i | nums[i] | i > reach? | reach baad mein |
|---|---|---|---|
| 0 | 3 | nahi | max(0, 0+3) = 3 |
| 1 | 2 | nahi | max(3, 1+2) = 3 |
| 2 | 1 | nahi | max(3, 2+1) = 3 |
| 3 | 0 | nahi | max(3, 3+0) = 3 |
| 4 | 4 | ==haan → return false== | — |

Index 4, reach 3 ke bahar hai — index 3 wala 0 ek deewar hai.

### Steps

1. ~reach = 0~ set karo
2. Har ~i~ ke liye: agar ~i > reach~ → false return karo
3. Update: ~reach = max(reach, i + nums[i])~
4. Poora loop survive → true return karo

### Complexity

- **Time: O(n)** — ek pass, har index pe constant kaam
- **Space: O(1)** — ek integer

> INTERVIEW: "Greedy yahan safe kyun hai?" — reachability monotone hai: index k touch kiya to uske pehle ke sab index
> touch kar sakte ho — ek running maximum kuch information khotha nahi.`,
        diagram: `nums = [3, 2, 1, 0, 4]

i=0: reach=3
i=1..3: reach=3
i=4: 4 > 3 → STUCK → false`,
        memoryHook: `One question per index: "is this index inside my expanding empire?"`,
        hint: `What single number summarizes your ability to reach index i?`,
        tags: 'dsa, greedy, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean canJump(int[] nums) {\n    int reach = 0;\n    for (int i = 0; i < nums.length; i++) {\n        if (i > reach) return false;\n        reach = Math.max(reach, i + nums[i]);\n    }\n    return true;\n}',
      },
      {
        question: `Jump Game II (LC 45) — minimum jumps to reach the last index (always reachable).`,
        answer: `**Implicit BFS**: one jump = one level.

- Sweep with ~farthest = max(farthest, i + nums[i])~
- When ~i == curEnd~ → ==one more jump, curEnd = farthest==
- Sweep only to ~n - 2~; **O(n) time, O(1) space**`,
        answerHi: `**Chhupa hua BFS**: ek jump = ek level.

- Sweep karte hue ~farthest = max(farthest, i + nums[i])~
- Jab ~i == curEnd~ → ==ek jump aur, curEnd = farthest==
- Loop sirf ~n - 2~ tak; **O(n) time, O(1) space**`,
        explanation: `### Problem in one line

Same jumps, but now count the **minimum number of jumps** to reach the last index (it is always reachable). For ~[2, 3, 1, 1, 4]~ → **2**.

### The boring way

- BFS with an explicit queue: level by level over indices — O(n), but clunky
- Or ~dp[i]~ = min jumps to reach ~i~ — O(n^2), every index stares at every earlier index

### The smart idea: BFS levels without a queue

Think of indices as **floors of a building**. One jump takes you anywhere inside a window of floors.

Sweep once, holding two markers:

- ~curEnd~ — the boundary of the current jump (this level's edge)
- ~farthest~ — the best reach found *inside* this level

When index ~i~ hits ~curEnd~, the level is exhausted: ==count one jump, then promote the boundary== to ~farthest~. That is exactly BFS layer counting, squeezed into two integers.

### Dry run

~nums = [2, 3, 1, 1, 4]~:

~~~
i=0: farthest = 2;  i == curEnd(0) → jumps=1, curEnd=2
i=1: farthest = max(2, 1+3) = 4
i=2: farthest = 4;  i == curEnd(2) → jumps=2, curEnd=4
i=3: farthest = 4;  i < curEnd, keep sweeping
~~~

The loop stops before the last index. Answer: **2** jumps (0 → 1 → 4).

### Steps

1. Set ~jumps = 0~, ~curEnd = 0~, ~farthest = 0~
2. Sweep ~i~ from 0 to ~n - 2~ (no jump needed *from* the last index)
3. Update ~farthest = max(farthest, i + nums[i])~
4. When ~i == curEnd~: ~jumps++~ and ~curEnd = farthest~
5. Return ~jumps~

### Complexity

- **Time: O(n)** — one sweep, constant work
- **Space: O(1)** — three integers replace the BFS queue

> INTERVIEW: "Same skeleton elsewhere?" — Minimum Taps (LC 1326) and Video Stitching (LC 1024): intervals instead of
> jump lengths, identical level logic.`,
        explanationHi: `### Ek line mein problem

Wahi jumps, par ab last index tak pahunchne ke **minimum jumps** gino (hamesha reachable hota hai). ~[2, 3, 1, 1, 4]~ → **2**.

### Boring wala tarika

- Explicit queue ke saath BFS: indices par level by level — O(n), par bhaari-bharkam
- Ya ~dp[i]~ = ~i~ tak min jumps — O(n^2); har index har pichle index ko ghoorta hai

### Smart idea: queue ke bina BFS

Indices ko **building ki floors** samjho. Ek jump current floor se floors ki ek window mein kahin bhi le jaati hai.

Ek sweep karo, do markers ke saath:

- ~curEnd~ — current jump ki boundary (is level ka kinara)
- ~farthest~ — is level ke andar mila best reach

Jab index ~i~, ~curEnd~ tak pahunch jaata hai — level khatam: ==ek jump gino, phir boundary badlo== aur ~curEnd = farthest~ kar do. Wahi BFS layer counting, do integers mein fit.

### Dry run

~nums = [2, 3, 1, 1, 4]~:

~~~
i=0: farthest = 2;  i == curEnd(0) → jumps=1, curEnd=2
i=1: farthest = max(2, 1+3) = 4
i=2: farthest = 4;  i == curEnd(2) → jumps=2, curEnd=4
i=3: farthest = 4;  i < curEnd, sweep karte raho
~~~

Loop last index se pehle ruk jaata hai. Answer: **2** jumps (0 → 1 → 4).

### Steps

1. ~jumps = 0~, ~curEnd = 0~, ~farthest = 0~ rakho
2. ~i~ = 0 se ~n - 2~ tak sweep karo (last index se jump nahi karni)
3. ~farthest = max(farthest, i + nums[i])~ update karo
4. Jab ~i == curEnd~: ~jumps++~ aur ~curEnd = farthest~
5. Return ~jumps~

### Complexity

- **Time: O(n)** — ek sweep, constant kaam
- **Space: O(1)** — teen integers poore BFS queue ki jagah

> INTERVIEW: "Same skeleton kahan?" — Minimum Taps (LC 1326) aur Video Stitching (LC 1024): jump lengths ki jagah
> intervals, level logic bilkul same.`,
        diagram: `nums = [2, 3, 1, 1, 4]

i=0: farthest=2; i==curEnd(0) -> jumps=1, curEnd=2
i=1: farthest=4
i=2: farthest=4; i==curEnd(2) -> jumps=2, curEnd=4
i=3: farthest=4; i < curEnd

answer: 2 jumps  (0 -> 1 -> 4)`,
        memoryHook: `Jumps are BFS layers: at the layer edge, count a jump and promote the frontier.`,
        hint: `When your index reaches the current jump's range limit, what must happen?`,
        tags: 'dsa, greedy, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int jump(int[] nums) {\n    int jumps = 0, curEnd = 0, farthest = 0;\n    for (int i = 0; i < nums.length - 1; i++) {\n        farthest = Math.max(farthest, i + nums[i]);\n        if (i == curEnd) {\n            jumps++;\n            curEnd = farthest;\n        }\n    }\n    return jumps;\n}',
      },
      {
        question: `Gas Station (LC 134) — circular route with gas[i]/cost[i]; find the unique start that completes the loop, or -1.`,
        answer: `Two facts, one pass:

- **Total gas < total cost → -1**
- Ran dry between A and B? ==Every station in between is guilty too== — restart at ~i + 1~, tank = 0
- Surviving start + total ≥ 0 → that's the answer

**O(n) time, O(1) space.**`,
        answerHi: `Do facts, ek pass:

- **Total gas < total cost → -1**
- A se B ke beech petrol khatam? ==Beech ka har station bhi guilty hai== — ~i + 1~ pe restart, tank = 0
- Bacha hua start + total ≥ 0 → wahi answer

**O(n) time, O(1) space.**`,
        explanation: `### Problem in one line

A circular road. Station ~i~ gives ~gas[i]~, driving to the next station costs ~cost[i]~. Find the station you can start from and complete the loop — or return ~-1~. For ~gas = [1,2,3,4,5]~, ~cost = [3,4,5,1,2]~ the answer is **3**.

### The boring way

- Try every station as a start and simulate the full circle — **O(n^2)**
- Works, but there is a one-pass gem waiting

### The smart idea: skip the failed stretch

Two facts do all the work:

1. If **total gas < total cost**, no start survives — return ~-1~.
2. If you start at A and run dry before B, ==every station between A and B is also guilty== — jump the candidate to the failure point + 1.

Why is the skip fair? Any station between A and B starts with **less fuel in hand** than A had when it passed that point (A arrived with a surplus ≥ 0). If A could not cross B, they cannot either.

One pass: pour ~delta = gas[i] - cost[i]~ into a running ~tank~; on ~tank < 0~, reset the start candidate and the tank. At the end, ~total >= 0~ → the surviving start is THE answer.

### Dry run

~gas = [1, 2, 3, 4, 5]~, ~cost = [3, 4, 5, 1, 2]~ (delta = [-2, -2, -2, 3, 3], total = 0):

| i | delta | tank | verdict |
|---|---|---|---|
| 0 | -2 | -2 | dry → start = 1, tank = 0 |
| 1 | -2 | -2 | dry → start = 2, tank = 0 |
| 2 | -2 | -2 | dry → start = 3, tank = 0 |
| 3 | 3 | 3 | alive |
| 4 | 3 | 6 | alive |

Total = 0 ≥ 0 → return start = **3**.

### Steps

1. Track ~total~, ~tank~, ~start = 0~
2. At each station: ~delta = gas[i] - cost[i]~; add it to both ~total~ and ~tank~
3. If ~tank < 0~: the candidate becomes ~i + 1~, and tank resets to 0
4. End: ~total >= 0~ → return ~start~, else ~-1~

### Complexity

- **Time: O(n)** — a single lap, no retrying
- **Space: O(1)** — three counters

> INTERVIEW: "Is the surviving start really guaranteed?" — yes: total ≥ 0 makes the lap winnable, and fact 2 eliminated
> every losing start, so the survivor must succeed.`,
        explanationHi: `### Ek line mein problem

Circular road. Station ~i~ pe ~gas[i]~ milta hai, agle station tak jaane ka kharcha ~cost[i]~. Konsi station se start karke poora circle complete hota hai — ya ~-1~. ~gas = [1, 2, 3, 4, 5]~, ~cost = [3, 4, 5, 1, 2]~ pe answer **3** hai.

### Boring wala tarika

- Har station ko start maan kar poora circle simulate karo — **O(n^2)**
- Chalta hai, par ek one-pass gem intezar kar raha hai

### Smart idea: fail hua stretch skip karo

Do facts poora kaam karte hain:

1. Agar **total gas < total cost**, koi start nahi bachta — ~-1~ return karo.
2. Agar A se start karke B se pehle petrol khatam ho gaya, ==A aur B ke beech ka har station bhi guilty hai== — candidate ko fail point + 1 pe le jao.

Skip karna fair kyun hai? A aur B ke beech ka koi station bhi us failure point tak **A se kam fuel ke saath** pahunchta hai (A kuch surplus lekar aaya tha, ≥ 0). Agar A cross nahi kar paya, woh kaise karega?

Ek pass: ~delta = gas[i] - cost[i]~ ko running ~tank~ mein daalo; ~tank < 0~ hote hi start candidate aur tank reset. End mein ~total >= 0~ → jo start bacha wahi THE answer hai.

### Dry run

~gas = [1, 2, 3, 4, 5]~, ~cost = [3, 4, 5, 1, 2]~ (delta = [-2, -2, -2, 3, 3], total = 0):

| i | delta | tank | verdict |
|---|---|---|---|
| 0 | -2 | -2 | khatam → start = 1, tank = 0 |
| 1 | -2 | -2 | khatam → start = 2, tank = 0 |
| 2 | -2 | -2 | khatam → start = 3, tank = 0 |
| 3 | 3 | 3 | zinda |
| 4 | 3 | 6 | zinda |

Total = 0 ≥ 0 → return start = **3**.

### Steps

1. ~total~, ~tank~, ~start = 0~ track karo
2. Har station pe: ~delta = gas[i] - cost[i]~; dono ~total~ aur ~tank~ mein jodo
3. ~tank < 0~ → candidate ~i + 1~, tank = 0
4. End: ~total >= 0~ → ~start~ return karo, warna ~-1~

### Complexity

- **Time: O(n)** — ek hi lap, dobara try nahi
- **Space: O(1)** — teen counters

> INTERVIEW: "Bacha hua start pakka kaam karega?" — haan: total ≥ 0 matlab lap jeetna possible hai, aur fact 2 ne har
> losing start eliminate kar diya — survivor ko jeetna hi padega.`,
        diagram: `gas  = [1, 2, 3, 4, 5]
cost = [3, 4, 5, 1, 2]
delta= [-2,-2,-2, 3, 3]  total 0 ✓

start=0: tank -2 <0 → start=1
start=1: -2 → start=2
start=2: -2 → start=3
start=3: 3 → 3+3=6 ✓

answer 3`,
        memoryHook: `Run out of gas? Everyone behind the breakdown is guilty too — jump past the crime scene.`,
        hint: `If station A cannot make it past station B, which stations can you ALSO rule out?`,
        tags: 'dsa, greedy, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int canCompleteCircuit(int[] gas, int[] cost) {\n    int total = 0, tank = 0, start = 0;\n    for (int i = 0; i < gas.length; i++) {\n        int delta = gas[i] - cost[i];\n        total += delta;\n        tank += delta;\n        if (tank < 0) {\n            start = i + 1;\n            tank = 0;\n        }\n    }\n    return total >= 0 ? start : -1;\n}',
      },
      {
        question: `Hand of Straights (LC 846) — can the hand be split into groups of groupSize consecutive cards?`,
        answer: `**Forced-choice greedy** from the smallest card, counts in a ~TreeMap~:

- The smallest card has no smaller friend → ==it must start the next run==
- Consume ~c, c+1, ..., c+groupSize-1~; any gap → false
- **O(n log n) time**`,
        answerHi: `**Sabse chhote card se forced greedy**, counts ~TreeMap~ mein:

- Sabse chhote card ka koi chhota dost nahi → ==agla run yahi start karega==
- ~c, c+1, ..., c+groupSize-1~ ek-ek consume karo; beech mein gap → false
- **O(n log n) time**`,
        explanation: `### Problem in one line

Split the hand into groups of exactly ~groupSize~ **consecutive** cards (like 4, 5, 6). Possible? For ~hand = [1,2,3,6,2,3,4,7,8]~, ~groupSize = 3~ → **true**.

### The boring way

- Sort and try to build groups with repeated scanning — fiddly bookkeeping
- Backtracking over group choices explodes fast

### The smart idea: the smallest card is forced

Look at the **smallest remaining card**, say ~c~. Nobody smaller exists, so no future group can need ~c~ as its second or third card. ==The smallest card must start the next run== — that is the entire correctness proof. A forced choice needs no search.

So: keep counts in a ~TreeMap~ (a sorted map). Repeatedly take the smallest card and consume one each of ~c, c+1, ..., c+groupSize-1~. A missing card in that stretch → false.

### Dry run

~hand = [1,2,3,6,2,3,4,7,8]~, ~groupSize = 3~ (counts: 1×1, 2×2, 3×2, 4×1, 6×1, 7×1, 8×1):

| round | smallest | consume | leftover |
|---|---|---|---|
| 1 | 1 | 1, 2, 3 ✓ | 2, 3, 4, 6, 7, 8 |
| 2 | 2 | 2, 3, 4 ✓ | 6, 7, 8 |
| 3 | 6 | 6, 7, 8 ✓ | — (empty!) |

All cards consumed → **true**. Groups: [1,2,3], [2,3,4], [6,7,8].

### Steps

1. If ~hand.length~ is not divisible by ~groupSize~ → false immediately
2. Count the cards into a ~TreeMap~ (sorted keys)
3. While cards remain: take ~first = smallest key~
4. Consume ~first, first+1, ..., first+groupSize-1~ — a missing card → false
5. TreeMap empty → true

### Complexity

- **Time: O(n log n)** — counting plus map operations, each O(log n)
- **Space: O(n)** — the counts map

> INTERVIEW: "Identical problem in disguise?" — Divide Array in Sets of K Consecutive Numbers (LC 1296): the same
> TreeMap run-building with a different story.`,
        explanationHi: `### Ek line mein problem

Hand ko exactly ~groupSize~ ke **consecutive** cards ke groups mein baanto (jaise 4, 5, 6). Ho payega? ~hand = [1,2,3,6,2,3,4,7,8]~, ~groupSize = 3~ → **true**.

### Boring wala tarika

- Sort karke baar-baar scan karke groups banao — bookkeeping ka jungle
- Group choices pe backtracking jaldi explode ho jaata hai

### Smart idea: sabse chhota card majboor hai

**Sabse chhota bacha card** dekho, maano ~c~. Usse chhota kuch nahi hai, to koi future group ~c~ ko apna doosra ya teesra card nahi maang sakta. ==Sabse chhota card ko agla run START hi karna padega== — yehi poora correctness proof hai. Forced choice ko search ki zaroorat nahi.

Isliye: counts ~TreeMap~ mein rakho (sorted map). Baar-baar sabse chhota card lo aur ~c, c+1, ..., c+groupSize-1~ me se ek-ek consume karo. Is stretch mein koi card missing → false.

### Dry run

~hand = [1,2,3,6,2,3,4,7,8]~, ~groupSize = 3~ (counts: 1×1, 2×2, 3×2, 4×1, 6×1, 7×1, 8×1):

| round | sabse chhota | consume | bacha hua |
|---|---|---|---|
| 1 | 1 | 1, 2, 3 ✓ | 2, 3, 4, 6, 7, 8 |
| 2 | 2 | 2, 3, 4 ✓ | 6, 7, 8 |
| 3 | 6 | 6, 7, 8 ✓ | — (khaali!) |

Saare cards consume → **true**. Groups: [1,2,3], [2,3,4], [6,7,8].

### Steps

1. ~hand.length~ ~groupSize~ se divide nahi hota → turant false
2. Cards ko ~TreeMap~ mein gino (sorted keys)
3. Jab tak cards hain: ~first = smallest key~ lo
4. ~first, first+1, ..., first+groupSize-1~ consume karo — koi missing → false
5. TreeMap khaali → true

### Complexity

- **Time: O(n log n)** — counting + har map operation O(log n)
- **Space: O(n)** — counts map

> INTERVIEW: "Bilkul same problem kahan?" — Divide Array in Sets of K Consecutive Numbers (LC 1296): same TreeMap
> run-building, bas kahani alag hai.`,
        diagram: `hand = [1,2,3,6,2,3,4,7,8], groupSize=3
counts: {1:1, 2:2, 3:2, 4:1, 6:1, 7:1, 8:1}

smallest 1 → need 1,2,3 ✓ consume
smallest 2 → need 2,3,4 ✓ consume
smallest 6 → need 6,7,8 ✓ consume

TRUE`,
        memoryHook: `The smallest card must lead its group — it has no smaller friend.`,
        hint: `Why must the smallest remaining card start the next group?`,
        tags: 'dsa, greedy',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean isNStraightHand(int[] hand, int groupSize) {\n    if (hand.length % groupSize != 0) return false;\n    TreeMap<Integer, Integer> counts = new TreeMap<>();\n    for (int c : hand) counts.merge(c, 1, Integer::sum);\n\n    while (!counts.isEmpty()) {\n        int first = counts.firstKey();\n        for (int card = first; card < first + groupSize; card++) {\n            Integer cnt = counts.get(card);\n            if (cnt == null) return false;   // gap\n            if (cnt == 1) counts.remove(card);\n            else counts.put(card, cnt - 1);\n        }\n    }\n    return true;\n}',
      },
      {
        question: `Merge Triplets to Form Target (LC 1899) — from triplets, pick some and take element-wise max; can you form the target?`,
        answer: `**Filter, then check**:

- A triplet with any element **greater** than the target is ==poison — discard it== (max only grows)
- Among survivors, flag each position where ~t[i] == target[i]~
- All three flags lit → true; **O(n), O(1)**`,
        answerHi: `**Pehle filter, phir check**:

- Jis triplet mein target se **bada** element hai woh ==poison hai — phenk do== (max sirf badhta hai)
- Bachon mein har position dekho jahan ~t[i] == target[i]~
- Teeno positions mil gayi → true; **O(n), O(1)**`,
        explanation: `### Problem in one line

Pick some triplets and merge them with element-wise **max** — can you build exactly ~target~? For ~[[2,5,3],[1,8,4],[1,7,5]]~, target ~[2,7,5]~ → **true**.

### The boring way

- Try every subset of triplets — **O(2^n)** merges
- DP over "reachable triplets" also balloons — values can be huge

### The smart idea: poison filter

~max~ never shrinks. So a triplet with ANY element **bigger** than the target's matching element can never join a winning merge — ==it is poison forever==. Bin it.

Now look at the safe survivors. Every element they hold is ≤ the target's, so merging them can never overshoot. The target is buildable exactly when **each position gets hit**: some safe triplet has ~t[i] == target[i]~ in that slot.

The scary-looking problem collapses into a filter plus three flags.

### Dry run

~triplets = [[2,5,3],[1,8,4],[1,7,5]]~, target = ~[2,7,5]~:

| triplet | safe? (all ≤ target) | marks hit |
|---|---|---|
| [2,5,3] | ✓ | pos 0 (2 == 2) |
| [1,8,4] | ✗ 8 > 7 — poison | skipped |
| [1,7,5] | ✓ | pos 1 (7), pos 2 (5) |

~hit = [true, true, true]~ → **true**.

### Steps

1. Keep ~hit[3]~, all false
2. For each triplet: if any element exceeds the target's → skip it
3. Otherwise mark ~hit[i] = true~ wherever ~t[i] == target[i]~
4. Return ~hit[0] && hit[1] && hit[2]~

### Complexity

- **Time: O(n)** — one pass, three checks per triplet
- **Space: O(1)** — three booleans

> INTERVIEW: "Why is equality-checking enough — no running max?" — safe survivors never exceed the target, so a
> position's merged max equals the target exactly when some survivor hits that exact value.`,
        explanationHi: `### Ek line mein problem

Kuch triplets chuno aur element-wise **max** se merge karo — kya exactly ~target~ ban sakta hai? ~[[2,5,3],[1,8,4],[1,7,5]]~, target ~[2,7,5]~ → **true**.

### Boring wala tarika

- Har subset of triplets try karo — **O(2^n)** merges
- "Reachable triplets" pe DP bhi phat jaata hai — values bahut bade ho sakte hain

### Smart idea: pehle poison filter

~max~ kabhi chhota nahi hota. Isliye jis triplet mein target se **bada** koi element hai, woh kabhi winning merge ka hissa nahi ban sakta — ==woh hamesha ke liye poison hai==. Phenk do.

Ab safe bachon ko dekho. Unka har element target se chhota ya barabar hai, to merge karke overshoot ho hi nahi sakta. Target tab banta hai jab **har position hit ho**: kisi safe triplet mein us slot pe ~t[i] == target[i]~ ho.

Darawne dikhne wala problem ek filter aur teen flags mein collapse ho gaya.

### Dry run

~triplets = [[2,5,3],[1,8,4],[1,7,5]]~, target = ~[2,7,5]~:

| triplet | safe? (sab ≤ target) | hit mark |
|---|---|---|
| [2,5,3] | ✓ | pos 0 (2 == 2) |
| [1,8,4] | ✗ 8 > 7 — poison | skip |
| [1,7,5] | ✓ | pos 1 (7), pos 2 (5) |

~hit = [true, true, true]~ → **true**.

### Steps

1. ~hit[3]~ rakho, sab false
2. Har triplet pe: koi element target se bada → skip
3. Warna jahan ~t[i] == target[i]~ wahan ~hit[i] = true~
4. Return ~hit[0] && hit[1] && hit[2]~

### Complexity

- **Time: O(n)** — ek pass, har triplet pe teen checks
- **Space: O(1)** — teen booleans

> INTERVIEW: "Sirf equality check kafi kyun — running max kyun nahi?" — safe survivors target se upar nahi ja sakte, to
> position ka merged max exactly tab target ke barabar hota hai jab koi survivor us position pe exact value de.`,
        diagram: `triplets = [[2,5,3],[1,8,4],[1,7,5]], target = [2,7,5]

[2,5,3]: all ≤ target ✓ usable
[1,8,4]: 8 > 7 ✗ discarded
[1,7,5]: ✓ usable

max of usable: [2,7,5] == target ✓ TRUE`,
        memoryHook: `Anything too big is poison forever; from the rest, the max tells the truth.`,
        hint: `Once a triplet contains an element bigger than the target, can it ever be used?`,
        tags: 'dsa, greedy',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean mergeTriplets(int[][] triplets, int[] target) {\n    boolean[] hit = new boolean[3];\n    for (int[] t : triplets) {\n        if (t[0] > target[0] || t[1] > target[1] || t[2] > target[2]) continue; // poison\n        for (int i = 0; i < 3; i++)\n            if (t[i] == target[i]) hit[i] = true;\n    }\n    return hit[0] && hit[1] && hit[2];\n}',
      },
      {
        question: `Partition Labels (LC 763) — split s into max parts so each letter appears in at most one part.`,
        answer: `Precompute each letter's **last occurrence**, then sweep once:

- ~end = max(end, last[s[i]])~ — letters keep pushing the wall
- When ~i == end~ → ==safe to close the part==, record its size
- **O(n) time, O(1) space** (26-letter table)`,
        answerHi: `Har letter ka **last occurrence** pehle nikalo, phir ek sweep:

- ~end = max(end, last[s[i]])~ — letters wall ko dhakka dete rehte hain
- Jab ~i == end~ → ==part close karna safe hai==, size record karo
- **O(n) time, O(1) space** (26 letters ki table)`,
        explanation: `### Problem in one line

Cut ~s~ into as **many parts** as possible, but a letter may not appear in two parts. For ~"ababcbacadefegdehijhklij"~ the sizes are ~[9, 7, 8]~.

### The boring way

- Try every combination of cut positions and validate — exponential
- Even "cut at the first repeat" needs bookkeeping of every open letter

### The smart idea: every letter owns an interval

Pretend each letter is a **guest at a party who will shout exactly once more** — at their last occurrence. A part can close only after every guest inside has shouted.

Precompute ~last[c]~ = final index of each letter. Then sweep with a running boundary: ==end = max(end, last[s[i]])==. When ~i == end~, nobody inside shouts later — close the part, record its size, move on.

### Dry run

~s = "ababcbacadefegdehijhklij"~ (last: a=8, b=5, c=7, d=14, e=15, ...):

~~~
i=0..8   end grows to 8   (a keeps pushing it)
i=8      i == end → part 1: "ababcbaca" (size 9)
i=9..15  end grows to 15  (d and e push it)
i=15     i == end → part 2: "defegde" (size 7)
i=16..23 end grows to 23  (i and j push it)
i=23     i == end → part 3: "hijhklij" (size 8)
~~~

Answer: ~[9, 7, 8]~.

### Steps

1. One pass to record ~last[c]~ for every letter
2. Sweep ~i~ from 0, keeping ~end = max(end, last[s[i]])~
3. When ~i == end~: record the size ~i - start + 1~, set ~start = i + 1~
4. Repeat to the end; return the sizes

### Complexity

- **Time: O(n)** — two clean passes
- **Space: O(1)** — a 26-entry table (plus the output)

> INTERVIEW: "Connection to merge intervals?" — each letter spans [first, last]; a part closes when no open interval
> reaches beyond it — interval merging performed on the fly.`,
        explanationHi: `### Ek line mein problem

~s~ ko **jitne zyada parts** mein kata jaye kato, par ek letter do parts mein nahi aa sakta. ~"ababcbacadefegdehijhklij"~ pe sizes ~[9, 7, 8]~ hain.

### Boring wala tarika

- Har cut positions ka combination try karke validate karo — exponential
- "Pehle repeat pe cut" bhi har khule letter ka hisaab maangti hai

### Smart idea: har letter ek interval hai

Maan lo har letter ek **party guest hai jo exactly ek baar aur chillayega** — apne last occurrence pe. Part tabhi close ho sakta hai jab andar ke saare guests chillayi chuke hon.

Pehle ~last[c]~ = har letter ka final index nikaalo. Phir sweep ke dauran running boundary rakho: ==end = max(end, last[s[i]])==. Jab ~i == end~ ho jaye — andar koi aur nahi chillayega — part close, size record, aage badho.

### Dry run

~s = "ababcbacadefegdehijhklij"~ (last: a=8, b=5, c=7, d=14, e=15, ...):

~~~
i=0..8   end 8 tak badhta hai  (a dhakka deta rehta hai)
i=8      i == end → part 1: "ababcbaca" (size 9)
i=9..15  end 15 tak badhta hai (d aur e dhakka dete hain)
i=15     i == end → part 2: "defegde" (size 7)
i=16..23 end 23 tak badhta hai (i aur j dhakka dete hain)
i=23     i == end → part 3: "hijhklij" (size 8)
~~~

Answer: ~[9, 7, 8]~.

### Steps

1. Ek pass mein har letter ka ~last[c]~ record karo
2. ~i~ = 0 se sweep karo, ~end = max(end, last[s[i]])~ rakho
3. Jab ~i == end~: size ~i - start + 1~ record karo, ~start = i + 1~ set karo
4. End tak repeat; sizes return karo

### Complexity

- **Time: O(n)** — do saaf passes
- **Space: O(1)** — 26 ki table (output ke alawa)

> INTERVIEW: "Merge intervals se connection?" — har letter [first, last] span karta hai; part tab close hota hai jab koi
> khula interval aage nahi jaata — interval merging, live mein.`,
        diagram: `s = "ababcbacadefegdehijhklij"

last: a=8, b=5, c=7, d=14, e=15, ...

i=0..8: end grows to 8 → part "ababcbaca" (9)
i=9..15: end 15 → part "defegde" (7)
i=16..23: end 23 → part "hijhklij" (8)

[9, 7, 8]`,
        memoryHook: `A part cannot close until every letter inside has fired its last shot.`,
        hint: `A letter forces the part to extend at least to its last occurrence — what does that imply for a running maximum?`,
        tags: 'dsa, greedy, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<Integer> partitionLabels(String s) {\n    int[] last = new int[26];\n    for (int i = 0; i < s.length(); i++)\n        last[s.charAt(i) - \'a\'] = i;\n\n    List<Integer> res = new ArrayList<>();\n    int end = 0, start = 0;\n    for (int i = 0; i < s.length(); i++) {\n        end = Math.max(end, last[s.charAt(i) - \'a\']);\n        if (i == end) {           // all letters inside end here\n            res.add(i - start + 1);\n            start = i + 1;\n        }\n    }\n    return res;\n}',
      },
      {
        question: `Valid Parenthesis String (LC 678) — string of ( ) and * where * can be (, ) or empty; is it valid?`,
        answer: `Track the **range** ~[lo, hi]~ of possible open-bracket counts:

- ~(~ → both +1; ~)~ → both -1; ~*~ → ~lo-1~, ~hi+1~
- ==hi < 0 → dead== (too many closers even for stars); clamp ~lo~ at 0
- Valid when ~lo == 0~ at the end — **O(n), O(1)**`,
        answerHi: `Possible open-counts ka **range** ~[lo, hi]~ track karo:

- ~(~ → dono +1; ~)~ → dono -1; ~*~ → ~lo-1~, ~hi+1~
- ==hi < 0 → game over== (stars bhi nahi bacha sakte); ~lo~ ko 0 pe clamp karo
- End mein ~lo == 0~ → valid — **O(n), O(1)**`,
        explanation: `### Problem in one line

A string made of ~(~, ~)~ and ~*~. Each ~*~ can play ~(~, ~)~ or nothing. Is the string balanced? ~"(*)"~ → **true** (take the star as empty: ~"()"~).

### The boring way

- Branch three ways at every ~*~ — exponential blow-up
- Memoized recursion over (index, openCount) is O(n^2) — works, but there is a slicker way

### The smart idea: carry a range, not branches

Do not fork the universe per star. Instead of tracking ONE open count, track the **whole envelope** of possible open counts as ~[lo, hi]~:

- ~lo~ = fewest opens possible (treat each ~*~ as ~)~ or empty)
- ~hi~ = most opens possible (treat each ~*~ as ~(~)

Per character: ~(~ raises both, ~)~ lowers both, ~*~ lowers ~lo~ and raises ~hi~. Two rules keep the envelope honest:

- If ~hi < 0~: ==even the greediest star cannot save you== → return false
- Clamp ~lo~ to 0 — open counts cannot go negative (that star chose to open or vanish instead)

Valid at the end when ~lo == 0~ — some assignment of the stars lands perfectly balanced.

### Dry run

~s = "(*)"~:

| char | lo (min opens) | hi (max opens) |
|---|---|---|
| ( | 1 | 1 |
| * | 0 | 2 |
| ) | 0 (clamped from -1) | 1 |

End: ~lo == 0~ → **true**.

### Steps

1. Start ~lo = hi = 0~
2. Per char, adjust both ends of the envelope: ~(~ +1/+1, ~)~ -1/-1, ~*~ -1/+1
3. If ~hi < 0~ → return false (too many closers, even with stars as openers)
4. Clamp ~lo = max(lo, 0)~
5. Return ~lo == 0~

### Complexity

- **Time: O(n)** — one pass, constant work
- **Space: O(1)** — two integers hold all futures

> INTERVIEW: "Why does lo == 0 suffice?" — lo is the minimum reachable open count at the end; if 0 is reachable, some
> star assignment ends balanced, and every count between lo and hi is reachable step by step.`,
        explanationHi: `### Ek line mein problem

~(~, ~)~ aur ~*~ ki string. Har ~*~ ya ~(~ ban sakta hai, ya ~)~, ya kuch nahi. Kya string balanced hai? ~"(*)"~ → **true** (star ko khali maan lo: ~"()"~).

### Boring wala tarika

- Har ~*~ pe teen branches — exponential blast
- (index, openCount) pe memoized recursion O(n^2) hai — chalta hai, par ek slick tarika aur bhi hai

### Smart idea: branches nahi, envelope uthao

Har star pe universe fork mat karo. Ek open count track karne ki jagah possible counts ka **poora envelope** track karo — ~[lo, hi]~:

- ~lo~ = kam se kam possible opens (har ~*~ ko ~)~ ya khali maano)
- ~hi~ = zyada se zyada opens (har ~*~ ko ~(~ maano)

Har char pe: ~(~ dono badhata hai, ~)~ dono ghatata hai, ~*~ ~lo~ ghata ke ~hi~ badhata hai. Do rules envelope ko imaandaar rakhte hain:

- Agar ~hi < 0~: ==koi star bhi nahi bacha sakta== → false return karo
- ~lo~ ko 0 pe clamp karo — open counts negative nahi ja sakte (us star ne open ya khali choose kar liya)

End mein ~lo == 0~ → valid — stars ke kisi assignment se perfectly balance mil gaya.

### Dry run

~s = "(*)"~:

| char | lo (min opens) | hi (max opens) |
|---|---|---|
| ( | 1 | 1 |
| * | 0 | 2 |
| ) | 0 (-1 se clamp) | 1 |

End: ~lo == 0~ → **true**.

### Steps

1. ~lo = hi = 0~ se shuru karo
2. Har char pe envelope adjust karo: ~(~ +1/+1, ~)~ -1/-1, ~*~ -1/+1
3. ~hi < 0~ → false return karo (closers zyada, stars ko open maan kar bhi)
4. ~lo = max(lo, 0)~ clamp karo
5. Return ~lo == 0~

### Complexity

- **Time: O(n)** — ek pass, constant kaam
- **Space: O(1)** — do integers saare futures lete hain

> INTERVIEW: "lo == 0 kaafi kyun hai?" — lo end tak ka minimum reachable open count hai; agar 0 reachable hai to stars
> ke kisi assignment se balance ho jaayega, aur lo..hi ke beech ke saare counts step by step aa sakte hain.`,
        diagram: `s = "(*)"

char ( : lo=1 hi=1
char * : lo=0 hi=2   (* as ) or ()
char ) : lo=-1→0 hi=1

end: lo==0 ✓ → TRUE`,
        memoryHook: `Do not fork the universe per star — carry the min and max open counts as one envelope.`,
        hint: `Each star creates three futures — can you track just the min and max open-paren counts instead?`,
        tags: 'dsa, greedy',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean checkValidString(String s) {\n    int lo = 0, hi = 0;\n    for (char c : s.toCharArray()) {\n        lo += (c == \'(\') ? 1 : -1;\n        hi += (c != \')\') ? 1 : -1;\n        if (hi < 0) return false;      // too many \')\' no matter what\n        lo = Math.max(lo, 0);          // cannot be negative\n    }\n    return lo == 0;                    // some choice ends balanced\n}',
      },
    ],
  },
]
