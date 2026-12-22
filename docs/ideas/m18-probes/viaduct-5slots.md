# Stone viaduct with five pier slots: probes (2026-12-20)

For M18b3 point 1 (pier choice). Probes only: no criterion is changed here.

**Verdict: one pier is enough again.** With a slot at x = 12, one pier and two 12 m stone arches win, robust, for **$8,151** (cheaper than the two-pier best, $9,177, and under ★★★). The optimiser's own one-pier run from the reference does **not** find it, so the "One pier is not enough" row would print "passes" wrongly (the same trap as at 18 m). Slots at 6, 8, 16 and 18 alone keep one pier failing.

## Setup
- Scratch worktree of `origin/claude/bridge-m18b1-build` at 47bf3ff ("M18b1: signed off after the play-test"), in the scratchpad; nothing committed from it.
- Level: `src/levels/world/stone-viaduct.json` with `pierSlots` **P1 (8), P2 (16), P3 (6), P4 (12), P5 (18)**, all at y −1.5. P1 and P2 keep their old places, so saved designs and the fixtures that buy "P1, P2" still mean piers at 8 and 16 (Heavy river does the same: its P1 is the first slot, P2 to P5 were added). Long runs read a copy with `--dir`.
- Price: `loadLevel` → "P1 x8 $1700 water 0.6, P2 x16 $1700 water 0.6, P3 x6 $1700 water 0.6, P4 x12 $1700 water 0.6, P5 x18 $1700 water 0.6" (all five stand on the flat bed at −5).
- Hand-built designs come from a small generator (arches between springing points, the crown on the road, a stone post at each ring joint below the road, X braces in each four-sided panel where the diagonal is 2 m or less), checked with the same calls as `probe` (simulation, then `checkReference` on a win). Searches are coordinate descent over ring shapes on the 0.25 m grid, ring heights −1.25 to −0.25.
- Long runs: one through `npm run test:frozen` (the five-slot `--write --restricted` run); the others as tracked background tasks directly, because `test:frozen` allows one run at a time.

## 1. One pier
| Slot | Arches | Optimiser (`--piers`, `--start reference --steps 300 --seed 1`) | Hand search | Verdict |
|---|---|---|---|---|
| P4 (12) | 12 m + 12 m | "no checked design found within the budget", exit 3 | 672 designs: **41 win, 30 robust**; cheapest robust **$8,615**; cheapest win $7,649 (not robust) | **one pier wins** |
| P4 (12), optimiser from the hand-built starts | | "best checked design costs **$8,151** (the reference costs $10,650), after 300 of 300 steps (seed 1)" | | **wins, robust** |
| P1 (8) / P2 (16) | 8 m + 16 m | P2: no design (2026-12-19, AC-M18-19) | 1,082 designs, **0 win** | fails |
| P3 (6) / P5 (18) | 6 m + 18 m | P3: "no checked design found within the budget", exit 3 | 750 designs, **0 win** | fails |
| (a slot at 10, not proposed) | 10 m + 14 m | not run | 1,213 designs: **69 win, 61 robust**; cheapest robust $9,419 | would win |

- *Probed:* `probe stone-viaduct --dir lv5 --design p12-8615.json --margin` → "Cost **$8,615** of budget $13,200 (65%) … stable; governs: member M13 at 71% … **win (reached_goal) after 9.5 s** … no member or anchor failed … **Margin: passes, robust**"; `--heavier 1.5` → "win (reached_goal) after 9.5 s".
  - The design: buy P4 only; two equal 12 m arches (A3 → P4, P4 → A4). Each, from its left springing at x: ring joints at x + 1.5 (−0.75), x + 3 (−0.5), x + 4.5 (−0.5), the crown on the road at x + 6, then the mirror image; a stone post from each ring joint; X braces in the four-sided panels (the end panels take one diagonal, as the other is 2.12 m long). **27 joints, 64 members (16 road, 48 stone).**
- *Probed:* the optimiser's refinement of it: `probe … --design opt-P4.json --margin` → "Cost **$8,151** … governs: member M60 at 89% … win (reached_goal) after 9.52 s … **Margin: passes, robust**"; 27 joints, 60 members (16 road); `--heavier 1.5` → "lose (vehicle_fell) after 4.23 s" (like the $9,177 known design).
- *Probed:* `probe … --design p12-7649.json --margin` → "Cost $7,649 … win (reached_goal) after 9.52 s … Margin: passes, not robust: … with every vehicle 10% heavier, the car fell into the gap (Stone member M20 failed in tension …)". A win is a pass for you, so even cheaper one-pier passes exist.
- **Why the slot at 12 breaks it:** a stone arch up to about 14 m stands at this rise (1.5 m); 16 m and longer don't (AC-M18-19: "no single stone arch over 15 m stands"). One pier at 12 leaves two 12 m arches, which is the Stone arch's own span. Any single slot from about 9 to 15 would win the same way (the 14 m arch probe above).

## 2. Two piers
| Piers | Arches | Best found | How | Check |
|---|---|---|---|---|
| P1, P2 (8, 16) | 8, 8, 8 | **$9,177** (known design) | stored, 2026-12-19 | still wins, robust (below) |
| P1, P2 | | $10,650 (reference) | | `probe stone-viaduct --margin` → "Cost $10,650 of budget $13,200 (81%) … governs: member M34 at 68% … win (reached_goal) after 9.52 s … Margin: passes, robust" |
| P3, P5 (6, 18) | 6, 12, 6 | **$9,410** | optimiser from a hand-built $9,739 start (from the reference alone: "no checked design found within the budget", exit 3) | "Cost $9,410 … governs: member M39 at 81% … win (reached_goal) after 9.52 s … Margin: passes, robust" |
| P3, P2 (6, 16), mirror P1, P5 | 6, 10, 8 | **$9,693** | optimiser from a hand-built $10,008 start | "Cost $9,693 … governs: member M35 at 83% … win (reached_goal) after 9.5 s … Margin: passes, robust" |
| P1, P5 (8, 18) | 8, 10, 6 | **$9,294** | four-slot recalibration run, with the hand-built designs as starts (section "Four slots") | not yet probed with `--margin` separately (the optimiser's "checked" includes the margin check) |
| P3, P1 (6, 8), mirror P2, P5 | 6, 2, 16 | none | four-slot run: "piers P1, P3: no checked design within the budget"; "piers P2, P5: …" the same | a 16 m arch fails (section 1) |
| sets with P4 (12) | | not run | one pier at 12 already costs $8,151; a second pier adds $1,700 | not run |

- No two-pier set beats $9,177, so **if the slot at 12 is dropped, the budget and stars don't change**: `calibrate(9177, 4)` → budget **$13,200**, ★★ **$11,420**, ★★★ **$9,630** (as now). The 6/18 and 6/16 designs earn ★★ ($9,410 and $9,693 are between $9,630 and $11,420).
- **If the slot at 12 stays** and one pier becomes a fair answer, the best is $8,151: `calibrate(8151, 4)` → budget **$11,700**, ★★ **$10,130**, ★★★ **$8,550**. The reference ($10,650) would then earn one star only, and the $9,177 known design ★★.
- *Probed:* the five-slot recalibration through `npm run test:frozen -- optimize-level stone-viaduct --dir lv5w --start reference --steps 300 --seed 1 --write --restricted` (known designs as on the branch; the 16 sets took about 58 minutes) → "piers none: no checked design within the budget; piers P1 … P5: no checked design within the budget; **piers P1, P2: $9,177**; every other pair: no checked design within the budget … best checked design costs **$9,177** (the reference costs $10,650), after 300 of 300 steps (seed 1). Would set: budget $13,200 → $13,200; ★★ $11,420 → $11,420; ★★★ $9,630 → $9,630." then "pier-without: no checked design found within the budget".
  - So **the optimiser alone misses every new set**, including the one-pier $8,151 and the $9,410 and $9,693 pairs that it finds once it starts from a hand-built design. Stored results from the branch's known designs would understate the level: the budget looks unchanged, and the one-pier row "passes".

## 3. Known design and wrong attempt
- *Probed:* `probe stone-viaduct --design known9177.json --margin` (five slots) → "Cost **$9,177** of budget $13,200 (70%) … governs: member M49 at 63% … win (reached_goal) after 9.5 s … **Margin: passes, robust**". It buys "P1, P2", which still load as 8 and 16.
- *Probed:* `probe stone-viaduct --wrong stone-viaduct` (five slots) → "Cost **$9,179** … governs: member M52 at 444% … **lose (vehicle_fell) after 0.5 s** … first failure: M11 (road) compression at 145%, -174.59 of 120 kN, t = 0 s, self-weight … Diagnosis: **deck-overload: "The road was overloaded"**". Unchanged (it buys no pier).

## 4. Lesson rows
- **"Short arches need piers" (`pier-without`)**: unchanged by the slots (it buys none). The 2026-12-19 result stands: no design, so the row passes.
- **"One pier is not enough" (`one-pier`)** with five slots: the optimiser from the reference finds nothing at P4 (above), so a stored run would print "passes", but the hand-built $8,615 and the optimiser's $8,151 win. **The row would be wrong.** Once a one-pier design is in the known designs (they are starts), the run finds $8,151 and the row fails, as it should.
- With slots 6, 8, 16 and 18 only: P1/P2 found nothing on 2026-12-19 (`--piers P2 --steps 300`, exit 3); P3 finds nothing now (exit 3), and 750 hand-built designs at 6 m + 18 m don't win either. So the row holds, by search, not proof.
- `npm run lessons -- --pack world` reads the stored results; it can only be re-run once a level file is recalibrated (still to run).

## 5. Slots on the iPad (1024 × 768, touch, opening zoom)
Measured with a scratch browser test on the five-slot build (`worldToScreen`, `getDrawnStructure().piers`, `getPierTapAreas()`).
- Opening zoom **24.88 px/m**: the 0.25 m snap points are **6.2 px** apart (AC-M18-20 allows 6 to 11). Slots 2 m apart (6 and 8, 16 and 18) are **49.8 px** apart; 4 m apart, 99.5 px. Each pier column is 24.9 px wide.
- Each price tag ("Pier $1,700 / 0.6 m of water") is **98.5 × 36 px**. Neighbouring tags overlap, so the game stacks them in **two rows** (y 502 and 542): all five fit, nothing is cut off.
- **M16's 44 × 44 px rule fails for the tags in the second row.** A slot's tap area is its column below the build area plus its tag. Here the column part is only **44 × 25 px** (1 m of water between the build area's bottom, −4, and the bed, −5), and a second-row tag starts 31 px below it, so no 44 px square fits. Five slots: **P1 (8) and P2 (16) fail**; four slots (6, 8, 16, 18): **P1 (8) and P5 (18) fail**. With today's two slots both tags are in the first row, touching the column, and pass.
- So pier choice with slots 2 m apart needs a fix as well: for example the column's tap area reaching down to its own tag, shorter tags, or slots at least 4 m apart (one row of tags). To be decided and probed with the build.

## Options (for the user)
1. **Four slots: 6, 8, 16 and 18** (drop 12). One pier still fails (6 m + 18 m or 8 m + 16 m arches). Choices: 8/16 ($9,177, three 8 m arches), 6/18 ($9,410, a 12 m arch between two 6 m ones), 6/16 ($9,693). Budget and stars unchanged. Needs the touch fix above. **Recommended.**
2. **Keep five slots and let one pier win.** The level teaches "fewer piers, longer arches" instead; drop or turn the "One pier is not enough" row into a choice row; recalibrate to $11,700 / ★★ $10,130 / ★★★ $8,550; hint 1 ("Buy both piers") changes. It undoes the 2026-12-19 decision that widened the river to 24 m for this reason.
3. **Five slots without a middle one**, for example 4, 6, 8, 16, 18 (lopsided) or six slots 4, 6, 8, 16, 18, 20. Not probed: a slot at 4 leaves a 20 m arch for one pier (fails), and 4/20 gives a 16 m middle arch (fails), so it adds slots that are a trap rather than a choice.
4. **Widen the river again** so the middle slot leaves arches over 15 m (about 32 m). Not probed; it changes the framing (smaller on the iPad) and every number.

## Four slots (6, 8, 16, 18): recalibration
- *Probed:* `optimize-level stone-viaduct --dir lv4w --start reference --steps 300 --seed 1 --write --restricted` (slots P1 8, P2 16, P3 6, P5 18; the known designs plus the hand-built 6/18 and 6/16 designs as starts; about 20 minutes for the sets) → "piers none: no checked design within the budget; piers P1, P2, P3, P5: no checked design within the budget; **piers P1, P2: $9,177**; piers P1, P3: no checked design …; **piers P1, P5: $9,294; piers P2, P3: $9,693**; piers P2, P5: no checked design …; **piers P3, P5: $9,410** … best checked design costs **$9,177** … Would set: budget $13,200 → $13,200; ★★ $11,420 → $11,420; ★★★ $9,630 → $9,630."
- So with four slots every number in AC-M18-19's calibration stays; three pier pairs are real choices (8/16 for ★★★, 6/18 and 8/18 or 6/16 for ★★).

## Still to run
- The restricted runs of both recalibrations (after the sets), then `npm run lessons -- --pack world` on the recalibrated four-slot file. Expected: both rows pass with four slots (the 6/8/16/18 singles all fail, by the optimiser and by hand).
- **For the build:** whichever option, add the hand-built designs for the new sets to `tests/fixtures/known-designs/stone-viaduct.json` (they are starts), or the stored runs will miss them.
- Sets with P4 in pairs (not needed unless option 2).

## Results of the long runs (added 2026-12-21; the probing agent stopped at a usage limit after both had finished)
**Five slots** (`optimize-level stone-viaduct --start reference --steps 300 --seed 1 --write --restricted`, `test:frozen`, 66 m 50 s, exit 0): every pier set except P1, P2 printed "no checked design within the budget" (the log's ids: P1 8, P2 16, P3 6, P4 12, P5 18); "piers P1, P2: **$9,177**"; best "$9,177 (the reference costs $10,650), after 300 of 300 steps (seed 1)"; "Would set: budget $13,200 → $13,200; ★★ $11,420 → $11,420; ★★★ $9,630 → $9,630"; `pier-without: no checked design found within the budget`; `one-pier: no checked design found within the budget`. **That last line is wrong for five slots** (a one-pier design wins at 12, $8,151): the optimiser from the reference can't find it, as in section 4.

**Four slots** (slots 8, 16, 6, 18; log ids P1, P2, P3, P5; `run-4w.log`, exit 0): "piers P1, P2: **$9,177**"; "P1, P5 (8 and 18): **$9,294**"; "P2, P3 (16 and 6): **$9,693**"; "P3, P5 (6 and 18): **$9,410**"; every single pier and "P1, P3" and "P2, P5" (both leave a 16 m arch): "no checked design within the budget". Best "$9,177 … after 300 of 300 steps (seed 1)"; "Would set: budget $13,200 → **$13,200**; ★★ $11,420 → **$11,420**; ★★★ $9,630 → **$9,630**"; `pier-without` and `one-pier`: "no checked design found within the budget" (both lesson rows hold). This agrees with the hand searches in section 1 (no single slot among 6, 8, 16, 18 wins). Not run: `npm run lessons -- --pack world` (it reads results stored with the recalibrated level, which the build chat writes).

## Correction (2026-12-21): the new-pair costs were over-length designs
The $9,294 (8+18), $9,410 (6+18) and $9,693 (6+16) designs, and the $9,103 / $9,276 / $9,262 rebuilds, have members over the 2.0 m limit (masonry up to 2.76 m, road 2.75 m), so a player can't build them. `probe`, `checkReference` and the optimiser accept over-length start designs and known designs (the optimiser's own moves check length). Legal designs found afterwards (every member at most 1.95 m; `probe --level-file tests/fixtures/m18/stone-viaduct-draft-b3.json --design ... --margin`): **$9,802** (8+18, "win (reached_goal) after 9.5 s ... Margin: passes, robust"), **$9,802** (6+18), **$9,728** (6+16). They are not proven minimums. The five-slot one-pier findings ($8,151 at the 12 m slot) were not re-checked for length; the slot is dropped, so they don't matter. Backlog (not M18b3): a length check in `parseKnown`, `knownDesignCost`, `probe` and `validateLevelFully` for `calibration.design` (`tools/lib/known.ts`, `src/validation/robustness.ts`; `level-schema.ts:325` checks only `reference`).
