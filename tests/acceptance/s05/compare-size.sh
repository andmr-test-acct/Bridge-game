#!/bin/sh
# AC-S5-13. On PR A run without arguments. On PR B pass the recorded
# PR A merge base and head. Optional third argument overrides PR B base.
# PHASE_ONE_OTHER_BYTES is the ledger total for S3–S7 excluding S5 and
# unrelated work, measured from 459356. Record it with each build.
set -eu
case $# in 0|2|3) ;; *) echo 'usage: compare-size.sh [A-base A-head [B-base]]' >&2; exit 2;; esac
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
  test "$after" -le 531000
}
node -v
current=${3:-$(git merge-base origin/main HEAD)}
if [ "$#" -eq 0 ]; then pair A "$current" HEAD
else pair A "$1" "$2"; pair B "$current" HEAD
fi
printf 'Monster total %+d of 8500 bytes\n' "$total"
test "$total" -le 8500
if [ -n "${PHASE_ONE_OTHER_BYTES:-}" ]; then
  echo "Other phase 1 growth $PHASE_ONE_OTHER_BYTES of 28600 bytes"
  test "$PHASE_ONE_OTHER_BYTES" -le 28600
elif [ "$#" -ge 2 ]; then
  echo 'Supply PHASE_ONE_OTHER_BYTES for the final phase budget check' >&2
  exit 2
fi
