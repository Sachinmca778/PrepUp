import type { SeedTopic } from './types'

export const dsaBasics: SeedTopic[] = [
  {
    name: '10. DSA: Coding Fundamentals (Numbers, Strings & Arrays)',
    description:
      '23 essential coding interview fundamentals: numbers, primes, Armstrong, Fibonacci, strings, anagrams, arrays, LCM/HCF in English & Hinglish with Java solutions.',
    color: 'amber',
    icon: 'code',
    order: 10,
    category: 'DSA & Problem Solving',
    questions: [
      {
        question: 'Reverse a Number — given an integer n, reverse its digits (e.g. 1234 → 4321).',
        answer: `Extract the last digit with \`n % 10\`, append it via \`rev = rev * 10 + digit\`, and shrink \`n\` with \`n / 10\` until \`n == 0\`.

**Complexity:** **O(d) time** (where \`d\` is number of digits), **O(1) space**.`,
        answerHi: `\`n % 10\` se last digit nikalo, \`rev = rev * 10 + digit\` me jodo, aur \`n = n / 10\` se number chhota karte jao jab tak \`n == 0\` na ho jaaye.

**Complexity:** **O(d) time** (\`d\` = digits), **O(1) space**.`,
        explanation: `### Dry Run for \`n = 123\`
1. \`digit = 123 % 10 = 3\`, \`rev = 0 * 10 + 3 = 3\`, \`n = 12\`
2. \`digit = 12 % 10 = 2\`, \`rev = 3 * 10 + 2 = 32\`, \`n = 1\`
3. \`digit = 1 % 10 = 1\`, \`rev = 32 * 10 + 1 = 321\`, \`n = 0\` → return \`321\`.

*Note:* If negative numbers are allowed, preserve the sign or work on \`Math.abs(n)\` (and watch for 32-bit overflow).`,
        explanationHi: `### Dry Run (\`n = 123\`)
1. \`digit = 123 % 10 = 3\`, \`rev = 0 * 10 + 3 = 3\`, \`n = 12\`
2. \`digit = 12 % 10 = 2\`, \`rev = 3 * 10 + 2 = 32\`, \`n = 1\`
3. \`digit = 1 % 10 = 1\`, \`rev = 32 * 10 + 1 = 321\`, \`n = 0\` → return \`321\`.

*Tip:* Negative number ho to \`n != 0\` loop Java me negative modulo ke saath bhi kaam karta hai!`,
        codeExample: `public int reverseNumber(int n) {
    int rev = 0;
    while (n != 0) {
        int digit = n % 10;
        rev = rev * 10 + digit;
        n /= 10;
    }
    return rev;
}`,
        memoryHook: 'Pop last digit (% 10), push to rev (* 10 + digit), chop n (/ 10).',
        hint: 'Use modulo 10 to get the last digit and integer division by 10 to remove it.',
        tags: 'dsa,fundamentals,numbers,reverse',
        difficulty: 'EASY',
      },
      {
        question: 'Find Palindrome Number — check whether an integer reads the same backward and forward (e.g. 121 → true, 123 → false).',
        answer: `Negative numbers are not palindromes. Save \`original = n\`, reverse \`n\` into \`rev\`, and check \`original == rev\`.

**Complexity:** **O(d) time**, **O(1) space**.`,
        answerHi: `Negative numbers palindrome nahi hote. \`original = n\` save karo, \`n\` ko reverse karke \`rev\` banao, aur check karo \`original == rev\`.

**Complexity:** **O(d) time**, **O(1) space**.`,
        explanation: `### Why save \`original\`?
Because the \`while\` loop reduces \`n\` to \`0\`. Comparing \`rev == n\` at the end would always compare against \`0\`!
- \`121\` → \`rev = 121\` → \`121 == 121\` → \`true\`.
- \`-121\` → \`false\` (because of the \`-\` sign).`,
        explanationHi: `### \`original\` kyun save karte hain?
Kyunki loop ke end me \`n\` zero ho jaata hai! Isliye original value ko pehle \`original\` variable me store karke end me \`original == rev\` check karte hain.
- \`121\` → \`rev = 121\` → \`true\`
- \`-121\` → \`false\``,
        codeExample: `public boolean isPalindrome(int n) {
    if (n < 0) return false;
    int original = n;
    int rev = 0;
    while (n > 0) {
        rev = rev * 10 + (n % 10);
        n /= 10;
    }
    return original == rev;
}`,
        memoryHook: 'Save original before destroying n in the reverse loop!',
        hint: 'Reverse the number and compare with the original value; return false if n < 0.',
        tags: 'dsa,fundamentals,numbers,palindrome',
        difficulty: 'EASY',
      },
      {
        question: 'Find Prime Number — check if a given integer n is prime.',
        answer: `Numbers \`<= 1\` are not prime. Check divisibility from \`i = 2\` up to \`sqrt(n)\` (\`i * i <= n\`). If any \`n % i == 0\`, return \`false\`; otherwise \`true\`.

**Complexity:** **O(sqrt(n)) time**, **O(1) space**.`,
        answerHi: `\`n <= 1\` prime nahi hota. \`i = 2\` se \`i * i <= n\` (\`sqrt(n)\`) tak check karo: agar kisi \`i\` se \`n % i == 0\` ho jaaye to \`false\`, warna \`true\`.

**Complexity:** **O(sqrt(n)) time**, **O(1) space**.`,
        explanation: `### Why only up to \`sqrt(n)\`?
Factors come in pairs \`(a, b)\` where \`a * b = n\`. If \`n\` has a factor greater than \`sqrt(n)\`, it must also have a smaller pair factor \`<= sqrt(n)\`. So checking up to \`i * i <= n\` is sufficient and much faster than \`O(n)\`.`,
        explanationHi: `### Sirf \`sqrt(n)\` tak kyun check karte hain?
Har factor pair \`(a, b)\` me kam se kam ek number \`<= sqrt(n)\` zaroor hota hai. Isliye \`2\` se \`n-1\` tak jaane ki jagah sirf \`i * i <= n\` tak check karna kaafi hota hai.`,
        codeExample: `public boolean isPrime(int n) {
    if (n <= 1) return false;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) return false;
    }
    return true;
}`,
        memoryHook: 'n <= 1 is NOT prime. Loop i = 2 while i * i <= n.',
        hint: 'You only need to test divisors up to the square root of n.',
        tags: 'dsa,fundamentals,numbers,prime,math',
        difficulty: 'EASY',
      },
      {
        question: 'Find Armstrong Number — check if a number equals the sum of its digits each raised to the power of total digits (e.g. 153 = 1³ + 5³ + 3³).',
        answer: `1. Count total digits \`d\` in \`n\`.
2. Extract each digit and add \`Math.pow(digit, d)\` to \`sum\`.
3. Return \`sum == original\`.

**Complexity:** **O(d) time**, **O(1) space**.`,
        answerHi: `1. Pehle \`n\` ke total digits \`d\` count karo.
2. Har digit nikal kar \`Math.pow(digit, d)\` ko \`sum\` me add karo.
3. End me check karo \`sum == original\`.

**Complexity:** **O(d) time**, **O(1) space**.`,
        explanation: `### Examples
- \`153\` (3 digits): \`1^3 + 5^3 + 3^3 = 1 + 125 + 27 = 153\` → **Armstrong!**
- \`9474\` (4 digits): \`9^4 + 4^4 + 7^4 + 4^4 = 6561 + 256 + 2401 + 256 = 9474\` → **Armstrong!**`,
        explanationHi: `### Examples
- \`153\` (3 digits): \`1³ + 5³ + 3³ = 1 + 125 + 27 = 153\` → **Armstrong!**
- \`9474\` (4 digits): \`9⁴ + 4⁴ + 7⁴ + 4⁴ = 9474\` → **Armstrong!**
*(Common mistake: sirf cube karna; sahi tarika hai total digits ki power lagana).*`,
        codeExample: `public boolean isArmstrong(int n) {
    if (n < 0) return false;
    int original = n;
    int digits = String.valueOf(n).length();
    int sum = 0;
    while (n > 0) {
        int d = n % 10;
        sum += (int) Math.pow(d, digits);
        n /= 10;
    }
    return sum == original;
}`,
        memoryHook: 'Sum of (each digit ^ totalDigits) == original.',
        hint: 'First find the number of digits d, then sum digit^d.',
        tags: 'dsa,fundamentals,numbers,armstrong',
        difficulty: 'EASY',
      },
      {
        question: 'Find Odd or Even Number — check whether a number is even or odd (using modulo and bitwise AND).',
        answer: `1. **Modulo method:** \`n % 2 == 0\` → Even, else Odd.
2. **Bitwise method (fastest):** \`(n & 1) == 0\` → Even, else Odd (checks the least significant bit).

**Complexity:** **O(1) time**, **O(1) space**.`,
        answerHi: `1. **Modulo tareeka:** \`n % 2 == 0\` → Even, warna Odd.
2. **Bitwise tareeka (interview bonus):** \`(n & 1) == 0\` → Even, warna Odd (last binary bit check karta hai).

**Complexity:** **O(1) time**, **O(1) space**.`,
        explanation: `Every even number ends with \`0\` in binary (e.g. \`4 = 100\`, \`6 = 110\`), and every odd number ends with \`1\` (e.g. \`5 = 101\`). So \`n & 1\` directly isolates the last bit!`,
        explanationHi: `Binary me har even number ke end me \`0\` hota hai (\`4 = 100\`) aur har odd number ke end me \`1\` (\`5 = 101\`). Isliye \`(n & 1) == 0\` bina division ke even/odd bata deta hai.`,
        codeExample: `public String oddOrEven(int n) {
    return (n & 1) == 0 ? "Even" : "Odd";
    // Or: return (n % 2 == 0) ? "Even" : "Odd";
}`,
        memoryHook: 'n % 2 == 0 or (n & 1) == 0 -> Even!',
        hint: 'Check remainder when divided by 2, or test the last bit with & 1.',
        tags: 'dsa,fundamentals,numbers,bitwise,even-odd',
        difficulty: 'EASY',
      },
      {
        question: 'Swap Two Numbers Without Using a Third Variable.',
        answer: `Two standard ways without a temporary variable:
1. **Arithmetic (Add/Sub):**
   \`a = a + b; b = a - b; a = a - b;\` *(watch out for integer overflow if a+b is huge)*.
2. **Bitwise XOR (Best — no overflow!):**
   \`a = a ^ b; b = a ^ b; a = a ^ b;\`

**Complexity:** **O(1) time**, **O(1) space**.`,
        answerHi: `Bina third variable ke 2 popular tareeke hain:
1. **Arithmetic (\`+\` / \`-\`):** \`a = a + b; b = a - b; a = a - b;\` *(bade numbers par overflow ho sakta hai)*.
2. **Bitwise XOR (\`^\`, Best):** \`a = a ^ b; b = a ^ b; a = a ^ b;\` *(zero overflow risk!)*.

**Complexity:** **O(1) time**, **O(1) space**.`,
        explanation: `### Dry Run with XOR (\`a = 5, b = 3\`)
- \`a = 5 ^ 3\`
- \`b = (5 ^ 3) ^ 3 = 5\` (since \`x ^ x = 0\` and \`x ^ 0 = x\`)
- \`a = (5 ^ 3) ^ 5 = 3\`
Swapped cleanly: \`a = 3, b = 5\`!`,
        explanationHi: `### Dry Run (\`a = 5, b = 3\`)
- \`a = a + b\` → \`8\`
- \`b = a - b\` → \`8 - 3 = 5\`
- \`a = a - b\` → \`8 - 5 = 3\`
XOR me \`x ^ x = 0\` property use hoti hai aur overflow bhi nahi hota.`,
        codeExample: `public void swapWithoutTemp(int a, int b) {
    // Method 1: XOR (no overflow)
    a = a ^ b;
    b = a ^ b;
    a = a ^ b;
    System.out.println("a = " + a + ", b = " + b);
}`,
        memoryHook: 'XOR 3 times: a ^= b; b = a ^ b; a ^= b — zero temp variable, zero overflow!',
        hint: 'Use either addition/subtraction or 3 XOR operations.',
        tags: 'dsa,fundamentals,swap,bitwise,xor',
        difficulty: 'EASY',
      },
      {
        question: 'Find Factorial of a Number (Iterative & Recursive).',
        answer: `Factorial of \`n\` (\`n!\`) is the product of all positive integers \`1 * 2 * ... * n\` (with \`0! = 1\`).
- **Iterative (Best for space):** Multiply \`fact *= i\` from \`2\` to \`n\`. **O(n) time, O(1) space**.
- **Recursive:** \`n * factorial(n - 1)\` with base case \`n <= 1 -> 1\`. **O(n) time, O(n) stack space**.`,
        answerHi: `\`n!\` ka matlab hai \`1 * 2 * ... * n\` (\`0! = 1\`).
- **Iterative (Best):** \`2\` se \`n\` tak \`fact *= i\` multiply karo. **O(n) time, O(1) space**.
- **Recursive:** \`return n * factorial(n - 1)\` (base case \`n <= 1\` par \`1\`). **O(n) time, O(n) stack space**.`,
        explanation: `Use \`long\` (or \`BigInteger\` for \`n > 20\`) because factorials grow very fast (\`20! ≈ 2.43 × 10^18\`).`,
        explanationHi: `Factorial bahut tezi se badhta hai, isliye \`int\` ki jagah \`long\` use karein (aur \`n > 20\` ho to \`BigInteger\`).`,
        codeExample: `public long factorial(int n) {
    long fact = 1;
    for (int i = 2; i <= n; i++) {
        fact *= i;
    }
    return fact;
}`,
        memoryHook: '0! = 1. Use long and loop 2..n multiplying fact *= i.',
        hint: 'Initialize result to 1 and multiply from 2 to n.',
        tags: 'dsa,fundamentals,factorial,recursion,math',
        difficulty: 'EASY',
      },
      {
        question: 'Find Fibonacci Series up to n terms (e.g. n = 6 → 0, 1, 1, 2, 3, 5).',
        answer: `Start with \`a = 0\`, \`b = 1\`. For \`i = 0\` to \`n - 1\`, print/store \`a\`, then compute \`next = a + b\`, shift \`a = b\`, \`b = next\`.

**Complexity:** **O(n) time**, **O(1) extra space**.`,
        answerHi: `\`a = 0, b = 1\` se start karo. Loop \`n\` baar chalao: \`a\` print/add karo, phir \`next = a + b\`, \`a = b\`, \`b = next\` update karo.

**Complexity:** **O(n) time**, **O(1) extra space**.`,
        explanation: `### Why iterative over naive recursion?
Naive recursion (\`fib(n-1) + fib(n-2)\`) takes **O(2^n)** exponential time due to repeated subproblems, whereas the 2-variable loop runs in **O(n)** time and **O(1)** space.`,
        explanationHi: `### Recursion ki jagah Loop kyun better hai?
Naive recursion \`O(2^n)\` exponential time leta hai kyunki same values baar-baar calculate hoti hain. 2 variables (\`a, b\`) wala loop sirf **O(n) time** aur **O(1) space** me series nikal deta hai.`,
        codeExample: `public List<Integer> fibonacci(int n) {
    List<Integer> res = new ArrayList<>();
    int a = 0, b = 1;
    for (int i = 0; i < n; i++) {
        res.add(a);
        int next = a + b;
        a = b;
        b = next;
    }
    return res;
}`,
        memoryHook: 'a = 0, b = 1 -> print a -> next = a + b -> a = b, b = next.',
        hint: 'Maintain two previous numbers a and b and slide them forward each step.',
        tags: 'dsa,fundamentals,fibonacci,dp,loops',
        difficulty: 'EASY',
      },
      {
        question: 'Find Sum of Digits of a Number (e.g. 456 → 15).',
        answer: `Loop while \`n > 0\`: add \`n % 10\` to \`sum\`, then divide \`n /= 10\`.

**Complexity:** **O(d) time**, **O(1) space**.`,
        answerHi: `Jab tak \`n > 0\` hai: \`sum += n % 10\` karo aur \`n /= 10\` se last digit hataate jao.

**Complexity:** **O(d) time**, **O(1) space**.`,
        explanation: `For \`n = 456\`: \`6 + 5 + 4 = 15\`. If \`n\` can be negative, take \`Math.abs(n)\` first.`,
        explanationHi: `Example \`456\`: \`6 + 5 + 4 = 15\`. Negative number ho to pehle \`Math.abs(n)\` le lo.`,
        codeExample: `public int sumOfDigits(int n) {
    n = Math.abs(n);
    int sum = 0;
    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }
    return sum;
}`,
        memoryHook: 'sum += n % 10; n /= 10;',
        hint: 'Extract each digit using % 10 and add to a running sum.',
        tags: 'dsa,fundamentals,numbers,digits',
        difficulty: 'EASY',
      },
      {
        question: 'Find Number of Digits in a Number (e.g. 98765 → 5, 0 → 1).',
        answer: `Handle \`n == 0\` explicitly (returns \`1\`). Otherwise work on \`Math.abs(n)\` and divide by \`10\` repeatedly while incrementing \`count\`.
*(Math shortcut: \`(int) Math.log10(Math.abs(n)) + 1\` for \`n != 0\`).*

**Complexity:** **O(d) time**, **O(1) space**.`,
        answerHi: `Agar \`n == 0\` hai to direct \`1\` return karo. Warna \`Math.abs(n)\` ko baar-baar \`10\` se divide karte jao aur \`count++\` karo.
*(Shortcut: \`(int) Math.log10(Math.abs(n)) + 1\`)*.

**Complexity:** **O(d) time**, **O(1) space**.`,
        explanation: `Remember the edge case \`n = 0\`: a \`while (n > 0)\` loop wouldn't run, so handle \`if (n == 0) return 1;\` upfront!`,
        explanationHi: `Edge case yaad rakhein: \`n = 0\` me \`1\` digit hota hai, isliye \`if (n == 0) return 1;\` zaroor check karein.`,
        codeExample: `public int countDigits(int n) {
    if (n == 0) return 1;
    n = Math.abs(n);
    int count = 0;
    while (n > 0) {
        count++;
        n /= 10;
    }
    return count;
}`,
        memoryHook: 'if (n == 0) return 1; else count divisions by 10.',
        hint: 'Divide by 10 until n becomes 0, and handle n == 0 separately.',
        tags: 'dsa,fundamentals,numbers,digits,edge-case',
        difficulty: 'EASY',
      },
      {
        question: 'Reverse a String — reverse a string without using built-in reverse() (using Two Pointers).',
        answer: `Convert the string to \`char[]\`, place \`left = 0\` and \`right = arr.length - 1\`, swap \`arr[left]\` and \`arr[right]\` while \`left < right\`, and return \`new String(arr)\`.

**Complexity:** **O(n) time**, **O(n) space** (Java Strings are immutable).`,
        answerHi: `String ko \`char[]\` me convert karo, \`left = 0\` aur \`right = length - 1\` rakho, aur \`left < right\` tak dono characters swap karte jao. End me \`new String(arr)\` return karo.

**Complexity:** **O(n) time**, **O(n) space**.`,
        explanation: `In interviews, Two Pointers on \`char[]\` is preferred over \`new StringBuilder(s).reverse().toString()\` because it shows you know the underlying swap logic.`,
        explanationHi: `Interview me \`StringBuilder.reverse()\` ke bajaye Two Pointers swap dikhana zyada impressive hota hai.`,
        codeExample: `public String reverseString(String s) {
    char[] arr = s.toCharArray();
    int left = 0, right = arr.length - 1;
    while (left < right) {
        char tmp = arr[left];
        arr[left++] = arr[right];
        arr[right--] = tmp;
    }
    return new String(arr);
}`,
        memoryHook: 'char[] + two pointers (left++, right--) swap!',
        hint: 'Convert to char array and swap characters from both ends moving inward.',
        tags: 'dsa,fundamentals,strings,two-pointers,reverse',
        difficulty: 'EASY',
      },
      {
        question: 'Reverse Each Word in a String (e.g. "Hello World" → "olleH dlroW").',
        answer: `Split the string by spaces (or scan word boundaries), reverse each word individually, and join them back with a space.

**Complexity:** **O(n) time**, **O(n) space**.`,
        answerHi: `String ko spaces par split karo, har individual word ko reverse karo, aur wapas space ke saath join kar do (words ka order same rahega, bas har word ke letters ulte honge).

**Complexity:** **O(n) time**, **O(n) space**.`,
        explanation: `### Difference vs "Reverse Words in a String":
- Reverse **words order**: \`"Hello World"\` → \`"World Hello"\`
- Reverse **each word**: \`"Hello World"\` → \`"olleH dlroW"\``,
        explanationHi: `Dhyan rakhein: \`"Hello World"\` me word order same rehta hai, har word ke andar ke characters reverse hote hain → \`"olleH dlroW"\`.`,
        codeExample: `public String reverseEachWord(String s) {
    String[] words = s.split(" ");
    StringBuilder res = new StringBuilder();
    for (int i = 0; i < words.length; i++) {
        char[] c = words[i].toCharArray();
        int l = 0, r = c.length - 1;
        while (l < r) {
            char tmp = c[l]; c[l++] = c[r]; c[r--] = tmp;
        }
        res.append(c);
        if (i < words.length - 1) res.append(' ');
    }
    return res.toString();
}`,
        memoryHook: 'Split by space -> reverse each word with two pointers -> join.',
        hint: 'Split into words, reverse each word in place, and append with spaces.',
        tags: 'dsa,fundamentals,strings,words,two-pointers',
        difficulty: 'EASY',
      },
      {
        question: 'Find String Palindrome — check if a string reads the same forward and backward (e.g. "madam" → true).',
        answer: `Use **Two Pointers** (\`left = 0\`, \`right = s.length() - 1\`). Compare \`s.charAt(left)\` and \`s.charAt(right)\` moving inward. On any mismatch return \`false\`.

**Complexity:** **O(n) time**, **O(1) space** (better than creating a reversed string!).`,
        answerHi: `**Two Pointers** (\`left = 0\`, \`right = len - 1\`) use karo. Dono ends se character match karte jao; jahan mismatch mile wahi \`false\` return karo.

**Complexity:** **O(n) time**, **O(1) space** (naya reversed string banane ki zaroorat nahi!).`,
        explanation: `Two pointers avoid allocating extra \`O(n)\` memory for a reversed copy, keeping space complexity strictly **O(1)**.`,
        explanationHi: `Naya string reverse karke compare karne me \`O(n)\` extra memory lagti hai; Two Pointers sirf **O(1) space** me check kar leta hai.`,
        codeExample: `public boolean isStringPalindrome(String s) {
    int left = 0, right = s.length() - 1;
    while (left < right) {
        if (s.charAt(left) != s.charAt(right)) return false;
        left++;
        right--;
    }
    return true;
}`,
        memoryHook: 'Two pointers from both ends -> O(1) space!',
        hint: 'Compare s.charAt(left) with s.charAt(right) until left >= right.',
        tags: 'dsa,fundamentals,strings,palindrome,two-pointers',
        difficulty: 'EASY',
      },
      {
        question: 'Check if Two Strings are Anagram or Not (e.g. "listen" & "silent" → true).',
        answer: `If lengths differ, return \`false\`. Use an \`int[26]\` frequency array: increment for \`s1\`, decrement for \`s2\`. If all counts equal \`0\`, they are anagrams. *(For Unicode/mixed chars, use a \`HashMap<Character, Integer>\`).*

**Complexity:** **O(n) time**, **O(1) space** (fixed 26-size array).`,
        answerHi: `Pehle length check karo (alag hai to \`false\`). Phir \`int[26]\` frequency array lo: \`s1\` ke liye \`++\` aur \`s2\` ke liye \`--\`. Agar end me saare counts \`0\` hain to Anagram hai! *(Sorting se \`O(n log n)\` lagta hai, yeh \`O(n)\` hai).*

**Complexity:** **O(n) time**, **O(1) space**.`,
        explanation: `Two strings are anagrams if they have the **exact same character frequencies** in any order.`,
        explanationHi: `Dono strings me har character ka count bilkul same hona chahiye.`,
        codeExample: `public boolean areAnagrams(String s1, String s2) {
    if (s1.length() != s2.length()) return false;
    int[] count = new int[26];
    for (int i = 0; i < s1.length(); i++) {
        count[s1.charAt(i) - 'a']++;
        count[s2.charAt(i) - 'a']--;
    }
    for (int c : count) {
        if (c != 0) return false;
    }
    return true;
}`,
        memoryHook: 'Same length + int[26] (++ for s1, -- for s2) -> all zeros = Anagram!',
        hint: 'Count character frequencies instead of sorting to achieve O(n) time.',
        tags: 'dsa,fundamentals,strings,anagram,hashing',
        difficulty: 'EASY',
      },
      {
        question: 'Count Occurrence of Each Character in a String (e.g. "aabbc" → {a:2, b:2, c:1}).',
        answer: `Use a \`HashMap<Character, Integer>\` (or \`LinkedHashMap\` to preserve insertion order). Loop through \`s.toCharArray()\` and update \`map.put(ch, map.getOrDefault(ch, 0) + 1)\`.

**Complexity:** **O(n) time**, **O(k) space** (\`k\` = unique characters).`,
        answerHi: `\`HashMap<Character, Integer>\` (ya order preserve karne ke liye \`LinkedHashMap\`) use karo. Har character par \`map.put(ch, map.getOrDefault(ch, 0) + 1)\` chalao.

**Complexity:** **O(n) time**, **O(k) space** (\`k\` = unique characters).`,
        explanation: `\`LinkedHashMap\` is especially helpful when interviewers want output in the same order characters first appeared in the string.`,
        explanationHi: `Agar characters usi order me print karne hon jis order me aaye hain, to \`LinkedHashMap\` best hai.`,
        codeExample: `public Map<Character, Integer> countChars(String s) {
    Map<Character, Integer> freq = new LinkedHashMap<>();
    for (char ch : s.toCharArray()) {
        freq.put(ch, freq.getOrDefault(ch, 0) + 1);
    }
    return freq;
}`,
        memoryHook: 'LinkedHashMap + getOrDefault(ch, 0) + 1.',
        hint: 'Use a HashMap/LinkedHashMap with getOrDefault.',
        tags: 'dsa,fundamentals,strings,hashmap,frequency',
        difficulty: 'EASY',
      },
      {
        question: 'Find Maximum and Minimum Number in an Array in a single pass.',
        answer: `Initialize both \`min\` and \`max\` to \`arr[0]\`. Loop from index \`1\` to \`n - 1\`, updating \`if (arr[i] < min) min = arr[i]\` and \`if (arr[i] > max) max = arr[i]\`.

**Complexity:** **O(n) time**, **O(1) space**.`,
        answerHi: `\`min = arr[0]\` aur \`max = arr[0]\` se start karo. Index \`1\` se end tak ek hi loop me dono update karo: chhota mile to \`min\`, bada mile to \`max\`.

**Complexity:** **O(n) time**, **O(1) space**.`,
        explanation: `Never initialize \`max = 0\` because if all numbers in the array are negative (e.g. \`[-5, -2, -9]\`), \`max\` would wrongly stay \`0\`! Initializing to \`arr[0]\` handles negatives safely.`,
        explanationHi: `*Common Mistake:* \`max = 0\` mat lena, kyunki negative array \`[-5, -2, -9]\` me \`0\` galat answer dega. Hamesha \`arr[0]\` se initialize karo!`,
        codeExample: `public int[] findMinMax(int[] arr) {
    int min = arr[0], max = arr[0];
    for (int i = 1; i < arr.length; i++) {
        if (arr[i] < min) min = arr[i];
        if (arr[i] > max) max = arr[i];
    }
    return new int[] { min, max };
}`,
        memoryHook: 'Always initialize min = arr[0], max = arr[0] (handles negative numbers!).',
        hint: 'Start both min and max at arr[0] and scan once.',
        tags: 'dsa,fundamentals,arrays,min-max',
        difficulty: 'EASY',
      },
      {
        question: 'Find Missing Number in an Array containing 0..n (or 1..n) with one number missing.',
        answer: `Two **O(n) time, O(1) space** ways:
1. **Sum Formula:** \`expectedSum = n * (n + 1) / 2\`. Subtract actual array sum → \`missing = expectedSum - actualSum\`.
2. **XOR Method (Zero overflow):** XOR all indices \`0..n\` and all elements \`arr[i]\` — duplicates cancel out (\`x ^ x = 0\`), leaving the missing number!`,
        answerHi: `2 best **O(n) time, O(1) space** tareeke hain:
1. **Sum Formula:** \`expected = n * (n + 1) / 2\` nikal kar usme se array ka sum minus kar do.
2. **XOR Tareeka (No Overflow):** \`0..n\` aur array ke saare elements ko XOR karo — same numbers cancel ho jayenge (\`x ^ x = 0\`) aur missing number bach jayega!`,
        explanation: `### Example (\`nums = [3, 0, 1]\`, \`n = 3\`)
- \`expectedSum = 3 * 4 / 2 = 6\`
- \`actualSum = 3 + 0 + 1 = 4\`
- \`missing = 6 - 4 = 2\`.`,
        explanationHi: `### Example (\`[3, 0, 1]\`, \`n = 3\`)
\`expectedSum = 6\`, \`actualSum = 4\` → Missing = \`6 - 4 = 2\`.`,
        codeExample: `public int missingNumber(int[] nums) {
    int xor = nums.length;
    for (int i = 0; i < nums.length; i++) {
        xor ^= i ^ nums[i];
    }
    return xor;
}`,
        memoryHook: 'n*(n+1)/2 - sum, OR XOR all indices and values!',
        hint: 'Compare expected sum n*(n+1)/2 with actual sum, or use XOR.',
        tags: 'dsa,fundamentals,arrays,missing-number,xor,math',
        difficulty: 'EASY',
      },
      {
        question: 'Count Number of Words in a String (handling extra spaces cleanly).',
        answer: `Trim leading/trailing spaces; if empty return \`0\`. Split by \`"\\\\s+"\` (one or more whitespace chars) and return \`words.length\`.
*(Or scan character by character counting transitions from space to non-space in **O(1) space**).*

**Complexity:** **O(n) time**.`,
        answerHi: `Pehle \`trim()\` karke aage-peeche ke extra spaces hatao; agar empty ho to \`0\`. Warna \`split("\\\\s+")\` se multiple spaces bhi handle ho jaate hain, ya single loop me space-to-char transition count karke **O(1) space** me nikal sakte ho.`,
        explanation: `Using \`s.split(" ")\` fails when there are multiple spaces between words (e.g. \`"hi   there"\`), whereas \`s.trim().split("\\\\s+")\` or the state-machine loop handles multiple spaces cleanly.`,
        explanationHi: `\`split(" ")\` multiple spaces par galat count deta hai; \`trim().split("\\\\s+")\` ya boolean \`inWord\` flag bilkul accurate hota hai.`,
        codeExample: `public int countWords(String s) {
    int count = 0;
    boolean inWord = false;
    for (int i = 0; i < s.length(); i++) {
        if (!Character.isWhitespace(s.charAt(i))) {
            if (!inWord) {
                count++;
                inWord = true;
            }
        } else {
            inWord = false;
        }
    }
    return count;
}`,
        memoryHook: 'Use trim().split("\\\\s+") or inWord state flag to handle multiple spaces!',
        hint: 'Watch out for leading, trailing, and consecutive spaces.',
        tags: 'dsa,fundamentals,strings,words,counting',
        difficulty: 'EASY',
      },
      {
        question: 'Find Multiplication Table of a given number n up to 10 (or k).',
        answer: `Loop \`i\` from \`1\` to \`10\` and compute \`n * i\` at each step.

**Complexity:** **O(k) time**, **O(1) space**.`,
        answerHi: `\`i = 1\` se \`10\` tak loop chalao aur har step par \`n + " x " + i + " = " + (n * i)\` print/store karo.

**Complexity:** **O(k) time**, **O(1) space**.`,
        explanation: `Simple loop from \`1\` to \`k\` multiplying \`n * i\`.`,
        explanationHi: `\`1\` se \`10\` tak simple loop chalakar \`n * i\` print karte hain.`,
        codeExample: `public void printTable(int n, int limit) {
    for (int i = 1; i <= limit; i++) {
        System.out.println(n + " x " + i + " = " + (n * i));
    }
}`,
        memoryHook: 'Loop i = 1..limit and compute n * i.',
        hint: 'Simple for-loop from 1 to 10.',
        tags: 'dsa,fundamentals,loops,multiplication-table',
        difficulty: 'EASY',
      },
      {
        question: 'Find Sum of First n Natural Numbers (1 + 2 + ... + n).',
        answer: `Use Gauss's closed-form formula: \`n * (n + 1) / 2\` in **O(1) time** and **O(1) space** (instead of an \`O(n)\` loop). Use \`long\` to avoid overflow.`,
        answerHi: `Loop chalane (\`O(n)\`) ki jagah direct Gauss formula use karo: **\`n * (n + 1) / 2\`** — yeh **O(1) time** aur **O(1) space** me answer deta hai! Overflow se bachne ke liye \`long\` use karein.`,
        explanation: `For \`n = 5\`: \`5 * 6 / 2 = 15\` (\`1 + 2 + 3 + 4 + 5 = 15\`). Divide the even term first if needed to reduce intermediate overflow.`,
        explanationHi: `Example \`n = 5\`: \`5 * 6 / 2 = 15\`.`,
        codeExample: `public long sumNatural(long n) {
    return n * (n + 1) / 2;
}`,
        memoryHook: 'n * (n + 1) / 2 = O(1) instant sum!',
        hint: 'Use the mathematical formula n*(n+1)/2.',
        tags: 'dsa,fundamentals,math,natural-numbers',
        difficulty: 'EASY',
      },
      {
        question: 'Find Power of a Number (x^n) — simple loop vs Binary Exponentiation (O(log n)).',
        answer: `1. **Simple loop:** Multiply \`res *= x\` \`n\` times → **O(n) time**.
2. **Binary Exponentiation (Optimal):** Square the base \`x *= x\` and halve the exponent \`n >>= 1\`; whenever \`n\` is odd, multiply \`res *= x\`. Handles negative \`n\` by inverting \`x = 1 / x\`.

**Complexity:** **O(log n) time**, **O(1) space**.`,
        answerHi: `1. **Simple loop:** \`x\` ko \`n\` baar multiply karo (**O(n)**).
2. **Binary Exponentiation (Optimal, O(log n)):** Jab \`n\` odd ho to \`res *= x\`, phir \`x *= x\` aur \`n /= 2\` karte jao! Negative power ho to \`x = 1 / x\` aur \`n = -n\` (long me) kar do.

**Complexity:** **O(log n) time**, **O(1) space**.`,
        explanation: `### Dry Run (\`2^10\`)
- \`10\` even → \`x = 4, n = 5\`
- \`5\` odd → \`res = 4\`, \`x = 16, n = 2\`
- \`2\` even → \`x = 256, n = 1\`
- \`1\` odd → \`res = 4 * 256 = 1024\`, \`n = 0\`! Only 4 steps instead of 10.`,
        explanationHi: `### Dry Run (\`2^10\`)
Har step par power aadhi hoti jaati hai, isliye \`2^10\` sirf 4 steps me \`1024\` de deta hai!`,
        codeExample: `public double myPow(double x, int n) {
    long exp = n;
    if (exp < 0) {
        x = 1.0 / x;
        exp = -exp;
    }
    double res = 1.0;
    while (exp > 0) {
        if ((exp & 1) == 1) res *= x;
        x *= x;
        exp >>= 1;
    }
    return res;
}`,
        memoryHook: 'Odd power -> multiply res *= x; every step -> square x, halve n (O(log n)).',
        hint: 'Use binary exponentiation: square the base and divide the exponent by 2.',
        tags: 'dsa,fundamentals,math,power,binary-exponentiation',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Find HCF (GCD) of Two Numbers using Euclidean Algorithm.',
        answer: `**Euclidean Algorithm:** \`gcd(a, b) = gcd(b, a % b)\` until \`b == 0\`, then return \`a\`.

**Complexity:** **O(log(min(a, b))) time**, **O(1) space**.`,
        answerHi: `**Euclidean Algorithm:** Jab tak \`b != 0\`, \`temp = b; b = a % b; a = temp;\` karte raho. End me \`a\` hi HCF/GCD hai!

**Complexity:** **O(log(min(a, b))) time**, **O(1) space**.`,
        explanation: `### Dry Run (\`a = 48, b = 18\`)
1. \`48 % 18 = 12\` → \`(18, 12)\`
2. \`18 % 12 = 6\` → \`(12, 6)\`
3. \`12 % 6 = 0\` → \`(6, 0)\` → **HCF = 6**!`,
        explanationHi: `### Dry Run (\`48, 18\`)
\`48 % 18 = 12\` → \`18 % 12 = 6\` → \`12 % 6 = 0\` → **HCF = 6**!`,
        codeExample: `public int hcf(int a, int b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b != 0) {
        int temp = b;
        b = a % b;
        a = temp;
    }
    return a;
}`,
        memoryHook: 'Euclidean GCD: while (b != 0) { b = a % b; a = oldB; } return a.',
        hint: 'Repeatedly replace (a, b) with (b, a % b) until b is 0.',
        tags: 'dsa,fundamentals,math,hcf,gcd,euclidean',
        difficulty: 'EASY',
      },
      {
        question: 'Find LCM of Two Numbers using HCF/GCD.',
        answer: `Use the identity: **\`LCM(a, b) = (a / HCF(a, b)) * b\`** (divide before multiplying to avoid integer overflow!).

**Complexity:** **O(log(min(a, b))) time**, **O(1) space**.`,
        answerHi: `Formula: **\`LCM(a, b) = (a / HCF(a, b)) * b\`** (pehle divide karo phir multiply, taaki integer overflow na ho!).

**Complexity:** **O(log(min(a, b))) time**, **O(1) space**.`,
        explanation: `### Example (\`a = 12, b = 18\`)
- \`HCF(12, 18) = 6\`
- \`LCM = (12 / 6) * 18 = 2 * 18 = 36\`.`,
        explanationHi: `### Example (\`12, 18\`)
\`HCF = 6\` → \`LCM = (12 / 6) * 18 = 36\`.`,
        codeExample: `public int lcm(int a, int b) {
    if (a == 0 || b == 0) return 0;
    return Math.abs(a / hcf(a, b) * b);
}`,
        memoryHook: 'LCM(a, b) = (a / HCF(a, b)) * b — divide first to prevent overflow!',
        hint: 'Compute HCF with Euclidean algorithm, then use (a / hcf) * b.',
        tags: 'dsa,fundamentals,math,lcm,hcf',
        difficulty: 'EASY',
      },
    ],
  },
]
