#!/bin/bash
# M17 revised pass 1: convoy rungs, at gap 3 m and 2.25 m. Output: batch6.out
S=/tmp/claude-0/s/854514369389/scratchpad
cd $S/repo
jobs_list=(
  "3 first-crossing heavy-truck,heavy-truck ref template"
  "2.25 first-crossing heavy-truck,heavy-truck ref template"
  "3 wider-gap truck,truck ref template"
  "2.25 wider-gap truck,truck ref template"
  "3 stronger-stuff truck,truck ref template"
  "2.25 stronger-stuff truck,truck ref template"
  "3 stronger-stuff heavy-truck,heavy-truck ref template"
  "2.25 stronger-stuff heavy-truck,heavy-truck ref template"
  "3 wider-gap car,car ref template"
)
run() { set -- $1; GAP=$1 timeout 400 npx tsx $S/opt-variant-g.ts $2 $3 1 300 240 $4 $5 2>&1 | tail -1 | sed "s/^/[gap $1] /"; }
export -f run; export S
printf '%s\n' "${jobs_list[@]}" | xargs -P 3 -I{} bash -c 'run "{}"' > $S/batch6.out
echo done >> $S/batch6.out
