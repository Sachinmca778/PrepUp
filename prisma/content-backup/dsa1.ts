import type { SeedTopic } from './types'

export const dsa1: SeedTopic[] = [
  {
    name: '11. DSA: Arrays & Hashing',
    description: 'NeetCode 150 — Arrays & Hashing: hash maps, sets, frequency counting. The foundation of every interview.',
    color: 'amber',
    icon: 'code',
    order: 11,
    questions: [
      {
        question: 'Contains Duplicate (LC 217) — return true if any value appears twice in the array.',
        answer:
          'Use a HashSet while scanning: if the current number is already in the set, return true; otherwise add it. One pass, O(n) time, O(n) space. Brute force O(n^2) nested loops or O(n log n) sort-then-check-neighbors work but are slower.',
        answerHi:
          'Ek HashSet banao aur array pe ek-ek karke chalo. Har number pehle se set mein hai? Matlab duplicate hai — return true. Nahi hai to set mein daal do. Ek hi pass mein answer, O(n) time, O(n) space. Sorting wala tarika bhi hai (O(n log n)) par hash set sabse fast hai.',
        explanation:
          'Pattern: "Have I seen this before?" → HashSet. "How many times have I seen it?" → HashMap frequency. Follow-up asked in interviews: can you do O(1) space? Yes — sort in-place and check neighbors, but that costs O(n log n) time.',
        explanationHi:
          'Pattern yaad rakho: "kabhi dekha?" → HashSet, "kitni baar dekha?" → HashMap. Interview follow-up: O(1) space chahiye to sort karke adjacent check karo, lekin time badh jata hai.',
        diagram:
          'nums = [1, 2, 3, 1]\n\nseen:  1    2    3    1 ← already in set → TRUE\n      {1} {1,2} {1,2,3}\n\nSet lookup = O(1) average → total O(n)',
        memoryHook: 'Set = "dekh liya?" one-gate checker. Duplicate = gate blocks.',
        hint: 'Which data structure answers "is X already seen" in O(1)?',
        tags: 'dsa, arrays, hashing, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public boolean containsDuplicate(int[] nums) {\n    Set<Integer> seen = new HashSet<>();\n    for (int n : nums) {\n        if (!seen.add(n)) return true; // add() returns false if already present\n    }\n    return false;\n}',
      },
      {
        question: 'Valid Anagram (LC 242) — is string t a rearrangement of string s?',
        answer:
          'Anagrams have identical letter counts. Count frequency of each char in s (int[26]), decrement for each char in t; if any count goes negative or strings differ in length, return false. O(n) time, O(1) space (26-size array). Alternative: sort both strings and compare — O(n log n), simpler to explain but slower.',
        answerHi:
          'Anagram ka matlab: same letters, same count, bas order alag. To 26 size ka int array lo, s ke har letter ka count badhao, t ke har letter ka count ghatao. Agar kahin count negative hua ya length alag hai — false. O(n) time. Sorting se bhi ho jata hai par O(n log n) lagta hai.',
        explanation:
          'Pattern: frequency counting with int[26] (lowercase letters) or HashMap (any chars). Same pattern solves Group Anagrams and Valid Sudoku digit checks. Interview trap: check lengths FIRST, otherwise the count array hides mismatched lengths.',
        explanationHi:
          'Frequency counting ka pattern hai — int[26] ya HashMap. Pehle length check karo, warna galat answer aayega. Yehi pattern Group Anagrams mein bhi use hota hai.',
        diagram:
          's = "listen"   t = "silent"\n\ncount:  a b c d e f g h i j k l m n ...\n  s:     0 0 0 0 1 0 0 0 1 0 0 1 0 1 ...\n  t-s:   0 0 0 0 0 0 0 0 0 0 0 0 0 0  → all zero → anagram ✓',
        memoryHook: 'Anagram = same multiset of letters. Count array levels to zero.',
        hint: 'If every letter count matches exactly, what must the total counts look like after subtracting?',
        tags: 'dsa, arrays, hashing',
        difficulty: 'EASY',
        codeExample:
          'public boolean isAnagram(String s, String t) {\n    if (s.length() != t.length()) return false;\n    int[] count = new int[26];\n    for (int i = 0; i < s.length(); i++) {\n        count[s.charAt(i) - \'a\']++;\n        count[t.charAt(i) - \'a\']--;\n    }\n    for (int c : count) if (c != 0) return false;\n    return true;\n}',
      },
      {
        question: 'Two Sum (LC 1) — return indices of the two numbers that add up to target.',
        answer:
          'One-pass HashMap: for each number x, its needed partner is target - x. If the partner is already in the map, return both indices; otherwise store x with its index. O(n) time, O(n) space. Brute force checks all pairs in O(n^2). Sorting breaks the index order requirement unless you store original indices.',
        answerHi:
          'Ek line mein: har number ke liye uska jodi (partner) dhundo — target minus woh number. HashMap rakho: number → index. Jis waqt partner map mein mil jaye, dono indices return kar do. Ek hi pass, O(n). Brute force O(n^2) — interview mein pass nahi hoga.',
        explanation:
          'Pattern: complement lookup — "what do I need to complete the pair?" Trade space for time. Same idea powers 3Sum (fix one, two-sum the rest), 4Sum, and Two Sum II (sorted → two pointers instead of map).',
        explanationHi:
          'Pattern: complement lookup — "pair poora karne ke liye kya chahiye?" Space dekar time bacha liya. 3Sum bhi yehi base use karta hai.',
        diagram:
          'nums = [2, 7, 11, 15], target = 9\n\ni=0: x=2, need 9-2=7 → not in map → store {2:0}\ni=1: x=7, need 9-7=2 → FOUND at index 0 → [0, 1]\n\n   map: { 2:0 }  --look up 7--> hit!',
        memoryHook: 'Need = target - me. Map stores what I saw, answers what I need.',
        hint: 'While scanning, what ONE number would complete the pair for the current element?',
        tags: 'dsa, arrays, hashing, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public int[] twoSum(int[] nums, int target) {\n    Map<Integer, Integer> idx = new HashMap<>(); // value -> index\n    for (int i = 0; i < nums.length; i++) {\n        int need = target - nums[i];\n        if (idx.containsKey(need)) return new int[]{idx.get(need), i};\n        idx.put(nums[i], i);\n    }\n    return new int[]{};\n}',
      },
      {
        question: 'Group Anagrams (LC 49) — group all strings that are anagrams of each other.',
        answer:
          'Anagrams share one canonical key: the sorted string (eat/tea/ate → "aet"). Map key → list of words. One pass, then return map values. O(n * k log k) where k = max word length. Faster alternative (O(n*k)): build a 26-count signature string as the key, avoiding sorting.',
        answerHi:
          'Trick simple hai: anagrams ko sort karo to sab same ban jaate hain — eat, tea, ate → "aet". Yeh sorted string ko HashMap ka key banao, value mein words ki list. Last mein map ki saari lists return kar do. Sort karne ka O(k log k) lagta hai per word; chaaho to 26-letter count string banao — woh faster hai.',
        explanation:
          'Pattern: canonical key / normalization — map every item to a form shared by its whole group. Interview follow-up: how to avoid sorting? Use char-count string key "1,0,2,...". Mention that in Java, Arrays.toString(count) works as the key.',
        explanationHi:
          'Pattern: canonical key — har group ka ek common "signature". Sorting ki jagah 26-count string bhi signature ban sakti hai, interview mein bonus point.',
        diagram:
          'words: eat tea tan ate nat bat\n\nsorted key:  aet    aet    ant   aet   ant   abt\n              |      |      |     |     |     |\nmap: { "aet": [eat, tea, ate],  "ant": [tan, nat],  "abt": [bat] }',
        memoryHook: 'Sort the letters → same fingerprint → same bucket.',
        hint: 'How can eat, tea and ate all be transformed into ONE identical string?',
        tags: 'dsa, arrays, hashing',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<List<String>> groupAnagrams(String[] strs) {\n    Map<String, List<String>> map = new HashMap<>();\n    for (String s : strs) {\n        char[] a = s.toCharArray();\n        Arrays.sort(a);\n        String key = new String(a);\n        map.computeIfAbsent(key, k -> new ArrayList<>()).add(s);\n    }\n    return new ArrayList<>(map.values());\n}',
      },
      {
        question: 'Top K Frequent Elements (LC 347) — return the k most frequent elements.',
        answer:
          'Count frequencies with HashMap, then bucket-sort by frequency: buckets[i] = list of numbers appearing i times. Walk buckets from high to low collecting k elements. O(n) time, O(n) space — beats sorting pairs (O(n log n)) and heap (O(n log k)). Classic interview-pleaser because of the O(n) bucket trick.',
        answerHi:
          'Pehle frequency map banao. Phir index=frequency wale buckets banao — buckets[3] mein woh numbers jo 3 baar aaye. Sabse high frequency se neeche chalte jao, k elements utha lo. O(n) mein kaam ho gaya! Heap ya sorting se bhi hota hai par bucket wala trick sabse clean hai.',
        explanation:
          'Pattern: frequency map + bucket array (count is bounded by n). Also solvable with PriorityQueue on map entries (O(n log k)). Follow-up: what if k is close to n? Bucket still wins — no comparisons at all.',
        explanationHi:
          'Pattern: frequency map + buckets. Heap se O(n log k) mein bhi hota hai, par bucket approach comparison-free hai. Interview mein bucket trick batana impressive lagta hai.',
        diagram:
          'nums = [1,1,1,2,2,3], k = 2\n\nfreq: {1:3, 2:2, 3:1}\n\nbuckets:  freq 0  1    2     3\n              []  [3]  [2]   [1]\n              walk right→left, take 2 → [1, 2]',
        memoryHook: 'Count them, bucket by count, scoop from the top.',
        hint: 'The maximum possible frequency is n — so an array indexed by frequency can replace sorting.',
        tags: 'dsa, arrays, hashing, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int[] topKFrequent(int[] nums, int k) {\n    Map<Integer, Integer> freq = new HashMap<>();\n    for (int n : nums) freq.merge(n, 1, Integer::sum);\n\n    List<Integer>[] buckets = new List[nums.length + 1];\n    for (var e : freq.entrySet()) {\n        if (buckets[e.getValue()] == null) buckets[e.getValue()] = new ArrayList<>();\n        buckets[e.getValue()].add(e.getKey());\n    }\n\n    int[] res = new int[k];\n    int i = 0;\n    for (int f = buckets.length - 1; f >= 0 && i < k; f--) {\n        if (buckets[f] == null) continue;\n        for (int v : buckets[f]) if (i < k) res[i++] = v;\n    }\n    return res;\n}',
      },
      {
        question: 'Encode and Decode Strings (LC 271) — design a codec that encodes a list of strings to one string and decodes it back.',
        answer:
          'Length-prefix encoding: write each string as "<length>#<string>", e.g. ["hello","world"] → "5#hello5#world". Decoder: read digits until #, parse length, take exactly that many chars as the string. Works for ANY characters (including # and empty strings) because length removes all ambiguity. O(n) both ways.',
        answerHi:
          'Idea: har string ke aage uski length chipka do — "5#hello5#world". Decode karte waqt pehle # tak digits padho (length pata chali), phir exactly utne characters ka string banao. # string ke andar ho ya empty string ho — koi problem nahi, kyunki length batati hai kahan rukna hai.',
        explanation:
          'Pattern: framing / delimiting with length prefix — this is literally how real network protocols (HTTP chunked transfer, TCP framing) avoid delimiter collisions. A naive join(",") breaks when strings contain the delimiter.',
        explanationHi:
          'Yeh real network protocols ka tarika hai — length prefix framing. Sirf delimiter lene se galat hota hai jab string ke andar delimiter ho.',
        diagram:
          'encode:  ["hello", "world"]  →  "5#hello5#world"\n\ndecode:  "5#hello5#world"\n          ^ read 5 → "hello" | read 5 → "world"\n          ambiguity? NO — # inside a string is skipped because we jump "length" chars',
        memoryHook: 'Length is the truth-teller: "5#" means the next 5 chars are payload, whatever they are.',
        hint: 'What piece of information lets the decoder skip over ANY character, even your delimiter?',
        tags: 'dsa, arrays, design',
        difficulty: 'MEDIUM',
        codeExample:
          'public String encode(List<String> strs) {\n    StringBuilder sb = new StringBuilder();\n    for (String s : strs) sb.append(s.length()).append(\'#\').append(s);\n    return sb.toString();\n}\n\npublic List<String> decode(String s) {\n    List<String> res = new ArrayList<>();\n    int i = 0;\n    while (i < s.length()) {\n        int j = s.indexOf(\'#\', i);\n        int len = Integer.parseInt(s.substring(i, j));\n        res.add(s.substring(j + 1, j + 1 + len));\n        i = j + 1 + len;\n    }\n    return res;\n}',
      },
      {
        question: 'Product of Array Except Self (LC 238) — result[i] = product of all elements except nums[i], without division, in O(n).',
        answer:
          'Two sweeps: prefix pass — result[i] = product of everything LEFT of i; suffix pass — multiply result[i] by running product of everything RIGHT of i. No division needed, O(n) time, O(1) extra space (output array not counted). Example [1,2,3,4]: prefix [1,1,2,6], suffix multiplier [24,12,4,1] → [24,12,8,6].',
        answerHi:
          'Division allowed nahi hai, to trick yeh hai: do passes. Pehle left se — result[i] mein i ke LEFT wale sabka product daalo. Phir right se — ek running variable rakho, result[i] mein i ke RIGHT wale sabka product multiply karo. Done! O(n) time, extra space zero (output array ko ginna nahi hai).',
        explanation:
          'Pattern: prefix/suffix products — precompute cumulative info from both directions. Same pattern: rain water (max-left/max-right), candy, trap questions. Interview trap: division fails on zeros — that is WHY this problem forbids it.',
        explanationHi:
          'Pattern: prefix + suffix arrays. Left se cumulative product, right se cumulative product — dono multiply. Zero wale cases mein division fail hota hai, isi liye yeh approach sikhaate hain.',
        diagram:
          'nums = [1, 2, 3, 4]\n\nprefix (left products):  [1, 1, 2, 6]   ← 1 carries identity\nsuffix (right products):  [24, 12, 4, 1]\n\nresult = prefix × suffix = [1×24, 1×12, 2×4, 6×1] = [24, 12, 8, 6]',
        memoryHook: 'Left hand gives left product, right hand gives right product, multiply both.',
        hint: 'If you knew the product of everything left of i AND everything right of i, could you avoid division?',
        tags: 'dsa, arrays, prefix-sum, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int[] productExceptSelf(int[] nums) {\n    int n = nums.length;\n    int[] res = new int[n];\n    res[0] = 1;\n    for (int i = 1; i < n; i++) res[i] = res[i - 1] * nums[i - 1]; // left products\n\n    int right = 1;\n    for (int i = n - 1; i >= 0; i--) {\n        res[i] *= right;               // multiply by right products\n        right *= nums[i];\n    }\n    return res;\n}',
      },
      {
        question: 'Valid Sudoku (LC 36) — check a 9x9 board has no duplicate digit in any row, column, or 3x3 box.',
        answer:
          'Track seen digits with HashSets per row, per column, and per box. Box index for cell (r,c) = (r/3)*3 + c/3 — a 0-8 identifier. One pass over 81 cells; if a digit repeats in any of its three sets, return false. O(81) time and space — constant for a fixed board.',
        answerHi:
          'Har row, column aur 3x3 box ke liye alag HashSet rakho. Cell (r,c) kis box mein hai? Formula: (r/3)*3 + (c/3) — isse box ka number 0 se 8 tak milta hai. 81 cells ek baar scan karo, agar koi digit apne teeno sets mein dobara aaya — false.',
        explanation:
          'Pattern: grid coordinates → bucket id. The formula (r/3)*3 + c/3 maps 2D blocks to 1D keys — memorize it, it appears in Sudoku Solver, box-counting, and matrix-block problems. Interview trap: character board — skip \'.\' cells.',
        explanationHi:
          'Formula yaad karo: box number = (r/3)*3 + (c/3). 2D se 1D mapping ka yehi pattern Sudoku Solver mein bhi aata hai. Dot (.) wale cells skip karna mat bhoolna.',
        diagram:
          'box index map (r/3)*3 + (c/3):\n\n  0 0 0 | 1 1 1 | 2 2 2\n  0 0 0 | 1 1 1 | 2 2 2\n  0 0 0 | 1 1 1 | 2 2 2\n  ------+-------+------\n  3 3 3 | 4 4 4 | 5 5 5\n   ...  |  ...  |  ...\n  6 6 6 | 7 7 7 | 8 8 8',
        memoryHook: 'Row set, column set, box set — every digit must be unique in all three. Box = (r/3)*3 + c/3.',
        hint: 'Can you compute ONE number that identifies which of the 9 boxes a cell belongs to?',
        tags: 'dsa, arrays, matrix, hashing',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean isValidSudoku(char[][] board) {\n    Set<String> seen = new HashSet<>();\n    for (int r = 0; r < 9; r++) {\n        for (int c = 0; c < 9; c++) {\n            char ch = board[r][c];\n            if (ch == \'.\') continue;\n            if (!seen.add(ch + " in row " + r) ||\n                !seen.add(ch + " in col " + c) ||\n                !seen.add(ch + " in box " + (r / 3) * 3 + c / 3)) return false;\n        }\n    }\n    return true;\n}',
      },
      {
        question: 'Longest Consecutive Sequence (LC 128) — length of the longest run of consecutive integers (order in array irrelevant), in O(n).',
        answer:
          'Put all numbers in a HashSet. A run STARTS only at x where x-1 is absent (otherwise extend from an earlier number). For each such start, count upward x, x+1, x+2... while present. Each number is visited at most twice → O(n) despite the nested while. Do NOT sort — that is O(n log n) and misses the point.',
        answerHi:
          'Sab numbers HashSet mein daalo. Ab trick: koi number x tabhi naye sequence ka START hai jab x-1 set mein NA ho (warna x to beech ka number hai, usse start mat karo). Har valid start se x+1, x+2... ginte jao jab tak set mein milta hai. Har number max 2 baar visit hota hai — isliye O(n), bina sorting.',
        explanation:
          'Pattern: "find sequence starts" — only begin counting where the predecessor is missing. This is THE canonical example of amortized O(n) analysis interviewers love. Trap: iterating from every element (not just starts) makes it O(n^2) in the worst case.',
        explanationHi:
          'Pattern: sirf "sequence starts" se counting karo — jahan pichla number missing ho. Amortized analysis ka classic example hai. Har element se shuru karoge to O(n^2) ho jayega.',
        diagram:
          'nums = [100, 4, 200, 1, 3, 2]\nset = {100, 4, 200, 1, 3, 2}\n\nstarts (x-1 absent): 100, 200, 1\n  100 → 100 only        len 1\n  200 → 200 only        len 1\n    1 → 1,2,3,4         len 4  ← answer',
        memoryHook: 'A chain starts where the previous link is missing. Only count from chain heads.',
        hint: 'Which elements are safe to start counting from — and how do you recognize them in O(1)?',
        tags: 'dsa, arrays, hashing, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int longestConsecutive(int[] nums) {\n    Set<Integer> set = new HashSet<>();\n    for (int n : nums) set.add(n);\n\n    int best = 0;\n    for (int x : set) {\n        if (set.contains(x - 1)) continue; // not a start — skip\n        int len = 1;\n        while (set.contains(x + len)) len++;\n        best = Math.max(best, len);\n    }\n    return best;\n}',
      },
    ],
  },
  {
    name: '12. DSA: Two Pointers',
    description: 'NeetCode 150 — Two Pointers: converging pointers on sorted arrays, palindrome checks, water container problems.',
    color: 'teal',
    icon: 'wrench',
    order: 12,
    questions: [
      {
        question: 'Valid Palindrome (LC 125) — is the string a palindrome considering only alphanumeric characters, ignoring case?',
        answer:
          'Two pointers from both ends: skip non-alphanumeric chars with helper checks, compare lowercase of left and right chars; move inward on match, return false on mismatch. O(n) time, O(1) space. Building a filtered string first also works but uses O(n) extra space.',
        answerHi:
          'Left aur right pointer dono ends se shuru karo. Agar character alphanumeric nahi hai to pointer aage/peeche skip karo. Dono alphanumeric hone pe compare karo (lowercase karke) — match to dono andar badhao, mismatch to false. O(n) time, O(1) space.',
        explanation:
          'Pattern: converging pointers for symmetry checks. Character validation: c >= \'a\' && c <= \'z\' || c >= \'0\' && c <= \'9\' (after lowercasing) or Character.isLetterOrDigit. Follow-up: Valid Palindrome II allows one deletion — same skeleton plus a branch.',
        explanationHi:
          'Pattern: dono ends se pointers milaate hue — symmetry check. Character check ke liye Character.isLetterOrDigit use kar sakte ho.',
        diagram:
          's = "A man, a plan"\n\nL→ "A" .... skip( ) .... "n" ←R     compare A vs n? no wait...\n   L skips non-alnum, R skips non-alnum\n   compare lowercase(L) == lowercase(R)? mismatch → false\n   match → L++, R--',
        memoryHook: 'Two doors closing in: skip junk, compare letters, meet in the middle.',
        hint: 'What should each pointer do when it lands on a space or punctuation?',
        tags: 'dsa, two-pointers, strings',
        difficulty: 'EASY',
        codeExample:
          'public boolean isPalindrome(String s) {\n    int l = 0, r = s.length() - 1;\n    while (l < r) {\n        while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;\n        while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;\n        if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r)))\n            return false;\n        l++; r--;\n    }\n    return true;\n}',
      },
      {
        question: 'Valid Palindrome II (LC 680) — can the string become a palindrome by deleting AT MOST one character?',
        answer:
          'Run normal two-pointer palindrome check. On the first mismatch, you get exactly one choice point: skip either the left char or the right char — try both substrings and return true if either is a palindrome. O(n) time (two linear checks). Greedy with no backtracking needed.',
        answerHi:
          'Pehle normal palindrome check chalao (dono ends se). Jahan pehli baar mismatch mile, wahan ek mauka hai: ya left character hatao ya right. Dono option try karo — agar kisi ek se baaki string palindrome ban jaaye to true. Sirf ek deletion allowed hai, isliye do attempts kaafi hain.',
        explanation:
          'Pattern: mismatch = decision point. Key insight: at most one skip means exactly TWO candidate checks — skip-left or skip-right. Interview trap: only trying one side fails on cases like "cuucu"... actually "abbca" style where the wrong skip kills you.',
        explanationHi:
          'Mismatch milne par decision: left skip ya right skip — dono try karna zaroori hai. Sirf ek try karne pe test cases fail ho jaate hain.',
        diagram:
          's = "abca"\n\n a  b  c  a\n L        R   match (a==a), move in\n a  b  c  a\n    L  R      mismatch b vs c → one skip allowed:\n               try skip L → "c a" ... check "c" side: s[l+1..r] = "c" ✓ palindrome → TRUE',
        memoryHook: 'First mismatch = fork in the road: drop left OR drop right, one of the two must save you.',
        hint: 'When pointers disagree, which TWO single deletions could possibly fix the string?',
        tags: 'dsa, two-pointers, strings',
        difficulty: 'EASY',
        codeExample:
          'public boolean validPalindrome(String s) {\n    int l = 0, r = s.length() - 1;\n    while (l < r) {\n        if (s.charAt(l) != s.charAt(r))\n            return isPal(s, l + 1, r) || isPal(s, l, r - 1); // skip left OR right\n        l++; r--;\n    }\n    return true;\n}\n\nprivate boolean isPal(String s, int l, int r) {\n    while (l < r) {\n        if (s.charAt(l++) != s.charAt(r--)) return false;\n    }\n    return true;\n}',
      },
      {
        question: 'Two Sum II — Input Sorted (LC 167) — sorted array, find two numbers summing to target (1-indexed).',
        answer:
          'Sorted input → converging pointers: start l at 0, r at end. If sum too small, move l right (need bigger); if too big, move r left (need smaller); equal → done. Each step eliminates one element permanently → O(n) time, O(1) space. This is why the sorted version beats the HashMap version of Two Sum.',
        answerHi:
          'Array sorted hai — yehi hint hai! Left = 0, right = last. Sum chhota hai? Left aage badhao (bada number chahiye). Sum bada hai? Right peeche lao (chhota number chahiye). Barabar → answer. Har step mein ek element hamesha ke liye eliminate hota hai, isliye O(n) — aur HashMap ki zaroorat hi nahi.',
        explanation:
          'Pattern: sorted array + target sum → two pointers, always. Proof of correctness: if nums[l] + nums[r] > target, nums[r] can NEVER pair with anything (even nums[l] is too big) → safe to discard. This proof is a common follow-up question.',
        explanationHi:
          'Rule: sorted + sum → two pointers. Correctness ka logic: agar sum bada hai to right wala element kisi ke saath kaam nahi karega — safely hatao. Yeh proof interview mein poocha jaata hai.',
        diagram:
          'nums = [2,7,11,15], target = 9\n\n 2   7  11  15\n L            R   2+15=17 > 9 → R--\n 2   7  11  15\n L         R       2+11=13 > 9 → R--\n 2   7  11  15\n L     R           2+7  = 9 ✓ → [1, 2]',
        memoryHook: 'Too big → right shrinks. Too small → left grows. Sorted makes this monotonic.',
        hint: 'When the sum is too large, which pointer can you throw away with a guarantee?',
        tags: 'dsa, two-pointers, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int[] twoSum(int[] numbers, int target) {\n    int l = 0, r = numbers.length - 1;\n    while (l < r) {\n        int sum = numbers[l] + numbers[r];\n        if (sum == target) return new int[]{l + 1, r + 1};\n        if (sum < target) l++;\n        else r--;\n    }\n    return new int[]{};\n}',
      },
      {
        question: '3Sum (LC 15) — find all unique triplets that sum to zero.',
        answer:
          'Sort the array. Fix index i, then run Two Sum II (two pointers l=i+1, r=end) for target -nums[i]. Skip duplicates at every level (i, l, r) after recording a triplet. O(n^2) time, O(1) extra space beyond sort. Skip i entirely when nums[i] > 0 (positive numbers can never sum to 0).',
        answerHi:
          'Pehle sort karo. Phir ek element fix karo (i), aur baaki array pe Two Sum II chalao target = -nums[i] ke liye. Triplets unique chahiye — isliye i, l, r teeno jagah duplicates skip karo. i pe hi nums[i] > 0 hua to aage mat badho (positive numbers ka sum zero nahi ho sakta). O(n^2).',
        explanation:
          'Pattern: reduce k-sum to (k-1)-sum by fixing one element. 4Sum = fix one + 3Sum. Duplicate skipping is where most bugs live: skip AFTER using a value (while l < r && nums[l] == nums[l+1] l++). Sorting is what makes both dedup and two pointers possible.',
        explanationHi:
          'Pattern: k-sum ko (k-1)-sum mein todna — ek fix karo, baaki pe two pointers. Duplicate skipping hi sabse bada bug source hai — value USE karne ke baad skip karo.',
        diagram:
          'sorted: [-4, -1, -1, 0, 1, 2]\n\ni=0 (-4): need 4 → two pointers on [-1,-1,0,1,2] → (-1,0,1)? no wait:\n         l→ -1 ... r→ 2 : -1+2=1 < 4-(-4)… target 4 → found (-4,0,... )\n\ni fixed, then:\n   -4  -1  -1   0   1   2\n   i   L                R   sum<0 → L++\n   -4  -1  -1   0   1   2\n   i        L            R   ... converge to (-4, -1, ... ) etc.\n\nresult: [-1,-1,2], [-1,0,1]  (unique)',
        memoryHook: 'Sort → fix one → two-sum the rest → skip dups at all three positions.',
        hint: 'After sorting and fixing nums[i], what sub-problem remains on the rest of the array?',
        tags: 'dsa, two-pointers, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<List<Integer>> threeSum(int[] nums) {\n    Arrays.sort(nums);\n    List<List<Integer>> res = new ArrayList<>();\n    for (int i = 0; i < nums.length - 2; i++) {\n        if (i > 0 && nums[i] == nums[i - 1]) continue;      // skip dup i\n        if (nums[i] > 0) break;                              // can\'t reach 0\n        int l = i + 1, r = nums.length - 1;\n        while (l < r) {\n            int sum = nums[i] + nums[l] + nums[r];\n            if (sum < 0) l++;\n            else if (sum > 0) r--;\n            else {\n                res.add(List.of(nums[i], nums[l], nums[r]));\n                while (l < r && nums[l] == nums[l + 1]) l++; // skip dup l\n                while (l < r && nums[r] == nums[r - 1]) r--; // skip dup r\n                l++; r--;\n            }\n        }\n    }\n    return res;\n}',
      },
      {
        question: 'Container With Most Water (LC 11) — two lines on x-axis hold water; maximize area between them.',
        answer:
          'Start with the widest container (l=0, r=n-1). Area = min(height[l], height[r]) × width. Move the SHORTER line inward — the shorter line caps the area, so keeping it can never help (width already shrinks). O(n), O(1). This greedy pointer rule is the entire problem.',
        answerHi:
          'Sabse wide container se shuru karo (left=0, right=end). Area = chhoti wall × width. Ab move kisko karein? HAMESHA chhoti wall wale pointer ko — kyunki area chhoti wall se decide hota hai, aur width to har step pe ghat rahi hai. Lambi wall ko rakhne ka koi fayda nahi. O(n) mein answer.',
        explanation:
          'Pattern: greedy pointer elimination with a proof. Why moving the taller pointer is wrong: area = min(h) × w; if you keep the shorter side, min stays capped and width shrinks — strictly worse. Being able to ARGUE this in an interview is the real test.',
        explanationHi:
          'Greedy rule + proof: chhoti wall ko rakha to min wahi rahega aur width bhi ghati — double loss. Interview mein yeh logic bolna hi asli test hai.',
        diagram:
          'height = [1,8,6,2,5,4,8,3,7]\n\n        8                 7\n        |                 |        area = min(8,7) × 8 = 56\n        |─ ─ ─ ─ ─ ─ ─ ─ ─|\n        L                 R\n move shorter (both 8,7 → R is 7) … wait — move the pointer with smaller height\n\nbest here: keep 8 ... final answer 49',
        memoryHook: 'The shorter wall is the bottleneck — evict the bottleneck, keep the hope.',
        hint: 'If you move the TALLER pointer, what happens to min(height) and to width?',
        tags: 'dsa, two-pointers, greedy, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int maxArea(int[] height) {\n    int l = 0, r = height.length - 1, best = 0;\n    while (l < r) {\n        int area = Math.min(height[l], height[r]) * (r - l);\n        best = Math.max(best, area);\n        if (height[l] < height[r]) l++;  // evict shorter side\n        else r--;\n    }\n    return best;\n}',
      },
      {
        question: 'Trapping Rain Water (LC 42) — how much water can the elevation map trap?',
        answer:
          'Water above bar i = min(maxLeft[i], maxRight[i]) - height[i]. Two-pointer version: keep running maxLeft and maxRight; process from the side whose current bar is smaller (its bound is already fixed by the other side). Add bound - height, move pointer. O(n) time, O(1) space. The DP version precomputes maxLeft/maxRight arrays in O(n) space.',
        answerHi:
          'Har bar ke upar paani = min(left ki max wall, right ki max wall) - uski height. Two-pointer trick: leftMax aur rightMax track karo, aur jis side ki current wall CHHOTI hai us side process karo (uska bound pakka ho chuka hai). bound minus height = paani, pointer badhao. O(n) time, O(1) space.',
        explanation:
          'Pattern: min of both-side maxima. The two-pointer insight: if height[l] < height[r], then maxLeft limits bar l — because something bigger exists on the right already. Related: Product Except Self (same both-directions thinking). HARD label, simple once the invariant clicks.',
        explanationHi:
          'Pattern: dono taraf ke max ka minimum. Insight: agar left wall chhoti hai, left side ka answer right ke bade wall ki wajah se pakka hai — turant calculate karo. Ek baar invariant samajh gaye to HARD wala label simple lagta hai.',
        diagram:
          'elevation:      [0,1,0,2,1,0,1,3,2,1,2,1]\n\n                 █           ~ ~\n         █ ~ ~ ~ █ █ ~ ~ █\n   █ ~ █ █ █ █ █ █ █ █ █ █\n   water trapped = 6 units\n\nrule: water[i] = min(maxL, maxR) - h[i]',
        memoryHook: 'Water level at any bar = min(tallest left, tallest right). Process the weaker side first.',
        hint: 'If you know the tallest bar to the left and right of position i, how high can water sit there?',
        tags: 'dsa, two-pointers, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'public int trap(int[] height) {\n    int l = 0, r = height.length - 1;\n    int maxL = 0, maxR = 0, water = 0;\n    while (l < r) {\n        if (height[l] < height[r]) {\n            maxL = Math.max(maxL, height[l]);\n            water += maxL - height[l];\n            l++;\n        } else {\n            maxR = Math.max(maxR, height[r]);\n            water += maxR - height[r];\n            r--;\n        }\n    }\n    return water;\n}',
      },
    ],
  },
]
