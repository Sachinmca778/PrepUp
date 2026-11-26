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
        question: `Best Time to Buy and Sell Stock (LC 121) — max profit from one buy then one sell.`,
        answer: `One pass, **two variables**:

- ~min~ — cheapest price seen so far (your buy candidate)
- ~best~ — best profit seen so far

Each day: ~min = Math.min(min, p)~, then ~best = Math.max(best, p - min)~.
==O(n) time, O(1) space — one walk, never look back.==`,
        answerHi: `Ek pass, **do variables**:

- ~min~ — ab tak ka sabse sasta price (tumhara buy)
- ~best~ — ab tak ka best profit

Har din: ~min = Math.min(min, p)~, phir ~best = Math.max(best, p - min)~.
==O(n) time, O(1) space — ek chakkar, peeche mudna nahi.==`,
        explanation: `### Problem in one line

Given ~prices = [7, 1, 5, 3, 6, 4]~, buy on one day and sell on a **later** day. Maximise ~profit = sell − buy~. Here: buy at 1, sell at 6 → profit **5**.

### The boring way

- Try **every buy/sell pair** with two nested loops — O(n^2)
- For 100,000 days that is about 5 billion checks
- Works, but the interviewer will politely ask for one pass

### The smart idea: the cheapest onion so far

Think of buying **onions** at the market. You walk past the stalls once, day by day. In your head you remember exactly one thing: ==the cheapest price seen so far==. Every new day you ask a single question: "If I sell today, after buying at that cheapest price, what do I earn?"

- Cheapest-so-far can only go **down**, never up
- Each day is a **sell candidate** against that cheap buy
- No looking back, no inner loop — one walk, done

### Dry run

| p | min so far | profit if sold today (p − min) | best |
|---|---|---|---|
| 7 | 7 | 0 | 0 |
| 1 | 1 | 0 | 0 |
| 5 | 1 | 4 | 4 |
| 3 | 1 | 2 | 4 |
| 6 | 1 | ==5== | **5** |
| 4 | 1 | 3 | 5 |

Sell on day 4 (price 6) after buying at 1 → **5**.

### Steps

1. Start with ~min = prices[0]~ and ~best = 0~
2. For each price ~p~: update ~min = Math.min(min, p)~
3. Update ~best = Math.max(best, p - min)~
4. After the loop, ~best~ is the answer

### Complexity

- **Time: O(n)** — one pass, constant work per day
- **Space: O(1)** — just two variables, no extra storage

> INTERVIEW: "What if you could buy and sell multiple times?" — keep adding ~price - yesterday~ whenever it is positive (LC 122, greedy).`,
        explanationHi: `### Ek line mein problem

~prices = [7, 1, 5, 3, 6, 4]~ — kisi ek din kharidkar kisi **baad** wale din bechna hai. Profit ~sell − buy~ maximum karna hai. Yahan: 1 pe kharido, 6 pe becho → profit **5**.

### Boring wala tarika

- Do loops se **har buy/sell pair** try karo — O(n^2)
- 100,000 days pe about 5 billion checks
- Chal jaata hai, par interviewer politely ek pass maangega

### Smart idea: sabse sasta pyaz ab tak

**Pyaz kharidne** ki tarah socho. Mandi ke ek chakkar mein har din ka price dekh rahe ho. Dimag mein bas ek cheez yaad hai: ==ab tak ka sabse sasta price==. Har naye din pe ek hi sawaal: "Aaj bechoon to, us saste rate pe kharid ke kitna kamaya?"

- Cheapest-so-far sirf **neeche** jaata hai, upar kabhi nahi
- Har din us saste buy ke against ek **sell candidate** hai
- Peeche mudna nahi, inner loop nahi — ek chakkar, done

### Dry run

| p | min ab tak | aaj becha to profit (p − min) | best |
|---|---|---|---|
| 7 | 7 | 0 | 0 |
| 1 | 1 | 0 | 0 |
| 5 | 1 | 4 | 4 |
| 3 | 1 | 2 | 4 |
| 6 | 1 | ==5== | **5** |
| 4 | 1 | 3 | 5 |

Day 4 (price 6) pe becho, 1 pe khareeda tha → **5**.

### Steps

1. ~min = prices[0]~ aur ~best = 0~ se shuru karo
2. Har price ~p~ pe: ~min = Math.min(min, p)~ update karo
3. ~best = Math.max(best, p - min)~ update karo
4. Loop khatam → ~best~ hi answer hai

### Complexity

- **Time: O(n)** — ek hi pass, har din constant kaam
- **Space: O(1)** — bas do variables, koi extra storage nahi

> INTERVIEW: "Agar multiple baar buy-sell kar sakte ho?" — jab bhi ~price - kal ka price~ positive ho, add karte jao (LC 122, greedy).`,
        diagram: `prices = [7, 1, 5, 3, 6, 4]

        7
                    6     ← best sell day (6-1=5)
              5
                  3        min=1
   1 ← buy day
        day:  0  1  2  3  4  5
        min:  7  1  1  1  1  1
        prof: 0  0  4  2  5  3 → best 5`,
        memoryHook: `Cheapest day so far = your buy candidate. Every day after it is a sell candidate against it.`,
        hint: `For each day, the best possible sell uses the cheapest price BEFORE it — can you track that cheaply?`,
        tags: 'dsa, sliding-window, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public int maxProfit(int[] prices) {\n    int min = prices[0], best = 0;\n    for (int p : prices) {\n        min = Math.min(min, p);\n        best = Math.max(best, p - min);\n    }\n    return best;\n}',
      },
      {
        question: `Longest Substring Without Repeating Characters (LC 3) — length of the longest substring with all unique chars.`,
        answer: `Sliding window ~[l, r]~ + HashMap ~char → last index~.

- Grow ~r~ each step, remember each char's last index
- Repeat found **inside** the window? Jump ~l~ to ~lastIndex + 1~ — ==one teleport, no crawling==
- Track the best ~r − l + 1~

O(n) time — each char enters and leaves the window at most once.`,
        answerHi: `Sliding window ~[l, r]~ + HashMap ~char → last index~.

- Har step ~r~ badhao, har char ki last index yaad rakho
- Window ke **andar** repeat mila? ~l~ ko ~lastIndex + 1~ pe jump — ==ek teleport, ek-ek karke nahi==
- Best ~r − l + 1~ track karo

O(n) — har char max ek baar window mein aata/bahar jaata hai.`,
        explanation: `### Problem in one line

Find the longest run of **unique** characters. For ~s = "abcabcbb"~ the answer is **3** (~"abc"~).

### The boring way

- Try every start index, extend until a repeat appears — O(n^2)
- Plus "is this char already inside?" checks on the way
- For a 50,000-char string that is billions of steps

### The smart idea: a caterpillar on the string

Picture a **caterpillar** crawling left to right. Its head (~r~) eats one new character each step. Its tail (~l~) marks where the current unique stretch begins.

- Head moves forward → window grows
- Head eats a character that is **already inside its body**? ==The tail jumps forward, past that old copy== — no crawling one step at a time
- A HashMap ~char → last index~ tells the tail exactly where to jump

That jump (instead of ~l++~ one by one) is the optimisation interviewers wait to hear.

### Dry run

| r | char | repeat inside window? | l jumps to | window | best |
|---|---|---|---|---|---|
| 0 | a | no | 0 | a | 1 |
| 1 | b | no | 0 | ab | 2 |
| 2 | c | no | 0 | abc | 3 |
| 3 | a | yes (a at 0) | 1 | bca | 3 |
| 4 | b | yes (b at 1) | 2 | cab | 3 |
| 5 | c | yes (c at 2) | 3 | abc | 3 |

The tail always lands one past the old copy. Answer: **3**.

### Steps

1. Keep a map ~last: char → index~ and ~l = 0~
2. For each ~r~, take ~c = s.charAt(r)~
3. If ~c~ is in the map **and** ~last.get(c) >= l~ → repeat inside window → ~l = last.get(c) + 1~
4. Store ~last.put(c, r)~ and update ~best = max(best, r - l + 1)~

### Complexity

- **Time: O(n)** — each char processed once; ~l~ only moves forward
- **Space: O(min(n, alphabet))** — one map entry per distinct character at most

> INTERVIEW: "Why the check ~last.get(c) >= l~?" — the old copy may sit **left** of the window, so it is not a real repeat. Without this check the window would shrink wrongly.`,
        explanationHi: `### Ek line mein problem

Sabse lamba **unique** characters wala lagataar tukda dhundo. ~s = "abcabcbb"~ ke liye answer **3** hai (~"abc"~).

### Boring wala tarika

- Har start index se extend karo jab tak repeat na mile — O(n^2)
- Upar se "yeh char andar hai kya?" wale checks
- 50,000-char string pe billions of steps

### Smart idea: string pe caterpillar

Socho ek **caterpillar** string pe left se right reng rahi hai. Sir (~r~) har step pe ek naya character khaata hai. Poochh (~l~) batati hai current unique stretch kahan se shuru hua hai.

- Sir aage badhe → window badi hoti hai
- Sir wo character khaye jo **pehle se body ke andar hai**? ==Poochh seedha us purani copy ke aage jump maarti hai== — ek-ek karke nahi
- HashMap ~char → last index~ poochh ko exact jump batati hai

Yeh jump (~l++~ ki jagah teleport) hi wo optimisation hai jo interviewer sunna chahta hai.

### Dry run

| r | char | window ke andar repeat? | l jump | window | best |
|---|---|---|---|---|---|
| 0 | a | nahi | 0 | a | 1 |
| 1 | b | nahi | 0 | ab | 2 |
| 2 | c | nahi | 0 | abc | 3 |
| 3 | a | haan (a index 0 pe) | 1 | bca | 3 |
| 4 | b | haan (b index 1 pe) | 2 | cab | 3 |
| 5 | c | haan (c index 2 pe) | 3 | abc | 3 |

Poochh hamesha purani copy ke ek aage land karti hai. Answer: **3**.

### Steps

1. Map ~last: char → index~ aur ~l = 0~ rakho
2. Har ~r~ ke liye ~c = s.charAt(r)~ lo
3. ~c~ map mein hai **aur** ~last.get(c) >= l~ → window ke andar repeat → ~l = last.get(c) + 1~
4. ~last.put(c, r)~ karo aur ~best = max(best, r - l + 1)~ update karo

### Complexity

- **Time: O(n)** — har char ek hi baar process hota hai; ~l~ sirf aage badhta hai
- **Space: O(min(n, alphabet))** — har distinct char ki max ek map entry

> INTERVIEW: "~last.get(c) >= l~ kyun check karte hain?" — purani copy window ke **baahar** (left pe) ho sakti hai, to woh real repeat nahi. Yeh check nahi hua to window galat chhota ho jaata.`,
        diagram: `s = "abcabcbb"

 a b c a b c b b
       ↑ a repeats (last idx 0)

window:  [a b c]  → "a" hit: left jumps to 1
         a[b c a] → "b" hit: left jumps to 2
              [c a b] → len 3 ... answer 3`,
        memoryHook: `Repeat inside the window? Teleport the left edge past the old copy.`,
        hint: `When a repeat appears, where EXACTLY must the new window start?`,
        tags: 'dsa, sliding-window, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int lengthOfLongestSubstring(String s) {\n    Map<Character, Integer> last = new HashMap<>();\n    int best = 0, l = 0;\n    for (int r = 0; r < s.length(); r++) {\n        char c = s.charAt(r);\n        if (last.containsKey(c) && last.get(c) >= l)\n            l = last.get(c) + 1;          // jump past the repeat\n        last.put(c, r);\n        best = Math.max(best, r - l + 1);\n    }\n    return best;\n}',
      },
      {
        question: `Longest Repeating Character Replacement (LC 424) — longest substring after changing at most k characters.`,
        answer: `Valid window ⟺ **window length − maxFreq ≤ k** (that many letters need repainting).

- Grow ~r~; count letters in an ~int[26]~
- Invalid? Shrink ~l~ by one — **keep the old maxFreq** (lazy trick, still correct)
- Answer = biggest valid window ever seen

O(n) time, O(26) space.`,
        answerHi: `Valid window ⟺ **window length − maxFreq ≤ k** (itne hi letters repaint karne hain).

- ~r~ badhao; ~int[26]~ mein count karo
- Invalid? ~l~ ek se ghatao — **purana maxFreq rehne do** (lazy trick, phir bhi correct)
- Answer = ab tak ki sabse badi valid window

O(n) time, O(26) space.`,
        explanation: `### Problem in one line

You may change **at most k** letters in a substring so it becomes one repeated letter. Return the longest such substring. ~s = "AABABBA", k = 1~ → answer **4** (~"AABA"~ → ~"AAAA"~).

### The boring way

- Try every substring, count letters, check the rule — O(n^2) windows, each with O(n) counting
- Hopeless for a 100,000-char string

### The smart idea: repaint the minority

Picture a **photo frame** (the window) you drag along the string. Inside the frame you may **repaint** up to k tiles.

- Which tiles do you repaint? ==The minority ones.== If ~maxFreq~ is the count of the most common letter, tiles to repaint = ~(window length − maxFreq)~
- Frame valid ⟺ ~length − maxFreq ≤ k~
- Grow the right edge greedily; when invalid, slide the left edge by one

**The famous lazy trick:** when shrinking, do **not** recompute ~maxFreq~. It may be stale (too big) — but a stale maxFreq only holds the window at a size we already achieved. ==The answer never becomes wrong; it just waits for a bigger maxFreq to grow again.== Justifying this cleanly is a senior signal.

### Dry run

Window shown **before** the shrink decides:

| r | char | maxFreq | window | need = len − maxFreq | action | best |
|---|---|---|---|---|---|---|
| 0 | A | 1 | A | 0 | ok | 1 |
| 1 | A | 2 | AA | 0 | ok | 2 |
| 2 | B | 2 | AAB | 1 | ok (k = 1) | 3 |
| 3 | A | 3 | AABA | 1 | ok | **4** |
| 4 | B | 3 | AABAB | 2 | > k → shrink | 4 |
| 5 | B | 3 | ABABB | 2 | > k → shrink | 4 |
| 6 | A | 3 | BABBA | 2 | > k → shrink | 4 |

Answer **4** — never beaten again.

### Steps

1. ~freq[26]~ array, ~maxFreq = 0~, ~l = 0~
2. For each ~r~: increment that char's ~freq~, update ~maxFreq~
3. If ~r − l + 1 − maxFreq > k~ → decrement ~freq~ of ~s.charAt(l)~ and do ~l++~ (leave ~maxFreq~ alone)
4. Every step: ~best = max(best, r - l + 1)~

### Complexity

- **Time: O(n)** — each char enters once and leaves at most once
- **Space: O(26)** — one count slot per uppercase letter

> INTERVIEW: "Why is a stale maxFreq safe?" — the window only needs to beat a **previous best**, which was set with that same or bigger maxFreq. It can never record a size that was never truly valid.`,
        explanationHi: `### Ek line mein problem

Ek substring mein **max k** letters badal kar use ek hi repeated letter bana sakte ho. Sabse lambi aisi substring chahiye. ~s = "AABABBA", k = 1~ → answer **4** (~"AABA"~ → ~"AAAA"~).

### Boring wala tarika

- Har substring try karo, letters gino, rule check karo — O(n^2) windows, har ek pe O(n) counting
- 100,000-char string pe bilkul hopeless

### Smart idea: minority ko repaint karo

Ek **photo frame** (window) socho jo string pe slide ho raha hai. Frame ke andar max **k** tiles repaint kar sakte ho.

- Kaunse tiles repaint karoge? ==Minority wale.== Agar ~maxFreq~ = sabse common letter ki count, to repaint karne wale tiles = ~(window length − maxFreq)~
- Frame valid ⟺ ~length − maxFreq ≤ k~
- Right edge bada karo; invalid hua to left edge ek step sarkao

**Famous lazy trick:** shrink karte waqt ~maxFreq~ dubara compute **mat** karo. Woh stale (bada) ho sakta hai — par stale maxFreq window ko sirf us size pe rakhta hai jo pehle achieve ho chuka hai. ==Answer kabhi galat nahi hota; woh bas naye bade maxFreq ka wait karta hai.== Yeh saaf-saaf justify karna senior signal hai.

### Dry run

Window shrink decide hone se **pehle** wali dikhai gayi hai:

| r | char | maxFreq | window | need = len − maxFreq | kaam | best |
|---|---|---|---|---|---|---|
| 0 | A | 1 | A | 0 | theek | 1 |
| 1 | A | 2 | AA | 0 | theek | 2 |
| 2 | B | 2 | AAB | 1 | theek (k = 1) | 3 |
| 3 | A | 3 | AABA | 1 | theek | **4** |
| 4 | B | 3 | AABAB | 2 | > k → shrink | 4 |
| 5 | B | 3 | ABABB | 2 | > k → shrink | 4 |
| 6 | A | 3 | BABBA | 2 | > k → shrink | 4 |

Answer **4** — isse aage kabhi nahi badha.

### Steps

1. ~freq[26]~ array, ~maxFreq = 0~, ~l = 0~
2. Har ~r~ pe: us char ki ~freq~ badhao, ~maxFreq~ update karo
3. Agar ~r − l + 1 − maxFreq > k~ → ~s.charAt(l)~ ki freq ghatao aur ~l++~ (~maxFreq~ ko haath nahi lagana)
4. Har step pe: ~best = max(best, r - l + 1)~

### Complexity

- **Time: O(n)** — har char ek baar andar, max ek baar bahar
- **Space: O(26)** — har uppercase letter ka ek count slot

> INTERVIEW: "Stale maxFreq safe kyun?" — window ko sirf **pichle best** ko beat karna hai, jo isi ya bade maxFreq pe set hua tha. Aisa size record kabhi nahi hota jo kabhi valid hi nahi tha.`,
        diagram: `s = "AABABBA", k = 1

[A A]      len 2, maxFreq 2 → need 0 ✓
[A A B]    len 3, maxFreq 2 → need 1 ✓ (k=1)
[A A B A]  len 4, maxFreq 3 → need 1 ✓ best=4
[A A B A B] len 5, maxFreq 3 → need 2 ✗ → shrink
           answer 4 ("AABA" → "AAAA", one change)`,
        memoryHook: `Changes needed = window size − dominant char count. Keep it ≤ k.`,
        hint: `In a window, which characters would you REPLACE — the majority or the minority?`,
        tags: 'dsa, sliding-window',
        difficulty: 'MEDIUM',
        codeExample:
          'public int characterReplacement(String s, int k) {\n    int[] freq = new int[26];\n    int maxFreq = 0, best = 0, l = 0;\n    for (int r = 0; r < s.length(); r++) {\n        maxFreq = Math.max(maxFreq, ++freq[s.charAt(r) - \'A\']);\n        if (r - l + 1 - maxFreq > k)      // too many replacements needed\n            freq[s.charAt(l++) - \'A\']--;  // shrink (maxFreq stays — lazy)\n        best = Math.max(best, r - l + 1);\n    }\n    return best;\n}',
      },
      {
        question: `Permutation in String (LC 567) — does s2 contain a permutation of s1 as a substring?`,
        answer: `Slide a **fixed window** of size ~s1.length()~ over ~s2~ with two count arrays.

- Keep ~matches~ = how many of the 26 letters have equal counts
- Each slide: one char in, one char out — update ~matches~ incrementally
- ==When all 26 letters match, you found a permutation==

O(n) time, O(1) space.`,
        answerHi: `~s1.length()~ ke **fixed window** ko ~s2~ pe slide karo, do count arrays ke saath.

- ~matches~ rakho = 26 mein se kitne letters ki count barabar hai
- Har slide pe: ek char andar, ek bahar — ~matches~ incrementally update karo
- ==Jab saare 26 letters match kar jaayein, permutation mil gaya==

O(n) time, O(1) space.`,
        explanation: `### Problem in one line

Does ~s2~ contain a **contiguous chunk** that is a shuffle of ~s1~? ~s1 = "ab", s2 = "eidbaooo"~ → **true**, because ~"ba"~ inside ~s2~ is a permutation of ~"ab"~.

### The boring way

- Check every substring of ~s2~ of length n1
- Sorting or counting each one costs O(n1) → O(n1 × n2) overall
- Too slow when both strings are long

### The smart idea: match fingerprints, not letters

A permutation has the same **fingerprint**: identical letter counts. So compare fingerprints, never letters.

- Build the fingerprint of ~s1~ (the ~need~ array) once
- Slide a **fixed-size** window across ~s2~ like a rubber stamp
- Between two neighbouring windows only **one letter enters and one leaves** — ==roll the fingerprint, never rebuild it==
- Keep ~matches~ = how many of the 26 letters have equal counts. All 26 agree → permutation found

### Dry run

| window in s2 | letters inside | matches (of 26) | verdict |
|---|---|---|---|
| e i | e1 i1 | 22 | keep sliding |
| i d | i1 d1 | 22 | keep sliding |
| d b | d1 b1 | 24 | keep sliding |
| b a | b1 a1 | ==26== | **true!** |

Why 22 at the start? ~a~ and ~b~ are still missing, and ~e~, ~i~ are extra → 4 letters disagree.

### Steps

1. Fill ~need[26]~ from ~s1~ and ~win[26]~ from the first window of ~s2~
2. Compute ~matches~ = letters where ~need[i]~ equals ~win[i]~
3. Slide right: add the entering char, remove the leaving char, adjusting ~matches~ each time
4. When ~matches~ hits 26 → return true

### Complexity

- **Time: O(n)** — each char of ~s2~ processed once, O(1) work per slide
- **Space: O(1)** — two fixed 26-slot arrays

> INTERVIEW: "What changes for Find All Anagrams (LC 438)?" — same template; collect every start index where all 26 letters match, instead of returning immediately.`,
        explanationHi: `### Ek line mein problem

Kya ~s2~ mein koi **lagataar tukda** aisa hai jo ~s1~ ka shuffle ho? ~s1 = "ab", s2 = "eidbaooo"~ → **true**, kyunki ~s2~ ke andar ~"ba"~ hai jo ~"ab"~ ka permutation hai.

### Boring wala tarika

- ~s2~ ka har length-n1 substring check karo
- Har ek ko sort/count karna O(n1) → total O(n1 × n2)
- Dono strings lambi hon to bahut slow

### Smart idea: fingerprint match karo, letters nahi

Permutation ka **fingerprint** same hota hai: letter counts bilkul barabar. To letters compare mat karo, fingerprint karo.

- ~s1~ ka fingerprint (~need~ array) ek baar banao
- **Fixed-size** window ko ~s2~ pe slide karo, rubber stamp ki tarah
- Do padosi windows mein sirf **ek letter andar aata hai, ek bahar jaata hai** — ==fingerprint ko roll karo, dobara mat banao==
- ~matches~ rakho = 26 mein se kitne letters ki count barabar hai. Sab 26 agree → permutation mil gaya

### Dry run

| s2 mein window | andar letters | matches (26 mein se) | result |
|---|---|---|---|
| e i | e1 i1 | 22 | slide karte raho |
| i d | i1 d1 | 22 | slide karte raho |
| d b | d1 b1 | 24 | slide karte raho |
| b a | b1 a1 | ==26== | **true!** |

Shuruaat mein 22 kyun? ~a~ aur ~b~ abhi missing hain, aur ~e~, ~i~ extra hain → 4 letters disagree.

### Steps

1. ~s1~ se ~need[26]~ aur ~s2~ ke pehle window se ~win[26]~ bharo
2. ~matches~ nikalo = jahan ~need[i]~ aur ~win[i]~ barabar hain
3. Right slide karo: aane wala char add, jaane wala remove — har baar ~matches~ adjust karo
4. Kabhi ~matches~ 26 pe pahuncha → true return karo

### Complexity

- **Time: O(n)** — ~s2~ ka har char ek baar process, har slide O(1)
- **Space: O(1)** — do fixed 26-slot arrays

> INTERVIEW: "Find All Anagrams (LC 438) mein kya badlega?" — same template; turant return karne ki jagah har start index collect karo jahan saare 26 letters match hon.`,
        diagram: `s1 = "ab", s2 = "eidbaooo"

need:  a:1 b:1

[e i]   a0 b0 i1 e1 → matches? no
  [i d] no
    [d b] b ok, a missing
      [b a] a:1 ✓ b:1 ✓ → all match → TRUE`,
        memoryHook: `Fixed window of size n1; roll the frequency fingerprint, never rebuild it.`,
        hint: `The window size is fixed — what tiny thing changes between two neighbouring windows?`,
        tags: 'dsa, sliding-window',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean checkInclusion(String s1, String s2) {\n    if (s1.length() > s2.length()) return false;\n    int[] need = new int[26], win = new int[26];\n    for (int i = 0; i < s1.length(); i++) {\n        need[s1.charAt(i) - \'a\']++;\n        win[s2.charAt(i) - \'a\']++;\n    }\n    int matches = 0;\n    for (int i = 0; i < 26; i++) if (need[i] == win[i]) matches++;\n\n    for (int i = s1.length(); i < s2.length(); i++) {\n        if (matches == 26) return true;\n        int in = s2.charAt(i) - \'a\', out = s2.charAt(i - s1.length()) - \'a\';\n        win[in]++;  if (win[in] == need[in]) matches++; else if (win[in] == need[in] + 1) matches--;\n        win[out]--; if (win[out] == need[out]) matches++; else if (win[out] == need[out] - 1) matches--;\n    }\n    return matches == 26;\n}',
      },
      {
        question: `Minimum Window Substring (LC 76) — smallest window in s containing all characters of t (with multiplicity).`,
        answer: `Two counters, one rule:

- ~need~ = distinct letters in ~t~; ~have~ = letters fulfilled so far
- Grow ~r~ until ~have~ equals ~need~ (basket complete)
- Then shrink ~l~ while the window stays valid, recording the smallest one

==Expand to satisfy, shrink to minimise.== O(n + m) time, constant space.`,
        answerHi: `Do counters, ek rule:

- ~need~ = ~t~ ke distinct letters; ~have~ = ab tak poori hue letters
- ~have~ ke ~need~ ke barabar hone tak ~r~ badhao (basket complete)
- Phir window valid rehte ~l~ ghatao, sabse chhoti window record karo

==Expand to satisfy, shrink to minimise.== O(n + m) time, constant space.`,
        explanation: `### Problem in one line

Find the **smallest** substring of ~s~ containing every character of ~t~ (repeats counted). ~s = "ADOBECODEBANC", t = "ABC"~ → answer ~"BANC"~.

### The boring way

- Check all O(n^2) substrings; each needs an O(n) letter check
- Roughly O(n^3) — dead on arrival for a HARD tag

### The smart idea: the shopping basket

Think of a **shopping list** (~t~) and a long shop aisle (~s~). You walk right with a **basket** (the window).

- Basket incomplete → keep walking right (add items)
- Basket complete → ==start removing items from the FRONT== while it stays complete — a smaller basket is a better answer
- Track two integers: ~have~ (required letters fulfilled) and ~need~ (distinct letters in ~t~). Comparing two ints is O(1); comparing whole count arrays every step is not

### Dry run

| r | event | have / need | shrinking | best |
|---|---|---|---|---|
| 5 (C) | first complete window | 3/3 | record "ADOBEC" (6), drop A | "ADOBEC" (6) |
| 9 (B) | second B, A still missing | 2/3 | — | 6 |
| 10 (A) | complete again | 3/3 | drops D, O, B, E, C (no gain) | 6 |
| 12 (C) | complete again | 3/3 | drops O, D, E → record | ==BANC (4)== |

Every shrink records a candidate, then drops a needed letter and goes back to expanding.

### Steps

1. Build ~need[128]~ from ~t~; ~required~ = count of distinct needed letters
2. For each right char ~c~: skip chars that ~t~ does not need; otherwise bump ~win[c]~, and when it exactly reaches ~need[c]~ do ~have++~
3. While ~have~ equals ~required~: record the window if smaller, then remove ~s.charAt(l++)~ (decrement ~have~ if that letter was fulfilled)
4. Return the best window found

### Complexity

- **Time: O(n + m)** — ~r~ visits each char of ~s~ once; ~l~ only moves forward; ~m~ = building ~need~
- **Space: O(128)** — two fixed count arrays for ASCII

> INTERVIEW: "Two nested loops, still O(n)?" — both pointers only ever move forward, so each does at most n steps total. Amortised.`,
        explanationHi: `### Ek line mein problem

~s~ ka **sabse chhota** substring dhundo jisme ~t~ ke saare characters ho (repeats bhi gin kar). ~s = "ADOBECODEBANC", t = "ABC"~ → answer ~"BANC"~.

### Boring wala tarika

- Saare O(n^2) substrings check karo; har ek mein O(n) letter check
- Lagbhag O(n^3) — HARD tag pe deadline hi khatam

### Smart idea: shopping basket

Ek **shopping list** (~t~) aur lambi shop aisle (~s~) socho. Tum right ki taraf **basket** (window) le ke chal rahe ho.

- Basket adhoora → aage badhte raho (items daalo)
- Basket complete → ==FRONT se items nikaalte raho== jab tak complete rahe — chhota basket hi behtar answer hai
- Do integers track karo: ~have~ (kitni zaroori letters poori hui) aur ~need~ (~t~ ke distinct letters). Do ints compare karna O(1) hai; poora count array compare karna nahi

### Dry run

| r | event | have / need | shrinking | best |
|---|---|---|---|---|
| 5 (C) | pehli complete window | 3/3 | "ADOBEC" (6) record, A drop | "ADOBEC" (6) |
| 9 (B) | doosra B, A abhi missing | 2/3 | — | 6 |
| 10 (A) | phir complete | 3/3 | D, O, B, E, C drop (no gain) | 6 |
| 12 (C) | phir complete | 3/3 | O, D, E drop → record | ==BANC (4)== |

Har shrink ek candidate record karta hai, phir koi zaroori letter drop karke wapas expand karta hai.

### Steps

1. ~t~ se ~need[128]~ banao; ~required~ = distinct zaroori letters ki count
2. Har right char ~c~ pe: ~t~ ko jo nahi chahiye use skip karo; warna ~win[c]++~, aur jab bilkul ~need[c]~ pe pahunche to ~have++~
3. Jab tak ~have~ barabar hai ~required~ ke: window chhota hai to record karo, phir ~s.charAt(l++)~ hatao (fulfilled letter tha to ~have--~)
4. Best window return karo

### Complexity

- **Time: O(n + m)** — ~r~ har char pe ek baar; ~l~ sirf aage badhta hai; ~m~ = ~need~ banane ka time
- **Space: O(128)** — ASCII ke liye do fixed arrays

> INTERVIEW: "Do nested loops hain, phir bhi O(n)?" — dono pointers sirf aage badhte hain, to dono max n steps total. Amortised.`,
        diagram: `s = "ADOBECODEBANC", t = "ABC"

[A D O B E C]ODEBANC   valid ("A","B","C" all in) → len 6
A[D O B E C O D E B A N C]
      ...shrink/expand...
               [B A N C] → len 4 ← minimum

state: have/need  e.g. 2/3 → expand ; 3/3 → shrink+record`,
        memoryHook: `Expand to satisfy, shrink to minimise, record on the way down.`,
        hint: `Once the window contains everything, what should you keep doing until it stops containing everything?`,
        tags: 'dsa, sliding-window, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'public String minWindow(String s, String t) {\n    int[] need = new int[128];\n    for (char c : t.toCharArray()) need[c]++;\n    int required = 0;\n    for (int x : need) if (x > 0) required++;\n\n    int[] win = new int[128];\n    int have = 0, l = 0, bestLen = Integer.MAX_VALUE, bestL = 0;\n    for (int r = 0; r < s.length(); r++) {\n        int c = s.charAt(r);\n        if (need[c] == 0) continue;\n        if (++win[c] == need[c]) have++;\n        while (have == required) {                 // valid → shrink\n            if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestL = l; }\n            int lc = s.charAt(l++);\n            if (need[lc] > 0 && win[lc]-- == need[lc]) have--;\n        }\n    }\n    return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestL, bestL + bestLen);\n}',
      },
      {
        question: `Sliding Window Maximum (LC 239) — max of every window of size k.`,
        answer: `A **deque of indices** kept in decreasing value order — ==the front is always the window max==.

- New element: pop smaller values off the back (they can never win again)
- Pop the front if its index slid out of the window
- Push the new index; answer = ~nums[dq.peekFirst()]~

O(n) — every index enters and leaves once. O(k) space.`,
        answerHi: `**Indices ka deque**, values decreasing order mein — ==front hamesha window ka max hota hai==.

- Naya element: back se chhoti values pop karo (woh dobara jeet hi nahi sakti)
- Front wala index window se bahar nikla to pop karo
- Naya index push karo; answer = ~nums[dq.peekFirst()]~

O(n) — har index ek baar andar, ek baar bahar. O(k) space.`,
        explanation: `### Problem in one line

For every window of size ~k~, report its maximum. ~nums = [1,3,-1,-3,5,3,6,7], k = 3~ → ~[3,3,5,5,6,7]~.

### The boring way

- Scan each of the ~n − k + 1~ windows fully — O(n × k)
- With ~k~ close to ~n~, that is nearly O(n^2). The interviewer shakes their head politely

### The smart idea: a queue that forgets small people

Imagine a queue where everyone only remembers people **taller** than themselves.

- A new, **taller** person joins from the back? Every shorter person already in the queue steps out — ==they can never be the maximum while the tall one stands there==
- The person at the front leaves only when they walk **out of the window** (expired)
- Result: the front of the queue is the maximum of the current window, always

This is a **monotonic decreasing deque** — the data structure for "max/min of a sliding window".

### Dry run

| i | num | deque after (indices) | values inside | res |
|---|---|---|---|---|
| 0 | 1 | [0] | 1 | — |
| 1 | 3 | [1] | 3 | — |
| 2 | -1 | [1, 2] | 3, -1 | 3 |
| 3 | -3 | [1, 2, 3] | 3, -1, -3 | 3 |
| 4 | 5 | [4] | 5 | 5 |
| 5 | 3 | [4, 5] | 5, 3 | 5 |
| 6 | 6 | [6] | 6 | 6 |
| 7 | 7 | [7] | 7 | 7 |

At ~i = 4~, the value 5 evicts ~-3, -1~ in one go (and old 3 expired). Output: ~[3,3,5,5,6,7]~.

### Steps

1. For each index ~i~: drop the front if ~dq.peekFirst() <= i - k~ (expired)
2. While the back holds a **smaller** value than ~nums[i]~, pop it
3. Push ~i~
4. From ~i = k − 1~ onward, record ~res[i - k + 1] = nums[dq.peekFirst()]~

### Complexity

- **Time: O(n)** — each index is pushed once and popped at most once
- **Space: O(k)** — the deque never holds more than k indices

> INTERVIEW: "How would you get the window MINIMUM instead?" — flip one comparison: pop from the back while its value is **greater** than the new one (increasing deque).`,
        explanationHi: `### Ek line mein problem

Har size-~k~ window ka maximum batao. ~nums = [1,3,-1,-3,5,3,6,7], k = 3~ → ~[3,3,5,5,6,7]~.

### Boring wala tarika

- ~n − k + 1~ windows, har ek poora scan — O(n × k)
- ~k~ ≈ ~n~ hua to lagbhag O(n^2). Interviewer politely mana kar dega

### Smart idea: wo queue jo chhote logon ko bhool jaati hai

Ek queue socho jisme har banda sirf apne se **lambon** ko yaad rakhta hai.

- Naya, **lamba** banda back se aaya? Queue mein jo **chhote** hain sab turant nikal jaate hain — ==jab tak lamba wala khada hai, wo chhote kabhi max nahi ban sakte==
- Front wala banda tab jaata hai jab woh window se **bahar** nikal jaata hai (expired)
- Result: queue ka front = current window ka max, hamesha

Yeh **monotonic decreasing deque** hai — "sliding window ka max/min" ka data structure.

### Dry run

| i | num | deque baad mein (indices) | andar values | res |
|---|---|---|---|---|
| 0 | 1 | [0] | 1 | — |
| 1 | 3 | [1] | 3 | — |
| 2 | -1 | [1, 2] | 3, -1 | 3 |
| 3 | -3 | [1, 2, 3] | 3, -1, -3 | 3 |
| 4 | 5 | [4] | 5 | 5 |
| 5 | 3 | [4, 5] | 5, 3 | 5 |
| 6 | 6 | [6] | 6 | 6 |
| 7 | 7 | [7] | 7 | 7 |

~i = 4~ pe value 5 ne ~-3, -1~ ek jhatke mein nikale (aur purana 3 expired hua). Output: ~[3,3,5,5,6,7]~.

### Steps

1. Har index ~i~ pe: front drop karo agar ~dq.peekFirst() <= i - k~ (expired)
2. Jab tak back pe ~nums[i]~ se **chhoti** value hai, pop karo
3. ~i~ push karo
4. ~i = k − 1~ se ~res[i - k + 1] = nums[dq.peekFirst()]~ record karo

### Complexity

- **Time: O(n)** — har index ek baar push, max ek baar pop
- **Space: O(k)** — deque mein kabhi k se zyada indices nahi

> INTERVIEW: "Window MINIMUM kaise nikalte?" — ek comparison palto: back se tab pop karo jab uski value nayi se **badi** ho (increasing deque).`,
        diagram: `nums = [1,3,-1,-3,5,3,6,7], k = 3

new 3 arrives: 1 < 3 → 1 evicted (never max while 3 lives)
new 5 arrives: evicts -3, -1 (3 expired) → deque [5]
new 6 arrives: evicts 3, 5 → deque [6]
new 7 arrives: evicts 6 → deque [7]

front of deque = current window's max, always

answer: [3, 3, 5, 5, 6, 7]`,
        memoryHook: `A royalty queue: small ones step aside when someone bigger arrives; expired ones exit from the front.`,
        hint: `Once a bigger element arrives AFTER a smaller one, can the smaller one ever be a window max again?`,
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
        question: `Valid Parentheses (LC 20) — is the string of brackets (), {}, [] properly nested?`,
        answer: `Use a **stack**:

- Opener ~(~, ~[~, ~{~ → push
- Closer ~)~, ~]~, ~}~ → top must be its partner → pop
- Closer on an empty stack, or leftover openers → **false**

O(n) time, O(n) space. ==Last opened must close first — that is a stack.==`,
        answerHi: `**Stack** use karo:

- Opener ~(~, ~[~, ~{~ → push
- Closer ~)~, ~]~, ~}~ → top uski partner honi chahiye → pop
- Khaali stack pe closer, ya end mein opener bache → **false**

O(n) time, O(n) space. ==Sabse baad khula pehle band hoga — yehi to stack hai.==`,
        explanation: `### Problem in one line

Is ~"{[()]}"~ properly nested? Every opener must close in **reverse order** — the newest open bracket closes first. Answer here: **true**.

### The boring way

There is no good brute force — you would keep scanning backwards for partners. The pattern **is** the solution; the only question is which data structure.

### The smart idea: a stack of plates

Think of a canteen stack of plates — LIFO (last in, first out).

- See an opener ~(~, ~[~ or ~{~ → place a plate on top (push)
- See a closer ~)~, ~]~ or ~}~ → the plate on top **must** be its partner. Take it off (pop)
- ==The most recently opened bracket must close first — that is literally a stack==

Two ways to fail: a closer arrives while the stack is empty, or openers are left over at the end.

### Dry run

| char | action | stack after |
|---|---|---|
| { | push | { |
| [ | push | { [ |
| ( | push | { [ ( |
| ) | pop — matches ( ✓ | { [ |
| ] | pop — matches [ ✓ | { |
| } | pop — matches { ✓ | ==empty== |

Empty at the end → **true**.

### Steps

1. Build a map ~closer → opener~: ~)~ → ~(~, ~]~ → ~[~, ~}~ → ~{~
2. For each char: opener → push it
3. Closer → stack must be non-empty AND the top must be the partner, else return false
4. End: return ~stack.isEmpty()~

### Complexity

- **Time: O(n)** — each char handled once, every operation O(1)
- **Space: O(n)** — worst case all chars are openers (like ~"((((("~)

> INTERVIEW: "Any quick rejection?" — an odd-length string can never be balanced. Return false before looping.`,
        explanationHi: `### Ek line mein problem

Kya ~"{[()]}"~ sahi tarike se nested hai? Har opener ko **ulti order** mein close hona chahiye — sabse naya khula bracket pehle band hoga. Answer: **true**.

### Boring wala tarika

Iska koi achha brute force hai hi nahi — partner dhundhne ke liye baar-baar peeche scan karna padega. Pattern hi solution hai; sawaal sirf yeh ki kaunsa data structure.

### Smart idea: plates ka stack

Canteen ki plates ka dhaancha socho — LIFO (last in, first out).

- Opener ~(~, ~[~ ya ~{~ dikhe → plate upar rakho (push)
- Closer ~)~, ~]~ ya ~}~ dikhe → upar wali plate **uski partner** honi chahiye. Utaar lo (pop)
- ==Sabse recently khula bracket pehle band hoga — yehi to stack hai==

Fail hone ke do raste: closer aaya par stack khaali, ya end mein openers bach gaye.

### Dry run

| char | kaam | stack baad mein |
|---|---|---|
| { | push | { |
| [ | push | { [ |
| ( | push | { [ ( |
| ) | pop — ( se match ✓ | { [ |
| ] | pop — [ se match ✓ | { |
| } | pop — { se match ✓ | ==khaali== |

End mein khaali → **true**.

### Steps

1. Map banao ~closer → opener~: ~)~ → ~(~, ~]~ → ~[~, ~}~ → ~{~
2. Har char pe: opener → push karo
3. Closer → stack khaali NA ho aur top partner ho — warna false return karo
4. End pe: ~stack.isEmpty()~ return karo

### Complexity

- **Time: O(n)** — har char ek baar handle, har operation O(1)
- **Space: O(n)** — worst case saare chars opener (jaise ~"((((("~)

> INTERVIEW: "Koi turant reject karne ka tarika?" — odd length string kabhi balanced nahi hoti. Loop chalane se pehle hi false.`,
        diagram: `s = "{[()]}"

push {   stack: {
push [   stack: { [
push (   stack: { [ (
) matches ( → pop
] matches [ → pop
} matches { → pop

end: stack empty → TRUE`,
        memoryHook: `Last opened, first closed — a stack is born for this.`,
        hint: `Which bracket must a closing bracket match — the oldest open one or the newest?`,
        tags: 'dsa, stack, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public boolean isValid(String s) {\n    Map<Character, Character> closeToOpen = Map.of(\')\', \'(\', \']\', \'[\', \'}\', \'{\');\n    Deque<Character> stack = new ArrayDeque<>();\n    for (char c : s.toCharArray()) {\n        if (closeToOpen.containsKey(c)) {\n            if (stack.isEmpty() || stack.pop() != closeToOpen.get(c)) return false;\n        } else {\n            stack.push(c);\n        }\n    }\n    return stack.isEmpty();\n}',
      },
      {
        question: `Min Stack (LC 155) — design a stack with push/pop/top and getMin all in O(1).`,
        answer: `Push **pairs**: ~(value, minSoFar)~ where ~minSoFar = min(value, previous min)~.

- ~getMin()~ → read the top pair's min
- ~pop()~ → remove the pair; the old min restores itself

==Every element remembers the min of its era.== All operations O(1), space O(n).`,
        answerHi: `**Pairs** push karo: ~(value, minSoFar)~ jahan ~minSoFar = min(value, pichla min)~.

- ~getMin()~ → top pair ka min padho
- ~pop()~ → pair hatao; purana min apne aap wapas aa jaata hai

==Har element apne zamane ka min yaad rakhta hai.== Sab operations O(1), space O(n).`,
        explanation: `### Problem in one line

Design a stack where ~push~, ~pop~, ~top~ **and** ~getMin~ all run in O(1). The catch: after pops, the minimum must still be correct.

### The boring way

- Keep a normal stack and scan it on every ~getMin~ call → O(n) per call
- Or keep one ~min~ variable — but once the min element is popped, that value is lost forever

### The smart idea: every plate carries a photo

Imagine each plate you stack carries a **photo of the cheapest price** at the moment it was placed.

- Push ~x~ → its photo shows ~min(x, photo of the plate below)~
- ==getMin just reads the top plate's photo==
- Pop a plate → the plate below holds the photo from **its** era. The old min restores itself — time travel, zero recomputation

So every stack entry is a pair ~(value, minSoFar)~.

### Dry run

| operation | stack (top → bottom) | getMin |
|---|---|---|
| push 5 | (5, 5) | 5 |
| push 2 | (2, 2) (5, 5) | ==2== |
| push 7 | (7, 2) (2, 2) (5, 5) | 2 |
| pop | (2, 2) (5, 5) | 2 ✓ still correct |

Popping 7 did not disturb the min — the pair ~(2, 2)~ already remembers it.

### Steps

1. Store ~long[]{value, minSoFar}~ pairs in a ~Deque~
2. ~push~: ~min = isEmpty() ? val : Math.min(val, peek()[1])~ → push the pair
3. ~pop~: just pop the pair
4. ~top~ / ~getMin~: read ~peek()[0]~ / ~peek()[1]~

### Complexity

- **Time: O(1)** per operation — everything is a peek or a push/pop
- **Space: O(n)** — one pair per element

> INTERVIEW: "One stack, no pairs?" — push the **new min twice**, or keep a second stack that only records changes to the min. Same idea, different packing.`,
        explanationHi: `### Ek line mein problem

Ek stack design karo jisme ~push~, ~pop~, ~top~ **aur** ~getMin~ — sab O(1). Twist: pop ke baad bhi minimum sahi hona chahiye.

### Boring wala tarika

- Normal stack rakho aur har ~getMin~ pe poora scan karo → O(n) per call
- Ya ek ~min~ variable rakho — par min element pop hote hi value hamesha ke liye gayab

### Smart idea: har plate apni photo rakhti hai

Socho har plate pe uske chalkane ke waqt ka **photo** chipka hai — us waqt ka sabse sasta price.

- Push ~x~ → photo mein dikhega ~min(x, neeche wali plate ki photo)~
- ==getMin bas top plate ki photo padhta hai==
- Plate pop → neeche wali plate apne **zamane** ki photo rakhti hai. Purana min apne aap wapas — time travel, zero dobara-compute

Isliye stack ki har entry pair hai ~(value, minSoFar)~.

### Dry run

| operation | stack (top → bottom) | getMin |
|---|---|---|
| push 5 | (5, 5) | 5 |
| push 2 | (2, 2) (5, 5) | ==2== |
| push 7 | (7, 2) (2, 2) (5, 5) | 2 |
| pop | (2, 2) (5, 5) | 2 ✓ abhi bhi sahi |

7 pop karne se min nahi bigda — ~(2, 2)~ pair use pehle se yaad hai.

### Steps

1. ~Deque~ mein ~long[]{value, minSoFar}~ pairs store karo
2. ~push~: ~min = isEmpty() ? val : Math.min(val, peek()[1])~ → pair push karo
3. ~pop~: bas pair pop karo
4. ~top~ / ~getMin~: ~peek()[0]~ / ~peek()[1]~ padho

### Complexity

- **Time: O(1)** har operation — sab kuch peek ya push/pop
- **Space: O(n)** — har element ka ek pair

> INTERVIEW: "Ek stack, bina pair ke?" — **naya min do baar** push karo, ya min badalne par hi dusre stack pe record karo. Idea same, packing alag.`,
        diagram: `push 5 → stack: (5, 5)
push 2 → stack: (2, 2)(5, 5)   ← min becomes 2
push 7 → stack: (7, 2)(2, 2)(5, 5)
getMin → 2 (top pair)
pop    → removes (7, 2), min STILL 2 ✓`,
        memoryHook: `Every element remembers the min of its era. Pop = time travel to the old min.`,
        hint: `If each entry knew the minimum at the time it was pushed, what does the top entry tell you?`,
        tags: 'dsa, stack, design',
        difficulty: 'MEDIUM',
        codeExample:
          'class MinStack {\n    private final Deque<long[]> stack = new ArrayDeque<>(); // {value, minSoFar}\n\n    public void push(int val) {\n        long min = stack.isEmpty() ? val : Math.min(val, stack.peek()[1]);\n        stack.push(new long[]{val, min});\n    }\n    public void pop() { stack.pop(); }\n    public int top() { return (int) stack.peek()[0]; }\n    public int getMin() { return (int) stack.peek()[1]; }\n}',
      },
      {
        question: `Evaluate Reverse Polish Notation (LC 150) — evaluate postfix token list like ["2","1","+","3","*"].`,
        answer: `Scan left to right with a stack:

- Number → push
- Operator → pop two: **first pop is the right operand** → compute ~a op b~
- Push the result; the final survivor is the answer

O(n) time, O(n) space. Java's ~/~ truncates toward zero — mind negatives.`,
        answerHi: `Left se right scan karo, stack ke saath:

- Number → push
- Operator → do pop: **pehla pop right operand hota hai** → ~a op b~ compute karo
- Result push karo; end mein bacha akela value = answer

O(n) time, O(n) space. Java ka ~/~ zero ki taraf truncate karta hai — negative pe dhyan.`,
        explanation: `### Problem in one line

Evaluate postfix notation, where the operator comes **after** its operands. ~["2","1","+","3","*"]~ means ~((2 + 1) × 3)~ → **9**.

### The boring way

There is no real brute force — but converting to infix with brackets by hand is error-prone. Postfix was invented for machines: no brackets, no precedence, one left-to-right pass.

### The smart idea: plates on a counter

Think of plates on a kitchen counter.

- Numbers are plates: each new one goes on top (push)
- An **operator** is a cook who ==grabs the top two plates==, combines them, and puts one plate back
- At the end exactly one plate remains — the answer

**Trap 1:** the first pop is the **right** operand. ~"5","3","-"~ → ~b = 3, a = 5~ → ~5 - 3 = 2~.
**Trap 2:** Java's ~/~ truncates toward zero: ~-7 / 2~ is ~-3~, not −4.

### Dry run

| token | action | stack |
|---|---|---|
| 2 | push | 2 |
| 1 | push | 2, 1 |
| + | pop 1, 2 → 2+1 | 3 |
| 3 | push | 3, 3 |
| * | pop 3, 3 → 3×3 | ==9== |

Answer: **9**.

### Steps

1. For each token: if it is ~+ - * /~ → pop ~b~, then pop ~a~
2. Compute ~a op b~ and push the result
3. Otherwise parse it as an integer and push
4. Return the single value left on the stack

### Complexity

- **Time: O(n)** — one pass, constant work per token
- **Space: O(n)** — worst case: all numbers arrive before any operator

> INTERVIEW: "Where is this used for real?" — compilers and calculators: infix → postfix (Shunting-Yard), then evaluate exactly like this. The JVM runs bytecode on an **operand stack**.`,
        explanationHi: `### Ek line mein problem

Postfix notation evaluate karo — operator apne operands ke **baad** aata hai. ~["2","1","+","3","*"]~ matlab ~((2 + 1) × 3)~ → **9**.

### Boring wala tarika

Koi asli brute force nahi — haath se infix banane mein galti hoti rehti hai. Postfix machine ke liye bana hai: na brackets, na precedence, bas ek left-to-right pass.

### Smart idea: counter pe plates

Kitchen counter pe plates socho.

- Numbers plates hain: har nayi plate upar rakhi jaati hai (push)
- **Operator** ek cook hai jo ==top ki do plates uthata hai==, combine karta hai, ek plate wapas rakhta hai
- End mein exactly ek plate bachi — wahi answer

**Trap 1:** pehla pop **right** operand hota hai. ~"5","3","-"~ → ~b = 3, a = 5~ → ~5 - 3 = 2~.
**Trap 2:** Java ka ~/~ zero ki taraf truncate karta hai: ~-7 / 2~ hota hai ~-3~, −4 nahi.

### Dry run

| token | kaam | stack |
|---|---|---|
| 2 | push | 2 |
| 1 | push | 2, 1 |
| + | pop 1, 2 → 2+1 | 3 |
| 3 | push | 3, 3 |
| * | pop 3, 3 → 3×3 | ==9== |

Answer: **9**.

### Steps

1. Har token pe: ~+ - * /~ hai to ~b~ pop karo, phir ~a~ pop karo
2. ~a op b~ compute karke result push karo
3. Warna integer parse karke push karo
4. Stack pe jo akela value bache wahi return karo

### Complexity

- **Time: O(n)** — ek pass, har token pe constant kaam
- **Space: O(n)** — worst case: pehle saare numbers, koi operator nahi

> INTERVIEW: "Asli mein kahan use hota hai?" — compilers aur calculators: infix → postfix (Shunting-Yard), phir aise hi evaluate. JVM bytecode **operand stack** pe chalata hai.`,
        diagram: `tokens = ["2","1","+","3","*"]

 2    → [2]
 1    → [2,1]
 +    → pop 1,2 → 2+1=3 → [3]
 3    → [3,3]
 *    → pop 3,3 → 9 → [9]

answer 9`,
        memoryHook: `Numbers wait in line; an operator grabs the last two and replaces them with the result.`,
        hint: `When you pop twice for subtraction, which popped value is the LEFT operand?`,
        tags: 'dsa, stack',
        difficulty: 'MEDIUM',
        codeExample:
          'public int evalRPN(String[] tokens) {\n    Deque<Integer> stack = new ArrayDeque<>();\n    for (String t : tokens) {\n        switch (t) {\n            case "+" -> stack.push(stack.pop() + stack.pop());\n            case "*" -> stack.push(stack.pop() * stack.pop());\n            case "-" -> { int b = stack.pop(), a = stack.pop(); stack.push(a - b); }\n            case "/" -> { int b = stack.pop(), a = stack.pop(); stack.push(a / b); }\n            default  -> stack.push(Integer.parseInt(t));\n        }\n    }\n    return stack.pop();\n}',
      },
      {
        question: `Generate Parentheses (LC 22) — generate all valid combinations of n pairs of parentheses.`,
        answer: `**Backtracking** with two rules — build only valid prefixes:

- Add ~(~ while ~open < n~
- Add ~)~ while ~close < open~

Length hits ~2n~ → collect. ==The rules guarantee validity — no final check needed.== ~O(4^n / sqrt(n))~.`,
        answerHi: `**Backtracking**, do rules ke saath — sirf valid prefixes banao:

- ~open < n~ ho to ~(~ lagao
- ~close < open~ ho to ~)~ lagao

Length ~2n~ → collect. ==Rules hi validity guarantee karte hain — end mein check nahi.== ~O(4^n / sqrt(n))~.`,
        explanation: `### Problem in one line

List every valid combination of ~n~ bracket pairs. ~n = 2~ → ~["(())", "()()"]~.

### The boring way

- Generate all ~2^(2n)~ strings of ~(~ and ~)~, then filter the valid ones
- For n = 8 that is 65,536 strings, most of them junk

### The smart idea: browser tabs

Think of ~(~ as **opening a browser tab** and ~)~ as **closing** one.

- You may open a tab only while ~open < n~ (at most n tabs)
- You may close a tab only while ~close < open~ — ==you cannot close what is not open==
- Follow the two rules for 2n actions and the string is **guaranteed** valid

That is the magic: an invalid prefix is never even built, so there is nothing to check at the end. Backtracking (append → recurse → undo) explores both choices at every step.

### Dry run

~~~
path        open  close  next choices
""          0     0      "(" allowed, ")" not
"("         1     0      "(" allowed, ")" allowed
"(("        2     0      only ")" (open == n)
"(()"       2     1      only ")"
"(())"      2     2      length 4 → collect!

"()"        1     1      "(" allowed, ")" not (close == open)
"()("       2     1      only ")"
"()()"      2     2      length 4 → collect!
~~~

Every complete path is a valid string → ~["(())", "()()"]~.

### Steps

1. Recurse with ~(open, close)~ counts and a ~StringBuilder~
2. Length hits ~2n~ → add to results and return
3. ~open < n~ → append ~(~, recurse with ~open + 1~, then delete it (undo)
4. ~close < open~ → append ~)~, recurse with ~close + 1~, then delete it

### Complexity

- **Time: O(4^n / sqrt(n))** — the number of valid strings grows like the Catalan numbers
- **Space: O(n)** — recursion depth plus the ~StringBuilder~ being built

> INTERVIEW: "How many strings for a given n?" — the **n-th Catalan number**: 1, 2, 5, 14, 42, ... for n = 1, 2, 3, 4, 5.`,
        explanationHi: `### Ek line mein problem

~n~ bracket pairs ki har valid combination list karo. ~n = 2~ → ~["(())", "()()"]~.

### Boring wala tarika

- ~(~ aur ~)~ ke saare ~2^(2n)~ strings banao, phir valid wale filter karo
- n = 8 pe 65,536 strings, unme se zyada tar junk

### Smart idea: browser tabs

~(~ ko **browser tab kholna** aur ~)~ ko **tab band karna** socho.

- Tab tabhi kholo jab ~open < n~ (max n tabs)
- Tab tabhi band karo jab ~close < open~ — ==jo khula nahi hai use band nahi kar sakte==
- 2n actions in rules se karo aur string **pakka** valid hai

Yahi magic hai: invalid prefix banaya hi nahi jaata, to end mein check karne ki zaroorat nahi. Backtracking (append → recurse → undo) har step pe dono choices try karta hai.

### Dry run

~~~
path        open  close  aage kya allowed
""          0     0      "(" allowed, ")" nahi
"("         1     0      "(" allowed, ")" allowed
"(("        2     0      sirf ")" (open == n)
"(()"       2     1      sirf ")"
"(())"      2     2      length 4 → collect!

"()"        1     1      "(" allowed, ")" nahi (close == open)
"()("       2     1      sirf ")"
"()()"      2     2      length 4 → collect!
~~~

Har complete path valid string hai → ~["(())", "()()"]~.

### Steps

1. ~(open, close)~ counts aur ~StringBuilder~ ke saath recurse karo
2. Length ~2n~ tak pahunchi → results mein add karke return
3. ~open < n~ → ~(~ append karo, ~open + 1~ ke saath recurse, phir delete (undo)
4. ~close < open~ → ~)~ append karo, ~close + 1~ ke saath recurse, phir delete

### Complexity

- **Time: O(4^n / sqrt(n))** — valid strings ki count Catalan numbers ki tarah badhti hai
- **Space: O(n)** — recursion depth + ban raha ~StringBuilder~

> INTERVIEW: "n ke liye kitni strings hoti hain?" — **n-th Catalan number**: 1, 2, 5, 14, 42, ... n = 1, 2, 3, 4, 5 ke liye.`,
        diagram: `n = 2, decision tree:

""
└─ "("
   ├─ "((" → "(()" → "(())"  ✓
   └─ "()" → "()(" → "()()"  ✓

only valid prefixes are ever grown`,
        memoryHook: `Open while you can, close only what is already open. Never break the balance.`,
        hint: `What two conditions must hold BEFORE you may append each type of bracket?`,
        tags: 'dsa, stack, backtracking',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<String> generateParenthesis(int n) {\n    List<String> res = new ArrayList<>();\n    backtrack(res, new StringBuilder(), 0, 0, n);\n    return res;\n}\n\nprivate void backtrack(List<String> res, StringBuilder sb, int open, int close, int n) {\n    if (sb.length() == 2 * n) { res.add(sb.toString()); return; }\n    if (open < n)     { sb.append(\'(\'); backtrack(res, sb, open + 1, close, n); sb.deleteCharAt(sb.length() - 1); }\n    if (close < open) { sb.append(\')\'); backtrack(res, sb, open, close + 1, n); sb.deleteCharAt(sb.length() - 1); }\n}',
      },
      {
        question: `Daily Temperatures (LC 739) — for each day, how many days until a warmer temperature?`,
        answer: `**Monotonic decreasing stack** of indices.

- Today warmer than the top? Pop → ~res[popped] = i - popped~. Repeat
- Push today; leftovers never meet warmth → stay 0

==Each index pushed once, popped at most once → O(n).== Space O(n).`,
        answerHi: `**Monotonic decreasing stack** of indices.

- Aaj top se garam hai? Pop → ~res[popped] = i - popped~. Repeat karo
- Aaj push karo; jo bache unhe kabhi garmi nahi mili → 0 hi rehte hain

==Har index ek baar push, max ek baar pop → O(n).== Space O(n).`,
        explanation: `### Problem in one line

For each day, how many days until a **warmer** one? ~temps = [73,74,75,71,69,72,76,73]~ → ~[1,1,4,2,1,1,0,0]~.

### The boring way

- For each day, scan forward for the first warmer day — O(n^2)
- Fine for 10 days, painful for 100,000

### The smart idea: people waiting for someone taller

Picture a queue of **still-waiting days**. A day only stays in the queue while everyone stacked above it is **taller** (warmer).

- A new day arrives. Everyone in the queue **shorter** than the newcomer gets their answer instantly and leaves: ==answer = today − their day==
- Then the newcomer joins the queue
- Days left in the queue at the end never see anyone warmer → answer 0

This is a **monotonic stack** (temperatures decreasing) — the pattern behind every "next greater element" problem.

### Dry run

| i | temp | pops (answer set) | stack after |
|---|---|---|---|
| 0 | 73 | — | 0 |
| 1 | 74 | 73@0 → res[0]=1 | 1 |
| 2 | 75 | 74@1 → res[1]=1 | 2 |
| 3 | 71 | — | 2, 3 |
| 4 | 69 | — | 2, 3, 4 |
| 5 | 72 | 69@4 → res[4]=1; 71@3 → res[3]=2 | 2, 5 |
| 6 | 76 | 72@5 → res[5]=1; 75@2 → res[2]=4 | 6 |
| 7 | 73 | — | 6, 7 |

Leftovers 6 and 7 keep the default 0. Final: ~[1,1,4,2,1,1,0,0]~.

### Steps

1. Keep a stack of **indices** whose temperatures are decreasing
2. For each day ~i~: while the top is **colder** than today → pop and set ~res[top] = i - top~
3. Push ~i~
4. Unpopped indices keep the default 0

### Complexity

- **Time: O(n)** — each index pushed once, popped at most once
- **Space: O(n)** — worst case strictly falling temperatures (a long cold spell)

> INTERVIEW: "Same pattern elsewhere?" — Next Greater Element I/II, Stock Span, Largest Rectangle in Histogram. One skeleton, many problems.`,
        explanationHi: `### Ek line mein problem

Har din ke liye: kitne din baad **garmi** aayegi? ~temps = [73,74,75,71,69,72,76,73]~ → ~[1,1,4,2,1,1,0,0]~.

### Boring wala tarika

- Har din ke liye aage scan karo pehla warmer dhundhne — O(n^2)
- 10 din pe theek, 100,000 pe dard

### Smart idea: lambon ka intezaar karne wali queue

**Abhi bhi wait kar rahe dino** ki queue socho. Ek din queue mein tabhi rehta hai jab uske upar wale sab usse **lame** (warmer) hon.

- Naya din aaya. Queue mein jo **chhote** hain, unka answer turant mil gaya — ==answer = aaj − unka din==
- Phir naya din queue mein ghus jaata hai
- End mein queue mein bache dino ko kabhi koi garam din nahi mila → answer 0

Yeh **monotonic stack** hai (temperatures decreasing) — har "next greater element" problem ka pattern.

### Dry run

| i | temp | pops (answer set) | stack baad mein |
|---|---|---|---|
| 0 | 73 | — | 0 |
| 1 | 74 | 73@0 → res[0]=1 | 1 |
| 2 | 75 | 74@1 → res[1]=1 | 2 |
| 3 | 71 | — | 2, 3 |
| 4 | 69 | — | 2, 3, 4 |
| 5 | 72 | 69@4 → res[4]=1; 71@3 → res[3]=2 | 2, 5 |
| 6 | 76 | 72@5 → res[5]=1; 75@2 → res[2]=4 | 6 |
| 7 | 73 | — | 6, 7 |

Bache hue 6 aur 7 ka default 0 hi rehta. Final: ~[1,1,4,2,1,1,0,0]~.

### Steps

1. **Indices** ka stack rakho jinki temperatures decreasing hon
2. Har din ~i~ pe: jab tak top aaj se **thanda** hai → pop karke ~res[top] = i - top~
3. ~i~ push karo
4. Jo pop nahi hue unka res default 0

### Complexity

- **Time: O(n)** — har index ek baar push, max ek baar pop
- **Space: O(n)** — worst case lagatar girti temperatures (lambi thand)

> INTERVIEW: "Yeh pattern aur kahan?" — Next Greater Element I/II, Stock Span, Largest Rectangle in Histogram. Ek skeleton, kai problems.`,
        diagram: `temps = [73,74,75,71,69,72,76,73]

day 0 (73): stack empty → push [0]
day 1 (74): 74>73 → pop 0 (answer 1-0=1) → push [1]
day 2 (75): 75>74 → pop 1 (answer 1) → push [2]
day 3 (71): colder → push [2,3]
day 4 (69): colder → push [2,3,4]
day 5 (72): >69 → pop 4 (1), >71 → pop 3 (2) → push [2,5]
day 6 (76): pops 5, 2 → answers 1, 4 → push [6]
final: [1,1,4,2,1,1,0,0]`,
        memoryHook: `The stack holds still-waiting days; one warm day resolves everyone colder, instantly.`,
        hint: `When a warmer day arrives, which previous days get their answer immediately?`,
        tags: 'dsa, stack, monotonic-stack, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int[] dailyTemperatures(int[] temperatures) {\n    int[] res = new int[temperatures.length];\n    Deque<Integer> stack = new ArrayDeque<>(); // indices, temp decreasing\n    for (int i = 0; i < temperatures.length; i++) {\n        while (!stack.isEmpty() && temperatures[i] > temperatures[stack.peek()]) {\n            int prev = stack.pop();\n            res[prev] = i - prev;\n        }\n        stack.push(i);\n    }\n    return res; // leftovers stay 0\n}',
      },
      {
        question: `Car Fleet (LC 853) — cars at positions with speeds, same direction, no passing: how many fleets arrive at target?`,
        answer: `Sort cars by position **descending** (nearest target first); compute ~time = (target - pos) / speed~.

- Walk outward from the target
- ~time > curFleetTime~ → cannot catch the fleet ahead → ==new fleet==
- ~time ≤ curFleetTime~ → merges into that fleet

O(n log n) for the sort, O(n) space.`,
        answerHi: `Cars ko position **descending** mein sort karo (target ke paas wala pehle); ~time = (target - pos) / speed~ nikalo.

- Target se bahar ki taraf chalo
- ~time > curFleetTime~ → aage wali fleet nahi pakad sakta → ==nayi fleet==
- ~time ≤ curFleetTime~ → us fleet mein merge

Sort ki wajah se O(n log n), space O(n).`,
        explanation: `### Problem in one line

Cars drive toward ~target~, same direction, **no passing** — a faster car clamps to the car ahead. Count the groups ("fleets") that arrive. ~target = 10~, ~pos = [0,3,5,8]~, ~speed = [1,3,1,3]~ → **3 fleets**.

### The boring way

- Simulate second by second until every car finishes
- Fiddly, and the numbers can get huge. Simulation interviews badly

### The smart idea: watch from the finish line

Stand at the target and look backward. The **nearest** car becomes the first "leader".

- Each car's fate depends only on the fleet **ahead** of it (closer to the target)
- Compute arrival time ~t = (target - pos) / speed~ for every car
- Walk outward from the target: if a car's time is **≤** the leader's time, ==it catches that fleet and merges== (a fleet arrives at its slowest member's time)
- If its time is **greater**, it can never catch up → it becomes a new leader

A stack is optional here — one running ~curFleetTime~ variable is enough.

### Dry run

| car (pos, speed) | time to target | verdict | fleets |
|---|---|---|---|
| (8, 3) | 0.67 | first car → leader | 1 |
| (5, 1) | 5.00 | 5 > 0.67 → cannot catch → **new fleet** | 2 |
| (3, 3) | 2.33 | 2.33 ≤ 5 → merges into fleet 2 | 2 |
| (0, 1) | 10.00 | 10 > 5 → **new fleet** | ==3== |

### Steps

1. Pair ~position[i]~ with ~speed[i]~, sort by position **descending**
2. Track ~curFleetTime = 0~ and ~fleets = 0~
3. For each car: ~time = (target - pos) / speed~ as a ~double~
4. ~time > curFleetTime~ → ~fleets++~ and ~curFleetTime = time~; otherwise it merges

### Complexity

- **Time: O(n log n)** — the sort dominates; the walk itself is O(n)
- **Space: O(n)** — the paired array built for sorting

> INTERVIEW: "Overflow or precision worries?" — the ~b[0] - a[0]~ comparator is safe for typical constraints; for exactness, compare times via cross-multiplication with ~long~.`,
        explanationHi: `### Ek line mein problem

Cars ~target~ ki taraf bhaag rahe hain, same direction, **overtake nahi** — tez car aage wali se takra ke uske saath chipak jaati hai. Groups ("fleets") gino. ~target = 10~, ~pos = [0,3,5,8]~, ~speed = [1,3,1,3]~ → **3 fleets**.

### Boring wala tarika

- Second-by-second simulate karo jab tak saari cars finish na ho jaayein
- Tedha hai, aur numbers bahut bade ho sakte hain. Interview mein simulation bhaari padti hai

### Smart idea: finish line se dekho

Target pe khade hoke peeche dekho. **Sabse paas** wali car pehla "leader" ban jaati hai.

- Har car ki kismat sirf usse **aage** (target ke paas) wali fleet pe depend karti hai
- Har car ka arrival time nikalo ~t = (target - pos) / speed~
- Target se bahar ki taraf chalo: car ka time leader ke time se **≤** hai to ==woh fleet ko pakad legi, merge== (fleet apne sabse slow member ke time pe pahunchti hai)
- Time **zyada** hai to kabhi pakad nahi payegi → naya leader

Yahan stack optional hai — ek ~curFleetTime~ variable kaafi hai.

### Dry run

| car (pos, speed) | target tak time | verdict | fleets |
|---|---|---|---|
| (8, 3) | 0.67 | pehli car → leader | 1 |
| (5, 1) | 5.00 | 5 > 0.67 → pakad nahi sakta → **nayi fleet** | 2 |
| (3, 3) | 2.33 | 2.33 ≤ 5 → fleet 2 se merge | 2 |
| (0, 1) | 10.00 | 10 > 5 → **nayi fleet** | ==3== |

### Steps

1. ~position[i]~ ke saath ~speed[i]~ pair karo, position **descending** mein sort karo
2. ~curFleetTime = 0~ aur ~fleets = 0~ track karo
3. Har car ka: ~time = (target - pos) / speed~ ~double~ mein nikalo
4. ~time > curFleetTime~ → ~fleets++~ aur ~curFleetTime = time~; warna merge

### Complexity

- **Time: O(n log n)** — sort dominate karta hai; walk to bas O(n)
- **Space: O(n)** — sorting ke liye paired array

> INTERVIEW: "Overflow ya precision ka kya?" — ~b[0] - a[0]~ comparator normal constraints pe safe hai; exact chahiye to ~long~ ke saath cross-multiplication karke times compare karo.`,
        diagram: `target=10, cars: pos [0,3,5,8] speed [1,3,1,3]

times: (10-0)/1=10    (10-3)/3=2.33
       (10-5)/1=5     (10-8)/3=0.67

sorted by pos desc: 8(0.67) 5(5) 3(2.33) 0(10)

fleet1: pos8 t=0.67
pos5 t=5 > 0.67 → NEW fleet (fleet2)
pos3 t=2.33 ≤ 5 → joins fleet2
pos0 t=10 > 5 → NEW fleet (fleet3)

answer 3`,
        memoryHook: `Watch from the target: a car slower than the fleet ahead starts a new fleet; everyone else merges.`,
        hint: `If the car AHEAD of you reaches the target later than you do, what happens when you catch up?`,
        tags: 'dsa, stack, sorting',
        difficulty: 'MEDIUM',
        codeExample:
          'public int carFleet(int target, int[] position, int[] speed) {\n    int n = position.length;\n    int[][] cars = new int[n][2];\n    for (int i = 0; i < n; i++) cars[i] = new int[]{position[i], speed[i]};\n    Arrays.sort(cars, (a, b) -> b[0] - a[0]); // nearest target first\n\n    int fleets = 0;\n    double curFleetTime = 0;\n    for (int[] car : cars) {\n        double time = (double) (target - car[0]) / car[1];\n        if (time > curFleetTime) { // cannot catch the fleet ahead → new fleet\n            fleets++;\n            curFleetTime = time;\n        }\n    }\n    return fleets;\n}',
      },
      {
        question: `Largest Rectangle in Histogram (LC 84) — biggest rectangle under the histogram.`,
        answer: `**Increasing stack of indices.** A shorter bar pops taller ones:

- Popped bar's area = ~height × (i − newTop − 1)~ — ==it was the shortest bar in that stretch==
- Push the new index; append a sentinel height 0 to flush the stack at the end

O(n) time — each bar pushed and popped once. O(n) space.`,
        answerHi: `**Increasing stack of indices.** Chhoti bar aayi to lambi bars pop hoti hain:

- Popped bar ka area = ~height × (i − newTop − 1)~ — ==woh us stretch ki sabse chhoti bar thi==
- Naya index push karo; end mein stack flush karne ke liye sentinel height 0 lagao

O(n) — har bar ek baar push, ek baar pop. O(n) space.`,
        explanation: `### Problem in one line

Find the biggest rectangle that fits **under** the histogram bars. ~heights = [2,1,5,6,2,3]~ → **10** (bars 5 and 6, height 5, width 2).

### The boring way

- For every pair of borders, find the minimum bar between them — O(n^2)
- Or for each bar, scan left and right for the first shorter bar — also O(n^2)

### The smart idea: every bar dreams of being the shortest

Each bar wants to know: ==how far can I spread left and right while remaining the shortest bar in the stretch?== That stretch × my height = my best rectangle.

- Keep a stack of bars in **increasing height** — all still waiting for their right border
- A **shorter** bar arrives → every taller bar on the stack has just found its right border. Pop them, compute their areas, let them retire
- A bar popped at index ~i~ has right border ~i~ and left border = the new stack top (first shorter bar to its left)
- Append a **sentinel** bar of height 0 at the end — it is shorter than everything, so it retires every remaining bar. No special end-of-array code needed

### Dry run

| i | h | pops → area | best |
|---|---|---|---|
| 0 | 2 | — | 0 |
| 1 | 1 | 2@0 → 2×1 = 2 | 2 |
| 2 | 5 | — | 2 |
| 3 | 6 | — | 2 |
| 4 | 2 | 6@3 → 6×1 = 6; 5@2 → 5×2 = **10** | 10 |
| 5 | 3 | — | 10 |
| 6 | 0 (sentinel) | 3@5 → 3; 2@4 → 8; 1@1 → 6 | ==10== |

Answer **10**: bars at index 2 and 3, height 5, width 2.

### Steps

1. Loop ~i~ from 0 to ~n~ inclusive; the height ~h~ is 0 at ~i = n~, else ~heights[i]~
2. While the top bar is **taller** than ~h~ → pop it
3. Area = ~heights[popped] × (i − stackTop − 1)~ (use −1 if the stack is empty)
4. Update ~best~; push ~i~

### Complexity

- **Time: O(n)** — every index is pushed once and popped at most once
- **Space: O(n)** — worst case strictly increasing heights

> INTERVIEW: "Where does this show up again?" — Maximal Rectangle (LC 85): run this algorithm on every row of a binary matrix, treating columns of 1s as bar heights.`,
        explanationHi: `### Ek line mein problem

Histogram ke bars ke **neeche** fit hone wala sabse bada rectangle nikalo. ~heights = [2,1,5,6,2,3]~ → **10** (5 aur 6 wali bars, height 5, width 2).

### Boring wala tarika

- Har border-pair ke liye beech ki minimum bar dhundo — O(n^2)
- Ya har bar ke liye left/right pehli chhoti bar scan karo — woh bhi O(n^2)

### Smart idea: har bar sapna dekhti hai — "main sabse chhoti hoon!"

Har bar jaanna chahti hai: ==main kitna door left-right phail sakti hoon jab tak stretch ki sabse chhoti bar main hi rahun?== Woh stretch × meri height = mera best rectangle.

- **Increasing height** wale bars ka stack rakho — sab apna right border wait kar rahe hain
- **Chhoti** bar aayi → stack ke upar wali lambi bars ko unka right border mil gaya. Pop karo, area compute karo, retire kar do
- Index ~i~ pe pop hui bar ka right border ~i~ hai aur left border = naya stack top (uske left ki pehli chhoti bar)
- End mein **sentinel** bar of height 0 lagao — woh sabse chhoti hai, to bachi hui saari bars retire ho jaati hain. End-of-array ka special code nahi chahiye

### Dry run

| i | h | pops → area | best |
|---|---|---|---|
| 0 | 2 | — | 0 |
| 1 | 1 | 2@0 → 2×1 = 2 | 2 |
| 2 | 5 | — | 2 |
| 3 | 6 | — | 2 |
| 4 | 2 | 6@3 → 6×1 = 6; 5@2 → 5×2 = **10** | 10 |
| 5 | 3 | — | 10 |
| 6 | 0 (sentinel) | 3@5 → 3; 2@4 → 8; 1@1 → 6 | ==10== |

Answer **10**: index 2 aur 3 wali bars, height 5, width 2.

### Steps

1. ~i~ ko 0 se ~n~ tak chalao (n included); ~i = n~ pe height 0, warna ~heights[i]~
2. Jab tak top bar ~h~ se **lambi** hai → pop karo
3. Area = ~heights[popped] × (i − stackTop − 1)~ (stack khaali hai to −1 lo)
4. ~best~ update karo; ~i~ push karo

### Complexity

- **Time: O(n)** — har index ek baar push, max ek baar pop
- **Space: O(n)** — worst case lagatar badhti heights

> INTERVIEW: "Yeh aur kahan dikhta hai?" — Maximal Rectangle (LC 85): binary matrix ki har row pe yeh algorithm chalao, 1s ke columns ko bar heights maan ke.`,
        diagram: `heights = [2,1,5,6,2,3] + sentinel 0

      █
    █ █
    █ █   █
█   █ █ █ █
█ █ █ █ █ █
2 1 5 6 2 3

pop 6 → 6x1=6 ; pop 5 → 5x2=10 ← answer
sentinel pops: 3→3, 2→8, 1→6 → max = 10`,
        memoryHook: `Every bar dreams of being the shortest — the stack finds its kingdom (left border, right border).`,
        hint: `When a shorter bar pops bar X, that shorter bar is X's right border. What is the left border?`,
        tags: 'dsa, stack, monotonic-stack, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'public int largestRectangleArea(int[] heights) {\n    Deque<Integer> stack = new ArrayDeque<>();\n    int best = 0, n = heights.length;\n    for (int i = 0; i <= n; i++) {\n        int h = (i == n) ? 0 : heights[i];         // sentinel flush\n        while (!stack.isEmpty() && heights[stack.peek()] > h) {\n            int height = heights[stack.pop()];\n            int left = stack.isEmpty() ? -1 : stack.peek();\n            best = Math.max(best, height * (i - left - 1));\n        }\n        stack.push(i);\n    }\n    return best;\n}',
      },
    ],
  },
]
