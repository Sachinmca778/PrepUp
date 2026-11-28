/* Seed the Code Lab with LeetCode-style problems (idempotent upsert by slug). */
const { PrismaClient } = require('@prisma/client')
const db = new PrismaClient()

const P = (o) => o

const problems = [
  P({
    slug: 'two-sum',
    title: 'Two Sum',
    difficulty: 'MEDIUM',
    topicTag: 'Arrays & Hashing',
    xp: 15,
    order: 1,
    statement:
      'Given an array of integers `nums` and an integer `target`, return the **indices** of the two numbers such that they add up to `target`.\n\nEach input has exactly one solution, and you may not use the same element twice. Return the smaller index first.',
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]' },
    ],
    constraints: '2 <= nums.length <= 1000\n-1000000 <= nums[i] <= 1000000\nExactly one valid answer exists.',
    hint: 'Hash map me pehle se dekhe hue value -> index rakho; har naye number ke liye (target - num) map me dhundo. O(n).',
    functionName: 'twoSum',
    starterJs: `function twoSum(nums, target) {
  // your code here
}`,
    starterPy: `def two_sum(nums, target):
    # your code here
`,
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[3, 3], 6], expected: [0, 1] },
      { args: [[1, 5, 3, 7, 9], 16], expected: [3, 4] },
      { args: [[-3, 4, 3, 90], 0], expected: [0, 2] },
      { args: [[0, 4, 3, 0], 0], expected: [0, 3] },
    ],
  }),
  P({
    slug: 'contains-duplicate',
    title: 'Contains Duplicate',
    difficulty: 'EASY',
    topicTag: 'Arrays & Hashing',
    xp: 10,
    order: 2,
    statement:
      'Given an integer array `nums`, return `true` if any value appears **at least twice**, and `false` if every element is distinct.',
    examples: [
      { input: 'nums = [1,2,3,1]', output: 'true' },
      { input: 'nums = [1,2,3,4]', output: 'false' },
    ],
    constraints: '1 <= nums.length <= 1000\n-1000000 <= nums[i] <= 1000000',
    hint: 'Set banao aur har element check karo pehle se hai ya nahi. Ya length compare karo: new Set(nums).size === nums.length?',
    functionName: 'containsDuplicate',
    starterJs: `function containsDuplicate(nums) {
  // your code here
}`,
    starterPy: `def contains_duplicate(nums):
    # your code here
`,
    tests: [
      { args: [[1, 2, 3, 1]], expected: true },
      { args: [[1, 2, 3, 4]], expected: false },
      { args: [[1, 1, 1, 3, 3, 4, 3, 2, 4, 2]], expected: true },
      { args: [[7]], expected: false },
      { args: [[]], expected: false },
    ],
  }),
  P({
    slug: 'valid-anagram',
    title: 'Valid Anagram',
    difficulty: 'EASY',
    topicTag: 'Arrays & Hashing',
    xp: 10,
    order: 3,
    statement:
      'Given two strings `s` and `t`, return `true` if `t` is an **anagram** of `s`, and `false` otherwise.\n\nAn anagram uses all the original letters exactly once.',
    examples: [
      { input: 's = "anagram", t = "nagaram"', output: 'true' },
      { input: 's = "rat", t = "car"', output: 'false' },
    ],
    constraints: '1 <= s.length, t.length <= 1000\ns and t contain lowercase letters only.',
    hint: 'Dono strings ko sort karke compare karo, ya 26-length frequency array banao.',
    functionName: 'isAnagram',
    starterJs: `function isAnagram(s, t) {
  // your code here
}`,
    starterPy: `def is_anagram(s, t):
    # your code here
`,
    tests: [
      { args: ['anagram', 'nagaram'], expected: true },
      { args: ['rat', 'car'], expected: false },
      { args: ['a', 'ab'], expected: false },
      { args: ['ab', 'a'], expected: false },
      { args: ['aacc', 'ccac'], expected: false },
      { args: ['listen', 'silent'], expected: true },
    ],
  }),
  P({
    slug: 'best-time-to-buy-and-sell-stock',
    title: 'Best Time to Buy and Sell Stock',
    difficulty: 'EASY',
    topicTag: 'Arrays',
    xp: 10,
    order: 4,
    statement:
      'You are given `prices` where `prices[i]` is a stock price on day `i`. Buy on one day and sell on a **later** day. Return the **maximum profit**. If no profit is possible, return `0`.',
    examples: [
      { input: 'prices = [7,1,5,3,6,4]', output: '5', explanation: 'Buy at 1 (day 2), sell at 6 (day 5): 6-1 = 5' },
      { input: 'prices = [7,6,4,3,1]', output: '0' },
    ],
    constraints: '1 <= prices.length <= 1000\n0 <= prices[i] <= 10000',
    hint: 'Ek pass me chalo: minPrice track karo aur har din profit = price - minPrice ka max lo.',
    functionName: 'maxProfit',
    starterJs: `function maxProfit(prices) {
  // your code here
}`,
    starterPy: `def max_profit(prices):
    # your code here
`,
    tests: [
      { args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
      { args: [[7, 6, 4, 3, 1]], expected: 0 },
      { args: [[2, 4, 1]], expected: 2 },
      { args: [[3]], expected: 0 },
      { args: [[1, 2]], expected: 1 },
      { args: [[2, 1, 2, 1, 0, 1, 2]], expected: 2 },
    ],
  }),
  P({
    slug: 'reverse-string',
    title: 'Reverse String',
    difficulty: 'EASY',
    topicTag: 'Two Pointers',
    xp: 10,
    order: 5,
    statement: 'Given an array of characters `s`, return it **reversed** (as a new array or in place — the return value is checked).',
    examples: [
      { input: 's = ["h","e","l","l","o"]', output: '["o","l","l","e","h"]' },
      { input: 's = ["a"]', output: '["a"]' },
    ],
    constraints: '1 <= s.length <= 1000\ns[i] is a printable ASCII character.',
    hint: 'Do pointer lo — start aur end — aur swap karte jao jab tak cross na ho jaye.',
    functionName: 'reverseString',
    starterJs: `function reverseString(s) {
  // your code here
}`,
    starterPy: `def reverse_string(s):
    # your code here
`,
    tests: [
      { args: [['h', 'e', 'l', 'l', 'o']], expected: ['o', 'l', 'l', 'e', 'h'] },
      { args: [['a']], expected: ['a'] },
      { args: [['a', 'b']], expected: ['b', 'a'] },
      { args: [['P', 'r', 'e', 'p', 'U', 'p']], expected: ['p', 'U', 'p', 'e', 'r', 'P'] },
      { args: [[]], expected: [] },
    ],
  }),
  P({
    slug: 'valid-palindrome',
    title: 'Valid Palindrome',
    difficulty: 'EASY',
    topicTag: 'Two Pointers',
    xp: 10,
    order: 6,
    statement:
      'A phrase is a **palindrome** if, after lowercasing and removing all non-alphanumeric characters, it reads the same forwards and backwards. Given string `s`, return `true` if it is a palindrome.',
    examples: [
      { input: 's = "A man, a plan, a canal: Panama"', output: 'true' },
      { input: 's = "race a car"', output: 'false' },
    ],
    constraints: '1 <= s.length <= 2000\ns consists of printable ASCII characters.',
    hint: 'Do pointer se skip karo non-alphanumeric characters, lowercase karke compare karo.',
    functionName: 'isPalindrome',
    starterJs: `function isPalindrome(s) {
  // your code here
}`,
    starterPy: `def is_palindrome(s):
    # your code here
`,
    tests: [
      { args: ['A man, a plan, a canal: Panama'], expected: true },
      { args: ['race a car'], expected: false },
      { args: [' '], expected: true },
      { args: ['0P'], expected: false },
      { args: ['madam'], expected: true },
      { args: ['No lemon, no melon'], expected: true },
    ],
  }),
  P({
    slug: 'pair-with-target-sum',
    title: 'Pair with Target Sum (sorted)',
    difficulty: 'EASY',
    topicTag: 'Two Pointers',
    xp: 10,
    order: 7,
    statement:
      'Given a **sorted** array `nums` and a `target`, return the indices of the two numbers that add up to the target. Indices must be returned in ascending order. Exactly one solution exists.',
    examples: [
      { input: 'nums = [1,2,3,4,6], target = 6', output: '[1,3]' },
      { input: 'nums = [2,5,9,11], target = 11', output: '[0,2]' },
    ],
    constraints: '2 <= nums.length <= 1000\nnums is sorted in ascending order.\nExactly one solution exists.',
    hint: 'Sorted array hai — left pointer start pe, right pointer end pe; sum chhota ho to left++, bada ho to right--.',
    functionName: 'pairWithTargetSum',
    starterJs: `function pairWithTargetSum(nums, target) {
  // your code here
}`,
    starterPy: `def pair_with_target_sum(nums, target):
    # your code here
`,
    tests: [
      { args: [[1, 2, 3, 4, 6], 6], expected: [1, 3] },
      { args: [[2, 5, 9, 11], 11], expected: [0, 2] },
      { args: [[1, 1], 2], expected: [0, 1] },
      { args: [[-4, -1, 0, 3, 10], -1], expected: [0, 1] },
      { args: [[1, 3, 4, 5, 7, 10, 11], 15], expected: [3, 5] },
    ],
  }),
  P({
    slug: 'longest-substring-without-repeating-characters',
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'MEDIUM',
    topicTag: 'Sliding Window',
    xp: 15,
    order: 8,
    statement: 'Given a string `s`, return the length of the **longest substring** without repeating characters.',
    examples: [
      { input: 's = "abcabcbb"', output: '3', explanation: 'Longest is "abc"' },
      { input: 's = "bbbbb"', output: '1' },
      { input: 's = "pwwkew"', output: '3', explanation: 'Longest is "wke"' },
    ],
    constraints: '0 <= s.length <= 5000\ns consists of English letters, digits, symbols and spaces.',
    hint: 'Sliding window + set/map: window me duplicate milte hi left side shrink karo.',
    functionName: 'lengthOfLongestSubstring',
    starterJs: `function lengthOfLongestSubstring(s) {
  // your code here
}`,
    starterPy: `def length_of_longest_substring(s):
    # your code here
`,
    tests: [
      { args: ['abcabcbb'], expected: 3 },
      { args: ['bbbbb'], expected: 1 },
      { args: ['pwwkew'], expected: 3 },
      { args: [''], expected: 0 },
      { args: ['au'], expected: 2 },
      { args: ['dvdf'], expected: 3 },
      { args: ['abba'], expected: 2 },
      { args: ['tmmzuxt'], expected: 5 },
    ],
  }),
  P({
    slug: 'max-consecutive-ones',
    title: 'Max Consecutive Ones',
    difficulty: 'EASY',
    topicTag: 'Sliding Window',
    xp: 10,
    order: 9,
    statement: 'Given a binary array `nums`, return the maximum number of consecutive `1`s in the array.',
    examples: [
      { input: 'nums = [1,1,0,1,1,1]', output: '3' },
      { input: 'nums = [1,0,1,1,0,1]', output: '2' },
    ],
    constraints: '1 <= nums.length <= 1000\nnums[i] is 0 or 1.',
    hint: 'Ek counter rakho — 1 milte hi count++, 0 milte hi reset; max track karo.',
    functionName: 'findMaxConsecutiveOnes',
    starterJs: `function findMaxConsecutiveOnes(nums) {
  // your code here
}`,
    starterPy: `def find_max_consecutive_ones(nums):
    # your code here
`,
    tests: [
      { args: [[1, 1, 0, 1, 1, 1]], expected: 3 },
      { args: [[1, 0, 1, 1, 0, 1]], expected: 2 },
      { args: [[0, 0, 0]], expected: 0 },
      { args: [[1]], expected: 1 },
      { args: [[1, 1, 1, 1]], expected: 4 },
    ],
  }),
  P({
    slug: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'EASY',
    topicTag: 'Stack',
    xp: 10,
    order: 10,
    statement:
      'Given a string `s` containing just the characters `(`, `)`, `{`, `}`, `[` and `]`, return `true` if the input string is valid.\n\nValid = brackets closed by the same type in the correct order.',
    examples: [
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' },
      { input: 's = "([)]"', output: 'false' },
    ],
    constraints: '1 <= s.length <= 1000',
    hint: 'Stack use karo: opening bracket push, closing milne par top check karke pop. End me stack empty hona chahiye.',
    functionName: 'isValid',
    starterJs: `function isValid(s) {
  // your code here
}`,
    starterPy: `def is_valid(s):
    # your code here
`,
    tests: [
      { args: ['()'], expected: true },
      { args: ['()[]{}'], expected: true },
      { args: ['(]'], expected: false },
      { args: ['([)]'], expected: false },
      { args: ['{[]}'], expected: true },
      { args: [']'], expected: false },
      { args: ['(('], expected: false },
    ],
  }),
  P({
    slug: 'next-greater-element',
    title: 'Next Greater Element',
    difficulty: 'EASY',
    topicTag: 'Stack',
    xp: 10,
    order: 11,
    statement:
      'Given an array `nums`, return an array `answer` where `answer[i]` is the **next greater element** to the right of `nums[i]`. If no greater element exists, put `-1`.',
    examples: [
      { input: 'nums = [4,5,2,25]', output: '[5,25,25,-1]' },
      { input: 'nums = [13,7,6,12]', output: '[-1,12,12,-1]' },
    ],
    constraints: '1 <= nums.length <= 1000\n0 <= nums[i] <= 10000',
    hint: 'Monotonic stack: elements ko stack me rakho, bada element milte har chhote ko pop karke answer bhar do.',
    functionName: 'nextGreaterElements',
    starterJs: `function nextGreaterElements(nums) {
  // your code here
}`,
    starterPy: `def next_greater_elements(nums):
    # your code here
`,
    tests: [
      { args: [[4, 5, 2, 25]], expected: [5, 25, 25, -1] },
      { args: [[13, 7, 6, 12]], expected: [-1, 12, 12, -1] },
      { args: [[1, 2, 3, 4]], expected: [2, 3, 4, -1] },
      { args: [[9, 8, 7]], expected: [-1, -1, -1] },
      { args: [[5]], expected: [-1] },
    ],
  }),
  P({
    slug: 'binary-search',
    title: 'Binary Search',
    difficulty: 'EASY',
    topicTag: 'Binary Search',
    xp: 10,
    order: 12,
    statement:
      'Given a **sorted (ascending)** array `nums` and a `target`, return the **index** of `target`, or `-1` if not found. Expected time: O(log n).',
    examples: [
      { input: 'nums = [-1,0,3,5,9,12], target = 9', output: '4' },
      { input: 'nums = [-1,0,3,5,9,12], target = 2', output: '-1' },
    ],
    constraints: '1 <= nums.length <= 10000\nAll values are unique.\nnums is sorted in ascending order.',
    hint: 'left/right pointer lo, mid nikalo, target se compare karke aadha part discard karo.',
    functionName: 'search',
    starterJs: `function search(nums, target) {
  // your code here
}`,
    starterPy: `def search(nums, target):
    # your code here
`,
    tests: [
      { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
      { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
      { args: [[5], 5], expected: 0 },
      { args: [[5], -5], expected: -1 },
      { args: [[2, 5], 5], expected: 1 },
      { args: [[1, 3, 5, 7, 9, 11, 13, 15], 1], expected: 0 },
      { args: [[1, 3, 5, 7, 9, 11, 13, 15], 15], expected: 7 },
    ],
  }),
  P({
    slug: 'merge-intervals',
    title: 'Merge Intervals',
    difficulty: 'MEDIUM',
    topicTag: 'Intervals',
    xp: 15,
    order: 13,
    statement:
      'Given an array of `intervals` where `intervals[i] = [start, end]`, merge all overlapping intervals and return the non-overlapping intervals **sorted by start**.',
    examples: [
      { input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]' },
      { input: 'intervals = [[1,4],[4,5]]', output: '[[1,5]]' },
    ],
    constraints: '1 <= intervals.length <= 200\n0 <= start <= end <= 10000',
    hint: 'Pehle start ke hisab se sort karo, phir linearly chalte hue: current ka start <= last ka end → merge (max end lo).',
    functionName: 'merge',
    starterJs: `function merge(intervals) {
  // your code here
}`,
    starterPy: `def merge(intervals):
    # your code here
`,
    tests: [
      { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
      { args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { args: [[[1, 4], [0, 4]]], expected: [[0, 4]] },
      { args: [[[1, 4], [2, 3]]], expected: [[1, 4]] },
      { args: [[[5, 6]]], expected: [[5, 6]] },
      { args: [[[1, 10], [2, 3], [4, 5], [11, 12]]], expected: [[1, 10], [11, 12]] },
    ],
  }),
  P({
    slug: 'maximum-subarray',
    title: 'Maximum Subarray (Kadane)',
    difficulty: 'MEDIUM',
    topicTag: 'Dynamic Programming',
    xp: 15,
    order: 14,
    statement: 'Given an integer array `nums`, find the contiguous subarray with the **largest sum** and return that sum.',
    examples: [
      { input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: '[4,-1,2,1] has sum 6' },
      { input: 'nums = [5,4,-1,7,8]', output: '23' },
    ],
    constraints: '1 <= nums.length <= 1000\n-10000 <= nums[i] <= 10000',
    hint: "Kadane's algorithm: current = max(num, current + num); answer = max(answer, current).",
    functionName: 'maxSubArray',
    starterJs: `function maxSubArray(nums) {
  // your code here
}`,
    starterPy: `def max_sub_array(nums):
    # your code here
`,
    tests: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { args: [[1]], expected: 1 },
      { args: [[5, 4, -1, 7, 8]], expected: 23 },
      { args: [[-1]], expected: -1 },
      { args: [[-3, -2, -5]], expected: -2 },
      { args: [[0, 0, 0]], expected: 0 },
    ],
  }),
  P({
    slug: 'climbing-stairs',
    title: 'Climbing Stairs',
    difficulty: 'EASY',
    topicTag: 'Dynamic Programming',
    xp: 10,
    order: 15,
    statement:
      'You are climbing a staircase with `n` steps. Each time you can climb **1 or 2** steps. In how many distinct ways can you reach the top?',
    examples: [
      { input: 'n = 2', output: '2', explanation: '1+1 or 2' },
      { input: 'n = 3', output: '3', explanation: '1+1+1, 1+2, 2+1' },
    ],
    constraints: '1 <= n <= 45',
    hint: 'Fibonacci pattern: ways(n) = ways(n-1) + ways(n-2). Do variables se iterate karo.',
    functionName: 'climbStairs',
    starterJs: `function climbStairs(n) {
  // your code here
}`,
    starterPy: `def climb_stairs(n):
    # your code here
`,
    tests: [
      { args: [2], expected: 2 },
      { args: [3], expected: 3 },
      { args: [1], expected: 1 },
      { args: [4], expected: 5 },
      { args: [5], expected: 8 },
      { args: [10], expected: 89 },
      { args: [30], expected: 1346269 },
    ],
  }),
  P({
    slug: 'house-robber',
    title: 'House Robber',
    difficulty: 'MEDIUM',
    topicTag: 'Dynamic Programming',
    xp: 15,
    order: 16,
    statement:
      'You are a robber planning to rob houses along a street. Each house has money `nums[i]`, but **adjacent houses** cannot both be robbed. Return the maximum amount you can rob.',
    examples: [
      { input: 'nums = [1,2,3,1]', output: '4', explanation: 'Rob house 1 and 3: 1 + 3 = 4' },
      { input: 'nums = [2,7,9,3,1]', output: '12' },
    ],
    constraints: '1 <= nums.length <= 100\n0 <= nums[i] <= 400',
    hint: 'DP: rob(i) = max(rob(i-1), nums[i] + rob(i-2)). Do variables se O(1) space.',
    functionName: 'rob',
    starterJs: `function rob(nums) {
  // your code here
}`,
    starterPy: `def rob(nums):
    # your code here
`,
    tests: [
      { args: [[1, 2, 3, 1]], expected: 4 },
      { args: [[2, 7, 9, 3, 1]], expected: 12 },
      { args: [[5]], expected: 5 },
      { args: [[2, 1, 1, 2]], expected: 4 },
      { args: [[10, 1, 1, 10, 1, 1, 10]], expected: 30 },
      { args: [[0, 0, 0]], expected: 0 },
    ],
  }),
  P({
    slug: 'majority-element',
    title: 'Majority Element',
    difficulty: 'EASY',
    topicTag: 'Arrays & Hashing',
    xp: 10,
    order: 17,
    statement: 'Given an array `nums` of size `n`, return the element that appears **more than n/2 times**. It always exists.',
    examples: [
      { input: 'nums = [3,2,3]', output: '3' },
      { input: 'nums = [2,2,1,1,1,2,2]', output: '2' },
    ],
    constraints: '1 <= nums.length <= 500\nThe majority element always exists.',
    hint: "Boyer-Moore voting: candidate + count. Ya simple frequency map.",
    functionName: 'majorityElement',
    starterJs: `function majorityElement(nums) {
  // your code here
}`,
    starterPy: `def majority_element(nums):
    # your code here
`,
    tests: [
      { args: [[3, 2, 3]], expected: 3 },
      { args: [[2, 2, 1, 1, 1, 2, 2]], expected: 2 },
      { args: [[1]], expected: 1 },
      { args: [[5, 5, 5, 1, 2, 5, 5]], expected: 5 },
      { args: [[-1, -1, 2]], expected: -1 },
    ],
  }),
  P({
    slug: 'move-zeroes',
    title: 'Move Zeroes',
    difficulty: 'EASY',
    topicTag: 'Two Pointers',
    xp: 10,
    order: 18,
    statement:
      'Given an integer array `nums`, move all `0`s to the **end** while keeping the relative order of non-zero elements. Return the resulting array.',
    examples: [
      { input: 'nums = [0,1,0,3,12]', output: '[1,3,12,0,0]' },
      { input: 'nums = [0]', output: '[0]' },
    ],
    constraints: '1 <= nums.length <= 1000\n-231 <= nums[i] <= 231-1',
    hint: 'Slow pointer: jahan non-zero likha jayega. Fast pointer se scan karo.',
    functionName: 'moveZeroes',
    starterJs: `function moveZeroes(nums) {
  // your code here — return the array
}`,
    starterPy: `def move_zeroes(nums):
    # your code here — return the array
`,
    tests: [
      { args: [[0, 1, 0, 3, 12]], expected: [1, 3, 12, 0, 0] },
      { args: [[0]], expected: [0] },
      { args: [[1, 2, 3]], expected: [1, 2, 3] },
      { args: [[0, 0, 0, 1]], expected: [1, 0, 0, 0] },
      { args: [[4, 0, 5, 0, 6, 0]], expected: [4, 5, 6, 0, 0, 0] },
    ],
  }),
  P({
    slug: 'product-of-array-except-self',
    title: 'Product of Array Except Self',
    difficulty: 'MEDIUM',
    topicTag: 'Arrays',
    xp: 15,
    order: 19,
    statement:
      'Given an integer array `nums`, return an array `answer` where `answer[i]` is the **product of all elements except `nums[i]`**. Solve it **without division** in O(n).',
    examples: [
      { input: 'nums = [1,2,3,4]', output: '[24,12,8,6]' },
      { input: 'nums = [-1,1,0,-3,3]', output: '[0,0,9,0,0]' },
    ],
    constraints: '2 <= nums.length <= 500\n-20 <= nums[i] <= 20\nDivision not allowed.',
    hint: 'Prefix product array + suffix product: answer[i] = prefix[i-1] * suffix[i+1].',
    functionName: 'productExceptSelf',
    starterJs: `function productExceptSelf(nums) {
  // your code here
}`,
    starterPy: `def product_except_self(nums):
    # your code here
`,
    tests: [
      { args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
      { args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] },
      { args: [[2, 3]], expected: [3, 2] },
      { args: [[1, 1, 1, 1]], expected: [1, 1, 1, 1] },
      { args: [[0, 0]], expected: [0, 0] },
      { args: [[5, -2]], expected: [-2, 5] },
    ],
  }),
  P({
    slug: 'fizz-buzz',
    title: 'Fizz Buzz',
    difficulty: 'EASY',
    topicTag: 'Math',
    xp: 10,
    order: 20,
    statement:
      'Given an integer `n`, return an array of strings `answer` (1-indexed):\n- `answer[i] == "FizzBuzz"` if `i` divisible by 3 **and** 5\n- `"Fizz"` if divisible by 3\n- `"Buzz"` if divisible by 5\n- otherwise `String(i)`',
    examples: [
      { input: 'n = 5', output: '["1","2","Fizz","4","Buzz"]' },
      { input: 'n = 15', output: '[... "FizzBuzz" at 15]' },
    ],
    constraints: '1 <= n <= 100',
    hint: 'Simple loop + modulo. 3 aur 5 dono ka check pehle karo.',
    functionName: 'fizzBuzz',
    starterJs: `function fizzBuzz(n) {
  // your code here
}`,
    starterPy: `def fizz_buzz(n):
    # your code here
`,
    tests: [
      { args: [5], expected: ['1', '2', 'Fizz', '4', 'Buzz'] },
      { args: [1], expected: ['1'] },
      { args: [3], expected: ['1', '2', 'Fizz'] },
      { args: [15], expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'] },
    ],
  }),
]

async function main() {
  for (const p of problems) {
    await db.codeProblem.upsert({
      where: { slug: p.slug },
      create: {
        slug: p.slug,
        title: p.title,
        difficulty: p.difficulty,
        topicTag: p.topicTag,
        statement: p.statement,
        examples: JSON.stringify(p.examples),
        constraints: p.constraints,
        hint: p.hint,
        functionName: p.functionName,
        starterJs: p.starterJs,
        starterPy: p.starterPy,
        tests: JSON.stringify(p.tests),
        xp: p.xp,
        order: p.order,
      },
      update: {
        title: p.title,
        difficulty: p.difficulty,
        topicTag: p.topicTag,
        statement: p.statement,
        examples: JSON.stringify(p.examples),
        constraints: p.constraints,
        hint: p.hint,
        functionName: p.functionName,
        starterJs: p.starterJs,
        starterPy: p.starterPy,
        tests: JSON.stringify(p.tests),
        xp: p.xp,
        order: p.order,
      },
    })
  }
  const count = await db.codeProblem.count()
  console.log(`Seeded ${problems.length} code problems. Total in DB: ${count}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
