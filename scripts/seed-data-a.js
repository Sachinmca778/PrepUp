// Seed data A: updates for existing 20 problems (slug fixes, lcNum, starterJava, tag normalization)
// Java starter helper
const J = (ret, fn, args, body = '// your code here', def = null) =>
  `class Solution {\n    public ${ret} ${fn}(${args}) {\n        ${body}\n        return ${def};\n    }\n}`

module.exports = {
  updates: [
    {
      slug: 'two-sum', lcNum: 1, topicTag: 'Arrays & Hashing',
      starterJava: J('int[]', 'twoSum', 'int[] nums, int target', '// your code here', 'new int[]{}'),
    },
    {
      slug: 'contains-duplicate', lcNum: 217, topicTag: 'Arrays & Hashing',
      starterJava: J('boolean', 'containsDuplicate', 'int[] nums', '// your code here', 'false'),
    },
    {
      slug: 'valid-anagram', lcNum: 242, topicTag: 'Arrays & Hashing',
      starterJava: J('boolean', 'isAnagram', 'String s, String t', '// your code here', 'false'),
    },
    {
      slug: 'best-time-to-buy-and-sell-stock', lcNum: 121, topicTag: 'Arrays & Hashing',
      starterJava: J('int', 'maxProfit', 'int[] prices', '// your code here', '0'),
    },
    {
      slug: 'reverse-string', lcNum: 344, topicTag: 'Two Pointers',
      starterJava: J('char[]', 'reverseString', 'char[] s', '// your code here — return the reversed array', 's'),
    },
    {
      slug: 'valid-palindrome', lcNum: 125, topicTag: 'Two Pointers',
      starterJava: J('boolean', 'isPalindrome', 'String s', '// your code here', 'false'),
    },
    {
      slug: 'pair-with-target-sum', lcNum: 167, topicTag: 'Two Pointers',
      starterJava: J('int[]', 'pairWithTargetSum', 'int[] nums, int target', '// your code here (sorted array hai — two pointers try karo)', 'new int[]{}'),
    },
    {
      slug: 'longest-substring-without-repeating-characters', lcNum: 3, topicTag: 'Sliding Window',
      starterJava: J('int', 'lengthOfLongestSubstring', 'String s', '// your code here', '0'),
    },
    {
      slug: 'max-consecutive-ones', lcNum: 485, topicTag: 'Sliding Window',
      starterJava: J('int', 'findMaxConsecutiveOnes', 'int[] nums', '// your code here', '0'),
    },
    {
      slug: 'valid-parentheses', lcNum: 20, topicTag: 'Stack',
      starterJava: J('boolean', 'isValid', 'String s', '// your code here', 'false'),
    },
    {
      slug: 'next-greater-element', lcNum: null, topicTag: 'Stack',
      starterJava: J('int[]', 'nextGreaterElements', 'int[] nums', '// your code here (monotonic stack)', 'new int[nums.length]'),
    },
    {
      slug: 'binary-search', lcNum: 704, topicTag: 'Binary Search',
      starterJava: J('int', 'search', 'int[] nums, int target', '// your code here', '-1'),
    },
    {
      slug: 'merge-intervals', lcNum: 56, topicTag: 'Intervals',
      starterJava: J('int[][]', 'merge', 'int[][] intervals', '// your code here', 'new int[0][]'),
    },
    {
      slug: 'maximum-subarray', lcNum: 53, topicTag: '1-D DP',
      starterJava: J('int', 'maxSubArray', 'int[] nums', '// your code here (Kadane)', '0'),
    },
    {
      slug: 'climbing-stairs', lcNum: 70, topicTag: '1-D DP',
      starterJava: J('int', 'climbStairs', 'int n', '// your code here', '0'),
    },
    {
      slug: 'house-robber', lcNum: 198, topicTag: '1-D DP',
      starterJava: J('int', 'rob', 'int[] nums', '// your code here', '0'),
    },
    {
      slug: 'majority-element', lcNum: 169, topicTag: 'Arrays & Hashing',
      starterJava: J('int', 'majorityElement', 'int[] nums', '// your code here (Boyer-Moore ya HashMap)', '0'),
    },
    {
      slug: 'move-zeroes', lcNum: 283, topicTag: 'Two Pointers',
      starterJava: J('int[]', 'moveZeroes', 'int[] nums', '// your code here — return the array', 'nums'),
    },
    {
      slug: 'product-of-array-except-self', lcNum: 238, topicTag: 'Arrays & Hashing',
      starterJava: J('int[]', 'productExceptSelf', 'int[] nums', '// your code here (division allowed nahi hai)', 'new int[nums.length]'),
    },
    {
      slug: 'fizz-buzz', lcNum: 412, topicTag: 'Math & Geometry',
      starterJava: `import java.util.*;\n\nclass Solution {\n    public List<String> fizzBuzz(int n) {\n        // your code here\n        return new ArrayList<>();\n    }\n}`,
    },
  ],
  // malformed slugs in DB → correct slug
  slugFixes: {
    'ax-consecutive-ones': 'max-consecutive-ones',
    'erge-intervals': 'merge-intervals',
    'aximum-subarray': 'maximum-subarray',
    'ouse-robber': 'house-robber',
    'ajority-element': 'majority-element',
    'ove-zeroes': 'move-zeroes',
  },
}
