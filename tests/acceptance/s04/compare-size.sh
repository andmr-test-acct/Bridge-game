#!/bin/sh
# AC-S4-10. Run after fetching origin/main on the S4 build branch.
# Revised 2026-12-26 (the limit is 20,500 bytes, was 13,000; the user agreed)
set -eu
base=$(git merge-base origin/main HEAD)
head=$(git rev-parse HEAD)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
measure() {
  git archive -o "$work/$1.tar" "$2"
  mkdir "$work/$1"
  tar -xf "$work/$1.tar" -C "$work/$1"
  (cd "$work/$1" && npm ci --prefer-offline --no-audit --no-fund && npm run build:single) >&2
  file="$work/$1/dist-single/bridge-game.html"
  test -s "$file"
  wc -c < "$file" | tr -d ' '
}
before=$(measure base "$base")
after=$(measure head "$head")
growth=$((after - before))
limit=$(sed -n 's/^export const SIZE_LIMIT = \([0-9_]*\);.*/\1/p' tests/support/size.ts | tr -d _)
printf 'Node %s\nBase %s  %d bytes\nHead %s  %d bytes\nChange %+d bytes (at most 20500)\nOverall limit %s\n' "$(node -v)" "$base" "$before" "$head" "$after" "$growth" "$limit"
test "$growth" -le 20500 && test "$after" -le "$limit" || exit 1
