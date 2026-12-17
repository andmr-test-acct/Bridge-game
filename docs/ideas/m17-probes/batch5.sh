#!/bin/bash
# M17 revised pass 1: cheapest designs for each rung above the level's own vehicle. Output: batch5.out
S=/tmp/claude-0/s/854514369389/scratchpad
cd /home/user/Bridge-game
jobs_list=(
  "first-crossing heavy-truck ref template"
  "first-crossing heavy-truck ref mesh"
  "wider-gap truck ref template"
  "wider-gap truck ref mesh"
  "wider-gap heavy-truck ref template"
  "wider-gap heavy-truck ref mesh"
  "stronger-stuff truck ref template"
  "stronger-stuff truck ref mesh"
  "stronger-stuff heavy-truck ref template"
  "stronger-stuff heavy-truck ref mesh"
  "river-crossing heavy-truck choose template"
  "river-crossing heavy-truck choose mesh"
  "soft-ground heavy-truck ref template"
  "soft-ground heavy-truck ref mesh"
  "marsh heavy-truck ref template"
  "marsh heavy-truck ref mesh"
  "cable-stays truck,truck ref template"
  "cable-stays heavy-truck ref template"
)
run() { set -- $1; timeout 400 npx tsx $S/opt-variant.ts $1 $2 1 300 240 $3 $4 2>&1 | tail -1; }
export -f run; export S
printf '%s\n' "${jobs_list[@]}" | xargs -P 4 -I{} bash -c 'run "{}"' > $S/batch5.out
echo done >> $S/batch5.out
