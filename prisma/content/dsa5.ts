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
        question: `Kth Largest Element in a Stream (LC 703) — design add() returning the kth largest seen so far.`,
        answer: `Keep a **min-heap** that holds only the **k largest** numbers seen so far.
Its root — the smallest of that club — is exactly the kth largest.
~add(val)~: offer it, evict the smallest if size exceeds k, return ~peek()~.
==Min-heap on purpose: the kth largest is the SMALLEST of the top-k group.== O(log k) per add.`,
        answerHi: `Ek **min-heap** rakho jisme sirf **k sabse bade** numbers hon.
Root — us club ka sabse chhota member — hi kth largest hai.
~add(val)~: offer karo, size k se badhe to sabse chhota nikaal do, ~peek()~ return karo.
==kth largest wahi hai jo top-k group ka SABSE CHHOTA hai — isliye min-heap.== Har add O(log k).`,
        explanation: `### Problem in one line

Numbers keep arriving one by one (a stream). After each ~add(val)~, return the **kth largest** number seen so far. Example: k = 3, nums = [4, 5, 8, 2] → after ~add(3)~ the answer is 4.

### The boring way

- After every ~add~, **re-sort** the whole list and pick the kth from the top
- That is **O(n log n)** per add — and the stream can be millions long
- We only ever care about k numbers, yet we store and sort all n

### The smart idea: a VIP club with k seats

First the jargon: a **min-heap** always keeps its **smallest** element at the root — Java's ~PriorityQueue~ is a min-heap by default.

Now picture a **VIP club** with exactly **k seats**. The root is the weakest member inside — the bouncer watches him.

- A new number beats the root? The root is **evicted** and the newcomer takes the seat
- The club always contains the **k largest** numbers seen so far
- ==The root — smallest of the k best — is exactly the kth largest==, one ~peek()~ away
- That is why a "largest" question uses a MIN-heap. It surprises everyone at first

### Dry run

k = 3, built from nums = [4, 5, 8, 2], then add(3), add(5), add(10):

| call | heap becomes | evicted | return |
|---|---|---|---|
| init add(4) | [4] | — | — |
| init add(5) | [4, 5] | — | — |
| init add(8) | [4, 5, 8] | — | — |
| init add(2) | [4, 5, 8] | 2 | — |
| add(3) | [4, 5, 8] | 3 | **4** |
| add(5) | [5, 5, 8] | 4 | **5** |
| add(10) | [5, 8, 10] | 5 | **5** |

> WARNING: add(10) evicted a 5 and still returned 5? The heap held TWO 5s — the stream's original 5 and the one add(5) brought in. One 5 left, one stayed.

### Steps

1. Constructor: empty min-heap, then run every starting number through ~add(n)~
2. ~add(val)~: ~heap.offer(val)~
3. If ~heap.size() > k~ → ~heap.poll()~ (the smallest leaves)
4. Return ~heap.peek()~ — the kth largest

### Complexity

- **Time: O(log k)** per add — heap work only ever touches k elements, never n
- **Space: O(k)** — the club never grows past k seats

> INTERVIEW: "Why a MIN-heap for kth LARGEST?" — because we must quickly find and evict the weakest of the top-k group, and in a min-heap the weakest sits right at the root.`,
        explanationHi: `### Ek line mein problem

Numbers ek-ek karke aate rehte hain (stream). Har ~add(val)~ ke baad ab tak ka **kth largest** number return karo. Example: k = 3, nums = [4, 5, 8, 2] → ~add(3)~ ke baad answer 4.

### Boring wala tarika

- Har ~add~ ke baad poori list **re-sort** karke upar se kth number utha lo
- Har add pe **O(n log n)** — aur stream millions lamba ho sakta hai
- Humein sirf k numbers se matlab hai, par hum saare n store aur sort karte hain

### Smart idea: k seaton wala VIP club

Pehle jargon: **min-heap** mein hamesha **sabse chhota** element root pe hota hai — Java ka ~PriorityQueue~ default mein min-heap hai.

Ab ek **VIP club** socho jinke exactly **k seats** hain. Root club ka sabse kamzor member hai — bouncer ussi ko dekhta hai.

- Naya number root se bada? Root **evict**, naya member seat pe
- Club mein hamesha ab tak ke **k sabse bade** numbers hi hain
- ==Root — k best mein se sabse chhota — hi exactly kth largest hai==, ek ~peek()~ door
- Isi liye "largest" sawaal ka jawab MIN-heap hai. Pehli baar sabko surprise hota hai

### Dry run

k = 3, nums = [4, 5, 8, 2] se bana, phir add(3), add(5), add(10):

| call | heap bana | nikala | return |
|---|---|---|---|
| init add(4) | [4] | — | — |
| init add(5) | [4, 5] | — | — |
| init add(8) | [4, 5, 8] | — | — |
| init add(2) | [4, 5, 8] | 2 | — |
| add(3) | [4, 5, 8] | 3 | **4** |
| add(5) | [5, 5, 8] | 4 | **5** |
| add(10) | [5, 8, 10] | 5 | **5** |

> WARNING: add(10) ne 5 evict kiya phir bhi 5 return kiya? Heap mein DO 5 the — stream ka original 5 aur add(5) wala 5. Ek 5 gaya, ek raha.

### Steps

1. Constructor: khaali min-heap, phir har starting number ko ~add(n)~ se guzaaro
2. ~add(val)~: ~heap.offer(val)~
3. ~heap.size() > k~? → ~heap.poll()~ (sabse chhota bahar)
4. ~heap.peek()~ return karo — yahi kth largest hai

### Complexity

- **Time: O(log k)** har add pe — heap ka kaam sirf k elements tak, n tak kabhi nahi
- **Space: O(k)** — club k seats se bada kabhi nahi hota

> INTERVIEW: "kth LARGEST ke liye MIN-heap kyun?" — kyunki top-k group ka sabse kamzor member turant dhoondhkar nikaalna hai, aur min-heap mein sabse kamzor root pe hi baitha hai.`,
        diagram: `k=3, nums=[4,5,8,2], then add(3), add(5), add(10)

add 4 : [4]
add 5 : [4,5]
add 8 : [4,5,8]        <- club full (k=3)
add 2 : [2,4,5,8] -> evict 2 -> [4,5,8]
add(3): [3,4,5,8] -> evict 3 -> [4,5,8] -> 4
add(5): [4,5,5,8] -> evict 4 -> [5,5,8] -> 5
add(10): [5,5,8,10] -> evict 5 -> [5,8,10] -> 5`,
        memoryHook: `A bouncer list of size k — the bouncer (the smallest VIP) IS the kth largest.`,
        hint: `Of the k largest numbers, which ONE do you need on instant dial?`,
        tags: 'dsa, heap',
        difficulty: 'EASY',
        codeExample:
          'class KthLargest {\n    private final PriorityQueue<Integer> heap = new PriorityQueue<>(); // min-heap\n    private final int k;\n\n    public KthLargest(int k, int[] nums) {\n        this.k = k;\n        for (int n : nums) add(n);\n    }\n\n    public int add(int val) {\n        heap.offer(val);\n        if (heap.size() > k) heap.poll(); // evict smallest\n        return heap.peek();               // kth largest\n    }\n}',
      },
      {
        question: `Last Stone Weight (LC 1046) — repeatedly smash the two heaviest stones; return the last weight (or 0).`,
        answer: `**Max-heap** (Java has none built in — reverse the comparator: ~(a, b) -> b - a~).
Loop: poll the two heaviest ~y~ and ~x~; if ~y != x~, push ~y - x~ back in.
Repeat until one stone (or none) remains — return it, or 0.
==Every round the heap hands you the current top two — O(n log n).==`,
        answerHi: `**Max-heap** (Java mein built-in nahi — comparator ulta karo: ~(a, b) -> b - a~).
Loop: do sabse bhaari ~y~, ~x~ poll karo; ~y != x~ to ~y - x~ wapas push karo.
Ek (ya zero) stone bachne tak repeat — wahi return, warna 0.
==Har round heap current do sabse upar wale de deta hai — O(n log n).==`,
        explanation: `### Problem in one line

Smash the two **heaviest** stones again and again. Heavier ~y~, lighter ~x~: both are destroyed and the leftover ~y - x~ goes back into the pile. One stone left (or none) → return its weight, else 0. Example: [2,7,4,1,8,1] → **1**.

### The boring way

- After every smash, **scan the whole array** to find the two biggest again
- n rounds × O(n) scan = **O(n^2)**
- Works, but the interviewer wants the structure that already "knows" the max

### The smart idea: a wrestling arena

A **max-heap** is the min-heap's mirror twin: the **largest** element sits at the root. Java has no built-in max-heap — you make one with ~new PriorityQueue<>((a, b) -> b - a)~.

Now picture a **wrestling arena**. The heap is the ranking board: the strongest fighters are always on top.

- Each round: the two strongest fight; the survivor (~y - x~) **rejoins the arena**
- Equal weights? Both vanish — nothing rejoins
- ==After every fight the heap re-ranks itself, so the next two champions are always one poll away==

### Dry run

stones = [2, 7, 4, 1, 8, 1]:

| round | two heaviest | survivor | heap after |
|---|---|---|---|
| 1 | 8, 7 | 1 | 4, 2, 1, 1, 1 |
| 2 | 4, 2 | 2 | 2, 1, 1, 1 |
| 3 | 2, 1 | 1 | 1, 1, 1 |
| 4 | 1, 1 | 0 (both gone) | 1 |

One stone left: **answer = 1**.

### Steps

1. Build a max-heap and offer every stone
2. While more than one stone: ~y = poll()~, ~x = poll()~ (the two heaviest)
3. If ~y != x~, offer ~y - x~ back
4. Return ~heap.peek()~ if anything remains, else 0

### Complexity

- **Time: O(n log n)** — up to n rounds, each poll/offer costs O(log n)
- **Space: O(n)** — the heap starts with all stones

> INTERVIEW: "Why ~(a, b) -> b - a~, and is it safe?" — it flips the comparison so the biggest rises to the top. With extreme int values the subtraction can overflow; ~Integer.compare(b, a)~ is the overflow-proof form.`,
        explanationHi: `### Ek line mein problem

Do **sabse bhaari** stones ko baar-baar takrao. Bada ~y~, chhota ~x~: dono destroy, bacha hua ~y - x~ wapas pile mein. Ek stone bache (ya koi nahi) → uska weight return, warna 0. Example: [2,7,4,1,8,1] → **1**.

### Boring wala tarika

- Har smash ke baad do sabse bade dhoondhne ke liye **poora array scan** karo
- n rounds × O(n) scan = **O(n^2)**
- Chal jayega, par interviewer woh structure chahta hai jo max ko pehle se "jaanta" ho

### Smart idea: wrestling arena

**Max-heap** min-heap ka mirror twin hai: **sabse bada** element root pe. Java mein built-in max-heap nahi hota — ~new PriorityQueue<>((a, b) -> b - a)~ se banao.

Ab ek **wrestling arena** socho. Heap ranking board hai: sabse strong fighters hamesha upar.

- Har round: do sabse strong ladte hain; survivor (~y - x~) arena mein **wapas**
- Barabar weight? Dono gayab — wapas kuch nahi aata
- ==Har ladai ke baad heap khud re-rank hota hai, agli round ke do champion ek poll door==

### Dry run

stones = [2, 7, 4, 1, 8, 1]:

| round | do sabse bade | survivor | heap baad mein |
|---|---|---|---|
| 1 | 8, 7 | 1 | 4, 2, 1, 1, 1 |
| 2 | 4, 2 | 2 | 2, 1, 1, 1 |
| 3 | 2, 1 | 1 | 1, 1, 1 |
| 4 | 1, 1 | 0 (dono gayab) | 1 |

Ek stone bacha: **answer = 1**.

### Steps

1. Max-heap banao, har stone offer karo
2. Jab tak ek se zyada stones: ~y = poll()~, ~x = poll()~ (do sabse bhaari)
3. ~y != x~ to ~y - x~ wapas offer karo
4. Heap mein kuch bacha to ~peek()~, warna 0 return

### Complexity

- **Time: O(n log n)** — n tak rounds, har poll/offer O(log n)
- **Space: O(n)** — shuru mein heap mein saare stones

> INTERVIEW: "~(a, b) -> b - a~ kyun, aur safe hai?" — comparison flip hota hai to sabse bada upar chadhta hai. Extreme int values pe subtraction overflow kar sakta hai; ~Integer.compare(b, a)~ overflow-proof form hai.`,
        diagram: `stones = [2,7,4,1,8,1]

heap: 8 7 4 2 1 1
smash 8,7 → 1 left  → heap: 4 2 1 1 1
smash 4,2 → 2 left  → heap: 2 1 1 1
smash 2,1 → 1 left  → heap: 1 1 1
smash 1,1 → 0       → heap: 1
answer 1`,
        memoryHook: `Biggest two fight, the survivor rejoins — the heap referees every round.`,
        hint: `Which structure hands you the current two largest instantly, with cheap re-inserts?`,
        tags: 'dsa, heap',
        difficulty: 'EASY',
        codeExample:
          'public int lastStoneWeight(int[] stones) {\n    PriorityQueue<Integer> heap =\n        new PriorityQueue<>((a, b) -> b - a); // max-heap\n    for (int s : stones) heap.offer(s);\n\n    while (heap.size() > 1) {\n        int y = heap.poll(), x = heap.poll(); // two heaviest\n        if (y != x) heap.offer(y - x);\n    }\n    return heap.isEmpty() ? 0 : heap.peek();\n}',
      },
      {
        question: `K Closest Points to Origin (LC 973) — return the k points nearest to (0,0).`,
        answer: `Keep a **max-heap of size k** keyed on **squared distance** (no sqrt needed).
Offer each point; when size exceeds k, poll the **farthest** — only the k closest survive.
==Squared distance keeps the same order and stays integer-exact.==
O(n log k) time, O(k) space.`,
        answerHi: `**Size-k max-heap** rakho, key = **squared distance** (sqrt nahi chahiye).
Har point offer karo; size k se badhe to **sabse door** wala poll karo — k closest hi bachte hain.
==Squared distance order same rakhta hai, integer-exact bhi.==
O(n log k) time, O(k) space.`,
        explanation: `### Problem in one line

Given points like ~[[1,3], [-2,2], [5,8], [0,1]]~ and ~k = 2~, return the 2 points nearest to the origin (0,0). Here: ~[[-2,2], [0,1]]~.

### The boring way

- Compute every distance, **sort all n points**, take the first k — O(n log n)
- You also drag all n points through memory even though only k matter
- Instinct says "min-heap of distances" — but then all n points still enter the heap

### The smart idea: a club that kicks out the farthest

The same **VIP club** trick as Kth Largest in a Stream — only the bouncer's rule changes:

- The heap holds at most **k** points, keyed by squared distance, as a **max-heap**
- New point arrives → offer it → size over k? ==Poll the FARTHEST — the max-heap root makes the farthest the easiest to evict==
- Whoever survives every eviction round is close enough to keep
- **No sqrt needed**: a bigger squared distance means a bigger distance — order is preserved and the math stays integer-exact

### Dry run

points = [[1,3], [-2,2], [5,8], [0,1]], k = 2. Squared distances: 10, 8, 89, 1.

| point | d² | heap (size ≤ 2) | evicted |
|---|---|---|---|
| [1,3] | 10 | [1,3] | — |
| [-2,2] | 8 | [1,3], [-2,2] | — |
| [5,8] | 89 | [1,3], [-2,2] | [5,8] (89, farthest) |
| [0,1] | 1 | [-2,2], [0,1] | [1,3] (10) |

Result: ~[[-2,2], [0,1]]~ ✓

### Steps

1. Create a max-heap of ~int[]~ points; the comparator ranks bigger squared distance first
2. For each point: ~offer(p)~
3. If ~heap.size() > k~ → ~poll()~ (the farthest leaves)
4. Return ~heap.toArray(new int[0][])~

### Complexity

- **Time: O(n log k)** — n offers, each sift touches at most log k (the heap never exceeds k+1)
- **Space: O(k)** — the heap never holds more than k points

> INTERVIEW: "Why not just sort?" — sorting is O(n log n) and moves all n points around; the size-k heap does log k work per point and keeps only k in memory. Huge n, small k — that is a real win.`,
        explanationHi: `### Ek line mein problem

Points diye hain jaise ~[[1,3], [-2,2], [5,8], [0,1]]~ aur ~k = 2~. Origin (0,0) ke sabse paas wale 2 points return karo. Yahan: ~[[-2,2], [0,1]]~.

### Boring wala tarika

- Har distance nikaalo, **saare n points sort** karo, pehle k utha lo — O(n log n)
- Sirf k points chahiye, phir bhi saare n memory mein ghumte hain
- Dil kehta hai "min-heap of distances" — par phir bhi saare n points heap mein ghusenge

### Smart idea: sabse door ko evict karne wala club

Kth Largest in a Stream wala hi **VIP club** trick — bas bouncer ka rule badla hai:

- Heap mein max **k** points, key = squared distance, **max-heap** bana ke
- Naya point aaya → offer → size k se badha? ==SABSE DOOR wala poll — max-heap root farthest ko evict karna sabse easy bana deta hai==
- Har eviction round se jo bach gaya, wahi kaafi close hai
- **sqrt nahi chahiye**: bada squared distance matlab bada distance — order same, math integer-exact

### Dry run

points = [[1,3], [-2,2], [5,8], [0,1]], k = 2. Squared distances: 10, 8, 89, 1.

| point | d² | heap (size ≤ 2) | nikala |
|---|---|---|---|
| [1,3] | 10 | [1,3] | — |
| [-2,2] | 8 | [1,3], [-2,2] | — |
| [5,8] | 89 | [1,3], [-2,2] | [5,8] (89, sabse door) |
| [0,1] | 1 | [-2,2], [0,1] | [1,3] (10) |

Result: ~[[-2,2], [0,1]]~ ✓

### Steps

1. ~int[]~ points ka max-heap banao; comparator bada squared distance pehle rakhe
2. Har point ke liye: ~offer(p)~
3. ~heap.size() > k~? → ~poll()~ (sabse door nikla)
4. ~heap.toArray(new int[0][])~ return karo

### Complexity

- **Time: O(n log k)** — n offers, har sift max log k (heap k+1 se bada nahi hota)
- **Space: O(k)** — heap mein kabhi k se zyada points nahi

> INTERVIEW: "Seedha sort kyun nahi?" — sorting O(n log n) hai aur saare n points ghumaati hai; size-k heap har point pe log k kaam karta hai aur sirf k memory mein rakhta hai. Bada n, chhota k — asli jeet yahi hai.`,
        diagram: `points: [[1,3],[-2,2],[5,8],[0,1]], k=2
d²:       10        8        89      1

max-heap (keep 2):
 add(10) → [10]
 add(8)  → [10,8]
 add(89) → evict 89 → [10,8]
 add(1)  → evict 10 → [8,1]
answer: [[-2,2],[0,1]]`,
        memoryHook: `Keep kicking out the farthest — whoever survives is close enough.`,
        hint: `To keep the k closest, which point must be the easiest to evict?`,
        tags: 'dsa, heap, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int[][] kClosest(int[][] points, int k) {\n    // max-heap on squared distance, capped at k\n    PriorityQueue<int[]> heap =\n        new PriorityQueue<>((a, b) -> (b[0]*b[0] + b[1]*b[1]) - (a[0]*a[0] + a[1]*a[1]));\n    for (int[] p : points) {\n        heap.offer(p);\n        if (heap.size() > k) heap.poll(); // evict farthest\n    }\n    return heap.toArray(new int[0][]);\n}',
      },
      {
        question: `Kth Largest Element in an Array (LC 215) — find the kth largest element (not a stream).`,
        answer: `Three ways to present:
- **Size-k min-heap** streamed over the array — O(n log k), O(k) space (code below)
- **Sort** and pick index n-k — O(n log n), simplest to say
- **Quickselect** — average O(n), worst O(n^2), in-place — the upgrade interviewers love
==Say heap first, then offer quickselect as the average-O(n) follow-up.==`,
        answerHi: `Teen tarike batane layak:
- **Size-k min-heap**, array ko usme se guzaaro — O(n log k), O(k) space (neeche ka code)
- **Sort** karke index n-k utha lo — O(n log n), bolne mein sabse simple
- **Quickselect** — average O(n), worst O(n^2), in-place — interviewer ko yahi upgrade pasand hai
==Pehle heap bolo, phir quickselect average-O(n) upgrade ke roop mein offer karo.==`,
        explanation: `### Problem in one line

~nums = [3,2,1,5,6,4]~, ~k = 2~ → the 2nd largest element. Sorted view: 6 5 4 3 2 1 → answer **5**. (Not a stream this time — the whole array is handed to you at once.)

### The boring way

- **Sort** everything and take index ~n - k~: O(n log n)
- Fine, but again only k elements matter — sorting all n is overkill
- It also cannot answer follow-ups like "what if the data is a stream?"

### The smart idea: the same VIP club, one parade

It is literally the Kth-Largest-in-a-Stream trick — just walk the whole array through the club once.

- A min-heap capped at **k**; the root is the weakest VIP = the kth largest
- ==Each number either enters the club (kicking out someone weaker) or is ignored entirely==
- Interview bonus: **Quickselect** — partition like quicksort but recurse into only ONE side; average O(n), worst O(n^2)
- Name-drop **median-of-medians** for a guaranteed O(n) worst case — pure bonus points

### Dry run

nums = [3,2,1,5,6,4], k = 2 (min-heap, max size 2):

| offer | heap (size ≤ 2) | evicted |
|---|---|---|
| 3 | [3] | — |
| 2 | [2, 3] | — |
| 1 | [2, 3] | 1 |
| 5 | [3, 5] | 2 |
| 6 | [5, 6] | 3 |
| 4 | [5, 6] | 4 |

~heap.peek()~ = **5** ✓ (sorted: 6 5 4 3 2 1 → 2nd largest = 5)

### Steps

1. Create an empty min-heap
2. For each number: ~offer~ it
3. If size exceeds k → ~poll()~ the smallest
4. After the loop, ~peek()~ is the kth largest

### Complexity

- **Time: O(n log k)** — n offers, each costs at most log k
- **Space: O(k)** — the heap holds k numbers, never more

> INTERVIEW: "Can you beat O(n log k)?" — yes: quickselect averages O(n) (worst O(n^2); median-of-medians guarantees O(n) but is rarely worth coding live).`,
        explanationHi: `### Ek line mein problem

~nums = [3,2,1,5,6,4]~, ~k = 2~ → doosra sabse bada element. Sorted view: 6 5 4 3 2 1 → answer **5**. (Is baar stream nahi — poora array ek saath milta hai.)

### Boring wala tarika

- Sab kuch **sort** karke index ~n - k~ utha lo: O(n log n)
- Chal jata hai, par phir sirf k elements matter karte hain — poora n sort karna overkill hai
- Follow-ups ka jawab bhi nahi deta jaise "agar data stream hota to?"

### Smart idea: wahi VIP club, ek parade

Yeh bilkul Kth-Largest-in-a-Stream wala trick hai — bas poore array ko club se ek baar guzaar do.

- Min-heap, cap **k**; root = sabse kamzor VIP = kth largest
- ==Har number ya to club mein enter karta hai (kisi kamzor ko dhakka maar ke) ya poora ignore hota hai==
- Interview bonus: **Quickselect** — quicksort jaisa partition par sirf EK side recurse; average O(n), worst O(n^2)
- **Median-of-medians** ka naam le lo guaranteed O(n) worst case ke liye — pure bonus points

### Dry run

nums = [3,2,1,5,6,4], k = 2 (min-heap, max size 2):

| offer | heap (size ≤ 2) | nikala |
|---|---|---|
| 3 | [3] | — |
| 2 | [2, 3] | — |
| 1 | [2, 3] | 1 |
| 5 | [3, 5] | 2 |
| 6 | [5, 6] | 3 |
| 4 | [5, 6] | 4 |

~heap.peek()~ = **5** ✓ (sorted: 6 5 4 3 2 1 → 2nd largest = 5)

### Steps

1. Khaali min-heap banao
2. Har number: ~offer~ karo
3. Size k se badha? → sabse chhota ~poll()~
4. Loop ke baad ~peek()~ hi kth largest hai

### Complexity

- **Time: O(n log k)** — n offers, har ek max log k
- **Space: O(k)** — heap mein k numbers, usse zyada kabhi nahi

> INTERVIEW: "O(n log k) se better?" — haan: quickselect average O(n) deta hai (worst O(n^2); median-of-medians O(n) guarantee karta hai par live code karne layak shayad hi ho).`,
        diagram: `nums = [3,2,1,5,6,4], k = 2   (min-heap)

offer 3 -> [3]
offer 2 -> [2,3]
offer 1 -> [1,2,3] size>2 -> poll 1 -> [2,3]
offer 5 -> [2,3,5] size>2 -> poll 2 -> [3,5]
offer 6 -> [3,5,6] size>2 -> poll 3 -> [5,6]
offer 4 -> [4,5,6] size>2 -> poll 4 -> [5,6]

peek = 5   (sorted: 6 5 4 3 2 1 -> 2nd largest = 5)`,
        memoryHook: `Heap for streams, sort for simplicity, quickselect for average O(n).`,
        hint: `Cap a min-heap at k and stream the array through it — what does the root represent at the end?`,
        tags: 'dsa, heap, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int findKthLargest(int[] nums, int k) {\n    PriorityQueue<Integer> heap = new PriorityQueue<>(); // min-heap\n    for (int n : nums) {\n        heap.offer(n);\n        if (heap.size() > k) heap.poll();\n    }\n    return heap.peek();\n}',
      },
      {
        question: `Task Scheduler (LC 621) — minimum time to finish tasks given a cooldown n between identical tasks (idle slots allowed).`,
        answer: `Count frequencies. Let ~maxFreq~ = highest count, ~maxCount~ = how many tasks tie at it.
==Answer: max(tasks.length, (maxFreq - 1) * (n + 1) + maxCount).==
The busiest task builds (maxFreq - 1) blocks of size (n + 1); the final block holds all ~maxCount~ ties.
No simulation needed — the formula is the interview answer.`,
        answerHi: `Frequencies gino. ~maxFreq~ = sabse bada count, ~maxCount~ = us pe kitne tasks tie hain.
==Answer: max(tasks.length, (maxFreq - 1) * (n + 1) + maxCount).==
Sabse busy task (maxFreq - 1) blocks of size (n + 1) banati hai; last block saare ~maxCount~ ties.
Simulation nahi — formula hi interview ka answer hai.`,
        explanation: `### Problem in one line

Run tasks A–Z; the same task must wait ~n~ cooldown slots before it repeats, and idle slots count as time. For ~[A,A,A,B,B,B]~ with ~n = 2~ the minimum is **8** slots.

### The boring way

- Simulate: max-heap of counts, pop tasks round by round, insert idle slots
- Correct, but proportional to total time — and easy to get wrong live
- The interviewer is really fishing for the formula

### The smart idea: the star act draws the schedule

Think of a **music festival**. The star act (A, playing 3 sets with cooldown 2) forces the layout: A _ _ A _ _ A. ==That skeleton is fixed — nothing can shrink it, everyone else just fills the gaps.==

- The star creates ~(maxFreq - 1)~ gaps of size ~(n + 1)~ (one set + n cooldown, repeated)
- Other tasks are **filler bands** — they pour into the empty slots
- If fillers overflow the gaps, no idle slots remain → the answer is just ~tasks.length~
- Final answer: ~max(tasks.length, (maxFreq - 1) * (n + 1) + maxCount)~, where ~maxCount~ = tasks tied at the top frequency (they crowd the final block)

### Dry run

tasks = [A,A,A,B,B,B], n = 2. Frequencies: A → 3, B → 3. So maxFreq = 3, maxCount = 2.

~~~
(maxFreq - 1) * (n + 1) + maxCount
= (3 - 1) * (2 + 1) + 2
= 2 * 3 + 2 = 8

time = max(6, 8) = 8

A B _ | A B _ | A B
~~~

If B appeared only twice (no tie): (3 - 1) * 3 + 1 = 7 slots.

### Steps

1. Count each task's frequency in ~freq[26]~
2. Track ~maxFreq~ (highest count) and ~maxCount~ (how many tasks hit it)
3. Apply the formula: ~max(tasks.length, (maxFreq - 1) * (n + 1) + maxCount)~
4. Done — no heap, no simulation

### Complexity

- **Time: O(n)** — one pass to count, one pass over the 26 letters
- **Space: O(1)** — a fixed 26-slot array

> INTERVIEW: "Why the max with tasks.length?" — with many distinct tasks the gaps overflow and no idling happens, so the answer is just the number of tasks. The formula only kicks in when the top task forces idle slots.`,
        explanationHi: `### Ek line mein problem

Tasks A–Z chalao; same task ko dobara chalne se pehle ~n~ cooldown slots ka intezaar, aur idle slots bhi time mein ginte hain. ~[A,A,A,B,B,B]~ aur ~n = 2~ ke liye minimum **8** slots.

### Boring wala tarika

- Simulation: counts ka max-heap, round-by-round tasks pop karo, idle slots ghusaao
- Sahi hai, par total time ke proportion mein — aur live mein galat hone ke chances zyada
- Interviewer asal mein formula hi maang raha hai

### Smart idea: star act schedule banati hai

Ek **music festival** socho. Star act (A, cooldown 2 ke saath 3 sets) layout force karti hai: A _ _ A _ _ A. ==Yeh skeleton fixed hai — ise koi chhota nahi kar sakta, baaki sab bas gaps bharte hain.==

- Star ~(maxFreq - 1)~ gaps of size ~(n + 1)~ banati hai (ek set + n cooldown, repeat)
- Baaki tasks **filler bands** hain — wo khaali slots mein bhar jaate hain
- Fillers se gaps overflow ho jayein to idle zero → answer bas ~tasks.length~
- Final: ~max(tasks.length, (maxFreq - 1) * (n + 1) + maxCount)~, jahan ~maxCount~ = top frequency pe tied tasks (wo last block ko bharte hain)

### Dry run

tasks = [A,A,A,B,B,B], n = 2. Frequencies: A → 3, B → 3. To maxFreq = 3, maxCount = 2.

~~~
(maxFreq - 1) * (n + 1) + maxCount
= (3 - 1) * (2 + 1) + 2
= 2 * 3 + 2 = 8

time = max(6, 8) = 8

A B _ | A B _ | A B
~~~

Agar B sirf 2 baar hota (no tie): (3 - 1) * 3 + 1 = 7 slots.

### Steps

1. ~freq[26]~ mein har task ki frequency gino
2. ~maxFreq~ (sabse bada count) aur ~maxCount~ (kitne tasks us pe) track karo
3. Formula lagao: ~max(tasks.length, (maxFreq - 1) * (n + 1) + maxCount)~
4. Bas — na heap, na simulation

### Complexity

- **Time: O(n)** — counting ka ek pass, 26 letters ka ek pass
- **Space: O(1)** — fixed 26-slot array

> INTERVIEW: "tasks.length ke saath max kyun?" — kaafi distinct tasks hone pe gaps overflow ho jaate hain, idle zero, to answer = tasks ki ginti. Formula tabhi kaam aata hai jab top task idle slots force kare.`,
        diagram: `tasks = A A A B B B, n = 2

A B _   A B _   A B
↑ cooldown n=2 → blocks of size 3

maxFreq=3, maxCount=2
= max(6, (3-1)*(2+1) + 2) = max(6, 8) = 8
A B idle A B idle A B → 8 slots`,
        memoryHook: `The busiest task builds the skeleton; everyone else just fills the holes.`,
        hint: `The top task runs f times with n cooldown gaps — how many slots does that skeleton force?`,
        tags: 'dsa, heap, greedy',
        difficulty: 'MEDIUM',
        codeExample:
          'public int leastInterval(char[] tasks, int n) {\n    int[] freq = new int[26];\n    for (char t : tasks) freq[t - \'A\']++;\n    int maxFreq = 0, maxCount = 0;\n    for (int f : freq) {\n        if (f > maxFreq) { maxFreq = f; maxCount = 1; }\n        else if (f == maxFreq) maxCount++;\n    }\n    return Math.max(tasks.length, (maxFreq - 1) * (n + 1) + maxCount);\n}',
      },
      {
        question: `Design Twitter (LC 355) — postTweet, getNewsFeed (10 most recent from self + followees), follow, unfollow.`,
        answer: `Two maps: ~userId → Set~ of followees, and ~userId → List~ of tweets (global timestamp, newest at head).
~getNewsFeed~: gather self + followees, seed a **max-heap by time** with each list's head, then poll-push 10 times.
==Each list is already newest-first, so the feed is a k-way merge — zero sorting.==`,
        answerHi: `Do maps: ~userId → Set~ (followees) aur ~userId → List~ (tweets, global timestamp, naya head pe).
~getNewsFeed~: self + followees uthao, har list ke head se **time ka max-heap** banao, phir 10 baar poll-push.
==Har list pehle se newest-first hai — feed bas k-way merge hai, sorting zero.==`,
        explanation: `### Problem in one line

Build a mini Twitter: ~postTweet~, ~follow~, ~unfollow~, and ~getNewsFeed~ — the 10 most recent tweets from **yourself and everyone you follow**.

### The boring way

- One global list of all tweets
- Every feed request: filter by "do I follow the author?", sort by time, take 10
- Each call scans every tweet ever posted — it gets worse as Twitter grows

### The smart idea: merge the sorted stacks

Every user's tweet list is **already sorted** — newest first, because posting puts the tweet at the head. So:

- ==A feed is just a k-way merge: k sorted lists, always take the newest head==
- Analogy: k friends each hold a photo stack, top photo = newest. To build a timeline you only ever compare the **top photos**
- The heap holds one entry per user: ~(time, userId, index)~, max-heap on time
- Poll a tweet → push that same user's **next** tweet → repeat until you have 10
- Follows live in a **Set**: O(1) add/remove and no duplicates, ever

### Dry run

u1 follows u2, u3. Lists (newest first): u1 = [t6], u2 = [t5, t3, t1], u3 = [t4, t2].

| step | heap heads | pop | feed so far |
|---|---|---|---|
| seed | t6, t5, t4 | — | — |
| 1 | t6, t5, t4 | t6 | [t6] |
| 2 | t5, t4 | t5 (push t3) | [t6, t5] |
| 3 | t4, t3 | t4 (push t2) | [t6, t5, t4] |
| 4 | t3, t2 | t3 (push t1) | [t6, t5, t4, t3] |
| 5 | t2, t1 | t2 | [t6, t5, t4, t3, t2] |

Top of the feed: **t6 t5 t4 t3 t2** — nothing was ever sorted.

### Steps

1. ~postTweet~: prepend ~(stamp++, tweetId)~ to the user's list — newest at the head
2. ~follow / unfollow~: add or remove in the follower's Set
3. ~getNewsFeed~: gather self + followees; seed the heap with each list's head tweet
4. Poll the newest, append its id to the feed, push that user's next tweet
5. Stop at 10 tweets or when the heap empties

### Complexity

- **Time: O(F + 10 log F)** per feed — seed F heads (F = followed users, including you), then 10 cheap heap operations
- **Space: O(F)** — the heap never holds more than one entry per user

> INTERVIEW: "Prepending to an ArrayList is O(n) — is that a problem?" — you can append instead and walk each list back-to-front; posting then becomes O(1). The merge idea stays identical.`,
        explanationHi: `### Ek line mein problem

Ek chhota Twitter banao: ~postTweet~, ~follow~, ~unfollow~, aur ~getNewsFeed~ — **khud + jisko follow karte ho** unke 10 sabse naye tweets.

### Boring wala tarika

- Saare tweets ki ek global list
- Har feed request pe filter karo "kya main author ko follow karta hoon?", time se sort karo, 10 utha lo
- Har call saare tweets scan karti hai — Twitter badhta gaya, problem badhti gayi

### Smart idea: sorted stacks ka merge

Har user ki tweet list **pehle se sorted** hai — newest first, kyunki posting head pe lagti hai. To:

- ==Feed bas ek k-way merge hai: k sorted lists, hamesha newest head uthao==
- Analogy: k doston ke paas apni photo stacks hain, top photo = sabse naya. Timeline banane ke liye tum sirf **top photos** compare karte ho
- Heap mein har user ka ek entry: ~(time, userId, index)~, time pe max-heap
- Ek tweet poll → usi user ka **agla** tweet push → 10 milne tak repeat
- Follows **Set** mein: O(1) add/remove aur duplicate kabhi nahi

### Dry run

u1 follows u2, u3. Lists (newest first): u1 = [t6], u2 = [t5, t3, t1], u3 = [t4, t2].

| step | heap heads | pop | feed ab tak |
|---|---|---|---|
| seed | t6, t5, t4 | — | — |
| 1 | t6, t5, t4 | t6 | [t6] |
| 2 | t5, t4 | t5 (t3 push) | [t6, t5] |
| 3 | t4, t3 | t4 (t2 push) | [t6, t5, t4] |
| 4 | t3, t2 | t3 (t1 push) | [t6, t5, t4, t3] |
| 5 | t2, t1 | t2 | [t6, t5, t4, t3, t2] |

Feed ka top: **t6 t5 t4 t3 t2** — kuch bhi sort nahi hua.

### Steps

1. ~postTweet~: user ki list ke head pe ~(stamp++, tweetId)~ lagao — naya sabse upar
2. ~follow / unfollow~: follower ke Set mein add/remove
3. ~getNewsFeed~: self + followees uthao; har list ke head tweet se heap seed karo
4. Newest poll karo, uski id feed mein daalo, usi user ka agla tweet push karo
5. 10 tweets ya khaali heap pe ruko

### Complexity

- **Time: O(F + 10 log F)** har feed pe — F heads seed (F = followed users, tum included), phir 10 sasti heap operations
- **Space: O(F)** — heap mein har user ka max ek entry

> INTERVIEW: "ArrayList ke head pe add karna O(n) hai — problem?" — append bhi kar sakte ho aur list ko peeche se aage padh sakte ho; post phir O(1) ho jaata hai. Merge wala idea bilkul same rehta hai.`,
        diagram: `u1 follows u2, u3

u2 tweets: [t5, t3, t1]  (newest first)
u3 tweets: [t4, t2]
u1 tweets: [t6]

heap heads: t6, t5, t4
pop t6 -> (u1 has no next)
pop t5 -> push t3
pop t4 -> push t2
pop t3 -> push t1
pop t2, pop t1

feed: t6 t5 t4 t3 t2 t1   (top 5 shown)`,
        memoryHook: `Follows = Sets, tweets = newest-first lists, feed = a heap merging the heads.`,
        hint: `Each user's tweet list is already sorted — which classic technique merges k sorted streams?`,
        tags: 'dsa, heap, design',
        difficulty: 'MEDIUM',
        codeExample:
          'class Twitter {\n    private static int stamp = 0;\n    record Tweet(int time, int id) {}\n    private final Map<Integer, List<Tweet>> tweets = new HashMap<>();\n    private final Map<Integer, Set<Integer>> follows = new HashMap<>();\n\n    public void postTweet(int userId, int tweetId) {\n        tweets.computeIfAbsent(userId, k -> new ArrayList<>())\n              .add(0, new Tweet(stamp++, tweetId)); // newest at head\n    }\n\n    public List<Integer> getNewsFeed(int userId) {\n        Set<Integer> users = new HashSet<>(follows.getOrDefault(userId, Set.of()));\n        users.add(userId);\n        PriorityQueue<int[]> heap = // {time, userId, listIndex}\n            new PriorityQueue<>((a, b) -> b[0] - a[0]);\n        for (int u : users) {\n            List<Tweet> list = tweets.get(u);\n            if (list != null && !list.isEmpty())\n                heap.offer(new int[]{list.get(0).time(), u, 0});\n        }\n        List<Integer> feed = new ArrayList<>();\n        while (!heap.isEmpty() && feed.size() < 10) {\n            int[] top = heap.poll();\n            List<Tweet> list = tweets.get(top[1]);\n            feed.add(list.get(top[2]).id());\n            if (top[2] + 1 < list.size())\n                heap.offer(new int[]{list.get(top[2] + 1).time(), top[1], top[2] + 1});\n        }\n        return feed;\n    }\n\n    public void follow(int followerId, int followeeId) {\n        follows.computeIfAbsent(followerId, k -> new HashSet<>()).add(followeeId);\n    }\n\n    public void unfollow(int followerId, int followeeId) {\n        follows.getOrDefault(followerId, new HashSet<>()).remove(followeeId);\n    }\n}',
      },
      {
        question: `Find Median from Data Stream (LC 295) — running median of a stream: addNum + findMedian.`,
        answer: `Two heaps hug the middle: **max-heap** ~low~ (smaller half), **min-heap** ~high~ (larger half).
~addNum~: push into ~low~, move ~low~'s max up to ~high~, rebalance if ~high~ gets bigger.
Median: the bigger heap's root, or the average of both roots.
==Both operations O(log n); sizes never differ by more than 1.==`,
        answerHi: `Middle ke dono taraf do heaps: **max-heap** ~low~ (chhota half), **min-heap** ~high~ (bada half).
~addNum~: ~low~ mein daalo, ~low~ ka max ~high~ mein upar bhejo, ~high~ bada hua to rebalance.
Median: bade heap ka root, ya dono roots ka average.
==Dono operations O(log n); size ka fark kabhi 1 se zyada nahi.==`,
        explanation: `### Problem in one line

Numbers arrive one by one; after each ~addNum~ you must answer ~findMedian~ (the middle of the sorted numbers) instantly. Stream 5, 2, 8, 1, 9 → medians 5, 3.5, 5, 3.5, 5.

### The boring way

- Keep a sorted list; insert each number in the right place — O(n) per insert
- The median is then easy, but every insert shifts half the list
- Re-sorting on demand is even worse: O(n log n) per query

### The smart idea: a see-saw around the middle

Picture a **see-saw**. Numbers split around the middle: the smaller half piles on the left, the bigger half on the right.

- Left pile = **max-heap** ~low~ — its root is the largest of the small numbers
- Right pile = **min-heap** ~high~ — its root is the smallest of the large numbers
- ==The two roots ARE the numbers hugging the median — that is the whole trick==
- Keep the sizes balanced (differ by at most 1, ~low~ may hold the extra) and the median is one peek away

### Dry run

Stream: 5, 2, 8, 1, 9 (code order: push to ~low~, move ~low~'s max to ~high~, rebalance if ~high~ got bigger):

| add | low (max-heap) | high (min-heap) | median |
|---|---|---|---|
| 5 | [5] | [] | 5 |
| 2 | [2] | [5] | (2+5)/2 = 3.5 |
| 8 | [2, 5] | [8] | 5 |
| 1 | [1, 2] | [5, 8] | (2+5)/2 = 3.5 |
| 9 | [1, 2, 5] | [8, 9] | 5 |

Sanity check the last row: sorted [1, 2, 5, 8, 9] → middle = 5 ✓

### Steps

1. ~addNum(num)~: ~low.offer(num)~ — the newcomer starts on the left pile
2. ~high.offer(low.poll())~ — push ~low~'s max across the see-saw
3. If ~high~ became bigger than ~low~ → ~low.offer(high.poll())~ to rebalance
4. ~findMedian~: unequal sizes → the bigger root (~low.peek()~); equal → average of the two roots

### Complexity

- **Time: O(log n)** per add — a handful of heap sifts; ~findMedian~ itself is O(1)
- **Space: O(n)** — every number lives in exactly one of the two heaps

> INTERVIEW: "Why not one sorted container?" — inserting in the middle costs O(n); heaps give O(log n) because they never care about full order — only the two boundary values matter.`,
        explanationHi: `### Ek line mein problem

Numbers ek-ek karke aate hain; har ~addNum~ ke baad ~findMedian~ (sorted numbers ka middle) turant jawab dena chahiye. Stream 5, 2, 8, 1, 9 → medians 5, 3.5, 5, 3.5, 5.

### Boring wala tarika

- Sorted list rakho; har number sahi jagah insert karo — har insert O(n)
- Median phir easy hai, par har insert list ke aadhe hisse ko shift karta hai
- Har query pe re-sort karna aur bhi kharab: O(n log n)

### Smart idea: middle ke around ek see-saw

Ek **see-saw** socho. Numbers middle ke around split hain: chhota half left pe dher, bada half right pe.

- Left dher = **max-heap** ~low~ — iska root chhote numbers mein sabse bada
- Right dher = **min-heap** ~high~ — iska root bade numbers mein sabse chhota
- ==Dono roots hi median ko jakad ke baithe hain — poori trick bas yahi hai==
- Sizes balanced rakho (fark max 1, ~low~ ek extra rakh sakta hai) — median ek peek door

### Dry run

Stream: 5, 2, 8, 1, 9 (code ka order: ~low~ mein daalo, ~low~ ka max ~high~ mein, ~high~ bada hua to rebalance):

| add | low (max-heap) | high (min-heap) | median |
|---|---|---|---|
| 5 | [5] | [] | 5 |
| 2 | [2] | [5] | (2+5)/2 = 3.5 |
| 8 | [2, 5] | [8] | 5 |
| 1 | [1, 2] | [5, 8] | (2+5)/2 = 3.5 |
| 9 | [1, 2, 5] | [8, 9] | 5 |

Last row ka check: sorted [1, 2, 5, 8, 9] → middle = 5 ✓

### Steps

1. ~addNum(num)~: ~low.offer(num)~ — naya number left dher se shuru
2. ~high.offer(low.poll())~ — ~low~ ka max see-saw ke paar push karo
3. ~high~ size mein ~low~ se bada ho gaya? → ~low.offer(high.poll())~ se rebalance
4. ~findMedian~: sizes unequal → bade heap ka root (~low.peek()~); equal → dono roots ka average

### Complexity

- **Time: O(log n)** har add pe — kuch hi heap sifts; ~findMedian~ khud O(1) hai
- **Space: O(n)** — har number dono heaps mein se kisi ek mein hai

> INTERVIEW: "Ek sorted container kyun nahi?" — middle mein insertion O(n) hai; heaps O(log n) dete hain kyunki unhe full order se matlab nahi — sirf do boundary values chahiye.`,
        diagram: `stream: 5 2 8 1 9

low (max-heap)   high (min-heap)   median
[5]              []                5
[2]              [5]               3.5
[2,5]            [8]               5
[1,2]            [5,8]             3.5
[1,2,5]          [8,9]             5

small half -> [ MAX | MIN ] <- big half
                  roots = the median`,
        memoryHook: `The two roots hug the median — low's max on the left, high's min on the right.`,
        hint: `Split the numbers around the middle — which TWO boundary values do you need on speed dial?`,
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
        question: `Subsets (LC 78) — generate all subsets (the power set).`,
        answer: `Walk the array; at each number, **two branches**: include it or skip it.
Include = ~add → recurse → remove~ (the remove is the backtrack).
Every leaf (index past the end) is one subset — collect a copy.
==n numbers → 2^n leaves → O(n * 2^n).==`,
        answerHi: `Array pe chalo; har number pe **do branch**: usse lo ya chhod do.
Lena = ~add → recurse → remove~ (yahi remove backtrack hai).
Har leaf (index end ke paar) ek subset hai — copy karke collect karo.
==n numbers → 2^n leaves → O(n * 2^n).==`,
        explanation: `### Problem in one line

Return **every possible subset** of ~nums = [1, 2]~ → ~[[], [1], [2], [1,2]]~. This full collection is called the power set.

### The boring way

- Bitmasks: loop 0 to 2^n - 1, build one subset per mask — correct, same complexity
- But it is a dead end: it cannot grow into Subsets II or Combination Sum variants
- Interviewers want the **recursive template** that generalizes to all of them

### The smart idea: every element gets a yes/no vote

Think of the **maze with a chalk**: at each junction, mark your path, walk deep, then **erase the mark** and try the next path. Here each junction is one number asking a single question:

- **In or out?** Say YES: add it to the path, recurse — then ==erase it on the way back; that undo step IS backtracking==
- Say NO: recurse without it
- n numbers × 2 choices → 2^n leaves, and every leaf is a subset
- The tree of yes/no votes IS the power set

### Dry run

nums = [1, 2]:

| step | path | action |
|---|---|---|
| at 1 | [] | include 1 → [1] |
| at 2 (from [1]) | [1] | include 2 → [1,2] → leaf, collect |
| back at 2 | [1] | exclude 2 → [1] → leaf, collect |
| back at 1 | [] | exclude 1 → [] |
| at 2 (from []) | [] | include 2 → [2] → leaf, collect |
| back at 2 | [] | exclude 2 → [] → leaf, collect |

Collected: **[1,2], [1], [2], []** — all 2^2 = 4 subsets ✓

### Steps

1. Start DFS at index 0 with an empty path
2. If the index is past the end → the path is complete: save a **copy** and return
3. YES branch: ~cur.add(nums[i])~ → recurse with ~i + 1~
4. Undo: ~cur.remove(cur.size() - 1)~
5. NO branch: recurse with ~i + 1~ (same path, number skipped)

### Complexity

- **Time: O(n * 2^n)** — 2^n subsets, copying each takes up to O(n)
- **Space: O(n)** recursion depth (plus the output, which is 2^n subsets)

> INTERVIEW: "Iterative version?" — start with ~[[]]~; for each number, append it to a copy of every subset already in the list. Same O(n * 2^n), no recursion.`,
        explanationHi: `### Ek line mein problem

~nums = [1, 2]~ ke **saare possible subsets** return karo → ~[[], [1], [2], [1,2]]~. Isi poori collection ko power set kehte hain.

### Boring wala tarika

- Bitmasks: 0 se 2^n - 1 tak loop, har mask ka ek subset — sahi hai, complexity same
- Par yeh dead end hai: Subsets II ya Combination Sum variants mein grow nahi hota
- Interviewer woh **recursive template** chahta hai jo sab variants pe chalta hai

### Smart idea: har number ko haan/naa ka vote

**Chalk wale maze** ki tarah socho: har mod pe rasta mark karo, gehri taraf jao, phir **mark mitao** aur agla rasta try karo. Yahan har mod pe ek number ek hi sawaal poochta hai:

- **Andar ya bahar?** HAAN bolo: path mein add karo, recurse karo — phir ==wapas aate waqt mitao; wahi undo step backtracking HAI==
- NAA bolo: bina uske recurse karo
- n numbers × 2 choices → 2^n leaves, aur har leaf ek subset hai
- Haan/naa votes ka tree HI power set hai

### Dry run

nums = [1, 2]:

| step | path | kaam |
|---|---|---|
| 1 pe | [] | include 1 → [1] |
| 2 pe ([1] se) | [1] | include 2 → [1,2] → leaf, collect |
| wapas 2 pe | [1] | exclude 2 → [1] → leaf, collect |
| wapas 1 pe | [] | exclude 1 → [] |
| 2 pe ([] se) | [] | include 2 → [2] → leaf, collect |
| wapas 2 pe | [] | exclude 2 → [] → leaf, collect |

Collect hue: **[1,2], [1], [2], []** — kul 2^2 = 4 subsets ✓

### Steps

1. Index 0 aur khaali path se DFS shuru karo
2. Index end ke paar? → path complete: ek **copy** save karo, return
3. HAAN branch: ~cur.add(nums[i])~ → ~i + 1~ ke saath recurse
4. Undo: ~cur.remove(cur.size() - 1)~
5. NAA branch: ~i + 1~ pe recurse (path same, number skip)

### Complexity

- **Time: O(n * 2^n)** — 2^n subsets, har copy tak O(n)
- **Space: O(n)** recursion depth (output alag, jo 2^n subsets hai)

> INTERVIEW: "Iterative version?" — ~[[]]~ se shuru karo; har number pe list ke har subset ki copy mein wo number add karo. Same O(n * 2^n), recursion nahi.`,
        diagram: `nums = [1,2]

           []
         /    \\
      [1]      []
     /   \    /  \\
  [1,2] [1]  [2]  []

4 leaves = 2^2 subsets`,
        memoryHook: `Every element gets a yes/no vote — the tree of votes IS the power set.`,
        hint: `At each number you face exactly two choices — what are they?`,
        tags: 'dsa, backtracking, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<List<Integer>> subsets(int[] nums) {\n    List<List<Integer>> res = new ArrayList<>();\n    dfs(nums, 0, new ArrayList<>(), res);\n    return res;\n}\n\nprivate void dfs(int[] nums, int i, List<Integer> cur, List<List<Integer>> res) {\n    if (i == nums.length) { res.add(new ArrayList<>(cur)); return; }\n    cur.add(nums[i]);                  // include\n    dfs(nums, i + 1, cur, res);\n    cur.remove(cur.size() - 1);        // un-choose\n    dfs(nums, i + 1, cur, res);        // exclude\n}',
      },
      {
        question: `Combination Sum (LC 39) — find combinations summing to target; each number may be reused unlimited times.`,
        answer: `DFS with a **start index**; loop ~i~ from ~start~ onwards.
Take ~candidates[i]~, recurse from **the same i** (reuse allowed), pass ~target - c[i]~.
~target == 0~ → collect the path; ~target < 0~ → prune.
==Start index kills twin combos: [2,3] and [3,2] cannot both appear.==`,
        answerHi: `**Start index** ke saath DFS; ~i~ ko ~start~ se chalao.
~candidates[i]~ lo, **usi i se** recurse karo (reuse allowed), ~target - c[i]~ pass karo.
~target == 0~ → path collect; ~target < 0~ → branch kaato.
==Start index twin combos maarta hai: [2,3] aur [3,2] dono kabhi nahi.==`,
        explanation: `### Problem in one line

~candidates = [2,3,6,7], target = 7~ → return the combinations that sum to 7, **reusing each number as often as you like**. Answer: ~[[2,2,3], [7]]~.

### The boring way

- Try every multiset of candidates blindly — the search space explodes
- Without a start index you generate permutations too: [2,3] AND [3,2], then dedupe at the end
- Dedupe-after-the-fact works, but it is slow and ugly to defend in an interview

### The smart idea: chalk in the maze, never walk backwards

Backtracking = the **maze with chalk**: pick a path, mark it, go deep; dead end? Erase, try the next door. Two extra rules make this problem behave:

- The **start index** means "doors behind me are closed" — you only pick candidates at position ~i~ or later
- ==Reuse is allowed → recurse from the SAME i; ban reuse → recurse from i + 1==
- ~target~ shrinks with every pick: hits 0 → collect the path; goes negative → erase and step back
- Sorting first would let you break early on overshoot (this code simply relies on the target < 0 check)

### Dry run

candidates = [2,3,6,7], target = 7:

| path | target left | what happens |
|---|---|---|
| [] | 7 | pick 2 |
| [2] | 5 | pick 2 again (reuse!) |
| [2,2] | 3 | pick 2 |
| [2,2,2] | 1 | children all overshoot → backtrack |
| [2,2] | 3 | pick 3 → target 0 |
| [2,2,3] | 0 | **collect!** |
| [2] | 5 | 3 → [2,3] rem 2 → dead ends |
| [3] | 4 | [3,3] rem 1 → dead ends |
| [6] | 1 | dead ends |
| [7] | 0 | **collect!** |

Answer: **[[2,2,3], [7]]** ✓

### Steps

1. DFS with ~start~, ~target~ and the current path
2. ~target == 0~ → save a copy of the path, return
3. ~target < 0~ → dead end, return (prune)
4. Loop ~i~ from ~start~: push ~c[i]~, recurse with **the same i** and ~target - c[i]~ (reuse)
5. Pop — erase the chalk — try the next candidate

### Complexity

- **Time: O(n^(T/M))** — up to n branches per level, depth up to T/M (T = target, M = smallest candidate); exponential overall
- **Space: O(T/M)** recursion depth (output excluded)

> INTERVIEW: "What changes if each number may be used only once?" — recurse with ~i + 1~ instead of ~i~. That single +1 is the whole difference (and turns it into Combination Sum II).`,
        explanationHi: `### Ek line mein problem

~candidates = [2,3,6,7], target = 7~ → 7 tak sum karne wale combinations return karo, **har number jitni baar chaaho reuse kar sakte ho**. Answer: ~[[2,2,3], [7]]~.

### Boring wala tarika

- Har multiset blind try karo — search space explode ho jaata hai
- Start index ke bina permutations bhi banenge: [2,3] AUR [3,2], phir end mein dedupe
- Baad mein dedupe chalta hai, par slow hai aur interview mein defend karna mushkil

### Smart idea: maze mein chalk, peeche kabhi nahi

Backtracking = **chalk wala maze**: rasta chuno, mark karo, gehra jao; dead end? Mitao, agla darwaza try karo. Do extra rules isse sambhaal lete hain:

- **Start index** ka matlab "mere peeche wale darwaze band hain" — sirf position ~i~ ya uske baad wale candidates uthaoge
- ==Reuse allowed → USI i se recurse; reuse banned → i + 1 se==
- ~target~ har pick pe chhota hota hai: 0 pe pahuncha → path collect; negative gaya → mitao, ek kadam peeche
- Pehle sort kar lo to overshoot pe early break milta hai (yeh code target < 0 check pe chalta hai)

### Dry run

candidates = [2,3,6,7], target = 7:

| path | target bacha | kya hua |
|---|---|---|
| [] | 7 | 2 liya |
| [2] | 5 | phir se 2 (reuse!) |
| [2,2] | 3 | 2 liya |
| [2,2,2] | 1 | aage sab overshoot → backtrack |
| [2,2] | 3 | 3 liya → target 0 |
| [2,2,3] | 0 | **collect!** |
| [2] | 5 | 3 → [2,3] rem 2 → dead ends |
| [3] | 4 | [3,3] rem 1 → dead ends |
| [6] | 1 | dead ends |
| [7] | 0 | **collect!** |

Answer: **[[2,2,3], [7]]** ✓

### Steps

1. ~start~, ~target~ aur current path ke saath DFS
2. ~target == 0~ → path ki copy save karo, return
3. ~target < 0~ → dead end, return (prune)
4. ~i~ ko ~start~ se loop: ~c[i]~ push, **usi i** aur ~target - c[i]~ ke saath recurse (reuse)
5. Pop — chalk mitao — agla candidate try karo

### Complexity

- **Time: O(n^(T/M))** — har level pe n tak branches, depth T/M tak (T = target, M = smallest candidate); overall exponential
- **Space: O(T/M)** recursion depth (output alag)

> INTERVIEW: "Agar har number sirf EK baar use ho sake?" — ~i~ ki jagah ~i + 1~ se recurse karo. Bas itna sa +1 hi poora difference hai (ban jaata hai Combination Sum II).`,
        diagram: `candidates = [2,3,6,7], target = 7

[2] rem 5
 |- [2,2] rem 3
 |   |- [2,2,2] rem 1 -> dead
 |   '- [2,2,3] rem 0  * collect
 '- [2,3] rem 2 -> dead ends
[3] rem 4
 '- [3,3] rem 1 -> dead ends
[6] rem 1 -> dead ends
[7] rem 0  * collect

answers: [2,2,3], [7]`,
        memoryHook: `Reuse allowed → stay at i; move to i + 1 only when reuse is banned.`,
        hint: `What does the start index guarantee about pairs like [2,3] vs [3,2]?`,
        tags: 'dsa, backtracking, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<List<Integer>> combinationSum(int[] candidates, int target) {\n    List<List<Integer>> res = new ArrayList<>();\n    dfs(candidates, 0, target, new ArrayDeque<>(), res);\n    return res;\n}\n\nprivate void dfs(int[] c, int start, int target, Deque<Integer> cur, List<List<Integer>> res) {\n    if (target == 0) { res.add(new ArrayList<>(cur)); return; }\n    if (target < 0) return;\n    for (int i = start; i < c.length; i++) {\n        cur.push(c[i]);\n        dfs(c, i, target - c[i], cur, res); // i (not i+1): reuse allowed\n        cur.pop();\n    }\n}',
      },
      {
        question: `Permutations (LC 46) — generate all orderings of distinct integers.`,
        answer: `DFS with a ~used[]~ array — **no start index**, because order matters.
Pick any unused element: mark ~used~, append, recurse, then unmark and remove.
Path length reaches n → collect a copy. **O(n * n!)**.`,
        answerHi: `~used[]~ array ke saath DFS — **start index nahi**, kyunki order matter karta hai.
Koi bhi unused element: ~used~ mark karo, append karo, recurse karo, phir unmark + remove.
Path length n tak → copy collect. **O(n * n!)**.`,
        explanation: `### Problem in one line

~nums = [1,2,3]~ → return **every ordering**: [1,2,3], [1,3,2], [2,1,3], [2,3,1], [3,1,2], [3,2,1]. Six of them = 3!.

### The boring way

- Nested loops n levels deep — you cannot even write them when n changes
- Random shuffling until you stumble on all n! orderings — counting duplicates is hopeless
- Recursion is the only sane tool; the real question is HOW to track the choices

### The smart idea: every seat, every candidate

Think of **filling 3 seats** for a group photo. Seat 1: any of the 3 friends. Seat 2: anyone still standing. Seat 3: whoever is left.

- No start index here — ==order matters, so every unused element is a candidate at every level==
- The ~used[]~ array is the chalk: mark a friend "seated", recurse, unmark when the photo is retaken
- Path size reaches n → one complete permutation → collect a copy

### Dry run

nums = [1, 2, 3]:

| seat 1 | seat 2 | seat 3 | collected |
|---|---|---|---|
| 1 | 2 | 3 | [1,2,3] |
| 1 | 3 | 2 | [1,3,2] |
| 2 | 1 | 3 | [2,1,3] |
| 2 | 3 | 1 | [2,3,1] |
| 3 | 1 | 2 | [3,1,2] |
| 3 | 2 | 1 | [3,2,1] |

6 rows = 3! = 6 permutations ✓

### Steps

1. DFS with ~used[]~ (all false) and an empty path
2. Path size equals ~nums.length~ → save a copy, return
3. Loop over ALL indices; skip if ~used[i]~
4. Mark ~used[i] = true~, add ~nums[i]~, recurse
5. Un-choose: remove from the path, ~used[i] = false~

### Complexity

- **Time: O(n * n!)** — n! permutations, copying each costs O(n)
- **Space: O(n)** — path + used[] + recursion depth (output excluded)

> INTERVIEW: "Why does Subsets use a start index but Permutations doesn't?" — subsets are order-blind ([1,2] same as [2,1]), so locking the index kills duplicates; permutations ARE the different orders, so everyone must stay eligible everywhere.`,
        explanationHi: `### Ek line mein problem

~nums = [1,2,3]~ → **har ordering** return karo: [1,2,3], [1,3,2], [2,1,3], [2,3,1], [3,1,2], [3,2,1]. Kul chhe = 3!.

### Boring wala tarika

- n level deep nested loops — n badle to likhe tak nahi ja sakte
- Random shuffle karke saare n! orderings dhoondna — duplicates ki ginti namumkin
- Recursion hi sane tool hai; asli sawaal hai choices kaise track karein

### Smart idea: har seat pe har candidate

**Group photo ke liye 3 seats** bharne ki tarah socho. Seat 1: teeno mein se koi bhi. Seat 2: jo abhi khade hain unme se koi. Seat 3: jo bacha.

- Yahan start index NAHI — ==order matter karta hai, isliye har unused element har level pe candidate hai==
- ~used[]~ array hi chalk hai: friend ko "seated" mark karo, recurse karo, photo dobara lene pe unmark
- Path ka size n tak → ek poori permutation → copy collect

### Dry run

nums = [1, 2, 3]:

| seat 1 | seat 2 | seat 3 | collect |
|---|---|---|---|
| 1 | 2 | 3 | [1,2,3] |
| 1 | 3 | 2 | [1,3,2] |
| 2 | 1 | 3 | [2,1,3] |
| 2 | 3 | 1 | [2,3,1] |
| 3 | 1 | 2 | [3,1,2] |
| 3 | 2 | 1 | [3,2,1] |

6 rows = 3! = 6 permutations ✓

### Steps

1. ~used[]~ (sab false) aur khaali path ke saath DFS
2. Path size ~nums.length~ ke barabar? → copy save karo, return
3. SAARE indices pe loop; ~used[i]~ hai to skip
4. ~used[i] = true~, ~nums[i]~ add, recurse
5. Un-choose: path se remove, ~used[i] = false~

### Complexity

- **Time: O(n * n!)** — n! permutations, har copy O(n)
- **Space: O(n)** — path + used[] + recursion depth (output alag)

> INTERVIEW: "Subsets mein start index, Permutations mein kyun nahi?" — subsets order-blind hain ([1,2] aur [2,1] same), index lock se duplicates mar jaate hain; permutations to khud alag-alag order hi hain, isliye sabko har jagah eligible rehna padta hai.`,
        diagram: `nums = [1,2,3]

              []
        /      |      \\
      [1]     [2]     [3]
     /  \    /  \    /  \\
  [1,2][1,3][2,1][2,3][3,1][3,2]
     |    |   ...
  [1,2,3] ...  → 6 = 3! leaves`,
        memoryHook: `Any unused → mark → recurse → unmark. Order matters, so everyone stays a candidate.`,
        hint: `Unlike combinations, why is there NO start index here?`,
        tags: 'dsa, backtracking, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<List<Integer>> permute(int[] nums) {\n    List<List<Integer>> res = new ArrayList<>();\n    dfs(nums, new boolean[nums.length], new ArrayList<>(), res);\n    return res;\n}\n\nprivate void dfs(int[] nums, boolean[] used, List<Integer> cur, List<List<Integer>> res) {\n    if (cur.size() == nums.length) { res.add(new ArrayList<>(cur)); return; }\n    for (int i = 0; i < nums.length; i++) {\n        if (used[i]) continue;\n        used[i] = true;\n        cur.add(nums[i]);\n        dfs(nums, used, cur, res);\n        cur.remove(cur.size() - 1);\n        used[i] = false;\n    }\n}',
      },
      {
        question: `Subsets II (LC 90) — power set of a list that may contain duplicates; result must be unique.`,
        answer: `**Sort first** — duplicates must sit side by side to be detectable.
Skip rule while looping: ~nums[i] == nums[i-1]~ AND ~i > start~ → skip that twin (its sibling already built this level's subtree).
Every DFS node is a subset — collect at entry. O(n * 2^n).`,
        answerHi: `**Pehle sort karo** — duplicates paas-paas baithe tabhi pakde jaate hain.
Loop ka skip rule: ~nums[i] == nums[i-1]~ AUR ~i > start~ → twin skip (uske sibling ne yeh level bana hi diya).
DFS ka har node subset hai — entry pe hi collect. O(n * 2^n).`,
        explanation: `### Problem in one line

~nums = [1,2,2]~ may contain duplicates. Return all **unique** subsets: ~[], [1], [2], [1,2], [2,2], [1,2,2]~ — note [2] appears once even though there are two 2s.

### The boring way

- Generate all 2^n subsets (the plain Subsets solution), dump them into a **Set** to dedupe
- Correct but wasteful: you build whole duplicate subtrees, then throw them away
- Sorting costs almost nothing — do it upfront and never give duplicates life at all

### The smart idea: same maze, one extra rule

Same yes/no maze as Subsets — but **sort first**, so identical twins stand side by side.

- Looping ~i~ from ~start~, you meet a twin: ~nums[i] == nums[i-1]~
- Skip it when ~i > start~ — an earlier sibling at this level already built the exact same subtree with that value
- ==The rule only forbids twin SIBLINGS at one level — never a twin picked deeper down the same branch==
- That is why [2,2] survives (the second 2 is a child, not a sibling) while the duplicate [2] branch dies
- Collect a subset at every node (not just leaves) — every prefix is a valid subset

### Dry run

nums = [1, 2, 2] (sorted). Skip rule: ~i > start && nums[i] == nums[i-1]~:

| node (start) | children tried | note |
|---|---|---|
| [] (0) | 1, 2 | second 2 skipped (i=2 > start=0, twin) |
| [1] (1) | 2 | second 2 skipped (i=2 > start=1, twin) |
| [1,2] (2) | 2 | ALLOWED — first pick of this level |
| [2] (2) | 2 | ALLOWED — first pick of this level |

Collected in order: **[], [1], [1,2], [1,2,2], [2], [2,2]** — 6 unique ✓

### Steps

1. ~Arrays.sort(nums)~ — twins side by side
2. DFS(~start~, ~cur~): add a copy of ~cur~ to the results (every node is a subset)
3. Loop ~i~ from ~start~: if ~i > start && nums[i] == nums[i-1]~ → ~continue~
4. Add ~nums[i]~, recurse with ~i + 1~, then remove it

### Complexity

- **Time: O(n * 2^n)** — worst case all distinct, same as Subsets
- **Space: O(n)** recursion depth (output excluded)

> INTERVIEW: "Why ~i > start~ and not ~i > 0~?" — ~i > 0~ would also kill legitimate picks: [2,2] needs the second 2 right after the first. The rule only blocks twin siblings at the same level, never twin chains going deeper.`,
        explanationHi: `### Ek line mein problem

~nums = [1,2,2]~ mein duplicates ho sakte hain. Saare **unique** subsets return karo: ~[], [1], [2], [1,2], [2,2], [1,2,2]~ — do 2s hon phir bhi [2] sirf ek baar.

### Boring wala tarika

- Saare 2^n subsets banao (plain Subsets solution), duplicates hataane ke liye **Set** mein daalo
- Sahi hai par waste: poore duplicate subtrees banao, phir phenk do
- Sorting ka kuch khaas cost nahi — pehle kar do aur duplicates ko janam hi mat do

### Smart idea: wahi maze, ek extra rule

Subsets jaisa hi haan/naa maze — bas pehle **sort** karo, taaki identical twins saath-saath khade hon.

- ~start~ se ~i~ ka loop chalate waqt twin milta hai: ~nums[i] == nums[i-1]~
- ~i > start~ ho to skip — is level ke pehle sibling ne us value se bilkul same subtree bana diya
- ==Rule sirf EK level ke twin SIBLINGS ko rokta hai — same branch mein deeper jaate waqt twin lena allowed hai==
- Isi liye [2,2] bach jaata hai (doosra 2 child hai, sibling nahi) aur duplicate [2] branch marti hai
- Har node pe subset collect karo (sirf leaves pe nahi) — har prefix valid subset hai

### Dry run

nums = [1, 2, 2] (sorted). Skip rule: ~i > start && nums[i] == nums[i-1]~:

| node (start) | children try hue | note |
|---|---|---|
| [] (0) | 1, 2 | doosra 2 skip (i=2 > start=0, twin) |
| [1] (1) | 2 | doosra 2 skip (i=2 > start=1, twin) |
| [1,2] (2) | 2 | ALLOWED — is level ka pehla pick |
| [2] (2) | 2 | ALLOWED — is level ka pehla pick |

Collect order: **[], [1], [1,2], [1,2,2], [2], [2,2]** — 6 unique ✓

### Steps

1. ~Arrays.sort(nums)~ — twins saath-saath
2. DFS(~start~, ~cur~): ~cur~ ki copy results mein daalo (har node subset hai)
3. ~i~ ko ~start~ se loop: ~i > start && nums[i] == nums[i-1]~ → ~continue~
4. ~nums[i]~ add karo, ~i + 1~ ke saath recurse, phir remove karo

### Complexity

- **Time: O(n * 2^n)** — worst case sab distinct, Subsets jitna hi
- **Space: O(n)** recursion depth (output alag)

> INTERVIEW: "~i > 0~ kyun nahi, ~i > start~ kyun?" — ~i > 0~ legitimate picks bhi maar dega: [2,2] ke liye doosra 2 chahiye hi. Rule sirf same level ke twin siblings ko rokta hai, deeper twin chains ko nahi.`,
        diagram: `nums = [1,2,2] (sorted)

           []
         /  |  \\
       [1]  [2]  [2]← SKIP (i>start, dup of sibling)
       /|    |
    [1,2] [1,2]← skip
     ...
unique: [], [1], [2], [1,2], [2,2], [1,2,2]`,
        memoryHook: `Sort first, then skip a value only when its identical SIBLING already ran at this level.`,
        hint: `Why skip a duplicate only when i > start — why not always?`,
        tags: 'dsa, backtracking',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<List<Integer>> subsetsWithDup(int[] nums) {\n    Arrays.sort(nums);\n    List<List<Integer>> res = new ArrayList<>();\n    dfs(nums, 0, new ArrayList<>(), res);\n    return res;\n}\n\nprivate void dfs(int[] nums, int start, List<Integer> cur, List<List<Integer>> res) {\n    res.add(new ArrayList<>(cur)); // every node is a subset\n    for (int i = start; i < nums.length; i++) {\n        if (i > start && nums[i] == nums[i - 1]) continue; // level dup\n        cur.add(nums[i]);\n        dfs(nums, i + 1, cur, res);\n        cur.remove(cur.size() - 1);\n    }\n}',
      },
      {
        question: `Combination Sum II (LC 39 vs 40) — combinations summing to target; each number used AT MOST once, input has duplicates.`,
        answer: `**Sort**, then DFS with BOTH inherited rules:
- recurse ~i + 1~ — no reuse (the opposite of Combination Sum)
- skip ~c[i] == c[i-1]~ when ~i > start~ — level duplicates (from Subsets II)
~target == 0~ → collect; ~c[i] > target~ → break (sorted, the rest are bigger).`,
        answerHi: `**Sort** karo, phir DFS — DONO inherited rules ke saath:
- ~i + 1~ pe recurse — reuse nahi (Combination Sum ka ulta)
- ~i > start~ pe ~c[i] == c[i-1]~ skip — level duplicates (Subsets II se)
~target == 0~ → collect; ~c[i] > target~ → break (sorted, aage ke sab bade).`,
        explanation: `### Problem in one line

~candidates = [1,1,2,5], target = 3~ — each number usable **at most once**, duplicates present. Answer: ~[[1,2]]~ (1+2 = 3; the second 1 must not create a twin answer).

### The boring way

- Generate every combination, filter by sum, then dump into a Set to kill duplicates
- You explore whole duplicate subtrees before throwing them away

### The smart idea: two inherited rules

This problem = **Combination Sum + Subsets II**. Sort first, then walk the maze with two chalk rules:

- **No reuse** → after picking index ~i~, recurse from ~i + 1~ (the door behind you closes)
- **No twin siblings** → at one level, if ~c[i] == c[i-1]~ and ~i > start~, skip — the earlier twin already built that subtree
- ==Sorting's bonus: once a candidate overshoots the target, every later one does too — break==
- Every backtracking variant is a mix of this little matrix: reuse or not, duplicates or not

### Dry run

candidates = [1,1,2,5] (sorted), target = 3:

| path | target left | what happens |
|---|---|---|
| [] | 3 | pick the first 1 (i=0) |
| [1] | 2 | i=1 is also 1, but it is this level's first pick — allowed |
| [1,1] | 1 | 2 > 1 → break. dead end |
| [1] | 2 | i=2: pick 2 |
| [1,2] | 0 | ==collect!== |
| [1] | 2 | i=3: 5 > 2 → break |
| [] | 3 | i=1: twin 1 with i > start → SKIP |
| [] | 3 | i=2: pick 2 |
| [2] | 1 | 5 > 1 → break. dead end |
| [] | 3 | i=3: 5 > 3 → break |

Answer: **[[1,2]]** ✓

### Steps

1. ~Arrays.sort(candidates)~
2. DFS(~start~, ~target~): ~target == 0~ → save a copy, return
3. Loop ~i~ from ~start~: skip level twins (~i > start && c[i] == c[i-1]~)
4. ~c[i] > target~ → ~break~ (sorted — the rest are all bigger)
5. Push ~c[i]~, recurse with ~i + 1~, pop

### Complexity

- **Time: O(2^n)** roughly — each candidate is in or out; pruning does a lot in practice
- **Space: O(n)** recursion depth (output excluded)

> INTERVIEW: "Difference from Combination Sum in one line?" — there you recurse with the same ~i~ (unlimited reuse); here ~i + 1~ plus twin-skipping. One is a refillable coffee cup, the other is single-use.`,
        explanationHi: `### Ek line mein problem

~candidates = [1,1,2,5], target = 3~ — har number **max ek baar** use, duplicates bhi hain. Answer: ~[[1,2]]~ (1+2 = 3; doosre 1 se twin answer nahi banana chahiye).

### Boring wala tarika

- Saare combinations banao, sum se filter karo, phir duplicates maarne ke liye Set mein daalo
- Poore duplicate subtrees explore karne ke baad hi unhe phenkte ho

### Smart idea: do inherited rules

Yeh problem = **Combination Sum + Subsets II**. Pehle sort, phir maze mein do chalk rules:

- **Reuse nahi** → index ~i~ uthne ke baad ~i + 1~ se recurse (peeche wala darwaza band)
- **Twin siblings nahi** → ek level pe ~c[i] == c[i-1]~ aur ~i > start~ ho to skip — pehle twin ne woh subtree bana diya
- ==Sorting ka bonus: ek baar candidate target se aage nikla, to aage ke sab niklenge — break==
- Har backtracking variant isi chhote matrix ka mix hai: reuse ya nahi, duplicates ya nahi

### Dry run

candidates = [1,1,2,5] (sorted), target = 3:

| path | target bacha | kya hua |
|---|---|---|
| [] | 3 | pehla 1 liya (i=0) |
| [1] | 2 | i=1 pe bhi 1 hai, par yeh is level ka pehla pick hai — allowed |
| [1,1] | 1 | 2 > 1 → break. dead end |
| [1] | 2 | i=2: 2 liya |
| [1,2] | 0 | ==collect!== |
| [1] | 2 | i=3: 5 > 2 → break |
| [] | 3 | i=1: twin 1, i > start → SKIP |
| [] | 3 | i=2: 2 liya |
| [2] | 1 | 5 > 1 → break. dead end |
| [] | 3 | i=3: 5 > 3 → break |

Answer: **[[1,2]]** ✓

### Steps

1. ~Arrays.sort(candidates)~
2. DFS(~start~, ~target~): ~target == 0~ → copy save karo, return
3. ~i~ ko ~start~ se loop: level twins skip (~i > start && c[i] == c[i-1]~)
4. ~c[i] > target~? → ~break~ (sorted — aage ke sab aur bade)
5. ~c[i]~ push karo, ~i + 1~ se recurse, pop karo

### Complexity

- **Time: O(2^n)** approx — har candidate in ya out; practice mein pruning bahut kaam karta hai
- **Space: O(n)** recursion depth (output alag)

> INTERVIEW: "Combination Sum se difference ek line mein?" — wahan USI ~i~ se recurse (unlimited reuse); yahan ~i + 1~ plus twin-skip. Woha refill wali coffee cup, yahan single-use.`,
        diagram: `candidates = [1,1,2,5] sorted, target = 3

[] rem 3
 |- [1] rem 2            (i=0)
 |   |- [1,1] rem 1      (i=1 allowed:
 |   |                   first pick here)
 |   |      2 > 1 -> break, dead
 |   |- [1,2] rem 0      (i=2)  * collect
 |   '- 5 > 2 -> break
 |- twin 1 (i=1, i>start) -> SKIP
 |- [2] rem 1            (i=2)
 |   '- 5 > 1 -> dead
 '- 5 > 3 -> break

answer: [1,2]`,
        memoryHook: `i + 1 kills reuse; the level-twin skip kills duplicates — sorting makes both possible.`,
        hint: `This needs one rule from Combination Sum and one from Subsets II — which two?`,
        tags: 'dsa, backtracking',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<List<Integer>> combinationSum2(int[] candidates, int target) {\n    Arrays.sort(candidates);\n    List<List<Integer>> res = new ArrayList<>();\n    dfs(candidates, 0, target, new ArrayDeque<>(), res);\n    return res;\n}\n\nprivate void dfs(int[] c, int start, int target, Deque<Integer> cur, List<List<Integer>> res) {\n    if (target == 0) { res.add(new ArrayList<>(cur)); return; }\n    for (int i = start; i < c.length; i++) {\n        if (i > start && c[i] == c[i - 1]) continue; // level duplicate\n        if (c[i] > target) break;                     // sorted → prune rest\n        cur.push(c[i]);\n        dfs(c, i + 1, target - c[i], cur, res);      // i+1: no reuse\n        cur.pop();\n    }\n}',
      },
      {
        question: `Word Search (LC 79) — does the word exist as a path in the grid (4 directions, cells used once)?`,
        answer: `Start a DFS from **every cell** matching ~word[0]~.
Mark each cell ~#~ as you walk (the grid becomes its own visited set), try the 4 neighbours, then **restore the letter** on the way back.
Index reaches the word length → found.
==Forgetting to restore is THE bug interviewers watch for.==`,
        answerHi: `~word[0]~ se match hote **har cell** se DFS chalao.
Chalte waqt cell ~#~ karo (grid hi apna visited set ban jaata hai), 4 neighbours try karo, wapas aate waqt **letter restore** karo.
Index word ki length tak pahuncha → mil gaya.
==Restore bhoolna hi WOH bug hai jo interviewer dekhte rehte hain.==`,
        explanation: `### Problem in one line

Does the word exist as a connected path in the grid (up/down/left/right, each cell used at most once)? For the board below with ~word = "ABCCED"~ → true.

### The boring way

- BFS is the wrong tool — you need one path, and paths share nothing between attempts
- A separate visited set per attempt works, but allocating one for every start cell is wasteful

### The smart idea: chalk on the grid floor

The maze-with-chalk picture is literally this problem — the maze is the grid:

- **Mark** the cell as you step in (overwrite it with ~#~) so you cannot step on it twice — ==the grid itself becomes the visited set, zero extra memory==
- Walk deeper in the 4 directions, matching the next character at every step
- **Erase** (restore the letter) on the way back — other paths still need that cell

### Dry run

board:

~~~
A B C E
S F C S
A D E E        word = "ABCCED"
~~~

| step | char | cell | move |
|---|---|---|---|
| 0 | A | (0,0) | match, mark # |
| 1 | B | (0,1) | right |
| 2 | C | (0,2) | right |
| 3 | C | (1,2) | down |
| 4 | E | (2,2) | down |
| 5 | D | (2,1) | left; index hits the length → **true** |

~~~
# # # E
S F # S
A # # E     <- marked path, every other cell untouched
~~~

### Steps

1. For every cell: if ~dfs(board, word, r, c, 0)~ → return true
2. In ~dfs~: index past the word → true; out of bounds or char mismatch → false
3. Save the letter, set ~board[r][c] = \'#\'~
4. Recurse in the 4 directions (short-circuit with ~||~)
5. Restore ~board[r][c] = keep~ and return the result

### Complexity

- **Time: O(m * n * 3^L)** — m·n start cells, and after the first step each path has at most 3 fresh directions (L = word length)
- **Space: O(L)** recursion depth; the visited marking lives inside the grid

> INTERVIEW: "Why is restoring mandatory?" — without it, cells stay poisoned for other branches and other start cells; you get false negatives. "How to go faster?" — Word Search II uses a trie to skip hopeless prefixes.`,
        explanationHi: `### Ek line mein problem

Kya word grid mein connected path ke roop mein exist karta hai (up/down/left/right, har cell max ek baar)? Neeche wale board pe ~word = "ABCCED"~ → true.

### Boring wala tarika

- BFS galat tool hai — ek path chahiye, aur attempts ke beech paths share nahi hote
- Har attempt ke liye alag visited set chalta hai, par har start cell pe naya set banana waste hai

### Smart idea: grid ke floor pe chalk

Maze-with-chalk wali picture literally yehi problem hai — maze yahan grid hai:

- Stepte hi cell **mark** karo (~#~ se overwrite) taaki dobara us pe na aa sako — ==grid khud visited set ban jaata hai, extra memory zero==
- 4 directions mein gehra jao, har step pe agla character match karo
- Wapas aate waqt **erase** karo (letter restore) — doosre paths ko us cell ka haq hai

### Dry run

board:

~~~
A B C E
S F C S
A D E E        word = "ABCCED"
~~~

| step | char | cell | move |
|---|---|---|---|
| 0 | A | (0,0) | match, # mark |
| 1 | B | (0,1) | right |
| 2 | C | (0,2) | right |
| 3 | C | (1,2) | down |
| 4 | E | (2,2) | down |
| 5 | D | (2,1) | left; index length tak → **true** |

~~~
# # # E
S F # S
A # # E     <- marked path, baaki cells untouched
~~~

### Steps

1. Har cell ke liye: ~dfs(board, word, r, c, 0)~ true → return true
2. ~dfs~ mein: index word ke paar → true; out of bounds ya char mismatch → false
3. Letter save karo, ~board[r][c] = \'#\'~
4. 4 directions mein recurse (~||~ se short-circuit)
5. ~board[r][c] = keep~ restore karo, result return karo

### Complexity

- **Time: O(m * n * 3^L)** — m·n start cells, pehle step ke baad har path ke paas max 3 fresh directions (L = word length)
- **Space: O(L)** recursion depth; visited marking grid ke andar hi hai

> INTERVIEW: "Restore karna ZAROORI kyun?" — warna cells doosre branches aur doosre start cells ke liye zehreeli reh jaati hain; false negatives aayenge. "Speed kaise?" — Word Search II trie use karta hai hopeless prefixes skip karne ke liye.`,
        diagram: `board: A B C E        word = "ABCCED"
       S F C S
       A D E E

A(0,0)→B(0,1)→C(0,2)→C(1,2)→E(2,2)→D(2,1) ✓

path marked:  # # # E
              S F # S
              A # # E`,
        memoryHook: `Stamp the cell, walk, unstamp on the way back — leave no trace.`,
        hint: `How can you mark a cell visited without any extra data structure?`,
        tags: 'dsa, backtracking, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean exist(char[][] board, String word) {\n    for (int r = 0; r < board.length; r++)\n        for (int c = 0; c < board[0].length; c++)\n            if (dfs(board, word, r, c, 0)) return true;\n    return false;\n}\n\nprivate boolean dfs(char[][] b, String w, int r, int c, int i) {\n    if (i == w.length()) return true;\n    if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != w.charAt(i))\n        return false;\n    char keep = b[r][c];\n    b[r][c] = \'#\'; // mark\n    boolean found = dfs(b, w, r + 1, c, i + 1) || dfs(b, w, r - 1, c, i + 1)\n                 || dfs(b, w, r, c + 1, i + 1) || dfs(b, w, r, c - 1, i + 1);\n    b[r][c] = keep; // restore\n    return found;\n}',
      },
      {
        question: `Palindrome Partitioning (LC 131) — split s so every piece is a palindrome; return all splits.`,
        answer: `DFS over **cut positions**: ~start~ = where the next piece begins.
Try every ~end~: if ~s[start..end]~ is a palindrome, keep the piece and recurse from ~end + 1~.
Reaching the string's end → the path is one full partition — collect it.
==Only palindrome prefixes ever enter the path — pruning is built in.== O(n * 2^n).`,
        answerHi: `**Cut positions** pe DFS: ~start~ = agla piece kahan se shuru hoga.
Har ~end~ try karo: ~s[start..end]~ palindrome hai to piece rakho aur ~end + 1~ se recurse karo.
String ke end tak → path hi ek poori partition — collect karo.
==Path mein sirf palindrome prefixes aate hain — pruning built-in hai.== O(n * 2^n).`,
        explanation: `### Problem in one line

Cut ~s = "aab"~ into pieces where **every piece is a palindrome**; return all the ways. Answer: ~[["a","a","b"], ["aa","b"]]~.

### The boring way

- Generate every way of placing cuts (there are 2^(n-1)), then check all pieces of each layout
- You pay for thousands of layouts whose very first piece is already not a palindrome

### The smart idea: cut only where the prefix is clean

Backtrack over **where the next cut goes** — the chalk marks the frontier ~start~:

- From ~start~, try every ~end~: is ~s[start..end]~ a palindrome?
- Yes → that piece joins the path; ==recurse from end + 1 — the remaining string is the same problem, just smaller==
- No → that cut is dead; do not even walk there (pruning built into the generation)
- Reaching the string's end → the current path IS one full valid partition

### Dry run

s = "aab":

| start | try | palindrome? | path |
|---|---|---|---|
| 0 | "a" | yes | ["a"] → recurse from 1 |
| 1 | "a" | yes | ["a","a"] → recurse from 2 |
| 2 | "b" | yes | **["a","a","b"] — collect!** |
| 1 | "ab" | no | skip |
| 0 | "aa" | yes | ["aa"] → recurse from 2 |
| 2 | "b" | yes | **["aa","b"] — collect!** |
| 0 | "aab" | no | skip |

Answer: **[["a","a","b"], ["aa","b"]]** ✓

### Steps

1. DFS(~start~, ~cur~): ~start == s.length()~ → save a copy, return
2. Loop ~end~ from ~start~ to the last character
3. If ~s[start..end]~ is not a palindrome → ~continue~ (this cut is dead)
4. Append the piece, recurse with ~end + 1~, then remove it (un-choose)

### Complexity

- **Time: O(n * 2^n)** — up to 2^n partitions, each palindrome check up to O(n)
- **Space: O(n)** recursion depth (output excluded)

> INTERVIEW: "The palindrome check repeats a lot — optimize?" — precompute a DP table ~isPal[i][j]~ (or expand around centers) once in O(n^2); every check during the DFS is then O(1).`,
        explanationHi: `### Ek line mein problem

~s = "aab"~ ko aise pieces mein kaato ki **har piece palindrome** ho; saare tarike return karo. Answer: ~[["a","a","b"], ["aa","b"]]~.

### Boring wala tarika

- Cuts lagane ke saare tarike banao (2^(n-1) hote hain), phir har layout ke saare pieces check karo
- Hazaron layouts ke pehla hi piece palindrome nahi hota — phir bhi unka price chukaate ho

### Smart idea: prefix clean ho wahi kaato

**Agla cut kahan lagega** — isi pe backtrack karo; chalk frontier ~start~ ko mark karta hai:

- ~start~ se har ~end~ try karo: ~s[start..end]~ palindrome hai?
- Haan → piece path mein; ==end + 1 se recurse — bacha hua string wahi problem hai, bas chhoti==
- Nahi → woh cut dead hai; wahan jaana hi chhodo (pruning generation mein hi built-in)
- String ke end tak pahunche → current path hi ek poori valid partition hai

### Dry run

s = "aab":

| start | try | palindrome? | path |
|---|---|---|---|
| 0 | "a" | haan | ["a"] → 1 se recurse |
| 1 | "a" | haan | ["a","a"] → 2 se recurse |
| 2 | "b" | haan | ==["a","a","b"] — collect!== |
| 1 | "ab" | nahi | skip |
| 0 | "aa" | haan | ["aa"] → 2 se recurse |
| 2 | "b" | haan | ==["aa","b"] — collect!== |
| 0 | "aab" | nahi | skip |

Answer: **[["a","a","b"], ["aa","b"]]** ✓

### Steps

1. DFS(~start~, ~cur~): ~start == s.length()~ → copy save karo, return
2. ~end~ ko ~start~ se last character tak loop karo
3. ~s[start..end]~ palindrome nahi → ~continue~ (cut dead hai)
4. Piece append karo, ~end + 1~ se recurse karo, phir remove (un-choose)

### Complexity

- **Time: O(n * 2^n)** — 2^n tak partitions, har palindrome check O(n) tak
- **Space: O(n)** recursion depth (output alag)

> INTERVIEW: "Palindrome check baar-baar hota hai — optimize?" — ~isPal[i][j]~ DP table (ya expand-around-center) ek baar O(n^2) mein precompute karo; DFS mein har check phir O(1).`,
        diagram: `s = "aab"

split tree:
  ["a"]→["a","a"]→["a","a","b"] ✓

  ["aa"]→["aa","b"] ✓

answers: [a,a,b], [aa,b]`,
        memoryHook: `Every palindrome prefix is a possible first cut — recurse on what remains.`,
        hint: `Fix the first palindrome piece — what remains is the same problem, just smaller.`,
        tags: 'dsa, backtracking, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<List<String>> partition(String s) {\n    List<List<String>> res = new ArrayList<>();\n    dfs(s, 0, new ArrayList<>(), res);\n    return res;\n}\n\nprivate void dfs(String s, int start, List<String> cur, List<List<String>> res) {\n    if (start == s.length()) { res.add(new ArrayList<>(cur)); return; }\n    for (int end = start; end < s.length(); end++) {\n        if (!isPal(s, start, end)) continue;\n        cur.add(s.substring(start, end + 1));\n        dfs(s, end + 1, cur, res);\n        cur.remove(cur.size() - 1);\n    }\n}\n\nprivate boolean isPal(String s, int l, int r) {\n    while (l < r) if (s.charAt(l++) != s.charAt(r--)) return false;\n    return true;\n}',
      },
      {
        question: `Letter Combinations of a Phone Number (LC 17) — all strings the digit sequence can produce on a T9 keypad.`,
        answer: `Map each digit to its letters (~2 → abc~, ~3 → def~, ...).
At position ~i~, branch over every letter of ~digits[i]~: append → recurse ~i + 1~ → delete.
~i~ past the end → collect the built string.
Empty input → empty list (NOT a list with one empty string). O(n * 4^n).`,
        answerHi: `Har digit ko uske letters pe map karo (~2 → abc~, ~3 → def~, ...).
Position ~i~ pe ~digits[i]~ ke har letter pe branch: append → recurse ~i + 1~ → delete.
~i~ end ke paar → bani hui string collect.
Khaali input → khaali list (ek khaali string wali list NAHI). O(n * 4^n).`,
        explanation: `### Problem in one line

Old T9 keypad: ~2 → abc~, ~3 → def~, and so on. Given ~digits = "23"~, return every string you could type: ~ad, ae, af, bd, be, bf, cd, ce, cf~.

### The boring way

- Nested loops — one per digit — impossible to write when the digit count changes
- You need a machine that handles ANY length; that machine is recursion

### The smart idea: a combination lock of letters

Think of a **briefcase lock** with one wheel per digit. Wheel 1 shows a, b or c; wheel 2 shows d, e or f. Every dial setting you can spin to is an answer — the grid of settings is the recursion tree.

- Level ~i~ = digit ~i~; its branches = the letters on that key
- Append a letter (the chalk mark), recurse to the next digit, delete on the way back
- ==No used set, no start index — the position drives everything, nothing can be reused anyway==
- Edge case: empty input → return an empty list, NOT a list containing one empty string

### Dry run

digits = "23" (2 → abc, 3 → def):

| i = 0 picks | i = 1 picks | collected |
|---|---|---|
| a | d, e, f | ad, ae, af |
| b | d, e, f | bd, be, bf |
| c | d, e, f | cd, ce, cf |

3 × 3 = **9 combinations**, each exactly 2 letters ✓

### Steps

1. If ~digits~ is empty → return an empty list
2. Map: ~{"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"}~
3. DFS(~i~, ~sb~): ~i~ past the end → save ~sb.toString()~
4. For each letter of ~map[digits.charAt(i)]~: append → recurse ~i + 1~ → ~deleteCharAt~

### Complexity

- **Time: O(n * 4^n)** — at most 4 letters per digit (7 and 9 have four), building each string costs O(n)
- **Space: O(n)** recursion + StringBuilder (output excluded)

> INTERVIEW: "What changes if digits can repeat?" — nothing: each level reads ~digits[i]~ independently, so "22" just visits the same letter set twice (aa, ab, ac, ...).`,
        explanationHi: `### Ek line mein problem

Purana T9 keypad: ~2 → abc~, ~3 → def~, aise hi. ~digits = "23"~ de kar saare possible strings return karo: ~ad, ae, af, bd, be, bf, cd, ce, cf~.

### Boring wala tarika

- Nested loops — har digit ke liye ek — digit count badle to likha nahi ja sakta
- Aisi machine chahiye jo KOI bhi length handle kare; woh machine hai recursion

### Smart idea: letters ka combination lock

Ek **briefcase lock** socho — har digit ke liye ek wheel. Wheel 1 pe a, b, c; wheel 2 pe d, e, f. Har dial setting ek answer hai — settings ka grid hi recursion tree hai.

- Level ~i~ = digit ~i~; uski branches = us key ke letters
- Letter append karo (chalk mark), agle digit pe recurse karo, wapas aate waqt delete
- ==Na used set, na start index — position sab kuch chalati hai, reuse ka sawaal hi nahi==
- Edge case: khaali input → khaali list return, ek khaali string wali list NAHI

### Dry run

digits = "23" (2 → abc, 3 → def):

| i = 0 picks | i = 1 picks | collect |
|---|---|---|
| a | d, e, f | ad, ae, af |
| b | d, e, f | bd, be, bf |
| c | d, e, f | cd, ce, cf |

3 × 3 = **9 combinations**, har ek exactly 2 letters ✓

### Steps

1. ~digits~ khaali hai? → khaali list return karo
2. Map: ~{"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"}~
3. DFS(~i~, ~sb~): ~i~ end ke paar → ~sb.toString()~ save karo
4. ~map[digits.charAt(i)]~ ke har letter ke liye: append → ~i + 1~ recurse → ~deleteCharAt~

### Complexity

- **Time: O(n * 4^n)** — har digit pe max 4 letters (7 aur 9 pe chaar), har string banane mein O(n)
- **Space: O(n)** recursion + StringBuilder (output alag)

> INTERVIEW: "Digits repeat ho to kya badlega?" — kuch nahi: har level ~digits[i]~ independently padhta hai, "22" pe same letter set do baar visit hoga (aa, ab, ac, ...).`,
        diagram: `digits = "23"

 2 → {a,b,c}
 3 → {d,e,f}

      a       b       c
    / | \   / | \   / | \\
  ad ae af bd be bf cd ce cf`,
        memoryHook: `One level per digit, one branch per letter.`,
        hint: `What varies between levels of the recursion tree — the candidates or the position?`,
        tags: 'dsa, backtracking',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<String> letterCombinations(String digits) {\n    List<String> res = new ArrayList<>();\n    if (digits.isEmpty()) return res;\n    String[] map = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};\n    dfs(digits, 0, new StringBuilder(), map, res);\n    return res;\n}\n\nprivate void dfs(String digits, int i, StringBuilder sb, String[] map, List<String> res) {\n    if (i == digits.length()) { res.add(sb.toString()); return; }\n    for (char c : map[digits.charAt(i) - \'0\'].toCharArray()) {\n        sb.append(c);\n        dfs(digits, i + 1, sb, map, res);\n        sb.deleteCharAt(sb.length() - 1);\n    }\n}',
      },
      {
        question: `N-Queens (LC 51) — place n queens on an n×n board with no two attacking; return all boards.`,
        answer: `Place **one queen per row** — DFS on rows, so rows never conflict.
Guard squares with three sets: ~cols~, ~diag1 (r + c)~, ~diag2 (r - c)~ — an O(1) safety check, no board scanning.
Place → recurse next row → remove (backtrack). Row n reached → draw the board.
O(n!) with pruning doing the heavy lifting.`,
        answerHi: `**Har row mein ek queen** — rows pe DFS, to row conflict kabhi nahi.
Teen sets se guard: ~cols~, ~diag1 (r + c)~, ~diag2 (r - c)~ — O(1) safety check, board scan nahi.
Place → next row recurse → remove (backtrack). Row n pe → board banao.
O(n!) — pruning hi asli kaam karti hai.`,
        explanation: `### Problem in one line

Place n queens on an n×n board so no two attack each other — no shared row, column or diagonal. Return every valid board. For n = 4 exactly 2 solutions exist.

### The boring way

- Try queens on all n² squares and check every pair — an astronomical number of boards
- Even row-by-row placement stays slow if you scan the whole board to test each square: O(n) per attempt

### The smart idea: three name-tags guard the board

Place exactly **one queen per row** — rows then never conflict. A square is only dangerous through its column or a diagonal. The magic:

- All squares in one column share the same ~c~
- ==All squares on one ↘ / ↖ diagonal share r - c — the difference never changes==
- ==All squares on one ↙ / ↗ diagonal share r + c — the sum never changes==
- So three HashSets — ~cols~, ~diag1 (r + c)~, ~diag2 (r - c)~ — answer "is this square attacked?" in O(1)

Analogy: every square wears three name-tags (column, ↘ diagonal, ↙ diagonal). A queen sitting on a square blocks those three tags for everyone else.

### Dry run

n = 4. A first queen in column 0 dies after full exploration — backtrack. A first queen in column 1 survives:

| row | queen at col | cols | diag+ (r+c) | diag- (r-c) |
|---|---|---|---|---|
| 0 | 1 | {1} | {1} | {-1} |
| 1 | 3 | {1,3} | {1,4} | {-1,-2} |
| 2 | 0 | {1,3,0} | {1,4,2} | {-1,-2,2} |
| 3 | 2 | {1,3,0,2} | {1,4,2,5} | {-1,-2,2,1} |

Row counter hits n → draw the board:

~~~
. Q . .      cols  = {1,3,0,2}
. . . Q      diag+ = {1,4,2,5}
Q . . .      diag- = {-1,-2,2,1}
. . Q .      all distinct -> valid
~~~

### Steps

1. DFS(~row~): if ~row == n~ → build the board strings from the ~queens~ list, collect
2. For each column ~c~ in 0..n-1: skip if ~cols~, ~diag1~ or ~diag2~ already holds its tag
3. Add the three tags and ~queens.add(c)~
4. Recurse with ~row + 1~
5. Remove the three tags and pop the queen — backtrack

### Complexity

- **Time: O(n!)** — row 0 has n choices, row 1 at most n-1, and so on; pruning kills most branches early
- **Space: O(n)** — three sets plus the queens list (output excluded)

> INTERVIEW: "Why do r + c and r - c name diagonals?" — step down-right: r and c both gain 1, so r - c stays fixed. Step down-left: r gains 1, c loses 1, so r + c stays fixed. The constant IS the diagonal's identity.`,
        explanationHi: `### Ek line mein problem

n×n board pe n queens aise rakho ki koi do ek doosre ko na maar sakein — koi shared row, column ya diagonal nahi. Saare valid boards return karo. n = 4 pe exactly 2 solutions hote hain.

### Boring wala tarika

- Saare n² squares pe queens try karke har pair check karna — boards ki astronomical ginti
- Row-by-row bhi slow rehta hai agar har square ki safety ke liye poori board scan karo: har attempt pe O(n)

### Smart idea: teen name-tags board ki raksha karte hain

**Har row mein exactly ek queen** — rows phir kabhi conflict nahi karte. Square sirf column ya diagonal se khatre mein hota hai. Magic yahi hai:

- Ek column ke saare squares ka same ~c~
- ==Ek ↘ / ↖ diagonal ke saare squares ka r - c same — difference kabhi nahi badalta==
- ==Ek ↙ / ↗ diagonal ke saare squares ka r + c same — sum kabhi nahi badalta==
- To teen HashSets — ~cols~, ~diag1 (r + c)~, ~diag2 (r - c)~ — "ye square attacked hai?" ka jawab O(1) mein

Analogy: har square teen name-tags pehenta hai (column, ↘ diagonal, ↙ diagonal). Queen kisi square pe baithi to woh teen tags baaki sab ke liye block.

### Dry run

n = 4. Pehli queen column 0 pe — poori exploration ke baad har branch marti hai — backtrack. Pehli queen column 1 pe survive karti hai:

| row | queen col | cols | diag+ (r+c) | diag- (r-c) |
|---|---|---|---|---|
| 0 | 1 | {1} | {1} | {-1} |
| 1 | 3 | {1,3} | {1,4} | {-1,-2} |
| 2 | 0 | {1,3,0} | {1,4,2} | {-1,-2,2} |
| 3 | 2 | {1,3,0,2} | {1,4,2,5} | {-1,-2,2,1} |

Row counter n tak → board banao:

~~~
. Q . .      cols  = {1,3,0,2}
. . . Q      diag+ = {1,4,2,5}
Q . . .      diag- = {-1,-2,2,1}
. . Q .      sab distinct -> valid
~~~

### Steps

1. DFS(~row~): ~row == n~ → ~queens~ list se board strings banao, collect karo
2. Har column ~c~ (0..n-1) ke liye: ~cols~, ~diag1~ ya ~diag2~ mein uska tag ho to skip
3. Teeno tags add karo aur ~queens.add(c)~
4. ~row + 1~ ke saath recurse karo
5. Teeno tags remove karo, queen pop — backtrack

### Complexity

- **Time: O(n!)** — row 0 pe n choices, row 1 pe max n-1, aise hi aage; pruning zyadatar branches shuru mein hi maar deti hai
- **Space: O(n)** — teen sets aur queens list (output alag)

> INTERVIEW: "r + c aur r - c diagonals ko kaise name karte hain?" — down-right step: r aur c dono +1, to r - c fix. Down-left step: r +1, c -1, to r + c fix. Jo constant hai, wahi diagonal ki identity hai.`,
        diagram: `n=4, sets at row 0 col 1:
  cols: {1}
  diag+: {0+1=1}
  diag-: {0-1=-1}

 . Q . .
 . . . Q
 Q . . .
 . . Q .   ← one solution`,
        memoryHook: `cols, r+c, r-c — three sets guard every attack line on the board.`,
        hint: `Two squares share a diagonal if and only if which two simple formulas are equal?`,
        tags: 'dsa, backtracking, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'public List<List<String>> solveNQueens(int n) {\n    List<List<String>> res = new ArrayList<>();\n    dfs(0, n, new ArrayList<>(), new HashSet<>(), new HashSet<>(), new HashSet<>(), res);\n    return res;\n}\n\nprivate void dfs(int row, int n, List<Integer> queens,\n                  Set<Integer> cols, Set<Integer> diag1, Set<Integer> diag2,\n                  List<List<String>> res) {\n    if (row == n) {\n        List<String> board = new ArrayList<>();\n        for (int q : queens) {\n            char[] line = new char[n];\n            Arrays.fill(line, \'.\');\n            line[q] = \'Q\';\n            board.add(new String(line));\n        }\n        res.add(board);\n        return;\n    }\n    for (int c = 0; c < n; c++) {\n        if (cols.contains(c) || diag1.contains(row + c) || diag2.contains(row - c)) continue;\n        cols.add(c); diag1.add(row + c); diag2.add(row - c); queens.add(c);\n        dfs(row + 1, n, queens, cols, diag1, diag2, res);\n        cols.remove(c); diag1.remove(row + c); diag2.remove(row - c); queens.remove(queens.size() - 1);\n    }\n}',
      },
    ],
  },
]
