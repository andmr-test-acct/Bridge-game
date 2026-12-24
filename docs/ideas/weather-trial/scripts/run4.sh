#!/bin/bash
# run4.sh <script.ts>: bundle, then run 4 shards at once. Each run overwrites its own output files.
R=/tmp/claude-0/s/888930961864/scratchpad
cd "$R/wt" || exit 1
n=$(basename "$1" .ts)
npx esbuild "$1" --bundle --platform=node --format=cjs --outfile="$R/w/$n.cjs" --log-level=error || exit 1
for i in 0 1 2 3; do
  SHARD=$i SHARDS=4 timeout "${T:-110}" node "$R/w/$n.cjs" > "$R/w/$n.$i.txt" 2>&1 &
done
wait
cat "$R/w/$n.0.txt" "$R/w/$n.1.txt" "$R/w/$n.2.txt" "$R/w/$n.3.txt" | sort > "$R/w/$n.all.txt"
cat "$R/w/$n.all.txt"
