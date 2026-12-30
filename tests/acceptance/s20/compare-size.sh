#!/bin/sh
# AC-S20-12: measure both committed builds with identical tools.
# Revised 2026-12-30 (3,000 may become 3,200 if needed; the user's permission)
set -eu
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
printf 'Base %s: %s bytes; head %s: %s bytes; change %+d (limit 3200); overall limit 650000\n' "$base" "$before" "$head" "$after" "$growth"
test "$growth" -le 3200
test "$after" -le 650000
