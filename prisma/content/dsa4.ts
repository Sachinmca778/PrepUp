import type { SeedTopic } from './types'

export const dsa4: SeedTopic[] = [
  {
    name: '17. DSA: Trees',
    description: 'NeetCode 150 — Trees: DFS/BFS traversals, BST properties, recursion patterns, LCA.',
    color: 'emerald',
    icon: 'book',
    order: 17,
    questions: [
      {
        question: `Invert Binary Tree (LC 226) — mirror a binary tree (swap every left/right child).`,
        answer: `Recursive DFS — the "hello world" of trees:

- ~null~ → return ~null~ (base case)
- Swap the node's ~left~ and ~right~ children
- Recurse both sides — ==every node swaps its own kids==

O(n) time, O(h) recursion stack. A queue/stack makes it iterative — same idea.`,
        answerHi: `Recursive DFS — tree recursion ka hello world:

- ~null~ → return ~null~ (base case)
- Node ke ~left~ aur ~right~ bachche SWAP karo
- Dono taraf recurse — ==har node apne bachche badal deta hai==

O(n) time, O(h) recursion stack. Queue se iterative bhi hota hai — same idea.`,
        explanation: `### Problem in one line

Mirror a binary tree: every node's left child becomes its right child, and vice versa. For
~[4, 2, 7, 1, 3, 6, 9]~ the output is ~[4, 7, 2, 9, 6, 3, 1]~.

### The boring way

- Collect all values, rebuild the tree in reverse — painful and easy to get wrong
- Reshuffle pointers level by level — gets messy very fast
- No need: the problem breaks into one tiny job per node

### The smart idea

Think of a **family photo held up to a mirror**. You never redraw the whole photo. Every
person just swaps places with their mirror partner — and the whole picture flips.

Same here: ==every node only swaps its OWN two children==, then trusts its children to do
the same below. One tiny local action, repeated everywhere, mirrors the entire tree.

Fun fact: Max Howell (Homebrew author) famously failed this at Google. It is everyone's
favourite interview icebreaker.

### Dry run

~~~
      4                4
     / \\    invert    / \\
    2   7   ─────►   7   2
   /|   |\\           /|   |\\
  1 3   6 9         9 6   3 1
~~~

| call | kids before | kids after |
|---|---|---|
| invert(4) | 2, 7 | **7, 2** |
| invert(7) | 6, 9 | **9, 6** |
| invert(2) | 1, 3 | **3, 1** |
| leaves 9, 6, 3, 1 | null, null | swap is a no-op |

Done — full mirror.

### Steps

1. If ~root == null~ → return ~null~ (empty tree base case)
2. Save ~root.left~ in ~tmp~ (classic swap dance)
3. Point ~root.left~ to ~root.right~, and ~root.right~ to ~tmp~
4. Recurse on the new ~root.left~ and ~root.right~
5. Return ~root~ — now the mirror of this subtree

### Complexity

- **Time: O(n)** — every node is visited exactly once
- **Space: O(h)** — recursion stack, h = height (O(log n) balanced, O(n) skewed)

> INTERVIEW: "Iterative version?" — use a **queue (BFS)** or **stack (DFS)**: pop a node,
> swap its children, push them back. Same O(n), just no recursion.`,
        explanationHi: `### Ek line mein problem

Binary tree ka mirror banao: har node ka left child right ban jaaye, right child left.
~[4, 2, 7, 1, 3, 6, 9]~ se output ~[4, 7, 2, 9, 6, 3, 1]~.

### Boring wala tarika

- Saari values nikaal ke tree ulta dobara banana — painful, galat hone ke chances full
- Level by level pointer reshuffling — jaldi messy ho jaata hai
- Zaroorat nahi — problem har node ke ek chhote kaam mein toot jaati hai

### Smart idea

**Mirror ke saamne rakhi family photo** ki tarah socho. Poori photo dobara banani nahi padti.
Har banda bas apne mirror-partner ke saath jagah badal leta hai — poori tasveer palat jaati
hai.

Waise hi yahan: ==har node sirf APNE do bachche swap karta hai==, phir bachchon se kehta hai
"tum bhi apne bachche swap karo". Ek chhota local kaam, har jagah repeat — poora tree mirror.

Fun fact: Homebrew ke author Max Howell ne Google mein yahi fail kiya tha. Interviews ka
sabse famous icebreaker.

### Dry run

~~~
      4                4
     / \\    invert    / \\
    2   7   ─────►   7   2
   /|   |\\           /|   |\\
  1 3   6 9         9 6   3 1
~~~

| call | kids pehle | kids baad mein |
|---|---|---|
| invert(4) | 2, 7 | **7, 2** |
| invert(7) | 6, 9 | **9, 6** |
| invert(2) | 1, 3 | **3, 1** |
| leaves 9, 6, 3, 1 | null, null | swap ka asar zero |

Ho gaya — full mirror.

### Steps

1. ~root == null~ → return ~null~ (khali tree ka base case)
2. ~root.left~ ko ~tmp~ mein save karo (classic swap dance)
3. ~root.left = root.right~, aur ~root.right = tmp~
4. Naye ~root.left~ aur ~root.right~ pe recurse karo
5. ~root~ return karo — ab yeh subtree mirror hai

### Complexity

- **Time: O(n)** — har node exactly ek baar visit hota hai
- **Space: O(h)** — recursion stack, h = height (balanced O(log n), skewed O(n))

> INTERVIEW: "Iterative version?" — **queue (BFS)** ya **stack (DFS)** use karo: node pop
> karo, bachche swap karo, unhe wapas push karo. Same O(n), bas recursion nahi.`,
        diagram: `     4                  4
    / \\       invert    / \\
   2   7     ────►     7   2
  /|   |\\             /|   |\\
 1 3   6 9           9 6   3 1`,
        memoryHook: `Swap my kids, then let my kids do the same.`,
        hint: `What single local operation at every node produces a full mirror?`,
        tags: `dsa, trees, dfs`,
        difficulty: `EASY`,
        codeExample:
          'public TreeNode invertTree(TreeNode root) {\n    if (root == null) return null;\n    TreeNode tmp = root.left;\n    root.left = root.right;\n    root.right = tmp;\n    invertTree(root.left);\n    invertTree(root.right);\n    return root;\n}',
      },
      {
        question: `Maximum Depth of Binary Tree (LC 104) — number of nodes on the longest root-to-leaf path.`,
        answer: `Recursion one-liner:

- ~null~ → depth 0
- Else ==depth is 1 + max(left depth, right depth)==

O(n) time, O(h) stack. BFS works too: count the levels with a queue.`,
        answerHi: `Recursion ka ek-liner:

- ~null~ → depth 0
- Warna ==depth hota hai 1 + max(left ki depth, right ki depth)==

O(n) time, O(h) stack. BFS se bhi hota hai — queue se levels gino.`,
        explanation: `### Problem in one line

Count the nodes on the longest **root-to-leaf** path. For ~[3, 9, 20, null, null, 15, 7]~ the
answer is **3** (path 3 → 20 → 15).

### The boring way

- BFS with a queue and count the levels — works, but more code
- Or push ~(node, depth)~ pairs onto a stack — also fine, still clunky
- Both miss the one-line recursive beauty

### The smart idea

Think of a **family tree**. Ask the root: "how many generations are below you?"

The root cannot answer directly. So it does what every smart manager does: **asks both
kids** "how deep is YOUR side?" Each kid asks their kids the same. A leaf answers "just
me — 1".

Then everyone combines upward: ==my depth is 1 + the deeper child's answer.== The null
"ghost" below a leaf answers 0 — and that is what stops the recursion.

### Dry run

~~~
      3
     / \\
    9  20
       / \\
      15  7
~~~

| node | left says | right says | depth = 1 + max |
|---|---|---|---|
| 15 | 0 | 0 | 1 |
| 7  | 0 | 0 | 1 |
| 20 | 1 | 1 | 2 |
| 9  | 0 | 0 | 1 |
| 3  | 1 | ==2== | **3** |

### Steps

1. If ~root == null~ → return 0
2. Recurse: ~maxDepth(root.left)~
3. Recurse: ~maxDepth(root.right)~
4. Return ~1 + Math.max(left, right)~

### Complexity

- **Time: O(n)** — each node answers exactly once
- **Space: O(h)** — recursion stack equals tree height

> INTERVIEW: "DFS or BFS here?" — both O(n). DFS is 3 lines; BFS (level counting) is the
> natural pick when you also need level-order output.`,
        explanationHi: `### Ek line mein problem

Root se leaf tak sabse lambi path pe kitne nodes hain, woh gino. ~[3, 9, 20, null, null, 15, 7]~ ka answer **3** (path 3 → 20 → 15).

### Boring wala tarika

- Queue ke saath BFS karke levels gino — chalta hai, par code zyada
- Ya ~(node, depth)~ pairs stack mein rakho — theek hai, par clumsy
- Dono ek-line wali recursive beauty miss kar jaate hain

### Smart idea

**Family tree** ki tarah socho. Root se poocho: "tumhare neeche kitni generations hain?"

Root ko seedha pata nahi hota. To woh har smart manager ki tarah karta hai: **dono bachchon
se poochta hai** "tumhari taraf kitna deep hai?" Har bachcha apne bachchon se same poochta
hai. Leaf bolta hai "bas main — 1".

Phir sab upar combine karte hain: ==meri depth hoti hai 1 + zyada deep bachche ka jawab.== Leaf ke
neeche wala null "ghost" 0 bolta hai — yahi recursion ko rokta hai.

### Dry run

~~~
      3
     / \\
    9  20
       / \\
      15  7
~~~

| node | left bola | right bola | depth = 1 + max |
|---|---|---|---|
| 15 | 0 | 0 | 1 |
| 7  | 0 | 0 | 1 |
| 20 | 1 | 1 | 2 |
| 9  | 0 | 0 | 1 |
| 3  | 1 | ==2== | **3** |

### Steps

1. ~root == null~ → return 0
2. Recurse: ~maxDepth(root.left)~
3. Recurse: ~maxDepth(root.right)~
4. Return ~1 + Math.max(left, right)~

### Complexity

- **Time: O(n)** — har node exactly ek baar jawab deta hai
- **Space: O(h)** — recursion stack = tree height

> INTERVIEW: "DFS ya BFS?" — dono O(n). DFS 3 line ka hai; BFS (level counting) tab natural
> hai jab level-order output bhi chahiye.`,
        diagram: `     3
    / \\
   9  20
      / \\
     15  7

depth(15)=1, depth(7)=1
depth(20)=2, depth(9)=1
depth(3)=1+max(1,2)=3`,
        memoryHook: `My depth = 1 + the deeper child.`,
        hint: `If you knew the depth of both subtrees, how do you combine them?`,
        tags: `dsa, trees, dfs`,
        difficulty: `EASY`,
        codeExample:
          'public int maxDepth(TreeNode root) {\n    if (root == null) return 0;\n    return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));\n}',
      },
      {
        question: `Diameter of Binary Tree (LC 543) — length of the longest path between any two nodes.`,
        answer: `Post-order heights with a side channel:

- ~height(node)~ returns height **upward**
- But before returning, it updates ~diameter = max(diameter, lh + rh)~
- ==Longest path bending at a node is lh + rh (in edges)==

O(n) time, O(h) space — one pass, no extra loops.`,
        answerHi: `Post-order height + side channel:

- ~height(node)~ height **upar** return karta hai
- Return se pehle ~diameter = max(diameter, lh + rh)~ update karta hai
- ==Kisi node pe mudta lamba path lh + rh (edges) hota hai==

O(n) time, O(h) space — ek pass, koi extra loop nahi.`,
        explanation: `### Problem in one line

Longest path (in **edges**) between ANY two nodes — it need not pass through the root. For
~[1, 2, 3, 4, 5]~ the answer is **3**: path 4 → 2 → 1 → 3.

### The boring way

- At every node, compute left height and right height from scratch → O(n^2)
- The same subtrees get measured again and again
- The interviewer will smile and ask you to reuse those height calls

### The smart idea

Think of a **clothesline hanging on hooks**. For any hook, the longest rope passing through
it = how deep the left side hangs + how deep the right side hangs.

So while the normal height recursion runs, each node quietly measures one extra thing:
==if the best path bends through ME, its length is lh + rh.== A global variable remembers the
best bend seen so far. The recursion still returns height to the parent — the diameter rides
along as a **side effect**.

This "return one thing, track another" shape is the template for Max Path Sum (LC 124, HARD).

### Dry run

~~~
      1
     / \\
    2   3
   / \\
  4   5
~~~

| node | lh | rh | bend = lh + rh | diameter | height returned |
|---|---|---|---|---|---|
| 4 | 0 | 0 | 0 | 0 | 1 |
| 5 | 0 | 0 | 0 | 0 | 1 |
| 2 | 1 | 1 | 2 | 2 | 2 |
| 3 | 0 | 0 | 0 | 2 | 1 |
| 1 | 2 | 1 | ==3== | **3** | 3 |

Answer: 3 edges (path 4 → 2 → 1 → 3).

### Steps

1. Keep a global ~diameter = 0~
2. ~height(null)~ returns 0
3. At each node: ~lh = height(left)~, ~rh = height(right)~
4. Update ~diameter = Math.max(diameter, lh + rh)~
5. Return ~1 + Math.max(lh, rh)~ to the parent

### Complexity

- **Time: O(n)** — one post-order pass, each node once
- **Space: O(h)** — recursion stack (the global is just one int)

> INTERVIEW: "Does the path pass through the root?" — not necessarily. The bend can happen
> at ANY node, which is exactly why we check lh + rh at every node and keep a global max.`,
        explanationHi: `### Ek line mein problem

Kisi bhi do nodes ke beech sabse lamba path (**edges** mein) — root se guzarna zaroori nahi.
~[1, 2, 3, 4, 5]~ ka answer **3**: path 4 → 2 → 1 → 3.

### Boring wala tarika

- Har node pe left aur right height scratch se nikalo → O(n^2)
- Wahi subtrees baar-baar napte hain
- Interviewer muskura ke bolega: "height calls reuse karo"

### Smart idea

**Hooks pe latki clothesline** ki tarah socho. Kisi bhi hook ke through guzarne wali sabse
lambi rope = left side kitna neeche latka + right side kitna neeche latka.

To normal height recursion ke saath-saath har node ek extra cheez chupke se napta hai:
==agar best path MERE through mudta hai, to lambai lh + rh hai.== Ek global variable ab tak
ka best bend yaad rakhta hai. Recursion parent ko wahi height return karta hai — diameter
**side effect** mein update hota rehta hai.

Yehi "ek cheez return karo, doosri track karo" shape Max Path Sum (LC 124, HARD) ka
template hai.

### Dry run

~~~
      1
     / \\
    2   3
   / \\
  4   5
~~~

| node | lh | rh | bend = lh + rh | diameter | return hua height |
|---|---|---|---|---|---|
| 4 | 0 | 0 | 0 | 0 | 1 |
| 5 | 0 | 0 | 0 | 0 | 1 |
| 2 | 1 | 1 | 2 | 2 | 2 |
| 3 | 0 | 0 | 0 | 2 | 1 |
| 1 | 2 | 1 | ==3== | **3** | 3 |

Answer: 3 edges (path 4 → 2 → 1 → 3).

### Steps

1. Global ~diameter = 0~ rakho
2. ~height(null)~ returns 0
3. Har node pe: ~lh = height(left)~, ~rh = height(right)~
4. ~diameter = Math.max(diameter, lh + rh)~ update karo
5. Parent ko ~1 + Math.max(lh, rh)~ return karo

### Complexity

- **Time: O(n)** — ek post-order pass, har node ek baar
- **Space: O(h)** — recursion stack (global to bas ek int hai)

> INTERVIEW: "Path root se guzarta hai?" — zaroori nahi. Bend KISI BHI node pe ho sakta hai,
> isliye har node pe lh + rh check karke global max rakhte hain.`,
        diagram: `     1
    / \\
   2   3
  / \\
 4   5

bend at 2: 4→2→5    = lh+rh = 1+1 = 2
bend at 1: 4→2→1→3  = lh+rh = 2+1 = 3 (best)
diameter = 3 edges`,
        memoryHook: `Every node asks: if my best path bends through me, how long is it?`,
        hint: `The best path might not pass through the root — through which node MUST the best path pass?`,
        tags: `dsa, trees, dfs, frequently-asked`,
        difficulty: `EASY`,
        codeExample:
          'private int diameter = 0;\n\npublic int diameterOfBinaryTree(TreeNode root) {\n    height(root);\n    return diameter;\n}\n\nprivate int height(TreeNode node) {\n    if (node == null) return 0;\n    int lh = height(node.left), rh = height(node.right);\n    diameter = Math.max(diameter, lh + rh); // path bending here\n    return 1 + Math.max(lh, rh);\n}',
      },
      {
        question: `Balanced Binary Tree (LC 110) — is the tree height-balanced (every node: |leftH - rightH| <= 1)?`,
        answer: `Height function with a **sentinel**:

- Returns height normally
- Returns **-1** the instant any subtree fails — "already unbalanced"
- Any node seeing -1 from a child short-circuits upward

==|lh - rh| > 1 anywhere → whole tree unbalanced.== O(n) single pass versus O(n^2) naive.`,
        answerHi: `Height function + **sentinel**:

- Normal case: height return karo
- Koi subtree fail hote hi **-1** — "already unbalanced"
- Child se -1 aaya to turant upar -1 bhejo

==Kahin bhi |lh - rh| > 1 → poora tree unbalanced.== O(n) ek pass, naive O(n^2).`,
        explanation: `### Problem in one line

Is every node's left and right subtree within **1 level** of each other? For the tilted tree
below the answer is **false** — at node 1, the left side is 3 deep, the right only 1.

### The boring way

- At every node, call ~height()~ for both sides, compare, recurse → O(n^2)
- The same subtrees get measured over and over
- It passes LeetCode... slowly. Interviewers want the one-pass version

### The smart idea

Think of a **hanging wind chime (mobile)**. Every joint must have two chains of roughly equal
length. If ANY joint tilts badly, the whole chime looks broken.

So the height function doubles as a reporter: if its subtree is fine, it returns the height.
If something below is already broken, ==it returns -1 — a red flag that travels straight to the top==. Every caller checks "did my child raise the flag?" and passes it up without doing
any extra work.

### Dry run

~~~
        1
       / \\
      2   3
     /|
    4 5
   /
  6
~~~

| node | lh | rh | abs diff | returns |
|---|---|---|---|---|
| 6 | 0 | 0 | 0 | 1 |
| 4 | 1 | 0 | 1 | 2 |
| 5 | 0 | 0 | 0 | 1 |
| 2 | 2 | 1 | 1 | 3 |
| 3 | 0 | 0 | 0 | 1 |
| 1 | 3 | 1 | ==2 > 1== | **-1** |

~isBalanced~ sees -1 → **false**.

### Steps

1. ~height(null)~ returns 0
2. Get ~lh~ from the left child — if it is -1, return -1 immediately
3. Get ~rh~ from the right child — if it is -1, return -1 immediately
4. If ~Math.abs(lh - rh) > 1~ → return -1 (red flag)
5. Otherwise return ~1 + Math.max(lh, rh)~

### Complexity

- **Time: O(n)** — every node visited once, failures short-circuit
- **Space: O(h)** — recursion stack

> INTERVIEW: "Why -1 and not a boolean pair?" — height is never negative, so -1 is a safe
> sentinel value. One return, zero extra objects. Same early-exit spirit as Validate BST.`,
        explanationHi: `### Ek line mein problem

Kya har node ka left aur right subtree ek-doosre se sirf **1 level** alag hain? Neeche ke
jhuke hue tree ka answer **false** — node 1 pe left 3 levels deep hai, right sirf 1.

### Boring wala tarika

- Har node pe dono taraf ~height()~ call karo, compare karo, recurse karo → O(n^2)
- Wahi subtrees baar-baar napte hain
- LeetCode pe pass ho jaata hai... dheere dheere. Interviewer one-pass version maangega

### Smart idea

**Latki hui wind chime (mobile)** ki tarah socho. Har joint ki dono chains lagbhag barabar
lambi honi chahiye. AGAR koi joint buri tarah jhuk gaya, poora chime kharab dikhta hai.

To height function reporter ka double duty karta hai: subtree theek hai to height return
karo. Neeche kuch pehle se toota hai to ==-1 return karo — red flag jo seedha upar tak jaata hai==. Har caller check karta hai "bachche ne flag uthaya?" aur bina extra kaam kiye
aage bhej deta hai.

### Dry run

~~~
        1
       / \\
      2   3
     /|
    4 5
   /
  6
~~~

| node | lh | rh | abs diff | return |
|---|---|---|---|---|
| 6 | 0 | 0 | 0 | 1 |
| 4 | 1 | 0 | 1 | 2 |
| 5 | 0 | 0 | 0 | 1 |
| 2 | 2 | 1 | 1 | 3 |
| 3 | 0 | 0 | 0 | 1 |
| 1 | 3 | 1 | ==2 > 1== | **-1** |

~isBalanced~ ko -1 mila → **false**.

### Steps

1. ~height(null)~ returns 0
2. Left se ~lh~ lo — agar -1 hai to turant -1 return karo
3. Right se ~rh~ lo — agar -1 hai to turant -1 return karo
4. ~Math.abs(lh - rh) > 1~ → return -1 (red flag)
5. Warna ~1 + Math.max(lh, rh)~ return karo

### Complexity

- **Time: O(n)** — har node ek baar, fail hone par short-circuit
- **Space: O(h)** — recursion stack

> INTERVIEW: "-1 kyun, boolean pair kyun nahi?" — height kabhi negative nahi hoti, to -1
> safe sentinel hai. Ek return value, zero extra objects. Validate BST wali hi early-exit
> spirit hai.`,
        diagram: `        1
       / \\
      2   3
     /|
    4 5
   /
  6

h(6)=1  h(5)=1  h(4)=2  h(3)=1
h(2)=1+max(2,1)=3
h(1): |3-1| = 2 > 1 → -1 → NOT balanced`,
        memoryHook: `Height with a lie detector: -1 means "a subtree below already failed".`,
        hint: `How can one subtree's "unbalanced" verdict travel instantly to the root?`,
        tags: `dsa, trees, dfs`,
        difficulty: `EASY`,
        codeExample:
          'public boolean isBalanced(TreeNode root) {\n    return height(root) != -1;\n}\n\nprivate int height(TreeNode node) {\n    if (node == null) return 0;\n    int lh = height(node.left);\n    if (lh == -1) return -1;\n    int rh = height(node.right);\n    if (rh == -1) return -1;\n    if (Math.abs(lh - rh) > 1) return -1;\n    return 1 + Math.max(lh, rh);\n}',
      },
      {
        question: `Same Tree (LC 100) — are two binary trees structurally identical with equal values?`,
        answer: `Walk both trees **together**, same step:

- Both ~null~ → true
- Only one ~null~, or values differ → false
- Recurse ~(p.left, q.left)~ and ~(p.right, q.right)~

==This 3-case base triad solves every two-tree problem.== O(n) time, O(h) space.`,
        answerHi: `Dono trees **saath-saath** chalo, same step:

- Dono ~null~ → true
- Koi ek ~null~ ya values alag → false
- ~(p.left, q.left)~ aur ~(p.right, q.right)~ pe recurse

==Yeh 3-case base triad har two-tree problem solve karta hai.== O(n) time, O(h) space.`,
        explanation: `### Problem in one line

Are two binary trees identical — same shape, same values in the same spots? ~[1,2,3]~ vs
~[1,2,3]~ → true; ~[1,2]~ vs ~[1,null,2]~ → false.

### The boring way

- Serialize both trees to strings and compare — works, but hides the real skill
- Compare all values, then check the shape separately — two passes, clunky
- The interviewer wants the simultaneous walk

### The smart idea

Think of a **twin check at a school gate**. Two kids walk in together, side by side. At any
moment only three things can happen:

- **Both missing** → still twins so far
- **Only one missing** → mismatch, stop
- **Both present** → compare badges, then send their juniors forward together

==Every pair (p, q) is in exactly one of 3 situations== — that is the entire problem. Two
recursive calls, joined with ~&&~.

### Dry run

~~~
p:   1          q:   1
    / \\    vs      / \\
   2   3         2   3
~~~

| pair | both null? | one null? | values | verdict |
|---|---|---|---|---|
| (1, 1) | no | no | equal | go deeper |
| (2, 2) | no | no | equal | true |
| (null, null) | ==yes== | — | — | true |
| (3, 3) | no | no | equal | true |

Final: **true** — same tree.

### Steps

1. If ~p == null && q == null~ → return true
2. If only one is null, or ~p.val != q.val~ → return false
3. Recurse left: ~isSameTree(p.left, q.left)~
4. Recurse right: ~isSameTree(p.right, q.right)~
5. The answer is left AND right

### Complexity

- **Time: O(n)** — each pair is compared once
- **Space: O(h)** — recursion stack

> INTERVIEW: "Related problems?" — Symmetric Tree (mirror the triad: compare p.left with
> q.right) and Subtree of Another Tree (run this check at every candidate root).`,
        explanationHi: `### Ek line mein problem

Kya do binary trees bilkul same hain — same shape, same jagah pe same values? ~[1,2,3]~ vs
~[1,2,3]~ → true; ~[1,2]~ vs ~[1,null,2]~ → false.

### Boring wala tarika

- Dono trees ko string mein serialize karke compare — chalta hai, par asli skill chhup jaati hai
- Pehle saari values compare karo, phir shape alag se — do pass, clumsy
- Interviewer simultaneous walk chahta hai

### Smart idea

**School gate pe twin check** ki tarah socho. Do bachche saath-saath aage badhte hain. Har
waqt sirf teen cheezein ho sakti hain:

- **Dono gayab** → ab tak tak match hai
- **Sirf ek gayab** → mismatch, stop
- **Dono maujood** → badge compare karo, phir dono ke juniors ko saath aage bhejo

==Har pair (p, q) in teen situations mein se exactly ek mein hota hai== — yahi poora problem
hai. Do recursive calls, ~&&~ se jude hue.

### Dry run

~~~
p:   1          q:   1
    / \\    vs      / \\
   2   3         2   3
~~~

| pair | dono null? | ek null? | values | verdict |
|---|---|---|---|---|
| (1, 1) | nahi | nahi | same | aur andar |
| (2, 2) | nahi | nahi | same | true |
| (null, null) | ==haan== | — | — | true |
| (3, 3) | nahi | nahi | same | true |

Final: **true** — same tree.

### Steps

1. ~p == null && q == null~ → return true
2. Sirf ek null, ya ~p.val != q.val~ → return false
3. Left recurse: ~isSameTree(p.left, q.left)~
4. Right recurse: ~isSameTree(p.right, q.right)~
5. Answer = left AND right

### Complexity

- **Time: O(n)** — har pair ek baar compare hota hai
- **Space: O(h)** — recursion stack

> INTERVIEW: "Related problems?" — Symmetric Tree (triad ko mirror karo: p.left se q.right
> compare) aur Subtree of Another Tree (har candidate root pe yahi check chalao).`,
        diagram: `p:   1          q:   1
    / \\    vs      / \\
   2   3         2   3

compare(1,1): equal ✓
compare(2,2): equal ✓
compare(3,3): equal ✓   → same tree`,
        memoryHook: `Both dead = match. One dead = mismatch. Both alive = compare and descend.`,
        hint: `How many distinct situations exist for the pair (p, q) at any step?`,
        tags: `dsa, trees, dfs`,
        difficulty: `EASY`,
        codeExample:
          'public boolean isSameTree(TreeNode p, TreeNode q) {\n    if (p == null && q == null) return true;\n    if (p == null || q == null) return false;\n    if (p.val != q.val) return false;\n    return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);\n}',
      },
      {
        question: `Subtree of Another Tree (LC 572) — is subRoot an exact subtree of root?`,
        answer: `Reuse **Same Tree** as a helper:

- At every node of root, ask ~isSameTree(node, subRoot)~
- Match anywhere → true; else try left, then right

O(n · m) worst case. Bonus: ==serialize both trees (with null markers) and it becomes a substring search==.`,
        answerHi: `**Same Tree** ko helper bana ke reuse karo:

- Root ke har node pe poocho: ~isSameTree(node, subRoot)~
- Kahin bhi match → true; warna left, phir right

O(n · m) worst case. Bonus: ==dono trees serialize karo (null markers ke saath) — substring search ban gaya==.`,
        explanation: `### Problem in one line

Does root contain an **exact copy** of subRoot somewhere inside — same shape, same values?
For root ~[3,4,5,1,2]~ and subRoot ~[4,1,2]~ the answer is **true**.

### The boring way

- Write fresh comparison code at every node — nested pointer checks, copy-paste chaos
- Or hunt for subRoot's root value, then still compare trees by hand
- You ALREADY solved tree comparison in Same Tree — reuse it, do not rewrite it

### The smart idea

Think of **searching a family album for one specific photo**. You flip to each photo and ask:
"is THIS the one, exactly?" You already know how to compare two photos — that is Same Tree.

So: ==knock on every node, run the Same Tree check there.== The moment one says "exact
match", you are done. The ~||~ short-circuits, so you stop early.

### Dry run

~~~
root:    3          subRoot:  4
        / \\                   / \\
       4   5                 1   2
      / \\
     1   2
~~~

| candidate node | isSameTree(node, subRoot)? |
|---|---|
| 3 | 3 ≠ 4 → no |
| 4 | ==match! (children 1, 2 line up too)== |
| 5 | never checked — already true |

### Steps

1. If ~root == null~ → false (nothing left to match)
2. If ~isSameTree(root, subRoot)~ → true
3. Otherwise recurse left
4. Or recurse right (~||~ — first true wins)

### Complexity

- **Time: O(n · m)** — n nodes in root, each check costs up to m nodes
- **Space: O(n)** — recursion depth of the outer walk

> INTERVIEW: "Faster?" — serialize both trees with **null markers** (else the structure is
> ambiguous) and do a substring search. A real speedup needs KMP / Rabin-Karp — Java's
> ~indexOf~ is also O(n · m) worst case.`,
        explanationHi: `### Ek line mein problem

Kya root ke andar kahin subRoot ki **exact copy** hai — same shape, same values? Root
~[3,4,5,1,2]~ aur subRoot ~[4,1,2]~ → **true**.

### Boring wala tarika

- Har node pe naya comparison code likho — nested pointer checks, copy-paste ka jungle
- Ya subRoot ki root value dhoondo, phir bhi trees haath se compare karo
- Tree comparison to Same Tree mein SOLVE kar chuke ho — reuse karo, dobara mat likho

### Smart idea

**Family album mein ek photo dhoondhne** ki tarah socho. Har photo pe jaake poocho: "yahi
wali hai, bilkul exact?" Do photos compare karna to aata hai — wahi Same Tree hai.

To: ==har node pe dastak do, wahin Same Tree check chalao.== Jis bhi node ne "exact match"
bola, kaam khatam. ~||~ short-circuit karke early rok deta hai.

### Dry run

~~~
root:    3          subRoot:  4
        / \\                   / \\
       4   5                 1   2
      / \\
     1   2
~~~

| candidate node | isSameTree(node, subRoot)? |
|---|---|
| 3 | 3 ≠ 4 → nahi |
| 4 | ==match! (bachche 1, 2 bhi line mein)== |
| 5 | check hi nahi hua — already true |

### Steps

1. ~root == null~ → false (match karne ko kuch nahi bacha)
2. ~isSameTree(root, subRoot)~ → true
3. Warna left pe recurse karo
4. Ya right pe (~||~ — pehla true jeet gaya)

### Complexity

- **Time: O(n · m)** — root mein n nodes, har check pe m tak nodes
- **Space: O(n)** — bahar wali walk ki recursion depth

> INTERVIEW: "Faster?" — dono trees ko **null markers** ke saath serialize karo (warna
> structure ambiguous ho jaata hai) aur substring search karo. Asli speedup ke liye KMP /
> Rabin-Karp chahiye — Java ka ~indexOf~ bhi worst case O(n · m) hai.`,
        diagram: `root:    3         subRoot:   4
        /   \\                  / \\
       4     5                1   2
      / \\
     1   2

try isSame at every node → matches at node 4 → TRUE`,
        memoryHook: `Knock on every door and ask: is my subtree living here, exactly?`,
        hint: `You already know how to compare two trees — where are the candidate starting points?`,
        tags: `dsa, trees, dfs`,
        difficulty: `EASY`,
        codeExample:
          'public boolean isSubtree(TreeNode root, TreeNode subRoot) {\n    if (root == null) return false;\n    if (isSameTree(root, subRoot)) return true;\n    return isSubtree(root.left, subRoot) || isSubtree(root.right, subRoot);\n}\n\nprivate boolean isSameTree(TreeNode p, TreeNode q) {\n    if (p == null && q == null) return true;\n    if (p == null || q == null || p.val != q.val) return false;\n    return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);\n}',
      },
      {
        question: `Lowest Common Ancestor of a BST (LC 235) — find the LCA of two nodes in a BST.`,
        answer: `Walk down from the root, using BST order:

- Both ~p, q~ **smaller** than cur → go left
- Both **bigger** → go right
- ==The first node where they split (or equals one of them) is the LCA==

Iterative, O(h) time, O(1) space. No parent pointers needed.`,
        answerHi: `Root se neeche chalo, BST order ka fayda lo:

- ~p, q~ dono cur se **chhote** → left jao
- Dono **bade** → right jao
- ==Jahan pehle baar split hon (ya cur hi p/q ho) — wahi LCA==

Iterative, O(h) time, O(1) space. Parent pointer ki zaroorat nahi.`,
        explanation: `### Problem in one line

In a BST, find the **lowest node** that has both p and q in its subtree (a node counts as
its own ancestor). For the tree below, LCA(2, 8) = **6**.

### The boring way

- Find paths root → p and root → q, store both lists, compare node by node
- Two traversals plus two lists — correct, but wastes the BST gift
- The interviewer will nudge: "it is a BST... anything special?"

### The smart idea

Think of a **company org chart** with sorted departments: left department = smaller IDs,
right = bigger IDs. You check where two employees sit, walking from the top.

At each manager, one question: ==do p and q sit on the SAME side of me?==

- Both smaller → both are in the left department → walk left
- Both bigger → walk right
- One smaller, one bigger (or one IS me) → **this manager is the fork — the LCA**

The fork is the last point both employees share on their way down.

### Dry run

~~~
        6
       / \\
      2   8
     /|   |\\
    0 4   7 9
      |
      3
~~~

| query | cur | both < cur? | both > cur? | action |
|---|---|---|---|---|
| (2, 8) | 6 | 2 yes, 8 no | no | ==split → return 6== |
| (2, 4) | 6 | yes — 2, 4 < 6 | no | go left |
| (2, 4) | 2 | no (2 == 2) | no | ==return 2== |

### Steps

1. Start ~cur = root~
2. While ~cur != null~:
3. If ~p.val < cur.val && q.val < cur.val~ → ~cur = cur.left~
4. Else if both greater → ~cur = cur.right~
5. Else → return ~cur~ (split point, or cur equals p/q)

### Complexity

- **Time: O(h)** — one root-to-node walk, h = height
- **Space: O(1)** — just a pointer, no recursion

> INTERVIEW: "LCA in a normal binary tree?" — no ordering to guide you, so DFS both subtrees
> and combine reports (LC 236, next question). They ask both to check if you USE the BST
> property.`,
        explanationHi: `### Ek line mein problem

BST mein woh **sabse neeche wala node** dhundo jiske subtree mein p aur q dono aate hain
(node khud apna ancestor count hota hai). Neeche ke tree mein LCA(2, 8) = **6**.

### Boring wala tarika

- Root → p aur root → q ke paths nikalo, dono list mein rakho, node by node compare karo
- Do traversal + do list — correct, par BST ka gift waste
- Interviewer nudge karega: "BST hai... kuch special?"

### Smart idea

**Company org chart** ki tarah socho jisme departments sorted hain: left department = chhote
IDs, right = bade IDs. Do employees kahan baithe hain, upar se check karte jao.

Har manager pe ek sawaal: ==kya p aur q MERE ek hi side pe hain?==

- Dono chhote → dono left department mein → left chalo
- Dono bade → right chalo
- Ek chhota, ek bada (ya koi khud main) → **yahi manager fork hai — LCA**

Fork dono employees ke raste ka aakhri common point hai.

### Dry run

~~~
        6
       / \\
      2   8
     /|   |\\
    0 4   7 9
      |
      3
~~~

| query | cur | dono < cur? | dono > cur? | action |
|---|---|---|---|---|
| (2, 8) | 6 | 2 haan, 8 nahi | nahi | ==split → return 6== |
| (2, 4) | 6 | haan — 2, 4 < 6 | nahi | left jao |
| (2, 4) | 2 | nahi (2 == 2) | nahi | ==return 2== |

### Steps

1. ~cur = root~ se shuru karo
2. Jab tak ~cur != null~:
3. ~p.val < cur.val && q.val < cur.val~ → ~cur = cur.left~
4. Warna dono bade → ~cur = cur.right~
5. Warna → ~cur~ return karo (split point, ya cur == p/q)

### Complexity

- **Time: O(h)** — ek root-to-node walk, h = height
- **Space: O(1)** — bas ek pointer, koi recursion nahi

> INTERVIEW: "Normal binary tree mein LCA?" — ordering guide nahi karegi, to dono subtrees
> DFS karke reports combine karo (LC 236, agla sawaal). Dono isliye poochte hain ki dekhein
> aap BST property USE karte ho ya nahi.`,
        diagram: `        6
       / \\
      2   8
     /|   |\\
    0 4   7 9
      |
      3

LCA(2,8): 2<6, 8>6 → split at 6 → LCA=6
LCA(2,4): both<6 → left; at 2, p==2 → LCA=2`,
        memoryHook: `Walk down until the pair splits — the fork IS the ancestor.`,
        hint: `In a BST, what does it mean when p and q are on the same side vs opposite sides of the current node?`,
        tags: `dsa, trees, bst, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample:
          'public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {\n    TreeNode cur = root;\n    while (cur != null) {\n        if (p.val < cur.val && q.val < cur.val) cur = cur.left;\n        else if (p.val > cur.val && q.val > cur.val) cur = cur.right;\n        else return cur; // split point (or equal to one of them)\n    }\n    return null;\n}',
      },
      {
        question: `Lowest Common Ancestor of a Binary Tree (LC 236) — LCA without the BST property (nodes exist in the tree).`,
        answer: `DFS where each subtree **reports what it found**:

- It returns ~p~, ~q~, or ~null~
- ==A node that gets non-null from BOTH sides is the LCA==
- One-sided result? Pass it upward unchanged

O(n) time, O(h) space. Works with no BST property at all.`,
        answerHi: `DFS jahan har subtree **report bhejta hai**:

- Return ~p~, ~q~, ya ~null~
- ==Jis node ko DONO taraf se non-null mila — wahi LCA==
- Ek taraf se mila? Usse unchanged upar bhejo

O(n) time, O(h) space. BST property ki zaroorat hi nahi.`,
        explanation: `### Problem in one line

Find the lowest node that has both p and q in its subtree — in a NORMAL binary tree (no
order). For the tree below, LCA(5, 1) = **3**.

### The boring way

- Store the root → p and root → q paths in lists, compare, keep the last common node
- Correct, but two passes plus extra space
- Without BST order you cannot just walk down — you must search everywhere

### The smart idea

Think of **two kids lost in a mall**. Every section head shouts one message up to their
manager: "I found one of the kids!" or "nothing here".

Messages flow **bottom-up**. The first manager who hears reports from BOTH their sections —
==that manager is where the kids' paths meet: the LCA==.

The recursion returns ~p~ or ~q~ if the subtree contains one, else ~null~. A node that ever
sees both sides non-null is the fork.

### Dry run

~~~
        3
       / \\
      5   1
     /|   |\\
    6 2   0 8
      /|
     7 4
~~~

LCA(5, 1):

| node | what happens | returns |
|---|---|---|
| 5 | ~root == p~ — report myself | 5 |
| 1 | ~root == q~ — report myself | 1 |
| 3 | left = 5, right = 1 → both! | **3 (LCA)** |

(For LCA(7, 4): both live under node 2, so node 2 sees both reports first → answer 2.)

### Steps

1. If ~root == null~ or ~root == p~ or ~root == q~ → return ~root~
2. Recurse left, save as ~left~
3. Recurse right, save as ~right~
4. Both non-null → return ~root~ (the fork)
5. Otherwise pass up whichever side is non-null

### Complexity

- **Time: O(n)** — each node visited once
- **Space: O(h)** — recursion stack

> INTERVIEW: "Distance between two nodes?" — ~dist = depth(p) + depth(q) - 2 * depth(lca)~.
> Same LCA, one extra formula.`,
        explanationHi: `### Ek line mein problem

Normal binary tree (koi order nahi) mein woh node dhundo jiske subtree mein p aur q dono
hain. Neeche ke tree mein LCA(5, 1) = **3**.

### Boring wala tarika

- Root → p aur root → q ke paths list mein rakho, compare karo, last common node rakho
- Correct, par do pass aur extra space
- BST order ke bina seedha neeche nahi ja sakte — har jagah search karna padta hai

### Smart idea

**Mall mein do kho gaye bachche** ki tarah socho. Har section head apne manager ko ek hi
message pukarta hai: "mere section mein ek bachcha mila!" ya "yahan kuch nahi".

Messages **neeche se upar** flow karte hain. Pehla manager jise APNE dono sections se
report aayi — ==wahi manager ke paas bachchon ke raste milte hain: LCA==.

Recursion subtree mein p ya q mila to wahi return karta hai, warna ~null~. Jis node ko kabhi
dono taraf se non-null mila, wahi fork hai.

### Dry run

~~~
        3
       / \\
      5   1
     /|   |\\
    6 2   0 8
      /|
     7 4
~~~

LCA(5, 1):

| node | kya hota hai | return |
|---|---|---|
| 5 | ~root == p~ — khud ko report karo | 5 |
| 1 | ~root == q~ — khud ko report karo | 1 |
| 3 | left = 5, right = 1 → dono! | **3 (LCA)** |

(LCA(7, 4) ke liye: dono node 2 ke neeche hain, to node 2 ko pehle dono reports milti
hain → answer 2.)

### Steps

1. ~root == null~ ya ~root == p~ ya ~root == q~ → ~root~ return karo
2. Left recurse karo, ~left~ mein save karo
3. Right recurse karo, ~right~ mein save karo
4. Dono non-null → ~root~ return karo (fork)
5. Warna jo bhi taraf non-null hai, wahi upar bhejo

### Complexity

- **Time: O(n)** — har node ek baar visit
- **Space: O(h)** — recursion stack

> INTERVIEW: "Do nodes ke beech distance?" — ~dist = depth(p) + depth(q) - 2 * depth(lca)~.
> Same LCA, bas ek extra formula.`,
        diagram: `        3
       / \\
      5   1
     /|   |\\
    6 2   0 8
      /|
     7 4

LCA(5,1): 3 gets 5 (left) + 1 (right) → 3
LCA(7,4): both under 2 → 2 gets both
          reports first → LCA=2`,
        memoryHook: `Each subtree reports which target it saw; the fork sees both reports first.`,
        hint: `What should a subtree return — and what does it mean when both of your children return something?`,
        tags: `dsa, trees, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample:
          'public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {\n    if (root == null || root == p || root == q) return root;\n    TreeNode left = lowestCommonAncestor(root.left, p, q);\n    TreeNode right = lowestCommonAncestor(root.right, p, q);\n    if (left != null && right != null) return root; // fork\n    return (left != null) ? left : right;\n}',
      },
      {
        question: `Binary Tree Level Order Traversal (LC 102) — BFS level by level.`,
        answer: `BFS with the **level-size snapshot**:

- Note ~queue.size()~ when a level starts — that IS the level
- Pop exactly that many nodes into a list, pushing their children
- Repeat until the queue is empty

==One list per level, like [[3], [9,20], [15,7]].== O(n) time, O(n) space.`,
        answerHi: `BFS + **level-size snapshot**:

- Level shuru hote hi ~queue.size()~ note karo — wahi level hai
- Exactly utne hi nodes pop karo ek list mein, bachche push karte jao
- Queue khali hone tak repeat

==Har level ki apni list, jaise [[3], [9,20], [15,7]].== O(n) time, O(n) space.`,
        explanation: `### Problem in one line

Return the tree level by level, top to bottom. For ~[3,9,20,null,null,15,7]~ the answer is
~[[3], [9,20], [15,7]]~.

### The boring way

- DFS with (node, depth) pairs, then group values by depth in a map
- Works, but you index and stitch afterwards — extra moving parts
- The queue gives you the ordering for free

### The smart idea

Think of a **school photo**. The photographer never mixes rows: "front row first, then the
next". A queue does exactly that.

Here is the secret: ==when a level starts, the queue holds EXACTLY that level== — the
children have not entered yet. So:

1. Freeze ~size = queue.size()~ — the current row's headcount
2. Pop exactly ~size~ nodes → that is one row
3. While popping, push their children to the back → they form the NEXT row

Freeze → pop → push. The frozen number is what keeps levels separate.

### Dry run

~~~
      3
     / \\
    9  20
       / \\
      15  7
~~~

| queue at start | frozen size | pop → level | children pushed |
|---|---|---|---|
| [3] | 1 | [3] | 9, 20 |
| [9, 20] | 2 | [9, 20] | 15, 7 |
| [15, 7] | 2 | [15, 7] | — |

Result: ~[[3], [9,20], [15,7]]~

### Steps

1. Empty root → return an empty list
2. Offer the root into a queue
3. While the queue is not empty: freeze ~size = queue.size()~
4. Loop ~size~ times: poll a node, add its value to ~level~, offer its children
5. Add ~level~ to the result

### Complexity

- **Time: O(n)** — every node enters and leaves the queue once
- **Space: O(n)** — the widest level can hold ~n/2~ nodes

> INTERVIEW: "Variations?" — Right Side View (take each level's last), Zigzag (reverse every
> other level), Average of Levels (sum each level). One template, a dozen problems.`,
        explanationHi: `### Ek line mein problem

Tree ko level by level, upar se neeche return karo. ~[3,9,20,null,null,15,7]~ ka answer
~[[3], [9,20], [15,7]]~.

### Boring wala tarika

- DFS mein (node, depth) pairs, phir depth ke hisaab se map mein group karo
- Chalta hai, par baad mein index-stitch karna padta hai — extra kaam
- Queue yeh ordering free mein deti hai

### Smart idea

**School photo** ki tarah socho. Photographer kabhi rows mix nahi karta: "pehle front row,
phir agli row". Queue bilkul yahi karti hai.

Secret yeh hai: ==level shuru hote waqt queue mein EXACTLY wahi level hota hai== — bachche
abhi ghusa nahi hain. To:

1. ~size = queue.size()~ freeze karo — current row ki headcount
2. Exactly ~size~ nodes pop karo → ek row complete
3. Pop karte waqt unke bachche peeche push karo → agli row ban jaayegi

Freeze → pop → push. Frozen number hi levels ko alag rakhta hai.

### Dry run

~~~
      3
     / \\
    9  20
       / \\
      15  7
~~~

| queue shuru mein | frozen size | pop → level | bachche push hue |
|---|---|---|---|
| [3] | 1 | [3] | 9, 20 |
| [9, 20] | 2 | [9, 20] | 15, 7 |
| [15, 7] | 2 | [15, 7] | — |

Result: ~[[3], [9,20], [15,7]]~

### Steps

1. Root null → khali list return karo
2. Root ko queue mein daalo
3. Queue khali na ho: ~size = queue.size()~ freeze karo
4. ~size~ baar loop: node poll, value ~level~ mein add, bachche offer karo
5. ~level~ ko result mein daalo

### Complexity

- **Time: O(n)** — har node ek baar queue mein aata hai, ek baar jaata hai
- **Space: O(n)** — sabse wide level pe ~n/2~ nodes ho sakte hain

> INTERVIEW: "Variations?" — Right Side View (har level ka last), Zigzag (alternate levels
> reverse), Average of Levels (har level ka sum). Ek template, dozen problems.`,
        diagram: `     3
    / \\
   9  20
      / \\
     15  7

queue [3]     size=1 → pop 3, push 9,20 → [3]
queue [9,20]  size=2 → pop both, push 15,7 → [9,20]
queue [15,7]  size=2 → pop both → [15,7]`,
        memoryHook: `Freeze the queue size — that number IS the current level.`,
        hint: `At the moment a level starts, what does the queue contain and how do you count it?`,
        tags: `dsa, trees, bfs, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample:
          'public List<List<Integer>> levelOrder(TreeNode root) {\n    List<List<Integer>> res = new ArrayList<>();\n    if (root == null) return res;\n    Queue<TreeNode> queue = new LinkedList<>();\n    queue.offer(root);\n    while (!queue.isEmpty()) {\n        int size = queue.size();               // freeze level size\n        List<Integer> level = new ArrayList<>();\n        for (int i = 0; i < size; i++) {\n            TreeNode n = queue.poll();\n            level.add(n.val);\n            if (n.left != null) queue.offer(n.left);\n            if (n.right != null) queue.offer(n.right);\n        }\n        res.add(level);\n    }\n    return res;\n}',
      },
      {
        question: `Binary Tree Right Side View (LC 199) — values visible looking at the tree from the right.`,
        answer: `DFS, **right child first**:

- At each node: if ~depth == res.size()~, record it
- ==The first visitor at each depth is the rightmost node==
- Then recurse right, then left

O(n) time, O(h) space. (BFS works too: take the last node of each level.)`,
        answerHi: `DFS, **right child pehle**:

- Har node pe: ~depth == res.size()~ to record karo
- ==Har depth ka PEHLA visitor hi rightmost node hai==
- Phir right recurse, phir left

O(n) time, O(h) space. (BFS se bhi: har level ka last node utha lo.)`,
        explanation: `### Problem in one line

Stand to the RIGHT of the tree — which values do you see? For ~[1,2,3,null,5,null,4]~ the
answer is ~[1, 3, 4]~.

### The boring way

- Full level-order BFS, take the last value of each level
- Works, but it builds whole levels you mostly throw away
- DFS visits exactly one "winner" per level — leaner

### The smart idea

Think of a **class photo shot from the right side**. Only the rightmost student of each row
is visible; everyone else hides behind them.

Trick: do DFS but go **right first**. Then the first node you meet at any new depth is that
row's rightmost student. If ~depth == res.size()~, you are the first at this depth — ==record yourself==. Later arrivals at the same depth find the seat taken and stay silent.

Left view instead? Same code, just visit the left child first.

### Dry run

~~~
      1         <- see 1
     / \\
    2   3       <- see 3
     \\   \\
      5   4     <- see 4
~~~

| visit order | node | depth | first here? | res |
|---|---|---|---|---|
| 1 | 1 | 0 | yes | [1] |
| 2 | 3 | 1 | yes | [1, 3] |
| 3 | 4 | 2 | yes | [1, 3, 4] |
| 4 | 2 | 1 | no | [1, 3, 4] |
| 5 | 5 | 2 | ==no — 4 got there first== | [1, 3, 4] |

Careful: 5 is the rightmost under 2, but 4 sits at the same depth and was reached first.

### Steps

1. Call ~dfs(node, depth, res)~; return if ~node == null~
2. If ~depth == res.size()~ → first visitor → ~res.add(node.val)~
3. Recurse ~node.right~ with ~depth + 1~ (right first!)
4. Recurse ~node.left~ with ~depth + 1~

### Complexity

- **Time: O(n)** — the DFS still touches every node
- **Space: O(h)** — recursion stack

> INTERVIEW: "BFS version?" — level-order and take the LAST node of each level. Same result;
> O(n) queue space instead of O(h) stack space.`,
        explanationHi: `### Ek line mein problem

Tree ke RIGHT side khade ho — kaunsi values dikhti hain? ~[1,2,3,null,5,null,4]~ ka answer
~[1, 3, 4]~.

### Boring wala tarika

- Poora level-order BFS, har level ka last value utha lo
- Chalta hai, par poore levels banate ho jo zyada-tar phenk dete ho
- DFS har level pe exactly ek "winner" chunta hai — lean

### Smart idea

**Right side se li gayi class photo** ki tarah socho. Har row ka rightmost hi dikhta hai;
baaki sab uske peeche chhupe hain.

Trick: DFS karo par **right pehle** jao. To har naye depth pe milne wala pehla node hi us
row ka rightmost hai. Agar ~depth == res.size()~, to tum is depth pe pehle ho — ==khud ko record karo==. Usi depth pe baad mein aane walo ko seat bhari dikhti hai, woh chup rehte
hain.

Left view chahiye? Same code, bas left child pehle visit karo.

### Dry run

~~~
      1         <- dikhega 1
     / \\
    2   3       <- dikhega 3
     \\   \\
      5   4     <- dikhega 4
~~~

| visit order | node | depth | pehla? | res |
|---|---|---|---|---|
| 1 | 1 | 0 | haan | [1] |
| 2 | 3 | 1 | haan | [1, 3] |
| 3 | 4 | 2 | haan | [1, 3, 4] |
| 4 | 2 | 1 | nahi | [1, 3, 4] |
| 5 | 5 | 2 | ==nahi — 4 pehle pahuncha== | [1, 3, 4] |

Dhyan do: 5 node 2 ka rightmost hai, par same depth pe 4 pehle visit ho gaya tha.

### Steps

1. ~dfs(node, depth, res)~ call karo; ~node == null~ → return
2. ~depth == res.size()~ → pehla visitor → ~res.add(node.val)~
3. ~node.right~ pe ~depth + 1~ ke saath recurse (right pehle!)
4. ~node.left~ pe ~depth + 1~ ke saath recurse

### Complexity

- **Time: O(n)** — DFS har node ko touch karta hai
- **Space: O(h)** — recursion stack

> INTERVIEW: "BFS version?" — level-order chala ke har level ka LAST node lo. Same result;
> stack ki jagah queue ki O(n) space.`,
        diagram: `     1        ← see 1
    / \\
   2   3      ← see 3
    \\   \\
     5   4    ← see 4

right view: [1, 3, 4]`,
        memoryHook: `Right-first DFS: the first node met at every new depth is the visible one.`,
        hint: `If you walk right-first, who is the first node you meet at each depth?`,
        tags: `dsa, trees, bfs`,
        difficulty: `MEDIUM`,
        codeExample:
          'public List<Integer> rightSideView(TreeNode root) {\n    List<Integer> res = new ArrayList<>();\n    dfs(root, 0, res);\n    return res;\n}\n\nprivate void dfs(TreeNode node, int depth, List<Integer> res) {\n    if (node == null) return;\n    if (depth == res.size()) res.add(node.val);  // first at this depth\n    dfs(node.right, depth + 1, res);             // right first!\n    dfs(node.left, depth + 1, res);\n}',
      },
      {
        question: `Count Good Nodes in Binary Tree (LC 1448) — a node is good if no ancestor has a greater value.`,
        answer: `DFS carrying the **path maximum** down:

- Node is good if ~node.val >= pathMax~ → count it
- Recurse with ~max(pathMax, node.val)~

==Each path keeps its own running record; match or beat it to count.== O(n) time, O(h) space.`,
        answerHi: `DFS ke saath **path ka maximum** le ke chalo:

- ~node.val >= pathMax~ → node good, gino
- Recurse karo ~max(pathMax, node.val)~ ke saath

==Har path ka apna record hai; match ya beat karo to good.== O(n) time, O(h) space.`,
        explanation: `### Problem in one line

A node is **good** if no ancestor has a BIGGER value (equal is fine). For the tree below,
4 of the 6 nodes are good.

### The boring way

- For every node, walk all the way up to the root checking ancestors → O(n^2)
- Or pass the whole ancestor list down — wasteful
- You only ever need ONE number: the max so far

### The smart idea

Think of a **family record board**. The family record (best score so far) travels down the
generations. A kid is "good" if they ==match or beat the record on THEIR path==.

You do not need the full ancestor list. Just carry the **running maximum** as a DFS
argument. When you branch, each side gets its own copy — so siblings' records never
pollute each other. And since Java copies the int per call, the "undo" is automatic —
free backtracking.

### Dry run

~~~
      3
     / \\
    1   4
   /   / \\
  3   1   5
~~~

| node | path | pathMax on arrival | good? |
|---|---|---|---|
| 3 | 3 | −∞ | **yes** (3 ≥ −∞) |
| 1 | 3→1 | 3 | no (1 < 3) |
| 3 | 3→1→3 | 3 | ==yes (3 ≥ 3 — equal counts!)== |
| 4 | 3→4 | 3 | **yes** (4 ≥ 3) |
| 1 | 3→4→1 | 4 | no (1 < 4) |
| 5 | 3→4→5 | 4 | **yes** (5 ≥ 4) |

Total: **4 good nodes**.

### Steps

1. Start: ~dfs(root, Integer.MIN_VALUE)~
2. ~null~ → return 0
3. ~good = node.val >= pathMax ? 1 : 0~
4. Update ~pathMax = Math.max(pathMax, node.val)~
5. Return ~good + dfs(left) + dfs(right)~

### Complexity

- **Time: O(n)** — one pass, every node once
- **Space: O(h)** — recursion stack (~pathMax~ is a copied int, no extra structure)

> INTERVIEW: "Same pattern elsewhere?" — Path Sum (carry a running sum), Validate BST (carry
> min/max bounds). "Pass context down" is a top-3 tree pattern.`,
        explanationHi: `### Ek line mein problem

Node tab **good** hai jab koi bhi ancestor usse BADA na ho (equal chalta hai). Neeche ke
tree mein 6 mein se 4 nodes good hain.

### Boring wala tarika

- Har node ke liye root tak jaake ancestors check karo → O(n^2)
- Ya poora ancestor list neeche le chalo — waste
- Aapko sirf EK number chahiye: ab tak ka max

### Smart idea

**Family record board** ki tarah socho. Family record (ab tak ka best score) generations
ke saath neeche travel karta hai. Bachcha tab "good" hai jab woh ==APNE path ke record ko match ya beat kare==.

Poore ancestor list ki zaroorat nahi. Bas **running maximum** ko DFS argument ki tarah le
jao. Branch karte waqt har taraf apni COPY jaati hai — siblings ke records ek doosre ko
kharab nahi karte. Aur Java har call mein int copy karta hai, to "undo" khud-ba-khud ho
jaata hai — free backtracking.

### Dry run

~~~
      3
     / \\
    1   4
   /   / \\
  3   1   5
~~~

| node | path | aate waqt pathMax | good? |
|---|---|---|---|
| 3 | 3 | −∞ | **haan** (3 ≥ −∞) |
| 1 | 3→1 | 3 | nahi (1 < 3) |
| 3 | 3→1→3 | 3 | ==haan (3 ≥ 3 — equal chalta hai!)== |
| 4 | 3→4 | 3 | **haan** (4 ≥ 3) |
| 1 | 3→4→1 | 4 | nahi (1 < 4) |
| 5 | 3→4→5 | 4 | **haan** (5 ≥ 4) |

Total: **4 good nodes**.

### Steps

1. Shuru: ~dfs(root, Integer.MIN_VALUE)~
2. ~null~ → return 0
3. ~good = node.val >= pathMax ? 1 : 0~
4. ~pathMax = Math.max(pathMax, node.val)~ update karo
5. Return ~good + dfs(left) + dfs(right)~

### Complexity

- **Time: O(n)** — ek pass, har node ek baar
- **Space: O(h)** — recursion stack (~pathMax~ copied int hai, koi structure nahi)

> INTERVIEW: "Yahi pattern aur kahan?" — Path Sum (running sum carry karo), Validate BST
> (min/max bounds carry karo). "Context neeche le jaana" top-3 tree pattern hai.`,
        diagram: `      3
     / \\
    1   4
   /   / \\
  3   1   5

path 3:      max 3 → 3≥3  good
path 3→1:    max 3 → 1<3  no
path 3→1→3:  max 3 → 3≥3  good
path 3→4:    max 3 → 4≥3  good
path 3→4→1:  max 4 → 1<4  no
path 3→4→5:  max 4 → 5≥4  good
→ 4 good nodes`,
        memoryHook: `Carry the family record down; a node is good if it matches or beats it.`,
        hint: `What single number, passed down, captures everything about the ancestors that matters?`,
        tags: `dsa, trees, dfs`,
        difficulty: `MEDIUM`,
        codeExample:
          'public int goodNodes(TreeNode root) {\n    return dfs(root, Integer.MIN_VALUE);\n}\n\nprivate int dfs(TreeNode node, int pathMax) {\n    if (node == null) return 0;\n    int good = node.val >= pathMax ? 1 : 0;\n    pathMax = Math.max(pathMax, node.val);\n    return good + dfs(node.left, pathMax) + dfs(node.right, pathMax);\n}',
      },
      {
        question: `Validate Binary Search Tree (LC 98) — is the tree a valid BST (strict inequalities, whole-subtree bounds)?`,
        answer: `DFS carrying **(min, max) bounds**:

- Each node must sit strictly inside ~(min, max)~
- Left child inherits ~(min, node.val)~; right inherits ~(node.val, max)~
- ~null~ → valid

==Checking only parent vs child FAILS:== ~[5,4,6,null,null,3,7]~ passes that check but is
invalid. O(n) time, O(h) space.`,
        answerHi: `DFS + **(min, max) bounds**:

- Har node ~(min, max)~ ke STRICTLY andar hona chahiye
- Left child ko ~(min, node.val)~; right ko ~(node.val, max)~
- ~null~ → valid

==Sirf parent-child check FAIL hota hai:== ~[5,4,6,null,null,3,7]~ usse pass ho jaata hai
jabki invalid hai. O(n) time, O(h) space.`,
        explanation: `### Problem in one line

Is the tree a valid BST? Every node must beat its ENTIRE left subtree and lose to its ENTIRE
right subtree — not just its immediate children.

### The boring way

- Check each node against its left and right child only
- ==The shallow check passes [5,4,6,null,null,3,7]==: node 3 < parent 6, so parent-vs-child is happy. But 3 sits in 5’s right subtree, so it must also beat 5 — it does not
- A grandchild must respect ALL ancestors, not just its parent

### The smart idea

Think of **stadium sections with seat-number ranges**. Your section says "seats 100–200".
Move left → your new section shrinks to 100–150. Move right → 150–200. ==Each step down, the allowed interval narrows== — a gift passed down from every ancestor.

So carry ~(min, max)~ down the DFS. Left child gets ~(min, node.val)~; right child gets
~(node.val, max)~. A node outside its interval = invalid, stop.

### Dry run

The tree that fools shallow checks:

~~~
       5
      / \\
     4   6
        / \\
       3   7
~~~

| node | allowed (min, max) | verdict |
|---|---|---|
| 5 | (−∞, +∞) | ok |
| 4 | (−∞, 5) | ok |
| 6 | (5, +∞) | ok |
| 3 | (5, 6) | ==3 ≤ 5 → FAIL== |
| 7 | (6, +∞) | never checked — left failed first |

Answer: **false** — correctly rejected.

### Steps

1. Call ~validate(root, null, null)~ — no limits yet
2. If ~node == null~ → true
3. Fail if ~node.val <= min~ or ~node.val >= max~ (strict!)
4. Left: ~validate(node.left, min, node.val)~
5. Right: ~validate(node.right, node.val, max)~

### Complexity

- **Time: O(n)** — one pass, every node once
- **Space: O(h)** — recursion stack

> INTERVIEW: "Other way?" — in-order traversal must be strictly increasing (~prev < cur~ at
> every step). Same O(n); the bounds version is easier to explain out loud.`,
        explanationHi: `### Ek line mein problem

Kya tree valid BST hai? Har node ko apne POORE left subtree se bada aur POORE right subtree
se chhota hona chahiye — sirf apne bachchon se nahi.

### Boring wala tarika

- Har node ko sirf apne left/right child se compare karo
- ==Shallow check [5,4,6,null,null,3,7] pe pass ho jaata hai==: node 3 parent 6 se chhota hai, parent-child check khush. Par 3 node 5 ke right subtree mein baitha hai, to use 5 se bada hona chahiye — hai hi nahi
- Grandchild ko SAB ancestors respect karne hain, sirf parent nahi

### Smart idea

**Stadium sections aur seat-number ranges** ki tarah socho. Tumhara section bolta hai
"seats 100–200". Left jao → naya section 100–150. Right jao → 150–200. ==Har step neeche, allowed interval tight hota jaata hai== — har ancestor se mila hua tohfa.

To ~(min, max)~ DFS ke saath neeche le jao. Left child ko ~(min, node.val)~; right child ko
~(node.val, max)~. Interval ke bahar ka node = invalid, stop.

### Dry run

Woh tree jo shallow check ko bewakoof banata hai:

~~~
       5
      / \\
     4   6
        / \\
       3   7
~~~

| node | allowed (min, max) | verdict |
|---|---|---|
| 5 | (−∞, +∞) | ok |
| 4 | (−∞, 5) | ok |
| 6 | (5, +∞) | ok |
| 3 | (5, 6) | ==3 ≤ 5 → FAIL== |
| 7 | (6, +∞) | check hi nahi hua — left pehle fail hua |

Answer: **false** — sahi reject hua.

### Steps

1. ~validate(root, null, null)~ call karo — abhi koi limit nahi
2. ~node == null~ → true
3. ~node.val <= min~ ya ~node.val >= max~ → fail (strict!)
4. Left: ~validate(node.left, min, node.val)~
5. Right: ~validate(node.right, node.val, max)~

### Complexity

- **Time: O(n)** — ek pass, har node ek baar
- **Space: O(h)** — recursion stack

> INTERVIEW: "Doosra tarika?" — in-order traversal strictly increasing hona chahiye (har step
> pe ~prev < cur~). Dono O(n); bounds version bol kar explain karna aasan hai.`,
        diagram: `INVALID tree that fools "check children only":

       5
      / \\
     4   6
        / \\
       3   7

3 lives in 5's RIGHT subtree → must be > 5
but 3 < 5 → invalid!
bounds: node 3 gets (5, 6) → 3 <= 5 → FAIL ✓`,
        memoryHook: `Every node carries an invisible interval from its ancestors — and must live inside it.`,
        hint: `A right grandchild must beat not just its parent but every left-bound ancestor — how do you carry that fact down?`,
        tags: `dsa, trees, bst, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample:
          'public boolean isValidBST(TreeNode root) {\n    return validate(root, null, null);\n}\n\nprivate boolean validate(TreeNode node, Integer min, Integer max) {\n    if (node == null) return true;\n    if ((min != null && node.val <= min) || (max != null && node.val >= max)) return false;\n    return validate(node.left, min, node.val) && validate(node.right, node.val, max);\n}',
      },
      {
        question: `Kth Smallest Element in a BST (LC 230) — find the kth smallest value.`,
        answer: `In-order traversal = **sorted order** for a BST.

- Walk in-order, decrementing ~k~ at each visit
- ==When k hits 0, that node is the answer==

The iterative stack version exits early. O(h + k) time, O(h) space.`,
        answerHi: `BST ka in-order traversal = **sorted order**.

- In-order chalo, har visit pe ~k~ ghatao
- ==k 0 pe pahuncha wahi answer hai==

Iterative stack version early exit deta hai. O(h + k) time, O(h) space.`,
        explanation: `### Problem in one line

Find the kth smallest value in a BST. For ~[5,3,6,2,4]~ and ~k = 2~ the answer is **3**.

### The boring way

- In-order the WHOLE tree into a list, then take index k−1
- Correct but wasteful — you keep walking after the answer
- Or copy all values out and sort: ignores the BST entirely

### The smart idea

Think of a **school assembly standing by height**. Left kids first, then you, then right
kids — that IS sorted order.

A BST arranges this automatically: ==in-order traversal (left → node → right) visits values in ascending order.== A BST is just a sorted array in tree form.

So count visits: each visited node decrements ~k~. The moment ~k~ reaches 0, stop — you are
standing on the answer. The explicit stack makes the early exit natural.

### Dry run

~~~
      5
     / \\
    3   6
   / \\
  2   4
~~~

In-order: 2, 3, 4, 5, 6. With ~k = 2~:

| step | popped node | k after | action |
|---|---|---|---|
| 1 | 2 | 2 − 1 = 1 | go right (none) |
| 2 | 3 | 1 − 1 = ==0== | **return 3** |

We never touch 4, 5, 6 — early exit.

### Steps

1. Push the left spine: ~while (cur != null) { push; cur = cur.left; }~
2. Pop ~cur~ — the next smallest value
3. ~if (--k == 0)~ → return ~cur.val~
4. Move ~cur = cur.right~ and repeat
5. Loop while ~cur != null~ or the stack is non-empty

### Complexity

- **Time: O(h + k)** — h pushes to reach the leftmost node, then k pops
- **Space: O(h)** — the stack holds one root-to-node spine

> INTERVIEW: "Tree changes often — still O(k) per query?" — augment each node with its
> **subtree size** (order-statistics tree); each query is then O(h) without walking k nodes.`,
        explanationHi: `### Ek line mein problem

BST mein kth smallest value dhundo. ~[5,3,6,2,4]~ aur ~k = 2~ ka answer **3**.

### Boring wala tarika

- Poore tree ka in-order list mein daalo, phir index k−1 utha lo
- Correct par waste — answer milne ke baad bhi chalte rahoge
- Ya saari values copy karke sort karo: BST hi ignore kar diya

### Smart idea

**Height ke hisaab se lagi school assembly** ki tarah socho. Pehle left ke bachche, phir tum,
phir right ke — yahi sorted order hai.

BST yeh automatically karta hai: ==in-order traversal (left → node → right) values ko ascending order mein visit karta hai.== BST asal mein tree form ka sorted array hai.

To visits gino: har visited node pe ~k~ ghatao. ~k~ 0 pe pahunchte hi ruk jao — answer pe
khade ho. Explicit stack early exit ko natural banata hai.

### Dry run

~~~
      5
     / \\
    3   6
   / \\
  2   4
~~~

In-order: 2, 3, 4, 5, 6. ~k = 2~ ke saath:

| step | pop hua node | k baad mein | action |
|---|---|---|---|
| 1 | 2 | 2 − 1 = 1 | right jao (kuch nahi) |
| 2 | 3 | 1 − 1 = ==0== | **return 3** |

4, 5, 6 ko chhua tak nahi — early exit.

### Steps

1. Left spine push karo: ~while (cur != null) { push; cur = cur.left; }~
2. ~cur~ pop karo — yeh next smallest value hai
3. ~if (--k == 0)~ → return ~cur.val~
4. ~cur = cur.right~ karke repeat karo
5. Loop jab tak ~cur != null~ ya stack khali na ho

### Complexity

- **Time: O(h + k)** — leftmost tak pahunchne mein h push, phir k pop
- **Space: O(h)** — stack mein ek root-to-node spine

> INTERVIEW: "Tree often badalta hai — phir bhi har query O(k)?" — har node mein apna
> **subtree size** rakho (order-statistics tree); phir har query O(h) mein, k nodes chale
> bina.`,
        diagram: `     5
    / \\
   3   6
  / \\
 2   4

in-order: 2, 3, 4, 5, 6
k=2 → visits 2 (k→1), 3 (k→0) → answer 3`,
        memoryHook: `In-order walks a BST like reading a sorted list left to right.`,
        hint: `Which traversal yields BST values in ascending order?`,
        tags: `dsa, trees, bst`,
        difficulty: `MEDIUM`,
        codeExample:
          'public int kthSmallest(TreeNode root, int k) {\n    Deque<TreeNode> stack = new ArrayDeque<>();\n    TreeNode cur = root;\n    while (cur != null || !stack.isEmpty()) {\n        while (cur != null) { stack.push(cur); cur = cur.left; }\n        cur = stack.pop();\n        if (--k == 0) return cur.val;\n        cur = cur.right;\n    }\n    return -1;\n}',
      },
    ],
  },
  {
    name: '18. DSA: Tries',
    description: 'NeetCode 150 — Tries: prefix trees for string storage, prefix search, wildcard matching.',
    color: 'fuchsia',
    icon: 'file',
    order: 18,
    questions: [
      {
        question: `Implement Trie (LC 208) — prefix tree with insert, search, and startsWith.`,
        answer: `A node = **26-child array + end flag**:

- ~insert~: walk/create one child per character, set ~end~ at the last node
- ~search~: walk AND the final node must have ~end == true~
- ~startsWith~: walk only — reaching the end is enough

==Words sharing a prefix share the path.== All operations O(word length).`,
        answerHi: `Node = **26 bachchon ka array + end flag**:

- ~insert~: har character pe child banao/chalo, last node pe ~end~ set karo
- ~search~: walk karo AUR last node pe ~end == true~ hona chahiye
- ~startsWith~: sirf walk — end tak pahunchna kaafi hai

==Same prefix wale words same raste share karte hain.== Sab operations O(word length).`,
        explanation: `### Problem in one line

Build a **prefix tree** supporting ~insert(word)~, ~search(word)~ and ~startsWith(prefix)~.
This is the data structure behind autocomplete and contact search.

### The boring way

- Store all words in a HashSet — search works, but ~startsWith~ is dead: "which words begin with ca?" means scanning everything
- Store all prefixes in a set — memory explodes on long words
- You need a structure that SHARES prefixes

### The smart idea

Think of your **phone's contact search**. Type "ca" and instantly cat, car, cap appear —
because the app never stored three words; it stores one shared "ca" path that branches
later.

A trie is a **dictionary index**: ==words with the same prefix walk the same path from the root==, splitting only where they differ. Each node keeps 26 child slots (a–z) plus an
~end~ flag — the flag is the ONLY way to know "a word actually ends here" ("ca" is a prefix
of "cat", but is it a word? The flag knows).

### Dry run

Insert "cat", then "car":

| char | child exists? | action |
|---|---|---|
| c | yes (from "cat") | reuse |
| a | yes | reuse |
| r | no | create node, ==set the end flag== |

Then:

- ~search("car")~ → walk ends on r-node, ~end == true~ → **true**
- ~search("ca")~ → walk ends on a-node, ~end == false~ → **false**
- ~startsWith("ca")~ → walk completes → **true**

### Steps

1. Node = ~Node[26] next~ + ~boolean end~
2. ~insert~: per char, ~i = c - 'a'~; create the child if null; move in; set ~end = true~ at the end
3. ~walk(s)~: follow children; return null if any link is missing
4. ~search~ → ~walk(word) != null && node.end~
5. ~startsWith~ → ~walk(prefix) != null~

### Complexity

- **Time: O(L)** per operation — one hop per character
- **Space: O(total characters × 26)** worst case — shared prefixes are the win

> INTERVIEW: "Array[26] vs HashMap children?" — array is faster for lowercase-only; HashMap
> handles any alphabet. "Why not a HashSet of words?" — no prefix queries — that is the
> whole point of a trie.`,
        explanationHi: `### Ek line mein problem

Ek **prefix tree** banao jo ~insert(word)~, ~search(word)~ aur ~startsWith(prefix)~ support
kare. Autocomplete aur contact search ke peeche yahi data structure hai.

### Boring wala tarika

- Saare words HashSet mein rakho — search chalta hai, par ~startsWith~ murda hai: "ca se shuru kaunse words hain?" ka matlab hai sab kuch scan karna
- Saare prefixes set mein rakho — lambe words pe memory blast
- Aapko aisi structure chahiye jo prefixes SHARE kare

### Smart idea

**Phone ka contact search** ki tarah socho. "ca" type karo aur turant cat, car, cap aa
jaate hain — app ne teen words store nahi kiye; ek shared "ca" path rakha jo baad mein
split hota hai.

Trie asal mein ek **dictionary index** hai: ==same prefix wale words root se SAME raste pe chalte hain==, sirf wahan split hote hain jahan woh alag hote hain. Har node mein 26 child
slots (a–z) aur ek ~end~ flag — flag hi batata hai "yahan ek word actually khatam hota hai"
("ca" "cat" ka prefix hai, par word hai kya? Flag jaanta hai).

### Dry run

"cat" insert karne ke baad "car" insert karo:

| char | child maujood? | kaam |
|---|---|---|
| c | haan ("cat" se) | reuse |
| a | haan | reuse |
| r | nahi | node banao, ==end flag set karo== |

Phir:

- ~search("car")~ → walk r-node pe khatam, ~end == true~ → **true**
- ~search("ca")~ → walk a-node pe khatam, ~end == false~ → **false**
- ~startsWith("ca")~ → walk complete → **true**

### Steps

1. Node = ~Node[26] next~ + ~boolean end~
2. ~insert~: har char pe ~i = c - 'a'~; null ho to child banao; aage badho; end pe ~end = true~ set karo
3. ~walk(s)~: children follow karo; link missing to null return
4. ~search~ → ~walk(word) != null && node.end~
5. ~startsWith~ → ~walk(prefix) != null~

### Complexity

- **Time: O(L)** per operation — har character pe ek hop
- **Space: O(total characters × 26)** worst case — shared prefixes hi asli jeet hai

> INTERVIEW: "Array[26] ya HashMap children?" — sirf lowercase ke liye array fast hai;
> HashMap kisi bhi alphabet ke liye. "HashSet of words kyun nahi?" — prefix query nahi
> milti — trie ka wahi to point hai.`,
        diagram: `insert "cat", "car", "dog":

        root
       /    \\
      c      d
      |      |
      a      o
     / \\     |
    t*  r*   g*

"*" = isEnd flag
search "car"      → true
search "ca"       → false (no flag)
startsWith "ca"   → true`,
        memoryHook: `Shared prefixes share paths; a word exists only if its final node raises the flag.`,
        hint: `What must a node store to distinguish "prefix of a word" from "actual word"?`,
        tags: `dsa, trie, design`,
        difficulty: `MEDIUM`,
        codeExample:
          'class Trie {\n    class Node {\n        Node[] next = new Node[26];\n        boolean end;\n    }\n    private final Node root = new Node();\n\n    public void insert(String word) {\n        Node cur = root;\n        for (char c : word.toCharArray()) {\n            int i = c - \'a\';\n            if (cur.next[i] == null) cur.next[i] = new Node();\n            cur = cur.next[i];\n        }\n        cur.end = true;\n    }\n\n    public boolean search(String word) {\n        Node n = walk(word);\n        return n != null && n.end;\n    }\n\n    public boolean startsWith(String prefix) {\n        return walk(prefix) != null;\n    }\n\n    private Node walk(String s) {\n        Node cur = root;\n        for (char c : s.toCharArray()) {\n            cur = cur.next[c - \'a\'];\n            if (cur == null) return null;\n        }\n        return cur;\n    }\n}',
      },
      {
        question: `Design Add and Search Words (LC 211) — search supports "." wildcards matching any single letter.`,
        answer: `Trie + **wildcard branching**:

- Normal char → walk the matching child
- ~.~ → ==try ALL 26 children recursively; any one success wins==

Insert is plain trie insert. Worst case ~O(26^d · L)~ where d = number of dots — wildcards
force branching.`,
        answerHi: `Trie + **wildcard branching**:

- Normal char → matching child pe chalo
- ~.~ → ==SAARE 26 children recursively try karo; koi ek bhi success jeet gaya==

Insert aam trie insert hai. Worst case ~O(26^d · L)~, d = dots — wildcard branching maangta
hai.`,
        explanation: `### Problem in one line

Add words to a dictionary; search supports ~.~ which matches any ONE letter. ~search(".ad")~
on {bad, dad, mad} → **true**.

### The boring way

- Store words in a list; on search, compare each against a regex — O(words × length)
- Fine for 10 words, dead at a million
- The trie collapses shared prefixes; only the dot positions fan out

### The smart idea

Think of a **joker in a card game**. A normal card (letter) has exactly one destination —
walk that child. But the joker (~.~) can BE any card, so you must ==try every door and succeed if ANY path leads home==.

That is why search turns recursive (~dfs~): letters take one step, dots take up to 26
steps. A trie walk becomes a trie SEARCH exactly at the dots.

### Dry run

Trie contains: "bad", "dad", "mad". Query: ".ad"

| i | char | situation | move |
|---|---|---|---|
| 0 | . | joker — children b, d, m | try b (d, m also queued) |
| 1 | a | normal letter | b → a exists, walk |
| 2 | d | normal letter | a → d exists, walk |
| 3 | end | string finished | ==node.end is true → TRUE== |

If the b path had failed, dfs would rewind and try d ("dad") — any survivor wins.

### Steps

1. ~addWord~: standard trie insert, set ~end~ at the last node
2. ~dfs(word, i, node)~: if ~i == word.length()~ → return ~node.end~
3. If the char is ~.~ → loop all 26 children, return true if ANY dfs succeeds
4. Else: follow ~node.next[c - 'a']~; missing child → false
5. ~search(word)~ → ~dfs(word, 0, root)~

### Complexity

- **Time: O(L)** with no dots; worst case ~O(26^d · L)~ with d dots (forced branching)
- **Space: O(total characters × 26)** for the trie

> INTERVIEW: "Why can't wildcards be precomputed?" — each dot multiplies the paths; the
> blowup is inherent to wildcards, not a code flaw. Saying this out loud scores points.`,
        explanationHi: `### Ek line mein problem

Dictionary mein words add karo; search mein ~.~ koi bhi EK letter match karta hai.
{bad, dad, mad} pe ~search(".ad")~ → **true**.

### Boring wala tarika

- Words list mein rakho; search pe har ek ko regex se compare karo — O(words × length)
- 10 words pe theek, 10 lakh pe murda
- Trie shared prefixes collapse kar deta hai; sirf dot wali jagah fan-out hoti hai

### Smart idea

**Card game ka joker** ki tarah socho. Normal card (letter) ka exactly ek destination hota
hai — us child pe chalo. Par joker (~.~) KOI BHI card ban sakta hai, to ==har darwaza try karo, koi bhi ek rasta ghar pahuncha to jeet==.

Isi liye search recursive (~dfs~) ho jaata hai: letters ek step lete hain, dots 26 tak
steps lete hain. Trie ka walk bilkul dots pe SEARCH ban jaata hai.

### Dry run

Trie mein: "bad", "dad", "mad". Query: ".ad"

| i | char | situation | move |
|---|---|---|---|
| 0 | . | joker — children b, d, m | b try karo (d, m bhi queue mein) |
| 1 | a | normal letter | b → a hai, chalo |
| 2 | d | normal letter | a → d hai, chalo |
| 3 | end | string khatam | ==node.end true hai → TRUE== |

Agar b wala rasta fail hota, dfs rewind karke d try karta ("dad") — koi bhi survivor jeet
gaya.

### Steps

1. ~addWord~: aam trie insert, last node pe ~end~ set karo
2. ~dfs(word, i, node)~: ~i == word.length()~ → ~node.end~ return karo
3. Char ~.~ ho → sab 26 children loop karo, koi bhi dfs true ho to true
4. Warna: ~node.next[c - 'a']~ follow karo; child nahi → false
5. ~search(word)~ → ~dfs(word, 0, root)~

### Complexity

- **Time: O(L)** bina dots; d dots ke saath worst case ~O(26^d · L)~ (forced branching)
- **Space: O(total characters × 26)** trie ke liye

> INTERVIEW: "Wildcard precompute kyun nahi?" — har dot paths multiply karta hai; blowup
> wildcards ka inherent gun hai, code ka dosh nahi. Yeh bolna hi points deta hai.`,
        diagram: `trie has: "bad", "dad", "mad"

search "pad" → p? no child → false
search ".ad" → try b, d, m → "bad" ✓ → true
search "b.." → b ✓ → try any+any → "bad" ✓`,
        memoryHook: `A dot is a fork: try every door, succeed if any leads home.`,
        hint: `When you hit a ".", which nodes are now candidates for the next character?`,
        tags: `dsa, trie, backtracking`,
        difficulty: `MEDIUM`,
        codeExample:
          'class WordDictionary {\n    class Node { Node[] next = new Node[26]; boolean end; }\n    private final Node root = new Node();\n\n    public void addWord(String word) {\n        Node cur = root;\n        for (char c : word.toCharArray()) {\n            if (cur.next[c - \'a\'] == null) cur.next[c - \'a\'] = new Node();\n            cur = cur.next[c - \'a\'];\n        }\n        cur.end = true;\n    }\n\n    public boolean search(String word) {\n        return dfs(word, 0, root);\n    }\n\n    private boolean dfs(String w, int i, Node node) {\n        if (i == w.length()) return node.end;\n        char c = w.charAt(i);\n        if (c == \'.\') {\n            for (Node child : node.next)\n                if (child != null && dfs(w, i + 1, child)) return true;\n            return false;\n        }\n        Node nxt = node.next[c - \'a\'];\n        return nxt != null && dfs(w, i + 1, nxt);\n    }\n}',
      },
      {
        question: `Word Search II (LC 212) — find all dictionary words present in a 2D letter board (moves: 4 directions).`,
        answer: `**Trie-guided grid DFS**:

- Build a trie of all words; DFS from every cell, walking INTO the trie as you move
- No child for the next letter → dead prefix → prune instantly
- Mark visited cells ~#~, restore on the way back
- ==Word found → collect it and UNSET its flag== (no duplicates)

O(m·n · 3^(L−1)) — after the first step, branching drops to 3.`,
        answerHi: `**Trie-guided grid DFS**:

- Words ka trie banao; har cell se DFS, move karte waqt TRIE mein utro
- Next letter ka child nahi → dead prefix → turant prune
- Visited cell ~#~ karo, wapas aate hue restore
- ==Word mila → collect karo aur uska flag UNSET== (duplicate se bachav)

O(m·n · 3^(L−1)) — pehle step ke baad branching 3 reh jaati hai.`,
        explanation: `### Problem in one line

Given a 4-direction board and a word list, return every word you can trace by walking
adjacent cells (no cell reused within one word). For the board and words below, the answer
is ~["oath", "eat"]~.

### The boring way

- From every cell, run plain DFS for EVERY word → O(cells × words × 4^L). TLE
- You re-explore the same board paths once per word
- The fix: make the words guide the walk, not the other way round

### The smart idea

Think of the trie as a **compass clipped to your dashboard**. At every step you ask it one
question: "does ANY dictionary word still begin with my current path?" No → stop instantly,
the whole branch is dead. Yes → keep walking.

Two extra tricks make this accepted instead of TLE:

- ==When a node's word is found, collect it and unset the flag== — later paths through the same node add no duplicates
- Mark the cell ~#~ while inside it, restore the letter on the way back — the classic visited trick

### Dry run

Board and words:

~~~
board:  o a a n      words: ["oath", "eat"]
        e t a e
        i h k r
        i f l v
~~~

Start DFS at o(0,0):

| step | cell | letter | trie state |
|---|---|---|---|
| 1 | (0,0) | o | root → o exists, walk in |
| 2 | (0,1) | a | o → a exists, walk in |
| 3 | (1,1) | t | a → t exists, walk in |
| 4 | (2,1) | h | t → h exists, ==word found: "oath" → collect!== |

Later, DFS starting at e(1,3): e → a(1,2) → t(1,1) collects "eat".

Result: ~["oath", "eat"]~.

### Steps

1. Build a trie of all words (~word~ stored at end nodes)
2. For every cell, call ~dfs(board, r, c, root, res)~
3. Out of bounds, cell == ~#~, or no trie child → return (prune)
4. Move to the child node; if ~word != null~ → add to result, null it out
5. Mark the cell ~#~, recurse 4 directions, restore the letter

### Complexity

- **Time: O(m·n · 3^(L−1))** — each step after the first has ≤ 3 fresh directions; L = max word length
- **Space: O(total word characters)** — the trie, plus recursion depth L

> INTERVIEW: "Why delete-leaf pruning?" — once a trie branch has no words left, cutting it
> stops the grid DFS from re-entering dead prefixes. Often the difference between TLE and
> accepted.`,
        explanationHi: `### Ek line mein problem

4-direction board aur words ki list di hai — adjacent cells walk karke jin words trace ho
sakte hain (ek word mein ek cell dobara use nahi), woh sab return karo. Neeche ke board aur
words ka answer: ~["oath", "eat"]~.

### Boring wala tarika

- Har cell se, HAR word ke liye plain DFS → O(cells × words × 4^L). TLE
- Wahi board paths har word ke liye dobara explore karte ho
- Fix: words ko walk guide karne do, ulta nahi

### Smart idea

Trie ko apne **dashboard pe lagi compass** ki tarah socho. Har step pe usse ek sawaal
poochte ho: "koi dictionary word MERE current path se shuru hota hai?" Nahi → turant ruko,
poora branch dead. Haan → chalte raho.

Do extra tricks ise TLE se accepted banate hain:

- ==Jab kisi node ka word mil jaaye, collect karo aur flag hata do== — usi node se baad mein guzre paths duplicate add nahi karenge
- Cell ke andar rehte hue usse ~#~ mark karo, wapas aate hue letter restore karo — classic visited trick

### Dry run

Board aur words:

~~~
board:  o a a n      words: ["oath", "eat"]
        e t a e
        i h k r
        i f l v
~~~

DFS o(0,0) se shuru:

| step | cell | letter | trie state |
|---|---|---|---|
| 1 | (0,0) | o | root → o hai, andar chalo |
| 2 | (0,1) | a | o → a hai, andar chalo |
| 3 | (1,1) | t | a → t hai, andar chalo |
| 4 | (2,1) | h | t → h hai, ==word mila: "oath" → collect!== |

Baad mein, e(1,3) se DFS: e → a(1,2) → t(1,1) "eat" collect karta hai.

Result: ~["oath", "eat"]~.

### Steps

1. Saare words ka trie banao (~word~ end nodes pe stored)
2. Har cell ke liye ~dfs(board, r, c, root, res)~ call karo
3. Out of bounds, cell == ~#~, ya trie child nahi → return (prune)
4. Child node pe jao; ~word != null~ → result mein add, null kar do
5. Cell ~#~ karo, 4 directions recurse karo, letter restore karo

### Complexity

- **Time: O(m·n · 3^(L−1))** — pehle step ke baad har step pe ≤ 3 fresh directions; L = max word length
- **Space: O(total word characters)** — trie, plus recursion depth L

> INTERVIEW: "Delete-leaf pruning kyun?" — trie branch ke paas words khatam hone ke baad
> usse kaatna grid DFS ko dead prefixes mein dobara jaane se rokta hai. Aksar TLE aur
> accepted ka farak yahi hai.`,
        diagram: `board:  o a a n     words: ["oath", "eat"]
        e t a e
        i h k r
        i f l v

o(0,0) → a(0,1) → t(1,1) → h(2,1)  "oath" ✓
e(1,3) → a(1,2) → t(1,1)           "eat" ✓

(t(1,1) is shared by both walks — fine,
the # mark is restored on the way back)`,
        memoryHook: `The trie whispers which next steps are worth taking; dead prefixes die instantly.`,
        hint: `How can you avoid exploring grid paths that no dictionary word begins with?`,
        tags: `dsa, trie, backtracking`,
        difficulty: `HARD`,
        codeExample:
          'public List<String> findWords(char[][] board, String[] words) {\n    TrieNode root = buildTrie(words);\n    List<String> res = new ArrayList<>();\n    for (int r = 0; r < board.length; r++)\n        for (int c = 0; c < board[0].length; c++)\n            dfs(board, r, c, root, res);\n    return res;\n}\n\nprivate void dfs(char[][] b, int r, int c, TrieNode node, List<String> res) {\n    if (r < 0 || c < 0 || r >= b.length || c >= b[0].length) return;\n    char ch = b[r][c];\n    if (ch == \'#\' || node.next[ch - \'a\'] == null) return;\n    TrieNode nxt = node.next[ch - \'a\'];\n    if (nxt.word != null) { res.add(nxt.word); nxt.word = null; } // dedupe\n    b[r][c] = \'#\';\n    dfs(b, r + 1, c, nxt, res); dfs(b, r - 1, c, nxt, res);\n    dfs(b, r, c + 1, nxt, res); dfs(b, r, c - 1, nxt, res);\n    b[r][c] = ch; // restore\n}\n\nclass TrieNode {\n    TrieNode[] next = new TrieNode[26];\n    String word; // set at end\n}',
      },
    ],
  },
]
