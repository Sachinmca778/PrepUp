import type { SeedTopic } from './types'

export const dsa2: SeedTopic[] = [
  {
    name: '13. DSA: Sliding Window',
    description: 'NeetCode 150 — Sliding Window: fixed and variable windows over arrays/strings, substring problems.',
    color: 'cyan',
    icon: 'globe',
    order: 13,
    questions: [
      {
        question: 'Best Time to Buy and Sell Stock (LC 121) — max profit from one buy then one sell.',
        answer:
          'Track the minimum price seen so far; at each day, profit = price - minSoFar. Keep the best. One pass O(n), O(1). Equivalent view: maximum subarray of daily differences (Kadane).',
        answerHi:
          'Ek hi pass mein: aaj tak ka MINIMUM price yaad rakho. Har din pe socho — aaj bechoon to profit = aaj ka price - minSoFar. Best profit update karte jao. O(n), O(1). Iska doosra nazariya: daily differences ka Kadane\'s algorithm.',
        explanation:
          'Pattern: running minimum + best-difference. Equivalent to Kadane (max subarray sum) on consecutive differences. Follow-up variations (cooldown, multiple sells, fee) become DP problems.',
        explanationHi:
          'Pattern: running minimum + best difference. Daily differences pe Kadane lagana same cheez hai. Multiple sells wale variants DP ban jaate hain.',
        diagram:
          'prices = [7, 1, 5, 3, 6, 4]\n\n        7\n                    6     ← best sell day (6-1=5)\n              5\n                  3        min=1\n   1 ← buy day\n        day:  0  1  2  3  4  5\n        min:  7  1  1  1  1  1\n        prof: 0  0  4  2  5  3 → best 5',
        memoryHook: 'Cheapest day so far is your buy candidate; every day is a sell candidate.',
        hint: 'For each day, the best possible sell uses the cheapest price BEFORE it — can you track that cheaply?',
        tags: 'dsa, sliding-window, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public int maxProfit(int[] prices) {\n    int min = prices[0], best = 0;\n    for (int p : prices) {\n        min = Math.min(min, p);\n        best = Math.max(best, p - min);\n    }\n    return best;\n}',
      },
      {
        question: 'Longest Substring Without Repeating Characters (LC 3) — length of the longest substring with all unique chars.',
        answer:
          'Variable sliding window with HashMap char → last index. Expand right; when a repeat appears INSIDE the window, jump left to lastRepeatIndex + 1. Track best length. O(n) time — each char enters and leaves the window once. The left JUMP (not incremental ++) is the key optimization.',
        answerHi:
          'HashMap rakho: char → uski last index. Right pointer badhao, window banao. Agar naya character window ke ANDAR se repeat hua, left ko seedha lastIndex+1 pe JUMP kar do (ek-ek karke badhaana slow hai). Best length track karo. Har character max ek baar window mein aata/jaata hai — O(n).',
        explanation:
          'Pattern: variable window + "shrink/jump left on violation". The last-seen-index map lets left JUMP instead of crawling — that is the optimization interviewers probe for. Compare with Longest Repeating Character Replacement (window allowed to have k violations).',
        explanationHi:
          'Pattern: variable window, violation pe left ko jump maro. Last-index map ki wajah se left ek-ek nahi, seedha sahi jagah pahunchta hai — yehi optimization poochi jaati hai.',
        diagram:
          's = "abcabcbb"\n\n a b c a b c b b\n       ↑ a repeats (last idx 0)\n\nwindow:  [a b c]  → "a" hit: left jumps to 1\n         a[b c a] → "b" hit: left jumps to 2\n              [c a b] → len 3 ... answer 3',
        memoryHook: 'Repeat inside the window? Teleport left past the previous occurrence.',
        hint: 'When a repeat appears, where EXACTLY must the new window start?',
        tags: 'dsa, sliding-window, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int lengthOfLongestSubstring(String s) {\n    Map<Character, Integer> last = new HashMap<>();\n    int best = 0, l = 0;\n    for (int r = 0; r < s.length(); r++) {\n        char c = s.charAt(r);\n        if (last.containsKey(c) && last.get(c) >= l)\n            l = last.get(c) + 1;          // jump past the repeat\n        last.put(c, r);\n        best = Math.max(best, r - l + 1);\n    }\n    return best;\n}',
      },
      {
        question: 'Longest Repeating Character Replacement (LC 424) — longest substring after changing at most k characters.',
        answer:
          'Window [l,r] is valid if (window length - count of most frequent char) <= k — the chars that must be replaced. Expand r, update freq; when invalid, shrink l by one (do not recompute max — the stale maxFreq never over-answers because the window only grows past a previous best). O(n) with int[26].',
        answerHi:
          'Validity rule: window length - sabse zyada frequent char ki count <= k (utne hi badalne hain). Right badhao, freq update karo. Invalid hua to left ko ek se ghatao. Chalaki: maxFreq ko shrink karte waqt UPDATE mat karo — purana max rakhne se answer kabhi galat nahi hota, kyunki window sirf pichle best se badh ke hi record banata hai. O(n).',
        explanation:
          'Pattern: window valid ⟺ replacements needed ≤ k, replacements = len - maxFreq. The "lazy maxFreq" trick is the famous subtlety: maxFreq may be stale after shrinking, but a stale value only keeps the window at a previously-achieved size — never breaks correctness. Being able to justify this is a senior signal.',
        explanationHi:
          'Lazy maxFreq trick samajhna zaroori hai: shrink ke baad maxFreq purana ho sakta hai, par isse window sirf purane size pe rukta hai — galat answer nahi aata. Yeh justification sunna interviewer ko pasand aata hai.',
        diagram:
          's = "AABABBA", k = 1\n\n[A A]      len 2, maxFreq 2 → need 0 ✓\n[A A B]    len 3, maxFreq 2 → need 1 ✓ (k=1)\n[A A B A]  len 4, maxFreq 3 → need 1 ✓ best=4\n[A A B A B] len 5, maxFreq 3 → need 2 ✗ → shrink\n           answer 4 ("ABBB" after replacing / "BABA")',
        memoryHook: 'Changes needed = window size - dominant char count. Keep it ≤ k.',
        hint: 'In a window, which characters would you REPLACE — the majority or the minority?',
        tags: 'dsa, sliding-window',
        difficulty: 'MEDIUM',
        codeExample:
          'public int characterReplacement(String s, int k) {\n    int[] freq = new int[26];\n    int maxFreq = 0, best = 0, l = 0;\n    for (int r = 0; r < s.length(); r++) {\n        maxFreq = Math.max(maxFreq, ++freq[s.charAt(r) - \'A\']);\n        if (r - l + 1 - maxFreq > k)      // too many replacements needed\n            freq[s.charAt(l++) - \'A\']--;  // shrink (maxFreq stays — lazy)\n        best = Math.max(best, r - l + 1);\n    }\n    return best;\n}',
      },
      {
        question: 'Permutation in String (LC 567) — does s2 contain a permutation of s1 as a substring?',
        answer:
          'Fixed-size window of length s1.length over s2 with two frequency arrays. Maintain a "matches" counter = number of the 26 letters whose counts agree; slide the window by removing the left char and adding the right char, updating matches incrementally. matches == 26 → answer. O(n) with O(1) space — no re-comparing arrays per slide.',
        answerHi:
          's1 ke size ka FIXED window s2 pe slide karo. Do frequency arrays (26 letters) rakho, aur "matches" counter — kitne letters ki count dono mein barabar hai. Window slide karte waqt ek char bahar, ek andar — matches counter incrementally update karo. matches == 26 → permutation mil gaya. Arrays har baar compare karna slow hai, counter trick O(n) deta hai.',
        explanation:
          'Pattern: fixed window + rolling match count. The matches counter avoids O(26) comparison per slide — though even that would be O(26n) = fine. This pattern solves all "find anagram/subset substring" problems (Find All Anagrams LC 438).',
        explanationHi:
          'Pattern: fixed window + rolling counter. Yehi pattern "Find All Anagrams" (LC 438) mein bhi hai. Counter se har slide pe 26-compare bachta hai.',
        diagram:
          's1 = "ab", s2 = "eidbaooo"\n\nneed:  a:1 b:1\n\n[e i]   a0 b0 i1 e1 → matches? no\n  [i d] no\n    [d b] b ok, a missing\n      [b a] a:1 ✓ b:1 ✓ → all match → TRUE',
        memoryHook: 'Window of size n1, compare frequency fingerprints, roll the fingerprint instead of rebuilding it.',
        hint: 'The window size is fixed — what small thing changes between consecutive windows?',
        tags: 'dsa, sliding-window',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean checkInclusion(String s1, String s2) {\n    if (s1.length() > s2.length()) return false;\n    int[] need = new int[26], win = new int[26];\n    for (int i = 0; i < s1.length(); i++) {\n        need[s1.charAt(i) - \'a\']++;\n        win[s2.charAt(i) - \'a\']++;\n    }\n    int matches = 0;\n    for (int i = 0; i < 26; i++) if (need[i] == win[i]) matches++;\n\n    for (int i = s1.length(); i < s2.length(); i++) {\n        if (matches == 26) return true;\n        int in = s2.charAt(i) - \'a\', out = s2.charAt(i - s1.length()) - \'a\';\n        win[in]++;  if (win[in] == need[in]) matches++; else if (win[in] == need[in] + 1) matches--;\n        win[out]--; if (win[out] == need[out]) matches++; else if (win[out] == need[out] - 1) matches--;\n    }\n    return matches == 26;\n}',
      },
      {
        question: 'Minimum Window Substring (LC 76) — smallest window in s containing all characters of t (with multiplicity).',
        answer:
          'Variable window with two counters: "have" = chars whose window count meets the need, "need" = distinct chars in t. Expand right updating have; while have == need, record window and shrink left. O(n) — amortized two-pointer movement. HashMap or int[128] for counts. The have/need pair avoids scanning the count map every step.',
        answerHi:
          'Do counters rakho: "have" (kitne characters ki need poori ho gayi) aur "need" (t mein kitne distinct chars hain). Right badhao, have update karo. Jab have == need ho jaye — window valid hai — answer record karo aur left ko ghata-ghata ke window chhota karo. Har pointer max n baar chalta hai, isliye O(n).',
        explanation:
          'Pattern: minimum window = expand until valid, then shrink while still valid. The have/need integer pair is the performance trick — comparing a whole map per step turns O(n) into O(n × alphabet). Classic HARD that becomes mechanical with this template.',
        explanationHi:
          'Template: valid hone tak expand, valid rehte shrink. have/need counter na hota to har step pe poora map compare karna padta. HARD problem, template ke baad mechanical.',
        diagram:
          's = "ADOBECODEBANC", t = "ABC"\n\n[A D O B E C]ODEBANC   valid ("A","B","C" all in) → len 6\nA[D O B E C O D E B A N C]\n      ...shrink/expand...\n               [B A N C] → len 4 ← minimum\n\nstate: have/need  e.g. 2/3 → expand ; 3/3 → shrink+record',
        memoryHook: 'Expand to satisfy, shrink to minimize, record on the way down.',
        hint: 'Once the window contains everything, what should you do until it stops containing everything?',
        tags: 'dsa, sliding-window, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'public String minWindow(String s, String t) {\n    int[] need = new int[128];\n    for (char c : t.toCharArray()) need[c]++;\n    int required = 0;\n    for (int x : need) if (x > 0) required++;\n\n    int[] win = new int[128];\n    int have = 0, l = 0, bestLen = Integer.MAX_VALUE, bestL = 0;\n    for (int r = 0; r < s.length(); r++) {\n        int c = s.charAt(r);\n        if (need[c] == 0) continue;\n        if (++win[c] == need[c]) have++;\n        while (have == required) {                 // valid → shrink\n            if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestL = l; }\n            int lc = s.charAt(l++);\n            if (need[lc] > 0 && win[lc]-- == need[lc]) have--;\n        }\n    }\n    return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestL, bestL + bestLen);\n}',
      },
      {
        question: 'Sliding Window Maximum (LC 239) — max of every window of size k.',
        answer:
          'Monotonic decreasing deque of indices: front always holds the max of the current window. For each new element: pop smaller elements from the back (they can never be a future max), pop front if it slid out of the window, then push. Answer = front. O(n) — each index enters and leaves the deque once.',
        answerHi:
          'Ek deque rakho jisme indices decreasing order mein ho — front pe hamesha current window ka MAX. Naya element aaye: pehle back se saare CHHOTE elements pop karo (woh kabhi max nahi ban sakte, kyunki bada element unke baad aaya hai), phir front wala index window se bahar nikal gaya ho to pop karo, phir naya index push karo. Har element ek baar in, ek baar out — O(n).',
        explanation:
          'Pattern: monotonic deque — the data structure behind "max/min of sliding window" and stock span. Why popping smaller is safe: a newer, bigger element makes older smaller ones useless forever. Same skeleton solves Daily Temperatures (monotonic stack variant).',
        explanationHi:
          'Pattern: monotonic deque. Chhote elements ko pop karna safe hai kyunki naya bada element unhe hamesha ke liye useless kar deta hai. Stock Span aur Daily Temperatures isi family ke hain.',
        diagram:
          'nums = [1,3,-1,-3,5,3,6,7], k = 3\n\nnew 3 arrives: 1 < 3 → pop 1 (1 can never be max while 3 lives)\nnew 5 arrives: pop -1, -3, 3\n\ndeque (indices): [5,3]  → window [5,3,6]... \nstep-by-step answer: [3,3,5,5,6,7]',
        memoryHook: 'Deque = royalty queue: small ones step aside when bigger arrives, expired ones leave from the front.',
        hint: 'Once a bigger element arrives AFTER a smaller one, can the smaller one ever be a window max again?',
        tags: 'dsa, sliding-window, monotonic-deque, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'public int[] maxSlidingWindow(int[] nums, int k) {\n    int n = nums.length;\n    int[] res = new int[n - k + 1];\n    Deque<Integer> dq = new ArrayDeque<>(); // indices, values decreasing\n    for (int i = 0; i < n; i++) {\n        if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst(); // expired\n        while (!dq.isEmpty() && nums[dq.peekLast()] < nums[i]) dq.pollLast(); // smaller → useless\n        dq.offerLast(i);\n        if (i >= k - 1) res[i - k + 1] = nums[dq.peekFirst()];\n    }\n    return res;\n}',
      },
    ],
  },
  {
    name: '14. DSA: Stack',
    description: 'NeetCode 150 — Stack: matching pairs, monotonic stack for next-greater problems, expression evaluation.',
    color: 'orange',
    icon: 'layers',
    order: 14,
    questions: [
      {
        question: 'Valid Parentheses (LC 20) — is the string of brackets (), {}, [] properly nested?',
        answer:
          'Push every OPENING bracket; on a CLOSING bracket, the stack top must be its matching opener — pop it. Empty stack on closing, or leftover opens at the end → false. O(n) time, O(n) space. Map closing → opening to keep code clean.',
        answerHi:
          'Opening bracket aaye to stack pe push karo. Closing bracket aaye to check karo — stack ke TOP pe uska matching opener hona chahiye, phir pop. Closing pe stack khaali mila, ya end mein kuch opening bacha — false. O(n).',
        explanation:
          'Pattern: LIFO matching — most recent open must close first, which is literally a stack. Same idea powers Generate Parentheses, Decode String, and parser design. Interview trap: odd-length string → immediately false.',
        explanationHi:
          'Pattern: LIFO matching — sabse naya khula bracket pehle band hoga, stack hi to hai. Odd length pe turant false return karo — chhoti si optimization.',
        diagram:
          's = "{[()]}"\n\npush {   stack: {\npush [   stack: { [\npush (   stack: { [ (\n) matches ( → pop\n] matches [ → pop\n} matches { → pop\n\nend: stack empty → TRUE',
        memoryHook: 'Last opened, first closed — stack is born for this.',
        hint: 'Which bracket must a closing bracket match — the oldest open or the newest?',
        tags: 'dsa, stack, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public boolean isValid(String s) {\n    Map<Character, Character> closeToOpen = Map.of(\')\', \'(\', \']\', \'[\', \'}\', \'{\');\n    Deque<Character> stack = new ArrayDeque<>();\n    for (char c : s.toCharArray()) {\n        if (closeToOpen.containsKey(c)) {\n            if (stack.isEmpty() || stack.pop() != closeToOpen.get(c)) return false;\n        } else {\n            stack.push(c);\n        }\n    }\n    return stack.isEmpty();\n}',
      },
      {
        question: 'Min Stack (LC 155) — design a stack with push/pop/top and getMin all in O(1).',
        answer:
          'Pair each value with the current minimum: push (x, min(x, prevMin)). getMin reads the top pair\'s min; pop just removes the pair. O(1) for everything, O(n) space. Alternative one-stack version pushes the new min twice or tracks a separate min-stack only when the min changes — same idea.',
        answerHi:
          'Har push ke saath current minimum bhi store karo — pair (value, min). Push karte waqt min = min(naya value, pichla min). getMin bas top ka min padhta hai, pop pair hata deta hai. Sab O(1), space O(n).',
        explanation:
          'Pattern: carry state with the element — snapshot the invariant at push time so pop automatically restores it. No recomputation ever. This "augmented stack" idea reappears in LFU/LRU design questions.',
        explanationHi:
          'Pattern: element ke saath state carry karo — push ke time min snapshot ho jata hai, pop pe apne aap restore. Dobara compute karne ki zaroorat nahi.',
        diagram:
          'push 5 → stack: (5, 5)\npush 2 → stack: (2, 2)(5, 5)   ← min becomes 2\npush 7 → stack: (7, 2)(2, 2)(5, 5)\ngetMin → 2 (top pair)\npop    → removes (7, 2), min STILL 2 ✓',
        memoryHook: 'Every element remembers the min of its era. Pop = time travel to the old min.',
        hint: 'If each entry knew the minimum at the time it was pushed, what does the top entry tell you?',
        tags: 'dsa, stack, design',
        difficulty: 'MEDIUM',
        codeExample:
          'class MinStack {\n    private final Deque<long[]> stack = new ArrayDeque<>(); // {value, minSoFar}\n\n    public void push(int val) {\n        long min = stack.isEmpty() ? val : Math.min(val, stack.peek()[1]);\n        stack.push(new long[]{val, min});\n    }\n    public void pop() { stack.pop(); }\n    public int top() { return (int) stack.peek()[0]; }\n    public int getMin() { return (int) stack.peek()[1]; }\n}',
      },
      {
        question: 'Evaluate Reverse Polish Notation (LC 150) — evaluate postfix token list like ["2","1","+","3","*"].',
        answer:
          'Scan tokens left to right: numbers get pushed; an operator pops two operands (careful: second pop is the LEFT operand), computes, pushes the result. Final answer = the single remaining stack value. O(n). Integer division truncates toward zero in Java — handle negatives with Math.round or long math.',
        answerHi:
          'Left se right scan karo: number mile to push; operator mile to do values pop karo (dhyan — pehla pop RIGHT operand hota hai, doosra LEFT), result compute karke push kar do. End mein stack pe jo akela value bacha wahi answer. Java mein division truncate toward zero hota hai — negative numbers pe dhyan.',
        explanation:
          'Pattern: postfix evaluation is the CLASSIC stack application (compilers evaluate expressions this way after Shunting-Yard). Trap: operand order for - and / (b a - means a - b). Trap 2: Java integer division of negatives truncates toward zero, not floor.',
        explanationHi:
          'Postfix evaluation stack ka sabse classic use case hai. Do traps: operand order (- aur / pe), aur negative division ka truncation behavior.',
        diagram:
          'tokens = ["2","1","+","3","*"]\n\n 2    → [2]\n 1    → [2,1]\n +    → pop 1,2 → 2+1=3 → [3]\n 3    → [3,3]\n *    → pop 3,3 → 9 → [9]\n\nanswer 9',
        memoryHook: 'Numbers wait in line; an operator grabs the last two and replaces them with the result.',
        hint: 'When you pop twice for subtraction, which popped value is the left operand?',
        tags: 'dsa, stack',
        difficulty: 'MEDIUM',
        codeExample:
          'public int evalRPN(String[] tokens) {\n    Deque<Integer> stack = new ArrayDeque<>();\n    for (String t : tokens) {\n        switch (t) {\n            case "+" -> stack.push(stack.pop() + stack.pop());\n            case "*" -> stack.push(stack.pop() * stack.pop());\n            case "-" -> { int b = stack.pop(), a = stack.pop(); stack.push(a - b); }\n            case "/" -> { int b = stack.pop(), a = stack.pop(); stack.push(a / b); }\n            default  -> stack.push(Integer.parseInt(t));\n        }\n    }\n    return stack.pop();\n}',
      },
      {
        question: 'Generate Parentheses (LC 22) — generate all valid combinations of n pairs of parentheses.',
        answer:
          'Backtracking with two constraints: add "(" while open < n, add ")" while close < open (a close must always have an unmatched open). When length hits 2n, collect. The close < open invariant guarantees validity — no validity check needed at the end. O(4^n / sqrt(n)) — Catalan number growth.',
        answerHi:
          'Backtracking: string banao, do rules ke saath — (1) open brackets abhi n se kam hain to "(" laga sakte ho, (2) closing tabhi laga sakte ho jab abhi tak ke open > close hain (band karne ke liye khula bracket hona chahiye). Length 2n ho gayi to answer mein daalo. Rules ke wajah se har string pakka valid hai.',
        explanation:
          'Pattern: constrained backtracking — prune by construction, not by post-checking. The (open, close) state machine IS the validity certificate. Catalan numbers count the results. Compare with Letter Combinations (same skeleton, different alphabet).',
        explanationHi:
          'Pattern: constrained backtracking — rule todte hi branch band. End mein validity check karne ki zaroorat nahi, kyunki rules hi validity guarantee karte hain. Count Catalan number hota hai.',
        diagram:
          'n = 2, decision tree:\n\n            ""\n           /\n          "("\n         /    \\\n      "(("    "()"\n        |      |\n     "(()"   "()("\n        |      |\n     "(())"  "()()"\n        ✓        ✓   (both valid — tree only grows valid prefixes)',
        memoryHook: 'Open while you can, close only what is open. Never break the balance.',
        hint: 'What two conditions must hold BEFORE you may append each type of bracket?',
        tags: 'dsa, stack, backtracking',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<String> generateParenthesis(int n) {\n    List<String> res = new ArrayList<>();\n    backtrack(res, new StringBuilder(), 0, 0, n);\n    return res;\n}\n\nprivate void backtrack(List<String> res, StringBuilder sb, int open, int close, int n) {\n    if (sb.length() == 2 * n) { res.add(sb.toString()); return; }\n    if (open < n)     { sb.append(\'(\'); backtrack(res, sb, open + 1, close, n); sb.deleteCharAt(sb.length() - 1); }\n    if (close < open) { sb.append(\')\'); backtrack(res, sb, open, close + 1, n); sb.deleteCharAt(sb.length() - 1); }\n}',
      },
      {
        question: 'Daily Temperatures (LC 739) — for each day, how many days until a warmer temperature?',
        answer:
          'Monotonic decreasing stack of indices: while today is warmer than the stack top, pop it — today IS that day\'s answer (i - popped index). Push today. Leftover indices never see warmer → 0. O(n): every index pushed and popped at most once.',
        answerHi:
          'Stack mein indices rakho (temperatures decreasing order mein). Har naye din pe: aaj ka temperature stack ke top se BADA hai to top wale din ka answer mil gaya — aaj minus woh din. Pop karte jao jab tak chhota milta hai. Phir aaj ka index push karo. End tak stack mein bache = unhe kabhi garmi nahi mili → 0. O(n).',
        explanation:
          'Pattern: monotonic stack for "next greater element" — the single most reusable stack pattern (NGE I/II, Stock Span, Largest Rectangle). Why it works: colder days are "buried" under the first warmer day that comes after them. Brute force is O(n^2); this is the standard follow-up optimization.',
        explanationHi:
          'Pattern: next-greater-element wala monotonic stack — sabse zyada reusable stack pattern. Chhote din pehle bade din ke neeche dabe rehte hain. Brute force O(n^2) hota hai, yeh optimization follow-up mein expect ki jaati hai.',
        diagram:
          'temps = [73,74,75,71,69,72,76,73]\n\nday 0 (73): stack empty → push [0]\nday 1 (74): 74>73 → pop 0 (answer 1-0=1) → push [1]\nday 2 (75): 75>74 → pop 1 (answer 1) → push [2]\nday 3 (71): colder → push [2,3]\nday 4 (69): colder → push [2,3,4]\nday 5 (72): >69 →pop 4(1), >71 →pop 3(2) → push [2,5]\nday 6 (76): pops all → answers ... \nfinal: [1,1,4,2,1,1,0,0]',
        memoryHook: 'Stack holds the still-waiting days; a warm day resolves everyone colder instantly.',
        hint: 'When a warmer day arrives, which previous days does it immediately answer?',
        tags: 'dsa, stack, monotonic-stack, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int[] dailyTemperatures(int[] temperatures) {\n    int[] res = new int[temperatures.length];\n    Deque<Integer> stack = new ArrayDeque<>(); // indices, temp decreasing\n    for (int i = 0; i < temperatures.length; i++) {\n        while (!stack.isEmpty() && temperatures[i] > temperatures[stack.peek()]) {\n            int prev = stack.pop();\n            res[prev] = i - prev;\n        }\n        stack.push(i);\n    }\n    return res; // leftovers stay 0\n}',
      },
      {
        question: 'Car Fleet (LC 853) — cars at positions with speeds, same direction, no passing: how many fleets arrive at target?',
        answer:
          'Sort cars by position DESCENDING (closest to target first). Compute each car\'s time-to-target = (target - pos) / speed. Walk outward from target: a car catches the fleet ahead if its time <= that fleet\'s time — it merges (fleet time = max, i.e., the slower leading time). A car with a bigger time starts a NEW fleet. Count fleets. O(n log n) for sort.',
        answerHi:
          'Cars ko position ke hisaab se utaarne order mein sort karo (target ke sabse paas wala pehle). Har car ka target pahunchne ka time nikalo = (target - pos) / speed. Target se door ki taraf chalo: agar car ka time pichle fleet ke time se KAM ya barabar hai to woh fleet ko pakad lega (merge). Zyada time = nayi fleet. Fleet count karo.',
        explanation:
          'Pattern: process from the DESTINATION outward — the car nearest the target defines the "leader" times. A stack is optional; a single running "current fleet time" variable suffices. Trap: float precision — compare doubles or use cross-multiplication with longs.',
        explanationHi:
          'Pattern: destination se bahar ki taraf process karo. Stack ki zaroorat nahi, bas current fleet time variable kaafi hai. Float precision ka dhyan rakho.',
        diagram:
          'target=10, cars: pos [0,3,5,8] speed [1,3,1,3]\n\ntimes:  (10-0)/1=10   (10-3)/3≈2.33   (10-5)/1=5   (10-8)/3≈0.67\n\nsorted by pos desc: 8(0.67) 5(5) 3(2.33) 0(10)\n\nfleet1: pos8 t=0.67\npos5 t=5 > 0.67 → NEW fleet (fleet2)\npos3 t=2.33 ≤ 5 → joins fleet2\npos0 t=10 > 5 → NEW fleet (fleet3)\n\nanswer 3',
        memoryHook: 'You are the target, watching fleets form: slower time in front = a car joins it; slower behind = new fleet.',
        hint: 'If the car AHEAD of you reaches the target later than you, what happens when you catch up?',
        tags: 'dsa, stack, sorting',
        difficulty: 'MEDIUM',
        codeExample:
          'public int carFleet(int target, int[] position, int[] speed) {\n    int n = position.length;\n    int[][] cars = new int[n][2];\n    for (int i = 0; i < n; i++) cars[i] = new int[]{position[i], speed[i]};\n    Arrays.sort(cars, (a, b) -> b[0] - a[0]); // nearest target first\n\n    int fleets = 0;\n    double curFleetTime = 0;\n    for (int[] car : cars) {\n        double time = (double) (target - car[0]) / car[1];\n        if (time > curFleetTime) { // cannot catch the fleet ahead → new fleet\n            fleets++;\n            curFleetTime = time;\n        }\n    }\n    return fleets;\n}',
      },
      {
        question: 'Largest Rectangle in Histogram (LC 84) — biggest rectangle under the histogram.',
        answer:
          'Monotonic increasing stack of indices. When a bar SHORTER than the stack top arrives, pop: the popped bar\'s height × (width from element below it in stack to current index - 1) is a candidate area — the popped bar is the limiting (shortest) height. Append a sentinel height 0 at the end to flush the stack. O(n).',
        answerHi:
          'Bar heights ka increasing stack banao. Jab CHHOTA bar aaye: pop karo — popped bar ki height × width (width = stack mein uske neeche wale ke baad se current index tak). Popped bar hi rectangle ki limiting height hai. End mein sab flush karne ke liye ek 0-height sentinel add karo. O(n).',
        explanation:
          'Pattern: for each bar, find how FAR it can extend left and right while remaining the minimum — monotonic stack gives both borders in one pass. THE hardest classic stack problem; also the core of Maximal Rectangle (LC 85, which runs this on each matrix row). Sentinel trick (append 0) removes the special end-of-array case.',
        explanationHi:
          'Pattern: har bar ke liye kitna door tak woh minimum reh sakti hai — stack dono borders ek hi pass mein deta hai. Sabse mushkil classic stack problem. Sentinel (0 append karna) end-case hata deta hai. Maximal Rectangle isi pe bana hai.',
        diagram:
          'heights = [2,1,5,6,2,3] + sentinel 0\n\n      █\n    █ █\n    █ █   █\n█   █ █ █ █\n█ █ █ █ █ █\n2 1 5 6 2 3\n\npop 6 (h=6, width 1) → 6\npop 5 (h=5, width 2) → 10 ← answer\npop 2,3 → 6, 8...  max = 10',
        memoryHook: 'Every bar dreams of being the shortest — the stack finds its kingdom (left border, right border).',
        hint: 'When bar X gets popped by a shorter bar, the shorter bar is X\'s RIGHT border — what is the LEFT border?',
        tags: 'dsa, stack, monotonic-stack, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'public int largestRectangleArea(int[] heights) {\n    Deque<Integer> stack = new ArrayDeque<>();\n    int best = 0, n = heights.length;\n    for (int i = 0; i <= n; i++) {\n        int h = (i == n) ? 0 : heights[i];         // sentinel flush\n        while (!stack.isEmpty() && heights[stack.peek()] > h) {\n            int height = heights[stack.pop()];\n            int left = stack.isEmpty() ? -1 : stack.peek();\n            best = Math.max(best, height * (i - left - 1));\n        }\n        stack.push(i);\n    }\n    return best;\n}',
      },
    ],
  },
]
