// Extract the JAVA_HARNESS template from the route file and run it against problem 2
const fs = require('fs')
const src = fs.readFileSync('src/app/api/code/route.ts', 'utf8')
const start = src.indexOf('const JAVA_HARNESS = (fn: string, testsJson: string) => `')
const tickStart = src.indexOf('`', start)
const tickEnd = src.indexOf('`\n', tickStart) // find closing backtick at line start
const template = src.slice(tickStart + 1, tickEnd)

const { PrismaClient } = require('@prisma/client')
const p = new PrismaClient()

async function main() {
  const prob = await p.codeProblem.findUnique({ where: { id: 2 } })
  const tests = JSON.parse(prob.tests)
  const fn = prob.functionName
  const javaEscape = (s) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r')
  // evaluate the template like TS would (it contains ${...} interpolations)
  const testsJson = JSON.stringify(tests)
  const harness = eval('`' + template.replace(/`/g, '\\`') + '`')
  const userCode = `class Solution {
    public boolean containsDuplicate(int[] nums) {
        java.util.HashSet<Integer> seen = new java.util.HashSet<>();
        for (int x : nums) { if (!seen.add(x)) return true; }
        return false;
    }
}`
  fs.mkdirSync('/home/z/my-project/scripts/java-harness-test/api-test', { recursive: true })
  fs.writeFileSync('/home/z/my-project/scripts/java-harness-test/api-test/Main.java', harness + '\n' + userCode)
  console.log('WROTE Main.java — harness lines:', harness.split('\n').length)
  console.log('TESTS string embedded:', JSON.stringify(JSON.stringify(tests)).slice(0, 80))
}
main().catch((e) => { console.error(e); process.exit(1) }).finally(() => p.$disconnect())
