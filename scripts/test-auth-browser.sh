#!/bin/bash
# PrepUp auth BROWSER test (v2 — role-based locators)
set -u
cd /home/z/my-project
mkdir -p /tmp/render

TEST_EMAIL="browser-test@prepup.dev"
TEST_NAME="Browser Test"
TEST_PW="secret123"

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
echo "server up after ${i}s"

PASS=0; FAIL=0
ok()  { echo "PASS: $1"; PASS=$((PASS+1)); }
bad() { echo "FAIL: $1"; FAIL=$((FAIL+1)); }
ab()  { agent-browser "$@"; }

# fill a field robustly (React-compatible native setter + input event)
fillf() { # id, value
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

# submit the auth form (unambiguous: the form's submit button)
submit_auth() {
  ab eval "document.querySelector('form button[type=\"submit\"]').click()" > /dev/null 2>&1
}

# open the header account dropdown (Radix needs pointerdown, not click)
open_account_menu() {
  ab eval "
(() => {
  const b = document.querySelector('header button[title=\"Account\"]');
  if (!b) return 'no button';
  b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerId: 1, isPrimary: true }));
  return 'opened';
})()
" > /dev/null 2>&1
}

# --- 1. open app -> login screen ---
ab open http://localhost:3000 > /dev/null 2>&1
ab wait --load networkidle > /dev/null 2>&1
sleep 1
if ab wait --text "Log in" --timeout 15000 > /dev/null 2>&1; then ok "login screen shown"; else bad "login screen shown"; fi
ab screenshot /tmp/render/auth-01-login.png > /dev/null 2>&1
GATE=$(ab eval "fetch('/api/topics').then(r=>r.status)" 2>/dev/null | tail -1)
[ "$GATE" = "401" ] && ok "browser fetch /api/topics -> 401" || bad "browser fetch /api/topics (got: $GATE)"

# --- 2. sign up via UI ---
ab find role button click --name "Sign up" > /dev/null 2>&1
sleep 0.5
fillf auth-name "$TEST_NAME"
fillf auth-email "$TEST_EMAIL"
fillf auth-password "$TEST_PW"
ab screenshot /tmp/render/auth-02-signup-filled.png > /dev/null 2>&1
ab find role button click --name "Create account" > /dev/null 2>&1
if ab wait --text "Dashboard" --timeout 25000 > /dev/null 2>&1; then ok "signup -> app loaded (Dashboard visible)"; else bad "signup -> app loaded"; fi
sleep 2
ab wait --load networkidle > /dev/null 2>&1
ab screenshot /tmp/render/auth-03-dashboard.png > /dev/null 2>&1
if ab wait --text "$TEST_NAME" --timeout 8000 > /dev/null 2>&1; then ok "user name in header"; else bad "user name in header"; fi

# --- 3. data loads while logged in ---
QCOUNT=$(ab eval "fetch('/api/questions').then(r=>r.json()).then(d=>d.length)" 2>/dev/null | tail -1)
[ -n "$QCOUNT" ] && [ "$QCOUNT" -gt 400 ] 2>/dev/null && ok "questions API returns $QCOUNT items" || bad "questions API (got: $QCOUNT)"

# --- 4. settings account section ---
ab find role tab click --name "Settings" > /dev/null 2>&1 || ab find role button click --name "Settings" > /dev/null 2>&1
sleep 1
if ab wait --text "Account" --timeout 8000 > /dev/null 2>&1; then ok "Settings shows Account card"; else bad "Settings shows Account card"; fi
ab screenshot /tmp/render/auth-04-settings-account.png > /dev/null 2>&1

# --- 5. logout via header dropdown ---
ab find role tab click --name "Dashboard" > /dev/null 2>&1 || ab find role button click --name "Dashboard" > /dev/null 2>&1
sleep 0.5
open_account_menu
sleep 0.8
ab find role menuitem click --name "Log out" > /dev/null 2>&1
if ab wait --text "Create an account" --timeout 25000 > /dev/null 2>&1; then ok "logout -> back to login screen"; else bad "logout -> back to login screen"; fi
ab screenshot /tmp/render/auth-05-loggedout.png > /dev/null 2>&1

# --- 6. log back in ---
fillf auth-email "$TEST_EMAIL"
fillf auth-password "$TEST_PW"
submit_auth
if ab wait --text "Dashboard" --timeout 25000 > /dev/null 2>&1; then ok "re-login -> app loaded"; else bad "re-login -> app loaded"; fi
sleep 1.5
ab screenshot /tmp/render/auth-06-relogin.png > /dev/null 2>&1

# --- 7. wrong password error ---
open_account_menu
sleep 0.8
ab find role menuitem click --name "Log out" > /dev/null 2>&1
ab wait --text "Create an account" --timeout 25000 > /dev/null 2>&1
fillf auth-email "$TEST_EMAIL"
fillf auth-password "wrongpass"
submit_auth
if ab wait --text "Wrong email or password" --timeout 10000 > /dev/null 2>&1; then ok "wrong password -> error shown"; else bad "wrong password -> error shown"; fi
ab screenshot /tmp/render/auth-07-wrongpw.png > /dev/null 2>&1

ab close > /dev/null 2>&1
echo ""
echo "================================"
echo "BROWSER RESULTS: $PASS passed, $FAIL failed"
