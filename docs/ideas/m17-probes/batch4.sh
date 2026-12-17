#!/bin/bash
# Fourth batch: material restrictions (default start), River crossing with a heavy truck on one or two piers. Output: batch4.out
S=/tmp/claude-0/s/854514369389/scratchpad
cd /home/user/Bridge-game
jobs_list=(
  "M marsh road,wood,steel"
  "M the-canyon road,wood,cable"
  "M last-crossing road,wood,cable"
  "M cable-stays road,wood,cable"
  "P river-crossing heavy-truck 1 P2"
  "P river-crossing heavy-truck 1 P2,P3"
  "M soft-ground road,wood"
  "W wider-gap truck 1"
)
run() {
  set -- $1
  case $1 in
    M) echo "materials $2 $3: $(timeout 400 npm run -s optimize-level -- $2 --materials $3 --time-limit 240 2>&1 | grep -v '^\s*$' | tail -3 | tr '\n' ' ')" ;;
    P) PIERS=$5 KNOWN=$S/str-$2-$3-$4.json timeout 400 npx tsx $S/opt-variant.ts $2 $3 $4 300 240 none 2>&1 | tail -1 | sed "s/^/[piers $5, seeded] /" ;;
    W) timeout 400 npx tsx $S/opt-variant.ts $2 $3 $4 300 240 ref template 2>&1 | tail -1 ;;
  esac
}
export -f run; export S
printf '%s\n' "${jobs_list[@]}" | xargs -P 4 -I{} bash -c 'run "{}"' > $S/batch4.out
echo done >> $S/batch4.out
