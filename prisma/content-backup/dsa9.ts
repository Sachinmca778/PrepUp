import type { SeedTopic } from './types'

export const dsa9: SeedTopic[] = [
  {
    name: '26. DSA: Intervals',
    description: 'NeetCode 150 — Intervals: sorting by start, merging, overlapping checks, two-pointer and heap scheduling.',
    color: 'cyan',
    icon: 'pen',
    order: 26,
    questions: [
      {
        question: 'Insert Interval (LC 57) — insert a new interval into a sorted disjoint list; merge overlaps.',
        answer:
          'Three phases: (1) add intervals ending before the new one starts; (2) merge all overlapping intervals into the new one (expand start/end); (3) append the rest. O(n) — input already sorted.',
        answerHi:
          'Teen phase: (1) jo intervals new se pehle khatam — add karo; (2) overlap karne walon ko new mein merge karo (start/end expand); (3) baaki append. O(n).',
        explanation:
          'Pattern: overlap test one-liner: [a,b] and [c,d] overlap ⟺ a ≤ d && c ≤ b. Merging = min of starts, max of ends.',
        explanationHi:
          'Overlap test yaad karo: a ≤ d && c ≤ b. Merge = min start, max end.',
        diagram:
          'intervals: [1,3] [6,9], new = [2,5]\n\n[1,3] overlaps [2,5] → merge → [1,5]\n\nresult: [1,5] [6,9]',
        memoryHook: 'Before → merge → after. Overlap ⟺ each starts before the other ends.',
        hint: 'What is the cleanest boolean test for "two intervals overlap"?',
        tags: 'dsa, intervals, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int[][] insert(int[][] intervals, int[] newInterval) {\n    List<int[]> res = new ArrayList<>();\n    int i = 0, n = intervals.length;\n\n    while (i < n && intervals[i][1] < newInterval[0])\n        res.add(intervals[i++]);\n\n    while (i < n && intervals[i][0] <= newInterval[1]) {\n        newInterval[0] = Math.min(newInterval[0], intervals[i][0]);\n        newInterval[1] = Math.max(newInterval[1], intervals[i][1]);\n        i++;\n    }\n    res.add(newInterval);\n\n    while (i < n) res.add(intervals[i++]);\n    return res.toArray(new int[0][]);\n}',
      },
      {
        question: 'Merge Intervals (LC 56) — merge all overlapping intervals.',
        answer:
          'Sort by start. Sweep: if current start ≤ last merged end → extend last end = max(ends); else push new interval. O(n log n).',
        answerHi:
          'Start se sort karo. Sweep: current start ≤ last end → overlap → last end = max(last end, current end); warna naya push.',
        explanation:
          'Pattern: sort-by-start + linear merge — the template behind a dozen interval problems. The max() (not plain assign) handles contained intervals like [1,10],[2,3].',
        explanationHi:
          'Pattern: sort-by-start + linear merge. max() zaroori hai — [1,10],[2,3] jaise contained cases mein.',
        diagram:
          '[1,3] [2,6] [8,10] [15,18]\n\n[1,3] + [2,6] → [1,6]\n[8,10] new (8 > 6)\n[15,18] new\n\nresult: [1,6] [8,10] [15,18]',
        memoryHook: 'Sorted by start: join the club (start ≤ current end) or start a new club.',
        hint: 'After sorting by start, when does the next interval NOT overlap the previous?',
        tags: 'dsa, intervals, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int[][] merge(int[][] intervals) {\n    Arrays.sort(intervals, (a, b) -> a[0] - b[0]);\n    List<int[]> res = new ArrayList<>();\n\n    for (int[] cur : intervals) {\n        if (!res.isEmpty() && cur[0] <= res.get(res.size() - 1)[1])\n            res.get(res.size() - 1)[1] =\n                Math.max(res.get(res.size() - 1)[1], cur[1]);\n        else\n            res.add(cur);\n    }\n    return res.toArray(new int[0][]);\n}',
      },
      {
        question: 'Non-overlapping Intervals (LC 435) — minimum removals to make the rest disjoint.',
        answer:
          'Greedy by EARLIEST END: sort by end; keep an interval if start ≥ last kept end, else remove it. Keeping the earliest-ending interval leaves maximum room — classic activity selection. O(n log n).',
        answerHi:
          'EARLIEST END se greedy: end se sort karo; interval rakho agar start ≥ last end, warna remove. Jaldi khatam hone wala rakhna sabse zyada jagah bachata hai.',
        explanation:
          'Pattern: activity selection — the canonical provable greedy. Sorting by start FAILS ([1,100],[2,3],[4,5]: keeping [1,100] kills two).',
        explanationHi:
          'Pattern: activity selection. Start se sort fail hota hai — yahi argument interview mein poocha jaata hai.',
        diagram:
          'sort by end: [2,3] [4,5] [1,100]\n\nkeep [2,3] → [4,5] starts 4 ≥ 3 keep → [1,100] removed\n\nremovals = 1',
        memoryHook: 'Whoever finishes earliest deserves the room.',
        hint: 'Which interval is always safe to keep — the one that ends earliest or starts earliest?',
        tags: 'dsa, intervals, greedy, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int eraseOverlapIntervals(int[][] intervals) {\n    Arrays.sort(intervals, (a, b) -> a[1] - b[1]); // by END\n    int removed = 0;\n    long lastEnd = Long.MIN_VALUE;\n\n    for (int[] cur : intervals) {\n        if (cur[0] >= lastEnd) lastEnd = cur[1]; // keep\n        else removed++;\n    }\n    return removed;\n}',
      },
      {
        question: 'Meeting Rooms (LC 252) — can one person attend all meetings (no overlaps)?',
        answer:
          'Sort by start; if any meeting starts before the previous ends → false. O(n log n). The simplest interval application — one line after sorting.',
        answerHi:
          'Start se sort karo; koi meeting pichli khatam hone se PEHLE shuru → false. O(n log n).',
        explanation:
          'Pattern: pairwise overlap after sort-by-start — sorted intervals overlap ⟺ next.start < prev.end. Back-to-back (start == prev end) is allowed. Meeting Rooms II counts rooms instead.',
        explanationHi:
          'Pattern: sort ke baad ek line ka overlap check. Back-to-back allowed hota hai. Meeting Rooms II rooms ginta hai.',
        diagram:
          '[0,30] [5,10] [15,20]\n\n5 < 30 → overlap → false\n\n[5,10] [10,20] → 10 ≤ 10 back-to-back → true',
        memoryHook: 'Sort by start; every meeting must wait for the previous to end.',
        hint: 'After sorting by start time, what single comparison detects an overlap?',
        tags: 'dsa, intervals',
        difficulty: 'EASY',
        codeExample:
          'public boolean canAttendMeetings(int[][] intervals) {\n    Arrays.sort(intervals, (a, b) -> a[0] - b[0]);\n    for (int i = 1; i < intervals.length; i++)\n        if (intervals[i][0] < intervals[i - 1][1]) return false;\n    return true;\n}',
      },
      {
        question: 'Meeting Rooms II (LC 253) — minimum number of rooms to host all meetings.',
        answer:
          'Min-heap of END times: sort by start; for each meeting, if the earliest-ending meeting has ended (heap top ≤ start), reuse its room (poll). Push the new end. Final heap size = rooms needed. O(n log n). Alternative: sort starts and ends separately and walk both with a counter.',
        answerHi:
          'END times ka min-heap: start se sort karo; har meeting pe agar heap top ≤ current start — room reuse (poll). Naya end push karo. End mein heap size = chahiye rooms.',
        explanation:
          'Pattern: heap as "rooms in use" — the top is the room that frees earliest. The chronological two-pointer variant (count starts minus ends) is the no-heap alternative. The most-asked interval problem.',
        explanationHi:
          'Pattern: heap = occupied rooms — top sabse jaldi free hone wala. Two-pointer events version bhi yaad rakho.',
        diagram:
          'meetings: [0,30] [5,10] [15,20]\n\n[0,30] → heap [30]\n[5,10]: 5 < 30 → new room → heap [10,30]\n[15,20]: 15 ≥ 10 → reuse → heap [20,30]\n\nrooms = 2',
        memoryHook: 'Heap holds busy rooms; reuse whichever empties first.',
        hint: 'Which meeting should you compare against — the latest one or the earliest-ending one?',
        tags: 'dsa, intervals, heap, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int minMeetingRooms(int[][] intervals) {\n    Arrays.sort(intervals, (a, b) -> a[0] - b[0]);\n    PriorityQueue<Integer> ends = new PriorityQueue<>(); // busy rooms\n\n    for (int[] m : intervals) {\n        if (!ends.isEmpty() && ends.peek() <= m[0])\n            ends.poll();                 // room freed — reuse\n        ends.offer(m[1]);\n    }\n    return ends.size();\n}',
      },
      {
        question: 'Minimum Interval to Include Each Query (LC 1851) — for each query q, the size of the smallest interval containing q.',
        answer:
          'Sort intervals by start, queries ascending with index. Sweep queries with a pointer adding all intervals with start ≤ q into a min-heap keyed by END. Pop from the heap any interval whose end < q (expired). If heap non-empty → smallest covering interval = top\'s end - start + 1 (keep size as the key too). O((n+q) log(n+q)).',
        answerHi:
          'Intervals start se sort, queries bhi sort (index yaad rakh ke). Har query pe: saare intervals start ≤ q heap mein daalo (end key). Heap se wo intervals pop karo jinka end < q (expire). Heap non-empty → top = smallest covering interval.',
        explanation:
          'Pattern: sweep-line + expiring heap — activate intervals by start, retire them by end, answer from the middle. The two-sided constraint (start ≤ q ≤ end) becomes "activate then expire". Offline batch processing (sorting queries) is the enabler.',
        explanationHi:
          'Pattern: sweep + expiring heap — start se activate, end se retire. Queries ko offline sort karna hi enabler hai.',
        diagram:
          'intervals: [1,4] [2,4] [3,6] [4,8]\nqueries: [2,3,4,7]\n\nq=2: active [1,4],[2,4] → smallest len 3 (1..4)\nq=3: active all three len-3/3/4 → 3\nq=7: active [4,8] → 5',
        memoryHook: 'Open doors as queries pass their start, close doors past their end, read the narrowest open door.',
        hint: 'How can you handle "start ≤ q" and "q ≤ end" as two separate mechanical steps?',
        tags: 'dsa, intervals, heap',
        difficulty: 'HARD',
        codeExample:
          'public int[] minInterval(int[][] intervals, int[] queries) {\n    Arrays.sort(intervals, (a, b) -> a[0] - b[0]);\n    int[][] qi = new int[queries.length][2];\n    for (int i = 0; i < queries.length; i++) qi[i] = new int[]{queries[i], i};\n    Arrays.sort(qi, (a, b) -> a[0] - b[0]);\n\n    // heap: {size, end}\n    PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> a[0] - b[0]);\n    int[] res = new int[queries.length];\n    int i = 0;\n\n    for (int[] q : qi) {\n        while (i < intervals.length && intervals[i][0] <= q[0]) {\n            heap.offer(new int[]{intervals[i][1] - intervals[i][0] + 1, intervals[i][1]});\n            i++;\n        }\n        while (!heap.isEmpty() && heap.peek()[1] < q[0]) heap.poll(); // expired\n        res[q[1]] = heap.isEmpty() ? -1 : heap.peek()[0];\n    }\n    return res;\n}',
      },
    ],
  },
]
