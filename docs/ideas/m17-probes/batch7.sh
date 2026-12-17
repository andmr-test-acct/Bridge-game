#!/bin/bash
# M17 revised pass 1: longer searches for the dear rungs, and the Last crossing heavy-truck verdict. Output: batch7.out
S=/tmp/claude-0/s/854514369389/scratchpad
cd /home/user/Bridge-game
jobs_list=(
  "P1,P2 river-crossing heavy-truck"
  "P2,P3 river-crossing heavy-truck"
  "P2 river-crossing heavy-truck"
  "- wider-gap heavy-truck"
  "- cable-stays heavy-truck"
  "- last-crossing heavy-truck"
)
run() { set -- $1; if [ "$1" = "-" ]; then TAG=-long timeout 700 npx tsx $S/opt-variant.ts $2 $3 1 1000 600 ref template 2>&1 | tail -1; else PIERS=$1 TAG=-$1 timeout 700 npx tsx $S/opt-variant.ts $2 $3 1 1000 600 none template 2>&1 | tail -1 | sed "s/^/[piers $1] /"; fi; }
export -f run; export S
printf '%s\n' "${jobs_list[@]}" | xargs -P 4 -I{} bash -c 'run "{}"' > $S/batch7.out
echo done >> $S/batch7.out
