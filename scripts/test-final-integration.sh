#!/bin/bash
# Final integration: highlights/SQL-Lab/MCQ APIs behind auth + screenshots + cleanup
set -u
cd /home/z/my-project
mkdir -p /tmp/render

TEST_EMAIL="browser-test@prepup.dev"
TEST_PW="secret123"

pkill -f "next dev" 2>/dev/null; sleep 1
bun run dev > /dev/null 2>&1 &
for i in $(seq 1 60); do
  code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 --max-time 3 2>/dev/null)
  [ "$code" = "200" ] && break; sleep 1
done
echo "server up"

PASS=0; FAIL=0
ok()  { echo "PASS: $1"; PASS=$((PASS+1)); }
bad() { echo "FAIL: $1"; FAIL=$((FAIL+1)); }

JAR=/tmp/final-cookies.txt; rm -f $JAR
# login via API
LOGIN=$(curl -s -c $JAR -o /dev/null -w '%{http_code}' -X POST http://localhost:3000/api/auth/login -H 'Content-Type: application/json' -d "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PW\"}" --max-time 30)
[ "$LOGIN" = "200" ] && ok "API login" || bad "API login ($LOGIN)"

# 1. highlights save/load/delete through the gate
QID=$(curl -s -b $JAR http://localhost:3000/api/questions --max-time 30 | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>console.log(JSON.parse(d)[0].id))")
H=$(curl -s -b $JAR -w '\n%{http_code}' -X POST http://localhost:3000/api/highlights -H 'Content-Type: application/json' -d "{\"questionId\":$QID,\"field\":\"answer\",\"text\":\"regression test highlight\",\"color\":\"blue\"}" --max-time 30)
[ "$(echo "$H" | tail -1)" = "200" ] && ok "highlight POST with session" || bad "highlight POST"
HID=$(echo "$H" | head -1 | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>console.log(JSON.parse(d).id))")
LIST=$(curl -s -b $JAR "http://localhost:3000/api/highlights?questionId=$QID" --max-time 30)
echo "$LIST" | grep -q "regression test highlight" && ok "highlight GET roundtrip" || bad "highlight GET roundtrip"
# duplicate POST -> dedupe (returns duplicate:true, no second row)
DUP=$(curl -s -b $JAR -X POST http://localhost:3000/api/highlights -H 'Content-Type: application/json' -d "{\"questionId\":$QID,\"field\":\"answer\",\"text\":\"regression test highlight\",\"color\":\"yellow\"}" --max-time 30)
echo "$DUP" | grep -q '"duplicate":true' && ok "highlight duplicate deduped" || bad "highlight dedupe"
curl -s -b $JAR -o /dev/null -X DELETE "http://localhost:3000/api/highlights?id=$HID" --max-time 30
LIST2=$(curl -s -b $JAR "http://localhost:3000/api/highlights?questionId=$QID" --max-time 30)
echo "$LIST2" | grep -q "regression test highlight" && bad "highlight DELETE" || ok "highlight DELETE"

# 2. SQL lab
SQLL=$(curl -s -b $JAR -o /dev/null -w '%{http_code}' http://localhost:3000/api/sql-lab --max-time 30)
[ "$SQLL" = "200" ] && ok "sql-lab endpoint with session" || bad "sql-lab ($SQLL)"

# 3. MCQ
MCQ=$(curl -s -b $JAR -o /dev/null -w '%{http_code}' "http://localhost:3000/api/mcq" --max-time 30)
[ "$MCQ" = "200" ] && ok "mcq endpoint with session" || bad "mcq ($MCQ)"

# 4. stats
ST=$(curl -s -b $JAR -o /dev/null -w '%{http_code}' http://localhost:3000/api/stats --max-time 30)
[ "$ST" = "200" ] && ok "stats endpoint with session" || bad "stats ($ST)"

# 5. screenshots for the record
agent-browser open http://localhost:3000 > /dev/null 2>&1
agent-browser wait --load networkidle > /dev/null 2>&1; sleep 1
agent-browser screenshot /tmp/render/final-01-login-or-app.png > /dev/null 2>&1
# SQL lab tab screenshot (should already be logged in via cookie in browser profile)
agent-browser eval "
(() => {
  const btns = [...document.querySelectorAll('[role=tab]')];
  const sql = btns.find(b => b.textContent.includes('SQL'));
  if (sql) { sql.click(); return 'clicked SQL tab'; }
  return 'no SQL tab (not logged in?)';
})()
" 2>&1
sleep 2
agent-browser screenshot /tmp/render/final-02-sql-lab.png > /dev/null 2>&1
agent-browser close > /dev/null 2>&1

echo ""
echo "================================"
echo "INTEGRATION RESULTS: $PASS passed, $FAIL failed"

# --- cleanup test users (leave DB clean for the real user) ---
node -e "
const {PrismaClient} = require('@prisma/client');
const db = new PrismaClient();
(async () => {
  const r = await db.user.deleteMany({ where: { email: { in: ['test@prepup.dev','browser-test@prepup.dev'] } } });
  console.log('cleaned', r.count, 'test users');
  await db.\$disconnect();
})();
"
node -e "
const {PrismaClient} = require('@prisma/client');
const db = new PrismaClient();
db.user.count().then(async (c) => { console.log('users remaining:', c); await db.\$disconnect(); });
"
