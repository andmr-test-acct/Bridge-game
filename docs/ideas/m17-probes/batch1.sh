#!/bin/bash
# Runs optimiser probes for candidate heavier variants, 4 at a time. Output: batch1.out
S=/tmp/claude-0/s/854514369389/scratchpad
cd /home/user/Bridge-game
jobs_list=(
  "wider-gap car 2"
  "wider-gap car 1.5"
  "stronger-stuff truck 1"
  "stronger-stuff car 2"
  "soft-ground heavy-truck 1"
  "soft-ground truck 1.25"
  "river-crossing heavy-truck 1"
  "river-crossing truck 1.5"
  "cable-stays heavy-truck 1"
  "cable-stays truck 1.25"
  "marsh heavy-truck 1"
  "marsh truck 1.25"
  "heavy-river heavy-truck 1.25"
  "heavy-river heavy-truck 1.5"
  "the-canyon heavy-truck 1.25"
  "last-crossing heavy-truck,truck 1"
  "last-crossing truck,truck 1.25"
)
run() { set -- $1; timeout 400 npx tsx $S/opt-variant.ts $1 $2 $3 300 240 2>&1 | tail -1; }
export -f run; export S
printf '%s\n' "${jobs_list[@]}" | xargs -P 4 -I{} bash -c 'run "{}"' > $S/batch1.out
echo done >> $S/batch1.out
