#!/bin/sh
# Revised 2026-12-30 (the user agreed to raise the combined size share).
# AC-S17-12: the share is 8,500 bytes for PR A and PR B together.
# AC-S17-12: measure both committed builds with identical tools. PR A and PR B each run this over their own merge base and
# record both byte counts; together they may add at most 8,500 bytes (pass PR A's change as $1 when measuring PR B).
set -eu
used=${1:-0}
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
measure() {
  mkdir "$work/$1"
  git archive "$2" | tar -xf - -C "$work/$1"
  (cd "$work/$1" && npm ci --prefer-offline --no-audit --no-fund && npm run build:single) >&2
  test -s "$work/$1/dist-single/bridge-game.html"
  wc -c < "$work/$1/dist-single/bridge-game.html" | tr -d ' '
}
base=$(git merge-base origin/main HEAD)
head=$(git rev-parse HEAD)
node -v
before=$(measure base "$base")
after=$(measure head "$head")
growth=$((after - before))
# The overall limit, read from the one place that holds it.
limit=$(sed -n 's/^export const SIZE_LIMIT = \([0-9_]*\);.*/\1/p' "$work/head/tests/support/size.ts" | tr -d _)
test -n "$limit"
printf 'Base %s: %s bytes; head %s: %s bytes; change %+d, %d used before (limit 8500); overall limit %s\n' "$base" "$before" "$head" "$after" "$growth" "$used" "$limit"
test "$((growth + used))" -le 8500
test "$after" -le "$limit"
