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
        question: 'Climbing Stairs (LC 70) — distinct ways to climb n stairs taking 1 or 2 steps at a time.',
        answer:
          'Fibonacci: ways(n) = ways(n-1) + ways(n-2) — the last move is either 1 or 2 steps. Bottom-up with two variables, O(n) time O(1) space. Top-down memoized recursion also works but risks stack depth.',
        answerHi:
          'Fibonacci hai: ways(n) = ways(n-1) + ways(n-2) — aakhri move ya 1 step tha ya 2. Do variables se bottom-up, O(n) time O(1) space. DP ka hello world.',
        explanation:
          'Pattern: define the state by the LAST decision. "How did I arrive at stair n?" splits into two cases → the recurrence falls out. Min Cost Climbing Stairs is the same skeleton with costs added.',
        explanationHi:
          'Pattern: state ko LAST decision se define karo — "stair n pe kaise aaya?" do cases, recurrence ready.',
        diagram:
          'ways:  n=1  n=2  n=3  n=4  n=5\n        1    2    3    5    8\nways(3) = ways(2) + ways(1) = 3',
        memoryHook: 'Last step was 1 or 2 — sum the two futures.',
        hint: 'Think about only the FINAL move — what two possibilities exist?',
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public int climbStairs(int n) {\n    int a = 1, b = 1; // ways(0), ways(1)\n    for (int i = 2; i <= n; i++) {\n        int c = a + b;\n        a = b;\n        b = c;\n    }\n    return b;\n}',
      },
      {
        question: 'Min Cost Climbing Stairs (LC 746) — cost[i] to step on stair i; start at 0 or 1; reach the top; minimize total.',
        answer:
          'dp[i] = min cost to REACH step i = cost[i] + min(dp[i-1], dp[i-2]). Base: dp[0] = cost[0], dp[1] = cost[1]. Answer = min(dp[n-1], dp[n-2]) — you may finish from either of the last two stairs. O(n), O(1) rolling.',
        answerHi:
          'dp[i] = step i pe pahunchne ka min cost = cost[i] + min(dp[i-1], dp[i-2]). Base: dp[0]=cost[0], dp[1]=cost[1]. Answer = min(dp[n-1], dp[n-2]) — top last do stairs me se kisi bhi se mil sakta hai.',
        explanation:
          'Pattern: cost-to-ARRIVE DP — the state is "standing at i", cost is paid where you stand. The final min() (not dp[n]) is the classic trap.',
        explanationHi:
          'Pattern: "pahunchne ka cost" DP — jahan khade ho wahan cost dete ho. Last min() wala trap yaad rakho.',
        diagram:
          'cost = [10, 15, 20]\n\ndp[0]=10  dp[1]=15\ndp[2] = 20 + min(10,15) = 30\nanswer = min(30, 15) = 15',
        memoryHook: 'Pay where you stand; arrive from the cheaper predecessor.',
        hint: 'You can finish from the LAST stair or the second-to-last — what does that mean for the answer?',
        tags: 'dsa, dp',
        difficulty: 'EASY',
        codeExample:
          'public int minCostClimbingStairs(int[] cost) {\n    int n = cost.length;\n    int a = cost[0], b = cost[1];\n    for (int i = 2; i < n; i++) {\n        int c = cost[i] + Math.min(a, b);\n        a = b;\n        b = c;\n    }\n    return Math.min(a, b);\n}',
      },
      {
        question: 'House Robber (LC 198) — rob non-adjacent houses maximizing loot.',
        answer:
          'dp[i] = max loot considering houses 0..i = max(dp[i-1], dp[i-2] + nums[i]) — skip this house (keep previous best) or rob it (plus best two back). Rolling two variables, O(n)/O(1).',
        answerHi:
          'dp[i] = houses 0..i tak ka max loot = max(dp[i-1], dp[i-2] + nums[i]) — ya to is ghar ko chhodo (pichla best) ya loot karo (do peeche wala best + iska maal). Do variables, O(n)/O(1).',
        explanation:
          'Pattern: take/skip DP — the select-a-subset-with-constraints family. This dp[i-1] vs dp[i-2]+value recurrence is among the most reused in interviews. House Robber II (circular) decomposes into two linear runs.',
        explanationHi:
          'Pattern: take/skip DP. House Robber II (circular) do linear runs mein toot jaata hai.',
        diagram:
          'nums = [2, 7, 9, 3, 1]\n\ndp:  2   7   11  11  12\n\nrob houses 0,2,4 → 2+9+1 = 12',
        memoryHook: 'Rob it (jump two back) or skip it (carry one back) — take the better life.',
        hint: 'If you rob house i, which is the nearest house you could have robbed before it?',
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int rob(int[] nums) {\n    int skip = 0, rob = 0;\n    for (int n : nums) {\n        int cur = Math.max(skip, rob + n); // skip vs rob\n        rob = skip;\n        skip = cur;\n    }\n    return skip;\n}',
      },
      {
        question: 'House Robber II (LC 213) — same as robber but houses are in a CIRCLE (first and last adjacent).',
        answer:
          'Break the circle: answer = max(rob houses 0..n-2 — exclude last, rob houses 1..n-1 — exclude first), because first and last can never BOTH be robbed. Two runs of linear House Robber. Edge: n == 1 → nums[0]. O(n).',
        answerHi:
          'Circle ko todo: answer = max( rob 0..n-2 (last exclude), rob 1..n-1 (first exclude) ), kyunki pehla aur aakhri dono kabhi nahi loote ja sakte. Linear robber do baar. n==1 alag handle karo.',
        explanation:
          'Pattern: circular → linear decomposition — cut the ring at the conflicting pair, solve two linear subproblems. Edge cases: n=1, n=2 (max of the two).',
        explanationHi:
          'Pattern: circular ko linear mein todna — conflict wali jagah se kaat do, do subproblems.',
        diagram:
          'nums = [2, 3, 2]  (circle)\n\noption A: houses [2, 3] → 3\noption B: houses [3, 2] → 3\nanswer 3 (cannot take both 2s)',
        memoryHook: 'A circle is two lines: one without the tail, one without the head.',
        hint: 'Since house 0 and house n-1 cannot both be robbed, what two smaller problems cover all cases?',
        tags: 'dsa, dp',
        difficulty: 'MEDIUM',
        codeExample:
          'public int rob(int[] nums) {\n    int n = nums.length;\n    if (n == 1) return nums[0];\n    return Math.max(robLine(nums, 0, n - 2), robLine(nums, 1, n - 1));\n}\n\nprivate int robLine(int[] nums, int lo, int hi) {\n    int rob = 0, skip = 0;\n    for (int i = lo; i <= hi; i++) {\n        int cur = Math.max(skip, rob + nums[i]);\n        rob = skip;\n        skip = cur;\n    }\n    return skip;\n}',
      },
      {
        question: 'Longest Palindromic Substring (LC 5) — return the longest palindromic substring.',
        answer:
          'Expand-around-center: for each of the 2n-1 centers (each char, each gap), expand while chars match; track the best span. O(n²) time, O(1) space. Manacher\'s is O(n) but rarely expected — mention it exists.',
        answerHi:
          'Expand-around-center: har center pe (2n-1 — har char aur har gap) expand karo jab tak match ho; best span track karo. O(n²), O(1). Manacher O(n) hai par expected nahi — naam yaad rakho.',
        explanation:
          'Pattern: every palindrome has a center — enumerate centers, not substrings. Same expansion solves Palindromic Substrings (count instead of max).',
        explanationHi:
          'Pattern: substrings nahi, CENTERS enumerate karo. Palindromic Substrings same expansion se hota hai.',
        diagram:
          's = "babad"\n\ncenter at i=1 (a): b-a-b ✓ → "bab"\ncenter at i=2 (b): a-b-a ✓ → "aba"\n\nodd centers:  b a b a d\neven gaps:    ^ ^ ^ ^\n\nbest "bab" (or "aba"), len 3',
        memoryHook: 'Stand on every letter and every crack between letters; grow outward symmetrically.',
        hint: 'How many distinct "centers" can a palindrome have in a string of length n?',
        tags: 'dsa, dp, palindrome, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public String longestPalindrome(String s) {\n    int[] best = {0, 0};\n    for (int i = 0; i < s.length(); i++) {\n        expand(s, i, i, best);     // odd\n        expand(s, i, i + 1, best); // even\n    }\n    return s.substring(best[0], best[0] + best[1]);\n}\n\nprivate void expand(String s, int l, int r, int[] best) {\n    while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) { l--; r++; }\n    int len = r - l - 1;\n    if (len > best[1]) { best[0] = l + 1; best[1] = len; }\n}',
      },
      {
        question: 'Palindromic Substrings (LC 647) — count all palindromic substrings.',
        answer:
          'Same expand-around-center, but COUNT every successful expansion step: each matching (l, r) is one palindrome. Total over all 2n-1 centers. O(n²), O(1).',
        answerHi:
          'Wahi expand-around-center, par COUNT karo: har match wala expansion (l, r) = ek naya palindrome. Saare 2n-1 centers ka total = answer.',
        explanation:
          'Pattern: same skeleton, different aggregation (max → count). Insight: expansion ka HAR step khud ek palindrome hai.',
        explanationHi:
          'Pattern: same skeleton, aggregation count. Har expansion step ek palindrome hai — sab count hote hain.',
        diagram:
          's = "aaa"\n\ncenter 0: "a" (1)\ngap 0-1: "aa" (1)\ncenter 1: "a", "aaa" (2)\ngap 1-2: "aa" (1)\ncenter 2: "a" (1)\n\ntotal 6',
        memoryHook: 'Every successful outward step is one more palindrome born.',
        hint: 'When characters match during expansion, how many NEW palindromes did that step create?',
        tags: 'dsa, dp, palindrome',
        difficulty: 'MEDIUM',
        codeExample:
          'public int countSubstrings(String s) {\n    int count = 0;\n    for (int i = 0; i < s.length(); i++) {\n        count += expand(s, i, i);\n        count += expand(s, i, i + 1);\n    }\n    return count;\n}\n\nprivate int expand(String s, int l, int r) {\n    int cnt = 0;\n    while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {\n        cnt++; l--; r++;\n    }\n    return cnt;\n}',
      },
      {
        question: 'Decode Ways (LC 91) — "12" decodes as "AB" or "L"; count decode ways of a digit string.',
        answer:
          'Fibonacci-style DP with validity gates: dp[i] = (single digit 1-9 ? dp[i-1]) + (two digits 10-26 ? dp[i-2]). Zeros are the trap: "0" alone invalid; "10"/"20" valid as pairs; "30" → 0 ways. dp[0]=1 (empty). O(n), O(1).',
        answerHi:
          'Fibonacci-style DP with validity checks: dp[i] = (single digit 1-9 sahi ? dp[i-1]) + (two-digit 10-26 sahi ? dp[i-2]). Zero hi trap hai: "0" invalid, "10"/"20" pair mein valid, "30" → 0.',
        explanation:
          'Pattern: gated climb-stairs — each step has a validity check. Dry-run "10", "27", "01", "100" before coding; zero handling is the whole test.',
        explanationHi:
          'Pattern: gated climb-stairs. "10", "27", "01", "100" — chaaro dry-run karo, zero handling hi test hai.',
        diagram:
          's = "226"\n\ndp[0]=1, dp[1]=1 ("2")\ndp[2]: "2" ✓ → 1; "22" ✓ → 1 → 2\ndp[3]: "6" ✓ → 2; "26" ✓ → 1 → 3\n\n3 ways: B-B-F, B-Z, V-F',
        memoryHook: 'Take one digit or two — but only when the decoder accepts them.',
        hint: 'Which two-digit numbers are valid decodings, and what breaks when a zero appears?',
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int numDecodings(String s) {\n    if (s.charAt(0) == \'0\') return 0;\n    int prev2 = 1, prev1 = 1;\n    for (int i = 1; i < s.length(); i++) {\n        int cur = 0;\n        if (s.charAt(i) != \'0\') cur += prev1;\n        int two = (s.charAt(i - 1) - \'0\') * 10 + (s.charAt(i) - \'0\');\n        if (two >= 10 && two <= 26) cur += prev2;\n        if (cur == 0) return 0;\n        prev2 = prev1;\n        prev1 = cur;\n    }\n    return prev1;\n}',
      },
      {
        question: 'Coin Change (LC 322) — fewest coins summing to amount (unlimited supply); -1 if impossible.',
        answer:
          'Unbounded knapsack: dp[a] = 1 + min(dp[a - coin]) over coins. dp[0] = 0; unreachable = infinity. O(amount × coins), O(amount). Greedy biggest-first FAILS on arbitrary coins ([1,3,4] amount 6 → greedy 4+1+1=3 coins vs optimal 3+3=2) — that counterexample is the classic interview moment.',
        answerHi:
          'Unbounded knapsack: dp[a] = 1 + min over coins (dp[a - coin]). dp[0]=0, pahunch na sake to infinity. Greedy GALAT hai — [1,3,4] amount 6: greedy 4+1+1 (3 coins) vs optimal 3+3 (2 coins). Yeh counterexample classic hai.',
        explanation:
          'Pattern: min-cost unbounded knapsack. Greedy works only for canonical coin systems ({1,5,10,25}); arbitrary sets need DP. BFS on amounts (coins as edges) also works.',
        explanationHi:
          'Pattern: unbounded knapsack. Greedy sirf canonical coins pe chalta hai ({1,5,10,25}), arbitrary pe DP chahiye.',
        diagram:
          'coins=[1,3,4], amount=6\n\ndp:  0  1  2  3  4  5  6\n     0  1  2  1  1  2  2\n\ndp[6] = 1+min(dp[5],dp[3],dp[2]) = 2 (3+3)\ngreedy would give 3 ✗',
        memoryHook: 'Ask every amount: "which coin got me here cheapest?"',
        hint: 'Why does always taking the largest coin fail on coins {1,3,4}, amount 6?',
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int coinChange(int[] coins, int amount) {\n    int[] dp = new int[amount + 1];\n    Arrays.fill(dp, amount + 1);\n    dp[0] = 0;\n    for (int a = 1; a <= amount; a++)\n        for (int c : coins)\n            if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);\n    return dp[amount] > amount ? -1 : dp[amount];\n}',
      },
      {
        question: 'Maximum Product Subarray (LC 152) — max product of a contiguous subarray (negatives and zeros).',
        answer:
          'Track BOTH max and min products ending here: a negative flips max↔min, so the old min can become the new max. Candidates per step: {num, maxHere×num, minHere×num}. Zero resets happen naturally (num alone is a candidate). O(n), O(1).',
        answerHi:
          'MAX aur MIN dono track karo: negative aane pe roles palat jaate hain — purana MIN naya MAX ban sakta hai. Har step: {num, maxHere×num, minHere×num}. Zero pe reset apne aap hota hai.',
        explanation:
          'Pattern: dual-state DP — the min is not garbage, it is FUEL for future negatives. Trap: forgetting the num-alone candidate (needed at zeros/restarts).',
        explanationHi:
          'Pattern: dual-state DP — min future negatives ka fuel hai. num-akela candidate bhoolna sabse common bug.',
        diagram:
          'nums = [2, 3, -2, 4]\n\ni:     2    3     -2     4\nmax:   2    6      -2    4\nmin:   2    6     -12   -48\n\nanswer 6 (2×3)\n[-2,3,-4]: min -2 × -4 → max 24!',
        memoryHook: 'A big negative min is a loaded spring — the next negative fires it into a max.',
        hint: 'If the next number is negative, which previous product suddenly becomes the biggest?',
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int maxProduct(int[] nums) {\n    int maxHere = nums[0], minHere = nums[0], best = nums[0];\n    for (int i = 1; i < nums.length; i++) {\n        int n = nums[i];\n        int candMax = Math.max(n, Math.max(maxHere * n, minHere * n));\n        minHere = Math.min(n, Math.min(maxHere * n, minHere * n));\n        maxHere = candMax;\n        best = Math.max(best, maxHere);\n    }\n    return best;\n}',
      },
      {
        question: 'Word Break (LC 139) — can s be segmented into dictionary words (reuse allowed)?',
        answer:
          'dp[i] = can build prefix s[0..i) = OR over j < i of (dp[j] && dict.contains(s[j..i))). dp[0] = true. Optimize j to the last maxWordLength positions. O(n²) with substring cost.',
        answerHi:
          'dp[i] = kya prefix s[0..i) ban sakta hai = koi j < i jahan dp[j] true ho AUR s[j..i) dictionary word ho. dp[0]=true. j ko max word length tak limit karo.',
        explanation:
          'Pattern: segmentation DP — boolean OR over predecessor cuts. Word Break II returns actual sentences (backtracking + memo). The max-length cutoff is the standard optimization.',
        explanationHi:
          'Pattern: segmentation DP. Word Break II sentences deta hai. Max-length cutoff optimization batana.',
        diagram:
          's = "leetcode", dict = {leet, code}\n\ndp[0]=T\ndp[4]: dp[0] && "leet" ✓ → T\ndp[8]: dp[4] && "code" ✓ → T\n\nanswer true',
        memoryHook: 'A prefix is buildable if some earlier buildable prefix is followed by a dictionary word.',
        hint: 'For each position i, which earlier positions could be the START of the final word?',
        tags: 'dsa, dp, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean wordBreak(String s, List<String> wordDict) {\n    Set<String> dict = new HashSet<>(wordDict);\n    int maxLen = 0;\n    for (String w : dict) maxLen = Math.max(maxLen, w.length());\n\n    boolean[] dp = new boolean[s.length() + 1];\n    dp[0] = true;\n    for (int i = 1; i <= s.length(); i++)\n        for (int j = Math.max(0, i - maxLen); j < i; j++)\n            if (dp[j] && dict.contains(s.substring(j, i))) {\n                dp[i] = true;\n                break;\n            }\n    return dp[s.length()];\n}',
      },
      {
        question: 'Longest Increasing Subsequence (LC 300) — length of the longest strictly increasing subsequence.',
        answer:
          'O(n log n) patience sorting: tails[i] = smallest tail of any increasing subsequence of length i+1. For each num, binary-search (lower bound) its slot in tails and replace (or extend at the end). len(tails) = LIS length. Explain the O(n²) DP first (dp[i] = 1 + max dp[j] over smaller predecessors), then optimize.',
        answerHi:
          'O(n log n) patience sorting: tails[i] = length i+1 ki subsequence ka smallest tail. Har num ke liye binary search karke replace karo (ya end pe extend). tails ki length = LIS. Pehle O(n²) DP samjhao, phir yeh optimization.',
        explanation:
          'Pattern: patience sorting — tails stays sorted (invariant enabling binary search). tails is NOT the actual LIS; only its length is guaranteed. Russian Doll Envelopes = 2D LIS extension.',
        explanationHi:
          'Pattern: patience sorting — tails sorted rehta hai isliye binary search chalta hai. tails asli LIS nahi, sirf length sahi hai — yeh batana senior signal hai.',
        diagram:
          'nums = [10, 9, 2, 5, 3, 7]\n\n10 → [10]\n9  → [9]\n2  → [2]\n5  → [2, 5]\n3  → [2, 3]\n7  → [2, 3, 7]\n\nLIS length 3',
        memoryHook: 'Keep the smallest possible tail for each length — small tails leave big room.',
        hint: 'If you maintain the smallest ending value per subsequence length, what property does that array have?',
        tags: 'dsa, dp, binary-search, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int lengthOfLIS(int[] nums) {\n    List<Integer> tails = new ArrayList<>();\n    for (int n : nums) {\n        int lo = 0, hi = tails.size();\n        while (lo < hi) {\n            int mid = (lo + hi) / 2;\n            if (tails.get(mid) < n) lo = mid + 1;\n            else hi = mid;\n        }\n        if (lo == tails.size()) tails.add(n);\n        else tails.set(lo, n);\n    }\n    return tails.size();\n}',
      },
      {
        question: 'Partition Equal Subset Sum (LC 416) — can the array be split into two equal-sum subsets?',
        answer:
          'Reduce to subset-sum with target = total/2 (odd total → false). Boolean DP over sums: dp[s] |= dp[s - num], iterating s DOWNWARD so each item is used once (upward = unbounded knapsack). O(n × target). Bitset trick: bits |= bits << num.',
        answerHi:
          'Subset-sum banao: target = total/2 (odd → false). dp[s] |= dp[s-num], s ko ULTA iterate karo (item ek baar use ho; seedha chaloge to reuse ho jayega). Bitset trick: bits |= bits << num.',
        explanation:
          'Pattern: 0/1 knapsack boolean reachability. The downward iteration is THE detail. Bitset formulation is the elegant O(n·target/64) version.',
        explanationHi:
          'Pattern: 0/1 knapsack reachability. ULTA iteration hi asli detail hai. Bitset version bonus points.',
        diagram:
          'nums = [1, 5, 11, 5], total 22, target 11\n\nreachable sums:\n{}       {0}\n{1}     {0,1}\n{1,5}   {0,1,5,6}\n{1,5,11} {0,1,5,6,11,12,17} ✓ contains 11 → TRUE',
        memoryHook: 'Half the total is the bullseye; each number votes once — iterate sums downward.',
        hint: 'Which iteration direction lets the same coin be counted twice?',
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
        question: 'Maximum Subarray (LC 53) — largest sum of a contiguous subarray (Kadane).',
        answer:
          'Kadane: bestEndingHere = max(num, bestEndingHere + num) — extend the run or restart here. Track global max. O(n), O(1). Negative prefixes are dead weight — drop them.',
        answerHi:
          'Kadane: bestEndingHere = max(num, bestEndingHere + num) — extend ya restart. Global max track karo. Negative prefix bojh hai, phenk do.',
        explanation:
          'Pattern: Kadane — local decision, global tracking. Extensions: Maximum Product Subarray (needs max AND min), circular (LC 918: max(kadane, total - minSubarray)).',
        explanationHi:
          'Pattern: Kadane. Circular version: max(kadane, total - minSubarray).',
        diagram:
          'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]\n\nbestEnd: -2  1  -2  4  3  5  6  1  5\n              ↑restart   ↑restart\n\nglobal 6 at [4,-1,2,1]',
        memoryHook: 'A negative past is baggage — carry it only if it beats starting fresh.',
        hint: 'Extend the current run or start anew — when is starting anew better?',
        tags: 'dsa, greedy, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int maxSubArray(int[] nums) {\n    int best = nums[0], cur = nums[0];\n    for (int i = 1; i < nums.length; i++) {\n        cur = Math.max(nums[i], cur + nums[i]);\n        best = Math.max(best, cur);\n    }\n    return best;\n}',
      },
      {
        question: 'Jump Game (LC 55) — nums[i] = max jump length; can you reach the last index from 0?',
        answer:
          'Track the farthest reach while scanning: reach = max(reach, i + nums[i]); if i > reach → false. One pass, O(n), O(1). Greedy works because reachability is monotone.',
        answerHi:
          'Farthest reach track karo: reach = max(reach, i + nums[i]). Kahin i > reach → false. Ek pass, O(n). Reach monotone hai isliye greedy chalta hai.',
        explanation:
          'Pattern: greedy reachability — the expanding frontier. Jump Game II counts levels on the same frontier.',
        explanationHi:
          'Pattern: greedy reachability. Jump Game II isi pe level counting karta hai.',
        diagram:
          'nums = [3, 2, 1, 0, 4]\n\ni=0: reach=3\ni=1..3: reach=3\ni=4: 4 > 3 → STUCK → false',
        memoryHook: 'One question per index: "is this index inside my expanding empire?"',
        hint: 'What single number summarizes your ability to reach index i?',
        tags: 'dsa, greedy, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean canJump(int[] nums) {\n    int reach = 0;\n    for (int i = 0; i < nums.length; i++) {\n        if (i > reach) return false;\n        reach = Math.max(reach, i + nums[i]);\n    }\n    return true;\n}',
      },
      {
        question: 'Jump Game II (LC 45) — minimum jumps to reach the last index (always reachable).',
        answer:
          'Implicit BFS: curEnd = boundary of current level; farthest = best reach inside it. When i == curEnd → jumps++, curEnd = farthest. O(n), O(1). Each jump = one BFS layer.',
        answerHi:
          'Implicit BFS: currentJumpEnd = is level ki boundary; farthest = is level ka best reach. i == currentJumpEnd → jump++, currentJumpEnd = farthest. Har jump ek BFS layer hai.',
        explanation:
          'Pattern: BFS levels without a queue — (end, farthest) encode current/next layer. Same skeleton: Minimum Taps, Video Stitching.',
        explanationHi:
          'Pattern: queue ke bina BFS — do variables layer encode karti hain. Minimum Taps, Video Stitching same hain.',
        diagram:
          'nums = [2, 3, 1, 1, 4]\n\nlevel 0: index 0, curEnd=0, farthest=2\ni=1: farthest=4\ni=2 == curEnd? jump 1 → curEnd=2... track: jump at i==2 → 2\ni=3: farthest=4; i==curEnd(2)? already passed — next boundary 4 reached\n\nanswer 2  (0→1→4)',
        memoryHook: 'Jumps are BFS layers: at the layer edge, count a jump and promote the frontier.',
        hint: 'When your index reaches the current jump\'s range limit, what must happen?',
        tags: 'dsa, greedy, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int jump(int[] nums) {\n    int jumps = 0, curEnd = 0, farthest = 0;\n    for (int i = 0; i < nums.length - 1; i++) {\n        farthest = Math.max(farthest, i + nums[i]);\n        if (i == curEnd) {\n            jumps++;\n            curEnd = farthest;\n        }\n    }\n    return jumps;\n}',
      },
      {
        question: 'Gas Station (LC 134) — circular route with gas[i]/cost[i]; find the unique start that completes the loop, or -1.',
        answer:
          'Two facts: (1) total gas < total cost → -1. (2) If you run dry going from A to some point B, NO station in (A, B] works either — restart candidate at the failure + 1. One pass: tank += gas[i] - cost[i]; if tank < 0 → start = i+1, tank = 0. Total ≥ 0 → the surviving start works.',
        answerHi:
          'Do facts: (1) total gas < total cost → -1. (2) A se fail hote hi A..B ke beech ka KOI station kaam nahi karta — candidate ko fail+1 pe le jao. Ek pass: tank = gas[i]-cost[i]; tank<0 → start=i+1, tank reset.',
        explanation:
          'Pattern: greedy with proof — "failed segment discards everything in it". Why skip is valid: any intermediate start arrives at the failure point with LESS gas than A did (it misses A\'s surplus).',
        explanationHi:
          'Pattern: proof wali greedy — fail hua segment sab discard. Intermediate start ke paas A se kam gas hota failure point pe.',
        diagram:
          'gas  = [1, 2, 3, 4, 5]\ncost = [3, 4, 5, 1, 2]\ndelta= [-2,-2,-2, 3, 3]  total 0 ✓\n\nstart=0: tank -2 <0 → start=1\nstart=1: -2 → start=2\nstart=2: -2 → start=3\nstart=3: 3 → 3+3=6 ✓\n\nanswer 3',
        memoryHook: 'Run out of gas? Everyone behind the breakdown is guilty too — jump past the crime scene.',
        hint: 'If station A cannot make it past station B, which stations can you ALSO rule out?',
        tags: 'dsa, greedy, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int canCompleteCircuit(int[] gas, int[] cost) {\n    int total = 0, tank = 0, start = 0;\n    for (int i = 0; i < gas.length; i++) {\n        int delta = gas[i] - cost[i];\n        total += delta;\n        tank += delta;\n        if (tank < 0) {\n            start = i + 1;\n            tank = 0;\n        }\n    }\n    return total >= 0 ? start : -1;\n}',
      },
      {
        question: 'Hand of Straights (LC 846) — can the hand be split into groups of groupSize consecutive cards?',
        answer:
          'Greedy from the SMALLEST card with a TreeMap count: the smallest card c MUST start a run (nothing smaller can precede it). Consume one each of c, c+1, ..., c+groupSize-1; missing card → false. O(n log n).',
        answerHi:
          'SABSE CHHOTE card se greedy (TreeMap counts): sabse chhota card c RUN START karega hi karega (usse chhota kuch nahi hai). c, c+1, ..., c+groupSize-1 ek-ek consume karo; koi missing → false.',
        explanation:
          'Pattern: forced-choice greedy on a sorted multiset — the smallest element has no alternative role, which IS the correctness proof. Same skeleton: Divide Array in Sets of K Consecutive Numbers.',
        explanationHi:
          'Pattern: sorted multiset pe forced-choice greedy — sabse chhote ka koi option nahi hota, yahi proof hai.',
        diagram:
          'hand = [1,2,3,6,2,3,4,7,8], groupSize=3\ncounts: {1:1, 2:2, 3:2, 4:1, 6:1, 7:1, 8:1}\n\nsmallest 1 → need 1,2,3 ✓ consume\nsmallest 2 → need 2,3,4 ✓ consume\nsmallest 6 → need 6,7,8 ✓ consume\n\nTRUE',
        memoryHook: 'The smallest card must lead its group — it has no smaller friend.',
        hint: 'Why must the smallest remaining card start the next group?',
        tags: 'dsa, greedy',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean isNStraightHand(int[] hand, int groupSize) {\n    if (hand.length % groupSize != 0) return false;\n    TreeMap<Integer, Integer> counts = new TreeMap<>();\n    for (int c : hand) counts.merge(c, 1, Integer::sum);\n\n    while (!counts.isEmpty()) {\n        int first = counts.firstKey();\n        for (int card = first; card < first + groupSize; card++) {\n            Integer cnt = counts.get(card);\n            if (cnt == null) return false;   // gap\n            if (cnt == 1) counts.remove(card);\n            else counts.put(card, cnt - 1);\n        }\n    }\n    return true;\n}',
      },
      {
        question: 'Merge Triplets to Form Target (LC 1899) — from triplets, pick some and take element-wise max; can you form the target?',
        answer:
          'Filter: only triplets where EVERY element ≤ target\'s element can ever help (a bigger element could never shrink). Among survivors, collect element-wise maxima; if all three collected maxima equal the target — true. O(n). The filtering insight (discard anything exceeding) is the whole problem.',
        answerHi:
          'Filter: sirf woh triplets useful hain jinka HAR element target ke element se chhota ya barabar ho (bada element kabhi ghatega nahi). Survivors ka element-wise max nikaalo — teeno position pe target mil gaya → true. Filtering hi asli problem hai.',
        explanation:
          'Pattern: constraint filtering + achievability check — max only grows, so any overshooting element poisons its triplet forever. A surprisingly simple greedy hiding behind scary wording.',
        explanationHi:
          'Pattern: constraint filtering — max sirf badhta hai, isliye overshoot karta triplet hamesha ke liye zehreela hai. Darawne words ke peeche simple greedy hai.',
        diagram:
          'triplets = [[2,5,3],[1,8,4],[1,7,5]], target = [2,7,5]\n\n[2,5,3]: all ≤ target ✓ usable\n[1,8,4]: 8 > 7 ✗ discarded\n[1,7,5]: ✓ usable\n\nmax of usable: [2,7,5] == target ✓ TRUE',
        memoryHook: 'Anything too big is poison forever; from the rest, the max tells the truth.',
        hint: 'Once a triplet contains an element bigger than the target, can it ever be used?',
        tags: 'dsa, greedy',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean mergeTriplets(int[][] triplets, int[] target) {\n    boolean[] hit = new boolean[3];\n    for (int[] t : triplets) {\n        if (t[0] > target[0] || t[1] > target[1] || t[2] > target[2]) continue; // poison\n        for (int i = 0; i < 3; i++)\n            if (t[i] == target[i]) hit[i] = true;\n    }\n    return hit[0] && hit[1] && hit[2];\n}',
      },
      {
        question: 'Partition Labels (LC 763) — split s into max parts so each letter appears in at most one part.',
        answer:
          'Precompute each letter\'s LAST occurrence. Sweep with a running boundary: end = max(end, last[s[i]]); when i == end, the part closes (every letter inside has its last occurrence inside). Record size and reset. O(n), O(1).',
        answerHi:
          'Har letter ka LAST occurrence pehle nikaalo. Sweep mein running boundary rakho: end = max(end, last[s[i]]). Jab i == end ho jaye — is part ke saare letters isi part mein khatam hote hain — part close, size record karo.',
        explanation:
          'Pattern: interval merging on the fly — each letter spans an interval [first, last]; parts close exactly when no open interval extends beyond. Same last-occurrence trick: Maximum Points on Arrow Burst (LC 452) sorting.',
        explanationHi:
          'Pattern: on-the-fly interval merging — har letter ek interval hai; jab koi interval cross nahi karta, part close.',
        diagram:
          's = "ababcbacadefegdehijhklij"\n\nlast: a=8, b=5, c=7, d=14, e=15, ...\n\ni=0..8: end grows to 8 → part "ababcbaca" (9)\ni=9..15: end 15 → part "defegde" (7)\ni=16..23: end 23 → part "hijhklij" (8)\n\n[9, 7, 8]',
        memoryHook: 'A part cannot close until every letter inside has fired its last shot.',
        hint: 'A letter forces the part to extend at least to its last occurrence — what does that imply for a running maximum?',
        tags: 'dsa, greedy, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<Integer> partitionLabels(String s) {\n    int[] last = new int[26];\n    for (int i = 0; i < s.length(); i++)\n        last[s.charAt(i) - \'a\'] = i;\n\n    List<Integer> res = new ArrayList<>();\n    int end = 0, start = 0;\n    for (int i = 0; i < s.length(); i++) {\n        end = Math.max(end, last[s.charAt(i) - \'a\']);\n        if (i == end) {           // all letters inside end here\n            res.add(i - start + 1);\n            start = i + 1;\n        }\n    }\n    return res;\n}',
      },
      {
        question: 'Valid Parenthesis String (LC 678) — string of ( ) and * where * can be (, ) or empty; is it valid?',
        answer:
          'Track the RANGE of possible open-bracket counts: lo (treat all * as ) or empty) and hi (treat all * as (). For each char: ( → lo++, hi++; ) → lo--, hi--; * → lo--, hi++. Clamp lo at 0; if hi < 0 → dead (too many closers even in the best case). Valid ⟺ lo == 0 at the end. O(n), O(1).',
        answerHi:
          'Open brackets ke possible counts ka RANGE track karo: lo (har * ko ) ya empty maano) aur hi (har * ko ( maano). ( pe dono++, ) pe dono--, * pe lo-- hi++. Lo ko 0 pe clamp karo; hi < 0 → dead. End mein lo == 0 → valid.',
        explanation:
          'Pattern: interval of possible states — instead of branching on each wildcard (exponential), track [min, max] of achievable open counts. The clamp at 0 (counts cannot go negative) and the hi<0 early exit are the two details. DP over counts also works but the range trick is O(1) space.',
        explanationHi:
          'Pattern: possible states ka interval — wildcard pe branch karne (exponential) ki jagah [min, max] track karo. Clamp aur early-exit — yeh do details hai.',
        diagram:
          's = "(*)"\n\nchar ( : lo=1 hi=1\nchar * : lo=0 hi=2   (* as ) or ()\nchar ) : lo=-1→0 hi=1\n\nend: lo==0 ✓ → TRUE',
        memoryHook: 'Do not fork the universe per star — carry the min and max open counts as one envelope.',
        hint: 'Each star creates three futures — can you track just the min and max open-paren counts instead?',
        tags: 'dsa, greedy',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean checkValidString(String s) {\n    int lo = 0, hi = 0;\n    for (char c : s.toCharArray()) {\n        lo += (c == \'(\') ? 1 : -1;\n        hi += (c != \')\') ? 1 : -1;\n        if (hi < 0) return false;      // too many \')\' no matter what\n        lo = Math.max(lo, 0);          // cannot be negative\n    }\n    return lo == 0;                    // some choice ends balanced\n}',
      },
    ],
  },
]
