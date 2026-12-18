# M17: Conditions, part 1, Acceptance Criteria

> **Superseded 2026-12-18.** The ladder of loads is dropped: heavier loads become a separate pack after M18, and M17 is re-scoped as Replay (challenges and marks). See [M17-parked.md](M17-parked.md). This file is kept for its probes only; every figure pre-dates the 2026-12-17 physics change and must be re-probed.

**Status:** **PARKED 2026-12-17 (see [M17-parked.md](M17-parked.md) for how to resume).** Was: **Draft, pass 1 revised 2026-12-17** (after your new direction: one ladder of loads). Scope, probes and decisions only: no criteria yet. Next: the design check on the ladder, your answers in one numbered list (`M17-decisions-revised.md`), then pass 2. Nothing here is approved.

**What changed on 2026-12-17.** "How much can it take?" (a stepping score) and the single heavier variant per level are gone. In their place is **one ladder of loads**: car, truck, heavy truck, and the train later. Each rung is pass or fail ("Passed within budget" or "Not yet"), with no stars, and its own budget. A rung the level's ground can't take is greyed out with a short reason. Your passing bridge is tried first. The probes below show that **a convoy of the same vehicle gives the same answer as one vehicle** on every level but one, so the recommendation is to leave the convoy rungs out of levels 1 to 10 (decision 1). Challenges stay a separate slice. The 2026-12-16 probes of scaled loads and the stepping score are in git history (`git show 6e9f2ad:docs/acceptance/M17-conditions.md`); only the challenge probes still apply and are kept below.

**Goal:** the ten levels are worth playing again. Once you pass a level, you can try it with heavier vehicles. Your own bridge goes first: will it carry a truck? If not, redesign it within that rung's budget.
**Builds on:** M5 (deterministic simulation), M6 (saves, level select, the result panel, objectives), M8 (hints, "assisted"), M9 (cards), M10 (optimiser, `calibrate()`, `calibrate-check`), M11 (restricted runs), M12 (44 px touch targets), M14 (the single-file size limit, AC-M14-27), M15 (`npm run lessons`, known designs, the 10% rule), M16 (the redesigned River crossing and Heavy river, pier slots, the template start).
**Out of scope:** the train and the real-bridges pack (the ladder takes the train later with no save change); earthquakes, wind, snow and floods; family profiles (not on `main`: nothing in `src/storage` has changed since M11); changing levels 9 and 10 or showing their designs; redesigning Cable stays (backlog).

## Draft outline (not approved)

### Assumptions
- **Size is the first job.** After M16b the single file has about **131 bytes** left under 370,143. The bundle carries **56,133 bytes** of `calibration` (minified level JSON, measured 2026-12-17), which no game code reads: `grep` finds `calibration` only in `src/validation`, the schema and `src/levels/index.ts`'s type. It must be left out of the single file at build time before any M17 code fits. AC-M11-05 reads `calibration` from the source files in Vitest, so the strip is build-only.
- **The convoy gap stays 3 m** (`CONVOY_GAP` in `src/core/vehicles.ts`, one constant used by both the simulation's `convoy()` and Force Analysis's `combinedVehicle()`). Last crossing's two trucks use it, so changing it would change level 10: at 1.5 m its stored design fails the level's own convoy (probed, verdict only).
- **A rung is a derived level:** the level with `vehicles` replaced by the rung's, `budget` replaced by the rung's, `stars` removed and no hints. The simulation, Force Analysis, the margin and the cards all read `level.vehicles` (`levelVehicles`, `levelVehicle`), so they quote the right load with no new field. No scale field is needed.
- **Pass or fail uses today's objectives.** With `stars` removed, `CostTier` reports "No cost tiers", so a rung passes on `VehicleCrossed` plus `UnderBudget`, as a level does today.

### The ladder (recommended)
- **One global rung table in code**, lightest first. Each rung is an ID and a vehicle list:
  - `car` (car), `truck` (truck), `heavy-truck` (heavy truck); later `train`.
  - Reserved for longer spans later, not used on levels 1 to 10: `car-convoy`, `truck-convoy`, `heavy-convoy` (two of the vehicle, 3 m apart).
- **Per level, a tiny map** in the level JSON: rung ID → its budget (a number) or a greyed reason code. For example `"ladder": { "truck": 5250, "heavy-truck": "wood" }`. A rung that isn't in the map isn't shown.
- **Reason codes** (one plain sentence each, in code): `ground` ("Too heavy for this ground: the soil anchors pull out."), `wood` ("Too heavy for wood alone."), `level` ("Too heavy for this level.", the generic one for levels 9 and 10). (check in play-test)
- **The rule for which rungs a level shows** (decision 2):
  - Shown only if the rung's heaviest vehicle is heavier than the level's heaviest vehicle, **and** the level's cheapest known design (its stored best, which is also its solution) fails a test with the rung's vehicles.
  - **Open**, with a budget, if the optimiser finds a design that passes the margin within 2.5× the level's cheapest cost (decision 4).
  - **Greyed**, with a reason, if no such design is found.
  - Everything else is hidden: rungs lighter than the level's load (a car on a truck level always passes: a car weighs 1,200 kg, less than one truck axle) and rungs the solution already carries (they'd be free ticks).
  - So every open rung changes the answer, and the solution never passes one, which means a rung pass is always your own work (no "assisted" state is needed).
- **A rung's budget** (decision 3): `calibrate()`'s budget for the rung's cheapest found design (cost × the level's difficulty factor, 1.5 down to 1.3, rounded up to $50), and never below the level's own budget. So your passing bridge always fits, and one test answers "can your bridge carry it?".
- **The result:** "Passed within budget" or "Not yet". No stars and no score. The level's own stars are unchanged.
- **The train later:** one more row in the rung table and one more key in a level's map. Saves are keyed by rung ID, so nothing in the save changes.

### Slices and planned criteria (one line each)
IDs 01, 02, 07, 08 and 09 to 15 keep their meaning. **AC-M17-03 to 06 and 16 to 23 are withdrawn** (they were never approved; their IDs aren't reused). New criteria start at 24.

**M17a: rungs, saves and size (logic only).** Build first: everything else needs the size fix, the save and the rung data.
- AC-M17-07 `[Logic]` The single file leaves out every level's `calibration` block at build time; the size check (AC-M14-27) still passes; Vitest still reads it from the source.
- AC-M17-01 `[Logic]` Condition results live under their own key, `bridge-game.conditions`, version 1: `{ version, levels: { [levelId]: { rungs: { [rungId]: { passed, best?, last? } } } } }`. The progress save (`bridge-game.progress`, v1) is never touched. Unknown rung IDs are kept. A newer version is left unread and in place (conditions show as not yet tried, nothing is written). A corrupt value is put aside as `bridge-game.conditions.corrupt`.
- AC-M17-24 `[Logic]` The rung table (`src/core/rungs.ts`: `RUNGS`, `rungLevel(level, rungId)`). The derived level has the rung's vehicles and budget, no stars and no hints; Force Analysis and the cards quote the rung's vehicle (e.g. River crossing's solution with the heavy truck: worst case M29 at 121%, card "A long member buckled").
- AC-M17-25 `[Logic]` The level format gains the optional `ladder` map, with schema errors for an unknown rung ID, an unknown reason code, a budget below the level's budget, or a rung that isn't heavier than the level's load.
- AC-M17-26 `[Logic]` The ladder data for levels 1 to 10 (the table below). For each open rung, its stored design passes the margin with the rung's vehicles within its budget, and the level's solution fails the rung's test. Greyed rungs are checked by `calibrate-check --rungs`, not on every push. For levels 9 and 10 the test checks verdicts only and prints no design, cost or part count.
- AC-M17-27 `[Logic]` Calibration: `npm run optimize-level -- <level> --rung <id> [--write]` (template start, stored seed and steps; on a level with pier slots, `choose` over sets) stores `calibration.rungs[id]` (best cost, design, seed, steps) and writes the budget into `ladder`. Normal CI re-runs each stored rung design with the margin (seconds); `calibrate-check` re-optimises rungs only when asked (`--rungs`).
- AC-M17-28 `[Logic]` `npm run lessons` gains one row per rung: the solution fails it, a design is found, and the cost rise (reported, no threshold).

**M17b: the ladder on screen.**
- AC-M17-02 `[Logic]` The ladder appears only after you pass the level (one star or more, on your own or with help). Levels 9 and 10 follow the same rule, and show nothing of their ladder before that. Rung results never change the level's stars, so unlocking (AC-M11-15) is unchanged.
- AC-M17-29 `[Browser]` The level note of a passed level lists its open rungs ("Truck · budget $5,250 · Not yet") and greyed rungs with their reason; tapping an open rung starts it. (check in play-test)
- AC-M17-30 `[Browser]` Starting a rung opens your best passing design of the level (your last design if you have no best); after that, your last design on that rung. The top bar names the rung and its load ("Heavy truck · 7.2 t"), with "Back to the normal level". (check in play-test)
- AC-M17-31 `[Browser]` After a test on a rung, the result panel says "Passed within budget" or "Not yet", with the card on a failure; a pass is saved. After a pass of the level itself, the result panel offers the lightest open rung you haven't passed ("Try a heavier load: Truck"). (check in play-test)
- AC-M17-32 `[Browser]` The level tile shows one small vehicle icon per open rung, filled when passed (not by colour alone), within 44 × 44 px rules at 1024 × 768 and on the laptop; screenshot test at both sizes. (check in play-test)
- AC-M17-33 `[Logic]` No hints on a rung: the hint button is hidden, with a one-line reason ("No hints on heavier loads. Use Force Analysis."). (check in play-test)
- AC-M17-08 `[Manual]` You play the ladder on the laptop and the iPad.

**M17c: challenges** (unchanged from pass 1, shown in the same "More to try" list as the ladder).
- AC-M17-09 `[Logic]` New objectives: `MaterialRestriction`, `MaxPartCount`, `MaxStressRatio` (Force Analysis's worst case, members only).
- AC-M17-10 `[Logic]` A level's optional `challenges` list, with schema errors; at most 3 per level.
- AC-M17-11 `[Logic]` The challenge table: each is broken by the level's cheapest known design and met by a design within the budget that costs at least 10% more (M15's rule).
- AC-M17-12 `[Logic]` `npm run lessons` gains one row per challenge.
- AC-M17-13 `[Logic]` A challenge is ticked by a pass of the level that meets it, except an assisted pass (M8's meaning); ticks are saved under `bridge-game.conditions` and never lost.
- AC-M17-14 `[Browser]` Challenges in plain words with a tick, on the result panel, the level note and the tile. (check in play-test)
- AC-M17-15 `[Manual]` You try the challenges.

### CI time budget (estimates)
- **M17a:** about **1 minute**, all logic: the six open rungs' stored designs with the margin (about 1 s each, from the probe timings), schema and save tests. Calibration job: **no change** if rungs are re-run, not re-optimised (decision in AC-M17-27).
- **M17b:** about **2.5 minutes**: about 5 browser tests (one with screenshots at two sizes).
- **M17c:** about **2 minutes** (pass 1's estimate).
- No slice pushes an acceptance job near 20 minutes.

## Probes (2026-12-17)
Scratch scripts in the planning chat's scratchpad: `ladder.ts` (each level's stored designs on 11 candidate rungs), `rungcheck.ts` (one design on each rung, with the margin), `opt-variant.ts` and `opt-variant-g.ts` (the optimiser for a rung, budget lifted to 3×, the second with the convoy gap set by `GAP` in a scratch copy of `src/`), `strengthen.ts`. Unless noted: optimiser seed 1, 300 steps, time limit 240 s, template start, 4 runs in parallel on 4 cores. **Levels 9 and 10: verdicts only.**

### 1. Rung definitions: does a convoy differ from one vehicle?
`GAP=3 npx tsx ladder.ts all` on each level's stored best (peak utilisation in the test; "FA" is Force Analysis's worst case):

| # | Level (own load) | car → 2 cars | truck → 2 trucks | heavy → 2 heavy | Mixed |
|---|---|---|---|---|---|
| 1 | First crossing (car) | 36 → 38% | 67 → 74% | both fail (M14 buckling) | truck + car 71% (≈ truck) |
| 2 | Wider gap (car) | 70 → 81% | both fail | both fail | truck + car fails (≈ truck) |
| 3 | Stronger stuff (car) | 74 → 88% | both fail | both fail | truck + car fails |
| 4 | Soft ground (truck) | 19 → 20% | 39 → 41% | both fail (A1 pulls out) | |
| 5 | River crossing (truck) | 42 → 49% | 74 → 92% | both fail | heavy + truck fails (≈ heavy) |
| 6 | Cable stays (truck) | 52 → 63% | **89% → fails** (M5, 103%) | both fail | truck + car 98% |
| 7 | Marsh (truck) | 26 → 30% | 56 → 57% | both fail (A1 pulls out) | |
| 8 | Heavy river (heavy truck) | 26 → 27% | 53 → 56% | 85 → 87% (3 heavy: 87%) | heavy + truck 87% |
| 9 | The canyon | holds | holds | holds (3 heavy too) | holds |
| 10 | Last crossing | holds | holds (its own load) | both fail | |

- **The answer changes on one level only** (Cable stays, truck convoy). Three of a vehicle give the same peak as two (spans are 8 to 20 m, so a third vehicle is never on the bridge with the first).
- **A mixed convoy behaves like its heaviest vehicle** (within 4 points).
- **On a rung's own cheapest design, a convoy still passes the test** (`rungcheck.ts`, gap 3): First crossing heavy design $2,382: heavy 90% → 2 heavy 97%; Wider gap truck design $3,532: 82% → 95%; Stronger stuff truck $5,568: 76% → 93%; Stronger stuff heavy $6,709: 87% → 96%. They fail only the margin, so the optimiser's convoy designs cost 6 to 13% more (First crossing 2 heavy $2,662, Wider gap 2 trucks $4,003, Stronger stuff 2 trucks $6,038 and 2 heavy $7,121), but **the bridge that passed the single vehicle also passes the convoy**: a free tick.
- **A closer gap doesn't fix it.** Bumper to bumper is about **2.25 m** axle to axle (drawn trucks: rear overhang 1.0 m, front 0.75 m, `src/render/vehicle-looks.ts`, so 0.5 m between bodies). At 2.25 m the single designs fail the heavy convoy on First crossing (100%) and Stronger stuff (101%) but still carry the truck convoy (Wider gap 99%, Stronger stuff 97%): 1 to 4 points either side of failing, too fragile for a rung. 1.5 m would draw the trucks overlapping. (Oddity: at 1.5 m and 2.25 m Marsh's two trucks still "win" with a member broken, peak 187% and 184%.)
- **So:** leave the convoys out of levels 1 to 10, and keep their IDs for longer spans later (decision 1). Long spans (the real-bridges pack) are where a convoy carries more than one vehicle's weight at once.

### 2. Each level × rung (three rungs)
Cheapest found design for each rung above the level's own load. Commands: `npx tsx strengthen.ts <id> <vehicle> 1` (swap failing wood for steel) failed everywhere: a road member, a soil anchor or a wood-only level each time, so the template start is the method. `npx tsx opt-variant.ts <id> <vehicle> 1 300 240 ref template`; the rivers and the dear ones at 1,000 steps and 600 s.

| # | Level | Truck | Heavy truck |
|---|---|---|---|
| 1 | First crossing ($1,821, car) | hidden: the solution carries it (67%) | **open:** $2,382 (+31%), 21 parts, road and wood, peak 90%; 1.7 s |
| 2 | Wider gap ($2,782, car) | **open:** $3,532 (+27%), 31 parts, road and wood, 82%; 3.0 s | **greyed (`wood`):** $11,181 (+302%), 176 wood parts, a member broken in the run (peak 103%); 1,000 steps, 19 s |
| 3 | Stronger stuff ($3,790, car) | **open:** $5,568 (+47%), 44 parts, 76%; 5.8 s | **open:** $6,709 (+77%), 44 parts, 87%; 5.7 s. The truck design fails it (104%). |
| 4 | Soft ground ($2,245, truck) | own load | **greyed (`ground`):** no design (template 1.0 s, mesh 4.1 s); the solution's A1 pulls out at t = 1.67 s |
| 5 | River crossing ($6,212, truck, pier P2) | own load | **open:** $9,175 (+48%), 27 parts, piers **P1 + P2**, 87%; 1,000 steps, 134 s. With P2 alone $13,392, P2 + P3 $10,902. At 300 steps with `choose`: $11,540 (300 s) |
| 6 | Cable stays ($6,092, truck) | own load | **open:** $12,084 (+98%), 44 parts, 82%; 1,000 steps, 79 s (300 steps: $15,918). To be recalibrated when Cable stays is redesigned |
| 7 | Marsh ($5,739, truck) | own load | **greyed (`ground`):** no design (template 2.8 s, mesh 16.8 s); A1 pulls out at t = 2.17 s |
| 8 | Heavy river ($8,503, heavy truck) | lighter | own load: **nothing to climb** until the train (two heavy trucks: 87%) |
| 9 | The canyon | lighter | own load: **nothing to climb** until the train |
| 10 | Last crossing | lighter | **greyed (`level`):** no design found (template start, 1,000 steps, 10.5 s). Mesh start to be tried in pass 2. |

- Quoted with the real tool: `npm run probe -- --level-file rc-heavy.json` (River crossing with `vehicles: ["heavy-truck"]`) → "Static worst case: … governs: member M29 at 121% … lose (vehicle_fell) after 3.75 s … first failure: M29 (wood) buckling at 100% … Diagnosis: buckling". `npm run probe -- --level-file l01-heavyrung.json --design best-first-crossing-heavy-truck-1-template.json --margin` → "Cost $2,382 … win (reached_goal) after 5.17 s … Margin: passes, robust".
- **Six open rungs** (levels 1, 2, 3, 3, 5, 6), **four greyed** (2, 4, 7, 10), **two levels with nothing** (8, 9).
- **The optimiser overstates dear rungs:** River crossing fell from $11,540 to $9,175 with a longer search on a fixed pier set; Cable stays from $15,918 to $12,084. Pass 2 re-probes each open rung at 2,000 steps. Rung budgets are targets to ±10% until then.
- **River crossing's heavy truck changes the pier answer** (two piers instead of one). Slots and prices are unchanged.
- Soft ground and Marsh: "we found no design" (template and mesh starts), not "no design can exist". A soil anchor's capacity is on the whole reaction (`Math.hypot(rx, ry) > capacity`, `simulation.ts` line 565), and a heavy truck puts roughly three quarters of its 70.6 kN on one bank's anchors (a hand estimate), so it's at least close to impossible.

### 3. Rung budgets (levels 1 to 8; the rule of decision 3)
`calibrate(cost, difficulty).budget`, never below the level's budget:

| # | Rung | Cheapest found | Level budget | Rung budget |
|---|---|---|---|---|
| 1 | Heavy truck | $2,382 | $2,750 | **$3,600** (×1.5) |
| 2 | Truck | $3,532 | $4,150 | **$5,250** |
| 3 | Truck | $5,568 | $5,550 | **$8,150** |
| 3 | Heavy truck | $6,709 | $5,550 | **$9,800** |
| 5 | Heavy truck | $9,175 | $8,800 | **$12,950** |
| 6 | Heavy truck | $12,084 | $8,500 | **$16,800** |

- Every rung budget is above its level's, so the floor never bites today; it's a rule for later rungs. First crossing's heavy-truck design ($2,382) even fits the level's own budget, so an overbuilt car bridge may already carry it.
- With the ★★ line instead (decision 3 (b)) the budgets would be about 13 to 15% lower (First crossing $3,050, Stronger stuff heavy $8,420, River crossing $11,290).

### 4. Calibration cost in CI
- **Today:** `calibrate-check` (`npm run optimize-level -- --all --check`, `.github/workflows/calibrate.yml`, timeout 90 min) **re-optimises** every level and every restricted run with its stored seed and steps, and fails on a move over 10%. It took 15.6 min on 2026-12-16 (run 49818415941).
- **Re-optimising the six open rungs** (timings above): about 4 minutes (River crossing's 134 s dominates), plus about 30 s to re-confirm the four greyed ones. The calibration job would reach about **20 minutes** per run.
- **The full six-rung ladder** (convoys included): about 15 calibrated level-rungs instead of 6, about **8 to 10 minutes** more (an estimate: convoys took 3 to 15 s on the car levels; the rivers' convoys weren't run, assumed 1 to 2 min each).
- **Proposed:** normal CI re-runs each stored rung design with the margin and its budget (about 1 s each, under 10 s in total); `calibrate-check` leaves rungs alone unless run with `--rungs` (by hand, or a `workflow_dispatch` input). **No new Actions minutes** for a normal PR.

### 5. Saves
- **Data per rung:** `passed` (true once), `best` (your cheapest passing design and its cost, for "Load your passing design") and `last` (so you can carry on). A design is 1.3 to 2.8 KB (the rung designs above). Six open rungs × 2 designs × 3 KB is about 36 KB at most, far under localStorage's 5 MB.
- **The separate key is still the safer choice.** `progress.ts` line 205 returns null for any version other than 1, and `load()` then moves the whole save to `.corrupt` and deletes it. So a version-2 progress save opened by an older copy loses every star. A separate `bridge-game.conditions` key leaves `bridge-game.progress` exactly as it is; an older copy simply ignores the new key.
- **A future profiles wrapper** holds both keys per profile (for example `bridge-game.<profile>.progress` and `.conditions`), or one object with both; neither shape changes.
- **Levels passed before M17** unlock their ladder at once (the progress save already has their stars), and your best design there is what a rung opens.

### 6. Cards and Force Analysis
- With the rung's vehicles in the level, the card and Force Analysis agree (River crossing, heavy truck: card "A long member buckled", Force Analysis 121% at the critical position; pass 1's mismatch, 72% against 100%, only happens when the vehicles go to the simulation alone).
- Names come from the vehicle ("the heavy truck's front wheels were 64% across"). With convoys left out, **no new wording or cause** is needed. If convoys come back later: `combinedVehicle` and `splitLoad` (`src/render/vehicle-looks.ts`) only know "Two trucks"; other convoys would need a name ("Two heavy trucks") and splitting for the drawing.
- No scale field: the rung changes which vehicle crosses, not its mass.

### 7. Size
- **Ladder data:** the rung table about 120 bytes; the per-level maps about 25 to 45 bytes each (about 300 bytes for ten levels); three reason sentences about 150 bytes. **Code** (rung derivation, the save key, the ladder in the level note, the top bar, the tile icons, the result line): an estimate of 4 to 7 KB minified, to be measured by the build.
- **The strip of `calibration` (56,133 B) is a prerequisite**: 131 bytes are left today. Rung designs live in `calibration.rungs` in the level files, so they are stripped too. Rungs have no solution (no hint 4), so nothing else is added to the bundle.

### 8. Challenges (kept from pass 1)
Under M15's 10% rule, these still qualify: Wider gap "Force Analysis: no member above 60%" (+40%); Stronger stuff "No steel" (+22%) and "no member above 70%" (+33%); River crossing "No steel" (+13%) and "At most 25 parts" (+17%); Heavy river "No piers" (+10.06%, right at the line). River crossing "No piers" (+9.6%) is dropped. Still to probe in pass 2: part-count limits on every level; Force Analysis limits on the two rivers; Soft ground and Marsh on members only. Levels 9 and 10: verdicts only.

### 9. What's left for levels with nothing to climb
Levels 8 and 9 have no rung until the train; levels 4, 7 and 10 have only greyed rungs. With the challenges above, **levels 4, 7, 9 and 10 have nothing to try after a pass** in part 1 (decision 8). The soil levels get conditions from earthquakes and wind (part 2); levels 8 and 9 get the train.

## Decisions for you
See `docs/acceptance/M17-decisions-revised.md` (eight numbered choices, recommendation first, and where every earlier decision stands).

## Pass-1 findings for the design check (the ladder UI only)
For the design-reviewer, at 1024 × 768 (iPad landscape) and the laptop:
- **The level tile:** a passed level with open rungs gets a short row of small vehicle icons (truck, heavy truck), outlined when not yet passed and filled with a tick when passed. Greyed rungs are not on the tile. Levels 8 and 9 show no row. Does the row fit the ten tiles without crowding, and is "passed" clear without colour alone? (check in play-test)
- **The level note** (where you start a level): under the stars, "Heavier loads" lists each rung as a 44 px row: icon, name, budget, and "Not yet" or "Passed ✓". A greyed rung shows its reason instead of a budget and can't be started. Levels 9 and 10: nothing until passed; after that, verdicts and generic reasons only.
- **How rungs are named:** by the vehicle and its weight, "Truck (3.6 t)", "Heavy truck (7.2 t)", as the sandbox's vehicle picker does today (`vehicleChoiceLabel`).
- **The entry flow:** pass the level → the result panel offers "Try a heavier load: Truck" (the lightest open rung not yet passed) next to today's buttons → your bridge loads, the top bar reads "Wider gap · Truck (3.6 t) · budget $5,250" with "Back to the normal level" → you press Test (it pulses; no auto-run).
- **How a failing rung plays:** the normal failure (the break, the banner, the card) and "Not yet. Strengthen it within $5,250." Then you edit and test again, as on a level. A pass: "Passed within budget ✓". No stars anywhere on a rung.
- **Hints:** hidden on a rung, with one line saying why.
- **Open question:** should the result panel after a rung pass offer the next rung up ("Try the heavy truck"), or go back to the normal level?
