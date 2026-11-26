import type { SeedTopic } from './types'

export const dsa11: SeedTopic[] = [
  {
    name: '28. DSA: Bit Manipulation',
    description: 'NeetCode 150 — Bit Manipulation: XOR tricks, counting bits, masks, unsigned arithmetic in Java.',
    color: 'violet',
    icon: 'cpu',
    order: 28,
    questions: [
      {
        question: `Single Number (LC 136) — every element appears twice except one; find it without extra memory.`,
        answer: `XOR the whole array; pairs cancel, the loner survives:

- ~a ^ a = 0~ — identical pairs vanish
- ~a ^ 0 = a~ — the loner stays
- Order doesn't matter (XOR is commutative)

==One pass, O(n) time, O(1) space.==`,
        answerHi: `Poore array ko XOR karo; pairs cancel, akela bach jaata hai:

- ~a ^ a = 0~ — same pairs gayab
- ~a ^ 0 = a~ — akela wala bacha
- Order matter nahi karta (XOR commutative hai)

==Ek pass, O(n) time, O(1) space.==`,
        explanation: `### Problem in one line

Every element appears **twice** except one. Find the loner — no extra memory.
~[4,1,2,1,2]~ → 4.

### The boring way

- HashMap of counts, then scan for the value 1 → O(n) extra space
- Sorting and checking neighbours → O(n log n), still modifies input

### The smart idea: the pairs-cancelling machine

XOR is a **perfect pairs-cancelling machine**. Imagine every number as a row of light
switches. XOR two identical rows and every switch flips twice — back to off, zero. Only a
row with no partner stays lit.

Three identities run the whole show:

- ~x ^ x = 0~ (a pair cancels)
- ~x ^ 0 = x~ (a loner survives)
- order doesn't matter (duplicates find each other wherever they are)

==XOR everything; the answer is whatever is left standing.==

### Dry run

~~~
nums = [4, 1, 2, 1, 2]

x = 0
x ^= 4   → 4
x ^= 1   → 5
x ^= 2   → 7
x ^= 1   → 6
x ^= 2   → 4   ✓  (the loner)

same thing, reordered: 4 ^ (1^1) ^ (2^2) = 4 ^ 0 ^ 0 = 4
~~~

### Steps

1. ~x = 0~
2. For every number: ~x ^= n~
3. Return ~x~

### Complexity

- **Time: O(n)** — one pass
- **Space: O(1)** — a single int

> INTERVIEW: the sequels — **Single Number II** (every element thrice: count bits per
> position, mod 3) and **Single Number III** (two loners: XOR all, then split by the
> lowest set bit).`,
        explanationHi: `### Ek line mein problem

Har element **do baar** aata hai, sirf ek akela. Us loner ko dhundo — extra memory ke
bina. ~[4,1,2,1,2]~ → 4.

### Boring wala tarika

- Counts ka HashMap, phir value 1 dhundo → O(n) extra space
- Sort karke neighbours check karo → O(n log n), input bhi modify hota hai

### Smart idea: pairs-cancelling machine

XOR ek **perfect pairs-cancelling machine** hai. Socho har number light switches ki ek
line hai. Do identical lines ko XOR karo — har switch do baar flip hota hai — wapas off,
zero. Jo line ka koi partner nahi, wahi jalti reh jaati hai.

Teen identities poora show chalati hain:

- ~x ^ x = 0~ (pair cancel ho jaata hai)
- ~x ^ 0 = x~ (loner bach jaata hai)
- order matter nahi karta (duplicates kahin bhi hon, ek dusre ko dhoondh lete hain)

==Sab kuch XOR karo; jo bacha wahi answer hai.==

### Dry run

~~~
nums = [4, 1, 2, 1, 2]

x = 0
x ^= 4   → 4
x ^= 1   → 5
x ^= 2   → 7
x ^= 1   → 6
x ^= 2   → 4   ✓  (loner)

wahi cheez reorder karke: 4 ^ (1^1) ^ (2^2) = 4 ^ 0 ^ 0 = 4
~~~

### Steps

1. ~x = 0~
2. Har number pe: ~x ^= n~
3. ~x~ return karo

### Complexity

- **Time: O(n)** — ek pass
- **Space: O(1)** — ek int

> INTERVIEW: sequels — **Single Number II** (har element teen baar: har position ke bits
> gino, mod 3) aur **Single Number III** (do loner: sab XOR karo, phir lowest set bit se
> split karo).`,
        diagram: `nums = [4,1,2,1,2]

4 ^ 1 ^ 2 ^ 1 ^ 2
= 4 ^ (1^1) ^ (2^2)
= 4 ^ 0 ^ 0
= 4 ✓`,
        memoryHook: `Pairs vanish under XOR; only the stranger survives.`,
        hint: `What happens when you XOR a number with itself?`,
        tags: 'dsa, bits, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public int singleNumber(int[] nums) {\n    int x = 0;\n    for (int n : nums) x ^= n;\n    return x;\n}',
      },
      {
        question: `Number of One Bits (LC 191) — count set bits (Hamming weight) of a 32-bit integer.`,
        answer: `**Brian Kernighan's trick**: ~n & (n-1)~ removes the LOWEST set bit:

- Loop ~n &= (n-1)~ until ~n == 0~, counting iterations
- Runs once per set bit, not once per bit position
- Same trick checks power-of-two: ~n & (n-1) == 0~

==Subtracting 1 flips the lowest 1 and all zeros below it.==`,
        answerHi: `**Brian Kernighan ka trick**: ~n & (n-1)~ SABSE NEECHE wala set bit hata deta hai:

- ~n &= (n-1)~ loop chalao jab tak ~n == 0~, iterations gino
- Har set bit pe ek baar chalta hai, har bit position pe nahi
- Power-of-two check bhi isi se: ~n & (n-1) == 0~

==1 ghatane se lowest 1 aur uske neeche ke saare zeros flip ho jaate hain.==`,
        explanation: `### Problem in one line

Count the 1-bits in a 32-bit integer (the **Hamming weight**).
~n = 11~ (binary ~1011~) → 3.

### The boring way

- Check each of the 32 bits with ~n & 1~, then ~n >>= 1~
- Always 32 iterations, even when only one bit is set

### The smart idea: turn off one switch at a time

Think of the number as a **row of light switches**, 1 = on. The loop should turn OFF one
switch per step — and ~n & (n-1)~ does exactly that.

Why does subtracting 1 help? Take ~n = 101100~. Subtracting 1 borrows from the lowest ON
switch: that 1 flips to 0 and every 0 below it flips to 1, giving ~101011~. AND the two
together and ==the lowest ON switch is gone, everything above untouched==:

~~~
n     = 101100
n - 1 = 101011
n&(n-1)=101000   ← lowest set bit removed
~~~

So the loop runs exactly as many times as there are 1-bits.

### Dry run

~~~
n = 11 (binary 1011), count = 0

n     = 1011   n-1 = 1010   → n = 1010, count = 1
n     = 1010   n-1 = 1001   → n = 1000, count = 2
n     = 1000   n-1 = 0111   → n = 0000, count = 3

n == 0 → stop. return 3 ✓
~~~

### Steps

1. ~count = 0~
2. While ~n != 0~: ~n &= (n - 1)~ and ~count++~
3. Return ~count~

### Complexity

- **Time: O(k)** where ~k~ = number of set bits (never more than 32)
- **Space: O(1)**

> INTERVIEW: "Is ~n~ a power of two?" — powers of two have exactly one bit set, so
> ~n > 0 && (n & (n-1)) == 0~. Same one-liner, favourite follow-up.`,
        explanationHi: `### Ek line mein problem

32-bit integer ke 1-bits gino (**Hamming weight**).
~n = 11~ (binary ~1011~) → 3.

### Boring wala tarika

- 32 bits pe ~n & 1~ check karo, phir ~n >>= 1~
- Hamesha 32 iterations — ek bit set ho tab bhi

### Smart idea: ek waqt mein ek switch off

Number ko **light switches ki line** maano, 1 = on. Loop ko har step mein ek switch OFF
karna chahiye — aur ~n & (n-1)~ exactly yahi karta hai.

1 ghatane se kya hota hai? ~n = 101100~ lo. 1 ghatate waqt borrow sabse neeche wale ON
switch se aata hai: wahan 1 → 0, aur uske neeche ke saare 0 → 1 — result ~101011~. Dono
ko AND karo aur ==sabse neeche wala ON switch gaya, upar sab untouched==:

~~~
n     = 101100
n - 1 = 101011
n&(n-1)=101000   ← lowest set bit hata
~~~

To loop utni hi baar chalta hai jitne 1-bits hote hain.

### Dry run

~~~
n = 11 (binary 1011), count = 0

n     = 1011   n-1 = 1010   → n = 1010, count = 1
n     = 1010   n-1 = 1001   → n = 1000, count = 2
n     = 1000   n-1 = 0111   → n = 0000, count = 3

n == 0 → stop. return 3 ✓
~~~

### Steps

1. ~count = 0~
2. Jab tak ~n != 0~: ~n &= (n - 1)~ aur ~count++~
3. ~count~ return karo

### Complexity

- **Time: O(k)** jahan ~k~ = set bits ki tadaad (32 se zyada kabhi nahi)
- **Space: O(1)**

> INTERVIEW: "~n~ power of two hai?" — power of two mein exactly ek bit hota hai, to
> ~n > 0 && (n & (n-1)) == 0~. Wahi one-liner, favourite follow-up.`,
        diagram: `n     = 101100
n - 1 = 101011
n&(n-1)=101000  ← lowest set bit removed

n     = 101000
n - 1 = 100111
&     = 100000

2 iterations → 2 bits cleared (so far)`,
        memoryHook: `Subtract one, AND it in — the lowest set bit evaporates.`,
        hint: `What does subtracting 1 do to the lowest set bit and everything below it?`,
        tags: 'dsa, bits',
        difficulty: 'EASY',
        codeExample:
          'public int hammingWeight(int n) {\n    int count = 0;\n    while (n != 0) {\n        n &= (n - 1); // clear lowest set bit\n        count++;\n    }\n    return count;\n}',
      },
      {
        question: `Counting Bits (LC 338) — for every i from 0 to n, count set bits, in O(n).`,
        answer: `DP over bit counts — no per-number loops:

- ~bits[i] = bits[i >> 1] + (i & 1)~
- ~i >> 1~ is ~i~ with the last bit chopped off — already computed
- ~+ (i & 1)~ adds the chopped bit back

==Count of i = count of my half + my last bit.== O(n) total.`,
        answerHi: `Bit counts pe DP — per-number loop nahi:

- ~bits[i] = bits[i >> 1] + (i & 1)~
- ~i >> 1~ = last bit kaat hua ~i~ — already computed
- ~+ (i & 1)~ kaata hua bit wapas jodta hai

==i ke bits = mere aadhe ke bits + mera last bit.== Kul O(n).`,
        explanation: `### Problem in one line

For every ~i~ from 0 to n, count its set bits — in **O(n)** overall, not O(n · 32).
~n = 8~ → ~[0,1,1,2,1,2,2,3,1]~.

### The boring way

- Run Kernighan's loop for each number → O(n · 32); the interviewer will want better

### The smart idea: my count = my half + my last bit

Reuse smaller answers — classic DP, just wearing a bits costume.

Look at ~i~ and ~i >> 1~ (the same number with its **last bit chopped off**):

- They share every bit except the last one
- So ~bits[i] = bits[i >> 1] + (i & 1)~ — ==the count of my half, plus my last bit==
- ~i >> 1 < i~, so it is always ready when I need it

Example: ~6 = 110~. Half is ~3 = 11~ (2 bits), last bit is 0 → ~bits[6] = 2 + 0 = 2~.

### Dry run

~~~
i    binary   i>>1  bits[i>>1]  i&1  bits[i]
1    1        0     0           1    1
2    10       1     1           0    1
3    11       1     1           1    2
4    100      2     1           0    1
5    101      2     1           1    2
6    110      3     2           0    2
7    111      3     2           1    3
8    1000     4     1           0    1
~~~

### Steps

1. Allocate ~bits~ of size ~n+1~, with ~bits[0] = 0~
2. For ~i = 1..n~: ~bits[i] = bits[i >> 1] + (i & 1)~
3. Return the array

### Complexity

- **Time: O(n)** — one write per number
- **Space: O(n)** — the output array itself

> INTERVIEW: alternate transition: ~bits[i] = bits[i & (i-1)] + 1~ — Kernighan's trick as
> a DP step (i with its lowest set bit removed, plus that bit). Both answers are accepted.`,
        explanationHi: `### Ek line mein problem

0 se n tak har ~i~ ke set bits gino — kul **O(n)** mein, O(n · 32) nahi.
~n = 8~ → ~[0,1,1,2,1,2,2,3,1]~.

### Boring wala tarika

- Har number pe Kernighan ka loop chalao → O(n · 32); interviewer better maangega

### Smart idea: mera count = mera aadha + mera last bit

Chhote answers reuse karo — classic DP, bas bits ke besh mein.

~i~ aur ~i >> 1~ ko dekho (wahi number, **last bit kaat ke**):

- Dono last bit ke alawa saare bits share karte hain
- To ~bits[i] = bits[i >> 1] + (i & 1)~ — ==mere aadhe ka count + mera last bit==
- ~i >> 1 < i~, to zaroorat ke waqt hamesha ready

Example: ~6 = 110~. Aadha = ~3 = 11~ (2 bits), last bit 0 → ~bits[6] = 2 + 0 = 2~.

### Dry run

~~~
i    binary   i>>1  bits[i>>1]  i&1  bits[i]
1    1        0     0           1    1
2    10       1     1           0    1
3    11       1     1           1    2
4    100      2     1           0    1
5    101      2     1           1    2
6    110      3     2           0    2
7    111      3     2           1    3
8    1000     4     1           0    1
~~~

### Steps

1. ~n+1~ size ka ~bits~ banao, ~bits[0] = 0~
2. ~i = 1..n~: ~bits[i] = bits[i >> 1] + (i & 1)~
3. Array return karo

### Complexity

- **Time: O(n)** — har number pe ek write
- **Space: O(n)** — khud output array

> INTERVIEW: alternate transition: ~bits[i] = bits[i & (i-1)] + 1~ — Kernighan ka trick DP
> step banta hai (lowest set bit hata hua i, plus woh bit). Dono answers accepted hain.`,
        diagram: `i:    0  1  2  3  4  5  6  7
bits: 0  1  1  2  1  2  2  3

bits[6] = bits[3] + (6&1=0) = 2
bits[5] = bits[2] + (5&1=1) = 2`,
        memoryHook: `Your count = your half (i>>1) plus your last bit.`,
        hint: `How is the bit count of i related to the bit count of i >> 1?`,
        tags: 'dsa, bits, dp',
        difficulty: 'EASY',
        codeExample:
          'public int[] countBits(int n) {\n    int[] bits = new int[n + 1];\n    for (int i = 1; i <= n; i++)\n        bits[i] = bits[i >> 1] + (i & 1);\n    return bits;\n}',
      },
      {
        question: `Reverse Integer (LC 7) — reverse digits of a 32-bit signed integer; return 0 on overflow.`,
        answer: `Digit-by-digit with an overflow **pre-check**:

- ~rev = rev*10 + digit~, popping digits from the right
- BEFORE each step: ~rev > (Integer.MAX_VALUE - digit) / 10~ → return 0
  (mirror check for negatives)
- Overflow must be caught **before** it happens

==Check the seatbelt before the crash.== O(log n).`,
        answerHi: `Digit-by-digit, overflow **pre-check** ke saath:

- ~rev = rev*10 + digit~, right se digits nikaalte jao
- HAR STEP SE PEHLE: ~rev > (Integer.MAX_VALUE - digit) / 10~ → return 0
  (negative ke liye mirror check)
- Overflow **hone se pehle** pakadna hai

==Crash se pehle seatbelt check.== O(log n).`,
        explanation: `### Problem in one line

Reverse a 32-bit signed integer's digits. If the result leaves the 32-bit range, return 0.
~123 → 321~; ~1534236469 → 0~ (the reversed value is too big).

### The boring way

- Use ~long~, reverse, check the range at the end
- Works in Java, but the strict version says "no 64-bit" — and it dodges the lesson

### The smart idea: predict the crash

Build the reversal digit by digit: ~rev = rev * 10 + digit~. The danger: this
multiply-add can silently overflow ~int~.

The fix is a **seatbelt check before the crash**. If ~rev * 10 + digit~ would exceed
~Integer.MAX_VALUE~, detect it WITHOUT doing the math. Rearrange the inequality:
==if rev > (MAX_VALUE - digit) / 10, the next step overflows== → return 0.

Why check before? After an overflow, Java has already wrapped to garbage — you cannot
detect what you can no longer see.

Java detail: ~x % 10~ keeps the sign (~−123 % 10 = −3~), so negatives reverse the same
way; the MIN_VALUE check mirrors the MAX_VALUE one.

### Dry run

~~~
x = 123

digit 3: rev=0,  0 > (2147483647-3)/10? no  → rev = 3
digit 2: rev=3,  3 > (2147483647-2)/10? no  → rev = 32
digit 1: rev=32, 32 > ...? no                → rev = 321

x = 1534236469 → reversed would be 9646324351 > 2^31−1
→ pre-check trips → return 0 ✓
~~~

### Steps

1. While ~x != 0~: ~digit = x % 10~, ~x /= 10~
2. Positive side: if ~rev > (Integer.MAX_VALUE - digit) / 10~ → return 0
3. Negative side: if ~rev < (Integer.MIN_VALUE - digit) / 10~ → return 0
4. ~rev = rev * 10 + digit~; return ~rev~ at the end

### Complexity

- **Time: O(log n)** — one iteration per digit
- **Space: O(1)**

> INTERVIEW: "Why not check after?" — an overflowed ~int~ is already wrapped garbage; you
> must predict it from safe values. That is the entire point of the problem.`,
        explanationHi: `### Ek line mein problem

32-bit signed integer ke digits reverse karo. Result 32-bit range se bahar gaya to 0
return karo. ~123 → 321~; ~1534236469 → 0~ (reversed value bahut bada).

### Boring wala tarika

- ~long~ use karo, reverse karo, end mein range check
- Java mein chal jaayega, par strict version bolta hai "64-bit nahi" — aur lesson miss ho
  jaata hai

### Smart idea: crash predict karo

Reverse digit by digit banao: ~rev = rev * 10 + digit~. Khatra: yeh multiply-add chupke se
~int~ overflow kar sakta hai.

Fix hai **crash se pehle seatbelt check**. Agar ~rev * 10 + digit~ limit cross karega, to
use BINA KIYE pakadna hai. Inequality ko rearrange karo:
==agar rev > (MAX_VALUE - digit) / 10, to agla step overflow karega== → return 0.

Pehle kyun? Overflow ke baad Java already garbage mein wrap kar chuka hota hai — jo cheez
dikh hi nahi rahi use detect nahi kar sakte.

Java detail: ~x % 10~ sign rakhta hai (~−123 % 10 = −3~), to negative waise hi reverse
hote hain; MIN_VALUE check MAX_VALUE ka mirror hai.

### Dry run

~~~
x = 123

digit 3: rev=0,  0 > (2147483647-3)/10? nahi  → rev = 3
digit 2: rev=3,  3 > (2147483647-2)/10? nahi  → rev = 32
digit 1: rev=32, 32 > ...? nahi               → rev = 321

x = 1534236469 → reversed hota 9646324351 > 2^31−1
→ pre-check trip → return 0 ✓
~~~

### Steps

1. Jab tak ~x != 0~: ~digit = x % 10~, ~x /= 10~
2. Positive side: ~rev > (Integer.MAX_VALUE - digit) / 10~ → return 0
3. Negative side: ~rev < (Integer.MIN_VALUE - digit) / 10~ → return 0
4. ~rev = rev * 10 + digit~; end mein ~rev~ return karo

### Complexity

- **Time: O(log n)** — har digit pe ek iteration
- **Space: O(1)**

> INTERVIEW: "Baad mein check kyun nahi?" — overflow hua ~int~ to already garbage hai;
> safe values se PREDICT karna padta hai. Yahi is problem ka poora point hai.`,
        diagram: `x = 123

rev = 0*10 + 3 = 3
rev = 3*10 + 2 = 32
rev = 32*10 + 1 = 321

overflow: 1534236469 → reversed 9646324351 > 2^31-1 → 0`,
        memoryHook: `Check the seatbelt BEFORE the multiply, not after the crash.`,
        hint: `Why must the overflow check happen before rev = rev*10 + digit rather than after?`,
        tags: 'dsa, math, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int reverse(int x) {\n    int rev = 0;\n    while (x != 0) {\n        int digit = x % 10;\n        x /= 10;\n        if (rev > 0 && rev > (Integer.MAX_VALUE - digit) / 10) return 0;\n        if (rev < 0 && rev < (Integer.MIN_VALUE - digit) / 10) return 0;\n        rev = rev * 10 + digit;\n    }\n    return rev;\n}',
      },
      {
        question: `Missing Number (LC 268) — array contains n distinct numbers from [0, n]; find the missing one, O(1) space.`,
        answer: `XOR everything together — indices AND values:

- ~res = n ^ (0 ^ nums[0]) ^ (1 ^ nums[1]) ^ ...~
- Every present value pairs with its equal index and cancels
- ==The unpaired value is the missing number==

Sum alternative: ~n(n+1)/2 − sum(nums)~ (watch overflow). O(n) time, O(1) space.`,
        answerHi: `Sab kuch XOR karo — indices AUR values dono:

- ~res = n ^ (0 ^ nums[0]) ^ (1 ^ nums[1]) ^ ...~
- Jo value present hai woh apne barabar index se pair banake cancel
- ==Bacha hua value hi missing number hai==

Sum wala tarika: ~n(n+1)/2 − sum(nums)~ (overflow dhyan). O(n) time, O(1) space.`,
        explanation: `### Problem in one line

The array holds n distinct numbers from ~[0, n]~ — one is missing. Find it in O(1) space.
~[3,0,1]~ → 2.

### The boring way

- Boolean array of size n+1, mark what you see, scan for the hole → O(n) extra space
- Sorting → O(n log n)

### The smart idea: XOR guests against the guest list

Reuse the **pairs-cancelling XOR machine** from Single Number. The trick: feed it BOTH
the indices ~0..n~ AND the array values.

- The full guest list is ~0, 1, 2, ..., n~ (all indices, plus ~n~ itself)
- The array values are the guests who actually showed up
- XOR the list against the guests: ==every number that appears in both cancels; only the no-show survives==

Start with ~res = n~ (the one index the loop never reaches), then XOR ~i ^ nums[i]~ in a
single pass.

The sum version (~n(n+1)/2 − actual~) is easier to invent but can overflow for big n;
XOR never overflows. Knowing both plus the trade-off is the strong answer.

### Dry run

~~~
nums = [3, 0, 1], n = 3

res = 3                     (start with n)
i=0: res = 3 ^ 0 ^ 3 = 0
i=1: res = 0 ^ 1 ^ 0 = 1
i=2: res = 1 ^ 2 ^ 1 = 2

return 2 ✓

why: (3^3) ^ (0^0) ^ (1^1) ^ 2 = 2
~~~

### Steps

1. ~res = nums.length~ (that is n)
2. For each ~i~: ~res ^= i ^ nums[i]~
3. Return ~res~

### Complexity

- **Time: O(n)** — one pass
- **Space: O(1)** — one int

> INTERVIEW: "Sum or XOR?" — sum is more intuitive, XOR is overflow-proof and consistent
> with Single Number. Mentioning both, with the trade-off, is the strong answer.`,
        explanationHi: `### Ek line mein problem

Array mein ~[0, n]~ ke n distinct numbers hain — ek gayab. O(1) space mein dhundo.
~[3,0,1]~ → 2.

### Boring wala tarika

- n+1 size ka boolean array, jo dikhe mark karo, hole scan karo → O(n) extra space
- Sorting → O(n log n)

### Smart idea: guests ko guest list se XOR karo

Single Number wali **pairs-cancelling XOR machine** dobara use karo. Trick: usme DONO
daalo — indices ~0..n~ AUR array values.

- Poori guest list ~0, 1, 2, ..., n~ (saare indices, plus ~n~ khud)
- Array values = jo guests actually aaye
- List ko guests se XOR karo: ==jo number dono mein hai cancel; sirf absent wala bachta hai==

~res = n~ se shuru karo (wahi index jahan loop kabhi nahi pahunchta), phir ek hi pass
mein ~i ^ nums[i]~ XOR karte jao.

Sum version (~n(n+1)/2 − actual~) soojhna easy hai par bade n pe overflow kar sakta hai;
XOR kabhi overflow nahi karta. Dono + trade-off jaanna hi strong answer hai.

### Dry run

~~~
nums = [3, 0, 1], n = 3

res = 3                     (n se start)
i=0: res = 3 ^ 0 ^ 3 = 0
i=1: res = 0 ^ 1 ^ 0 = 1
i=2: res = 1 ^ 2 ^ 1 = 2

return 2 ✓

kyun: (3^3) ^ (0^0) ^ (1^1) ^ 2 = 2
~~~

### Steps

1. ~res = nums.length~ (yani n)
2. Har ~i~ pe: ~res ^= i ^ nums[i]~
3. ~res~ return karo

### Complexity

- **Time: O(n)** — ek pass
- **Space: O(1)** — ek int

> INTERVIEW: "Sum ya XOR?" — sum zyada intuitive, XOR overflow-proof aur Single Number se
> consistent. Dono + trade-off bolna hi strong answer hai.`,
        diagram: `nums = [3,0,1], n = 3

XOR: 3 ^ (0^3) ^ (1^0) ^ (2^1)
   = (3^3) ^ (0^0) ^ (1^1) ^ 2
   = 2 ✓ missing`,
        memoryHook: `Pair every index with every value; the unmatched one is missing.`,
        hint: `If you XOR all indices 0..n with all array values, what cancels?`,
        tags: 'dsa, bits, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public int missingNumber(int[] nums) {\n    int res = nums.length; // start with n\n    for (int i = 0; i < nums.length; i++)\n        res ^= i ^ nums[i];\n    return res;\n}',
      },
      {
        question: `Sum of Two Integers (LC 371) — add two integers WITHOUT + or -, using bits.`,
        answer: `Addition the way a **hardware adder** does it:

- ~a ^ b~ = sum without carries
- ~(a & b) << 1~ = the carries
- Loop until the carries hit 0

==XOR adds, AND-shift carries.== Works for negatives too (two's complement). O(1).`,
        answerHi: `Addition bilkul **hardware adder** ki tarah:

- ~a ^ b~ = carry ke bina sum
- ~(a & b) << 1~ = saare carries
- Carries zero hone tak loop

==XOR jodta hai, AND-shift carry le jaata hai.== Negatives pe bhi chalta hai (two's
complement). O(1).`,
        explanation: `### Problem in one line

Add two integers **without** ~+~ or ~-~. ~getSum(3, 5) = 8~, bits only.

### The boring way

- No brute force here — you either know the trick or you don't
- (Trying ~a - (-b)~ is cute, but it still uses the forbidden operators)

### The smart idea: add like a hardware adder

Add binary on paper like school — but split the job in two:

- ~a ^ b~ adds each bit pair and **ignores carries** (1+1 = 0, carry dropped)
- ~(a & b) << 1~ finds exactly where carries belong (both bits 1 → carry one position
  left)
- Add those two results the **same way**, until no carries remain

~~~
  011 (3)
+ 101 (5)
  ---
  XOR  → 110   (sum so far, no carries)
  AND<<1 → 010  (the carries)  → repeat on 110 and 010
~~~

This IS how the adder chip inside a CPU works. In Java, negative numbers are stored as
two's complement, so ==XOR and AND just work — negatives need no special case==.

### Dry run

~~~
a = 3 (011), b = 5 (101)

round 1: carry = (a&b)<<1 = 010,   a = a^b = 110,  b = 010
round 2: carry = (110&010)<<1 = 100,  a = 100,  b = 100
round 3: carry = (100&100)<<1 = 1000, a = 000,  b = 1000
round 4: carry = (000&1000)<<1 = 0,   a = 1000 (8),  b = 0

b == 0 → return a = 8 ✓
~~~

### Steps

1. While ~b != 0~
2. ~carry = (a & b) << 1~ — compute the carries BEFORE changing ~a~
3. ~a = a ^ b~ — sum without carries
4. ~b = carry~ — repeat until no carries are left

### Complexity

- **Time: O(1)** — at most 32-ish iterations for ints (the carry shifts left every
  round)
- **Space: O(1)**

> INTERVIEW: "Subtraction?" — compute a + (flip every bit of b, then add 1): in two's complement, negating b is exactly "flip all bits, add 1" — so the same adder does subtraction too.`,
        explanationHi: `### Ek line mein problem

Do integers jodo — ~+~ ya ~-~ ke bina. ~getSum(3, 5) = 8~, sirf bits se.

### Boring wala tarika

- Yahan koi brute force nahi — trick ya to pata hai ya nahi
- (~a - (-b)~ try karna cute hai, par mana kardiya operators hi use kar raha hai)

### Smart idea: hardware adder ki tarah jodo

Binary ko paper pe school ki tarah jodo — par kaam do hisson mein todo:

- ~a ^ b~ har bit pair jodta hai aur **carry ignore karta hai** (1+1 = 0, carry phenk)
- ~(a & b) << 1~ batata hai carry kahan-kahan hona chahiye (dono bits 1 → ek position
  left carry)
- In dono results ko **usi tarah** jodo, jab tak koi carry bacha na rahe

~~~
  011 (3)
+ 101 (5)
  ---
  XOR  → 110   (ab tak ka sum, carry nahi)
  AND<<1 → 010  (carries)  → 110 aur 010 pe repeat
~~~

CPU ke andar ka adder chip aise hi kaam karta hai. Java mein negative numbers two's
complement mein store hote hain, to ==XOR aur AND khud kaam kar jaate hain — negatives ka koi special case nahi==.

### Dry run

~~~
a = 3 (011), b = 5 (101)

round 1: carry = (a&b)<<1 = 010,   a = a^b = 110,  b = 010
round 2: carry = (110&010)<<1 = 100,  a = 100,  b = 100
round 3: carry = (100&100)<<1 = 1000, a = 000,  b = 1000
round 4: carry = (000&1000)<<1 = 0,   a = 1000 (8),  b = 0

b == 0 → return a = 8 ✓
~~~

### Steps

1. Jab tak ~b != 0~
2. ~carry = (a & b) << 1~ — carries ~a~ badalne se PEHLE nikaalo
3. ~a = a ^ b~ — carry ke bina sum
4. ~b = carry~ — jab tak carry zero na ho, repeat karo

### Complexity

- **Time: O(1)** — ints ke liye max 32 iterations (carry har round left shift hota hai)
- **Space: O(1)**

> INTERVIEW: "Subtraction?" — a + (b ke saare bits flip, phir 1 jodo): two's complement mein b ko negate karna matlab hi "saare bits flip karke 1 jodna" — toh wahi adder subtraction bhi kar deta hai.`,
        diagram: `a = 3 (011), b = 5 (101)

sum   = a^b       = 110 (6)  no carries yet
carry = (a&b)<<1  = 010 (2)

next: a=110, b=010
sum   = 100 (4)
carry = 100

next: a=100, b=100
sum   = 000, carry = 1000

next: a=000, b=1000
sum   = 1000 (8), carry = 0 -> done ✓`,
        memoryHook: `XOR adds, AND-shift carries — repeat until the carries fall silent.`,
        hint: `Which two bitwise operations produce "sum without carry" and "the carry itself"?`,
        tags: 'dsa, bits, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int getSum(int a, int b) {\n    while (b != 0) {\n        int carry = (a & b) << 1; // carries\n        a = a ^ b;                // sum without carry\n        b = carry;\n    }\n    return a;\n}',
      },
      {
        question: `Reverse Bits (LC 190) — reverse all 32 bits of an unsigned integer.`,
        answer: `Build the answer bit by bit, 32 rounds:

- ~res = (res << 1) | (n & 1)~ — pull n's lowest bit, append to res
- ~n >>>= 1~ — logical right shift (no sign extension)
- The first bit pulled ends up as res's highest bit — that IS the reversal

==In Java use >>>, not >>.== O(1).`,
        answerHi: `Answer bit by bit banao, 32 rounds:

- ~res = (res << 1) | (n & 1)~ — n ka lowest bit nikaal ke res mein lagao
- ~n >>>= 1~ — logical right shift (sign extend nahi)
- Pehla nikala bit res ka highest bit ban jaata hai — wahi reversal hai

==Java mein >>> use karo, >> nahi.== O(1).`,
        explanation: `### Problem in one line

Reverse all 32 bits of an unsigned integer. ~n = 5~ (~...000101~) reversed is
~101000...0~ — 29 zeros. Return the new bit pattern as an ~int~.

### The boring way

- Convert to a string, reverse it, parse back — clunky and slow

### The smart idea: reverse the queue of bits

Picture n's bits as a **line of 32 people**. Each round:

- Escort the RIGHTMOST bit of n out (~n & 1~)
- Slide the answer one slot left (~res << 1~) and seat this bit at its right end

After 32 rounds, ==the first bit you moved out is now the leftmost bit of res== — the
whole line got reversed. Like taking plates off a stack: whatever order you take them
off in, the new pile rebuilds in reverse.

Java trap: ~>>>~ (logical shift) vs ~>>~ (arithmetic). For negative ~n~, ~>>~ keeps
copying the sign bit in; ~>>>~ pulls in zeros. ==You need >>> here==.

### Dry run

~~~
n = 5 = 000...000101 (32 bits)

i=0: n&1 = 1, res = 1      n → 000...10
i=1: n&1 = 0, res = 10     n → 000...1
i=2: n&1 = 1, res = 101    n → 000...0
i=3..31: n&1 = 0, res slides left 29 more times

final res = 101 followed by 29 zeros ✓
~~~

### Steps

1. ~res = 0~
2. Repeat exactly 32 times: ~res = (res << 1) | (n & 1)~, then ~n >>>= 1~
3. Return ~res~

### Complexity

- **Time: O(1)** — always exactly 32 iterations
- **Space: O(1)**

> INTERVIEW: the optimized follow-up — swap halves with masks: 16-bit halves, then 8-bit
> quarters, down to adjacent bits (5 mask-and-shift rounds, no loop). And "why >>>?" —
> for negative n, ~>>~ would keep re-adding the sign bit.`,
        explanationHi: `### Ek line mein problem

32-bit unsigned integer ke saare bits reverse karo. ~n = 5~ (~...000101~) reverse karne
par ~101000...0~ — 29 zeros. Naya bit pattern ~int~ mein return karo.

### Boring wala tarika

- String mein convert karo, reverse karo, wapas parse karo — bhadda aur slow

### Smart idea: bits ki line ulta karo

n ke bits ko **32 logon ki line** maano. Har round:

- n ki sabse RIGHT wali bit ko line se bahar nikaalo (~n & 1~)
- Answer ko ek slot left sarkao (~res << 1~) aur is bit ko right end pe bithao

32 round baad ==jo bit pehli nikaali thi woh ab res ka leftmost bit hai== — poori line
ult ho gayi. Jaise plates ka stack uthana: jis order mein uthao, naya pile ulta hi banta
hai.

Java trap: ~>>>~ (logical shift) vs ~>>~ (arithmetic). Negative ~n~ pe ~>>~ sign bit ko
baar-baar andar copy karta rehta hai; ~>>>~ zero ghusata hai. ==Yahan >>> chahiye==.

### Dry run

~~~
n = 5 = 000...000101 (32 bits)

i=0: n&1 = 1, res = 1      n → 000...10
i=1: n&1 = 0, res = 10     n → 000...1
i=2: n&1 = 1, res = 101    n → 000...0
i=3..31: n&1 = 0, res 29 baar aur left sarakta hai

final res = 101 ke baad 29 zeros ✓
~~~

### Steps

1. ~res = 0~
2. Exactly 32 baar repeat: ~res = (res << 1) | (n & 1)~, phir ~n >>>= 1~
3. ~res~ return karo

### Complexity

- **Time: O(1)** — hamesha exactly 32 iterations
- **Space: O(1)**

> INTERVIEW: optimized follow-up — masks se halves swap karo: 16-bit halves, phir 8-bit
> quarters, aakhir adjacent bits tak (5 mask-and-shift rounds, loop nahi). Aur ">>> kyun?"
> — negative n pe ~>>~ sign bit baar-baar jodta rehta hai.`,
        diagram: `loop version (32 iterations):

n = 101 (...00000101)
res grows from the right:
n&1=1  -> res = ...0001
n >>>= 1, n&1=0 -> res = ...0010
n&1=1  -> res = ...0101 ...`,
        memoryHook: `Pull bits off the right end, push them onto the left end of the result — 32 times.`,
        hint: `How do you extract the lowest bit of n and append it to the answer?`,
        tags: 'dsa, bits',
        difficulty: 'EASY',
        codeExample:
          'public int reverseBits(int n) {\n    int res = 0;\n    for (int i = 0; i < 32; i++) {\n        res = (res << 1) | (n & 1); // append lowest bit\n        n >>>= 1;                    // logical shift (unsigned)\n    }\n    return res;\n}',
      },
    ],
  },
]
