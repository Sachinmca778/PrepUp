import type { SeedTopic } from './types'

export const dsa10: SeedTopic[] = [
  {
    name: '27. DSA: Math & Geometry',
    description: 'NeetCode 150 — Math & Geometry: matrix rotations, spirals, fast exponentiation, big-number arithmetic.',
    color: 'amber',
    icon: 'calculator',
    order: 27,
    questions: [
      {
        question: `Rotate Image (LC 48) — rotate an n×n matrix 90° clockwise in place.`,
        answer: `Two flips = one rotation, in place:

- **Transpose** — swap ~m[i][j]~ with ~m[j][i]~ (flip across the main diagonal)
- **Reverse each row** — left ↔ right flip

==Transpose + row-reverse = 90° clockwise.== O(n²) time, O(1) extra space.`,
        answerHi: `Do flip = ek rotation, in place:

- **Transpose** — ~m[i][j]~ aur ~m[j][i]~ swap (main diagonal ke aar-paar flip)
- **Har row reverse** — left ↔ right flip

==Transpose + row-reverse = 90° clockwise.== O(n²) time, O(1) extra space.`,
        explanation: `### Problem in one line

Turn an n×n matrix 90° clockwise **in place**.

~~~
1 2 3        7 4 1
4 5 6   →    8 5 2
7 8 9        9 6 3
~~~

### The boring way

- Build a new matrix with ~rotated[j][n-1-i] = m[i][j]~
- Correct, but O(n²) extra memory — the problem demands in-place

### The smart idea: two flips instead of one spin

Think of the matrix as a **photo in a frame**. A 90° spin sounds impossible without a
second frame. But two quick flips do the job:

1. **Transpose** — flip the photo across the main diagonal (top-left ↔ bottom-right line)
2. **Reverse every row** — flip it left ↔ right

==Two easy flips = one 90° clockwise rotation.== Every flip is just swaps, so everything
stays in place.

Careful — transpose only the UPPER triangle (~j > i~). Swap (i,j) and (j,i) both and you
undo your own work.

### Dry run

~~~
start:      transpose:   row-reverse:
1 2 3       1 4 7        7 4 1
4 5 6  →    2 5 8   →    8 5 2
7 8 9       3 6 9        9 6 3

swaps: (0,1)↔(1,0): 2↔4   (0,2)↔(2,0): 3↔7   (1,2)↔(2,1): 6↔8
~~~

### Steps

1. For every ~i~, swap ~m[i][j]~ with ~m[j][i]~ for ~j~ from ~i+1~ to ~n-1~ (transpose)
2. For every row, swap ~m[i][l]~ with ~m[i][r]~, two pointers moving inward
3. Done — the matrix is rotated in place

### Complexity

- **Time: O(n²)** — every cell is touched a constant number of times
- **Space: O(1)** — only swap temporaries

> INTERVIEW: "Counterclockwise?" — transpose, then reverse each COLUMN. "180°?" — reverse
> every row AND every column.`,
        explanationHi: `### Ek line mein problem

n×n matrix ko 90° clockwise **in place** ghumao.

~~~
1 2 3        7 4 1
4 5 6   →    8 5 2
7 8 9        9 6 3
~~~

### Boring wala tarika

- Naya matrix banao: ~rotated[j][n-1-i] = m[i][j]~
- Sahi hai, par O(n²) extra memory — problem in-place maangta hai

### Smart idea: ek spin ki jagah do flip

Matrix ko **frame mein lagi photo** maano. 90° spin dusre frame ke bina impossible lagti
hai. Par do aasan flip kaam kar jaate hain:

1. **Transpose** — photo ko main diagonal (top-left ↔ bottom-right) ke aar-paar palto
2. **Har row reverse** — left ↔ right palto

==Do aasan flip = ek 90° clockwise rotation.== Har flip sirf swaps hai, to sab in place
rahta hai.

Dhyan — transpose sirf UPPER triangle (~j > i~) karo. (i,j) aur (j,i) dono swap karoge to
apna hi kaam ulta kar doge.

### Dry run

~~~
start:      transpose:   row-reverse:
1 2 3       1 4 7        7 4 1
4 5 6  →    2 5 8   →    8 5 2
7 8 9       3 6 9        9 6 3

swaps: (0,1)↔(1,0): 2↔4   (0,2)↔(2,0): 3↔7   (1,2)↔(2,1): 6↔8
~~~

### Steps

1. Har ~i~ ke liye ~m[i][j]~ ↔ ~m[j][i]~, ~j~ from ~i+1~ to ~n-1~ (transpose)
2. Har row mein ~m[i][l]~ ↔ ~m[i][r]~, do pointers andar laate hue
3. Done — matrix in place rotate ho gaya

### Complexity

- **Time: O(n²)** — har cell constant baar touch hoti hai
- **Space: O(1)** — sirf swap temporaries

> INTERVIEW: "Counterclockwise?" — transpose, phir har COLUMN reverse. "180°?" — har row
> AUR har column reverse.`,
        diagram: `1 2 3      1 4 7      7 4 1
4 5 6  →T  2 5 8  →R  8 5 2
7 8 9      3 6 9      9 6 3

transpose then row-reverse`,
        memoryHook: `Flip across the diagonal, then flip each row — clockwise spin complete.`,
        hint: `Where does (i, j) land after 90° clockwise — can you reach it via two simple flips?`,
        tags: 'dsa, matrix, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public void rotate(int[][] m) {\n    int n = m.length;\n    for (int i = 0; i < n; i++)\n        for (int j = i + 1; j < n; j++) {\n            int t = m[i][j]; m[i][j] = m[j][i]; m[j][i] = t;\n        }\n    for (int i = 0; i < n; i++)\n        for (int l = 0, r = n - 1; l < r; l++, r--) {\n            int t = m[i][l]; m[i][l] = m[i][r]; m[i][r] = t;\n        }\n}',
      },
      {
        question: `Spiral Matrix (LC 54) — return matrix elements in spiral order.`,
        answer: `Squeeze a shrinking box:

- Four walls: ~top~, ~bottom~, ~left~, ~right~
- Walk: top row → right column → bottom row (if ~top ≤ bottom~) → left column
  (if ~left ≤ right~)
- Shrink each wall after walking it; stop when walls cross

==The two ifs stop the last lone row/column printing twice.== O(mn).`,
        answerHi: `Ek sikudta hua box chalao:

- Chaar deewarein: ~top~, ~bottom~, ~left~, ~right~
- Walk: top row → right column → bottom row (agar ~top ≤ bottom~) → left column
  (agar ~left ≤ right~)
- Har walk ke baad deewar sikudo; walls cross hone pe ruko

==Do ifs hi aakhri akeli row/column ke do baar print hone se rokate hain.== O(mn).`,
        explanation: `### Problem in one line

Read a matrix in **spiral order** — right, down, left, up, then inward.
A 3×3 gives ~[1,2,3,6,9,8,7,4,5]~.

### The boring way

- Direction vectors + turn-right-when-blocked logic
- Works, but boundary conditions are a bug zoo

### The smart idea: peel an onion

Peel the matrix like an **onion**, one ring at a time. Keep four walls — ~top~,
~bottom~, ~left~, ~right~ — and shrink the box after every side:

- Walk the top row left→right, then drop ~top~ down
- Walk the right column top→bottom, then pull ~right~ in
- Walk the bottom row right→left, then raise ~bottom~ up
- Walk the left column bottom→top, then push ~left~ out

Careful — before the last two walks, check the walls still form a box. When a single row
(or column) is left, ==the top walk already collected it==; walking bottom/left again
would double-count. That is THE bug of this problem.

### Dry run

~~~
1 2 3
4 5 6        top row    → 1 2 3
7 8 9        right col  → 6 9
             bottom row → 8 7    (top 1 ≤ bottom 2, ok)
             left col   → 4      (left 0 ≤ right 1, ok)

next round: only 5 left → printed as the new top row
order: 1 2 3 6 9 8 7 4 5 ✓
~~~

### Steps

1. Set ~top=0, bottom=m-1, left=0, right=n-1~
2. While ~top ≤ bottom && left ≤ right~:
3. Walk the top row, then the right column (always safe)
4. If ~top ≤ bottom~: walk the bottom row; if ~left ≤ right~: walk the left column
5. Each round the box shrinks until the walls cross

### Complexity

- **Time: O(m·n)** — each cell visited exactly once
- **Space: O(1)** — excluding the output list

> INTERVIEW: favourite edge cases — a single row ~[[1,2,3]]~, a single column, and an odd
> square with a lone center cell. All three live or die by those two ~if~ checks.`,
        explanationHi: `### Ek line mein problem

Matrix ko **spiral order** mein padho — right, neeche, left, upar, phir andar.
3×3 pe result ~[1,2,3,6,9,8,7,4,5]~.

### Boring wala tarika

- Direction vectors + block hone pe right-turn logic
- Chalta hai, par boundary conditions ka bug-zoo hai

### Smart idea: pyaaz ke chilke

Matrix ko **pyaaz** ki tarah gheelo, ek ring at a time. Chaar deewarein rakho — ~top~,
~bottom~, ~left~, ~right~ — aur har side ke baad box sikudo:

- Top row left→right chalo, phir ~top~ neeche lao
- Right column upar→neeche chalo, phir ~right~ andar kheencho
- Bottom row right→left chalo, phir ~bottom~ upar lao
- Left column neeche→upar chalo, phir ~left~ bahar dhakelo

Dhyan — aakhri do walks se pehle check karo ki deewarein abhi bhi box bana rahi hain.
Jab ek single row (ya column) bachi ho, ==top walk use already print kar chuki hoti hai==;
bottom/left dobara chaloge to double-count hoga. Yahi is problem ka THE bug hai.

### Dry run

~~~
1 2 3
4 5 6        top row    → 1 2 3
7 8 9        right col  → 6 9
             bottom row → 8 7    (top 1 ≤ bottom 2, ok)
             left col   → 4      (left 0 ≤ right 1, ok)

next round: sirf 5 bacha → naya top row ban ke print
order: 1 2 3 6 9 8 7 4 5 ✓
~~~

### Steps

1. ~top=0, bottom=m-1, left=0, right=n-1~ set karo
2. Jab tak ~top ≤ bottom && left ≤ right~:
3. Top row phir right column chalo (hamesha safe)
4. Agar ~top ≤ bottom~: bottom row; agar ~left ≤ right~: left column
5. Har round box sikudta hai jab tak deewarein cross na ho jaayein

### Complexity

- **Time: O(m·n)** — har cell exactly ek baar visit
- **Space: O(1)** — output list ke alawa

> INTERVIEW: favourite edge cases — single row ~[[1,2,3]]~, single column, aur odd square
> ka akela center cell. Teeno un do ~if~ checks pe jeete marte hain.`,
        diagram: `1 → 2 → 3
        ↓
4 → 5   6
↑       ↓
7 ← 8 ← 9

order: 1 2 3 6 9 8 7 4 5`,
        memoryHook: `Shrink the box: top, right, bottom (reversed), left (reversed).`,
        hint: `What two checks avoid recounting a lone final row or column?`,
        tags: 'dsa, matrix, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<Integer> spiralOrder(int[][] m) {\n    List<Integer> res = new ArrayList<>();\n    int top = 0, bottom = m.length - 1, left = 0, right = m[0].length - 1;\n\n    while (top <= bottom && left <= right) {\n        for (int c = left; c <= right; c++) res.add(m[top][c]);\n        top++;\n        for (int r = top; r <= bottom; r++) res.add(m[r][right]);\n        right--;\n        if (top <= bottom) {\n            for (int c = right; c >= left; c--) res.add(m[bottom][c]);\n            bottom--;\n        }\n        if (left <= right) {\n            for (int r = bottom; r >= top; r--) res.add(m[r][left]);\n            left++;\n        }\n    }\n    return res;\n}',
      },
      {
        question: `Set Matrix Zeroes (LC 73) — zero the full row and column of every 0 cell, in place.`,
        answer: `Use row 0 and column 0 as a free **to-do list**:

- See a 0 at ~(r,c)~ (r,c > 0)? → mark ~m[0][c]=0~ and ~m[r][0]=0~
- Two booleans remember if row 0 / col 0 THEMSELVES had a 0
- Second pass zeroes from the markers; booleans finish row/col 0

==O(mn) time, O(1) extra space.==`,
        answerHi: `Row 0 aur column 0 ko free **to-do list** bana do:

- ~(r,c)~ pe 0 dikha (r,c > 0)? → ~m[0][c]=0~ aur ~m[r][0]=0~ mark karo
- Do booleans yaad rakhte hain ki row 0 / col 0 KHUD 0 the ya nahi
- Doosra pass markers se zeroes bharta hai; booleans row/col 0 khatam karte hain

==O(mn) time, O(1) extra space.==`,
        explanation: `### Problem in one line

Every 0 in the matrix nukes its whole row and column — in place, O(1) extra space.

~~~
1 1 1        1 0 1
1 0 1   →    0 0 0
1 1 1        1 0 1
~~~

### The boring way

- Two boolean arrays ~rowZero[m]~, ~colZero[n]~ — O(m+n) extra space
- The expected warm-up; the interviewer will ask: can you drop the arrays?

### The smart idea: the matrix is its own notepad

Where can you store the to-do list for free? ==Inside the matrix itself.== Row 0 records
which COLUMNS must die; column 0 records which ROWS must die. Same trick as writing
reminders on the edge of a whiteboard you are about to clean.

One knot: row 0 and column 0 are both **markers AND targets**. Zero them too early and
the notes get erased. So:

- Two booleans record whether row 0 / col 0 originally contained a 0
- Mark inner cells, zero inner cells, then finish row/col 0 LAST

### Dry run

~~~
start:      after marking:     after zeroing:
1 1 1       1 0 1              1 0 1
1 0 1   →   0 0 1         →    0 0 0
1 1 1       1 1 1              1 0 1

zero at (1,1): m[0][1]=0 → column 1 dies
               m[1][0]=0 → row 1 dies
row0=false, col0=false (no original 0s there)
~~~

### Steps

1. Scan row 0 and column 0 — set ~row0~ / ~col0~ booleans if they hold a 0
2. For each inner cell ~(r,c)~ that is 0: mark ~m[0][c]=0~ and ~m[r][0]=0~
3. For each inner cell: if its row or column marker is 0 → set it to 0
4. Finally zero row 0 / column 0 entirely if the booleans say so

### Complexity

- **Time: O(m·n)** — a few constant passes
- **Space: O(1)** — two booleans, that is the whole point

> INTERVIEW: "Why not zero as you find 0s?" — one original 0 would cascade and wipe the
> whole matrix. First collect the marks, THEN destroy.`,
        explanationHi: `### Ek line mein problem

Matrix ka har 0 apni poori row aur column zero kar deta hai — in place, O(1) extra space.

~~~
1 1 1        1 0 1
1 0 1   →    0 0 0
1 1 1        1 0 1
~~~

### Boring wala tarika

- Do boolean arrays ~rowZero[m]~, ~colZero[n]~ — O(m+n) extra space
- Expected warm-up; interviewer poochega: arrays hata sakte ho?

### Smart idea: matrix hi apna notepad

To-do list free mein kahan store kar sakte ho? ==Matrix ke andar hi.== Row 0 note karti
hai kaunsi COLUMNS mari; column 0 note karta hai kaunsi ROWS mari. Jaise saaf hone wale
whiteboard ke kinare pe reminder likh dena.

Ek gaanth: row 0 aur column 0 dono **marker BHI aur target BHI** hain. Inhe jaldi zero
kar diye to notes hi ud jaate hain. Isliye:

- Do booleans note karte hain ki row 0 / col 0 mein originally 0 tha ya nahi
- Pehle inner cells mark, phir inner cells zero, sabse AAKHIR mein row/col 0

### Dry run

~~~
start:      after marking:     after zeroing:
1 1 1       1 0 1              1 0 1
1 0 1   →   0 0 1         →    0 0 0
1 1 1       1 1 1              1 0 1

(1,1) pe 0: m[0][1]=0 → column 1 mari
            m[1][0]=0 → row 1 mari
row0=false, col0=false (wahan originally 0 nahi tha)
~~~

### Steps

1. Row 0 aur column 0 scan karo — 0 dikhe to ~row0~ / ~col0~ boolean set karo
2. Har inner cell ~(r,c)~ jo 0 hai: ~m[0][c]=0~ aur ~m[r][0]=0~ mark karo
3. Har inner cell pe: uska row/column marker 0 hai → use 0 kar do
4. Aakhir mein booleans ke hisaab se row 0 / column 0 poora zero karo

### Complexity

- **Time: O(m·n)** — kuch constant passes
- **Space: O(1)** — do booleans, yahi to point hai

> INTERVIEW: "0 milte hi zero kyun nahi kar dete?" — ek original 0 cascade karke poori
> matrix zero kar dega. Pehle marks collect karo, PHIR destroy karo.`,
        diagram: `start:    marks (pass 1):   final (pass 2):
1 1 1     1 0 1             1 0 1
1 0 1     0 0 1             0 0 0
1 1 1     1 1 1             1 0 1

m[0][1]=0 marks column 1
m[1][0]=0 marks row 1`,
        memoryHook: `The first row and column become the zeroing to-do list.`,
        hint: `Where can you store "this row/col must be zeroed" without extra space?`,
        tags: 'dsa, matrix, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public void setZeroes(int[][] m) {\n    int rows = m.length, cols = m[0].length;\n    boolean row0 = false, col0 = false;\n    for (int c = 0; c < cols; c++) if (m[0][c] == 0) row0 = true;\n    for (int r = 0; r < rows; r++) if (m[r][0] == 0) col0 = true;\n\n    for (int r = 1; r < rows; r++)\n        for (int c = 1; c < cols; c++)\n            if (m[r][c] == 0) {\n                m[0][c] = 0;\n                m[r][0] = 0;\n            }\n\n    for (int r = 1; r < rows; r++)\n        for (int c = 1; c < cols; c++)\n            if (m[0][c] == 0 || m[r][0] == 0) m[r][c] = 0;\n\n    if (row0) for (int c = 0; c < cols; c++) m[0][c] = 0;\n    if (col0) for (int r = 0; r < rows; r++) m[r][0] = 0;\n}',
      },
      {
        question: `Happy Number (LC 202) — replace n with sum of squared digits repeatedly; does it reach 1?`,
        answer: `Treat the digit-square function as a hidden **linked list** — Floyd's cycle detection:

- ~slow = next(n)~, ~fast = next(next(n))~ until they meet
- Meeting value **1** → happy; anything else → stuck in a cycle

==Every unhappy number falls into the cycle 4 → 16 → 37 → ... → 4.== O(1) space.`,
        answerHi: `Digit-square function ko chhupi hui **linked list** maano — Floyd cycle detection:

- ~slow = next(n)~, ~fast = next(next(n))~ jab tak meet na karein
- Meeting value **1** → happy; kuch aur → cycle mein fase

==Har unhappy number 4 → 16 → 37 → ... → 4 cycle mein girta hai.== O(1) space.`,
        explanation: `### Problem in one line

Replace ~n~ with the **sum of squares of its digits**, repeat. Ever reach 1 → happy.
~19 → 82 → 68 → 100 → 1~ ✓. Never reach it → you are looping forever.

### The boring way

- Keep a HashSet of every value seen; a repeat → cycle → not happy
- O(n) memory worst case — interviewers will ask for O(1)

### The smart idea: a hidden linked list

Any function ~next(x)~ applied over and over draws a **hidden linked list**: each value
points to its successor. If the list loops, it's a cycle — and we already own the perfect
cycle detector: **Floyd's tortoise and hare**.

- Tortoise: one ~next()~ per step. Hare: two.
- Meet at 1 → happy. Meet anywhere else → cycle → unhappy

Bonus fact interviewers love: ==every unhappy number falls into the SAME cycle==
~4 → 16 → 37 → 58 → 89 → 145 → 42 → 20 → 4~.

### Dry run

~~~
n = 19, both start at 19

step  slow           fast
1     next(19)=82    next(next(19)) = next(82) = 68
2     next(82)=68    next(next(68)) = next(100) = 1
3     next(68)=100   next(next(1))  = 1
4     next(100)=1    1   → meet at 1 → happy ✓
~~~

Unhappy ~n = 2~: the chain enters 4 → 16 → 37 → ... → 20 → 4 and never sees 1.

### Steps

1. Write ~next(n)~: sum of squares of digits (~d = n % 10~, ~n /= 10~)
2. Move ~slow~ one step, ~fast~ two steps, until they are equal
3. Return ~slow == 1~

### Complexity

- **Time: O(log n)** — the value falls below 243 within a few steps; from there the
  walk is bounded
- **Space: O(1)** — two ints, no set

> INTERVIEW: "Why must it cycle at all?" — for n ≥ 1000 the next value is strictly
> smaller, so everything eventually lands under 1000; finitely many values + a
> deterministic function = pigeonhole cycle.`,
        explanationHi: `### Ek line mein problem

~n~ ko uske **digits ke squares ke sum** se replace karte jao. Kabhi 1 mil gaya → happy.
~19 → 82 → 68 → 100 → 1~ ✓. Kabhi nahi mila → infinite loop.

### Boring wala tarika

- Dekhe hue values ka HashSet rakho; value repeat → cycle → not happy
- Worst case O(n) memory — interviewer O(1) maangega

### Smart idea: chhupi hui linked list

Koi bhi function ~next(x)~ baar-baar lagane se ek **chhupi hui linked list** banata hai:
har value apne successor ko point karti hai. List loop karti hai to cycle hai — aur cycle
detect karne ki perfect machine hamare paas already hai: **Floyd's tortoise and hare**.

- Tortoise: ek ~next()~ per step. Hare: do.
- 1 pe mile → happy. Kahin aur pe mile → cycle → unhappy

Bonus fact jo interviewer ko pasand aata hai: ==har unhappy number SAME cycle mein girta hai== — ~4 → 16 → 37 → 58 → 89 → 145 → 42 → 20 → 4~.

### Dry run

~~~
n = 19, dono 19 se start

step  slow           fast
1     next(19)=82    next(next(19)) = next(82) = 68
2     next(82)=68    next(next(68)) = next(100) = 1
3     next(68)=100   next(next(1))  = 1
4     next(100)=1    1   → 1 pe meet → happy ✓
~~~

Unhappy ~n = 2~: chain 4 → 16 → 37 → ... → 20 → 4 mein ghus jaati hai, 1 kabhi nahi
dikhta.

### Steps

1. ~next(n)~ likho: digits ke squares ka sum (~d = n % 10~, ~n /= 10~)
2. ~slow~ ek step, ~fast~ do step — jab tak dono barabar na ho jaayein
3. Return ~slow == 1~

### Complexity

- **Time: O(log n)** — value kuch hi steps mein 243 ke neeche aa jaati hai; wahan se walk
  bounded hai
- **Space: O(1)** — do ints, koi set nahi

> INTERVIEW: "Cycle hona zaroori kyun hai?" — n ≥ 1000 pe next value strictly chhoti hoti
> hai, to sab eventually 1000 ke neeche aata hai; limited values + fixed function =
> pigeonhole cycle.`,
        diagram: `19 → 82 → 68 → 100 → 1 ✓ happy

2 → 4 → 16 → 37 → 58 → 89 → 145 → 42 → 20 → 4 (cycle)`,
        memoryHook: `Any repeated computation is a linked list — Floyd finds its loop.`,
        hint: `The process either hits 1 or repeats a value — which O(1)-space algorithm detects repetition?`,
        tags: 'dsa, math, two-pointers',
        difficulty: 'EASY',
        codeExample:
          'public boolean isHappy(int n) {\n    int slow = n, fast = n;\n    do {\n        slow = next(slow);\n        fast = next(next(fast));\n    } while (slow != fast);\n    return slow == 1;\n}\n\nprivate int next(int n) {\n    int sum = 0;\n    while (n > 0) {\n        int d = n % 10;\n        sum += d * d;\n        n /= 10;\n    }\n    return sum;\n}',
      },
      {
        question: `Plus One (LC 66) — add one to the number represented as a digit array.`,
        answer: `School addition with a carry of exactly 1:

- Walk from the last digit: digit < 9 → ~++~ and return
- Digit 9 → make it 0 and carry onward
- Survived all nines → new array ~[1, 0, 0, ...]~

==Only [9,9,...,9] grows the array.== O(n).`,
        answerHi: `School wali addition, carry sirf 1:

- Last digit se chalo: 9 se kam → ~++~ karke return
- 9 → 0 banao, carry aage
- Sab 9 nikle → naya array ~[1, 0, 0, ...]~

==Sirf [9,9,...,9] array badalta hai.== O(n).`,
        explanation: `### Problem in one line

A number stored as digits (~[1,2,3]~ = 123). Add one to it.
~[1,2,3] → [1,2,4]~, ~[9,9] → [1,0,0]~.

### The boring way

- Convert to a long, add 1, convert back
- Breaks the moment the array is longer than a long — and the interviewer will test
  exactly that

### The smart idea: school addition

Do it exactly like **adding on paper in school**. Adding 1 only ever produces a carry of
1:

- Last digit is 9? Write 0, carry 1 left (the "9 becomes 0" move)
- Any digit < 9? Add the carry, done — the carry dies there
- ==All nines is the only case that grows the array==: ~[9,9,9] → [1,0,0,0]~

A fresh array of zeros with a 1 in front is the clean trick — the zeros come free.

### Dry run

~~~
[1,2,3]:  3 < 9 → 4, return [1,2,4]
[1,2,9]:  9 → 0 → [1,2,0];  2 < 9 → 3, return [1,3,0]
[9,9,9]:  all 9s → [0,0,0] → new [1,0,0,0]
~~~

### Steps

1. Loop ~i~ from the last index down to 0
2. ~digits[i] < 9~ → increment and return immediately
3. Otherwise ~digits[i] = 0~ and continue (carry)
4. Loop finished → build ~int[len+1]~, put 1 at index 0, return

### Complexity

- **Time: O(n)** — worst case one full pass (all nines)
- **Space: O(1)** — in place; O(n) only in the all-nines growth case

> INTERVIEW: this exact carry loop is the engine of **Add Two Numbers** (LC 2) and
> **Multiply Strings** (LC 43) — learn it once, reuse it forever.`,
        explanationHi: `### Ek line mein problem

Number digits ki form mein hai (~[1,2,3]~ = 123). Usme ek jodo.
~[1,2,3] → [1,2,4]~, ~[9,9] → [1,0,0]~.

### Boring wala tarika

- long mein convert karo, 1 jodo, wapas convert karo
- Array long se bada hua to toot gaya — aur interviewer wahi test karega

### Smart idea: school wali addition

Bilkul **school mein paper pe addition** jaisa karo. 1 jodne se carry kabhi 1 se badhta
nahi:

- Last digit 9? 0 likho, carry 1 left ("9 bana 0" wala move)
- Koi digit 9 se chhoti? Carry jodo, khatam — carry wahin mar gaya
- ==Sab 9 hona hi array badhane wala ek matra case hai==: ~[9,9,9] → [1,0,0,0]~

Saare zeros wala fresh array aur aage 1 — yahi saaf trick hai, zeros free mein milte hain.

### Dry run

~~~
[1,2,3]:  3 < 9 → 4, return [1,2,4]
[1,2,9]:  9 → 0 → [1,2,0];  2 < 9 → 3, return [1,3,0]
[9,9,9]:  sab 9 → [0,0,0] → naya [1,0,0,0]
~~~

### Steps

1. ~i~ last index se 0 tak loop karo
2. ~digits[i] < 9~ → increment karke turant return karo
3. Warna ~digits[i] = 0~ karke aage badho (carry)
4. Loop khatam → ~int[len+1]~ banao, index 0 pe 1 rakho, return karo

### Complexity

- **Time: O(n)** — worst case ek full pass (sab 9)
- **Space: O(1)** — in place; O(n) sirf all-nines growth case mein

> INTERVIEW: yahi carry loop **Add Two Numbers** (LC 2) aur **Multiply Strings** (LC 43)
> ka engine hai — ek baar seekho, hamesha reuse karo.`,
        diagram: `[1,2,3] → [1,2,4]
[1,2,9] → [1,3,0]  carry
[9,9,9] → [1,0,0,0] grow`,
        memoryHook: `Nine becomes zero and passes the buck; escape when a digit is not nine.`,
        hint: `When does the carry stop — and what if it never stops?`,
        tags: 'dsa, math',
        difficulty: 'EASY',
        codeExample:
          'public int[] plusOne(int[] digits) {\n    for (int i = digits.length - 1; i >= 0; i--) {\n        if (digits[i] < 9) {\n            digits[i]++;\n            return digits;\n        }\n        digits[i] = 0;\n    }\n    int[] res = new int[digits.length + 1];\n    res[0] = 1;\n    return res;\n}',
      },
      {
        question: `Pow(x, n) (LC 50) — compute x^n in O(log n) without built-in pow.`,
        answer: `**Binary exponentiation**:

- ~res = 1~; while ~n > 0~: odd bit → ~res *= x~; always ~x *= x~; ~n >>= 1~
- Negative exponent → invert ~x~ first, then the same loop
- Use ~long~ for the exponent — ~-Integer.MIN_VALUE~ overflows ~int~

==x^n = (x²)^(n/2) — square the base, halve the power.== O(log n).`,
        answerHi: `**Binary exponentiation**:

- ~res = 1~; jab tak ~n > 0~: odd bit → ~res *= x~; hamesha ~x *= x~; ~n >>= 1~
- Negative exponent → pehle ~x~ invert karo, phir wahi loop
- Exponent ke liye ~long~ — ~-Integer.MIN_VALUE~ ~int~ mein overflow karta hai

==x^n = (x²)^(n/2) — base square, power aadhi.== O(log n).`,
        explanation: `### Problem in one line

Compute ~x^n~ in **O(log n)**, no built-in pow. ~myPow(2, 10) = 1024.0~.

### The boring way

- Multiply ~x~ by itself ~n~ times → O(n)
- ~n~ can be ~2^31 − 1~ → about 2 billion multiplications. Too slow

### The smart idea: fold the exponent in half

**Folding paper**: every fold doubles the thickness — 1 fold = 2 sheets, 4 folds = 16.
Binary exponentiation runs the doubling backwards: ==every step squares the base and halves the exponent==.

~x^10 = (x²)^5~ — same value, half the work, because ~x·x~ is computed once and reused.

- If the exponent's lowest bit is 1, that power must land in the result (~res *= x~)
- Square ~x~, shift the exponent right, repeat

The loop is just reading the exponent's binary digits: ~10 = 1010₂~.

Careful — the Java trap: ~n = Integer.MIN_VALUE~ has no positive 32-bit twin; negating
it overflows ~int~. Copy it into a ~long~ FIRST, then flip the sign.

### Dry run

~~~
x = 2, n = 10 (binary 1010)

step   exp   bit   x        res
1      10    0     4        1
2      5     1     16       4        (res *= 4)
3      2     0     256      4
4      1     1     65536    1024     (res *= 256)

return 1024 ✓  (2^10)
~~~

### Steps

1. Copy ~n~ into a ~long exp~; if negative, invert ~x~ and negate ~exp~
2. ~res = 1~
3. While ~exp > 0~: if the lowest bit is 1 → ~res *= x~; then ~x *= x~, ~exp >>= 1~
4. Return ~res~

### Complexity

- **Time: O(log n)** — the exponent halves every step
- **Space: O(1)** — three variables

> INTERVIEW: "Why long?" — ~Integer.MIN_VALUE~ has no positive twin in 32 bits
> (~-(-2147483648)~ is still negative). A classic Java gotcha, asked deliberately.`,
        explanationHi: `### Ek line mein problem

~x^n~ **O(log n)** mein nikalo, built-in pow ke bina. ~myPow(2, 10) = 1024.0~.

### Boring wala tarika

- ~x~ ko ~n~ baar multiply karo → O(n)
- ~n~ ~2^31 − 1~ tak ja sakta hai → lagbhag 2 billion multiplications. Bahut slow

### Smart idea: exponent ko aadha fold karo

**Paper fold** socho: har fold thickness double kar deta hai — 1 fold = 2 sheets,
4 folds = 16. Binary exponentiation wahi doubling ulta chalata hai: ==har step base ko square karta hai aur exponent ko aadha==.

~x^10 = (x²)^5~ — value same, kaam aadha, kyunki ~x·x~ ek baar compute karke reuse hota
hai.

- Exponent ka lowest bit 1 hai to woh power result mein jaani chahiye (~res *= x~)
- ~x~ square karo, exponent right shift karo, repeat

Loop bas exponent ke binary digits padh raha hai: ~10 = 1010₂~.

Dhyan — Java trap: ~n = Integer.MIN_VALUE~ ka 32 bits mein koi positive twin nahi;
negate karna hi ~int~ mein overflow karta hai. Pehle ~long~ mein copy karo, PHIR sign
palto.

### Dry run

~~~
x = 2, n = 10 (binary 1010)

step   exp   bit   x        res
1      10    0     4        1
2      5     1     16       4        (res *= 4)
3      2     0     256      4
4      1     1     65536    1024     (res *= 256)

return 1024 ✓  (2^10)
~~~

### Steps

1. ~n~ ko ~long exp~ mein copy karo; negative ho to ~x~ invert karo aur ~exp~ positive banao
2. ~res = 1~
3. Jab tak ~exp > 0~: lowest bit 1 → ~res *= x~; phir ~x *= x~, ~exp >>= 1~
4. ~res~ return karo

### Complexity

- **Time: O(log n)** — exponent har step aadha hota jaata hai
- **Space: O(1)** — teen variables

> INTERVIEW: "long kyun?" — ~Integer.MIN_VALUE~ ka 32 bits mein koi positive twin nahi
> (~-(-2147483648)~ ab bhi negative hai). Classic Java gotcha, jaan-boojh ke poocha jaata
> hai.`,
        diagram: `x=2, n=10 (1010₂)

n=10 even: x=4,  n=5
n=5 odd:  res=4,  x=16, n=2
n=2 even: x=256,  n=1
n=1 odd:  res=4×256=1024 ✓`,
        memoryHook: `Square the base, halve the power; multiply into the result on odd bits.`,
        hint: `How does squaring x let you compute x^10 in 4 steps instead of 9?`,
        tags: 'dsa, math, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public double myPow(double x, int n) {\n    long exp = n;\n    if (exp < 0) {\n        x = 1 / x;\n        exp = -exp;\n    }\n    double res = 1;\n    while (exp > 0) {\n        if ((exp & 1) == 1) res *= x;\n        x *= x;\n        exp >>= 1;\n    }\n    return res;\n}',
      },
      {
        question: `Multiply Strings (LC 43) — multiply two non-negative numbers given as strings (no int conversion).`,
        answer: `Grade-school multiplication, digit by digit:

- Result array of length ~m + n~ (the max possible digits)
- ~num1[i] × num2[j]~ lands in columns ~i+j~ and ~i+j+1~ (product + carry)
- Fill from the right, skip leading zeros, done

==The index math i+j IS the algorithm.== O(mn).`,
        answerHi: `Grade-school multiplication, digit by digit:

- ~m + n~ length ka result array (zyada se zyada possible digits)
- ~num1[i] × num2[j]~ columns ~i+j~ aur ~i+j+1~ mein girta hai (product + carry)
- Right se fill karo, leading zeros skip, done

==Index math i+j hi algorithm hai.== O(mn).`,
        explanation: `### Problem in one line

Multiply two huge numbers given as strings — ~"123" × "456" = "56088"~. No ~int~ /
~BigInteger~ conversion allowed.

### The boring way

- Convert to ~long~ — works until the string has 20 digits, then it breaks
- The interviewer's inputs WILL have 100+ digits

### The smart idea: let columns do the math

Do it on paper like school — but make **column positions** do all the thinking.
Grade-school multiplication has one golden rule:

==Digit at position i × digit at position j lands in columns i+j and i+j+1.==

An m-digit × n-digit product has at most ~m+n~ digits, so the result array is exactly
that long. Loop ~i~ and ~j~ from the right end, apply the rule, handle the carry
(~p2 = sum % 10~, ~p1 += sum / 10~). No off-by-one pain — the mapping does it for you.

### Dry run

~~~
"123" × "456", res = [0,0,0,0,0,0]

i=2 (digit 3):
  3×6=18 → res[5]=8,  res[4]+=1 → [0,0,0,0,1,8]
  3×5=15 → res[4]=6,  res[3]+=1 → [0,0,0,1,6,8]
  3×4=12 → res[3]=3,  res[2]+=1 → [0,0,1,3,6,8]
i=1 (digit 2):
  2×6=12 → res[4]=8,  res[3]+=1 → [0,0,1,4,8,8]
  2×5=10 → res[3]=4,  res[2]+=1 → [0,0,2,4,8,8]
  2×4=8  → res[2]=0,  res[1]+=1 → [0,1,0,4,8,8]
i=0 (digit 1):
  1×6=6  → res[3]=0,  res[2]+=1 → [0,1,1,0,8,8]
  1×5=5  → res[2]=6,  res[1]+=0 → [0,1,6,0,8,8]
  1×4=4  → res[1]=5,  res[0]+=0 → [0,5,6,0,8,8]

skip leading 0 → "56088" ✓
~~~

### Steps

1. Allocate ~int[m+n]~ result array
2. For ~i~ from m−1 down to 0, ~j~ from n−1 down to 0:
   ~mul = digit(i) × digit(j)~, add into ~res[i+j+1]~, carry into ~res[i+j]~
3. Build the string, skipping leading zeros (return "0" if everything is 0)

### Complexity

- **Time: O(m·n)** — every digit pair multiplies exactly once
- **Space: O(m+n)** — the result array

> INTERVIEW: "Why is m+n the max length?" — the biggest product is
> (10^m − 1)(10^n − 1) < 10^(m+n), so it always fits in m+n digits.`,
        explanationHi: `### Ek line mein problem

Do bade numbers strings mein diye — ~"123" × "456" = "56088"~. ~int~ / ~BigInteger~
conversion allowed nahi.

### Boring wala tarika

- ~long~ mein convert karo — 20 digits ke baad toot jaata hai
- Interviewer ke inputs mein 100+ digits HONGE

### Smart idea: columns se math karwao

School ki tarah paper pe karo — par saara soch **column positions** se karwao.
Grade-school multiplication ka golden rule:

==Position i wala digit × position j wala digit columns i+j aur i+j+1 mein girta hai.==

m-digit × n-digit product mein max ~m+n~ digits hote hain, to result array utna hi lamba.
~i~ aur ~j~ right end se loop karo, rule lagao, carry sambhalo (~p2 = sum % 10~,
~p1 += sum / 10~). Off-by-one ka dard nahi — mapping khud sab sambhalti hai.

### Dry run

~~~
"123" × "456", res = [0,0,0,0,0,0]

i=2 (digit 3):
  3×6=18 → res[5]=8,  res[4]+=1 → [0,0,0,0,1,8]
  3×5=15 → res[4]=6,  res[3]+=1 → [0,0,0,1,6,8]
  3×4=12 → res[3]=3,  res[2]+=1 → [0,0,1,3,6,8]
i=1 (digit 2):
  2×6=12 → res[4]=8,  res[3]+=1 → [0,0,1,4,8,8]
  2×5=10 → res[3]=4,  res[2]+=1 → [0,0,2,4,8,8]
  2×4=8  → res[2]=0,  res[1]+=1 → [0,1,0,4,8,8]
i=0 (digit 1):
  1×6=6  → res[3]=0,  res[2]+=1 → [0,1,1,0,8,8]
  1×5=5  → res[2]=6,  res[1]+=0 → [0,1,6,0,8,8]
  1×4=4  → res[1]=5,  res[0]+=0 → [0,5,6,0,8,8]

leading 0 skip → "56088" ✓
~~~

### Steps

1. ~int[m+n]~ result array banao
2. ~i~ = m−1 se 0 tak, ~j~ = n−1 se 0 tak:
   ~mul = digit(i) × digit(j)~, ~res[i+j+1]~ mein add karo, carry ~res[i+j]~ mein
3. String banao, leading zeros skip (sab 0 ho to "0" return)

### Complexity

- **Time: O(m·n)** — har digit pair exactly ek baar multiply
- **Space: O(m+n)** — result array

> INTERVIEW: "m+n max length kyun?" — sabse bada product (10^m − 1)(10^n − 1) < 10^(m+n),
> to hamesha m+n digits mein fit ho jaata hai.`,
        diagram: `"123" x "456"   (positions from 0)

num1[2]=3 x num2[2]=6 = 18
  -> p1 = i+j = 4, p2 = i+j+1 = 5
  -> res[5] = 8, res[4] += 1

result array: m+n = 6 long
final: [0,5,6,0,8,8] -> "56088"`,
        memoryHook: `Digit i × digit j always lands in columns i+j and i+j+1.`,
        hint: `In which result column does num1[i] × num2[j] always start?`,
        tags: 'dsa, math, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public String multiply(String num1, String num2) {\n    int m = num1.length(), n = num2.length();\n    int[] res = new int[m + n];\n\n    for (int i = m - 1; i >= 0; i--)\n        for (int j = n - 1; j >= 0; j--) {\n            int mul = (num1.charAt(i) - \'0\') * (num2.charAt(j) - \'0\');\n            int p1 = i + j, p2 = i + j + 1;\n            int sum = mul + res[p2];\n            res[p2] = sum % 10;\n            res[p1] += sum / 10;\n        }\n\n    StringBuilder sb = new StringBuilder();\n    for (int r : res) {\n        if (sb.length() == 0 && r == 0) continue;\n        sb.append(r);\n    }\n    return sb.length() == 0 ? "0" : sb.toString();\n}',
      },
      {
        question: `Detect Squares (LC 2013) — add points; count axis-aligned squares containing a given point as a corner.`,
        answer: `HashMap of **point → frequency** (encode ~(x,y)~ as ~x*10001 + y~).

For ~count(p)~: scan stored points ~q~ where ~|dx| == |dy| ≠ 0~ (diagonal partners).
The other two corners are ~(p.x, q.y)~ and ~(q.x, p.y)~ — ==multiply the three frequencies==. O(n) per query.`,
        answerHi: `**Point → frequency** ka HashMap (~(x,y)~ ko ~x*10001 + y~ se encode karo).

~count(p)~: stored points ~q~ scan karo jahan ~|dx| == |dy| ≠ 0~ (diagonal partner).
Baaki do corners ~(p.x, q.y)~ aur ~(q.x, p.y)~ — ==teeno frequencies multiply==. Query
pe O(n).`,
        explanation: `### Problem in one line

Design a class: ~add(point)~ and ~count(p)~ — how many axis-aligned squares have ~p~ as a
corner? Points can repeat; ~add~ can be called again between queries.

### The boring way

- Store all points and check every 3-point combination for each query — O(n^3) per
  query, hopeless

### The smart idea: find the diagonal first

An axis-aligned square is fully decided by ==one corner and its DIAGONAL opposite==.
Pick those two and the other two corners are forced: ~(p.x, q.y)~ and ~(q.x, p.y)~.

So for ~count(p)~:

- Scan every stored point ~q~ — is it a valid diagonal? ~|x − p.x| == |y − p.y| != 0~
- If yes, look up the two remaining corners in the map
- Multiply all three frequencies (duplicates form several squares)

A HashMap ~point → count~ makes each of the two lookups O(1). The encode trick
(~x*10001 + y~) turns an int pair into a single int key.

### Dry run

~~~
add([3,3]); add([1,3]); add([3,1]);   count([1,1])

q=[3,3]: dx=2, dy=2 → diagonal!
  needs [1,3] (present, freq 1) and [3,1] (present, freq 1)
  squares += 1 × 1 × 1 = 1
q=[1,3]: dx=0 → not a diagonal, skip
q=[3,1]: dy=0 → not a diagonal, skip

count = 1 ✓
~~~

### Steps

1. ~add~: increment the encoded point's frequency in the map
2. ~count(p)~: loop over stored points ~q~
3. Keep ~q~ only if ~|dx| == |dy|~ and both are > 0 (a true diagonal)
4. Add ~freq(q) × freq(p.x, q.y) × freq(q.x, p.y)~

### Complexity

- **Time: O(1) per add, O(n) per count** — one scan of the map, O(1) lookups inside
- **Space: O(n)** — map of distinct points

> INTERVIEW: "Why multiply frequencies?" — if [3,3] was added twice and [1,3] three times,
> each pairing forms its own square; the product counts every combination exactly once.`,
        explanationHi: `### Ek line mein problem

Ek class design karo: ~add(point)~ aur ~count(p)~ — kitne axis-aligned squares ka corner
~p~ hai? Points repeat ho sakte hain; queries ke beech ~add~ bhi call ho sakta hai.

### Boring wala tarika

- Saare points store karke har 3-point combination check karo — O(n^3) per query,
  bekasar

### Smart idea: pehle diagonal dhundo

Axis-aligned square ==ek corner aur uske DIAGONAL opposite== se poora decide ho jaata
hai. Ye do fix karo, baaki do corners majboor hain: ~(p.x, q.y)~ aur ~(q.x, p.y)~.

To ~count(p)~ ke liye:

- Har stored point ~q~ scan karo — kya valid diagonal hai? ~|x − p.x| == |y − p.y| != 0~
- Haan to map mein baaki do corners dekho
- Teeno frequencies multiply karo (duplicates kai squares banate hain)

~point → count~ HashMap se dono lookups O(1). Encode trick (~x*10001 + y~) int ke jodi
ko single int key bana deta hai.

### Dry run

~~~
add([3,3]); add([1,3]); add([3,1]);   count([1,1])

q=[3,3]: dx=2, dy=2 → diagonal!
  chahiye [1,3] (hai, freq 1) aur [3,1] (hai, freq 1)
  squares += 1 × 1 × 1 = 1
q=[1,3]: dx=0 → diagonal nahi, skip
q=[3,1]: dy=0 → diagonal nahi, skip

count = 1 ✓
~~~

### Steps

1. ~add~: encoded point ki frequency map mein badhao
2. ~count(p)~: stored points ~q~ pe loop chalao
3. ~q~ tabhi rakho jab ~|dx| == |dy|~ aur dono > 0 (true diagonal)
4. ~freq(q) × freq(p.x, q.y) × freq(q.x, p.y)~ add karo

### Complexity

- **Time: add O(1), count O(n)** — map ka ek scan + andar O(1) lookups
- **Space: O(n)** — distinct points ka map

> INTERVIEW: "Frequencies multiply kyun?" — agar [3,3] do baar aur [1,3] teen baar add hua,
> to har pairing apna square banati hai; product har combination ko exactly ek baar ginta
> hai.`,
        diagram: `count([1,1]) with stored points:

  q=[3,3] is diagonal (|dx|=|dy|=2)
  needs [1,3] and [3,1] present

  freq([3,3]) × freq([1,3]) × freq([3,1]) = squares`,
        memoryHook: `Squares are found through their diagonals.`,
        hint: `Which single stored point determines the other two corners of the square?`,
        tags: 'dsa, math, design',
        difficulty: 'MEDIUM',
        codeExample:
          'class DetectSquares {\n    private final Map<Integer, Integer> count = new HashMap<>();\n\n    public void add(int[] p) {\n        count.merge(encode(p[0], p[1]), 1, Integer::sum);\n    }\n\n    public int count(int[] p) {\n        int total = 0;\n        for (var e : count.entrySet()) {\n            int key = e.getKey();\n            int x = key / 10001, y = key % 10001;\n            int dx = Math.abs(x - p[0]), dy = Math.abs(y - p[1]);\n            if (dx == dy && dx > 0) { // diagonal\n                total += e.getValue()\n                       * count.getOrDefault(encode(p[0], y), 0)\n                       * count.getOrDefault(encode(x, p[1]), 0);\n            }\n        }\n        return total;\n    }\n\n    private int encode(int x, int y) { return x * 10001 + y; }\n}',
      },
    ],
  },
]
