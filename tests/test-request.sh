#!/bin/bash
# Local test for php/request.php. Sends no real mail: it runs PHP's built-in server
# with a fake sendmail and checks the captured message. Usage: bash tests/test-request.sh
cd "$(dirname "$0")/.." || exit 1
ROOT=$(pwd)
PORT=8791
CAP=$(mktemp -d)
chmod +x tests/fake-sendmail.sh
MAIL_CAPTURE_DIR="$CAP" php -d sendmail_path="$ROOT/tests/fake-sendmail.sh" -S 127.0.0.1:$PORT -t "$ROOT" >"$CAP/server.log" 2>&1 &
PID=$!
trap 'kill $PID 2>/dev/null; rm -rf "$CAP"' EXIT
sleep 1
URL=http://127.0.0.1:$PORT/php/request.php
fail=0
check() { if [ "$2" = "$3" ]; then echo "PASS $1"; else echo "FAIL $1 (expected '$3', got '$2')"; fail=1; fi; }
post() { curl -s -o /tmp/resp.$$ -w '%{http_code}' "$URL" "$@"; }
mails() { ls "$CAP"/*.eml 2>/dev/null | wc -l | tr -d ' '; }

code=$(post -d name="Test User" -d email=test@example.com -d phone=555-123-4567 -d category=repair -d details="My laptop will not turn on at all.")
check "valid request returns 200" "$code" 200
check "valid request returns ok:true" "$(cat /tmp/resp.$$)" '{"ok":true}'
check "one mail captured" "$(mails)" 1
EML=$(ls "$CAP"/*.eml | head -1)
grep -qi '^To: matt@mapletechitstudio.tech' "$EML"; check "recipient is matt@mapletechitstudio.tech" $? 0
grep -qi 'inquiry@mapletechitstudio.tech' <(grep -i '^To:' "$EML"); check "inquiry@ is not a recipient" $? 1
grep -qi '^Reply-To: Test User <test@example.com>' "$EML"; check "Reply-To is the visitor" $? 0
grep -q 'My laptop will not turn on' "$EML"; check "body contains details" $? 0

code=$(post -d name="Bot" -d email=bot@example.com -d category=pc -d details="spam spam spam spam" -d website=http://spam)
check "honeypot returns 200" "$code" 200
check "honeypot sends no mail" "$(mails)" 1

code=$(post -d name="X" -d email=bad -d category=pc -d details="short")
check "invalid input returns 422" "$code" 422
code=$(post -d name="Test User" -d email=test@example.com -d category=nope -d details="long enough details")
check "bad category returns 422" "$code" 422
code=$(curl -s -o /dev/null -w '%{http_code}' "$URL")
check "GET returns 405" "$code" 405
check "no extra mail from rejected requests" "$(mails)" 1

rm -f /tmp/resp.$$
[ $fail -eq 0 ] && echo "ALL PASSED" || echo "SOME FAILED"
exit $fail
