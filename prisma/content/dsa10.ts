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
        question: 'Rotate Image (LC 48) — rotate an n×n matrix 90° clockwise in place.',
        answer:
          'Two-step trick: (1) transpose (matrix[i][j] ↔ matrix[j][i]); (2) reverse each ROW. That equals 90° clockwise. For counterclockwise: transpose then reverse each COLUMN. O(n²), in place.',
        answerHi:
          'Do-step trick: (1) TRANSPOSE karo (matrix[i][j] ↔ matrix[j][i]); (2) har ROW reverse karo. Bas — 90° clockwise! Counterclockwise chahiye to transpose ke baad columns reverse karo.',
        explanation:
          'Pattern: matrix transformations as compositions — 90° CW = transpose + row-reverse; 180° = reverse both axes. In-place means O(1) extra memory. The transpose trick is hard to invent under pressure — memorize it.',
        explanationHi:
          'Pattern: rotation = transformations ka combo. 90° CW = transpose + row reverse. Transpose trick ratta maar lo — pressure mein invent nahi hota.',
        diagram:
          '1 2 3      1 4 7      7 4 1\n4 5 6  →T  2 5 8  →R  8 5 2\n7 8 9      3 6 9      9 6 3\n\ntranspose then row-reverse',
        memoryHook: 'Flip across the diagonal, then flip each row — clockwise spin complete.',
        hint: 'Where does (i, j) land after 90° clockwise — can you reach it via two simple flips?',
        tags: 'dsa, matrix, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public void rotate(int[][] m) {\n    int n = m.length;\n    for (int i = 0; i < n; i++)\n        for (int j = i + 1; j < n; j++) {\n            int t = m[i][j]; m[i][j] = m[j][i]; m[j][i] = t;\n        }\n    for (int i = 0; i < n; i++)\n        for (int l = 0, r = n - 1; l < r; l++, r--) {\n            int t = m[i][l]; m[i][l] = m[i][r]; m[i][r] = t;\n        }\n}',
      },
      {
        question: 'Spiral Matrix (LC 54) — return matrix elements in spiral order.',
        answer:
          'Boundary squeeze: four pointers (top, bottom, left, right). Walk top row → right column → bottom row (if top < bottom) → left column (if left < right); shrink after each. Stop when boundaries cross. O(mn).',
        answerHi:
          'Boundary squeeze: chaar pointers (top, bottom, left, right). Top row → right column → bottom row (agar top < bottom) → left column (agar left < right); har pass ke baad shrink. O(mn).',
        explanation:
          'Pattern: layered traversal — the universal spiral template. The two conditional checks prevent double-counting the last remaining single row/column — THE bug source.',
        explanationHi:
          'Pattern: layered traversal. Do conditional checks hi bug source hain — last single row/column double-count hota hai unke bina.',
        diagram:
          '1 → 2 → 3\n        ↓\n4 → 5   6\n↑       ↓\n7 ← 8 ← 9\n\norder: 1 2 3 6 9 8 7 4 5',
        memoryHook: 'Shrink the box: top, right, bottom (reversed), left (reversed).',
        hint: 'What two checks avoid recounting a lone final row or column?',
        tags: 'dsa, matrix, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public List<Integer> spiralOrder(int[][] m) {\n    List<Integer> res = new ArrayList<>();\n    int top = 0, bottom = m.length - 1, left = 0, right = m[0].length - 1;\n\n    while (top <= bottom && left <= right) {\n        for (int c = left; c <= right; c++) res.add(m[top][c]);\n        top++;\n        for (int r = top; r <= bottom; r++) res.add(m[r][right]);\n        right--;\n        if (top <= bottom) {\n            for (int c = right; c >= left; c--) res.add(m[bottom][c]);\n            bottom--;\n        }\n        if (left <= right) {\n            for (int r = bottom; r >= top; r--) res.add(m[r][left]);\n            left++;\n        }\n    }\n    return res;\n}',
      },
      {
        question: 'Set Matrix Zeroes (LC 73) — zero the full row and column of every 0 cell, in place.',
        answer:
          'Use the FIRST ROW/COLUMN as marker storage: for each 0 at (r,c) with r,c > 0, set m[0][c]=0 and m[r][0]=0. Two booleans track whether row 0 / col 0 originally contain 0. Second pass zeroes from markers; booleans handle row/col 0 last. O(mn), O(1) space.',
        answerHi:
          'PEHLI row/column ko marker storage bana lo: (r,c) pe 0 mile (r,c>0) to m[0][c]=0 aur m[r][0]=0. Do booleans se row 0/col 0 ka original status. Doosre pass mein markers se zeroes bharo.',
        explanation:
          'Pattern: in-place markers — reuse the matrix itself as the to-do list. Row 0/col 0 are both markers AND targets, hence the two booleans. O(m+n) marker arrays are the intermediate answer to mention first.',
        explanationHi:
          'Pattern: in-place markers — matrix hi to-do list ban jaati hai. Row 0/col 0 dono marker aur target hain — isliye booleans.',
        diagram:
          '1 1 1        markers:\n1 0 1        [0 1 0]\n1 1 1        [0 . .]\n              [1 . .]\n\nsecond pass: zero every marked row/col',
        memoryHook: 'The first row and column become the zeroing to-do list.',
        hint: 'Where can you store "this row/col must be zeroed" without extra space?',
        tags: 'dsa, matrix, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public void setZeroes(int[][] m) {\n    int rows = m.length, cols = m[0].length;\n    boolean row0 = false, col0 = false;\n    for (int c = 0; c < cols; c++) if (m[0][c] == 0) row0 = true;\n    for (int r = 0; r < rows; r++) if (m[r][0] == 0) col0 = true;\n\n    for (int r = 1; r < rows; r++)\n        for (int c = 1; c < cols; c++)\n            if (m[r][c] == 0) {\n                m[0][c] = 0;\n                m[r][0] = 0;\n            }\n\n    for (int r = 1; r < rows; r++)\n        for (int c = 1; c < cols; c++)\n            if (m[0][c] == 0 || m[r][0] == 0) m[r][c] = 0;\n\n    if (row0) for (int c = 0; c < cols; c++) m[0][c] = 0;\n    if (col0) for (int r = 0; r < rows; r++) m[r][0] = 0;\n}',
      },
      {
        question: 'Happy Number (LC 202) — replace n with sum of squared digits repeatedly; does it reach 1?',
        answer:
          'Cycle detection with fast/slow pointers on the digit-square function (an implicit linked list): slow = next(n), fast = next(next(n)); they meet in the loop; happy ⟺ the meeting value is 1. HashSet of seen values also works.',
        answerHi:
          'Digit-square function pe fast/slow pointers (linked list cycle jaisa!): slow = next(n), fast = next(next(n)). Cycle mein milenge — meeting value 1 hai → happy. HashSet se bhi hota hai.',
        explanation:
          'Pattern: any iterative function f(x) forms an implicit linked list → Floyd cycle detection applies everywhere. Unhappy numbers always fall into the cycle containing 4 — a fun fact interviewers enjoy.',
        explanationHi:
          'Pattern: koi bhi iterative function = hidden linked list → Floyd chalta hai. Unhappy cycle mein hamesha 4 aata hai — fun fact.',
        diagram:
          '19 → 82 → 68 → 100 → 1 ✓ happy\n\n2 → 4 → 16 → 37 → 58 → 89 → 145 → 42 → 20 → 4 (cycle)',
        memoryHook: 'Any repeated computation is a linked list — Floyd finds its loop.',
        hint: 'The process either hits 1 or repeats a value — which O(1)-space algorithm detects repetition?',
        tags: 'dsa, math, two-pointers',
        difficulty: 'EASY',
        codeExample:
          'public boolean isHappy(int n) {\n    int slow = n, fast = n;\n    do {\n        slow = next(slow);\n        fast = next(next(fast));\n    } while (slow != fast);\n    return slow == 1;\n}\n\nprivate int next(int n) {\n    int sum = 0;\n    while (n > 0) {\n        int d = n % 10;\n        sum += d * d;\n        n /= 10;\n    }\n    return sum;\n}',
      },
      {
        question: 'Plus One (LC 66) — add one to the number represented as a digit array.',
        answer:
          'From the last digit: digit < 9 → increment and return; digit 9 → set 0, carry onward. All nines → new array [1, 0, 0, ...]. O(n).',
        answerHi:
          'Last digit se: 9 se kam → increment, return. 9 → 0 karo, carry aage. Sab 9 → naya array [1,0,0,...].',
        explanation:
          'Pattern: carry propagation — the elementary-school loop reused by Add Two Numbers and Multiply Strings. The all-9s array-growth branch is the only special case.',
        explanationHi:
          'Pattern: carry propagation — school addition wala loop. Sab-9 case hi special branch hai.',
        diagram:
          '[1,2,3] → [1,2,4]\n[1,2,9] → [1,3,0]  carry\n[9,9,9] → [1,0,0,0] grow',
        memoryHook: 'Nine becomes zero and passes the buck; escape when a digit is not nine.',
        hint: 'When does the carry stop — and what if it never stops?',
        tags: 'dsa, math',
        difficulty: 'EASY',
        codeExample:
          'public int[] plusOne(int[] digits) {\n    for (int i = digits.length - 1; i >= 0; i--) {\n        if (digits[i] < 9) {\n            digits[i]++;\n            return digits;\n        }\n        digits[i] = 0;\n    }\n    int[] res = new int[digits.length + 1];\n    res[0] = 1;\n    return res;\n}',
      },
      {
        question: 'Pow(x, n) (LC 50) — compute x^n in O(log n) without built-in pow.',
        answer:
          'Binary exponentiation: result = 1; while n > 0: odd bit → result *= x; always x *= x; n >>= 1. Negative n → reciprocal; use long for the exponent to survive Integer.MIN_VALUE. O(log n).',
        answerHi:
          'Binary exponentiation: result=1; while n>0: n odd → result *= x; har step x *= x; n /= 2. n negative → 1/pow(x,-n); long use karo (MIN_VALUE overflow).',
        explanation:
          'Pattern: halving — x^n = (x²)^(n/2): square the base, halve the exponent. The MIN_VALUE trap (negating it overflows int) is the Java-specific test. Same halving idea powers binary search and matrix exponentiation.',
        explanationHi:
          'Pattern: halving — base square, exponent aadha. MIN_VALUE overflow trap Java-specific hai. Binary search bhi isi power pe.',
        diagram:
          'x=2, n=10 (1010₂)\n\nn=10 even: x=4,  n=5\nn=5 odd:  res=4,  x=16, n=2\nn=2 even: x=256,  n=1\nn=1 odd:  res=4×256=1024 ✓',
        memoryHook: 'Square the base, halve the power; multiply into the result on odd bits.',
        hint: 'How does squaring x let you compute x^10 in 4 steps instead of 9?',
        tags: 'dsa, math, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public double myPow(double x, int n) {\n    long exp = n;\n    if (exp < 0) {\n        x = 1 / x;\n        exp = -exp;\n    }\n    double res = 1;\n    while (exp > 0) {\n        if ((exp & 1) == 1) res *= x;\n        x *= x;\n        exp >>= 1;\n    }\n    return res;\n}',
      },
      {
        question: 'Multiply Strings (LC 43) — multiply two non-negative numbers given as strings (no int conversion).',
        answer:
          'Positional array of length m+n: num1[i] × num2[j] contributes to positions [i+j] and [i+j+1]. Fill from the right, carry left, skip leading zeros when building the string. O(mn).',
        answerHi:
          'm+n size ka positional array: num1[i] × num2[j] ka contribution positions [i+j] aur [i+j+1] pe. Right se fill karo, carry left, leading zeros skip. O(mn).',
        explanation:
          'Pattern: positional arrays — the index arithmetic (i+j) IS the algorithm. Same family as Add Strings. The [i+j, i+j+1] mapping eliminates all off-by-one suffering.',
        explanationHi:
          'Pattern: positional arrays — i+j index math hi algorithm hai. Off-by-one ki saari dikkat khatam.',
        diagram:
          '"123" × "456"\n\n3×6=18 → cols 2,3\n2×6, 3×5 → cols 1,2 ...\nresult array len 5 → "56088"',
        memoryHook: 'Digit i × digit j always lands in columns i+j and i+j+1.',
        hint: 'In which result column does num1[i] × num2[j] always start?',
        tags: 'dsa, math, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public String multiply(String num1, String num2) {\n    int m = num1.length(), n = num2.length();\n    int[] res = new int[m + n];\n\n    for (int i = m - 1; i >= 0; i--)\n        for (int j = n - 1; j >= 0; j--) {\n            int mul = (num1.charAt(i) - \'0\') * (num2.charAt(j) - \'0\');\n            int p1 = i + j, p2 = i + j + 1;\n            int sum = mul + res[p2];\n            res[p2] = sum % 10;\n            res[p1] += sum / 10;\n        }\n\n    StringBuilder sb = new StringBuilder();\n    for (int r : res) {\n        if (sb.length() == 0 && r == 0) continue;\n        sb.append(r);\n    }\n    return sb.length() == 0 ? "0" : sb.toString();\n}',
      },
      {
        question: 'Detect Squares (LC 2013) — add points; count axis-aligned squares containing a given point as a corner.',
        answer:
          'HashMap point → frequency. For count(p): enumerate stored points q forming the DIAGONAL with p (|dx| == |dy| ≠ 0); the square needs (p.x, q.y) and (q.x, p.y) — multiply the three frequencies. O(n) per query.',
        answerHi:
          'HashMap: point → frequency. count(p): har stored q dekho jo p ke saath DIAGONAL banaye (|dx| == |dy| ≠ 0); square ke liye (p.x, q.y) aur (q.x, p.y) chahiye — teeno frequencies multiply.',
        explanation:
          'Pattern: geometric hashing — a square is determined by one point and its diagonal opposite, reducing four-corner search to one enumeration + two lookups. Frequency multiplication counts all combinations of duplicate points.',
        explanationHi:
          'Pattern: geometric hashing — square = point + diagonal opposite. Chaar corner ki search ek enumeration + do lookups mein aa gayi.',
        diagram:
          'count([1,1]) with stored points:\n\n  q=[3,3] is diagonal (|dx|=|dy|=2)\n  needs [1,3] and [3,1] present\n\n  freq([3,3]) × freq([1,3]) × freq([3,1]) = squares',
        memoryHook: 'Squares are found through their diagonals.',
        hint: 'Which single stored point determines the other two corners of the square?',
        tags: 'dsa, math, design',
        difficulty: 'MEDIUM',
        codeExample:
          'class DetectSquares {\n    private final Map<Integer, Integer> count = new HashMap<>();\n\n    public void add(int[] p) {\n        count.merge(encode(p[0], p[1]), 1, Integer::sum);\n    }\n\n    public int count(int[] p) {\n        int total = 0;\n        for (var e : count.entrySet()) {\n            int key = e.getKey();\n            int x = key / 10001, y = key % 10001;\n            int dx = Math.abs(x - p[0]), dy = Math.abs(y - p[1]);\n            if (dx == dy && dx > 0) { // diagonal\n                total += e.getValue()\n                       * count.getOrDefault(encode(p[0], y), 0)\n                       * count.getOrDefault(encode(x, p[1]), 0);\n            }\n        }\n        return total;\n    }\n\n    private int encode(int x, int y) { return x * 10001 + y; }\n}',
      },
    ],
  },
]
