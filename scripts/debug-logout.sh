#!/bin/bash
# Debug: open the account dropdown with pointerdown, click Log out
set -u
cd /home/z/my-project
TEST_EMAIL="browser-test@prepup.dev"
TEST_PW="secret123"

pkill -f "next dev" 2>/dev/null; sleep 1
bun run dev > /dev/null 2>&1 &
for i in $(seq 1 60); do
  code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 --max-time 3 2>/dev/null)
  [ "$code" = "200" ] && break; sleep 1
done
echo "server up"

ab() { agent-browser "$@"; }
fillf() {
  ab eval "
(() => {
  const el = document.getElementById('$1');
  if (!el) return 'missing';
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(el, '$2');
  el.dispatchEvent(new Event('input', { bubbles: true }));
  return 'ok';
})()
" > /dev/null 2>&1
}

ab open http://localhost:3000 > /dev/null 2>&1
ab wait --load networkidle > /dev/null 2>&1; sleep 1

# login first
fillf auth-email "$TEST_EMAIL"
fillf auth-password "$TEST_PW"
ab press Enter > /dev/null 2>&1
ab wait --text "Dashboard" --timeout 25000 > /dev/null 2>&1
sleep 2
echo "logged in, opening menu..."

# open account dropdown with pointerdown (Radix needs pointerdown, not click)
ab eval "
(() => {
  const b = document.querySelector('header button[title=\"Account\"]');
  if (!b) return 'no button';
  b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerId: 1, isPrimary: true }));
  return 'dispatched';
})()
"
sleep 1
echo "--- menu state ---"
ab snapshot -i -c 2>&1 | grep -iE "menuitem|log out" || echo "(no menuitem found)"

echo "--- click Log out menuitem ---"
ab find role menuitem click --name "Log out" 2>&1
sleep 2
echo "--- page text after logout (first 200 chars) ---"
ab eval "document.body.innerText.slice(0, 200)" 2>&1

ab close > /dev/null 2>&1
