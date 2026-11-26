import type { SeedTopic } from './types'

export const dsa6: SeedTopic[] = [
  {
    name: '21. DSA: Graphs',
    description: 'NeetCode 150 — Graphs: BFS/DFS on grids and adjacency lists, topological sort, union-find, multi-source BFS.',
    color: 'teal',
    icon: 'database',
    order: 21,
    questions: [
      {
        question: `Number of Islands (LC 200) — count groups of "1" land cells connected 4-directionally.`,
        answer: `Scan the grid. Every time you meet an unvisited ~'1'~:

- **Count +1** — new island found
- **Flood fill** it: DFS/BFS marks all connected land as ~'0'~

==Each island is counted exactly once.== O(m·n) time, O(m·n) space.`,
        answerHi: `Grid scan karo. Jahan unvisited ~'1'~ mile:

- **Count +1** — naya island mila
- **Flood fill** karo: DFS/BFS se saara connected land ~'0'~ kar do

==Har island exactly ek baar count hota hai.== O(m·n) time, O(m·n) space.`,
        explanation: `### Problem in one line

A grid of ~'1'~ (land) and ~'0'~ (water). Count the separate islands. Land cells stick together if they touch **up, down, left or right** — diagonals don't count.

For ~[[1,1,0],[1,0,0],[0,0,1]]~ the answer is **2**.

### The boring way

- For each land cell, search the whole grid for connected partners — **O((m·n)^2)**, too slow
- Or keep a separate ~visited~ array — fine, but extra memory for no reason

### The smart idea

Picture an **ink blot** dropping on paper: it spreads until it covers everything connected. That is **flood fill**.

- Scan cells row by row
- First untouched land cell? **New island** → count++
- ==Drown the entire island==: DFS sinks every connected land cell to ~'0'~
- Continue the scan — drowned cells can never trigger a second count

The grid itself is the visited marker. No extra array needed.

### Dry run

grid = [[1,1,0],[1,0,0],[0,0,1]]

| Cell | Value | What happens |
|---|---|---|
| (0,0) | 1 | count=1, flood drowns (0,0), (0,1), (1,0) |
| (0,1)…(2,1) | 0 | skipped — already water |
| (2,2) | 1 | count=2, flood drowns (2,2) |

Answer: **2**.

### Steps

1. Loop ~r~ over rows, ~c~ over columns
2. If ~grid[r][c] == '1'~ → ~count++~
3. Call ~flood(r, c)~: set the cell to ~'0'~, recurse into 4 neighbours
4. Flood stops on water, borders, or already-drowned cells
5. Return ~count~

### Complexity

- **Time: O(m·n)** — each cell is touched a constant number of times
- **Space: O(m·n)** — recursion stack in the worst case (one giant snake-shaped island)

> INTERVIEW: "DFS recursion depth?" — a 1000×1000 all-land grid can overflow the stack. Say you'd switch to an iterative BFS with a queue — same logic, same complexity.`,
        explanationHi: `### Ek line mein problem

Grid mein ~'1'~ (land) aur ~'0'~ (paani) hai. Alag-alag islands count karo. Land cells tab ek island hain jab woh **up, down, left ya right** se touch karein — diagonal se nahi.

~[[1,1,0],[1,0,0],[0,0,1]]~ ke liye answer **2** hai.

### Boring wala tarika

- Har land cell ke liye poori grid mein partners dhundo — **O((m·n)^2)**, bahut slow
- Ya alag ~visited~ array rakho — chal jata hai, par bina wajah extra memory

### Smart idea

**Ink blot** socho — paper pe girta hai aur connected sab kuch cover kar leta hai. Wahi **flood fill** hai.

- Cells row by row scan karo
- Pehla bacha hua land? **Naya island** → count++
- ==Poore island ko dubo do==: DFS har connected land cell ko ~'0'~ bana deta hai
- Scan continue karo — dube hue cells dobara count nahi honge

Grid khud hi visited marker hai. Alag array ki zaroorat nahi.

### Dry run

grid = [[1,1,0],[1,0,0],[0,0,1]]

| Cell | Value | Kya hua |
|---|---|---|
| (0,0) | 1 | count=1, flood ne (0,0), (0,1), (1,0) duboya |
| (0,1)…(2,1) | 0 | skip — pehle se paani |
| (2,2) | 1 | count=2, flood ne (2,2) duboya |

Answer: **2**.

### Steps

1. Rows pe ~r~, columns pe ~c~ loop chalao
2. ~grid[r][c] == '1'~ → ~count++~
3. ~flood(r, c)~ call karo: cell ko ~'0'~ karo, 4 neighbours pe recurse
4. Flood paani / border / duba hua cell pe ruk jaata hai
5. ~count~ return karo

### Complexity

- **Time: O(m·n)** — har cell constant baar touch hota hai
- **Space: O(m·n)** — worst case recursion stack (ek lamba saanp jaisa island)

> INTERVIEW: "DFS ki recursion depth?" — 1000×1000 all-land grid stack overflow kar sakti hai. Bolo ki iterative BFS + queue use karoge — same logic, same complexity.`,
        diagram: `grid:  1 1 0        flood fill from (0,0):
       1 0 0          island 1 = 3 cells → zeroed
       0 0 1        flood fill from (2,2):
                     island 2 = 1 cell

answer 2`,
        memoryHook: `See new land → +1 island → drown the whole island in zeroes.`,
        hint: `How can you make sure each island is counted exactly once?`,
        tags: 'dsa, graphs, bfs, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int numIslands(char[][] grid) {\n    int count = 0;\n    for (int r = 0; r < grid.length; r++)\n        for (int c = 0; c < grid[0].length; c++)\n            if (grid[r][c] == \'1\') {\n                count++;\n                flood(grid, r, c);\n            }\n    return count;\n}\n\nprivate void flood(char[][] g, int r, int c) {\n    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != \'1\') return;\n    g[r][c] = \'0\'; // mark\n    flood(g, r + 1, c); flood(g, r - 1, c);\n    flood(g, r, c + 1); flood(g, r, c - 1);\n}',
      },
      {
        question: `Max Area of Island (LC 695) — largest connected land area (Number of Islands, but return size).`,
        answer: `Same flood fill, but the DFS now **returns the size**:

- ~fill(r, c) = 1 + fill(down) + fill(up) + fill(right) + fill(left)~
- Water or border? Returns **0**
- Track the **max** across all islands

==Drown and count in the same recursion.== O(m·n).`,
        answerHi: `Wahi flood fill, par DFS ab **size return** karta hai:

- ~fill(r, c) = 1 + fill(down) + fill(up) + fill(right) + fill(left)~
- Paani ya border? **0** return
- Saare islands ka **max** track karo

==Dubo aur ginti — ek hi recursion mein.== O(m·n).`,
        explanation: `### Problem in one line

Same grid of land and water, but now we want the **size of the biggest island** — how many cells the largest connected patch has.

For ~[[0,1,1],[0,1,0],[0,0,1]]~ the answer is **3**.

### The boring way

- Flood fill each island while incrementing a global counter — works, but clumsy
- Or collect island cells into a list, then measure the list — wasted memory

### The smart idea

Last time flood fill only **drowned** the island. This time every cell must also **report back** how big its piece is.

Think of a **family head-count**. Each cell says: "me, plus whatever my four branches bring back."

- ~fill~ returns **0** for water / border / visited cells (base case)
- Otherwise: ==1 + down + up + right + left== — the cell counts itself and trusts recursion for the rest
- The outer loop just keeps the max of all fill results

### Dry run

grid = [[0,1,1],[0,1,0],[0,0,1]]

| Call | Returns | Why |
|---|---|---|
| fill(0,1) | **3** | 1 + fill(1,1)=1 + fill(0,2)=1 |
| fill(2,2) | 1 | no land neighbours |

best = max(0, 3, 1) = **3**.

### Steps

1. Loop over all cells
2. Land cell? → call ~fill(r, c)~
3. ~fill~: base case returns 0, else sinks the cell and returns ~1 + four recursive calls~
4. ~best = Math.max(best, fill(...))~
5. Return ~best~

### Complexity

- **Time: O(m·n)** — every cell is sunk exactly once
- **Space: O(m·n)** — recursion depth of the largest island

> INTERVIEW: "Number of Islands vs Max Area — what changed?" — only the return value. One is a void flood fill, the other returns an int. Say that sentence; it shows you see the pattern, not two separate problems.`,
        explanationHi: `### Ek line mein problem

Wahi land-paani grid, par ab **sabse bade island ka size** chahiye — sabse bada connected patch kitne cells ka hai.

~[[0,1,1],[0,1,0],[0,0,1]]~ ka answer **3** hai.

### Boring wala tarika

- Har island pe flood fill chala ke global counter badhao — chalta hai, par clumsy
- Ya island cells ki list banao, phir list naapo — extra memory

### Smart idea

Pichli baar flood fill island ko sirf **dubota** tha. Is baar har cell ko ye bhi batana hai ki uska hissa **kitna bada** hai.

**Family head-count** socho. Har cell bolta hai: "main + mere chaaron branches jo wapas laaye."

- ~fill~ paani / border / visited pe **0** return karta hai (base case)
- Warna: ==1 + down + up + right + left== — cell khud ko ginta hai aur baaki recursion pe bharosa
- Outer loop bas sab fill results ka max rakhta hai

### Dry run

grid = [[0,1,1],[0,1,0],[0,0,1]]

| Call | Returns | Kyun |
|---|---|---|
| fill(0,1) | **3** | 1 + fill(1,1)=1 + fill(0,2)=1 |
| fill(2,2) | 1 | koi land neighbour nahi |

best = max(0, 3, 1) = **3**.

### Steps

1. Saare cells pe loop chalao
2. Land cell? → ~fill(r, c)~ call karo
3. ~fill~: base case 0, warna cell dubo kar ~1 + chaar recursive calls~ return karo
4. ~best = Math.max(best, fill(...))~
5. ~best~ return karo

### Complexity

- **Time: O(m·n)** — har cell exactly ek baar doobta hai
- **Space: O(m·n)** — sabse bade island ki recursion depth

> INTERVIEW: "Number of Islands vs Max Area — kya badla?" — sirf return value. Ek void flood fill hai, doosra int return karta hai. Yeh line bol do — pattern dikha, do alag problems nahi.`,
        diagram: `grid:  0 1 1
       0 1 0
       0 0 1

fill(0,1): 1 + fill(0,2)=1 + fill(1,1)=1 + 0 + 0 = 3
fill(2,2): 1
max area = 3`,
        memoryHook: `Same drowning, but this time each victim counts toward the total.`,
        hint: `What should the recursive flood function return instead of void?`,
        tags: 'dsa, graphs, dfs',
        difficulty: 'MEDIUM',
        codeExample:
          'public int maxAreaOfIsland(int[][] grid) {\n    int best = 0;\n    for (int r = 0; r < grid.length; r++)\n        for (int c = 0; c < grid[0].length; c++)\n            if (grid[r][c] == 1)\n                best = Math.max(best, fill(grid, r, c));\n    return best;\n}\n\nprivate int fill(int[][] g, int r, int c) {\n    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != 1) return 0;\n    g[r][c] = 0;\n    return 1 + fill(g, r + 1, c) + fill(g, r - 1, c)\n             + fill(g, r, c + 1) + fill(g, r, c - 1);\n}',
      },
      {
        question: `Clone Graph (LC 133) — deep-copy an undirected graph given one starting node.`,
        answer: `DFS + a HashMap ~old node → clone~:

- Clone already in map? Return it (kills cycles)
- Otherwise create the clone, ==put it in the map BEFORE recursing==, then copy neighbours

O(V+E) time, O(V) space.`,
        answerHi: `DFS + HashMap ~old node → clone~:

- Map mein clone pehle se hai? Wahi return karo (cycle khatam)
- Warna clone banao, ==RECURSE SE PEHLE map mein daalo==, phir neighbours copy karo

O(V+E) time, O(V) space.`,
        explanation: `### Problem in one line

You get one node of an undirected graph. Build an **exact deep copy** — new Node objects, same values, same connections — and return the clone of the start node.

### The boring way

- Copy node by node as you traverse — you soon revisit a node and clone it **twice**
- Undirected graphs have cycles (1→2→1), so naive recursion **never stops**

### The smart idea

Think of a **photocopy registry** at an office. Every time you copy a file, you register it: original → photocopy. Next time someone asks for it, you hand over the existing photocopy instead of making another.

The map does two jobs at once:

- **Visited check** — "already cloned? here it is" (this breaks the cycle)
- ==Register the clone BEFORE recursing into neighbours== — so when neighbour 2 points back to 1, the map already has 1'

### Dry run

Graph: 1 — 2, 1 — 4, 2 — 3, 3 — 4

| Call | Map before | Action |
|---|---|---|
| clone(1) | {} | make 1', store 1→1', visit 2, 4 |
| clone(2) | {1:1'} | make 2', store 2→2', visit 1, 3 |
| clone(1) | {1:1', 2:2'} | ==already cloned → return 1'== |
| clone(3) | … | make 3', recurse 4 → 4' |

Every node cloned exactly once. The 2→1 back-edge returned the existing 1' — no infinite loop.

### Steps

1. ~node == null~ → return null
2. Map contains ~node~? → return ~cloned.get(node)~
3. Create ~copy = new Node(node.val)~
4. Put ~node → copy~ into the map — ==registration before recursion is the cycle-breaker==
5. For each neighbour: ~copy.neighbors.add(cloneGraph(nb))~
6. Return ~copy~

### Complexity

- **Time: O(V+E)** — each node and edge processed once
- **Space: O(V)** — the map holds every node, plus recursion stack

> INTERVIEW: "Why register before recursing?" — if you add the clone after, the cycle 1→2→1 explodes into infinite recursion. They may also ask for BFS — same map, queue instead of recursion.`,
        explanationHi: `### Ek line mein problem

Undirected graph ka ek node diya hai. **Exact deep copy** banao — naye Node objects, same values, same connections — aur start node ka clone return karo.

### Boring wala tarika

- Traverse karte hue node-by-node copy karo — kisi node pe wapas aaoge to woh **do baar** clone ho jayega
- Undirected graph mein cycles hote hain (1→2→1), naive recursion **kabhi nahi rukti**

### Smart idea

Office ke **photocopy registry** ki tarah socho. File copy karte hi register mein entry: original → photocopy. Agli baar wahi maange, to nayi photocopy nahi, purani de do.

Map do kaam ek saath karta hai:

- **Visited check** — "pehle se cloned? yeh lo" (cycle yahin tootta hai)
- ==Clone ko RECURSE se PEHLE map mein daalo== — jab neighbour 2 wapas 1 ki taraf point kare, map mein 1' pehle se ready hai

### Dry run

Graph: 1 — 2, 1 — 4, 2 — 3, 3 — 4

| Call | Map (pehle) | Kaam |
|---|---|---|
| clone(1) | {} | 1' banao, 1→1' store, 2 aur 4 pe jao |
| clone(2) | {1:1'} | 2' banao, 2→2' store, 1 aur 3 pe jao |
| clone(1) | {1:1', 2:2'} | ==pehle se cloned → 1' return== |
| clone(3) | … | 3' banao, phir 4 → 4' |

Har node exactly ek baar clone hua. 2→1 wali back-edge ne existing 1' diya — infinite loop nahi.

### Steps

1. ~node == null~ → null return
2. Map mein ~node~ hai? → ~cloned.get(node)~ return
3. ~copy = new Node(node.val)~ banao
4. ~node → copy~ map mein daalo — ==recursion se pehle registration hi cycle-breaker hai==
5. Har neighbour ke liye: ~copy.neighbors.add(cloneGraph(nb))~
6. ~copy~ return karo

### Complexity

- **Time: O(V+E)** — har node aur edge ek baar process
- **Space: O(V)** — map mein sab nodes + recursion stack

> INTERVIEW: "Recursion se pehle register kyun?" — agar baad mein daalte, to 1→2→1 cycle infinite recursion ban jaati. BFS bhi pooch sakte hain — same map, recursion ki jagah queue.`,
        diagram: `1 — 2        clone map:
|   |         1 → 1'
4 — 3         2 → 2' ...

clone(1): make 1', map{1:1'}, neighbors 2,4
clone(2): make 2', map{1:1',2:2'}
  neighbor 1 → already cloned → 1' (no loop!)`,
        memoryHook: `Register the clone before exploring — the map is both memory and shield against cycles.`,
        hint: `What breaks if you add the clone to the map AFTER cloning all neighbors?`,
        tags: 'dsa, graphs, dfs',
        difficulty: 'MEDIUM',
        codeExample:
          'private final Map<Node, Node> cloned = new HashMap<>();\n\npublic Node cloneGraph(Node node) {\n    if (node == null) return null;\n    if (cloned.containsKey(node)) return cloned.get(node);\n\n    Node copy = new Node(node.val);\n    cloned.put(node, copy);              // register BEFORE recursing\n    for (Node nb : node.neighbors)\n        copy.neighbors.add(cloneGraph(nb));\n    return copy;\n}',
      },
      {
        question: `Rotting Oranges (LC 994) — every minute, rotten oranges spoil adjacent fresh ones; find the minimum time for all to rot (-1 if impossible).`,
        answer: `**Multi-source BFS**:

- Queue starts with ==ALL rotten oranges at once== (time 0)
- Each BFS level = **1 minute** of spreading
- Track fresh count; queue empty but fresh > 0 → **-1**

O(m·n).`,
        answerHi: `**Multi-source BFS**:

- Queue mein ==shuru ke SAARE rotten oranges== (time 0)
- Har BFS level = **1 minute** ka spread
- Fresh count track karo; end mein fresh bacha → **-1**

O(m·n).`,
        explanation: `### Problem in one line

Rotten oranges (2) spoil their fresh neighbours (1) every minute. How many minutes until **all** fresh oranges are rotten? If some can never rot (blocked by empty cells 0), return **-1**.

### The boring way

- Simulate minute by minute: after each pass, rescan the whole grid for fresh cells next to rotten ones — **O((m·n)^2)** and fiddly
- A single-source BFS from one rotten orange gets the wrong answer — oranges rot **in parallel**

### The smart idea

Think of **ripples in a pond**. Throw one stone, ripples spread from one point. Rotting oranges is like throwing **several stones at once** — all ripples spread together.

- Put **every** initially-rotten orange in the queue at time 0 — the multi-source trick
- Process the queue **level by level** — each level is one minute
- ==All rotten oranges enter the queue together, spreading one ring per minute==
- Count fresh oranges down; any survivor at the end → -1

### Dry run

grid = [[2,1,1],[1,1,0],[0,1,1]] → answer **4**

~~~
min 1:  (1,0),(0,1) rot          fresh 6→4
min 2:  (1,1),(0,2) rot          fresh 4→2
min 3:  (2,1) rot                fresh 2→1
min 4:  (2,2) rot                fresh 1→0 → done
~~~

### Steps

1. Scan the grid: queue all ~2~s, count all ~1~s into ~fresh~
2. While queue not empty **and** ~fresh > 0~:
3. Snapshot ~size = queue.size()~, ~minutes++~
4. Pop each orange of this level; rot each fresh 4-neighbour, ~fresh--~, enqueue it
5. Return ~fresh == 0 ? minutes : -1~

### Complexity

- **Time: O(m·n)** — each cell enters the queue at most once
- **Space: O(m·n)** — the queue in the worst case (all oranges rotten)

> INTERVIEW: "Why not BFS from each rotten orange separately and take a max?" — wrong, because spreads interact: an orange may already be rotten via another source. Multi-source = treat all sources as one starting frontier.`,
        explanationHi: `### Ek line mein problem

Rotten oranges (2) har minute apne fresh neighbours (1) ko kharab karte hain. Kitne minute mein **saare** fresh kharab ho jaayenge? Agar koi kabhi nahi bigad sakta (khali cells 0 se block), to **-1**.

### Boring wala tarika

- Minute-by-minute simulate karo: har pass ke baad poori grid rescan — **O((m·n)^2)** aur clumsy
- Ek rotten orange se single-source BFS galat answer dega — oranges **parallel** mein sarte hain

### Smart idea

**Talab ki ripples** socho. Ek pathar phenko, ripples ek point se failti hain. Rotting oranges mein **kai pathar ek saath** — sab ripples milkar failti hain, har minute ek ring.

- Shuru ke **saare** rotten oranges time 0 pe queue mein — yahi multi-source trick hai
- Queue ko **level by level** process karo — har level ek minute
- ==Saare rotten oranges queue mein saath girti hain, har minute ek ring failti hai==
- Fresh count giraate jao; end mein koi bacha → -1

### Dry run

grid = [[2,1,1],[1,1,0],[0,1,1]] → answer **4**

~~~
min 1:  (1,0),(0,1) rot          fresh 6→4
min 2:  (1,1),(0,2) rot          fresh 4→2
min 3:  (2,1) rot                fresh 2→1
min 4:  (2,2) rot                fresh 1→0 → done
~~~

### Steps

1. Grid scan karo: saare ~2~ queue mein, saare ~1~ ~fresh~ mein gino
2. Jab tak queue khali nahi **aur** ~fresh > 0~:
3. ~size = queue.size()~ note karo, ~minutes++~
4. Is level ki har orange pop karo; har fresh 4-neighbour ko rot karo, ~fresh--~, queue mein daalo
5. Return ~fresh == 0 ? minutes : -1~

### Complexity

- **Time: O(m·n)** — har cell max ek baar queue mein aata hai
- **Space: O(m·n)** — worst case queue (sab oranges rotten)

> INTERVIEW: "Har rotten orange se alag BFS karke max kyun nahi?" — galat, kyunki spreads aapas mein interact karte hain: ek orange doosre source se pehle hi rot ho chuka hoga. Multi-source = saare sources ko ek starting frontier maano.`,
        diagram: `grid = [[2,1,1],[1,1,0],[0,1,1]]  answer 4

min 0:  2 1 1     min 2:  2 2 2
        1 1 0             2 2 0
        0 1 1             0 1 1

min 1:  2 2 1     min 3:  2 2 2
        2 1 0             2 2 0
        0 1 1             0 2 1

min 4:  2 2 2
        2 2 0    last orange rots → 4 minutes
        0 2 2`,
        memoryHook: `All rotten oranges breathe at once; time is just BFS depth.`,
        hint: `If many oranges start rotten simultaneously, what should the initial queue contain?`,
        tags: 'dsa, graphs, bfs, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int orangesRotting(int[][] grid) {\n    int m = grid.length, n = grid[0].length, fresh = 0;\n    Queue<int[]> queue = new LinkedList<>();\n    for (int r = 0; r < m; r++)\n        for (int c = 0; c < n; c++) {\n            if (grid[r][c] == 2) queue.offer(new int[]{r, c});\n            else if (grid[r][c] == 1) fresh++;\n        }\n\n    int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};\n    int minutes = 0;\n    while (!queue.isEmpty() && fresh > 0) {\n        int size = queue.size();\n        minutes++;\n        for (int i = 0; i < size; i++) {\n            int[] cur = queue.poll();\n            for (int[] d : dirs) {\n                int nr = cur[0] + d[0], nc = cur[1] + d[1];\n                if (nr < 0 || nc < 0 || nr >= m || nc >= n || grid[nr][nc] != 1) continue;\n                grid[nr][nc] = 2;\n                fresh--;\n                queue.offer(new int[]{nr, nc});\n            }\n        }\n    }\n    return fresh == 0 ? minutes : -1;\n}',
      },
      {
        question: `Pacific Atlantic Water Flow (LC 417) — cells from which water can reach BOTH oceans (up/left = Pacific, down/right = Atlantic; water flows to equal-or-lower neighbors).`,
        answer: `**Reverse the flow.** Don't chase water downhill from every cell.

- Flood **from the ocean edges inward**, climbing to equal-or-higher cells
- Do it twice: ~pac~ set (top+left) and ~atl~ set (bottom+right)
- Answer = ==cells in BOTH sets==

O(m·n).`,
        answerHi: `**Flow ulta karo.** Har cell se paani peeche mat bhaago.

- Ocean ke edges se **andar** flood — equal-ya-zyada height pe climb karo
- Do baar: ~pac~ set (top+left), ~atl~ set (bottom+right)
- Answer = ==dono sets mein common cells==

O(m·n).`,
        explanation: `### Problem in one line

Rain falls on every cell. Water moves to neighbours of **equal or lower** height. Pacific touches the top and left borders, Atlantic the bottom and right. List the cells whose water can reach **both** oceans.

### The boring way

- From every cell, DFS downhill and check both oceans — **O((m·n)^2)**
- A cell on a tall plateau gets re-explored by thousands of its neighbours

### The smart idea

Here is the trick that makes interviewers smile: ==walk the problem backwards==.

Instead of "where does this raindrop go?", ask "which cells can the ocean be reached from?" — flip the arrows and **climb uphill from the beach**.

- Flood from **all Pacific border cells**, moving to equal-or-higher neighbours → mark ~pac~
- Flood from **all Atlantic border cells** → mark ~atl~
- A cell in both sets drains to both oceans

Two border floods. Every cell is visited at most twice.

### Dry run

heights = [[1,2,4],[2,3,1],[5,4,3]] (P = Pacific, A = Atlantic)

~~~
P-set (climb from top+left):   A-set (climb from bottom+right):
P P P                          . . A
P P .                          . A A
P P .                          A A A

P AND A → [0,2] [1,1] [2,0] [2,1]
~~~

Corner (0,2) touches the top row (Pacific) and the right column (Atlantic) — both oceans.

### Steps

1. Two boolean grids: ~pac~ and ~atl~
2. DFS from every top and left cell into ~pac~
3. DFS from every bottom and right cell into ~atl~
4. DFS rule: stop at borders, visited cells, or ==height < previous== (we climb or stay equal)
5. Collect cells where ~pac[r][c] && atl[r][c]~

### Complexity

- **Time: O(m·n)** — two floods, each cell visited once per ocean
- **Space: O(m·n)** — the two boolean grids + recursion stack

> INTERVIEW: "Why does reversed flow give the same answer?" — "water can flow from a to b" is symmetric with "b can be reached from a by climbing". Reversing turns a per-cell search into two global floods.`,
        explanationHi: `### Ek line mein problem

Har cell pe baarish girti hai. Paani **equal ya kam** height wale neighbour pe ja sakta hai. Pacific top-left borders ko chhoota hai, Atlantic bottom-right ko. Wo cells list karo jinka paani **dono** oceans tak pahunchta hai.

### Boring wala tarika

- Har cell se downhill DFS karke dono oceans check karo — **O((m·n)^2)**
- Ek unche plateau pe hazaron cells wahi raasta baar-baar explore karenge

### Smart idea

Yeh trick interviewer ko pasand aati hai: ==problem ulta chalao==.

"Yeh raindrop kahan jayega?" ki jagah poocho: "ocean kin cells se reachable hai?" — arrows palto aur **beach se uphill climb** karo.

- **Saare Pacific border cells** se flood, equal-ya-zyada height pe → ~pac~
- **Saare Atlantic border cells** se flood → ~atl~
- Jo cell dono sets mein hai, wahan se dono oceans ja sakte hain

Do border floods. Har cell max do baar visit hota hai.

### Dry run

heights = [[1,2,4],[2,3,1],[5,4,3]] (P = Pacific, A = Atlantic)

~~~
P-set (top+left se climb):     A-set (bottom+right se climb):
P P P                          . . A
P P .                          . A A
P P .                          A A A

P AUR A → [0,2] [1,1] [2,0] [2,1]
~~~

Corner (0,2) top row (Pacific) aur right column (Atlantic) dono ko chhoota hai.

### Steps

1. Do boolean grids: ~pac~ aur ~atl~
2. Har top aur left cell se ~pac~ mein DFS
3. Har bottom aur right cell se ~atl~ mein DFS
4. DFS rule: border, visited, ya ==height < previous== pe ruk jao (climb ya equal)
5. Wo cells collect karo jahan ~pac[r][c] && atl[r][c]~

### Complexity

- **Time: O(m·n)** — do floods, har cell ek ocean mein ek baar
- **Space: O(m·n)** — do boolean grids + recursion stack

> INTERVIEW: "Reversed flow same answer kaise deta hai?" — "a se b paani ja sakta hai" aur "a se climb karke b tak pahunchte hain" symmetric hain. Reverse karne se per-cell search do global floods ban gayi.`,
        diagram: `heights: 1 2 2 3(5)3   ← top row flows to Pacific
         2 1 2  3 4        (bottom → Atlantic)

P-set: flood from top+left edges (climbing)
A-set: flood from bottom+right edges
answer = P ∩ A`,
        memoryHook: `Do not chase every raindrop — flood the beaches and climb inland.`,
        hint: `Flowing downhill from a cell is hard to track; what is the equivalent reversed question?`,
        tags: 'dsa, graphs, bfs',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<List<Integer>> pacificAtlantic(int[][] h) {\n    int m = h.length, n = h[0].length;\n    boolean[][] pac = new boolean[m][n], atl = new boolean[m][n];\n\n    for (int r = 0; r < m; r++) { dfs(h, r, 0, pac, h[r][0]); dfs(h, r, n - 1, atl, h[r][n - 1]); }\n    for (int c = 0; c < n; c++) { dfs(h, 0, c, pac, h[0][c]); dfs(h, m - 1, c, atl, h[m - 1][c]); }\n\n    List<List<Integer>> res = new ArrayList<>();\n    for (int r = 0; r < m; r++)\n        for (int c = 0; c < n; c++)\n            if (pac[r][c] && atl[r][c]) res.add(List.of(r, c));\n    return res;\n}\n\nprivate void dfs(int[][] h, int r, int c, boolean[][] seen, int prevHeight) {\n    if (r < 0 || c < 0 || r >= h.length || c >= h[0].length) return;\n    if (seen[r][c] || h[r][c] < prevHeight) return; // must climb or stay equal\n    seen[r][c] = true;\n    dfs(h, r + 1, c, seen, h[r][c]); dfs(h, r - 1, c, seen, h[r][c]);\n    dfs(h, r, c + 1, seen, h[r][c]); dfs(h, r, c - 1, seen, h[r][c]);\n}',
      },
      {
        question: `Surrounded Regions (LC 130) — flip "O" regions fully surrounded by "X"; border-touching regions survive.`,
        answer: `Capture is hard to detect — **safety is easy**:

- Flood fill from every **border** ~O~; mark those cells ~S~ (safe)
- Sweep the board: remaining ~O~ → ~X~ (captured), ~S~ → ~O~ (restore)

==Only O regions touching the border survive.== O(m·n).`,
        answerHi: `Capture dhundna mushkil — **safety easy** hai:

- Har **border** ~O~ se flood fill; un cells ko ~S~ (safe) mark karo
- Board sweep: bacha ~O~ → ~X~ (capture), ~S~ → ~O~ (restore)

==Sirf border wale O bachte hain.== O(m·n).`,
        explanation: `### Problem in one line

A board of ~X~ and ~O~. Flip every region of ~O~s to ~X~ — **unless** the region touches the border, because border-touching regions can never be fully surrounded.

### The boring way

- For each ~O~, flood its whole region and check if any cell hits the border — **O((m·n)^2)** in the worst case
- The same big region gets re-explored from each of its cells

### The smart idea

Flip the question. Finding *trapped* regions is fiddly. Finding *safe* ones is trivial:

==A region is safe if and only if it touches the border.==

So walk the **edge of the board only**, flood from every border ~O~ inward, and paint those cells ~S~ (safe). Afterwards:

- every leftover ~O~ was never reached from the border → truly trapped → flip to ~X~
- every ~S~ goes back to ~O~

Like checking who can escape a maze: only those touching an exit wall — everyone else is caught.

### Dry run

board = [["X","X","O","X"],["X","O","X","X"],["X","X","X","X"]]

| Phase | (0,2) border O | (1,1) inner O |
|---|---|---|
| border flood | marked ~S~ | not reached |
| cleanup | ~S~ → back to ~O~ | ~O~ → flipped to ~X~ |

Result: the border ~O~ survives, the inner ~O~ drowns.

### Steps

1. Run ~dfs~ from every cell of the **four borders**
2. DFS marks connected ~O~s as ~'S'~
3. Sweep all cells:
4. ~'O'~ → ~'X'~ (captured — nothing from the border reached it)
5. ~'S'~ → ~'O'~ (restore the safe ones)

### Complexity

- **Time: O(m·n)** — each cell is painted at most twice
- **Space: O(m·n)** — recursion stack for a border-hugging snake region

> INTERVIEW: "Can you do it without the sentinel char?" — yes, with a separate ~visited~ boolean matrix; ~S~ just saves that memory. Same complexity, fewer allocations.`,
        explanationHi: `### Ek line mein problem

~X~ aur ~O~ wala board. Har ~O~ region ko ~X~ kar do — **sivaye** border wale, kyunki border se juda region kabhi fully surrounded nahi ho sakta.

### Boring wala tarika

- Har ~O~ se uska poora region flood karo aur check karo koi cell border tak jaata hai kya — worst case **O((m·n)^2)**
- Ek hi bade region ko uske har cell se dobara explore karoge

### Smart idea

Sawaal palto. *Trapped* regions dhundhna clumsy hai. *Safe* regions dhundna bachche ka khel:

==Region safe hai agar woh border ko chhoota hai.==

To sirf board ke **chaaron edges** pe chalo, har border ~O~ se andar flood karo, aur un cells ko ~S~ (safe) paint karo. Phir:

- jo ~O~ bacha, woh border se reach nahi hua → sach mein trapped → ~X~
- saare ~S~ wapas ~O~

Maze se escape kaun kar sakta hai? Sirf exit wall se juda hua — baaki sab pakde jaayenge.

### Dry run

board = [["X","X","O","X"],["X","O","X","X"],["X","X","X","X"]]

| Phase | (0,2) border O | (1,1) andar ka O |
|---|---|---|
| border flood | ~S~ mark hua | reach nahi hua |
| cleanup | ~S~ → wapas ~O~ | ~O~ → ~X~ ho gaya |

Result: border wala ~O~ bacha, andar wala ~O~ doob gaya.

### Steps

1. **Chaar borders** ke har cell se ~dfs~ chalao
2. DFS connected ~O~ ko ~'S'~ mark karta hai
3. Saare cells sweep karo:
4. ~'O'~ → ~'X'~ (capture — border se koi nahi pahuncha)
5. ~'S'~ → ~'O'~ (safe wale restore)

### Complexity

- **Time: O(m·n)** — har cell max do baar paint hota hai
- **Space: O(m·n)** — border se chipke snake region ki recursion stack

> INTERVIEW: "Sentinel char ke bina?" — haan, alag ~visited~ boolean matrix se; ~S~ bas woh memory bachata hai. Same complexity, kam allocations.`,
        diagram: `board        1. flood from border    2. cleanup
X X O X      X X S X                 X X O X
X O X X  →   X O X X           →     X X X X
X X X X      X X X X                 X X X X

border O (0,2) is SAFE → stays O
inner  O (1,1) trapped → becomes X`,
        memoryHook: `Anything escaping to the border survives; everyone else drowns.`,
        hint: `Which O cells are guaranteed NOT to be captured?`,
        tags: 'dsa, graphs, dfs',
        difficulty: 'MEDIUM',
        codeExample:
          'public void solve(char[][] board) {\n    int m = board.length, n = board[0].length;\n    for (int r = 0; r < m; r++) {\n        dfs(board, r, 0); dfs(board, r, n - 1);\n    }\n    for (int c = 0; c < n; c++) {\n        dfs(board, 0, c); dfs(board, m - 1, c);\n    }\n    for (int r = 0; r < m; r++)\n        for (int c = 0; c < n; c++) {\n            if (board[r][c] == \'O\') board[r][c] = \'X\'; // captured\n            if (board[r][c] == \'S\') board[r][c] = \'O\'; // restore safe\n        }\n}\n\nprivate void dfs(char[][] b, int r, int c) {\n    if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != \'O\') return;\n    b[r][c] = \'S\';\n    dfs(b, r + 1, c); dfs(b, r - 1, c); dfs(b, r, c + 1); dfs(b, r, c - 1);\n}',
      },
      {
        question: `Course Schedule (LC 207) — can you finish all courses given prerequisites (detect a cycle in a directed graph)?`,
        answer: `Prerequisites = directed graph. All courses are finishable ⟺ **no cycle**.

- Kahn's algorithm: count **in-degrees**, queue courses with **0**
- Pop a course, decrement its dependents; new zeros join the queue
- ==All n processed → no cycle → true==

O(V+E).`,
        answerHi: `Prerequisites = directed graph. Saare courses tabhi ho sakte hain jab **cycle na ho**.

- Kahn: **in-degree** gino, **0** wale courses queue mein
- Course pop karo, dependents ka count ghatao; naya zero queue mein
- ==n process hue → cycle nahi → true==

O(V+E).`,
        explanation: `### Problem in one line

~numCourses~ courses, and pairs ~[a, b]~ meaning "to take a, take b first". Can you finish **all** of them? Only if the prerequisite chain has **no circular dependency** — like 1 needs 0, but 0 needs 1.

### The boring way

- For every course, DFS the whole chain to check if you come back to it — **O(V·(V+E))**
- Courses on long chains get rechecked again and again

### The smart idea

Think of **getting dressed in the morning**. You can't wear shoes before socks. A topological order is a valid dressing sequence.

Kahn's algorithm works like a line of students **graduating**:

- A course with **in-degree 0** has no remaining prerequisites — it can start right now
- ==Take it, and remove its outgoing edges== — each dependent's in-degree drops
- Dependents that reach 0 join the queue in turn
- If **every** course graduates → no cycle → true. Leftovers = a circular chain nobody can start

### Dry run

4 courses, prerequisites = [[1,0],[2,1],[2,3]] (edges 0→1, 1→2, 3→2)

| Step | Queue | Action |
|---|---|---|
| start | [0, 3] | in-degree: 0:0, 1:1, 2:2, 3:0 |
| 1 | [3, 1] | pop 0 → indegree[1] 1→0 |
| 2 | [1, 2] | pop 3 → indegree[2] 2→1 |
| 3 | [2] | pop 1 → indegree[2] 1→0 |
| 4 | [] | pop 2 → done == 4 ✓ |

done == 4 → **true**.

### Steps

1. Build adjacency ~b → a~ for each pair ~[a, b]~; count ~indegree[a]++~
2. Enqueue every course with in-degree 0
3. Pop a course, ~done++~
4. For each dependent: decrement in-degree; if it hits 0 → enqueue
5. Return ~done == numCourses~

### Complexity

- **Time: O(V+E)** — each course and each edge touched once
- **Space: O(V+E)** — adjacency list + queue

> INTERVIEW: "How would you actually find the cycle?" — DFS with three colours: white (unvisited), grey (in progress), black (done). Meeting a grey node again = back edge = cycle.`,
        explanationHi: `### Ek line mein problem

~numCourses~ courses, pairs ~[a, b]~ ka matlab "a lene ke liye pehle b". Kya **sab** le sakte ho? Tabhi jab prerequisite chain mein **circular dependency** na ho — jaise 1 ke liye 0, par 0 ke liye 1.

### Boring wala tarika

- Har course se poori chain DFS karke dekho wapas usi pe aate ho kya — **O(V·(V+E))**
- Lambi chain ke courses baar-baar recheck hote hain

### Smart idea

**Subah ready hona** socho. Socks pehne bina shoes nahi pehen sakte. Topological order = valid dressing sequence.

Kahn ka algorithm **students graduate hone** ki line jaisa hai:

- **In-degree 0** wale course ka koi pending prerequisite nahi — abhi start ho sakta hai
- ==Use lo, uske outgoing edges hata do== — har dependent ka in-degree girta hai
- Jo dependent 0 pe pahuncha, woh queue mein
- **Sab** course graduate → cycle nahi → true. Bache hue = circular chain jo koi start nahi kar sakta

### Dry run

4 courses, prerequisites = [[1,0],[2,1],[2,3]] (edges 0→1, 1→2, 3→2)

| Step | Queue | Kaam |
|---|---|---|
| start | [0, 3] | in-degree: 0:0, 1:1, 2:2, 3:0 |
| 1 | [3, 1] | pop 0 → indegree[1] 1→0 |
| 2 | [1, 2] | pop 3 → indegree[2] 2→1 |
| 3 | [2] | pop 1 → indegree[2] 1→0 |
| 4 | [] | pop 2 → done == 4 ✓ |

done == 4 → **true**.

### Steps

1. Har pair ~[a, b]~ ke liye adjacency ~b → a~; ~indegree[a]++~
2. In-degree 0 wale sab courses queue mein
3. Course pop karo, ~done++~
4. Har dependent ka in-degree ghatao; 0 hua → queue mein
5. Return ~done == numCourses~

### Complexity

- **Time: O(V+E)** — har course aur edge ek baar touch
- **Space: O(V+E)** — adjacency list + queue

> INTERVIEW: "Cycle actually kaise dhundoge?" — teen colour wale DFS se: white (unvisited), grey (chal raha), black (done). Grey node dobara milna = back edge = cycle.`,
        diagram: `prereqs: 0→1, 1→2, 3→2   (a→b: b needs a)

in-degree: 0:0  1:1  2:2  3:0
queue: [0,3] → process 0 (dec 1) → [3,1]
         → process 3 (dec 2) → [1,2]
         → process 1, 2 → count 4 == n ✓ TRUE

if 2→0 also existed: 0,1,2 cycle → count < n → FALSE`,
        memoryHook: `Keep graduating the courses with no remaining prerequisites; if some never graduate, a cycle blocks them.`,
        hint: `Which courses can always be taken first, and what happens to their dependents?`,
        tags: 'dsa, graphs, topological-sort, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean canFinish(int numCourses, int[][] prerequisites) {\n    List<List<Integer>> adj = new ArrayList<>();\n    for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());\n    int[] indegree = new int[numCourses];\n    for (int[] p : prerequisites) {\n        adj.get(p[1]).add(p[0]); // b → a (a needs b)\n        indegree[p[0]]++;\n    }\n\n    Queue<Integer> queue = new LinkedList<>();\n    for (int i = 0; i < numCourses; i++)\n        if (indegree[i] == 0) queue.offer(i);\n\n    int done = 0;\n    while (!queue.isEmpty()) {\n        int cur = queue.poll();\n        done++;\n        for (int next : adj.get(cur))\n            if (--indegree[next] == 0) queue.offer(next);\n    }\n    return done == numCourses;\n}',
      },
      {
        question: `Course Schedule II (LC 210) — return a valid course ordering (or empty array if impossible).`,
        answer: `Same Kahn's algorithm — now **record the exit order**:

- Courses leave the queue in the order they unlock
- ==That order IS a valid topological order==
- Processed count < n? A cycle blocks the rest → return ~[]~

O(V+E).`,
        answerHi: `Wahi Kahn algorithm — ab queue se **nikalne ka order record** karo:

- Courses us order mein nikalte hain jis order mein unlock hote hain
- ==Wahi order valid topological order hai==
- Processed count < n? Cycle rukwa raha hai → ~[]~ return

O(V+E).`,
        explanation: `### Problem in one line

Same setup, but now return an actual **order** in which all courses can be taken. If no valid order exists (circular prerequisites), return an empty array.

### The boring way

- Try all permutations and check each — factorial time, obviously dead
- DFS every node, detect cycles separately, then rebuild an order — two passes of work

### The smart idea

**Getting dressed** again: socks → shoes → jacket is a valid sequence. Kahn's algorithm produces exactly such a sequence for free.

- Courses leave the queue in the order they became **unlockable**
- ==That exit order IS a valid topological order== — every course appears after all its prerequisites
- If the loop ends before all ~n~ courses are placed, a cycle swallowed the rest → return empty

Bonus: multiple orders can be valid (socks and jacket are independent); any one is accepted.

### Dry run

2 courses, prerequisites = [[1,0]] (edge 0 → 1)

| Step | Queue | Order |
|---|---|---|
| start | [0] | [] |
| 1 | [1] | [0] — pop 0, unlock 1 |
| 2 | [] | [0, 1] — pop 1 |

~idx == 2 == n~ → return **[0, 1]**.

### Steps

1. Build adjacency and in-degrees exactly as in Course Schedule I
2. Enqueue all in-degree-0 courses
3. Pop → write it into ~order[idx++]~
4. Decrement dependents; new zeros join the queue
5. ~idx == numCourses~? return ~order~ : return ~new int[0]~

### Complexity

- **Time: O(V+E)** — one pass over courses and edges
- **Space: O(V+E)** — adjacency + order array + queue

> INTERVIEW: "DFS version?" — post-order DFS: push each node when it *finishes*, then reverse the list. Same complexity, different valid order.`,
        explanationHi: `### Ek line mein problem

Wahi setup, par ab **actual order** return karo jisme saare courses le sakte hain. Valid order na ho (circular prerequisites), to khaali array.

### Boring wala tarika

- Saare permutations try karke check karo — factorial time, khatam baat
- Har node DFS, cycle alag se dhundo, phir order banao — double kaam

### Smart idea

Phir **dressing sequence**: socks → shoes → jacket. Kahn ka algorithm aisi sequence muft mein deta hai.

- Courses queue se us order mein nikalte hain jis order mein woh **unlock** hue
- ==Woh exit order hi valid topological order hai== — har course apne prerequisites ke baad aata hai
- Loop ~n~ se pehle khatam hua → cycle ne baaki nigal liye → khaali return

Bonus: kai orders valid ho sakte hain (socks aur jacket independent); koi bhi ek accepted hai.

### Dry run

2 courses, prerequisites = [[1,0]] (edge 0 → 1)

| Step | Queue | Order |
|---|---|---|
| start | [0] | [] |
| 1 | [1] | [0] — pop 0, 1 unlock |
| 2 | [] | [0, 1] — pop 1 |

~idx == 2 == n~ → return **[0, 1]**.

### Steps

1. Adjacency aur in-degree waise hi banao jaise Course Schedule I mein
2. In-degree 0 wale sab queue mein
3. Pop → ~order[idx++]~ mein likho
4. Dependents ghatao; naya zero queue mein
5. ~idx == numCourses~? ~order~ : ~new int[0]~

### Complexity

- **Time: O(V+E)** — courses aur edges pe ek pass
- **Space: O(V+E)** — adjacency + order array + queue

> INTERVIEW: "DFS wala version?" — post-order DFS: node *finish* hote hi push karo, phir list reverse karo. Same complexity, alag valid order.`,
        diagram: `2 courses, prereq: to take 1 you need 0
edge 0 → 1      in-degree: 0:0  1:1

queue [0] → order [0] → unlocks 1
queue [1] → order [0,1]

answer: [0, 1]`,
        memoryHook: `The graduation sequence is the answer.`,
        hint: `In Kahn's algorithm, what does the order of removal from the queue represent?`,
        tags: 'dsa, graphs, topological-sort',
        difficulty: 'MEDIUM',
        codeExample:
          'public int[] findOrder(int numCourses, int[][] prerequisites) {\n    List<List<Integer>> adj = new ArrayList<>();\n    for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());\n    int[] indegree = new int[numCourses];\n    for (int[] p : prerequisites) {\n        adj.get(p[1]).add(p[0]);\n        indegree[p[0]]++;\n    }\n    Queue<Integer> queue = new LinkedList<>();\n    for (int i = 0; i < numCourses; i++)\n        if (indegree[i] == 0) queue.offer(i);\n\n    int[] order = new int[numCourses];\n    int idx = 0;\n    while (!queue.isEmpty()) {\n        int cur = queue.poll();\n        order[idx++] = cur;\n        for (int next : adj.get(cur))\n            if (--indegree[next] == 0) queue.offer(next);\n    }\n    return idx == numCourses ? order : new int[0]; // cycle → empty\n}',
      },
      {
        question: `Redundant Connection (LC 684) — an undirected tree with one extra edge; return the edge that closes a cycle (last such in input).`,
        answer: `**Union-Find.** Process edges in order:

- Same root already? ==This edge closes a cycle → return it==
- Different roots? Union them and move on

Path compression + rank keeps finds near O(1). O(E·α(n)).`,
        answerHi: `**Union-Find.** Edges order mein process karo:

- Root pehle se same? ==Yeh edge cycle banati hai → return==
- Alag roots? Union karo, aage badho

Path compression + rank se find near O(1). O(E·α(n)).`,
        explanation: `### Problem in one line

A graph built from a tree by adding **one extra edge**. That extra edge creates exactly one cycle — return it (if several could, return the **last** one in the input).

### The boring way

- For each edge (from last to first), remove it, then DFS/BFS to check if the rest is still connected — **O(E·(V+E))**
- Correct, but the interviewer will ask for union-find by name

### The smart idea

Union-Find is the **friend circles** structure: every group has one "representative" (root), and ~find(x)~ tells you which circle ~x~ belongs to.

- Process edges in input order
- Edge ~[a, b]~: if ~find(a)~ and ~find(b)~ give the same root, they are ==already in the same circle — this road connects two already-connected towns==. Useless. Cycle. Return it.
- Otherwise ~union~: merge the two circles

The moment both ends already share a root is the moment the cycle closes.

### Dry run

edges = [[1,2],[1,3],[2,3]]

| Edge | find(1) | find(2)/find(3) | Action |
|---|---|---|---|
| [1,2] | 1 | 2 | union → circle {1,2} |
| [1,3] | 2 | 3 | union → circle {1,2,3} |
| [2,3] | 3 | 3 | ==same root → cycle! return [2,3]== |

### Steps

1. ~parent[i] = i~ for all nodes
2. For each edge ~[a, b]~ in order:
3. If ~find(a) == find(b)~ → return this edge
4. Else ~parent[find(a)] = find(b)~ (union)
5. ~find~ compresses paths by halving as it climbs

### Complexity

- **Time: O(E·α(n))** — α is the inverse Ackermann function, effectively ≤ 4
- **Space: O(n)** — the parent array

> INTERVIEW: "Why not just DFS for the cycle?" — works, but each check rescans the graph; union-find answers "already connected?" in near-constant time as edges stream in.`,
        explanationHi: `### Ek line mein problem

Tree mein **ek extra edge** daal di gayi hai. Wahi ek cycle banati hai — use return karo (agar kai ho sakti hain, input mein **last** wali).

### Boring wala tarika

- Har edge (last se first) hatao, phir DFS/BFS se check karo baaki connected hai — **O(E·(V+E))**
- Sahi hai, par interviewer naam se union-find maangega

### Smart idea

Union-Find = **friend circles**: har group ka ek "representative" (root) hai, aur ~find(x)~ batata hai x kaunse circle mein hai.

- Edges input order mein process karo
- Edge ~[a, b]~: ~find(a)~ aur ~find(b)~ same root dein, to dono ==pehle se same circle mein — yeh road do already-connected towns ko jodti hai==. Bekar. Cycle. Return.
- Warna ~union~: dono circles merge

Jab dono ends ka root same ho jaye, wahi moment cycle close hota hai.

### Dry run

edges = [[1,2],[1,3],[2,3]]

| Edge | find(1) | find(2)/find(3) | Kaam |
|---|---|---|---|
| [1,2] | 1 | 2 | union → circle {1,2} |
| [1,3] | 2 | 3 | union → circle {1,2,3} |
| [2,3] | 3 | 3 | ==same root → cycle! return [2,3]== |

### Steps

1. Sab nodes ke liye ~parent[i] = i~
2. Har edge ~[a, b]~ order mein:
3. ~find(a) == find(b)~ → yeh edge return karo
4. Warna ~parent[find(a)] = find(b)~ (union)
5. ~find~ chadhte hue path halving se compress karta hai

### Complexity

- **Time: O(E·α(n))** — α inverse Ackermann hai, practically ≤ 4
- **Space: O(n)** — parent array

> INTERVIEW: "Cycle ke liye sirf DFS kyun nahi?" — chalta hai, par har check poori graph rescan karta hai; union-find edges stream hote hue "already connected?" near-constant time mein batata hai.`,
        diagram: `edges: 1-2, 1-3, 2-3

1-2: union {1,2}
1-3: union {1,2,3}
2-3: find(2)==find(3) → CYCLE → return [2,3]`,
        memoryHook: `If both ends already live in the same village, the new road is pointless.`,
        hint: `An edge is redundant exactly when its endpoints are already connected — which structure answers "already connected" instantly?`,
        tags: 'dsa, graphs, union-find, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int[] findRedundantConnection(int[][] edges) {\n    int[] parent = new int[edges.length + 1];\n    for (int i = 0; i < parent.length; i++) parent[i] = i;\n\n    for (int[] e : edges) {\n        if (find(parent, e[0]) == find(parent, e[1])) return e; // cycle!\n        parent[find(parent, e[0])] = find(parent, e[1]);         // union\n    }\n    return new int[0];\n}\n\nprivate int find(int[] parent, int x) {\n    while (parent[x] != x) {\n        parent[x] = parent[parent[x]]; // path compression (halving)\n        x = parent[x];\n    }\n    return x;\n}',
      },
      {
        question: `Number of Connected Components (LC 323) — count components in an undirected graph with n nodes and given edges.`,
        answer: `**Union-Find as a counter.** Start with ~n~ components:

- Every union of two **different** roots → ~components--~
- ==A real merge shrinks the world by one==
- What remains at the end is the answer

O(E·α(n)). (DFS from every unvisited node also works.)`,
        answerHi: `**Union-Find as counter.** Shuru mein ~n~ components:

- Do **alag** roots ka union → ~components--~
- ==Asli merge = duniya ek se chhoti==
- End mein jo bacha, wahi answer

O(E·α(n)). (Har unvisited node se DFS bhi chalega.)`,
        explanation: `### Problem in one line

~n~ nodes, some edges. Count the separate friend groups — groups of nodes connected directly or through others.

For ~n = 5~ with edges ~[0,1]~ and ~[2,3]~: groups are {0,1}, {2,3}, {4} → **3**.

### The boring way

- Build an adjacency list, DFS/BFS from every unvisited node, count launches — fine, **O(V+E)**
- But if edges arrive **one by one** (streaming), you'd rebuild everything after each edge

### The smart idea

Back to **friend circles**. Everyone starts alone: ~n~ circles, ~n~ components.

- Each edge tries to merge two circles
- If the endpoints have **different roots** → real merge → ==count drops by exactly 1==
- Same root? The edge is redundant — circles already united — count stays

No traversal at all. Just a counter riding on union-find.

### Dry run

n = 5, edges = [[0,1],[2,3]]

| Edge | Roots | Real merge? | Count |
|---|---|---|---|
| start | — | — | 5 |
| [0,1] | 0, 1 | yes → parent 0→1 | 4 |
| [2,3] | 2, 3 | yes → parent 2→3 | 3 |

Node 4 never appears → stays alone. Answer: **3**.

### Steps

1. ~parent[i] = i~, ~components = n~
2. For each edge: find both roots
3. Different roots → link them, ~components--~
4. Same roots → do nothing
5. Return ~components~

### Complexity

- **Time: O(E·α(n))** — near-constant work per edge
- **Space: O(n)** — parent array only

> INTERVIEW: "When would you pick DFS over union-find?" — when the whole graph is given upfront and you need component sizes or a traversal anyway. Union-find wins when edges stream in or connectivity is queried repeatedly.`,
        explanationHi: `### Ek line mein problem

~n~ nodes, kuch edges. Alag-alag friend groups gino — directly ya kisi ke through juda hua.

~n = 5~ aur edges ~[0,1]~, ~[2,3]~: groups {0,1}, {2,3}, {4} → **3**.

### Boring wala tarika

- Adjacency list banao, har unvisited node se DFS/BFS, launches gino — theek hai, **O(V+E)**
- Par agar edges **ek-ek karke** aati hain (streaming), har edge ke baad sab rebuild karoge

### Smart idea

Wapas **friend circles**. Sab akele shuru karte hain: ~n~ circles, ~n~ components.

- Har edge do circles merge karne ki koshish karti hai
- Endpoints ke **alag roots** → asli merge → ==count exactly 1 girta hai==
- Same root? Edge redundant — circles pehle se united — count wahi

Koi traversal nahi. Bas union-find pe savar ek counter.

### Dry run

n = 5, edges = [[0,1],[2,3]]

| Edge | Roots | Asli merge? | Count |
|---|---|---|---|
| start | — | — | 5 |
| [0,1] | 0, 1 | haan → parent 0→1 | 4 |
| [2,3] | 2, 3 | haan → parent 2→3 | 3 |

Node 4 kabhi nahi aaya → akela. Answer: **3**.

### Steps

1. ~parent[i] = i~, ~components = n~
2. Har edge ke liye dono roots nikalo
3. Alag roots → jodo, ~components--~
4. Same roots → kuch mat karo
5. ~components~ return karo

### Complexity

- **Time: O(E·α(n))** — har edge pe near-constant kaam
- **Space: O(n)** — sirf parent array

> INTERVIEW: "DFS kab chunoge union-find ke bajaye?" — jab poori graph pehle se di hai aur component sizes ya traversal bhi chahiye. Union-find tab jeetta hai jab edges stream hoti hain ya connectivity baar-baar query hoti hai.`,
        diagram: `n=5, edges: 0-1, 2-3

components start: 5
union(0,1): 5→4
union(2,3): 4→3
union? none — node 4 alone

answer 3: {0,1} {2,3} {4}`,
        memoryHook: `Every true merge shrinks the world by one.`,
        hint: `How does the component count change when a union actually merges two different groups?`,
        tags: 'dsa, graphs, union-find',
        difficulty: 'MEDIUM',
        codeExample:
          'public int countComponents(int n, int[][] edges) {\n    int[] parent = new int[n];\n    for (int i = 0; i < n; i++) parent[i] = i;\n\n    int components = n;\n    for (int[] e : edges) {\n        int ra = find(parent, e[0]), rb = find(parent, e[1]);\n        if (ra != rb) {\n            parent[ra] = rb;\n            components--;\n        }\n    }\n    return components;\n}\n\nprivate int find(int[] parent, int x) {\n    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }\n    return x;\n}',
      },
      {
        question: `Graph Valid Tree (LC 261) — do n nodes and the given edges form exactly one tree (connected + acyclic)?`,
        answer: `A tree of n nodes needs **exactly n−1 edges** and full connectivity:

- ~edges.length != n-1~ → false immediately
- Union-find all edges; ==same root twice → cycle → false==
- n−1 edges + no cycle automatically means connected

O(n·α(n)).`,
        answerHi: `n nodes ka tree chahiye **exactly n−1 edges** + full connectivity:

- ~edges.length != n-1~ → turant false
- Sab edges union-find karo; ==same root do baar → cycle → false==
- n−1 edges + no cycle matlab automatically connected

O(n·α(n)).`,
        explanation: `### Problem in one line

Do these ~n~ nodes and edges form **one tree** — a single connected structure with **no cycle**? Return true only if both hold.

### The boring way

- Check connectivity with BFS **and** separately detect cycles with DFS — two algorithms, two passes
- Works, but there is a lovely math shortcut hiding here

### The smart idea

A tree is a minimal chain of friendships: exactly enough connections, none wasted.

The counting insight: ==a connected graph on n nodes with exactly n−1 edges can NOT have a cycle.== A cycle would need one extra edge — and then something else would be cut off. So:

1. ~edges.length != n - 1~ → **false** (too few = disconnected, too many = cycle)
2. Otherwise just check for a cycle while unioning: same root twice → false
3. Survived both checks? It's a tree — connectivity came free

### Dry run

n = 5, edges = [[0,1],[0,2],[0,3],[1,4]] → 4 edges = n−1 ✓

| Edge | Roots | Result |
|---|---|---|
| [0,1] | 0, 1 | union |
| [0,2] | 1, 2 | union |
| [0,3] | 2, 3 | union |
| [1,4] | 3, 4 | union — no repeat root → **true** |

But ~[[0,1],[1,2],[2,3],[1,3],[1,4]]~ has 5 edges ≠ 4 → **false** before any traversal.

### Steps

1. If ~edges.length != n - 1~ → return false (the shortcut)
2. Init ~parent[i] = i~
3. For each edge, find both roots
4. Same root → cycle → return false
5. Otherwise union; end of loop → return true

### Complexity

- **Time: O(n·α(n))** — one pass over n−1 edges, near-constant each
- **Space: O(n)** — parent array

> INTERVIEW: "Why does n−1 edges + no cycle imply connected?" — count components c; a forest on n nodes with n−1 edges has exactly c = 1. Acyclic + right edge count leaves only one shape: a single tree.`,
        explanationHi: `### Ek line mein problem

Kya yeh ~n~ nodes aur edges **ek tree** banate hain — ek hi connected structure, **cycle nahi**? Dono hone par true.

### Boring wala tarika

- BFS se connectivity **aur** alag se DFS se cycle — do algorithms, do pass
- Chalta hai, par ek pyara math shortcut chhupa hai

### Smart idea

Tree = minimal friendship chain: utni hi connections jitni chahiye, ek bhi zyada nahi.

Counting insight: ==n nodes pe connected graph with exactly n−1 edges mein cycle HO HI NAHI SAKTA.== Cycle ke liye ek extra edge chahiye — phir kuch aur kaat padta. To:

1. ~edges.length != n - 1~ → **false** (kam = disconnected, zyada = cycle)
2. Warna union karte hue cycle check: same root do baar → false
3. Dono checks pass? Tree hai — connectivity muft mili

### Dry run

n = 5, edges = [[0,1],[0,2],[0,3],[1,4]] → 4 edges = n−1 ✓

| Edge | Roots | Result |
|---|---|---|
| [0,1] | 0, 1 | union |
| [0,2] | 1, 2 | union |
| [0,3] | 2, 3 | union |
| [1,4] | 3, 4 | union — koi repeat root nahi → **true** |

Par ~[[0,1],[1,2],[2,3],[1,3],[1,4]]~ mein 5 edges ≠ 4 → traversal se pehle hi **false**.

### Steps

1. ~edges.length != n - 1~ → false return (shortcut)
2. ~parent[i] = i~ init karo
3. Har edge ke dono roots nikalo
4. Same root → cycle → false
5. Warna union; loop khatam → true

### Complexity

- **Time: O(n·α(n))** — n−1 edges pe ek pass, har ek near-constant
- **Space: O(n)** — parent array

> INTERVIEW: "n−1 edges + no cycle se connected kaise?" — components c gin lo; n nodes, n−1 edges wale forest mein c = 1 hi bachta hai. Acyclic + sahi edge count = ek hi shape: single tree.`,
        diagram: `n=5, edges=[[0,1],[0,2],[0,3],[1,4]] → 4 edges = n-1 ✓
union all → one root → connected ✓ → TREE

n=5, edges=[[0,1],[1,2],[2,3],[1,3],[1,4]]
→ 5 edges ≠ 4 → NOT tree (count check says no)`,
        memoryHook: `A tree of n nodes has EXACTLY n-1 edges — count before you traverse.`,
        hint: `Can a connected graph with n nodes and n-1 edges contain a cycle?`,
        tags: 'dsa, graphs, union-find',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean validTree(int n, int[][] edges) {\n    if (edges.length != n - 1) return false; // count shortcut\n\n    int[] parent = new int[n];\n    for (int i = 0; i < n; i++) parent[i] = i;\n\n    for (int[] e : edges) {\n        int ra = find(parent, e[0]), rb = find(parent, e[1]);\n        if (ra == rb) return false;      // cycle\n        parent[ra] = rb;\n    }\n    return true; // n-1 edges + no cycle ⟹ connected tree\n}\n\nprivate int find(int[] parent, int x) {\n    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }\n    return x;\n}',
      },
      {
        question: `Islands and Treasure / Walls and Gates (LC 286) — fill each empty cell with the distance to its nearest gate; walls = -1, gates = 0.`,
        answer: `**Multi-source BFS from every gate at once:**

- Queue starts with ALL gates (distance 0)
- Spread through empty rooms; first arrival writes ~dist + 1~
- ==First wave to reach a room = nearest gate==

Walls, gates and visited cells are skipped. O(m·n).`,
        answerHi: `**Har gate se ek saath multi-source BFS:**

- Queue mein SAARE gates (distance 0)
- Khaali rooms mein failo; pehli aamad pe ~dist + 1~ likho
- ==Kamre tak pehli lehar = sabse nazdeek gate==

Deewar, gate aur visited skip. O(m·n).`,
        explanation: `### Problem in one line

A grid of rooms: ~INF~ (empty), ~-1~ (wall), ~0~ (gate). Replace every ~INF~ with the **distance to its nearest gate** — one cell per step, walls blocked.

### The boring way

- BFS from every empty cell to find its nearest gate — **O((m·n)^2)**
- Or run one BFS per gate and take mins afterwards — several full passes of bookkeeping

### The smart idea

**Ripples again** — but now several stones (gates) hit the pond **at the same moment**.

- All gates enter the queue at distance 0 — the multi-source trick
- Waves spread together; ==the first wave to touch a room comes from its nearest gate==
- When BFS visits a cell the first time, its distance is already final — write it once and never revisit

That's why the code only writes into cells still equal to ~Integer.MAX_VALUE~ — visited, wall, and gate are all naturally excluded.

### Dry run

~~~
INF  -1   0  INF        3  -1  0  1
INF INF INF  -1    →    2   2  1 -1
INF  -1 INF  -1         1  -1  2 -1
  0  -1 INF INF         0  -1  3  4
~~~

Both gates start at distance 0. Room (1,1) gets 2 (via the top gate); room (0,0) gets 3 (via the bottom gate).

### Steps

1. Scan the grid: enqueue every gate (~0~ cell)
2. Pop a cell; try its 4 neighbours
3. Skip anything that is not ~INF~ (wall, gate, already visited)
4. Set neighbour to ~current + 1~, enqueue it
5. Queue empty → done

### Complexity

- **Time: O(m·n)** — each cell enqueued at most once
- **Space: O(m·n)** — the queue (a grid full of gates)

> INTERVIEW: "How is this different from Rotting Oranges?" — same skeleton, different constants: there you count levels, here you store the level number into each cell. Say that and you've shown pattern recognition.`,
        explanationHi: `### Ek line mein problem

Rooms ka grid: ~INF~ (khaali), ~-1~ (deewar), ~0~ (gate). Har ~INF~ ko **nazdeek ke gate ki distance** se replace karo — ek step ek cell, deewarein block.

### Boring wala tarika

- Har khaali cell se uske nazdeek gate tak BFS — **O((m·n)^2)**
- Ya har gate se alag BFS chala ke baad mein min lo — kai full passes

### Smart idea

Phir **ripples** — par is baar kai pathar (gates) talab mein **ek hi moment** gire.

- Saare gates distance 0 pe queue mein — multi-source trick
- Leharein saath failti hain; ==kisi kamre tak sabse pehle wahi lehar pahunchegi jo sabse nazdeek gate se aayi hai==
- BFS kisi cell ko pehli baar chhoote hi uski distance final hoti hai — ek baar likho, phir kabhi wapas mat jao

Isi liye code sirf ~Integer.MAX_VALUE~ wale cells mein likhta hai — visited, deewar, gate sab naturally skip.

### Dry run

~~~
INF  -1   0  INF        3  -1  0  1
INF INF INF  -1    →    2   2  1 -1
INF  -1 INF  -1         1  -1  2 -1
  0  -1 INF INF         0  -1  3  4
~~~

Dono gates distance 0 se shuru. Room (1,1) ko 2 mila (upar wale gate se); room (0,0) ko 3 (neeche wale gate se).

### Steps

1. Grid scan karo: har gate (~0~) queue mein
2. Cell pop karo; 4 neighbours try karo
3. Jo ~INF~ nahi hai (deewar, gate, visited) — skip karo
4. Neighbour = ~current + 1~, queue mein daalo
5. Queue khali → done

### Complexity

- **Time: O(m·n)** — har cell max ek baar queue mein
- **Space: O(m·n)** — queue (grid gates se bhari)

> INTERVIEW: "Rotting Oranges se kya alag?" — same skeleton, alag constants: wahan levels ginte ho, yahan level number cell mein likhte ho. Yeh bolo aur pattern recognition dikh gaya.`,
        diagram: `INF  -1   0  INF          3  -1   0   1
INF INF INF  -1    →      2   2   1  -1
INF  -1 INF  -1          1  -1   2  -1
  0  -1 INF INF          0  -1   3   4

both gates start in the queue at distance 0`,
        memoryHook: `Flood from every gate at once — the first wave to reach a room sets its price.`,
        hint: `If distances must come from the NEAREST gate, from where should the BFS waves originate?`,
        tags: 'dsa, graphs, bfs',
        difficulty: 'MEDIUM',
        codeExample:
          'public void islandsAndTreasure(int[][] rooms) {\n    int m = rooms.length, n = rooms[0].length;\n    Deque<int[]> queue = new ArrayDeque<>();\n    for (int r = 0; r < m; r++)\n        for (int c = 0; c < n; c++)\n            if (rooms[r][c] == 0) queue.offer(new int[]{r, c}); // gates\n\n    int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};\n    while (!queue.isEmpty()) {\n        int[] cur = queue.poll();\n        for (int[] d : dirs) {\n            int nr = cur[0] + d[0], nc = cur[1] + d[1];\n            if (nr < 0 || nc < 0 || nr >= m || nc >= n) continue;\n            if (rooms[nr][nc] != Integer.MAX_VALUE) continue; // visited/wall/gate\n            rooms[nr][nc] = rooms[cur[0]][cur[1]] + 1;\n            queue.offer(new int[]{nr, nc});\n        }\n    }\n}',
      },
      {
        question: `Word Ladder (LC 127) — shortest transformation sequence from beginWord to endWord, one letter changed per step, every intermediate word must be in the list.`,
        answer: `BFS on a **hidden graph**: nodes = words, edges = one-letter change.

- From each word, try a–z at every position to spawn neighbours
- Neighbour in the dictionary? Enqueue and ==remove it — that's your visited set==
- Hit ~endWord~ → return the step count

O(n·L²).`,
        answerHi: `**Chhupe hue graph** pe BFS: nodes = words, edge = ek-letter change.

- Har word se neighbours banao: har position pe a–z try karo
- Neighbour dictionary mein? Queue mein daalo aur ==remove karo — yahi visited hai==
- ~endWord~ mili → step count return

O(n·L²).`,
        explanation: `### Problem in one line

Change **one letter at a time** to walk from ~beginWord~ to ~endWord~. Every stepping-stone word must be in the list. Return the length of the **shortest** such sequence.

~hit → hot → dot → dog → cog~ is length **5**.

### The boring way

- Compare every pair of words to build an adjacency list — **O(n²·L)** before BFS even starts
- With 5,000 words that's 25 million comparisons

### The smart idea

This is a graph you never draw: **nodes are words, edges are one-letter differences**. Every edge costs the same, so **shortest path = BFS** — like a WhatsApp broadcast spreading ring by ring.

The neighbour trick: to find all words one letter away from ~hot~, don't scan the list. Instead:

- Try **a–z at each position**: ~*ot~, ~h*t~, ~ho*~
- Check the dictionary for each candidate — ~26·L~ lookups instead of ~n~ scans

And the visited set is free: ==remove a word from the dictionary the moment it enters the queue.== No word can be used twice.

### Dry run

begin = "hit", end = "cog", list = [hot, dot, dog, lot, log, cog]

| Level | Words processed | Discovered |
|---|---|---|
| 1 | hit | hot |
| 2 | hot | dot, lot |
| 3 | dot, lot | dog, log |
| 4 | dog, log | ==cog → return 5== |

### Steps

1. Put the word list in a ~HashSet~; verify ~endWord~ exists
2. BFS from ~beginWord~, level by level, ~steps~ starts at 1
3. For each word: for each position, try letters a–z
4. Candidate equals ~endWord~ → return ~steps~
5. ~dict.remove(candidate)~ succeeded? → enqueue it

### Complexity

- **Time: O(n·L²)** — each of n words mutates L positions × 26 letters, each candidate costs O(L) to build and hash
- **Space: O(n·L)** — the dictionary set + queue

> INTERVIEW: "Bidirectional BFS?" — search from both ~beginWord~ and ~endWord~, always expanding the smaller frontier. Same answer, far fewer nodes — the classic optimization follow-up.`,
        explanationHi: `### Ek line mein problem

**Ek time pe ek letter** badalte hue ~beginWord~ se ~endWord~ tak jao. Har beech ka word list mein hona chahiye. **Sabse chhoti** sequence ki length return karo.

~hit → hot → dot → dog → cog~ ki length **5**.

### Boring wala tarika

- Har word-pair compare karke adjacency list banao — BFS shuru hone se pehle hi **O(n²·L)**
- 5,000 words pe 25 million comparisons

### Smart idea

Yeh graph kabhi draw nahi hota: **nodes words hain, edges one-letter difference**. Har edge ka cost same hai, isliye **shortest path = BFS** — WhatsApp broadcast ki tarah ring by ring failti hai.

Neighbour trick: ~hot~ se one-letter-away words dhundhne ke liye list scan mat karo. Seedha:

- Har position pe **a–z** try karo: ~*ot~, ~h*t~, ~ho*~
- Har candidate dictionary mein check karo — ~n~ scans ki jagah ~26·L~ lookups

Aur visited set muft hai: ==word queue mein garte hi dictionary se remove kar do.== Koi word dobara use nahi hoga.

### Dry run

begin = "hit", end = "cog", list = [hot, dot, dog, lot, log, cog]

| Level | Process hua | Naya mila |
|---|---|---|
| 1 | hit | hot |
| 2 | hot | dot, lot |
| 3 | dot, lot | dog, log |
| 4 | dog, log | ==cog → return 5== |

### Steps

1. Word list ~HashSet~ mein daalo; ~endWord~ exist karta hai check karo
2. ~beginWord~ se level-by-level BFS, ~steps~ 1 se shuru
3. Har word ke liye: har position pe a–z try karo
4. Candidate ~endWord~ ke equal → ~steps~ return karo
5. ~dict.remove(candidate)~ true hua? → queue mein daalo

### Complexity

- **Time: O(n·L²)** — n words × L positions × 26 letters, har candidate O(L) mein banti/hash hoti hai
- **Space: O(n·L)** — dictionary set + queue

> INTERVIEW: "Bidirectional BFS?" — ~beginWord~ aur ~endWord~ dono se search karo, hamesha chhota frontier expand karo. Answer same, nodes bahut kam — classic follow-up.`,
        diagram: `begin="hit", end="cog", list=[hot,dot,dog,lot,log,cog]

patterns: *ot → [hot,dot,lot]
          h*t → [hot]      d*g → [dog] ...

BFS:  hit (1)
       └ hot (2)
         └ dot, lot (3)
           └ dog, log (4)
             └ cog (5) → answer 5`,
        memoryHook: `Words are cities; wildcards are the flight map; BFS finds the shortest hop count.`,
        hint: `How can you find all one-letter-away words without comparing every pair?`,
        tags: 'dsa, graphs, bfs, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'public int ladderLength(String begin, String end, List<String> wordList) {\n    Set<String> dict = new HashSet<>(wordList);\n    if (!dict.contains(end)) return 0;\n    dict.remove(begin);\n\n    Queue<String> queue = new LinkedList<>();\n    queue.offer(begin);\n    int steps = 1;\n\n    while (!queue.isEmpty()) {\n        int size = queue.size();\n        steps++;\n        for (int i = 0; i < size; i++) {\n            char[] w = queue.poll().toCharArray();\n            for (int j = 0; j < w.length; j++) {\n                char keep = w[j];\n                for (char c = \'a\'; c <= \'z\'; c++) {\n                    w[j] = c;\n                    String next = new String(w);\n                    if (next.equals(end)) return steps;\n                    if (dict.remove(next)) queue.offer(next); // visited = removed\n                }\n                w[j] = keep;\n            }\n        }\n    }\n    return 0;\n}',
      },
    ],
  },
  {
    name: '22. DSA: Advanced Graphs',
    description: 'NeetCode 150 — Advanced: Dijkstra, Bellman-Ford, Prim\'s MST, Eulerian paths, topological ordering of characters.',
    color: 'violet',
    icon: 'database',
    order: 22,
    questions: [
      {
        question: `Reconstruct Itinerary (LC 332) — use every ticket exactly once starting at JFK (Eulerian path, lexicographically smallest).`,
        answer: `**Hierholzer's algorithm** (Eulerian path):

- Adjacency lists as **min-heaps** → smallest destination first
- Greedy DFS burns tickets; ==when an airport has no tickets left, prepend it to the route==
- Dead-ends sink to the end of the itinerary automatically

O(E log E).`,
        answerHi: `**Hierholzer ka algorithm** (Eulerian path):

- Adjacency lists **min-heap** → sabse chhota destination pehle
- Greedy DFS tickets use karti hai; ==jab airport ke tickets khatam, use route ke aage prepend karo==
- Dead-ends apne aap itinerary ke end mein chale jaate hain

O(E log E).`,
        explanation: `### Problem in one line

Use **every ticket exactly once**, starting at JFK, and return the itinerary that comes **first in dictionary order** among all valid ones.

### The boring way

- Greedy DFS taking the smallest ticket each time — can strand you at a dead-end airport
- Backtracking over all orders — exponential, hopeless on big inputs

### The smart idea

This is an **Eulerian path**: walk every **edge** once (not every node — that's Hamiltonian). Hierholzer's trick removes the dead-end fear:

- Adjacency lists are **PriorityQueues**, so ~poll()~ always hands you the alphabetically smallest unused ticket
- DFS greedily consumes them
- ==When an airport runs out of tickets, prepend it to the route== — dead-ends sink to the **end** of the itinerary, exactly where they belong

Think of a courier who always takes the smallest-numbered road; whenever he is stuck with no roads left, that town becomes the *last* stop of the return route.

### Dry run

tickets: JFK→A, A→JFK, JFK→B, B→JFK

~~~
adjacency (min-heaps):  JFK: [A, B]   A: [JFK]   B: [JFK]

dfs(JFK) → dfs(A) → dfs(JFK) → dfs(B) → dfs(JFK)
JFK empty → addFirst JFK   → route [JFK]
B empty   → addFirst B     → route [B, JFK]
... continue unwinding ...

final route: JFK A JFK B JFK
~~~

Smallest first (A before B), every ticket used once.

### Steps

1. Build ~adj~: source → PriorityQueue of destinations
2. ~dfs(JFK)~: while the airport has tickets, ~poll()~ the smallest and recurse
3. When no tickets remain: ~route.addFirst(airport)~
4. Prepending reverses the post-order stack — that IS the itinerary
5. Return the route

### Complexity

- **Time: O(E log E)** — each ticket polled once from a heap of ≤ E entries
- **Space: O(V+E)** — adjacency map + recursion + route list

> INTERVIEW: "Why does post-order work?" — when we get stuck, the current airport can only be the final stop; prepending it keeps the through-routes in front. And why does a valid route exist? The problem guarantees the tickets form an Eulerian path.`,
        explanationHi: `### Ek line mein problem

**Har ticket exactly ek baar** use karo, JFK se shuru, aur sab valid itineraries mein **dictionary order mein sabse pehla** return karo.

### Boring wala tarika

- Har baar sabse chhota ticket lene wala greedy DFS — kabhi-kabhi sasta ticket leke dead-end airport mein fas jaata hai
- Saare orders pe backtracking — exponential, bade inputs pe bekaar

### Smart idea

Yeh **Eulerian path** hai: har **edge** ek baar (har node nahi — woh Hamiltonian hota hai). Hierholzer ka trick dead-end ka dar khatam karta hai:

- Adjacency lists **PriorityQueue** hain, to ~poll()~ hamesha alphabetically sabse chhota unused ticket deta hai
- DFS greedily unhe use karti hai
- ==Jab airport ke tickets khatam ho jaayen, use route ke aage prepend karo== — dead-ends itinerary ke **end** mein chale jaate hain, jahan unki jagah hai

Courier socho jo har baar sabse chhota-number road leta hai; jahan raaste khatam ho jaayen, woh sheher return route ka *aakhri* stop ban jaata hai.

### Dry run

tickets: JFK→A, A→JFK, JFK→B, B→JFK

~~~
adjacency (min-heaps):  JFK: [A, B]   A: [JFK]   B: [JFK]

dfs(JFK) → dfs(A) → dfs(JFK) → dfs(B) → dfs(JFK)
JFK khaali → addFirst JFK  → route [JFK]
B khaali   → addFirst B    → route [B, JFK]
... recursion wapas khulti hai ...

final route: JFK A JFK B JFK
~~~

Sabse chhota pehle (A, B se pehle), har ticket ek baar.

### Steps

1. ~adj~ banao: source → destinations ki PriorityQueue
2. ~dfs(JFK)~: airport ke paas tickets hain to ~poll()~ karke recurse karo
3. Tickets khatam? → ~route.addFirst(airport)~
4. Prepend karna post-order stack ko reverse karta hai — wahi itinerary hai
5. Route return karo

### Complexity

- **Time: O(E log E)** — har ticket heap se ek baar poll hoti hai
- **Space: O(V+E)** — adjacency map + recursion + route list

> INTERVIEW: "Post-order kyun kaam karta hai?" — jab phansen, current airport itinerary ka aakhri stop hi ho sakta hai; prepend karne se through-routes aage rehte hain. Valid route kyun exist karti hai? Problem guarantee karti hai ki tickets Eulerian path banati hain.`,
        diagram: `tickets: JFK→A, A→JFK, JFK→B, B→JFK

adjacency (min-heap):
JFK: [A, B]   A: [JFK]   B: [JFK]

DFS JFK → A → JFK → B → JFK(no edges) push JFK
stack pops reversed: JFK A JFK B JFK`,
        memoryHook: `Burn the smallest ticket first; when stuck, drop the airport onto the answer stack.`,
        hint: `If you get stranded at a dead-end, should it appear early or late in the final itinerary?`,
        tags: 'dsa, graphs, euler-path',
        difficulty: 'HARD',
        codeExample:
          'public List<String> findItinerary(List<List<String>> tickets) {\n    Map<String, PriorityQueue<String>> adj = new HashMap<>();\n    for (List<String> t : tickets)\n        adj.computeIfAbsent(t.get(0), k -> new PriorityQueue<>()).offer(t.get(1));\n\n    LinkedList<String> route = new LinkedList<>();\n    dfs("JFK", adj, route);\n    return route;\n}\n\nprivate void dfs(String airport, Map<String, PriorityQueue<String>> adj, LinkedList<String> route) {\n    PriorityQueue<String> dests = adj.get(airport);\n    while (dests != null && !dests.isEmpty())\n        dfs(dests.poll(), adj, route);      // consume smallest ticket\n    route.addFirst(airport);                 // post-order → prepend = reversed stack\n}',
      },
      {
        question: `Min Cost to Connect All Points (LC 1584) — connect all 2D points with minimum total Manhattan distance (MST).`,
        answer: `**Prim's MST**: grow one tree from point 0.

- Min-heap of ~[cost, point]~ edges to outside points
- Pop the cheapest edge to an **unvisited** point; add it; push its edges
- ==Total of added weights = answer==

Complete graph → distances computed on the fly. O(n² log n).`,
        answerHi: `**Prim ka MST**: point 0 se ek tree grow karo.

- ~[cost, point]~ ka min-heap (tree ke bahar ke points)
- **Unvisited** point ka sabse sasta edge pop karo; add karo; uske edges push karo
- ==Jude hue weights ka total = answer==

Complete graph → distances on-the-fly. O(n² log n).`,
        explanation: `### Problem in one line

Connect all points so the total **Manhattan distance** (~|x1−x2| + |y1−y2|~) of the connecting segments is as small as possible. That minimum structure is the **Minimum Spanning Tree (MST)**.

### The boring way

- Kruskal: sort **all n² pairwise edges**, then union-find — O(n² log n) just for the sort, with n² memory
- Or try all spanning structures — exponential, forget it

### The smart idea

Prim's algorithm grows one tree like a **snowball rolling downhill**, always sticking on the nearest new point:

- Start at point 0 with a min-heap of candidate edges ~[cost, point]~
- ==Pop the cheapest edge that reaches a point not yet in the tree== — that point joins
- Push distances from the newcomer to all remaining outsiders
- Stale heap entries (point already inside) are skipped via ~inTree~

The graph is complete (every point connects to every point), so we never build an adjacency list — distances are computed on the fly.

### Dry run

points = [(0,0), (2,2), (3,10), (5,2), (7,0)]

| Step | Added | Cost | Running total |
|---|---|---|---|
| 1 | (0,0) | 0 | 0 |
| 2 | (2,2) | 4 | 4 |
| 3 | (5,2) | 3 | 7 |
| 4 | (7,0) | 4 | 11 |
| 5 | (3,10) | 9 | **20** |

Answer: **20**.

### Steps

1. Heap starts with ~[0, 0]~ (free entry into point 0)
2. Pop ~[cost, p]~; skip if ~inTree[p]~
3. Mark ~inTree[p]~, ~total += cost~, ~used++~
4. Push ~[manhattan(p, j), j]~ for every ~j~ outside the tree
5. Repeat until ~used == n~; return ~total~

### Complexity

- **Time: O(n² log n)** — n additions, each pushing up to n heap entries
- **Space: O(n²)** — the heap can hold one entry per (tree point, outside point) pair

> INTERVIEW: "Prim vs Kruskal here?" — Kruskal must sort n² edges; Prim never sorts pairs, it just picks the best frontier edge n times. For complete graphs, Prim is the standard answer.`,
        explanationHi: `### Ek line mein problem

Saare points aise jodo ki connecting segments ka total **Manhattan distance** (~|x1−x2| + |y1−y2|~) minimum ho. Woh minimum structure hi **Minimum Spanning Tree (MST)** hai.

### Boring wala tarika

- Kruskal: **saare n² pairwise edges** sort karo, phir union-find — sirf sort karne mein O(n² log n), n² memory bhi
- Ya saare spanning structures try karo — exponential, bhool jao

### Smart idea

Prim ka algorithm ek tree ko **dahili pathar (snowball)** ki tarah grow karta hai — hamesha sabse nazdeek naya point chipkata hua:

- Point 0 se shuru, candidate edges ~[cost, point]~ ka min-heap
- ==Sabse sasta wala edge pop karo jo tree mein na hue point tak jaata ho== — woh point jud gaya
- Naye point se baaki bahar wale points ki distances push karo
- Purane heap entries (point pehle se andar) ~inTree~ se skip

Graph complete hai (har point har point se juda), isliye adjacency list banate hi nahi — distances on-the-fly compute hoti hain.

### Dry run

points = [(0,0), (2,2), (3,10), (5,2), (7,0)]

| Step | Add hua | Cost | Total |
|---|---|---|---|
| 1 | (0,0) | 0 | 0 |
| 2 | (2,2) | 4 | 4 |
| 3 | (5,2) | 3 | 7 |
| 4 | (7,0) | 4 | 11 |
| 5 | (3,10) | 9 | **20** |

Answer: **20**.

### Steps

1. Heap ~[0, 0]~ se shuru (point 0 mein free entry)
2. ~[cost, p]~ pop karo; ~inTree[p]~ hai to skip
3. ~inTree[p]~ mark karo, ~total += cost~, ~used++~
4. Har bahar ke ~j~ ke liye ~[manhattan(p, j), j]~ push karo
5. ~used == n~ tak repeat; ~total~ return karo

### Complexity

- **Time: O(n² log n)** — n additions, har ek par n tak heap entries
- **Space: O(n²)** — heap mein (tree ka point, bahar ka point) pairs ho sakte hain

> INTERVIEW: "Prim vs Kruskal yahan?" — Kruskal ko n² edges sort karni padti hain; Prim pairs sort karta hi nahi, n baar best frontier edge uthata hai. Complete graphs ka standard answer Prim hai.`,
        diagram: `points: 0=(0,0) 1=(2,2) 2=(3,10) 3=(5,2) 4=(7,0)

Prim from 0:
  add 0 (cost 0) → heap: 1:4  2:13  3:7  4:7
  add 1 (cost 4) → heap grows: 2:9  3:3  4:7
  add 3 (cost 3) → 2:10  4:4
  add 4 (cost 4) → 2:14
  add 2 (cost 9) → tree complete

total = 0+4+3+4+9 = 20`,
        memoryHook: `Grow one tree, always absorbing the nearest new vertex.`,
        hint: `Which MST algorithm avoids ever sorting all n² pairwise edges?`,
        tags: 'dsa, graphs, mst, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int minCostConnectPoints(int[][] points) {\n    int n = points.length, total = 0;\n    boolean[] inTree = new boolean[n];\n    PriorityQueue<int[]> heap =            // {cost, pointIndex}\n        new PriorityQueue<>((a, b) -> a[0] - b[0]);\n    heap.offer(new int[]{0, 0});\n\n    int used = 0;\n    while (used < n) {\n        int[] top = heap.poll();\n        if (inTree[top[1]]) continue;\n        inTree[top[1]] = true;\n        total += top[0];\n        used++;\n        for (int j = 0; j < n; j++) {\n            if (inTree[j]) continue;\n            int d = Math.abs(points[top[1]][0] - points[j][0])\n                  + Math.abs(points[top[1]][1] - points[j][1]);\n            heap.offer(new int[]{d, j});\n        }\n    }\n    return total;\n}',
      },
      {
        question: `Network Delay Time (LC 743) — signal travels from node k along directed weighted edges; time for ALL nodes to receive it (or -1).`,
        answer: `**Dijkstra** from node ~k~:

- Min-heap of ~[time, node]~; ==once popped, that time is final==
- Relax outgoing edges; push better times
- Answer = time of the **last** node confirmed; a node never confirmed → -1

O(E log V) — needs non-negative weights.`,
        answerHi: `Node ~k~ se **Dijkstra**:

- ~[time, node]~ ka min-heap; ==pop hua = time final==
- Outgoing edges relax karo; better time mili to push
- Answer = **aakhri** confirm hue node ka time; koi confirm nahi hua → -1

O(E log V) — non-negative weights chahiye.`,
        explanation: `### Problem in one line

A signal leaves node ~k~ and travels along directed edges with travel times. Return how long until **every** node has received it — the time of the **slowest** node. If some node is unreachable, return **-1**.

### The boring way

- BFS ignores weights — wrong here, edges cost different amounts
- Try every path (DFS with backtracking) — exponential

### The smart idea

Dijkstra is the **delivery boy who always serves the nearest house first**:

- The heap hands you the unconfirmed node with the **smallest** total time
- ==When a node is popped, its time is final== — with non-negative weights, no future route can beat it
- Popping order = delivery confirmation order; the **last** pop is the slowest node → the answer

Why non-negative matters: a negative edge could act like a shortcut discovered late, making an already-"final" time wrong. That's Bellman-Ford territory.

### Dry run

times = [[2,1,1],[2,3,1],[3,4,1]], n=4, k=2

~~~
2 ─1→ 1
│
1→ 3 ─1→ 4

pop (0,2)  → push (1,1), (1,3)
pop (1,1)  ✓ final — no outgoing edges
pop (1,3)  → push (2,4)
pop (2,4)  ✓ — all 4 confirmed
answer = 2 (last confirmed time)
~~~

### Steps

1. Build adjacency ~u → [(v, w)]~
2. ~dist[k] = 0~; heap starts with ~[0, k]~
3. Pop ~[d, u]~; skip if already ~done~
4. Mark done, ~confirmed++~, ~answer = d~
5. Relax edges: if ~d + w < dist[v]~ → update and push
6. ~confirmed == n~? return ~answer~ : return -1

### Complexity

- **Time: O(E log V)** — each edge can push one heap entry
- **Space: O(V+E)** — adjacency, dist array, heap

> INTERVIEW: "Why does Dijkstra fail on negative edges?" — a popped node is declared final; a negative edge found later could still shorten it, so the greedy promise breaks. Use Bellman-Ford (O(V·E)) there.`,
        explanationHi: `### Ek line mein problem

Signal node ~k~ se nikalta hai aur weighted directed edges pe travel karta hai. Kitne time mein **har** node tak pahunchega — **sabse slow** node ka time. Koi node unreachable ho to **-1**.

### Boring wala tarika

- BFS weights ignore karta hai — yahan galat, edges ka cost alag-alag hai
- Har path try karo (backtracking DFS) — exponential

### Smart idea

Dijkstra = **delivery boy jo hamesha sabse nazdeek ghar pehle serve karta hai**:

- Heap hamesha **sabse chhota** total time wala unconfirmed node deta hai
- ==Node pop hote hi uska time final ho jaata hai== — non-negative weights mein koi future route use beat nahi kar sakta
- Pop ka order = delivery confirm hone ka order; **aakhri** pop = sabse slow node → answer

Non-negative kyun zaroori: negative edge late-mile shortcut ban sakta hai, aur "final" declared time galat ho jaata hai. Wahan Bellman-Ford chahiye.

### Dry run

times = [[2,1,1],[2,3,1],[3,4,1]], n=4, k=2

~~~
2 ─1→ 1
│
1→ 3 ─1→ 4

pop (0,2)  → push (1,1), (1,3)
pop (1,1)  ✓ final — koi outgoing edge nahi
pop (1,3)  → push (2,4)
pop (2,4)  ✓ — chaaron confirm
answer = 2 (aakhri confirmed time)
~~~

### Steps

1. Adjacency ~u → [(v, w)]~ banao
2. ~dist[k] = 0~; heap ~[0, k]~ se shuru
3. ~[d, u]~ pop karo; ~done~ hai to skip
4. Done mark karo, ~confirmed++~, ~answer = d~
5. Edges relax karo: ~d + w < dist[v]~ → update aur push
6. ~confirmed == n~? ~answer~ : -1

### Complexity

- **Time: O(E log V)** — har edge ek heap entry push kar sakti hai
- **Space: O(V+E)** — adjacency, dist array, heap

> INTERVIEW: "Negative edges pe Dijkstra kyun fail?" — pop hua node final declare ho jaata hai; late mein mila negative edge use chhota kar sakta tha, greedy promise toot jaati hai. Wahan Bellman-Ford (O(V·E)).`,
        diagram: `times = [[2,1,1],[2,3,1],[3,4,1]], n=4, k=2

  2 ─1→ 1
  │
  1→ 3 ─1→ 4

Dijkstra: pop(0,2) → push(1,1),(1,3)
         pop(1,1) ✓ final
         pop(1,3) → push(2,4)
         pop(2,4) ✓
max time = 2`,
        memoryHook: `Always trust the nearest unconfirmed node — with no negative edges, no shortcut can ever beat it later.`,
        hint: `At the moment you pop the smallest-time node from the heap, why can no shorter path to it still exist?`,
        tags: 'dsa, graphs, dijkstra, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int networkDelayTime(int[][] times, int n, int k) {\n    List<List<int[]>> adj = new ArrayList<>();\n    for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());\n    for (int[] t : times) adj.get(t[0]).add(new int[]{t[1], t[2]});\n\n    int[] dist = new int[n + 1];\n    Arrays.fill(dist, Integer.MAX_VALUE);\n    dist[k] = 0;\n\n    PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> a[0] - b[0]);\n    heap.offer(new int[]{0, k});\n\n    int confirmed = 0, answer = 0;\n    boolean[] done = new boolean[n + 1];\n    while (!heap.isEmpty() && confirmed < n) {\n        int[] top = heap.poll();\n        int d = top[0], u = top[1];\n        if (done[u]) continue;\n        done[u] = true;\n        confirmed++;\n        answer = d;\n        for (int[] e : adj.get(u))\n            if (!done[e[0]] && d + e[1] < dist[e[0]]) {\n                dist[e[0]] = d + e[1];\n                heap.offer(new int[]{dist[e[0]], e[0]]);\n            }\n    }\n    return confirmed == n ? answer : -1;\n}',
      },
      {
        question: `Swim in Rising Water (LC 778) — grid elevations; at time t you can swim to cells with elevation ≤ t; minimum time to reach (n-1,n-1) from (0,0).`,
        answer: `**Dijkstra with max instead of plus.**

- Path cost = ==deepest elevation along the path== (bottleneck)
- Heap ~[bottleneck, r, c]~; pop the smallest bottleneck
- Neighbour: ~max(bottleneck, elevation)~ — reach ~[n-1][n-1]~ → answer

O(n² log n).`,
        answerHi: `**Dijkstra — plus ki jagah max.**

- Path cost = ==path ka sabse gehra elevation== (bottleneck)
- Heap ~[bottleneck, r, c]~; sabse chhota bottleneck pop karo
- Neighbour: ~max(bottleneck, elevation)~ — ~[n-1][n-1]~ pahuncha → answer

O(n² log n).`,
        explanation: `### Problem in one line

Each grid cell has an elevation. At time ~t~ you may stand on any cell with elevation ≤ t (you wait for the water to rise). Reach the bottom-right corner in the **minimum time t** — moves between 4-neighbours are instant.

### The boring way

- Binary search on ~t~ + BFS reachability check — correct, **O(n² log maxH)**, two ideas glued together
- Plain Dijkstra with sums — wrong cost model entirely

### The smart idea

You're not minimizing a **sum**, you're minimizing a **worst moment**: the deepest cell your path forces you to wait for. That is a **bottleneck shortest path**.

Same Dijkstra skeleton, one character changed: instead of ~d + w~, the cost becomes ~max(d, w)~ — you wait only until the deeper of the two.

- Heap holds ~[bottleneck, r, c]~
- ==Pop the smallest bottleneck — when you pop the destination, that's the answer==
- The delivery boy again: always wade into the least-deep next cell

### Dry run

grid = [[0,1,2],[3,8,3],[2,9,4]]

~~~
start (0,0), goal (2,2)

pop (0,0,0) → push (1,0,1), (3,1,0)
pop (1,0,1) → push (2,0,2), (8,1,1)
pop (2,0,2) → push (3,1,2)
pop (3,1,0) → push (3,2,0)
pop (3,1,2) → push (4,2,2)
pop (3,2,0) → push (9,2,1)
pop (4,2,2) → GOAL → return 4
~~~

Path (0,0)→(0,1)→(0,2)→(1,2)→(2,2): elevations 0,1,2,3,4 → bottleneck **4**.

### Steps

1. Heap starts with ~[grid[0][0], 0, 0]~
2. Pop ~[t, r, c]~; if it's ~[n-1][n-1]~ → return ~t~
3. Skip already-visited cells
4. For each neighbour: push ~[max(t, grid[nr][nc]), nr, nc]~
5. Repeat

### Complexity

- **Time: O(n² log n)** — n² cells, each pushed a constant number of times
- **Space: O(n²)** — visited grid + heap

> INTERVIEW: "When does Dijkstra generalize like this?" — whenever the cost combines monotonically: sums, maxes, even probabilities (multiply). The greedy "smallest-first is final" still holds. Related: Path With Minimum Effort — the exact same template.`,
        explanationHi: `### Ek line mein problem

Har cell ki elevation hai. Time ~t~ pe aap kisi bhi ≤ t elevation wale cell pe khade ho sakte ho ("paani utna chadhne do"). Bottom-right corner **minimum time ~t~** mein pahuncho — 4-neighbours mein move turant hoti hai.

### Boring wala tarika

- ~t~ pe binary search + BFS reachability — sahi hai, **O(n² log maxH)**, par do ideas chipkaye hue
- Sum wala seedha Dijkstra — cost model hi galat

### Smart idea

Aap **sum** minimize nahi kar rahe, **worst moment** minimize kar rahe ho: path pe sabse gehra cell jiska wait karna padta hai. Yeh **bottleneck shortest path** hai.

Wahi Dijkstra skeleton, ek character badla: ~d + w~ ki jagah ~max(d, w)~ — dono mein se gehre tak hi wait karo.

- Heap mein ~[bottleneck, r, c]~
- ==Sabse chhota bottleneck pop karo — destination pop hua, wahi answer hai==
- Wahi delivery boy: hamesha sabse kam-gehra agla cell

### Dry run

grid = [[0,1,2],[3,8,3],[2,9,4]]

~~~
start (0,0), goal (2,2)

pop (0,0,0) → push (1,0,1), (3,1,0)
pop (1,0,1) → push (2,0,2), (8,1,1)
pop (2,0,2) → push (3,1,2)
pop (3,1,0) → push (3,2,0)
pop (3,1,2) → push (4,2,2)
pop (3,2,0) → push (9,2,1)
pop (4,2,2) → GOAL → return 4
~~~

Path (0,0)→(0,1)→(0,2)→(1,2)→(2,2): elevations 0,1,2,3,4 → bottleneck **4**.

### Steps

1. Heap ~[grid[0][0], 0, 0]~ se shuru karo
2. ~[t, r, c]~ pop karo; ~[n-1][n-1]~ hai → ~t~ return karo
3. Visited cells skip karo
4. Har neighbour: ~[max(t, grid[nr][nc]), nr, nc]~ push karo
5. Repeat karo

### Complexity

- **Time: O(n² log n)** — n² cells, har ek constant baar push hoti hai
- **Space: O(n²)** — visited grid + heap

> INTERVIEW: "Dijkstra aise kab generalize hota hai?" — jab cost monotonically combine ho: sum, max, probability (multiply) bhi. "Smallest-first final" wala greedy abhi bhi sahi rehta hai. Related: Path With Minimum Effort — bilkul same template.`,
        diagram: `grid:  0 1 2     each cell = elevation
       3 8 3     start (0,0), goal (2,2)
       2 9 4

best: (0,0)→(0,1)→(0,2)→(1,2)→(2,2)
elevations:  0   1    2    3    4  → deepest = 4

wait until t=4, then swim across`,
        memoryHook: `Shortest path where "length" = deepest water you must cross — max instead of plus.`,
        hint: `What is the cost of a path — the sum of elevations, or the deepest point you must wait for?`,
        tags: 'dsa, graphs, dijkstra',
        difficulty: 'HARD',
        codeExample:
          'public int swimInWater(int[][] grid) {\n    int n = grid.length;\n    boolean[][] visited = new boolean[n][n];\n    PriorityQueue<int[]> heap =                     // {elevation, r, c}\n        new PriorityQueue<>((a, b) -> a[0] - b[0]);\n    heap.offer(new int[]{grid[0][0], 0, 0});\n\n    int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};\n    while (!heap.isEmpty()) {\n        int[] cur = heap.poll();\n        int t = cur[0], r = cur[1], c = cur[2];\n        if (r == n - 1 && c == n - 1) return t;\n        if (visited[r][c]) continue;\n        visited[r][c] = true;\n        for (int[] d : dirs) {\n            int nr = r + d[0], nc = c + d[1];\n            if (nr < 0 || nc < 0 || nr >= n || nc >= n || visited[nr][nc]) continue;\n            heap.offer(new int[]{Math.max(t, grid[nr][nc]), nr, nc});\n        }\n    }\n    return -1;\n}',
      },
      {
        question: `Alien Dictionary (LC 269) — given words sorted by an alien alphabet, derive a valid character order (topological sort of characters).`,
        answer: `Extract rules from **adjacent word pairs only**:

- First differing letters → edge ~c1 → c2~ (c1 comes first)
- Kahn's topological sort on ≤ 26 nodes
- ==Prefix violation ("abcd" before "ab") or cycle → return ""==

O(total characters).`,
        answerHi: `Ordering rules **sirf adjacent word pairs** se nikalo:

- Pehla differing letter pair → edge ~c1 → c2~ (c1 pehle)
- Phir ≤ 26 nodes pe Kahn topological sort
- ==Prefix violation ("abcd" pehle "ab") ya cycle → ""==

O(total characters).`,
        explanation: `### Problem in one line

A sorted list of words from an alien language. Reconstruct **one valid alphabet order** of the characters. Impossible (contradiction or cycle)? Return ~""~.

### The boring way

- Compare every word with every other — most pairs repeat information their neighbours already gave
- Miss the sneaky invalid case: ~"abcd"~ listed before ~"ab"~ — impossible in any lexicographic order

### The smart idea

==Only adjacent pairs carry fresh information== — like a dictionary where each neighbouring entry differs by exactly one rule.

- Compare each adjacent pair; the **first differing character** is a rule: ~c1 → c2~ ("c1 comes before c2")
- Characters after the difference tell you nothing
- Now it's Course Schedule on letters: Kahn's algorithm on ≤ 26 nodes

Two traps to state out loud: **prefix violation** (longer word before its own prefix) and **cycles** — both return ~""~.

### Dry run

words = ["wrt","wrf","er","ett","rftt"]

| Pair | First diff | Rule |
|---|---|---|
| wrt / wrf | t vs f | t → f |
| wrf / er | w vs e | w → e |
| er / ett | r vs t | r → t |
| ett / rftt | e vs r | e → r |

Edges w→e→r→t→f; only ~w~ starts with in-degree 0. Kahn's order: **"wertf"**.

### Steps

1. Register every character (nodes)
2. For each adjacent pair: check prefix violation → ~""~
3. First differing chars ~ca ≠ cb~ → edge ~ca → cb~, ~indegree[cb]++~
4. Kahn's: queue in-degree-0 chars, append to result, decrement
5. Result shorter than the alphabet? A cycle ate some letters → return ~""~

### Complexity

- **Time: O(C)** — C = total characters; each compared once, ≤ 26 nodes sorted
- **Space: O(1)** — the graph has at most 26 nodes and 26² edges

> INTERVIEW: "Why are adjacent pairs enough?" — ordering is transitive: rules from far-apart pairs are already implied by the chain of neighbours. And "give an invalid input" — ["abc","ab"] (prefix violation) or words implying a→b→a (cycle).`,
        explanationHi: `### Ek line mein problem

Alien language ke sorted words diye hain. Characters ka **ek valid alphabet order** nikalo. Impossible ho (contradiction ya cycle) to ~""~.

### Boring wala tarika

- Har word ko har doosre se compare karo — zyada tar pairs wahi info dohrate hain jo padosi de chuke
- Sneaky invalid case miss kar do: ~"abcd"~ apne prefix ~"ab"~ se **pehle** — kisi bhi lexicographic order mein impossible

### Smart idea

==Sirf adjacent pairs fresh info dete hain== — jaise dictionary jisme har padosi entry exactly ek rule se alag ho.

- Har adjacent pair compare karo; **pehla differing character** hi rule hai: ~c1 → c2~ ("c1 pehle aayega")
- Difference ke baad ke characters koi info nahi dete
- Ab yeh letters pe Course Schedule hai: ≤ 26 nodes pe Kahn's algorithm

Do traps bol ke batao: **prefix violation** (apne prefix se pehle aana) aur **cycle** — dono pe ~""~.

### Dry run

words = ["wrt","wrf","er","ett","rftt"]

| Pair | Pehla diff | Rule |
|---|---|---|
| wrt / wrf | t vs f | t → f |
| wrf / er | w vs e | w → e |
| er / ett | r vs t | r → t |
| ett / rftt | e vs r | e → r |

Edges w→e→r→t→f; in-degree 0 sirf ~w~ ki hai. Kahn ka order: **"wertf"**.

### Steps

1. Har character register karo (nodes)
2. Har adjacent pair: prefix violation check → ~""~
3. Pehla differing ~ca ≠ cb~ → edge ~ca → cb~, ~indegree[cb]++~
4. Kahn's: in-degree 0 chars queue mein, result mein append, decrement karte jao
5. Result alphabet se chhota? Cycle ne letters kha liye → ~""~

### Complexity

- **Time: O(C)** — C = total characters; har character ek baar compare, ≤ 26 nodes sort
- **Space: O(1)** — graph mein max 26 nodes, 26² edges

> INTERVIEW: "Adjacent pairs kaafi kyun hain?" — order transitive hai: door wale pairs ka rule padosiyon ki chain se implied hai. "Invalid input do" — ["abc","ab"] (prefix violation) ya a→b→a cycle banane wale words.`,
        diagram: `words = ["wrt","wrf","er","ett","rftt"]

wrt vs wrf → t→f
wrf vs er  → w→e
er  vs ett → r→t

graph: w→e→r→t→f   → order "wertf"`,
        memoryHook: `Only neighboring words disagree productively; the first differing letters are your edges.`,
        hint: `Comparing word 1 and word 5 directly is wasted effort — why are adjacent pairs enough?`,
        tags: 'dsa, graphs, topological-sort, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'public String alienOrder(String[] words) {\n    Map<Character, Set<Character>> adj = new HashMap<>();\n    Map<Character, Integer> indegree = new HashMap<>();\n    for (String w : words)\n        for (char c : w.toCharArray()) {\n            adj.putIfAbsent(c, new HashSet<>());\n            indegree.putIfAbsent(c, 0);\n        }\n\n    for (int i = 0; i + 1 < words.length; i++) {\n        String a = words[i], b = words[i + 1];\n        int len = Math.min(a.length(), b.length());\n        if (a.length() > b.length() && a.startsWith(b)) return ""; // prefix violation\n        for (int j = 0; j < len; j++) {\n            char ca = a.charAt(j), cb = b.charAt(j);\n            if (ca != cb) {\n                if (adj.get(ca).add(cb)) indegree.merge(cb, 1, Integer::sum);\n                break; // only first difference matters\n            }\n        }\n    }\n\n    Queue<Character> queue = new LinkedList<>();\n    for (var e : indegree.entrySet())\n        if (e.getValue() == 0) queue.offer(e.getKey());\n\n    StringBuilder sb = new StringBuilder();\n    while (!queue.isEmpty()) {\n        char c = queue.poll();\n        sb.append(c);\n        for (char next : adj.get(c))\n            if (indegree.merge(next, -1, Integer::sum) == 0) queue.offer(next);\n    }\n    return sb.length() == indegree.size() ? sb.toString() : ""; // cycle check\n}',
      },
      {
        question: `Cheapest Flights Within K Stops (LC 787) — cheapest path from src to dst using at most k stops; negative... no wait, non-negative weights but a HARD EDGE COUNT constraint.`,
        answer: `**Bellman-Ford with k+1 rounds** — round ~i~ = best price using ≤ i edges:

- Each round relaxes edges from the **previous round's** ~dist~ (a copy)
- ==The copy is the whole trick== — no path grows two edges in one round
- After k+1 rounds: ~dist[dst]~ still ∞ → -1

O(k·E). Dijkstra fails: the cheapest path may exceed the stop limit.`,
        answerHi: `**Bellman-Ford, k+1 rounds** — round ~i~ = ≤ i edges wala best price:

- Har round **pichle round ke** ~dist~ (copy) se edges relax karo
- ==Copy lena hi asli trick hai== — ek round mein koi path do edge nahi badhta
- k+1 rounds ke baad: ~dist[dst]~ ∞ → -1

O(k·E). Dijkstra fail: sasta path stop limit paar kar sakta hai.`,
        explanation: `### Problem in one line

Cheapest price from ~src~ to ~dst~ using **at most k stops** (k intermediate nodes). No path may use more than k+1 edges.

### The boring way

- Plain Dijkstra — **wrong**: the globally cheapest path might use too many stops
- Track every (node, stops-left) state in a heap — works, but heavier to code and reason about

### The smart idea

Bellman-Ford is secretly **dynamic programming over edge count**:

- After round ~i~, ~dist[v]~ = best price reaching ~v~ with **at most i edges**
- So run exactly ~k+1~ rounds — ==each round buys one more edge of freedom==
- The catch: each round must relax using the **previous round's** snapshot. Update in place, and a cheap path would chain 2–3 edges in a single round, silently breaking the stop limit

Analogy: a prepaid travel card that unlocks one more flight leg per day. However clever the routing, day ~i~ can only extend day ~i−1~'s reach.

### Dry run

flights = [[0,1,100],[1,2,100],[0,2,500]], k=1, src=0, dst=2

| Round | dist after | Note |
|---|---|---|
| start | [0, ∞, ∞] | only src reachable |
| 1 | [0, 100, 500] | 0→1 and 0→2 — direct only |
| 2 | [0, 100, 200] | 1→2 chained: 100+100 |

Answer: **200** (path 0→1→2, exactly one stop).

### Steps

1. ~dist[src] = 0~, everything else ∞
2. Loop ~k+1~ times (rounds)
3. ~temp = dist.clone()~ — freeze the previous round
4. Relax every flight into ~temp~ using the frozen ~dist~
5. ~dist = temp~; after the loop return ~dist[dst]~ or -1

### Complexity

- **Time: O(k·E)** — k+1 rounds × all flights
- **Space: O(V)** — two distance arrays

> INTERVIEW: "Why does Dijkstra fail here?" — its greedy "popped = final" ignores the stop budget: a pricier 2-edge route may beat a cheap 5-edge one. Dijkstra with state (cost, node, stops) does work — a nice follow-up to mention.`,
        explanationHi: `### Ek line mein problem

~src~ se ~dst~ tak ka sabse sasta price, **max k stops** (k beech ke nodes) use karke. Kisi path ko k+1 se zyada edge nahi milte.

### Boring wala tarika

- Seedha Dijkstra — **galat**: globally sasta path bohot saare stops use kar sakta hai
- Har (node, stops-bache) state heap mein track karo — chalta hai, par coding heavy

### Smart idea

Bellman-Ford asli mein **edge count pe dynamic programming** hai:

- Round ~i~ ke baad ~dist[v]~ = ~v~ tak **max i edges** mein best price
- To exactly ~k+1~ rounds chalao — ==har round ek aur edge ki freedom deta hai==
- Catch: har round **pichle round ke snapshot** se relax karni chahiye. In-place update kiya to sasta path ek hi round mein 2–3 edges chain kar lega — stop limit chupke se toot jayega

Analogy: prepaid travel card jo din mein ek hi naya flight leg unlock karta hai. Routing kitna bhi smart ho, din ~i~ sirf din ~i−1~ ki reach extend kar sakta hai.

### Dry run

flights = [[0,1,100],[1,2,100],[0,2,500]], k=1, src=0, dst=2

| Round | dist baad mein | Note |
|---|---|---|
| start | [0, ∞, ∞] | sirf src reachable |
| 1 | [0, 100, 500] | 0→1 aur 0→2 — sirf direct |
| 2 | [0, 100, 200] | 1→2 chain: 100+100 |

Answer: **200** (path 0→1→2, exactly ek stop).

### Steps

1. ~dist[src] = 0~, baaki sab ∞
2. ~k+1~ baar loop chalao (rounds)
3. ~temp = dist.clone()~ — pichla round freeze karo
4. Har flight frozen ~dist~ se ~temp~ mein relax karo
5. ~dist = temp~; loop ke baad ~dist[dst]~ ya -1 return karo

### Complexity

- **Time: O(k·E)** — k+1 rounds × saari flights
- **Space: O(V)** — do distance arrays

> INTERVIEW: "Dijkstra yahan kyun fail?" — uska greedy "pop = final" stop budget ignore karta hai: mehenga 2-edge route sasta 5-edge route se jeet sakta hai. (cost, node, stops) state ke saath Dijkstra chalta hai — follow-up mein bolna accha lagta hai.`,
        diagram: `flights: 0→1(100), 1→2(100), 0→2(500), k=1

round 1 (≤1 edge):
  dist[1]=100, dist[2]=500
round 2 (≤2 edges = ≤1 stop):
  dist[2] = min(500, dist[1]+100) = 200

answer 200 (path 0→1→2, one stop)`,
        memoryHook: `Each Bellman-Ford round buys you exactly one more edge of freedom.`,
        hint: `Why must each round relax edges using ONLY the previous round's distances?`,
        tags: 'dsa, graphs, bellman-ford, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int findCheapestPrice(int n, int[][] flights, int src, int dst, int k) {\n    int[] dist = new int[n];\n    Arrays.fill(dist, Integer.MAX_VALUE);\n    dist[src] = 0;\n\n    for (int round = 0; round <= k; round++) {   // k+1 rounds = k stops\n        int[] temp = dist.clone();                // previous round only\n        for (int[] f : flights) {\n            if (dist[f[0]] == Integer.MAX_VALUE) continue;\n            if (dist[f[0]] + f[2] < temp[f[1]])\n                temp[f[1]] = dist[f[0]] + f[2];\n        }\n        dist = temp;\n    }\n    return dist[dst] == Integer.MAX_VALUE ? -1 : dist[dst];\n}',
      },
    ],
  },
]
