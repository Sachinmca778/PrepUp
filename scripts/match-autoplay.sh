#!/bin/bash
# Auto-play Match Pairs game: for each question tile, try answer tiles until locked
# Usage: bash scripts/match-autoplay.sh
get_refs() {
  agent-browser snapshot -i 2>/dev/null | grep -oE "$1" | grep -oE 'e[0-9]+'
}

# wait for the play grid
for i in $(seq 1 15); do
  N=$(agent-browser snapshot -i 2>/dev/null | grep -c 'Questions')
  [ "$N" -gt 0 ] && break
  sleep 1
done

# left column question tiles: first 6 buttons after the headers
for round in $(seq 1 10); do
  DONE=$(agent-browser snapshot -i 2>/dev/null | grep -c 'All Matched')
  if [ "$DONE" -gt 0 ]; then
    echo "MATCH COMPLETE"
    break
  fi
  # collect question tile refs (buttons containing long text, from left column)
  QTILES=$(get_refs 'button ".+\?.*" \[ref=e[0-9]+|button "What[^"]*" \[ref=e[0-9]+|button "[A-Z][^"]\{25,\}" \[ref=e[0-9]+')
  MATCHED=0
  for q in $QTILES; do
    # is this question tile still enabled?
    EN=$(agent-browser eval "el=document.querySelector('[aria-ref]') ? '' : ''" > /dev/null 2>&1; echo "")
    # click question
    agent-browser click "@$q" > /dev/null 2>&1
    sleep 0.3
    # try each answer tile (right column) until one locks
    ATILES=$(get_refs 'button "[a-z][^"]\{20,\}" \[ref=e[0-9]+')
    for a in $ATILES; do
      # skip if disabled (already matched)
      DIS=$(agent-browser snapshot -i 2>/dev/null | grep -E "ref=$a\]" | grep -c disabled)
      [ "$DIS" -gt 0 ] && continue
      agent-browser click "@$a" > /dev/null 2>&1
      sleep 0.45
      # if this answer tile became disabled -> matched, move to next question
      DIS2=$(agent-browser snapshot -i 2>/dev/null | grep -E "ref=$a\]" | grep -c disabled)
      if [ "$DIS2" -gt 0 ]; then
        MATCHED=$((MATCHED+1))
        break
      fi
    done
  done
  sleep 0.5
done
agent-browser snapshot -i 2>/dev/null | sed -n '/tabpanel "Games"/,/Notifications/p' | head -16
