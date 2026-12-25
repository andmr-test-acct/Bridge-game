#!/bin/sh
# AC-S3-10. From a build branch after fetching origin/main; no changes to the working copy. With no argument the base is
# the merge base with origin/main. For PR B, pass the commit before PR A, so both PRs are counted together:
#   sh tests/acceptance/s03/compare-size.sh <sha before PR A>
set -eu
base=$(git rev-parse "${1:-$(git merge-base origin/main HEAD)}")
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
printf 'Node %s\nBase %s  %d bytes\nHead %s  %d bytes\nChange %+d bytes (at most 6500)\nOverall limit %s\n' "$(node -v)" "$base" "$before" "$head" "$after" "$growth" "$limit"
test "$growth" -le 6500 && test "$after" -le "$limit" || exit 1
