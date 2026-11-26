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
        question: `Binary Search (LC 704) — find target index in a sorted array in O(log n).`,
        answer: `Sorted array → keep cutting the **search window** in half:

- ~mid = l + (r - l) / 2~ (the overflow-safe midpoint)
- ~nums[mid]~ smaller than target → ~l = mid + 1~; bigger → ~r = mid - 1~
- Found → return ~mid~; window empty → ~-1~

==O(log n) time, O(1) space.==`,
        answerHi: `Sorted array hai to **search window** aadha karte jao:

- ~mid = l + (r - l) / 2~ (overflow-safe midpoint)
- ~nums[mid]~ target se chhota → ~l = mid + 1~; bada → ~r = mid - 1~
- Mil gaya → ~mid~ return; window khatam → ~-1~

==O(log n) time, O(1) space.==`,
        explanation: `### Problem in one line

Given a **sorted** array ~nums = [-1, 0, 3, 5, 9, 12]~ and ~target = 9~, return the **index** of the target. Here that is index ~4~. If it is not present, return ~-1~.

### The boring way

- Check elements one by one — **O(n)**
- It works, but it ignores the biggest gift: the array is **already sorted**
- A sorted array is basically shouting: "binary search me!"

### The smart idea: the phone book trick

Think of a **phone book** (or a dictionary). You open it in the middle. The name you want comes later? Tear off the left half. Comes earlier? Tear off the right half. Every page you open cuts the remaining pages in **half**.

Same here:
- Look at the **middle** element
- Middle too small? The answer is on the **right** — throw the left half away
- Middle too big? Throw the **right** half away
- ==Each check removes half of whatever is left==

### Dry run

~nums = [-1, 0, 3, 5, 9, 12]~, ~target = 9~

| step | l | r | mid | nums[mid] | decision |
|---|---|---|-----|-----------|----------|
| 1 | 0 | 5 | 2 | 3 | 3 < 9 → l = 3 |
| 2 | 3 | 5 | 4 | 9 | ==found → return 4== |

2 steps for 6 elements. For 1 million elements? About 20 steps.

### Steps

1. Start with ~l = 0~, ~r = n - 1~
2. While ~l <= r~, compute ~mid = l + (r - l) / 2~
3. ~nums[mid]~ equals target → return ~mid~
4. ~nums[mid] < target~ → ~l = mid + 1~ (answer is right)
5. Else ~r = mid - 1~ (answer is left)
6. Loop ends → return ~-1~

### Complexity

- **Time: O(log n)** — the window halves every step
- **Space: O(1)** — just three variables

> INTERVIEW: "Why ~l + (r - l) / 2~ and not ~(l + r) / 2~?" — in Java, ~l + r~ can overflow ~int~ when both
> are near 2^31. The subtraction version stays safe. Mention this gotcha proactively — it scores points.`,
        explanationHi: `### Ek line mein problem

Sorted array ~nums = [-1, 0, 3, 5, 9, 12]~ aur ~target = 9~. Target ka **index** return karo — yahan index ~4~. Target hai hi nahi to ~-1~.

### Boring wala tarika

- Ek-ek karke sab elements check karo — **O(n)**
- Chal jaata hai, par sorted hone ka tohfa waste kar dete ho
- Sorted array chilla ke bolta hai: "mujhpe binary search maaro!"

### Smart idea: phone book trick

**Phone book** socho (ya dictionary). Beech mein kholo. Naam aage aata hai? Left aadha phaad do. Peeche aata hai? Right aadha phaad do. Har khulne pe bache pages **aadhe** ho jaate hain.

Wahi yahan:
- **Beech** ka element dekho
- Beech wala chhota? Answer **right** mein hoga — left half phenk do
- Bada? **Right** half phenk do
- ==Har check pe jo bacha hai uska aadha chala jaata hai==

### Dry run

~nums = [-1, 0, 3, 5, 9, 12]~, ~target = 9~

| step | l | r | mid | nums[mid] | faisla |
|---|---|---|-----|-----------|--------|
| 1 | 0 | 5 | 2 | 3 | 3 < 9 → l = 3 |
| 2 | 3 | 5 | 4 | 9 | ==mil gaya → return 4== |

6 elements ke liye 2 step. 1 million elements ke liye? Bas 20 step.

### Steps

1. ~l = 0~, ~r = n - 1~ se shuru karo
2. ~l <= r~ tak, ~mid = l + (r - l) / 2~ nikalo
3. ~nums[mid]~ target ke barabar → ~mid~ return karo
4. ~nums[mid] < target~ → ~l = mid + 1~ (answer right mein)
5. Warna ~r = mid - 1~ (answer left mein)
6. Loop khatam → ~-1~ return karo

### Complexity

- **Time: O(log n)** — window har step pe aadhi ho jaati hai
- **Space: O(1)** — bas teen variables

> INTERVIEW: "~(l + r) / 2~ ki jagah ~l + (r - l) / 2~ kyun?" — Java mein ~l + r~ dono bade hone pe ~int~
> overflow kar sakta hai. Subtraction wala version safe hai. Yeh gotcha khud bol dena — points milte hain.`,
        diagram: `nums = [-1, 0, 3, 5, 9, 12], target = 9

  -1   0   3   5   9   12
   L       M           R    nums[2]=3 < 9 → L = 3

  -1   0   3   5   9   12
               L   M   R    nums[4]=9 → found, index 4`,
        memoryHook: `Cut the world in half every step — 1 million elements die in 20 steps.`,
        hint: `What comparison at mid tells you which half can be thrown away right now?`,
        tags: 'dsa, binary-search, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public int search(int[] nums, int target) {\n    int l = 0, r = nums.length - 1;\n    while (l <= r) {\n        int mid = l + (r - l) / 2; // overflow-safe\n        if (nums[mid] == target) return mid;\n        if (nums[mid] < target) l = mid + 1;\n        else r = mid - 1;\n    }\n    return -1;\n}',
      },
      {
        question: `Search a 2D Matrix (LC 74) — each row sorted, first element of row > last of previous row. Find target in O(log(m*n)).`,
        answer: `Rows are stacked in increasing order, so the matrix is secretly **one sorted array** of ~m * n~ cells:

- Run ONE binary search on virtual indices ~0..m*n - 1~
- Convert: ~row = idx / n~, ~col = idx % n~
- No copying, no per-row searches

==O(log(m*n)) time, O(1) space.==`,
        answerHi: `Rows order mein stacked hain — matlab poora matrix chupke se **ek sorted array** hai (~m * n~ cells):

- Virtual indices ~0..m*n - 1~ pe EK binary search
- Convert karo: ~row = idx / n~, ~col = idx % n~
- Na copy, na har row pe alag search

==O(log(m*n)) time, O(1) space.==`,
        explanation: `### Problem in one line

A matrix where **each row is sorted**, and every row starts after the previous row's last element. Find if ~target = 16~ exists in a 3x4 matrix — in ~O(log(m*n))~.

### The boring way

- Binary search **every row** one by one → ~O(m log n)~
- Or scan all cells → ~O(m*n)~
- Both ignore the real hint: the rows are **stacked in order**

### The smart idea: one hidden sorted list

Think of **train coaches** numbered 1 to 12 — the numbers just keep rising as you walk. This matrix is the same: read row by row, values only go **up**.

So pretend the matrix is one long sorted list of ~m * n~ cells. ==You never actually flatten it== — you just do index math:
- Virtual index ~idx~ → row ~idx / n~, column ~idx % n~
- Example: ~idx = 6~ in a 4-column matrix → row ~6/4 = 1~, col ~6%4 = 2~ → value 16

### Dry run

Matrix (m=3 rows, n=4 cols), ~target = 16~. Virtual array: 1 3 5 7 10 11 **16** 20 23 30 34 60.

| step | l | r | mid | (row, col) | val | decision |
|---|---|---|-----|------------|-----|----------|
| 1 | 0 | 11 | 5 | (1, 1) | 11 | 11 < 16 → l = 6 |
| 2 | 6 | 11 | 8 | (2, 0) | 23 | 23 > 16 → r = 7 |
| 3 | 6 | 7 | 6 | (1, 2) | 16 | ==match → return true== |

### Steps

1. ~l = 0~, ~r = m*n - 1~ (the virtual ends)
2. ~mid = l + (r - l) / 2~
3. Read ~val = matrix[mid / n][mid % n]~
4. Equal → ~true~; smaller → ~l = mid + 1~; bigger → ~r = mid - 1~
5. Window empty → ~false~

### Complexity

- **Time: O(log(m*n))** — one binary search over m*n virtual cells
- **Space: O(1)** — index math only, no copy

> INTERVIEW: "What if rows AND columns are sorted separately (LC 240)?" — the stacking rule is gone, so it
> is a different problem: start at the top-right corner and walk left/down — O(m+n).`,
        explanationHi: `### Ek line mein problem

Matrix jisme **har row sorted** hai, aur har row apne se pichli row ke last element ke baad shuru hoti hai. 3x4 matrix mein ~target = 16~ hai ya nahi — ~O(log(m*n))~ mein batao.

### Boring wala tarika

- Har row pe alag binary search → ~O(m log n)~
- Ya poora scan → ~O(m*n)~
- Dono asli hint ko ignore karte hain: rows **order mein stacked** hain

### Smart idea: ek chhupi hui sorted list

**Train ke coaches** socho — 1 se 12 tak numbered, chalte chalte numbers bas badhte hain. Yeh matrix wahi hai: row by row padho to values sirf **upar** jaati hain.

To maan lo matrix ek lambi sorted list hai (~m * n~ cells). ==Asli mein flatten nahi karna== — bas index math karo:
- Virtual index ~idx~ → row ~idx / n~, column ~idx % n~
- Example: 4 columns mein ~idx = 6~ → row ~6/4 = 1~, col ~6%4 = 2~ → value 16

### Dry run

Matrix (m=3, n=4), ~target = 16~. Virtual array: 1 3 5 7 10 11 **16** 20 23 30 34 60.

| step | l | r | mid | (row, col) | val | faisla |
|---|---|---|-----|------------|-----|--------|
| 1 | 0 | 11 | 5 | (1, 1) | 11 | 11 < 16 → l = 6 |
| 2 | 6 | 11 | 8 | (2, 0) | 23 | 23 > 16 → r = 7 |
| 3 | 6 | 7 | 6 | (1, 2) | 16 | ==match → return true== |

### Steps

1. ~l = 0~, ~r = m*n - 1~ (virtual ends)
2. ~mid = l + (r - l) / 2~
3. ~val = matrix[mid / n][mid % n]~ padho
4. Barabar → ~true~; chhota → ~l = mid + 1~; bada → ~r = mid - 1~
5. Window khatam → ~false~

### Complexity

- **Time: O(log(m*n))** — m*n virtual cells pe ek binary search
- **Space: O(1)** — sirf index math, koi copy nahi

> INTERVIEW: "Agar rows aur columns alag-alag sorted hon (LC 240)?" — stacking rule gayab, to problem hi
> alag hai: top-right corner se walk karo — O(m+n).`,
        diagram: `matrix:  1  3  5  7      virtual 1D array (12 cells):
        10 11 16 20      1 3 5 7 10 11 16 20 23 30 34 60
        23 30 34 60

idx 5 → row 5/4 = 1, col 5%4 = 1 → matrix[1][1] = 11`,
        memoryHook: `A sorted matrix with stacked rows is just a sorted array wearing a matrix costume.`,
        hint: `If you numbered every cell 0..m*n-1 reading row by row, how do you convert a number back to (row, col)?`,
        tags: 'dsa, binary-search, matrix',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean searchMatrix(int[][] matrix, int target) {\n    int m = matrix.length, n = matrix[0].length;\n    int l = 0, r = m * n - 1;\n    while (l <= r) {\n        int mid = l + (r - l) / 2;\n        int val = matrix[mid / n][mid % n];\n        if (val == target) return true;\n        if (val < target) l = mid + 1;\n        else r = mid - 1;\n    }\n    return false;\n}',
      },
      {
        question: `Koko Eating Bananas (LC 875) — minimum eating speed k so Koko finishes all piles within h hours.`,
        answer: `No array to search? **Search the answer itself** — speed ~1..max(piles)~:

- ~hours(speed) = sum of ceil(pile / speed)~ — is it ≤ h?
- Faster speed → fewer hours (monotonic), so binary search is legal
- Find the ==smallest speed that finishes in h hours==

O(n log max) time, O(1) space.`,
        answerHi: `Array search nahi karni — **answer pe search karo**: speed ~1..max(piles)~:

- ~hours(speed) = sum of ceil(pile / speed)~ — kya woh h se kam-barabar hai?
- Speed badhi → hours ghati (monotonic) — binary search legal
- ==Sabse chhoti valid speed== dhundo

O(n log max) time, O(1) space.`,
        explanation: `### Problem in one line

Koko eats bananas. A pile of size ~p~ at speed ~k~ takes ~ceil(p / k)~ hours. Given ~piles = [3, 6, 7, 11]~ and ~h = 8~ hours, find the **minimum speed** that finishes everything in time. Here the answer is ~4~.

### The boring way

- Try speed 1, then 2, then 3... check every speed one by one
- Each check walks all piles: ~O(max(piles) * n)~
- Max pile can be 10^9 — the bananas rot before this finishes

### The smart idea: search the answer, not the array

Think of picking a **bike speed** for a fixed delivery route:
- Ride faster → fewer hours. Always.
- Ride slower → more hours. Always.

That one-direction behaviour is called **monotonic** — and it is exactly what binary search needs. ==No sorted array required — the answer range 1..max(piles) IS your array.==

- If a speed is fast enough, every faster speed also works (all YES)
- If it is too slow, every slower speed also fails (all NO)
- NO NO NO | YES YES YES — find the first YES

### Dry run

~piles = [3, 6, 7, 11]~, ~h = 8~. First the landscape (hours needed at each speed):

~~~
speed:   1   2   3   4   5   6  ...  11
hours:  27  15  10   8   8   6       4
fits?    N   N   N   Y   Y   Y       Y
~~~

Now the actual binary search:

| step | lo | hi | mid (speed) | hours | fits? | move |
|---|---|---|-----|-------|-------|------|
| 1 | 1 | 11 | 6 | 6 | yes | hi = 6 |
| 2 | 1 | 6 | 3 | 10 | no | lo = 4 |
| 3 | 4 | 6 | 5 | 8 | yes | hi = 5 |
| 4 | 4 | 5 | 4 | 8 | yes | hi = 4 |
| — | 4 | 4 | — | — | — | ==lo = hi → answer 4== |

Double-check speed 4: ~ceil(3/4) + ceil(6/4) + ceil(7/4) + ceil(11/4) = 1+2+2+3 = 8~ hours ≤ 8 ✓

### Steps

1. Range: ~lo = 1~, ~hi = max(piles)~
2. Take mid speed; compute total hours with **ceiling division** ~(p + mid - 1) / mid~
3. Hours ≤ h? This speed works — maybe slower also works → ~hi = mid~
4. Hours > h? Too slow → ~lo = mid + 1~
5. Loop while ~lo < hi~; return ~lo~

### Complexity

- **Time: O(n log max)** — each check walks all piles, and there are ~log max~ checks
- **Space: O(1)** — a few variables

> INTERVIEW: "Name the pattern." — **binary search on the answer space**. The same skeleton solves
> Ship Packages (LC 1011), Split Array Largest Sum (LC 410) and Sqrt(x) (LC 69). Saying the name is half the credit.`,
        explanationHi: `### Ek line mein problem

Koko kela khaati hai. Speed ~k~ pe pile ~p~ khatam karne mein ~ceil(p / k)~ hours lagte hain. ~piles = [3, 6, 7, 11]~, ~h = 8~ — **minimum speed** batao jo sab time mein khatam kar de. Answer: ~4~.

### Boring wala tarika

- Speed 1, phir 2, phir 3... ek-ek karke sab check karo
- Har check mein saare piles gino: ~O(max(piles) * n)~
- Max pile 10^9 tak ho sakti hai — itne time mein kela sad jaata

### Smart idea: array nahi, answer search karo

**Delivery bike ki speed** socho — route fixed hai:
- Tez chalao → hours kam. Hamesha.
- Dheere chalao → hours zyada. Hamesha.

Isi one-direction behaviour ko **monotonic** kehte hain — aur binary search ko bas yehi chahiye. ==Sorted array ki zaroorat nahi — answer range 1..max(piles) HI tumhara array hai.==

- Speed kaafi hai → usse tez sab chalenge (sab YES)
- Speed slow hai → usse slow sab fail (sab NO)
- NO NO NO | YES YES YES — pehla YES dhundo

### Dry run

~piles = [3, 6, 7, 11]~, ~h = 8~. Pehle landscape dekho (har speed pe hours):

~~~
speed:   1   2   3   4   5   6  ...  11
hours:  27  15  10   8   8   6       4
fits?    N   N   N   Y   Y   Y       Y
~~~

Ab asli binary search:

| step | lo | hi | mid (speed) | hours | fits? | move |
|---|---|---|-----|-------|-------|------|
| 1 | 1 | 11 | 6 | 6 | haan | hi = 6 |
| 2 | 1 | 6 | 3 | 10 | nahi | lo = 4 |
| 3 | 4 | 6 | 5 | 8 | haan | hi = 5 |
| 4 | 4 | 5 | 4 | 8 | haan | hi = 4 |
| — | 4 | 4 | — | — | — | ==lo = hi → answer 4== |

Speed 4 check karo: ~ceil(3/4) + ceil(6/4) + ceil(7/4) + ceil(11/4) = 1+2+2+3 = 8~ hours ≤ 8 ✓

### Steps

1. Range: ~lo = 1~, ~hi = max(piles)~
2. Mid speed pe total hours nikalo — **ceiling division** ~(p + mid - 1) / mid~
3. Hours ≤ h? Speed valid hai, par aur slow bhi chal sakta hai → ~hi = mid~
4. Hours > h? Too slow → ~lo = mid + 1~
5. ~lo < hi~ tak loop; ~lo~ return karo

### Complexity

- **Time: O(n log max)** — har check saare piles pe chalta hai, checks ~log max~ baar
- **Space: O(1)** — bas kuch variables

> INTERVIEW: "Pattern ka naam?" — **binary search on the answer space**. Yehi skeleton Ship Packages
> (LC 1011), Split Array Largest Sum (LC 410) aur Sqrt(x) (LC 69) solve karta hai. Naam bolna aadha credit hai.`,
        diagram: `piles = [3, 6, 7, 11], h = 8

speed:    1   2   3   4   5   6  ...  11
hours:   27  15  10   8   8   6       4
fits?     N   N   N   Y   Y   Y       Y
                      ↑ leftmost YES = 4`,
        memoryHook: `If "more is always enough", binary search the "how much".`,
        hint: `As speed increases, total hours only fall — why does that monotonic rule make binary search legal?`,
        tags: 'dsa, binary-search, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int minEatingSpeed(int[] piles, int h) {\n    int lo = 1, hi = 0;\n    for (int p : piles) hi = Math.max(hi, p);\n    while (lo < hi) {\n        int mid = lo + (hi - lo) / 2;\n        long hours = 0;\n        for (int p : piles) hours += (p + mid - 1L) / mid; // ceil\n        if (hours <= h) hi = mid;      // feasible → try slower\n        else lo = mid + 1;             // too slow → speed up\n    }\n    return lo;\n}',
      },
      {
        question: `Find Minimum in Rotated Sorted Array (LC 153) — sorted array rotated at unknown pivot; find the min in O(log n).`,
        answer: `Rotated array → compare ~nums[mid]~ with ~nums[r]~:

- ~nums[mid] > nums[r]~ → the break (minimum) hides in the **right** half → ~l = mid + 1~
- Else right half is clean → min is at mid or left → ~r = mid~
- Loop while ~l < r~; ==when they meet, that index is the minimum==

O(log n) time, O(1) space.`,
        answerHi: `Rotated array → ~nums[mid]~ ko ~nums[r]~ se compare karo:

- ~nums[mid] > nums[r]~ → break (minimum) **right** half mein → ~l = mid + 1~
- Warna right half clean → minimum mid pe ya left → ~r = mid~
- ~l < r~ tak loop; ==dono mil jayein to wahi minimum hai==

O(log n) time, O(1) space.`,
        explanation: `### Problem in one line

A sorted array was **rotated** at some hidden point: ~[4, 5, 6, 7, 0, 1, 2]~ (originally ~[0, 1, 2, 4, 5, 6, 7]~). Find the smallest element — here ~0~ — in ~O(log n)~.

### The boring way

- Scan everything and track the minimum — **O(n)**
- Correct, but the array is still "half sorted" — there is structure to exploit

### The smart idea: hunt the broken joint

Think of a **row of lockers** with rising numbers. Someone lifted a block and dropped it at the front. Now there is exactly **one broken joint** — the spot where numbers suddenly drop. The minimum sits right at that joint.

Find it fast by comparing ~nums[mid]~ with ~nums[r]~:
- ~nums[mid] > nums[r]~ → the drop is **right of mid** → search right (~l = mid + 1~)
- ~nums[mid] < nums[r]~ → mid-to-right rises cleanly → ==the minimum is at mid or to its left== → keep mid alive (~r = mid~)

Careful: compare with ~nums[r]~, not ~nums[l]~ — the left-end comparison gives ambiguous answers.

### Dry run

~nums = [4, 5, 6, 7, 0, 1, 2]~

| step | l | r | mid | compare | meaning | move |
|---|---|---|-----|---------|---------|------|
| 1 | 0 | 6 | 3 | 7 > 2 | drop is right of mid | l = 4 |
| 2 | 4 | 6 | 5 | 1 < 2 | right half clean | r = 5 |
| 3 | 4 | 5 | 4 | 0 < 1 | right half clean | r = 4 |
| — | 4 | 4 | — | — | pointers meet | ==min = nums[4] = 0== |

### Steps

1. ~l = 0~, ~r = n - 1~
2. While ~l < r~, take ~mid = l + (r - l) / 2~
3. ~nums[mid] > nums[r]~ → minimum is right → ~l = mid + 1~
4. Else minimum is mid-or-left → ~r = mid~ (keep mid alive!)
5. Loop ends → return ~nums[l]~

### Complexity

- **Time: O(log n)** — the window halves each step
- **Space: O(1)** — two pointers only

> INTERVIEW: "What if duplicates are allowed (LC 154)?" — when ~nums[l]~, ~nums[mid]~, ~nums[r]~ are all
> equal you cannot tell the halves apart; shrink both ends, and the worst case becomes O(n).`,
        explanationHi: `### Ek line mein problem

Sorted array kisi point pe **rotate** ho gayi: ~[4, 5, 6, 7, 0, 1, 2]~ (asli mein ~[0, 1, 2, 4, 5, 6, 7]~). Sabse chhota element — yahan ~0~ — ~O(log n)~ mein dhundo.

### Boring wala tarika

- Poora scan karo, minimum track karo — **O(n)**
- Chal jaata hai, par array "aadhi sorted" hai — structure use karo

### Smart idea: toota hua joint dhoondo

**Lockers ki row** socho — numbers badhte hue. Kisi ne ek block utha ke aage laga diya. Ab bas ek **joint toota hai** — jahan numbers achanak gire. Minimum wahin baitha hai.

Jaldi nikalne ke liye ~nums[mid]~ ko ~nums[r]~ se compare karo:
- ~nums[mid] > nums[r]~ → girawat **mid ke right** mein → right dhoondo (~l = mid + 1~)
- ~nums[mid] < nums[r]~ → mid se right tak sab clean badhta hai → ==minimum mid pe ya uske left mein== → mid zinda rakho (~r = mid~)

Dhyan: ~nums[r]~ se compare karo, ~nums[l]~ se nahi — left wala comparison dhoka deta hai.

### Dry run

~nums = [4, 5, 6, 7, 0, 1, 2]~

| step | l | r | mid | compare | matlab | move |
|---|---|---|-----|---------|--------|------|
| 1 | 0 | 6 | 3 | 7 > 2 | drop mid ke right mein | l = 4 |
| 2 | 4 | 6 | 5 | 1 < 2 | right half clean | r = 5 |
| 3 | 4 | 5 | 4 | 0 < 1 | right half clean | r = 4 |
| — | 4 | 4 | — | — | dono mil gaye | ==min = nums[4] = 0== |

### Steps

1. ~l = 0~, ~r = n - 1~
2. ~l < r~ tak, ~mid = l + (r - l) / 2~
3. ~nums[mid] > nums[r]~ → minimum right mein → ~l = mid + 1~
4. Warna minimum mid-ya-left → ~r = mid~ (mid zinda rakho!)
5. Loop khatam → ~nums[l]~ return karo

### Complexity

- **Time: O(log n)** — window har step pe aadhi
- **Space: O(1)** — bas do pointers

> INTERVIEW: "Duplicates ho to (LC 154)?" — jab ~nums[l]~, ~nums[mid]~, ~nums[r]~ teeno barabar hon,
> halves pehchana nahi ja sakta; dono ends shrink karo — worst case O(n).`,
        diagram: `nums = [4,5,6,7,0,1,2]

 4  5  6  7  0  1  2
 L        M        R    7 > 2 → break right → L = M+1
 → converge to index 4 → min 0`,
        memoryHook: `mid vs right: mid bigger → break on the right; mid smaller → keep mid alive.`,
        hint: `If nums[mid] > nums[right], can the minimum still be hiding in the left half?`,
        tags: 'dsa, binary-search, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int findMin(int[] nums) {\n    int l = 0, r = nums.length - 1;\n    while (l < r) {\n        int mid = l + (r - l) / 2;\n        if (nums[mid] > nums[r]) l = mid + 1; // break is to the right\n        else r = mid;                         // min is mid or left\n    }\n    return nums[l];\n}',
      },
      {
        question: `Search in Rotated Sorted Array (LC 33) — find target in a rotated sorted array in O(log n).`,
        answer: `At every ~mid~, **one half is guaranteed sorted**:

- ~nums[l] <= nums[mid]~ → left half sorted: target in ~[nums[l], nums[mid])~? go left, else right
- Otherwise right half sorted: target in ~(nums[mid], nums[r]]~? go right, else left
- ==Sorted half + range check → which side survives==

O(log n) time, O(1) space.`,
        answerHi: `Har ~mid~ pe **ek half PAKKA sorted** hota hai:

- ~nums[l] <= nums[mid]~ → left sorted: target ~[nums[l], nums[mid])~ mein? left jao, warna right
- Warna right sorted: target ~(nums[mid], nums[r]]~ mein? right jao, warna left
- ==Sorted half + range check → kaunsa side bachega==

O(log n) time, O(1) space.`,
        explanation: `### Problem in one line

~nums = [4, 5, 6, 7, 0, 1, 2]~ is a sorted array rotated once. Find ~target = 0~ in ~O(log n)~. Here the answer is index ~4~.

### The boring way

- Linear scan — O(n)
- Or find the rotation point first, then run two plain binary searches — correct but twice the code
- One clean loop can do both jobs

### The smart idea: one half is always your friend

Think of **two shelves of sorted files** joined at a weird angle. At any middle point, one shelf is still perfectly in order — the mess is only on the other side.

So at every step:
1. Check ~nums[l] <= nums[mid]~ → the **left half is sorted**
2. A sorted half answers a range question instantly: "is the target inside my sorted stretch?"
3. ==Yes → search that half. No → the target must be in the messy half.==

Rotation only breaks ONE half. The other half is always your reliable friend.

### Dry run

~nums = [4, 5, 6, 7, 0, 1, 2]~, ~target = 0~

| step | l | r | mid | sorted half | target inside it? | move |
|---|---|---|-----|-------------|-------------------|------|
| 1 | 0 | 6 | 3 | left [4..7] | no — 0 is below 4 | l = 4 |
| 2 | 4 | 6 | 5 | left [0..1] | yes | r = 4 |
| 3 | 4 | 4 | 4 | — | ~nums[4]~ is the target | ==return 4== |

### Steps

1. ~l = 0~, ~r = n - 1~
2. ~mid = l + (r - l) / 2~; if ~nums[mid]~ equals target → return ~mid~
3. ~nums[l] <= nums[mid]~ → left half sorted:
   - target in ~[nums[l], nums[mid])~ → ~r = mid - 1~, else ~l = mid + 1~
4. Else right half sorted:
   - target in ~(nums[mid], nums[r]]~ → ~l = mid + 1~, else ~r = mid - 1~
5. Repeat until found or the window empties

### Complexity

- **Time: O(log n)** — one half is discarded every round
- **Space: O(1)** — pointer variables only

> INTERVIEW: "Why ~<=~ in ~nums[l] <= nums[mid]~?" — when the window shrinks to one or two elements,
> ~l~ can equal ~mid~; without the equals you misclassify that tiny sorted half and lose the answer.`,
        explanationHi: `### Ek line mein problem

~nums = [4, 5, 6, 7, 0, 1, 2]~ — ek baar rotate hui sorted array. ~target = 0~ ko ~O(log n)~ mein dhundo. Answer: index ~4~.

### Boring wala tarika

- Linear scan — O(n)
- Ya pehle rotation point nikalo, phir do alag binary search — sahi par double code
- Ek hi loop dono kaam kar sakta hai

### Smart idea: ek half hamesha dost hai

**Do shelves ki sorted files** socho jo ajeeb angle pe judi hain. Kisi bhi beech-point pe ek shelf perfectly order mein hai — gadbad sirf dusri side pe hai.

To har step pe:
1. ~nums[l] <= nums[mid]~ check karo → **left half sorted** hai
2. Sorted half se range sawaal ka jawab turant: "kya target mere sorted stretch ke andar hai?"
3. ==Haan → wahi half dhoondo. Nahi → target messy half mein hai.==

Rotation sirf EK half todta hai. Dusra half hamesha reliable dost hai.

### Dry run

~nums = [4, 5, 6, 7, 0, 1, 2]~, ~target = 0~

| step | l | r | mid | sorted half | target andar? | move |
|---|---|---|-----|-------------|---------------|------|
| 1 | 0 | 6 | 3 | left [4..7] | nahi — 0 chhota hai 4 se | l = 4 |
| 2 | 4 | 6 | 5 | left [0..1] | haan | r = 4 |
| 3 | 4 | 4 | 4 | — | ~nums[4]~ hi target hai | ==return 4== |

### Steps

1. ~l = 0~, ~r = n - 1~
2. ~mid = l + (r - l) / 2~; ~nums[mid]~ target ke barabar → ~mid~ return karo
3. ~nums[l] <= nums[mid]~ → left half sorted:
   - target ~[nums[l], nums[mid])~ mein → ~r = mid - 1~, warna ~l = mid + 1~
4. Warna right half sorted:
   - target ~(nums[mid], nums[r]]~ mein → ~l = mid + 1~, warna ~r = mid - 1~
5. Milne ya window khatam hone tak repeat karo

### Complexity

- **Time: O(log n)** — har round mein ek half phenka jaata hai
- **Space: O(1)** — sirf pointer variables

> INTERVIEW: "~nums[l] <= nums[mid]~ mein <= kyun?" — window 1-2 elements ki ho jaye to ~l~ aur ~mid~
> barabar ho sakte hain; equals ke bina us chhote sorted half ko galat classify karoge.`,
        diagram: `nums = [4,5,6,7,0,1,2], target = 0

 4  5  6  7  0  1  2
 L        M        R    [4..7] sorted, 0 outside → go right

 4  5  6  7  0  1  2
              L  M  R    [0..1] sorted, 0 inside → go left

 → found at index 4`,
        memoryHook: `One half is always your friend (sorted). Ask: is the target inside my friend's range?`,
        hint: `Even after rotation, one of the two halves around mid is perfectly sorted — which check proves it?`,
        tags: 'dsa, binary-search, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int search(int[] nums, int target) {\n    int l = 0, r = nums.length - 1;\n    while (l <= r) {\n        int mid = l + (r - l) / 2;\n        if (nums[mid] == target) return mid;\n        if (nums[l] <= nums[mid]) {                 // left half sorted\n            if (nums[l] <= target && target < nums[mid]) r = mid - 1;\n            else l = mid + 1;\n        } else {                                    // right half sorted\n            if (nums[mid] < target && target <= nums[r]) l = mid + 1;\n            else r = mid - 1;\n        }\n    }\n    return -1;\n}',
      },
      {
        question: `Time Based Key-Value Store (LC 981) — set(key, value, timestamp) strictly increasing; get(key, timestamp) returns the value with the largest timestamp <= t.`,
        answer: `**HashMap of lists**: ~key → [(timestamp, value), ...]~ — appends only, so each list is sorted for free:

- ~set~: append → **O(1)**
- ~get(key, t)~: binary search for the ==rightmost timestamp ≤ t==, remember every hit
- Nothing fits → return ~""~

O(1) set, O(log n) get.`,
        answerHi: `**HashMap of lists**: ~key → [(timestamp, value), ...]~ — sirf append hota hai, to list apne aap sorted:

- ~set~: append → **O(1)**
- ~get(key, t)~: ==rightmost timestamp ≤ t== binary search karo, har hit yaad rakho
- Kuch fit nahi → ~""~ return

O(1) set, O(log n) get.`,
        explanation: `### Problem in one line

Build a tiny time machine for data. ~set("foo", "a", 1)~, ~set("foo", "b", 4)~, ~set("foo", "c", 9)~. Now ~get("foo", 7)~ must return **"b"** — the newest value whose timestamp is **at most 7**.

### The boring way

- Store everything in one big list and scan it on every ~get~ — O(n) per query
- Or keep a HashMap and re-sort a key's values on every query
- Both die when queries run in the millions

### The smart idea: a chat history is auto-sorted

Think of a **WhatsApp chat history** for each key. Messages only get **appended** — never inserted in the middle. So each key's history is sorted by time, automatically.

==Sorted data + "give me the latest one before time t" = binary search.==

The trick inside the search: every time you meet a timestamp that fits, **remember its value** and keep looking right for a newer one that still fits. When the loop ends, the remembered value is the answer.

### Dry run

History for ~foo~: ~[(1, "a"), (4, "b"), (9, "c")]~. Call ~get("foo", 7)~:

| step | l | r | mid | entry | t ≤ 7? | action |
|---|---|---|-----|-------|--------|--------|
| 1 | 0 | 2 | 1 | (4, "b") | yes | res = "b", l = 2 |
| 2 | 2 | 2 | 2 | (9, "c") | no | r = 1 |
| — | 2 | 1 | — | — | — | ==loop ends → "b"== |

Also: ~get("foo", 9)~ walks right twice and returns "c"; ~get("foo", 0)~ finds nothing → ~""~.

### Steps

1. ~set~: ~map.computeIfAbsent(key, ...).add(new Entry(t, v))~ — append only
2. ~get~: fetch the key's list; null → return ~""~
3. Binary search; when ~t(mid) ≤ timestamp~ → save that value, ~l = mid + 1~
4. Else ~r = mid - 1~
5. Return the saved value (~""~ if nothing fit)

### Complexity

- **Time: O(1)** per ~set~ (append); **O(log n)** per ~get~ (binary search)
- **Space: O(n)** — every entry is stored once

> INTERVIEW: "Java shortcut?" — ~TreeMap.floorEntry(timestamp)~ answers in one call. Mention it, then
> say you will hand-roll the binary search to show you understand it.`,
        explanationHi: `### Ek line mein problem

Data ke liye chhoti time machine banao. ~set("foo", "a", 1)~, ~set("foo", "b", 4)~, ~set("foo", "c", 9)~. Ab ~get("foo", 7)~ pe **"b"** return hona chahiye — timestamp **7 tak ka newest** value.

### Boring wala tarika

- Sab ek bade list mein daalo, har ~get~ pe poora scan — O(n)
- Ya har query pe values dobara sort karo
- Millions of queries pe dono doom

### Smart idea: chat history apne aap sorted hai

Har key ka **WhatsApp chat history** socho. Messages sirf **append** hote hain — beech mein insert nahi. Matlab har key ki history time se sorted hai, apne aap.

==Sorted data + "time t se pehle ka latest do" = binary search.==

Search ke andar ka trick: jo timestamp fit baithi, uska **value yaad rakho** aur right mein aur naya dhundte raho. Loop khatam → jo yaad rakha, wahi jawab hai.

### Dry run

~foo~ ki history: ~[(1, "a"), (4, "b"), (9, "c")]~. Call ~get("foo", 7)~:

| step | l | r | mid | entry | t ≤ 7? | kaam |
|---|---|---|-----|-------|--------|------|
| 1 | 0 | 2 | 1 | (4, "b") | haan | res = "b", l = 2 |
| 2 | 2 | 2 | 2 | (9, "c") | nahi | r = 1 |
| — | 2 | 1 | — | — | — | ==loop khatam → "b"== |

Aur bhi: ~get("foo", 9)~ do baar right jaake "c" deta hai; ~get("foo", 0)~ pe kuch nahi → ~""~.

### Steps

1. ~set~: ~map.computeIfAbsent(key, ...).add(new Entry(t, v))~ — sirf append
2. ~get~: key ki list lo; null → ~""~ return
3. Binary search; ~t(mid) ≤ timestamp~ → value save karo, ~l = mid + 1~
4. Warna ~r = mid - 1~
5. Saved value return karo (kuch fit nahi hua to ~""~)

### Complexity

- **Time: O(1)** per ~set~ (append); **O(log n)** per ~get~ (binary search)
- **Space: O(n)** — har entry ek hi baar stored

> INTERVIEW: "Java shortcut?" — ~TreeMap.floorEntry(timestamp)~ ek call mein same answer deta hai. Bolo,
> "main binary search khad likhunga" — samajh dikhane ke liye.`,
        diagram: `set: foo → [(1,"a"), (4,"b"), (9,"c")]

get(foo, 7):
  l=0 r=2: mid=1 → time 4 ≤ 7 → candidate "b", l=2
           mid=2 → time 9 > 7 → r=1
  end → answer "b"`,
        memoryHook: `History list is sorted by time; get = "give me the latest not-from-the-future".`,
        hint: `Timestamps only grow — what does that guarantee about the list you are appending to?`,
        tags: 'dsa, binary-search, design',
        difficulty: 'MEDIUM',
        codeExample:
          'class TimeMap {\n    record Entry(int t, String v) {}\n    private final Map<String, List<Entry>> map = new HashMap<>();\n\n    public void set(String key, String value, int timestamp) {\n        map.computeIfAbsent(key, k -> new ArrayList<>()).add(new Entry(timestamp, value));\n    }\n\n    public String get(String key, int timestamp) {\n        List<Entry> list = map.get(key);\n        if (list == null) return "";\n        int l = 0, r = list.size() - 1;\n        String res = "";\n        while (l <= r) {\n            int mid = l + (r - l) / 2;\n            if (list.get(mid).t() <= timestamp) { res = list.get(mid).v(); l = mid + 1; }\n            else r = mid - 1;\n        }\n        return res;\n    }\n}',
      },
      {
        question: `Median of Two Sorted Arrays (LC 4) — find the median in O(log(min(m,n))).`,
        answer: `Don't merge — **binary search the cut** in the shorter array:

- ~i~ = elements of A on the left; then ~j = half - i~ forces B's cut
- Valid cut: ~aL ≤ bR~ AND ~bL ≤ aR~ (left never beats right)
- Violation gives the direction: ~aL > bR~ → ~hi = i - 1~, else ~lo = i + 1~

==O(log min(m, n)) time, O(1) space.==`,
        answerHi: `Merge mat karo — chhoti array pe **cut ka binary search** karo:

- ~i~ = A ke kitne elements left mein; phir ~j = half - i~ B ka cut fix karta hai
- Valid cut: ~aL ≤ bR~ AUR ~bL ≤ aR~ (left kabhi right se bada nahi)
- Condition toote to direction mil gayi: ~aL > bR~ → ~hi = i - 1~, warna ~lo = i + 1~

==O(log min(m, n)) time, O(1) space.==`,
        explanation: `### Problem in one line

Two sorted arrays, ~a = [1, 2]~ and ~b = [3, 4, 5, 6]~. Find the **median** of all 6 values — here ~3.5~ — without merging them, in ~O(log min(m, n))~.

### The boring way

- Merge both arrays with two pointers, pick the middle — O(m + n)
- Or sort the concatenation — even worse
- The interviewer demands logarithmic — merging is too slow

### The smart idea: binary search the cut, not the values

The median just draws a line: small values left, big values right, both sides equal in size.

Think of **two queues merging at a ticket counter**. You do not need the whole merged line — you only need to know where the **halfway cut** falls.

So binary search **where to cut**:
- Choose ~i~ = how many elements of the short array go left
- The other array's cut is **forced**: ~j = half - i~ (the totals must balance)
- A cut is **valid** when every left value ≤ every right value: ~aL ≤ bR~ and ~bL ≤ aR~
- If ~aL > bR~ → ==A contributed too many to the left== → shrink the cut (~hi = i - 1~); otherwise grow it (~lo = i + 1~)

When a cut takes 0 or all elements, use **sentinels** (fake boundary values) — the code uses ~Integer.MIN_VALUE~ / ~MAX_VALUE~.

### Dry run

~a = [1, 2]~ (shorter), ~b = [3, 4, 5, 6]~, total 6, ~half = 3~

| step | i | j | a left/right | b left/right | verdict |
|---|---|---|---|---|---|
| 1 | 1 | 2 | 1 / 2 | 4 / 5 | bL > aR → lo = 2 |
| 2 | 2 | 1 | 2 / +INF | 3 / 4 | ==valid → median 3.5== |

Step 2's ~+INF~ is the sentinel: ~i = 2~ takes ALL of ~a~, so ~aR~ is treated as infinity. Median = (max(2, 3) + min(+INF, 4)) / 2 = (3 + 4) / 2 = 3.5.

### Steps

1. Make ~a~ the shorter array (swap if needed) — smaller search space
2. ~half = (m + n + 1) / 2~ — the size of the left half
3. Binary search the cut ~i~ in ~a~; derive ~j = half - i~
4. Empty side? Use −INF / +INF sentinels
5. Valid cut (~aL ≤ bR~ and ~bL ≤ aR~)? Odd total → ~max(aL, bL)~; even → average of ~max(aL, bL)~ and ~min(aR, bR)~
6. Else move the cut: ~aL > bR~ → ~hi = i - 1~; otherwise ~lo = i + 1~

### Complexity

- **Time: O(log min(m, n))** — the search runs only over the shorter array
- **Space: O(1)** — a handful of variables

> INTERVIEW: "Why not binary search the values?" — a value can be absent or duplicated; a **position** is
> always clean and countable. The same cut idea solves "kth element of two sorted arrays".`,
        explanationHi: `### Ek line mein problem

Do sorted arrays: ~a = [1, 2]~ aur ~b = [3, 4, 5, 6]~. Chhe values ka **median** nikalo — yahan ~3.5~ — bina merge kiye, ~O(log min(m, n))~ mein.

### Boring wala tarika

- Two pointers se dono merge karo, beech ka utha lo — O(m + n)
- Ya concatenation sort karo — usse bhi kharab
- Interviewer logarithmic maangta hai — merge too slow

### Smart idea: values nahi, cut search karo

Median bas ek **line kheench deta hai**: chhote values left, bade right, dono side barabar.

**Ticket counter pe merge hone wali do queues** socho. Poori merged line ki zaroorat nahi — bas yeh pata karo **aadhe raaste ka cut** kahan padega.

To **cut ki position** pe binary search karo:
- ~i~ chuno = chhoti array ke kitne elements left mein jaayenge
- Doosri array ka cut **fixed ho jaata hai**: ~j = half - i~ (balance zaroori hai)
- Cut **valid** hai jab har left value har right value se chhoti ho: ~aL ≤ bR~ aur ~bL ≤ aR~
- ~aL > bR~ → ==A ne left ko zyada de diya== → cut chhota karo (~hi = i - 1~); warna bada karo (~lo = i + 1~)

Cut 0 ya saare elements le to **sentinel** (fake boundary value) lagao — code ~Integer.MIN_VALUE~ / ~MAX_VALUE~ use karta hai.

### Dry run

~a = [1, 2]~ (chhoti), ~b = [3, 4, 5, 6]~, total 6, ~half = 3~

| step | i | j | a left/right | b left/right | faisla |
|---|---|---|---|---|--------|
| 1 | 1 | 2 | 1 / 2 | 4 / 5 | bL > aR → lo = 2 |
| 2 | 2 | 1 | 2 / +INF | 3 / 4 | ==valid → median 3.5== |

Step 2 ka ~+INF~ sentinel hai: ~i = 2~ matlab ~a~ ka SAB kuch left mein, to ~aR~ infinity maana jaata hai. Median = (max(2, 3) + min(+INF, 4)) / 2 = (3 + 4) / 2 = 3.5.

### Steps

1. ~a~ ko chhoti array banao (zaroorat pe swap) — search space chhota
2. ~half = (m + n + 1) / 2~ — left half ka size
3. ~a~ mein cut ~i~ pe binary search; ~j = half - i~ derive karo
4. Khaali side? −INF / +INF sentinel lagao
5. Cut valid (~aL ≤ bR~ aur ~bL ≤ aR~)? Odd total → ~max(aL, bL)~; even → ~max(aL, bL)~ aur ~min(aR, bR)~ ka average
6. Warna cut hilao: ~aL > bR~ → ~hi = i - 1~; warna ~lo = i + 1~

### Complexity

- **Time: O(log min(m, n))** — search sirf chhoti array pe chalta hai
- **Space: O(1)** — chhand variables

> INTERVIEW: "Values pe search kyun nahi?" — value duplicate ya absent ho sakti hai; **position** hamesha
> clean aur countable cheez hai. Yehi cut-idea "kth element of two sorted arrays" bhi solve karta hai.`,
        diagram: `a = [1, 2]          b = [3, 4, 5, 6]

final cut:   a: [1, 2]  |  (empty)
             b: [3]     |  [4, 5, 6]

left half {1, 2, 3}  |  right half {4, 5, 6}
checks: 2 <= 4, 3 <= +INF  → valid cut
median = (3 + 4) / 2 = 3.5`,
        memoryHook: `Median = a cut: equal counts both sides, nothing on the left beats anything on the right.`,
        hint: `If you choose how many elements of A go left, doesn't that force B's cut position?`,
        tags: 'dsa, binary-search, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'public double findMedianSortedArrays(int[] a, int[] b) {\n    if (a.length > b.length) return findMedianSortedArrays(b, a); // a shorter\n    int m = a.length, n = b.length;\n    int lo = 0, hi = m, half = (m + n + 1) / 2;\n    while (lo <= hi) {\n        int i = lo + (hi - lo) / 2;   // cut in A\n        int j = half - i;             // cut in B (derived!)\n        int aL = (i == 0) ? Integer.MIN_VALUE : a[i - 1];\n        int aR = (i == m) ? Integer.MAX_VALUE : a[i];\n        int bL = (j == 0) ? Integer.MIN_VALUE : b[j - 1];\n        int bR = (j == n) ? Integer.MAX_VALUE : b[j];\n        if (aL <= bR && bL <= aR) {\n            if (((m + n) & 1) == 1) return Math.max(aL, bL);\n            return (Math.max(aL, bL) + Math.min(aR, bR)) / 2.0;\n        }\n        if (aL > bR) hi = i - 1; else lo = i + 1;\n    }\n    throw new IllegalArgumentException();\n}',
      },
      {
        question: `Search in Rotated Sorted Array II (LC 81) — LC 33 but duplicates allowed. What is the worst-case complexity?`,
        answer: `LC 33 + **one ambiguous case**:

- ~nums[l]~, ~nums[mid]~, ~nums[r]~ all equal → which half is sorted? Unknown → shrink: ~l++, r--~
- Everything else: the LC 33 logic (find the sorted half, range-check)
- ==Worst case O(n) (all elements equal) — and it cannot be fixed==

Average stays ~O(log n)~.`,
        answerHi: `LC 33 + **ek ambiguous case**:

- ~nums[l]~, ~nums[mid]~, ~nums[r]~ teeno barabar → kaunsa half sorted? Pata nahi → shrink: ~l++, r--~
- Baaki sab: LC 33 wala logic (sorted half dhoondo, range check)
- ==Worst case O(n) (sab elements equal) — aur yeh fix nahi hota==

Average ~O(log n)~ hi rehta hai.`,
        explanation: `### Problem in one line

LC 33 again — rotated sorted array, find the target — but now **duplicates are allowed**. ~nums = [1, 1, 1, 1, 2, 1, 1]~, ~target = 2~ → true. The real question: what happens to the worst case?

### The boring way

- Linear scan — O(n). Honest, but you are asked for the binary-search behaviour
- Plain LC 33 logic silently breaks on duplicates — that is the trap

### The smart idea: when blind, shrink

Back to the two shelves of sorted files. To pick the sorted half you compare ~nums[l]~ with ~nums[mid]~. But now imagine the shelves are stacked with **identical photocopies** — ~nums[l]~, ~nums[mid]~, ~nums[r]~ are all equal.

Which shelf is in order? **Nobody knows.** The comparison carries zero information.

The fix is humble:
- ==When all three are equal, throw away BOTH ends (l++, r--) and retry==
- One duplicate gone from each side; sooner or later the ambiguity dissolves
- Everything else stays LC 33

### Dry run

~nums = [1, 1, 1, 1, 2, 1, 1]~, ~target = 2~

| step | l | r | mid | situation | action |
|---|---|---|-----|-----------|--------|
| 1 | 0 | 6 | 3 | all three equal 1 | l++, r-- → (1, 5) |
| 2 | 1 | 5 | 3 | all three equal 1 again | l++, r-- → (2, 4) |
| 3 | 2 | 4 | 3 | left sorted, 2 outside [1, 1) | l = 4 |
| 4 | 4 | 4 | 4 | ~nums[4]~ is the target | ==return true== |

### Steps

1. Standard loop: compute ~mid~, compare ~nums[mid]~ with target
2. **New branch**: ~nums[l]~, ~nums[mid]~, ~nums[r]~ all equal → ~l++; r--; continue~
3. ~nums[l] <= nums[mid]~ → left half sorted → range-check the target
4. Else right half sorted → range-check the target
5. Window empties → ~false~

### Complexity

- **Time: O(n) worst case** — an all-equal array forces the shrink branch every time; average stays ~O(log n)~
- **Space: O(1)** — pointers only

> INTERVIEW: "Can you fix the O(n) worst case?" — No. With all values equal, any algorithm must inspect
> every element to find one hidden 2 — the information simply is not there. Saying THIS is the winning answer.`,
        explanationHi: `### Ek line mein problem

LC 33 hi hai — rotated sorted array mein target dhundo — par ab **duplicates allowed** hain. ~nums = [1, 1, 1, 1, 2, 1, 1]~, ~target = 2~ → true. Asli sawaal: worst case ka kya hota hai?

### Boring wala tarika

- Linear scan — O(n). Theek hai, par binary-search behaviour poocha gaya hai
- Seedha LC 33 logic duplicates pe chupchaap toot jaata hai — yehi trap hai

### Smart idea: jab andhera ho, shrink karo

Wahi do shelves wali picture. Sorted half chunne ke liye ~nums[l]~ aur ~nums[mid]~ compare karte ho. Par ab maano shelves **same photocopies** se bhari hain — ~nums[l]~, ~nums[mid]~, ~nums[r]~ sab barabar.

Kaunsi shelf order mein hai? **Kisi ko nahi pata.** Comparison zero information deta hai.

Fix bahut simple hai:
- ==Teeno barabar ho to DONO ends phenk do (l++, r--) aur retry==
- Har side se ek duplicate gaya; kabhi na kabhi ambiguity ghul jaati hai
- Baaki sab LC 33 jaisa hi

### Dry run

~nums = [1, 1, 1, 1, 2, 1, 1]~, ~target = 2~

| step | l | r | mid | situation | kaam |
|---|---|---|-----|-----------|------|
| 1 | 0 | 6 | 3 | teeno 1 barabar | l++, r-- → (1, 5) |
| 2 | 1 | 5 | 3 | phir teeno 1 barabar | l++, r-- → (2, 4) |
| 3 | 2 | 4 | 3 | left sorted, 2 range ke bahar | l = 4 |
| 4 | 4 | 4 | 4 | ~nums[4]~ hi target hai | ==return true== |

### Steps

1. Standard loop: ~mid~ nikalo, ~nums[mid]~ ko target se compare karo
2. **Naya branch**: ~nums[l]~, ~nums[mid]~, ~nums[r]~ teeno barabar → ~l++; r--; continue~
3. ~nums[l] <= nums[mid]~ → left sorted → target ka range check
4. Warna right sorted → range check
5. Window khatam → ~false~

### Complexity

- **Time: O(n) worst case** — all-equal array har baar shrink branch force karta hai; average ~O(log n)~ hi rehta hai
- **Space: O(1)** — sirf pointers

> INTERVIEW: "Worst case O(n) fix kar sakte ho?" — Nahi. Sab values equal ho to koi bhi algorithm har
> element dekhega — information hai hi nahi. Yeh keh dena hi winning answer hai.`,
        diagram: `nums = [1,1,1,1,2,1,1]

 1  1  1  1  2  1  1
 L        M        R
 nums[L]==nums[M]==nums[R] → which half sorted? UNKNOWN
 → L++, R-- and retry`,
        memoryHook: `Equals everywhere = no information = binary search loses its superpower.`,
        hint: `When left, mid and right are all equal, what have you actually learned about either half?`,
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
        question: `Reverse Linked List (LC 206) — reverse a singly linked list iteratively (and know the recursive version).`,
        answer: `Three pointers, one rhythm — **save, flip, slide**:

- ~next = curr.next~ (save) → ~curr.next = prev~ (flip) → slide ~prev~ and ~curr~ forward
- Repeat until ~curr~ is null → ==prev is the new head==

O(n) time, O(1) space. Recursive version: same time but O(n) stack — mention it, prefer iterative.`,
        answerHi: `Teen pointers, ek rhythm — **save, flip, slide**:

- ~next = curr.next~ (save) → ~curr.next = prev~ (flip) → ~prev~ aur ~curr~ aage
- ~curr~ null tak repeat → ==prev hi naya head==

O(n) time, O(1) space. Recursive version: same time par O(n) stack — mention karo, iterative prefer karo.`,
        explanation: `### Problem in one line

Turn ~1 → 2 → 3~ into ~3 → 2 → 1~. Given the head, return the head of the reversed list.

### The boring way

- Copy values into an array, reverse it, rebuild the list — O(n) extra space
- Or recursion — an elegant one-liner, but the call stack eats O(n) space
- Interviewers want the in-place iterative version

### The smart idea: save, flip, slide

Think of a **treasure hunt** where each clue points to the next one. You want to walk it backwards. You cannot jump — so at every clue, you **rewrite the arrow** to point back where you came from.

You need three fingers at all times:
- ~curr~ — the clue you are standing on
- ~prev~ — where you came from (starts as null)
- ~next~ — where the old arrow pointed — ==save it BEFORE flipping, or the rest of the hunt is lost forever==

One rhythm, repeated: **save → flip → slide**.

### Dry run

List ~1 → 2 → 3~

| iteration | save next | flip | prev | curr | list now |
|---|---|---|---|---|---|
| 1 | 2 | 1 → null | 1 | 2 | null ← 1    2 → 3 |
| 2 | 3 | 2 → 1 | 2 | 3 | null ← 1 ← 2    3 |
| 3 | null | 3 → 2 | 3 | null | null ← 1 ← 2 ← 3 |

Loop ends (~curr~ is null). ==Return prev — node 3, the new head.==

### Steps

1. ~prev = null~, ~curr = head~
2. Save ~next = curr.next~
3. Flip: ~curr.next = prev~
4. Slide: ~prev = curr~, ~curr = next~
5. Repeat until ~curr~ is null; return ~prev~

### Complexity

- **Time: O(n)** — one visit per node
- **Space: O(1)** — three pointers, no matter the list size

> INTERVIEW: "Recursive version?" — reverse the rest of the list, then ~head.next.next = head;~
> ~head.next = null~. Same O(n) time but O(n) stack — say you prefer iterative in production.`,
        explanationHi: `### Ek line mein problem

~1 → 2 → 3~ ko ~3 → 2 → 1~ bana do. Head diya hai, reversed list ka head return karna hai.

### Boring wala tarika

- Values array mein copy karo, array ulta karo, list dobara banao — O(n) extra space
- Ya recursion — elegant one-liner, par call stack O(n) space kha jaata hai
- Interviewer in-place iterative version chahta hai

### Smart idea: save, flip, slide

**Treasure hunt** socho — har clue agle clue ki taraf point karta hai. Tumhe ulta chalna hai. Jump nahi kar sakte — to har clue pe **arrow ulti taraf likh do**: jahan se aaye the wahin.

Hamesha teen ungliyan chahiye:
- ~curr~ — jis clue pe khade ho
- ~prev~ — jahan se aaye (shuru mein null)
- ~next~ — purana arrow kahan point karta tha — ==flip karne se PEHLE save karo, warna aage ka poora hunt kho gaya==

Ek hi rhythm, baar-baar: **save → flip → slide**.

### Dry run

List ~1 → 2 → 3~

| iteration | next save | flip | prev | curr | ab list |
|---|---|---|---|---|---|
| 1 | 2 | 1 → null | 1 | 2 | null ← 1    2 → 3 |
| 2 | 3 | 2 → 1 | 2 | 3 | null ← 1 ← 2    3 |
| 3 | null | 3 → 2 | 3 | null | null ← 1 ← 2 ← 3 |

Loop khatam (~curr~ null). ==prev return karo — node 3, naya head.==

### Steps

1. ~prev = null~, ~curr = head~
2. ~next = curr.next~ save karo
3. Flip: ~curr.next = prev~
4. Slide: ~prev = curr~, ~curr = next~
5. ~curr~ null tak repeat; ~prev~ return karo

### Complexity

- **Time: O(n)** — har node ek baar visit
- **Space: O(1)** — teen pointers, list chhoti ho ya lambi

> INTERVIEW: "Recursive version?" — pehle baaki list reverse karo, phir ~head.next.next = head;~
> ~head.next = null~. Time same O(n) par stack O(n) — production mein iterative prefer karo.`,
        diagram: `null    1 → 2 → 3 → null
prev   curr

step: next=2; 1.next=null; prev=1; curr=2
null ← 1    2 → 3
      prev curr

final: null ← 1 ← 2 ← 3   prev=3 = new head`,
        memoryHook: `Save next, flip the arrow, advance both. Prev walks out as the new head.`,
        hint: `Before flipping curr.next, which pointer must you save so the rest of the list is not lost?`,
        tags: 'dsa, linked-list, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public ListNode reverseList(ListNode head) {\n    ListNode prev = null, curr = head;\n    while (curr != null) {\n        ListNode next = curr.next; // save\n        curr.next = prev;          // flip\n        prev = curr;               // advance\n        curr = next;\n    }\n    return prev;\n}',
      },
      {
        question: `Merge Two Sorted Lists (LC 21) — merge two sorted linked lists into one sorted list.`,
        answer: `**Dummy head + tail pointer** — no special cases:

- Compare the two fronts; attach the smaller to ~tail~, advance that list
- One list ends? ==Attach the leftover list as-is== (it is already sorted)
- Return ~dummy.next~

O(n + m) time, O(1) space.`,
        answerHi: `**Dummy head + tail pointer** — koi special case nahi:

- Dono fronts compare karo; chhota ~tail~ pe lagao, wahi list aage badhao
- Ek list khatam? ==Bachi hui list seedha laga do== (woh already sorted hai)
- ~dummy.next~ return karo

O(n + m) time, O(1) space.`,
        explanation: `### Problem in one line

~1 → 2 → 4~ and ~1 → 3 → 4~ are two sorted lists. Merge them into ~1 → 1 → 2 → 3 → 4 → 4~.

### The boring way

- Copy all values out, sort them, rebuild the list — O((n+m) log(n+m)) time and O(n+m) space
- Extra pass, extra memory, zero elegance

### The smart idea: the dummy head trick

Think of **two queues of sorted exam papers**. Both piles are already in order. You just keep taking the smaller **front page** and placing it on a new pile.

Two details make the code clean:
- **Dummy head** — a fake node that sits before the real head. ==The first attach is no longer a special case.==
- **Tail pointer** — always points at the last node you attached; new nodes hang off ~tail.next~

### Dry run

~a = 1 → 2 → 4~, ~b = 1 → 3 → 4~

| step | front of a | front of b | attach | result so far |
|---|---|---|---|---|
| 1 | 1 | 1 | a's 1 (tie → a) | 1 |
| 2 | 2 | 1 | b's 1 | 1 → 1 |
| 3 | 2 | 3 | a's 2 | 1 → 1 → 2 |
| 4 | 4 | 3 | b's 3 | 1 → 1 → 2 → 3 |
| 5 | 4 | 4 | a's 4 (tie → a) | 1 → 1 → 2 → 3 → 4 |
| end | null | 4 | leftover of b | ==1 → 1 → 2 → 3 → 4 → 4== |

### Steps

1. Create ~dummy~; set ~tail = dummy~
2. While both lists are alive: attach the smaller front at ~tail.next~, advance that list
3. Move ~tail~ to the node just attached
4. One list done? ~tail.next =~ the surviving list (it is already sorted)
5. Return ~dummy.next~

### Complexity

- **Time: O(n + m)** — each node is attached exactly once
- **Space: O(1)** — nodes are relinked, not copied

> INTERVIEW: "Why ~a.val <= b.val~ and not ~<~?" — with ~<~ the merge still works; ~<=~ keeps it
> **stable** (equal values keep their original order). Interviewers smile at that word.`,
        explanationHi: `### Ek line mein problem

~1 → 2 → 4~ aur ~1 → 3 → 4~ — do sorted lists. Unhe ~1 → 1 → 2 → 3 → 4 → 4~ mein merge karo.

### Boring wala tarika

- Saari values nikalo, sort karo, nayi list banao — O((n+m) log(n+m)) time aur O(n+m) space
- Extra kaam, extra memory, zero elegance

### Smart idea: dummy head ka jugaad

**Do sorted exam copies ki queues** socho. Dono piles pehle se order mein hain. Tum bas dono ke **front page** mein se chhota utha ke nayi pile pe rakhte ho.

Do cheezein code clean banati hain:
- **Dummy head** — ek fake node jo real head se pehle baitha hai. ==Pehla attach ab special case nahi raha.==
- **Tail pointer** — hamesha last attached node pe point karta hai; naye node ~tail.next~ se lagte hain

### Dry run

~a = 1 → 2 → 4~, ~b = 1 → 3 → 4~

| step | a ka front | b ka front | attach | ab tak result |
|---|---|---|---|---|
| 1 | 1 | 1 | a ka 1 (tie → a) | 1 |
| 2 | 2 | 1 | b ka 1 | 1 → 1 |
| 3 | 2 | 3 | a ka 2 | 1 → 1 → 2 |
| 4 | 4 | 3 | b ka 3 | 1 → 1 → 2 → 3 |
| 5 | 4 | 4 | a ka 4 (tie → a) | 1 → 1 → 2 → 3 → 4 |
| end | null | 4 | b ka bacha hua | ==1 → 1 → 2 → 3 → 4 → 4== |

### Steps

1. ~dummy~ banao; ~tail = dummy~
2. Jab tak dono lists zinda hain: chhota front ~tail.next~ pe lagao, wahi list aage badhao
3. ~tail~ ko abhi lagaye gaye node pe le jao
4. Ek list khatam? ~tail.next =~ bacha hua list (woh already sorted hai)
5. ~dummy.next~ return karo

### Complexity

- **Time: O(n + m)** — har node exactly ek baar attach hota hai
- **Space: O(1)** — nodes relink hote hain, copy nahi

> INTERVIEW: "~<~ ki jagah ~<=~ kyun?" — ~<~ se bhi merge ho jaata hai; ~<=~ merge ko **stable** rakhta
> hai (barabar values ka order same rehta hai). Yeh word bolo — interviewer khush.`,
        diagram: `L1: 1 → 2 → 4
L2: 1 → 3 → 4

compare heads, append smaller:
dummy → 1 → 1 → 2 → 3 → 4 → 4`,
        memoryHook: `Dummy absorbs the first-node headache; tail always points at the last placed node.`,
        hint: `How do you avoid a special case for the very first node you attach?`,
        tags: 'dsa, linked-list, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public ListNode mergeTwoLists(ListNode a, ListNode b) {\n    ListNode dummy = new ListNode();\n    ListNode tail = dummy;\n    while (a != null && b != null) {\n        if (a.val <= b.val) { tail.next = a; a = a.next; }\n        else                 { tail.next = b; b = b.next; }\n        tail = tail.next;\n    }\n    tail.next = (a != null) ? a : b;\n    return dummy.next;\n}',
      },
      {
        question: `Reorder List (LC 143) — reorder L0→Ln→L1→Ln-1→L2→Ln-2... in place.`,
        answer: `Three learned moves, chained:

1. **Fast/slow pointers** → find the middle
2. **Reverse** the second half
3. **Interleave** (zip) the halves node by node

~1→2→3→4→5~ splits into 1→2→3 and 5→4, zipped into ==1→5→2→4→3==. O(n) time, O(1) space.`,
        answerHi: `Teen seekhe hue moves, ek chain:

1. **Fast/slow pointers** → middle nikalo
2. Second half **reverse** karo
3. Dono halves **interleave** (zip) karo

~1→2→3→4→5~ banta hai 1→2→3 aur 5→4, zip karke ==1→5→2→4→3==. O(n) time, O(1) space.`,
        explanation: `### Problem in one line

~1 → 2 → 3 → 4 → 5~ must become ~1 → 5 → 2 → 4 → 3~ — outside-in, peeling the list from both ends. Do it in place.

### The boring way

- Walk the list, push nodes into an array, rebuild in the new order — O(n) extra space
- Simple, but the problem demands O(1) space

### The smart idea: three moves, one dance

Look at the target order: first node, LAST node, second node, second-last node... That is just **two lists zipped together**: the front half (1 2 3) and the **reversed** back half (5 4).

So chain the three classic moves:
1. **Find the middle** — fast/slow pointers (fast = 2 steps, slow = 1)
2. **Reverse the back half** — the save-flip-slide loop from LC 206
3. **Zip** — take one node from each half alternately, like a ==zipper closing on a jacket==

### Dry run

~1 → 2 → 3 → 4 → 5~

| phase | action | state |
|---|---|---|
| 1. middle | slow stops at 3 | front: 1→2→3, back: 4→5 |
| 2. reverse | flip the back | front: 1→2→3, back: 5→4 |
| 3. zip | alternate nodes | ==1→5→2→4→3== |

Zip detail:

~~~
take 1, take 5  →  1 → 5 → ...
take 2, take 4  →  1 → 5 → 2 → 4 ...
left: 3         →  1 → 5 → 2 → 4 → 3
~~~

### Steps

1. ~slow = head~, ~fast = head.next~; while fast and fast.next are alive, advance both
2. Cut: ~second = slow.next~, ~slow.next = null~
3. Reverse ~second~ (the 3-pointer loop); call the result ~prev~
4. Interleave: ~first~ walks the front, ~prev~ walks the back; set ~first.next = prev~ and ~prev.next = first's old next~
5. Advance both; stop when the back half is exhausted

### Complexity

- **Time: O(n)** — three linear passes
- **Space: O(1)** — pointers only, everything in place

> INTERVIEW: "Same toolkit elsewhere?" — Palindrome Linked List (LC 234): middle + reverse back +
> **compare** the halves instead of zipping. Own these three moves and you own four problems.`,
        explanationHi: `### Ek line mein problem

~1 → 2 → 3 → 4 → 5~ ko ~1 → 5 → 2 → 4 → 3~ banao — dono ends se andar ki taraf, ek zip jaisa. In place, matlab bina naya list banaye.

### Boring wala tarika

- List chal ke nodes array mein daalo, naye order se list banao — O(n) extra space
- Simple, par problem O(1) space maangti hai

### Smart idea: teen moves, ek dance

Target order dekho: pehla node, LAST node, doosra node, doosra-last node... Yeh bas **do lists ki zip** hai: front half (1 2 3) aur **reversed** back half (5 4).

To teen classic moves jod do:
1. **Middle nikalo** — fast/slow pointers (fast 2 step, slow 1)
2. **Back half reverse** — LC 206 wala save-flip-slide loop
3. **Zip karo** — dono halves se ek-ek node, jaise ==jacket ki zipper band hoti hai==

### Dry run

~1 → 2 → 3 → 4 → 5~

| phase | kaam | state |
|---|---|---|
| 1. middle | slow 3 pe ruka | front: 1→2→3, back: 4→5 |
| 2. reverse | back ulta kiya | front: 1→2→3, back: 5→4 |
| 3. zip | ek-ek node alternately | ==1→5→2→4→3== |

Zip ka detail:

~~~
1 lo, 5 lo   →  1 → 5 → ...
2 lo, 4 lo   →  1 → 5 → 2 → 4 ...
bacha 3      →  1 → 5 → 2 → 4 → 3
~~~

### Steps

1. ~slow = head~, ~fast = head.next~; fast aur fast.next zinda rahe tak dono badhao
2. Cut: ~second = slow.next~, ~slow.next = null~
3. ~second~ reverse karo (3-pointer loop); result ka naam ~prev~
4. Interleave: ~first~ front pe, ~prev~ back pe; ~first.next = prev~ aur ~prev.next = first ka purana next~
5. Dono badhao; back half khatam hone pe ruko

### Complexity

- **Time: O(n)** — teen linear pass
- **Space: O(1)** — sirf pointers, sab in place

> INTERVIEW: "Yeh toolkit aur kahan?" — Palindrome Linked List (LC 234): middle + back reverse + zip ki
> jagah halves **compare**. Ye teen moves aaye to chaar problems aapke.`,
        diagram: `1 → 2 → 3 → 4 → 5

(1) middle: slow=3
(2) reverse second half: 1→2→3   5→4
(3) interleave: 1 → 5 → 2 → 4 → 3`,
        memoryHook: `Find the middle, flip the tail, zip the two halves like a jacket.`,
        hint: `If the back half were reversed, what two lists would you be weaving together?`,
        tags: 'dsa, linked-list',
        difficulty: 'MEDIUM',
        codeExample:
          'public void reorderList(ListNode head) {\n    // 1. find middle\n    ListNode slow = head, fast = head.next;\n    while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }\n    // 2. reverse second half\n    ListNode second = slow.next;\n    slow.next = null;\n    ListNode prev = null;\n    while (second != null) {\n        ListNode nx = second.next;\n        second.next = prev;\n        prev = second;\n        second = nx;\n    }\n    // 3. interleave\n    ListNode first = head;\n    while (prev != null) {\n        ListNode f1 = first.next, s1 = prev.next;\n        first.next = prev;\n        prev.next = f1;\n        first = f1;\n        prev = s1;\n    }\n}',
      },
      {
        question: `Remove Nth Node From End (LC 19) — remove the nth node from the end in one pass.`,
        answer: `**Two pointers with a fixed gap of n** — one pass:

- From a dummy, send ~fast~ exactly n steps ahead
- Move both until ~fast.next~ is null → ==slow sits right BEFORE the victim==
- ~slow.next = slow.next.next~ — done

Dummy head covers the "victim is the head" case. O(n) time, O(1) space.`,
        answerHi: `**Do pointers, fixed gap n** — ek hi pass:

- Dummy se ~fast~ ko theek n step aage bhejo
- Dono badhao jab tak ~fast.next~ null → ==slow victim ke theek PEHLE baitha hai==
- ~slow.next = slow.next.next~ — kaam khatam

Dummy head "victim head hai" case sambhalta hai. O(n) time, O(1) space.`,
        explanation: `### Problem in one line

~1 → 2 → 3 → 4 → 5~, remove the 2nd node from the end → ~1 → 2 → 3 → 5~. One pass, without counting the length first.

### The boring way

- Pass 1: count the length L
- Pass 2: walk to node ~L - n~, skip the victim
- Two passes — interviewers ask "can you do it in ONE?"

### The smart idea: keep a fixed gap

Think of two friends on a **station walkway**. One stays exactly **n steps ahead** of the other, always. When the front friend hits the wall (list end), the back friend is automatically ==n steps from the end — right behind the victim==.

Why behind, and not on it? To delete a node you must hold its **previous** node. Starting the gap from the dummy lands ~slow~ exactly on the previous.

### Dry run

~1 → 2 → 3 → 4 → 5~, ~n = 2~

| moment | fast | slow |
|---|---|---|
| fast jumps 2 | node 2 | dummy |
| both move | node 3 | node 1 |
| both move | node 4 | node 2 |
| both move | node 5 | node 3 |
| stop: fast.next is null | — | ==slow = 3, right before victim 4== |

Then ~3.next = 5~ → ~1 → 2 → 3 → 5~.

### Steps

1. ~dummy~ points at head (protects the head-removal case)
2. ~fast = slow = dummy~; advance ~fast~ exactly ~n~ times
3. While ~fast.next~ is not null: move both forward
4. ~slow.next = slow.next.next~ — victim unlinked
5. Return ~dummy.next~

### Complexity

- **Time: O(n)** — a single pass
- **Space: O(1)** — two pointers

> INTERVIEW: "Why the dummy?" — if the victim is the head itself (n = list length), ~slow~ must stop one
> step BEFORE the head. Only the dummy node exists there. This is the classic follow-up trap.`,
        explanationHi: `### Ek line mein problem

~1 → 2 → 3 → 4 → 5~, end se 2nd node hatao → ~1 → 2 → 3 → 5~. Ek hi pass mein, pehle length gine bina.

### Boring wala tarika

- Pass 1: length L gino
- Pass 2: node ~L - n~ tak jao, victim skip karo
- Do pass — interviewer poochta hai: "EK pass mein ho sakta hai?"

### Smart idea: fixed gap rakho

**Station ki walkway** pe do doston ko socho. Ek dost doosre se theek **n step aage** chalta hai, hamesha. Jab aage wala wall (list ka end) pe pahunchta hai, peeche wala apne aap ==end se n door — victim ke theek peeche== khada hota hai.

Peeche kyun, upar kyun nahi? Node delete karne ke liye uska **previous** node chahiye. Dummy se gap shuru karne se ~slow~ previous pe hi land karta hai.

### Dry run

~1 → 2 → 3 → 4 → 5~, ~n = 2~

| moment | fast | slow |
|---|---|---|
| fast ke 2 jump | node 2 | dummy |
| dono badhe | node 3 | node 1 |
| dono badhe | node 4 | node 2 |
| dono badhe | node 5 | node 3 |
| ruko: fast.next null | — | ==slow = 3, victim 4 ke theek pehle== |

Phir ~3.next = 5~ → ~1 → 2 → 3 → 5~.

### Steps

1. ~dummy~ ko head pe point karo (head-removal case safe)
2. ~fast = slow = dummy~; ~fast~ ko theek ~n~ baar aage badhao
3. Jab tak ~fast.next~ null nahi hai: dono aage badhao
4. ~slow.next = slow.next.next~ — victim kat gaya
5. ~dummy.next~ return karo

### Complexity

- **Time: O(n)** — ek hi pass
- **Space: O(1)** — do pointers

> INTERVIEW: "Dummy kyun?" — agar victim head hi ho (n = list length), ~slow~ ko head se EK PEHLE
> rukna hai. Wahan sirf dummy node hai. Yehi classic follow-up trap hai.`,
        diagram: `list = 1→2→3→4→5, n = 2

fast +2 steps, then both move:
  slow at 3 when fast at 5 → slow is right before node 4
  3.next = 5  →  1→2→3→5`,
        memoryHook: `Fast runs ahead by n; when fast hits the wall, slow stands right behind the victim.`,
        hint: `If fast is exactly n nodes ahead of slow, where is slow when fast reaches the last node?`,
        tags: 'dsa, linked-list, two-pointers',
        difficulty: 'MEDIUM',
        codeExample:
          'public ListNode removeNthFromEnd(ListNode head, int n) {\n    ListNode dummy = new ListNode(0, head);\n    ListNode fast = dummy, slow = dummy;\n    for (int i = 0; i < n; i++) fast = fast.next;\n    while (fast.next != null) { fast = fast.next; slow = slow.next; }\n    slow.next = slow.next.next;\n    return dummy.next;\n}',
      },
      {
        question: `Copy List with Random Pointer (LC 138) — deep-copy a list where each node also has a random pointer to any node.`,
        answer: `Make the list its own HashMap — **interleave clones**:

1. Clone each node right after its original: ~A → A' → B → B' → ...~
2. Fix randoms: ~clone.random = orig.random.next~ (the clone sits right behind)
3. Unweave into two lists

==O(n) time, O(1) extra space.== The HashMap version (orig → clone) is simpler but O(n) space — know both.`,
        answerHi: `List ko uska khud ka HashMap bana do — **clones interleave karo**:

1. Har node ka clone original ke turant baad: ~A → A' → B → B' → ...~
2. Random fix: ~clone.random = orig.random.next~ (clone theek peeche baitha hai)
3. Dono lists unweave karo

==O(n) time, O(1) extra space.== HashMap version (orig → clone) simple hai par O(n) space — dono yaad rakho.`,
        explanation: `### Problem in one line

Each node has ~next~ AND a ~random~ pointer aimed at any node. **Deep-copy** the structure (brand-new nodes, nothing shared): ~A → B → C~ with ~A.random = C~ must produce ~A' → B' → C'~ where ~A'.random = C'~.

### The boring way

- HashMap ~orig → clone~: pass 1 clones the nodes, pass 2 wires next/random via the map
- Clean and correct — but O(n) extra space. The interviewer asks for O(1)

### The smart idea: the list becomes its own map

The map's only job is answering: "where is X's clone?" What if the clone **announces itself**?

Picture a school queue where every student holds hands with their **own twin** standing right behind them: ~A → A' → B → B' → C → C'~. Now, for any node, its clone is simply ==one step ahead== — at ~x.next~.

- Random fix: ~A.random = C~ → C's clone is ~C.next~ → ~A'.random = C.next = C'~. The code writes ~cur.next.random = cur.random.next~
- Finally unzip: originals on the even spots, clones on the odd spots

### Dry run

~A → B → C~, ~A.random = C~

| phase | action | list looks like |
|---|---|---|
| 1. interleave | clone each node behind itself | A → A' → B → B' → C → C' |
| 2. fix randoms | ~A'.random = A.random.next~ | A'.random = C' ✓ |
| 3. unweave | pull alternate nodes apart | ==A → B → C and A' → B' → C'== |

### Steps

1. Loop 1: for each ~cur~, create ~clone~, insert it as ~cur.next~, jump two
2. Loop 2: ~cur.next.random = cur.random.next~ (skip null randoms)
3. Loop 3: unweave — ~tail.next = cur.next~ builds the copy; ~cur.next = cur.next.next~ restores the original
4. Return the dummy-headed copy

### Complexity

- **Time: O(n)** — three passes
- **Space: O(1)** — the clones ARE the output; no extra map

> INTERVIEW: "Walk me through step 2." — say it slowly: after interleaving, every original's clone is
> its ~next~. So ~orig.random.next~ is exactly "the clone of my random". That one line is the whole problem.`,
        explanationHi: `### Ek line mein problem

Har node ke paas ~next~ BHI aur ~random~ pointer BHI hai (kisi bhi node pe). **Deep-copy** karo — bilkul naye nodes: ~A → B → C~ with ~A.random = C~ → ~A' → B' → C'~ jahan ~A'.random = C'~.

### Boring wala tarika

- HashMap ~orig → clone~: pass 1 nodes clone karo, pass 2 next/random map se wire karo
- Clean aur correct — par O(n) extra space. Interviewer O(1) maangta hai

### Smart idea: list khud map ban jaata hai

Map ka bas ek kaam hai: "X ka clone kahan hai?" Kya ho agar clone **khud hi apni jagah bata de**?

School queue socho — har student apne **twin** ka haath pakde hue, twin theek peeche khada hai: ~A → A' → B → B' → C → C'~. Ab kisi bhi node ka clone bas ==ek step aage== hai — ~x.next~ pe.

- Random fix: ~A.random = C~ → C ka clone ~C.next~ hai → ~A'.random = C.next = C'~. Code mein: ~cur.next.random = cur.random.next~
- Last mein unzip: original even positions pe, clones odd pe

### Dry run

~A → B → C~, ~A.random = C~

| phase | kaam | list dikhti hai |
|---|---|---|
| 1. interleave | har node ke peeche uska clone | A → A' → B → B' → C → C' |
| 2. random fix | ~A'.random = A.random.next~ | A'.random = C' ✓ |
| 3. unweave | alternate nodes alag | ==A → B → C aur A' → B' → C'== |

### Steps

1. Loop 1: har ~cur~ ka ~clone~ banao, ~cur.next~ pe insert karo, do step aage jao
2. Loop 2: ~cur.next.random = cur.random.next~ (null random skip karo)
3. Loop 3: unweave — ~tail.next = cur.next~ copy banata hai; ~cur.next = cur.next.next~ original restore karta hai
4. Dummy-headed copy return karo

### Complexity

- **Time: O(n)** — teen pass
- **Space: O(1)** — clones hi output hain, alag map nahi

> INTERVIEW: "Step 2 samjhao." — dheere bolo: interleave ke baad har original ka clone uska ~next~ hai.
> To ~orig.random.next~ matlab "mere random ka clone". Yeh ek line hi poora problem hai.`,
        diagram: `original+clones:  A → A2 → B → B2 → C → C2

random fix:  A.random = C  →  A2.random = C.next = C2

unweave:  A → B → C    and    A2 → B2 → C2`,
        memoryHook: `Each clone hides right behind its original; random's clone is random.next; then unzip.`,
        hint: `After inserting each clone right after its original, where does the clone of ANY random target live?`,
        tags: 'dsa, linked-list',
        difficulty: 'MEDIUM',
        codeExample:
          'public Node copyRandomList(Node head) {\n    if (head == null) return null;\n    for (Node cur = head; cur != null; ) {      // 1. interleave\n        Node clone = new Node(cur.val);\n        clone.next = cur.next;\n        cur.next = clone;\n        cur = clone.next;\n    }\n    for (Node cur = head; cur != null; cur = cur.next.next) // 2. randoms\n        if (cur.random != null) cur.next.random = cur.random.next;\n    Node dummy = new Node(0), tail = dummy;    // 3. unweave\n    for (Node cur = head; cur != null; ) {\n        tail.next = cur.next;\n        tail = tail.next;\n        cur.next = cur.next.next;\n        cur = cur.next;\n    }\n    return dummy.next;\n}',
      },
      {
        question: `Add Two Numbers (LC 2) — numbers stored in reverse order as lists; return their sum as a list.`,
        answer: `School-style addition, **digit by digit with carry**:

- ~sum = a + b + carry~ → write ~sum % 10~, carry ~sum / 10~
- Append digits to a dummy-headed result list
- Keep going while a list OR the carry survives — ==the final carry earns its own node==

O(max(m, n)) time, O(1) extra space.`,
        answerHi: `School wala jod, **digit by digit carry ke saath**:

- ~sum = a + b + carry~ → likho ~sum % 10~, naya carry ~sum / 10~
- Digits dummy-headed result list mein lagao
- List ya carry bacha hai to chalte raho — ==aakhri carry ka apna node banta hai==

O(max(m, n)) time, O(1) extra space.`,
        explanation: `### Problem in one line

~342 + 465 = 807~. But the numbers live as reversed lists: ~(2 → 4 → 3) + (5 → 6 → 4)~. Return ~7 → 0 → 8~.

### The boring way

- Convert lists to numbers, add, convert back — breaks the moment numbers exceed ~long~ (lists can be 100 nodes long!)
- The problem wants digit-by-digit simulation anyway

### The smart idea: your class-3 notebook

Do exactly what your **school notebook** did: write the numbers in columns, add each column, carry the extra to the next.

The twist here is actually a gift: the lists are **reversed** — least significant digit first — ==so you read them in exactly the order you add: left to right==.

Careful — two traps:
- Lists can be different lengths (treat missing digits as 0)
- A leftover carry at the end creates one extra node (99 + 1 = 100 → three nodes)

### Dry run

~a = 2 → 4 → 3~ (342), ~b = 5 → 6 → 4~ (465)

| column | digits | sum (with carry) | write | carry out |
|---|---|---|---|---|
| 1 | 2 + 5 | 7 | 7 | 0 |
| 2 | 4 + 6 | 10 | 0 | 1 |
| 3 | 3 + 4 (+1) | 8 | 8 | 0 |

==Result: 7 → 0 → 8== which is 807 ✓

### Steps

1. ~dummy~ head + ~tail~ pointer, ~carry = 0~
2. Loop while ~a~ or ~b~ or ~carry~ is alive
3. ~sum = carry + (a ? a.val : 0) + (b ? b.val : 0)~
4. Append a new node with ~sum % 10~; set ~carry = sum / 10~
5. Advance whichever lists still exist; return ~dummy.next~

### Complexity

- **Time: O(max(m, n))** — one step per digit of the longer number
- **Space: O(1)** extra — the output list is required, so it is not counted

> INTERVIEW: "Where do people fail?" — the final carry and the unequal lengths. Test ~(9 → 9) + (1)~
> = ~0 → 0 → 1~ before you say "done".`,
        explanationHi: `### Ek line mein problem

~342 + 465 = 807~. Par numbers reversed lists mein hain: ~(2 → 4 → 3) + (5 → 6 → 4)~. Return karo ~7 → 0 → 8~.

### Boring wala tarika

- Lists ko numbers banao, jodo, wapas list banao — ~long~ se bade numbers pe toot jaata hai (lists 100 nodes ki ho sakti hain!)
- Problem to digit-by-digit simulation chahti hi hai

### Smart idea: class 3 ki copy

Wahi karo jo **school ki copy** mein karte the: columns banao, har column jodo, extra agle column mein le jao (carry).

Yahan ek twist gift hai: lists **reversed** hain — chhota digit pehle — ==matlab jis order mein jodna hai, usi order mein padhi jaati hain: left se right==.

Dhyan — do traps:
- Lists alag length ki ho sakti hain (gaayab digits = 0 maano)
- Last mein bacha carry ek extra node banata hai (99 + 1 = 100 → teen nodes)

### Dry run

~a = 2 → 4 → 3~ (342), ~b = 5 → 6 → 4~ (465)

| column | digits | sum (carry ke saath) | likho | carry |
|---|---|---|---|---|
| 1 | 2 + 5 | 7 | 7 | 0 |
| 2 | 4 + 6 | 10 | 0 | 1 |
| 3 | 3 + 4 (+1) | 8 | 8 | 0 |

==Result: 7 → 0 → 8== yani 807 ✓

### Steps

1. ~dummy~ head + ~tail~ pointer, ~carry = 0~
2. Loop chalao jab tak ~a~ ya ~b~ ya ~carry~ zinda hai
3. ~sum = carry + (a ? a.val : 0) + (b ? b.val : 0)~
4. Naya node ~sum % 10~ ke saath lagao; ~carry = sum / 10~
5. Jo lists bachi hain unhe badhao; ~dummy.next~ return karo

### Complexity

- **Time: O(max(m, n))** — lambe number ke har digit pe ek step
- **Space: O(1)** extra — output list to chahiye hi, wo count nahi hota

> INTERVIEW: "Log kahan galti karte hain?" — last carry aur alag lengths. ~(9 → 9) + (1)~ = ~0 → 0 → 1~
> se test karke hi bolo "done".`,
        diagram: `(2→4→3) + (5→6→4)  =  342 + 465 = 807

  2 → 4 → 3
+ 5 → 6 → 4
───────────
  7 → 0 → 8     (carry: 0 → 1 → 0)`,
        memoryHook: `Add digits plus carry — the carry marches right and may claim one last node.`,
        hint: `What single extra bit must survive from one column to the next?`,
        tags: 'dsa, linked-list, math',
        difficulty: 'MEDIUM',
        codeExample:
          'public ListNode addTwoNumbers(ListNode a, ListNode b) {\n    ListNode dummy = new ListNode(), tail = dummy;\n    int carry = 0;\n    while (a != null || b != null || carry > 0) {\n        int sum = carry + (a != null ? a.val : 0) + (b != null ? b.val : 0);\n        carry = sum / 10;\n        tail.next = new ListNode(sum % 10);\n        tail = tail.next;\n        if (a != null) a = a.next;\n        if (b != null) b = b.next;\n    }\n    return dummy.next;\n}',
      },
      {
        question: `Linked List Cycle (LC 141) — does the list contain a cycle? (plus LC 142: find where it starts)`,
        answer: `**Floyd's tortoise and hare**: ~slow~ +1 step, ~fast~ +2 steps.

- They meet → cycle exists (the gap shrinks by 1 every step)
- ~fast~ falls off the end (null) → no cycle

LC 142 follow-up: after meeting, ==reset one pointer to head; both walk +1 — they meet at the cycle entrance==. O(n) time, O(1) space.`,
        answerHi: `**Floyd ka tortoise aur hare**: ~slow~ +1 step, ~fast~ +2 steps.

- Dono mile → cycle hai (gap har step 1 ghata hai)
- ~fast~ end se bahar gir gaya (null) → cycle nahi

LC 142 follow-up: meet ke baad ==ek pointer head pe reset karo; dono +1 chalao — cycle entrance pe milenge==. O(n) time, O(1) space.`,
        explanation: `### Problem in one line

Does the list loop back on itself? ~1 → 2 → 3 → 4 → 5~ where 5 points back to 3 — yes, cycle. Detect it in O(1) space (no HashSet allowed).

### The boring way

- HashSet of visited nodes — the moment you see a repeat, cycle. But O(n) space
- Or a step limit — fragile and wrong on big inputs

### The smart idea: two runners on a track

Think of **two runners on a circular track**, one twice as fast. On a straight road the fast one simply finishes. But on a loop? ==Every step, the gap between them shrinks by 1 — a meeting becomes unavoidable.==

- ~slow = slow.next~ (1 step)
- ~fast = fast.next.next~ (2 steps)
- ~slow = fast~ → cycle. ~fast~ or ~fast.next~ becomes null → no cycle

### Dry run

~1 → 2 → 3 → 4 → 5~, and 5 loops back to 3:

~~~
step:     0    1    2    3
slow:     1    2    3    4
fast:     1    3    5    4   ← catches slow at 4 → CYCLE
~~~

LC 142 (find the entrance): after the meeting, send one pointer back to head; both now move +1. ==They meet exactly at node 3 — the entrance.== (Check: the head pointer walks 1→2→3 while the meeting pointer walks 4→5→3.)

### Steps

1. ~slow = fast = head~
2. While ~fast~ and ~fast.next~ exist:
3. ~slow = slow.next~, ~fast = fast.next.next~
4. ~slow = fast~? → return true
5. Loop ends → ~false~

### Complexity

- **Time: O(n)** — slow never walks more than the tail plus one loop
- **Space: O(1)** — two pointers, that is the whole point

> INTERVIEW: "Prove they must meet." — inside the cycle, the gap from fast to slow drops by 1 each tick
> (mod cycle length), so it must hit 0. "And the entrance trick?" — the head-to-meeting distance is a whole
> multiple of the cycle length — a classic whiteboard proof, offer to sketch it.`,
        explanationHi: `### Ek line mein problem

Kya list khud pe loop kar leti hai? ~1 → 2 → 3 → 4 → 5~ jahan 5 wapas 3 pe point karta hai — haan, cycle. O(1) space mein pakdo (HashSet allowed nahi).

### Boring wala tarika

- Visited nodes ka HashSet — repeat dikha to cycle. Par O(n) space
- Ya step limit lagao — fragile aur galat

### Smart idea: track pe do runners

**Circular track pe do runners** socho — ek dugna tez. Seedhi road pe fast wala bas finish kar leta hai. Par loop pe? ==Har step dono ka gap 1 ghat-ta hai — milna pakka hai.==

- ~slow = slow.next~ (1 step)
- ~fast = fast.next.next~ (2 steps)
- ~slow = fast~ → cycle. ~fast~ ya ~fast.next~ null → cycle nahi

### Dry run

~1 → 2 → 3 → 4 → 5~, aur 5 wapas 3 pe:

~~~
step:     0    1    2    3
slow:     1    2    3    4
fast:     1    3    5    4   ← 4 pe slow ko pakad liya → CYCLE
~~~

LC 142 (entrance dhundo): meet hone ke baad ek pointer head pe bhejo; dono ab +1 chalao. ==Woh theek node 3 pe milenge — entrance.== (Check: head wala 1→2→3 chalta hai, meeting wala 4→5→3.)

### Steps

1. ~slow = fast = head~
2. Jab tak ~fast~ aur ~fast.next~ exist karte hain:
3. ~slow = slow.next~, ~fast = fast.next.next~
4. ~slow = fast~? → true return karo
5. Loop khatam → ~false~

### Complexity

- **Time: O(n)** — slow tail + ek loop se zyada nahi chalta
- **Space: O(1)** — do pointers, yahi to point hai

> INTERVIEW: "Milna pakka kaise?" — cycle ke andar fast-slow ka gap har tick 1 ghata hai (cycle length
> mod), to 0 pe pahunchega hi. "Entrance wala trick?" — head se meeting tak ki doori cycle length ka
> multiple hoti hai — classic whiteboard proof hai, sketch offer karo.`,
        diagram: `1 → 2 → 3 → 4 → 5
        ↑__________|     (5 loops back to 3)

step:    0    1    2    3
slow:    1    2    3    4
fast:    1    3    5    4   → MEET at 4 → cycle!

phase 2: one back to head, both +1 → meet at 3 (entrance)`,
        memoryHook: `Two runners on a circular track must collide; reset one to the start and they meet at the entrance.`,
        hint: `If both run on a loop, what happens to the gap between them each tick?`,
        tags: 'dsa, linked-list, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public boolean hasCycle(ListNode head) {\n    ListNode slow = head, fast = head;\n    while (fast != null && fast.next != null) {\n        slow = slow.next;\n        fast = fast.next.next;\n        if (slow == fast) return true;\n    }\n    return false;\n}',
      },
      {
        question: `Find the Duplicate Number (LC 287) — n+1 numbers in range [1,n], one duplicate; find it without modifying the array, O(1) space.`,
        answer: `Read ~nums[i]~ as "the next index" — the array becomes a linked list:

- A repeated value = two indices pointing at one node = a **cycle**
- Floyd phase 1: fast/slow meet inside the cycle
- Phase 2: reset one to 0, walk both +1 → ==meeting point = the duplicate==

O(n) time, O(1) space, array untouched.`,
        answerHi: `~nums[i]~ ko "agla index" maano — array ban jaata hai linked list:

- Repeat value = do indices ek node pe = **cycle**
- Floyd phase 1: fast/slow cycle ke andar milte hain
- Phase 2: ek pointer 0 pe reset, dono +1 → ==meeting point hi duplicate==

O(n) time, O(1) space, array untouched.`,
        explanation: `### Problem in one line

~n + 1~ numbers, all in range ~[1, n]~ — so exactly one value repeats. ~nums = [1, 3, 4, 2, 2]~ → duplicate is 2. Constraints: no sorting, no modifying, O(1) space.

### The boring way

- Sort and scan neighbours — modifying, forbidden
- HashSet — O(n) space, forbidden
- Binary search on values (count elements ≤ mid) — allowed, but O(n log n)
- The constraints are shouting: "think linked list!"

### The smart idea: the array is a secret linked list

Pretend each value is a **treasure-map instruction**: "standing at index i, jump to index nums[i]".

- ~nums = [1, 3, 4, 2, 2]~ gives: 0 → 1 → 3 → 2 → 4 → 2 → 4 → ...
- ==The repeated value means TWO indices point at the same node — a cycle is born, and its entrance IS the duplicate.==
- Now run Floyd's tortoise and hare — on an array!

### Dry run

~nums = [1, 3, 4, 2, 2]~ — jumps: 0→1→3→2→4→2→4...

Phase 1 (slow +1, fast +2):

| tick | slow | fast |
|---|---|---|
| start | 1 | 3 |
| 1 | 3 | 4 |
| 2 | 2 | 4 |
| 3 | 4 | ==4 — meet!== |

Phase 2 (slow reset to 0, both +1):

| tick | slow | fast |
|---|---|---|
| start | 0 | 4 |
| 1 | 1 | 2 |
| 2 | 3 | 4 |
| 3 | 2 | ==2 — meet at 2, the duplicate!== |

### Steps

1. Interpret ~i → nums[i]~ as list pointers
2. Phase 1: ~slow = nums[0]~, ~fast = nums[nums[0]]~; advance +1 / +2 until equal
3. Phase 2: reset ~slow = 0~; both advance +1 until equal
4. The meeting index IS the duplicate value — return it

### Complexity

- **Time: O(n)** — both Floyd phases are linear
- **Space: O(1)** — two integer "pointers"

> INTERVIEW: "Why must a cycle exist?" — every step lands on a valid index (values are 1..n), and a
> finite walk that never dies must repeat an index. "Why is the entrance the duplicate?" — the entrance is
> the value TWO different indices point at.`,
        explanationHi: `### Ek line mein problem

~n + 1~ numbers, sab range ~[1, n]~ mein — matlab ek value repeat hoti hai. ~nums = [1, 3, 4, 2, 2]~ → duplicate 2. Constraints: sort nahi, modify nahi, O(1) space.

### Boring wala tarika

- Sort karke neighbours dekho — modify karna padta hai, mana hai
- HashSet — O(n) space, mana hai
- Values pe binary search (count ≤ mid) — chalta hai, par O(n log n)
- Constraints chillate hain: "linked list socho!"

### Smart idea: array ek chhupa hua linked list hai

Har value ko **treasure map ka instruction** maano: "index i pe khade ho, to index nums[i] pe jump karo".

- ~nums = [1, 3, 4, 2, 2]~ deta hai: 0 → 1 → 3 → 2 → 4 → 2 → 4 → ...
- ==Repeat value matlab DO indices same node pe point karte hain — cycle ban gaya, aur uska entrance HI duplicate hai.==
- Ab Floyd ka tortoise-hare chalao — array pe!

### Dry run

~nums = [1, 3, 4, 2, 2]~ — jumps: 0→1→3→2→4→2→4...

Phase 1 (slow +1, fast +2):

| tick | slow | fast |
|---|---|---|
| start | 1 | 3 |
| 1 | 3 | 4 |
| 2 | 2 | 4 |
| 3 | 4 | ==4 — mil gaye!== |

Phase 2 (slow ko 0 pe reset, dono +1):

| tick | slow | fast |
|---|---|---|
| start | 0 | 4 |
| 1 | 1 | 2 |
| 2 | 3 | 4 |
| 3 | 2 | ==2 — meet at 2, yehi duplicate!== |

### Steps

1. ~i → nums[i]~ ko list pointers ki tarah samjho
2. Phase 1: ~slow = nums[0]~, ~fast = nums[nums[0]]~; barabar hone tak +1 / +2 chalao
3. Phase 2: ~slow = 0~ reset karo; dono +1 chalao jab tak barabar na hon
4. Meeting index HI duplicate value hai — return karo

### Complexity

- **Time: O(n)** — Floyd ke dono phase linear hain
- **Space: O(1)** — do integer "pointers"

> INTERVIEW: "Cycle hona zaroori kyun?" — har step valid index pe land karta hai (values 1..n), aur
> finite walk jo kabhi mare nahi, wo index repeat karegi hi. "Entrance duplicate kyun?" — entrance us
> value pe hota hai jise DO alag indices point karte hain.`,
        diagram: `nums = [1,3,4,2,2]

 0 → 1 → 3 → 2 → 4
             ↑____|

cycle entrance = 2 = duplicate`,
        memoryHook: `Duplicate value = two roads into one node = cycle entrance. Floyd finds it.`,
        hint: `If nums[i] means "the next index", what does a repeated value create?`,
        tags: 'dsa, linked-list, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int findDuplicate(int[] nums) {\n    int slow = nums[0], fast = nums[nums[0]];\n    while (slow != fast) { slow = nums[slow]; fast = nums[nums[fast]]; }\n    slow = 0;\n    while (slow != fast) { slow = nums[slow]; fast = nums[fast]; }\n    return slow;\n}',
      },
      {
        question: `LRU Cache (LC 146) — design a cache with O(1) get and put that evicts the least recently used item at capacity.`,
        answer: `**HashMap + doubly linked list**, division of labour:

- Map (key → node): O(1) **lookup**
- DLL (head = freshest, tail = stalest): O(1) **reorder + evict**
- ~get~: move node to front. ~put~: insert at front; full? ==evict tail.prev + its map entry==

Everything O(1). Java shortcut: ~LinkedHashMap~ with ~accessOrder~.`,
        answerHi: `**HashMap + doubly linked list**, kaam ki baant:

- Map (key → node): O(1) **lookup**
- DLL (head = naya, tail = purana): O(1) **reorder + evict**
- ~get~: node front pe. ~put~: front pe daalo; full? ==tail.prev evict + map entry==

Sab O(1). Java shortcut: ~LinkedHashMap~ with ~accessOrder~.`,
        explanation: `### Problem in one line

Design a cache of fixed capacity. ~get(key)~ and ~put(key, value)~ must both run in **O(1)**. When full, evict the **least recently used** entry.

### The boring way

- A plain HashMap with a timestamp per key, scanning for the oldest on eviction — O(n) evict
- Or a list alone: O(1) reorder, but O(n) lookup
- You need TWO abilities at once — a single structure cannot give both

### The smart idea: the recents row

Think of your phone's **recently used apps** row. Tap an app → it jumps to the front of the recents. The app at the very back gets killed when memory runs out.

Two structures, one team:
- **HashMap** — "where does key k live?" Instant.
- **Doubly linked list** — the recents row. ==A node can unlink itself in O(1) because it knows BOTH neighbours.==
- Every touch = move the node to the front (right after the head sentinel)
- Eviction = remove the node just before the tail sentinel, plus its map entry

Why doubly and not singly linked? Removal needs the previous node — only a DLL hands you ~prev~ for free.

### Dry run

Capacity 2 — the classic op sequence:

| op | list (front ← back) | map | note |
|---|---|---|---|
| put(1,1) | 1 | {1} | |
| put(2,2) | 2 → 1 | {1,2} | 2 is newest |
| get(1) → 1 | 1 → 2 | {1,2} | 1 touched → front |
| put(3,3) | 3 → 1 | {1,3} | ==full → 2 evicted (tail side)== |

### Steps

1. Sentinels ~head~ and ~tail~; map ~key → node~
2. ~get~: node missing → ~-1~; else unlink + move to front, return the value
3. ~put~ on an existing key: update value, move to front
4. ~put~ on a new key when full: evict ~tail.prev~ (unlink + ~map.remove~)
5. Insert the new node at the front + ~map.put~

### Complexity

- **Time: O(1)** for both ~get~ and ~put~ — a map lookup plus a few pointer swaps
- **Space: O(capacity)** — at most capacity nodes live

> INTERVIEW: "Why is this a top-5 design question?" — it tests structure combination: HashMap for lookup,
> DLL for order, each covering the other's weakness. Follow-up: LFU cache — same skeleton with frequency
> buckets. Also mention ~LinkedHashMap(accessOrder, removeEldestEntry)~ as the Java one-liner.`,
        explanationHi: `### Ek line mein problem

Fixed capacity ka cache design karo. ~get(key)~ aur ~put(key, value)~ dono **O(1)** mein. Full hone pe **least recently used** entry nikaal do.

### Boring wala tarika

- Simple HashMap + har key ka timestamp, eviction pe sabse purana scan — O(n) evict
- Ya sirf list: reorder O(1), par lookup O(n)
- Tumhe DONO abilities chahiye — ek structure dono nahi de sakta

### Smart idea: recents ki row

Phone ke **recently used apps** ki row socho. App tap karo → recents ke front pe kood jaati hai. Sabse peeche wali app memory full hone pe kill ho jaati hai.

Do structures, ek team:
- **HashMap** — "key k rehti kahan?" Instant.
- **Doubly linked list** — recents ki row. ==Node O(1) mein khud ko unlink kar sakti hai kyunki usse DONO padosi pata hain.==
- Har touch = node ko front le jao (head sentinel ke theek baad)
- Eviction = tail sentinel se theek pehle wali node hatao + map entry bhi

Doubly kyun, singly nahi? Removal ko previous node chahiye — sirf DLL ~prev~ free mein deti hai.

### Dry run

Capacity 2 — classic operation sequence:

| op | list (front ← back) | map | note |
|---|---|---|---|
| put(1,1) | 1 | {1} | |
| put(2,2) | 2 → 1 | {1,2} | 2 naya hai |
| get(1) → 1 | 1 → 2 | {1,2} | 1 touch → front |
| put(3,3) | 3 → 1 | {1,3} | ==full → 2 evict (tail side)== |

### Steps

1. Sentinels ~head~ aur ~tail~; map ~key → node~
2. ~get~: node nahi mili → ~-1~; warna unlink + front pe le jao, value return karo
3. ~put~ existing key pe: value update, front pe le jao
4. ~put~ naye key pe jab full ho: ~tail.prev~ evict (unlink + ~map.remove~)
5. Naya node front pe insert + ~map.put~

### Complexity

- **Time: O(1)** — ~get~ aur ~put~ dono: map lookup + kuch pointer swaps
- **Space: O(capacity)** — max capacity nodes

> INTERVIEW: "Yeh top-5 design question kyun?" — structure combination test karta hai: HashMap lookup
> ke liye, DLL order ke liye — ek doosre ki kamzori poorte hain. Follow-up: LFU cache — same skeleton,
> frequency buckets ke saath. Java one-liner bhi bolo: ~LinkedHashMap(accessOrder, removeEldestEntry)~.`,
        diagram: `capacity 2:  put(1,1) put(2,2) get(1) put(3,3)

after put(2):  head ⇄ 2 ⇄ 1 ⇄ tail
get(1):        head ⇄ 1 ⇄ 2 ⇄ tail   (1 touched → front)
put(3,3):      head ⇄ 3 ⇄ 1 ⇄ tail   (2 evicted — LRU tail)`,
        memoryHook: `Map finds it in O(1), list remembers who is stale. Touch = move to head.`,
        hint: `Which structure gives O(1) lookup, and which gives O(1) reorder — and how do they cooperate?`,
        tags: 'dsa, linked-list, design, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'class LRUCache {\n    class Node { int k, v; Node prev, next; }\n    private final int cap;\n    private final Map<Integer, Node> map = new HashMap<>();\n    private final Node head = new Node(), tail = new Node();\n\n    public LRUCache(int capacity) {\n        cap = capacity;\n        head.next = tail; tail.prev = head;\n    }\n\n    public int get(int key) {\n        Node n = map.get(key);\n        if (n == null) return -1;\n        remove(n); addFront(n);\n        return n.v;\n    }\n\n    public void put(int key, int value) {\n        Node n = map.get(key);\n        if (n != null) { n.v = value; remove(n); addFront(n); return; }\n        if (map.size() == cap) { Node lru = tail.prev; remove(lru); map.remove(lru.k); }\n        Node nn = new Node(); nn.k = key; nn.v = value;\n        addFront(nn); map.put(key, nn);\n    }\n\n    private void remove(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }\n    private void addFront(Node n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }\n}',
      },
      {
        question: `Merge K Sorted Lists (LC 23) — merge k sorted linked lists into one.`,
        answer: `**Min-heap of the k current fronts**:

- Push every list head; pop the smallest → append to result → push its ~next~
- The heap never holds more than k nodes → each op is O(log k)
- ~n~ nodes total → ==O(n log k) time==, O(k) space

Pairwise divide-and-conquer merging: same bound. Sequential merging: O(nk) — the trap.`,
        answerHi: `**Min-heap mein k current fronts**:

- Har list ka head push karo; sabse chhota pop → result mein → uska ~next~ push
- Heap mein kabhi k se zyada nahi → har op O(log k)
- Total ~n~ nodes → ==O(n log k) time==, O(k) space

Pairwise divide-and-conquer merge: same bound. Ek-ek karke merge: O(nk) — trap.`,
        explanation: `### Problem in one line

~1→4→5~, ~1→3→4~, ~2→6~ — merge all three into ~1→1→2→3→4→4→5→6~.

### The boring way

- Collect all values, sort, rebuild — O(n log n); ignores that the lists are pre-sorted
- Merge list 1 into 2, the result into 3, and so on — each merge can walk all n nodes, k times: **O(nk)**
- Both waste the gift you were handed: k already-sorted runs

### The smart idea: the manager's counter

Think of **k delivery partners** waiting at one counter. The manager only needs to know one thing: **whose package is next?**

That is a **min-heap** (a priority queue — the smallest element always sits on top, in O(log size)):
- Put the **front node of every list** into the heap
- Pop the smallest → it is globally next. Append it to the result.
- If it had a ~next~, push that into the heap
- ==Only k candidates are ever in play, so each heap operation costs just O(log k)==

### Dry run

Lists: ~1→4→5~, ~1→3→4~, ~2→6~

| pop | result so far | pushed next | heap after |
|---|---|---|---|
| 1 (L1) | 1 | 4 | {1, 2, 4} |
| 1 (L2) | 1→1 | 3 | {2, 3, 4} |
| 2 (L3) | 1→1→2 | 6 | {3, 4, 6} |
| 3 | 1→1→2→3 | 4 | {4, 4, 6} |
| 4 | ...→4 | 5 | {4, 5, 6} |
| 4, 5, 6 | ...→4→5→6 | — | empty |

Final: ==1→1→2→3→4→4→5→6==

### Steps

1. ~PriorityQueue~ ordered by ~node.val~; offer every non-null head
2. ~dummy~ + ~tail~ for the result
3. While the heap is non-empty: pop the smallest, link it at ~tail.next~
4. If the popped node has a ~next~ → offer it
5. Return ~dummy.next~

### Complexity

- **Time: O(n log k)** — n nodes, each heap operation O(log k)
- **Space: O(k)** — the heap holds at most k nodes at once

> INTERVIEW: "Alternative with the same bound?" — pairwise divide and conquer: merge the lists two at a
> time (merge sort's combine step); it reuses ~mergeTwoLists~ and is easier to write from memory.
> Sequential merging is the trap answer at O(nk).`,
        explanationHi: `### Ek line mein problem

~1→4→5~, ~1→3→4~, ~2→6~ — teeno ko merge karo: ~1→1→2→3→4→4→5→6~.

### Boring wala tarika

- Saari values lo, sort karo, list banao — O(n log n); pre-sorted hona waste
- List 1 + 2 merge, result + 3 merge... — har merge poore n nodes chhoo sakta hai, k baar: **O(nk)**
- Dono tumhara gift phenk rahe hain: k already-sorted runs

### Smart idea: manager ka counter

**k delivery partners** socho, ek counter pe line mein. Manager ko bas ek cheez chahiye: **agli package kiski hai?**

Wahi hai **min-heap** (priority queue — sabse chhota element hamesha top pe, O(log size) mein):
- Har list ka **front node** heap mein daalo
- Sabse chhota pop karo → woh globally next hai. Result mein lagao.
- Uska ~next~ tha to heap mein daal do
- ==Bilkul k candidates hi game mein hain, isliye har heap operation sirf O(log k)==

### Dry run

Lists: ~1→4→5~, ~1→3→4~, ~2→6~

| pop | ab tak result | next push | heap baad mein |
|---|---|---|---|
| 1 (L1) | 1 | 4 | {1, 2, 4} |
| 1 (L2) | 1→1 | 3 | {2, 3, 4} |
| 2 (L3) | 1→1→2 | 6 | {3, 4, 6} |
| 3 | 1→1→2→3 | 4 | {4, 4, 6} |
| 4 | ...→4 | 5 | {4, 5, 6} |
| 4, 5, 6 | ...→4→5→6 | — | khaali |

Final: ==1→1→2→3→4→4→5→6==

### Steps

1. ~PriorityQueue~ jo ~node.val~ se order hota hai; har non-null head offer karo
2. Result ke liye ~dummy~ + ~tail~
3. Heap khaali na ho: sabse chhota pop karo, ~tail.next~ pe link karo
4. Pop kiye node ka ~next~ hai → offer karo
5. ~dummy.next~ return karo

### Complexity

- **Time: O(n log k)** — n nodes, har heap operation O(log k)
- **Space: O(k)** — heap mein max k nodes

> INTERVIEW: "Same bound ka alternative?" — pairwise divide and conquer: lists do-do karke merge karo
> (merge sort ka combine step); ~mergeTwoLists~ reuse hota hai, yaad se likhna easy. Sequential merge
> O(nk) ke saath trap answer hai.`,
        diagram: `lists: 1→4→5   1→3→4   2→6

heap starts: [1, 1, 2]
pop 1 → push 4 → heap [1,2,4]
pop 1 → push 3 → heap [2,4,3]
pop 2 → push 6 → heap [4,3,6] ...

result: 1→1→2→3→4→4→5→6`,
        memoryHook: `A heap of "who has the smallest next value" — always feed the result from the winner.`,
        hint: `If you only compare the current fronts of the k lists, how many candidates are in play at once?`,
        tags: 'dsa, linked-list, heap, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'public ListNode mergeKLists(ListNode[] lists) {\n    PriorityQueue<ListNode> heap = new PriorityQueue<>((x, y) -> x.val - y.val);\n    for (ListNode l : lists) if (l != null) heap.offer(l);\n\n    ListNode dummy = new ListNode(), tail = dummy;\n    while (!heap.isEmpty()) {\n        ListNode n = heap.poll();\n        tail.next = n;\n        tail = tail.next;\n        if (n.next != null) heap.offer(n.next);\n    }\n    return dummy.next;\n}',
      },
      {
        question: `Reverse Nodes in K-Group (LC 25) — reverse every group of k nodes; a final partial group stays as-is.`,
        answer: `Group-wise reversal with careful stitching:

- From ~groupPrev~ count k nodes ahead; fewer than k → stop, leave them alone
- Reverse that segment (the standard 3-pointer loop)
- ==Stitch prev-group-tail → new head; carry the new tail; dummy anchors group 1==

O(n) time, O(1) space — bugs live in the wiring, not the reversal.`,
        answerHi: `Group-wise reversal, wiring ka dhyan:

- ~groupPrev~ se k nodes aage gino; k se kam → ruk jao, unhe chhod do
- Segment reverse karo (wahi 3-pointer loop)
- ==Pichle group ka tail → naya head stitch karo; naya tail aage le jao; dummy pehla group sambhale==

O(n) time, O(1) space — bugs reversal mein nahi, wiring mein hote hain.`,
        explanation: `### Problem in one line

~k = 2~: ~1 → 2 → 3 → 4 → 5~ becomes ~2 → 1 → 4 → 3 → 5~. Reverse every **full** group of k; a short leftover group at the end stays untouched.

### The boring way

- Copy each group's values into an array, reverse, write back — O(n) extra space and ugly
- Or recursion — clean but O(n/k) stack, and interviewers often want iterative

### The smart idea: reversal sold in groups

This is LC 206's reversal, but **sold in groups**. The hard part is not flipping arrows — it is the **wiring between groups**. Four things matter per group:

- ~groupPrev~ — the node before the group (dummy, for the first group)
- ~kth~ — the last node of the group (your countdown target)
- the group's **old head** — becomes the group's new **tail**
- ~kth.next~ — the next group's frontier

==Reverse the segment, reconnect the previous group to the new head, then carry the new tail forward.==

Think of **train coaches being rearranged in blocks** — accidents happen at the couplings between blocks, not inside a coach.

### Dry run

~k = 2~, list ~1 → 2 → 3 → 4 → 5~

| round | group | kth found? | after wiring | list so far |
|---|---|---|---|---|
| 1 | 1→2 | yes (node 2) | dummy → 2 → 1 | 2 → 1 → 3 → 4 → 5 |
| 2 | 3→4 | yes (node 4) | 1 → 4 → 3 | 2 → 1 → 4 → 3 → 5 |
| 3 | 5 only | ==no → stop== | untouched | 2 → 1 → 4 → 3 → 5 |

### Steps

1. ~dummy~ before head; ~groupPrev = dummy~
2. Walk ~kth~ = ~groupPrev~ advanced k times; if it falls off the end → break
3. Reverse from ~groupPrev.next~ up to ~kth~ (stop when ~prev = kth~)
4. ~newTail = groupPrev.next~ (the old group head); ~groupPrev.next = kth~
5. ~groupPrev = newTail~; repeat
6. Return ~dummy.next~

### Complexity

- **Time: O(n)** — each node is touched a constant number of times
- **Space: O(1)** — pointer surgery only

> INTERVIEW: "What breaks first?" — the wiring: forgetting ~dummy~ for group 1, or losing ~kth.next~
> before the reversal. Draw the 4 pointers BEFORE coding — interviewers watch for exactly that discipline.`,
        explanationHi: `### Ek line mein problem

~k = 2~: ~1 → 2 → 3 → 4 → 5~ ban jaata hai ~2 → 1 → 4 → 3 → 5~. Har **pore** group of k ko reverse karo; end ka chhota leftover group waise hi rehne do.

### Boring wala tarika

- Har group ki values array mein lo, ulta karo, wapas likho — O(n) extra space, ugly
- Ya recursion — clean par O(n/k) stack, aur interviewer iterative maangta hai

### Smart idea: reversal, groups mein bike hui

Yeh LC 206 wala reversal hai — bas **groups mein**. Mushkil arrow palna nahi — **groups ke beech ki wiring** hai. Har group mein chaar cheezein matter karti hain:

- ~groupPrev~ — group se pehle wala node (pehle group ke liye dummy)
- ~kth~ — group ka last node (countdown ka target)
- group ka **purana head** — jo group ka naya **tail** ban jaata hai
- ~kth.next~ — agle group ka border

==Segment reverse karo, pichla group naye head se jodo, phir naya tail aage le jao.==

**Train ke coaches** socho jo blocks mein arrange ho rahe hain — accident coach ke andar nahi, blocks ke **coupling** pe hoti hai.

### Dry run

~k = 2~, list ~1 → 2 → 3 → 4 → 5~

| round | group | kth mila? | wiring ke baad | list ab tak |
|---|---|---|---|---|
| 1 | 1→2 | haan (node 2) | dummy → 2 → 1 | 2 → 1 → 3 → 4 → 5 |
| 2 | 3→4 | haan (node 4) | 1 → 4 → 3 | 2 → 1 → 4 → 3 → 5 |
| 3 | sirf 5 | ==nahi → stop== | untouched | 2 → 1 → 4 → 3 → 5 |

### Steps

1. Head se pehle ~dummy~; ~groupPrev = dummy~
2. ~kth~ = ~groupPrev~ se k step aage; end se bahar gir gaya → break
3. ~groupPrev.next~ se ~kth~ tak reverse karo (~prev = kth~ hone pe rukna)
4. ~newTail = groupPrev.next~ (purana group head); ~groupPrev.next = kth~
5. ~groupPrev = newTail~; repeat karo
6. ~dummy.next~ return karo

### Complexity

- **Time: O(n)** — har node constant baar touch hota hai
- **Space: O(1)** — sirf pointer surgery

> INTERVIEW: "Sabse pehle kya tootta hai?" — wiring: group 1 ke liye ~dummy~ bhoolna, ya reversal se
> pehle ~kth.next~ kho dena. Code likhne se PEHLE 4 pointers draw karo — interviewer yehi discipline
> dekh raha hai.`,
        diagram: `k=2:  1→2→3→4→5

  [1→2] → [3→4] → 5
   rev: 2→1   4→3

  dummy → 2 → 1 → 4 → 3 → 5
          (last group size 1 < 2 → untouched)`,
        memoryHook: `Check k, reverse k, stitch prev-tail to new-head, carry the new tail forward.`,
        hint: `After reversing a group, which TWO nodes must be reconnected to the outside world?`,
        tags: 'dsa, linked-list',
        difficulty: 'HARD',
        codeExample:
          'public ListNode reverseKGroup(ListNode head, int k) {\n    ListNode dummy = new ListNode(0, head);\n    ListNode groupPrev = dummy;\n\n    while (true) {\n        ListNode kth = groupPrev;\n        for (int i = 0; i < k && kth != null; i++) kth = kth.next;\n        if (kth == null) break;             // fewer than k left\n\n        ListNode prev = kth.next, curr = groupPrev.next;\n        while (prev != kth) {               // reverse the group\n            ListNode nx = curr.next;\n            curr.next = prev;\n            prev = curr;\n            curr = nx;\n        }\n        ListNode newTail = groupPrev.next;  // was group head\n        groupPrev.next = kth;               // new group head\n        groupPrev = newTail;\n    }\n    return dummy.next;\n}',
      },
    ],
  },
]
