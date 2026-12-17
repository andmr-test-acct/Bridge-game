#!/bin/bash
# Second batch: other optimiser starts, and rock anchors, for the variants the first batch got wrong. Output: batch2.out
S=/tmp/claude-0/s/854514369389/scratchpad
cd /home/user/Bridge-game
jobs_list=(
  "soft-ground truck 1.25 300 240 ref mesh"
  "marsh truck 1.25 300 240 ref mesh"
  "heavy-river heavy-truck 1.25 300 240 ref template"
  "river-crossing truck 1.5 300 240 ref template"
  "wider-gap car 2 300 240 ref template"
  "cable-stays truck 1.25 300 240 ref template"
  "last-crossing truck,truck 1.25 300 240 ref mesh"
  "ROCK soft-ground truck 1.25 300 240 ref mesh"
  "ROCK marsh truck 1.25 300 240 ref reference"
  "ROCK last-crossing heavy-truck,truck 1 300 240 ref reference"
)
run() {
  set -- $1
  if [ "$1" = ROCK ]; then shift; ROCK=1 timeout 400 npx tsx $S/opt-variant.ts "$@" 2>&1 | tail -1; else timeout 400 npx tsx $S/opt-variant.ts "$@" 2>&1 | tail -1; fi
}
export -f run; export S
printf '%s\n' "${jobs_list[@]}" | xargs -P 4 -I{} bash -c 'run "{}"' > $S/batch2.out
echo done >> $S/batch2.out
