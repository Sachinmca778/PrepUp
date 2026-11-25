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
        question: 'Single Number (LC 136) — every element appears twice except one; find it without extra memory.',
        answer:
          'XOR everything: a^a = 0, a^0 = a, XOR is commutative — pairs annihilate, the lone survivor remains. One pass, O(1) space. The XOR identity is the entire algorithm.',
        answerHi:
          'Sab kuch XOR kar do: a^a = 0, a^0 = a, aur XOR ka order matter nahi karta — pairs cancel, akela element bach jaata hai. Ek pass, O(1) space.',
        explanation:
          'Pattern: XOR as pair-canceller — the three identities (x^x=0, x^0=x, commutative) collapse duplicates. Extensions: Single Number II (every element thrice — count bits per position mod 3), Single Number III (two loners — XOR then split by lowest set bit).',
        explanationHi:
          'Pattern: XOR pair-canceller — teen identities se duplicates khatam. Single Number II/III isi ke extensions hain.',
        diagram:
          'nums = [4,1,2,1,2]\n\n4 ^ 1 ^ 2 ^ 1 ^ 2\n= 4 ^ (1^1) ^ (2^2)\n= 4 ^ 0 ^ 0\n= 4 ✓',
        memoryHook: 'Pairs vanish under XOR; only the stranger survives.',
        hint: 'What happens when you XOR a number with itself?',
        tags: 'dsa, bits, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public int singleNumber(int[] nums) {\n    int x = 0;\n    for (int n : nums) x ^= n;\n    return x;\n}',
      },
      {
        question: 'Number of One Bits (LC 191) — count set bits (Hamming weight) of a 32-bit integer.',
        answer:
          'Brian Kernighan\'s trick: while (n != 0) { n &= (n - 1); count++; } — clearing the lowest set bit each iteration runs only as many times as there are bits. O(k) where k = set bits. Simple shift-and-mask loop also works but always does 32 iterations.',
        answerHi:
          'Brian Kernighan trick: while (n != 0) { n &= (n-1); count++; } — har iteration mein SABSE NEECHE wala set bit clear hota hai, jitne bits utni iterations. Normal shift loop 32 baar chalta hai, yeh sirf set-bits jitna.',
        explanation:
          'Pattern: n & (n-1) strips the lowest set bit — memorize this one-liner, it also checks power-of-two (n & (n-1) == 0). Interviewers expect you to know WHY: subtracting 1 flips the lowest 1 and all zeros below it, so AND clears them.',
        explanationHi:
          'Pattern: n & (n-1) = lowest set bit strip — yeh one-liner yaad karo. Power-of-two check bhi isi se hota hai. Kyun ka logic bhi expect kiya jaata hai.',
        diagram:
          'n     = 101100\nn - 1 = 101011\nn&(n-1)=101000  ← lowest set bit removed\n\nn     = 101000\nn - 1 = 100111\n&     = 100000\n\n2 iterations → 2 bits cleared (so far)',
        memoryHook: 'Subtract one, AND it in — the lowest set bit evaporates.',
        hint: 'What does subtracting 1 do to the lowest set bit and everything below it?',
        tags: 'dsa, bits',
        difficulty: 'EASY',
        codeExample:
          'public int hammingWeight(int n) {\n    int count = 0;\n    while (n != 0) {\n        n &= (n - 1); // clear lowest set bit\n        count++;\n    }\n    return count;\n}',
      },
      {
        question: 'Counting Bits (LC 338) — for every i from 0 to n, count set bits, in O(n).',
        answer:
          'DP on bits: bits[i] = bits[i >> 1] + (i & 1) — shift right drops the last bit (reuse its count), add 1 if the dropped bit was set. Alternative relation: bits[i] = bits[i & (i-1)] + 1 (Kernighan as a DP transition). O(n), no per-number loops.',
        answerHi:
          'Bits pe DP: bits[i] = bits[i >> 1] + (i & 1) — right shift se last bit gir jaata hai (uska count reuse karo), girne wala bit set tha to +1. Alternative: bits[i] = bits[i & (i-1)] + 1. O(n) mein poora array.',
        explanation:
          'Pattern: DP where the subproblem is the number with the last bit stripped — i >> 1 is always smaller and already computed. Recognizing a bit-manipulation problem as DP is the insight interviewers reward.',
        explanationHi:
          'Pattern: DP jiska subproblem = last bit hata hua number. Bit-manipulation ko DP ki tarah dekhna hi insight hai.',
        diagram:
          'i:    0  1  2  3  4  5  6  7\nbits: 0  1  1  2  1  2  2  3\n\nbits[6] = bits[3] + (6&1=0) = 2\nbits[5] = bits[2] + (5&1=1) = 2',
        memoryHook: 'Your count = your half (i>>1) plus your last bit.',
        hint: 'How is the bit count of i related to the bit count of i >> 1?',
        tags: 'dsa, bits, dp',
        difficulty: 'EASY',
        codeExample:
          'public int[] countBits(int n) {\n    int[] bits = new int[n + 1];\n    for (int i = 1; i <= n; i++)\n        bits[i] = bits[i >> 1] + (i & 1);\n    return bits;\n}',
      },
      {
        question: 'Reverse Integer (LC 7) — reverse digits of a 32-bit signed integer; return 0 on overflow.',
        answer:
          'Digit-by-digit with overflow pre-checks: rev = rev*10 + digit. Before each step verify rev > (Integer.MAX_VALUE - digit)/10 (positive) or rev < (Integer.MIN_VALUE - digit)/10 (negative) — using long is the lazy alternative, but the pre-check version shows you understand overflow semantics. O(log n) digits.',
        answerHi:
          'Digit-by-digit reverse: rev = rev*10 + digit. Har step se PEHLE overflow check karo: rev > (Integer.MAX_VALUE - digit)/10. Long use karna lazy tarika hai — pre-check version overflow samajh dikhata hai.',
        explanation:
          'Pattern: overflow guard arithmetic — the point of the problem is WHEN to check (before the multiply-add, not after). Java has no unsigned overflow wrapping here — you must predict. Mention: environment forbids 64-bit in the strict version.',
        explanationHi:
          'Pattern: overflow guard — problem ka point hai KAB check karna (multiply se pehle, baad mein nahi). Long allowed nahi hai strict version mein.',
        diagram:
          'x = 123\n\nrev = 0*10 + 3 = 3\nrev = 3*10 + 2 = 32\nrev = 32*10 + 1 = 321\n\noverflow example: 1534236469 → reversed would exceed 2^31-1 → 0',
        memoryHook: 'Check the seatbelt BEFORE the multiply, not after the crash.',
        hint: 'Why must the overflow check happen before rev = rev*10 + digit rather than after?',
        tags: 'dsa, math, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int reverse(int x) {\n    int rev = 0;\n    while (x != 0) {\n        int digit = x % 10;\n        x /= 10;\n        if (rev > 0 && rev > (Integer.MAX_VALUE - digit) / 10) return 0;\n        if (rev < 0 && rev < (Integer.MIN_VALUE - digit) / 10) return 0;\n        rev = rev * 10 + digit;\n    }\n    return rev;\n}',
      },
      {
        question: 'Missing Number (LC 268) — array contains n distinct numbers from [0, n]; find the missing one, O(1) space.',
        answer:
          'XOR with indices: result = n ^ (0 ^ nums[0]) ^ (1 ^ nums[1]) ^ ... — every present number pairs with its index and cancels; the missing one remains. Alternative: expected sum n(n+1)/2 minus actual sum (watch for long overflow on large n).',
        answerHi:
          'Indices ke saath XOR: result = n ^ (0 ^ nums[0]) ^ (1 ^ nums[1]) ^ ... — jo number present hai woh apne index se cancel ho jaata hai, missing wala bach jaata hai. Sum wala tarika bhi hai (overflow dhyan).',
        explanation:
          'Pattern: the XOR pairing trick from Single Number applied to "index universe vs value set". The sum method is easier to invent but the XOR method is overflow-proof — knowing both and their trade-off is the point.',
        explanationHi:
          'Pattern: Single Number wala XOR pairing — index universe vs values. Sum method easy par overflow-prone, XOR overflow-proof — dono ka trade-off batao.',
        diagram:
          'nums = [3,0,1], n = 3\n\nXOR: 3 ^ (0^3) ^ (1^0) ^ (2^1)\n   = (3^3) ^ (0^0) ^ (1^1) ^ 2\n   = 2 ✓ missing',
        memoryHook: 'Pair every index with every value; the unmatched one is missing.',
        hint: 'If you XOR all indices 0..n with all array values, what cancels?',
        tags: 'dsa, bits, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          'public int missingNumber(int[] nums) {\n    int res = nums.length; // start with n\n    for (int i = 0; i < nums.length; i++)\n        res ^= i ^ nums[i];\n    return res;\n}',
      },
      {
        question: 'Sum of Two Integers (LC 371) — add two integers WITHOUT + or -, using bits.',
        answer:
          'Bitwise addition: a ^ b gives the sum WITHOUT carries; (a & b) << 1 gives the carries. Repeat until carries vanish. Negative numbers work naturally with two\'s complement in Java (loop terminates because carries shift left toward zero). For subtraction, compute a + (~b + 1) = a + two\'s-complement-negation(b).',
        answerHi:
          'Bitwise addition: a ^ b = carry ke bina sum; (a & b) << 1 = saare carries. Carry zero hone tak repeat karo. Java two\'s complement mein negative numbers apne aap kaam karte hain.',
        explanation:
          'Pattern: addition as carry propagation — exactly how hardware adders work (half-adder loop). Interview proof that you understand two\'s complement: negative numbers are not a special case; XOR/AND just work. Masking to 32 bits with >>> handles languages with fixed ints.',
        explanationHi:
          'Pattern: hardware adder jaisa carry propagation. Two\'s complement ka proof — negatives special case nahi hain, XOR/AND khud kaam karte hain.',
        diagram:
          'a = 3 (011), b = 5 (101)\n\nsum  = a^b  = 110 (6) — no carry added yet\ncarry= (a&b)<<1 = 010\n\nnext:  a=110, b=010\nsum   = 100 (4)\ncarry = 100<<1? (110&010)=010 <<1 = 100\nnext:  a=100, b=100 → sum 000, carry 1000 → 8 ✓',
        memoryHook: 'XOR adds, AND-shift carries — repeat until the carries fall silent.',
        hint: 'Which two bitwise operations produce "sum without carry" and "the carry itself"?',
        tags: 'dsa, bits, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public int getSum(int a, int b) {\n    while (b != 0) {\n        int carry = (a & b) << 1; // carries\n        a = a ^ b;                // sum without carry\n        b = carry;\n    }\n    return a;\n}',
      },
      {
        question: 'Reverse Bits (LC 190) — reverse all 32 bits of an unsigned integer.',
        answer:
          'Build the answer bit by bit: res = (res << 1) | (n & 1) 32 times, shifting n right. O(32) with a loop. The branchless swap version (mask and shift by 16, 8, 4, 2, 1) is the optimization interviewers mention: swap halves, then quarters, down to adjacent bits. Java has no unsigned int — use >>> for logical right shift.',
        answerHi:
          'Bit by bit banao: res = (res << 1) | (n & 1) — 32 baar, n ko right shift karte jao. Optimized version: 16, 8, 4, 2, 1 bits ke chunks swap karo (divide and swap). Java mein unsigned nahi hai — >>> use karo logical shift ke liye.',
        explanation:
          'Pattern: bit reversal via divide-and-swap — like reversing an array but the "elements" are bits swapped by masks of shrinking size. The >> vs >>> distinction (arithmetic vs logical shift) is the Java-specific trap for negative numbers.',
        explanationHi:
          'Pattern: divide-and-swap reversal — array reverse jaisa par bits. Java trap: >> (arithmetic) vs >>> (logical) — negative numbers pe fark padta hai.',
        diagram:
          'loop version (32 iterations):\n\nn = 101 (…00000101)\nres grows from the right:\nn&1=1 → res=...0001\nn>>1, n&1=0 → res=...0010\nn&1=1 → res=...0101 ...',
        memoryHook: 'Pull bits off the right end, push them onto the left end of the result — 32 times.',
        hint: 'How do you extract the lowest bit of n and append it to the answer?',
        tags: 'dsa, bits',
        difficulty: 'EASY',
        codeExample:
          'public int reverseBits(int n) {\n    int res = 0;\n    for (int i = 0; i < 32; i++) {\n        res = (res << 1) | (n & 1); // append lowest bit\n        n >>>= 1;                    // logical shift (unsigned)\n    }\n    return res;\n}',
      },
    ],
  },
]
