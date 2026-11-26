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
        question: 'Number of Islands (LC 200) — count groups of "1" land cells connected 4-directionally.',
        answer:
          'Scan every cell; when you find an unvisited "1", increment island count and FLOOD FILL it (DFS/BFS marking all connected land as visited, e.g., set to 0). O(m*n). Each cell is visited a constant number of times.',
        answerHi:
          'Har cell scan karo; unvisited "1" mila to island count badhao aur usko FLOOD FILL karo (DFS/BFS se saare connected land visit/mark kar do — value 0 kar do). O(m*n). Har cell constant baar visit hota hai.',
        explanation:
          'Pattern: flood fill — the grid equivalent of connected components. Marking in-place (grid[r][c] = 0) avoids a visited array. Related: Max Area of Island (return the fill size), Surrounded Regions (fill from borders).',
        explanationHi:
          'Pattern: flood fill — grid ka connected components. In-place marking se visited array ki zaroorat nahi. Max Area isi ka extension hai.',
        diagram:
          'grid:  1 1 0        flood fill from (0,0):\n       1 0 0          island 1 = 3 cells → zeroed\n       0 0 1        flood fill from (2,2):\n                     island 2 = 1 cell\n\nanswer 2',
        memoryHook: 'See new land → +1 island → drown the whole island in zeroes.',
        hint: 'How can you make sure each island is counted exactly once?',
        tags: 'dsa, graphs, bfs, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int numIslands(char[][] grid) {\n    int count = 0;\n    for (int r = 0; r < grid.length; r++)\n        for (int c = 0; c < grid[0].length; c++)\n            if (grid[r][c] == \'1\') {\n                count++;\n                flood(grid, r, c);\n            }\n    return count;\n}\n\nprivate void flood(char[][] g, int r, int c) {\n    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != \'1\') return;\n    g[r][c] = \'0\'; // mark\n    flood(g, r + 1, c); flood(g, r - 1, c);\n    flood(g, r, c + 1); flood(g, r, c - 1);\n}',
      },
      {
        question: 'Max Area of Island (LC 695) — largest connected land area (Number of Islands, but return size).',
        answer:
          'Same flood fill, but DFS RETURNS the size: 1 + up + down + left + right (0 for water/out-of-bounds). Track the global max. O(m*n). Recursive flood fill naturally counts via return values instead of just marking.',
        answerHi:
          'Wahi flood fill, par DFS SIZE return karta hai: 1 + up + down + left + right (water/out-of-bounds pe 0). Global max track karo. Mark + return — dono kaam ek hi recursion mein.',
        explanation:
          'Pattern: flood fill with aggregation — recursion returns the component size. This is the bridge between "mark everything" (islands) and "compute something per component" (regional statistics problems).',
        explanationHi:
          'Pattern: flood fill with aggregation — recursion size return karta hai. Islands se component-statistics problems ka bridge hai.',
        diagram:
          'grid:  0 1 1\n       0 1 0\n       0 0 1\n\nfill(0,1): 1 + fill(0,2)=1 + fill(1,1)=1 + 0 + 0 = 3\nfill(2,2): 1\nmax area = 3',
        memoryHook: 'Same drowning, but this time each victim counts toward the total.',
        hint: 'What should the recursive flood function return instead of void?',
        tags: 'dsa, graphs, dfs',
        difficulty: 'MEDIUM',
        codeExample:
          'public int maxAreaOfIsland(int[][] grid) {\n    int best = 0;\n    for (int r = 0; r < grid.length; r++)\n        for (int c = 0; c < grid[0].length; c++)\n            if (grid[r][c] == 1)\n                best = Math.max(best, fill(grid, r, c));\n    return best;\n}\n\nprivate int fill(int[][] g, int r, int c) {\n    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != 1) return 0;\n    g[r][c] = 0;\n    return 1 + fill(g, r + 1, c) + fill(g, r - 1, c)\n             + fill(g, r, c + 1) + fill(g, r, c - 1);\n}',
      },
      {
        question: 'Clone Graph (LC 133) — deep-copy an undirected graph given one starting node.',
        answer:
          'DFS with a HashMap old→new: if already cloned, return it; else create the clone, put it in the map BEFORE recursing into neighbors (prevents infinite loop on cycles), then copy each neighbor edge. O(V+E).',
        answerHi:
          'DFS + HashMap (old→new): already cloned hai to wahi return karo; warna clone banao, RECURSE SE PEHLE map mein daalo (cycle se infinite loop bachne ke liye), phir neighbors copy karo. O(V+E).',
        explanation:
          'Pattern: visited-map traversal on cyclic graphs — the map doubles as "visited" and "memo of created clones". Registering the clone BEFORE recursion is the cycle-breaker. Same pattern as Copy List with Random Pointer.',
        explanationHi:
          'Pattern: visited-map traversal — map hi visited bhi hai aur clone-memo bhi. Recursion se PEHLE map mein daalna cycle todta hai.',
        diagram:
          '1 — 2        visited map:\n|   |         1 → 1\'\n4 — 3         2 → 2\' ...\n\nclone(1): create 1\', map{1:1\'}, then neighbors 2,4\nclone(2): create 2\', map{1:1\',2:2\'}, neighbor 1 → returns existing 1\' (no loop!)',
        memoryHook: 'Register the clone before exploring — the map is both memory and shield against cycles.',
        hint: 'What breaks if you add the clone to the map AFTER cloning all neighbors?',
        tags: 'dsa, graphs, dfs',
        difficulty: 'MEDIUM',
        codeExample:
          'private final Map<Node, Node> cloned = new HashMap<>();\n\npublic Node cloneGraph(Node node) {\n    if (node == null) return null;\n    if (cloned.containsKey(node)) return cloned.get(node);\n\n    Node copy = new Node(node.val);\n    cloned.put(node, copy);              // register BEFORE recursing\n    for (Node nb : node.neighbors)\n        copy.neighbors.add(cloneGraph(nb));\n    return copy;\n}',
      },
      {
        question: 'Rotting Oranges (LC 994) — every minute, rotten oranges spoil adjacent fresh ones; find the minimum time for all to rot (-1 if impossible).',
        answer:
          'Multi-source BFS: enqueue ALL initially rotten oranges at time 0 (super-source trick), BFS level by level; each BFS level = one minute. Track fresh count; if any fresh remains at the end → -1. O(m*n). The key insight: simultaneous spread = start the queue with every source.',
        answerHi:
          'Multi-source BFS: shuru ke SAARE rotten oranges ko time 0 pe queue mein daalo (super-source trick), phir level-by-level BFS — har level ek minute. Fresh count track karo; end mein fresh bacha → -1. Simultaneous spread ka matlab: queue mein saare sources pehle se hon.',
        explanation:
          'Pattern: multi-source BFS — when spread happens in parallel from many origins, treat all sources as one virtual starting frontier. Same pattern: Walls and Gates (LC 286/Islands and Treasure), 01 Matrix. The "minutes = BFS depth" insight is what interviewers probe.',
        explanationHi:
          'Pattern: multi-source BFS — sab sources ko ek virtual frontier maan lo. Walls and Gates, 01 Matrix — sab same. "Minutes = BFS depth" yehi insight hai.',
        diagram:
          'minute 0:  2 1 1      queue: [(0,0)]\nminute 1:  2 2 1      frontier spreads\nminute 2:  2 2 2      all rotten → 2 minutes\n           0 0 2? final check: fresh left? no → 4? recount example\n\ngrid = [[2,1,1],[1,1,0],[0,1,1]] → answer 4',
        memoryHook: 'All rotten oranges breathe at once; time is just BFS depth.',
        hint: 'If many oranges start rotten simultaneously, what should the initial queue contain?',
        tags: 'dsa, graphs, bfs, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int orangesRotting(int[][] grid) {\n    int m = grid.length, n = grid[0].length, fresh = 0;\n    Queue<int[]> queue = new LinkedList<>();\n    for (int r = 0; r < m; r++)\n        for (int c = 0; c < n; c++) {\n            if (grid[r][c] == 2) queue.offer(new int[]{r, c});\n            else if (grid[r][c] == 1) fresh++;\n        }\n\n    int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};\n    int minutes = 0;\n    while (!queue.isEmpty() && fresh > 0) {\n        int size = queue.size();\n        minutes++;\n        for (int i = 0; i < size; i++) {\n            int[] cur = queue.poll();\n            for (int[] d : dirs) {\n                int nr = cur[0] + d[0], nc = cur[1] + d[1];\n                if (nr < 0 || nc < 0 || nr >= m || nc >= n || grid[nr][nc] != 1) continue;\n                grid[nr][nc] = 2;\n                fresh--;\n                queue.offer(new int[]{nr, nc});\n            }\n        }\n    }\n    return fresh == 0 ? minutes : -1;\n}',
      },
      {
        question: 'Pacific Atlantic Water Flow (LC 417) — cells from which water can reach BOTH oceans (up/left = Pacific, down/right = Atlantic; water flows to equal-or-lower neighbors).',
        answer:
          'REVERSE the flow: BFS/DFS from every OCEAN-edge cell inward, moving to equal-or-HIGHER neighbors. Mark reachable-from-Pacific and reachable-from-Atlantic sets; the answer is their intersection. O(m*n). Thinking backwards (from oceans uphill) avoids a per-cell simulation.',
        answerHi:
          'Flow ULTA karo: har OCEAN-edge cell se andar BFS/DFS chalao, equal-ya-ZYADA-HEIGHT wale neighbors pe jao (ulta climbing). Pacific-reachable aur Atlantic-reachable do sets banao — answer unka INTERSECTION. Per-cell simulation se bachne ke liye reversed thinking.',
        explanation:
          'Pattern: reverse traversal — instead of asking "where can each cell flow", ask "which cells can reach the ocean" (monotone relation is symmetric). Multi-source BFS from the borders, twice. This inversion trick solves many reachability problems elegantly.',
        explanationHi:
          'Pattern: reverse traversal — "har cell kahan ja sakta hai" ki jagah "ocean se kahan-kahan aa sakte hain". Border se multi-source BFS, do baar. Inversion trick bahut problems mein kaam aata hai.',
        diagram:
          'heights: 1 2 2 3(5)3   ← top row flows to Pacific\n         2 1 2  3 4        (bottom → Atlantic)\n\nP-set: flood from top+left edges (climbing)\nA-set: flood from bottom+right edges\nanswer = P ∩ A',
        memoryHook: 'Do not chase every raindrop — flood the beaches and climb inland.',
        hint: 'Flowing downhill from a cell is hard to track; what is the equivalent reversed question?',
        tags: 'dsa, graphs, bfs',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<List<Integer>> pacificAtlantic(int[][] h) {\n    int m = h.length, n = h[0].length;\n    boolean[][] pac = new boolean[m][n], atl = new boolean[m][n];\n\n    for (int r = 0; r < m; r++) { dfs(h, r, 0, pac, h[r][0]); dfs(h, r, n - 1, atl, h[r][n - 1]); }\n    for (int c = 0; c < n; c++) { dfs(h, 0, c, pac, h[0][c]); dfs(h, m - 1, c, atl, h[m - 1][c]); }\n\n    List<List<Integer>> res = new ArrayList<>();\n    for (int r = 0; r < m; r++)\n        for (int c = 0; c < n; c++)\n            if (pac[r][c] && atl[r][c]) res.add(List.of(r, c));\n    return res;\n}\n\nprivate void dfs(int[][] h, int r, int c, boolean[][] seen, int prevHeight) {\n    if (r < 0 || c < 0 || r >= h.length || c >= h[0].length) return;\n    if (seen[r][c] || h[r][c] < prevHeight) return; // must climb or stay equal\n    seen[r][c] = true;\n    dfs(h, r + 1, c, seen, h[r][c]); dfs(h, r - 1, c, seen, h[r][c]);\n    dfs(h, r, c + 1, seen, h[r][c]); dfs(h, r, c - 1, seen, h[r][c]);\n}',
      },
      {
        question: 'Surrounded Regions (LC 130) — flip "O" regions fully surrounded by "X"; border-touching regions survive.',
        answer:
          'Reverse thinking again: any O connected to the BORDER is safe. DFS/BFS from every border O, marking them "S" (safe). Afterward: every remaining O is capturable → flip to X; every S back to O. O(m*n). Directly finding surrounded regions is fiddly; finding safe ones is a simple border flood.',
        answerHi:
          'Wapas reverse thinking: BORDER se judi koi bhi O safe hai. Har border O se DFS/BFS chala ke unhe "S" mark karo. Baad mein: bacha hua O → X karo, saare S → O wapas. Surrounded dhundna mushkil hai, SAFE dhundna simple border flood hai.',
        explanation:
          'Pattern: solve the complement — capture is hard to detect directly, safety is easy (reachable from border). Same "invert the question" family as Pacific Atlantic. In-place marking with a sentinel char avoids extra visited memory.',
        explanationHi:
          'Pattern: complement solve karo — capture direct detect karna mushkil, safety easy. Pacific Atlantic isi family ka hai.',
        diagram:
          'X X X X        border Os marked S:\nX O O X        X X X X\nX O X X   →    X S S X\nX X X X        X X X X\n               then S→O, O→X (none left)',
        memoryHook: 'Anything escaping to the border survives; everyone else drowns.',
        hint: 'Which O cells are guaranteed NOT to be captured?',
        tags: 'dsa, graphs, dfs',
        difficulty: 'MEDIUM',
        codeExample:
          'public void solve(char[][] board) {\n    int m = board.length, n = board[0].length;\n    for (int r = 0; r < m; r++) {\n        dfs(board, r, 0); dfs(board, r, n - 1);\n    }\n    for (int c = 0; c < n; c++) {\n        dfs(board, 0, c); dfs(board, m - 1, c);\n    }\n    for (int r = 0; r < m; r++)\n        for (int c = 0; c < n; c++) {\n            if (board[r][c] == \'O\') board[r][c] = \'X\'; // captured\n            if (board[r][c] == \'S\') board[r][c] = \'O\'; // restore safe\n        }\n}\n\nprivate void dfs(char[][] b, int r, int c) {\n    if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != \'O\') return;\n    b[r][c] = \'S\';\n    dfs(b, r + 1, c); dfs(b, r - 1, c); dfs(b, r, c + 1); dfs(b, r, c - 1);\n}',
      },
      {
        question: 'Course Schedule (LC 207) — can you finish all courses given prerequisites (detect a cycle in a directed graph)?',
        answer:
          'Cycle detection via topological sort (Kahn\'s algorithm): compute in-degrees, repeatedly remove courses with in-degree 0 (queue), decrementing neighbors. If processed count == n → no cycle → true. DFS coloring (white/gray/black, gray = back edge = cycle) also works. O(V+E).',
        answerHi:
          'Cycle detection = topological sort (Kahn): in-degree nikalo, in-degree 0 wale courses queue se hataate jao, neighbors ka in-degree ghatao. Processed count == n → cycle nahi → true. DFS coloring (3 colors) se bhi hota hai. O(V+E).',
        explanation:
          'Pattern: prerequisites = directed graph; schedule exists ⟺ DAG (no cycle). Kahn\'s BFS is the cleanest to code. Interview follow-up chain: 207 (cycle?) → 210 (return the order) → alien dictionary. DFS three-color detection is worth knowing for undirected-vs-directed cycle talk.',
        explanationHi:
          'Pattern: prerequisites = directed graph; schedule possible ⟺ koi cycle nahi. Kahn ka BFS cleanest hai. Follow-up chain: 207 → 210 → Alien Dictionary.',
        diagram:
          'prereqs: 0→1, 1→2, 3→2   (a→b: b needs a)\n\nin-degree: 0:0  1:1  2:2  3:0\nqueue: [0,3] → process 0 (dec 1) → [3,1]\n         → process 3 (dec 2) → [1,2]\n         → process 1, 2 → count 4 == n ✓ TRUE\n\nif instead 2→0 existed: 0,1,2 form a cycle → count < n → FALSE',
        memoryHook: 'Keep graduating the courses with no remaining prerequisites; if some never graduate, a cycle blocks them.',
        hint: 'Which courses can always be taken first, and what happens to their dependents?',
        tags: 'dsa, graphs, topological-sort, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean canFinish(int numCourses, int[][] prerequisites) {\n    List<List<Integer>> adj = new ArrayList<>();\n    for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());\n    int[] indegree = new int[numCourses];\n    for (int[] p : prerequisites) {\n        adj.get(p[1]).add(p[0]); // b → a (a needs b)\n        indegree[p[0]]++;\n    }\n\n    Queue<Integer> queue = new LinkedList<>();\n    for (int i = 0; i < numCourses; i++)\n        if (indegree[i] == 0) queue.offer(i);\n\n    int done = 0;\n    while (!queue.isEmpty()) {\n        int cur = queue.poll();\n        done++;\n        for (int next : adj.get(cur))\n            if (--indegree[next] == 0) queue.offer(next);\n    }\n    return done == numCourses;\n}',
      },
      {
        question: 'Course Schedule II (LC 210) — return a valid course ordering (or empty array if impossible).',
        answer:
          'Same Kahn\'s algorithm, but RECORD the processing order — that IS the topological order. If processed count < n, return empty array (cycle). O(V+E). The order among simultaneous zero-in-degree nodes is flexible (any valid topological order is accepted).',
        answerHi:
          'Wahi Kahn algorithm, bas processing ORDER record karo — wahi topological order hai. Processed count < n → cycle → khaali array return. Ek waqt mein multiple zero-in-degree ho sakte hain — koi bhi valid order accept hota hai.',
        explanation:
          'Pattern: topological sort OUTPUT — the order courses leave the queue. Post-order DFS with reversal produces another valid order (push on finish time, reverse at the end). Knowing both is a plus.',
        explanationHi:
          'Pattern: queue se nikalne ka order hi answer hai. DFS post-order + reverse se bhi valid order banta hai — dono jaanna plus point.',
        diagram:
          'prereqs: 1→0 (0 before 1? map: to take 1 you need 0)\n\nadjacency 0→1; indegree: 0:0 1:1\nqueue [0] → order [0] → dec 1 → queue [1] → order [0,1]\n\nvalid order: [0, 1]',
        memoryHook: 'The graduation sequence is the answer.',
        hint: 'In Kahn\'s algorithm, what does the order of removal from the queue represent?',
        tags: 'dsa, graphs, topological-sort',
        difficulty: 'MEDIUM',
        codeExample:
          'public int[] findOrder(int numCourses, int[][] prerequisites) {\n    List<List<Integer>> adj = new ArrayList<>();\n    for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());\n    int[] indegree = new int[numCourses];\n    for (int[] p : prerequisites) {\n        adj.get(p[1]).add(p[0]);\n        indegree[p[0]]++;\n    }\n    Queue<Integer> queue = new LinkedList<>();\n    for (int i = 0; i < numCourses; i++)\n        if (indegree[i] == 0) queue.offer(i);\n\n    int[] order = new int[numCourses];\n    int idx = 0;\n    while (!queue.isEmpty()) {\n        int cur = queue.poll();\n        order[idx++] = cur;\n        for (int next : adj.get(cur))\n            if (--indegree[next] == 0) queue.offer(next);\n    }\n    return idx == numCourses ? order : new int[0]; // cycle → empty\n}',
      },
      {
        question: 'Redundant Connection (LC 684) — an undirected tree with one extra edge; return the edge that closes a cycle (last such in input).',
        answer:
          'Union-Find: process edges in order; if the two endpoints ALREADY share a root, this edge creates the cycle — return it. Otherwise union them. O(E α(n)). Path compression + union by rank/size keeps it near O(1) per operation.',
        answerHi:
          'Union-Find: edges input order mein process karo; agar dono endpoints ka ROOT PEHLE SE same hai — yeh edge cycle banati hai, return kar do. Warna union karo. Path compression + union by rank se operations near O(1).',
        explanation:
          'Pattern: union-find for incremental connectivity — perfect when edges arrive one by one and you must detect the moment a component closes. "Already connected? Then this edge is redundant" is the entire problem. Alternative: DFS per edge is O(E*(V+E)) — mention and reject it.',
        explanationHi:
          'Pattern: union-find = incremental connectivity. "Pehle se connected? Matlab edge redundant" — bas yehi problem hai. DFS wala approach O(E*(V+E)) hota — reject karo.',
        diagram:
          'edges: 1-2, 1-3, 2-3\n\n1-2: union {1,2}\n1-3: union {1,2,3}\n2-3: find(2)==find(3) → CYCLE → return [2,3]',
        memoryHook: 'If both ends already live in the same village, the new road is pointless.',
        hint: 'An edge is redundant exactly when its endpoints are already connected — which structure answers "already connected" instantly?',
        tags: 'dsa, graphs, union-find, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int[] findRedundantConnection(int[][] edges) {\n    int[] parent = new int[edges.length + 1];\n    for (int i = 0; i < parent.length; i++) parent[i] = i;\n\n    for (int[] e : edges) {\n        if (find(parent, e[0]) == find(parent, e[1])) return e; // cycle!\n        parent[find(parent, e[0])] = find(parent, e[1]);         // union\n    }\n    return new int[0];\n}\n\nprivate int find(int[] parent, int x) {\n    while (parent[x] != x) {\n        parent[x] = parent[parent[x]]; // path compression (halving)\n        x = parent[x];\n    }\n    return x;\n}',
      },
      {
        question: 'Number of Connected Components (LC 323) — count components in an undirected graph with n nodes and given edges.',
        answer:
          'Union-Find: start with n components; every successful union (different roots) decrements the count. Answer = remaining components. O(E α(n)). Alternative: DFS/BFS over all nodes, counting unvisited launches. Union-find is simpler to code once you know the pattern.',
        answerHi:
          'Union-Find: shuru mein n components; har successful union (alag roots) pe count ek ghata do. Jo bacha wahi answer. Alternative: har node pe DFS/BFS — jitni baar naya launch, utne components.',
        explanation:
          'Pattern: union-find as a component COUNTER — the count changes only on real merges. This is the mental model for dynamic connectivity (friend circles, network merge). DFS works only when you can iterate all nodes upfront; union-find works streaming.',
        explanationHi:
          'Pattern: union-find component counter — count sirf real merge pe badalta hai. Streaming edges mein union-find hi chalta hai, DFS nahi.',
        diagram:
          'n=5, edges: 0-1, 2-3\n\ncomponents start: 5\nunion(0,1): 5→4\nunion(2,3): 4→3\nunion? none — node 4 alone\n\nanswer 3: {0,1} {2,3} {4}',
        memoryHook: 'Every true merge shrinks the world by one.',
        hint: 'How does the component count change when a union actually merges two different groups?',
        tags: 'dsa, graphs, union-find',
        difficulty: 'MEDIUM',
        codeExample:
          'public int countComponents(int n, int[][] edges) {\n    int[] parent = new int[n];\n    for (int i = 0; i < n; i++) parent[i] = i;\n\n    int components = n;\n    for (int[] e : edges) {\n        int ra = find(parent, e[0]), rb = find(parent, e[1]);\n        if (ra != rb) {\n            parent[ra] = rb;\n            components--;\n        }\n    }\n    return components;\n}\n\nprivate int find(int[] parent, int x) {\n    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }\n    return x;\n}',
      },
      {
        question: 'Graph Valid Tree (LC 261) — do n nodes and the given edges form exactly one tree (connected + acyclic)?',
        answer:
          'Tree ⟺ exactly n-1 edges AND fully connected (with n-1 edges, connectivity implies acyclicity — a cycle would steal an edge). So: if edges.length != n-1 → false; else union-find all edges and check all nodes share one root (or count components == 1). O(E α(n)).',
        answerHi:
          'Tree ⟺ exactly n-1 edges AUR fully connected (n-1 edges ke saath connected = automatically acyclic — cycle hone pe ek edge zyada lagti). To: edges != n-1 → false; warna union-find karke check karo sab ka ek hi root hai.',
        explanation:
          'Pattern: the counting insight — for n nodes, n-1 edges + connected ⟺ tree. This avoids checking acyclicity separately (a connected graph with n-1 edges cannot have a cycle; a cycle needs ≥ n edges when connected). The mathematical shortcut is what interviewers reward.',
        explanationHi:
          'Pattern: counting insight — n-1 edges + connected = tree. Alag se cycle check ki zaroorat nahi padti. Yeh math shortcut interviewer ko pasand aata hai.',
        diagram:
          'n=5, edges=[[0,1],[0,2],[0,3],[1,4]] → 4 edges = n-1 ✓\n\nunion all → one root → connected ✓ → TREE\n\nn=5, edges=[[0,1],[1,2],[2,3],[1,3],[1,4]] → 5 edges ≠ 4 → NOT tree',
        memoryHook: 'A tree of n nodes has EXACTLY n-1 edges — count before you traverse.',
        hint: 'Can a connected graph with n nodes and n-1 edges contain a cycle?',
        tags: 'dsa, graphs, union-find',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean validTree(int n, int[][] edges) {\n    if (edges.length != n - 1) return false; // count shortcut\n\n    int[] parent = new int[n];\n    for (int i = 0; i < n; i++) parent[i] = i;\n\n    for (int[] e : edges) {\n        int ra = find(parent, e[0]), rb = find(parent, e[1]);\n        if (ra == rb) return false;      // cycle\n        parent[ra] = rb;\n    }\n    return true; // n-1 edges + no cycle ⟹ connected tree\n}\n\nprivate int find(int[] parent, int x) {\n    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }\n    return x;\n}',
      },
      {
        question: 'Islands and Treasure / Walls and Gates (LC 286) — fill each empty cell with the distance to its nearest gate; walls = -1, gates = 0.',
        answer:
          'Multi-source BFS from ALL gates simultaneously: enqueue every gate, BFS outward through empty rooms, setting dist = current + 1 on first visit (visited check via dist array or mutating the grid with distances). First arrival = shortest distance, so later arrivals can be skipped. O(m*n).',
        answerHi:
          'Multi-source BFS SAARE gates se ek saath: har gate queue mein daalo, khaali rooms mein bahar BFS karo, pehli visit pe dist = current + 1. Pehli aamad = shortest distance, baad ki visits skip. O(m*n).',
        explanation:
          'Pattern: multi-source BFS — same skeleton as Rotting Oranges. The "first visit wins" property of BFS layers replaces any need for min() comparisons. If you solved Rotting Oranges, this is the same code with different constants — noticing that reuse is the interview skill.',
        explanationHi:
          'Pattern: multi-source BFS — Rotting Oranges ka hi twin. BFS layers ka "first visit wins" property min() comparison ki zaroorat khatam karta hai.',
        diagram:
          'INF  -1   0  INF          3  -1   0   1\nINF INF INF  -1    →      2   2   1  -1\nINF  -1 INF  -1          1  -1   2  -1\n  0  -1 INF INF          0  -1   3   4\n\nboth gates start in the queue at distance 0',
        memoryHook: 'Flood from every gate at once — the first wave to reach a room sets its price.',
        hint: 'If distances must come from the NEAREST gate, from where should the BFS waves originate?',
        tags: 'dsa, graphs, bfs',
        difficulty: 'MEDIUM',
        codeExample:
          'public void islandsAndTreasure(int[][] rooms) {\n    int m = rooms.length, n = rooms[0].length;\n    Deque<int[]> queue = new ArrayDeque<>();\n    for (int r = 0; r < m; r++)\n        for (int c = 0; c < n; c++)\n            if (rooms[r][c] == 0) queue.offer(new int[]{r, c}); // gates\n\n    int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};\n    while (!queue.isEmpty()) {\n        int[] cur = queue.poll();\n        for (int[] d : dirs) {\n            int nr = cur[0] + d[0], nc = cur[1] + d[1];\n            if (nr < 0 || nc < 0 || nr >= m || nc >= n) continue;\n            if (rooms[nr][nc] != Integer.MAX_VALUE) continue; // visited/wall/gate\n            rooms[nr][nc] = rooms[cur[0]][cur[1]] + 1;\n            queue.offer(new int[]{nr, nc});\n        }\n    }\n}',
      },
      {
        question: 'Word Ladder (LC 127) — shortest transformation sequence from beginWord to endWord, one letter changed per step, every intermediate word must be in the list.',
        answer:
          'BFS on an IMPLICIT graph: nodes = words, edges = one-letter difference. Precompute generic patterns: for "hot" → "*ot", "h*t", "ho*" mapped to real words (the wildcard trick avoids comparing every pair — O(n*L²) build vs O(n²*L) naive). BFS from beginWord, neighbors via patterns; track level = ladder length. O(n*L²).',
        answerHi:
          'BFS ek IMPLICIT graph pe: nodes = words, edges = one-letter difference. Wildcard trick se pattern map banao: "hot" → "*ot", "h*t", "ho*" → real words ki list. Ab beginWord se BFS — neighbors pattern map se O(L) mein mil jaate hain, har pair compare karne ki zaroorat nahi. Level = ladder length.',
        explanation:
          'Pattern: implicit graph BFS — the graph is never built fully; neighbors are GENERATED on demand (wildcard patterns). Shortest transformation = BFS (unweighted edges). This wildcard-bucket trick is reusable for any edit-distance-1 neighborhood problem.',
        explanationHi:
          'Pattern: implicit graph — poora graph kabhi nahi banta, neighbors on-demand generate hote hain (wildcard buckets). Shortest path unweighted = BFS. Edit-distance-1 wale har problem mein yeh trick chalegi.',
        diagram:
          'begin="hit", end="cog", list=[hot,dot,dog,lot,log,cog]\n\npatterns: *ot → [hot,dot,lot]\n          h*t → [hot]      d*g → [dog] ...\n\nBFS:  hit (1)\n       └ hot (2)\n         └ dot, lot (3)\n           └ dog, log (4)\n             └ cog (5) → answer 5',
        memoryHook: 'Words are cities; wildcards are the flight map; BFS finds the shortest hop count.',
        hint: 'How can you find all one-letter-away words without comparing every pair?',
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
        question: 'Reconstruct Itinerary (LC 332) — use every ticket exactly once starting at JFK (Eulerian path, lexicographically smallest).',
        answer:
          'Hierholzer\'s algorithm: adjacency lists as MIN-heaps (lexicographic order). Greedy DFS consuming the smallest unused edge; when a node has no outgoing edges left, PUSH it onto a stack (post-order). The itinerary = reversed stack. O(E log E). Post-order collection handles dead-ends — you visit them last in the final path.',
        answerHi:
          'Hierholzer algorithm: adjacency lists ko MIN-heap banao (lexicographic smallest pehle). Greedy DFS — sabse chhota unused edge use karo; jab node ke koi outgoing edge na bache, usko STACK mein push karo (post-order). Answer = reversed stack. Dead-ends apne aap end mein aa jaate hain.',
        explanation:
          'Pattern: Eulerian path via Hierholzer — use every EDGE once (vs Hamiltonian: every vertex once). The post-order stack reversal is the magic: greedy choices may strand you at a dead-end, but post-order appends dead-ends to the END of the route. Interviewers accept the heap-based greedy with explanation.',
        explanationHi:
          'Pattern: Eulerian path (har EDGE ek baar). Post-order stack reversal hi jadoo hai — greedy dead-end pe chhod sakta hai, par post-order use route ke END mein rakh deta hai.',
        diagram:
          'tickets: JFK→A, A→JFK, JFK→B, B→JFK\n\nadjacency (min-heap):\nJFK: [A, B]   A: [JFK]   B: [JFK]\n\nDFS JFK → A → JFK → B → JFK(no edges) push JFK\nstack pops reversed: JFK A JFK B JFK',
        memoryHook: 'Burn the smallest ticket first; when stuck, drop the airport onto the answer stack.',
        hint: 'If you get stranded at a dead-end, should it appear early or late in the final itinerary?',
        tags: 'dsa, graphs, euler-path',
        difficulty: 'HARD',
        codeExample:
          'public List<String> findItinerary(List<List<String>> tickets) {\n    Map<String, PriorityQueue<String>> adj = new HashMap<>();\n    for (List<String> t : tickets)\n        adj.computeIfAbsent(t.get(0), k -> new PriorityQueue<>()).offer(t.get(1));\n\n    LinkedList<String> route = new LinkedList<>();\n    dfs("JFK", adj, route);\n    return route;\n}\n\nprivate void dfs(String airport, Map<String, PriorityQueue<String>> adj, LinkedList<String> route) {\n    PriorityQueue<String> dests = adj.get(airport);\n    while (dests != null && !dests.isEmpty())\n        dfs(dests.poll(), adj, route);      // consume smallest ticket\n    route.addFirst(airport);                 // post-order → prepend = reversed stack\n}',
      },
      {
        question: 'Min Cost to Connect All Points (LC 1584) — connect all 2D points with minimum total Manhattan distance (MST).',
        answer:
          'Prim\'s algorithm: start at point 0, maintain a min-heap of edge costs to the growing tree; repeatedly pop the cheapest edge to an unvisited point, add it, push edges from the new point. Answer = total of added edge weights. O(n² log n). The graph is complete, so adjacency is computed on the fly.',
        answerHi:
          'Prim ka algorithm: point 0 se shuru, growing tree ke saare edges ka min-heap rakho; sabse sasta unvisited wala edge pop karo, point add karo, naye point ke edges push karo. Total added weight = answer. O(n² log n). Graph complete hai to distances on-the-fly compute karo.',
        explanation:
          'Pattern: Minimum Spanning Tree — connect everything at minimum total cost. Prim = grow one tree (heap); Kruskal = sort all edges + union-find (O(E log E) — here E = n², worse). For complete graphs Prim wins. Interview talking point: why Kruskal is bad here (n² edges to sort).',
        explanationHi:
          'Pattern: MST — sabko minimum cost mein jodo. Prim ek tree grow karta hai (heap); Kruskal sab edges sort karta hai (complete graph mein n² edges — yahan bura hai).',
        diagram:
          'points: (0,0) (2,2) (3,10) (5,2) (7,0)\n\nPrim from (0,0):\n  heap: [(8,(2,2)), (13,(5,2)), ...]\n  pick (2,2) cost 8 → push its edges: (3,10)=9, (5,2)=3 ...\n  pick (5,2) cost 3 → ... pick (7,0)=2, (3,10)=9\ntotal = 8+3+2+9 = 20? (verify with heap order — smallest first each time)',
        memoryHook: 'Grow one tree, always absorbing the nearest new vertex.',
        hint: 'Which MST algorithm avoids ever sorting all n² pairwise edges?',
        tags: 'dsa, graphs, mst, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int minCostConnectPoints(int[][] points) {\n    int n = points.length, total = 0;\n    boolean[] inTree = new boolean[n];\n    PriorityQueue<int[]> heap =            // {cost, pointIndex}\n        new PriorityQueue<>((a, b) -> a[0] - b[0]);\n    heap.offer(new int[]{0, 0});\n\n    int used = 0;\n    while (used < n) {\n        int[] top = heap.poll();\n        if (inTree[top[1]]) continue;\n        inTree[top[1]] = true;\n        total += top[0];\n        used++;\n        for (int j = 0; j < n; j++) {\n            if (inTree[j]) continue;\n            int d = Math.abs(points[top[1]][0] - points[j][0])\n                  + Math.abs(points[top[1]][1] - points[j][1]);\n            heap.offer(new int[]{d, j});\n        }\n    }\n    return total;\n}',
      },
      {
        question: 'Network Delay Time (LC 743) — signal travels from node k along directed weighted edges; time for ALL nodes to receive it (or -1).',
        answer:
          'Dijkstra: min-heap of (time, node) starting from (0, k); pop the earliest unvisited node, relax all edges. When all n nodes are confirmed, answer = max of confirmed times; if some node never confirmed → -1. O(E log V). Dijkstra works because weights are non-negative — the popped node is FINAL (greedy correctness proof worth knowing).',
        answerHi:
          'Dijkstra: (time, node) ka min-heap, (0, k) se shuru; sabse pehle unvisited node pop karo, uske edges relax karo (better time mila to update+push). Jab node POP hota hai uska time FINAL hota hai. Saare n nodes confirm → answer = max confirmed time; koi nahi mila → -1.',
        explanation:
          'Pattern: single-source shortest path, non-negative weights → Dijkstra (greedy + heap). The "popped = finalized" invariant fails with negative edges → Bellman-Ford needed. Interview classic: why Dijkstra breaks on negatives (a later, cheaper path could still appear).',
        explanationHi:
          'Pattern: single-source shortest path, non-negative weights → Dijkstra. "Pop hua = final" invariant negative edges pe toot jaata hai — tab Bellman-Ford. Yeh "kyun negative pe fail hota hai" classic question hai.',
        diagram:
          'times = [[2,1,1],[2,3,1],[3,4,1]], n=4, k=2\n\n  2 ─1→ 1\n  │\n  1→ 3 ─1→ 4\n\nDijkstra: pop(0,2) → push(1,1),(1,3)\n         pop(1,1) ✓ final\n         pop(1,3) → push(2,4)\n         pop(2,4) ✓\nmax time = 2',
        memoryHook: 'Always trust the nearest unconfirmed node — with no negative edges, no shortcut can ever beat it later.',
        hint: 'At the moment you pop the smallest-time node from the heap, why can no shorter path to it still exist?',
        tags: 'dsa, graphs, dijkstra, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int networkDelayTime(int[][] times, int n, int k) {\n    List<List<int[]>> adj = new ArrayList<>();\n    for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());\n    for (int[] t : times) adj.get(t[0]).add(new int[]{t[1], t[2]});\n\n    int[] dist = new int[n + 1];\n    Arrays.fill(dist, Integer.MAX_VALUE);\n    dist[k] = 0;\n\n    PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> a[0] - b[0]);\n    heap.offer(new int[]{0, k});\n\n    int confirmed = 0, answer = 0;\n    boolean[] done = new boolean[n + 1];\n    while (!heap.isEmpty() && confirmed < n) {\n        int[] top = heap.poll();\n        int d = top[0], u = top[1];\n        if (done[u]) continue;\n        done[u] = true;\n        confirmed++;\n        answer = d;\n        for (int[] e : adj.get(u))\n            if (!done[e[0]] && d + e[1] < dist[e[0]]) {\n                dist[e[0]] = d + e[1];\n                heap.offer(new int[]{dist[e[0]], e[0]]);\n            }\n    }\n    return confirmed == n ? answer : -1;\n}',
      },
      {
        question: 'Swim in Rising Water (LC 778) — grid elevations; at time t you can swim to cells with elevation ≤ t; minimum time to reach (n-1,n-1) from (0,0).',
        answer:
          'Modified Dijkstra where path cost = MAX elevation along the path (not sum). Heap of (maxElevation, r, c): pop the cell with smallest bottleneck, relax neighbors with newBottleneck = max(bottleneck, elevation). Answer = bottleneck at the destination. O(n² log n). Binary search on time + BFS also works (O(n² log(maxH))).',
        answerHi:
          'Modified Dijkstra jahan path cost = MAX elevation (sum nahi). Heap mein (maxElevation, r, c): sabse chhota bottleneck wala cell pop karo, neighbors relax karo nayaBottleneck = max(bottleneck, elevation). Destination ka bottleneck = answer. Binary search + BFS se bhi hota hai.',
        explanation:
          'Pattern: Dijkstra generalizes beyond sums — any "minimize the worst edge along the path" (bottleneck shortest path) works with the same heap skeleton, replacing + with max. Related: Path With Minimum Effort (identical template). Recognizing "Dijkstra but with max" is the whole challenge.',
        explanationHi:
          'Pattern: Dijkstra sirf sum ke liye nahi — "path ka worst edge minimize karo" (bottleneck) wale har problem mein same skeleton, bas + ki jagah max. Path With Minimum Effort same template hai.',
        diagram:
          'grid: 0 1 2\n      3 8 3\n      2 9 4? example:\n\npath 0,0→0,1→0,2→1,2→2,2\nelevations 0,1,2,3,4 → bottleneck 4\nother path 0,0→1,0→2,0→2,1→2,2 → 3,2,2,9 → bottleneck 9\n\nDijkstra pops smallest bottleneck → answer 4 (wait for elevation)',
        memoryHook: 'Shortest path where "length" = deepest water you must cross — max instead of plus.',
        hint: 'What is the cost of a path — the sum of elevations, or the deepest point you must wait for?',
        tags: 'dsa, graphs, dijkstra',
        difficulty: 'HARD',
        codeExample:
          'public int swimInWater(int[][] grid) {\n    int n = grid.length;\n    boolean[][] visited = new boolean[n][n];\n    PriorityQueue<int[]> heap =                     // {elevation, r, c}\n        new PriorityQueue<>((a, b) -> a[0] - b[0]);\n    heap.offer(new int[]{grid[0][0], 0, 0});\n\n    int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};\n    while (!heap.isEmpty()) {\n        int[] cur = heap.poll();\n        int t = cur[0], r = cur[1], c = cur[2];\n        if (r == n - 1 && c == n - 1) return t;\n        if (visited[r][c]) continue;\n        visited[r][c] = true;\n        for (int[] d : dirs) {\n            int nr = r + d[0], nc = c + d[1];\n            if (nr < 0 || nc < 0 || nr >= n || nc >= n || visited[nr][nc]) continue;\n            heap.offer(new int[]{Math.max(t, grid[nr][nc]), nr, nc});\n        }\n    }\n    return -1;\n}',
      },
      {
        question: 'Alien Dictionary (LC 269) — given words sorted by an alien alphabet, derive a valid character order (topological sort of characters).',
        answer:
          'Build a directed graph from ADJACENT WORD PAIRS only: find the first differing character pair (c1, c2) → edge c1→c2 (c1 precedes c2). Later words give no info after a difference. Two invalid cases: prefix violation ("abc" before "ab") and cycles. Then Kahn\'s or DFS topological sort on ≤26 nodes. O(total chars).',
        answerHi:
          'Graph SIRF adjacent word pairs se banao: pehla differing character pair (c1, c2) → edge c1→c2. Uske baad ke characters koi info nahi dete. Do invalid cases: prefix violation ("abc" pehle "ab" se — impossible) aur cycle. Phir topological sort (26 se kam nodes).',
        explanation:
          'Pattern: extract ordering constraints from data — only adjacent pairs carry NEW information (transitivity handles the rest). Classic traps: (1) comparing non-adjacent words, (2) missing the prefix-violation edge case, (3) multiple valid orders — return any.',
        explanationHi:
          'Pattern: data se constraints nikalna — sirf adjacent pairs nayi info dete hain. Teeno traps yaad rakho: non-adjacent compare, prefix violation, multiple valid orders.',
        diagram:
          'words = ["wrt","wrf","er","ett","rftt"]\n\nwrt vs wrf → t→f\nwrf vs er  → w→e\ner  vs ett → r→t\n\ngraph: w→e→r→t→f   → order "wertf"',
        memoryHook: 'Only neighboring words disagree productively; the first differing letters are your edges.',
        hint: 'Comparing word 1 and word 5 directly is wasted effort — why are adjacent pairs enough?',
        tags: 'dsa, graphs, topological-sort, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'public String alienOrder(String[] words) {\n    Map<Character, Set<Character>> adj = new HashMap<>();\n    Map<Character, Integer> indegree = new HashMap<>();\n    for (String w : words)\n        for (char c : w.toCharArray()) {\n            adj.putIfAbsent(c, new HashSet<>());\n            indegree.putIfAbsent(c, 0);\n        }\n\n    for (int i = 0; i + 1 < words.length; i++) {\n        String a = words[i], b = words[i + 1];\n        int len = Math.min(a.length(), b.length());\n        if (a.length() > b.length() && a.startsWith(b)) return ""; // prefix violation\n        for (int j = 0; j < len; j++) {\n            char ca = a.charAt(j), cb = b.charAt(j);\n            if (ca != cb) {\n                if (adj.get(ca).add(cb)) indegree.merge(cb, 1, Integer::sum);\n                break; // only first difference matters\n            }\n        }\n    }\n\n    Queue<Character> queue = new LinkedList<>();\n    for (var e : indegree.entrySet())\n        if (e.getValue() == 0) queue.offer(e.getKey());\n\n    StringBuilder sb = new StringBuilder();\n    while (!queue.isEmpty()) {\n        char c = queue.poll();\n        sb.append(c);\n        for (char next : adj.get(c))\n            if (indegree.merge(next, -1, Integer::sum) == 0) queue.offer(next);\n    }\n    return sb.length() == indegree.size() ? sb.toString() : ""; // cycle check\n}',
      },
      {
        question: 'Cheapest Flights Within K Stops (LC 787) — cheapest path from src to dst using at most k stops; negative... no wait, non-negative weights but a HARD EDGE COUNT constraint.',
        answer:
          'Bellman-Ford with k+1 relaxation ROUNDS: each round extends allowed path length by one edge. dist[] copied each round (or process edges by previous-round values) so one round = exactly one more edge. If dist[dst] still infinite → -1. O(k*E). Dijkstra fails here because a more-expensive-but-shorter-hops path may be the only legal one — state must include stops.',
        answerHi:
          'Bellman-Ford with k+1 ROUNDS: har round mein allowed path ek edge lamba hota hai. Har round mein dist ka PURANA copy use karo (warna ek round mein multiple edges ho jaate hain). End mein dist[dst] infinite → -1. O(k*E). Dijkstra yahan fail hota hai kyunki mehenga-par-kam-stops wala path hi legal ho sakta hai.',
        explanation:
          'Pattern: Bellman-Ford = dynamic programming over edge count — round i = best cost using ≤ i edges. The copy-per-round detail is what interviewers test (updating in-place lets one path absorb many edges in a single round, violating the stop limit). Alternative: Dijkstra with (cost, node, stops) states.',
        explanationHi:
          'Pattern: Bellman-Ford = edge count pe DP — round i = i edges tak ka best. Har round ka COPY lena zaroori hai (in-place update se limit violation hota hai). Yeh detail hi test hota hai.',
        diagram:
          'flights: 0→1(100), 1→2(100), 0→2(500), k=1\n\nround 1 (0 edges used? 1 edge):\n  dist[1]=100, dist[2]=500\nround 2 (≤2 edges = ≤1 stop):\n  dist[2] = min(500, dist[1]+100) = 200\n\nanswer 200 (path 0→1→2, one stop)',
        memoryHook: 'Each Bellman-Ford round buys you exactly one more edge of freedom.',
        hint: 'Why must each round relax edges using ONLY the previous round\'s distances?',
        tags: 'dsa, graphs, bellman-ford, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int findCheapestPrice(int n, int[][] flights, int src, int dst, int k) {\n    int[] dist = new int[n];\n    Arrays.fill(dist, Integer.MAX_VALUE);\n    dist[src] = 0;\n\n    for (int round = 0; round <= k; round++) {   // k+1 rounds = k stops\n        int[] temp = dist.clone();                // previous round only\n        for (int[] f : flights) {\n            if (dist[f[0]] == Integer.MAX_VALUE) continue;\n            if (dist[f[0]] + f[2] < temp[f[1]])\n                temp[f[1]] = dist[f[0]] + f[2];\n        }\n        dist = temp;\n    }\n    return dist[dst] == Integer.MAX_VALUE ? -1 : dist[dst];\n}',
      },
    ],
  },
]
