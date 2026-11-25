#!/bin/bash
# Complete mock interview quiz: always reveal, then click "Main jaanta tha!"
get_ref() {
  # extracts ref id from snapshot line and prefixes with @
  grep -oE "$1"' \[ref=[^]]+\]' /tmp/snap.txt | head -1 | grep -oE 'ref=[a-zA-Z0-9]+' | cut -d= -f2 | sed 's/^/@/'
}

for i in $(seq 1 12); do
  agent-browser snapshot -i > /tmp/snap.txt 2>&1
  REVEAL=$(get_ref 'button "Answer Reveal Karo"')
  if [ -n "$REVEAL" ]; then
    agent-browser click "$REVEAL" > /dev/null 2>&1
    sleep 0.7
  fi
  agent-browser snapshot -i > /tmp/snap.txt 2>&1
  KNEW=$(get_ref 'button "Main jaanta tha!"')
  if [ -n "$KNEW" ]; then
    agent-browser click "$KNEW" > /dev/null 2>&1
    sleep 0.7
  fi
  agent-browser snapshot > /tmp/snap2.txt 2>&1
  if grep -qE "Outstanding|Good going|Koi baat nahi" /tmp/snap2.txt; then
    echo "RESULT SCREEN REACHED (question $i)"
    break
  fi
done
grep -E "Outstanding|Good going|Koi baat|Score:|Time:" /tmp/snap2.txt | head -5
