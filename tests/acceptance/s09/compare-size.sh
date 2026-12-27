#!/bin/sh
# AC-S9-13, measured as in AC-S3-10. From the build branch after fetching origin/main; no changes to the working copy.
# PR A: run with no arguments (or give its base). PR B: give PR A's recorded merge base and head, and optionally PR B's
# base; the two changes are added. Run with the same Node for every build. The overall limit is read, not fixed here.
set -eu
case $# in 0|1|2|3) ;; *) echo 'usage: compare-size.sh [A-base] | compare-size.sh A-base A-head [B-base]' >&2; exit 2;; esac
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
limit=$(sed -n 's/^export const SIZE_LIMIT = \([0-9_]*\);.*/\1/p' tests/support/size.ts | tr -d _)
measure() {
  git archive -o "$work/$1.tar" "$2"
  mkdir "$work/$1"
  tar -xf "$work/$1.tar" -C "$work/$1"
  (cd "$work/$1" && npm ci --prefer-offline --no-audit --no-fund && npm run build:single) >&2
  file="$work/$1/dist-single/bridge-game.html"
  test -s "$file"
  wc -c < "$file" | tr -d ' '
}
total=0
pair() {
  base=$(git rev-parse "$2^{commit}")
  head=$(git rev-parse "$3^{commit}")
  git merge-base --is-ancestor "$base" "$head"
  before=$(measure "$1-base" "$base")
  after=$(measure "$1-head" "$head")
  growth=$((after - before))
  total=$((total + growth))
  printf '%s base %s %d bytes, head %s %d bytes, change %+d\n' "$1" "$base" "$before" "$head" "$after" "$growth"
  last=$after
}
node -v
if [ "$#" -le 1 ]; then pair A "${1:-$(git merge-base origin/main HEAD)}" HEAD
else pair A "$1" "$2"; pair B "${3:-$(git merge-base origin/main HEAD)}" HEAD
fi
printf 'Rock fall total %+d of 6500 bytes; %d bytes of the overall limit %s\n' "$total" "$last" "$limit"
test "$total" -le 6500
test "$last" -le "$limit"
