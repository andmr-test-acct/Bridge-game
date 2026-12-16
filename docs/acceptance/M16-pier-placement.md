# M16: Pier placement, Acceptance Criteria

**Status:** **Approved 2026-12-16** (the user, "Approved"; decisions recorded below; Q1 to Q3 answered as recommended, confirmed by the user 2026-12-16). **M16a built** (2026-12-16, `claude/gallant-maxwell-b8lw84`): AC-M16-01 to 08, and AC-M16-16 from the play-test. **Signed off by the user 2026-12-16** ("I've done the play test and it looks good"). M16 stays in progress until M16b. Next: the test-writer (M16a first), then the build. Slices M16a (AC-M16-01 to 08) and M16b (AC-M16-09 to 15).
**Goal:** where a river is deep, a pier costs more. So how many piers you buy, and where, depends on the river. Both river levels are redesigned so that no pier, one pier and (on Heavy river) two piers are all real choices, and putting your pier in the deepest water is a mistake you can see the cost of.
**Builds on:** M6 (pier slots, saved designs, AC-M6-04, 15 and 23), M8 (hint 3, the guide), M9 (selling a pier, AC-M9-24; cards), M10 (optimiser, calibration, `calibrate-check`), M11 (restricted runs, AC-M11-07, 12 and 14; wrong attempts, AC-M11-13), M12 (44 px touch targets), M13 (buying attaches joints, AC-M13-08; the compare line, AC-M13-18), M14 (the floor and water line, AC-M14-20; the pier ghost, AC-M14-06), M15 (the lesson check and its thresholds).
**Out of scope:** levels 9 and 10 (nothing changes, and nothing here shows their designs); the real-bridges pack; a ship channel and riverbed types (decisions 3 and 4: later, as properties of stretches of the `riverbed` line); foundations on soft ground; building in stages; sets of three or more piers in the optimiser (you can still buy them); feel, sound and family features.

## Decisions (answered 2026-12-16, the user)
**All as recommended (1 to 9, 11 to 17), and decision 10 = (b), a new `riverbed` field as the single source for the bed.**
1. You place a pier by choosing from fixed slots along the bed, each priced by its depth. Today's format and saves keep working.
2. No cap on the number of piers: prices decide.
3. A ship channel comes later, with the real-bridges pack.
4. Riverbed types: depth only.
5. What you see: price and depth on each slot's tag, the bed under the water, a bought pier's underwater part drawn faintly, wider tap areas below the build area.
6. Both rivers are redesigned in place. P1 stays in the middle; new slots are P2, P3… from left to right. River crossing has 3 slots, Heavy river 5.
7. The description, hints and `why` are rewritten; the compare line names the difference in piers; hint 3 shows the piers. No new card and no tip after a win.
8. Lesson check: River crossing, no pier against one within 15%; Heavy river, 0, 1 and 2 piers within 15%; both, the deepest slot alone at least 10% dearer than the best single pier.
9. One price rule for the game, in code, from the water depth. A slot that gives its own `cost` keeps it.
10. **(b)** An optional `riverbed` line of points from bank to bank. Levels without it keep today's flat floor. The scenery draws the bed from it; bank outlines stay simple; each slot's bottom comes from it. A silt type or a ship channel can later become a property of a stretch of the line.
11. **(a)** Heavy river becomes "a pier, or steel": the steel check runs with no pier, the wrong attempt becomes a no-pier wood truss, and the reference may be all wood (it is: probed below).
12. M16, in two slices: M16a, then M16b.
13. The tag has two lines: "Pier $3,400" / "4 m of water".
14. Tags sit just below the water line, staggered in two rows 40 px apart where they'd overlap.
15. Today's camera stays, with a guard: the bed's deepest point is on screen with at least 12 px below it.
16. A slot's tap area stays ±0.5 m inside the build area, and is at least 44 px wide only below it and on the tag. A tap on an empty grid point in the build area starts a member, not a pier.
17. The compare line gives the depths. Buying a pier you can't afford stays allowed: the cost goes red, as today.

**Open questions (pass 2), answered 2026-12-16 by the user ("I agree with all the recommendations"): Q1 (a), Q2 (a), Q3 (a).**
- **Q1. Inside the build area, does the Build tool ever buy a pier?** Decision 16 keeps the ±0.5 m column inside the build area, *and* says a tap on an empty grid point there starts a member. With the Build tool, every press in the build area lands on a joint, a member or a grid point (the grid snap has no radius, `builder.ts` `snap`), so the column can never buy there. (a) Say so plainly: with the Build tool you buy or sell a pier from its part below the build area or its tag; the Select tool still selects a bought pier anywhere in its column (recommended; AC-M16-11 is written this way). (b) Keep today's rule (the column buys unless you press on a joint), which breaks the (6, −2) test in decision 16.
- **Q2. Heavy river's wrong attempt** (decision 11a, a no-pier wood truss). (a) A wood box truss, 3 m deep, the whole 20 m: it carries itself, then its bottom chord snaps under the truck at 1.84 s → `bottom-chord-tension` (recommended: you watch the truck break it). (b) A wood truss 1.5 m deep above the road: it buckles under its own weight at t = 0, before the truck is on it → `buckling`.
- **Q3. River crossing's tie.** Its best single pier costs exactly $6,212 at x = 4 (P2) and at x = 12 (P3), mirror images. (a) The tie goes to the slot listed first, P2, near the left bank, where the truck starts (recommended: hint 3's first third then reaches the pier naturally). (b) P3, the one the optimiser finds without the mirror start.

## Probes
### Pass 2 (2026-12-16): the final numbers
All at each level's final budget, OPTIMISER_VERSION 1, template starts, seed 1, 300 steps, unless noted. Scripts and raw outputs are in the planning chat's scratchpad; the draft levels, designs and a summary are in `tests/fixtures/m16/` (see "Fixtures").
- **The draft levels** (`tests/fixtures/m16/probe/<id>.json`, in today's format: their slots carry `cost` and `bottomY` worked out from these riverbed points by the rule).
  - River crossing: riverbed (0, −5.4), (4, −5.9), (8, −8.4), (12, −5.9), (16, −5.4). Slots P1 x = 8, P2 x = 4, P3 x = 12, all y = 0. Water 4, 1.5 and 1.5 m; prices $3,400, $2,150, $2,150.
  - Heavy river: riverbed (0, −5.0), (6, −5.4), (8, −6.9), (10, −8.4), (12, −6.9), (14, −5.4), (20, −5.0). Slots P1 x = 10, P2 x = 6, P3 x = 8, P4 x = 12, P5 x = 14. Water 4, 1, 2.5, 2.5 and 1 m; prices $3,400, $1,900, $2,650, $2,650, $1,900.
- **River crossing at $8,800** (the fixed point: a best of $6,212 at difficulty 5 gives $8,800; a run at $8,700 gave the same costs): no pier $6,809 (seed 2: $6,778); P1 (deep) $7,252; P2 $6,523, or $6,212 from P3's mirror image; P3 $6,212; P2 + P3 $7,249 (with the mirror start; $7,349 without); P1 + P2 and P1 + P3: no design (20 s each). Three piers: the road and piers alone cost $9,300, over the budget (`validate-levels`).
  - No pier against one: $6,809 / $6,212 = **10% apart** (9.6%). Deepest alone: **+17%**. Two piers: +17%.
- **Heavy river at $11,450** (the fixed point: $8,503 at difficulty 8 gives $11,450): no pier $9,373, or $9,358 with its own mirror image as a start; P1 (deep) $9,645; P2 $9,185; P3 $8,549; P4 no design (64 s), even from P3's mirror image; P5 $9,019 (mirror start); P2 + P5 **$8,503**; P2 + P4 $9,072; P3 + P5 $9,222; P3 + P4 $10,111; P2 + P3 $10,305; P1 + P2 $10,743; P1 + P5 $10,565; P1 + P3, P1 + P4 and P4 + P5: no design. Three piers: P2 + P3 + P5 $10,682 (+26%), P1 + P2 + P5 $11,422 (+34%).
  - 0, 1 and 2 piers: $9,358, $8,549, $8,503: **10% apart** at most (0 against 1: 9%; 1 against 2: 1%). Deepest alone: $9,645 against $8,549, **+13%**.
  - **The steel check with no pier** (decision 11a): road and wood only, no pier, mesh start → no design after 300 steps (377 s, one core). With the template start, no design in 150 s (stopped by the time limit).
  - **Why P4 finds nothing:** `npm run probe -- --level-file tests/fixtures/m16/probe/heavy-river.json --design <P3's design mirrored>` → $8,549, wins at 9.18 s, but "Margin: passes, not robust": with the truck 10% heavier, road member M5 buckles at 37% of the span. The physics isn't mirror-symmetric (the truck drives left to right; A1 is a pin, A2 a roller). You can still win on P4; the optimiser's margin can't.
- **Calibration** (`calibrate`, AC-M10-11): River crossing $6,212 → budget **$8,800**, ★★ **$7,660**, ★★★ **$6,520**. Heavy river $8,503 → budget **$11,450**, ★★ **$10,190**, ★★★ **$8,920**.
- **The new references** (`npm run probe -- --level-file tests/fixtures/m16/probe/<id>.json --design tests/fixtures/m16/designs/<id>-best.json --margin`):
  - River crossing → "Cost $6,212 of budget $8,800 (71%)… governs: member M19 at 74%… win (reached_goal) after 7.33 s… Margin: passes, robust". A 1.5 m deep wood truss above the road, on P2 (x = 4); three top-chord pieces over the long span are steel. Its mirror (`-best-mirror.json`, on P3): $6,212, M25 at 78%, robust.
  - Heavy river → "Cost $8,503 of budget $11,450 (74%)… governs: member M18 at 85%… win (reached_goal) after 9.17 s… Margin: passes, robust". A 1.5 m deep wood truss above the road, all wood (10 road, 29 wood), on P2 and P5: spans of 6, 8 and 6 m.
- **Saved designs** (the old references, which buy P1): River crossing "$7,042 of budget $8,800… win after 7.33 s… Margin: passes, robust"; Heavy river "$9,819 of budget $11,450… win after 9.18 s… Margin: passes, robust". Both are ★★ (at or under $7,660 and $10,190).
- **Wrong attempts** (`--wrong tests/fixtures/m16/wrong/<id>.json`): River crossing (M15's fixture written out as a design) → "$3,742… lose (vehicle_fell) after 2.12 s… first failure: M15 (wood) buckling… Diagnosis: buckling". Heavy river, the 3 m wood box truss → "$7,406… lose (vehicle_fell) after 2.33 s… first failure: M63 (wood) tension… t = 1.84 s, vehicle… Diagnosis: bottom-chord-tension". The 1.5 m wood truss above the road → "first failure: M34 (wood) buckling… t = 0 s, self-weight… Diagnosis: buckling". Today's Heavy river recipe ("the reference with its steel in wood") does nothing to an all-wood reference.
- **M9's diagnosis fixtures on River crossing** (`long-deck-span`, `shallow-truss`, no pier) on the draft level → unchanged: M1 road tension, `deck-overload`; M4 road tension, `bottom-chord-tension`. The slots and the bed aren't physical until you buy a pier.
- **`validate-levels -- --dir`** on the draft levels: schema passes (today's schema ignores `riverbed`); feasibility passes with the info line "cost-lower-bound: the road and its piers cost at least $9,300 (16 m at $100/m, plus $7,700 for the piers), more than the budget of $8,800. (with every pier bought): the other variant works, so this passes" (Heavy river: "$14,500 (20 m at $100/m, plus $12,500 for the piers)… $11,450"). It's an info line, not a warning.
- **Screen arithmetic** from the design check's measurements (`docs/design/m16-pass1-check.md`: 31.7 and 40.8 px/m on River crossing, 25.8 and 33.1 on Heavy river; road at y ≈ 436 on the iPad, 441 on the laptop), and tag widths measured in Chromium (`600 12px system-ui`, plus 12 px padding): "Pier $3,400" 81 px, "Pier $2,150" 76, "Pier $1,900" 78, "Pier $2,650" 80, "4 m of water" 85, "1.5 m of water" 93, "2.5 m of water" 96, "1 m of water" 82.
  - Slot spacing: River crossing 127 px (iPad), 163 px (laptop): one row fits (widest tag 96 px). Heavy river 52 px and 66 px: tags overlap, so they stagger; same-row spacing 103 px (iPad), 132 px (laptop). Tightest same-row gap: P3 and P4 on the iPad, 103 − 96 = 7 px.
  - The deepest bed point (−8.4 m): River crossing y ≈ 784 of 800 on the laptop (16 px to spare over the 12 px guard: tight), 702 of 768 on the iPad; Heavy river 719 of 800 and 653 of 768.
  - Second-row tags end about 82 px below the water line: Heavy river y ≈ 632 (iPad), 669 (laptop), on screen.
  - Tap areas: 22 px is 0.85 m on Heavy river's iPad zoom, under the cap of 0.45 × 2 m = 0.9 m, so each slot's area below the build area is 44 px wide with a 0.29 m (7.6 px) gap between neighbours. Between the build area's bottom (y = −4) and the bed, P2 and P5 have only 1.4 m (36 px); with their tag, which starts 0.4 m + 6 px below the build area, the tap area still holds a 44 × 44 px square.
- **Today's tap rule** (read from `src/ui/builder.ts` `buildDown`, not run): a press inside a slot's column that isn't on a joint buys the pier, including on a grid point. So on the redesigned Heavy river, a press at (6, −2) would buy P2 today. AC-M16-11 changes that.

### Pass 1 (2026-12-16): what shaped the design
- **Cost against span** (no pier): truck $783 (4 m), $1,224 (6), $1,821 (8), $2,501 (10), $3,382 (12), $4,062 (14), $6,778 (16), $7,980 (18), $9,346 (20); heavy truck $1,341 (6) to $9,343 (20). A longer span already costs more per metre (about $200/m at 4 m, $430 to $470/m at 16 to 20 m). So this milestone prices piers against that curve; it adds no span rule.
- **River crossing with 5 slots**: 0, 1 and 2 piers 13.7% apart; about 13.4% is the floor on a 16 m river, because the second pier saves much less than the first. Hence 3 slots and decision 8.
- **Heavy river with 7 slots**: the slots at x = 4 and 16 were never in a best set, so 5 slots lose nothing. A one-sided bed made two piers 21% dearer than one, failing the 15% rule.
- **Wood is enough once there are piers**: with shallow places only at the banks, wood alone is +4.5% on steel. So "Heavier loads need steel" can't pass on a river with useful piers (decision 11).
- **The optimiser isn't symmetric** (mirror-image sets differ by 7%) and **the budget changes its result** (the same River crossing sets 25% to 30% dearer at $10,000 than at $8,500). Hence the mirror-image start, and probing at the final budgets.
- **Optimiser time**: one fixed set 4 to 20 s; a set that can't be built in the budget 20 to 70 s to give up.

## Conventions
- **Water depth** of a slot = the water line (`floorOf(level, mood).lineY`, 4.4 m below the road on both rivers) minus the riverbed's height at the slot's x, never below 0. Shown to the nearest 0.1 m, as a plain decimal ("1.5", "4").
- **The price rule** (`src/core/level.ts`, DOM-free): `PIER_BASE_PRICE = 1400`, `PIER_PRICE_PER_METRE = 500`, and `pierPrice(water: number): number` = 1400 + 500 × water, rounded to the nearest $50 (`Math.round(x / 50) * 50`, halves up).
- **Level JSON** (schema 2, nothing else changes):
  ```json
  "riverbed": { "points": [ { "x": 0, "y": -5.4 }, { "x": 4, "y": -5.9 }, { "x": 8, "y": -8.4 }, { "x": 12, "y": -5.9 }, { "x": 16, "y": -5.4 } ] },
  "pierSlots": [ { "id": "P1", "x": 8, "y": 0 }, { "id": "P2", "x": 4, "y": 0 }, { "id": "P3", "x": 12, "y": 0 } ]
  ```
  - `riverbed` is optional. Between points the bed is a straight line.
  - On a level with a riverbed, a slot leaves out `bottomY`, and may leave out `cost`. Without a riverbed, both stay required, as today.
- **Loaded level** (`loadLevel`): each `PierSlot` keeps `bottomY` and `cost` as required numbers, filled in on a level with a riverbed: `bottomY` = the bed's height at x, `cost` = the slot's own `cost` if given, else `pierPrice(water)`. Two optional fields are added on a level with a riverbed: `water: number` (metres, to 0.01) and, when the price came from the rule, `priced: 'depth'`. Everything that reads `slot.cost` (`pierCost`, the tag, Sell, the note, feasibility, the optimiser) then gets the depth price with no change.
- **`floorOf`** on a level with a riverbed: `lineY` follows AC-M14-20's rule unchanged; `y` = the riverbed's lowest point; `depth = lineY − y`; `lowered` = false (the author drew the bed, so no `floor-lowered` warning). `Floor` gains `riverbed: Vec2[] | null` (the points; `null` without one). `getScenery().floor.riverbed` reports it.
- **Optimiser** (`src/validation/optimiser.ts`), new options:
  - `piers?: string[]`: the design buys exactly these slots (it overrides `pier`). Its starts are the template layouts for that set, the reference and known designs that buy exactly that set (as M15 does), and the **mirror-image start**: the best design of the run for the mirror set (each slot replaced by the slot at x' = 2 × `mirrorAxisX` − x, same y; A1 and A2 likewise), mirrored, added as a known start in a second run. The result is the cheaper of the two runs. A symmetric set (for example `[]`, `['P1']`, `['P2', 'P5']`) uses its own first result. With no `mirrorAxisX`, or a slot with no mirror, there's no second run. The same level, set, seed and steps give the same result.
  - `pier: 'choose'`: tries the empty set and every set of 1 or 2 slots whose prices add up to no more than the budget, in order of size and then of the slots' order in `pierSlots`, each as `piers: set` with the same seed and steps. It returns the cheapest; a tie goes to the set tried first. `OptimiserResult` gains `sets?: { piers: string[]; cost: number | null }[]` (every set tried, in order).
  - `OPTIMISER_VERSION` stays 1: runs without the new options behave exactly as before.
- **`optimize-level`**: `--pier with|without|free|choose` and `--piers P2,P5` (new). Errors, word for word: `--pier must be with, without, free or choose (got "x")`, `--piers: unknown pier slot "P9"`, `--piers and --pier can't be used together`. `--write` on a level with two or more pier slots calibrates with `choose` (other levels: unchanged). With `choose`, one line per set comes before the summary: `  piers P2: $6,212` or `  piers P1, P2: no checked design within the budget` (`none` for the empty set).
- **Restricted runs** (`RESTRICTED_RUN_IDS` gains `one-pier`, `two-piers`, `deep-pier`, `no-pier-no-steel`; `pier-with` stays a valid key for older files, but no level names it):
  - `pier-without`: `{ piers: [] }` (templates, plus the mirror-image start).
  - `one-pier` and `two-piers`: the cheapest of `{ piers: set }` over every set of that size that fits the budget, as `choose` does.
  - `deep-pier`: `{ piers: [the slot with the lowest bottomY] }` (a tie: the first in `pierSlots`).
  - `no-pier-no-steel`: `{ materials: road and wood, pier: 'without', start: 'mesh' }`.
  - `RESTRICTED_RUNS['river-crossing'] = ['pier-without', 'one-pier', 'deep-pier']`; `RESTRICTED_RUNS['heavy-river'] = ['pier-without', 'one-pier', 'two-piers', 'deep-pier', 'no-pier-no-steel']`.
  - The stored shape is unchanged (`{ bestCost, design, seed, steps, fromKnown? }`); the set is the stored design's `piers`.
- **`calibrate-check`** on a level with two or more pier slots re-runs only stored sets: the calibration and `one-pier` and `two-piers` with `{ piers: stored design's piers }`; the others with their run's options. Same seed, steps and 10% tolerance as today.
- **Lessons** (`LESSONS` in `src/validation/lessons.ts`; `keepsTo`: `one-pier` exactly one pier, `two-piers` exactly two, `deep-pier` exactly the deepest slot, `pier-without` and `no-pier-no-steel` none):
  - `river-crossing`: "A pier, or a longer span?" (choice, `one-pier` against `pier-without`); "Where to put the pier" (matters, `one-pier` against `deep-pier`, dearer: without).
  - `heavy-river`: "No pier, or one?" (choice, `one-pier` against `pier-without`); "One pier, or two?" (choice, `two-piers` against `one-pier`); "No pier, or two?" (choice, `two-piers` against `pier-without`); "Where to put the pier" (matters, as above); "Without a pier, the heavy truck needs steel" (matters, `pier-without` against `no-pier-no-steel`, dearer: without). Three pairwise choices within 15% means all three are.
- **Test hook** (M16b): `getDrawnStructure().piers[i]` gains `depthTag: string | null` ("4 m of water"; null without a riverbed, and for a bought pier), `tagBox: {x, y, w, h} | null` and `box: {x, y, w, h}` (the column, top to bed), all in screen px, and `water: { y: number; alpha: number } | null` (the water drawn over its part below the line). New `getPierTapAreas(): { id: string; rects: {x, y, w, h}[] }[]`: the Build tool's tap areas at the current camera, in screen px.
- **Frozen copies:** earlier tests that use River crossing or Heavy river only as "a level with one pier slot at a known place, bought by the reference" load `tests/fixtures/m16/before/<id>.json` (today's files, verbatim) through the hook's `loadLevel`, instead of the bundled level. They still load after M16: one slot each, with its own `cost` and `bottomY`, no riverbed.

## M16a: piers priced by depth, and the two rivers redesigned
You can play-test this slice on its own: each slot's ghost already shows its own price (AC-M14-06).

### The rule and the riverbed
- **AC-M16-01** `[Logic]` (§7.1; decision 9). **A pier's price comes from its water depth.**
  - `pierPrice(1)` = 1900, `pierPrice(1.5)` = 2150, `pierPrice(2.5)` = 2650, `pierPrice(4)` = 3400, `pierPrice(0)` = 1400, `pierPrice(1.05)` = 1950 (halves up).
  - On a level with a riverbed, a slot without `cost` is priced by its water; a slot with its own `cost` keeps it.
  - Everything that shows or charges a price uses the loaded `cost`: `editor.cost()` after buying, `pierCost`, the ghost's tag (AC-M14-06), Sell's label (AC-M9-24), the level note, feasibility and the optimiser. Test: on River crossing, buying P2 adds exactly $2,150 to `editor.cost()`, and P1 $3,400.
  - Levels and fixtures without a riverbed load exactly as before (for example `tests/fixtures/levels/m6-valid.json`, P1 $1,500).
  - *Probed 2026-12-16:* the draft levels' slot prices, worked out by this rule, are the ones listed in "Probes"; every number below rests on them.
- **AC-M16-02** `[Logic]` (§7.1, §11, §12; decision 10). **The riverbed is a line of points, and each slot stands on it.**
  - `validateLevel` checks the field, with these errors word for word (`i` is the index, numbers as plain decimals):
    - `riverbed: must be an object with a list of points, { "points": [{ "x": …, "y": … }, …] }`
    - `riverbed.points: must have at least 2 points`
    - `riverbed.points[i]: must be a point with x and y`
    - `riverbed.points[i].x: must be to the right of the point before it`
    - `riverbed.points[0]: (x, y) is not on a bank's outline` and the same for the last point (within 1 cm)
    - `pierSlots[i].x: 20 is not over the riverbed (x from 0 to 16)`
    - `pierSlots[i].bottomY: leave this out on a level with a riverbed: the riverbed sets where the pier stands`
    - `pierSlots[i].y: must be above the riverbed (-8.4 at x = 8)`
    - Without a riverbed, today's `pierSlots[i].bottomY: must be a number below y` and `pierSlots[i].cost: must be a cost ≥ 0` still apply, and both stay required.
  - A slot's loaded `bottomY` is the bed's height at its x: on the redesigned River crossing P1 −8.4, P2 −5.9, P3 −5.9; a slot between two points is interpolated (test: a fixture slot at x = 6 on River crossing's bed gets −7.15 and 2.75 m of water, $2,800).
  - **The floor** (revises AC-M14-20's rows for these two levels): `floorOf` gives the line 4.4 m and the bed 8.4 m below the road (were 6 m), `lowered` false, and `riverbed` the level's points. A level without a riverbed gets exactly today's floor.
  - **`validate-levels`'s scenery note** (AC-M14-19) for a level with a riverbed reads, for example: `scenery: mood river-morning; floor 8.4 m below the road (river, a riverbed with up to 4 m of water); bank 1: rock; bank 2: rock`. No `floor-lowered` warning.

### The optimiser and the lesson check
- **AC-M16-03** `[Logic]` (§12; decisions 2 and 8). **The optimiser can choose the piers.**
  - `piers: [...]` gives a design that buys exactly that set (test on a small fixture level with two slots, under 20 steps: `piers: ['P2']` buys only P2; `piers: []` buys none).
  - The mirror-image start: on the small fixture, the result for a set is never dearer than the same run without the second run, and the same inputs give the same result twice.
  - `pier: 'choose'` tries the sets in the order given in Conventions, skips a set whose piers alone cost more than the budget, reports every set in `sets`, and returns the cheapest; a tie goes to the set tried first.
  - `optimize-level -- <id> --write` uses `choose` on a level with two or more slots, and stores the chosen set in `calibration.design.piers`. On every other level, `--write` behaves as before: `calibrate-check` still passes levels 1 to 4, 6, 7, 9 and 10 with their stored results, and their M10 and M11 tests are unchanged.
  - The three CLI errors in Conventions, word for word, with exit code 2.
  - *Probed 2026-12-16:* emulated by one run per set from the template starts plus a second run from the mirror image (scratch `run-set.ts`, `mirror.mjs`). River crossing chooses P2 ($6,212, the tie with P3 going to P2); Heavy river chooses P2 + P5 ($8,503). Time: River crossing about 2.5 minutes of CPU for 7 sets, Heavy river about 10 minutes for 16 (4 cores: about 3). Local only.
- **AC-M16-04** `[Logic]` (§12; M15; decision 8). **The restricted runs and the lesson check cover the piers.**
  - `optimize-level -- <id> --write --restricted` stores the runs in Conventions for each river, and no `pier-with`.
  - `calibrate-check` re-runs only stored sets. Its output keeps today's wording.
  - `npm run lessons` prints the rows in Conventions, and every row passes on the bundled levels.
  - Targets, from the stored results (a test reads the level files; the build's own calibration may differ a little, but every verdict must pass):

    | Level | Row | With | Without | Probed |
    |---|---|---|---|---|
    | River crossing | A pier, or a longer span? | $6,212 | $6,809 | 10% apart |
    | River crossing | Where to put the pier | $6,212 | $7,252 | +17% |
    | Heavy river | No pier, or one? | $8,549 | $9,358 | 9% apart |
    | Heavy river | One pier, or two? | $8,503 | $8,549 | 1% apart |
    | Heavy river | No pier, or two? | $8,503 | $9,358 | 10% apart |
    | Heavy river | Where to put the pier | $8,549 | $9,645 | +13% |
    | Heavy river | Without a pier, the heavy truck needs steel | $9,358 | no design | passes |
  - *Probed 2026-12-16:* see "Probes" (pass 2) for the sets behind each number.
  - *Revised 2026-12-16 (build: the stored results; probe: `npm run optimize-level -- <id> --write --restricted --steps 300` → River crossing `pier-without` $6,809, `one-pier` $6,212 (P2), `deep-pier` $7,252; Heavy river `pier-without` $9,373, `one-pier` $8,549 (P3), `two-piers` $8,503 (P2 + P5), `deep-pier` $9,645, `no-pier-no-steel` none). Heavy river's no pier is $9,373, not the table's $9,358: the empty set is its own mirror image, so by Conventions it has no second run (the $9,358 came from a probe that gave it one). Its rows: "No pier, or one?" 10% apart (9.6%), "No pier, or two?" 10% apart (10.2%); all seven rows pass. The calibration runs with 300 steps, as the probes and the other levels do (the default is 2,000).*
  - *CI:* `calibrate-check` grows by about 3 minutes on the calibration job (River crossing about 8 runs, about 70 s; Heavy river about 10 runs plus the `no-pier-no-steel` run of about 6 minutes, which replaces today's `no-steel` run on the same mesh start). That job runs only on pull requests that touch levels, physics or validation.

### The two rivers
- **AC-M16-05** `[Logic]` (§7.3; decision 6). **River crossing is redesigned.**
  - Riverbed and slots exactly as in Conventions (P1 x = 8, P2 x = 4, P3 x = 12; water 4, 1.5 and 1.5 m; $3,400, $2,150, $2,150). Terrain, anchors, road, build area, materials, vehicle and difficulty unchanged. No slot has its own `cost`.
  - Budget and stars are exactly `calibrate(calibration.bestCost, 5)`. *Target, probed 2026-12-16:* $8,800, ★★ $7,660, ★★★ $6,520, from $6,212 (within 5% of these if the build's calibration finds a slightly different best).
  - The reference is `calibration.design`: one pier in 1.5 m of water (P2 by Q3's tie rule), and it earns ★★★. Its joint and member IDs are the optimiser's; nothing depends on the old ones.
  - `validate-levels` passes the level, with the info line quoted in "Probes".
  - *Probed 2026-12-16:* `npm run probe -- --level-file tests/fixtures/m16/probe/river-crossing.json --design tests/fixtures/m16/designs/river-crossing-best.json --margin` → $6,212, M19 at 74%, win at 7.33 s, passes, robust.
  - *Built 2026-12-16 (probe: `npm run optimize-level -- river-crossing --write --restricted --steps 300` → "piers none: $6,809; P1: $7,252; P2: $6,212; P3: $6,212; P1, P2 and P1, P3: no checked design within the budget; P2, P3: $7,349"; "Would set: budget $8,800 → $8,800; ★★ $7,660 → $7,660; ★★★ $6,520 → $6,520"):* exactly the targets. The reference is the stored design, on P2. (P2 + P3 is its own mirror image, so it gets no second run: $7,349, as the probe's run without the mirror start.)*
- **AC-M16-06** `[Logic]` (§7.3; decisions 6 and 11). **Heavy river is redesigned as "a pier, or steel".**
  - Riverbed and slots as in "Probes" (P1 x = 10, P2 x = 6, P3 x = 8, P4 x = 12, P5 x = 14; water 4, 1, 2.5, 2.5 and 1 m; $3,400, $1,900, $2,650, $2,650, $1,900). Everything else unchanged.
  - Budget and stars are exactly `calibrate(calibration.bestCost, 8)`. *Target, probed 2026-12-16:* $11,450, ★★ $10,190, ★★★ $8,920, from $8,503.
  - The reference is `calibration.design`: two piers in the shallows (P2 and P5), all wood, earning ★★★.
  - The steel check runs with no pier: the stored `no-pier-no-steel` result is `null` (AC-M16-04's last row).
  - `tags` stay `["river", "truss", "steel"]` (steel is still the answer without a pier).
  - *Probed 2026-12-16:* `--design tests/fixtures/m16/designs/heavy-river-best.json --margin` → $8,503, M18 at 85%, win at 9.17 s, passes, robust; the no-pier, no-steel mesh run → no design in 300 steps (377 s).
  - *Built 2026-12-16 (probe: `npm run optimize-level -- heavy-river --write --restricted --steps 300 --time-limit 1200` → every set as in "Probes" except none $9,373 (no second run for a symmetric set); P2, P5 $8,503; "Would set: budget $11,450 → $11,450; ★★ $10,190 → $10,190; ★★★ $8,920 → $8,920"):* exactly the targets, so the old reference keeps its ★★ ($9,819 against $10,190). The reference is the stored design, all wood. `--time-limit 1200` because the `no-pier-no-steel` mesh run takes about 6 minutes, over the 300 s safety stop; the whole run took 24 minutes on one core. `calibrate-check` runs without it: if that run reaches the stop it still finds no design, so the check gives the same answer.*

### Saved designs and the words
- **AC-M16-07** `[Logic]` (§2, §11; AC-M6-15, AC-M11-16). **Designs saved before M16 still load.**
  - P1 keeps its ID and place on both levels (x = 8 and x = 10, y = 0), now in the deepest water. A1 and A2 are unchanged.
  - A saved design that buys P1 (the old references, `tests/fixtures/m16/designs/<id>-old-reference.json`) loads, is priced at P1's new price, and passes. *Probed 2026-12-16:* River crossing $7,042, Heavy river $9,819, both win and pass the margin, both under ★★.
  - Saved stars and best designs aren't re-scored (AC-M11-16). A design you saved with a joint at a new slot's top (for example the old reference's J2 at (4, 0)) keeps it as a free joint until you buy that slot.
- **AC-M16-08** `[Logic]` (§8, §9; decision 7). **The words match the new rivers** (texts: check in play-test).
  - River crossing:
    - description: "A 16 m river, shallow by the banks and deep in the middle. Piers cost more in deeper water."
    - hint 1: "The river is 16 m wide, far more than any one piece can reach. You can build one long bridge, or buy a pier and build two shorter ones. Each pier's price is on its tag: the deeper the water, the dearer the pier."
    - hint 2: "A pier in the middle makes two equal spans, but it stands in the deepest water. A pier in the shallows costs much less. It leaves one long span and one short one, so the long span needs a stronger top chord."
    - `why`: "The pier stands in the shallows, 4 m from the left bank, in 1.5 m of water, so it costs $2,150, not $3,400 like the one in the middle. That leaves a 4 m span and a 12 m span. The top chord is squeezed hardest over the long span, so three of its pieces there are steel, and everything else is wood. A bridge with no pier costs a little more, and one on the middle pier more again."
  - Heavy river:
    - description: "A 20 m river and a heavy truck. The river is shallow by the banks and deep in the middle, and piers cost more in deeper water."
    - hint 1: "The heavy truck weighs twice as much as the truck on River crossing, and the river is wider. Work out how many piers to buy, and where: each one shortens the spans, but the deeper the water, the dearer the pier."
    - hint 2: "Without a pier, wood isn't strong enough to cross 20 m under this truck: you'd need steel in the chords, where the force is. With piers in the shallows, the spans are short enough for wood."
    - *Revised 2026-12-16 (the user agreed): the sentence about Force Analysis is dropped, because the text was 250 characters and the schema allows 240.*
    - `why`: "Two piers stand in the shallows, 6 m from each bank, in 1 m of water: the cheapest places, at $1,900 each. They split the river into spans of 6 m, 8 m and 6 m, short enough for a wood truss, even under the heavy truck. A bridge on one pier costs about the same; one long bridge with no pier needs steel and costs more."
  - The tests stay loose: no text on either level says "$1,500", "$3,000" or "halves the span"; every dollar amount in them is a slot's price; each `why` names the reference's number of piers ("The pier" / "Two piers"). If Q3 goes to P3, River crossing's `why` says "right bank".
  - **The level note** (revises AC-M6-23 for levels with a riverbed; one-slot levels without one keep today's sentence): `levelNoteText` gives the description, then "Piers cost more in deeper water: $1,400, plus $500 for each metre of water. To buy a pier, tap or click its price tag, or its outline in the water. To sell it, select it with the Select tool and press Delete, or tap it again in the water. A joint you've already built at its top attaches to it when you buy it." (check in play-test). If no slot is priced by depth, the first sentence is "Each pier's price is on its tag." The numbers come from `PIER_BASE_PRICE` and `PIER_PRICE_PER_METRE`.
  - *Build note 2026-12-16 (for the user to decide; the tests aren't changed): three approved tests can't pass as written, though the code meets the criteria. (1) `riverbed.test.ts`, both scenery-note tests: they delete the reference but not the hints and `why` (their comment says all three are taken out), so `validate-levels` reports hints and why failures and stops before the scenery note. (2) `restricted-lessons.test.ts`, "keepsTo on Heavy river": it reads `wrong/heavy-river.json` as a design, but that file holds the design under `design`. (3) `saved-designs-words.test.ts`, River crossing's words: the pattern `\$[\d,]+` reads "$2,150," with the comma from the approved `why` ("costs $2,150, not $3,400"). **Revised 2026-12-16 (the user agreed): all three fixed as described, each with a dated note in the test.***
  - **Wrong attempts** (AC-M11-13): River crossing's fixture becomes an explicit design (`tests/fixtures/m16/wrong/river-crossing.json`), still `buckling`. Heavy river's becomes the no-pier wood box truss (`tests/fixtures/m16/wrong/heavy-river.json`), `bottom-chord-tension` (Q2). *Probed 2026-12-16:* see "Probes".

### Play-test fix (added 2026-12-16)
- **AC-M16-16** `[Logic]` (AC-M13-10; the user, from the M16a play-test: "it kept the pier I had bought. This should actually delete the pier as well and only keep the road"). **"Clear the structure (keep the road)" sells the piers too.**
  - `Editor.clear({ keepRoad: true })`, as one undo step: removes every member that isn't road, sells every bought pier, and removes the joints left with no member.
  - A kept road member that ended on a pier's top ends instead at a free joint at the same point, so the road stays whole. Buying the pier again attaches it (AC-M13-08).
  - The button is enabled when the design has a member that isn't road, or a bought pier (`Editor.hasStructure`). The message is unchanged: "Structure cleared; the road is kept. Undo brings it back."
  - Tests: `tests/acceptance/m16/clear-piers.test.ts`; AC-M13-10's tests in `m13/editor.test.ts` and `m13/building.spec.ts` are revised with dated notes.

*CI time budget (M16a):* about 1 minute of new logic tests. They read stored results, re-run the stored and fixture designs (about 1 s each, about 12 of them) and run the optimiser only on a small fixture, under 20 steps. `calibrate-check` grows by about 3 minutes, on its own job (AC-M16-04). No acceptance job gets near 20 minutes.

*Revised 2026-12-16 (measured by the test-writer; the build doesn't exist yet, so an estimate): M16a's new tests take about 1.7 minutes, not 1 (the optimiser tests on the small fixture are about 60 s of it: each run is about 2.4 s whatever the step count). Still far from the 20-minute limit. Trimming `--write`'s `choose` CLI test would save about 20 s.*

## M16b: what you see and touch
- **AC-M16-09** `[Logic]` + `[Browser]` (§3, §7.1; decisions 13 and 14). **Each slot's tag shows its price and its water** (check in play-test).
  - An unbought slot on a level with a riverbed: `tag` "Pier $2,150" (as AC-M14-06) and `depthTag` "1.5 m of water". A bought pier has neither. A level without a riverbed: one line, as today.
  - Place: the tag is centred on the slot's x, and its top edge is 6 px below the water line. Where any two neighbouring tags (by x) would have less than 8 px between them, they alternate rows from the left: 1st, 3rd, 5th in the first row, 2nd and 4th 40 px lower.
  - `[Browser]`, at 1024 × 768 (DPR 2) and 1280 × 800, default camera, both rivers: no two `tagBox`es overlap, and each is fully on screen. River crossing's tags are in one row; Heavy river's are staggered.
  - *Probed 2026-12-16:* arithmetic in "Probes": River crossing 127 px between slots against tags up to 96 px; Heavy river 103 px within a row on the iPad, 7 px to spare between P3 and P4. iPad fonts may be wider than Chromium's on Linux: watch for it in the play-test.
    - *Revised 2026-12-16 (the user agreed, M16b tests): measured in Chromium with the pinned font (DejaVu Sans), a tag is 89.4 px wide ("Pier $x"), 97.8 px ("1 m" and "4 m of water") or 110.7 px ("1.5 m" and "2.5 m of water"), not 81 to 96 px. At 103 px of same-row spacing on the iPad, P3 and P4 overlapped by 7.7 px and row 1 had only 5.2 px to spare. The build sets the tag's font to 11 px with 8 px of padding (about 98 px wide at the widest, against 103 px of spacing); the no-overlap test at both viewports is unchanged. The 7 px of spare room in the line above is superseded by this measurement.*
- **AC-M16-10** `[Logic]` + `[Browser]` (§7.1, §11; M14; decisions 5, 10 and 15). **You can see the riverbed, and a pier reaching down to it** (check in play-test).
  - The bed is drawn from the `riverbed` line down to the bottom of the view, behind the banks, as flat facets: one per stretch of the line, in the mood's `floor.bed` colour, alternately up to 8% lighter and darker. None is within ΔE2000 15 of the highlight colours (#ffd54f, #ffb300) or the selection outline.
    - *Revised 2026-12-16 (the user agreed, M16b tests): measured, `river-morning`'s bed `#e2b66b` is only ΔE2000 10.2 to 14.6 from the highlights (Heavy river's `river-dusk` is 25.9 and up). The build darkens or greys `river-morning`'s `floor.bed` until every shade, light and dark, is at least 15 away, and re-checks the M14 mood tests and the stored scenery hashes (AC-M14-41). The criterion and its test stay as written.*
  - Water fills from the line down to the bed, as AC-M14-20 describes, between the riverbed's first and last points.
  - Every pier, bought or not, and the guide's see-through pier (AC-M8-13), is drawn from its top down to the bed (`box`). Over its part below the line, the water is drawn again at 60% opacity (`water.alpha` 0.6), in the same frame, after the pier. The tag keeps its white fill and ink outline, drawn over the water.
  - The reeds stand on the bed: each reed prop's foot is at the bed's height at its x, within 0.1 m.
  - **Camera guard** `[Browser]`: at 1024 × 768 and 1280 × 800, default camera, both rivers, the bed's deepest point is on screen with at least 12 px below it. No framing changes (AC-M13 and AC-M14 framing tests unchanged).
  - `[Browser]`, loose: on Heavy river with P1 bought, the pixel at P1's centre 0.5 m below the line isn't within 10 per channel of concrete (#cbc5bd), and isn't within 10 per channel of the water pixel 1 m to its side.
  - *Probed 2026-12-16:* the deepest point lands 16 px from the bottom on River crossing's laptop view, the tightest case ("Probes").
- **AC-M16-11** `[Logic]` + `[Browser]` (§3; M12; decision 16; Q1). **Slots are easy to tap, and don't get in the way of building.**
  - **In the build area**, with the Build tool, a press starts a member as anywhere else in the build area: it never buys or sells a pier (revises AC-M6-04's "tap inside its outline"). Test (`[Logic]`, the builder with touch radii): on Heavy river, a press at (6, −2), an empty grid point inside P2's column, starts a member, and P2 isn't bought.
  - **Below the build area**, a slot's tap area is its column from the build area's bottom to the bed, with a half-width of max(0.5 m, 22 px), capped at 0.45 × the distance to the nearest other slot. **Its tag** (`tagBox`) is a tap area too. Where a neighbour's column crosses a tag (Heavy river's staggered tags), the column wins, and `getPierTapAreas()` reports the tag's rectangle cut back to what's left, so no point is in two slots' areas. A tap in a slot's area buys it, or sells it if bought, as today (one undo step, the same messages). (Check in play-test.)
  - **With the Select tool**, a bought pier is selected anywhere in its column, x ± 0.5 m from top to bed, and below the build area in its wider area (AC-M9-24; joints and members still win first).
  - `[Browser]`, 1024 × 768, DPR 2, touch, Heavy river: for each slot, the union of its `getPierTapAreas()` rectangles contains a 44 × 44 px square, and no two slots' rectangles overlap. A tap 20 px left of P3's x, halfway between the build area's bottom and P3's bed, buys P3 (it's also on P2's tag: the column wins). A tap on P2's tag, 30 px left of P2's x, buys P2. A tap halfway between P2 and P3, 3 px below the build area's bottom, buys nothing.
  - *Probed 2026-12-16:* arithmetic in "Probes": columns 44 px wide with 7.6 px gaps; P2 and P5 (1 m of water) need their tag to reach 44 px tall, and get it (column 0 to 36 px below the build area, tag 16 to 52 px, cut back to 70 px wide where P3's column crosses it). Today's rule would buy P2 at (6, −2) (read from `builder.ts`).
- **AC-M16-12** `[Logic]` (§3, §7.1; decisions 2 and 17). **You can buy and sell several piers.**
  - On River crossing, from the reference (P2 bought), buying P1 and then P3 gives `piers` `['P2', 'P1', 'P3']` and adds $3,400 and $2,150; three undos go back to the reference, one step each.
  - There's no limit but the budget, and the budget doesn't stop you: that design costs $11,762 against $8,800, and `hudState().overBudget` is true (`hud-over-budget` shows, as today).
  - Sell's label names the selected pier's own price: with P1 selected, "Sell pier ($3,400)"; with P2, "Sell pier ($2,150)" (AC-M9-24, AC-M13-09).
  - *Revised 2026-12-16 (the user decided, M16b build; probe: `npx vitest run tests/acceptance/m16/several-piers.test.ts` → 4 of 4, passing on M16a's code):* loading the reference is itself an undo step (`Editor.loadDesign` commits), so buying P1 and then P3 is taken back by **two** undos; a third would unload the reference. "Three undos" above counts the load. No code changed for this criterion.
- **AC-M16-13** `[Logic]` (§9; AC-M13-18; decisions 7 and 17). **The compare line says how the piers differ** (check in play-test).
  - On a level with more than one slot, the pier clause before the cost sentence is:
    - different numbers: "The solution uses 2 piers; you use 1." ("no pier", "1 pier", "N piers" on either side, for example "The solution uses 1 pier; you use no pier.");
    - one each, in different slots: "The solution's pier is in shallower water (1.5 m, not 4 m)." or "…in deeper water (4 m, not 1.5 m)."; the same depth: "The solution's pier is in the same depth of water (1.5 m), in another place.";
    - two or more each, not the same set: "The solution's piers are in 1 m and 1 m of water; yours are in 1 m and 2.5 m." (depths in order of x);
    - the same set: no clause.
  - Levels with one slot keep AC-M13-18's two sentences.
  - Tests: Heavy river's reference against a design on P3 only gives "The solution uses 2 piers; you use 1."; River crossing's reference against a design on P1 only gives "The solution's pier is in shallower water (1.5 m, not 4 m)."
  - *Built 2026-12-16 (the user decided, 2026-12-16: "1 pier" in the table, and the test accepts "you use 1." in the one sentence; probe: `npx vitest run tests/acceptance/m16/compare-piers.test.ts` → 7 of 7):* `materialComparison` says "The solution uses 2 piers; you use 1 pier." (`pierSentence` in `src/learning/compare.ts`; `waterText` in `src/core/level.ts` writes the depths: metres to 0.1, a plain decimal). With three or more depths in a list they read "1 m, 2.5 m and 4 m". On a level with several slots but no riverbed (no depths: only fixtures), the counts clause still applies; for equal counts in different slots it says "The solution's pier is in another place." / "The solution's piers are in other places."
- **AC-M16-14** `[Logic]` (§8; decision 7). **Hint 3 shows the reference's piers.**
  - `guideParts(level, 'partial').piers` lists every pier the reference buys, in the level's order, whether or not hint 3's members reach them. The full guide is unchanged.
  - Heavy river: hint 3's piers are `['P2', 'P5']` (today's rule would give only P2: P5 at x = 14 is past the first third). River crossing: `['P2']`.
  - The see-through piers are drawn only while unbought, as today, down to the bed (AC-M16-10).
- **AC-M16-15** `[Manual]`. **You play both rivers** on the laptop and the iPad (landscape), in the single-file build.

*CI time budget (M16b):* about 2.5 minutes of new tests: 5 browser tests (tags, bed and camera, taps, the underwater pixel, one touch check) at about 20 to 30 s each, and fast logic tests for buying, the compare line and hint 3.

## Implementation tests expected
- **Unit:** `pierPrice` and its rounding; the riverbed's interpolation; each schema error; `floorOf` with and without a riverbed; the mirror map of slots and anchors; `choose`'s set order and tie rule; `keepsTo` for the new runs; the compare clause's wording table; `levelNoteText` for one slot, several slots by depth, and several with their own costs.
- **Integration:** loading both rivers (prices, bottoms, water); buying and selling several piers with undo and the HUD; the builder's press at (6, −2); hint 3's piers; the optimiser's `piers` option on a small fixture.
- **Acceptance (logic):** AC-M16-01 to 08, 12 to 14, and the logic halves of 09 to 11.
- **Acceptance (browser):** AC-M16-09 to 11: tags at both viewports, the bed and the camera guard, tap areas by touch, the underwater pixel.
- **E2E:** none new.

## Manual sign-off (AC-M16-15)
- On each river, can you tell why one pier costs more than another, from the tags and the bed, without reading the note?
- Do "Pier $2,150" and "1.5 m of water" read well? Does "of water" make sense, or does it look like the pier's height?
- On Heavy river on the iPad: are the two rows of tags clear, and can you tap the one you mean? Is it obvious that you buy a pier below the build area or on its tag (Q1)?
- Does starting a member on a slot's column ever buy a pier by surprise? It shouldn't.
- Does the faint underwater pier look like it's under water, not like a different object?
- Try no pier, one pier in the shallows, the middle pier, and (on Heavy river) two piers. Does the middle pier feel like the mistake it is, without a card telling you?
- Buy more piers than you can afford: does the cost turn red and stay usable?
- Read the description, both hints, "Why this works" and the level note on both rivers. Load a design you saved before (P1 bought): does it still work?

## Changes to earlier criteria (dated 2026-12-16)
The planning chat adds a dated note in each file once you approve. Each change below, and the test files it touches.
- **AC-M6-04** (buying by a tap inside the outline): with the Build tool, only below the build area or on the tag (AC-M16-11). **AC-M6-23** (the note): several slots get the new note; one-slot levels keep today's. Tests: `m13/building.spec.ts` (the note's text, "+1500") is pinned to the frozen River crossing.
- **AC-M8-10, 11 and 13** (hint 3 and the guide's piers): hint 3 shows every reference pier (AC-M16-14). Tests that rely on River crossing's reference buying P1 load the frozen copy: `m08/clear.spec.ts`, `m08/clear.test.ts`, `m08/guide.spec.ts`, `m08/hints.spec.ts`, `m08/load.spec.ts`, `m08/origin.test.ts`, `m08/reference.test.ts` (including the hard-coded $1,500), `integration/hints-guide.test.ts`, and the `tests/m13-updates` and `tests/m14-updates` copies of these.
- **AC-M9-24** (Select a bought pier): the block reaches the bed; below the build area the wider area applies. `m09/pier-select.spec.ts` (and its `m13-updates` copy) and `m09/compare-materials.spec.ts` load the frozen copy. M9's diagnosis fixtures `long-deck-span` and `shallow-truss` need no change (probed: same failures and cards).
- **AC-M10-11, 12 and 16** (calibration, drift, restricted runs): `--write` uses `choose` on levels with several slots; `calibrate-check` re-runs stored sets. Tests: `m10/calibration.test.ts` (stored values), `m10/robustness.test.ts` (P1 fixture check: frozen copy), `m10/feasibility.test.ts` (its $1,500 budget case on River crossing still fails; check), `unit/validation/basics.test.ts`, `checks.test.ts`, `optimiser.test.ts`. **AC-M10-13** (`validate-levels` output): the rivers' scenery note and the feasibility info line.
- **AC-M11-01** (table rows 5 and 8): terrain "River, three pier slots priced by depth" and "five"; level 8's lesson "A pier, or steel"; wrong attempts as AC-M16-08. **AC-M11-04** (hint 3 shows the key material): level 8's reference has no cable now, so level 8 is exempt; its hint 3 shows the piers instead. **AC-M11-07** (the pier trade-off) is replaced by AC-M16-04's rows. **AC-M11-12** (level 8, steel matters): checked with no pier (`no-pier-no-steel`). **AC-M11-13**: both rivers' fixtures (`tests/fixtures/levels-wrong/river-crossing.json`, `heavy-river.json`) are replaced by `tests/fixtures/m16/wrong/`. **AC-M11-14**: the new run keys; `pier-with` retired. Tests: `m11/calibration.test.ts`, `tests/support/m11.ts`, `unit/validation/restricted.test.ts`.
- *Revised 2026-12-16 (build, the user agreed: option 2a): the browser tests above that load either river play the frozen copies from M16a, not M16b. A test build takes replacement JSON for bundled levels from `window.__bridgeLevelOverrides` (src/levels/index.ts; gone from production builds with the test hook), and `tests/support/m16-frozen-browser.ts` (`useFrozenRivers`, `frozenBundledJson`, `frozenRiverJson`) sets it from `tests/fixtures/m16/before/`. Pinned: `m08/clear`, `guide`, `hints`, `load`, `m09/compare-materials`, `pier-select`, `m13/analysis`, `building`, `layout`, and `m14/effects` (Heavy river's wrong attempt as before M16, `wrongAttemptBefore`). Found by running them (27 failures without it); M16b changes those that test the new behaviour.*
- **AC-M13-08 and 09** (buying attaches joints; "Sell pier ($1,500)"): `m13/editor.test.ts` and `m13/layout.spec.ts` (and its `m14-updates` copy) load the frozen copy. **AC-M13-18** (the compare line): levels with several slots use AC-M16-13's wording; `m13/analysis.spec.ts` loads the frozen copy and keeps today's sentences.
- **AC-M14-06** (ghost tags): the list becomes River crossing P1 "Pier $3,400", P2 and P3 "Pier $2,150"; Heavy river P1 "Pier $3,400", P2 and P5 "Pier $1,900", P3 and P4 "Pier $2,650"; and the second line (AC-M16-09). Test: `m14/structure-build.test.ts`. **AC-M14-19 and 20** (scenery note; floor rows): the rivers' bed is 8.4 m below the road, not 6 m; tests in `m14/scenery-terrain.test.ts` and `scenery-facts.test.ts`. Picture baselines that show either river (`m14/scenery-cache-picture.spec.ts` and the M13 and M14c baselines, AC-M14-28 and 41) are re-recorded. **AC-M14-26** (frame time): its fixture is Heavy river's new reference ($8,503 of $11,450, a win at 9.17 s, so 4.5 s is still mid-span); the bounds are unchanged; `tests/support/hook-m14d.ts`'s comment changes.
- **AC-M15-03 and 04** (verdicts; lesson rows): `m15/lessons.test.ts`'s check that River crossing's row compares `pier-with` and `pier-without` changes to AC-M16-04's rows. Its examples with 5142 and 6809 are only numbers and can stay.
- Other unit tests that read River crossing's or Heavy river's data: `unit/core/design-origin.test.ts`, `unit/core/level-schema-m8.test.ts`, `unit/learning/solution.test.ts` (frozen copy where they rely on P1 being bought).

## Fixtures (`tests/fixtures/m16/`, written 2026-12-16 for the test-writer)
- `probe/river-crossing.json`, `probe/heavy-river.json`: the draft levels in today's format (slots with `cost` and `bottomY` worked out from the riverbed points in "Probes"; no `riverbed` key, so they still load after M16; old texts and reference; final budget and stars; no calibration). For `npm run probe -- --level-file …`. The bundled files use the new format instead (Conventions).
- `designs/`: `<id>-best.json` (the expected references; River crossing on P2), `river-crossing-best-mirror.json` (on P3), `<id>-no-pier.json`, `<id>-deep-pier.json`, `heavy-river-one-pier.json` (P3), `river-crossing-two-piers.json`, and `<id>-old-reference.json` (today's references, as saved designs that buy P1).
- `wrong/<id>.json`: the proposed AC-M11-13 fixtures, explicit designs.
- `before/<id>.json`: today's two level files, verbatim, for pinning earlier tests.
- `probed-runs.json`: every set's probed cost and time, the stored runs and the lesson rows.
