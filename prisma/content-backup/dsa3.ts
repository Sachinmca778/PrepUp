import type { SeedTopic } from './types'

export const dsa3: SeedTopic[] = [
  {
    name: '15. DSA: Binary Search',
    description: 'NeetCode 150 — Binary Search: sorted arrays, rotated arrays, answer-space search, boundary finding.',
    color: 'violet',
    icon: 'calculator',
    order: 15,
    questions: [
      {
        question: 'Binary Search (LC 704) — find target index in a sorted array in O(log n).',
        answer:
          'Classic half-elimination: while left <= right, mid = left + (right - left) / 2. Match → return; nums[mid] < target → left = mid + 1; else right = mid - 1. O(log n). Use left + (right - left) / 2 to avoid integer overflow (the classic Java gotcha).',
        answerHi:
          'Half half elimination: left <= right tak loop chalao, mid = left + (right - left) / 2. Target mila to return. nums[mid] chhota to left = mid + 1, warna right = mid - 1. O(log n). Java mein overflow se bachne ke liye mid formula left + (right-left)/2 hi use karo.',
        explanation:
          'Pattern: the mother template. Two variants to master: (a) exact match (left <= right), (b) boundary/leftmost search (left < right, or left <= right with post-processing). Everything else in this topic is one of these two plus a twist.',
        explanationHi:
          'Sabki maa template yehi hai: exact match variant aur boundary variant. Baaki problems isi mein twist daalne se banti hain.',
        diagram:
          'nums = [-1,0,3,5,9,12], target = 9\n\n -1  0  3  5  9  12\n  L        M      R    5 < 9 → L = M+1\n -1  0  3  5  9  12\n              L  M  R    12 > 9 → R = M-1\n → 9 == 9 → index 4',
        memoryHook: 'Cut the world in half every step — 1 million elements in 20 steps.',
        hint: 'What comparison at mid tells you which half can be thrown away?',
        tags: 'dsa, binary-search, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public int search(int[] nums, int target) {\n    int l = 0, r = nums.length - 1;\n    while (l <= r) {\n        int mid = l + (r - l) / 2; // overflow-safe\n        if (nums[mid] == target) return mid;\n        if (nums[mid] < target) l = mid + 1;\n        else r = mid - 1;\n    }\n    return -1;\n}',
      },
      {
        question: 'Search a 2D Matrix (LC 74) — each row sorted, first element of row > last of previous row. Find target in O(log(m*n)).',
        answer:
          'Because rows are stacked in order, the whole matrix is one virtual sorted array of m*n elements: binary search with index math — row = idx / n, col = idx % n. One binary search instead of two. O(log(mn)).',
        answerHi:
          'Rows apne aap sorted aur pichle row se badi — matlab POORA matrix ek virtual 1D sorted array hai! Ab bas ek normal binary search chalao m*n elements pe, aur index ko matrix mein convert karo: row = idx / n, col = idx % n. Do searches ki zaroorat nahi, ek kaafi hai.',
        explanation:
          'Pattern: flatten a 2D structure with index arithmetic — no copying needed. Contrast with LC 240 (rows AND columns sorted, no stacking) where you use the staircase O(m+n) walk from a corner instead.',
        explanationHi:
          'Pattern: 2D ko virtual 1D banana index math se. LC 240 alag hai — wahan staircase approach lagti hai corner se.',
        diagram:
          'matrix:  1  3  5  7     virtual array: 1 3 5 7 10 11 16 20 23 30 34 60\n         10 11 16 20\n         23 30 34 60\n\nidx 5 → row 5/4=1, col 5%4=1 → matrix[1][1] = 11',
        memoryHook: 'A sorted matrix with stacked rows is just a sorted array wearing a matrix costume.',
        hint: 'If you numbered every cell 0..m*n-1 reading row by row, how do you convert a number back to (row, col)?',
        tags: 'dsa, binary-search, matrix',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean searchMatrix(int[][] matrix, int target) {\n    int m = matrix.length, n = matrix[0].length;\n    int l = 0, r = m * n - 1;\n    while (l <= r) {\n        int mid = l + (r - l) / 2;\n        int val = matrix[mid / n][mid % n];\n        if (val == target) return true;\n        if (val < target) l = mid + 1;\n        else r = mid - 1;\n    }\n    return false;\n}',
      },
      {
        question: 'Koko Eating Bananas (LC 875) — minimum eating speed k so Koko finishes all piles within h hours.',
        answer:
          'Binary search on the ANSWER space: speeds 1..max(piles). Feasibility check(speed) = sum of ceil(pile/speed) <= h, which is monotonic (faster speed → fewer hours). Find the leftmost feasible speed. O(n log max). "Binary search on answer" is the pattern name.',
        answerHi:
          'Speed pe binary search karo — 1 se max(piles) tak. Check function: kya is speed se saare piles h hours mein khatam ho jaayenge? sum of ceil(pile/speed) <= h? Ye check MONOTONIC hai — speed badhi to hours ghatenge. Ab leftmost valid speed dhundo. Isko "binary search on answer" kehte hain.',
        explanation:
          'Pattern: when a quantity is monotonic in feasibility ("more is always at least as good"), binary search its range even with no array in sight. Same skeleton: Ship Packages (LC 1011), Split Array Largest Sum, Sqrt(x). Recognizing the pattern IS the interview.',
        explanationHi:
          'Pattern: agar feasibility monotonic hai (zyada = better), to array ki zaroorat nahi — range pe binary search maro. Ship Packages, Sqrt(x) sab isi ke bhai hain.',
        diagram:
          'piles = [3,6,7,11], h = 8\n\nspeed:  1   2   3   4   5   6  ... 11\nhours: 27  15  10   8   8   7       4\nfeasible(h≤8)?   N   N   N   Y   Y   Y\n                         ↑ leftmost YES → answer 4',
        memoryHook: 'If "more is always enough", binary search the "how much".',
        hint: 'As speed increases, do total hours increase or decrease — and why does that make search possible?',
        tags: 'dsa, binary-search, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int minEatingSpeed(int[] piles, int h) {\n    int lo = 1, hi = 0;\n    for (int p : piles) hi = Math.max(hi, p);\n    while (lo < hi) {\n        int mid = lo + (hi - lo) / 2;\n        long hours = 0;\n        for (int p : piles) hours += (p + mid - 1L) / mid; // ceil\n        if (hours <= h) hi = mid;      // feasible → try slower\n        else lo = mid + 1;             // too slow → speed up\n    }\n    return lo;\n}',
      },
      {
        question: 'Find Minimum in Rotated Sorted Array (LC 153) — sorted array rotated at unknown pivot; find the min in O(log n).',
        answer:
          'Compare nums[mid] with nums[right]: if nums[mid] > nums[right], the break (minimum) is in the RIGHT half → left = mid + 1; else the right half including mid is sorted, minimum is at mid or left → right = mid. Loop ends when left == right = minimum index. O(log n).',
        answerHi:
          'nums[mid] ko nums[right] se compare karo. Agar mid BADA hai right se — rotation ka break RIGHT half mein hai → left = mid + 1. Warna right half sorted hai, minimum mid ya uske left mein → right = mid. Jab left == right ho jaye, wahi minimum hai.',
        explanation:
          'Pattern: rotated array — figure out which half is sorted, and whether the answer could live there. Comparing with nums[right] (not left!) cleanly detects the break. LC 81 (duplicates) degrades to O(n) worst case because equal values hide the break.',
        explanationHi:
          'Pattern: kaunsa half sorted hai pehle pehchano. nums[right] se compare karna safe hai, nums[left] se nahi. Duplicates aate hi worst case O(n) ho jaata hai.',
        diagram:
          'nums = [4,5,6,7,0,1,2]\n\n 4  5  6  7  0  1  2\n L        M        R    7 > 2 → break right → L=M+1\n → converge to index 4 → min 0',
        memoryHook: 'mid vs right: mid bigger → break on right; mid smaller → keep mid.',
        hint: 'If nums[mid] > nums[right], can the minimum possibly be in the left half?',
        tags: 'dsa, binary-search, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int findMin(int[] nums) {\n    int l = 0, r = nums.length - 1;\n    while (l < r) {\n        int mid = l + (r - l) / 2;\n        if (nums[mid] > nums[r]) l = mid + 1; // break is to the right\n        else r = mid;                         // min is mid or left\n    }\n    return nums[l];\n}',
      },
      {
        question: 'Search in Rotated Sorted Array (LC 33) — find target in a rotated sorted array in O(log n).',
        answer:
          'At every mid, ONE half is guaranteed sorted. If nums[l] <= nums[mid], left half is sorted: if target lies within [nums[l], nums[mid]) search left, else right. Otherwise right half is sorted: if target lies within (nums[mid], nums[r]] search right, else left. O(log n).',
        answerHi:
          'Har mid pe ek half PAKKA sorted hota hai. Check karo: nums[l] <= nums[mid]? To LEFT half sorted hai — agar target us range mein hai to left jao warna right. Warna RIGHT half sorted hai — target nums[mid]..nums[r] range mein hai to right jao warna left.',
        explanation:
          'Pattern: rotated search = find the sorted half + range check. The <= in nums[l] <= nums[mid] matters (single-element half). Interview sequence: 153 (find min) → 33 (find target) → 81 (duplicates, worst O(n)).',
        explanationHi:
          'Pattern: sorted half identify karo, phir simple range check. Teeno problems ek saath prepare karo. <= sign ka dhyan rakho.',
        diagram:
          'nums = [4,5,6,7,0,1,2], target = 0\n\n 4  5  6  7  0  1  2\n L        M        R   left [4..7] sorted; 0 not in [4,7) → right\n\n 4  5  6  7  0  1  2\n              L  M  R   left [0..1] sorted; 0 in range → left\n → found index 4',
        memoryHook: 'One half is always your friend (sorted). Ask: is target inside my friend\'s range?',
        hint: 'Even after rotation, one of the two halves around mid is perfectly sorted — how do you identify it?',
        tags: 'dsa, binary-search, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int search(int[] nums, int target) {\n    int l = 0, r = nums.length - 1;\n    while (l <= r) {\n        int mid = l + (r - l) / 2;\n        if (nums[mid] == target) return mid;\n        if (nums[l] <= nums[mid]) {                 // left half sorted\n            if (nums[l] <= target && target < nums[mid]) r = mid - 1;\n            else l = mid + 1;\n        } else {                                    // right half sorted\n            if (nums[mid] < target && target <= nums[r]) l = mid + 1;\n            else r = mid - 1;\n        }\n    }\n    return -1;\n}',
      },
      {
        question: 'Time Based Key-Value Store (LC 981) — set(key, value, timestamp) strictly increasing; get(key, timestamp) returns the value with the largest timestamp <= t.',
        answer:
          'HashMap<String, List<Entry>> where entries are appended in increasing timestamp order. get() binary searches the list for the rightmost timestamp <= t (store candidate on every hit, move right). O(1) set, O(log n) get.',
        answerHi:
          'HashMap rakho: key → list of (timestamp, value) pairs. Timestamps hamesha badhte hue aate hain, to list already sorted hai. get() pe binary search karo — rightmost timestamp jo t se chhota ya barabar hai. Har valid mid pe answer update karte jao.',
        explanation:
          'Pattern: binary search on APPEND-ONLY sorted data. The "remember the last valid candidate" rightmost-search template appears everywhere. Java alternative: TreeMap.floorEntry(t) does it in one call.',
        explanationHi:
          'Pattern: sorted append-only data pe binary search. Java mein TreeMap.floorEntry() se ek line mein ho jaata hai.',
        diagram:
          'set: foo → [(1,"a"), (4,"b"), (9,"c")]\n\nget(foo, 7):\n  l=0 r=2: mid=1 → time 4 ≤ 7 → candidate "b", l=2\n           mid=2 → time 9 > 7 → r=1\n  end → answer "b"',
        memoryHook: 'History list is sorted by time; get = "give me the latest not-from-the-future".',
        hint: 'Timestamps arrive in increasing order — what does that guarantee about the list you are storing?',
        tags: 'dsa, binary-search, design',
        difficulty: 'MEDIUM',
        codeExample:
          'class TimeMap {\n    record Entry(int t, String v) {}\n    private final Map<String, List<Entry>> map = new HashMap<>();\n\n    public void set(String key, String value, int timestamp) {\n        map.computeIfAbsent(key, k -> new ArrayList<>()).add(new Entry(timestamp, value));\n    }\n\n    public String get(String key, int timestamp) {\n        List<Entry> list = map.get(key);\n        if (list == null) return "";\n        int l = 0, r = list.size() - 1;\n        String res = "";\n        while (l <= r) {\n            int mid = l + (r - l) / 2;\n            if (list.get(mid).t() <= timestamp) { res = list.get(mid).v(); l = mid + 1; }\n            else r = mid - 1;\n        }\n        return res;\n    }\n}',
      },
      {
        question: 'Median of Two Sorted Arrays (LC 4) — find the median in O(log(min(m,n))).',
        answer:
          'Binary search the PARTITION of the shorter array: cut both arrays into left/right halves of equal total size such that maxLeftA <= minRightB and maxLeftB <= minRightA. Violation guides the search. Median = boundary values. O(log min(m,n)).',
        answerHi:
          'Chhote array pe binary search karo — PARTITION dhundo. Dono arrays ko aise kaato ki left halves ka total = right halves ka total, aur condition: A ka left-max <= B ka right-min, B ka left-max <= A ka right-min. Condition tootegi to partition shift karo.',
        explanation:
          'Pattern: instead of searching VALUES, search a CUT POSITION — "how many elements belong to the left half". A candidate cut is verifiable in O(1) because both arrays are sorted. Same idea solves "kth element of two sorted arrays".',
        explanationHi:
          'Pattern: value nahi, CUT POSITION search karo. Valid partition O(1) mein check hota hai. Edges ke liye MIN/MAX_VALUE sentinels lagao.',
        diagram:
          'A = [1,3,8,9]  B = [2,4,7]\n\npartition:  A: [1,3] | [8,9]\n            B: [2]   | [4,7]\n\ncheck: maxLeftA=3 ≤ minRightB=4 ✓\n       maxLeftB=2 ≤ minRightA=8 ✓ → valid!\n\nmedian = (3+4)/2 = 3.5',
        memoryHook: 'Median = a cut where both sides have equal counts and no left value exceeds any right value.',
        hint: 'If you choose how many elements of A go left, is the cut position in B already determined?',
        tags: 'dsa, binary-search, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'public double findMedianSortedArrays(int[] a, int[] b) {\n    if (a.length > b.length) return findMedianSortedArrays(b, a); // a shorter\n    int m = a.length, n = b.length;\n    int lo = 0, hi = m, half = (m + n + 1) / 2;\n    while (lo <= hi) {\n        int i = lo + (hi - lo) / 2;   // cut in A\n        int j = half - i;             // cut in B (derived!)\n        int aL = (i == 0) ? Integer.MIN_VALUE : a[i - 1];\n        int aR = (i == m) ? Integer.MAX_VALUE : a[i];\n        int bL = (j == 0) ? Integer.MIN_VALUE : b[j - 1];\n        int bR = (j == n) ? Integer.MAX_VALUE : b[j];\n        if (aL <= bR && bL <= aR) {\n            if (((m + n) & 1) == 1) return Math.max(aL, bL);\n            return (Math.max(aL, bL) + Math.min(aR, bR)) / 2.0;\n        }\n        if (aL > bR) hi = i - 1; else lo = i + 1;\n    }\n    throw new IllegalArgumentException();\n}',
      },
      {
        question: 'Search in Rotated Sorted Array II (LC 81) — LC 33 but duplicates allowed. What is the worst-case complexity?',
        answer:
          'Same as LC 33 with one extra branch: when nums[l] == nums[mid] == nums[r], you cannot tell which half is sorted — shrink both ends (l++, r--) and continue. Correctness preserved; worst case degrades to O(n) (all elements equal). Average still ~O(log n).',
        answerHi:
          'LC 33 jaisa hi, bas ek extra case: nums[l] == nums[mid] == nums[r] — ab pata nahi kaunsa half sorted hai. Solution: dono ends shrink karo (l++, r--) aur aage badho. Worst case O(n) ho jaata hai (sab equal values). Average ~O(log n).',
        explanation:
          'Pattern: handle the ambiguous-equal case by shrinking the search space linearly. Knowing WHY worst case O(n) is unfixable (equal values carry no information) is the interview point.',
        explanationHi:
          'Pattern: equal values ambiguity — edges shrink karo. Worst case O(n) hai aur woh FIX nahi ho sakta — yeh jaanna hi interview ka point hai.',
        diagram:
          'nums = [1,1,1,1,2,1,1]\n\n 1  1  1  1  2  1  1\n L        M        R\n nums[L]==nums[M]==nums[R] → which half sorted? UNKNOWN\n → L++, R-- and retry',
        memoryHook: 'Equals everywhere = no information = binary search loses its superpower.',
        hint: 'When left, mid and right are all equal, what have you learned about either half?',
        tags: 'dsa, binary-search',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean search(int[] nums, int target) {\n    int l = 0, r = nums.length - 1;\n    while (l <= r) {\n        int mid = l + (r - l) / 2;\n        if (nums[mid] == target) return true;\n        if (nums[l] == nums[mid] && nums[mid] == nums[r]) { l++; r--; continue; }\n        if (nums[l] <= nums[mid]) {\n            if (nums[l] <= target && target < nums[mid]) r = mid - 1; else l = mid + 1;\n        } else {\n            if (nums[mid] < target && target <= nums[r]) l = mid + 1; else r = mid - 1;\n        }\n    }\n    return false;\n}',
      },
    ],
  },
  {
    name: '16. DSA: Linked List',
    description: 'NeetCode 150 — Linked List: reversal, fast/slow pointers, in-place merging, dummy head technique.',
    color: 'emerald',
    icon: 'cpu',
    order: 16,
    questions: [
      {
        question: 'Reverse Linked List (LC 206) — reverse a singly linked list iteratively (and know the recursive version).',
        answer:
          'Three pointers: prev (starts null), curr, nextTemp. Save next, point curr.next back to prev, slide prev and curr forward. When curr hits null, prev is the new head. O(n) time, O(1) space. Recursive version is O(n) stack — mention it, prefer iterative.',
        answerHi:
          'Teen pointers: prev (null se shuru), curr, aur nextTemp. Pehle next bacha lo, phir curr.next ko prev ki taraf palto, phir prev aur curr ek aage. Jab curr null ho jaye, prev hi naya head hai. O(n) time, O(1) space.',
        explanation:
          'Pattern: THE fundamental list surgery. Reused in Reverse II, Palindrome List (reverse second half), Reorder List, Reverse K-Group. Interview must: dry-run on paper with 3 nodes — pointer crossing is where bugs happen.',
        explanationHi:
          'Pattern: sabse basic list surgery. Reverse II, Palindrome, Reorder — sab isi pe bane hain. 3 nodes ke saath dry-run karo.',
        diagram:
          'null    1 → 2 → 3 → null\nprev   curr\n\nstep: next=2; 1.next=null; prev=1; curr=2\nnull ← 1    2 → 3\n      prev curr\n\nfinal: null ← 1 ← 2 ← 3   prev=3 = new head',
        memoryHook: 'Save next, flip the arrow, advance both. Prev ends up as head.',
        hint: 'Before flipping curr.next, which pointer must you save so you do not lose the rest?',
        tags: 'dsa, linked-list, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public ListNode reverseList(ListNode head) {\n    ListNode prev = null, curr = head;\n    while (curr != null) {\n        ListNode next = curr.next; // save\n        curr.next = prev;          // flip\n        prev = curr;               // advance\n        curr = next;\n    }\n    return prev;\n}',
      },
      {
        question: 'Merge Two Sorted Lists (LC 21) — merge two sorted linked lists into one sorted list.',
        answer:
          'Dummy head + tail pointer: compare the two heads, append the smaller to tail, advance that list. When one list ends, attach the remainder. Return dummy.next. O(n+m) time, O(1) space.',
        answerHi:
          'Dummy node banao aur tail pointer rakho. Dono lists ke heads compare karo, chhota wala tail se jodo aur usi list ko aage badhao. Ek list khatam hone pe baaki list seedha laga do. Dummy.next return karo.',
        explanation:
          'Pattern: dummy head technique — the single most useful linked-list trick (Merge K Lists, Remove Duplicates, Partition List). Why dummy: appending to an empty list otherwise needs "if head == null" checks everywhere.',
        explanationHi:
          'Pattern: dummy head — linked list ka sabse useful trick. Warna har append pe null check karna padta.',
        diagram:
          'L1: 1 → 2 → 4\nL2: 1 → 3 → 4\n\ncompare heads, append smaller:\ndummy → 1 → 1 → 2 → 3 → 4 → 4',
        memoryHook: 'Dummy head absorbs the first-append pain; tail always points at the last placed node.',
        hint: 'How do you avoid a special case for the very first node you attach?',
        tags: 'dsa, linked-list, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public ListNode mergeTwoLists(ListNode a, ListNode b) {\n    ListNode dummy = new ListNode();\n    ListNode tail = dummy;\n    while (a != null && b != null) {\n        if (a.val <= b.val) { tail.next = a; a = a.next; }\n        else                 { tail.next = b; b = b.next; }\n        tail = tail.next;\n    }\n    tail.next = (a != null) ? a : b;\n    return dummy.next;\n}',
      },
      {
        question: 'Reorder List (LC 143) — reorder L0→Ln→L1→Ln-1→L2→Ln-2... in place.',
        answer:
          'Three-step combo: (1) fast/slow pointers find the middle; (2) reverse the second half; (3) interleave the two halves node by node. O(n) time, O(1) space. This problem is a test of whether you can chain three learned techniques.',
        answerHi:
          'Teen steps ka combo: (1) fast/slow pointers se MIDDLE dhundo, (2) second half ko REVERSE karo, (3) dono halves ko ek-ek karke INTERLEAVE karo. O(n) time, O(1) space.',
        explanation:
          'Pattern: composition — middle + reverse + merge is the "linked list toolkit" exam. Same three pieces solve Palindrome Linked List (compare halves instead of interleaving).',
        explanationHi:
          'Pattern: teen techniques ka combo. Palindrome List bhi same pieces use karti hai.',
        diagram:
          '1 → 2 → 3 → 4 → 5\n\n(1) middle: slow=3\n(2) reverse second half: 1→2→3   5→4\n(3) interleave: 1 → 5 → 2 → 4 → 3',
        memoryHook: 'Split at middle, flip the tail, zip the two halves like a zipper.',
        hint: 'If you could reverse the back half, what two lists would you then be weaving together?',
        tags: 'dsa, linked-list',
        difficulty: 'MEDIUM',
        codeExample:
          'public void reorderList(ListNode head) {\n    // 1. find middle\n    ListNode slow = head, fast = head.next;\n    while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }\n    // 2. reverse second half\n    ListNode second = slow.next;\n    slow.next = null;\n    ListNode prev = null;\n    while (second != null) {\n        ListNode nx = second.next;\n        second.next = prev;\n        prev = second;\n        second = nx;\n    }\n    // 3. interleave\n    ListNode first = head;\n    while (prev != null) {\n        ListNode f1 = first.next, s1 = prev.next;\n        first.next = prev;\n        prev.next = f1;\n        first = f1;\n        prev = s1;\n    }\n}',
      },
      {
        question: 'Remove Nth Node From End (LC 19) — remove the nth node from the end in one pass.',
        answer:
          'Two pointers with a GAP of n: advance fast n steps first, then move both until fast.next is null. Slow now sits just BEFORE the target — slow.next = slow.next.next. Dummy head handles removing the actual head. O(n), one pass.',
        answerHi:
          'Do pointers jinke beech GAP = n: pehle fast ko n steps aage badhao, phir dono saath badhao jab tak fast.next null na ho. Ab slow target se EK PEHLE hai — slow.next = slow.next.next. Head wale case ke liye dummy node. Ek hi pass.',
        explanation:
          'Pattern: fixed-gap two pointers — the list version of "maintain distance". Gap of n makes slow stop n+1 from the end (before the victim). Brute force (count length, second pass) works but interviewers ask for one pass.',
        explanationHi:
          'Pattern: fixed-gap pointers. Gap n rakhne se slow victim se ek pehle rukta hai. Dummy node zaroori hai kyunki victim head ho sakta hai.',
        diagram:
          'list = 1→2→3→4→5, n = 2\n\nfast +2 steps, then both move:\n  slow at 3 when fast at 5 → slow is right before node 4\n  3.next = 5  →  1→2→3→5',
        memoryHook: 'Fast runs ahead by n; when fast hits the end, slow is right behind the victim.',
        hint: 'If fast is exactly n nodes ahead of slow, where is slow when fast reaches the last node?',
        tags: 'dsa, linked-list, two-pointers',
        difficulty: 'MEDIUM',
        codeExample:
          'public ListNode removeNthFromEnd(ListNode head, int n) {\n    ListNode dummy = new ListNode(0, head);\n    ListNode fast = dummy, slow = dummy;\n    for (int i = 0; i < n; i++) fast = fast.next;\n    while (fast.next != null) { fast = fast.next; slow = slow.next; }\n    slow.next = slow.next.next;\n    return dummy.next;\n}',
      },
      {
        question: 'Copy List with Random Pointer (LC 138) — deep-copy a list where each node also has a random pointer to any node.',
        answer:
          'Interleave trick, O(1) extra space: (1) clone each node and place it right after the original (A→A2→B→B2...); (2) set clones randoms: clone.random = orig.random.next; (3) unweave into two lists. O(n). HashMap version (orig→clone) is simpler, O(n) space — know both.',
        answerHi:
          'Interleave trick, O(1) space: (1) har node ka clone banao aur ORIGINAL ke turant baad lagao (A→A2→B→B2...), (2) clones ke random set karo: clone.random = orig.random.next, (3) dono lists ko alag kar do (unweave). HashMap wala version simple hai par O(n) space leta hai — dono yaad rakho.',
        explanation:
          'Pattern: clone-in-place mapping — the list itself becomes the HashMap. Step 2 insight: the clone of node X is always X.next after interleaving, so orig.random.next IS the clone of orig.random.',
        explanationHi:
          'Pattern: list khud HashMap ban jaata hai. Insight: interleave ke baad kisi node ka clone uske turant baad hota hai.',
        diagram:
          'original+clones:  A → A2 → B → B2 → C → C2\n\nrandom fix:  A.random = C  →  A2.random = C.next = C2\n\nunweave:  A → B → C    and    A2 → B2 → C2',
        memoryHook: 'Clone behind each original; random\'s clone is random.next; then unzip.',
        hint: 'After inserting each clone right after its original, where does the clone of any random target live?',
        tags: 'dsa, linked-list',
        difficulty: 'MEDIUM',
        codeExample:
          'public Node copyRandomList(Node head) {\n    if (head == null) return null;\n    for (Node cur = head; cur != null; ) {      // 1. interleave\n        Node clone = new Node(cur.val);\n        clone.next = cur.next;\n        cur.next = clone;\n        cur = clone.next;\n    }\n    for (Node cur = head; cur != null; cur = cur.next.next) // 2. randoms\n        if (cur.random != null) cur.next.random = cur.random.next;\n    Node dummy = new Node(0), tail = dummy;    // 3. unweave\n    for (Node cur = head; cur != null; ) {\n        tail.next = cur.next;\n        tail = tail.next;\n        cur.next = cur.next.next;\n        cur = cur.next;\n    }\n    return dummy.next;\n}',
      },
      {
        question: 'Add Two Numbers (LC 2) — numbers stored in reverse order as lists; return their sum as a list.',
        answer:
          'Elementary-school addition with carry: walk both lists, sum = a + b + carry, digit = sum % 10, carry = sum / 10. Append to dummy-headed result. Continue while either list or carry remains. O(max(m,n)).',
        answerHi:
          'School waala addition with carry: dono lists saath chalo, sum = a + b + carry. digit = sum % 10, naya carry = sum / 10. Digit result list mein lagate jao. Jab tak list ya carry baaki hai, chalte raho.',
        explanation:
          'Pattern: digit-by-digit simulation with carry — same for Plus One, Add Strings, Multiply Strings. Reverse storage is a GIFT (least significant digit first). Trap: final carry creates one more node.',
        explanationHi:
          'Pattern: carry ke saath digit-by-digit simulation. Reverse storage fayda hai. Last carry ka node mat bhoolna.',
        diagram:
          '(2→4→3) + (5→6→4)  =  342 + 465 = 807\n\n  2 → 4 → 3\n+ 5 → 6 → 4\n───────────\n  7 → 0 → 8     (carry: 0 → 1 → 0)',
        memoryHook: 'Add digits plus carry, keep the carry marching right.',
        hint: 'What single extra bit must survive from one column to the next?',
        tags: 'dsa, linked-list, math',
        difficulty: 'MEDIUM',
        codeExample:
          'public ListNode addTwoNumbers(ListNode a, ListNode b) {\n    ListNode dummy = new ListNode(), tail = dummy;\n    int carry = 0;\n    while (a != null || b != null || carry > 0) {\n        int sum = carry + (a != null ? a.val : 0) + (b != null ? b.val : 0);\n        carry = sum / 10;\n        tail.next = new ListNode(sum % 10);\n        tail = tail.next;\n        if (a != null) a = a.next;\n        if (b != null) b = b.next;\n    }\n    return dummy.next;\n}',
      },
      {
        question: 'Linked List Cycle (LC 141) — does the list contain a cycle? (plus LC 142: find where it starts)',
        answer:
          'Floyd\'s tortoise and hare: slow moves 1 step, fast moves 2. Cycle → they meet inside it; fast reaches null → no cycle. O(n), O(1). LC 142 extension: after meeting, reset one pointer to head and walk both 1 step — the meeting point is the cycle entrance.',
        answerHi:
          'Floyd ka tortoise aur hare: slow 1 step, fast 2 steps. Cycle hai to dono cycle ke andar milenge. Fast null pe pahuncha — cycle nahi. LC 142 follow-up: meet hone ke baad ek pointer head pe reset karo, dono 1-1 step chalao — jahan milenge wahi cycle ka ENTRY hai.',
        explanation:
          'Pattern: fast/slow pointers — O(1)-space cycle detection. Why meeting is guaranteed: each step the gap (mod cycle length) shrinks by 1. The phase-2 proof (entrance = head + k steps) is a classic whiteboard exercise.',
        explanationHi:
          'Pattern: fast/slow pointers. Meeting pakki hai kyunki gap har step pe 1 ghat-ta hai. Phase 2 ka proof classic whiteboard exercise hai.',
        diagram:
          '1 → 2 → 3 → 4 → 5\n        ↑__________|\n\nslow: 1 2 3 4 5 3 4\nfast: 1 3 5 4 3 5 4  → MEET\n\nphase2: one back to head, both +1 → meet at node 3 (entrance)',
        memoryHook: 'Two runners on a circular track collide; reset one to the start and they meet at the track entrance.',
        hint: 'If both run on a loop, what happens to their distance each tick?',
        tags: 'dsa, linked-list, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public boolean hasCycle(ListNode head) {\n    ListNode slow = head, fast = head;\n    while (fast != null && fast.next != null) {\n        slow = slow.next;\n        fast = fast.next.next;\n        if (slow == fast) return true;\n    }\n    return false;\n}',
      },
      {
        question: 'Find the Duplicate Number (LC 287) — n+1 numbers in range [1,n], one duplicate; find it without modifying the array, O(1) space.',
        answer:
          'Treat values as next-pointers: i → nums[i]. A duplicate value means two indices point to the same node — a cycle. Floyd: phase 1 fast/slow meets inside the cycle; phase 2 reset one to 0, walk both 1 step — they meet at the duplicate (cycle entrance). O(n), O(1) space.',
        answerHi:
          'Values ko pointers samjho: i → nums[i]. Duplicate matlab do indices same node pe point karte hain — yehi CYCLE hai! Floyd: phase 1 mein fast/slow milte hain, phase 2 mein ek pointer 0 pe reset karo, dono 1-1 step — jahan milenge wahi duplicate hai.',
        explanation:
          'Pattern: LINKED LIST ON AN ARRAY — the most mind-bending trick in the 150. Constraints (no modify, O(1) space) block sorting/HashSet. Binary search on value range (count <= mid) also works — mention it as the alternative.',
        explanationHi:
          'Pattern: array ko linked list banana — 150 ka sabse mind-bending trick. Alternative: value range pe binary search (count elements <= mid).',
        diagram:
          'nums = [1,3,4,2,2]\n\n 0 → 1 → 3 → 2 → 4\n             ↑____|\n\ncycle entrance = 2 = duplicate',
        memoryHook: 'Duplicate value = two roads into one node = cycle entrance. Floyd finds it.',
        hint: 'If you interpret nums[i] as "the next index", what does a repeated value create?',
        tags: 'dsa, linked-list, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int findDuplicate(int[] nums) {\n    int slow = nums[0], fast = nums[nums[0]];\n    while (slow != fast) { slow = nums[slow]; fast = nums[nums[fast]]; }\n    slow = 0;\n    while (slow != fast) { slow = nums[slow]; fast = nums[fast]; }\n    return slow;\n}',
      },
      {
        question: 'LRU Cache (LC 146) — design a cache with O(1) get and put that evicts the least recently used item at capacity.',
        answer:
          'HashMap + doubly linked list: map gives O(1) node lookup; the DLL maintains usage order (head = most recent). get: move node to head. put: insert/update at head; on overflow remove tail and its map entry. All O(1). Java shortcut: LinkedHashMap with accessOrder + removeEldestEntry.',
        answerHi:
          'HashMap + doubly linked list ka combo: map se node O(1) mein milega, DLL usage order maintain karega (head = recent, tail = least). get: node ko head pe le jao. put: head pe daalo; capacity cross hui to TAIL hatao aur map se bhi. Java shortcut: LinkedHashMap accessOrder=true.',
        explanation:
          'Pattern: HashMap + DLL = fast lookup + fast reordering — neither alone suffices. WHY doubly linked: O(1) removal needs prev pointers. Top-5 design question; template for LFU and real caches. Justify each O(1) in the interview.',
        explanationHi:
          'Pattern: HashMap + DLL ka jugalbandi. Doubly linked zaroori hai kyunki O(1) removal ke liye prev pointer chahiye. Top-5 design questions mein LRU aata hai.',
        diagram:
          'capacity 2:  put(1,1) put(2,2) get(1) put(3,3)\n\nafter put(2):  head ⇄ 2 ⇄ 1 ⇄ tail\nget(1):        head ⇄ 1 ⇄ 2 ⇄ tail   (1 touched → front)\nput(3,3):      head ⇄ 3 ⇄ 1 ⇄ tail   (2 evicted — LRU at tail)',
        memoryHook: 'Map finds it in O(1), list remembers who is stale. Touch = move to head.',
        hint: 'Which structure gives O(1) lookup, and which gives O(1) reorder — and how do they cooperate?',
        tags: 'dsa, linked-list, design, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'class LRUCache {\n    class Node { int k, v; Node prev, next; }\n    private final int cap;\n    private final Map<Integer, Node> map = new HashMap<>();\n    private final Node head = new Node(), tail = new Node();\n\n    public LRUCache(int capacity) {\n        cap = capacity;\n        head.next = tail; tail.prev = head;\n    }\n\n    public int get(int key) {\n        Node n = map.get(key);\n        if (n == null) return -1;\n        remove(n); addFront(n);\n        return n.v;\n    }\n\n    public void put(int key, int value) {\n        Node n = map.get(key);\n        if (n != null) { n.v = value; remove(n); addFront(n); return; }\n        if (map.size() == cap) { Node lru = tail.prev; remove(lru); map.remove(lru.k); }\n        Node nn = new Node(); nn.k = key; nn.v = value;\n        addFront(nn); map.put(key, nn);\n    }\n\n    private void remove(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }\n    private void addFront(Node n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }\n}',
      },
      {
        question: 'Merge K Sorted Lists (LC 23) — merge k sorted linked lists into one.',
        answer:
          'Min-heap of list heads ordered by value: pop the smallest, append to result, push its next node if any. Heap size ≤ k → O(n log k). Alternative: pairwise divide-and-conquer merging (same complexity); sequential merging is O(nk) — too slow.',
        answerHi:
          'Min-heap banao jisme har list ka CURRENT head ho. Sabse chhota pop karo, result mein lagao, uska next push karo. Heap size kabhi k se zyada nahi → O(n log k). Pairwise merge bhi O(n log k) hai; ek-ek karke merge O(nk) — slow.',
        explanation:
          'Pattern: k-way merge with a heap — the standard for merging k sorted sources (external sort, log streaming, search k-way). Divide-and-conquer version reuses mergeTwoLists — easier to write from memory.',
        explanationHi:
          'Pattern: k-way merge with heap. Divide-and-conquer version mergeTwoLists reuse karta hai, likhne mein easy hai.',
        diagram:
          'lists: 1→4→5   1→3→4   2→6\n\nheap starts: [1, 1, 2]\npop 1 → push 4 → heap [1,2,4]\npop 1 → push 3 → heap [2,4,3]\npop 2 → push 6 → heap [4,3,6] ...\n\nresult: 1→1→2→3→4→4→5→6',
        memoryHook: 'A heap of "who has the smallest next value" — always feed from the winner.',
        hint: 'If you only compare the current fronts of k lists, how many candidates are in play at once?',
        tags: 'dsa, linked-list, heap, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'public ListNode mergeKLists(ListNode[] lists) {\n    PriorityQueue<ListNode> heap = new PriorityQueue<>((x, y) -> x.val - y.val);\n    for (ListNode l : lists) if (l != null) heap.offer(l);\n\n    ListNode dummy = new ListNode(), tail = dummy;\n    while (!heap.isEmpty()) {\n        ListNode n = heap.poll();\n        tail.next = n;\n        tail = tail.next;\n        if (n.next != null) heap.offer(n.next);\n    }\n    return dummy.next;\n}',
      },
      {
        question: 'Reverse Nodes in K-Group (LC 25) — reverse every group of k nodes; a final partial group stays as-is.',
        answer:
          'Iterate with a group head: count k nodes ahead; fewer than k → stop. Reverse that segment with the standard 3-pointer loop, then reconnect: prevGroupTail.next = newSegmentHead; remember newSegmentTail for the next iteration. O(n), O(1) space. Dummy head anchors the first connection.',
        answerHi:
          'Group by group: pehle k nodes available hain ya nahi check karo — nahi to ruk jao. Hain to segment ko 3-pointer loop se REVERSE karo. Phir wiring: pichle group ke tail ka next = naya segment head, naya tail agle group ke liye yaad rakho. Dummy head pehli wiring sambhale.',
        explanation:
          'Pattern: segmented reversal — hardest reversal variant because of FOUR-way reconnection (prevGroup tail, segment head, segment tail, nextGroup head). Draw pointers before coding — bugs are wiring, not reversal.',
        explanationHi:
          'Pattern: segmented reversal — 4 jagah wiring hoti hai. Code likhne se pehle pointers DRAW karo — bugs wiring mein hote hain.',
        diagram:
          'k=2:  1→2→3→4→5\n\n  [1→2] → [3→4] → 5\n   rev: 2→1   4→3\n\n  dummy → 2 → 1 → 4 → 3 → 5\n          (last group size 1 < 2 → untouched)',
        memoryHook: 'Check k, reverse k, stitch prev-tail to new-head, carry new-tail forward.',
        hint: 'After reversing a group, which TWO nodes must you reconnect to the outside world?',
        tags: 'dsa, linked-list',
        difficulty: 'HARD',
        codeExample:
          'public ListNode reverseKGroup(ListNode head, int k) {\n    ListNode dummy = new ListNode(0, head);\n    ListNode groupPrev = dummy;\n\n    while (true) {\n        ListNode kth = groupPrev;\n        for (int i = 0; i < k && kth != null; i++) kth = kth.next;\n        if (kth == null) break;             // fewer than k left\n\n        ListNode prev = kth.next, curr = groupPrev.next;\n        while (prev != kth) {               // reverse the group\n            ListNode nx = curr.next;\n            curr.next = prev;\n            prev = curr;\n            curr = nx;\n        }\n        ListNode newTail = groupPrev.next;  // was group head\n        groupPrev.next = kth;               // new group head\n        groupPrev = newTail;\n    }\n    return dummy.next;\n}',
      },
    ],
  },
]
