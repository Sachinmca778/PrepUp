#!/bin/bash
# Debug the signup flow step by step
set -u
cd /home/z/my-project
TEST_EMAIL="browser-test@prepup.dev"

node -e "
const {PrismaClient} = require('@prisma/client');
const db = new PrismaClient();
db.user.deleteMany({where: {email: '$TEST_EMAIL'}}).then(() => db.\$disconnect());
"

pkill -f "next dev" 2>/dev/null; sleep 1
bun run dev > /dev/null 2>&1 &
for i in $(seq 1 60); do
  code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 --max-time 3 2>/dev/null)
  [ "$code" = "200" ] && break; sleep 1
done
echo "server up"

agent-browser open http://localhost:3000 > /dev/null 2>&1
agent-browser wait --load networkidle > /dev/null 2>&1
sleep 1

echo "=== STEP 1: page state (interactive snapshot) ==="
agent-browser snapshot -i -c 2>&1 | head -30

echo ""
echo "=== STEP 2: click Sign up ==="
agent-browser find text "Sign up" click 2>&1
sleep 1
agent-browser snapshot -i -c 2>&1 | head -25

echo ""
echo "=== STEP 3: fill fields via eval (robust) ==="
agent-browser eval "
(() => {
  const setVal = (id, v) => {
    const el = document.getElementById(id);
    if (!el) return 'missing ' + id;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    return 'ok ' + id;
  };
  return [setVal('auth-name','Browser Test'), setVal('auth-email','$TEST_EMAIL'), setVal('auth-password','secret123')].join(', ');
})()
" 2>&1

echo ""
echo "=== STEP 4: field values check ==="
agent-browser eval "document.getElementById('auth-name')?.value + ' | ' + document.getElementById('auth-email')?.value + ' | ' + document.getElementById('auth-password')?.value" 2>&1

echo ""
echo "=== STEP 5: click Create account ==="
agent-browser find text "Create account" click 2>&1
sleep 3
echo "--- after submit, page text (first 400 chars) ---"
agent-browser eval "document.body.innerText.slice(0, 400)" 2>&1

echo ""
echo "=== STEP 6: console errors ==="
agent-browser errors 2>&1 | head -10
echo "=== console log tail ==="
agent-browser console 2>&1 | tail -10

agent-browser close > /dev/null 2>&1
