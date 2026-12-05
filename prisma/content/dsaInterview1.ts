import type { SeedTopic } from './types'

export const dsaInterview1: SeedTopic[] = [
  {
    name: '29. DSA: Number Coding Interview Questions',
    description:
      '17 classic number-based coding interview questions (Perfect, Strong, Neon, Automorphic, Primes 1..N, Decimal/Binary, Recursion GCD, Power of 2) in English & Hinglish.',
    color: 'amber',
    icon: 'code',
    order: 29,
    category: 'DSA & Problem Solving',
    questions: [
      {
        question: 'Find the second-largest digit in a number (e.g. 58392 → 8).',
        answer: `Track two variables \`largest = -1\` and \`second = -1\`. Extract each digit \`d = n % 10\`: if \`d > largest\`, shift \`second = largest; largest = d;\` else if \`d > second && d < largest\`, set \`second = d\`.

**Complexity:** **O(d) time**, **O(1) space**.`,
        answerHi: `Do variables rakho: \`largest = -1\` aur \`second = -1\`. Har digit \`d = n % 10\` par: agar \`d > largest\` ho to \`second = largest; largest = d;\`, warna agar \`d > second && d < largest\` ho to \`second = d\`.

**Complexity:** **O(d) time**, **O(1) space**.`,
        explanation: `Notice the condition \`d < largest\` in the \`else if\` — it prevents duplicate largest digits (e.g., \`995\`) from setting \`second = 9\`.`,
        explanationHi: `\`d < largest\` check zaroori hai taaki duplicate digits (jaise \`995\`) par \`second\` bhi \`9\` na ban jaaye.`,
        codeExample: `public int secondLargestDigit(int n) {
    n = Math.abs(n);
    int largest = -1, second = -1;
    while (n > 0) {
        int d = n % 10;
        if (d > largest) {
            second = largest;
            largest = d;
        } else if (d > second && d < largest) {
            second = d;
        }
        n /= 10;
    }
    return second;
}`,
        memoryHook: 'if (d > largest) shift both; else if (d > second && d < largest) update second.',
        hint: 'Maintain largest and secondLargest while extracting digits with % 10.',
        tags: 'dsa,numbers,second-largest,digits',
        difficulty: 'EASY',
      },
      {
        question: 'Find the second-smallest digit in a number (e.g. 58392 → 3).',
        answer: `Initialize \`smallest = 10\` and \`second = 10\`. For each digit \`d = n % 10\`: if \`d < smallest\`, shift \`second = smallest; smallest = d;\` else if \`d < second && d > smallest\`, set \`second = d\`.

**Complexity:** **O(d) time**, **O(1) space**.`,
        answerHi: `\`smallest = 10\` aur \`second = 10\` se start karo. Har digit \`d\` par: agar \`d < smallest\` to \`second = smallest; smallest = d;\`, warna agar \`d < second && d > smallest\` to \`second = d\`.

**Complexity:** **O(d) time**, **O(1) space**.`,
        explanation: `If \`second\` remains \`10\` at the end, all digits were identical so there is no distinct second-smallest digit (return \`-1\`).`,
        explanationHi: `Agar end me \`second == 10\` rahe to matlab saare digits same the (return \`-1\`).`,
        codeExample: `public int secondSmallestDigit(int n) {
    n = Math.abs(n);
    int smallest = 10, second = 10;
    while (n > 0) {
        int d = n % 10;
        if (d < smallest) {
            second = smallest;
            smallest = d;
        } else if (d < second && d > smallest) {
            second = d;
        }
        n /= 10;
    }
    return second == 10 ? -1 : second;
}`,
        memoryHook: 'Start at 10 (above 0-9), shift smallest -> second when smaller digit found.',
        hint: 'Initialize smallest and second to 10 and update as you scan digits.',
        tags: 'dsa,numbers,second-smallest,digits',
        difficulty: 'EASY',
      },
      {
        question: 'Check whether a number is a Perfect Number (e.g. 6 = 1 + 2 + 3, 28 = 1 + 2 + 4 + 7 + 14).',
        answer: `A **Perfect Number** equals the sum of its proper positive divisors (excluding itself). Loop \`i = 2\` to \`sqrt(n)\`: whenever \`n % i == 0\`, add both \`i\` and \`n / i\` (if distinct) to \`sum\` (starting \`sum = 1\` for \`n > 1\`).

**Complexity:** **O(sqrt(n)) time**, **O(1) space**.`,
        answerHi: `**Perfect Number** woh hota hai jiske proper divisors (khud ko chhodkar) ka sum us number ke barabar ho (jaise \`6 = 1 + 2 + 3\`, \`28\`). \`sum = 1\` se start karke \`i = 2\` se \`sqrt(n)\` tak divisors add karo.

**Complexity:** **O(sqrt(n)) time**, **O(1) space**.`,
        explanation: `Checking divisors up to \`sqrt(n)\` reduces time from \`O(n)\` to \`O(sqrt(n))\`. Note \`1\` is NOT a perfect number.`,
        explanationHi: `\`sqrt(n)\` tak pair divisors (\`i\` aur \`n / i\`) add karne se code \`O(sqrt(n))\` me fast chalta hai.`,
        codeExample: `public boolean isPerfectNumber(int n) {
    if (n <= 1) return false;
    int sum = 1;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) {
            sum += i;
            if (i != n / i) sum += n / i;
        }
    }
    return sum == n;
}`,
        memoryHook: 'Sum of proper divisors == n (e.g. 6, 28, 496). Loop up to sqrt(n).',
        hint: 'Add divisor pairs (i and n/i) for 2 <= i <= sqrt(n), starting sum at 1.',
        tags: 'dsa,numbers,perfect-number,math',
        difficulty: 'EASY',
      },
      {
        question: 'Check whether a number is a Strong Number (e.g. 145 = 1! + 4! + 5!).',
        answer: `A **Strong Number** equals the sum of the factorials of its digits. Extract each digit \`d\`, compute \`d!\`, add to \`sum\`, and check \`sum == original\`.

**Complexity:** **O(d) time**, **O(1) space**.`,
        answerHi: `**Strong Number** woh hota hai jiske har digit ke **factorial** ka sum original number ke barabar ho (jaise \`145 = 1! + 4! + 5! = 1 + 24 + 120 = 145\`).

**Complexity:** **O(d) time**, **O(1) space**.`,
        explanation: `Since digits are only \`0..9\`, you can even precompute factorials \`0!..9!\` in a 10-element array for \`O(1)\` lookup per digit!`,
        explanationHi: `Digits sirf \`0..9\` hote hain, isliye har digit ka factorial nikal kar sum karo aur \`original\` se compare karo.`,
        codeExample: `public boolean isStrongNumber(int n) {
    if (n <= 0) return false;
    int original = n, sum = 0;
    while (n > 0) {
        int d = n % 10;
        int fact = 1;
        for (int i = 2; i <= d; i++) fact *= i;
        sum += fact;
        n /= 10;
    }
    return sum == original;
}`,
        memoryHook: '145 = 1! + 4! + 5! -> Sum of digit factorials == original.',
        hint: 'Compute factorial of each digit and sum them up.',
        tags: 'dsa,numbers,strong-number,factorial',
        difficulty: 'EASY',
      },
      {
        question: 'Check whether a number is a Neon Number (e.g. 9 → 9² = 81 → 8 + 1 = 9).',
        answer: `Square the number (\`sq = n * n\`), find the sum of digits of \`sq\`, and check if that sum equals \`n\`.

**Complexity:** **O(d) time**, **O(1) space**.`,
        answerHi: `Number ka square nikalo (\`sq = n * n\`), phir \`sq\` ke digits ka sum nikalo — agar woh \`n\` ke barabar hai to **Neon Number** hai (jaise \`9² = 81 → 8 + 1 = 9\`).

**Complexity:** **O(d) time**, **O(1) space**.`,
        explanation: `Only \`0\`, \`1\`, and \`9\` are Neon numbers in base 10!`,
        explanationHi: `Base 10 me sirf \`0\`, \`1\`, aur \`9\` hi Neon numbers hote hain.`,
        codeExample: `public boolean isNeonNumber(int n) {
    int sq = n * n;
    int sum = 0;
    while (sq > 0) {
        sum += sq % 10;
        sq /= 10;
    }
    return sum == n;
}`,
        memoryHook: 'Sum of digits of (n * n) == n (e.g. 9 -> 81 -> 8+1 = 9).',
        hint: 'Square n, sum its digits, and compare with n.',
        tags: 'dsa,numbers,neon-number',
        difficulty: 'EASY',
      },
      {
        question: 'Check whether a number is an Automorphic Number (e.g. 25 → 25² = 625 ends with 25).',
        answer: `A number is **Automorphic** if its square ends with the number itself. Compare \`n % 10 == sq % 10\` repeatedly while \`n > 0\`, dividing both by \`10\`.

**Complexity:** **O(d) time**, **O(1) space**.`,
        answerHi: `Jis number ke square ke last digits khud wahi number hon, usse **Automorphic Number** kehte hain (jaise \`5² = 25\`, \`25² = 625\`, \`76² = 5776\`). \`n\` aur \`sq\` dono ke last digits match karte jao jab tak \`n > 0\`.

**Complexity:** **O(d) time**, **O(1) space**.`,
        explanation: `Comparing digit-by-digit from the right (\`n % 10 != sq % 10\`) avoids string conversion and handles any number of digits cleanly.`,
        explanationHi: `String me convert karne ki jagah \`n % 10 != sq % 10\` se right-to-left check karna **O(1) space** me kaam karta hai.`,
        codeExample: `public boolean isAutomorphic(int n) {
    if (n < 0) return false;
    long sq = (long) n * n;
    int temp = n;
    while (temp > 0) {
        if (temp % 10 != sq % 10) return false;
        temp /= 10;
        sq /= 10;
    }
    return true;
}`,
        memoryHook: 'Square ends with n (e.g. 25 -> 625). Match last digits while n > 0.',
        hint: 'Compare n % 10 and (n*n) % 10 while dividing both by 10.',
        tags: 'dsa,numbers,automorphic',
        difficulty: 'EASY',
      },
      {
        question: 'Find all Prime Numbers between 1 and N (Sieve of Eratosthenes).',
        answer: `Use the **Sieve of Eratosthenes**: create \`boolean[n + 1]\` initialized to \`true\` (mark \`0, 1\` as \`false\`). For \`p = 2\` to \`sqrt(n)\`, if \`isPrime[p]\` is true, mark all multiples \`p*p, p*p + p, ...\` as \`false\`.

**Complexity:** **O(N log log N) time**, **O(N) space**.`,
        answerHi: `**Sieve of Eratosthenes** best hai: \`boolean[n + 1]\` array lo (\`2..n\` true). \`p = 2\` se \`sqrt(n)\` tak agar \`p\` prime hai, to uske saare multiples (\`p*p\` se start karke) \`false\` mark kar do!

**Complexity:** **O(N log log N) time**, **O(N) space**.`,
        explanation: `Starting from \`p * p\` works because any smaller multiple \`k * p\` (\`k < p\`) was already crossed out by smaller primes.`,
        explanationHi: `\`p * p\` se start karte hain kyunki usse chhote multiples pehle wale primes se already cut chuke hote hain.`,
        codeExample: `public List<Integer> primesUpToN(int n) {
    boolean[] isPrime = new boolean[n + 1];
    Arrays.fill(isPrime, true);
    if (n >= 0) isPrime[0] = false;
    if (n >= 1) isPrime[1] = false;
    for (int p = 2; p * p <= n; p++) {
        if (isPrime[p]) {
            for (int m = p * p; m <= n; m += p) {
                isPrime[m] = false;
            }
        }
    }
    List<Integer> res = new ArrayList<>();
    for (int i = 2; i <= n; i++) if (isPrime[i]) res.add(i);
    return res;
}`,
        memoryHook: 'Sieve of Eratosthenes: cross out multiples starting at p * p.',
        hint: 'Use a boolean sieve array and mark multiples of each prime from p*p.',
        tags: 'dsa,numbers,prime,sieve',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Print all Armstrong Numbers between 1 and N.',
        answer: `Iterate \`i\` from \`1\` to \`N\`, check \`isArmstrong(i)\` (sum of each digit raised to the power of digit count equals \`i\`), and collect/print matches.

**Complexity:** **O(N · d) time**, **O(1) extra space**.`,
        answerHi: `\`1\` se \`N\` tak loop chalao aur har number par \`isArmstrong(i)\` (digits ki power = total digits ka sum) check karke print/collect karo.

**Complexity:** **O(N · d) time**, **O(1) extra space**.`,
        explanation: `Between 1 and 1000, Armstrong numbers are: \`1, 2, 3, 4, 5, 6, 7, 8, 9, 153, 370, 371, 407\`.`,
        explanationHi: `1 se 1000 ke beech Armstrong numbers hain: \`1..9, 153, 370, 371, 407\`.`,
        codeExample: `public List<Integer> armstrongUpToN(int n) {
    List<Integer> res = new ArrayList<>();
    for (int i = 1; i <= n; i++) {
        int digits = String.valueOf(i).length();
        int temp = i, sum = 0;
        while (temp > 0) {
            sum += (int) Math.pow(temp % 10, digits);
            temp /= 10;
        }
        if (sum == i) res.add(i);
    }
    return res;
}`,
        memoryHook: 'Loop 1..N and test sum(digit ^ numDigits) == i.',
        hint: 'Reuse the Armstrong check inside a loop from 1 to N.',
        tags: 'dsa,numbers,armstrong,range',
        difficulty: 'EASY',
      },
      {
        question: 'Count Even and Odd Digits in a Number (e.g. 12345 → Even: 2, Odd: 3).',
        answer: `Extract each digit \`d = n % 10\`. If \`d % 2 == 0\`, increment \`evenCount\`; else increment \`oddCount\`. Handle \`n == 0\` as 1 even digit.

**Complexity:** **O(d) time**, **O(1) space**.`,
        answerHi: `Har digit \`d = n % 10\` nikalo: agar \`d % 2 == 0\` to \`even++\`, warna \`odd++\`. Edge case \`n == 0\` par 1 even digit count hoga.

**Complexity:** **O(d) time**, **O(1) space**.`,
        explanation: `Taking \`Math.abs(n)\` first safely handles negative numbers.`,
        explanationHi: `\`Math.abs(n)\` lene se negative numbers bhi sahi count hote hain.`,
        codeExample: `public int[] countEvenOddDigits(int n) {
    if (n == 0) return new int[] { 1, 0 };
    n = Math.abs(n);
    int even = 0, odd = 0;
    while (n > 0) {
        if ((n % 10) % 2 == 0) even++;
        else odd++;
        n /= 10;
    }
    return new int[] { even, odd };
}`,
        memoryHook: 'Extract digit (% 10), check % 2 == 0, handle n == 0!',
        hint: 'Check (n % 10) % 2 == 0 in a loop.',
        tags: 'dsa,numbers,digits,even-odd',
        difficulty: 'EASY',
      },
      {
        question: 'Find the Largest Digit in a Number (e.g. 4927 → 9).',
        answer: `Initialize \`maxDigit = 0\`, extract each digit \`d = n % 10\`, and update \`maxDigit = Math.max(maxDigit, d)\`.

**Complexity:** **O(d) time**, **O(1) space**.`,
        answerHi: `\`max = 0\` lo, \`n % 10\` se har digit nikalo aur \`max = Math.max(max, d)\` update karo.

**Complexity:** **O(d) time**, **O(1) space**.`,
        explanation: `Early exit optimization: if \`maxDigit == 9\`, you can \`break\` immediately because no single digit can exceed \`9\`!`,
        explanationHi: `*Bonus optimization:* Agar \`max == 9\` mil jaaye to turant \`break\` kar sakte ho kyunki 9 se bada koi digit nahi hota!`,
        codeExample: `public int largestDigit(int n) {
    n = Math.abs(n);
    int max = 0;
    while (n > 0) {
        max = Math.max(max, n % 10);
        if (max == 9) break;
        n /= 10;
    }
    return max;
}`,
        memoryHook: 'max = Math.max(max, n % 10), break early at 9.',
        hint: 'Scan digits using % 10 and track the maximum.',
        tags: 'dsa,numbers,digits,max',
        difficulty: 'EASY',
      },
      {
        question: 'Find the Smallest Digit in a Number (e.g. 4927 → 2).',
        answer: `Handle \`n == 0\` (returns \`0\`). Initialize \`minDigit = 9\`, extract each digit \`d = n % 10\`, and update \`minDigit = Math.min(minDigit, d)\` (break early if \`0\`).

**Complexity:** **O(d) time**, **O(1) space**.`,
        answerHi: `\`n == 0\` par \`0\` return karo. Warna \`min = 9\` se start karke \`min = Math.min(min, n % 10)\` update karo (agar \`0\` mile to \`break\`).

**Complexity:** **O(d) time**, **O(1) space**.`,
        explanation: `Initializing \`min = 9\` guarantees the first digit sets a valid minimum.`,
        explanationHi: `\`min = 9\` se initialize karne par pehle digit se sahi minimum mil jaata hai.`,
        codeExample: `public int smallestDigit(int n) {
    if (n == 0) return 0;
    n = Math.abs(n);
    int min = 9;
    while (n > 0) {
        min = Math.min(min, n % 10);
        if (min == 0) break;
        n /= 10;
    }
    return min;
}`,
        memoryHook: 'min = 9, update with Math.min(min, n % 10), break early at 0.',
        hint: 'Handle n == 0, start min at 9, and scan digits.',
        tags: 'dsa,numbers,digits,min',
        difficulty: 'EASY',
      },
      {
        question: 'Remove Duplicate Digits from a Number while preserving order (e.g. 122343 → 1234).',
        answer: `Use a \`boolean[10]\` \`seen\` array (or \`LinkedHashSet<Character>\` on string form). Process digits from left to right; append digit only if \`!seen[d]\`, then mark \`seen[d] = true\`.

**Complexity:** **O(d) time**, **O(1) space** (fixed size 10).`,
        answerHi: `Left-to-right digits scan karne ke liye \`String.valueOf(n)\` + \`boolean[10] seen\` (ya \`LinkedHashSet\`) use karo: jo digit pehli baar aaye usse result me rakho aur \`seen[d] = true\` mark kar do.

**Complexity:** **O(d) time**, **O(1) space**.`,
        explanation: `Scanning left-to-right (via \`String\`) preserves the original first-seen order of digits cleanly.`,
        explanationHi: `Left-to-right scan karne se digits ka original order preserve rehta hai.`,
        codeExample: `public int removeDuplicateDigits(int n) {
    boolean[] seen = new boolean[10];
    int res = 0;
    for (char ch : String.valueOf(Math.abs(n)).toCharArray()) {
        int d = ch - '0';
        if (!seen[d]) {
            seen[d] = true;
            res = res * 10 + d;
        }
    }
    return n < 0 ? -res : res;
}`,
        memoryHook: 'boolean[10] seen + left-to-right res = res * 10 + d.',
        hint: 'Track seen digits 0-9 with a boolean[10] array.',
        tags: 'dsa,numbers,duplicates,digits',
        difficulty: 'EASY',
      },
      {
        question: 'Convert Decimal to Binary (e.g. 13 → "1101").',
        answer: `Repeatedly divide \`n\` by \`2\`, prepend \`n % 2\` to a \`StringBuilder\`, and reverse at the end. Handle \`n == 0\` → \`"0"\`.

**Complexity:** **O(log n) time**, **O(log n) space**.`,
        answerHi: `\`n\` ko baar-baar \`2\` se divide karo aur remainder (\`n % 2\`) ko \`StringBuilder\` me jodte jao; end me reverse kar do (\`n == 0\` par \`"0"\`).

**Complexity:** **O(log n) time**, **O(log n) space**.`,
        explanation: `For \`13\`: remainders are \`1, 0, 1, 1\` → reversed = \`"1101"\` (\`8 + 4 + 0 + 1 = 13\`).`,
        explanationHi: `\`13\` ke remainders: \`1, 0, 1, 1\` → reverse karke \`"1101"\`.`,
        codeExample: `public String decimalToBinary(int n) {
    if (n == 0) return "0";
    StringBuilder sb = new StringBuilder();
    while (n > 0) {
        sb.append(n & 1);
        n >>>= 1;
    }
    return sb.reverse().toString();
}`,
        memoryHook: 'Collect (n & 1), shift right (n >>>= 1), reverse at end.',
        hint: 'Repeatedly take remainder mod 2 and divide by 2, then reverse.',
        tags: 'dsa,numbers,binary,decimal,conversion',
        difficulty: 'EASY',
      },
      {
        question: 'Convert Binary to Decimal (e.g. "1101" → 13).',
        answer: `Scan the binary string from left to right: \`ans = ans * 2 + (bit - '0')\`.

**Complexity:** **O(b) time** (\`b\` = bits), **O(1) space**.`,
        answerHi: `Binary string ko left-to-right scan karo: har step par \`ans = ans * 2 + (ch - '0')\` karo (ya right-to-left powers of 2 add karo).

**Complexity:** **O(b) time**, **O(1) space**.`,
        explanation: `For \`"1101"\`: \`0 -> 1 -> 3 -> 6 -> 13\`. Left-to-right avoids needing \`Math.pow(2, i)\`!`,
        explanationHi: `Left-to-right \`ans = ans * 2 + bit\` me \`Math.pow\` ki zaroorat nahi padti!`,
        codeExample: `public int binaryToDecimal(String bin) {
    int ans = 0;
    for (char ch : bin.toCharArray()) {
        ans = (ans << 1) + (ch - '0');
    }
    return ans;
}`,
        memoryHook: 'Left-to-right: ans = ans * 2 + bit (no Math.pow needed!).',
        hint: 'Double the accumulator and add the current bit as you scan left to right.',
        tags: 'dsa,numbers,binary,decimal,conversion',
        difficulty: 'EASY',
      },
      {
        question: 'Find GCD (HCF) using Recursion.',
        answer: `Using Euclid's identity: base case \`if (b == 0) return a;\`, recursive step \`return gcd(b, a % b);\`.

**Complexity:** **O(log(min(a, b))) time & stack space**.`,
        answerHi: `Euclidean base case: \`if (b == 0) return a;\`, aur recursive call: \`return gcd(b, a % b);\`.

**Complexity:** **O(log(min(a, b))) time & stack space**.`,
        explanation: `Each step reduces the pair strictly via modulo until the remainder hits \`0\`.`,
        explanationHi: `Har call me \`a % b\` se number chhota hota jaata hai jab tak \`b == 0\` na ho.`,
        codeExample: `public int gcd(int a, int b) {
    if (b == 0) return Math.abs(a);
    return gcd(b, a % b);
}`,
        memoryHook: 'b == 0 ? a : gcd(b, a % b).',
        hint: 'Base case b == 0 returns a; otherwise recurse on (b, a % b).',
        tags: 'dsa,numbers,recursion,gcd,hcf',
        difficulty: 'EASY',
      },
      {
        question: 'Check whether a number is a Power of 2 (e.g. 16 → true, 18 → false).',
        answer: `A positive integer \`n\` is a power of 2 iff it has **exactly one \`1\` bit** in binary: \`n > 0 && (n & (n - 1)) == 0\`.

**Complexity:** **O(1) time**, **O(1) space**.`,
        answerHi: `Kisi bhi positive number me agar binary me sirf **ek \`1\` bit** ho to woh Power of 2 hota hai: **\`n > 0 && (n & (n - 1)) == 0\`**.

**Complexity:** **O(1) time**, **O(1) space**.`,
        explanation: `Example: \`8 = 1000\`, \`7 = 0111\` → \`8 & 7 = 0000 = 0\`. \`n > 0\` guards against \`0\` and negatives.`,
        explanationHi: `Example: \`8 (1000) & 7 (0111) == 0\`. \`n > 0\` check zaroori hai taaki \`0\` true na de.`,
        codeExample: `public boolean isPowerOfTwo(int n) {
    return n > 0 && (n & (n - 1)) == 0;
}`,
        memoryHook: 'n > 0 && (n & (n - 1)) == 0 -> O(1) bit trick!',
        hint: 'Use Brian Kernighan’s bit trick: n & (n - 1) clears the lowest set bit.',
        tags: 'dsa,numbers,bitwise,power-of-two',
        difficulty: 'EASY',
      },
      {
        question: 'Find the Sum of First N Even and First N Odd Numbers.',
        answer: `Use O(1) math formulas:
- **Sum of first N even numbers** (\`2 + 4 + ... + 2N\`): **\`N * (N + 1)\`**
- **Sum of first N odd numbers** (\`1 + 3 + ... + (2N - 1)\`): **\`N * N\`**

**Complexity:** **O(1) time**, **O(1) space**.`,
        answerHi: `Direct O(1) formulas:
- **First N Even numbers ka sum** (\`2 + 4 + ... + 2N\`): **\`N * (N + 1)\`**
- **First N Odd numbers ka sum** (\`1 + 3 + ...\`): **\`N * N\`**

**Complexity:** **O(1) time**, **O(1) space**.`,
        explanation: `For \`N = 4\`:
- First 4 evens: \`2 + 4 + 6 + 8 = 20 = 4 * 5\`
- First 4 odds: \`1 + 3 + 5 + 7 = 16 = 4 * 4\`.`,
        explanationHi: `\`N = 4\`: Even = \`2+4+6+8 = 20 (4*5)\`; Odd = \`1+3+5+7 = 16 (4*4)\`.`,
        codeExample: `public long[] sumFirstNEvenAndOdd(long n) {
    long evenSum = n * (n + 1);
    long oddSum = n * n;
    return new long[] { evenSum, oddSum };
}`,
        memoryHook: 'First N Even = N*(N+1); First N Odd = N*N.',
        hint: 'Derive directly from arithmetic progression formulas.',
        tags: 'dsa,numbers,math,even-odd',
        difficulty: 'EASY',
      },
    ],
  },
  {
    name: '30. DSA: Array Coding Interview Questions',
    description:
      '19 backend-favorite array interview questions: second largest/smallest, sorting, rotation, moving zeros/negatives, Boyer-Moore majority, equilibrium, leaders, merge sorted, subarray sum.',
    color: 'amber',
    icon: 'code',
    order: 30,
    category: 'DSA & Problem Solving',
    questions: [
      {
        question: 'Find the second-largest element in an array in a single pass.',
        answer: `Initialize \`max = Integer.MIN_VALUE\`, \`second = Integer.MIN_VALUE\`. For each \`x\`: if \`x > max\`, shift \`second = max; max = x;\` else if \`x > second && x < max\`, set \`second = x\`.

**Complexity:** **O(n) time**, **O(1) space**.`,
        answerHi: `\`max = MIN_VALUE\`, \`second = MIN_VALUE\` lo. Har element \`x\` par: \`x > max\` ho to \`second = max; max = x;\`, warna \`x > second && x < max\` par \`second = x\`.

**Complexity:** **O(n) time**, **O(1) space**.`,
        explanation: `Using \`x < max\` avoids counting duplicate max values as the second-largest.`,
        explanationHi: `\`x < max\` check duplicate max values ko skip karta hai.`,
        codeExample: `public int secondLargest(int[] arr) {
    int max = Integer.MIN_VALUE, second = Integer.MIN_VALUE;
    for (int x : arr) {
        if (x > max) {
            second = max;
            max = x;
        } else if (x > second && x < max) {
            second = x;
        }
    }
    return second;
}`,
        memoryHook: 'Single pass, two vars, guard with x < max.',
        hint: 'Track max and second in one loop without sorting.',
        tags: 'dsa,arrays,second-largest',
        difficulty: 'EASY',
      },
      {
        question: 'Find the second-smallest element in an array in a single pass.',
        answer: `Initialize \`min = Integer.MAX_VALUE\`, \`second = Integer.MAX_VALUE\`. For each \`x\`: if \`x < min\`, shift \`second = min; min = x;\` else if \`x < second && x > min\`, set \`second = x\`.

**Complexity:** **O(n) time**, **O(1) space**.`,
        answerHi: `\`min = MAX_VALUE\`, \`second = MAX_VALUE\` lo. Har element \`x\` par: \`x < min\` ho to \`second = min; min = x;\`, warna \`x < second && x > min\` par \`second = x\`.

**Complexity:** **O(n) time**, **O(1) space**.`,
        explanation: `Runs in one pass without sorting (\`O(n)\` vs \`O(n log n)\`).`,
        explanationHi: `Bina sort kiye ek hi pass me **O(n)** me answer milta hai.`,
        codeExample: `public int secondSmallest(int[] arr) {
    int min = Integer.MAX_VALUE, second = Integer.MAX_VALUE;
    for (int x : arr) {
        if (x < min) {
            second = min;
            min = x;
        } else if (x < second && x > min) {
            second = x;
        }
    }
    return second;
}`,
        memoryHook: 'Start at MAX_VALUE, shift min -> second on smaller element.',
        hint: 'Mirror the second-largest logic using Integer.MAX_VALUE.',
        tags: 'dsa,arrays,second-smallest',
        difficulty: 'EASY',
      },
      {
        question: 'Reverse an array in-place without using another array.',
        answer: `Use **Two Pointers** (\`l = 0\`, \`r = arr.length - 1\`) and swap \`arr[l]\` and \`arr[r]\` while \`l < r\`.

**Complexity:** **O(n) time**, **O(1) space**.`,
        answerHi: `**Two Pointers** (\`l = 0, r = n - 1\`) lagao aur \`l < r\` tak \`arr[l]\` aur \`arr[r]\` ko swap karte jao.

**Complexity:** **O(n) time**, **O(1) space**.`,
        explanation: `Zero extra array allocation — strictly in-place.`,
        explanationHi: `Koi extra array nahi lagta — pure in-place reversal.`,
        codeExample: `public void reverseArray(int[] arr) {
    int l = 0, r = arr.length - 1;
    while (l < r) {
        int tmp = arr[l];
        arr[l++] = arr[r];
        arr[r--] = tmp;
    }
}`,
        memoryHook: 'Swap arr[l++] and arr[r--] while l < r.',
        hint: 'Use two pointers starting at both ends.',
        tags: 'dsa,arrays,two-pointers,reverse',
        difficulty: 'EASY',
      },
      {
        question: 'Sort an array without using built-in sorting (Bubble Sort & Merge Sort).',
        answer: `- **Simple (O(n²)):** Bubble Sort / Selection Sort / Insertion Sort.
- **Interview Optimal (O(n log n)):** **Merge Sort** (divide array into halves, sort recursively, merge two sorted halves) or Quick Sort.

Always mention Merge Sort if the interviewer expects \`O(n log n)\`!`,
        answerHi: `- **Basic (O(n²)):** Bubble / Selection / Insertion Sort.
- **Interview Best (O(n log n)):** **Merge Sort** (array ko do halves me tod kar recursively sort aur merge karo).`,
        explanation: `Merge Sort guarantees \`O(n log n)\` worst-case time and is stable.`,
        explanationHi: `Merge Sort worst case me bhi **O(n log n)** deta hai aur stable sort hai.`,
        codeExample: `public void mergeSort(int[] arr, int l, int r) {
    if (l >= r) return;
    int m = l + (r - l) / 2;
    mergeSort(arr, l, m);
    mergeSort(arr, m + 1, r);
    int[] tmp = new int[r - l + 1];
    int i = l, j = m + 1, k = 0;
    while (i <= m && j <= r) tmp[k++] = arr[i] <= arr[j] ? arr[i++] : arr[j++];
    while (i <= m) tmp[k++] = arr[i++];
    while (j <= r) tmp[k++] = arr[j++];
    System.arraycopy(tmp, 0, arr, l, tmp.length);
}`,
        memoryHook: 'Know Bubble Sort for quick demo, Merge Sort for O(n log n) guaranteed!',
        hint: 'Split at midpoint m = l + (r - l) / 2 and merge sorted halves.',
        tags: 'dsa,arrays,sorting,merge-sort',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Remove duplicates from a sorted array in-place (and from an unsorted array).',
        answer: `- **Sorted array (O(n) time, O(1) space):** Two pointers — \`write = 1\`, scan \`i = 1..n-1\`; whenever \`arr[i] != arr[write - 1]\`, write \`arr[write++] = arr[i]\`.
- **Unsorted array (O(n) time, O(n) space):** Use a \`LinkedHashSet<Integer>\` to keep unique elements in original order.`,
        answerHi: `- **Sorted array (O(1) space):** Two pointers — \`write = 1\`; jab \`arr[i] != arr[write - 1]\` ho to \`arr[write++] = arr[i]\`.
- **Unsorted array:** \`LinkedHashSet\` use karke original order me duplicates hatao.`,
        explanation: `The sorted two-pointer pattern is LeetCode 26 (Remove Duplicates from Sorted Array).`,
        explanationHi: `Sorted array wala approach in-place hai aur \`write\` new unique length return karta hai.`,
        codeExample: `public int removeDuplicatesSorted(int[] arr) {
    if (arr.length == 0) return 0;
    int write = 1;
    for (int i = 1; i < arr.length; i++) {
        if (arr[i] != arr[write - 1]) {
            arr[write++] = arr[i];
        }
    }
    return write;
}`,
        memoryHook: 'Sorted -> write pointer; Unsorted -> LinkedHashSet.',
        hint: 'Use slow/fast pointers on a sorted array.',
        tags: 'dsa,arrays,duplicates,two-pointers',
        difficulty: 'EASY',
      },
      {
        question: 'Find duplicate elements in an array.',
        answer: `Use two \`HashSet<Integer>\`s (\`seen\` and \`duplicates\`). If \`!seen.add(x)\`, add \`x\` to \`duplicates\`.

**Complexity:** **O(n) time**, **O(n) space**.`,
        answerHi: `Do \`HashSet\` lo: \`seen\` aur \`duplicates\`. Jab \`!seen.add(x)\` ho (element pehle se tha), usse \`duplicates\` me daal do.

**Complexity:** **O(n) time**, **O(n) space**.`,
        explanation: `Using a \`Set\` for \`duplicates\` ensures an element appearing 3+ times is only listed once.`,
        explanationHi: `\`duplicates\` ko bhi Set rakhne se 3 baar aane wala element sirf 1 baar print hota hai.`,
        codeExample: `public Set<Integer> findDuplicates(int[] arr) {
    Set<Integer> seen = new HashSet<>();
    Set<Integer> dupes = new LinkedHashSet<>();
    for (int x : arr) {
        if (!seen.add(x)) dupes.add(x);
    }
    return dupes;
}`,
        memoryHook: 'if (!seen.add(x)) dupes.add(x).',
        hint: 'HashSet.add() returns false if the element is already present.',
        tags: 'dsa,arrays,duplicates,hashset',
        difficulty: 'EASY',
      },
      {
        question: 'Count the frequency of each element in an array.',
        answer: `Use \`Map<Integer, Integer>\` (\`HashMap\` or \`LinkedHashMap\`) and update \`map.put(x, map.getOrDefault(x, 0) + 1)\`.

**Complexity:** **O(n) time**, **O(n) space**.`,
        answerHi: `\`HashMap<Integer, Integer>\` lo aur har element par \`map.put(x, map.getOrDefault(x, 0) + 1)\` chalao.

**Complexity:** **O(n) time**, **O(n) space**.`,
        explanation: `Single pass frequency map is the building block for dozens of array interview questions.`,
        explanationHi: `Yeh HashMap frequency pattern bahut saare interview questions ka base hai.`,
        codeExample: `public Map<Integer, Integer> frequencyCount(int[] arr) {
    Map<Integer, Integer> freq = new LinkedHashMap<>();
    for (int x : arr) freq.put(x, freq.getOrDefault(x, 0) + 1);
    return freq;
}`,
        memoryHook: 'map.put(x, map.getOrDefault(x, 0) + 1).',
        hint: 'Use a HashMap with getOrDefault.',
        tags: 'dsa,arrays,frequency,hashmap',
        difficulty: 'EASY',
      },
      {
        question: 'Find common elements between two arrays.',
        answer: `Put elements of \`arr1\` into a \`HashSet\`. Loop over \`arr2\`: if \`set.contains(x)\`, add \`x\` to result set.

**Complexity:** **O(n + m) time**, **O(n) space**.`,
        answerHi: `\`arr1\` ko \`HashSet\` me daalo, phir \`arr2\` scan karo — jo element set me mile usse \`common\` set me add kar lo.

**Complexity:** **O(n + m) time**, **O(n) space**.`,
        explanation: `Using a smaller array for the \`HashSet\` minimizes memory usage.`,
        explanationHi: `Chhote array ka HashSet banana memory bachata hai.`,
        codeExample: `public Set<Integer> commonElements(int[] a, int[] b) {
    Set<Integer> set = new HashSet<>();
    for (int x : a) set.add(x);
    Set<Integer> common = new LinkedHashSet<>();
    for (int x : b) if (set.contains(x)) common.add(x);
    return common;
}`,
        memoryHook: 'Set from arr1 -> check arr2 with set.contains().',
        hint: 'Store first array in a HashSet for O(1) lookups.',
        tags: 'dsa,arrays,common-elements,hashset',
        difficulty: 'EASY',
      },
      {
        question: 'Find the Intersection of two arrays (unique vs with duplicates).',
        answer: `- **Unique Intersection (LC 349):** Put \`a\` in \`HashSet\`, check \`b\`, collect in result \`Set\`.
- **With Duplicates (LC 350):** Count frequencies of \`a\` in \`HashMap\`; for each \`x\` in \`b\`, if \`count > 0\`, add \`x\` and decrement count.

**Complexity:** **O(n + m) time**.`,
        answerHi: `- **Unique Intersection:** \`HashSet\` use karo.
- **Duplicates ke saath:** \`a\` ki frequency \`HashMap\` me rakho, aur \`b\` ke har element par agar \`count > 0\` ho to result me daal kar count \`-1\` kar do.`,
        explanation: `Mentioning both unique (Set) and frequency-preserving (Map) variants impresses interviewers.`,
        explanationHi: `Interview me dono variants (unique vs duplicate count) batana accha rehta hai.`,
        codeExample: `public List<Integer> intersectWithDuplicates(int[] a, int[] b) {
    Map<Integer, Integer> map = new HashMap<>();
    for (int x : a) map.put(x, map.getOrDefault(x, 0) + 1);
    List<Integer> res = new ArrayList<>();
    for (int x : b) {
        int c = map.getOrDefault(x, 0);
        if (c > 0) {
            res.add(x);
            map.put(x, c - 1);
        }
    }
    return res;
}`,
        memoryHook: 'Unique -> HashSet; With duplicates -> HashMap frequency decrement.',
        hint: 'Use a HashSet for unique intersection or HashMap if duplicates matter.',
        tags: 'dsa,arrays,intersection,hashmap,hashset',
        difficulty: 'EASY',
      },
      {
        question: 'Find the Union of two arrays.',
        answer: `Add all elements of both arrays into a \`HashSet<Integer>\` (or \`TreeSet\` if sorted output is needed).

**Complexity:** **O(n + m) time**, **O(n + m) space**.`,
        answerHi: `Dono arrays ke saare elements ek \`HashSet\` (ya sorted chahiye to \`TreeSet\`) me add kar do — duplicates automatically hat jayenge.

**Complexity:** **O(n + m) time**.`,
        explanation: `If both input arrays are already sorted, you can also merge them with Two Pointers in **O(1) extra space** (excluding output).`,
        explanationHi: `Agar dono arrays pehle se sorted hon to Two Pointers se bhi bina HashSet ke Union nikal sakte ho.`,
        codeExample: `public Set<Integer> unionArrays(int[] a, int[] b) {
    Set<Integer> union = new LinkedHashSet<>();
    for (int x : a) union.add(x);
    for (int x : b) union.add(x);
    return union;
}`,
        memoryHook: 'Add both arrays to LinkedHashSet (or TreeSet for sorted union).',
        hint: 'A Set automatically deduplicates elements across both arrays.',
        tags: 'dsa,arrays,union,hashset',
        difficulty: 'EASY',
      },
      {
        question: 'Move all zeros to the end of an array while preserving relative order of non-zeros.',
        answer: `Use a \`write = 0\` pointer. Scan \`i = 0..n-1\`: when \`arr[i] != 0\`, swap \`arr[write]\` and \`arr[i]\`, then increment \`write++\`.

**Complexity:** **O(n) time**, **O(1) space**.`,
        answerHi: `\`write = 0\` pointer rakho. Array scan karo: jab bhi \`arr[i] != 0\` mile, \`arr[write]\` aur \`arr[i]\` ko swap karke \`write++\` karo. Relative order maintain rahega!

**Complexity:** **O(n) time**, **O(1) space**.`,
        explanation: `Swapping in one pass avoids a second loop to fill trailing zeros.`,
        explanationHi: `Swap karne se ek hi pass me zeros end me aur non-zeros front me aa jaate hain.`,
        codeExample: `public void moveZerosToEnd(int[] arr) {
    int write = 0;
    for (int i = 0; i < arr.length; i++) {
        if (arr[i] != 0) {
            int tmp = arr[write];
            arr[write++] = arr[i];
            arr[i] = tmp;
        }
    }
}`,
        memoryHook: 'Non-zero? Swap with arr[write++]!',
        hint: 'Maintain a write index for the next non-zero position.',
        tags: 'dsa,arrays,two-pointers,move-zeros',
        difficulty: 'EASY',
      },
      {
        question: 'Move all negative numbers to one side of an array.',
        answer: `Use **Dutch National Flag / Partition** two pointers (\`left = 0\`): whenever \`arr[i] < 0\`, swap \`arr[i]\` with \`arr[left++]\`.

**Complexity:** **O(n) time**, **O(1) space**.`,
        answerHi: `Partition pointer \`left = 0\` rakho: jab bhi \`arr[i] < 0\` (negative) mile, \`arr[i]\` ko \`arr[left++]\` se swap kar do. Saare negatives left side aa jayenge!

**Complexity:** **O(n) time**, **O(1) space**.`,
        explanation: `This is the standard QuickSort partition step around pivot \`0\`.`,
        explanationHi: `Yeh QuickSort ka pivot-0 partition step hai — **O(n) time, O(1) space**.`,
        codeExample: `public void moveNegativesLeft(int[] arr) {
    int left = 0;
    for (int i = 0; i < arr.length; i++) {
        if (arr[i] < 0) {
            int tmp = arr[left];
            arr[left++] = arr[i];
            arr[i] = tmp;
        }
    }
}`,
        memoryHook: 'arr[i] < 0 -> swap with arr[left++].',
        hint: 'Partition around 0 using a left pointer.',
        tags: 'dsa,arrays,partition,two-pointers',
        difficulty: 'EASY',
      },
      {
        question: 'Rotate an array LEFT by K positions in-place.',
        answer: `Normalize \`k = k % n\`. Use the **3-Step Reversal Algorithm**:
1. Reverse \`[0, k - 1]\`
2. Reverse \`[k, n - 1]\`
3. Reverse \`[0, n - 1]\`

**Complexity:** **O(n) time**, **O(1) space**.`,
        answerHi: `\`k = k % n\` karo. Phir **3-Step Reversal**:
1. Reverse \`[0, k-1]\`
2. Reverse \`[k, n-1]\`
3. Reverse poora array \`[0, n-1]\`.

**Complexity:** **O(n) time**, **O(1) space**.`,
        explanation: `Example \`[1,2,3,4,5], k=2\`: \`[2,1, 5,4,3]\` → \`[3,4,5,1,2]\`.`,
        explanationHi: `\`[1,2,3,4,5], k=2\` → \`[2,1,5,4,3]\` → \`[3,4,5,1,2]\`.`,
        codeExample: `public void rotateLeft(int[] arr, int k) {
    int n = arr.length;
    if (n == 0) return;
    k %= n;
    reverse(arr, 0, k - 1);
    reverse(arr, k, n - 1);
    reverse(arr, 0, n - 1);
}
private void reverse(int[] a, int l, int r) {
    while (l < r) { int t = a[l]; a[l++] = a[r]; a[r--] = t; }
}`,
        memoryHook: 'Left Rotate K: rev(0, k-1), rev(k, n-1), rev(0, n-1).',
        hint: 'Normalize k % n and apply three array reversals.',
        tags: 'dsa,arrays,rotation,in-place',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Rotate an array RIGHT by K positions in-place.',
        answer: `Normalize \`k = k % n\`. Apply **3-Step Reversal**:
1. Reverse \`[0, n - 1]\`
2. Reverse \`[0, k - 1]\`
3. Reverse \`[k, n - 1]\`

**Complexity:** **O(n) time**, **O(1) space**.`,
        answerHi: `\`k = k % n\` karo. Phir **3-Step Reversal**:
1. Reverse poora array \`[0, n-1]\`
2. Reverse \`[0, k-1]\`
3. Reverse \`[k, n-1]\`.

**Complexity:** **O(n) time**, **O(1) space**.`,
        explanation: `Example \`[1,2,3,4,5], k=2\`: \`[5,4,3,2,1]\` → \`[4,5, 1,2,3]\`.`,
        explanationHi: `\`[1,2,3,4,5], k=2\` → \`[5,4,3,2,1]\` → \`[4,5,1,2,3]\`.`,
        codeExample: `public void rotateRight(int[] arr, int k) {
    int n = arr.length;
    if (n == 0) return;
    k %= n;
    reverse(arr, 0, n - 1);
    reverse(arr, 0, k - 1);
    reverse(arr, k, n - 1);
}`,
        memoryHook: 'Right Rotate K: rev(all), rev(0, k-1), rev(k, n-1).',
        hint: 'Reverse the whole array first, then reverse the first k and remaining n-k elements.',
        tags: 'dsa,arrays,rotation,in-place',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Find the Equilibrium Index of an array (where left sum == right sum).',
        answer: `Compute \`totalSum\`. Track \`leftSum = 0\`. At index \`i\`, \`rightSum = totalSum - leftSum - arr[i]\`. If \`leftSum == rightSum\`, return \`i\`; otherwise add \`arr[i]\` to \`leftSum\`.

**Complexity:** **O(n) time**, **O(1) space**.`,
        answerHi: `Pehle \`totalSum\` nikalo. Phir \`leftSum = 0\` rakh kar har index \`i\` par check karo: \`leftSum == totalSum - leftSum - arr[i]\`. Match mile to \`i\` return karo, warna \`leftSum += arr[i]\`.

**Complexity:** **O(n) time**, **O(1) space**.`,
        explanation: `Avoids creating prefix/suffix arrays, achieving **O(1) extra space**.`,
        explanationHi: `Extra prefix array ki jagah \`totalSum - leftSum - arr[i]\` se **O(1) space** me solve hota hai.`,
        codeExample: `public int equilibriumIndex(int[] arr) {
    int total = 0, left = 0;
    for (int x : arr) total += x;
    for (int i = 0; i < arr.length; i++) {
        if (left == total - left - arr[i]) return i;
        left += arr[i];
    }
    return -1;
}`,
        memoryHook: 'rightSum = total - left - arr[i]. Check left == rightSum.',
        hint: 'Compute totalSum once and maintain leftSum in a second pass.',
        tags: 'dsa,arrays,equilibrium,prefix-sum',
        difficulty: 'EASY',
      },
      {
        question: 'Find the Leaders in an array (elements strictly greater than all elements to their right).',
        answer: `Scan from **right to left** maintaining \`maxRight\`. The rightmost element is always a leader. Whenever \`arr[i] > maxRight\`, it is a leader and \`maxRight = arr[i]\`. Reverse the collected list at the end.

**Complexity:** **O(n) time**, **O(1) extra space**.`,
        answerHi: `Array ko **right-to-left** scan karo aur \`maxRight\` track karo. Last element hamesha leader hota hai. Jab bhi \`arr[i] > maxRight\` mile, woh leader hai — add karke \`maxRight = arr[i]\` update karo.

**Complexity:** **O(n) time**.`,
        explanation: `Right-to-left scanning avoids the \`O(n²)\` nested loop check.`,
        explanationHi: `Right-to-left scan se nested loop (\`O(n²)\`) ki zaroorat nahi padti.`,
        codeExample: `public List<Integer> findLeaders(int[] arr) {
    List<Integer> leaders = new ArrayList<>();
    int maxRight = Integer.MIN_VALUE;
    for (int i = arr.length - 1; i >= 0; i--) {
        if (arr[i] > maxRight) {
            leaders.add(arr[i]);
            maxRight = arr[i];
        }
    }
    Collections.reverse(leaders);
    return leaders;
}`,
        memoryHook: 'Scan right-to-left tracking maxRight!',
        hint: 'Walk backwards from the last index tracking the maximum seen so far.',
        tags: 'dsa,arrays,leaders',
        difficulty: 'EASY',
      },
      {
        question: 'Find the Majority Element in an array (appears > n/2 times) using Boyer-Moore Voting.',
        answer: `**Boyer-Moore Voting Algorithm:** Maintain \`candidate\` and \`count = 0\`. When \`count == 0\`, pick \`candidate = x\`. Increment \`count\` if \`x == candidate\`, else decrement \`count\`.

**Complexity:** **O(n) time**, **O(1) space**.`,
        answerHi: `**Boyer-Moore Voting Algorithm:** \`count == 0\` par \`candidate = x\` set karo. Agar \`x == candidate\` to \`count++\`, warna \`count--\`. End me \`candidate\` hi majority element hota hai!

**Complexity:** **O(n) time**, **O(1) space**.`,
        explanation: `Every non-majority element cancels out one occurrence of the majority element; since majority appears \`> n/2\` times, it always survives.`,
        explanationHi: `Majority element \`n/2\` se zyada baar aata hai, isliye saare cancellations ke baad bhi wahi bachta hai.`,
        codeExample: `public int majorityElement(int[] nums) {
    int candidate = 0, count = 0;
    for (int x : nums) {
        if (count == 0) candidate = x;
        count += (x == candidate) ? 1 : -1;
    }
    return candidate;
}`,
        memoryHook: 'count == 0 -> candidate = x; count += (x == candidate ? 1 : -1).',
        hint: 'Use Boyer-Moore Voting to achieve O(1) space.',
        tags: 'dsa,arrays,majority-element,boyer-moore',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Merge two sorted arrays into one sorted array.',
        answer: `Use **Two Pointers** (\`i = 0\` on \`a\`, \`j = 0\` on \`b\`): pick the smaller of \`a[i]\` and \`b[j]\` into \`res[k++]\`, then copy any remaining elements from \`a\` or \`b\`.

**Complexity:** **O(n + m) time**, **O(n + m) space**.`,
        answerHi: `**Two Pointers** (\`i = 0, j = 0\`) use karo: dono me se jo chhota ho \`res[k++]\` me daalo, aur end me bache hue elements copy kar do.

**Complexity:** **O(n + m) time**.`,
        explanation: `This is the exact merge step used in Merge Sort.`,
        explanationHi: `Yeh Merge Sort ka exact merge step hai.`,
        codeExample: `public int[] mergeSorted(int[] a, int[] b) {
    int[] res = new int[a.length + b.length];
    int i = 0, j = 0, k = 0;
    while (i < a.length && j < b.length) {
        res[k++] = (a[i] <= b[j]) ? a[i++] : b[j++];
    }
    while (i < a.length) res[k++] = a[i++];
    while (j < b.length) res[k++] = b[j++];
    return res;
}`,
        memoryHook: 'Two pointers i, j -> pick smaller, then drain leftovers.',
        hint: 'Compare a[i] and b[j] with two pointers.',
        tags: 'dsa,arrays,merge,two-pointers',
        difficulty: 'EASY',
      },
      {
        question: 'Find Subarrays with a Given Sum K (Count & Indices using Prefix Sum + HashMap).',
        answer: `Maintain running \`sum\` and \`Map<Integer, Integer> prefixCount\` initialized with \`{0: 1}\`. At each element, add \`prefixCount.getOrDefault(sum - k, 0)\` to \`ans\`, then increment \`prefixCount\` for \`sum\`. Works even with **negative numbers**!

**Complexity:** **O(n) time**, **O(n) space**.`,
        answerHi: `Running \`sum\` aur \`HashMap<Integer, Integer>\` (\`{0: 1}\`) rakho. Har element par \`sum - k\` map me kitni baar aaya hai woh \`ans\` me jodo, aur current \`sum\` ka count \`+1\` karo. Yeh **negative numbers** par bhi kaam karta hai!

**Complexity:** **O(n) time**, **O(n) space**.`,
        explanation: `Sliding window fails when negative numbers exist; Prefix Sum + HashMap (LC 560) handles positives, zeros, and negatives cleanly.`,
        explanationHi: `Negative numbers hone par Sliding Window fail ho jaata hai; Prefix Sum + HashMap (LC 560) sabhi cases me chalta hai.`,
        codeExample: `public int countSubarraysWithSum(int[] nums, int k) {
    Map<Integer, Integer> map = new HashMap<>();
    map.put(0, 1);
    int sum = 0, count = 0;
    for (int x : nums) {
        sum += x;
        count += map.getOrDefault(sum - k, 0);
        map.put(sum, map.getOrDefault(sum, 0) + 1);
    }
    return count;
}`,
        memoryHook: 'Prefix Sum + HashMap({0:1}): count += map.getOrDefault(sum - k, 0).',
        hint: 'Use Prefix Sum + HashMap so negative numbers also work.',
        tags: 'dsa,arrays,subarray-sum,prefix-sum,hashmap',
        difficulty: 'MEDIUM',
      },
    ],
  },
  {
    name: '31. DSA: String Coding Interview Questions',
    description:
      '17 classic string coding questions: first non-repeating/repeating char, duplicates, longest/shortest word, string rotation, permutations, compression, longest common prefix.',
    color: 'amber',
    icon: 'code',
    order: 31,
    category: 'DSA & Problem Solving',
    questions: [
      {
        question: 'Find the First Non-Repeating Character in a String (e.g. "swiss" → "w").',
        answer: `Count character frequencies in a \`LinkedHashMap<Character, Integer>\` (or \`int[256]\`), then scan to find the first character with frequency \`1\`.

**Complexity:** **O(n) time**, **O(1) space** (bounded charset).`,
        answerHi: `Pehle \`LinkedHashMap\` (ya \`int[256]\`) me har character ki frequency count karo, phir jo pehla character \`count == 1\` mile usse return karo.

**Complexity:** **O(n) time**.`,
        explanation: `\`LinkedHashMap\` preserves insertion order, so iterating its entries directly finds the first unique character.`,
        explanationHi: `\`LinkedHashMap\` order preserve karta hai isliye pehla \`1\` count wala character turant mil jaata hai.`,
        codeExample: `public Character firstNonRepeatingChar(String s) {
    Map<Character, Integer> map = new LinkedHashMap<>();
    for (char c : s.toCharArray()) map.put(c, map.getOrDefault(c, 0) + 1);
    for (var e : map.entrySet()) {
        if (e.getValue() == 1) return e.getKey();
    }
    return null;
}`,
        memoryHook: 'LinkedHashMap frequency count -> first entry with value == 1.',
        hint: 'Count frequencies first, then return the first character with count 1.',
        tags: 'dsa,strings,non-repeating,hashmap',
        difficulty: 'EASY',
      },
      {
        question: 'Find the First Repeating Character in a String (e.g. "abca" → "a").',
        answer: `Use a \`HashSet<Character>\` \`seen\`. Scan left to right: the first character for which \`!seen.add(c)\` is true is the first repeating character.

**Complexity:** **O(n) time**, **O(k) space**.`,
        answerHi: `\`HashSet<Character> seen\` lo aur left-to-right scan karo: jis character par \`!seen.add(c)\` mile, wahi pehla repeating character hai!

**Complexity:** **O(n) time**.`,
        explanation: `Single pass with \`HashSet.add()\`.`,
        explanationHi: `Ek hi pass me \`!seen.add(c)\` se answer mil jaata hai.`,
        codeExample: `public Character firstRepeatingChar(String s) {
    Set<Character> seen = new HashSet<>();
    for (char c : s.toCharArray()) {
        if (!seen.add(c)) return c;
    }
    return null;
}`,
        memoryHook: 'Single pass HashSet: first !seen.add(c).',
        hint: 'Insert characters into a HashSet until add() returns false.',
        tags: 'dsa,strings,repeating,hashset',
        difficulty: 'EASY',
      },
      {
        question: 'Remove Duplicate Characters from a String while preserving order (e.g. "programming" → "progamin").',
        answer: `Use a \`boolean[256]\` (or \`LinkedHashSet<Character>\`) and a \`StringBuilder\`. Append \`c\` only if not seen yet.

**Complexity:** **O(n) time**, **O(1) space**.`,
        answerHi: `\`boolean[256] seen\` (ya \`LinkedHashSet\`) aur \`StringBuilder\` lo: agar character pehli baar aaya hai to append karo aur \`seen\` mark kar do.

**Complexity:** **O(n) time**.`,
        explanation: `\`StringBuilder\` avoids \`O(n²)\` string concatenation inside the loop.`,
        explanationHi: `Loop me \`StringBuilder\` use karne se \`O(n²)\` concatenation nahi hota.`,
        codeExample: `public String removeDuplicateChars(String s) {
    boolean[] seen = new boolean[256];
    StringBuilder sb = new StringBuilder();
    for (char c : s.toCharArray()) {
        if (!seen[c]) {
            seen[c] = true;
            sb.append(c);
        }
    }
    return sb.toString();
}`,
        memoryHook: 'boolean[256] seen + StringBuilder.',
        hint: 'Track seen characters and build the result with StringBuilder.',
        tags: 'dsa,strings,duplicates',
        difficulty: 'EASY',
      },
      {
        question: 'Find Duplicate Characters in a String (characters appearing > 1 time).',
        answer: `Build a frequency \`Map<Character, Integer>\` and collect characters whose count \`> 1\`.

**Complexity:** **O(n) time**, **O(k) space**.`,
        answerHi: `\`HashMap\` me character frequency count karo aur jinke count \`> 1\` hon unhe return/print karo.

**Complexity:** **O(n) time**.`,
        explanation: `Returns each duplicate character with its frequency.`,
        explanationHi: `Har duplicate character aur uska count mil jaata hai.`,
        codeExample: `public List<Character> duplicateChars(String s) {
    Map<Character, Integer> freq = new LinkedHashMap<>();
    for (char c : s.toCharArray()) freq.put(c, freq.getOrDefault(c, 0) + 1);
    List<Character> res = new ArrayList<>();
    for (var e : freq.entrySet()) if (e.getValue() > 1) res.add(e.getKey());
    return res;
}`,
        memoryHook: 'Frequency map -> filter count > 1.',
        hint: 'Count characters in a map and filter entries > 1.',
        tags: 'dsa,strings,duplicates,hashmap',
        difficulty: 'EASY',
      },
      {
        question: 'Find the Frequency of Each Word in a Sentence.',
        answer: `Normalize/trim the string, split on \`"\\\\s+"\`, and count each word in a \`HashMap<String, Integer>\` (or \`LinkedHashMap\`).

**Complexity:** **O(n) time**, **O(w) space**.`,
        answerHi: `Sentence ko \`trim().split("\\\\s+")\` se words me todo aur \`HashMap<String, Integer>\` me har word ka count store karo.

**Complexity:** **O(n) time**.`,
        explanation: `Convert to lowercase if case-insensitive counting is desired (\`w.toLowerCase()\`).`,
        explanationHi: `Case-insensitive count chahiye to \`toLowerCase()\` use karein.`,
        codeExample: `public Map<String, Integer> wordFrequency(String s) {
    Map<String, Integer> map = new LinkedHashMap<>();
    if (s == null || s.trim().isEmpty()) return map;
    for (String w : s.trim().split("\\\\s+")) {
        map.put(w, map.getOrDefault(w, 0) + 1);
    }
    return map;
}`,
        memoryHook: 'trim().split("\\\\s+") -> HashMap frequency.',
        hint: 'Split by whitespace regex and count into a HashMap.',
        tags: 'dsa,strings,words,frequency,hashmap',
        difficulty: 'EASY',
      },
      {
        question: 'Find the Longest Word in a Sentence.',
        answer: `Split by \`"\\\\s+"\`, iterate through words, and track the word with maximum \`word.length()\`.

**Complexity:** **O(n) time**.`,
        answerHi: `\`split("\\\\s+")\` se saare words nikalo aur jiska \`length()\` sabse bada ho usse track kar lo.

**Complexity:** **O(n) time**.`,
        explanation: `Strip punctuation if needed before measuring length.`,
        explanationHi: `Sabse lambi length wala word store karke return karo.`,
        codeExample: `public String longestWord(String s) {
    String longest = "";
    for (String w : s.trim().split("\\\\s+")) {
        if (w.length() > longest.length()) longest = w;
    }
    return longest;
}`,
        memoryHook: 'Split -> track w.length() > longest.length().',
        hint: 'Compare lengths while iterating split words.',
        tags: 'dsa,strings,longest-word',
        difficulty: 'EASY',
      },
      {
        question: 'Find the Shortest Word in a Sentence.',
        answer: `Split by \`"\\\\s+"\`, initialize \`shortest = words[0]\`, and update whenever \`w.length() < shortest.length()\`.

**Complexity:** **O(n) time**.`,
        answerHi: `\`split("\\\\s+")\` karke \`shortest = words[0]\` rakho, aur jis word ki length usse kam ho usse update kar do.

**Complexity:** **O(n) time**.`,
        explanation: `Guard against empty input strings first.`,
        explanationHi: `Empty string check pehle zaroor lagayein.`,
        codeExample: `public String shortestWord(String s) {
    if (s == null || s.trim().isEmpty()) return "";
    String[] words = s.trim().split("\\\\s+");
    String shortest = words[0];
    for (String w : words) {
        if (w.length() < shortest.length()) shortest = w;
    }
    return shortest;
}`,
        memoryHook: 'Initialize shortest = words[0], update on smaller length.',
        hint: 'Start with the first word and compare lengths.',
        tags: 'dsa,strings,shortest-word',
        difficulty: 'EASY',
      },
      {
        question: 'Check whether Two Strings are Rotations of Each Other (e.g. "abcd" & "cdab" → true).',
        answer: `Two strings \`s1\` and \`s2\` are rotations of each other iff \`s1.length() == s2.length()\` AND \`(s1 + s1).contains(s2)\`.

**Complexity:** **O(n) time**, **O(n) space**.`,
        answerHi: `Do strings \`s1\` aur \`s2\` tabhi rotation hongi jab unki **length equal ho** aur **\`(s1 + s1).contains(s2)\`** true ho!

**Complexity:** **O(n) time**.`,
        explanation: `Concatenating \`s1 + s1\` (e.g. \`"abcdabcd"\`) contains every possible rotation of \`s1\` as a contiguous substring (\`"bcda"\`, \`"cdab"\`, \`"dabc"\`).`,
        explanationHi: `\`"abcd" + "abcd" = "abcdabcd"\` ke andar \`s1\` ki saari rotations substring ke roop me aa jaati hain!`,
        codeExample: `public boolean areRotations(String s1, String s2) {
    return s1.length() == s2.length() && (s1 + s1).contains(s2);
}`,
        memoryHook: 's1.length() == s2.length() && (s1 + s1).contains(s2)!',
        hint: 'Concatenate s1 with itself and check if s2 is a substring.',
        tags: 'dsa,strings,rotation',
        difficulty: 'EASY',
      },
      {
        question: 'Find all Permutations of a String using Backtracking.',
        answer: `Use recursion + backtracking: swap index \`idx\` with each index \`i = idx..n-1\`, recurse on \`idx + 1\`, and swap back (undo) after returning. Base case \`idx == n\` adds the permutation.

**Complexity:** **O(n · n!) time**, **O(n) recursion space**.`,
        answerHi: `Backtracking use karo: har position \`idx\` par \`i = idx..n-1\` ke characters swap karo, \`idx + 1\` par recurse karo, aur wapas aate waqt swap undo kar do.

**Complexity:** **O(n · n!) time**.`,
        explanation: `For a string of length \`n\`, there are \`n!\` permutations (e.g. \`"abc"\` → 6 permutations).`,
        explanationHi: `\`n\` length ki string ke \`n!\` permutations bante hain.`,
        codeExample: `public List<String> permuteString(String s) {
    List<String> res = new ArrayList<>();
    backtrack(s.toCharArray(), 0, res);
    return res;
}
private void backtrack(char[] arr, int idx, List<String> res) {
    if (idx == arr.length) { res.add(new String(arr)); return; }
    for (int i = idx; i < arr.length; i++) {
        char t = arr[idx]; arr[idx] = arr[i]; arr[i] = t;
        backtrack(arr, idx + 1, res);
        t = arr[idx]; arr[idx] = arr[i]; arr[i] = t;
    }
}`,
        memoryHook: 'Swap -> Recurse(idx + 1) -> Swap back!',
        hint: 'Swap each character into position idx, recurse, and backtrack.',
        tags: 'dsa,strings,permutations,backtracking,recursion',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Reverse a String using Recursion.',
        answer: `Base case: \`if (s.length() <= 1) return s;\`. Recursive step: \`return reverse(s.substring(1)) + s.charAt(0);\`.

**Complexity:** **O(n²) time** (due to substring/concat) or **O(n)** with \`char[]\` two-pointer recursion.`,
        answerHi: `Base case: \`if (s.length() <= 1) return s;\`. Recursive step: \`reverse(s.substring(1)) + s.charAt(0)\` (ya \`char[]\` par \`l, r\` pointers se **O(n)**).`,
        explanation: `Using \`char[]\` with \`(arr, l + 1, r - 1)\` runs in true **O(n) time**.`,
        explanationHi: `\`char[]\` aur \`l, r\` index ke saath recursion **O(n)** time me chalta hai.`,
        codeExample: `public String reverseRec(String s) {
    if (s.length() <= 1) return s;
    return reverseRec(s.substring(1)) + s.charAt(0);
}`,
        memoryHook: 'reverse(s.substring(1)) + s.charAt(0).',
        hint: 'Take the first character and append it after reversing the rest.',
        tags: 'dsa,strings,recursion,reverse',
        difficulty: 'EASY',
      },
      {
        question: 'Remove all Whitespaces from a String (without and with regex).',
        answer: `1. **Built-in regex:** \`s.replaceAll("\\\\s+", "")\`
2. **Manual O(n) loop:** Append \`c\` to \`StringBuilder\` only when \`!Character.isWhitespace(c)\`.

**Complexity:** **O(n) time**, **O(n) space**.`,
        answerHi: `1. **Regex:** \`s.replaceAll("\\\\s+", "")\`
2. **Manual loop:** \`!Character.isWhitespace(c)\` hone par \`StringBuilder\` me append karo.`,
        explanation: `The manual \`StringBuilder\` loop avoids regex compilation overhead in tight loops.`,
        explanationHi: `Manual loop regex compile karne ka overhead bachata hai.`,
        codeExample: `public String removeSpaces(String s) {
    StringBuilder sb = new StringBuilder();
    for (char c : s.toCharArray()) {
        if (!Character.isWhitespace(c)) sb.append(c);
    }
    return sb.toString();
}`,
        memoryHook: 'replaceAll("\\\\s+", "") or !Character.isWhitespace(c).',
        hint: 'Filter out whitespace characters into a StringBuilder.',
        tags: 'dsa,strings,whitespace',
        difficulty: 'EASY',
      },
      {
        question: 'Count Vowels and Consonants in a String.',
        answer: `Lowercase the string. For each character \`c\`: ignore non-letters (\`c < 'a' || c > 'z'\`); if \`"aeiou".indexOf(c) >= 0\`, increment \`vowels\`; else increment \`consonants\`.

**Complexity:** **O(n) time**, **O(1) space**.`,
        answerHi: `String ko lowercase karo. Har letter (\`'a' <= c <= 'z'\`) par check karo: agar \`"aeiou".indexOf(c) >= 0\` to \`vowels++\`, warna \`consonants++\`. Spaces/digits ignore karo.`,
        explanation: `Checking \`c >= 'a' && c <= 'z'\` prevents spaces, digits, and punctuation from being counted as consonants!`,
        explanationHi: `\`c >= 'a' && c <= 'z'\` check lagana zaroori hai taaki spaces/symbols consonants me na ginen.`,
        codeExample: `public int[] countVowelsConsonants(String s) {
    int v = 0, c = 0;
    for (char ch : s.toLowerCase().toCharArray()) {
        if (ch >= 'a' && ch <= 'z') {
            if ("aeiou".indexOf(ch) >= 0) v++;
            else c++;
        }
    }
    return new int[] { v, c };
}`,
        memoryHook: 'Filter letters a-z first -> vowel if in "aeiou", else consonant.',
        hint: 'Only count alphabetic characters and check against aeiou.',
        tags: 'dsa,strings,vowels,consonants',
        difficulty: 'EASY',
      },
      {
        question: 'Find the Most Frequent Character in a String.',
        answer: `Count character frequencies in \`int[256]\` (or \`HashMap\`), and track the character with the highest count.

**Complexity:** **O(n) time**, **O(1) space**.`,
        answerHi: `\`int[256]\` ya \`HashMap\` me har character ki frequency count karo aur jis character ka count maximum ho usse return karo.

**Complexity:** **O(n) time**.`,
        explanation: `Tie-breaking: \`>\` keeps the first-occurring max character.`,
        explanationHi: `\`>\` use karne se tie hone par pehla max character milta hai.`,
        codeExample: `public char mostFrequentChar(String s) {
    int[] freq = new int[256];
    char best = s.charAt(0);
    int max = 0;
    for (char c : s.toCharArray()) {
        freq[c]++;
        if (freq[c] > max) {
            max = freq[c];
            best = c;
        }
    }
    return best;
}`,
        memoryHook: 'Increment freq[c] and update max/best on the fly.',
        hint: 'Maintain a frequency array and track the character with max count.',
        tags: 'dsa,strings,frequency,max',
        difficulty: 'EASY',
      },
      {
        question: 'Replace Spaces with Special Characters (e.g. "%20" or "_").',
        answer: `Iterate characters with a \`StringBuilder\`: if \`c == ' '\`, append the replacement token (e.g. \`"%20"\`); otherwise append \`c\`. (Or \`s.replace(" ", "%20")\`).

**Complexity:** **O(n) time**, **O(n) space**.`,
        answerHi: `\`StringBuilder\` me loop chalao: jab \`c == ' '\` mile to replacement string (jaise \`"%20"\` ya \`"_"\`) append karo, warna \`c\`.`,
        explanation: `In-place backward fill (CTCI URLify) can also be used on a \`char[]\` with trailing buffer.`,
        explanationHi: `\`s.replace(" ", replacement)\` ya \`StringBuilder\` dono **O(n)** me kaam karte hain.`,
        codeExample: `public String replaceSpaces(String s, String token) {
    StringBuilder sb = new StringBuilder();
    for (char c : s.toCharArray()) {
        sb.append(c == ' ' ? token : c);
    }
    return sb.toString();
}`,
        memoryHook: 'c == " " ? token : c inside StringBuilder.',
        hint: 'Build the new string with StringBuilder.',
        tags: 'dsa,strings,urlify,replace',
        difficulty: 'EASY',
      },
      {
        question: 'Check whether a String contains Only Digits (e.g. "12345" → true, "12a4" → false).',
        answer: `Return \`false\` if null or empty. Loop through every char and verify \`Character.isDigit(c)\` (or \`c >= '0' && c <= '9'\`).

**Complexity:** **O(n) time**, **O(1) space**.`,
        answerHi: `Empty/null string par \`false\` return karo. Har character par check karo \`c >= '0' && c <= '9'\` (ya \`Character.isDigit(c)\`).

**Complexity:** **O(n) time**, **O(1) space**.`,
        explanation: `Using \`c >= '0' && c <= '9'\` checks ASCII digits specifically (whereas \`Character.isDigit\` also accepts Unicode digits).`,
        explanationHi: `\`c >= '0' && c <= '9'\` ASCII digits check karta hai aur regex se fast hota hai.`,
        codeExample: `public boolean containsOnlyDigits(String s) {
    if (s == null || s.isEmpty()) return false;
    for (char c : s.toCharArray()) {
        if (c < '0' || c > '9') return false;
    }
    return true;
}`,
        memoryHook: 'Empty -> false; any char outside 0..9 -> false.',
        hint: 'Check every character is between 0 and 9.',
        tags: 'dsa,strings,digits,validation',
        difficulty: 'EASY',
      },
      {
        question: 'Find the Longest Common Prefix among an array of strings (LC 14).',
        answer: `Start with \`prefix = strs[0]\`. For each remaining string \`s\`, while \`!s.startsWith(prefix)\`, shrink \`prefix = prefix.substring(0, prefix.length() - 1)\`.

**Complexity:** **O(S) time** (\`S\` = total chars), **O(1) extra space**.`,
        answerHi: `\`prefix = strs[0]\` maano. Baaki har string \`s\` par jab tak \`!s.startsWith(prefix)\`, \`prefix\` ka last character kaat-te jao!

**Complexity:** **O(S) time**, **O(1) space**.`,
        explanation: `Example \`["flower", "flow", "flight"]\`: \`"flower"\` shrinks to \`"flow"\`, then to \`"fl"\`.`,
        explanationHi: `\`"flower"\` → \`"flow"\` → \`"fl"\`.`,
        codeExample: `public String longestCommonPrefix(String[] strs) {
    if (strs.length == 0) return "";
    String prefix = strs[0];
    for (int i = 1; i < strs.length; i++) {
        while (!strs[i].startsWith(prefix)) {
            prefix = prefix.substring(0, prefix.length() - 1);
            if (prefix.isEmpty()) return "";
        }
    }
    return prefix;
}`,
        memoryHook: 'Start with strs[0], shrink until strs[i].startsWith(prefix).',
        hint: 'Progressively shorten the candidate prefix against each string.',
        tags: 'dsa,strings,prefix,leetcode',
        difficulty: 'EASY',
      },
      {
        question: 'Compress a String (Run-Length Encoding, e.g. "aaabbc" → "a3b2c1").',
        answer: `Scan with \`i = 0..n-1\`, counting consecutive equal characters (\`count\`), then append \`char\` + \`count\` to \`StringBuilder\`.

**Complexity:** **O(n) time**, **O(n) space**.`,
        answerHi: `Loop chalao aur consecutive same characters ka \`count\` gino; group khatam hone par \`char + count\` ko \`StringBuilder\` me append kar do.

**Complexity:** **O(n) time**.`,
        explanation: `For \`"aaabbc"\` → \`"a3b2c1"\`. (If the problem asks to return original when compressed isn't shorter, compare lengths at the end).`,
        explanationHi: `\`"aaabbc"\` → \`"a3b2c1"\`.`,
        codeExample: `public String compressString(String s) {
    if (s.isEmpty()) return "";
    StringBuilder sb = new StringBuilder();
    int count = 1;
    for (int i = 1; i <= s.length(); i++) {
        if (i < s.length() && s.charAt(i) == s.charAt(i - 1)) {
            count++;
        } else {
            sb.append(s.charAt(i - 1)).append(count);
            count = 1;
        }
    }
    return sb.toString();
}`,
        memoryHook: 'Count consecutive chars; on change (or end) append char + count.',
        hint: 'Track consecutive character run length and flush on mismatch.',
        tags: 'dsa,strings,compression,rle',
        difficulty: 'EASY',
      },
    ],
  },
]
