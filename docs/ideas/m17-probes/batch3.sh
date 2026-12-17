#!/bin/bash
# Third batch: the optimiser seeded with the strengthened designs; material restrictions for challenges. Output: batch3.out
S=/tmp/claude-0/s/854514369389/scratchpad
cd /home/user/Bridge-game
jobs_list=(
  "K heavy-river heavy-truck 1.25"
  "K heavy-river heavy-truck 1.5"
  "K river-crossing truck 1.5"
  "M marsh road,wood,steel"
  "M the-canyon road,wood,cable"
  "M last-crossing road,wood,cable"
  "M heavy-river road,wood,steel"
  "M cable-stays road,wood,cable"
  "R last-crossing heavy-truck,truck 1"
)
run() {
  set -- $1
  case $1 in
    K) KNOWN=$S/str-$2-$3-$4.json timeout 400 npx tsx $S/opt-variant.ts $2 $3 $4 300 240 2>&1 | tail -1 | sed 's/^/[seeded with strengthened] /' ;;
    M) echo "materials $2 $3: $(timeout 400 npm run -s optimize-level -- $2 --materials $3 --start template --time-limit 240 2>&1 | grep -v '^\s*$' | tail -3 | tr '\n' ' ')" ;;
    R) ROCK=1 timeout 400 npx tsx $S/opt-variant.ts $2 $3 $4 300 240 ref reference 2>&1 | tail -1 ;;
  esac
}
export -f run; export S
printf '%s\n' "${jobs_list[@]}" | xargs -P 4 -I{} bash -c 'run "{}"' > $S/batch3.out
echo done >> $S/batch3.out
