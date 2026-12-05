import type { SeedTopic } from './types'

export const dsaInterview2: SeedTopic[] = [
  {
    name: '32. DSA: Pattern Printing (Nested Loops)',
    description:
      '10 classic nested-loop pattern questions: Right Triangle, Inverted Triangle, Pyramid, Diamond, Number Triangle, Floyd’s Triangle, Hollow Square, Butterfly, Pascal’s Triangle, Alphabet Triangle.',
    color: 'amber',
    icon: 'code',
    order: 32,
    category: 'DSA & Problem Solving',
    questions: [
      {
        question: 'Print Right Triangle Star Pattern for n rows.',
        answer: `Outer loop \`i = 1..n\` (rows), inner loop \`j = 1..i\` prints \`"* "\`, followed by newline.

**Complexity:** **O(n²) time**, **O(1) space**.`,
        answerHi: `Outer loop \`i = 1..n\` (rows), inner loop \`j = 1..i\` me \`"* "\` print karo aur har row ke baad newline.`,
        explanation: `Row 1 has 1 star, Row 2 has 2 stars, ..., Row \`i\` has \`i\` stars.`,
        explanationHi: `Row \`i\` me exactly \`i\` stars print hote hain.`,
        codeExample: `public void rightTriangle(int n) {
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= i; j++) System.out.print("* ");
        System.out.println();
    }
}`,
        memoryHook: 'Row i prints i stars (j = 1..i).',
        hint: 'Inner loop runs from 1 to i.',
        tags: 'dsa,patterns,nested-loops,triangle',
        difficulty: 'EASY',
      },
      {
        question: 'Print Inverted Right Triangle Star Pattern for n rows.',
        answer: `Outer loop \`i = n\` down to \`1\` (or \`i = 1..n\` with \`j = 1..n - i + 1\`), printing \`"* "\`.

**Complexity:** **O(n²) time**, **O(1) space**.`,
        answerHi: `Outer loop \`i = n\` se \`1\` tak chalao aur inner loop \`j = 1..i\` me \`"* "\` print karo.`,
        explanation: `Row 1 prints \`n\` stars, Row 2 prints \`n - 1\`, down to 1 star.`,
        explanationHi: `Pehli row me \`n\` stars, phir har row me ek kam hota jaata hai.`,
        codeExample: `public void invertedTriangle(int n) {
    for (int i = n; i >= 1; i--) {
        for (int j = 1; j <= i; j++) System.out.print("* ");
        System.out.println();
    }
}`,
        memoryHook: 'Outer loop counts down i = n..1.',
        hint: 'Run the outer loop from n down to 1.',
        tags: 'dsa,patterns,nested-loops,inverted-triangle',
        difficulty: 'EASY',
      },
      {
        question: 'Print Pyramid Star Pattern for n rows.',
        answer: `For each row \`i = 1..n\`:
1. Print \`n - i\` spaces
2. Print \`2 * i - 1\` stars.

**Complexity:** **O(n²) time**, **O(1) space**.`,
        answerHi: `Har row \`i = 1..n\` ke liye: pehle \`n - i\` spaces print karo, phir \`2 * i - 1\` stars print karo.`,
        explanation: `Odd star counts (\`1, 3, 5, 7, ...\`) centered by decreasing leading spaces (\`n - i\`) form a symmetric pyramid.`,
        explanationHi: `Spaces \`n - i\` aur stars \`2 * i - 1\` rakhne se symmetric pyramid banta hai.`,
        codeExample: `public void pyramid(int n) {
    for (int i = 1; i <= n; i++) {
        for (int s = 1; s <= n - i; s++) System.out.print(" ");
        for (int j = 1; j <= 2 * i - 1; j++) System.out.print("*");
        System.out.println();
    }
}`,
        memoryHook: 'Spaces = n - i; Stars = 2 * i - 1.',
        hint: 'Print n - i spaces followed by 2*i - 1 stars.',
        tags: 'dsa,patterns,pyramid,nested-loops',
        difficulty: 'EASY',
      },
      {
        question: 'Print Diamond Star Pattern for n rows (half-height n).',
        answer: `Combine an upper pyramid (\`i = 1..n\`) and a lower inverted pyramid (\`i = n - 1\` down to \`1\`), each printing \`n - i\` spaces and \`2 * i - 1\` stars.

**Complexity:** **O(n²) time**.`,
        answerHi: `Upar ka pyramid (\`i = 1..n\`) + neeche ka inverted pyramid (\`i = n-1..1\`), dono me \`n - i\` spaces aur \`2 * i - 1\` stars.`,
        explanation: `Avoid repeating the middle row by starting the lower half at \`n - 1\`.`,
        explanationHi: `Middle row repeat na ho isliye lower half \`n - 1\` se start karte hain.`,
        codeExample: `public void diamond(int n) {
    for (int i = 1; i <= n; i++) {
        System.out.println(" ".repeat(n - i) + "*".repeat(2 * i - 1));
    }
    for (int i = n - 1; i >= 1; i--) {
        System.out.println(" ".repeat(n - i) + "*".repeat(2 * i - 1));
    }
}`,
        memoryHook: 'Upper pyramid (1..n) + Lower pyramid (n-1..1).',
        hint: 'Print pyramid up to n, then reverse from n-1 down to 1.',
        tags: 'dsa,patterns,diamond,nested-loops',
        difficulty: 'EASY',
      },
      {
        question: 'Print Number Triangle Pattern (Row i prints 1..i).',
        answer: `Outer loop \`i = 1..n\`, inner loop \`j = 1..i\` prints \`j + " "\`.

**Complexity:** **O(n²) time**.`,
        answerHi: `Outer loop \`i = 1..n\`, inner loop \`j = 1..i\` me \`j\` print karo.`,
        explanation: `Row 1: \`1\`, Row 2: \`1 2\`, Row 3: \`1 2 3\`.`,
        explanationHi: `Har row \`1\` se \`i\` tak numbers print karti hai.`,
        codeExample: `public void numberTriangle(int n) {
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= i; j++) System.out.print(j + " ");
        System.out.println();
    }
}`,
        memoryHook: 'Print j inside j = 1..i.',
        hint: 'Print the inner loop counter j.',
        tags: 'dsa,patterns,number-triangle',
        difficulty: 'EASY',
      },
      {
        question: "Print Floyd's Triangle Pattern (continuous numbers 1, 2 3, 4 5 6, ...).",
        answer: `Maintain a running \`num = 1\`. In row \`i = 1..n\`, print \`num++\` \`i\` times.

**Complexity:** **O(n²) time**.`,
        answerHi: `Ek counter \`num = 1\` lo. Row \`i = 1..n\` me \`i\` baar \`num++\` print karte jao.`,
        explanation: `Unlike Number Triangle (which resets \`j = 1\` each row), Floyd's Triangle keeps incrementing \`num\` across rows.`,
        explanationHi: `Floyd's Triangle me har row ke baad number reset nahi hota, continuous badhta rehta hai.`,
        codeExample: `public void floydsTriangle(int n) {
    int num = 1;
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= i; j++) System.out.print(num++ + " ");
        System.out.println();
    }
}`,
        memoryHook: 'Continuous num++ across all rows!',
        hint: 'Use a persistent counter starting at 1.',
        tags: 'dsa,patterns,floyds-triangle',
        difficulty: 'EASY',
      },
      {
        question: 'Print Hollow Square Pattern of size n x n.',
        answer: `Loop \`i = 1..n\` and \`j = 1..n\`: print \`"*"\` if on border (\`i == 1 || i == n || j == 1 || j == n\`), else print \`" "\`.

**Complexity:** **O(n²) time**.`,
        answerHi: `\`i = 1..n\`, \`j = 1..n\`: agar border par ho (\`i == 1 || i == n || j == 1 || j == n\`) to \`"*"\` print karo, warna \`" "\`.`,
        explanation: `Only the 4 outer edges print stars; interior cells print spaces.`,
        explanationHi: `Sirf boundary cells par star aata hai, andar space.`,
        codeExample: `public void hollowSquare(int n) {
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= n; j++) {
            System.out.print((i == 1 || i == n || j == 1 || j == n) ? "* " : "  ");
        }
        System.out.println();
    }
}`,
        memoryHook: 'Border condition: i == 1 || i == n || j == 1 || j == n.',
        hint: 'Print stars only on the first/last row or first/last column.',
        tags: 'dsa,patterns,hollow-square',
        difficulty: 'EASY',
      },
      {
        question: 'Print Butterfly Star Pattern for n rows.',
        answer: `For upper half (\`i = 1..n\`) and lower half (\`i = n..1\`): print \`i\` stars, \`2 * (n - i)\` spaces, and \`i\` stars.

**Complexity:** **O(n²) time**.`,
        answerHi: `Upper half (\`i = 1..n\`) aur lower half (\`i = n..1\`) me: pehle \`i\` stars, phir \`2 * (n - i)\` spaces, phir \`i\` stars print karo.`,
        explanation: `The middle gap shrinks by 2 spaces per row until both wings meet at row \`n\`.`,
        explanationHi: `Har row me left \`i\` stars, beech me \`2*(n-i)\` spaces, aur right \`i\` stars.`,
        codeExample: `public void butterfly(int n) {
    for (int i = 1; i <= n; i++) {
        System.out.println("*".repeat(i) + " ".repeat(2 * (n - i)) + "*".repeat(i));
    }
    for (int i = n; i >= 1; i--) {
        System.out.println("*".repeat(i) + " ".repeat(2 * (n - i)) + "*".repeat(i));
    }
}`,
        memoryHook: 'i stars + 2*(n - i) spaces + i stars (up 1..n, down n..1).',
        hint: 'Each row has i stars on left, 2*(n-i) spaces in middle, and i stars on right.',
        tags: 'dsa,patterns,butterfly',
        difficulty: 'MEDIUM',
      },
      {
        question: "Print Pascal's Triangle up to n rows.",
        answer: `For row \`i = 0..n-1\`: start \`val = 1\`; for \`j = 0..i\`, print \`val\`, then update \`val = val * (i - j) / (j + 1)\` (binomial coefficient recurrence).

**Complexity:** **O(n²) time**, **O(1) extra space**.`,
        answerHi: `Row \`i = 0..n-1\` me \`val = 1\` se start karo; har column \`j = 0..i\` me \`val\` print karke \`val = val * (i - j) / (j + 1)\` update karo — bina extra 2D array ke!

**Complexity:** **O(n²) time**, **O(1) space**.`,
        explanation: `Using \`val = val * (i - j) / (j + 1)\` computes \`C(i, j+1)\` from \`C(i, j)\` in \`O(1)\` without factorial overflow.`,
        explanationHi: `Formula \`val = val * (i - j) / (j + 1)\` se bina factorial ya 2D array ke Pascal's Triangle ban jaata hai.`,
        codeExample: `public void pascalsTriangle(int n) {
    for (int i = 0; i < n; i++) {
        System.out.print(" ".repeat(n - i));
        int val = 1;
        for (int j = 0; j <= i; j++) {
            System.out.print(val + " ");
            val = val * (i - j) / (j + 1);
        }
        System.out.println();
    }
}`,
        memoryHook: 'val = val * (i - j) / (j + 1) -> O(1) space Pascal!',
        hint: 'Compute binomial coefficients iteratively on each row.',
        tags: 'dsa,patterns,pascals-triangle,math',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Print Alphabet Triangle Pattern (A, A B, A B C, ...).',
        answer: `Outer loop \`i = 0..n-1\`, inner loop \`j = 0..i\` prints \`(char) ('A' + j) + " "\`.

**Complexity:** **O(n²) time**.`,
        answerHi: `Outer loop \`i = 0..n-1\`, inner loop \`j = 0..i\` me \`(char) ('A' + j)\` print karo.`,
        explanation: `Casting \`'A' + j\` to \`char\` maps \`0 -> 'A'\`, \`1 -> 'B'\`, etc.`,
        explanationHi: `\`(char) ('A' + j)\` se \`A, B, C...\` print hote hain.`,
        codeExample: `public void alphabetTriangle(int n) {
    for (int i = 0; i < n; i++) {
        for (int j = 0; j <= i; j++) System.out.print((char) ('A' + j) + " ");
        System.out.println();
    }
}`,
        memoryHook: "(char) ('A' + j) inside j = 0..i.",
        hint: 'Add j to char A and cast to char.',
        tags: 'dsa,patterns,alphabet-triangle',
        difficulty: 'EASY',
      },
    ],
  },
  {
    name: '33. DSA: Java Collections Interview Coding',
    description:
      '20 must-know Java Collections & Employee Stream interview coding questions (ArrayList, HashMap, LinkedHashMap, HashSet, Comparator, groupingBy, partitioningBy).',
    color: 'amber',
    icon: 'code',
    order: 33,
    category: 'DSA & Problem Solving',
    questions: [
      {
        question: 'Remove duplicates from an ArrayList while preserving insertion order.',
        answer: `Pass the \`ArrayList\` into a \`LinkedHashSet\` and construct a new \`ArrayList<>(new LinkedHashSet<>(list))\`, or use \`list.stream().distinct().toList()\`.

**Complexity:** **O(n) time**, **O(n) space**.`,
        answerHi: `\`new ArrayList<>(new LinkedHashSet<>(list))\` banao — duplicates hat jayenge aur original order bhi preserved rahega!`,
        explanation: `\`HashSet\` loses insertion order, whereas \`LinkedHashSet\` preserves it.`,
        explanationHi: `\`LinkedHashSet\` order preserve karta hai jabki \`HashSet\` nahi karta.`,
        codeExample: `public <T> List<T> removeDuplicates(List<T> list) {
    return new ArrayList<>(new LinkedHashSet<>(list));
}`,
        memoryHook: 'new ArrayList<>(new LinkedHashSet<>(list)) preserves order!',
        hint: 'Wrap the list in a LinkedHashSet.',
        tags: 'dsa,java-collections,arraylist,linkedhashset',
        difficulty: 'EASY',
      },
      {
        question: 'Sort a HashMap by Values (ascending / descending).',
        answer: `Stream \`map.entrySet()\`, sort with \`Map.Entry.comparingByValue()\` (add \`.reversed()\` for descending), and collect into a \`LinkedHashMap\` to preserve sorted order.

**Complexity:** **O(n log n) time**, **O(n) space**.`,
        answerHi: `\`map.entrySet().stream().sorted(Map.Entry.comparingByValue())\` se sort karo aur \`LinkedHashMap\` me collect karo taaki sorted order bana rahe.`,
        explanation: `Collecting into a regular \`HashMap\` would lose the sorted order — always collect into \`LinkedHashMap::new\`.`,
        explanationHi: `Regular \`HashMap\` order lose kar deta hai, isliye \`LinkedHashMap::new\` zaroori hai.`,
        codeExample: `public Map<String, Integer> sortByValue(Map<String, Integer> map) {
    return map.entrySet().stream()
        .sorted(Map.Entry.comparingByValue())
        .collect(Collectors.toMap(
            Map.Entry::getKey, Map.Entry::getValue,
            (a, b) -> a, LinkedHashMap::new
        ));
}`,
        memoryHook: 'entrySet().stream().sorted(comparingByValue()) -> LinkedHashMap!',
        hint: 'Sort entrySet() by value and collect into LinkedHashMap.',
        tags: 'dsa,java-collections,hashmap,sorting',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Sort a HashMap by Keys.',
        answer: `Wrap the \`HashMap\` in a \`new TreeMap<>(map)\` (naturally sorted by keys in **O(n log n)**), or stream \`entrySet().stream().sorted(Map.Entry.comparingByKey())\` into a \`LinkedHashMap\`.`,
        answerHi: `Sabse simple tareeka: **\`new TreeMap<>(map)\`**! Keys automatically ascending order me sort ho jaati hain (descending ke liye \`new TreeMap<>(Collections.reverseOrder())\`).`,
        explanation: `\`TreeMap\` keeps keys sorted in a Red-Black Tree.`,
        explanationHi: `\`TreeMap\` Red-Black Tree use karke keys ko sorted rakhta hai.`,
        codeExample: `public Map<String, Integer> sortByKey(Map<String, Integer> map) {
    return new TreeMap<>(map);
}`,
        memoryHook: 'new TreeMap<>(map) = instant key-sorted Map!',
        hint: 'TreeMap sorts entries by key automatically.',
        tags: 'dsa,java-collections,hashmap,treemap',
        difficulty: 'EASY',
      },
      {
        question: 'Find duplicate elements in a Collection using HashSet.',
        answer: `Iterate elements and call \`seen.add(x)\`: whenever \`add()\` returns \`false\`, add \`x\` to a \`duplicates\` set.

**Complexity:** **O(n) time**, **O(n) space**.`,
        answerHi: `\`HashSet<T> seen\` me elements add karo: jab \`!seen.add(x)\` aaye, usse \`duplicates\` set me daal do.`,
        explanation: `\`Set.add()\` returns \`false\` when the item already exists.`,
        explanationHi: `\`Set.add()\` duplicate par \`false\` return karta hai.`,
        codeExample: `public <T> Set<T> findDuplicates(List<T> list) {
    Set<T> seen = new HashSet<>(), dupes = new LinkedHashSet<>();
    for (T x : list) if (!seen.add(x)) dupes.add(x);
    return dupes;
}`,
        memoryHook: 'if (!seen.add(x)) dupes.add(x).',
        hint: 'Check the boolean return value of HashSet.add().',
        tags: 'dsa,java-collections,hashset,duplicates',
        difficulty: 'EASY',
      },
      {
        question: 'Find the frequency of elements in a List using HashMap.',
        answer: `Loop through the list and call \`freq.merge(x, 1, Integer::sum)\` (or \`freq.put(x, freq.getOrDefault(x, 0) + 1)\`).

**Complexity:** **O(n) time**, **O(n) space**.`,
        answerHi: `Loop me \`freq.merge(x, 1, Integer::sum)\` ya \`getOrDefault(x, 0) + 1\` chalao.`,
        explanation: `\`Map.merge(x, 1, Integer::sum)\` is clean, concise Java 8+ syntax.`,
        explanationHi: `\`map.merge(x, 1, Integer::sum)\` Java 8+ ka clean one-liner hai.`,
        codeExample: `public <T> Map<T, Integer> countFreq(List<T> list) {
    Map<T, Integer> freq = new HashMap<>();
    for (T x : list) freq.merge(x, 1, Integer::sum);
    return freq;
}`,
        memoryHook: 'freq.merge(x, 1, Integer::sum).',
        hint: 'Use HashMap.merge or getOrDefault.',
        tags: 'dsa,java-collections,hashmap,frequency',
        difficulty: 'EASY',
      },
      {
        question: 'Find the first non-repeating character in a String using LinkedHashMap.',
        answer: `Count characters in a \`LinkedHashMap<Character, Integer>\`, then iterate \`entrySet()\` and return the first key with value \`1\`.`,
        answerHi: `\`LinkedHashMap\` me character counts store karo (insertion order preserve hota hai), phir pehla \`value == 1\` wala key return karo.`,
        explanation: `Two \`O(n)\` passes, \`LinkedHashMap\` guarantees first-seen order.`,
        explanationHi: `\`LinkedHashMap\` insertion order maintain karta hai.`,
        codeExample: `public Optional<Character> firstUnique(String s) {
    Map<Character, Integer> map = new LinkedHashMap<>();
    for (char c : s.toCharArray()) map.merge(c, 1, Integer::sum);
    return map.entrySet().stream()
        .filter(e -> e.getValue() == 1)
        .map(Map.Entry::getKey)
        .findFirst();
}`,
        memoryHook: 'LinkedHashMap -> filter value == 1 -> findFirst.',
        hint: 'LinkedHashMap keeps character insertion order.',
        tags: 'dsa,java-collections,linkedhashmap,strings',
        difficulty: 'EASY',
      },
      {
        question: 'Convert an ArrayList to a HashSet (and vice versa).',
        answer: `Pass the collection directly to the constructor: \`Set<T> set = new HashSet<>(list);\` and \`List<T> back = new ArrayList<>(set);\`.`,
        answerHi: `Constructor me pass kar do: \`new HashSet<>(list)\` (duplicates hat jayenge) aur wapas \`new ArrayList<>(set)\`.`,
        explanation: `Works in **O(n)** time for any \`Collection\`.`,
        explanationHi: `Constructor conversion **O(n)** me ho jaata hai.`,
        codeExample: `Set<String> set = new HashSet<>(arrayList);
List<String> backToList = new ArrayList<>(set);`,
        memoryHook: 'new HashSet<>(list) and new ArrayList<>(set).',
        hint: 'Use the Collection copy constructors.',
        tags: 'dsa,java-collections,arraylist,hashset',
        difficulty: 'EASY',
      },
      {
        question: 'Convert a HashMap to a List (keys, values, or entries).',
        answer: `- Keys: \`new ArrayList<>(map.keySet())\`
- Values: \`new ArrayList<>(map.values())\`
- Entries: \`new ArrayList<>(map.entrySet())\``,
        answerHi: `- Keys ki list: \`new ArrayList<>(map.keySet())\`
- Values ki list: \`new ArrayList<>(map.values())\`
- Entries ki list: \`new ArrayList<>(map.entrySet())\``,
        explanation: `All three views (\`keySet\`, \`values\`, \`entrySet\`) can be passed directly to \`ArrayList\`'s constructor.`,
        explanationHi: `Teeno views seedhe \`ArrayList\` constructor me pass ho jaate hain.`,
        codeExample: `List<String> keys = new ArrayList<>(map.keySet());
List<Integer> values = new ArrayList<>(map.values());
List<Map.Entry<String, Integer>> entries = new ArrayList<>(map.entrySet());`,
        memoryHook: 'new ArrayList<>(map.keySet() / values() / entrySet()).',
        hint: 'Pass keySet(), values(), or entrySet() to ArrayList constructor.',
        tags: 'dsa,java-collections,hashmap,list',
        difficulty: 'EASY',
      },
      {
        question: 'Sort a list of Employees by salary (ascending & descending).',
        answer: `Use \`Comparator.comparingDouble(Employee::getSalary)\` (add \`.reversed()\` for descending, and \`.thenComparing(Employee::getName)\` for tie-breaking).`,
        answerHi: `\`employees.sort(Comparator.comparingDouble(Employee::getSalary))\` (descending ke liye \`.reversed()\`).`,
        explanation: `Works cleanly with both \`list.sort(...)\` (in-place) and \`stream().sorted(...)\`.`,
        explanationHi: `\`Comparator.comparingDouble\` aur \`.reversed()\` sabse clean approach hai.`,
        codeExample: `// Ascending
employees.sort(Comparator.comparingDouble(Employee::getSalary));
// Descending with name tie-breaker
employees.sort(Comparator.comparingDouble(Employee::getSalary)
    .reversed()
    .thenComparing(Employee::getName));`,
        memoryHook: 'Comparator.comparingDouble(Employee::getSalary).reversed().',
        hint: 'Use Comparator.comparingDouble.',
        tags: 'dsa,java-collections,comparator,sorting',
        difficulty: 'EASY',
      },
      {
        question: 'Find the highest-paid Employee from a list.',
        answer: `Stream the list and call \`.max(Comparator.comparingDouble(Employee::getSalary))\`.

**Complexity:** **O(n) time**, **O(1) space** (no sorting needed!).`,
        answerHi: `\`employees.stream().max(Comparator.comparingDouble(Employee::getSalary))\` — bina sort kiye **O(n)** me mil jaata hai!`,
        explanation: `Using \`.max()\` is **O(n)** instead of sorting (\`O(n log n)\`).`,
        explanationHi: `Sorting (\`O(n log n)\`) ki jagah \`.max()\` **O(n)** me result deta hai.`,
        codeExample: `Optional<Employee> top = employees.stream()
    .max(Comparator.comparingDouble(Employee::getSalary));`,
        memoryHook: 'stream().max(Comparator.comparingDouble(Employee::getSalary)).',
        hint: 'Use Stream.max() with Comparator.comparingDouble.',
        tags: 'dsa,java-collections,streams,employee',
        difficulty: 'EASY',
      },
      {
        question: 'Group Employees by Department using Java 8 Streams.',
        answer: `Use \`Collectors.groupingBy(Employee::getDepartment)\` to get \`Map<String, List<Employee>>\`.`,
        answerHi: `\`employees.stream().collect(Collectors.groupingBy(Employee::getDepartment))\` use karo — \`Map<String, List<Employee>>\` mil jayega.`,
        explanation: `You can also pass a downstream collector like \`Collectors.counting()\` to get headcount per department.`,
        explanationHi: `Downstream collector (jaise \`Collectors.counting()\`) bhi pass kar sakte ho.`,
        codeExample: `Map<String, List<Employee>> byDept = employees.stream()
    .collect(Collectors.groupingBy(Employee::getDepartment));`,
        memoryHook: 'Collectors.groupingBy(Employee::getDepartment).',
        hint: 'Use Collectors.groupingBy.',
        tags: 'dsa,java-collections,streams,groupingby',
        difficulty: 'EASY',
      },
      {
        question: 'Find the Second-Highest Salary using Java 8 Streams.',
        answer: `Map to distinct salaries, sort in reverse order, skip the first, and take \`findFirst()\`:
\`employees.stream().map(Employee::getSalary).distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst()\`.`,
        answerHi: `\`map(Employee::getSalary).distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst()\` — \`distinct()\` zaroor lagayein taaki duplicate top salary skip ho!`,
        explanation: `\`.distinct()\` ensures two employees tied at the top salary don't return the same top salary as second-highest.`,
        explanationHi: `\`distinct()\` duplicate max salary ko handle karta hai.`,
        codeExample: `Optional<Double> secondMax = employees.stream()
    .map(Employee::getSalary)
    .distinct()
    .sorted(Comparator.reverseOrder())
    .skip(1)
    .findFirst();`,
        memoryHook: 'distinct().sorted(reverseOrder()).skip(1).findFirst().',
        hint: 'Map to salary, call distinct(), sort descending, skip(1), findFirst().',
        tags: 'dsa,java-collections,streams,second-highest',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Find duplicate numbers in a List using Java 8 Streams.',
        answer: `Use a \`Set<Integer> seen = new HashSet<>();\` inside \`.filter(n -> !seen.add(n))\` and collect into a \`Set\`, or use \`Collectors.groupingBy(Function.identity(), Collectors.counting())\` and filter \`count > 1\`.`,
        answerHi: `\`Set<Integer> seen = new HashSet<>();\` ke saath \`list.stream().filter(n -> !seen.add(n)).collect(Collectors.toSet())\` use karo.`,
        explanation: `Using \`groupingBy\` + \`counting()\` is purely stateless/functional if parallel streams are used.`,
        explanationHi: `Parallel stream me \`groupingBy + counting\` safe rehta hai; normal stream me \`!seen.add(n)\` fast hai.`,
        codeExample: `Set<Integer> seen = new HashSet<>();
Set<Integer> dupes = list.stream()
    .filter(n -> !seen.add(n))
    .collect(Collectors.toSet());`,
        memoryHook: 'filter(n -> !seen.add(n)).collect(toSet()).',
        hint: 'Filter using !seen.add(n) or groupingBy with counting().',
        tags: 'dsa,java-collections,streams,duplicates',
        difficulty: 'EASY',
      },
      {
        question: 'Find the sum of all elements in a List using Streams.',
        answer: `Convert to \`IntStream\` via \`mapToInt(Integer::intValue).sum()\` (or \`reduce(0, Integer::sum)\`).`,
        answerHi: `\`list.stream().mapToInt(Integer::intValue).sum()\` use karo (unboxed \`IntStream\` fast hota hai).`,
        explanation: `\`mapToInt().sum()\` avoids boxing overhead compared to \`reduce(0, Integer::sum)\`.`,
        explanationHi: `\`mapToInt().sum()\` boxing avoid karta hai.`,
        codeExample: `int sum = list.stream().mapToInt(Integer::intValue).sum();`,
        memoryHook: 'mapToInt(Integer::intValue).sum().',
        hint: 'Use mapToInt().sum().',
        tags: 'dsa,java-collections,streams,sum',
        difficulty: 'EASY',
      },
      {
        question: 'Find even and odd numbers from a List using Streams (partitioningBy).',
        answer: `Use \`Collectors.partitioningBy(n -> n % 2 == 0)\` to split into \`Map<Boolean, List<Integer>>\` (\`true\` = evens, \`false\` = odds) in a **single pass**!`,
        answerHi: `\`Collectors.partitioningBy(n -> n % 2 == 0)\` se ek hi pass me \`true\` (even) aur \`false\` (odd) dono lists mil jaati hain!`,
        explanation: `\`partitioningBy\` separates into two lists without running two separate streams.`,
        explanationHi: `Do alag streams chalane ki zaroorat nahi padti.`,
        codeExample: `Map<Boolean, List<Integer>> parts = list.stream()
    .collect(Collectors.partitioningBy(n -> n % 2 == 0));
List<Integer> evens = parts.get(true);
List<Integer> odds = parts.get(false);`,
        memoryHook: 'Collectors.partitioningBy(n -> n % 2 == 0) -> single pass!',
        hint: 'Use Collectors.partitioningBy.',
        tags: 'dsa,java-collections,streams,partitioningby',
        difficulty: 'EASY',
      },
      {
        question: 'Find Maximum and Minimum in a List using Streams.',
        answer: `Use \`list.stream().mapToInt(Integer::intValue).summaryStatistics()\` to get \`getMax()\` and \`getMin()\` in one pass (or \`.max(Integer::compare)\` / \`.min(Integer::compare)\`).`,
        answerHi: `\`summaryStatistics()\` se ek hi pass me \`getMax()\`, \`getMin()\`, \`getSum()\`, aur \`getAverage()\` sab mil jaata hai!`,
        explanation: `\`IntSummaryStatistics\` computes min, max, sum, count, and average in a single pass.`,
        explanationHi: `\`IntSummaryStatistics\` ek hi traversal me saare stats nikal deta hai.`,
        codeExample: `IntSummaryStatistics stats = list.stream()
    .mapToInt(Integer::intValue)
    .summaryStatistics();
int max = stats.getMax(), min = stats.getMin();`,
        memoryHook: 'mapToInt().summaryStatistics() -> getMax(), getMin() in 1 pass!',
        hint: 'Use summaryStatistics() or Stream.min/max.',
        tags: 'dsa,java-collections,streams,min-max',
        difficulty: 'EASY',
      },
      {
        question: 'Convert a List of Strings to Uppercase using Streams.',
        answer: `Use \`list.stream().map(String::toUpperCase).toList()\`.`,
        answerHi: `\`list.stream().map(String::toUpperCase).toList()\` use karo.`,
        explanation: `Method reference \`String::toUpperCase\` transforms every element cleanly.`,
        explanationHi: `\`map(String::toUpperCase)\` har string ko uppercase me convert karta hai.`,
        codeExample: `List<String> upper = list.stream()
    .map(String::toUpperCase)
    .collect(Collectors.toList());`,
        memoryHook: 'stream().map(String::toUpperCase).toList().',
        hint: 'Use Stream.map with String::toUpperCase.',
        tags: 'dsa,java-collections,streams,map',
        difficulty: 'EASY',
      },
      {
        question: 'Partition Employees based on salary threshold (e.g. > 50,000) using Streams.',
        answer: `Use \`Collectors.partitioningBy(e -> e.getSalary() > 50000)\` → returns \`Map<Boolean, List<Employee>>\`.`,
        answerHi: `\`employees.stream().collect(Collectors.partitioningBy(e -> e.getSalary() > 50000))\` use karo.`,
        explanation: `\`true\` holds employees earning \`> 50000\`, \`false\` holds the rest.`,
        explanationHi: `\`true\` key me high earners aur \`false\` me baaki employees aate hain.`,
        codeExample: `Map<Boolean, List<Employee>> partitioned = employees.stream()
    .collect(Collectors.partitioningBy(e -> e.getSalary() > 50000));`,
        memoryHook: 'Collectors.partitioningBy(e -> e.getSalary() > 50000).',
        hint: 'Use Collectors.partitioningBy with a salary predicate.',
        tags: 'dsa,java-collections,streams,partitioningby,employee',
        difficulty: 'EASY',
      },
      {
        question: 'Find the Top 3 Highest-Paid Employees using Streams.',
        answer: `Sort descending by salary, then take \`.limit(3)\`:
\`employees.stream().sorted(Comparator.comparingDouble(Employee::getSalary).reversed()).limit(3).toList()\`.`,
        answerHi: `Salary par descending sort karke \`.limit(3)\` laga do!`,
        explanation: `Clean declarative pipeline with \`sorted(...reversed()).limit(3)\`.`,
        explanationHi: `\`sorted(reversed()).limit(3)\` se top 3 employees mil jaate hain.`,
        codeExample: `List<Employee> top3 = employees.stream()
    .sorted(Comparator.comparingDouble(Employee::getSalary).reversed())
    .limit(3)
    .collect(Collectors.toList());`,
        memoryHook: 'sorted(comparingDouble(getSalary).reversed()).limit(3).',
        hint: 'Sort descending by salary and call limit(3).',
        tags: 'dsa,java-collections,streams,top-k,employee',
        difficulty: 'EASY',
      },
      {
        question: 'Count the frequency of each word in a sentence using Java 8 Streams.',
        answer: `Split on \`"\\\\s+"\`, stream with \`Arrays.stream(...)\`, and collect using \`Collectors.groupingBy(Function.identity(), Collectors.counting())\`.`,
        answerHi: `\`Arrays.stream(sentence.trim().split("\\\\s+")).collect(Collectors.groupingBy(Function.identity(), Collectors.counting()))\` use karo.`,
        explanation: `Returns \`Map<String, Long>\` with every word's frequency.`,
        explanationHi: `\`Map<String, Long>\` me har word ka count mil jaata hai.`,
        codeExample: `Map<String, Long> wordFreq = Arrays.stream(sentence.trim().split("\\\\s+"))
    .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()));`,
        memoryHook: 'groupingBy(Function.identity(), counting()).',
        hint: 'Split by whitespace and collect with groupingBy + counting.',
        tags: 'dsa,java-collections,streams,frequency,words',
        difficulty: 'EASY',
      },
    ],
  },
  {
    name: '34. DSA: Recursion Essentials & Tower of Hanoi',
    description:
      '7 classic recursion interview questions: reverse number, power, sum of digits, print 1..N and N..1, palindrome check, and Tower of Hanoi.',
    color: 'amber',
    icon: 'code',
    order: 34,
    category: 'DSA & Problem Solving',
    questions: [
      {
        question: 'Reverse a Number using Recursion.',
        answer: `Pass an accumulator \`rev\`: base case \`if (n == 0) return rev;\`, recursive call \`return reverseRec(n / 10, rev * 10 + n % 10);\`.

**Complexity:** **O(d) time & stack space**.`,
        answerHi: `Helper me \`rev\` accumulator pass karo: base case \`n == 0\` par \`rev\` return karo, warna \`reverseRec(n / 10, rev * 10 + n % 10)\`.`,
        explanation: `Tail-recursive helper avoids needing \`Math.pow(10, digits)\`.`,
        explanationHi: `Accumulator pass karne se \`Math.pow\` ki zaroorat nahi padti.`,
        codeExample: `public int reverseNumRec(int n, int rev) {
    if (n == 0) return rev;
    return reverseNumRec(n / 10, rev * 10 + (n % 10));
}`,
        memoryHook: 'reverseRec(n / 10, rev * 10 + n % 10).',
        hint: 'Pass the partial reversed number as a second parameter.',
        tags: 'dsa,recursion,numbers,reverse',
        difficulty: 'EASY',
      },
      {
        question: 'Calculate Power (x^n) using Fast Recursion (O(log n)).',
        answer: `Base case \`n == 0 -> 1\`. Compute \`half = pow(x, n / 2)\`. If \`n\` is even, return \`half * half\`; if odd, return \`x * half * half\`.

**Complexity:** **O(log n) time & stack space**.`,
        answerHi: `Base case \`n == 0 -> 1\`. \`half = pow(x, n / 2)\` nikalo: even par \`half * half\`, odd par \`x * half * half\`. **O(log n)** me chalta hai!`,
        explanation: `Store \`half\` in a variable instead of calling \`pow(x, n/2) * pow(x, n/2)\` twice (which would degrade to \`O(n)\`)!`,
        explanationHi: `\`half\` variable me store karna zaroori hai, warna 2 baar call karne se \`O(n)\` ho jayega.`,
        codeExample: `public long powerRec(long x, int n) {
    if (n == 0) return 1;
    long half = powerRec(x, n / 2);
    return (n % 2 == 0) ? half * half : x * half * half;
}`,
        memoryHook: 'Compute half = pow(x, n/2) ONCE, then square it!',
        hint: 'Divide exponent by 2 and cache the half result.',
        tags: 'dsa,recursion,math,power',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Find Sum of Digits of a number using Recursion.',
        answer: `Base case: \`if (n == 0) return 0;\`. Recursive case: \`return (n % 10) + sumDigits(n / 10);\`.

**Complexity:** **O(d) time & stack space**.`,
        answerHi: `Base case \`n == 0 -> 0\`. Recursive step: \`(n % 10) + sumDigits(n / 10)\`.`,
        explanation: `Each frame peels off the last digit and adds it on unwind.`,
        explanationHi: `Har call last digit add karke \`n / 10\` par recurse karta hai.`,
        codeExample: `public int sumDigitsRec(int n) {
    n = Math.abs(n);
    if (n == 0) return 0;
    return (n % 10) + sumDigitsRec(n / 10);
}`,
        memoryHook: '(n % 10) + sumDigits(n / 10).',
        hint: 'Peel off last digit with % 10 and recurse on n / 10.',
        tags: 'dsa,recursion,digits,sum',
        difficulty: 'EASY',
      },
      {
        question: 'Print numbers from 1 to N using Recursion.',
        answer: `Base case \`if (n == 0) return;\`. **Recurse first** \`print1ToN(n - 1)\`, then print \`n\` on the way back up!

**Complexity:** **O(n) time & stack space**.`,
        answerHi: `Base case \`n == 0 -> return\`. Pehle \`print1ToN(n - 1)\` call karo, aur **baad me** \`n\` print karo (unwind hote waqt 1..N print hoga)!`,
        explanation: `Printing *after* the recursive call (head recursion) reverses the order to \`1, 2, ..., N\`.`,
        explanationHi: `Recursive call ke baad print karne se \`1\` se \`N\` order me print hota hai.`,
        codeExample: `public void print1ToN(int n) {
    if (n == 0) return;
    print1ToN(n - 1);
    System.out.print(n + " ");
}`,
        memoryHook: 'Recurse(n - 1) FIRST, print(n) AFTER -> 1..N!',
        hint: 'Print after the recursive call so smaller numbers print first.',
        tags: 'dsa,recursion,basics',
        difficulty: 'EASY',
      },
      {
        question: 'Print numbers from N to 1 using Recursion.',
        answer: `Base case \`if (n == 0) return;\`. **Print \`n\` first**, then recurse \`printNTo1(n - 1)\`.

**Complexity:** **O(n) time & stack space**.`,
        answerHi: `Base case \`n == 0 -> return\`. Pehle \`n\` print karo, phir \`printNTo1(n - 1)\` call karo.`,
        explanation: `Printing *before* the recursive call (tail recursion) prints \`N, N-1, ..., 1\`.`,
        explanationHi: `Recursive call se pehle print karne par \`N\` se \`1\` print hota hai.`,
        codeExample: `public void printNTo1(int n) {
    if (n == 0) return;
    System.out.print(n + " ");
    printNTo1(n - 1);
}`,
        memoryHook: 'print(n) FIRST, recurse(n - 1) AFTER -> N..1!',
        hint: 'Print n before making the recursive call.',
        tags: 'dsa,recursion,basics',
        difficulty: 'EASY',
      },
      {
        question: 'Check whether a String is Palindrome using Recursion.',
        answer: `Pass \`left\` and \`right\` indices. Base case: \`if (left >= right) return true;\`. If \`s.charAt(left) != s.charAt(right)\` return \`false\`; else recurse on \`(left + 1, right - 1)\`.

**Complexity:** **O(n) time & stack space**.`,
        answerHi: `\`left\` aur \`right\` pointers pass karo: agar \`left >= right\` to \`true\`; agar characters mismatch hon to \`false\`; warna \`isPal(s, left + 1, right - 1)\`.`,
        explanation: `Avoids creating substrings at every step.`,
        explanationHi: `Index pointers use karne se substring creation ka overhead nahi hota.`,
        codeExample: `public boolean isPalindromeRec(String s, int l, int r) {
    if (l >= r) return true;
    if (s.charAt(l) != s.charAt(r)) return false;
    return isPalindromeRec(s, l + 1, r - 1);
}`,
        memoryHook: 'if (l >= r) true; mismatch -> false; else (l+1, r-1).',
        hint: 'Compare outer characters and recurse inward on l+1 and r-1.',
        tags: 'dsa,recursion,palindrome,strings',
        difficulty: 'EASY',
      },
      {
        question: 'Solve Tower of Hanoi for N disks using Recursion.',
        answer: `To move \`n\` disks from \`src\` to \`dest\` using \`aux\`:
1. Move \`n - 1\` disks from \`src\` → \`aux\` (using \`dest\`)
2. Move disk \`n\` from \`src\` → \`dest\`
3. Move \`n - 1\` disks from \`aux\` → \`dest\` (using \`src\`)

**Total moves:** \`2^n - 1\`. **Complexity:** **O(2^n) time**, **O(n) space**.`,
        answerHi: `\`n\` disks ko \`src\` se \`dest\` le jaane ke 3 steps:
1. \`n - 1\` disks ko \`src → aux\` move karo (\`dest\` ki madad se)
2. Sabse badi disk \`n\` ko \`src → dest\` move karo
3. \`n - 1\` disks ko \`aux → dest\` move karo (\`src\` ki madad se).
Total moves = **\`2^n - 1\`**.`,
        explanation: `Classic 3-step divide-and-conquer recursion.`,
        explanationHi: `Har step par \`n-1\` subproblem solve karke largest disk move karte hain.`,
        codeExample: `public void towerOfHanoi(int n, char src, char aux, char dest) {
    if (n == 0) return;
    towerOfHanoi(n - 1, src, dest, aux);
    System.out.println("Move disk " + n + " from " + src + " to " + dest);
    towerOfHanoi(n - 1, aux, src, dest);
}`,
        memoryHook: 'Move n-1 to aux -> Move disk n to dest -> Move n-1 from aux to dest (2^n - 1 moves).',
        hint: 'Break into moving n-1 disks to helper rod, largest disk to target, then n-1 to target.',
        tags: 'dsa,recursion,tower-of-hanoi',
        difficulty: 'MEDIUM',
      },
    ],
  },
  {
    name: '35. DSA: Java 8 Stream API Interview Coding',
    description:
      '14 high-frequency Java 8 Stream API interview coding questions: filters, distinct, 2nd highest/lowest, sorting, char frequency, first non-repeating, joining, summaryStatistics, dept average salary.',
    color: 'amber',
    icon: 'code',
    order: 35,
    category: 'DSA & Problem Solving',
    questions: [
      {
        question: 'Find all Even Numbers from a List using Java 8 Streams.',
        answer: `Filter with \`n -> n % 2 == 0\` and collect: \`list.stream().filter(n -> n % 2 == 0).toList()\`.`,
        answerHi: `\`list.stream().filter(n -> n % 2 == 0).collect(Collectors.toList())\` use karo.`,
        explanation: `Basic predicate filtering with Streams.`,
        explanationHi: `Simple \`filter\` predicate se even numbers mil jaate hain.`,
        codeExample: `List<Integer> evens = list.stream()
    .filter(n -> n % 2 == 0)
    .collect(Collectors.toList());`,
        memoryHook: 'filter(n -> n % 2 == 0).',
        hint: 'Use Stream.filter with modulo 2.',
        tags: 'dsa,java8-streams,filter,even',
        difficulty: 'EASY',
      },
      {
        question: 'Find all Odd Numbers from a List using Java 8 Streams.',
        answer: `Filter with \`n -> n % 2 != 0\`: \`list.stream().filter(n -> n % 2 != 0).toList()\`.`,
        answerHi: `\`list.stream().filter(n -> n % 2 != 0).collect(Collectors.toList())\` use karo (note: \`!= 0\` negative odd numbers par bhi chalta hai!).`,
        explanation: `Using \`n % 2 != 0\` instead of \`n % 2 == 1\` handles negative odd numbers like \`-3\` cleanly.`,
        explanationHi: `\`n % 2 != 0\` negative odd numbers (\`-3\`) par bhi sahi kaam karta hai.`,
        codeExample: `List<Integer> odds = list.stream()
    .filter(n -> n % 2 != 0)
    .collect(Collectors.toList());`,
        memoryHook: 'filter(n -> n % 2 != 0) handles negative odds too!',
        hint: 'Use n % 2 != 0 inside Stream.filter.',
        tags: 'dsa,java8-streams,filter,odd',
        difficulty: 'EASY',
      },
      {
        question: 'Find Unique Elements from a List using Java 8 Streams.',
        answer: `Use \`.distinct()\` on the stream: \`list.stream().distinct().toList()\`.`,
        answerHi: `\`list.stream().distinct().collect(Collectors.toList())\` use karo.`,
        explanation: `\`.distinct()\` preserves encounter order for ordered streams.`,
        explanationHi: `\`distinct()\` duplicates hata kar original order rakhta hai.`,
        codeExample: `List<Integer> unique = list.stream()
    .distinct()
    .collect(Collectors.toList());`,
        memoryHook: 'stream().distinct().',
        hint: 'Call distinct() on the stream.',
        tags: 'dsa,java8-streams,distinct',
        difficulty: 'EASY',
      },
      {
        question: 'Find the Second-Highest Number in a List using Java 8 Streams.',
        answer: `\`list.stream().distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst()\`.`,
        answerHi: `\`list.stream().distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst()\` use karo.`,
        explanation: `Always call \`.distinct()\` before sorting so duplicate maximums don't return the same value.`,
        explanationHi: `\`distinct()\` duplicate max values ko skip karne ke liye zaroori hai.`,
        codeExample: `Optional<Integer> secondHighest = list.stream()
    .distinct()
    .sorted(Comparator.reverseOrder())
    .skip(1)
    .findFirst();`,
        memoryHook: 'distinct().sorted(reverseOrder()).skip(1).findFirst().',
        hint: 'Deduplicate, sort descending, skip(1), findFirst().',
        tags: 'dsa,java8-streams,second-highest',
        difficulty: 'EASY',
      },
      {
        question: 'Find the Second-Lowest Number in a List using Java 8 Streams.',
        answer: `\`list.stream().distinct().sorted().skip(1).findFirst()\`.`,
        answerHi: `\`list.stream().distinct().sorted().skip(1).findFirst()\` use karo.`,
        explanation: `Default \`.sorted()\` sorts ascending; \`.skip(1)\` skips the smallest unique number.`,
        explanationHi: `Ascending sort ke baad \`skip(1)\` second-lowest de deta hai.`,
        codeExample: `Optional<Integer> secondLowest = list.stream()
    .distinct()
    .sorted()
    .skip(1)
    .findFirst();`,
        memoryHook: 'distinct().sorted().skip(1).findFirst().',
        hint: 'Deduplicate, sort ascending, skip(1), findFirst().',
        tags: 'dsa,java8-streams,second-lowest',
        difficulty: 'EASY',
      },
      {
        question: 'Sort Numbers in Ascending Order using Java 8 Streams.',
        answer: `\`list.stream().sorted().toList()\`.`,
        answerHi: `\`list.stream().sorted().collect(Collectors.toList())\` use karo.`,
        explanation: `Uses natural ascending order without mutating the original list.`,
        explanationHi: `Original list mutate kiye bina sorted copy return karta hai.`,
        codeExample: `List<Integer> asc = list.stream().sorted().collect(Collectors.toList());`,
        memoryHook: 'stream().sorted().',
        hint: 'Call sorted() with no arguments for natural ascending order.',
        tags: 'dsa,java8-streams,sorting',
        difficulty: 'EASY',
      },
      {
        question: 'Sort Numbers in Descending Order using Java 8 Streams.',
        answer: `\`list.stream().sorted(Comparator.reverseOrder()).toList()\`.`,
        answerHi: `\`list.stream().sorted(Comparator.reverseOrder()).collect(Collectors.toList())\` use karo.`,
        explanation: `\`Comparator.reverseOrder()\` reverses natural ordering.`,
        explanationHi: `\`Comparator.reverseOrder()\` descending order deta hai.`,
        codeExample: `List<Integer> desc = list.stream()
    .sorted(Comparator.reverseOrder())
    .collect(Collectors.toList());`,
        memoryHook: 'sorted(Comparator.reverseOrder()).',
        hint: 'Pass Comparator.reverseOrder() to sorted().',
        tags: 'dsa,java8-streams,sorting',
        difficulty: 'EASY',
      },
      {
        question: 'Find the Frequency of Each Character in a String using Java 8 Streams.',
        answer: `Stream \`s.chars().mapToObj(c -> (char) c)\` and collect with \`Collectors.groupingBy(Function.identity(), Collectors.counting())\`.`,
        answerHi: `\`s.chars().mapToObj(c -> (char) c).collect(Collectors.groupingBy(Function.identity(), Collectors.counting()))\` use karo.`,
        explanation: `\`String.chars()\` returns an \`IntStream\`, so \`mapToObj(c -> (char) c)\` boxes each code unit into \`Character\`.`,
        explanationHi: `\`s.chars()\` IntStream deta hai, isliye \`mapToObj(c -> (char) c)\` zaroori hai.`,
        codeExample: `Map<Character, Long> freq = s.chars()
    .mapToObj(c -> (char) c)
    .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()));`,
        memoryHook: 's.chars().mapToObj(c -> (char) c) + groupingBy(identity, counting).',
        hint: 'Convert IntStream from s.chars() to Stream<Character> and group.',
        tags: 'dsa,java8-streams,frequency,strings',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Find the First Non-Repeating Character in a String using Java 8 Streams.',
        answer: `Group into a \`LinkedHashMap::new\` to preserve order, then stream \`entrySet()\`, filter \`e.getValue() == 1L\`, map to key, and call \`.findFirst()\`.`,
        answerHi: `\`LinkedHashMap::new\` pass karke \`groupingBy\` karo (taaki order rahe), phir \`entrySet().stream().filter(e -> e.getValue() == 1L).map(Map.Entry::getKey).findFirst()\`.`,
        explanation: `Passing \`LinkedHashMap::new\` as the map factory is the crucial interview detail here!`,
        explanationHi: `\`LinkedHashMap::new\` dena mat bhoolna, warna \`HashMap\` insertion order kho dega!`,
        codeExample: `Optional<Character> first = s.chars()
    .mapToObj(c -> (char) c)
    .collect(Collectors.groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting()))
    .entrySet().stream()
    .filter(e -> e.getValue() == 1L)
    .map(Map.Entry::getKey)
    .findFirst();`,
        memoryHook: 'groupingBy(identity, LinkedHashMap::new, counting()) -> filter == 1 -> findFirst.',
        hint: 'Use LinkedHashMap::new as the map supplier in groupingBy.',
        tags: 'dsa,java8-streams,non-repeating,linkedhashmap',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Find the Longest String in a List using Java 8 Streams.',
        answer: `Use \`list.stream().max(Comparator.comparingInt(String::length))\`.`,
        answerHi: `\`list.stream().max(Comparator.comparingInt(String::length))\` use karo.`,
        explanation: `Runs in **O(n)** time and returns \`Optional<String>\`.`,
        explanationHi: `**O(n)** time me \`Optional<String>\` return karta hai.`,
        codeExample: `Optional<String> longest = list.stream()
    .max(Comparator.comparingInt(String::length));`,
        memoryHook: 'max(Comparator.comparingInt(String::length)).',
        hint: 'Use Stream.max with Comparator.comparingInt(String::length).',
        tags: 'dsa,java8-streams,strings,max',
        difficulty: 'EASY',
      },
      {
        question: 'Join a List of Strings using Java 8 Streams (with delimiter, prefix, suffix).',
        answer: `Use \`Collectors.joining(", ")\` (or \`Collectors.joining(", ", "[", "]")\`).`,
        answerHi: `\`list.stream().collect(Collectors.joining(", "))\` use karo (prefix/suffix bhi de sakte ho: \`joining(", ", "[", "]")\`).`,
        explanation: `Cleanly handles empty lists and avoids trailing commas.`,
        explanationHi: `Trailing comma ki tension nahi rehti aur empty list par bhi safe chalta hai.`,
        codeExample: `String joined = list.stream().collect(Collectors.joining(", "));
String wrapped = list.stream().collect(Collectors.joining(", ", "[", "]"));`,
        memoryHook: 'Collectors.joining(", ", "[", "]").',
        hint: 'Use Collectors.joining.',
        tags: 'dsa,java8-streams,joining,strings',
        difficulty: 'EASY',
      },
      {
        question: 'Find Sum and Average of Numbers using Java 8 Streams.',
        answer: `Use \`mapToInt(Integer::intValue).summaryStatistics()\` to get both \`getSum()\` and \`getAverage()\` in a single pass!`,
        answerHi: `\`list.stream().mapToInt(Integer::intValue).summaryStatistics()\` se ek hi pass me \`getSum()\` aur \`getAverage()\` dono mil jaate hain.`,
        explanation: `Or compute \`mapToInt(...).average()\` (returns \`OptionalDouble\`) and \`.sum()\`.`,
        explanationHi: `Single pass me sum, average, min, max sab mil jaata hai.`,
        codeExample: `IntSummaryStatistics stats = list.stream()
    .mapToInt(Integer::intValue)
    .summaryStatistics();
long sum = stats.getSum();
double avg = stats.getAverage();`,
        memoryHook: 'summaryStatistics() -> getSum() & getAverage() in 1 pass.',
        hint: 'Use IntSummaryStatistics from mapToInt().summaryStatistics().',
        tags: 'dsa,java8-streams,sum,average',
        difficulty: 'EASY',
      },
      {
        question: 'Find Employees whose salary is greater than 50,000 using Streams.',
        answer: `\`employees.stream().filter(e -> e.getSalary() > 50000).toList()\`.`,
        answerHi: `\`employees.stream().filter(e -> e.getSalary() > 50000).collect(Collectors.toList())\` use karo.`,
        explanation: `Standard predicate filter on a stream of domain objects.`,
        explanationHi: `Simple \`filter\` predicate on \`Employee::getSalary\`.`,
        codeExample: `List<Employee> highEarners = employees.stream()
    .filter(e -> e.getSalary() > 50000)
    .collect(Collectors.toList());`,
        memoryHook: 'filter(e -> e.getSalary() > 50000).',
        hint: 'Filter employees by salary > 50000.',
        tags: 'dsa,java8-streams,filter,employee',
        difficulty: 'EASY',
      },
      {
        question: 'Find the Average Salary Department-Wise using Java 8 Streams.',
        answer: `Use \`Collectors.groupingBy(Employee::getDepartment, Collectors.averagingDouble(Employee::getSalary))\`.`,
        answerHi: `\`employees.stream().collect(Collectors.groupingBy(Employee::getDepartment, Collectors.averagingDouble(Employee::getSalary)))\` use karo.`,
        explanation: `Returns \`Map<String, Double>\` mapping each department name to its average salary in a single stream pass.`,
        explanationHi: `Ek hi pass me \`Map<String, Double>\` (department -> average salary) mil jaata hai.`,
        codeExample: `Map<String, Double> avgByDept = employees.stream()
    .collect(Collectors.groupingBy(
        Employee::getDepartment,
        Collectors.averagingDouble(Employee::getSalary)
    ));`,
        memoryHook: 'groupingBy(getDepartment, averagingDouble(getSalary)).',
        hint: 'Combine Collectors.groupingBy with Collectors.averagingDouble.',
        tags: 'dsa,java8-streams,groupingby,average,employee',
        difficulty: 'MEDIUM',
      },
    ],
  },
]
