# M18: Stone arch difficulty probes (2026-12-19)

Probes only, for the planning session on making the Stone arch easier. Nothing here is decided. No criteria, tests or `src/` were changed.

**How it was probed.** Build worktree `claude/optimistic-einstein-rob42w` at `e246f6f`. `npm run probe` and `npm run optimize-level` as they are. For the counts, a scratch script (outside the worktree) that imports the worktree's `src/` read-only, builds ring designs, runs the simulation, the diagnosis and `checkReference` (the margin: car 10% heavier and five nudged runs). **Stone's pull strength** was changed by setting `MATERIALS.masonry.tensionCapacity` in memory inside that script: the solver and the simulation read it from the material table at run time, so no second worktree or patch was needed. Sanity check: the script rebuilds the reference exactly ($2,974, 13 joints, 28 members, road M5 at 62%, robust), and at 5 kN the reference fails with "Stone is weak when pulled", so the override takes effect.

"Robust" below always means: wins, within the $4,000 budget, and passes the full margin.

## The design family searched

A symmetric ring from the springing ledge (A3, A4) to the crown at mid-span, with:
- **ring joints** at fixed x positions (layouts below), heights on the grid, never going down towards the crown;
- **crown** on the road (the ring's top touches the road) or below it on a post;
- a road joint above every ring joint, and a **vertical stone post** from each ring joint up to the road;
- **diagonals**, nine patterns: none; end panel only (A1 to the first ring joint); end plus the first one or two panels; end plus every panel; an X in every panel; and the same with the diagonals leaning the other way.

Layouts for 12 m: **A** ring joints at x = 1.5, 3, 4.5 (the reference's layout); **B** every 1 m (1 to 5); **C** every 2 m (2, 4). For 10 m: 1.5, 3, 4 / 1, 2, 3, 4 / 1, 2.5, 4. For 8 m: 1.5, 3 / 1, 2, 3 / 1, 2.5.

This is a different family from the earlier "27 robust on 0.25 m" search (overview §4), so compare counts inside this note, not with that number. Re-run on the 0.25 m grid here, the same family gives **33** robust at 20 kN, close to the earlier 27.

## Q1. The grid

**Answer: on the current level (ledges at −1.5 m), the 0.5 m grid has exactly one robust design in the family, and it is on the edge. The 0.25 m grid has 33. Moving the ledges to −2 m makes the 0.5 m grid workable.**

12 m, car, 20 kN, ledges −1.5 m:

| Grid | Designs (valid) | Stable (no fold) | Win | Robust | Robust with no diagonals |
|---|---|---|---|---|---|
| 0.5 m | 302 | 68 | 5 | **1** | 0 |
| 0.25 m | 4,945 | 1,393 | 61 | **33** (only 1 of them is on the 0.5 m grid) | 0 |

- *Probed 2026-12-19:* family search above (scratch script, 0.5 m: 4,392 runs over three ledges and three pull strengths; 0.25 m: 15,831 runs).
- **The one 0.5 m design** (cheapest and simplest at once): ring heights −0.5, −0.5, −0.5 at x = 1.5, 3, 4.5, top touching the road at x = 6, posts, end diagonal and the first two panel diagonals each side. 13 joints, 28 members, **$2,968**.
  - `npm run probe -- --level-file src/levels/world/stone-arch.json --design L15-grid05.json --margin` → "Cost $2,968 … governs: member M21 at 95% … M21 masonry tension 19.03 kN 95% … Margin: passes, robust".
  - With `--heavier 1.25` → "lose (vehicle_fell) … first failure: M21 (masonry) tension at 100%, 20 of 20 kN". The reference passes 1.25×. So this design is legal but much thinner than the reference.
  - It is not really an arch: a steep first piece, then flat at −0.5 m. Not a good teaching reference.
- **Every 2 m is impossible** at −1.5 m: the first stone from the ledge (0, −1.5) to x = 2 is longer than stone's 2 m limit at any height above the ledge. A player who spaces posts 2 m apart cannot start the ring.
- **Every 1 m** (layout B, 0.5 m grid, −1.5 m): no robust design at 20 kN; 1 at 25 kN ($3,873, 52 members, X bracing); 2 at 30 kN.
- **The 2 m limit fixes the first joint.** With 1.5 m panels at −1.5 m, only (1.5, −1) and (1.5, −0.5) are reachable on the 0.5 m grid (y = 0 is 2.12 m away). At −2 m, **only (1.5, −1)** is reachable (the ring piece or the end diagonal is too long otherwise). That could make "where does the first joint go" easier to hint.

**Other ledge heights (12 m, 0.5 m grid, 20 kN):**

| Ledges | Stable | Robust 20 kN | 25 kN | 30 kN |
|---|---|---|---|---|
| −1 m | 12 | 0 | 1 | 2 |
| −1.5 m (today) | 68 | 1 | 5 | 14 |
| −2 m | 170 | **6** | 11 | 18 |

- **Best 0.5 m design at −2 m:** ring heights −1, −0.5, −0.5 at x = 1.5, 3, 4.5, top on the road at x = 6, posts, end diagonal and two panel diagonals each side (the reference's pattern, a real arch shape). 13 joints, 28 members, **$3,111**.
  - *Probed:* `npm run probe -- --level-file level-12-L2.json --design L2-best.json --margin` → "governs: member M5 at 48% … M19 masonry tension 8.76 kN 44% … win (reached_goal) after 5.5 s … Margin: passes, robust".
  - `--heavier 1.5`, `2`, `2.5` → all "win (reached_goal)". The truck still fails ("M24 (masonry) tension at 100%, 20.01 of 20 kN"), so the "a heavy truck would need a stronger bridge" line in the "why" stays true.
  - `optimize-level --start reference --steps 300 --seed 3` → "best checked design costs $2,861 (the reference costs $3,111) … Would set: budget $4,000 → $4,200; ★★ $3,440 → $3,600; ★★★ $2,880 → $3,000."
- −1 m is worse: a shallower ring pushes harder.

## Q2. What a newcomer builds, and what the game says

All on today's level (12 m, ledges −1.5 m, 20 kN, car). Scratch script, then the card text from `diagnose()`.

| Attempt | Cost | Result | First failure | Card |
|---|---|---|---|---|
| (a) ring + posts, no diagonals (0.5 m grid: −0.5, −0.5, −0.5) | $2,304 | lose, NOT stable | M19 stone pulled, t = 0.40 s | "Part of the bridge can fold" |
| (a2) ring + posts every 1 m (−1, −0.5, −0.5, −0.5, 0) | $2,300 | lose, NOT stable | stone pulled, t = 0.34 s | "Part of the bridge can fold" |
| (b) round ring, top flat on the road from x = 3 to 9 | $1,835 | lose, NOT stable | stone pulled, t = 0.35 s | "Part of the bridge can fold" |
| (b2) the same with every panel braced | $2,148 | lose, NOT stable (the stretch along the road is a straight chain) | stone pulled, t = 0.47 s | "Part of the bridge can fold" |
| (c) flat ring at −1.5 m, ledge to ledge, posts | $2,775 | lose, NOT stable | M9 stone pulled, t = 0.08 s, self-weight | "Part of the bridge can fold" |
| (c2) flat ring with panel diagonals | – | cannot be built: the diagonal is 2.12 m, over stone's 2 m | – | – |
| (d) the reference without its diagonals | $2,283 | lose, NOT stable | M13 stone pulled, t = 0.15 s | "Part of the bridge can fold" |
| (d2) the reference with only the end diagonals | $2,518 | lose, NOT stable | stone pulled, t = 0.09 s | "Part of the bridge can fold" |
| (e) a ring sagging below the ledges (−1.75, −2, −2) | $2,991 | lose, NOT stable | M9 stone pulled, t = 0.02 s | "Part of the bridge can fold" |
| braced ring at the wrong heights (−1, −1, −1, crown −0.5, reference's diagonals) | $3,275 | lose, stable | M24 stone pulled at 100%, car 12% across | "Stone is weak when pulled" |

What the cards say:
- **"Part of the bridge can fold"**: fixes "Triangulate it: add a diagonal across each square so every panel is made of triangles." and a line about rollers. This is right, and it is the step the user said felt unlike a stone bridge.
- **"Stone is weak when pulled"**: fixes "Shape the stone into an arch from ledge to ledge, so the load pushes down and out along it." and "Rest the road on the arch, so the weight presses on the stone instead of hanging from it." On a braced ring that is the wrong height, the player has already done both. **The card does not say which way to move a joint** (higher, lower, deeper at the ends). This matches pain point 2 ("knowing what to change").

Across the whole 0.5 m search on today's level (302 valid designs): 234 fold ("Part of the bridge can fold"), 63 are stable but pull a stone apart ("Stone is weak when pulled"), 5 win. So **most first tries fail by folding, not by stone strength**.

**How precise must you be?** One grid step at a time, from each robust design (moves that only fold because the fixed diagonal pattern no longer fits are left out):
- Reference (0.25 m steps): of 5 moves, 3 still win (2 robust), 2 lose with "Stone is weak when pulled".
- Today's only 0.5 m design: of 3 buildable moves, 0 win (all "Stone is weak when pulled").
- −2 m ledges, best 0.5 m design: of 2 buildable moves, 1 wins robustly; the other 2 moves of the first joint are too long to build.
- 8 m and 10 m simple designs (Q4): 1 of 2 and 1 of 3 buildable moves win robustly.

## Q3. Stone's pull strength

**Answer: more pull roughly doubles or quadruples the room, but no ring without diagonals ever passes, at any strength: it folds. The wrong attempt still fails at 25, 30 and even 40 kN with the same card.**

12 m, car, ledges −1.5 m, same family:

| Pull | 0.5 m grid robust | 0.25 m grid robust | Robust with no diagonals |
|---|---|---|---|
| 20 kN | 1 | 33 | 0 |
| 25 kN | 5 | 80 | 0 |
| 30 kN | 14 | 137 | 0 |

- Ring plus posts with no diagonals is a mechanism (each panel is a four-sided frame), so the static check says "NOT stable" whatever the strength. In the whole search, 0 of the stable designs had no diagonals or only the end diagonals. **Raising stone's pull cannot remove the diagonals.**
- 0.5 m designs at 25 kN include −1, −1, −1 with the crown on a post at −0.5 ($3,275, 29 members) and the X-braced −0.5 ring ($3,411).
- **Wrong attempt** (`tests/fixtures/levels-wrong/stone-arch.json`, $3,508), first failure and card:
  - 20 kN: M13 stone pulled at 226%, self-weight, "Stone is weak when pulled" (also `npm run probe -- --level-file … --wrong …` → "governs: member M33 at 654% … Diagnosis: generic/stone-pulled").
  - 25 kN: 181%; 30 kN: 151%; 40 kN: 113%. All self-weight, all "Stone is weak when pulled". The lesson holds up to 40 kN.
- The reference is unchanged by more pull (road M5 at 62% governs; its stone is at 10 of 20 kN).

## Q4. A shorter first stone level

Copies of the level at 8 m and 10 m (Road and Stone, car, build below the road, 0.5 m grid, $4,000 budget kept for the search), ledges −1, −1.5 and −2 m.

| Span, ledges | Stable | Robust 20 kN | 25 kN | 30 kN |
|---|---|---|---|---|
| 8 m, −1 m | 18 | 8 | 12 | 12 |
| 8 m, −1.5 m | 75 | **32** | 46 | 52 |
| 8 m, −2 m | 131 | 54 | 89 | 103 |
| 10 m, −1 m | 18 | 5 | 9 | 9 |
| 10 m, −1.5 m | 91 | **20** | 35 | 51 |
| 10 m, −2 m | 168 | 32 | 59 | 78 |
| 12 m, −1.5 m (today) | 68 | 1 | 5 | 14 |

About 4 in 10 braced rings win robustly at 8 m, 2 in 10 at 10 m, 1 in 68 at 12 m.

**8 m, ledges −1.5 m, simplest design:** ring joints (1.5, −0.5) and (3, −0.5), top on the road at x = 4, posts, end diagonal and one panel diagonal each side. 9 joints, 20 members, **$2,002**.
- *Probed:* `npm run probe -- --level-file lv8/arch8.json --margin` → "Cost $2,002 … governs: member M15 at 36% … M15 masonry tension 7.22 kN 36% … win (reached_goal) after 4.18 s … Margin: passes, robust".
- `optimize-level arch8 --start reference --steps 300 --seed 3` → "best checked design costs $1,783 (the reference costs $2,002) … Would set: budget $4,000 → $2,600; ★★ $3,440 → $2,240; ★★★ $2,880 → $1,870."
- Cheapest robust in the family at 8 m, −1.5 m: $1,947 (ring 1, 2.5 at −0.5, 20 members, stone 45%).

**10 m, ledges −1.5 m, simplest design:** ring joints at x = 1.5, 3, 4 all at −0.5, top on the road at x = 5, posts, end diagonal and two panel diagonals each side. 28 members, **$2,568**.
- *Probed:* `npm run probe -- --level-file lv10/arch10.json --margin` → "Cost $2,568 … governs: member M21 at 74% … win (reached_goal) after 4.85 s … Margin: passes, robust".
- `optimize-level arch10 …` → "best checked design costs $2,385 (the reference costs $2,568) … Would set: budget $4,000 → $3,500; ★★ $3,440 → $3,000; ★★★ $2,880 → $2,500."

**Wrong attempt at 8 m and 10 m** (the same truss under the road, held only at A1 and A2, road joints every 1 m, bottom joints at odd x, y = −1; my generator rebuilds the 12 m fixture exactly, $3,508, M33 654%):
- 8 m: `probe --design wrong8.json` → "Cost $2,292 … governs: member M22 at 308% … first failure: M9 (masonry) tension at 140%, 28.08 of 20 kN, t = 0 s, self-weight … Diagnosis: generic/stone-pulled: "Stone is weak when pulled"". At 25/30/40 kN: 112%, 110%, 112%, same card.
- 10 m: "Cost $2,900 … M28 at 453% … M11 (masonry) tension at 182% … self-weight … "Stone is weak when pulled"". At 25/30/40 kN: 146%, 122%, 112%, same card.
- At 8 m and 30 to 40 kN the margin is thin (110 to 112%): the lesson holds, but only just. At 20 kN it is comfortable.

**Not probed:** how the 8 m or 10 m level would sit in the pack order (difficulty never goes down), its art, its "why" card, its hints, and whether the Stone viaduct (18 m, two piers, 6 m arches) needs any change. The viaduct's 6 m arches are shorter than all of these, so the 8 m level would sit naturally between "first stone" and "viaduct" in design difficulty (my reading, not probed).

## Q5. Byte cost (estimates, not probed)

The size test (`tests/acceptance/m18/size-m18a2.spec.ts`) measures the raw size of `dist-single/bridge-game.html` (limit 370,143; M18a2 target 319,000; the build is at 318,830).

- `stone-arch.json` is 10,459 bytes as written, **5,012 bytes minified** (the reference 1,836, the calibration design 1,724; the rest is terrain, hints and the "why").
- **A new 8 m level**: about **3,500 to 4,500 bytes** (a 20-member reference and calibration are smaller; new hints and "why" text add their length), plus about 50 bytes to list it in `src/levels/world/index.ts`. Over the 319,000 target, so it needs the target raised (the user decides).
- **Changing the Stone arch's grid, ledge height, pull strength or budget**: about 0 bytes (numbers change, the reference keeps its 28 members).
- **Changing hint or card wording**: the change in text length, in bytes.
- For scale: all of M18a2 (stone, two cards, the level, the look) cost 4,413 bytes (314,417 → 318,830).

## What this suggests (for the options; not decisions)

1. **The diagonals are the real barrier, not the pull strength.** Every first try in Q2 failed by folding. A stone ring with posts needs a diagonal in every four-sided panel. More pull does not change that. If "stone pulls" feels wrong, the bigger surprise for a player is probably "stone needs triangles".
2. **The 0.5 m grid only works on today's level by luck.** One thin design. Either open on 0.25 m, or move the ledges to −2 m (6 robust on 0.5 m, a real arch shape, stone at 44%, holds the car 2.5× heavier, first joint forced to (1.5, −1)).
3. **8 m is much more forgiving** (32 robust on 0.5 m at 20 kN, simplest design 20 members, stone at 36%), and its wrong attempt still teaches the same lesson. It costs about 4 KB.
4. **Pull strength 25 or 30 kN** helps the count (×5 to ×14 on 0.5 m) at no byte cost, keeps the wrong attempt failing, but does not touch the folding or the "what do I change" gap, and makes stone less "weak when pulled".
5. **The "Stone is weak when pulled" card** gives no direction once you have an arch. A variant for "you already have an arch" (for example "lift the joints near the ledges" or "make the ring deeper near the banks") is worth asking the design-reviewer about; **not probed** which direction is right in general (in Q2's neighbours, both raising and lowering joints failed in different cases).

## Files (scratch, not kept)

Scripts and designs in `/tmp/claude-0/s/263111054839/scratchpad/probe/` (`lib.mts`, `search.mts`, the `*.jsonl` results, `L2-best.json`, `L15-grid05.json`, `lv8/arch8.json`, `lv10/arch10.json`, `wrong8.json`, `wrong10.json`). They will be lost when the scratchpad is cleared; the numbers above are the record.
