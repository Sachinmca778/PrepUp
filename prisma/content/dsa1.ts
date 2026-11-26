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
        question: `Contains Duplicate (LC 217) — return true if any value appears twice in the array.`,
        answer: `Scan once with a **HashSet** — your "have I seen this?" box.

- Number already in the set? → ==duplicate, return true==
- Not there? → add it, keep going

One pass. **O(n) time, O(n) space.** Sort-and-check-neighbours is O(n log n) — slower.`,
        answerHi: `Ek hi pass, ek **HashSet** — "kya yeh dekha hua hai?" wala box.

- Number pehle se set mein? → ==duplicate mila, return true==
- Nahi? → set mein daalo, aage badho

Ek pass. **O(n) time, O(n) space.** Sorting wala tarika O(n log n) — dheere.`,
        explanation: `### Problem in one line

Given ~nums = [1, 2, 3, 1]~, tell if **any value appears twice**. Here ~1~ shows up
twice, so return ~true~.

### The boring way

- Compare **every pair** with two nested loops — O(n^2)
- Or sort and check neighbours — O(n log n)
- Both work, but both are slower than needed

### The smart idea: the WhatsApp group check

Think of a **WhatsApp group**. The same number cannot be added twice — the app instantly
knows "already a member". That instant check is a **HashSet**.

- A set stores only unique values
- ==add() returns false exactly when the value was already inside==
- One O(1) add call answers "new or repeat?" for every element

### Dry run

| n | seen.add(n) | set after | verdict |
|---|---|---|---|
| 1 | true (new) | {1} | keep going |
| 2 | true (new) | {1, 2} | keep going |
| 3 | true (new) | {1, 2, 3} | keep going |
| 1 | ==false!== | {1, 2, 3} | return true |

### Steps

1. Create an empty HashSet ~seen~
2. For each ~n~ in ~nums~, call ~seen.add(n)~
3. ~add~ returned false? → ~n~ was already there → return ~true~
4. Loop finishes with no incident → return ~false~

### Complexity

- **Time: O(n)** — one pass, each set operation is O(1) on average
- **Space: O(n)** — worst case the set holds every number

> INTERVIEW: "Can you do it in O(1) space?" — yes: sort in place and compare
> neighbours, but that costs O(n log n) time and changes the input array.`,
        explanationHi: `### Ek line mein problem

~nums = [1, 2, 3, 1]~ — koi bhi value **do baar** aayi ya nahi, yeh batana hai. Yahan
~1~ do baar aaya, matlab answer ~true~.

### Boring wala tarika

- Do nested loops se **har pair** compare karo — O(n^2)
- Ya sort karke neighbours check karo — O(n log n)
- Dono chalenge, par dono slow hain

### Smart idea: WhatsApp group wali check

**WhatsApp group** ki tarah socho. Ek hi number do baar group mein add nahi ho sakta —
app turant bol deta hai "already a member". Woh instant check hi **HashSet** hai.

- Set mein sirf unique values rehti hain
- ==add() false return karta hai exactly jab value pehle se andar ho==
- Ek O(1) wala add() call har element ke liye "naya ya repeat?" bata deta hai

### Dry run

| n | seen.add(n) | set after | verdict |
|---|---|---|---|
| 1 | true (naya) | {1} | aage badho |
| 2 | true (naya) | {1, 2} | aage badho |
| 3 | true (naya) | {1, 2, 3} | aage badho |
| 1 | ==false!== | {1, 2, 3} | return true |

### Steps

1. Khali HashSet ~seen~ banao
2. Har ~n~ ke liye ~seen.add(n)~ call karo
3. ~add~ ne false diya? → ~n~ pehle se tha → return ~true~
4. Loop bina kisi incident ke khatam → return ~false~

### Complexity

- **Time: O(n)** — ek pass, set operations average O(1)
- **Space: O(n)** — worst case set mein saare numbers

> INTERVIEW: "O(1) space mein kar sakte ho?" — haan: in-place sort karke neighbours
> compare karo, par time O(n log n) lagta hai aur input array change ho jata hai.`,
        diagram: `nums = [1, 2, 3, 1]

n=1 → add 1    set {1}
n=2 → add 2    set {1, 2}
n=3 → add 3    set {1, 2, 3}
n=1 → add fails — ALREADY INSIDE → true!

set lookup = O(1) average → total O(n)`,
        memoryHook: `HashSet = the "dekh liya?" gate. add() returning false = duplicate caught at the gate.`,
        hint: `Which data structure answers "is X already seen" in O(1)?`,
        tags: 'dsa, arrays, hashing, frequently-asked',
        difficulty: 'EASY',
        codeExample: 'public boolean containsDuplicate(int[] nums) {\n    Set<Integer> seen = new HashSet<>();\n    for (int n : nums) {\n        if (!seen.add(n)) return true; // add() returns false if already present\n    }\n    return false;\n}',
      },
      {
        question: `Valid Anagram (LC 242) — is string t a rearrangement of string s?`,
        answer: `Anagrams have **identical letter counts**. So count:

- +1 for every char of ~s~, -1 for every char of ~t~ (26-slot array)
- Lengths differ, or any counter not 0? → false

**O(n) time, O(1) space.** Sorting both strings also works — O(n log n).`,
        answerHi: `Anagram = **same letters, same count**, bas order alag. To count karo:

- ~s~ ke har char pe +1, ~t~ ke har char pe -1 (26 ka array)
- Length alag ya koi counter non-zero? → false

**O(n) time, O(1) space.** Sorting se bhi ho jata hai — O(n log n).`,
        explanation: `### Problem in one line

Is ~t~ just ~s~ shuffled? For ~s = "listen"~ and ~t = "silent"~ — same letters, same
counts — the answer is ~true~.

### The boring way

- Sort both strings and compare — O(n log n)
- Simple to explain, but sorting is overkill for a counting job

### The smart idea: count, don't arrange

Think of **two school bags** packed with exactly the same books, just in a different
order. To verify, you don't arrange them — you just **count each type of book**.

- Use one ~int[26]~ — one slot per letter a-z
- ==Every char of s adds +1, every char of t subtracts -1==
- Anagram ⇔ all 26 counters end at exactly 0

### Dry run

| i | s char (+) | t char (-) | counts after |
|---|---|---|---|
| 0 | l | s | l:+1, s:-1 |
| 1 | i | i | i:+1, i:-1 → 0 |
| 2 | s | l | s:0, l:0 |
| 3 | t | e | t:+1, e:-1 |
| 4 | e | n | e:0, n:-1 |
| 5 | n | t | n:0, t:0 |

Final sweep: every slot is 0 → ==anagram, return true==.

### Steps

1. If lengths differ → return ~false~ immediately
2. Create ~int[26] count~
3. For each position ~i~: ~count[s[i]]++~ and ~count[t[i]]--~
4. If any slot is non-zero → ~false~; else ~true~

### Complexity

- **Time: O(n)** — one combined pass over both strings
- **Space: O(1)** — the array is always 26 slots, whatever n is

> INTERVIEW: "What if characters are Unicode, not a-z?" — swap the array for a
> HashMap<Character, Integer>; the pattern stays exactly the same.`,
        explanationHi: `### Ek line mein problem

Kya ~t~ bas ~s~ ko shuffle karke banaya gaya hai? ~s = "listen"~, ~t = "silent"~ —
same letters, same count — answer ~true~.

### Boring wala tarika

- Dono strings sort karke compare karo — O(n log n)
- Samjhana easy hai, par counting ke kaam ke liye sorting overkill hai

### Smart idea: ginti karo, arrange nahi

**Do school bags** ki tarah socho — same books, bas order alag. Check karne ke liye
books arrange karne ki zaroorat nahi, bas **har book ki ginti** karo.

- Ek ~int[26]~ lo — har letter a-z ke liye ek slot
- ==s ka har char +1 karta hai, t ka har char -1==
- Anagram hai ⇔ saare 26 counters exactly 0 pe khatam

### Dry run

| i | s ka char (+) | t ka char (-) | counts after |
|---|---|---|---|
| 0 | l | s | l:+1, s:-1 |
| 1 | i | i | i:+1, i:-1 → 0 |
| 2 | s | l | s:0, l:0 |
| 3 | t | e | t:+1, e:-1 |
| 4 | e | n | e:0, n:-1 |
| 5 | n | t | n:0, t:0 |

Final check: har slot 0 → ==anagram, return true==.

### Steps

1. Length alag hai? → turant ~false~
2. ~int[26] count~ banao
3. Har position ~i~ pe: ~count[s[i]]++~ aur ~count[t[i]]--~
4. Koi slot non-zero? → ~false~, warna ~true~

### Complexity

- **Time: O(n)** — dono strings pe ek hi combined pass
- **Space: O(1)** — array hamesha 26 slots ka, n kuch bhi ho

> INTERVIEW: "Agar characters a-z nahi, Unicode hain?" — array ki jagah
> HashMap<Character, Integer> le lo, pattern bilkul wahi rahega.`,
        diagram: `s = "listen"  t = "silent"

letter:    e   i   l   n   s   t
s gives:  +1  +1  +1  +1  +1  +1
t gives:  -1  -1  -1  -1  -1  -1
total:     0   0   0   0   0   0  → anagram!`,
        memoryHook: `Anagram = same letter inventory. Count up with s, down with t, every counter must hit zero.`,
        hint: `If every letter count matches exactly, what must the total counts look like after subtracting?`,
        tags: 'dsa, arrays, hashing',
        difficulty: 'EASY',
        codeExample: 'public boolean isAnagram(String s, String t) {\n    if (s.length() != t.length()) return false;\n    int[] count = new int[26];\n    for (int i = 0; i < s.length(); i++) {\n        count[s.charAt(i) - \'a\']++;\n        count[t.charAt(i) - \'a\']--;\n    }\n    for (int c : count) if (c != 0) return false;\n    return true;\n}',
      },
      {
        question: `Two Sum (LC 1) — return indices of the two numbers that add up to target.`,
        answer: `Keep a **HashMap** of numbers seen so far: ~value → index~.
For each number ~x~, ask the map: "is ~target - x~ already inside?"

- **Yes** → return ~[index of partner, current index]~
- **No** → store ~x~ with its index, keep going

==One pass, O(n) time, O(n) space.==`,
        answerHi: `Ek **HashMap** rakho — ~number → index~. Har number ~x~ ke liye map se poocho:
"kya ~target - x~ pehle se map mein hai?"

- **Haan** → dono indices return kar do
- **Nahi** → ~x~ ko index ke saath map mein daalo, aage badho

==Ek hi pass, O(n) time, O(n) space.==`,
        explanation: `### Problem in one line

Given ~nums = [2, 7, 11, 15]~ and ~target = 9~, find the **positions** of two numbers
that add up to the target. Here ~2 + 7 = 9~, so the answer is ~[0, 1]~.

### The boring way

- Try **every pair** with two nested loops — O(n^2)
- For 100,000 numbers that is about 5 billion checks
- Works, but the interviewer will politely ask for better

### The smart idea: "where is my partner?"

Think of **sock matching**. You hold one sock (~2~) and need its partner (~7~, because
~2 + 7 = 9~). Instead of digging through the whole drawer every time, keep a **box**
(the HashMap) of socks you have already seen. One glance in the box and you know.

- Store what you have SEEN: ~value → index~
- Ask for what you NEED: ==need = target - current number==

### Dry run

| i | num | partner needed | partner in map? | action |
|---|---|---|---|---|
| 0 | 2 | 9 - 2 = **7** | no | store 2 → 0 |
| 1 | 7 | 9 - 7 = **2** | ==yes! (index 0)== | return [0, 1] |

Done after 2 steps. We never even looked at 11 and 15.

### Steps

1. Create an empty HashMap ~value → index~
2. For each ~x~ at index ~i~, compute ~need = target - x~
3. If ~need~ is in the map → return ~[map.get(need), i]~
4. Otherwise store ~x → i~ and continue

### Complexity

- **Time: O(n)** — one pass, each map operation is O(1) on average
- **Space: O(n)** — in the worst case the map holds every number

> INTERVIEW: "What if the array is sorted?" — then skip the map and use **two
> pointers** (left/right sum check), O(1) extra space. That is exactly Two Sum II
> (LC 167).`,
        explanationHi: `### Ek line mein problem

~nums = [2, 7, 11, 15]~, ~target = 9~. Aise **do numbers ke positions** dhundo jinke
jod (sum) 9 bane. Yahan ~2 + 7 = 9~, matlab answer ~[0, 1]~.

### Boring wala tarika

- Do loops chala ke **har pair** check karo — O(n^2)
- 100,000 numbers pe about 5 billion checks — interviewer politely better maangega

### Smart idea: "mera partner kahan hai?"

**Sock matching** ki tarah socho. Haath mein ek sock hai (~2~) aur partner chahiye
(~7~, kyunki ~2 + 7 = 9~). Poori drawer mein haath daalte raho mat — ek **box**
(HashMap) rakho jisme ab tak dekhe hue socks pade hain. Ek nazar, pata chal gaya.

- Jo SEEN hai woh store karo: ~value → index~
- Jo NEED hai woh poocho: ==need = target - current number==

### Dry run

| i | num | partner chahiye | map mein hai? | kaam |
|---|---|---|---|---|
| 0 | 2 | 9 - 2 = **7** | nahi | 2 → 0 store |
| 1 | 7 | 9 - 7 = **2** | ==haan! (index 0)== | return [0, 1] |

2 steps mein done. 11 aur 15 ko dekha tak nahi.

### Steps

1. Khali HashMap banao ~value → index~
2. Har ~x~ (index ~i~) ke liye ~need = target - x~ nikalo
3. ~need~ map mein hai? → return ~[map.get(need), i]~
4. Nahi? → ~x → i~ store karo, aage badho

### Complexity

- **Time: O(n)** — ek hi pass, map operations average O(1)
- **Space: O(n)** — worst case map mein sab numbers

> INTERVIEW: "Agar array sorted hota to?" — map ki zaroorat nahi, **two pointers**
> use karo (left/right sum check), O(1) space. Wahi Two Sum II (LC 167) hai.`,
        diagram: `nums = [2, 7, 11, 15], target = 9

x=2 → need 9-2=7 → not in map → store {2:0}
x=7 → need 9-7=2 → in map! → return [0, 1]

   map: { 2:0 }  ← answers "need 2?" instantly`,
        memoryHook: `Need = target - me. The map remembers what I SAW, so it can answer what I NEED.`,
        hint: `While scanning, what ONE number would complete the pair for the current element?`,
        tags: 'dsa, arrays, hashing, frequently-asked',
        difficulty: 'EASY',
        codeExample: 'public int[] twoSum(int[] nums, int target) {\n    Map<Integer, Integer> idx = new HashMap<>(); // value -> index\n    for (int i = 0; i < nums.length; i++) {\n        int need = target - nums[i];\n        if (idx.containsKey(need)) return new int[]{idx.get(need), i};\n        idx.put(nums[i], i);\n    }\n    return new int[]{};\n}',
      },
      {
        question: `Group Anagrams (LC 49) — group all strings that are anagrams of each other.`,
        answer: `Give every word the same **ID card**: its letters, sorted.

- ~eat~, ~tea~, ~ate~ → sorted → ~"aet"~ → same ID
- HashMap ~ID → list of words~; one pass; return ~map.values()~

**O(n · k log k)** (k = word length). ==Count-signature key: O(n · k).==`,
        answerHi: `Har word ko ek hi **ID card** do: uske letters, sorted.

- ~eat~, ~tea~, ~ate~ → sort → ~"aet"~ → same ID
- HashMap ~ID → words ki list~; ek pass; ~map.values()~ return

**O(n · k log k)** (k = word length). ==Count-signature key: O(n · k).==`,
        explanation: `### Problem in one line

~["eat","tea","tan","ate","nat","bat"]~ — put anagrams in the same group:
~[["eat","tea","ate"],["tan","nat"],["bat"]]~.

### The boring way

- Compare every pair of words letter by letter — O(n^2) comparisons
- Or sort each word and compare it with every other sorted word
- Most of that work is pointless — most words share no group

### The smart idea: one ID card per group

Think of a **cloakroom with trays**. Every bag gets a tag, and bags with the same tag
go into the same tray. Here the tag is the **sorted word**.

- ~eat~, ~tea~, ~ate~ all become ~"aet"~ after sorting
- ==The sorted string is the whole group's common key (a "canonical" key)==
- HashMap: ~key → list of original words~ — each word joins its tray

### Dry run

| word | sorted → key | map after |
|---|---|---|
| eat | aet | aet → [eat] |
| tea | aet | aet → [eat, tea] |
| tan | ant | ant → [tan] |
| ate | aet | aet → [eat, tea, ate] |
| nat | ant | ant → [tan, nat] |
| bat | abt | abt → [bat] |

Return the three trays: ~[["eat","tea","ate"],["tan","nat"],["bat"]]~.

### Steps

1. Create ~Map<String, List<String>>~
2. For each word: sort its chars — that string is the ~key~
3. ~computeIfAbsent(key, ...)~ then add the ORIGINAL word
4. Return ~new ArrayList<>(map.values())~

### Complexity

- **Time: O(n · k log k)** — n words; sorting each word (length k) dominates
- **Space: O(n · k)** — every word is stored once in the map

> INTERVIEW: "Can you avoid the sort?" — build a 26-length count array per word and
> use ~Arrays.toString(count)~ as the key: O(n · k) total.`,
        explanationHi: `### Ek line mein problem

~["eat","tea","tan","ate","nat","bat"]~ — anagrams ko same group mein daalo:
~[["eat","tea","ate"],["tan","nat"],["bat"]]~.

### Boring wala tarika

- Har word-pair ko letter-by-letter compare karo — O(n^2) comparisons
- Ya har word sort karke har doosre sorted word se compare karo
- Zyada tar comparisons faltu hain — sab words apna group nahi share karte

### Smart idea: har group ka ek ID card

**Cloakroom wale trays** ki tarah socho. Har bag ka ek tag hai — same tag wale bags
same tray mein jaate hain. Yahan tag = **sorted word**.

- ~eat~, ~tea~, ~ate~ — teeno sort karne pe ~"aet"~ ban jaate hain
- ==Sorted string poori group ka common key hai==
- HashMap: ~key → original words ki list~ — har word apni tray mein

### Dry run

| word | sorted → key | map after |
|---|---|---|
| eat | aet | aet → [eat] |
| tea | aet | aet → [eat, tea] |
| tan | ant | ant → [tan] |
| ate | aet | aet → [eat, tea, ate] |
| nat | ant | ant → [tan, nat] |
| bat | abt | abt → [bat] |

Teeno trays return: ~[["eat","tea","ate"],["tan","nat"],["bat"]]~.

### Steps

1. ~Map<String, List<String>>~ banao
2. Har word ke chars sort karo — wahi string ~key~ hai
3. ~computeIfAbsent(key, ...)~ se list lo, ORIGINAL word add karo
4. ~new ArrayList<>(map.values())~ return karo

### Complexity

- **Time: O(n · k log k)** — n words; har word (length k) sort karna dominant hai
- **Space: O(n · k)** — har word map mein ek baar stored

> INTERVIEW: "Sort skip kar sakte ho?" — har word ka 26-length count array banao aur
> ~Arrays.toString(count)~ ko key banao: total O(n · k).`,
        diagram: `words:  eat  tea  tan  ate  nat  bat
key:    aet  aet  ant  aet  ant  abt

"aet" → [eat, tea, ate]
"ant" → [tan, nat]
"abt" → [bat]`,
        memoryHook: `Sort the letters → same fingerprint → same bucket.`,
        hint: `How can eat, tea and ate all be transformed into ONE identical string?`,
        tags: 'dsa, arrays, hashing',
        difficulty: 'MEDIUM',
        codeExample: 'public List<List<String>> groupAnagrams(String[] strs) {\n    Map<String, List<String>> map = new HashMap<>();\n    for (String s : strs) {\n        char[] a = s.toCharArray();\n        Arrays.sort(a);\n        String key = new String(a);\n        map.computeIfAbsent(key, k -> new ArrayList<>()).add(s);\n    }\n    return new ArrayList<>(map.values());\n}',
      },
      {
        question: `Top K Frequent Elements (LC 347) — return the k most frequent elements.`,
        answer: `Count with a map, then **bucket by frequency** — no sorting:

- ~buckets[3]~ = all numbers that appear 3 times
- Walk buckets high → low, collect k numbers

==O(n) time, O(n) space== — beats the heap's O(n log k).`,
        answerHi: `Map se count karo, phir **frequency ke hisaab se buckets** — no sorting:

- ~buckets[3]~ = jo numbers 3 baar aaye
- Buckets ko high → low walk karo, k numbers uthao

==O(n) time, O(n) space== — heap ke O(n log k) se better.`,
        explanation: `### Problem in one line

In ~nums = [1,1,1,2,2,3]~, the ~k = 2~ most frequent elements are ~[1, 2]~ — ~1~
appears 3 times, ~2~ appears 2 times.

### The boring way

- Count frequencies, sort the entries by count, take the top k — O(n log n)
- Or a max-heap of entries — O(n log k)
- Both rely on comparisons. But frequency has a hard ceiling: it can never exceed n

### The smart idea: bucket by marks

Think of **exam marks and a rank list**. If the paper is out of 100, make 101 buckets
— ~bucket[75]~ = students who scored exactly 75. ==The toppers' list is read straight from 100 downwards — no sorting needed.==

- A frequency can only be ~0..n~ → an array of n+1 buckets is enough
- ~buckets[f]~ holds every number that occurs exactly f times

### Dry run

| step | what happens |
|---|---|
| count | freq = {1:3, 2:2, 3:1} |
| fill buckets | bucket[1]=[3], bucket[2]=[2], bucket[3]=[1] |
| walk f = 6 → 0 | f=3 → take 1; f=2 → take 2 |
| stop | collected k=2 → [1, 2] |

### Steps

1. Build the frequency map with ~freq.merge(n, 1, Integer::sum)~
2. Create ~List[nums.length + 1]~ — index = frequency
3. Drop each number into ~buckets[its frequency]~
4. Scan from the LAST bucket down, collecting numbers until you have k
5. Return the collected array

### Complexity

- **Time: O(n)** — count pass, bucket fill, bucket walk are all linear
- **Space: O(n)** — the map and the buckets together

> INTERVIEW: "Why not a heap?" — a PriorityQueue gives O(n log k); buckets give O(n)
> with zero comparisons. Saying this out loud is the bonus point.`,
        explanationHi: `### Ek line mein problem

~nums = [1,1,1,2,2,3]~ mein ~k = 2~ sabse frequent elements: ~[1, 2]~ — ~1~ teen baar,
~2~ do baar aaya.

### Boring wala tarika

- Frequencies count karo, count se sort karo, top k utha lo — O(n log n)
- Ya max-heap — O(n log k)
- Dono comparisons pe bharosa karte hain. Par frequency ki ek hard limit hai: n se
  zyada nahi ho sakti

### Smart idea: marks ke hisaab se buckets

**Exam marks aur rank list** ki tarah socho. Paper 100 marks ka hai to 101 buckets
banao — ~bucket[75]~ mein woh students jo exactly 75 laaye. ==Toppers ki list seedha 100 se neeche padhi jaati hai, sorting ki zaroorat hi nahi.==

- Frequency sirf ~0..n~ ho sakti hai → n+1 buckets kaafi hain
- ~buckets[f]~ mein woh numbers jo exactly f baar aaye

### Dry run

| step | kya hua |
|---|---|
| count | freq = {1:3, 2:2, 3:1} |
| buckets bharo | bucket[1]=[3], bucket[2]=[2], bucket[3]=[1] |
| walk f = 6 → 0 | f=3 → 1 uthaya; f=2 → 2 uthaya |
| stop | k=2 mil gaye → [1, 2] |

### Steps

1. ~freq.merge(n, 1, Integer::sum)~ se frequency map banao
2. ~List[nums.length + 1]~ banao — index = frequency
3. Har number ko ~buckets[uski frequency]~ mein daalo
4. Last bucket se neeche ki taraf scan karo, k numbers uthaate jao
5. Collected array return karo

### Complexity

- **Time: O(n)** — count pass, bucket fill, walk — teeno linear
- **Space: O(n)** — map aur buckets mila ke

> INTERVIEW: "Heap kyun nahi?" — PriorityQueue O(n log k) deta hai; buckets O(n)
> dete hain, zero comparisons. Yeh line bolna hi bonus point hai.`,
        diagram: `nums = [1,1,1,2,2,3], k = 2

freq: {1:3, 2:2, 3:1}

bucket[freq]:   0    1     2     3
                -   [3]   [2]   [1]

walk 3 → 2 → 1, pick k=2 → [1, 2]`,
        memoryHook: `Count them, bucket by count, scoop from the top.`,
        hint: `The maximum possible frequency is n — so an array indexed by frequency can replace sorting.`,
        tags: 'dsa, arrays, hashing, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample: 'public int[] topKFrequent(int[] nums, int k) {\n    Map<Integer, Integer> freq = new HashMap<>();\n    for (int n : nums) freq.merge(n, 1, Integer::sum);\n\n    List<Integer>[] buckets = new List[nums.length + 1];\n    for (var e : freq.entrySet()) {\n        if (buckets[e.getValue()] == null) buckets[e.getValue()] = new ArrayList<>();\n        buckets[e.getValue()].add(e.getKey());\n    }\n\n    int[] res = new int[k];\n    int i = 0;\n    for (int f = buckets.length - 1; f >= 0 && i < k; f--) {\n        if (buckets[f] == null) continue;\n        for (int v : buckets[f]) if (i < k) res[i++] = v;\n    }\n    return res;\n}',
      },
      {
        question: `Encode and Decode Strings (LC 271) — design a codec that encodes a list of strings to one string and decodes it back.`,
        answer: `**Length-prefix framing**: each string becomes ~<length>#<string>~.

- ~["hello","world"]~ → ~"5#hello5#world"~
- Decode: read digits till ~#~, take EXACTLY that many chars

==Length removes all ambiguity== — even a ~#~ inside a string. O(n) both ways.`,
        answerHi: `**Length-prefix framing**: har string ~<length>#<string>~ ban jaata hai.

- ~["hello","world"]~ → ~"5#hello5#world"~
- Decode: ~#~ tak digits padho, exactly utne hi chars uthao

==Length saari ambiguity khatam karti hai== — string ke andar ~#~ ho toh bhi. Dono taraf O(n).`,
        explanation: `### Problem in one line

Design ~encode(list) → one string~ and ~decode(string) → original list~. Example:
~["hello","world"]~ → ~"5#hello5#world"~ → back to ~["hello","world"]~.

### The boring way

- Join with a comma, split on the comma
- Breaks the moment a string CONTAINS a comma (or any delimiter you pick)
- Every pure-delimiter scheme has this collision problem

### The smart idea: the parcel slip

Think of **courier parcels**. Each box has a slip: "5 shirts inside". The counter
never guesses where one parcel ends — ==the length on the slip tells him exactly how much to carry==. Even if a shirt has a '#' printed on it, nobody cares.

- Encode: ~length + '#' + string~ for each item
- Decode: read the number, skip the ~#~, grab exactly ~length~ chars, jump forward

### Dry run

Decoding ~"5#hello5#world"~:

| i | # found at | len | take | next i |
|---|---|---|---|---|
| 0 | j = 1 | 5 | "hello" | 7 |
| 7 | j = 8 | 5 | "world" | 14 → stop |

And for ~"9#lint#code4#love"~: the inner ~#~ of ~lint#code~ is never read as a
separator — we jump 9 characters in one go. Safe.

### Steps

1. ~encode~: for each string append ~s.length() + '#' + s~ to a StringBuilder
2. ~decode~: keep an index ~i~
3. Find the next ~#~ at ~j~; parse ~len~ from the digits before it
4. Slice ~substring(j+1, j+1+len)~ — that is one string
5. Jump ~i = j + 1 + len~; repeat till the end

### Complexity

- **Time: O(n)** — each character is written once and read once
- **Space: O(n)** — the encoded string / the output list

> INTERVIEW: This is real engineering — HTTP chunked transfer and TCP framing use
> length prefixes for the exact same reason: delimiters collide, lengths never do.`,
        explanationHi: `### Ek line mein problem

~encode(list) → ek string~ aur ~decode(string) → original list~ design karo. Example:
~["hello","world"]~ → ~"5#hello5#world"~ → wapas ~["hello","world"]~.

### Boring wala tarika

- Comma se join karo, comma pe split karo
- Jis string ke andar comma (ya koi bhi delimiter) ho — scheme toot jaati hai
- Har pure-delimiter approach mein yehi collision problem hai

### Smart idea: parcel wali slip

**Courier parcels** ki tarah socho. Har box pe slip likhi hai: "5 shirts". Counter ko
guess nahi karna padta kahan parcel khatam hota hai — ==slip wali length batati hai exactly kitna uthana hai==. Shirt pe '#' print ho toh bhi koi farak nahi padta.

- Encode: har item ke liye ~length + '#' + string~
- Decode: number padho, ~#~ skip karo, exactly ~length~ chars uthao, aage jump karo

### Dry run

~"5#hello5#world"~ decode ho raha hai:

| i | # mila | len | liya | next i |
|---|---|---|---|---|
| 0 | j = 1 | 5 | "hello" | 7 |
| 7 | j = 8 | 5 | "world" | 14 → stop |

Aur ~"9#lint#code4#love"~ ke liye: ~lint#code~ ke andar wala ~#~ kabhi delimiter nahi
banta — hum 9 characters ek jump mein cross kar dete hain. Safe.

### Steps

1. ~encode~: har string ke aage ~s.length() + '#' + s~ append karo
2. ~decode~: ek index ~i~ rakho
3. ~j~ pe next ~#~ dhundo; usse pehle ke digits se ~len~ parse karo
4. ~substring(j+1, j+1+len)~ slice karo — ek string ready
5. ~i = j + 1 + len~; end tak repeat karo

### Complexity

- **Time: O(n)** — har char ek baar likha jaata hai, ek baar padha
- **Space: O(n)** — encoded string / output list

> INTERVIEW: Yeh real engineering hai — HTTP chunked transfer aur TCP framing same
> wajah se length prefix use karte hain: delimiters collide hote hain, lengths kabhi nahi.`,
        diagram: `encode: ["hello", "world"] → "5#hello5#world"

decode: read "5" → skip '#' → take 5 chars
        → "hello" ... then "world". done!

tricky input "lint#code" → "9#lint#code"
we jump 9 chars at once, the inner # is never
read as a separator`,
        memoryHook: `Length is the truth-teller: "5#" means the next 5 chars are payload, whatever they are.`,
        hint: `What piece of information lets the decoder skip over ANY character, even your delimiter?`,
        tags: 'dsa, arrays, design',
        difficulty: 'MEDIUM',
        codeExample: 'public String encode(List<String> strs) {\n    StringBuilder sb = new StringBuilder();\n    for (String s : strs) sb.append(s.length()).append(\'#\').append(s);\n    return sb.toString();\n}\n\npublic List<String> decode(String s) {\n    List<String> res = new ArrayList<>();\n    int i = 0;\n    while (i < s.length()) {\n        int j = s.indexOf(\'#\', i);\n        int len = Integer.parseInt(s.substring(i, j));\n        res.add(s.substring(j + 1, j + 1 + len));\n        i = j + 1 + len;\n    }\n    return res;\n}',
      },
      {
        question: `Product of Array Except Self (LC 238) — result[i] = product of all elements except nums[i], without division, in O(n).`,
        answer: `Two sweeps, **zero division**:

- Left → right: ~res[i]~ = product of everything BEFORE ~i~
- Right → left: multiply in a running product of everything AFTER ~i~

~[1,2,3,4]~: first ~[1,1,2,6]~, then the right pass → ==[24,12,8,6]==. O(n) time, O(1) extra space.`,
        answerHi: `Do sweeps, **bina division**:

- Left → right: ~res[i]~ mein ~i~ se PEHLE sabka product
- Right → left: ek running ~right~ variable se ~i~ ke BAAD sabka product

~[1,2,3,4]~: pehle ~[1,1,2,6]~, phir right pass → ==[24,12,8,6]==. O(n) time, O(1) extra space.`,
        explanation: `### Problem in one line

~nums = [1,2,3,4]~ → ~[24,12,8,6]~. Each slot = product of all OTHER elements.
Division is banned.

### The boring way

- For each i, loop over the rest and multiply — O(n^2)
- Or total product ÷ ~nums[i]~ — ==breaks the moment a zero exists== (and it's banned anyway)

### The smart idea: two teachers, two ends

Think of a **queue of 4 friends**, each holding a number. For friend ~i~'s answer, one
teacher starts from the FRONT multiplying everyone before ~i~; another starts from the
BACK multiplying everyone after ~i~. Answer = the two products multiplied.

- Pass 1 (left): ~res[i] = res[i-1] * nums[i-1]~ — product of all to the left
- Pass 2 (right): a single variable ~right~ gathers the right-side product
- The output array itself does double duty — no extra arrays

### Dry run

After the left pass ~res = [1, 1, 2, 6]~. Now the right pass:

| i | res before | × right | res after | right becomes |
|---|---|---|---|---|
| 3 | 6 | ×1 | 6 | 1×4 = 4 |
| 2 | 2 | ×4 | 8 | 4×3 = 12 |
| 1 | 1 | ×12 | 12 | 12×2 = 24 |
| 0 | 1 | ×24 | 24 | 24×1 = 24 |

Final: ~[24, 12, 8, 6]~ ✓

### Steps

1. ~res[0] = 1~ (nothing to the left of index 0)
2. Left pass: ~res[i] = res[i-1] * nums[i-1]~
3. Start with ~right = 1~
4. Right pass: ~res[i] *= right~, then ~right *= nums[i]~
5. Return ~res~

### Complexity

- **Time: O(n)** — two linear sweeps
- **Space: O(1)** — only the ~right~ variable (the output array doesn't count)

> INTERVIEW: "Why ban division?" — zeros. With ~[1,0,3]~ the total product is 0, and
> dividing by a zero element crashes. Prefix/suffix sidesteps the whole issue.`,
        explanationHi: `### Ek line mein problem

~nums = [1,2,3,4]~ → ~[24,12,8,6]~. Har slot mein BAaki saare elements ka product.
Division allowed nahi.

### Boring wala tarika

- Har ~i~ ke liye baaki elements pe loop — O(n^2)
- Ya total product ÷ ~nums[i]~ — ==zero aate hi sab toot jaata hai== (aur waise bhi
  banned hai)

### Smart idea: do teachers, dono ends

**4 doston ki queue** ki tarah socho, har ek ke haath mein ek number. Dost ~i~ ke
answer ke liye ek teacher FRONT se aati hai aur ~i~ se pehle sabko multiply karti hai;
doosri teacher BACK se aati hai aur ~i~ ke baad sabko. Dono product multiply = answer.

- Pass 1 (left): ~res[i] = res[i-1] * nums[i-1]~ — left ka cumulative product
- Pass 2 (right): ek variable ~right~ right-side product jama karta hai
- Output array hi dono kaam karta hai — alag arrays nahi

### Dry run

Left pass ke baad ~res = [1, 1, 2, 6]~. Ab right pass:

| i | res pehle | × right | res baad | right ban gaya |
|---|---|---|---|---|
| 3 | 6 | ×1 | 6 | 1×4 = 4 |
| 2 | 2 | ×4 | 8 | 4×3 = 12 |
| 1 | 1 | ×12 | 12 | 12×2 = 24 |
| 0 | 1 | ×24 | 24 | 24×1 = 24 |

Final: ~[24, 12, 8, 6]~ ✓

### Steps

1. ~res[0] = 1~ (index 0 ke left mein kuch nahi)
2. Left pass: ~res[i] = res[i-1] * nums[i-1]~
3. ~right = 1~ se shuru karo
4. Right pass: ~res[i] *= right~, phir ~right *= nums[i]~
5. ~res~ return karo

### Complexity

- **Time: O(n)** — do linear sweeps
- **Space: O(1)** — sirf ~right~ variable (output array count nahi hota)

> INTERVIEW: "Division ban kyun kiya?" — zeros ki wajah se. ~[1,0,3]~ mein total
> product 0 hai aur zero element se divide karne pe crash. Prefix/suffix se yeh
> problem hi nahi aati.`,
        diagram: `nums = [1, 2, 3, 4]

left products:   [ 1,  1,  2,  6]
right products:  [24, 12,  4,  1]
                 ---------------
multiply:        [24, 12,  8,  6]`,
        memoryHook: `Left hand gives left product, right hand gives right product, multiply both.`,
        hint: `If you knew the product of everything left of i AND everything right of i, could you avoid division?`,
        tags: 'dsa, arrays, prefix-sum, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample: 'public int[] productExceptSelf(int[] nums) {\n    int n = nums.length;\n    int[] res = new int[n];\n    res[0] = 1;\n    for (int i = 1; i < n; i++) res[i] = res[i - 1] * nums[i - 1]; // left products\n\n    int right = 1;\n    for (int i = n - 1; i >= 0; i--) {\n        res[i] *= right;               // multiply by right products\n        right *= nums[i];\n    }\n    return res;\n}',
      },
      {
        question: `Valid Sudoku (LC 36) — check a 9x9 board has no duplicate digit in any row, column, or 3x3 box.`,
        answer: `One pass, **three uniqueness checks** per filled cell:

- Row, column, box — box id = ~(r/3)*3 + c/3~ (a 0-8 number)
- One set of strings like ~"5 in row 0"~; a repeat → false

O(81) time and space — constant for a fixed 9×9 board.`,
        answerHi: `Ek pass, har filled cell par **teen uniqueness checks**:

- Row, column, box — box number = ~(r/3)*3 + c/3~ (0 se 8)
- ~"5 in row 0"~ jaise strings ka ek set; repeat hua → false

O(81) time aur space — fixed 9×9 board ke liye constant.`,
        explanation: `### Problem in one line

A 9×9 board is valid if **no digit repeats** in any row, column, or 3×3 box. Empty
cells (~.~) are ignored.

### The boring way

- Three separate passes: one for rows, one for columns, one for boxes
- Correct, but 3× the code and three sets of loops to write without bugs

### The smart idea: one guest list, full addresses

Think of a **society with 9 towers**. Flat "5B" exists in every tower — but the full
address "tower 3, flat 5B" is unique.

- One guard, one guest list (a HashSet)
- Every visit is logged with the full address: ~"5 in row 0"~, ~"5 in col 3"~,
  ~"5 in box 4"~
- ==The same full address twice = a duplicate = invalid board==
- Box id formula: ~(r/3)*3 + c/3~ maps every cell to 0-8

### Dry run

Suppose ~board[0][0] = '5'~ and later ~board[0][3] = '5'~:

| cell | strings added |
|---|---|
| (0,0) | "5 in row 0", "5 in col 0", "5 in box 0" — all new, ok |
| (0,3) | "5 in col 3" ok, but =="5 in row 0" already exists!== → false |

Box math check: cell (4,7) → ~(4/3)*3 + 7/3 = 3 + 2 = 5~ ✓

### Steps

1. One HashSet ~seen~ of strings
2. Scan all 81 cells; skip ~.~
3. For each digit, try adding three strings: row, col, box
4. Any ~add~ returns false → duplicate → return ~false~
5. Finish clean → ~true~

### Complexity

- **Time: O(1)** — always exactly 81 cells (O(n^2) for an n×n board)
- **Space: O(1)** — at most 3 × 81 strings

> INTERVIEW: "Why one set of strings instead of 9+9+9 sets?" — fewer moving parts,
> same performance. And know this: the problem checks VALIDITY, not solvability.`,
        explanationHi: `### Ek line mein problem

9×9 board valid hai agar kisi row, column ya 3×3 box mein **koi digit repeat nahi
hotaa**. Khaali cells (~.~) ignore hote hain.

### Boring wala tarika

- Teen alag passes — rows ke liye, columns ke liye, boxes ke liye
- Sahi hai, par 3 guna code aur teen sets of loops — bug ka ghar

### Smart idea: ek guest list, poora address

**9 towers wale society** ki tarah socho: har tower mein flat "5B" hai, par pura
address "tower 3, flat 5B" unique hai.

- Ek guard, ek guest list (HashSet)
- Har entry poore address ke saath log hoti hai: ~"5 in row 0"~, ~"5 in col 3"~,
  ~"5 in box 4"~
- ==Same poora address do baar = duplicate = invalid board==
- Box number ka formula: ~(r/3)*3 + c/3~ → har cell ke liye 0 se 8

### Dry run

Maan lo ~board[0][0] = '5'~ aur baad mein ~board[0][3] = '5'~:

| cell | strings added |
|---|---|
| (0,0) | "5 in row 0", "5 in col 0", "5 in box 0" — naye, ok |
| (0,3) | "5 in col 3" ok, par =="5 in row 0" pehle se hai!== → false |

Box math check: cell (4,7) → ~(4/3)*3 + 7/3 = 3 + 2 = 5~ ✓

### Steps

1. Ek HashSet ~seen~ (strings ka)
2. 81 cells scan karo; ~.~ skip karo
3. Har digit ke liye teen strings add try karo: row, col, box
4. Kisi ~add~ ne false diya? → duplicate → return ~false~
5. Saaf-saath khatam → ~true~

### Complexity

- **Time: O(1)** — hamesha exactly 81 cells (n×n board ke liye O(n^2))
- **Space: O(1)** — max 3 × 81 strings

> INTERVIEW: "9+9+9 sets ki jagah strings kyun?" — kam moving parts, same
> performance. Aur yeh yaad rakho: problem VALIDITY check karta hai, SOLVABILITY nahi.`,
        diagram: `box index map: (r/3)*3 + (c/3)

  0 0 0 | 1 1 1 | 2 2 2
  0 0 0 | 1 1 1 | 2 2 2
  0 0 0 | 1 1 1 | 2 2 2
  ------+-------+------
  3 3 3 | 4 4 4 | 5 5 5
  3 3 3 | 4 4 4 | 5 5 5
  3 3 3 | 4 4 4 | 5 5 5
  ------+-------+------
  6 6 6 | 7 7 7 | 8 8 8`,
        memoryHook: `Row set, column set, box set — every digit must be unique in all three. Box = (r/3)*3 + c/3.`,
        hint: `Can you compute ONE number that identifies which of the 9 boxes a cell belongs to?`,
        tags: 'dsa, arrays, matrix, hashing',
        difficulty: 'MEDIUM',
        codeExample: 'public boolean isValidSudoku(char[][] board) {\n    Set<String> seen = new HashSet<>();\n    for (int r = 0; r < 9; r++) {\n        for (int c = 0; c < 9; c++) {\n            char ch = board[r][c];\n            if (ch == \'.\') continue;\n            if (!seen.add(ch + " in row " + r) ||\n                !seen.add(ch + " in col " + c) ||\n                !seen.add(ch + " in box " + (r / 3) * 3 + c / 3)) return false;\n        }\n    }\n    return true;\n}',
      },
      {
        question: `Longest Consecutive Sequence (LC 128) — length of the longest run of consecutive integers (order in array irrelevant), in O(n).`,
        answer: `Dump all numbers into a **HashSet** first.

- A run can only START at ~x~ if ~x - 1~ is NOT in the set
- From each real start, count ~x, x+1, x+2...~ while present

==Every number is touched at most twice → O(n)== — no sorting.`,
        answerHi: `Pehle saare numbers **HashSet** mein daalo.

- Run START tabhi hota hai jab ~x - 1~ set mein NA ho
- Har asli start se ~x, x+1, x+2...~ gino jab tak set mein mile

==Har number max do baar touch hota hai → O(n)== — sorting nahi.`,
        explanation: `### Problem in one line

In ~[100, 4, 200, 1, 3, 2]~ the longest run of consecutive integers is ~1,2,3,4~ →
length 4. Order in the array doesn't matter. Required: O(n).

### The boring way

- Sort, then walk counting adjacent gaps — O(n log n)
- The interviewer literally wrote "O(n)" in the problem, so this misses the point
- Starting a while-loop from EVERY element is worse: O(n^2) in the worst case

### The smart idea: count only from the eldest

Think of a **big family photo**. You count a family starting from its **eldest
sibling** — never from a middle child, or you'll double-count. Here ~x~ is an "eldest"
exactly when ==x - 1 is missing from the set==.

- Put all numbers in a HashSet (O(1) membership checks)
- Skip any ~x~ whose ~x-1~ exists — it's a middle child; its family gets counted
  from someone else
- From real starts only, walk upward counting the chain

### Dry run

set = {100, 4, 200, 1, 3, 2}

| x | x-1 in set? | verdict | chain counted | len |
|---|---|---|---|---|
| 100 | no | start | 100 | 1 |
| 4 | yes (3) | middle — skip | — | — |
| 200 | no | start | 200 | 1 |
| 1 | no | start | 1,2,3,4 | 4 |
| 3 | yes (2) | middle — skip | — | — |
| 2 | yes (1) | middle — skip | — | — |

Best = ==4== ✓

### Steps

1. Copy all numbers into a HashSet
2. For each ~x~ in the set: if ~set.contains(x-1)~ → continue
3. Else count upward: ~len = 1; while set.contains(x + len) len++~
4. Track ~best = Math.max(best, len)~
5. Return ~best~

### Complexity

- **Time: O(n)** — every number is visited at most twice (once by the loop, once
  inside exactly one chain walk) — amortized analysis
- **Space: O(n)** — the set

> INTERVIEW: "How is it O(n) with a nested while?" — every number joins exactly ONE
> chain walk in its lifetime, so the inner while's total work across the whole loop
> is O(n).`,
        explanationHi: `### Ek line mein problem

~[100, 4, 200, 1, 3, 2]~ mein sabse lamba consecutive integers ka run ~1,2,3,4~ hai →
length 4. Array ka order matter nahi karta. Requirement: O(n).

### Boring wala tarika

- Sort karke adjacent gaps gino — O(n log n)
- Interviewer ne problem mein hi "O(n)" likha hai, to yeh point miss ho gaya
- Har element se while-loop chalana aur bhi bura hai: worst case O(n^2)

### Smart idea: ginti sirf bade bhai se

**Bade parivaar ki photo** ki tarah socho. Parivaar ki ginti hamesha **sabse bade
bhai (eldest)** se shuru hoti hai — kabhi beech ke bache se nahi, warna double count
hoga. Yahan ~x~ "eldest" hai exactly jab ==uska x - 1 set mein missing ho==.

- Saare numbers HashSet mein daalo (O(1) membership check)
- Jis ~x~ ka ~x-1~ set mein hai → middle child hai, skip
- Uski family kisi aur se count hogi
- Sirf asli starts se upar ki taraf chain gino

### Dry run

set = {100, 4, 200, 1, 3, 2}

| x | x-1 set mein? | verdict | chain | len |
|---|---|---|---|---|
| 100 | nahi | start | 100 | 1 |
| 4 | haan (3) | middle — skip | — | — |
| 200 | nahi | start | 200 | 1 |
| 1 | nahi | start | 1,2,3,4 | 4 |
| 3 | haan (2) | middle — skip | — | — |
| 2 | haan (1) | middle — skip | — | — |

Best = ==4== ✓

### Steps

1. Saare numbers HashSet mein daalo
2. Set ke har ~x~ ke liye: ~set.contains(x-1)~ → continue
3. Warna upar gino: ~len = 1; while set.contains(x + len) len++~
4. ~best = Math.max(best, len)~ track karo
5. ~best~ return karo

### Complexity

- **Time: O(n)** — har number max 2 baar visit hota hai (ek baar loop mein, ek baar
  kisi ek hi chain walk mein) — amortized analysis
- **Space: O(n)** — the set

> INTERVIEW: "Nested while ke saath O(n) kaise?" — har number zindagi bhar mein sirf
> EK hi chain walk ka hissa banta hai, to poore loop mein inner while ka total kaam
> O(n) hi rehta hai.`,
        diagram: `nums = [100, 4, 200, 1, 3, 2]
set  = {100, 4, 200, 1, 3, 2}

starts (x-1 absent): 100, 200, 1
  100 → 100 only      len 1
  200 → 200 only      len 1
    1 → 1,2,3,4       len 4  ← answer`,
        memoryHook: `A chain starts where the previous link is missing. Only count from chain heads.`,
        hint: `Which elements are safe to start counting from — and how do you recognize them in O(1)?`,
        tags: 'dsa, arrays, hashing, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample: 'public int longestConsecutive(int[] nums) {\n    Set<Integer> set = new HashSet<>();\n    for (int n : nums) set.add(n);\n\n    int best = 0;\n    for (int x : set) {\n        if (set.contains(x - 1)) continue; // not a start — skip\n        int len = 1;\n        while (set.contains(x + len)) len++;\n        best = Math.max(best, len);\n    }\n    return best;\n}',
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
        question: `Valid Palindrome (LC 125) — is the string a palindrome considering only alphanumeric characters, ignoring case?`,
        answer: `**Two pointers** from both ends, walking inward:

- Pointer on junk (space, comma)? → skip it
- Compare the two chars in lowercase; mismatch → false

O(n) time, ==O(1) space== — no filtered copy of the string.`,
        answerHi: `**Do pointers** dono ends se, andar ki taraf:

- Junk character (space, comma)? → skip karo
- Dono chars lowercase mein compare; mismatch → false

O(n) time, ==O(1) space== — string ki filtered copy nahi banti.`,
        explanation: `### Problem in one line

Is the string a palindrome if we ignore case and everything that is not a letter or
digit? ~"A man, a plan, a canal: Panama"~ → true.

### The boring way

- Build a cleaned copy: strip junk, lowercase, reverse, compare
- Extra passes and O(n) extra space — fine, but the interviewer wants O(1) space

### The smart idea: mirror guards

Think of **two mirror guards** walking towards each other from the two ends of a
corridor. Furniture (junk characters) doesn't count — they step over it. They only
compare what they carry: letters and digits.

- ~l~ starts at 0, ~r~ at the end
- ==Skip anything where Character.isLetterOrDigit is false==
- Compare lowercased chars; equal → step inward; not equal → false

### Dry run

~s = "ma, dam"~

| l | r | left char | right char | compare | action |
|---|---|---|---|---|---|
| 0 | 6 | m | m | m == m ✓ | l++, r-- |
| 1 | 5 | a | a | a == a ✓ | l++, r-- |
| 2 | 4 | ',' | d | skip ',' and ' ' → l = 4 | l == r → stop |

Pointers met → return true ✓

### Steps

1. ~l = 0~, ~r = s.length() - 1~
2. While ~l < r~: advance ~l~ past non-alphanumeric chars
3. Same for ~r~, moving left
4. Compare ~toLowerCase~ of both — mismatch → return false
5. ~l++, r--~; loop ends → true

### Complexity

- **Time: O(n)** — each character is looked at at most once
- **Space: O(1)** — two ints, no copy of the string

> INTERVIEW: The classic follow-up is Valid Palindrome II (one deletion allowed) —
> the same skeleton plus a skip-and-retry branch at the first mismatch.`,
        explanationHi: `### Ek line mein problem

Kya string palindrome hai agar case ignore karein aur sirf letters/digits dekhein?
~"A man, a plan, a canal: Panama"~ → true.

### Boring wala tarika

- Cleaned copy banao: junk hatao, lowercase karo, reverse karke compare karo
- Extra passes aur O(n) extra space — chalta hai, par interviewer O(1) space chahta hai

### Smart idea: mirror guards

**Do mirror guards** ki tarah socho jo corridor ke dono ends se ek doosre ki taraf
chal rahe hain. Furniture (junk characters) count nahi hota — woh usse paar kar
jaate hain. Compare sirf us cheez ka karte hain jo haath mein hai: letters aur digits.

- ~l~ index 0 pe, ~r~ end pe
- ==Junk character mile toh skip karo — Character.isLetterOrDigit false hai toh aage badho==
- Lowercase karke compare karo; match → andar; mismatch → false

### Dry run

~s = "ma, dam"~

| l | r | left char | right char | compare | action |
|---|---|---|---|---|---|
| 0 | 6 | m | m | m == m ✓ | l++, r-- |
| 1 | 5 | a | a | a == a ✓ | l++, r-- |
| 2 | 4 | , | d | ',' aur ' ' skip → l = 4 | l == r → stop |

Pointers mil gaye → return true ✓

### Steps

1. ~l = 0~, ~r = s.length() - 1~
2. Jab tak ~l < r~: ~l~ ko non-alphanumeric chars se aage badhao
3. Same ~r~ ke liye, left ki taraf
4. Dono ka ~toLowerCase~ compare karo — mismatch → return false
5. ~l++, r--~; loop khatam → true

### Complexity

- **Time: O(n)** — har character max ek baar dekha jaata hai
- **Space: O(1)** — do ints, string ki copy nahi

> INTERVIEW: Classic follow-up hai Valid Palindrome II (ek deletion allowed) —
> same skeleton, bas pehle mismatch par ek skip-and-retry branch.`,
        diagram: `s = "ma, dam"

 m  a  ,     d  a  m
 L                 R    m vs m ✓ → move in
    L           R       a vs a ✓ → move in
       L     R          L skips junk (',' and ' ')
                        L meets R → true!

junk (punctuation, spaces) is skipped, never compared`,
        memoryHook: `Two doors closing in: skip junk, compare letters, meet in the middle.`,
        hint: `What should each pointer do when it lands on a space or punctuation?`,
        tags: 'dsa, two-pointers, strings',
        difficulty: 'EASY',
        codeExample: 'public boolean isPalindrome(String s) {\n    int l = 0, r = s.length() - 1;\n    while (l < r) {\n        while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;\n        while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;\n        if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r)))\n            return false;\n        l++; r--;\n    }\n    return true;\n}',
      },
      {
        question: `Valid Palindrome II (LC 680) — can the string become a palindrome by deleting AT MOST one character?`,
        answer: `Run the normal two-pointer check. At the **first mismatch** you get one lifeline:

- Skip the LEFT char → is the rest a palindrome?
- Skip the RIGHT char → is the rest a palindrome?
- Either works → true

Two linear checks, **O(n)** total.`,
        answerHi: `Normal two-pointer check chalao. **Pehle mismatch** par ek lifeline milti hai:

- LEFT char skip karo → baaki palindrome?
- RIGHT char skip karo → baaki palindrome?
- Koi ek bhi haan → true

Do linear checks, total **O(n)**.`,
        explanation: `### Problem in one line

Can ~s~ become a palindrome by deleting **at most one** character? ~"abca"~ → delete
~'b'~ (or ~'c'~) → true.

### The boring way

- Try deleting every index one by one and palindrome-check each result — O(n^2)
- Works, but 99% of that work is pointless: only the first mismatch matters

### The smart idea: the first mismatch is the whole game

Walk the corridor from both ends. Everything matches until... a mismatch.
==That mismatch is the ONE decision point of the entire problem.==

- You may delete the left char OR the right char — exactly two options
- Check both remaining ranges with a helper; either being a palindrome → true
- Greedy: no loop, no backtracking, just two attempts

Careful — this is where most people slip: trying only ONE side fails on inputs like
~"cuucu"~ (you must delete the last ~u~, not the first ~c~).

### Dry run

~s = "abca"~

| l | r | chars | what happens |
|---|---|---|---|
| 0 | 3 | a vs a | match → l=1, r=2 |
| 1 | 2 | b vs c | ==mismatch — use the lifeline== |

- Skip left: check ~s[2..2]~ = "c" → palindrome ✓ → return true
- (Skip right: ~s[1..1]~ = "b" → also true here)

### Steps

1. ~l = 0~, ~r = n - 1~
2. While chars match: move both inward
3. First mismatch → return ~isPal(l+1, r) || isPal(l, r-1)~
4. No mismatch at all → already a palindrome → true

### Complexity

- **Time: O(n)** — one main walk plus at most two half-checks
- **Space: O(1)** — pointers only

> INTERVIEW: "Why is checking both sides enough?" — one deletion is the whole
> budget; if neither skip works, no single deletion can fix the string.`,
        explanationHi: `### Ek line mein problem

Kya ~s~ se **max ek** character delete karke palindrome ban sakta hai? ~"abca"~ →
~'b'~ (ya ~'c'~) delete karo → true.

### Boring wala tarika

- Har index delete karke palindrome check karo — O(n^2)
- Chalta hai, par 99% kaam faltu hai: sirf pehla mismatch matter karta hai

### Smart idea: pehla mismatch hi pura game hai

Corridor ke dono ends se chalo. Sab match... jab tak ek mismatch na ho jaaye.
==Woh mismatch poore problem ka EKMATRA decision point hai.==

- Left char delete karne ka option, ya right char — bas do options
- Helper se dono ranges check karo; koi ek bhi palindrome → true
- Greedy: koi loop nahi, koi backtracking nahi, bas do attempts

Careful — yahan sab slip karte hain: sirf EK side try karna ~"cuucu"~ jaise inputs
pe fail hota hai (last ~u~ delete karna padta hai, pehla ~c~ nahi).

### Dry run

~s = "abca"~

| l | r | chars | kya hua |
|---|---|---|---|
| 0 | 3 | a vs a | match → l=1, r=2 |
| 1 | 2 | b vs c | ==mismatch — lifeline use karo== |

- Left skip: ~s[2..2]~ = "c" → palindrome ✓ → return true
- (Right skip: ~s[1..1]~ = "b" → yahan woh bhi true)

### Steps

1. ~l = 0~, ~r = n - 1~
2. Jab tak chars match karein: dono andar badhao
3. Pehla mismatch → ~isPal(l+1, r) || isPal(l, r-1)~ return karo
4. Mismatch aaya hi nahi → already palindrome → true

### Complexity

- **Time: O(n)** — ek main walk + max do aadhe checks
- **Space: O(1)** — sirf pointers

> INTERVIEW: "Dono side check karna kaafi kyun hai?" — ek deletion hi pura budget
> hai; agar dono skip fail hue, to koi single deletion string ko fix nahi kar sakta.`,
        diagram: `s = "abca"

 a  b  c  a
 L        R    a == a ✓ → move in
    L  R       b vs c → MISMATCH (one skip left)

 skip 'b' → "aca" → palindrome ✓
 skip 'c' → "aba" → palindrome ✓
 either saves us → true`,
        memoryHook: `First mismatch = fork in the road: drop left OR drop right, one of the two must save you.`,
        hint: `When pointers disagree, which TWO single deletions could possibly fix the string?`,
        tags: 'dsa, two-pointers, strings',
        difficulty: 'EASY',
        codeExample: 'public boolean validPalindrome(String s) {\n    int l = 0, r = s.length() - 1;\n    while (l < r) {\n        if (s.charAt(l) != s.charAt(r))\n            return isPal(s, l + 1, r) || isPal(s, l, r - 1); // skip left OR right\n        l++; r--;\n    }\n    return true;\n}\n\nprivate boolean isPal(String s, int l, int r) {\n    while (l < r) {\n        if (s.charAt(l++) != s.charAt(r--)) return false;\n    }\n    return true;\n}',
      },
      {
        question: `Two Sum II — Input Sorted (LC 167) — sorted array, find two numbers summing to target (1-indexed).`,
        answer: `Sorted → **two converging pointers**, no map needed:

- Sum too small → ~l++~ (need bigger)
- Sum too big → ~r--~ (need smaller)
- Hit → return ~[l+1, r+1]~ (1-indexed!)

==O(n) time, O(1) space== — each step eliminates one element forever.`,
        answerHi: `Sorted hai → **do converging pointers**, map ki zaroorat nahi:

- Sum chhota → ~l++~ (bada chahiye)
- Sum bada → ~r--~ (chhota chahiye)
- Hit → ~[l+1, r+1]~ return karo (1-indexed!)

==O(n) time, O(1) space== — har step ek element hamesha ke liye out.`,
        explanation: `### Problem in one line

Sorted ~numbers = [2,7,11,15]~, ~target = 9~ → return the 1-indexed positions of the
pair: ~[1, 2]~.

### The boring way

- The Two Sum HashMap works — but pays O(n) extra space and ignores the gift the
  problem hands you: the array is ALREADY sorted
- Brute-force pairs: O(n^2)

### The smart idea: budget shopping

Think of **shopping on a ₹1000 budget**. You hold the cheapest item in one hand and
the costliest in the other. Over budget? Put the costliest back — nothing else can
fix that. Under budget? Upgrade the cheap one — nothing cheaper can fix that.

- ~l = 0~, ~r = last~
- ==Sum too big → nums[r] is useless forever → r--==
- Sum too small → ~nums[l]~ is useless forever → ~l++~
- That guarantee exists ONLY because the array is sorted

### Dry run

| l | r | nums[l] | nums[r] | sum | verdict |
|---|---|---|---|---|---|
| 0 | 3 | 2 | 15 | 17 | too big → r-- |
| 0 | 2 | 2 | 11 | 13 | too big → r-- |
| 0 | 1 | 2 | 7 | 9 | ==hit → return [1, 2]== |

### Steps

1. ~l = 0~, ~r = numbers.length - 1~
2. Compute ~sum = numbers[l] + numbers[r]~
3. ~sum == target~ → return ~[l+1, r+1]~
4. ~sum < target~ → ~l++~; else ~r--~
5. Repeat while ~l < r~

### Complexity

- **Time: O(n)** — each step retires one element permanently
- **Space: O(1)** — two pointers only

> INTERVIEW: "Prove moving r is safe when sum > target." — nums[l] is the SMALLEST
> remaining partner; if even it makes the sum too big, nums[r] can never pair with
> anything. This proof is the real question.`,
        explanationHi: `### Ek line mein problem

Sorted ~numbers = [2,7,11,15]~, ~target = 9~ → pair ki 1-indexed positions return
karo: ~[1, 2]~.

### Boring wala tarika

- Two Sum wala HashMap chal jayega — par O(n) extra space lagta hai aur problem ka
  gift ignore hota hai: array PEHLE SE sorted hai
- Brute-force pairs: O(n^2)

### Smart idea: budget shopping

**₹1000 ka budget shopping** ki tarah socho. Ek haath mein sabse sasta item, doosre
mein sabse mehnga. Budget se zyada? Mehnga wapas rakho — aur kuch isse fix nahi kar
sakta. Budget se kam? Sasta wala upgrade karo — aur sasta kuch bacha hi nahi.

- ~l = 0~, ~r = last~
- ==Sum bada hai → nums[r] hamesha ke liye bekaar → r--==
- Sum chhota hai → ~nums[l]~ hamesha ke liye bekaar → ~l++~
- Yeh guarantee sirf isliye hai ki array sorted hai

### Dry run

| l | r | nums[l] | nums[r] | sum | verdict |
|---|---|---|---|---|---|
| 0 | 3 | 2 | 15 | 17 | bada → r-- |
| 0 | 2 | 2 | 11 | 13 | bada → r-- |
| 0 | 1 | 2 | 7 | 9 | ==hit → return [1, 2]== |

### Steps

1. ~l = 0~, ~r = numbers.length - 1~
2. ~sum = numbers[l] + numbers[r]~ nikalo
3. ~sum == target~ → ~[l+1, r+1]~ return karo
4. ~sum < target~ → ~l++~; warna ~r--~
5. ~l < r~ tak repeat karo

### Complexity

- **Time: O(n)** — har step ek element permanently retire hota hai
- **Space: O(1)** — sirf do pointers

> INTERVIEW: "sum > target pe r hatana safe kaise?" — nums[l] bacha hua sabse chhota
> partner hai; agar usi se bhi sum bada hai to nums[r] kisi ke saath kaam nahi
> karega. Yeh proof hi asli sawaal hai.`,
        diagram: `nums = [2,7,11,15], target = 9

 2   7  11  15
 L            R   2+15=17 > 9 → R--
 2   7  11  15
 L         R       2+11=13 > 9 → R--
 2   7  11  15
 L     R           2+7  = 9 ✓ → [1, 2]`,
        memoryHook: `Too big → right shrinks. Too small → left grows. Sorted makes this monotonic.`,
        hint: `When the sum is too large, which pointer can you throw away with a guarantee?`,
        tags: 'dsa, two-pointers, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample: 'public int[] twoSum(int[] numbers, int target) {\n    int l = 0, r = numbers.length - 1;\n    while (l < r) {\n        int sum = numbers[l] + numbers[r];\n        if (sum == target) return new int[]{l + 1, r + 1};\n        if (sum < target) l++;\n        else r--;\n    }\n    return new int[]{};\n}',
      },
      {
        question: `3Sum (LC 15) — find all unique triplets that sum to zero.`,
        answer: `**Sort**, then shrink the problem to Two Sum II:

- Fix ~nums[i]~, two-pointer the rest with target ~-nums[i]~
- ==Skip duplicate values at i, l and r== after every hit
- ~nums[i] > 0~ → stop (positives can't sum to 0)

**O(n^2)** time, O(1) extra space beyond the sort.`,
        answerHi: `**Sort** karo, phir problem ko Two Sum II bana do:

- ~nums[i]~ fix karo, baaki pe two pointers, target ~-nums[i]~
- ==Har hit ke baad i, l, r — teeno jagah duplicates skip==
- ~nums[i] > 0~ → ruk jao (positives ka sum 0 nahi hota)

**O(n^2)** time, sort ke alawa O(1) space.`,
        explanation: `### Problem in one line

In ~[-1,0,1,2,-1,-4]~ find every UNIQUE triplet that sums to 0:
~[[-1,-1,2], [-1,0,1]]~.

### The boring way

- Three nested loops — O(n^3)
- Sorting first helps, but with no plan for duplicates you'll emit ~[-1,0,1]~ twice

### The smart idea: fix one, two-pointer the rest

Think of **cricket selection**. Fix one batsman (~i~) at the boundary, then pick the
remaining two from the sorted lineup with two pointers — the Two Sum II dance you
already know.

- Sorting enables BOTH the pointer moves and easy duplicate skipping
- For each ~i~: the pair's target is ~-nums[i]~
- ==After recording a triplet, skip equal neighbours at l, r — and at i too==

### Dry run

sorted = ~[-4, -1, -1, 0, 1, 2]~

| i | l | r | sum | action |
|---|---|---|---|---|
| -4 | 1 | 5 | -3 | too small → l++ |
| -4 | 2 | 5 | -3 | too small → l++ |
| -4 | 3 | 5 | -2 | too small → l++ |
| -4 | 4 | 5 | -1 | too small → l++ (l meets r) |
| -1 | 2 | 5 | 0 | ==record [-1,-1,2]==, move both |
| -1 | 3 | 4 | 0 | ==record [-1,0,1]==, move both |
| -1 (dup i) | | | | skipped |
| 0 | 4 | 5 | 3 | too big → r-- (done) |

### Steps

1. ~Arrays.sort(nums)~
2. For each ~i~: skip if ~nums[i] == nums[i-1]~; stop if ~nums[i] > 0~
3. ~l = i+1~, ~r = last~; run the two-pointer sum dance
4. On sum 0: record, then skip dup ~l~ and dup ~r~, then ~l++, r--~
5. Return the result list

### Complexity

- **Time: O(n^2)** — for each of n choices of i, one linear pointer sweep
- **Space: O(1)** — beyond the sort's own footprint

> INTERVIEW: "How would you do 4Sum?" — same trick one level deeper: fix one
> element, recurse into 3Sum. k-Sum is O(n^(k-1)).`,
        explanationHi: `### Ek line mein problem

~[-1,0,1,2,-1,-4]~ mein har UNIQUE triplet dhundo jo 0 bana de:
~[[-1,-1,2], [-1,0,1]]~.

### Boring wala tarika

- Teen nested loops — O(n^3)
- Pehle sort karna help karta hai, par duplicates ka plan nahi to ~[-1,0,1]~ do baar
  output ho jayega

### Smart idea: ek fix karo, baaki pe two pointers

**Cricket selection** ki tarah socho. Ek batsman (~i~) fix karo, phir sorted lineup
pe two pointers se baaki do chuno — wahi Two Sum II dance jo aap jaante ho.

- Sorting pointers aur duplicate skipping — dono possible banata hai
- Har ~i~ ke liye pair ka target = ~-nums[i]~
- ==Triplet record karne ke baad l aur r par duplicates skip karo — aur i par bhi==

### Dry run

sorted = ~[-4, -1, -1, 0, 1, 2]~

| i | l | r | sum | action |
|---|---|---|---|---|
| -4 | 1 | 5 | -3 | chhota → l++ |
| -4 | 2 | 5 | -3 | chhota → l++ |
| -4 | 3 | 5 | -2 | chhota → l++ |
| -4 | 4 | 5 | -1 | chhota → l++ (l aur r mil gaye) |
| -1 | 2 | 5 | 0 | ==record [-1,-1,2]==, dono move |
| -1 | 3 | 4 | 0 | ==record [-1,0,1]==, dono move |
| -1 (dup i) | | | | skip |
| 0 | 4 | 5 | 3 | bada → r-- (khatam) |

### Steps

1. ~Arrays.sort(nums)~
2. Har ~i~: ~nums[i] == nums[i-1]~ → skip; ~nums[i] > 0~ → break
3. ~l = i+1~, ~r = last~; two-pointer sum dance chalao
4. Sum 0 pe: record karo, dup ~l~ aur ~r~ skip, phir ~l++, r--~
5. Result list return karo

### Complexity

- **Time: O(n^2)** — har i ke liye ek linear pointer sweep
- **Space: O(1)** — sort ke apne footprint ke alawa

> INTERVIEW: "4Sum kaise karoge?" — same trick ek level aur: ek element fix karo,
> 3Sum pe recurse karo. k-Sum hota hai O(n^(k-1)).`,
        diagram: `sorted: [-4, -1, -1, 0, 1, 2], target 0

i=0 (-4):  -4 + (-1) + 2 = -3 < 0 → L++
           sums stay negative... L meets R, nothing
i=1 (-1):  -1 + (-1) + 2 = 0 ✓ [-1,-1,2]
           -1 +  0  + 1 = 0 ✓ [-1,0,1]
i=2 (-1):  duplicate i → skip

answer: [[-1,-1,2], [-1,0,1]]`,
        memoryHook: `Sort → fix one → two-sum the rest → skip dups at all three positions.`,
        hint: `After sorting and fixing nums[i], what sub-problem remains on the rest of the array?`,
        tags: 'dsa, two-pointers, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample: 'public List<List<Integer>> threeSum(int[] nums) {\n    Arrays.sort(nums);\n    List<List<Integer>> res = new ArrayList<>();\n    for (int i = 0; i < nums.length - 2; i++) {\n        if (i > 0 && nums[i] == nums[i - 1]) continue;      // skip dup i\n        if (nums[i] > 0) break;                              // can\'t reach 0\n        int l = i + 1, r = nums.length - 1;\n        while (l < r) {\n            int sum = nums[i] + nums[l] + nums[r];\n            if (sum < 0) l++;\n            else if (sum > 0) r--;\n            else {\n                res.add(List.of(nums[i], nums[l], nums[r]));\n                while (l < r && nums[l] == nums[l + 1]) l++; // skip dup l\n                while (l < r && nums[r] == nums[r - 1]) r--; // skip dup r\n                l++; r--;\n            }\n        }\n    }\n    return res;\n}',
      },
      {
        question: `Container With Most Water (LC 11) — two lines on x-axis hold water; maximize area between them.`,
        answer: `Start with the **widest** container: ~l = 0~, ~r = n-1~.

- ~area = min(height[l], height[r]) × (r - l)~
- ==Always move the SHORTER wall inward== — it caps the area, and width only shrinks

O(n) time, O(1) space.`,
        answerHi: `Sabse **wide** container se shuru: ~l = 0~, ~r = n-1~.

- ~area = min(height[l], height[r]) × (r - l)~
- ==HAMESHA chhoti wall wala pointer andar move karo== — area chhoti wall se capped hai, width ghat ti hi hai

O(n) time, O(1) space.`,
        explanation: `### Problem in one line

Pick two walls so the water held between them is maximum. ~height = [1,8,6,2,5,4,8,3,7]~ → answer 49 (the walls of height 8 and 7, width 7).

### The boring way

- Try every pair of walls — O(n^2)
- For 100,000 walls that is about 5 billion area computations

### The smart idea: the cracked bucket

Think of a **bucket with a cracked side**: water spills over the SHORTER wall. So the
shorter wall decides everything — ==the taller one is just standing there==.

- Area = shorter wall × width
- Width only SHRINKS as we move inward, never grows
- Keeping the shorter wall can never pay more: its best width is already behind it
- Evict the shorter wall; keep the taller one hoping for a better partner

### Dry run

| l | r | walls | width | area | best | move |
|---|---|---|---|---|---|---|
| 0 | 8 | 1, 7 | 8 | 8 | 8 | left (shorter) |
| 1 | 8 | 8, 7 | 7 | 49 | ==49== | right |
| 1 | 7 | 8, 3 | 6 | 18 | 49 | right |
| 1 | 6 | 8, 8 | 5 | 40 | 49 | right |
| ... | | | | | 49 | right shrinks, no luck |

Answer: 49 ✓

### Steps

1. ~l = 0~, ~r = height.length - 1~, ~best = 0~
2. Compute ~area = Math.min(height[l], height[r]) * (r - l)~
3. Update ~best~
4. Move the pointer at the shorter wall
5. Repeat till the pointers meet; return ~best~

### Complexity

- **Time: O(n)** — the window loses one wall every step
- **Space: O(1)** — three variables

> INTERVIEW: "Why is moving the taller pointer wrong?" — the min() stays capped at
> the shorter wall while width shrinks: strictly worse or equal. This argument IS
> the interview.`,
        explanationHi: `### Ek line mein problem

Do aise walls chuno ke beech mein paani maximum ho. ~height = [1,8,6,2,5,4,8,3,7]~ → answer 49 (walls 8 aur 7, width 7).

### Boring wala tarika

- Har pair of walls try karo — O(n^2)
- 100,000 walls pe about 5 billion area calculations

### Smart idea: cracked bucket

**Cracked side wali bucket** ki tarah socho: paani SHORTER wall se hi upar jata hai.
To chhoti wall hi sab decide karti hai — ==lambi wall bas khadi hai==.

- Area = chhoti wall × width
- Andar move karne pe width sirf GHAT-ti hai, badhti nahi
- Chhoti wall ko rakha to usse zyada pay kabhi nahi milega: uski best width peeche
  chhoot chuki hai
- Chhoti wall ko evict karo; lambi ko rakho, shayad behtar partner mil jaaye

### Dry run

| l | r | walls | width | area | best | move |
|---|---|---|---|---|---|---|
| 0 | 8 | 1, 7 | 8 | 8 | 8 | left (shorter) |
| 1 | 8 | 8, 7 | 7 | 49 | ==49== | right |
| 1 | 7 | 8, 3 | 6 | 18 | 49 | right |
| 1 | 6 | 8, 8 | 5 | 40 | 49 | right |
| ... | | | | | 49 | right ghatta raha, koi luck nahi |

Answer: 49 ✓

### Steps

1. ~l = 0~, ~r = height.length - 1~, ~best = 0~
2. ~area = Math.min(height[l], height[r]) * (r - l)~ nikalo
3. ~best~ update karo
4. Shorter wall wala pointer move karo
5. Pointers milne tak repeat; ~best~ return karo

### Complexity

- **Time: O(n)** — window har step pe ek wall chhota hota hai
- **Space: O(1)** — teen variables

> INTERVIEW: "Taller pointer move karna galat kyun?" — min() chhoti wall pe capped
> rehta hai aur width bhi ghat-ti hai: strictly worse. Yeh argument hi interview hai.`,
        diagram: `height = [1, 8, 6, 2, 5, 4, 8, 3, 7]

walls 1 & 7:  area = min(1,7) x 8 =  8 → evict 1
walls 8 & 7:  area = min(8,7) x 7 = 49 ← best!
walls 8 & 3:  area = min(8,3) x 6 = 18
walls 8 & 8:  area = min(8,8) x 5 = 40
   ... R keeps shrinking, nothing beats 49

answer: 49`,
        memoryHook: `The shorter wall is the bottleneck — evict the bottleneck, keep the hope.`,
        hint: `If you move the TALLER pointer, what happens to min(height) and to width?`,
        tags: 'dsa, two-pointers, greedy, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample: 'public int maxArea(int[] height) {\n    int l = 0, r = height.length - 1, best = 0;\n    while (l < r) {\n        int area = Math.min(height[l], height[r]) * (r - l);\n        best = Math.max(best, area);\n        if (height[l] < height[r]) l++;  // evict shorter side\n        else r--;\n    }\n    return best;\n}',
      },
      {
        question: `Trapping Rain Water (LC 42) — how much water can the elevation map trap?`,
        answer: `Water above a bar = ~min(maxLeft, maxRight) - height[i]~.

Two pointers with running ~maxL~ / ~maxR~:

- ==Process the side with the smaller bar== — its level is already sealed
- Add ~bound - height~, move that pointer

O(n) time, O(1) space.`,
        answerHi: `Bar ke upar paani = ~min(maxLeft, maxRight) - height[i]~.

Do pointers, running ~maxL~ / ~maxR~:

- ==Jis side ki bar chhoti hai usi ko process karo== — uska level pakka ho chuka hai
- ~bound - height~ add karo, pointer badhao

O(n) time, O(1) space.`,
        explanation: `### Problem in one line

Given ~height = [0,1,0,2,1,0,1,3,2,1,2,1]~, how much rain water sits in the gaps?
Answer: 6 units.

### The boring way

- For each bar, scan left for the tallest wall and right for the tallest wall — O(n^2)
- Or precompute maxLeft[] and maxRight[] arrays — O(n) time but O(n) space

### The smart idea: settle the weaker side

Think of **two neighbours comparing boundary walls** after the rain: "is the tallest
wall on my side shorter than yours?" For the side with the smaller wall,
==its water level is already sealed== — the other side has something at least that
tall standing.

- Keep running ~maxL~ and ~maxR~
- If ~height[l] < height[r]~: bar ~l~'s fate depends only on ~maxL~ — settle it now
- Water += ~maxL - height[l]~, move ~l~
- Else settle the right bar with ~maxR~ the same way

### Dry run

| step | (l, r) | process | bar h | water added | total |
|---|---|---|---|---|---|
| 1 | (0,11) | L | 0 | 0 | 0 |
| 2 | (1,11) | R (tie) | 1 | 0 | 0 |
| 3 | (1,10) | L | 1 | 0 | 0 |
| 4 | (2,10) | L | 0 | 1 | 1 |
| 5 | (3,10) | R | 2 | 0 | 1 |
| 6 | (3,9) | R | 1 | 1 | 2 |
| 7 | (3,8) | R | 2 | 0 | 2 |
| 8 | (3,7) | L | 2 | 0 | 2 |
| 9 | (4,7) | L | 1 | 1 | 3 |
| 10 | (5,7) | L | 0 | 2 | 5 |
| 11 | (6,7) | L | 1 | 1 | ==6== |

(On a tie the code processes the right side — that's the else branch.)

### Steps

1. ~l = 0~, ~r = n-1~, ~maxL = maxR = water = 0~
2. If ~height[l] < height[r]~ → settle the LEFT bar
3. ~maxL = Math.max(maxL, height[l])~, then ~water += maxL - height[l]~, ~l++~
4. Else settle the RIGHT bar symmetrically with ~maxR~, ~r--~
5. Loop till ~l == r~; return ~water~

### Complexity

- **Time: O(n)** — pointers only move inward; one bar settled per step
- **Space: O(1)** — four variables, no arrays

> INTERVIEW: "Why is the smaller side safe to settle?" — a wall at least as tall as
> its own max already exists on the other side, so min(maxL, maxR) for it equals its
> own side's max. Say this and you own the problem.`,
        explanationHi: `### Ek line mein problem

~height = [0,1,0,2,1,0,1,3,2,1,2,1]~ — gaps mein kitna paani bharega? Answer: 6 units.

### Boring wala tarika

- Har bar ke liye left aur right ki tallest wall scan karo — O(n^2)
- Ya maxLeft[]/maxRight[] arrays precompute karo — O(n) time par O(n) space

### Smart idea: kamzor side pehle settle

**Do padosi baarish ke baad apni-2 walls compare kar rahe hain**: "meri taraf ki
sabse lambi wall teri taraf se chhoti hai?" Jiski side ki wall chhoti hai,
==uska paani level pehle hi pakka ho chuka hai== — kyunki doosri taraf pe kam se kam
utni lambi wall already khadi hai.

- Running ~maxL~ aur ~maxR~ rakho
- ~height[l] < height[r]~ → bar ~l~ ka fate sirf ~maxL~ pe depend karta hai — abhi
  settle karo
- Water += ~maxL - height[l]~, ~l++~
- Warna right bar ko ~maxR~ se settle karo

### Dry run

| step | (l, r) | process | bar h | water added | total |
|---|---|---|---|---|---|
| 1 | (0,11) | L | 0 | 0 | 0 |
| 2 | (1,11) | R (tie) | 1 | 0 | 0 |
| 3 | (1,10) | L | 1 | 0 | 0 |
| 4 | (2,10) | L | 0 | 1 | 1 |
| 5 | (3,10) | R | 2 | 0 | 1 |
| 6 | (3,9) | R | 1 | 1 | 2 |
| 7 | (3,8) | R | 2 | 0 | 2 |
| 8 | (3,7) | L | 2 | 0 | 2 |
| 9 | (4,7) | L | 1 | 1 | 3 |
| 10 | (5,7) | L | 0 | 2 | 5 |
| 11 | (6,7) | L | 1 | 1 | ==6== |

(Tie hone par code right side process karta hai — wohi else branch hai.)

### Steps

1. ~l = 0~, ~r = n-1~, ~maxL = maxR = water = 0~
2. ~height[l] < height[r]~ → LEFT bar settle karo
3. ~maxL = Math.max(maxL, height[l])~, phir ~water += maxL - height[l]~, ~l++~
4. Warna RIGHT bar ~maxR~ se symmetrically settle karo, ~r--~
5. ~l == r~ tak loop; ~water~ return karo

### Complexity

- **Time: O(n)** — pointers sirf andar badhte hain; har step ek bar settle
- **Space: O(1)** — chaar variables, koi array nahi

> INTERVIEW: "Chhoti side settle karna safe kyun?" — uski apni max se kam se kam
> utni lambi wall doosri taraf pe already khadi hai, to uske liye min(maxL, maxR)
> uski apni side ki max ke barabar hai. Yeh bol do to problem aapki hai.`,
        diagram: `height = [0,1,0,2,1,0,1,3,2,1,2,1]

                     █
         █  ~  ~  ~  █  █  ~  █
   █  ~  █  █  ~  █  █  █  █  █  █
   ------------------------------
   0  1  0  2  1  0  1  3  2  1  2  1

water (~) = 6 units
rule: water[i] = min(maxL, maxR) - h[i]`,
        memoryHook: `Water level at any bar = min(tallest left, tallest right). Process the weaker side first.`,
        hint: `If you know the tallest bar to the left and right of position i, how high can water sit there?`,
        tags: 'dsa, two-pointers, frequently-asked',
        difficulty: 'HARD',
        codeExample: 'public int trap(int[] height) {\n    int l = 0, r = height.length - 1;\n    int maxL = 0, maxR = 0, water = 0;\n    while (l < r) {\n        if (height[l] < height[r]) {\n            maxL = Math.max(maxL, height[l]);\n            water += maxL - height[l];\n            l++;\n        } else {\n            maxR = Math.max(maxR, height[r]);\n            water += maxR - height[r];\n            r--;\n        }\n    }\n    return water;\n}',
      },
    ],
  },
]
