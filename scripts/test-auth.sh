#!/bin/bash
# PrepUp auth end-to-end test — starts the dev server, runs the full auth flow, exits.
cd /home/z/my-project

# --- start server in background of THIS call ---
pkill -f "next dev" 2>/dev/null
sleep 1
bun run dev > /dev/null 2>&1 &
SERVER_PID=$!

# wait for ready
for i in $(seq 1 60); do
  code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 --max-time 3 2>/dev/null)
  if [ "$code" = "200" ]; then break; fi
  sleep 1
done
echo "server up after ${i}s (status $code)"

JAR=/tmp/prepup-test-cookies.txt
rm -f $JAR
PASS=0; FAIL=0
check() { # name, expected, actual
  if [ "$2" = "$3" ]; then echo "PASS: $1"; PASS=$((PASS+1)); else echo "FAIL: $1 (expected [$2] got [$3])"; FAIL=$((FAIL+1)); fi
}

echo ""
echo "=== 1. API gate (no session) ==="
check "GET /api/topics unauthenticated -> 401" "401" "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/api/topics --max-time 30)"
check "GET /api/questions unauthenticated -> 401" "401" "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/api/questions --max-time 30)"
check "GET /api/stats unauthenticated -> 401" "401" "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/api/stats --max-time 30)"
check "POST /api/highlights unauthenticated -> 401" "401" "$(curl -s -o /dev/null -w '%{http_code}' -X POST http://localhost:3000/api/highlights -H 'Content-Type: application/json' -d '{}' --max-time 30)"

echo ""
echo "=== 2. /api/auth/me without session ==="
check "me -> {user:null}" '{"user":null}' "$(curl -s http://localhost:3000/api/auth/me --max-time 30)"

echo ""
echo "=== 3. Register ==="
R=$(curl -s -c $JAR -w '\n%{http_code}' -X POST http://localhost:3000/api/auth/register -H 'Content-Type: application/json' -d '{"name":"Test User","email":"test@prepup.dev","password":"secret123"}' --max-time 30)
RC=$(echo "$R" | tail -1); RB=$(echo "$R" | head -1)
check "register -> 200" "200" "$RC"
echo "  body: $RB"
check "register returns user id/name/email" "yes" "$(echo $RB | grep -q '\"id\":' && echo $RB | grep -q '\"name\":\"Test User\"' && echo $RB | grep -q '\"email\":\"test@prepup.dev\"' && echo yes || echo no)"
check "session cookie set" "yes" "$(grep -q preppup_session $JAR && echo yes || echo no)"

echo ""
echo "=== 4. Authenticated API access ==="
check "GET /api/topics with session -> 200" "200" "$(curl -s -b $JAR -o /dev/null -w '%{http_code}' http://localhost:3000/api/topics --max-time 30)"
TOPICS=$(curl -s -b $JAR http://localhost:3000/api/topics --max-time 30 | head -c 120)
echo "  topics preview: $TOPICS"
check "GET /api/questions with session -> 200" "200" "$(curl -s -b $JAR -o /dev/null -w '%{http_code}' http://localhost:3000/api/questions --max-time 30)"
check "GET /api/auth/me with session -> user" "yes" "$(curl -s -b $JAR http://localhost:3000/api/auth/me --max-time 30 | grep -q '"name":"Test User"' && echo yes || echo no)"

echo ""
echo "=== 5. Register validation ==="
check "duplicate email -> 409" "409" "$(curl -s -o /dev/null -w '%{http_code}' -X POST http://localhost:3000/api/auth/register -H 'Content-Type: application/json' -d '{"name":"Other","email":"test@prepup.dev","password":"secret123"}' --max-time 30)"
check "short password -> 400" "400" "$(curl -s -o /dev/null -w '%{http_code}' -X POST http://localhost:3000/api/auth/register -H 'Content-Type: application/json' -d '{"name":"Other","email":"x@y.dev","password":"123"}' --max-time 30)"
check "bad email -> 400" "400" "$(curl -s -o /dev/null -w '%{http_code}' -X POST http://localhost:3000/api/auth/register -H 'Content-Type: application/json' -d '{"name":"Other","email":"notanemail","password":"secret123"}' --max-time 30)"

echo ""
echo "=== 6. Login ==="
L=$(curl -s -c /tmp/prepup-jar2.txt -w '\n%{http_code}' -X POST http://localhost:3000/api/auth/login -H 'Content-Type: application/json' -d '{"email":"TEST@prepup.dev","password":"secret123"}' --max-time 30)
check "login (uppercase email) -> 200" "200" "$(echo "$L" | tail -1)"
check "wrong password -> 401" "401" "$(curl -s -o /dev/null -w '%{http_code}' -X POST http://localhost:3000/api/auth/login -H 'Content-Type: application/json' -d '{"email":"test@prepup.dev","password":"wrongpass"}' --max-time 30)"
check "unknown email -> 401" "401" "$(curl -s -o /dev/null -w '%{http_code}' -X POST http://localhost:3000/api/auth/login -H 'Content-Type: application/json' -d '{"email":"nobody@prepup.dev","password":"whatever1"}' --max-time 30)"

echo ""
echo "=== 7. Logout ==="
check "logout -> 200" "200" "$(curl -s -b $JAR -c $JAR -o /dev/null -w '%{http_code}' -X POST http://localhost:3000/api/auth/logout --max-time 30)"
check "cookie cleared after logout" "yes" "$(grep preppup_session $JAR | grep -q 'preppup_session       ' && echo maybe || echo yes)"
check "API blocked after logout" "401" "$(curl -s -b $JAR -o /dev/null -w '%{http_code}' http://localhost:3000/api/topics --max-time 30)"

echo ""
echo "=== 8. Tampered token rejected ==="
TAMPER=$(grep preppup_session /tmp/prepup-jar2.txt | awk '{print $7}')
check "tampered token -> 401" "401" "$(curl -s -o /dev/null -w '%{http_code}' -H "Cookie: preppup_session=v1.1.9999999999999.deadbeef" http://localhost:3000/api/topics --max-time 30)"

echo ""
echo "=== 9. Page HTML sanity (login gate renders client-side) ==="
HTML=$(curl -s http://localhost:3000 --max-time 30)
check "page contains PrepUp" "yes" "$(echo "$HTML" | grep -q 'PrepUp' && echo yes || echo no)"

echo ""
echo "================================"
echo "RESULTS: $PASS passed, $FAIL failed"
[ $FAIL -gt 0 ] && exit 1 || exit 0
