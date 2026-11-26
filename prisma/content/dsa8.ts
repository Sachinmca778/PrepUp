import type { SeedTopic } from './types'

export const dsa8: SeedTopic[] = [
  {
    name: '25. DSA: 2-D Dynamic Programming',
    description: 'NeetCode 150 — 2-D DP: grid paths, LCS, edit distance, knapsack variants, interval DP, string matching.',
    color: 'fuchsia',
    icon: 'brain',
    order: 25,
    questions: [
      {
        question: `Unique Paths (LC 62) — paths from top-left to bottom-right of an m×n grid moving only right/down.`,
        answer: `~dp[c]~ = ways to reach column ~c~ of the current row.
Each cell: **ways from above + ways from the left** → ~dp[c] += dp[c - 1]~.
First row and first column are all 1 (only one straight path).

- ==Rolling row: one array of size n, O(mn) time, O(n) space==
- Math shortcut: answer = ~C(m+n-2, m-1)~`,
        answerHi: `~dp[c]~ = current row ke column ~c~ tak pahuchne ke ways.
Har cell: **upar se ways + left se ways** → ~dp[c] += dp[c - 1]~.
Pehli row aur pehla column sab 1 (seedha rasta ek hi hota hai).

- ==Rolling row: n size ka ek array, O(mn) time, O(n) space==
- Math shortcut: answer = ~C(m+n-2, m-1)~`,
        explanation: `### Problem in one line

A robot sits at the **top-left** of an ~m × n~ grid and can only move **right** or
**down**. Count the paths to the **bottom-right** corner. For ~m = 3, n = 7~ the
answer is **28**.

### The boring way

- From every cell, recurse right and down until you hit the corner
- The tree roughly doubles every step — about ~2^(m+n)~ calls
- A 20×20 grid: over a **trillion** calls. Same cells recomputed again and again

### The smart idea: fill the spreadsheet

Picture the grid as a **spreadsheet** where each cell counts "how many ways to
reach me". A cell's visitors can only come from **above** or from the **left** —
no other direction exists. So every cell does one tiny job:

==dp[r][c] = dp[r-1][c] + dp[r][c-1] — ways from above + ways from the left.==

- First row and first column: **1** each (only one straight path)
- Bonus: you only ever read the previous row, so **one rolling row** is enough

### Dry run

Code traced on ~m = 3, n = 4~ (~dp~ is the single rolling row):

~~~
m=3 rows, n=4 columns

start (row 0): dp = [1, 1, 1, 1]
after row 1:   dp = [1, 2, 3, 4]
after row 2:   dp = [1, 3, 6, 10]   ← answer = dp[3] = 10

same thing on paper:
1  1  1  1
1  2  3  4
1  3  6  10
~~~

Spot-check the bottom-right cell: **3** ways from above + **6** from the left =
**10** ✓ (matches ~C(5,2) = 10~).

### Steps

1. Create ~dp~ of size ~n~, fill with 1s — that is row 0
2. For each next row ~r = 1 .. m-1~
3. For each column ~c = 1 .. n-1~: ~dp[c] += dp[c - 1]~
4. After the last row, return ~dp[n - 1]~

### Complexity

- **Time: O(mn)** — each cell is one addition
- **Space: O(n)** — a single rolling row, not the full grid

> INTERVIEW: "Can you do it without DP?" — every path is ~(m-1)~ downs and
> ~(n-1)~ rights in some order, so the answer is ~C(m+n-2, m-1)~. For 3×7:
> C(8,2) = 28. One formula, O(1) space.`,
        explanationHi: `### Ek line mein problem

Robot **top-left** cell pe baitha hai, ~m × n~ grid mein. Sirf **right** ya
**down** ja sakta hai. **Bottom-right** tak kitne raste hain? ~m = 3, n = 7~ pe
answer **28** hai.

### Boring wala tarika

- Har cell se right aur down recursion, corner tak
- Tree har step pe lagbhag double — about ~2^(m+n)~ calls
- 20×20 grid: **trillion** se zyada calls. Wahi cells baar-baar compute

### Smart idea: spreadsheet bharo

Grid ko **spreadsheet** samjho jahan har cell ginta hai "mujhe tak kitne raste".
Kisi cell mein visitor sirf **upar** se ya **left** se aa sakta hai — aur kahin
se nahi. To har cell ka kaam ek line ka hai:

==dp[r][c] = dp[r-1][c] + dp[r][c-1] — upar ke raste + left ke raste.==

- Pehli row aur pehla column: **1** (seedha rasta ek hi)
- Bonus: sirf pichli row padhi jaati hai, to **ek rolling row** kaafi hai

### Dry run

Code ka trace ~m = 3, n = 4~ pe (~dp~ = single rolling row):

~~~
m=3 rows, n=4 columns

start (row 0): dp = [1, 1, 1, 1]
after row 1:   dp = [1, 2, 3, 4]
after row 2:   dp = [1, 3, 6, 10]   ← answer = dp[3] = 10

same thing on paper:
1  1  1  1
1  2  3  4
1  3  6  10
~~~

Bottom-right cell check karo: upar se **3** + left se **6** = **10** ✓
(~C(5,2) = 10~ se match).

### Steps

1. Size ~n~ ka ~dp~ banao, sab 1 se bharo — yeh row 0 hai
2. Har agli row ~r = 1 .. m-1~ ke liye
3. Har column ~c = 1 .. n-1~ pe: ~dp[c] += dp[c - 1]~
4. Aakhri row ke baad ~dp[n - 1]~ return karo

### Complexity

- **Time: O(mn)** — har cell ek addition
- **Space: O(n)** — ek rolling row, poori grid nahi

> INTERVIEW: "DP ke bina?" — har path ~(m-1)~ downs + ~(n-1)~ rights ka koi
> order hai, isliye answer ~C(m+n-2, m-1)~. 3×7 ke liye C(8,2) = 28. Ek
> formula, O(1) space.`,
        diagram: `3×7 grid:

1  1  1   1   1   1   1
1  2  3   4   5   6   7
1  3  6  10  15  21  28
                answer 28`,
        memoryHook: `Ways to reach a cell = ways from above + ways from the left.`,
        hint: `From which two cells could you have entered the current cell?`,
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int uniquePaths(int m, int n) {\n    int[] dp = new int[n];\n    Arrays.fill(dp, 1);\n    for (int r = 1; r < m; r++)\n        for (int c = 1; c < n; c++)\n            dp[c] += dp[c - 1];\n    return dp[n - 1];\n}',
      },
      {
        question: `Longest Common Subsequence (LC 1143) — length of the longest subsequence present in both strings.`,
        answer: `~dp[i][j]~ = LCS of the first ~i~ chars of ~a~ and first ~j~ of ~b~.

- Chars **match** → ~dp[i][j] = 1 + dp[i-1][j-1]~ (diagonal + 1)
- **No match** → ~dp[i][j] = max(dp[i-1][j], dp[i][j-1])~

==Bottom-right cell = LCS length.== O(mn) time, O(mn) space.`,
        answerHi: `~dp[i][j]~ = ~a~ ke pehle ~i~ aur ~b~ ke pehle ~j~ chars ka LCS.

- Char **match** → ~dp[i][j] = 1 + dp[i-1][j-1]~ (diagonal + 1)
- **Match nahi** → ~dp[i][j] = max(dp[i-1][j], dp[i][j-1])~

==Bottom-right cell = LCS ki length.== O(mn) time, O(mn) space.`,
        explanation: `### Problem in one line

Given ~a = "abcde"~ and ~b = "ace"~, find the longest sequence that appears in
**both** strings, in order — you may skip letters, but never reorder. Here it is
~"ace"~, length **3**.

### The boring way

- List **every subsequence** of one string — each letter is keep-or-drop → ~2^n~
- Check each one against the other string
- 5 letters → 32 candidates; 30 letters → over a **billion**

### The smart idea: two photographers, one wedding

Two photographers shot the same wedding. Same poses, but each skipped some. You
want the longest pose sequence present in **both albums, in the same order**.

Compare the **last** pose of each album:

- **Same pose** → this pose ends the common set → solve the two shorter albums
  (move **diagonally**)
- **Different poses** → at least one of these two is not in the common set →
  ==try skipping either last pose, keep the better result (take the **max**)==

One grid, fill row by row, done. This exact skeleton powers Edit Distance,
Interleaving String and Distinct Subsequences — learn it once, reuse it four
times.

### Dry run

Rows = prefixes of ~a~, columns = prefixes of ~b~:

~~~
a = "abcde", b = "ace"

        ""  a  c  e
    ""   0  0  0  0
    a    0  1  1  1
    b    0  1  1  1
    c    0  1  2  2
    d    0  1  2  2
    e    0  1  2  3   ← LCS length = 3
~~~

Zoom into two cells:

- ~dp[3][2]~: 'c' vs 'c' — match → ~1 + dp[2][1] = 1 + 1 = 2~
- ~dp[5][3]~: 'e' vs 'e' — match → ~1 + dp[4][2] = 1 + 2 = 3~

### Steps

1. ~(m+1) × (n+1)~ table of zeros — row 0 and column 0 mean "empty prefix"
2. Loop ~i~ from 1 to ~m~, ~j~ from 1 to ~n~
3. If ~a[i-1] == b[j-1]~: ~dp[i][j] = dp[i-1][j-1] + 1~
4. Else: ~dp[i][j] = max(dp[i-1][j], dp[i][j-1])~
5. Return ~dp[m][n]~

### Complexity

- **Time: O(mn)** — each cell is one comparison plus one add/max
- **Space: O(mn)** — full table (two rolling rows → O(n) if only length needed)

> INTERVIEW: "Print the actual LCS, not just the length." — keep the full table,
> walk **backwards** from ~dp[m][n]~: on a match, record the char and move
> diagonally; otherwise step towards the larger neighbour.`,
        explanationHi: `### Ek line mein problem

~a = "abcde"~ aur ~b = "ace"~: dono mein **same order** mein aane wala sabse
lamba sequence dhundo — letters skip kar sakte ho, order nahi tod sakte. Yahan
~"ace"~, length **3**.

### Boring wala tarika

- Ek string ke **saare subsequences** likho — har letter rakho ya phenko → ~2^n~
- Har ek doosri string se check karo
- 5 letters → 32; 30 letters → **billion** se zyada

### Smart idea: do photographer, ek shaadi

Dono ne same shaadi kheenchi. Same poses, par dono ne kuch-kuch skip kiya. Tumhe
woh sabse lamba pose-sequence chahiye jo **dono albums mein, same order mein**
ho.

Dono albums ke **aakhri** pose compare karo:

- **Same pose** → yeh pose common set ko khatam karta hai → do chhote albums
  solve karo (**diagonal** jao)
- **Alag pose** → in dono mein se kam-se-kam ek common set mein nahi hai →
  ==kisi bhi ek aakhri pose ko skip karke dekho, better result lo (**max**)==

Ek grid, row by row bharo, done. Yehi skeleton Edit Distance, Interleaving
String aur Distinct Subsequences mein chalta hai — ek baar seekho, chaar baar
use karo.

### Dry run

Rows = ~a~ ke prefixes, columns = ~b~ ke prefixes:

~~~
a = "abcde", b = "ace"

        ""  a  c  e
    ""   0  0  0  0
    a    0  1  1  1
    b    0  1  1  1
    c    0  1  2  2
    d    0  1  2  2
    e    0  1  2  3   ← LCS length = 3
~~~

Do cells zoom karo:

- ~dp[3][2]~: 'c' vs 'c' — match → ~1 + dp[2][1] = 1 + 1 = 2~
- ~dp[5][3]~: 'e' vs 'e' — match → ~1 + dp[4][2] = 1 + 2 = 3~

### Steps

1. ~(m+1) × (n+1)~ zeros ki table — row 0 / column 0 = "khali prefix"
2. ~i~ 1 se ~m~ tak, ~j~ 1 se ~n~ tak loop
3. ~a[i-1] == b[j-1]~ ho to: ~dp[i][j] = dp[i-1][j-1] + 1~
4. Warna: ~dp[i][j] = max(dp[i-1][j], dp[i][j-1])~
5. Return ~dp[m][n]~

### Complexity

- **Time: O(mn)** — har cell ek comparison aur ek add/max
- **Space: O(mn)** — poori table (sirf length chahiye to do rows → O(n))

> INTERVIEW: "LCS print karo, sirf length nahi." — full table rakho, ~dp[m][n]~
> se **peeche** chalo: match pe char record karke diagonal jao; warna bade
> neighbour ki taraf step karo.`,
        diagram: `a = "abcde", b = "ace"

        ""  a  c  e
    ""   0  0  0  0
    a    0  1  1  1
    b    0  1  1  1
    c    0  1  2  2
    d    0  1  2  2
    e    0  1  2  3  ← LCS 3`,
        memoryHook: `Match → diagonal + 1; no match → best of dropping either last char.`,
        hint: `When the last characters differ, what two smaller problems cover all options?`,
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int longestCommonSubsequence(String a, String b) {\n    int m = a.length(), n = b.length();\n    int[][] dp = new int[m + 1][n + 1];\n    for (int i = 1; i <= m; i++)\n        for (int j = 1; j <= n; j++)\n            if (a.charAt(i - 1) == b.charAt(j - 1))\n                dp[i][j] = dp[i - 1][j - 1] + 1;\n            else\n                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);\n    return dp[m][n];\n}',
      },
      {
        question: `Best Time to Buy and Sell Stock with Cooldown (LC 309) — unlimited transactions, one-day cooldown after selling.`,
        answer: `Track **3 states** per day, each storing the best cash in that state:

- ~hold~ (own stock) → ~max(hold, rest - price)~
- ~sold~ (sold today) → ~hold + price~
- ~rest~ (no stock, no sale today) → ~max(rest, prevSold)~

==Answer = max(sold, rest) on the last day.== O(n) time, O(1) space.`,
        answerHi: `Har din ke **3 states** track karo, har state mein best cash:

- ~hold~ (stock hai) → ~max(hold, rest - price)~
- ~sold~ (aaj becha) → ~hold + price~
- ~rest~ (stock nahi, aaj becha bhi nahi) → ~max(rest, pichla sold)~

==Answer = aakhri din ka max(sold, rest).== O(n) time, O(1) space.`,
        explanation: `### Problem in one line

~prices = [1,2,3,0,2]~. Buy and sell as often as you like — but after every
**sell, the next day is a forced cooldown** (no buying). Best profit: **3**.

### The boring way

- Every day: buy, sell, or do nothing → a 3-way recursion
- Choices stack up → exponential time
- 5 days is fine; 50 days is game over

### The smart idea: three hats

Stop thinking in days. Think in **states** — three hats you can wear:

- **hold** — "I own a stock right now"
- **sold** — "I sold it **today**" (cash just came in)
- **rest** — "no stock, and no sale today either"

Each day you either keep your hat or swap it:

- buy: ~rest → hold~ (pay today's price)
- sell: ~hold → sold~ (collect today's price)
- cooldown: ~sold → rest~ — forced, because **you cannot buy the day right after selling**

==Each hat stores the best cash achievable in that state, and all three update every day.== The cooldown is literally one arrow in this picture — that is why
people say "draw the state machine first, then code it".

### Dry run

Day 0: buy at 1 → ~hold = −1~, ~sold = 0~, ~rest = 0~. Each later day updates:

- ~sold = hold + price~ (sell what you hold)
- ~hold = max(hold, rest − price)~ (keep, or buy from rest)
- ~rest = max(rest, prevSold)~ (keep resting, or start cooldown)

| day | price | sold | hold | rest |
|---|---|---|---|---|
| 1 | 2 | −1 + 2 = **1** | max(−1, −2) = −1 | max(0, 0) = 0 |
| 2 | 3 | −1 + 3 = **2** | max(−1, −3) = −1 | max(0, 1) = 1 |
| 3 | 0 | −1 + 0 = −1 | max(−1, 1) = **1** | max(1, 2) = **2** |
| 4 | 2 | 1 + 2 = **3** | max(1, 0) = 1 | max(2, −1) = 2 |

Answer: ~max(sold, rest) = max(3, 2) = 3~ ✓

Winning plan: buy at 1 → sell at 2 (day 1) → cooldown (day 2) → buy at 0
(day 3) → sell at 2 (day 4). Profit ~(2 − 1) + (2 − 0) = 3~.

### Steps

1. Day 0: ~hold = -prices[0]~ (bought), ~sold = rest = 0~
2. Each later day: first save ~prevSold = sold~
3. ~sold = hold + prices[i]~
4. ~hold = max(hold, rest - prices[i])~
5. ~rest = max(rest, prevSold)~ — needs yesterday's sold, hence the save
6. Return ~max(sold, rest)~ — ending the last day still holding stock is never best

### Complexity

- **Time: O(n)** — one pass, three updates per day
- **Space: O(1)** — three variables, no arrays

> INTERVIEW: "Where is the cooldown in the code?" — buying is only possible from
> ~rest~ (~hold = max(hold, rest - price)~), and ~sold~ only flows into ~rest~.
> So: sell today, rest tomorrow, buy the day after. Remove that gap and you get
> LC 122.`,
        explanationHi: `### Ek line mein problem

~prices = [1,2,3,0,2]~. Jitni baar chaaho buy/sell karo — par har **bechne ke
baad agla din forced cooldown** (kharidna mana). Best profit: **3**.

### Boring wala tarika

- Har din: buy, sell, ya kuch mat karo → 3-way recursion
- Choices stack up → exponential time
- 5 din theek; 50 pe game over

### Smart idea: teen topiyan

Din-din se mat socho, **states** se socho — teen topiyan:

- **hold** — "abhi stock mere paas hai"
- **sold** — "maine **aaj** becha" (cash abhi aaya)
- **rest** — "stock nahi, aaj becha bhi nahi"

Har din topi pehne rakho ya badlo:

- buy: ~rest → hold~ (aaj ka price do)
- sell: ~hold → sold~ (aaj ka price lo)
- cooldown: ~sold → rest~ — majboori, kyunki **bechne ke agle din kharid nahi sakte**

==Har topi apne state ka best cash rakhti hai, aur roz teeno update hoti hain.==
Cooldown is picture mein bas ek arrow hai — isliye log bolte hain "state machine
pehle banao, phir code karo".

### Dry run

Din 0: 1 pe kharido → ~hold = −1~, ~sold = 0~, ~rest = 0~. Har agla din:

- ~sold = hold + price~ (jo pakda hai becho)
- ~hold = max(hold, rest − price)~ (pakke raho, ya rest se kharido)
- ~rest = max(rest, prevSold)~ (rest raho, ya cooldown shuru)

| din | price | sold | hold | rest |
|---|---|---|---|---|
| 1 | 2 | −1 + 2 = **1** | max(−1, −2) = −1 | max(0, 0) = 0 |
| 2 | 3 | −1 + 3 = **2** | max(−1, −3) = −1 | max(0, 1) = 1 |
| 3 | 0 | −1 + 0 = −1 | max(−1, 1) = **1** | max(1, 2) = **2** |
| 4 | 2 | 1 + 2 = **3** | max(1, 0) = 1 | max(2, −1) = 2 |

Answer: ~max(sold, rest) = max(3, 2) = 3~ ✓

Winning plan: 1 pe kharido → 2 pe becho (din 1) → cooldown (din 2) → 0 pe
kharido (din 3) → 2 pe becho (din 4). Profit ~(2 − 1) + (2 − 0) = 3~.

### Steps

1. Din 0: ~hold = -prices[0]~ (kharid liya), ~sold = rest = 0~
2. Har agla din: pehle ~prevSold = sold~ save karo
3. ~sold = hold + prices[i]~
4. ~hold = max(hold, rest - prices[i])~
5. ~rest = max(rest, prevSold)~ — kal ka sold chahiye, isliye save kiya
6. Return ~max(sold, rest)~ — aakhri din stock pakad ke khatam karna best nahi

### Complexity

- **Time: O(n)** — ek pass, roz teen updates
- **Space: O(1)** — teen variables, koi array nahi

> INTERVIEW: "Cooldown code mein kahan hai?" — kharidna sirf ~rest~ se possible
> hai (~hold = max(hold, rest - price)~), aur ~sold~ ka agla rasta sirf ~rest~
> hai. Matlab: aaj becho, kal rest, parso kharido. Yeh gap hata do to LC 122.`,
        diagram: `        buy              sell
  rest ────► hold ─────────────► sold
    ▲                                │
    └────────── cooldown ───────────┘

prices = [1,2,3,0,2] → profit 3`,
        memoryHook: `Three hats: holding, just-sold, resting. Every day you keep or swap a hat.`,
        hint: `What distinct situations can you be in on any day, and how does each one transition?`,
        tags: 'dsa, dp, state-machine',
        difficulty: 'MEDIUM',
        codeExample:
          'public int maxProfit(int[] prices) {\n    int hold = -prices[0], sold = 0, rest = 0;\n    for (int i = 1; i < prices.length; i++) {\n        int prevSold = sold;\n        sold = hold + prices[i];\n        hold = Math.max(hold, rest - prices[i]);\n        rest = Math.max(rest, prevSold);\n    }\n    return Math.max(sold, rest);\n}',
      },
      {
        question: `Coin Change II (LC 518) — COUNT combinations (order irrelevant) of coins summing to amount.`,
        answer: `Count ways per amount with a 1-D array; ~dp[0] = 1~.

- **Coins in the OUTER loop**: ~for coin~ then ~for a~ → each combination counted once
- Update: ~dp[a] += dp[a - coin]~

==Swap the loops and you count permutations instead (LC 377).== O(n × amount).`,
        answerHi: `1-D array se har amount ke ways gino; ~dp[0] = 1~.

- **COINS ka loop BAHAR**: ~for coin~ phir ~for a~ → har combination ek hi baar ginti
- Update: ~dp[a] += dp[a - coin]~

==Loop swap kiya to permutations count honge (LC 377).== O(n × amount).`,
        explanation: `### Problem in one line

~coins = [1, 2, 5]~, ~amount = 5~. Count the **distinct combinations** that add
up to 5. ~1+2+2~ and ~2+1+2~ are the **same** combination. Answer: **4**.

### The boring way

- Recurse over every coin choice at every amount
- Same sums recomputed endlessly — exponential time
- Worse: be careless and ~1+2+2~ and ~2+1+2~ get counted as **two** ways — wrong answer!

### The smart idea: count one coin at a time

Paying a shopkeeper with **₹1, ₹2 and ₹5 coins**. How many ways to pay exactly
₹5? Count in **rounds**, one coin type at a time:

- Round 1: ways using only ₹1 coins
- Round 2: ways using ₹1 and ₹2 coins
- Round 3: ways using ₹1, ₹2 and ₹5 coins

==Every combination is built in one fixed coin order, so 1+2+2 can never sneak back in as 2+1+2 — the ₹2 round only extends what ₹1 already built.==

That fixed order is exactly what the **coins-outer loop** gives you.

### Dry run

~~~
coins = [1,2,5], amount = 5

start:        dp = [1, 0, 0, 0, 0, 0]    (dp[0] = 1: one way to pay 0)
after coin 1: dp = [1, 1, 1, 1, 1, 1]
after coin 2: dp = [1, 1, 2, 2, 3, 3]
after coin 5: dp = [1, 1, 2, 2, 3, 4]    ← dp[5] = 4

the 4 combinations:
1+1+1+1+1   1+1+1+2   1+2+2   5
~~~

One inner step, coin 2 at ~a = 4~: ~dp[4] += dp[2]~ → old ways (1: all ₹1s)
plus ways-of-2 with one extra ₹2 (2 ways) = 3.

### Steps

1. ~dp[0] = 1~ (one way to make 0: pick nothing), rest 0
2. **Coins outer**: ~for each coin~
3. **Amounts inner**: ~for a = coin .. amount~
4. ~dp[a] += dp[a - coin]~ — extend smaller answers with this coin
5. Return ~dp[amount]~

### Complexity

- **Time: O(n × amount)** — n coins, each sweeping the amount array once
- **Space: O(amount)** — one 1-D array

> INTERVIEW: "Why coins outside?" — try ~coins = [1,2], amount = 3~ with amounts
> outside: you get 3, not 2, because ~1+2~ and ~2+1~ both got counted.
> Amounts-outer counts **permutations** — that is LC 377 (Combination Sum IV).`,
        explanationHi: `### Ek line mein problem

~coins = [1, 2, 5]~, ~amount = 5~. 5 banane wali **alag combinations** gino.
~1+2+2~ aur ~2+1+2~ **ek hi** combination hai. Answer: **4**.

### Boring wala tarika

- Har amount pe har coin ka recursion
- Same sums baar-baar — exponential time
- Aur dhyan na ho to ~1+2+2~ aur ~2+1+2~ **do baar** count ho jaate hain — galat answer!

### Smart idea: ek waqt pe ek coin

Shopkeeper ko **₹1, ₹2 aur ₹5 sikke** se exactly ₹5 chukana hai. Kitne tarike?
**Rounds** mein gino, ek coin type at a time:

- Round 1: sirf ₹1 coins se ways
- Round 2: ₹1 aur ₹2 se ways
- Round 3: ₹1, ₹2 aur ₹5 se ways

==Har combination ek fixed coin-order mein banti hai, isliye 1+2+2 kabhi 2+1+2 ban ke dobara nahi ginti — ₹2 wala round to ₹1 ke kaam ko aage badhata hai.==

Wohi fixed order **coins-outer loop** deta hai.

### Dry run

~~~
coins = [1,2,5], amount = 5

start:        dp = [1, 0, 0, 0, 0, 0]    (dp[0] = 1: 0 banane ka ek rasta)
after coin 1: dp = [1, 1, 1, 1, 1, 1]
after coin 2: dp = [1, 1, 2, 2, 3, 3]
after coin 5: dp = [1, 1, 2, 2, 3, 4]    ← dp[5] = 4

4 combinations:
1+1+1+1+1   1+1+1+2   1+2+2   5
~~~

Ek inner step, coin 2 pe ~a = 4~: ~dp[4] += dp[2]~ → purane ways (1: sab ₹1)
plus 2 ke ways mein ek extra ₹2 (2 ways) = 3.

### Steps

1. ~dp[0] = 1~ (0 banane ka ek rasta: kuch mat lo), baaki 0
2. **Coins bahar**: ~for each coin~
3. **Amounts andar**: ~for a = coin .. amount~
4. ~dp[a] += dp[a - coin]~ — chhote answers ko is coin se extend karo
5. Return ~dp[amount]~

### Complexity

- **Time: O(n × amount)** — n coins, har coin amount array pe ek sweep
- **Space: O(amount)** — ek 1-D array

> INTERVIEW: "Coins bahar kyun?" — ~coins = [1,2], amount = 3~ pe amounts bahar
> rakh ke dekho: answer 3 aayega, 2 nahi, kyunki ~1+2~ aur ~2+1~ dono gin gaye.
> Amounts-outer = **permutations** — woh LC 377 (Combination Sum IV) hai.`,
        diagram: `coins = [1,2,5], amount = 5

after coin 1: dp = [1,1,1,1,1,1]
after coin 2: dp = [1,1,2,2,3,3]
after coin 5: dp = [1,1,2,2,3,4]

dp[5] = 4`,
        memoryHook: `Coins outside = combinations; amounts outside = permutations.`,
        hint: `Why does the coin-outer loop prevent counting "1+2" and "2+1" separately?`,
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int change(int amount, int[] coins) {\n    int[] dp = new int[amount + 1];\n    dp[0] = 1;\n    for (int coin : coins)\n        for (int a = coin; a <= amount; a++)\n            dp[a] += dp[a - coin];\n    return dp[amount];\n}',
      },
      {
        question: `Target Sum (LC 494) — assign + or - to each number; count ways to hit target S.`,
        answer: `Don't brute-force ±. Use algebra first:

- ~P − N = S~ and ~P + N = total~ → plus-group sum ~P = (S + total) / 2~
- Now just **count subsets** summing to ~P~: ~dp[a] += dp[a - num]~, loop **downwards**

==Odd (S + total) or |S| > total → answer 0.== O(n × P) time.`,
        answerHi: `± pe brute-force mat karo. Pehle algebra:

- ~P − N = S~ aur ~P + N = total~ → plus group ka sum ~P = (S + total) / 2~
- Ab bas ~P~ sum karne wale **subsets gino**: ~dp[a] += dp[a - num]~, loop **neeche ki taraf**

==(S + total) odd ya |S| > total → answer 0.== O(n × P) time.`,
        explanation: `### Problem in one line

~nums = [1,1,1,1,1]~, ~S = 3~. Put ~+~ or ~−~ before every number. Count the
expressions that evaluate to 3. Answer: **5**.

### The boring way

- Every number gets ~+~ or ~−~ → ~2^n~ expressions to evaluate
- Fine for 5 numbers (32); dead for 35 (about 34 billion)
- Works, but the interviewer knows a slicker path

### The smart idea: two teams, two equations

Split the numbers into two teams: **Team Plus** (sum ~P~) and **Team Minus**
(sum ~N~). Then two facts always hold:

- ~P − N = S~ (the target)
- ~P + N = total~ (every number is in exactly one team)

Add the two equations: ~2P = S + total~, so
==P = (S + total) / 2 — assigning signs is just **picking the plus team**!==

Now the problem is a pure **subset count**: how many subsets sum to ~P~? A 0/1
knapsack where ~dp[a] += dp[a - num]~ and the inner loop runs **downwards** — so
each number is picked at most once, like one turn per player.

### Dry run

~nums = [1,1,1,1,1]~, ~S = 3~, ~total = 5~ → ~P = (3+5)/2 = 4~. Count subsets
summing to 4:

~~~
dp[a] = subsets (of the numbers so far) summing to a

start:        dp = [1, 0, 0, 0, 0]
after 1st 1:  dp = [1, 1, 0, 0, 0]
after 2nd 1:  dp = [1, 2, 1, 0, 0]
after 3rd 1:  dp = [1, 3, 3, 1, 0]
after 4th 1:  dp = [1, 4, 6, 4, 1]
after 5th 1:  dp = [1, 5, 10, 10, 5]   ← dp[4] = 5
~~~

With five 1s the table literally fills with **Pascal's triangle** — of the 5
ones, pick any 4 → ~C(5,4) = 5~ ✓

### Steps

1. Compute ~total~; if ~|S| > total~ or ~(S + total)~ is odd → return 0
2. Set ~p = (S + total) / 2~; ~dp[0] = 1~
3. For each number, loop ~a~ from ~p~ **down** to the number
4. ~dp[a] += dp[a - num]~ — add "subsets that include this number"
5. Return ~dp[p]~

### Complexity

- **Time: O(n × P)** — each number sweeps the dp array once (P ≤ total)
- **Space: O(P)** — one 1-D array

> INTERVIEW: "Why loop downwards?" — going up would let the same number be
> reused many times (unbounded knapsack). Downward keeps every number to **one
> pick** — that is the 0/1 rule.`,
        explanationHi: `### Ek line mein problem

~nums = [1,1,1,1,1]~, ~S = 3~. Har number ke aage ~+~ ya ~−~ lagao. 3 banane
wale expressions gino. Answer: **5**.

### Boring wala tarika

- Har number pe ~+~ ya ~−~ → ~2^n~ expressions evaluate karo
- 5 numbers (32) theek; 35 pe dead (about 34 billion)
- Chalta hai, par interviewer ko isse slick rasta pata hai

### Smart idea: do team, do equations

Numbers ko do team mein baanto: **Team Plus** (sum ~P~) aur **Team Minus**
(sum ~N~). Do baatein hamesha sahi hain:

- ~P − N = S~ (target)
- ~P + N = total~ (har number kisi ek team mein)

Dono equations jodo: ~2P = S + total~, isliye
==P = (S + total) / 2 — sign lagana matlab bas **plus team chunna**!==

Ab problem pure **subset count** hai: kitne subsets ka sum ~P~ hai? 0/1
knapsack jaisa: ~dp[a] += dp[a - num]~, inner loop **neeche** chalta hai — har
number sirf ek baar chune jaaye, ek player ek turn.

### Dry run

~nums = [1,1,1,1,1]~, ~S = 3~, ~total = 5~ → ~P = (3+5)/2 = 4~. Sum 4 wale
subsets gino:

~~~
dp[a] = (ab tak ke numbers se) sum a banane wale subsets

start:        dp = [1, 0, 0, 0, 0]
after 1st 1:  dp = [1, 1, 0, 0, 0]
after 2nd 1:  dp = [1, 2, 1, 0, 0]
after 3rd 1:  dp = [1, 3, 3, 1, 0]
after 4th 1:  dp = [1, 4, 6, 4, 1]
after 5th 1:  dp = [1, 5, 10, 10, 5]   ← dp[4] = 5
~~~

Paanch 1s ke saath table literally **Pascal's triangle** bhar deti hai — 5 ones
mein se koi bhi 4 chuno → ~C(5,4) = 5~ ✓

### Steps

1. ~total~ nikalo; ~|S| > total~ ya ~(S + total)~ odd → return 0
2. ~p = (S + total) / 2~; ~dp[0] = 1~
3. Har number ke liye ~a~ ko ~p~ se us number tak **neeche** loop karo
4. ~dp[a] += dp[a - num]~ — "yeh number lene wale subsets" jodo
5. Return ~dp[p]~

### Complexity

- **Time: O(n × P)** — har number dp array pe ek sweep (P ≤ total)
- **Space: O(P)** — ek 1-D array

> INTERVIEW: "Loop neeche kyun?" — upar chalaate to same number baar-baar use
> ho sakta (unbounded knapsack). Neeche = har number **ek hi pick** — yehi 0/1
> rule hai.`,
        diagram: `nums = [1,1,1,1,1], S = 3, total 5

P = (3+5)/2 = 4 → subsets summing to 4
= C(5,4) = 5 ways`,
        memoryHook: `Positives minus negatives = target; positives plus negatives = total — two equations, one unknown.`,
        hint: `If P is the sum of the + numbers, what two equations does P satisfy?`,
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int findTargetSumWays(int[] nums, int s) {\n    int total = 0;\n    for (int n : nums) total += n;\n    if (Math.abs(s) > total || (s + total) % 2 != 0) return 0;\n\n    int p = (s + total) / 2;\n    int[] dp = new int[p + 1];\n    dp[0] = 1;\n    for (int n : nums)\n        for (int a = p; a >= n; a--)\n            dp[a] += dp[a - n];\n    return dp[p];\n}',
      },
      {
        question: `Interleaving String (LC 97) — is s3 an interleaving of s1 and s2?`,
        answer: `First check ~s3.length() == m + n~. Then ~dp[i][j]~ = can ~s3[0..i+j)~ come
from ~s1[0..i)~ + ~s2[0..j)~?

- last char from ~s1~: ~dp[i-1][j] && s1[i-1] == s3[i+j-1]~
- last char from ~s2~: ~dp[i][j-1] && s2[j-1] == s3[i+j-1]~

==dp[m][n] true → yes.== O(mn) time, O(mn) space.`,
        answerHi: `Pehle check karo ~s3.length() == m + n~. Phir ~dp[i][j]~ = kya ~s3[0..i+j)~
ban sakta hai ~s1[0..i)~ + ~s2[0..j)~ se?

- aakhri char ~s1~ se: ~dp[i-1][j] && s1[i-1] == s3[i+j-1]~
- aakhri char ~s2~ se: ~dp[i][j-1] && s2[j-1] == s3[i+j-1]~

==dp[m][n] true → haan.== O(mn) time, O(mn) space.`,
        explanation: `### Problem in one line

Shuffle ~s1 = "aabcc"~ and ~s2 = "dbbca"~ keeping each string's internal order.
Is ~s3 = "aadbbcbcac"~ one such shuffle? Here: **yes**.

### The boring way

- Recursion: each step takes the next char from ~s1~ or from ~s2~ — 2 branches
- The same ~(i, j)~ position is reached by many paths → exponential
- Works for tiny strings, chokes quickly

### The smart idea: a zipper merge

Think of a highway flyover where **two lanes merge** (zipper merge). Cars from
lane A keep their A-order, lane B keeps its B-order. ~s3~ is the merged lane.

Every car in ~s3~ is either the **next car from s1** or the **next car from
s2** — there is no third option. So walk a grid:

- rows = chars taken from ~s1~ (move **down**), columns = chars taken from ~s2~
  (move **right**)
- ==dp[i][j] = "after taking i from s1 and j from s2, the first i + j chars of s3 match" — a reachability walk through the grid==
- ~dp[m][n]~ true → everything merged → interleaving works

### Dry run

Small case: ~s1 = "ab"~, ~s2 = "cd"~, ~s3 = "acbd"~ → true.

~~~
          ""     c      d
    ""     T      F      F
    a      T      T      F
    b      F      T      T   ← answer
~~~

Reading two cells:

- ~dp[1][1]~ (took "a" + "c", need "ac"): last char 'c' came from ~s2~, and
  ~dp[1][0]~ is T → **T**
- ~dp[2][2]~ (took "ab" + "cd", need "acbd"): last char 'd' came from ~s2~,
  and ~dp[2][1]~ is T → **T**

### Steps

1. If ~s3.length() != m + n~ → false (nothing left to think about)
2. ~dp[0][0] = true~; fill first column (only ~s1~) and first row (only ~s2~)
3. For each ~(i, j)~: the char ~s3[i+j-1]~ must come from ~s1~ or ~s2~
4. ~s1~ route: ~dp[i-1][j] && s1[i-1] == s3[i+j-1]~
5. ~s2~ route: ~dp[i][j-1] && s2[j-1] == s3[i+j-1]~
6. Return ~dp[m][n]~

### Complexity

- **Time: O(mn)** — each cell is two char comparisons
- **Space: O(mn)** — the boolean grid (O(n) with a rolling row)

> INTERVIEW: classic trap — same ~s1, s2~ but ~s3 = "aadbbbaccc"~ → **false**.
> After ~aad~, the ~bbb~ block eats every b from both strings; the next ~s3~
> char ~a~ is then stuck behind ~s2~'s ~c~. Order, not letters, decides.`,
        explanationHi: `### Ek line mein problem

~s1 = "aabcc"~ aur ~s2 = "dbbca"~ ko aise shuffle karo ki dono ka andar ka
order na toote. Kya ~s3 = "aadbbcbcac"~ aisa shuffle hai? Yahan: **haan**.

### Boring wala tarika

- Recursion: har step pe ~s1~ ka next char ya ~s2~ ka — 2 branches
- Wahi ~(i, j)~ position kai raston se aati hai → exponential
- Chhoti strings pe chalega, thodi badi pe atak jaayega

### Smart idea: zipper merge

Highway flyover pe **do lanes ka merge** socho. Lane A ki gaadiyan apna
A-order rakhti hain, lane B apna B-order. ~s3~ = merged lane.

~s3~ ki har gaadi ya to ~s1~ ki next gaadi hai ya ~s2~ ki — teesra option nahi.
To ek grid pe chalo:

- rows = ~s1~ se liye chars (**neeche** jao), columns = ~s2~ se liye (**right** jao)
- ==dp[i][j] = "s1 se i aur s2 se j le liya, s3 ke pehle i + j chars match" — grid mein reachability walk==
- ~dp[m][n]~ true → sab merge ho gaya → interleaving possible

### Dry run

Chhota case: ~s1 = "ab"~, ~s2 = "cd"~, ~s3 = "acbd"~ → true.

~~~
          ""     c      d
    ""     T      F      F
    a      T      T      F
    b      F      T      T   ← answer
~~~

Do cells padho:

- ~dp[1][1]~ ("a" + "c" liya, "ac" chahiye): aakhri char 'c' ~s2~ se aaya, aur
  ~dp[1][0]~ T hai → **T**
- ~dp[2][2]~ ("ab" + "cd" liya, "acbd" chahiye): aakhri char 'd' ~s2~ se aaya,
  aur ~dp[2][1]~ T hai → **T**

### Steps

1. ~s3.length() != m + n~ → false (aage sochne ki zaroorat nahi)
2. ~dp[0][0] = true~; pehla column (sirf ~s1~) aur pehli row (sirf ~s2~) bharo
3. Har ~(i, j)~ pe: ~s3[i+j-1]~ ya ~s1~ se aaya hai ya ~s2~ se
4. ~s1~ rasta: ~dp[i-1][j] && s1[i-1] == s3[i+j-1]~
5. ~s2~ rasta: ~dp[i][j-1] && s2[j-1] == s3[i+j-1]~
6. Return ~dp[m][n]~

### Complexity

- **Time: O(mn)** — har cell do char comparisons
- **Space: O(mn)** — boolean grid (rolling row se O(n))

> INTERVIEW: classic trap — same ~s1, s2~ lekin ~s3 = "aadbbbaccc"~ → **false**.
> ~aad~ ke baad ~bbb~ block dono strings ke saare ~b~ kha jaata hai; phir ~s3~
> ka ~a~, ~s2~ ke ~c~ ke peeche fas jaata hai. Letters nahi, **order** decide
> karta hai.`,
        diagram: `s1="aabcc", s2="dbbca", s3="aadbbcbcac"

s3 = a a d b b c b c a c
     1 1 2 2 2 2 1 1 2 1   (1 = from s1, 2 = from s2)

walk the grid: DOWN = take from s1, RIGHT = take from s2`,
        memoryHook: `Each s3 character came from s1 (move down) or s2 (move right) — walk the grid.`,
        hint: `If you took i chars from s1 and j from s2, how many s3 characters are used?`,
        tags: 'dsa, dp',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean isInterleave(String s1, String s2, String s3) {\n    int m = s1.length(), n = s2.length();\n    if (s3.length() != m + n) return false;\n\n    boolean[][] dp = new boolean[m + 1][n + 1];\n    dp[0][0] = true;\n    for (int i = 1; i <= m; i++) dp[i][0] = dp[i - 1][0] && s1.charAt(i - 1) == s3.charAt(i - 1);\n    for (int j = 1; j <= n; j++) dp[0][j] = dp[0][j - 1] && s2.charAt(j - 1) == s3.charAt(j - 1);\n\n    for (int i = 1; i <= m; i++)\n        for (int j = 1; j <= n; j++)\n            dp[i][j] = (dp[i - 1][j] && s1.charAt(i - 1) == s3.charAt(i + j - 1))\n                     || (dp[i][j - 1] && s2.charAt(j - 1) == s3.charAt(i + j - 1));\n    return dp[m][n];\n}',
      },
      {
        question: `Longest Increasing Path in a Matrix (LC 329) — longest path of strictly increasing cells (4 directions).`,
        answer: `Run **DFS from every cell**, but **cache** each cell's answer.

- ~dfs(r,c) = 1 + max over strictly greater neighbours~
- Cache in ~memo[r][c]~ — ==strictly increasing means no cycles (a DAG), so caching is safe==
- Answer = max over all cells. O(mn) time, O(mn) space.`,
        answerHi: `**Har cell se DFS** chalao, par har cell ka answer **cache** karo.

- ~dfs(r,c) = 1 + max(strictly bade neighbours ka dfs)~
- ~memo[r][c]~ mein cache — ==strictly increasing hai to cycle nahi ban sakti (DAG), cache karna safe hai==
- Answer = saare cells ka max. O(mn) time, O(mn) space.`,
        explanation: `### Problem in one line

In ~[[9,9,4],[6,6,8],[2,1,1]]~, walk from cell to cell (up/down/left/right),
only onto a **strictly bigger** value. Longest such walk: ~1 → 2 → 6 → 9~,
length **4**.

### The boring way

- Plain DFS/BFS from every cell, no memory
- The same cell's answer gets recomputed for every start point → up to ~O((mn)^2)~
- A 200×200 grid: about **1.6 billion** steps — too slow

### The smart idea: climbing is one-way

Climb a rocky hill where every step **must go up**. You can never walk in a
circle — coming back would mean stepping down. ==So every cell has ONE fixed longest-climb value, like a number stamped on the rock.==

That makes the whole grid a **DAG** (Directed Acyclic Graph — one-way arrows, no
loops), and on a DAG **memoized DFS** is legal:

- ~dfs(r,c)~ = longest climb starting here
- ask the 4 neighbours that are **strictly bigger**, take the best, add 1
- stamp the answer on the rock (~memo~) — nobody ever recomputes it

### Dry run

Tiny matrix ~[[1,2],[3,4]]~ (deepest call finishes first):

| dfs call | value | bigger neighbours | result |
|---|---|---|---|
| ~dfs(1,1)~ | 4 | none | 1 |
| ~dfs(1,0)~ | 3 | 4 (right) | 1 + 1 = 2 |
| ~dfs(0,1)~ | 2 | 4 (down) | 1 + 1 = 2 |
| ~dfs(0,0)~ | 1 | 2 (right), 3 (down) | 1 + max(2, 2) = 3 |

Answer: **3** — climb ~1 → 2 → 4~ or ~1 → 3 → 4~.

### Steps

1. ~memo~ grid of zeros (0 = "not computed yet")
2. For **every** cell, run ~dfs(r,c)~, keep the best
3. In ~dfs~: if ~memo~ is already set, return it — one glance, done
4. Try all 4 neighbours; only **strictly bigger** ones count
5. ~memo[r][c] = 1 + best neighbour~ and return it

### Complexity

- **Time: O(mn)** — memoization makes each cell compute exactly once
- **Space: O(mn)** — the memo grid (plus recursion stack up to ~mn~)

> INTERVIEW: "When is memoized DFS valid?" — only when the move graph has **no
> cycles**; here strict increase is the guarantee. If equal values were allowed,
> you would first sort cells by value (a topological order) and DP in that
> order.`,
        explanationHi: `### Ek line mein problem

~[[9,9,4],[6,6,8],[2,1,1]]~ mein cell se cell chalo (up/down/left/right), par
sirf **strictly bade** value pe. Sabse lambi walk: ~1 → 2 → 6 → 9~, length **4**.

### Boring wala tarika

- Har cell se plain DFS/BFS, koi memory nahi
- Same cell ka answer har start point ke liye dobara → ~O((mn)^2)~ tak
- 200×200 grid: about **1.6 billion** steps — bahut slow

### Smart idea: climbing one-way hai

Ek rocky pahad socho jahan har step **sirf upar** jaata hai. Circle mein ghoomna
impossible — wapas aane ke liye neeche utarna padega. ==Isliye har cell ka ONE fixed longest-climb value hai, jaise chaat pe likha hua number.==

Poori grid ban jaati hai **DAG** (Directed Acyclic Graph — one-way arrows, no
loops), aur DAG pe **memoized DFS** legal hai:

- ~dfs(r,c)~ = yahan se lambi climb
- **strictly bade** 4 neighbours se poocho, best lo, 1 jodo
- answer chaat pe likh do (~memo~) — koi dobara compute nahi karta

### Dry run

Chhota matrix ~[[1,2],[3,4]]~ (sabse gehri call pehle khatam hoti hai):

| dfs call | value | bade neighbours | result |
|---|---|---|---|
| ~dfs(1,1)~ | 4 | koi nahi | 1 |
| ~dfs(1,0)~ | 3 | 4 (right) | 1 + 1 = 2 |
| ~dfs(0,1)~ | 2 | 4 (down) | 1 + 1 = 2 |
| ~dfs(0,0)~ | 1 | 2 (right), 3 (down) | 1 + max(2, 2) = 3 |

Answer: **3** — ~1 → 2 → 4~ ya ~1 → 3 → 4~.

### Steps

1. Zeros ka ~memo~ grid (0 = "abhi compute nahi hua")
2. **Har** cell pe ~dfs(r,c)~ chalao, best track karo
3. ~dfs~ mein: ~memo~ set hai to wahi return — ek nazar, done
4. 4 neighbours try karo; sirf **strictly bade** count honge
5. ~memo[r][c] = 1 + best neighbour~ karke return karo

### Complexity

- **Time: O(mn)** — memo se har cell exactly ek baar compute hota hai
- **Space: O(mn)** — memo grid (recursion stack ~mn~ tak)

> INTERVIEW: "Memoized DFS kab valid hai?" — jab move graph mein **cycle na
> ho**; yahan strict increase wahi guarantee hai. Equal values allowed hoti to
> pehle cells ko value ke order mein sort karke (topological order) DP karna
> padta.`,
        diagram: ` 9*  9   4
 ▲
 6*  6   8     best climb: 1 → 2 → 6 → 9
 ▲              start at the 1 (bottom-middle)
 2*◄─1   1     LEFT to 2, then UP, UP`,
        memoryHook: `Water only flows uphill here — no loops possible, so memory is safe.`,
        hint: `Why can't you revisit a cell in a strictly increasing path — and why does that make memoization valid?`,
        tags: 'dsa, dp, dfs, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'private int[][] memo;\n\npublic int longestIncreasingPath(int[][] matrix) {\n    int m = matrix.length, n = matrix[0].length;\n    memo = new int[m][n];\n    int best = 0;\n    for (int r = 0; r < m; r++)\n        for (int c = 0; c < n; c++)\n            best = Math.max(best, dfs(matrix, r, c));\n    return best;\n}\n\nprivate int dfs(int[][] mat, int r, int c) {\n    if (memo[r][c] != 0) return memo[r][c];\n    int best = 1;\n    int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};\n    for (int[] d : dirs) {\n        int nr = r + d[0], nc = c + d[1];\n        if (nr < 0 || nc < 0 || nr >= mat.length || nc >= mat[0].length) continue;\n        if (mat[nr][nc] > mat[r][c])\n            best = Math.max(best, 1 + dfs(mat, nr, nc));\n    }\n    return memo[r][c] = best;\n}',
      },
      {
        question: `Distinct Subsequences (LC 115) — count the ways t appears as a subsequence of s.`,
        answer: `~dp[i][j]~ = ways to build ~t[0..j)~ from ~s[0..i)~.

- Start each cell with ~dp[i][j] = dp[i-1][j]~ (skip ~s[i-1]~)
- Chars match → add ~dp[i-1][j-1]~ (spend ~s[i-1]~ on ~t[j-1]~)
- Base: ~dp[i][0] = 1~ (empty t: one way — delete everything)

==Use long: counts overflow int.== O(mn) time, O(mn) space.`,
        answerHi: `~dp[i][j]~ = ~s[0..i)~ se ~t[0..j)~ banane ke ways.

- Har cell shuru karo ~dp[i][j] = dp[i-1][j]~ se (~s[i-1]~ skip)
- Char match → ~dp[i-1][j-1]~ bhi jodo (~s[i-1]~ ko ~t[j-1]~ pe kharch karo)
- Base: ~dp[i][0] = 1~ (khali t: ek rasta — sab delete)

==long use karo: count int se overflow hota hai.== O(mn) time, O(mn) space.`,
        explanation: `### Problem in one line

~s = "rabbbit"~, ~t = "rabbit"~. Count how many ways you can **delete**
characters from ~s~ so that what remains is exactly ~t~. Answer: **3** (drop any
one of the three middle b's).

### The boring way

- Recursion: at each ~s~ char, "use it" or "skip it" until ~t~ is complete
- ~2^m~ paths, the same ~(i, j)~ states revisited constantly
- "rabbbit" alone spawns **128** branches

### The smart idea: spend it or save it

Think of ~t~ as a **shopping list** and ~s~ as the supermarket shelf, read left
to right. You tick list items off as you find them, **in order**. Count the ways
to tick the whole list.

When the shelf item matches the next list item, you have **two disjoint
futures**:

- **use it** — tick this list item, move both pointers (diagonal)
- **skip it** — leave the item, hope another match comes later (up)

==Two futures → counts **add**: on a match dp[i][j] = dp[i-1][j] + dp[i-1][j-1].==
This is LCS's skeleton, but counting instead of max-ing — and that addition is
exactly why ~long~ is needed.

### Dry run

Small case: ~s = "aaa"~, ~t = "aa"~ → C(3,2) = 3 ways.

~~~
        ""  a   a
    ""   1  0   0
    a    1  1   0
    a    1  2   1
    a    1  3   3   ← 3 ways
~~~

Zoom on ~dp[3][2]~ (s = "aaa", t = "aa"): 'a' matches → skip-futures
~dp[2][2] = 1~ plus use-futures ~dp[2][1] = 2~ → **3**.

The big one: ~s = "rabbbit"~, ~t = "rabbit"~ → the same walk ends at
~dp[7][6] = 3~ ✓ (the diagram shows the three deletions).

### Steps

1. ~(m+1) × (n+1)~ table of ~long~; ~dp[i][0] = 1~ for all i (empty list = one way)
2. For each ~(i, j)~: start with ~dp[i][j] = dp[i-1][j]~ (skip ~s~'s char)
3. If ~s[i-1] == t[j-1]~, add ~dp[i-1][j-1]~ (use it)
4. Answer ~dp[m][n]~ — cast to ~int~ only at the very end

### Complexity

- **Time: O(mn)** — each cell is one copy plus maybe one add
- **Space: O(mn)** — full table of longs (two rows give O(n))

> INTERVIEW: "Why ~long~?" — counts grow like binomials: ~s~ = 60 a's and ~t~ =
> 30 a's gives ~C(60,30) ≈ 1.18 × 10^17~ ways, far past ~int~'s 2.1 billion.
> Java wraps around silently; ~long~ is the fix.`,
        explanationHi: `### Ek line mein problem

~s = "rabbbit"~, ~t = "rabbit"~. ~s~ se characters **delete** karke ~t~ banane
ke kitne tarike hain? Answer: **3** (beech ki teen b's mein se koi ek drop karo).

### Boring wala tarika

- Recursion: har ~s~ char pe "use" ya "skip", jab tak ~t~ poora na ho
- ~2^m~ paths, wahi ~(i, j)~ states baar-baar
- "rabbbit" akela **128** branches bana deta hai

### Smart idea: kharch karo ya bachao

~t~ ko **shopping list** samjho aur ~s~ ko supermarket ki shelf — left se right.
List items order mein milte jao tick karte jao. Poori list tick karne ke kitne
tarike?

Shelf ka item next list item se match kare to **do alag futures** hain:

- **use karo** — list item tick, dono pointers aage (diagonal)
- **skip karo** — item chhodo, aage kahin aur match milega (upar)

==Do futures → count **jodo**: match pe dp[i][j] = dp[i-1][j] + dp[i-1][j-1].==
Yeh LCS ka hi skeleton hai, par max ki jagah addition — aur yehi addition ~long~
ki wajah hai.

### Dry run

Chhota case: ~s = "aaa"~, ~t = "aa"~ → C(3,2) = 3 ways.

~~~
        ""  a   a
    ""   1  0   0
    a    1  1   0
    a    1  2   1
    a    1  3   3   ← 3 ways
~~~

Zoom ~dp[3][2]~ (s = "aaa", t = "aa"): 'a' match → skip ~dp[2][2] = 1~ plus
use ~dp[2][1] = 2~ → **3**.

Bada wala: ~s = "rabbbit"~, ~t = "rabbit"~ → same walk ~dp[7][6] = 3~ pe khatam
hoti hai ✓ (diagram mein teen deletions dikh rahe hain).

### Steps

1. ~long~ ki ~(m+1) × (n+1)~ table; har ~i~ ke liye ~dp[i][0] = 1~ (khali list = ek rasta)
2. Har ~(i, j)~ pe: ~dp[i][j] = dp[i-1][j]~ se shuru (~s~ ka char skip)
3. ~s[i-1] == t[j-1]~ ho to ~dp[i-1][j-1]~ jodo (use karo)
4. Answer ~dp[m][n]~ — ~int~ mein cast sirf aakhri mein

### Complexity

- **Time: O(mn)** — har cell ek copy, kabhi ek add
- **Space: O(mn)** — longs ki poori table (do rows se O(n))

> INTERVIEW: "~long~ kyun?" — counts binomial ki tarah badhte hain: ~s~ = 60
> a's aur ~t~ = 30 a's → ~C(60,30) ≈ 1.18 × 10^17~ ways, ~int~ ke 2.1 billion
> se bahut aage. Java chupke se wrap karta hai; ~long~ hi fix hai.`,
        diagram: `s = "rabbbit", t = "rabbit"

3 ways (drop one of the three middle b's):
ra·bbit, rab·bit, rabb·it`,
        memoryHook: `Matching char = two futures (spend it or save it); counts add up.`,
        hint: `When the current characters match, what two disjoint choices do you have?`,
        tags: 'dsa, dp',
        difficulty: 'HARD',
        codeExample:
          'public int numDistinct(String s, String t) {\n    int m = s.length(), n = t.length();\n    long[][] dp = new long[m + 1][n + 1];\n    for (int i = 0; i <= m; i++) dp[i][0] = 1;\n\n    for (int i = 1; i <= m; i++)\n        for (int j = 1; j <= n; j++) {\n            dp[i][j] = dp[i - 1][j];\n            if (s.charAt(i - 1) == t.charAt(j - 1))\n                dp[i][j] += dp[i - 1][j - 1];\n        }\n    return (int) dp[m][n];\n}',
      },
      {
        question: `Edit Distance (LC 72) — minimum insert/delete/replace to convert word1 into word2.`,
        answer: `~dp[i][j]~ = min ops to turn ~word1[0..i)~ into ~word2[0..j)~.

- Chars **match** → free: ~dp[i-1][j-1]~
- No match → ~1 + min~ of three neighbours: **replace** (diagonal), **delete from w1** (up), **insert into w1** (left)
- Bases: ~dp[i][0] = i~, ~dp[0][j] = j~

==Bottom-right cell = answer.== O(mn) time, O(mn) space.`,
        answerHi: `~dp[i][j]~ = ~word1[0..i)~ ko ~word2[0..j)~ banane ke min ops.

- Char **match** → free: ~dp[i-1][j-1]~
- Match nahi → teen neighbours ka ~1 + min~: **replace** (diagonal), **w1 se delete** (upar), **w1 mein insert** (left)
- Base: ~dp[i][0] = i~, ~dp[0][j] = j~

==Bottom-right cell = answer.== O(mn) time, O(mn) space.`,
        explanation: `### Problem in one line

Turn ~"horse"~ into ~"ros"~ using the fewest **insert / delete / replace**
operations. Answer: **3** (horse → rorse → rose → ros).

### The boring way

- Try all three operations at every position, recursively
- Branch factor 3, depth up to ~max(m, n)~ → exponential
- "horse" → "ros" alone explodes into a tree of attempts

### The smart idea: three fix-it buttons

Your phone keyboard fixing a typo — you get **three buttons**:

- **Backspace** — delete a char from word1
- **Type** — insert a char into word1
- **Overwrite** — replace a char

Now compare the two words **from the end**, on a grid where ~dp[i][j]~ = cost to
fix ~word1[0..i)~ into ~word2[0..j)~:

- last chars **equal** → free! copy the diagonal ~dp[i-1][j-1]~
- different → press one button, and ==each button maps to one neighbour cell: replace ↖ (consumes both chars), delete ↑ (consumes only word1's), insert ← (consumes only word2's)==

That cell-to-button mapping is the whole problem.

### Dry run

~w1 = "horse"~, ~w2 = "ros"~ — the grid fills row by row:

~~~
        ""  r  o  s
    ""   0  1  2  3     ← "" → "ros": 3 inserts
    h    1  1  2  3
    o    2  2  1  2     ← o == o: diagonal 1, free
    r    3  2  2  2
    s    4  3  3  2
    e    5  4  4  3     ← answer: 3
~~~

Two cells zoomed:

- ~dp[2][2]~: 'o' == 'o' → copy ~dp[1][1] = 1~ (no cost)
- ~dp[5][3]~: 'e' ≠ 's' → ~1 + min(3, 2, 4) = 3~ — the best neighbour is ↑ (delete 'e')

In plain words: replace h→r, delete r, delete e → horse → rorse → rose → ros.

### Steps

1. ~(m+1) × (n+1)~ table; ~dp[i][0] = i~ (delete everything), ~dp[0][j] = j~ (insert everything)
2. For each ~(i, j)~ compare ~w1[i-1]~ with ~w2[j-1]~
3. Match → ~dp[i][j] = dp[i-1][j-1]~
4. No match → ~1 + min~ of diagonal, up, left
5. Answer ~dp[m][n]~

### Complexity

- **Time: O(mn)** — one pass over the grid, constant work per cell
- **Space: O(mn)** — full table (each row needs only the previous, so two rows → O(n))

> INTERVIEW: "Which operation consumes a character of word2 only?" — **insert**
> (the left cell): you insert ~w2[j-1]~ into ~w1~, so ~j~ shrinks but ~i~
> doesn't. Interviewers love asking this mapping in reverse.`,
        explanationHi: `### Ek line mein problem

~"horse"~ ko ~"ros"~ mein badlo, **insert / delete / replace** ops minimum
mein. Answer: **3** (horse → rorse → rose → ros).

### Boring wala tarika

- Har position pe teeno ops try karo, recursion
- Branch factor 3, depth ~max(m, n)~ tak → exponential
- "horse" → "ros" hi ek poora ped bana deta hai

### Smart idea: teen fix-it buttons

Phone keyboard ka typo fix socho — teen **buttons** milte hain:

- **Backspace** — word1 se char delete
- **Type** — word1 mein char insert
- **Overwrite** — char replace

Ab dono words **end se** compare karo, grid pe jahan ~dp[i][j]~ = ~word1[0..i)~
ko ~word2[0..j)~ mein fix karne ka cost:

- aakhri char **same** → free! diagonal ~dp[i-1][j-1]~ utha lo
- alag → ek button dabao, aur ==har button ek neighbour cell hai: replace ↖ (dono char kharch), delete ↑ (sirf word1 ka), insert ← (sirf word2 ka)==

Yehi cell-to-button mapping poori problem hai.

### Dry run

~w1 = "horse"~, ~w2 = "ros"~ — grid row by row bharta hai:

~~~
        ""  r  o  s
    ""   0  1  2  3     ← "" → "ros": 3 inserts
    h    1  1  2  3
    o    2  2  1  2     ← o == o: diagonal 1, free
    r    3  2  2  2
    s    4  3  3  2
    e    5  4  4  3     ← answer: 3
~~~

Do cells zoom:

- ~dp[2][2]~: 'o' == 'o' → ~dp[1][1] = 1~ copy (free)
- ~dp[5][3]~: 'e' ≠ 's' → ~1 + min(3, 2, 4) = 3~ — best neighbour ↑ ('e' delete)

Seedhi bhasha mein: h→r replace, r delete, e delete → horse → rorse → rose → ros.

### Steps

1. ~(m+1) × (n+1)~ table; ~dp[i][0] = i~ (sab delete), ~dp[0][j] = j~ (sab insert)
2. Har ~(i, j)~ pe ~w1[i-1]~ vs ~w2[j-1]~
3. Match → ~dp[i][j] = dp[i-1][j-1]~
4. Match nahi → diagonal, upar, left ka ~1 + min~
5. Answer ~dp[m][n]~

### Complexity

- **Time: O(mn)** — grid ka ek pass, har cell constant kaam
- **Space: O(mn)** — poori table (har row ko sirf pichli chahiye, to do rows → O(n))

> INTERVIEW: "Kaunsa op sirf word2 ka char kharch karta hai?" — **insert** (left
> cell): ~w2[j-1]~ ko ~w1~ mein ghusaate ho, ~j~ ghat-ta hai par ~i~ nahi.
> Interviewer yeh mapping ulta poochte hain.`,
        diagram: `w1 = "horse", w2 = "ros"

        ""  r  o  s
    ""   0  1  2  3
    h    1  1  2  3
    o    2  2  1  2
    r    3  2  2  2
    s    4  3  3  2
    e    5  4  4  3  ← 3 ops`,
        memoryHook: `Mismatch = 1 + cheapest of three neighbors: replace (diagonal), delete (up), insert (left).`,
        hint: `Which operation consumes a character from word1 only? From word2 only? From both?`,
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int minDistance(String w1, String w2) {\n    int m = w1.length(), n = w2.length();\n    int[][] dp = new int[m + 1][n + 1];\n    for (int i = 0; i <= m; i++) dp[i][0] = i;\n    for (int j = 0; j <= n; j++) dp[0][j] = j;\n\n    for (int i = 1; i <= m; i++)\n        for (int j = 1; j <= n; j++)\n            if (w1.charAt(i - 1) == w2.charAt(j - 1))\n                dp[i][j] = dp[i - 1][j - 1];\n            else\n                dp[i][j] = 1 + Math.min(dp[i - 1][j - 1],\n                            Math.min(dp[i - 1][j], dp[i][j - 1]));\n    return dp[m][n];\n}',
      },
      {
        question: `Burst Balloons (LC 312) — max coins from bursting balloons (neighbors merge when one pops). Interval DP.`,
        answer: `Think **backwards**: in each range, pick which balloon pops **LAST**.

- Pad ~nums~ with 1s on both ends
- ~dp[l][r]~ = best coins in the open interval ~(l, r)~; try each ~k~ as the last pop:
  ~dp[l][r] = max(dp[l][k] + a[l]·a[k]·a[r] + dp[k][r])~
- Fill by growing interval **length**. ==The last pop's neighbors are fixed: the range walls.== O(n³).`,
        answerHi: `**Ulta** socho: har range mein kaunsa balloon **AKHIRI** mein phatega.

- ~nums~ ke dono ends pe 1 laga do
- ~dp[l][r]~ = open interval ~(l, r)~ ka best; har ~k~ ko last maan ke try:
  ~dp[l][r] = max(dp[l][k] + a[l]·a[k]·a[r] + dp[k][r])~
- Interval **length** badhate hue bharo. ==Aakhri pop ke neighbors pakke: range ki deewarein.== O(n³).`,
        explanation: `### Problem in one line

~nums = [3,1,5,8]~. Popping balloon ~i~ earns ~left × nums[i] × right~ coins;
neighbours then become adjacent. Find the best popping order. Answer: **167**.

### The boring way

- Try every popping order → ~n!~ permutations
- 4 balloons = 24 tries; 12 balloons ≈ **479 million** — hopeless
- The "neighbours merge" rule also makes each simulation fiddly

### The smart idea: think LAST, not first

A row of balloons at a mela stall. Asking "**who pops first?**" is painful:
after every pop the neighbours **change**, so nothing stays fixed long enough to
build a recurrence.

Flip the question. ==Ask: "**who pops LAST** inside this stretch?"==

If balloon ~k~ is the last one standing between walls ~l~ and ~r~, then when it
finally pops:

- everything inside ~(l, k)~ and ~(k, r)~ has already popped
- its neighbours are exactly the **walls** ~a[l]~ and ~a[r]~ — fixed, known, no guessing
- coins: ~dp[l][k] + a[l]·a[k]·a[r] + dp[k][r]~ — two **independent** smaller stalls

Same "last, not first" trick as Matrix Chain Multiplication. The fake ~1~s glued
to both ends mean every pop always has two neighbours — zero edge cases.

### Dry run

~nums = [3,1,5,8]~ → padded ~a = [1,3,1,5,8,1]~:

~~~
len 2 — one balloon inside, walls are its neighbours:
  dp[0][2] = 1·3·1 = 3      dp[1][3] = 3·1·5 = 15
  dp[2][4] = 1·5·8 = 40     dp[3][5] = 5·8·1 = 40

len 3 — dp[1][4]: who pops LAST between walls 1 and 4?
  k=2 (balloon 1): 0 + 3·1·8 + 40  =  64
  k=3 (balloon 5): 15 + 3·5·8 + 0  = 135   ← winner
  dp[1][4] = 135

len 3 and 4 fill the same way:
  dp[0][3]=30  dp[2][5]=48  dp[0][4]=159  dp[1][5]=159

len 5 — dp[0][5], the whole stall: who pops LAST?
  k=1: 0  + 1·3·1 + 159 = 162
  k=2: 3  + 1·1·1 + 48  =  52
  k=3: 30 + 1·5·1 + 40  =  75
  k=4 (balloon 8): 159 + 1·8·1 + 0 = 167   ← winner

answer dp[0][5] = 167
~~~

Popping order (first → last): **1, 5, 3, 8** → coins ~15 + 120 + 24 + 8 = 167~ ✓

### Steps

1. Copy ~nums~ into ~a~ with ~a[0] = a[n+1] = 1~ (padding walls)
2. For interval **length** from 2 up to ~n + 1~
3. For each left wall ~l~, set ~r = l + len~
4. Try every ~k~ strictly between as the **last** pop; keep the max
5. Answer ~dp[0][n+1]~ — the whole padded row

### Complexity

- **Time: O(n³)** — ~n²~ intervals, each trying up to ~n~ candidates
- **Space: O(n²)** — the ~dp[l][r]~ table

> INTERVIEW: "Why think LAST, not first?" — a first pop makes the left and right
> stretches neighbours of each other, so their subproblems tangle. A last pop
> leaves two independent halves with fixed walls — clean DP. Matrix Chain
> Multiplication uses the same trick.`,
        explanationHi: `### Ek line mein problem

~nums = [3,1,5,8]~. Balloon ~i~ phatne pe coins = ~left × nums[i] × right~; phir
neighbours paas-paas aa jaate hain. Best popping order dhundo. Answer: **167**.

### Boring wala tarika

- Har popping order try karo → ~n!~ permutations
- 4 balloons = 24 tries; 12 balloons ≈ **479 million** — bekaar
- "neighbours merge" wala rule simulation bhi messy banata hai

### Smart idea: AKHIRI socho, pehle nahi

Mela stall pe balloons ki line. "**Kaun pehle phatega?**" — painful hai: har
pop ke baad neighbours **badal** jaate hain, recurrence banane ko kuch fixed
nahi rehta.

Sawal ulta karo. ==Poocho: "**is stretch mein kaun AKHIRI mein phatega?**"==

Agar balloon ~k~, walls ~l~ aur ~r~ ke beech aakhri bacha hai, to jab woh
phatega:

- ~(l, k)~ aur ~(k, r)~ ka sab pehle hi phat chuka hai
- uske neighbours sirf walls ~a[l]~ aur ~a[r]~ hain — pakke, fixed, koi guess nahi
- coins: ~dp[l][k] + a[l]·a[k]·a[r] + dp[k][r]~ — do **independent** chhote stalls

Matrix Chain Multiplication wala hi "last, not first" trick. Dono ends pe chipke
fake ~1~ ka matlab — har pop ke hamesha do neighbours, zero edge cases.

### Dry run

~nums = [3,1,5,8]~ → padded ~a = [1,3,1,5,8,1]~:

~~~
len 2 — andar ek balloon, walls uske neighbours:
  dp[0][2] = 1·3·1 = 3      dp[1][3] = 3·1·5 = 15
  dp[2][4] = 1·5·8 = 40     dp[3][5] = 5·8·1 = 40

len 3 — dp[1][4]: walls 1 aur 4 ke beech kaun LAST phatega?
  k=2 (balloon 1): 0 + 3·1·8 + 40  =  64
  k=3 (balloon 5): 15 + 3·5·8 + 0  = 135   ← winner
  dp[1][4] = 135

len 3 aur 4 same tarah:
  dp[0][3]=30  dp[2][5]=48  dp[0][4]=159  dp[1][5]=159

len 5 — dp[0][5], poora stall: kaun LAST phatega?
  k=1: 0  + 1·3·1 + 159 = 162
  k=2: 3  + 1·1·1 + 48  =  52
  k=3: 30 + 1·5·1 + 40  =  75
  k=4 (balloon 8): 159 + 1·8·1 + 0 = 167   ← winner

answer dp[0][5] = 167
~~~

Popping order (pehle → aakhri): **1, 5, 3, 8** → coins ~15 + 120 + 24 + 8 = 167~ ✓

### Steps

1. ~nums~ ko ~a~ mein copy karo, ~a[0] = a[n+1] = 1~ (padding walls)
2. Interval **length** 2 se ~n + 1~ tak
3. Har left wall ~l~ ke liye ~r = l + len~
4. Beech ka har ~k~ **aakhri** pop maan ke try karo; max rakho
5. Answer ~dp[0][n+1]~ — poori padded line

### Complexity

- **Time: O(n³)** — ~n²~ intervals, har ek pe ~n~ candidates
- **Space: O(n²)** — ~dp[l][r]~ table

> INTERVIEW: "LAST kyun, pehle nahi?" — pehla pop dono sides ko apas mein
> neighbour bana deta hai, subproblems ulajh jaati hain. Aakhri pop do
> independent halves deta hai fixed walls ke saath — clean DP. Matrix Chain
> Multiplication bhi yehi karta hai.`,
        diagram: `nums = [3,1,5,8] → padded [1,3,1,5,8,1]

dp over growing intervals (len 2 → 5)
k = last balloon burst inside (l, r)

optimal order: 1,5,3,8 → 167 coins`,
        memoryHook: `Decide the LAST pop — its neighbors are frozen and known.`,
        hint: `When a balloon bursts LAST in an interval, what are its left and right neighbors?`,
        tags: 'dsa, dp, interval-dp',
        difficulty: 'HARD',
        codeExample:
          'public int maxCoins(int[] nums) {\n    int n = nums.length;\n    int[] a = new int[n + 2];\n    a[0] = a[n + 1] = 1;\n    System.arraycopy(nums, 0, a, 1, n);\n\n    int[][] dp = new int[n + 2][n + 2];\n    for (int len = 2; len <= n + 1; len++)\n        for (int l = 0; l + len <= n + 1; l++) {\n            int r = l + len;\n            for (int k = l + 1; k < r; k++)\n                dp[l][r] = Math.max(dp[l][r],\n                    dp[l][k] + a[l] * a[k] * a[r] + dp[k][r]);\n        }\n    return dp[0][n + 1];\n}',
      },
      {
        question: `Regular Expression Matching (LC 10) — "." = any char, "x*" = zero+ x's; full-string match?`,
        answer: `~dp[i][j]~ = does ~s[0..i)~ match ~p[0..j)~?

- Star: ~dp[i][j] = dp[i][j-2]~ (zero copies) **or** ~dp[i-1][j]~ (star eats one more matching char)
- Normal char / ~.~ : match && ~dp[i-1][j-1]~

==Star has two doors: erase the pair, or swallow one more.== O(mn) time.`,
        answerHi: `~dp[i][j]~ = kya ~s[0..i)~ aur ~p[0..j)~ match hain?

- Star: ~dp[i][j] = dp[i][j-2]~ (zero copy) **ya** ~dp[i-1][j]~ (star ek aur matching char kha jaaye)
- Normal char / ~.~ : match && ~dp[i-1][j-1]~

==Star ke do darwaze: pair mita do, ya ek aur nigal jao.== O(mn) time.`,
        explanation: `### Problem in one line

Pattern rules: ~.~ matches any single char; ~x*~ matches **zero or more**
~x~'s. Does the **whole** string match? ~s = "aab"~, ~p = "c*a*b"~ → **true**
(~c*~ = zero c's, ~a*~ = two a's, ~b~ = b).

### The boring way

- Recursion: on a star, either drop the ~x*~ pair or eat one char and **stay**
  on the star
- Plain recursion re-solves the same ~(i, j)~ states many times — worst case
  exponential on star-heavy patterns
- ~"a*a*a*...b"~ style patterns are the classic killer

### The smart idea: the star's two doors

Read ~p~ as a little machine with two gadgets:

- ~.~ — a **joker card**: matches any one character
- ~x*~ — a **rubber stamp**: stamps ~x~ zero or more times

Fill the grid ~dp[i][j]~ = "does ~s~'s first ~i~ chars match ~p~'s first ~j~?".
Normal letters and ~.~ are easy — look diagonally. ==Only the **star** is hard, and it always has exactly **two doors**:==

- **Door 1 — zero copies**: the stamp stayed in the drawer. Erase the ~x*~ pair
  from the pattern → jump to ~dp[i][j-2]~
- **Door 2 — one more copy**: if ~x~ matches ~s~'s current char, the stamp eats
  it and stays open → look up to ~dp[i-1][j]~

Also pre-fill row 0: an empty ~s~ can still match ~"a*"~, ~"a*b*"~... — that is
exactly ~dp[0][j] = dp[0][j-2]~.

### Dry run

~~~
s = "aab", p = "c*a*b"

       ""   c   *   a   *   b
   ""   T   F   T   F   T   F
   a    F   F   F   T   T   F
   a    F   F   F   F   T   F
   b    F   F   F   F   F   T   ← true
~~~

Zoom on two star cells:

- ~dp[1][4]~ (s = "a", p = "c*a*"): star over 'a'. Door 1: ~dp[1][2]~ ("a" vs
  "c*") = F. Door 2: 'a' matches → ~dp[0][4]~ = T → **T**
- ~dp[3][5]~ (s = "aab", p = "c*a*b"): plain 'b' matches 'b' → ~dp[2][4]~ = T → **T**

### Steps

1. ~dp[0][0] = true~; pre-fill row 0: when ~p[j-1]~ is ~*~, set
   ~dp[0][j] = dp[0][j-2]~
2. For each ~(i, j)~ from 1
3. If ~p[j-1]~ is ~*~: Door 1 ~dp[i][j-2]~; if the starred char matches ~s[i-1]~
   (or is ~.~), also Door 2 ~dp[i-1][j]~
4. Else: ~dp[i][j] = (p[j-1] == s[i-1] || p[j-1] == '.') && dp[i-1][j-1]~
5. Return ~dp[m][n]~

### Complexity

- **Time: O(mn)** — each cell is constant work (a star = two looks)
- **Space: O(mn)** — boolean table (two rows → O(n))

> INTERVIEW: "Difference from LC 44 (Wildcard Matching)?" — there ~*~ matches
> **any** sequence of characters and no ~x~ sits before it; here ~*~ only
> repeats the char immediately before it. Different DP, same two-door thinking.`,
        explanationHi: `### Ek line mein problem

Pattern rules: ~.~ koi bhi ek char; ~x*~ — **zero ya zyada** ~x~. Kya **poori**
string match hoti hai? ~s = "aab"~, ~p = "c*a*b"~ → **true** (~c*~ = zero c,
~a*~ = do a, ~b~ = b).

### Boring wala tarika

- Recursion: star pe ya ~x*~ pair phenko, ya ek char khao aur star pe **raho**
- Plain recursion wahi ~(i, j)~ states baar-baar solve karta hai — star-heavy
  patterns pe worst case exponential
- ~"a*a*a*...b"~ type patterns classic killer hain

### Smart idea: star ke do darwaze

~p~ ko chhoti machine samjho do gadgets ke saath:

- ~.~ — **joker card**: koi bhi ek char match
- ~x*~ — **rubber stamp**: ~x~ ko zero ya zyada baar stamp

Grid bharo: ~dp[i][j]~ = "~s~ ke pehle ~i~ aur ~p~ ke pehle ~j~ match hain?".
Normal letters aur ~.~ aasan hain — diagonal dekho. ==Sirf **star** mushkil hai, aur uske hamesha exactly **do darwaze** hote hain:==

- **Darwaza 1 — zero copy**: stamp drawer mein pada raha. Pattern se ~x*~ pair
  mita do → ~dp[i][j-2]~
- **Darwaza 2 — ek aur copy**: ~x~, ~s~ ke current char se match kare to stamp
  use kha jaata hai, stamp khula rehta hai → ~dp[i-1][j]~

Row 0 bhi pre-fill karo: khali ~s~ bhi ~"a*"~, ~"a*b*"~ se match ho sakti hai —
yehi ~dp[0][j] = dp[0][j-2]~ hai.

### Dry run

~~~
s = "aab", p = "c*a*b"

       ""   c   *   a   *   b
   ""   T   F   T   F   T   F
   a    F   F   F   T   T   F
   a    F   F   F   F   T   F
   b    F   F   F   F   F   T   ← true
~~~

Do star cells zoom:

- ~dp[1][4]~ (s = "a", p = "c*a*"): 'a' wala star. Darwaza 1: ~dp[1][2]~
  ("a" vs "c*") = F. Darwaza 2: 'a' match → ~dp[0][4]~ = T → **T**
- ~dp[3][5]~ (s = "aab", p = "c*a*b"): seedha 'b' = 'b' → ~dp[2][4]~ = T → **T**

### Steps

1. ~dp[0][0] = true~; row 0 pre-fill: ~p[j-1]~ = ~*~ ho to ~dp[0][j] = dp[0][j-2]~
2. Har ~(i, j)~ 1 se
3. ~p[j-1]~ = ~*~ ho to: Darwaza 1 ~dp[i][j-2]~; starred char ~s[i-1]~ se match
   kare (ya ~.~ ho) to Darwaza 2 ~dp[i-1][j]~ bhi
4. Warna: ~dp[i][j] = (p[j-1] == s[i-1] || p[j-1] == '.') && dp[i-1][j-1]~
5. Return ~dp[m][n]~

### Complexity

- **Time: O(mn)** — har cell constant kaam (star = do jhaanki)
- **Space: O(mn)** — boolean table (do rows se O(n))

> INTERVIEW: "LC 44 (Wildcard) se difference?" — wahan ~*~ characters ki **koi
> bhi** sequence match karta hai aur uske pehle koi ~x~ nahi hota; yahan ~*~
> sirf apne theek pehle wale char ko repeat karta hai. DP alag, do-darwaza
> soch same.`,
        diagram: `s="aab", p="c*a*b"

c* → zero c; a* → two a; b → b

      ""   c    *    a    *    b
  ""   T   F    T   F    T    F
  a    F   F    F   T    T    F
  a    F   F    F   F    T    F
  b    F   F    F   F    F    T ✓`,
        memoryHook: `Star has two doors: erase the pair, or swallow one more matching char.`,
        hint: `When the char before * matches, what are the two ways the star can still succeed?`,
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'public boolean isMatch(String s, String p) {\n    int m = s.length(), n = p.length();\n    boolean[][] dp = new boolean[m + 1][n + 1];\n    dp[0][0] = true;\n    for (int j = 2; j <= n; j++)\n        if (p.charAt(j - 1) == \'*\') dp[0][j] = dp[0][j - 2];\n\n    for (int i = 1; i <= m; i++)\n        for (int j = 1; j <= n; j++) {\n            char pc = p.charAt(j - 1), sc = s.charAt(i - 1);\n            if (pc == \'*\') {\n                dp[i][j] = dp[i][j - 2];\n                if (p.charAt(j - 2) == sc || p.charAt(j - 2) == \'.\')\n                    dp[i][j] |= dp[i - 1][j];\n            } else {\n                dp[i][j] = (pc == sc || pc == \'.\') && dp[i - 1][j - 1];\n            }\n        }\n    return dp[m][n];\n}',
      },
    ],
  },
]
