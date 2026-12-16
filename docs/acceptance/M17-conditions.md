# M17: Conditions, part 1, Acceptance Criteria

**Status:** **Draft, pass 1** (2026-12-16). Scope, probes and decisions only: no criteria yet. Next: the design check, then your answers in one numbered list, then pass 2. Nothing here is approved.
**Goal:** the ten levels are worth playing again. Once you pass a level, it unlocks **conditions**: "How much can it take?", challenges, and (where it matters) a heavier load, each with its own result. Your own passing bridge goes first.
**Builds on:** M5 (deterministic simulation), M6 (saves, level select, the result panel, objectives), M8 (hints, assisted stars), M9 (cards), M10 (optimiser, calibration, `calibrate-check`), M11 (restricted runs), M12 (44 px touch targets), M15 (the lesson check and its thresholds, known designs), M16 (the redesigned River crossing and Heavy river: piers, slots and prices unchanged here).
**Out of scope:** earthquakes, wind, snow and floods (new physics, later milestones); the train and the real-bridges pack; family profiles (another chat: nothing about them is on `main` yet, so the save change here must leave room for them); the playground for younger children; changing levels 9 and 10, or showing their designs; redesigning Cable stays (backlog).

## Draft outline (not approved)

### Assumptions
- **Size:** the single file on this branch (after M16a) is **364,395 bytes**; the limit (AC-M14-27) is **370,143**. That leaves **5,748 bytes**, not the 18 KB the brief says, and M16b will use some of it. See decision 8: the bundle carries **54,417 bytes** of calibration designs (minified level JSON) that the game never reads.
- **M16b is built first.** Nothing here changes pier slots, prices or the riverbed.
- **Family profiles** will wrap the whole progress save later. Conditions hang off each existing level record, so a profile wrapper can hold the whole thing unchanged.

### Proposed slices (in build order, by readiness and risk)
1. **M17a, the frame and "How much can it take?"** Fully probed, needs no calibration, and works on all ten levels. It also carries the save change and the size fix every later slice needs.
2. **M17b, challenges.** Partly probed: the material and pier challenges are probed; part-count and stress challenges need one more probe (a scratch copy of the optimiser with a lower static target and a part cap).
3. **M17c, heavier loads.** The riskiest: today's optimiser can't calibrate a heavier variant on its own (probes below). It needs a "strengthen" start. Only about four levels have a variant that's both possible and worth it.

### Planned criteria (one line each)
**M17a: the frame and "How much can it take?"**
- AC-M17-01 `[Logic]` Progress save version 2: each level record gains `conditions` (personal best, challenge ticks, variant stars and designs); versions 0 and 1 load and migrate; a corrupt save is put aside as today.
- AC-M17-02 `[Logic]` Conditions unlock when the level is passed (one star or more, on your own or with help). Levels 9 and 10 follow the same rule and show nothing of their conditions before that.
- AC-M17-03 `[Logic]` `howMuch(level, design)`: steps of 5% from 1.00× the level's own vehicles, stopping at the first step that doesn't hold, capped at 5.00×. "Held" per decision 3. Deterministic, with each level's reference score fixed in the test.
- AC-M17-04 `[Browser]` After a pass, the result panel offers "How much can it take?". It runs your bridge, plays the load that broke it, and shows the score, e.g. "Held 5.0 t (1.40× the truck)". (check in play-test)
- AC-M17-05 `[Logic]` Your personal best per level is saved; it only goes up. Only your own designs count (not the solution).
- AC-M17-06 `[Browser]` The level select shows your personal best on each passed level, without crowding the tile (44 × 44 px targets, iPad landscape). (check in play-test)
- AC-M17-07 `[Logic]` The single file leaves out every level's `calibration` block (the game never reads it), and the size check still passes.
- AC-M17-08 `[Manual]` You play "How much can it take?" on a few levels, on the laptop and the iPad.

**M17b: challenges**
- AC-M17-09 `[Logic]` New objectives: `MaterialRestriction` (no steel, no cables, no piers), `MaxPartCount`, `MaxStressRatio` (decision 14). They read only what `ObjectiveContext` already has.
- AC-M17-10 `[Logic]` A level's optional `challenges` list in its JSON, with schema errors; at most 3 per level.
- AC-M17-11 `[Logic]` The challenge table: each challenge is broken by the level's cheapest known design, and met by a design within the budget (each number probed).
- AC-M17-12 `[Logic]` `npm run lessons` gains one row per challenge, using the M15 rule of decision 13.
- AC-M17-13 `[Logic]` A challenge is ticked by a pass of the level itself that meets it; a pass with the solution doesn't tick it; ticks are saved and never lost.
- AC-M17-14 `[Browser]` Each challenge is shown in plain words with a tick, on the result panel and the level tile. (check in play-test)
- AC-M17-15 `[Manual]` You try the challenges.

**M17c: heavier loads**
- AC-M17-16 `[Logic]` A level's optional `heavier` variant: vehicle IDs, an optional scale, budget and stars, and its calibration. `levelVehicles` and `levelVehicle` apply the scale, so the test, Force Analysis, the margin and the cards all see the same load.
- AC-M17-17 `[Logic]` The optimiser gains a "strengthen" start for a variant: the base level's best, with each failing member raised to a stronger material until the margin passes. `calibrate-check` re-runs each variant.
- AC-M17-18 `[Logic]` The variants and their numbers (the table below), each one's stored cheapest design failing, and `npm run lessons` reporting the cost rise.
- AC-M17-19 `[Browser]` Starting a heavier load opens your own best passing design first (decision 12); the top bar names the load; the budget and stars are the variant's.
- AC-M17-20 `[Logic]` Cards name the heavier vehicle and give Force Analysis's figure for it (not the normal vehicle's).
- AC-M17-21 `[Logic]` Stars per variant are saved, with own and assisted kept apart as for the level.
- AC-M17-22 `[Browser]` The level tile shows the variant's stars. (check in play-test)
- AC-M17-23 `[Manual]` You play the heavier loads.

### CI time budget (estimates)
- **M17a:** about **2 minutes** of new tests: 3 browser tests (about 1.5 min) and a logic test running `howMuch` on all ten references (about 10 s in total, probed below).
- **M17b:** about **2 minutes**: 2 browser tests, and logic tests that run each witness design with the margin (about 1 to 2 s each).
- **M17c:** about **2 minutes** in the acceptance jobs, **plus about 3 to 5 minutes in the calibration job**: each seeded variant run took 31 to 66 s here. The calibration job took **15.6 minutes** on 2026-12-16 (CI run 49818415941), so it would reach about **19 to 21 minutes**, close to the 20-minute line. This is one reason to keep to one variant per level, on few levels.

## Probes (2026-12-16)
Scripts are in the planning chat's scratchpad (`probe-variants.ts`, `opt-variant.ts`, `strengthen.ts`, `witness.ts`, `stress.ts`, and `optimiser-st.ts`, a copy of the optimiser with the static target read from `ST`). Unless noted: OPTIMISER_VERSION 1, seed 1, 300 steps, time limit 240 s, the budget lifted to 3× so it doesn't cap the search, and calibration by `calibrate()` (AC-M10-11). On every level, the stored reference is the same design as the stored best. **Levels 9 and 10:** numbers and yes/no only.

### 1. Heavier loads on each level's own best design
`npx tsx probe-variants.ts all variants` (a scaled vehicle keeps its axle shares, like `--heavier`). Quoted with the real tool: `npm run probe -- heavy-river --heavier 1.25` → "lose (vehicle_fell) after 4.77 s… first failure: M18 (wood) tension at 100%, 60.01 of 60 kN, t = 4.74 s… Diagnosis: generic"; `npm run probe -- soft-ground --heavier 1.15` → "first failure: A1 (anchor) anchor_pullout at 101%, 32.29 of 32 kN… Diagnosis: anchor-pullout"; `npm run probe -- river-crossing --heavier 1.5` → "M29 (wood) buckling… t = 3.67 s… Diagnosis: buckling"; `npm run probe -- wider-gap --heavier 2` → "M21 (wood) buckling… t = 2.3 s".

| # | Level (vehicle) | ×1.25 | ×1.5 | Next vehicle up | A convoy of the same |
|---|---|---|---|---|---|
| 1 | First crossing (car) | holds, peak 40% | holds, 45% | truck: holds, 67% | holds |
| 2 | Wider gap (car) | holds, 78% | holds, 86% | truck: fails, buckling | holds |
| 3 | Stronger stuff (car) | holds, 81% | holds, 88% | truck: fails, buckling | holds |
| 4 | Soft ground (truck) | fails, A1 pulls out | fails | heavy truck: fails, pull-out | holds |
| 5 | River crossing (truck) | holds, 87% | fails, buckling | heavy truck: fails, buckling | holds, 92% |
| 6 | Cable stays (truck) | fails, bottom chord | fails | heavy truck: fails | fails |
| 7 | Marsh (truck) | fails, A1 pulls out | fails | heavy truck: fails, pull-out | holds |
| 8 | Heavy river (heavy truck) | fails, member pulled apart | fails | none bigger | heavy + truck, two heavy: hold |
| 9 | The canyon | fails | fails | none bigger | both hold |
| 10 | Last crossing (two trucks) | fails | fails | heavy + truck: fails | three trucks: hold |

**A convoy of the same vehicle almost never matters:** the gap between vehicles keeps their loads apart. Heavier single vehicles do.

### 2. What a heavier variant costs
Three ways of finding a passing design for the variant, because the optimiser alone isn't reliable here:
- **Optimiser, as today** (`opt-variant.ts <id> <vehicles> <scale>`, starting from the reference with the stored best as a known design).
- **Strengthen your own bridge** (`strengthen.ts`): swap each failing wood member for steel until the margin passes. This is what a player does first.
- **Optimiser seeded with the strengthened design** (`KNOWN=<file> opt-variant.ts …`).

| # | Variant | Optimiser as today | Strengthened | Seeded optimiser | Proposed |
|---|---|---|---|---|---|
| 1 | truck | holds already | — | — | **none** |
| 1 | heavy truck | $7,310 (+301%), 115 parts, members broken at t = 0 | — | — | |
| 2 | truck | $10,503 (+278%), 167 parts; template start **$3,532 (+27%)**, 31 parts, all wood | no steel allowed | — | **truck**: budget $5,250, ★★ $4,480, ★★★ $3,700 (to be re-probed) |
| 2 | car ×2 | template start $3,532 (+27%) | | | |
| 3 | truck | $6,783 (+79%), 84 parts; template start **$5,568 (+47%)**, 44 parts | stuck: road member M4 in tension | — | **truck**: budget $8,150, ★★ $7,000, ★★★ $5,840 (to be re-probed) |
| 3 | car ×1.75 | template start $5,426 (+43%) | | | |
| 4 | truck ×1.25 | no design (reference and mesh starts); with rock anchors $1,821 | stuck: A1 pulls out | — | **none** (the soil caps it) |
| 5 | truck ×1.5 | $14,294 (+130%), template start the same | $6,792 (+9%), 3 swaps | **$6,792 (+9%)**, P2, 28 parts | **truck ×1.5**: budget $9,600, ★★ $8,370, ★★★ $7,130 |
| 5 | heavy truck | $14,635 (+136%); on P2 + P3 $14,422 | stuck: road member M4 in tension | — | too dear |
| 6 | truck ×1.25 | no design; template start $14,784 (+143%) | stuck: road member M5 | — | **none until redesigned** |
| 7 | truck ×1.25 | no design (mesh too); with rock anchors $5,178 | stuck: A1 pulls out | — | **none** (the soil caps it) |
| 8 | heavy truck ×1.25 | $17,115 (+101%) | $9,044 (+6%), 3 swaps | **$8,665 (+2%)** | too small a change |
| 8 | heavy truck ×1.5 | $19,086 (+124%) | $9,784 (+15%), 7 swaps | **$9,280 (+9%)**, P2 + P5, adds steel and cable | **heavy truck ×1.5**: budget $12,500, ★★ $11,120, ★★★ $9,740 |
| 8 | heavy truck ×2 | $18,522 (+118%) | | | |
| 9 | heavy truck ×1.25 | stopped by the time limit after 4 steps | stuck, +6% | — | **to be probed** |
| 10 | two trucks ×1.25 | no design (mesh start) | stuck at an anchor | — | **none** |
| 10 | heavy truck + truck | with rock anchors: stopped by the time limit at step 0 | stuck at an anchor | — | **none** |

**What this shows:**
- **Today's optimiser badly overstates a variant's cost**, because it only walks from designs that already pass: +101% to +136% on the rivers, where the same optimiser seeded with the strengthened design finds +2% to +9%. M17c needs the strengthen start (AC-M17-17), or the budgets would be absurdly generous.
- **Soft ground, Marsh and Last crossing can't take a heavier load at all:** their soil anchors pull out at 1.15× (Soft ground) and 1.20× (Marsh), whatever you build. With rock anchors the same loads are easy. So their conditions are challenges and "How much can it take?" only.
- **Road members can't be strengthened** (road is one material), so a much heavier vehicle (a heavy truck on River crossing) needs a different layout, and the optimiser can't find a sensible one. Moderate scales (×1.5) work better.
- **First crossing's best design is far stronger than it needs to be** (it holds 4.5× the car), so no existing vehicle short of the heavy truck changes the answer, and that gives a 115-part mesh.
- **Timing:** a seeded variant run took 31 to 66 s; an unseeded one up to 240 s (the time limit).

### 3. "How much can it take?"
`npx tsx probe-variants.ts all howmuch [flips|nudge]` on each level's stored best (which is also its reference). "Held" here means the vehicles reached the far side and nothing broke.

| # | 5% steps from 1.00× (runs, Node time) | Bisection to 0.01 (11 runs) | Monotonic? (scan in 0.05 steps) |
|---|---|---|---|
| 1 | **4.50×** (72 runs, 1.3 s) | 4.50× | one flip, fails at 4.55× |
| 2 | **1.95×** (21, 0.6 s) | 1.96× | one flip, at 2.00× |
| 3 | **1.90×** (20, 1.1 s) | 1.92× | one flip, at 1.95× |
| 4 | **1.10×** (4, 0.1 s) | 1.14× | one flip, at 1.15× |
| 5 | **1.45×** (11, 0.7 s) | 1.49× | one flip, at 1.50× |
| 6 | **1.15×** (5, 0.2 s) | 1.19× | one flip, at 1.20× |
| 7 | **1.15×** (5, 0.3 s) | 1.20× | one flip, at 1.20× |
| 8 | **1.20×** (6, 0.4 s) | 1.20× | one flip, at 1.25× |
| 9 | **1.10×** (4, 0.7 s) | 1.14× | one flip, at 1.15× |
| 10 | **1.10×** (4, 1.2 s) | 1.13× | one flip, at 1.15× |

- **Cheap:** a single run takes 20 ms (level 1) to 400 ms (level 10) in Node. A whole search takes at most 1.3 s on these designs. The worst case at the cap (5.00×, 81 runs) is about 2 s on level 1; a level-10 bridge that held 2× would need 21 runs, about 8 s. To be measured in the browser in pass 2.
- **Stable:** nudging the joints by up to 2% of the grid (the margin's nudge) moves the bisection score by at most 0.08×: Wider gap 1.96× → 1.91×, 1.91×, 2.04×; River crossing 1.49× → 1.44×, 1.43×, 1.49×; Heavy river 1.20× → 1.20×, 1.20×, 1.19×; Cable stays 1.19× → 1.11×, 1.17×, 1.18×. So steps of 5% are about as fine as the score is meaningful.
- **A pass can include broken members.** The optimiser's First crossing heavy-truck design "wins" with M42 and M44 broken at t = 0 s (`npm run probe -- --level-file l01-heavy.json --design l01-ht.json` → "win (reached_goal)… first failure: M42 (wood) compression at 209%… t = 0 s, self-weight"). So "held" must say whether breaks count (decision 3).
- **Soil levels score low for everyone** (1.10× to 1.15×), but a lighter bridge leaves more grip, so the score still rewards a better design there.

### 4. Challenges
What a challenge can read today: `ObjectiveContext` has the design (parts, materials, piers), the cost, the `SimResult` (`peakUtilisation` per member, `maxDeflection` of road joints, `broken`, `failure`, `duration`), `hintsUsed` and `assisted`. Soil anchors aren't in `peakUtilisation`; Force Analysis's worst case (`analyseDesign(…, 'envelope')`) covers members and anchors and is cheap to run.

**Stored and known designs** (`witness.ts <id>`; the M16 fixtures for the rivers):

| # | Cheapest known | Parts | Materials | Test peak | Sag (max) |
|---|---|---|---|---|---|
| 1 | $1,821 | 15 | road, wood | 36% | 2.1 mm |
| 2 | $2,782 | 23 | road, wood | 70% | 7.0 mm |
| 3 | $3,790 | 27 | road, wood, steel (4) | 74% | 9.8 mm |
| 4 | $2,245 | 21 | road, wood | 39% (soil governs) | 1.8 mm |
| 5 | $6,212 | 28 | road, wood, steel (3); P2 | 74% | 6.6 mm |
| 6 | $5,604 (known wood truss) | 51 | road, wood | 91% | 9.7 mm |
| 7 | $5,739 | 33 | road, wood, cable | 56% | 7.5 mm |
| 8 | $8,503 | 39 | road, wood; P2 + P5 | 85% | 4.6 mm |
| 9 | $11,800 | 60 | — | 89% | 11.7 mm |
| 10 | $11,934 | 69 | — | 89% | 20.2 mm |

**Probed challenges** (the cheapest known breaks it; the best design that meets it, its rise, and whether it fits the budget):

| # | Challenge | Best that meets it | Rise | Fits? | Source |
|---|---|---|---|---|---|
| 1 | Force Analysis ≤ 70% | the cheapest already does (36%) | 0% | — | `ST=0.7 stress.ts` |
| 2 | Force Analysis ≤ 60% | $3,897, 40 parts, wood | +40% | yes ($4,150) | `ST=0.6 stress.ts` |
| 3 | No steel | $4,606 (`no-steel` run) | +22% | yes ($5,550) | stored |
| 3 | Force Analysis ≤ 70% | $5,026, 42 parts | +33% | yes | `ST=0.7 stress.ts` |
| 4 | No steel | the cheapest is all wood | 0% | — | stored |
| 4 | Force Analysis ≤ 70% | no design (the soil anchors are at 87%) | — | no | `ST=0.7 stress.ts` |
| 5 | No steel | $7,042 (M16's old reference, all wood, P1); $7,249 (two piers, all wood) | +13% | yes ($8,800) | M16 fixtures |
| 5 | At most 25 parts | $7,249 (two piers, all wood) | +17% | yes | M16 fixture |
| 5 | No piers | $6,809 | +10% (9.6%) | yes | stored `pier-without` |
| 6 | No cables | the cheapest known has none ($5,604) | — | — | known design |
| 6 | (any) | a $5,153 road, wood and cable design exists (`optimize-level -- cable-stays --materials road,wood,cable`, 2,000 steps): the stored best ($6,092) is out of date | | | |
| 7 | No cables | no design within the budget | — | no | `optimize-level -- marsh --materials road,wood,steel` |
| 7 | Force Analysis ≤ 70% | no design | — | no | `ST=0.7 stress.ts` |
| 8 | No steel | the cheapest is all wood | 0% | — | stored |
| 8 | No piers | $9,358 | +10% (10.06%) | yes | M16 fixture |
| 9 | No cables | no design (stored) | — | no | stored |
| 9 | No steel | no design found (stopped by the time limit: inconclusive) | — | ? | `--materials road,wood,cable` |
| 10 | No cables | no design (stored) | — | no | stored |
| 10 | No steel | no design within the budget | — | no | `--materials road,wood,cable` |

**Still to be probed (pass 2):** part-count limits on every level (needs a scratch optimiser with a part cap); Force Analysis limits on River crossing and Heavy river (the `piers` path always tries the stored best, so the scratch run returned it unchanged); the canyon's no-steel run without a time limit; part count and stress on levels 9 and 10 (numbers only).
**Not proposed:** `PeakDeflection` (sag is 2 to 20 mm everywhere: you can't see it, and nothing in the game shows it); `NoHints` (it doesn't change how you build, and M8 already marks a pass with help).
**So far, challenges change the answer on levels 2, 3, 5 and 8 only.** Two or three per level needs the part-count probes; levels 1, 4, 6, 7, 9 and 10 may end with none or one.

### 5. Cards (M9) under a heavier load
`npx tsx cards.ts river-crossing heavy-truck` (the variant set in the level's `vehicles`):
- With the variant in the level: "Wood member M29 failed in buckling at 100%… when the heavy truck's front wheels were 64% across. Force Analysis, with the heavy truck in the same place, shows **100%**."
- With the variant passed to the simulation only: the same sentence, but "Force Analysis… shows **72%**. The test can go higher, because the bridge moves and bounces…", which is wrong. `analyseDesign` and the card's position use `levelVehicle(level)`. So a variant must be applied to the level object (AC-M17-16), not only to the simulation.
- Names come from the vehicle: a scaled vehicle would still be called "the heavy truck". It needs a name (decision 11).
- No new cause is needed: buckling, `bottom-chord-tension`, `anchor-pullout`, `deck-overload` and the generic tension card cover every heavier failure probed. For "How much can it take?", the card of the breaking run explains the break.

### 6. Size
- Condition data for one level (a variant with budget and stars, three challenges) is about **255 bytes** of JSON, so about 2.5 KB for ten levels. The code (objectives, the search, the panels, the save) is the bigger part, likely 6 to 10 KB minified (an estimate, to be measured by the build).
- The bundle carries **54,417 bytes** of calibration designs (`calibration.design` and each `calibration.restricted[*].design`, minified). No game code reads `calibration`: `grep` finds it only in `src/validation` (used by the tools) and the schema check. Leaving it out of the single file frees about 50 KB, which covers part 1 and the real-bridges pack. Variant calibrations can then live in the level files, like today's.
- The save grows by about **160 bytes** per level for ticks, stars and a personal best, plus any saved designs (2 to 5 KB each). Even with a best and a last design per variant, the save stays far under localStorage's limit.

### 7. Pier placement (M16)
On the variants proposed for the rivers, the seeded designs keep the base level's piers (River crossing ×1.5: P2; Heavy river ×1.5: P2 + P5). Slots, prices and the riverbed are unchanged; each variant has its own budget and stars. A heavy truck on River crossing would need a new layout because the road members fail, and the optimiser found nothing under $14,422, even on two piers: not proposed.

## Decisions for you (numbered; recommendation first)
1. **How conditions appear and unlock.** (a) They unlock when you pass the level (any stars, on your own or with help). After a pass, the result panel offers "How much can it take?" and, where the level has one, "Try a heavier load". A passed level's tile gets one extra line: the heavier load's stars, the challenge ticks and your personal best. (b) A separate conditions screen per level. (c) Unlock only with ★★★. Recommended: (a). (check in play-test)
2. **How many heavier variants.** (a) One per level, only where it changes the answer and is possible: **Wider gap (truck), Stronger stuff (truck), River crossing (truck ×1.5), Heavy river (heavy truck ×1.5)**, and The canyon if pass 2's probe finds one. None on First crossing, Soft ground, Marsh, Last crossing (the soil, or no vehicle changes the answer) or Cable stays (until it's redesigned). (b) Two per level: the probes don't support it, and calibration time doubles. Recommended: (a).
3. **How "How much can it take?" scores.** (a) "Held" = every vehicle reached the far side **and nothing broke**; steps of 5% from 1.00× up to the first that doesn't hold; capped at 5.00×; shown in tonnes with the multiple, "Held 5.0 t (1.40× the truck)". The search runs instantly, then you watch the load that broke it. (b) The same, but breaks allowed (as for a pass). (c) Bisection to 1% (finer, fewer runs, but assumes the result only goes one way). Recommended: (a). (check in play-test)
4. **Where it lives.** (a) A result-panel button after a pass, and the personal best on the level tile; the playground reuses it later. (b) Also a button in Build mode. Recommended: (a).
5. **Which challenges, and how they're shown.** (a) Only challenges that change the answer and fit the budget, at most 3 per level, ticked on the result panel and the level tile, in plain words ("No steel", "At most 25 parts", "Force Analysis: no member above 70%"). Levels with none simply show none. (b) The same three challenges on every level, even where they change nothing. Recommended: (a); the list is fixed in pass 2 after the part-count probes.
6. **Do condition stars and ticks count towards anything?** (a) Not in part 1: they show as totals on the level select; the real-bridges pack unlocks by normal stars, so nobody is forced into conditions. (b) The pack unlocks after N condition stars. Recommended: (a).
7. **Hints in conditions.** (a) Challenges are played on the level itself, so its hints work as usual, but a pass with the solution doesn't tick a challenge. A heavier load has no hints (hint 4 would need a solution per variant), only the cards and Force Analysis. (b) Hints 1 to 3 of the level in a heavier load too. Recommended: (a).
8. **Where variant calibration lives, and the size.** (a) Leave every `calibration` block out of the single file at build time (frees about 50 KB); keep each variant's calibration in its level file, next to the variant. (b) Keep calibration in the bundle and put variant calibrations in separate files outside it (`tests/fixtures/conditions/`); only 5.7 KB is left, so this barely fits M17a. (c) Raise the size limit again. Recommended: (a).
9. **The ID and the slices.** (a) M17, in three slices: M17a (the frame, the save and "How much can it take?"), M17b (challenges), M17c (heavier loads, with the optimiser's strengthen start). (b) Heavier loads first, as the brief lists them. Recommended: (a), because M17a is fully probed and M17c is the riskiest.
10. **When does a heavier load "matter"?** (a) When the level's cheapest known design fails under it, as the brief says; the cost rise is reported, not required (River crossing and Heavy river rise 9%). (b) It must also cost at least 10% more (the M15 line), which leaves only Wider gap and Stronger stuff. Recommended: (a).
11. **Names for a scaled vehicle.** (a) "Loaded truck (5.4 t)" and "Loaded heavy truck (10.8 t)", in the top bar, the cards and the result. (b) "Truck ×1.5". Recommended: (a). (check in play-test)
12. **Which design opens in a condition.** (a) The first time: your best passing design of the level (your last, if you have no best). After that: your last design in that condition. The level's own saved designs are never changed by a condition. (b) Always your best design of the level. Recommended: (a).
13. **When does a challenge count?** (a) The cheapest known design breaks it, and a design that meets it fits the level's budget; the cost rise is reported, and 10% or more is preferred. (b) It must cost at least 10% more (fewer challenges qualify: River crossing's "No piers" at 9.6% would drop). Recommended: (a).
14. **How the stress challenge is measured.** (a) Force Analysis's worst case, members only, so you can check it before you test ("no member above 70% in Force Analysis"). (b) The test's peak (it includes bounce, so you only learn after the test). Recommended: (a).
15. **The save.** (a) Version 2, with `conditions` inside each level record and a migration from versions 0 and 1. An older copy of the game that opens a version-2 save puts it aside (as `bridge-game.progress.corrupt`, today's rule) rather than reading it. A later profiles wrapper holds the whole record unchanged. (b) Stay on version 1 with an extra optional field: an older copy would quietly drop your condition results the next time it saves. Recommended: (a); tell the family to use the newest file.
16. **Personal bests with help.** (a) Only your own designs set a personal best (as for best designs today). (b) Any passing design. Recommended: (a).

## Pass-1 findings for the design check
Only the choices about what you see or do (for the design-reviewer):
- **Entry points:** two buttons on the result panel after a pass ("How much can it take?", "Try a heavier load"), next to today's buttons. Will a panel with up to four buttons still fit at 1024 × 768 with 44 px targets?
- **The level tile:** one extra line for a passed level (variant stars, up to 3 ticks, a personal best such as "5.0 t"). Does it fit ten tiles on the iPad in landscape without scrolling or tiny text? Are ticks and stars told apart without colour alone?
- **"How much can it take?" flow:** an instant search, then the replay of the breaking load, then "Held 5.0 t (1.40× the truck). It broke at 5.2 t." Should the steps be shown as a quick counter first (1.00× ✓, 1.05× ✓ … 1.45× ✗)? Is a 1 to 8 s wait on level 10 acceptable with a progress line?
- **The score's words:** tonnes plus the multiple, against "1.4 trucks". On a two-truck level: "each truck 4.0 t (1.10×)".
- **Inside a heavier load:** the top bar names it ("Heavy river: loaded heavy truck, 10.8 t"); its own budget and stars; no hint button. Is it clear you're not on the normal level, and how do you get back?
- **Challenge wording** in plain words, and where you read the rule before you build (the level intro, or a line under the stars).
- **Your bridge first:** in a heavier load, your best passing design is loaded and the first test is yours to run. Should the game suggest "Test it" straight away?
- **Levels 9 and 10:** nothing of their conditions is visible until passed (not even greyed out).
