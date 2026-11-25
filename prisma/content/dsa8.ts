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
        question: 'Unique Paths (LC 62) — paths from top-left to bottom-right of an m×n grid moving only right/down.',
        answer:
          'dp[r][c] = paths to reach (r,c) = dp[r-1][c] + dp[r][c-1]; first row/column = 1. O(mn) time, O(n) with a rolling row. Combinatorics shortcut: C(m+n-2, m-1).',
        answerHi:
          'dp[r][c] = (r,c) tak paths = dp[r-1][c] + dp[r][c-1]; pehli row/column mein 1. O(mn), rolling row se O(n) space. Math shortcut: C(m+n-2, m-1).',
        explanation:
          'Pattern: grid path counting — the base of all 2-D DP. Each cell needs only top and left, so one 1-D array suffices. Unique Paths II adds obstacles; Min Path Sum switches aggregation to min.',
        explanationHi:
          'Pattern: grid path counting — 2-D DP ki neev. Cell sirf top aur left pe depend karta hai, isliye ek 1-D array kaafi hai.',
        diagram:
          '3×7 grid:\n\n1  1  1   1   1   1   1\n1  2  3   4   5   6   7\n1  3  6  10  15  21  28\n                answer 28',
        memoryHook: 'Ways to a cell = ways from above + ways from the left.',
        hint: 'From which two cells could you have entered the current cell?',
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int uniquePaths(int m, int n) {\n    int[] dp = new int[n];\n    Arrays.fill(dp, 1);\n    for (int r = 1; r < m; r++)\n        for (int c = 1; c < n; c++)\n            dp[c] += dp[c - 1];\n    return dp[n - 1];\n}',
      },
      {
        question: 'Longest Common Subsequence (LC 1143) — length of the longest subsequence present in both strings.',
        answer:
          'dp[i][j] = LCS of first i chars of a and first j of b. Match: 1 + dp[i-1][j-1]. Else: max(dp[i-1][j], dp[i][j-1]). O(mn). Reconstruct the string by backtracking through the full table.',
        answerHi:
          'dp[i][j] = a ke pehle i aur b ke pehle j chars ka LCS. Match: 1 + dp[i-1][j-1]. Warna: max(dp[i-1][j], dp[i][j-1]). O(mn).',
        explanation:
          'Pattern: THE two-sequence DP template — match/diagonal vs skip/max. Direct children: Edit Distance, Distinct Subsequences, Interleaving String. Learn this one cold and half of 2-D DP is done.',
        explanationHi:
          'Pattern: two-sequence DP ki maa template. Edit Distance, Interleaving, sab isi ke bachche hain.',
        diagram:
          'a = "abcde", b = "ace"\n\n        ""  a  c  e\n    ""   0  0  0  0\n    a    0  1  1  1\n    b    0  1  1  1\n    c    0  1  2  2\n    d    0  1  2  2\n    e    0  1  2  3  ← LCS 3',
        memoryHook: 'Match → diagonal + 1; no match → best of dropping either last char.',
        hint: 'When the last characters differ, what two smaller problems cover all options?',
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int longestCommonSubsequence(String a, String b) {\n    int m = a.length(), n = b.length();\n    int[][] dp = new int[m + 1][n + 1];\n    for (int i = 1; i <= m; i++)\n        for (int j = 1; j <= n; j++)\n            if (a.charAt(i - 1) == b.charAt(j - 1))\n                dp[i][j] = dp[i - 1][j - 1] + 1;\n            else\n                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);\n    return dp[m][n];\n}',
      },
      {
        question: 'Best Time to Buy and Sell Stock with Cooldown (LC 309) — unlimited transactions, one-day cooldown after selling.',
        answer:
          'State-machine DP with three states per day: hold (own stock), sold (sold today), rest (no stock, not sold today). hold = max(hold, rest - price); sold = hold + price; rest = max(rest, prevSold). Answer = max(sold, rest). O(n), O(1).',
        answerHi:
          'State machine DP — teen states: hold (stock hai), sold (aaj becha), rest (stock nahi). Transitions: hold = max(hold, rest - price); sold = hold + price; rest = max(rest, pichla sold). Answer = max(sold, rest).',
        explanation:
          'Pattern: explicit state-machine DP — draw circles (hold/sold/rest) and arrows (buy/sell/cooldown), translate to code. ALL stock problems are the same picture with different arrows. Drawing the diagram first is the winning move.',
        explanationHi:
          'Pattern: state machine DP — circles aur arrows banao, code ready. Saare stock problems yehi picture hain. Diagram pehle banao.',
        diagram:
          '      buy        sell\n  rest ⇄ hold ──────► sold\n   ▲                     │\n   └───── cooldown ──────┘\n\nprices = [1,2,3,0,2] → profit 3',
        memoryHook: 'Three hats: holding, just-sold, resting. Every day you keep or swap a hat.',
        hint: 'What distinct situations can you be in on any day, and how does each transition?',
        tags: 'dsa, dp, state-machine',
        difficulty: 'MEDIUM',
        codeExample:
          'public int maxProfit(int[] prices) {\n    int hold = -prices[0], sold = 0, rest = 0;\n    for (int i = 1; i < prices.length; i++) {\n        int prevSold = sold;\n        sold = hold + prices[i];\n        hold = Math.max(hold, rest - prices[i]);\n        rest = Math.max(rest, prevSold);\n    }\n    return Math.max(sold, rest);\n}',
      },
      {
        question: 'Coin Change II (LC 518) — COUNT combinations (order irrelevant) of coins summing to amount.',
        answer:
          '1-D DP with COINS as the OUTER loop: dp[a] += dp[a - coin]. Outer coins ⇒ each combination counted exactly once (canonical coin order). Amounts-outer would count permutations instead (that is LC 377). O(n × amount).',
        answerHi:
          '1-D DP, COINS ka loop BAHAR: dp[a] += dp[a - coin]. Coins bahar rakhne se har combination EK baar count hoti hai. Amount loop bahar hota to permutations count hote (LC 377).',
        explanation:
          'Pattern: combinations vs permutations — loop order is the entire difference. This is a top-3 DP trick question in interviews.',
        explanationHi:
          'Pattern: combinations vs permutations — LOOP ORDER hi fark hai. Top-3 trick question.',
        diagram:
          'coins = [1,2,5], amount = 5\n\nafter coin 1: dp = [1,1,1,1,1,1]\nafter coin 2: dp = [1,1,2,2,3,3]\nafter coin 5: dp = [1,1,2,2,3,4]\n\ndp[5] = 4',
        memoryHook: 'Coins outside = combinations; amounts outside = permutations.',
        hint: 'Why does the coin-outer loop prevent counting "1+2" and "2+1" separately?',
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int change(int amount, int[] coins) {\n    int[] dp = new int[amount + 1];\n    dp[0] = 1;\n    for (int coin : coins)\n        for (int a = coin; a <= amount; a++)\n            dp[a] += dp[a - coin];\n    return dp[amount];\n}',
      },
      {
        question: 'Target Sum (LC 494) — assign + or - to each number; count ways to hit target S.',
        answer:
          'Algebraic reduction: P (positives) - N (negatives) = S and P + N = total → P = (S + total) / 2. Count subsets summing to P via 0/1 knapsack counting (dp[s] += dp[s - num], downward). Odd (S + total) or |S| > total → 0.',
        answerHi:
          'Algebra se reduce karo: P - N = S aur P + N = total → P = (S + total) / 2. Ab P sum karne wale subsets COUNT karo (0/1 knapsack count, ulta loop). (S+total) odd ya |S| > total → 0.',
        explanation:
          'Pattern: restate before recursing — ± assignment is secretly a partition problem. The subset-COUNT knapsack (not min, not boolean) is the second pattern here.',
        explanationHi:
          'Pattern: DP se pehle problem ko alag roop mein likho. Subset-count knapsack dusra pattern hai.',
        diagram:
          'nums = [1,1,1,1,1], S = 3, total 5\n\nP = (3+5)/2 = 4 → subsets summing to 4\n= C(5,4) = 5 ways',
        memoryHook: 'Plus group minus minus group = target; plus group plus minus group = total — two equations, one unknown.',
        hint: 'If P is the sum of the + numbers, what two equations does P satisfy?',
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int findTargetSumWays(int[] nums, int s) {\n    int total = 0;\n    for (int n : nums) total += n;\n    if (Math.abs(s) > total || (s + total) % 2 != 0) return 0;\n\n    int p = (s + total) / 2;\n    int[] dp = new int[p + 1];\n    dp[0] = 1;\n    for (int n : nums)\n        for (int a = p; a >= n; a--)\n            dp[a] += dp[a - n];\n    return dp[p];\n}',
      },
      {
        question: 'Interleaving String (LC 97) — is s3 an interleaving of s1 and s2?',
        answer:
          'dp[i][j] = can s3[0..i+j) be formed from s1[0..i) + s2[0..j)? Transition: (s1 matches && dp[i-1][j]) || (s2 matches && dp[i][j-1]). dp[0][0] = true. Check s3.length == m + n first. O(mn).',
        answerHi:
          'dp[i][j] = kya s3 ka pehla i+j part, s1 ke i aur s2 ke j chars se ban sakta hai? (s1 match && dp[i-1][j]) || (s2 match && dp[i][j-1]). Pehle length check.',
        explanation:
          'Pattern: two-sequence grid walk — LCS family with boolean aggregation. Path through the grid = which string supplied each character of s3.',
        explanationHi:
          'Pattern: do strings ka grid walk — LCS family, boolean aggregation.',
        diagram:
          's1="aabcc", s2="dbbca", s3="aadbbcbcac"\n\neach char of s3 came from s1 (down) or s2 (right):\nwalk the grid → a a d b b c b c a c ✓',
        memoryHook: 'Each s3 character came from s1 (move down) or s2 (move right) — walk the grid.',
        hint: 'If you took i chars from s1 and j from s2, how many s3 characters are used?',
        tags: 'dsa, dp',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean isInterleave(String s1, String s2, String s3) {\n    int m = s1.length(), n = s2.length();\n    if (s3.length() != m + n) return false;\n\n    boolean[][] dp = new boolean[m + 1][n + 1];\n    dp[0][0] = true;\n    for (int i = 1; i <= m; i++) dp[i][0] = dp[i - 1][0] && s1.charAt(i - 1) == s3.charAt(i - 1);\n    for (int j = 1; j <= n; j++) dp[0][j] = dp[0][j - 1] && s2.charAt(j - 1) == s3.charAt(j - 1);\n\n    for (int i = 1; i <= m; i++)\n        for (int j = 1; j <= n; j++)\n            dp[i][j] = (dp[i - 1][j] && s1.charAt(i - 1) == s3.charAt(i + j - 1))\n                     || (dp[i][j - 1] && s2.charAt(j - 1) == s3.charAt(i + j - 1));\n    return dp[m][n];\n}',
      },
      {
        question: 'Longest Increasing Path in a Matrix (LC 329) — longest path of strictly increasing cells (4 directions).',
        answer:
          'Memoized DFS: longestFrom(r,c) = 1 + max over GREATER neighbors. Strictly increasing ⇒ the movement graph is a DAG (no cycles), so memoization is safe and each cell computes once. O(mn).',
        answerHi:
          'Memoized DFS: longestFrom(r,c) = 1 + max(greater neighbors). Strictly increasing hai to cycle nahi ban sakti — DAG hai — isliye memo safe, har cell ek baar compute. O(mn).',
        explanation:
          'Pattern: DAG in disguise — "when is memoized DFS valid? when no cycles exist" is the lesson interviewers extract. Strict monotonicity is the acyclicity certificate.',
        explanationHi:
          'Pattern: chhupa hua DAG — "memoized DFS kab valid? jab cycle na ho" — yahi lesson hai.',
        diagram:
          '9 9 4\n↑   ↑ ↓\n6 6 8\n↑     ↑\n2 1 → 1\n\nlongest: 1→2→6→9 (len 4)',
        memoryHook: 'Water only flows uphill here — no loops possible, so memory is safe.',
        hint: 'Why can\'t you revisit a cell in a strictly increasing path — and why does that make memoization valid?',
        tags: 'dsa, dp, dfs, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'private int[][] memo;\n\npublic int longestIncreasingPath(int[][] matrix) {\n    int m = matrix.length, n = matrix[0].length;\n    memo = new int[m][n];\n    int best = 0;\n    for (int r = 0; r < m; r++)\n        for (int c = 0; c < n; c++)\n            best = Math.max(best, dfs(matrix, r, c));\n    return best;\n}\n\nprivate int dfs(int[][] mat, int r, int c) {\n    if (memo[r][c] != 0) return memo[r][c];\n    int best = 1;\n    int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};\n    for (int[] d : dirs) {\n        int nr = r + d[0], nc = c + d[1];\n        if (nr < 0 || nc < 0 || nr >= mat.length || nc >= mat[0].length) continue;\n        if (mat[nr][nc] > mat[r][c])\n            best = Math.max(best, 1 + dfs(mat, nr, nc));\n    }\n    return memo[r][c] = best;\n}',
      },
      {
        question: 'Distinct Subsequences (LC 115) — count the ways t appears as a subsequence of s.',
        answer:
          'dp[i][j] = ways to build t[0..j) from s[0..i). If chars match: dp[i-1][j-1] (use it) + dp[i-1][j] (skip it). Else: dp[i-1][j]. dp[i][0] = 1. Use long — counts overflow int. O(mn).',
        answerHi:
          'dp[i][j] = s ke pehle i chars se t ke pehle j chars banane ke ways. Match: dp[i-1][j-1] (use) + dp[i-1][j] (skip). Warna sirf skip. dp[i][0]=1. Long use karo — overflow hota hai.',
        explanation:
          'Pattern: match-or-skip COUNTING — same skeleton as LCS but counts add. The long-overflow detail is a real bug source in Java.',
        explanationHi:
          'Pattern: match-or-skip counting. Java mein long overflow real bug hai.',
        diagram:
          's = "rabbbit", t = "rabbit"\n\n3 ways (drop one of the three middle b\'s):\nra·bbit, rab·bit, rabb·it',
        memoryHook: 'Matching char = two futures (spend it or save it); counts add up.',
        hint: 'When the current characters match, what two disjoint choices do you have?',
        tags: 'dsa, dp',
        difficulty: 'HARD',
        codeExample:
          'public int numDistinct(String s, String t) {\n    int m = s.length(), n = t.length();\n    long[][] dp = new long[m + 1][n + 1];\n    for (int i = 0; i <= m; i++) dp[i][0] = 1;\n\n    for (int i = 1; i <= m; i++)\n        for (int j = 1; j <= n; j++) {\n            dp[i][j] = dp[i - 1][j];\n            if (s.charAt(i - 1) == t.charAt(j - 1))\n                dp[i][j] += dp[i - 1][j - 1];\n        }\n    return (int) dp[m][n];\n}',
      },
      {
        question: 'Edit Distance (LC 72) — minimum insert/delete/replace to convert word1 into word2.',
        answer:
          'dp[i][j] = distance between first i of w1 and first j of w2. Match: dp[i-1][j-1]. Else 1 + min(replace dp[i-1][j-1], delete dp[i-1][j], insert dp[i][j-1]). Bases dp[i][0]=i, dp[0][j]=j. O(mn).',
        answerHi:
          'dp[i][j] = w1 ke i aur w2 ke j chars ka distance. Match: dp[i-1][j-1]. Warna 1 + min(replace, delete, insert). Base dp[i][0]=i, dp[0][j]=j.',
        explanation:
          'Pattern: three operations, three neighbor cells — delete consumes w1 (up), insert consumes w2 (left), replace consumes both (diagonal). THE classic interview DP; knowing the cell↔operation mapping is the test.',
        explanationHi:
          'Pattern: delete = upar (w1 se), insert = left (w2 se), replace = diagonal (dono se). Yeh mapping yaad rakho.',
        diagram:
          'w1 = "horse", w2 = "ros"\n\n        ""  r  o  s\n    ""   0  1  2  3\n    h    1  1  2  3\n    o    2  2  1  2\n    r    3  2  2  2\n    s    4  3  3  2\n    e    5  4  4  3  ← 3 ops',
        memoryHook: 'Mismatch = 1 + cheapest of three neighbors: replace (diagonal), delete (up), insert (left).',
        hint: 'Which operation consumes a character from word1 only? From word2 only? From both?',
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int minDistance(String w1, String w2) {\n    int m = w1.length(), n = w2.length();\n    int[][] dp = new int[m + 1][n + 1];\n    for (int i = 0; i <= m; i++) dp[i][0] = i;\n    for (int j = 0; j <= n; j++) dp[0][j] = j;\n\n    for (int i = 1; i <= m; i++)\n        for (int j = 1; j <= n; j++)\n            if (w1.charAt(i - 1) == w2.charAt(j - 1))\n                dp[i][j] = dp[i - 1][j - 1];\n            else\n                dp[i][j] = 1 + Math.min(dp[i - 1][j - 1],\n                            Math.min(dp[i - 1][j], dp[i][j - 1]));\n    return dp[m][n];\n}',
      },
      {
        question: 'Burst Balloons (LC 312) — max coins from bursting balloons (neighbors merge when one pops). Interval DP.',
        answer:
          'Decide which balloon bursts LAST in each interval — the last one has FIXED neighbors (the interval boundaries). dp[l][r] = max over k of dp[l][k] + nums[l]*nums[k]*nums[r] + dp[k][r], k = last burst in open interval (l, r). Pad nums with 1s. O(n³).',
        answerHi:
          'Socho kaun balloon AKHIRI mein phatega — aakhri wale ke neighbors PAKKE hote hain (range boundaries). dp[l][r] = max over k: dp[l][k] + nums[l]*nums[k]*nums[r] + dp[k][r]. Dono ends pe 1 laga do. O(n³).',
        explanation:
          'Pattern: interval DP + the last-action trick — reversing the decision ("who goes LAST") freezes the unknown neighbors. Same idea as matrix chain multiplication. The 1-padding removes all edge cases.',
        explanationHi:
          'Pattern: interval DP + last-action trick — decision ulta karne se neighbors pakke. Matrix Chain Multiplication bhi yehi hai. 1-padding edge cases khatam karti hai.',
        diagram:
          'nums = [3,1,5,8] → padded [1,3,1,5,8,1]\n\ndp over growing intervals (len 2 → 5)\nk = last balloon burst inside (l, r)\n\noptimal order: 1,5,3,8 → 167 coins',
        memoryHook: 'Decide the LAST pop — its neighbors are frozen and known.',
        hint: 'When a balloon bursts LAST in an interval, what are its left and right neighbors?',
        tags: 'dsa, dp, interval-dp',
        difficulty: 'HARD',
        codeExample:
          'public int maxCoins(int[] nums) {\n    int n = nums.length;\n    int[] a = new int[n + 2];\n    a[0] = a[n + 1] = 1;\n    System.arraycopy(nums, 0, a, 1, n);\n\n    int[][] dp = new int[n + 2][n + 2];\n    for (int len = 2; len <= n + 1; len++)\n        for (int l = 0; l + len <= n + 1; l++) {\n            int r = l + len;\n            for (int k = l + 1; k < r; k++)\n                dp[l][r] = Math.max(dp[l][r],\n                    dp[l][k] + a[l] * a[k] * a[r] + dp[k][r]);\n        }\n    return dp[0][n + 1];\n}',
      },
      {
        question: 'Regular Expression Matching (LC 10) — "." = any char, "x*" = zero+ x\'s; full-string match?',
        answer:
          '2-D DP: dp[i][j] = s[0..i) matches p[0..j). If p[j-1] == \'*\': dp[i][j] = dp[i][j-2] (zero copies) OR (preceding char matches && dp[i-1][j]) (consume one more). Else: char/.\' matches && dp[i-1][j-1]. O(mn).',
        answerHi:
          '2-D DP: dp[i][j] = s[0..i) aur p[0..j) match hain? p[j-1] = \'*\' ho to: dp[i][j-2] (zero copy) YA (pichla char match && dp[i-1][j]). Warna: char match && dp[i-1][j-1].',
        explanation:
          'Pattern: pattern-matching DP — the star\'s "zero copies vs swallow one more" fork is the whole difficulty. Distinct from LC 44 wildcard (where * matches any sequence). Bottom-up survives pathological star chains that blow up recursion.',
        explanationHi:
          'Pattern: star ka do-daul fork: zero copy ya ek aur swallow. LC 44 wildcard se alag hai.',
        diagram:
          's="aab", p="c*a*b"\n\nc* → zero c; a* → two a; b → b\n\n      ""   c    *    a    *    b\n  ""   T   F    T   F    T    F\n  a    F   F    F   T    T    F\n  a    F   F    F   F    T    F\n  b    F   F    F   F    F    T ✓',
        memoryHook: 'Star has two doors: erase the pair, or swallow one more matching char.',
        hint: 'When the char before * matches, what are the two ways the star can still succeed?',
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'public boolean isMatch(String s, String p) {\n    int m = s.length(), n = p.length();\n    boolean[][] dp = new boolean[m + 1][n + 1];\n    dp[0][0] = true;\n    for (int j = 2; j <= n; j++)\n        if (p.charAt(j - 1) == \'*\') dp[0][j] = dp[0][j - 2];\n\n    for (int i = 1; i <= m; i++)\n        for (int j = 1; j <= n; j++) {\n            char pc = p.charAt(j - 1), sc = s.charAt(i - 1);\n            if (pc == \'*\') {\n                dp[i][j] = dp[i][j - 2];\n                if (p.charAt(j - 2) == sc || p.charAt(j - 2) == \'.\')\n                    dp[i][j] |= dp[i - 1][j];\n            } else {\n                dp[i][j] = (pc == sc || pc == \'.\') && dp[i - 1][j - 1];\n            }\n        }\n    return dp[m][n];\n}',
      },
    ],
  },
]
