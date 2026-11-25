import type { SeedTopic } from './types'

export const dsa5: SeedTopic[] = [
  {
    name: '19. DSA: Heap / Priority Queue',
    description: 'NeetCode 150 — Heaps: top-k, streaming median, scheduling with priorities, custom comparators.',
    color: 'rose',
    icon: 'beaker',
    order: 19,
    questions: [
      {
        question: 'Kth Largest Element in a Stream (LC 703) — design add() returning the kth largest seen so far.',
        answer:
          'Maintain a MIN-heap of exactly k elements — the heap root is the kth largest. add(): offer the value; if size > k, poll (evict the smallest); return heap.peek(). O(log k) per add. Min-heap (not max) because the kth largest is the SMALLEST of the top-k group.',
        answerHi:
          'MIN-heap of exactly k elements rakho — heap ka ROOT hi kth largest hai. add(): value daalo; size k se badh gaya to sabse chhota (root) nikaal do; peek() return karo. O(log k). Min-heap hi use hota hai kyunki kth largest = top-k group ka SABSE CHHOTA.',
        explanation:
          'Pattern: size-k min-heap for streaming top-k. The paradox that confused everyone at first: kth LARGEST uses a MIN-heap. The heap holds the "VIP club" of k largest values; the bouncer (root) is the weakest member — everyone below him is irrelevant.',
        explanationHi:
          'Pattern: size-k min-heap. Pehli baar mein sab confuse hote hain: LARGEST ke liye MIN-heap? Haan — heap mein "top-k club" hai, root us club ka sabse kamzor member hai.',
        diagram:
          'k=3, stream: 4 5 8 2\n\nadd 4: heap [4]          (building)\nadd 5: heap [4,5]\nadd 8: heap [4,5,8]       size 3 = k → return 4 (kth largest)\nadd 2: heap [2,5,8]→ evict 2 → [4,5,8]... wait: offer 2, size 4 → poll 2 → [4,5,8] → return 4\nadd 10: [4,5,8,10] → evict 4 → [5,8,10] → return 5',
        memoryHook: 'Keep a bouncer list of size k; the bouncer (min) tells you the kth largest.',
        hint: 'Of the k largest elements, which one do you need constant access to?',
        tags: 'dsa, heap',
        difficulty: 'EASY',
        codeExample:
          'class KthLargest {\n    private final PriorityQueue<Integer> heap = new PriorityQueue<>(); // min-heap\n    private final int k;\n\n    public KthLargest(int k, int[] nums) {\n        this.k = k;\n        for (int n : nums) add(n);\n    }\n\n    public int add(int val) {\n        heap.offer(val);\n        if (heap.size() > k) heap.poll(); // evict smallest\n        return heap.peek();               // kth largest\n    }\n}',
      },
      {
        question: 'Last Stone Weight (LC 1046) — repeatedly smash the two heaviest stones; return the last weight (or 0).',
        answer:
          'Max-heap simulation: PriorityQueue with reversed comparator. Poll the two largest; if unequal, push the difference back. Repeat until ≤ 1 stone. O(n log n). Straightforward heap warm-up — the point is knowing Java has no built-in max-heap: reverse the comparator.',
        answerHi:
          'Max-heap simulation: PriorityQueue reversed comparator ke saath. Do sabse bade stones poll karo; unequal hain to difference wapas push karo. Ek ya zero stone bachne tak repeat. O(n log n). Java mein max-heap built-in NAHI hota — comparator reverse karna padta hai.',
        explanation:
          'Pattern: heap as "always give me the current extreme" — simulation problems where the next action depends on the current max/min. Java detail: (a, b) -> b - a gives max-heap; Integer.compare(b, a) avoids overflow.',
        explanationHi:
          'Pattern: "abhi ka extreme do" — jahan next action current max/min pe depend karta hai. Java: (a,b) -> b - a se max-heap milta hai.',
        diagram:
          'stones = [2,7,4,1,8,1]\n\nheap: 8 7 4 2 1 1\nsmash 8,7 → 1 left  → heap: 4 2 1 1 1\nsmash 4,2 → 2 left  → heap: 2 1 1 1\nsmash 2,1 → 1 left  → heap: 1 1 1\nsmash 1,1 → 0       → heap: 1\nanswer 1',
        memoryHook: 'Biggest two fight, survivor rejoins the arena — heap referees every round.',
        hint: 'Which structure lets you remove the two largest, then re-insert the survivor, efficiently?',
        tags: 'dsa, heap',
        difficulty: 'EASY',
        codeExample:
          'public int lastStoneWeight(int[] stones) {\n    PriorityQueue<Integer> heap =\n        new PriorityQueue<>((a, b) -> b - a); // max-heap\n    for (int s : stones) heap.offer(s);\n\n    while (heap.size() > 1) {\n        int y = heap.poll(), x = heap.poll(); // two heaviest\n        if (y != x) heap.offer(y - x);\n    }\n    return heap.isEmpty() ? 0 : heap.peek();\n}',
      },
      {
        question: 'K Closest Points to Origin (LC 973) — return the k points nearest to (0,0).',
        answer:
          'Max-heap of size k keyed on distance² (avoid sqrt): offer each point; when size > k, poll the FARTHEST. Heap ends with the k closest; root is the worst of them. O(n log k). Squared distance preserves order (monotonic) and stays integer-exact.',
        answerHi:
          'MAX-heap of size k, key = distance² (sqrt ki zaroorat nahi): har point offer karo; size > k hua to SABSE DOOR wala poll karo. End mein heap mein k closest points honge. O(n log k). Squared distance order same rakhta hai aur integer-exact hai.',
        explanation:
          'Pattern: streaming top-k with a custom comparator — same skeleton as Kth Largest, different key. Trap: instinct says min-heap of distances (then you must add all n and poll k — O(n log n) plus O(n) memory). The size-k max-heap keeps only k items in memory.',
        explanationHi:
          'Pattern: streaming top-k custom comparator ke saath. Trap: min-heap lene pe poora data heap mein jaata hai — size-k max-heap memory-friendly hai.',
        diagram:
          'points: [[1,3],[-2,2],[5,8],[0,1]], k=2\nd²:       10        8        89      1\n\nmax-heap (keep 2):\n add(10) → [10]\n add(8)  → [10,8]\n add(89) → evict 89 → [10,8]\n add(1)  → evict 10 → [8,1]\nanswer: [[-2,2],[0,1]]',
        memoryHook: 'Chase away the farthest — whoever survives is close enough.',
        hint: 'To keep the k closest, which element must be fastest to evict?',
        tags: 'dsa, heap, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int[][] kClosest(int[][] points, int k) {\n    // max-heap on squared distance, capped at k\n    PriorityQueue<int[]> heap =\n        new PriorityQueue<>((a, b) -> (b[0]*b[0] + b[1]*b[1]) - (a[0]*a[0] + a[1]*a[1]));\n    for (int[] p : points) {\n        heap.offer(p);\n        if (heap.size() > k) heap.poll(); // evict farthest\n    }\n    return heap.toArray(new int[0][]);\n}',
      },
      {
        question: 'Kth Largest Element in an Array (LC 215) — find the kth largest element (not a stream).',
        answer:
          'Three approaches to present: (1) size-k min-heap streaming over the array — O(n log k), O(k) space; (2) sort — O(n log n), simplest; (3) Quickselect — average O(n), worst O(n^2), in-place. In interviews, present heap first, then mention quickselect as the average-O(n) upgrade.',
        answerHi:
          'Teen approaches batane layak: (1) size-k MIN-heap — O(n log k), O(k) space; (2) sort — O(n log n), sabse simple; (3) Quickselect — average O(n), worst O(n^2), in-place. Interview mein pehle heap batao, phir quickselect ka naam lo upgrade ke roop mein.',
        explanation:
          'Pattern: top-k toolbox. Heap = when k is small or data streams; quickselect = one-shot average O(n) (partition like quicksort but recurse into ONE side). Median-of-medians guarantees O(n) worst case — theory bonus points.',
        explanationHi:
          'Pattern: top-k toolbox. Heap = chhota k ya streaming data; quickselect = one-shot average O(n). Median-of-medians ka naam le lo bonus points ke liye.',
        diagram:
          'nums = [3,2,1,5,6,4], k = 2\n\nmin-heap size 2: [3] → [2,3] → evict 1... [2,3] → [3,5] → [5,6] → answer peek 5\n\nsorted view: 6 5 4 3 2 1 → 2nd largest = 5 ✓',
        memoryHook: 'Heap for streams, sort for simplicity, quickselect for average O(n).',
        hint: 'If you keep only k elements in a min-heap, what does the root represent after processing everything?',
        tags: 'dsa, heap, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int findKthLargest(int[] nums, int k) {\n    PriorityQueue<Integer> heap = new PriorityQueue<>(); // min-heap\n    for (int n : nums) {\n        heap.offer(n);\n        if (heap.size() > k) heap.poll();\n    }\n    return heap.peek();\n}',
      },
      {
        question: 'Task Scheduler (LC 621) — minimum time to finish tasks given a cooldown n between identical tasks (idle slots allowed).',
        answer:
          'Formula from the most frequent task: let maxFreq be the highest count and maxCount the number of tasks with that count. Answer = max(tasks.length, (maxFreq - 1) * (n + 1) + maxCount). The (maxFreq-1) blocks of size (n+1) each hold one instance of the top task plus fillers; the last partial block holds all maxCount ties. Simulation with a max-heap also works but the formula is the interview answer.',
        answerHi:
          'Sabse frequent task se formula banta hai: maxFreq = highest count, maxCount = us count wale tasks ki sankhya. Answer = max(totalTasks, (maxFreq-1) * (n+1) + maxCount). Soch: (maxFreq-1) blocks of size (n+1), har block mein top task + fillers, last block mein maxCount tasks. Heap simulation bhi hota hai par formula hi asli answer hai.',
        explanation:
          'Pattern: math over simulation — the idle count is dictated ENTIRELY by the most frequent task; everything else fills gaps. Being able to derive the formula on a whiteboard (draw the grid) is the point. Trap: the max() with total tasks when there are enough distinct tasks to avoid idling.',
        explanationHi:
          'Pattern: math over simulation — idle sirf sabse frequent task ki wajah se aata hai, baaki sab gaps fill karte hain. Whiteboard pe grid draw karke formula derive karna seekho.',
        diagram:
          'tasks = A A A B B B, n = 2\n\nA B _   A B _   A B\n↑ cooldown n=2 → blocks of size 3\n\nmaxFreq=3, maxCount=2\n= max(6, (3-1)*(2+1) + 2) = max(6, 8) = 8\nA B idle A B idle A B → 8 slots',
        memoryHook: 'The busiest task builds the skeleton; everyone else just fills the holes.',
        hint: 'If the most frequent task runs f times, what is the minimum number of time slots it forces?',
        tags: 'dsa, heap, greedy',
        difficulty: 'MEDIUM',
        codeExample:
          'public int leastInterval(char[] tasks, int n) {\n    int[] freq = new int[26];\n    for (char t : tasks) freq[t - \'A\']++;\n    int maxFreq = 0, maxCount = 0;\n    for (int f : freq) {\n        if (f > maxFreq) { maxFreq = f; maxCount = 1; }\n        else if (f == maxFreq) maxCount++;\n    }\n    return Math.max(tasks.length, (maxFreq - 1) * (n + 1) + maxCount);\n}',
      },
      {
        question: 'Design Twitter (LC 355) — postTweet, getNewsFeed (10 most recent from self + followees), follow, unfollow.',
        answer:
          ' userId → set of followees + userId → list of tweets (with global timestamp counter). getNewsFeed: gather each followee\'s (and own) tweet list — treat each user list as a sorted stream (newest first) — k-way merge with a heap of (timestamp, tweetId, user, index). Heap of size 10 → feed in O(F log F) roughly. Lists append monotonically, so no per-user sorting is ever needed.',
        answerHi:
          'Do maps rakho: userId → followees ka set, userId → tweets ki list (global timestamp counter ke saath). getNewsFeed: apni + har followee ki list uthao (har list newest-first hai, sorted already) — k-way merge karo heap se, size 10. Har user ki list mein append hota hai, sort kabhi nahi karna padta.',
        explanation:
          'Pattern: classic OOD + merged sorted streams (the k-way merge from Merge K Lists resurfaces). Interview focus: which structure for follows (Set — dedup, O(1) remove), and merging WITHOUT flattening (heap pulls the newest across users).',
        explanationHi:
          'Pattern: OOD + k-way merge (Merge K Lists wala idea wapas aata hai). Follow ke liye Set — O(1) add/remove aur dedup free.',
        diagram:
          'u1 follows u2, u3\n\nu2 tweets: [t5, t3, t1]  (newest first)\nu3 tweets: [t4, t2]\nu1 tweets: [t6]\n\nheap starts with heads: t6, t5, t4 → pop t6 → push next of u1... \nfeed: t6 t5 t4 t3 t2 (top 5 shown)',
        memoryHook: 'Follow graph = sets; timeline = newest-first lists merged by a heap.',
        hint: 'Each user\'s tweet list is already sorted — what technique merges k sorted streams?',
        tags: 'dsa, heap, design',
        difficulty: 'MEDIUM',
        codeExample:
          'class Twitter {\n    private static int stamp = 0;\n    record Tweet(int time, int id) {}\n    private final Map<Integer, List<Tweet>> tweets = new HashMap<>();\n    private final Map<Integer, Set<Integer>> follows = new HashMap<>();\n\n    public void postTweet(int userId, int tweetId) {\n        tweets.computeIfAbsent(userId, k -> new ArrayList<>())\n              .add(0, new Tweet(stamp++, tweetId)); // newest at head\n    }\n\n    public List<Integer> getNewsFeed(int userId) {\n        Set<Integer> users = new HashSet<>(follows.getOrDefault(userId, Set.of()));\n        users.add(userId);\n        PriorityQueue<int[]> heap = // {time, userId, listIndex}\n            new PriorityQueue<>((a, b) -> b[0] - a[0]);\n        for (int u : users) {\n            List<Tweet> list = tweets.get(u);\n            if (list != null && !list.isEmpty())\n                heap.offer(new int[]{list.get(0).time(), u, 0});\n        }\n        List<Integer> feed = new ArrayList<>();\n        while (!heap.isEmpty() && feed.size() < 10) {\n            int[] top = heap.poll();\n            List<Tweet> list = tweets.get(top[1]);\n            feed.add(list.get(top[2]).id());\n            if (top[2] + 1 < list.size())\n                heap.offer(new int[]{list.get(top[2] + 1).time(), top[1], top[2] + 1});\n        }\n        return feed;\n    }\n\n    public void follow(int followerId, int followeeId) {\n        follows.computeIfAbsent(followerId, k -> new HashSet<>()).add(followeeId);\n    }\n\n    public void unfollow(int followerId, int followeeId) {\n        follows.getOrDefault(followerId, new HashSet<>()).remove(followeeId);\n    }\n}',
      },
      {
        question: 'Find Median from Data Stream (LC 295) — running median of a stream: addNum + findMedian.',
        answer:
          'Two heaps: a MAX-heap for the lower half, a MIN-heap for the upper half. Invariant: sizes differ by ≤ 1 (max-heap may hold one extra). addNum: push to one heap, rebalance by moving the root. Median = tops equal (average) or the bigger heap\'s root. Both operations O(log n).',
        answerHi:
          'Do heaps: MAX-heap lower half ke liye, MIN-heap upper half ke liye. Invariant: size ka fark ≤ 1 (max-heap ek extra rakh sakta hai). addNum: ek heap mein daalo, root ko doosre mein shift karke balance karo. Median: dono roots ka average, ya bade heap ka root. Sab O(log n).',
        explanation:
          'Pattern: the two-heap balance — the canonical "maintain a middle" structure (also: Sliding Window Median, IPO). Interview must-explain: WHY this works — the max of the low half and min of the high half are exactly the elements around the middle, no matter how big the stream gets.',
        explanationHi:
          'Pattern: two-heap balance — "middle maintain karna" wala canonical structure. Yeh samjhana zaroori hai: lower half ka max aur upper half ka min, stream jitna bada ho, middle ke paas wale elements hi hain.',
        diagram:
          'stream: 5 2 8 1 9\n\nlow(max)  high(min)\n[5]       []\n[2,5] → balance → [2] [5]\n[2,5,8]→ rebalance → [2,5] [8]\n[1,2,5] [8] → median 5\n[1,2,5] [8,9] → median (5+8)/2 = 6.5',
        memoryHook: 'Low half tips its max up; high half tips its min down; median lives between the two tips.',
        hint: 'If you split the numbers around the median, what are the two boundary values you need quick access to?',
        tags: 'dsa, heap, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'class MedianFinder {\n    private final PriorityQueue<Integer> low = new PriorityQueue<>((a, b) -> b - a); // max\n    private final PriorityQueue<Integer> high = new PriorityQueue<>();              // min\n\n    public void addNum(int num) {\n        low.offer(num);\n        high.offer(low.poll());              // low\'s max moves up\n        if (high.size() > low.size())        // rebalance\n            low.offer(high.poll());\n    }\n\n    public double findMedian() {\n        if (low.size() > high.size()) return low.peek();\n        return (low.peek() + high.peek()) / 2.0;\n    }\n}',
      },
    ],
  },
  {
    name: '20. DSA: Backtracking',
    description: 'NeetCode 150 — Backtracking: subsets/permutations, constraint pruning, grid search, N-Queens.',
    color: 'amber',
    icon: 'pen',
    order: 20,
    questions: [
      {
        question: 'Subsets (LC 78) — generate all subsets (the power set).',
        answer:
          'Decision-tree DFS: at each element, branch INCLUDE (add, recurse, remove) and EXCLUDE (recurse). Every leaf is a subset. O(n * 2^n). Iterative alternative: start with [[]] and for each number, append it to a copy of every existing subset.',
        answerHi:
          'Decision-tree DFS: har element pe do branches — INCLUDE (add karo, recurse, phir remove) aur EXCLUDE. Har leaf ek subset hai. O(n * 2^n). Iterative version: [[]] se shuru, har number pe existing har subset ki copy mein wo number add karo.',
        explanation:
          'Pattern: THE backtracking template — choose, explore, un-choose. Subsets II adds a sort + skip-duplicates rule. The iterative "double the list" version is a great thing to mention for variety.',
        explanationHi:
          'Pattern: backtracking ki maa template — choose, explore, un-choose. Subsets II mein sirf duplicate skip ka rule add hota hai.',
        diagram:
          'nums = [1,2]\n\n           []\n         /    \\\n      [1]      []\n     /   \\    /  \\\n  [1,2] [1]  [2]  []\n\n4 leaves = 2^2 subsets',
        memoryHook: 'Every element gets a yes/no vote — the tree of votes IS the power set.',
        hint: 'At each number, what are the only two choices?',
        tags: 'dsa, backtracking, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<List<Integer>> subsets(int[] nums) {\n    List<List<Integer>> res = new ArrayList<>();\n    dfs(nums, 0, new ArrayList<>(), res);\n    return res;\n}\n\nprivate void dfs(int[] nums, int i, List<Integer> cur, List<List<Integer>> res) {\n    if (i == nums.length) { res.add(new ArrayList<>(cur)); return; }\n    cur.add(nums[i]);                  // include\n    dfs(nums, i + 1, cur, res);\n    cur.remove(cur.size() - 1);        // un-choose\n    dfs(nums, i + 1, cur, res);        // exclude\n}',
      },
      {
        question: 'Combination Sum (LC 39) — find combinations summing to target; each number may be reused unlimited times.',
        answer:
          'DFS with start index: pick candidates[i], reduce target, recurse from i (reuse allowed — do NOT advance past i). Path valid when target == 0; prune when target < 0 or sorted candidate > target. O(branches^target) worst. Sorting first enables early pruning.',
        answerHi:
          'DFS with start index: candidates[i] lo, target ghatao, WAHIN i se recurse karo (reuse allowed hai isliye i aage nahi badhaate). target == 0 pe answer; target < 0 pe prune. Pehle sort kar lo to early pruning milti hai.',
        explanation:
          'Pattern: start-index backtracking — the index prevents permutation duplicates (order never re-explored). Combination Sum II forbids reuse → recurse i+1 AND skip duplicate values. The (reuse vs no-reuse vs skip-dups) matrix is exactly what interviewers test.',
        explanationHi:
          'Pattern: start-index backtracking — index same hi rehne se reuse hota hai, i+1 se nahi hota. Combination Sum II mein dono rules milte hain. Yeh matrix yaad rakho.',
        diagram:
          'candidates = [2,3,6,7], target = 7\n\n         7\n       / | \\\n     -2  3(rem4) ...\n     / \\\n  2(5) 3(4)\n   ...path [2,2,3] → 0 ✓\n   [7] → 0 ✓\n\nanswers: [2,2,3], [7]',
        memoryHook: 'Reuse allowed → stay at i; move on only by choice, not by rule.',
        hint: 'What does the start index guarantee about duplicate combinations like [2,3] and [3,2]?',
        tags: 'dsa, backtracking, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<List<Integer>> combinationSum(int[] candidates, int target) {\n    List<List<Integer>> res = new ArrayList<>();\n    dfs(candidates, 0, target, new ArrayDeque<>(), res);\n    return res;\n}\n\nprivate void dfs(int[] c, int start, int target, Deque<Integer> cur, List<List<Integer>> res) {\n    if (target == 0) { res.add(new ArrayList<>(cur)); return; }\n    if (target < 0) return;\n    for (int i = start; i < c.length; i++) {\n        cur.push(c[i]);\n        dfs(c, i, target - c[i], cur, res); // i (not i+1): reuse allowed\n        cur.pop();\n    }\n}',
      },
      {
        question: 'Permutations (LC 46) — generate all orderings of distinct integers.',
        answer:
          'DFS with a used[] array (or swap-in-place): pick any unused element, mark used, recurse, unmark. When path size == n, collect. O(n * n!). Swapping version modifies the array in place (no used[] needed) but produces a different order of results.',
        answerHi:
          'used[] array ke saath DFS: koi bhi unused element uthao, used mark karo, recurse, unmark karo. Path ka size n hua to collect. O(n * n!). Swap-in-place version bhi hai — used array ki zaroorat nahi.',
        explanation:
          'Pattern: used-set backtracking — order matters, so no start index (every element eligible at every level). Contrast matrix: subsets/combinations use "start index" (order irrelevant); permutations use "used set" (order matters). This contrast is the #1 interview question about backtracking.',
        explanationHi:
          'Pattern: used-set backtracking — order matter karta hai isliye start index NAHI, har element har level pe eligible. Subsets = start index, Permutations = used set. Yeh contrast #1 interview question hai.',
        diagram:
          'nums = [1,2,3]\n\n              []\n        /      |      \\\n      [1]     [2]     [3]\n     /  \\    /  \\    /  \\\n  [1,2][1,3][2,1][2,3][3,1][3,2]\n     |    |   ...\n  [1,2,3] ...  → 6 = 3! leaves',
        memoryHook: 'Choose any unused → mark → recurse → unmark. Order matters, so everyone is a candidate.',
        hint: 'Unlike combinations, why is there no "start index" here?',
        tags: 'dsa, backtracking, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<List<Integer>> permute(int[] nums) {\n    List<List<Integer>> res = new ArrayList<>();\n    dfs(nums, new boolean[nums.length], new ArrayList<>(), res);\n    return res;\n}\n\nprivate void dfs(int[] nums, boolean[] used, List<Integer> cur, List<List<Integer>> res) {\n    if (cur.size() == nums.length) { res.add(new ArrayList<>(cur)); return; }\n    for (int i = 0; i < nums.length; i++) {\n        if (used[i]) continue;\n        used[i] = true;\n        cur.add(nums[i]);\n        dfs(nums, used, cur, res);\n        cur.remove(cur.size() - 1);\n        used[i] = false;\n    }\n}',
      },
      {
        question: 'Subsets II (LC 90) — power set of a list that may contain duplicates; result must be unique.',
        answer:
          'Sort first. DFS with the duplicate rule: at each level, if nums[i] == nums[i-1] AND i > start, SKIP — because choosing the earlier identical twin at this position generates the same subtree. O(n * 2^n) worst. The sort is what makes duplicate detection possible at all.',
        answerHi:
          'Pehle SORT karo. DFS mein duplicate rule: agar nums[i] == nums[i-1] AUR i > start — SKIP. Kyunki same value pehle wale index se choose karne pe SAME subtree ban jaata. Sort ke bina duplicate detect karna possible hi nahi.',
        explanation:
          'Pattern: level-wise duplicate skipping — the rule is subtle: same value at the SAME tree level (i > start) means duplicate; using it deeper (i == start) is fine. Same rule solves Combination Sum II and Permutations II. Being able to explain WHY i > start (not i > 0) is the differentiator.',
        explanationHi:
          'Pattern: level pe duplicate skip — rule subtle hai: same value same level pe (i > start) = duplicate, deeper (i == start) = allowed. Yeh rule Combination Sum II aur Permutations II mein bhi hai.',
        diagram:
          'nums = [1,2,2] (sorted)\n\n           []\n         /  |  \\\n       [1]  [2]  [2]← SKIP (i>start, dup of sibling)\n       /|    |\n    [1,2] [1,2]← skip\n     ...\nunique: [], [1], [2], [1,2], [2,2], [1,2,2]',
        memoryHook: 'Sorted + skip when the identical sibling was already explored at this level.',
        hint: 'Why skip a duplicate only when i > start rather than always?',
        tags: 'dsa, backtracking',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<List<Integer>> subsetsWithDup(int[] nums) {\n    Arrays.sort(nums);\n    List<List<Integer>> res = new ArrayList<>();\n    dfs(nums, 0, new ArrayList<>(), res);\n    return res;\n}\n\nprivate void dfs(int[] nums, int start, List<Integer> cur, List<List<Integer>> res) {\n    res.add(new ArrayList<>(cur)); // every node is a subset\n    for (int i = start; i < nums.length; i++) {\n        if (i > start && nums[i] == nums[i - 1]) continue; // level dup\n        cur.add(nums[i]);\n        dfs(nums, i + 1, cur, res);\n        cur.remove(cur.size() - 1);\n    }\n}',
      },
      {
        question: 'Combination Sum II (LC 39 vs 40) — combinations summing to target; each number used AT MOST once, input has duplicates.',
        answer:
          'Sort + DFS with BOTH rules: recurse i+1 (no reuse) and skip nums[i] == nums[i-1] when i > start (level duplicates). target == 0 → collect; running target < 0 → prune. This is Combination Sum + Subsets II rules combined.',
        answerHi:
          'Sort + DFS, DONO rules ke saath: i+1 pe recurse (reuse nahi), aur i > start pe duplicate skip. target == 0 → answer. Yeh Combination Sum aur Subsets II ke rules ka combo hai.',
        explanation:
          'Pattern: the full backtracking constraint matrix — reuse (stay at i) vs no-reuse (i+1), duplicates (skip at level) vs distinct. Master all four combinations through these two problems and you can handle any variant thrown at you.',
        explanationHi:
          'Pattern: poora constraint matrix — reuse/no-reuse × duplicates/distinct. Chaaron combos in do problems mein aa jaate hain, koi variant nahi bachega.',
        diagram:
          'candidates = [1,1,2,5], target = 3\n\nsort: [1,1,2,5]\nstart=0: pick 1 → [1]; i=1 same 1 but i>start? i==start+1... \n  level rule: second 1 skipped as sibling of first at same start\n[1,2] → 3 ✓  [1,1,...]? 1+1=2, +2 → wait target: [1,1] rem 1 → dead; [3]? not present\nanswers: [1,2]',
        memoryHook: 'Advance the index (no reuse) + skip sibling duplicates (uniqueness).',
        hint: 'This problem needs one rule from Combination Sum and one from Subsets II — which two?',
        tags: 'dsa, backtracking',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<List<Integer>> combinationSum2(int[] candidates, int target) {\n    Arrays.sort(candidates);\n    List<List<Integer>> res = new ArrayList<>();\n    dfs(candidates, 0, target, new ArrayDeque<>(), res);\n    return res;\n}\n\nprivate void dfs(int[] c, int start, int target, Deque<Integer> cur, List<List<Integer>> res) {\n    if (target == 0) { res.add(new ArrayList<>(cur)); return; }\n    for (int i = start; i < c.length; i++) {\n        if (i > start && c[i] == c[i - 1]) continue; // level duplicate\n        if (c[i] > target) break;                     // sorted → prune rest\n        cur.push(c[i]);\n        dfs(c, i + 1, target - c[i], cur, res);      // i+1: no reuse\n        cur.pop();\n    }\n}',
      },
      {
        question: 'Word Search (LC 79) — does the word exist as a path in the grid (4 directions, cells used once)?',
        answer:
          'DFS from every cell matching word[0]: mark the cell (set to #), recurse in 4 directions for the next character, restore on backtrack. Found when index == word length. Pruning: restore is mandatory; early return on first match. O(m*n * 4 * 3^(L-1)).',
        answerHi:
          'Har cell se DFS jo word[0] se match ho: cell ko # karke mark karo, 4 directions mein next character dhundo, backtrack pe restore karo. Index word length ke barabar → mil gaya. Restore karna ZAROORI hai. O(m*n * 4 * 3^(L-1)).',
        explanation:
          'Pattern: grid DFS with mark-and-restore — the visited set implemented by mutating the grid itself (no extra memory). Compare with Word Search II where the trie prunes hopeless prefixes. Interviewers ask why restore matters: other paths must be allowed to use that cell.',
        explanationHi:
          'Pattern: mark-and-restore grid DFS — grid ko hi visited set banana (extra memory zero). Restore kyun? Kyunki doosre paths ko wo cell use karne ka haq hai.',
        diagram:
          'board: A B C E        word = "ABCCED"\n       S F C S\n       A D E E\n\nA(0,0)→B(0,1)→C(0,2)→C(1,2)→E(2,2)→D(2,1) ✓\n\npath marked:  # # # #\n              S F # S\n              A # # #',
        memoryHook: 'Stamp the cell, walk, unstamp — leave no trace on the way back.',
        hint: 'How can you mark a cell visited without any extra data structure?',
        tags: 'dsa, backtracking, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean exist(char[][] board, String word) {\n    for (int r = 0; r < board.length; r++)\n        for (int c = 0; c < board[0].length; c++)\n            if (dfs(board, word, r, c, 0)) return true;\n    return false;\n}\n\nprivate boolean dfs(char[][] b, String w, int r, int c, int i) {\n    if (i == w.length()) return true;\n    if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != w.charAt(i))\n        return false;\n    char keep = b[r][c];\n    b[r][c] = \'#\'; // mark\n    boolean found = dfs(b, w, r + 1, c, i + 1) || dfs(b, w, r - 1, c, i + 1)\n                 || dfs(b, w, r, c + 1, i + 1) || dfs(b, w, r, c - 1, i + 1);\n    b[r][c] = keep; // restore\n    return found;\n}',
      },
      {
        question: 'Palindrome Partitioning (LC 131) — split s so every piece is a palindrome; return all splits.',
        answer:
          'DFS over cut positions: start index = current segment start; try every end, if s[start..end] is a palindrome, keep it and recurse from end+1. Reaching s.length() → collect the partition. O(n * 2^n). Memoize isPalindrome or precompute a DP table for repeated substring checks.',
        answerHi:
          'Cut positions pe DFS: start index se har end try karo — agar s[start..end] palindrome hai to piece rakho aur end+1 se recurse. String khatam → poora partition collect. Palindrome check baar-baar hota hai, isliye DP table precompute kar sakte ho.',
        explanation:
          'Pattern: partition backtracking — the "start index" is the cut frontier; each valid prefix choice extends the path. Palindrome check via DP table (expand around center precompute) is the standard optimization follow-up.',
        explanationHi:
          'Pattern: partition backtracking — start index hi cutting point hai. Palindrome DP table precompute karna standard optimization follow-up hai.',
        diagram:
          's = "aab"\n\nsplit tree:\n  ["a"]→["a","a"]→["a","a","b"] ✓\n                 \n  ["aa"]→["aa","b"] ✓\n\nanswers: [a,a,b], [aa,b]',
        memoryHook: 'Every valid palindrome prefix is a possible first cut; recurse on the remainder.',
        hint: 'If you fix the first palindrome piece, what remains but a smaller version of the same problem?',
        tags: 'dsa, backtracking, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<List<String>> partition(String s) {\n    List<List<String>> res = new ArrayList<>();\n    dfs(s, 0, new ArrayList<>(), res);\n    return res;\n}\n\nprivate void dfs(String s, int start, List<String> cur, List<List<String>> res) {\n    if (start == s.length()) { res.add(new ArrayList<>(cur)); return; }\n    for (int end = start; end < s.length(); end++) {\n        if (!isPal(s, start, end)) continue;\n        cur.add(s.substring(start, end + 1));\n        dfs(s, end + 1, cur, res);\n        cur.remove(cur.size() - 1);\n    }\n}\n\nprivate boolean isPal(String s, int l, int r) {\n    while (l < r) if (s.charAt(l++) != s.charAt(r--)) return false;\n    return true;\n}',
      },
      {
        question: 'Letter Combinations of a Phone Number (LC 17) — all strings the digit sequence can produce on a T9 keypad.',
        answer:
          'Simple DFS: map digit → letters; at position i, branch over every letter of digits[i], append, recurse i+1, remove. Empty input → empty list (not [""]). O(4^n). No pruning, no constraints — the purest choose/explore/unchoose exercise.',
        answerHi:
          'Simple DFS: digit → letters ka map rakho; position i pe digits[i] ke har letter pe branch karo — append, recurse i+1, remove. Input khaali → khaali list ([""] nahi!). O(4^n). Koi pruning nahi — sabse pure choose/explore/unchoose exercise.',
        explanation:
          'Pattern: product enumeration (cartesian product over per-digit alphabets). No used-set, no start index — just positional branching. Interview trap: the empty-string edge case.',
        explanationHi:
          'Pattern: product enumeration — har position ka apna alphabet, sabka combination. Edge case: empty input pe empty list.',
        diagram:
          'digits = "23"\n\n 2 → {a,b,c}\n 3 → {d,e,f}\n\n      a       b       c\n    / | \\   / | \\   / | \\\n  ad ae af bd be bf cd ce cf',
        memoryHook: 'One branch per letter, one level per digit.',
        hint: 'What varies between levels of the recursion tree — the candidates or the position?',
        tags: 'dsa, backtracking',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<String> letterCombinations(String digits) {\n    List<String> res = new ArrayList<>();\n    if (digits.isEmpty()) return res;\n    String[] map = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};\n    dfs(digits, 0, new StringBuilder(), map, res);\n    return res;\n}\n\nprivate void dfs(String digits, int i, StringBuilder sb, String[] map, List<String> res) {\n    if (i == digits.length()) { res.add(sb.toString()); return; }\n    for (char c : map[digits.charAt(i) - \'0\'].toCharArray()) {\n        sb.append(c);\n        dfs(digits, i + 1, sb, map, res);\n        sb.deleteCharAt(sb.length() - 1);\n    }\n}',
      },
      {
        question: 'N-Queens (LC 51) — place n queens on an n×n board with no two attacking; return all boards.',
        answer:
          'Row-by-row DFS. Track three attack sets: cols, positive diagonals (r + c), negative diagonals (r - c). At each row, try each column not under attack; place, recurse to next row, remove. Full row placement → convert to board strings. O(n!) with heavy pruning.',
        answerHi:
          'Row-by-row DFS. TEEN attack sets track karo: columns, positive diagonals (r + c), negative diagonals (r - c). Har row mein har non-attacking column try karo — place karo, next row recurse, remove. Saari queens lag gayi → board string banao.',
        explanation:
          'Pattern: constraint sets instead of board scanning — checking a queen placement in O(1) via col/diag sets is THE optimization (board-scan check is O(n) per attempt). The diagonal identities r+c and r-c are worth memorizing — they name every diagonal on a chessboard.',
        explanationHi:
          'Pattern: constraint sets — O(1) mein attack check col/diag sets se hota hai. r+c aur r-c diagonal identities yaad kar lo — chessboard ki har diagonal ka naam hai yeh.',
        diagram:
          'n=4, sets at row 0 col 1:\n  cols: {1}\n  diag+: {0+1=1}\n  diag-: {0-1=-1}\n\n . Q . .\n . . . Q\n Q . . .\n . . Q .   ← one solution',
        memoryHook: 'Columns, r+c, r-c — three sets guard every attack line on the board.',
        hint: 'Two squares share a diagonal if and only if... what two simple formulas?',
        tags: 'dsa, backtracking, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'public List<List<String>> solveNQueens(int n) {\n    List<List<String>> res = new ArrayList<>();\n    dfs(0, n, new ArrayList<>(), new HashSet<>(), new HashSet<>(), new HashSet<>(), res);\n    return res;\n}\n\nprivate void dfs(int row, int n, List<Integer> queens,\n                  Set<Integer> cols, Set<Integer> diag1, Set<Integer> diag2,\n                  List<List<String>> res) {\n    if (row == n) {\n        List<String> board = new ArrayList<>();\n        for (int q : queens) {\n            char[] line = new char[n];\n            Arrays.fill(line, \'.\');\n            line[q] = \'Q\';\n            board.add(new String(line));\n        }\n        res.add(board);\n        return;\n    }\n    for (int c = 0; c < n; c++) {\n        if (cols.contains(c) || diag1.contains(row + c) || diag2.contains(row - c)) continue;\n        cols.add(c); diag1.add(row + c); diag2.add(row - c); queens.add(c);\n        dfs(row + 1, n, queens, cols, diag1, diag2, res);\n        cols.remove(c); diag1.remove(row + c); diag2.remove(row - c); queens.remove(queens.size() - 1);\n    }\n}',
      },
    ],
  },
]
