#!/bin/bash
# Auto-play the Cloze game to completion using agent-browser
# Usage: bash scripts/cloze-autoplay.sh
get_ref() {
  agent-browser snapshot -i 2>/dev/null | grep -oE "$1" | grep -oE 'e[0-9]+' | head -1
}

for step in $(seq 1 40); do
  # finished?
  DONE=$(agent-browser snapshot -i 2>/dev/null | grep -c 'Puzzle Complete')
  if [ "$DONE" -gt 0 ]; then
    echo "GAME COMPLETE"
    break
  fi
  # fill any empty blank textboxes
  for ref in $(agent-browser snapshot -i 2>/dev/null | grep -oE 'textbox "Blank [0-9]+" \[ref=e[0-9]+' | grep -oE 'e[0-9]+'); do
    agent-browser fill "@$ref" "answer" > /dev/null 2>&1
  done
  # click Check if present and enabled
  CHK=$(get_ref 'button "Check" \[ref=e[0-9]+')
  if [ -n "$CHK" ]; then
    agent-browser click "@$CHK" > /dev/null 2>&1
    sleep 0.9
    continue
  fi
  # click Next Puzzle / See Results
  NXT=$(get_ref 'button "(Next Puzzle|See Results)[^"]*" \[ref=e[0-9]+')
  if [ -n "$NXT" ]; then
    agent-browser click "@$NXT" > /dev/null 2>&1
    sleep 1.1
    continue
  fi
  sleep 1
done
agent-browser snapshot -i 2>/dev/null | sed -n '/tabpanel "Games"/,/Notifications/p' | head -16
