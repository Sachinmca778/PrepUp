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
        question: 'Invert Binary Tree (LC 226) — mirror a binary tree (swap every left/right child).',
        answer:
          'Recursive DFS: swap the children of the current node, then recurse left and right. Base case null. O(n) time, O(h) recursion stack. Iterative version uses a queue/stack — same idea.',
        answerHi:
          'Recursive DFS: har node pe uske children SWAP karo, phir left aur right pe recurse. Base case null. O(n) time, O(h) stack. Queue ya stack se iterative bhi hota hai — same idea.',
        explanation:
          'Pattern: the "hello world" of tree recursion — visit node, do local work, recurse. The famous Homebrew author story (Google rejection) makes it a fun interview icebreaker. Every tree problem below builds on this skeleton.',
        explanationHi:
          'Pattern: tree recursion ka hello world — node pe kaam karo, recurse karo. Neeche ki har tree problem isi skeleton pe bani hai.',
        diagram:
          '     4                  4\n    / \\       invert    / \\\n   2   7     ────►     7   2\n  /|   |\\             /|   |\\\n 1 3   6 9           9 6   3 1',
        memoryHook: 'Swap my kids, then let my kids do the same.',
        hint: 'What single local operation at every node produces a full mirror?',
        tags: 'dsa, trees, dfs',
        difficulty: 'EASY',
        codeExample:
          'public TreeNode invertTree(TreeNode root) {\n    if (root == null) return null;\n    TreeNode tmp = root.left;\n    root.left = root.right;\n    root.right = tmp;\n    invertTree(root.left);\n    invertTree(root.right);\n    return root;\n}',
      },
      {
        question: 'Maximum Depth of Binary Tree (LC 104) — number of nodes on the longest root-to-leaf path.',
        answer:
          'Recursive: depth = 1 + max(depth(left), depth(right)); null → 0. O(n). BFS alternative: count levels with a queue. DFS alternative: iterative stack with (node, depth) pairs.',
        answerHi:
          'Recursive: depth = 1 + max(left ki depth, right ki depth); null pe 0. O(n). BFS se bhi hota hai — queue se levels gino. Tree recursion ka base formula hai yeh.',
        explanation:
          'Pattern: height via post-order aggregation — answers combine from children. 90% of tree problems are "compute something from left, from right, combine". Same skeleton: Diameter (use heights), Balanced (use heights + flag), Count nodes.',
        explanationHi:
          'Pattern: post-order aggregation — left se answer, right se answer, combine. 90% tree problems yehi hain: Diameter, Balanced sab isi pe.',
        diagram:
          '     3\n    / \\\n   9  20\n      / \\\n     15  7\n\ndepth(15)=1, depth(7)=1\ndepth(20)=2, depth(9)=1\ndepth(3)=1+max(1,2)=3',
        memoryHook: 'My depth = 1 + the deeper child.',
        hint: 'If you knew the depth of both subtrees, how do you combine them?',
        tags: 'dsa, trees, dfs',
        difficulty: 'EASY',
        codeExample:
          'public int maxDepth(TreeNode root) {\n    if (root == null) return 0;\n    return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));\n}',
      },
      {
        question: 'Diameter of Binary Tree (LC 543) — length of the longest path between any two nodes.',
        answer:
          'The longest path through node X = leftHeight + rightHeight. During a post-order height computation, track the best (left + right) seen globally. Return height (for parent) but update diameter as a side effect. O(n), no extra pass.',
        answerHi:
          'Kisi node X se guzarne wala sabse lamba path = leftHeight + rightHeight. Height compute karte waqt hi (post-order) global variable mein best (left + right) track karo. Parent ko height return karo, diameter side-effect mein update hota rahe.',
        explanation:
          'Pattern: "return one thing, track another" — recursion returns height while a global captures the diameter. This dual-purpose recursion is the template for all path problems (Max Path Sum LC 124 — HARD uses the same shape with max(0, gain)).',
        explanationHi:
          'Pattern: ek cheez return karo (height), doosri track karo (diameter). Yehi dual-purpose recursion Max Path Sum jaise HARD problems ka template hai.',
        diagram:
          '     1\n    / \\\n   2   3\n  / \\\n 4   5\n\npath 4→2→5 = 2 edges; also 4→2→1→3 = 3 edges\nheight(4)=1, height(5)=1 → at node 2: 1+1+1(nodes)=3 → diameter 3',
        memoryHook: 'Every node asks: if my best path bends through me, how long is it?',
        hint: 'The best path might not pass through the root — through which node MUST the best path pass?',
        tags: 'dsa, trees, dfs, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'private int diameter = 0;\n\npublic int diameterOfBinaryTree(TreeNode root) {\n    height(root);\n    return diameter;\n}\n\nprivate int height(TreeNode node) {\n    if (node == null) return 0;\n    int lh = height(node.left), rh = height(node.right);\n    diameter = Math.max(diameter, lh + rh); // path bending here\n    return 1 + Math.max(lh, rh);\n}',
      },
      {
        question: 'Balanced Binary Tree (LC 110) — is the tree height-balanced (every node: |leftH - rightH| <= 1)?',
        answer:
          'Post-order with sentinel: height() returns -1 as soon as any subtree is unbalanced (propagates up instantly). At each node check |lh - rh| > 1 → return -1. O(n) single pass — the naive version calling height() at every node is O(n^2), the classic optimization story.',
        answerHi:
          'Post-order + sentinel: height() function unbalanced milte hi -1 return kare, jo upar tak propagate ho jaata hai. Har node pe |lh - rh| > 1 check karo. O(n) single pass — naive version (har node pe height call) O(n^2) hota hai, yeh optimization story interview mein batana.',
        explanation:
          'Pattern: early-exit sentinel — a special return value (-1) that means "stop, already failed" and short-circuits the entire recursion. This same trick speeds up many tree validations (Validate BST with min/max bounds carries the same spirit).',
        explanationHi:
          'Pattern: early-exit sentinel — -1 matlab "fail, turant ruk". Yehi trick Validate BST (min/max bounds) mein bhi hai.',
        diagram:
          '        1\n       / \\\n      2   3\n     /|\n    4 5\n   /\n  6\n\nheight(6)=1, height(5)=1, height(4): |1-0|>1? h(6)=1,h(null)=0 → |1-0|=1 ok, h(4)=2\nh(2): |2-1| ok... h(1): h(2)=3, h(3)=1 → |3-1|=2 > 1 → NOT balanced',
        memoryHook: 'Height with a lie detector: -1 means "some ancestor already failed".',
        hint: 'How can one subtree\'s "unbalanced" verdict travel instantly to the root?',
        tags: 'dsa, trees, dfs',
        difficulty: 'EASY',
        codeExample:
          'public boolean isBalanced(TreeNode root) {\n    return height(root) != -1;\n}\n\nprivate int height(TreeNode node) {\n    if (node == null) return 0;\n    int lh = height(node.left);\n    if (lh == -1) return -1;\n    int rh = height(node.right);\n    if (rh == -1) return -1;\n    if (Math.abs(lh - rh) > 1) return -1;\n    return 1 + Math.max(lh, rh);\n}',
      },
      {
        question: 'Same Tree (LC 100) — are two binary trees structurally identical with equal values?',
        answer:
          'Simultaneous DFS: both null → true; one null or values differ → false; else recurse on (left, left) and (right, right). O(n). This base-case triad (both null / either null / compare) is THE pattern for all two-tree problems.',
        answerHi:
          'Saath-saath DFS: dono null → true; koi ek null ya values alag → false; warna (left,left) aur (right,right) pe recurse. O(n). Dono-null / ek-null / compare — yeh base case triad har two-tree problem ka pattern hai.',
        explanation:
          'Pattern: the base-case triad. Direct extension: Subtree of Another Tree (same check at every candidate root), Symmetric Tree (mirror: compare left with right\'s counterpart). Interviewers chain these three together.',
        explanationHi:
          'Pattern: base-case triad. Isi ka extension Subtree aur Symmetric Tree hai — teeno ek saath prepare karo.',
        diagram:
          '   p:  1          q:  1\n       / \\    vs       / \\\n      2   3          2   3\n\ncompare(p,q): 1==1 ✓\ncompare(2,2) ✓   compare(3,3) ✓   → same tree',
        memoryHook: 'Both dead = match. One dead = mismatch. Both alive = compare and descend.',
        hint: 'How many distinct situations exist for the pair (p, q) at any step?',
        tags: 'dsa, trees, dfs',
        difficulty: 'EASY',
        codeExample:
          'public boolean isSameTree(TreeNode p, TreeNode q) {\n    if (p == null && q == null) return true;\n    if (p == null || q == null) return false;\n    if (p.val != q.val) return false;\n    return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);\n}',
      },
      {
        question: 'Subtree of Another Tree (LC 572) — is subRoot an exact subtree of root?',
        answer:
          'For every node of root, run isSameTree(node, subRoot) — if any returns true, done. O(n*m) worst case. Optimization: serialize both trees with null markers and do substring search (O(n+m)) — mention it; interviewers like the insight that subtree matching = substring matching on a unique serialization.',
        answerHi:
          'Root ke har node pe isSameTree(node, subRoot) chalao — kahin bhi true mila to done. O(n*m) worst case. Optimization: dono trees ko null markers ke saath serialize karo aur substring search karo — subtree matching = substring matching, yeh insight interviewer ko pasand aata hai.',
        explanation:
          'Pattern: reduce to a solved problem (Same Tree) applied at every candidate. The serialization trick needs null markers (#) or structure is ambiguous. Java note: String.indexOf is O(n*m) worst case too — use KMP/Rabin-Karp for the real speedup.',
        explanationHi:
          'Pattern: har candidate pe solved problem lagana. Serialization mein null markers zaroori hain warna structure ambiguous ho jaata hai.',
        diagram:
          'root:    3         subRoot:   4\n        /   \\                  / \\\n       4     5                1   2\n      / \\\n     1   2\n\ntry isSame at every node → matches at node 4 → TRUE',
        memoryHook: 'Knock on every door and ask: is my subtree living here, exactly?',
        hint: 'You already know how to compare two trees — where are the candidate starting points?',
        tags: 'dsa, trees, dfs',
        difficulty: 'EASY',
        codeExample:
          'public boolean isSubtree(TreeNode root, TreeNode subRoot) {\n    if (root == null) return false;\n    if (isSameTree(root, subRoot)) return true;\n    return isSubtree(root.left, subRoot) || isSubtree(root.right, subRoot);\n}\n\nprivate boolean isSameTree(TreeNode p, TreeNode q) {\n    if (p == null && q == null) return true;\n    if (p == null || q == null || p.val != q.val) return false;\n    return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);\n}',
      },
      {
        question: 'Lowest Common Ancestor of a BST (LC 235) — find the LCA of two nodes in a BST.',
        answer:
          'Use BST ordering: if both p and q are SMALLER than current → go left; both LARGER → go right; otherwise the current node is the split point = LCA. Iterative, O(h) time, O(1) space. The first node where p and q fall on different sides (or equals one of them) is the answer.',
        answerHi:
          'BST ordering ka fayda lo: p aur q dono CURRENT se chhote hain → left jao; dono bade → right jao; warna CURRENT hi LCA hai (split point). Iterative, O(h) time, O(1) space. Pehla node jahan p aur q alag-alag taraf jaate hain — wahi answer.',
        explanation:
          'Pattern: BST ordering turns recursion into a walk-down. Compare with LC 236 (LCA of binary tree — no ordering) where you must search both subtrees and combine. Interviewers frequently ask both back-to-back to test whether you exploit the BST property.',
        explanationHi:
          'Pattern: BST property recursion ko walk bana deti hai. LC 236 (normal tree) mein dono subtrees search karne padte hain — dono compare karna seekho.',
        diagram:
          '        6\n       / \\\n      2   8\n     /|   |\\\n    0 4   7 9\n      |\n      3\n\nLCA(2, 8): 2<6 and 8>6 → split at 6 → LCA = 6\nLCA(2, 4): both ≤ 6 → left; both ≥ 2 → LCA = 2',
        memoryHook: 'Walk down until the pair splits — the fork IS the ancestor.',
        hint: 'In a BST, what does it mean when p and q are on the same side vs opposite sides of the current node?',
        tags: 'dsa, trees, bst, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {\n    TreeNode cur = root;\n    while (cur != null) {\n        if (p.val < cur.val && q.val < cur.val) cur = cur.left;\n        else if (p.val > cur.val && q.val > cur.val) cur = cur.right;\n        else return cur; // split point (or equal to one of them)\n    }\n    return null;\n}',
      },
      {
        question: 'Lowest Common Ancestor of a Binary Tree (LC 236) — LCA without the BST property (nodes exist in the tree).',
        answer:
          'DFS returns p or q if found in the subtree, null otherwise. If BOTH children return non-null, the current node is the LCA — record/return it. If exactly one is non-null, propagate it upward. Once an answer is found it wins propagation. O(n).',
        answerHi:
          'DFS subtree se p ya q mila to wahi return karo, warna null. Agar LEFT aur RIGHT dono non-null aaye — current node hi LCA hai! Agar ek non-null — usse upar propagate karo. Ek baar answer mil gaya to woh upar tak jeet-ta jaata hai.',
        explanation:
          'Pattern: "report findings upward" recursion — bottom-up aggregation of found nodes. The moment a node sees both reports, it is the fork. This generalizes to LCA of many nodes and to distance computations (dist = depth(p) + depth(q) - 2*depth(lca)).',
        explanationHi:
          'Pattern: findings upar bhejna — bottom-up aggregation. Jab node dono reports dekhe, wahi fork hai. Distance nikalna bhi isi se hota hai.',
        diagram:
          '        3\n       / \\\n      5   1\n     /|   |\\\n    6 2   0 8\n      /|\n     7 4\n\nLCA(5, 1): node 3 — left returns 5, right returns 1 → both → 3\nLCA(7, 4): subtree of 2 contains both → left of 3 returns 2 only',
        memoryHook: 'Each subtree reports which target it saw; the fork sees both reports first.',
        hint: 'What should a subtree return — and what does it mean when both of your children return something?',
        tags: 'dsa, trees, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {\n    if (root == null || root == p || root == q) return root;\n    TreeNode left = lowestCommonAncestor(root.left, p, q);\n    TreeNode right = lowestCommonAncestor(root.right, p, q);\n    if (left != null && right != null) return root; // fork\n    return (left != null) ? left : right;\n}',
      },
      {
        question: 'Binary Tree Level Order Traversal (LC 102) — BFS level by level.',
        answer:
          'Queue-based BFS with level-size snapshot: at each loop, record queue.size() (the whole current level), pop exactly that many nodes into a list, pushing their children. O(n). The size snapshot is the trick that separates levels.',
        answerHi:
          'Queue wala BFS with level-size trick: har loop pe pehle queue.size() note karo (poora current level), phir EXACTLY utne hi nodes pop karo ek list mein, unke children push karte jao. Size snapshot hi levels ko alag karta hai. O(n).',
        explanation:
          'Pattern: BFS level snapshot — THE canonical level-order template. Variations: Right Side View (take last of each level), Zigzag (reverse alternate levels), Average of Levels, Minimum Depth. One template solves a dozen problems.',
        explanationHi:
          'Pattern: BFS level snapshot — level order ka maa template. Right View, Zigzag, Average — ek template se dozen problems.',
        diagram:
          '     3\n    / \\\n   9  20      level 0: [3]\n      / \\\n     15  7\n\nqueue: [3]        size=1 → pop 3, push 9,20 → level [3]\nqueue: [9,20]     size=2 → pop both, push 15,7 → level [9,20]\nqueue: [15,7]     size=2 → level [15,7]',
        memoryHook: 'Freeze the queue size — that number IS the current level.',
        hint: 'At the moment a level starts, what does the queue contain and how do you count it?',
        tags: 'dsa, trees, bfs, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<List<Integer>> levelOrder(TreeNode root) {\n    List<List<Integer>> res = new ArrayList<>();\n    if (root == null) return res;\n    Queue<TreeNode> queue = new LinkedList<>();\n    queue.offer(root);\n    while (!queue.isEmpty()) {\n        int size = queue.size();               // freeze level size\n        List<Integer> level = new ArrayList<>();\n        for (int i = 0; i < size; i++) {\n            TreeNode n = queue.poll();\n            level.add(n.val);\n            if (n.left != null) queue.offer(n.left);\n            if (n.right != null) queue.offer(n.right);\n        }\n        res.add(level);\n    }\n    return res;\n}',
      },
      {
        question: 'Binary Tree Right Side View (LC 199) — values visible looking at the tree from the right.',
        answer:
          'Level-order BFS, take the LAST node of each level (or the first if traversing right-to-left). Alternatively DFS with depth tracking: on first visit to each depth (right child first), record the node. O(n).',
        answerHi:
          'Level-order BFS karo, har level ka LAST node utha lo. Ya DFS: depth track karo, right child pehle jao, aur har depth pe PEHLI visit record karo. O(n).',
        explanation:
          'Pattern: "first-seen-at-depth" DFS — keeps a result list indexed by depth; if depth == result.size(), this node is the first at that level. Works for left view too (swap child order).',
        explanationHi:
          'Pattern: har depth pe first-seen record karna. Left view ke liye child order palto do.',
        diagram:
          '     1        ← see 1\n    / \\\n   2   3      ← see 3\n    \\   \\\n     5   4    ← see 4\n\nright view: [1, 3, 4]',
        memoryHook: 'Rightmost of every row — the last one the queue gives you at each level.',
        hint: 'Within one BFS level, which single node survives into the answer?',
        tags: 'dsa, trees, bfs',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<Integer> rightSideView(TreeNode root) {\n    List<Integer> res = new ArrayList<>();\n    dfs(root, 0, res);\n    return res;\n}\n\nprivate void dfs(TreeNode node, int depth, List<Integer> res) {\n    if (node == null) return;\n    if (depth == res.size()) res.add(node.val);  // first at this depth\n    dfs(node.right, depth + 1, res);             // right first!\n    dfs(node.left, depth + 1, res);\n}',
      },
      {
        question: 'Count Good Nodes in Binary Tree (LC 1448) — a node is good if no ancestor has a greater value.',
        answer:
          'DFS carrying the max value along the path: node is good if node.val >= pathMax; recurse with max(pathMax, node.val). O(n). The "carry context down the recursion" pattern in its purest form.',
        answerHi:
          'DFS ke saath saath path ka MAX carry karo: node good hai agar node.val >= pathMax; recursion mein max(pathMax, node.val) aage le jao. O(n). "Recursion mein context le jaana" — iska sabse pure example.',
        explanation:
          'Pattern: pass state down (path maximum) — DFS with an argument that accumulates ancestor information. Siblings each get their OWN copy of the context (backtracking for free, since primitives are copied per call). Same pattern: path sums, Path Sum III, Validate BST bounds.',
        explanationHi:
          'Pattern: state ko recursion mein le jaana (path max). Har sibling ko apni ALAG copy milti hai — wapas aane pe khud hi backtrack ho jaata hai.',
        diagram:
          '      3\n     / \\\n    1   4     path maxes:  3 | 3\n   /   / \\                3 | 3,4 | 3,4\n  3   1   5\n\ngood: 3(≥3), 4(≥3), 3(≥1? no, ≥3? yes—wait node 3 under 1: pathMax 3, val 3 ≥ 3 ✓), 5(≥4) → 4 good',
        memoryHook: 'Carry the family record down; a node is good if it matches or beats it.',
        hint: 'What single number, passed down, captures everything about the ancestors that matters?',
        tags: 'dsa, trees, dfs',
        difficulty: 'MEDIUM',
        codeExample:
          'public int goodNodes(TreeNode root) {\n    return dfs(root, Integer.MIN_VALUE);\n}\n\nprivate int dfs(TreeNode node, int pathMax) {\n    if (node == null) return 0;\n    int good = node.val >= pathMax ? 1 : 0;\n    pathMax = Math.max(pathMax, node.val);\n    return good + dfs(node.left, pathMax) + dfs(node.right, pathMax);\n}',
      },
      {
        question: 'Validate Binary Search Tree (LC 98) — is the tree a valid BST (strict inequalities, whole-subtree bounds)?',
        answer:
          'DFS with (min, max) bounds: each node must lie strictly within (min, max); left child inherits (min, node.val), right child inherits (node.val, max). Null = valid. O(n). The trap: checking only immediate children passes invalid trees like [5,4,6,null,null,3,7].',
        answerHi:
          'DFS with (min, max) bounds: har node STRICTLY (min, max) ke beech hona chahiye; left child ko (min, node.val) milega, right ko (node.val, max). Null = valid. Trap: sirf adjacent children check karna galat hai — [5,4,6,null,null,3,7] pass ho jaata hai jabki invalid hai!',
        explanation:
          'Pattern: bounded recursion — context flows down as an interval that narrows per child. Alternative: in-order traversal must be strictly increasing (prev < current at every step). Both O(n); bounds version is easier to explain.',
        explanationHi:
          'Pattern: bounded recursion — interval har child ke saath tight hota jaata hai. Alternative: in-order traversal strictly increasing hona chahiye. Dono O(n).',
        diagram:
          'INVALID tree that fools "check children only":\n\n       5\n      / \\\n     4   6\n        / \\\n       3   7\n\n6\'s subtree: 3 < 5 but sits right of 5 → invalid\nbounds version: node 3 gets bounds (6, +∞) → 3 < 6 → FALSE ✓',
        memoryHook: 'Every node carries an invisible interval from its ancestors — and must live inside it.',
        hint: 'A right grandchild must beat not just its parent but every left-bound ancestor — how do you carry that fact down?',
        tags: 'dsa, trees, bst, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public boolean isValidBST(TreeNode root) {\n    return validate(root, null, null);\n}\n\nprivate boolean validate(TreeNode node, Integer min, Integer max) {\n    if (node == null) return true;\n    if ((min != null && node.val <= min) || (max != null && node.val >= max)) return false;\n    return validate(node.left, min, node.val) && validate(node.right, node.val, max);\n}',
      },
      {
        question: 'Kth Smallest Element in a BST (LC 230) — find the kth smallest value.',
        answer:
          'In-order traversal visits BST values in SORTED order. Recursive in-order with a counter: on each visit, decrement k; when k hits 0, record the answer and stop. Iterative version with an explicit stack gives early exit without extra flag-juggling. O(h + k).',
        answerHi:
          'BST ka in-order traversal SORTED order deta hai! Counter ke saath in-order chalao: har visit pe k ghataao, k==0 pe answer record karo aur ruk jao. Stack se iterative version clean hai — early exit asaan. O(h + k).',
        explanation:
          'Pattern: in-order = sorted order for BSTs — the property that makes BSTs "sorted arrays in tree form". Applications: kth smallest/largest (largest = reverse in-order), range queries, validation. Follow-up: what if the tree is modified often? Augment nodes with subtree sizes (order statistics tree).',
        explanationHi:
          'Pattern: BST mein in-order = sorted. Isliye BST ko "tree form ka sorted array" bolte hain. Follow-up: frequent updates ho to subtree size store karo (order statistics tree).',
        diagram:
          '     5\n    / \\\n   3   6\n  / \\\n 2   4\n\nin-order: 2, 3, 4, 5, 6\nk=2 → visits 2 (k→1), 3 (k→0) → answer 3',
        memoryHook: 'In-order walks a BST like reading a sorted list left to right.',
        hint: 'Which traversal yields BST values in ascending order?',
        tags: 'dsa, trees, bst',
        difficulty: 'MEDIUM',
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
        question: 'Implement Trie (LC 208) — prefix tree with insert, search, and startsWith.',
        answer:
          'Node = children map/array[26] + isEnd flag. insert walks/creates children per character, marks end. search walks and requires the end flag; startsPrefix walks only. All operations O(word length). Tries trade memory for prefix-awareness that a HashSet cannot provide.',
        answerHi:
          'Node = 26-size array (ya map) + isEnd flag. Insert: character by character children banaate jao, last pe isEnd=true. Search: walk karo AND end flag bhi chahiye; startsPrefix: sirf walk karna kaafi hai. Sab operations O(word length). HashSet se zyada memory, par prefix power milta hai.',
        explanation:
          'Pattern: the trie itself. When a problem says "prefix", "dictionary", or "autocomplete", think trie. Node with HashMap children is simpler; array[26] is faster for lowercase-only. Interview follow-up: space comparison vs HashSet of all prefixes.',
        explanationHi:
          'Pattern: trie khud hi concept hai. "Prefix", "dictionary", "autocomplete" sunte hi trie socho. HashMap children simple, array[26] fast.',
        diagram:
          'insert "cat", "car", "dog":\n\n        root\n       /    \\\n      c      d\n      |      |\n      a      o\n     / \\     |\n    t*  r*   g*\n\n"*" = isEnd.  search "car" ✓  search "ca" ✗ (no end)  startsWith "ca" ✓',
        memoryHook: 'Shared prefixes share paths; a word exists only if its final node raises the flag.',
        hint: 'What must a node store to distinguish "prefix of a word" from "actual word"?',
        tags: 'dsa, trie, design',
        difficulty: 'MEDIUM',
        codeExample:
          'class Trie {\n    class Node {\n        Node[] next = new Node[26];\n        boolean end;\n    }\n    private final Node root = new Node();\n\n    public void insert(String word) {\n        Node cur = root;\n        for (char c : word.toCharArray()) {\n            int i = c - \'a\';\n            if (cur.next[i] == null) cur.next[i] = new Node();\n            cur = cur.next[i];\n        }\n        cur.end = true;\n    }\n\n    public boolean search(String word) {\n        Node n = walk(word);\n        return n != null && n.end;\n    }\n\n    public boolean startsWith(String prefix) {\n        return walk(prefix) != null;\n    }\n\n    private Node walk(String s) {\n        Node cur = root;\n        for (char c : s.toCharArray()) {\n            cur = cur.next[c - \'a\'];\n            if (cur == null) return null;\n        }\n        return cur;\n    }\n}',
      },
      {
        question: 'Design Add and Search Words (LC 211) — search supports "." wildcards matching any single letter.',
        answer:
          'Trie + backtracking on wildcard: normal characters walk children; a "." branches into ALL 26 children (try each, return true if any path succeeds). Word length L → O(26^d) worst case where d = number of dots, but practical performance is near O(L).',
        answerHi:
          'Trie + wildcard pe backtracking: normal character seedha walk; "." aaye to SAARE 26 children try karo (recursive), koi ek path bhi success ho to true. Word length L, dots d → worst case O(26^d), practically fast.',
        explanation:
          'Pattern: trie DFS with branching — wildcards turn a walk into a search. This is the stepping stone to Word Search II. Interview point: articulate the worst-case blowup and why it is unavoidable with wildcards.',
        explanationHi:
          'Pattern: wildcard trie ko walk se SEARCH bana deta hai. Worst case blowup samjhana interview point hai.',
        diagram:
          'trie has: "bad", "dad", "mad"\n\nsearch "pad" → p? no child → false\nsearch ".ad" → try b, d, m → "bad" ✓ → true\nsearch "b.." → b ✓ → try any+any → "bad" ✓',
        memoryHook: 'A dot is a fork: try every door, succeed if any leads home.',
        hint: 'When you hit a ".", which nodes are now candidates for the next character?',
        tags: 'dsa, trie, backtracking',
        difficulty: 'MEDIUM',
        codeExample:
          'class WordDictionary {\n    class Node { Node[] next = new Node[26]; boolean end; }\n    private final Node root = new Node();\n\n    public void addWord(String word) {\n        Node cur = root;\n        for (char c : word.toCharArray()) {\n            if (cur.next[c - \'a\'] == null) cur.next[c - \'a\'] = new Node();\n            cur = cur.next[c - \'a\'];\n        }\n        cur.end = true;\n    }\n\n    public boolean search(String word) {\n        return dfs(word, 0, root);\n    }\n\n    private boolean dfs(String w, int i, Node node) {\n        if (i == w.length()) return node.end;\n        char c = w.charAt(i);\n        if (c == \'.\') {\n            for (Node child : node.next)\n                if (child != null && dfs(w, i + 1, child)) return true;\n            return false;\n        }\n        Node nxt = node.next[c - \'a\'];\n        return nxt != null && dfs(w, i + 1, nxt);\n    }\n}',
      },
      {
        question: 'Word Search II (LC 212) — find all dictionary words present in a 2D letter board (moves: 4 directions).',
        answer:
          'Build a trie of the words; DFS from every board cell, walking the trie as you move (node = trie.child[board char]). Mark visited cells (set to # and restore after); when a node has end=true, collect the word and UNSET the flag (avoid duplicates). Prune empty trie branches (delete leaf nodes) for major speedups. O(m*n * 4*3^(L-1)).',
        answerHi:
          'Words ka trie banao; har board cell se DFS karo aur move karte waqt TRIE mein utro (node = node.children[board char]). Visited cell ko # karke mark karo, wapas aake restore. node.end mila to word collect karo aur end flag hata do (duplicate se bachne ke liye). Empty branches delete karna bada speedup deta hai.',
        explanation:
          'Pattern: trie-guided grid DFS — the trie acts as a compass (only continue if current prefix exists in dictionary). Without the trie you would DFS every cell against every word. The delete-branch optimization is the difference between TLE and accepted.',
        explanationHi:
          'Pattern: trie-guided grid DFS — trie compass ki tarah kaam karta hai (prefix exist nahi karta to ruk jao). Branch deletion optimization ke bina TLE aata hai.',
        diagram:
          'board:  o a a n\n        e t a e\n        i h k r\n        i f l v\nwords: ["oath", "eat"]\n\ndfs from (0,0) \'o\':  o→a→t→h found "oath" ✓ (trie path dies after, pruned)\ndfs from \'e\' cells: e→a→t → "eat" needs board e,a,t adjacent — checks trie first',
        memoryHook: 'The trie whispers which next steps are worth taking; dead prefixes die instantly.',
        hint: 'How can you avoid exploring grid paths that no dictionary word begins with?',
        tags: 'dsa, trie, backtracking',
        difficulty: 'HARD',
        codeExample:
          'public List<String> findWords(char[][] board, String[] words) {\n    TrieNode root = buildTrie(words);\n    List<String> res = new ArrayList<>();\n    for (int r = 0; r < board.length; r++)\n        for (int c = 0; c < board[0].length; c++)\n            dfs(board, r, c, root, res);\n    return res;\n}\n\nprivate void dfs(char[][] b, int r, int c, TrieNode node, List<String> res) {\n    if (r < 0 || c < 0 || r >= b.length || c >= b[0].length) return;\n    char ch = b[r][c];\n    if (ch == \'#\' || node.next[ch - \'a\'] == null) return;\n    TrieNode nxt = node.next[ch - \'a\'];\n    if (nxt.word != null) { res.add(nxt.word); nxt.word = null; } // dedupe\n    b[r][c] = \'#\';\n    dfs(b, r + 1, c, nxt, res); dfs(b, r - 1, c, nxt, res);\n    dfs(b, r, c + 1, nxt, res); dfs(b, r, c - 1, nxt, res);\n    b[r][c] = ch; // restore\n}\n\nclass TrieNode {\n    TrieNode[] next = new TrieNode[26];\n    String word; // set at end\n}',
      },
    ],
  },
]
