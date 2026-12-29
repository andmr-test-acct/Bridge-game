#!/bin/sh
# From the build branch after fetching origin/main. No changes to the working copy.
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
printf 'Node %s\nBase %s  %d bytes\nHead %s  %d bytes\nChange %+d bytes\n' "$(node -v)" "$base" "$before" "$head" "$after" "$growth"
# Revised 2026-12-29 (the overall limit was raised from 580,000; the user agreed).
test "$growth" -le 3000 && test "$after" -le 650000 || exit 1
