#!/bin/bash
# Spot-check seeded problems: submit correct JS/Python solutions, expect all tests pass
BASE=http://localhost:3000
J=/tmp/qa.jar
pass=0; fail=0

submit () { # slug lang code
  local id=$(node -e "const{PrismaClient}=require('@prisma/client');const p=new PrismaClient();p.codeProblem.findUnique({where:{slug:'$1'}}).then(x=>{console.log(x?x.id:0);return p.\$disconnect()})")
  local out=$(curl -s -b $J -X POST $BASE/api/code -H 'Content-Type: application/json' \
    -d "{\"mode\":\"submit\",\"problemId\":$id,\"language\":\"$2\",\"code\":$(node -e "process.stdout.write(JSON.stringify(process.argv[1]))" "$3")}")
  local ok=$(echo "$out" | python3 -c "import json,sys
try:
  d=json.load(sys.stdin)
  print('ok' if d.get('ok') else f\"FAIL {d.get('passed')}/{d.get('total')} {str(d.get('stderr'))[:120]}\")
except Exception as e: print('ERR', e)")
  if [ "$ok" = "ok" ]; then pass=$((pass+1)); echo "PASS  $1 ($2)";
  else fail=$((fail+1)); echo "FAIL  $1 ($2) → $ok"; fi
}

submit coin-change javascript 'function coinChange(coins, amount) {
  const dp = Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (const c of coins) for (let a = c; a <= amount; a++) dp[a] = Math.min(dp[a], dp[a - c] + 1);
  return dp[amount] === Infinity ? -1 : dp[amount];
}'

submit merge-intervals python 'def merge(intervals):
    intervals.sort()
    out = []
    for iv in intervals:
        if not out or out[-1][1] < iv[0]:
            out.append(list(iv))
        else:
            out[-1][1] = max(out[-1][1], iv[1])
    return out'

submit word-search python 'def exist(board, word):
    m, n = len(board), len(board[0])
    def dfs(i, j, k):
        if k == len(word): return True
        if i < 0 or j < 0 or i >= m or j >= n or board[i][j] != word[k]: return False
        t, board[i][j] = board[i][j], "#"
        r = dfs(i+1,j,k+1) or dfs(i-1,j,k+1) or dfs(i,j+1,k+1) or dfs(i,j-1,k+1)
        board[i][j] = t
        return r
    return any(dfs(i, j, 0) for i in range(m) for j in range(n))'

submit trapping-rain-water javascript 'function trap(height) {
  let l = 0, r = height.length - 1, lm = 0, rm = 0, w = 0;
  while (l < r) {
    if (height[l] < height[r]) {
      lm = Math.max(lm, height[l]); w += lm - height[l]; l++;
    } else {
      rm = Math.max(rm, height[r]); w += rm - height[r]; r--;
    }
  }
  return w;
}'

submit number-of-islands python 'def num_islands(grid):
    m, n = len(grid), len(grid[0])
    def sink(i, j):
        if i < 0 or j < 0 or i >= m or j >= n or grid[i][j] != "1": return
        grid[i][j] = "0"
        sink(i+1,j); sink(i-1,j); sink(i,j+1); sink(i,j-1)
    c = 0
    for i in range(m):
        for j in range(n):
            if grid[i][j] == "1": c += 1; sink(i, j)
    return c'

submit pascals-triangle javascript 'function generate(numRows) {
  const out = [];
  for (let i = 0; i < numRows; i++) {
    const row = Array(i + 1).fill(1);
    for (let j = 1; j < i; j++) row[j] = out[i - 1][j - 1] + out[i - 1][j];
    out.push(row);
  }
  return out;
}'

submit roman-to-integer python 'def roman_to_int(s):
    v = {"I":1,"V":5,"X":10,"L":50,"C":100,"D":500,"M":1000}
    total = 0
    for i, ch in enumerate(s):
        if i + 1 < len(s) and v[ch] < v[s[i+1]]: total -= v[ch]
        else: total += v[ch]
    return total'

submit counting-bits javascript 'function countBits(n) {
  const ans = [0];
  for (let i = 1; i <= n; i++) ans[i] = ans[i >> 1] + (i & 1);
  return ans;
}'

submit two-sum java 'class Solution {
    public int[] twoSum(int[] nums, int target) {
        java.util.HashMap<Integer, Integer> map = new java.util.HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            Integer j = map.get(target - nums[i]);
            if (j != null) return new int[]{j, i};
            map.put(nums[i], i);
        }
        return new int[]{};
    }
}'

submit set-matrix-zeroes javascript 'function setZeroes(matrix) {
  const rows = new Set(), cols = new Set();
  for (let i = 0; i < matrix.length; i++)
    for (let j = 0; j < matrix[0].length; j++)
      if (matrix[i][j] === 0) { rows.add(i); cols.add(j); }
  for (const r of rows) for (let j = 0; j < matrix[0].length; j++) matrix[r][j] = 0;
  for (const c of cols) for (let i = 0; i < matrix.length; i++) matrix[i][c] = 0;
  return matrix;
}'

submit sliding-window-maximum python 'from collections import deque
def max_sliding_window(nums, k):
    dq = deque()
    out = []
    for i, x in enumerate(nums):
        while dq and nums[dq[-1]] <= x: dq.pop()
        dq.append(i)
        if dq[0] <= i - k: dq.popleft()
        if i >= k - 1: out.append(nums[dq[0]])
    return out'

submit longest-common-subsequence java 'class Solution {
    public int longestCommonSubsequence(String text1, String text2) {
        int m = text1.length(), n = text2.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                dp[i][j] = text1.charAt(i - 1) == text2.charAt(j - 1)
                    ? dp[i - 1][j - 1] + 1
                    : Math.max(dp[i - 1][j], dp[i][j - 1]);
        return dp[m][n];
    }
}'

echo "-------------------------"
echo "PASS: $pass  FAIL: $fail"
