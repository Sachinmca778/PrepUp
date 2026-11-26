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
        question: `Insert Interval (LC 57) — insert a new interval into a sorted disjoint list; merge overlaps.`,
        answer: `Three phases, one left-to-right pass:

- **Before** — copy intervals that end before the new one starts
- **Merge** — absorb every interval starting ≤ the new end: ~start = min~, ~end = max~
- **After** — copy the rest

==Overlap test: [a,b] touches [c,d] ⟺ a ≤ d && c ≤ b.== O(n), no sort needed.`,
        answerHi: `Teen phase, ek hi left-to-right pass:

- **Pehle** — jo intervals new start se pehle khatam hote hain, copy karo
- **Merge** — jo new end se pehle/us par start ho: ~start = min~, ~end = max~
- **Baad** — baaki sab copy

==Overlap test: [a,b] aur [c,d] overlap ⟺ a ≤ d && c ≤ b.== O(n), sort ki zaroorat nahi.`,
        explanation: `### Problem in one line

You have a **sorted, non-overlapping** list of intervals. Drop a new interval in and merge
whatever it touches. Example: ~[1,3],[6,9]~ plus ~[2,5]~ gives ~[1,5],[6,9]~.

### The boring way

- Append the new interval, then run full Merge Intervals: sort + sweep
- That is **O(n log n)** — and it throws away the gift you were handed: the list is
  ==already sorted==

### The smart idea: three zones

Think of a **calendar that is already tidy**. Your new meeting lands somewhere in the
middle, and the day splits into three zones:

- **Before** — meetings that end before the new one starts → copy untouched
- **Overlap zone** — meetings that touch the new one → absorb them, keeping ~min~ of
  starts and ~max~ of ends
- **After** — meetings that start after the new one ends → copy untouched

The overlap test is one line: [a,b] and [c,d] overlap ⟺ ~a ≤ d && c ≤ b~.
Touching ends (like [1,3] and [3,5]) count as overlap — the code merges them.

### Dry run

intervals = [[1,3],[6,9]], new = [2,5]

| phase | check | what happens |
|---|---|---|
| before | [1,3] ends before 2? 3 < 2 → no | nothing copied yet |
| merge | [1,3] starts ≤ 5? 1 ≤ 5 → yes | new = [min(2,1), max(5,3)] = **[1,5]** |
| merge | [6,9] starts ≤ 5? 6 ≤ 5 → no | stop → push [1,5] |
| after | leftover [6,9] | append |

Output: ~[[1,5],[6,9]]~

### Steps

1. Copy every interval with ~end < newStart~
2. While the next interval has ~start ≤ newEnd~: expand new to ~[min start, max end]~
3. Push the merged interval
4. Copy the remaining intervals

### Complexity

- **Time: O(n)** — a single pass; the list is already sorted
- **Space: O(n)** — the output list (O(1) extra beyond the output)

> INTERVIEW: "What if the existing list may already contain overlaps?" — insert first,
> then re-run Merge Intervals with a sort, O(n log n). The O(n) three-phase trick needs
> the sorted-disjoint guarantee.`,
        explanationHi: `### Ek line mein problem

Ek **sorted, non-overlapping** intervals ki list hai. Naya interval daalo aur jo overlap
kare use merge kar do. Example: ~[1,3],[6,9]~ mein ~[2,5]~ daala → ~[1,5],[6,9]~.

### Boring wala tarika

- Naya interval append karo, phir poora Merge Intervals chala do (sort + sweep)
- **O(n log n)** lagta hai — aur list jo ==already sorted hai== wahi gift phenk dete ho

### Smart idea: teen zone

Socho ek **already saaf-suthra calendar** hai. Tumhari nayi meeting beech mein ghus rahi
hai, aur din ke teen zone ban jaate hain:

- **Pehle** — jo meetings new start se pehle khatam → jaise hain waise copy
- **Overlap zone** — jo meetings new ko touch karti hain → absorb karo, ~min~ start aur
  ~max~ end ke saath
- **Baad** — jo meetings new end ke baad start → copy

Overlap test ek line ka hai: [a,b] aur [c,d] overlap ⟺ ~a ≤ d && c ≤ b~.
Touch karne wale ([1,3] aur [3,5]) bhi merge honge — code mein aisa hi hai.

### Dry run

intervals = [[1,3],[6,9]], new = [2,5]

| phase | check | kya hota hai |
|---|---|---|
| pehle | [1,3] 2 se pehle khatam? 3 < 2 → nahi | abhi kuch copy nahi |
| merge | [1,3] start ≤ 5? 1 ≤ 5 → haan | new = [min(2,1), max(5,3)] = **[1,5]** |
| merge | [6,9] start ≤ 5? 6 ≤ 5 → nahi | ruk jao → [1,5] push |
| baad | bacha hua [6,9] | append |

Output: ~[[1,5],[6,9]]~

### Steps

1. Har interval copy karo jiska ~end < newStart~
2. Jab tak agla interval ~start ≤ newEnd~: new ko ~[min start, max end]~ mein expand karo
3. Merged interval push karo
4. Baaki intervals copy kar do

### Complexity

- **Time: O(n)** — ek hi pass; list already sorted hai
- **Space: O(n)** — output list (output ke alawa O(1) extra)

> INTERVIEW: "Agar list mein pehle se overlaps hon to?" — pehle insert karo, phir Merge
> Intervals sort ke saath dobara chalao, O(n log n). O(n) wala teen-phase trick
> sorted-disjoint guarantee maangta hai.`,
        diagram: `intervals: [1,3] [6,9], new = [2,5]

[1,3] overlaps [2,5] → merge → [1,5]

result: [1,5] [6,9]`,
        memoryHook: `Before → merge → after. Overlap ⟺ each starts before the other ends.`,
        hint: `What is the cleanest boolean test for "two intervals overlap"?`,
        tags: 'dsa, intervals, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int[][] insert(int[][] intervals, int[] newInterval) {\n    List<int[]> res = new ArrayList<>();\n    int i = 0, n = intervals.length;\n\n    while (i < n && intervals[i][1] < newInterval[0])\n        res.add(intervals[i++]);\n\n    while (i < n && intervals[i][0] <= newInterval[1]) {\n        newInterval[0] = Math.min(newInterval[0], intervals[i][0]);\n        newInterval[1] = Math.max(newInterval[1], intervals[i][1]);\n        i++;\n    }\n    res.add(newInterval);\n\n    while (i < n) res.add(intervals[i++]);\n    return res.toArray(new int[0][]);\n}',
      },
      {
        question: `Merge Intervals (LC 56) — merge all overlapping intervals.`,
        answer: `Sort by start, then sweep once:

- Next interval starts ≤ last merged end? → **same block**: extend end to ~max(last, cur)~
- Otherwise → **new block**, push it

==The max() survives contained intervals like [1,10],[2,3].== O(n log n).`,
        answerHi: `Start se sort karo, phir ek sweep:

- Agla interval last end se pehle/us par start? → **same block**: end = ~max(last, cur)~
- Warna → **naya block** push karo

==max() hi [1,10],[2,3] jaise contained cases ko sambhalta hai.== O(n log n).`,
        explanation: `### Problem in one line

A messy list of intervals — merge every pair that overlaps.
~[1,3],[2,6],[8,10],[15,18]~ becomes ~[1,6],[8,10],[15,18]~.

### The boring way

- Compare every pair, merge, repeat until stable — **O(n^2)** with painful bookkeeping
- Fine for tiny inputs, dies on 10^5 intervals

### The smart idea: sort, then sweep one block

Think of **merging free meeting slots on your calendar**. Put every slot in start-time
order first. Now sweep left to right with one combined block:

- Next slot starts before the block ends? It joins the block — extend the end
- Next slot starts after? Seal the block, start a new one

After sorting by start, ==an interval can only overlap the LAST block== — that single fact
turns a pairwise mess into one clean pass.

Careful — extend with ~max(lastEnd, curEnd)~, not plain assignment. [1,10] followed by
[2,3] must keep end 10.

### Dry run

~[1,3] [2,6] [8,10] [15,18]~ (already sorted by start)

| cur | starts ≤ last end? | action | result so far |
|---|---|---|---|
| [1,3] | list empty | new block | [1,3] |
| [2,6] | 2 ≤ 3 → yes | extend end = max(3,6) = 6 | [1,6] |
| [8,10] | 8 ≤ 6 → no | new block | [1,6] [8,10] |
| [15,18] | 15 ≤ 10 → no | new block | [1,6] [8,10] [15,18] |

### Steps

1. Sort intervals by start
2. For each interval: if it overlaps the last block in the result → extend that block's
   end with ~max~
3. Otherwise push it as a new block

### Complexity

- **Time: O(n log n)** — the sort dominates; the sweep itself is O(n)
- **Space: O(n)** — the merged output list

> INTERVIEW: "Why max and not just assignment?" — [1,10],[2,3]: the second sits INSIDE the
> first, so the end must stay 10. This is the classic follow-up gotcha.`,
        explanationHi: `### Ek line mein problem

Bikhri hui intervals ki list — jo overlap kare use merge karo.
~[1,3],[2,6],[8,10],[15,18]~ ban jaata hai ~[1,6],[8,10],[15,18]~.

### Boring wala tarika

- Har pair compare karo, merge karo, jab tak stable na ho — **O(n^2)** aur bookkeeping ka
  dard
- Chhote input pe chalega, 10^5 intervals pe mar jaayega

### Smart idea: sort karo, phir ek block sweep

Socho **calendar ke free meeting slots merge kar rahe ho**. Pehle har slot ko start-time
order mein lagao. Ab left se right ek combined block ke saath sweep karo:

- Agla slot block khatam hone se pehle start? Block mein aa gaya — end extend karo
- Baad mein start? Block seal karo, naya block shuru karo

Start se sort ke baad ==interval sirf LAST block se hi overlap kar sakta hai== — yahi ek
fact pairwise mess ko ek clean pass bana deta hai.

Dhyan — end extend karo ~max(lastEnd, curEnd)~ se, plain assign nahi. [1,10] ke baad
[2,3] aaye to end 10 hi rehna chahiye.

### Dry run

~[1,3] [2,6] [8,10] [15,18]~ (start se already sorted)

| cur | last end se pehle start? | kaam | ab tak result |
|---|---|---|---|
| [1,3] | list khali | naya block | [1,3] |
| [2,6] | 2 ≤ 3 → haan | end = max(3,6) = 6 | [1,6] |
| [8,10] | 8 ≤ 6 → nahi | naya block | [1,6] [8,10] |
| [15,18] | 15 ≤ 10 → nahi | naya block | [1,6] [8,10] [15,18] |

### Steps

1. Intervals ko start se sort karo
2. Har interval ke liye: last block se overlap → us block ka end ~max~ se extend karo
3. Warna naye block ki tarah push karo

### Complexity

- **Time: O(n log n)** — sort heavy hai; sweep sirf O(n)
- **Space: O(n)** — merged output list

> INTERVIEW: "max kyun, assign kyun nahi?" — [1,10],[2,3]: doosra pehle ke ANDAR hai, to
> end 10 hi rehna chahiye. Yahi classic follow-up gotcha hai.`,
        diagram: `[1,3] [2,6] [8,10] [15,18]

[1,3] + [2,6] → [1,6]
[8,10] new (8 > 6)
[15,18] new

result: [1,6] [8,10] [15,18]`,
        memoryHook: `Sorted by start: join the club (start ≤ current end) or start a new club.`,
        hint: `After sorting by start, when does the next interval NOT overlap the previous?`,
        tags: 'dsa, intervals, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int[][] merge(int[][] intervals) {\n    Arrays.sort(intervals, (a, b) -> a[0] - b[0]);\n    List<int[]> res = new ArrayList<>();\n\n    for (int[] cur : intervals) {\n        if (!res.isEmpty() && cur[0] <= res.get(res.size() - 1)[1])\n            res.get(res.size() - 1)[1] =\n                Math.max(res.get(res.size() - 1)[1], cur[1]);\n        else\n            res.add(cur);\n    }\n    return res.toArray(new int[0][]);\n}',
      },
      {
        question: `Non-overlapping Intervals (LC 435) — minimum removals to make the rest disjoint.`,
        answer: `Greedy by **earliest end** (activity selection):

- Sort by end time
- Keep an interval if ~start ≥ last kept end~; otherwise remove it
- Whoever finishes earliest leaves the most room for others

==Sort by start FAILS: [1,100],[2,3],[4,5] → start-greedy removes two.== O(n log n).`,
        answerHi: `**Earliest end** se greedy (activity selection):

- End time se sort karo
- ~start ≥ last end~ → rakho; warna remove
- Jo jaldi khatam hota hai, wahi sabse zyada jagah chhodta hai

==Start se sort FAIL: [1,100],[2,3],[4,5] → start-greedy do hataata.== O(n log n).`,
        explanation: `### Problem in one line

Remove the **fewest** intervals so the survivors don't overlap.
~[1,100],[2,3],[4,5]~ → remove just ~[1,100]~, answer 1.

### The boring way

- Try removing every subset → 2^n
- Greedy by **start** feels natural but fails: keeping [1,100] forces you to drop BOTH
  [2,3] and [4,5] — 2 removals instead of 1

### The smart idea: keep whoever finishes first

This is the classic **activity selection** problem: one classroom, many classes, keep as
many as possible. The rule that provably wins:

==Keep the interval that FINISHES EARLIEST.== It blocks the least of the timeline, so the
most intervals can still fit after it.

- Sort by end time
- Walk through: keep if it starts at/after the last kept end, else remove it
- Back-to-back is fine — [2,3] and [3,5] don't overlap

### Dry run

~[1,100],[2,3],[4,5]~ → sort by end: [2,3], [4,5], [1,100]

| cur | start ≥ lastEnd? | action | lastEnd |
|---|---|---|---|
| [2,3] | 2 ≥ Long.MIN_VALUE → yes | keep | 3 |
| [4,5] | 4 ≥ 3 → yes | keep | 5 |
| [1,100] | 1 ≥ 5 → no | remove | 5 |

Removals = **1** ✓

### Steps

1. Sort intervals by **end** time
2. Track ~lastEnd~ (starts at ~Long.MIN_VALUE~)
3. Keep when ~cur.start ≥ lastEnd~ and update ~lastEnd = cur.end~; otherwise count a
   removal

### Complexity

- **Time: O(n log n)** — the sort; the sweep is O(n)
- **Space: O(1)** — two variables only

> INTERVIEW: "Why does sorting by start fail?" — [1,100],[2,3],[4,5]: the long interval
> hogs the whole timeline. Proof idea: exchange argument — swapping any kept interval for
> an earlier-ending one never reduces the count.`,
        explanationHi: `### Ek line mein problem

**Sabse kam** intervals hatao taaki bachche hue overlap na karein.
~[1,100],[2,3],[4,5]~ → sirf ~[1,100]~ hatao, answer 1.

### Boring wala tarika

- Har subset try karo → 2^n
- **Start** se greedy natural lagta hai par fail hota hai: [1,100] rakhne se [2,3] AUR
  [4,5] dono girte hain — 1 ki jagah 2 removal

### Smart idea: jo pehle khatam ho wahi rakho

Yeh classic **activity selection** hai: ek classroom, bahut classes, maximum count rakho.
Jo rule sabse zyada bharosa karta hai:

==Jo interval SABSE JALDI KHATAM hota hai wahi rakho.== Woh timeline ka sabse kam hissa
rokta hai, uske baad sabse zyada intervals fit ho sakte hain.

- End time se sort karo
- Walk karo: last kept end ke baad/us par start ho → rakho, warna remove
- Back-to-back allowed — [2,3] aur [3,5] overlap nahi karte

### Dry run

~[1,100],[2,3],[4,5]~ → end se sort: [2,3], [4,5], [1,100]

| cur | start ≥ lastEnd? | kaam | lastEnd |
|---|---|---|---|
| [2,3] | 2 ≥ Long.MIN_VALUE → haan | keep | 3 |
| [4,5] | 4 ≥ 3 → haan | keep | 5 |
| [1,100] | 1 ≥ 5 → nahi | remove | 5 |

Removals = **1** ✓

### Steps

1. Intervals ko **end** se sort karo
2. ~lastEnd~ track karo (shuru ~Long.MIN_VALUE~)
3. ~cur.start ≥ lastEnd~ → rakho aur ~lastEnd = cur.end~; warna removal count karo

### Complexity

- **Time: O(n log n)** — sort; sweep sirf O(n)
- **Space: O(1)** — sirf do variables

> INTERVIEW: "Start se sort kyun fail?" — [1,100],[2,3],[4,5]: lamba interval poori timeline
> zapt kar leta hai. Proof idea: exchange argument — kisi bhi kept interval ko
> early-ending se badalna count kabhi kam nahi karta.`,
        diagram: `sort by end: [2,3] [4,5] [1,100]

keep [2,3] → [4,5] starts 4 ≥ 3 keep → [1,100] removed

removals = 1`,
        memoryHook: `Whoever finishes earliest deserves the room.`,
        hint: `Which interval is always safe to keep — the one that ends earliest or starts earliest?`,
        tags: 'dsa, intervals, greedy, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int eraseOverlapIntervals(int[][] intervals) {\n    Arrays.sort(intervals, (a, b) -> a[1] - b[1]); // by END\n    int removed = 0;\n    long lastEnd = Long.MIN_VALUE;\n\n    for (int[] cur : intervals) {\n        if (cur[0] >= lastEnd) lastEnd = cur[1]; // keep\n        else removed++;\n    }\n    return removed;\n}',
      },
      {
        question: `Meeting Rooms (LC 252) — can one person attend all meetings (no overlaps)?`,
        answer: `One person, one calendar:

- Sort meetings by **start**
- If any meeting starts before the previous one ends → ~false~
- Back-to-back (start == prev end) is allowed

==Sorted intervals overlap ⟺ next.start < prev.end.== O(n log n).`,
        answerHi: `Ek banda, ek calendar:

- Meetings **start** se sort karo
- Koi meeting pichli khatam hone se pehle shuru → ~false~
- Back-to-back (start == pichla end) allowed hai

==Sorted intervals overlap ⟺ next.start < prev.end.== O(n log n).`,
        explanation: `### Problem in one line

Can one person attend **all** meetings? Only if no two overlap.
~[0,30],[5,10],[15,20]~ → no, answer ~false~.

### The boring way

- Compare every pair of meetings — O(n^2)

### The smart idea: walk your sorted calendar

Think of your own **calendar app**. It shows meetings in start order. Scrolling down, the
only clash you care about: does the next meeting begin before the current one ends?

- Sort by start time
- One linear scan: if ~cur.start < prev.end~ anywhere → clash → false
- ==Back-to-back is fine==: [5,10] then [10,20] is a legal day

### Dry run

~[0,30] [5,10] [15,20]~ (sorted by start)

| i | prev ends | cur starts | clash? |
|---|---|---|---|
| 1 | 30 | 5 | 5 < 30 → yes → **false** |

Try ~[5,10] [10,20]~: 10 < 10 → no clash → **true** ✓

### Steps

1. Sort intervals by start
2. For each ~i ≥ 1~: if ~intervals[i].start < intervals[i-1].end~ → return false
3. Return true

### Complexity

- **Time: O(n log n)** — sorting
- **Space: O(1)** — just the scan

> INTERVIEW: the instant follow-up is **Meeting Rooms II** (LC 253) — minimum number of
> rooms. Same sort, plus a min-heap of end times.`,
        explanationHi: `### Ek line mein problem

Kya ek banda SAARI meetings attend kar sakta hai? Tabhi jab koi do overlap na karein.
~[0,30],[5,10],[15,20]~ → nahi, answer ~false~.

### Boring wala tarika

- Har pair compare karo — O(n^2)

### Smart idea: sorted calendar pe walk

Apni **calendar app** ki tarah socho. Meetings start order mein dikhti hain. Scroll karte
jao, sirf ek hi clash dekhna hai: kya agli meeting current khatam hone se PEHLE shuru
hoti hai?

- Start time se sort karo
- Ek linear scan: kahin bhi ~cur.start < prev.end~ → clash → false
- ==Back-to-back allowed hai==: [5,10] ke baad [10,20] ek valid din hai

### Dry run

~[0,30] [5,10] [15,20]~ (start se sorted)

| i | pichli khatam | cur shuru | clash? |
|---|---|---|---|
| 1 | 30 | 5 | 5 < 30 → haan → **false** |

Ab ~[5,10] [10,20]~: 10 < 10 → nahi → **true** ✓

### Steps

1. Intervals start se sort karo
2. Har ~i ≥ 1~ pe: ~intervals[i].start < intervals[i-1].end~ → false return karo
3. True return karo

### Complexity

- **Time: O(n log n)** — sorting
- **Space: O(1)** — bas scan

> INTERVIEW: turant follow-up hota hai **Meeting Rooms II** (LC 253) — minimum rooms.
> Wahi sort, plus end times ka min-heap.`,
        diagram: `[0,30] [5,10] [15,20]

5 < 30 → overlap → false

[5,10] [10,20] → 10 ≤ 10 back-to-back → true`,
        memoryHook: `Sort by start; every meeting must wait for the previous to end.`,
        hint: `After sorting by start time, what single comparison detects an overlap?`,
        tags: 'dsa, intervals',
        difficulty: 'EASY',
        codeExample:
          'public boolean canAttendMeetings(int[][] intervals) {\n    Arrays.sort(intervals, (a, b) -> a[0] - b[0]);\n    for (int i = 1; i < intervals.length; i++)\n        if (intervals[i][0] < intervals[i - 1][1]) return false;\n    return true;\n}',
      },
      {
        question: `Meeting Rooms II (LC 253) — minimum number of rooms to host all meetings.`,
        answer: `Min-heap of **end times** = rooms currently busy:

- Sort meetings by start
- Before seating a meeting: if the earliest end (heap top) ≤ its start → reuse that room
  (~poll~)
- Push the new end; final heap size = rooms needed

==Heap top is the room that frees first.== O(n log n).`,
        answerHi: `**End times** ka min-heap = abhi busy rooms:

- Meetings start se sort karo
- Meeting baithane se pehle: earliest end (heap top) ≤ start → wahi room reuse (~poll~)
- Naya end push karo; end mein heap size = chahiye rooms

==Heap ka top = sabse jaldi free hone wala room.== O(n log n).`,
        explanation: `### Problem in one line

How many rooms so every meeting has one? ~[0,30],[5,10],[15,20]~ → 2 rooms.

### The boring way

- For each meeting, count how many others run at the same time — O(n^2)

### The smart idea: run the hotel front desk

Every room is a key; keys currently out = a **min-heap of END times**. A guest arrives
(next meeting, sorted by start):

- Peek at the key coming back the earliest (heap top = smallest end)
- Back before the guest arrives (top ≤ start)? → hand over that room (~poll~, reuse)
- Still busy? → issue a new room

At closing time, ==keys still out = rooms you needed== — the heap's final size.

### Dry run

~[0,30] [5,10] [15,20]~ (sorted by start)

| meeting | heap top ≤ start? | action | heap (ends) |
|---|---|---|---|
| [0,30] | heap empty | new room, push 30 | [30] |
| [5,10] | 30 ≤ 5 → no | new room, push 10 | [10, 30] |
| [15,20] | 10 ≤ 15 → yes | reuse (poll 10), push 20 | [20, 30] |

Heap size = **2** ✓

### Steps

1. Sort meetings by start time
2. For each meeting: if heap top ≤ its start → ~poll()~ (a room freed, reuse it)
3. ~offer~ this meeting's end time
4. Return heap size

### Complexity

- **Time: O(n log n)** — sort plus one heap operation per meeting
- **Space: O(n)** — worst case every meeting needs its own room

> INTERVIEW: the no-heap alternative — sort starts and ends into two arrays and walk both
> with a running counter (start → +1 room, end → −1 room). Same complexity, some people
> find it cleaner.`,
        explanationHi: `### Ek line mein problem

Kitne rooms chahiye taaki har meeting ko ek mile? ~[0,30],[5,10],[15,20]~ → 2 rooms.

### Boring wala tarika

- Har meeting ke liye gino kitni doosri us waqt chal rahi hain — O(n^2)

### Smart idea: hotel front desk chalao

Har room ek chaabi hai; bahar di hui chaabiyan = **END times ka min-heap**. Guest aata hai
(angli meeting, start se sorted):

- Sabse jaldi wapas aane wali chaabi dekho (heap top = smallest end)
- Guest ke aane se pehle wapas (top ≤ start)? → wahi room de do (~poll~, reuse)
- Abhi bhi busy? → naya room issue karo

Din khatam pe ==bahar wali chaabiyan = jitne rooms chahiye the== — yahi heap ka final
size hai.

### Dry run

~[0,30] [5,10] [15,20]~ (start se sorted)

| meeting | heap top ≤ start? | kaam | heap (ends) |
|---|---|---|---|
| [0,30] | heap khali | naya room, 30 push | [30] |
| [5,10] | 30 ≤ 5 → nahi | naya room, 10 push | [10, 30] |
| [15,20] | 10 ≤ 15 → haan | reuse (poll 10), 20 push | [20, 30] |

Heap size = **2** ✓

### Steps

1. Meetings start time se sort karo
2. Har meeting pe: heap top ≤ start → ~poll()~ (room free hua, reuse)
3. Is meeting ka end ~offer~ karo
4. Heap size return karo

### Complexity

- **Time: O(n log n)** — sort + har meeting ek heap operation
- **Space: O(n)** — worst case har meeting ka alag room

> INTERVIEW: heap ke bina version — starts aur ends do arrays mein sort karo, dono pe
> counter ke saath walk karo (start → +1 room, end → −1 room). Complexity same, kuch log
> ise zyada clean maante hain.`,
        diagram: `meetings: [0,30] [5,10] [15,20]

[0,30] → heap [30]
[5,10]: 5 < 30 → new room → heap [10,30]
[15,20]: 15 ≥ 10 → reuse → heap [20,30]

rooms = 2`,
        memoryHook: `Heap holds busy rooms; reuse whichever empties first.`,
        hint: `Which meeting should you compare against — the latest one or the earliest-ending one?`,
        tags: 'dsa, intervals, heap, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int minMeetingRooms(int[][] intervals) {\n    Arrays.sort(intervals, (a, b) -> a[0] - b[0]);\n    PriorityQueue<Integer> ends = new PriorityQueue<>(); // busy rooms\n\n    for (int[] m : intervals) {\n        if (!ends.isEmpty() && ends.peek() <= m[0])\n            ends.poll();                 // room freed — reuse\n        ends.offer(m[1]);\n    }\n    return ends.size();\n}',
      },
      {
        question: `Minimum Interval to Include Each Query (LC 1851) — for each query q, the size of the smallest interval containing q.`,
        answer: `Sort intervals by start; sort queries ascending (keep original indices).

For each query ~q~:
- Add every interval with ~start ≤ q~ to a min-heap keyed by **size**
- Pop the top while its ~end < q~ (expired)
- Answer = top's size, or −1 if heap empty

==Activate by start, retire by end, read the narrowest.== O((n+q) log(n+q)).`,
        answerHi: `Intervals start se sort; queries bhi ascending sort (original indices yaad rakho).

Har query ~q~ pe:
- ~start ≤ q~ wale har interval ko min-heap mein daalo (**size** key)
- Jab tak top ka ~end < q~ — pop (expire)
- Answer = top ka size, heap khali to −1

==Start se activate, end se retire, sabse narrow se answer.== O((n+q) log(n+q)).`,
        explanation: `### Problem in one line

For each query ~q~, find the **smallest** interval that contains it
(size = end − start + 1). No interval contains q → −1.
~intervals = [1,4],[2,4],[3,6],[4,8]~, ~queries = [2,3,4,7]~ → ~[3,3,3,5]~.

### The boring way

- For each query, scan all n intervals → **O(n·q)**
- n and q both up to 10^5 → up to 10^10 checks. Instant TLE

### The smart idea: gates along the number line

Sort the queries and picture them as a **parade marching left → right along the number
line**. Every interval is a **gate**:

- The gate OPENS when the parade reaches its start → push it into a min-heap keyed by
  SIZE
- The gate CLOSES once the parade passes its end → it can't contain any later query,
  pop it out

At any moment the candidates are exactly the open gates, and you want ==the narrowest one==. Two facts keep it cheap:

- Queries are sorted, so the "open" pointer only moves forward — each interval is pushed
  exactly once
- Closed gates are popped lazily from the top — each interval is removed at most once

Sorting the queries offline (keeping their original indices) is the move that unlocks
everything.

### Dry run

intervals sorted: [1,4],[2,4],[3,6],[4,8] — sizes 4, 3, 4, 5

| q | gates added (size) | expired (end < q)? | heap sizes | answer |
|---|---|---|---|---|
| 2 | [1,4]→4, [2,4]→3 | no | 4, 3 | **3** |
| 3 | [3,6]→4 | no | 4, 3, 4 | **3** |
| 4 | [4,8]→5 | no | 4, 3, 4, 5 | **3** |
| 7 | — | ends 4, 4, 6 all < 7 → popped | 5 | **5** |

Result: ~[3,3,3,5]~ ✓

### Steps

1. Sort intervals by start; sort ~{query, index}~ pairs ascending
2. For each query: push every interval with ~start ≤ q~ as ~{size, end}~
3. Pop the heap while the top's ~end < q~ (it no longer contains q)
4. Store ~top.size~ (or −1) at the query's ORIGINAL index

### Complexity

- **Time: O((n+q) log(n+q))** — two sorts; each interval pushed and popped at most once
- **Space: O(n + q)** — the heap plus the indexed query array

> INTERVIEW: "Why is lazy deletion fine?" — we only read the top AFTER popping every
> expired top, so a stale entry deeper in the heap can never be chosen; and each entry is
> pushed and popped at most once, so the cost stays amortized.`,
        explanationHi: `### Ek line mein problem

Har query ~q~ ke liye usko contain karne wala **smallest** interval dhundo
(size = end − start + 1). Koi interval contain nahi karta → −1.
~intervals = [1,4],[2,4],[3,6],[4,8]~, ~queries = [2,3,4,7]~ → ~[3,3,3,5]~.

### Boring wala tarika

- Har query ke liye saare n intervals scan karo → **O(n·q)**
- n aur q dono 10^5 tak → 10^10 checks tak. Seedha TLE

### Smart idea: number line pe gates

Queries ko sort karke socho — ek **parade number line pe left → right chal rahi hai**.
Har interval ek **gate** hai:

- Parade jab uske start pe pahunchti hai → gate KHULTA hai → min-heap mein push karo,
  SIZE key ke saath
- Parade end ke aage nikal jaaye → gate BAND — wo kisi later query ko contain nahi kar
  sakta, pop karo

Har moment pe candidates = khule gates, aur chahiye ==sabse narrow wala==. Do facts ise
sasta rakhte hain:

- Queries sorted hain, to "open" pointer sirf aage badhta hai — har interval exactly ek
  baar push hota hai
- Band gates lazily top se pop hote hain — har interval max ek baar remove hota hai

Queries ko offline sort karna (original indices yaad rakh ke) hi asli enabler hai.

### Dry run

intervals sorted: [1,4],[2,4],[3,6],[4,8] — sizes 4, 3, 4, 5

| q | gates add (size) | expire (end < q)? | heap sizes | answer |
|---|---|---|---|---|
| 2 | [1,4]→4, [2,4]→3 | nahi | 4, 3 | **3** |
| 3 | [3,6]→4 | nahi | 4, 3, 4 | **3** |
| 4 | [4,8]→5 | nahi | 4, 3, 4, 5 | **3** |
| 7 | — | ends 4, 4, 6 sab < 7 → pop | 5 | **5** |

Result: ~[3,3,3,5]~ ✓

### Steps

1. Intervals start se sort karo; ~{query, index}~ pairs ascending sort karo
2. Har query pe: ~start ≤ q~ wala har interval ~{size, end}~ bana ke push karo
3. Jab tak top ka ~end < q~ — heap se pop (ab wo q contain nahi karta)
4. ~top.size~ (ya −1) query ke ORIGINAL index pe store karo

### Complexity

- **Time: O((n+q) log(n+q))** — do sorts; har interval max ek baar push/pop
- **Space: O(n + q)** — heap + indexed queries

> INTERVIEW: "Lazy deletion theek kyun hai?" — hum top pe sabse pehle saare expire hue
> pop karte hain, to heap ke andar pada stale entry kabhi chuna hi nahi jaata; aur har
> entry max ek baar push/pop hoti hai, to cost amortized hi rehti hai.`,
        diagram: `intervals: [1,4] [2,4] [3,6] [4,8]
queries:   [2, 3, 4, 7]

q=2: alive [1,4],[2,4]       sizes 4,3     -> 3
q=3: alive [1,4],[2,4],[3,6] sizes 4,3,4   -> 3
q=4: all four alive          sizes 4,3,4,5 -> 3
q=7: only [4,8] survives     size 5        -> 5

answer: [3, 3, 3, 5]`,
        memoryHook: `Open doors as queries pass their start, close doors past their end, read the narrowest open door.`,
        hint: `How can you handle "start ≤ q" and "q ≤ end" as two separate mechanical steps?`,
        tags: 'dsa, intervals, heap',
        difficulty: 'HARD',
        codeExample:
          'public int[] minInterval(int[][] intervals, int[] queries) {\n    Arrays.sort(intervals, (a, b) -> a[0] - b[0]);\n    int[][] qi = new int[queries.length][2];\n    for (int i = 0; i < queries.length; i++) qi[i] = new int[]{queries[i], i};\n    Arrays.sort(qi, (a, b) -> a[0] - b[0]);\n\n    // heap: {size, end}\n    PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> a[0] - b[0]);\n    int[] res = new int[queries.length];\n    int i = 0;\n\n    for (int[] q : qi) {\n        while (i < intervals.length && intervals[i][0] <= q[0]) {\n            heap.offer(new int[]{intervals[i][1] - intervals[i][0] + 1, intervals[i][1]});\n            i++;\n        }\n        while (!heap.isEmpty() && heap.peek()[1] < q[0]) heap.poll(); // expired\n        res[q[1]] = heap.isEmpty() ? -1 : heap.peek()[0];\n    }\n    return res;\n}',
      },
    ],
  },
]
