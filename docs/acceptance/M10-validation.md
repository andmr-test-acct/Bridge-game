# M10: Level Validation Pipeline, Acceptance Criteria

**Status:** **Done**, signed off on 2026-11-29. All 21 criteria pass, and the manual checks are done (the CI run after the merge, and the calibration workflow started by hand, both green). (Approved 2026-11-25, decisions recorded.) Revised on 2026-11-25 after M5 to M9 (M8 and M9 as approved), then for your decisions. AC-M10-01 to 15 keep their IDs (each marked *Revised 2026-11-25*); AC-M10-16 to 21 are new.
**Goal:** automatically prove that every level can be solved within its budget, with a margin, and set each level's budget and star thresholds from the cheapest design that has been checked to work (§1, §12).
**Builds on:**
- M4 and M5: the static solver (`solveTruss`, `envelope`, and `analyseDesign` with its worst case including soil anchors, AC-M5-28), and the simulation (`createSimulation`, `runUntilDone`, `SimResult`).
- M6: level JSON v2 and `validateLevel` / `loadLevel` (`reference`, `budget`, `stars`, `road`, `goal`, `pierSlots`, `objectives`).
- M8: `hints` with the first-third rule, the reference rules (AC-M8-10, AC-M8-12), and their exact messages.
- M9: `why` (AC-M9-20).

**Out of scope:**
- The level editor's "Verify level" button and the procedural generator (§12, Future).
- Re-setting the starter levels' budgets and stars, which happens in M11 (decision 2).
- M10 has no player-facing UI, so the touch rules don't apply.

**What testing the current starter levels showed (2026-11-25).** I ran each reference with the robustness margin, on today's code:
- **First crossing:** passes everything. Reference $1,821, peak utilisation 36%.
- **Soft ground:** **fails the margin.** With the truck 10% heavier, soil anchor A1 pulls out (its static worst case is 94% of 39 kN).
  - At 40 kN it passes. The wood-to-steel version still fails, and AC-M5-28's static check stays above 100% (101.5%).
  - At 41 kN the static check drops to 99%, so AC-M5-28's check would fail. At 42 kN the steel version passes, so the lesson is lost.
  - That leaves a window of about 40 to 40.6 kN (decision 1).
- **River crossing:** passes everything. Reference $5,142, peak 67%.
- **Run times:** each simulation run takes 20 to 80 ms, so the margin checks (7 runs) take under 0.5 s per level.

**Decisions (2026-11-25):**
1. **Soft ground's anchors go from 39 kN to 40 kN.**
   - Its description and hint 2 change from "39 kN" to "40 kN".
   - The level file, `src/levels/l02.json`, is changed by the M10 build, not here, because the M8 and M9 build branches already carry hints in it (AC-M10-17).
   - The window that works is narrow (about 40 to 40.6 kN), so M11's balancing may revisit Soft ground.
2. **M10 doesn't re-set the starter levels' budgets or stars.** It only reports what calibration would set, and M11 re-sets all ten levels together (AC-M10-20).
3. **`--write` stores the optimiser's best design separately**, in `calibration`, and keeps the hand-built `reference`. The reference is hint 4, the "Why this works" text describes it, and `hints.partial` names its member IDs.
4. **The strength heuristic is a warning, not an error**, because a passing reference is the real proof.
5. **The drift check:**
   - the quick check runs on every push;
   - the full check, which re-runs the optimiser, runs on pull requests that touch physics, materials, vehicles, levels or validation code, and on demand: `workflow_dispatch`, or the local script `npm run calibrate-check`;
   - there's **no nightly run**. With limited GitHub access, a nightly failure would go unseen (revised from the draft).
6. **The optimiser stops after a fixed number of steps**, so a seed always gives the same result. The time limit is only a safety stop.
7. **`difficulty` is a whole number from 1 to 10, added in M10.**
8. **Nudges are up to 2% of the grid** (2 cm on a 1 m grid).

## Conventions
These details aren't fixed by the criteria themselves. The full interfaces will be in the headers of the test files in `tests/acceptance/m10/`.

- **Modules** (`src/validation/`, DOM-free; the lint rule from AC-M2-11 already covers this folder):
  - `feasibility.ts`: `checkFeasibility(level): FeasibilityReport`. It runs with and without each pier.
  - `robustness.ts`: `checkReference(level, design, { seeds = [1, 2, 3, 4, 5] }): RobustnessReport`.
  - `random.ts`: `mulberry32(seed)`, the only randomness. It's seeded and never reads the clock.
  - `optimiser.ts`: `optimiseLevel(level, opts): OptimiserResult`.
  - `calibrate.ts`: `calibrate(bestCost, difficulty): { budget; stars: { two; three } }`.
  - `validate.ts`: `validateLevelFully(raw, opts): LevelReport`. `report.ts` formats reports.
- **Command-line tools** (`tools/`, run with `tsx`, Node only):
  - `npm run validate-levels -- [--dir <folder>] [--level <id>] [--json]`;
  - `npm run optimize-level -- <level-id | --all> [--seed <n>] [--steps <n>] [--start reference|mesh] [--materials <id,…>] [--pier with|without|free] [--rock-anchors] [--time-limit <s>] [--write] [--check]`.
  - By default both use the bundled levels (`BUNDLED_LEVEL_JSON` in `src/levels/index.ts`, in play order). With `--dir`, they use every `*.json` file in that folder, in file-name order.
- **Running a design:** "run" means `createSimulation(level, design, { vehicles }).runUntilDone()`, with the level's own vehicles (`levelVehicles`). The sandbox's vehicle choice is never used.
  - **"Passes"** means `outcome === 'win'` and the design's cost (members plus bought piers) is at or under `budget`.
  - **"Survives"** (in the margin trials) means `outcome === 'win'` only, because a nudged or heavier run changes nothing about cost.
- **The best known cost** of a level is the lowest cost among its verified designs: the `reference`, and `calibration.design` if there is one. Both must pass AC-M10-06 and 07.
- **Level JSON additions** (`LEVEL_SCHEMA_VERSION` stays 2, because both are optional):
  - `difficulty?: number`, a whole number from 1 (easiest) to 10;
  - `calibration?: { bestCost: number; design: Design; seed: number; steps: number; optimiser: number }`. `optimiser` is `OPTIMISER_VERSION`, increased whenever the algorithm changes.
  - Both are checked by `validateLevel` (AC-M10-19).
- **Reason codes** in reports:
  - feasibility: `reach`, `supports`, `cost-lower-bound`, `strength-heuristic`;
  - the reference: `reference-missing`, `reference-fails`, `not-robust`;
  - the numbers: `budget-margin`, `three-star-unreachable`, `calibration-invalid`, `calibration-drift`;
  - the content: `schema`, `hints`, `why`.
- **Money in messages** is written as "$1,821".

## Feasibility checks (step 1)
- **AC-M10-01** `[Logic]` (§12). *Revised 2026-11-25 (an exact definition).* **Reach.**
  - A graph is built:
    - its nodes are the grid points (at `gridSpacing`) inside `buildArea`, plus the anchors, plus bought piers in the "with pier" variant;
    - two nodes are linked when they're at most the road's maximum length apart (2 m, from `materials.ts`).
  - The check passes when `road.start` and `road.end` are connected.
  - The fixture `imp-reach` (a build area that stops more than 2 m short of the far bank) is rejected with the reason `reach`. The message names the gap: "reach: no chain of road pieces (2 m each at most) can get from x = 0 m to x = 12 m; the build area stops at x = 9 m".
- **AC-M10-02** `[Logic]` (§12). *Revised 2026-11-25.* **Supports.**
  - Each pin gives 2 reaction components (x and y), and each roller gives 1 (y), at its position.
  - The check passes when these components can resist any rigid-body movement: the 3 × n matrix of (fx, fy, moment about the origin) has rank 3.
  - The fixture `imp-supports` (a single roller) is rejected with the reason `supports`, as is a fixture with two rollers and no pin. Two pins, or a pin and a roller, pass.
- **AC-M10-03** `[Logic]` (§12). *Revised 2026-11-25 (the bound in exact terms).* **Cost lower bound.**
  - The cheapest possible road is the straight line from `road.start` to `road.end`, at road's cost per metre. The "with pier" variant adds the pier's cost.
  - The fixture `imp-budget` (budget $700 for an 8 m gap) is rejected with the reason `cost-lower-bound` and the message: "cost-lower-bound: the road alone costs at least $800 (8 m at $100/m), more than the budget of $700."
- **AC-M10-04** `[Logic]` (§12). *Revised 2026-11-25 (an exact mesh; decision 4). Revised 2026-11-29 (from the M10 build).* **Strength heuristic.**
  - **The mesh:** every grid point of the build area is linked to its 8 neighbours (orthogonal and diagonal), in the strongest non-road material the level allows: the one with the highest `min(tensionCapacity, compressionCapacity)`, so steel where it's allowed. Each anchor is linked to the grid points within one grid step. Road members run between consecutive grid points along the line from `road.start` to `road.end`.
  - **The check:** `analyseDesign(level, mesh, { loadCase: 'envelope', selfWeight: false })`, with the heaviest of the level's vehicles. It's flagged `strength-heuristic` when the mesh is unstable, or when its worst case is over 100% (any member or soil anchor, AC-M5-28).
  - **The mesh's own weight is left out; the check asks whether any bridge could carry the vehicle.** *Revised 2026-11-29 (from the M10 build).* With its weight counted, the full steel mesh on Soft ground puts 378% on soil anchor A1 (338 members, almost all of it their own weight), though a light bridge holds fine. `analyseDesign` gains an optional `selfWeight` (default `true`); only this check turns it off.
  - **Severity:** it's a **warning**, which doesn't fail the level, because a passing reference (AC-M10-06) is the real proof.
  - The fixture `imp-strength` (a 7.2 t vehicle on soil anchors of 5 kN) is flagged. Each starter level isn't.
  - *Revised 2026-11-29 (M11):* the test covers the three starter levels, not every bundled level. M11 decision 7 allows a warning on a new level, and Marsh has one (its soil anchor A1 can be at 101% under the truck).
  - It takes under 5 s per level.
- **AC-M10-05** `[Logic]` (§12). *Revised 2026-11-25.* **With and without the pier.**
  - On a level with pier slots, the reach, supports and cost checks run twice: without any pier, and with every pier bought. Each result is reported on its own line.
  - The level fails a check only if it fails in **both** variants.
  - River crossing passes both.
  - *Test revised 2026-11-29 (M11):* the same case also removes `calibration`, because River crossing now stores a calibrated design that uses the pier and its anchors.
  - *Test revised 2026-11-29 (from the M10 build):* the "one roller" case also removes `hints` and `why` along with the `reference`, because they need one (AC-M8-10, AC-M9-20), as `robustness.test.ts` does.

## The reference and its margin (step 2)
- **AC-M10-06** `[Logic]` (§12). *Revised 2026-11-25.* **The reference passes.**
  - Every level must have a `reference`. A level without one is rejected with `reference-missing`.
  - The reference passes (Conventions), with the piers it buys, using the level's own vehicles. A reference that doesn't is rejected with `reference-fails`, and the message gives the outcome, reason and banner text. For example: "reference-fails: the truck fell into the gap (Soil anchor A1 pulled out at 104% of its capacity when the truck was at 48% of the span.)"
  - *Revised 2026-11-29 (from the M10 build):* the banner goes in brackets only when it says more than the sentence before it. When it only repeats it, there's no bracket: "reference-fails: the car was left hanging off the edge". The same goes for the `not-robust` messages (AC-M10-07, 08). A `calibration-drift` message (AC-M10-12) always gives the run's banner text.
- **AC-M10-07** `[Logic]` (§12). *Revised 2026-11-25 (exact trials; decision 8).* **The robustness margin.** The reference must also survive all of these:
  - **Heavier:** every vehicle's `mass` multiplied by 1.1, with the axle shares unchanged, passed in as `SimOptions.vehicles`.
  - **Nudged:** 5 trials, with seeds 1 to 5. In trial k, `mulberry32(k)` gives each free joint (not anchors or piers), in the design's joint order, an x offset and then a y offset, each uniform in [−0.02 × gridSpacing, +0.02 × gridSpacing].
    - Nudged designs are checked by the simulation only. Editor rules such as maximum length aren't re-applied, because a nudge can make a 2 m member slightly longer.
  - The same checks apply to `calibration.design`, if there is one.
- **AC-M10-08** `[Logic]` (§12). *Revised 2026-11-25.* **A fragile reference is rejected.**
  - The fixture `fragile` passes normally but not with the heavier vehicle. It's rejected with `not-robust`, and the message names the trial that failed: "not-robust: with every vehicle 10% heavier, the truck fell into the gap (…banner…)". A nudged failure names its seed: "in nudged trial 3 (seed 3)".
  - All trials run, and all failures are listed.
- **AC-M10-17** `[Logic]` (§7.3, §12). *New (decision 1).* **The starter levels pass step 2.**
  - First crossing, Soft ground and River crossing each pass AC-M10-06 and AC-M10-07.
  - **The M10 build changes Soft ground** (decision 1). In `src/levels/l02.json`:
    - both anchors' `capacity` goes from 39 to 40;
    - `description` and hint 2 (`hints.text[1]`, AC-M8-11) say "40 kN" instead of "39 kN";
    - if the file already has M9's `why`, that says "40 kN" too (AC-M9-20);
    - nothing else in the level changes: not its `budget`, `stars` or `reference`. *Revised 2026-11-29 (M11):* M11's calibration re-sets its `budget` and `stars`, so the test compares the `reference` only.
  - A test checks that the file holds 40 kN, and that neither the description, the hints nor `why` mention "39 kN".
  - **These must then hold at 40 kN** (all held when tried on 2026-11-25), and this criterion's tests check them:
    - Soft ground's reference passes AC-M10-06 and AC-M10-07;
    - AC-M5-28's check: the wood-to-steel version's static worst case is soil anchor A1 at over 100%;
    - that version's test still ends with A1 pulling out;
    - M9's `soil-heavy` and `convoy-pullout` fixtures still pull out A1.
  - *Revised 2026-12-16 (M15, Soft ground redesigned):* Soft ground is now 32 kN, with four soil anchors (AC-M15-05). The test checks 32 kN on every anchor and no "39 kN" or "40 kN" in its words. The old reference must be kept inside the new one (same IDs and positions), not be equal to it. The wood-to-steel check uses the old two-anchor reference. The M9 fixtures `soil-heavy` and `convoy-pullout` keep Soft ground's old anchors (A1 and A2 at 40 kN) and old reference, and must still pull out A1.
  - *Revised 2026-12-22 (M19b First steps, approved by the user; [M19-usability.md](M19-usability.md)):* Soft ground's "32 kN" is in its description, its hint 1 "Why?" and "Why this works", no longer in hint 2 (AC-M19-10).

## Optimiser and calibration (step 3)
- **AC-M10-09** `[Logic]` (§12). *Revised 2026-11-25 (the algorithm).* **The optimiser finds a cheaper design it has checked.**
  - `optimiseLevel` starts from the reference (`--start reference`, the default) or from the AC-M10-04 mesh (`--start mesh`). Then it repeats:
    1. **Fully stressed pass:** using the worst case (`analyseDesign`, envelope):
       - remove members below 5% utilisation, one at a time, lowest first, but never a road member on the path from `road.start` to `road.end`;
       - downgrade each member to the cheapest allowed material that keeps it at or under 90% (static target);
       - if a removal leaves the design unstable, put that member back.
    2. **Annealing:** a fixed number of steps (`--steps`, default 2,000), each a seeded move:
       - move a free joint that isn't on the road by one grid step, staying in the build area and within the maximum lengths;
       - or change a member's material;
       - or (*added 2026-11-29, from the M10 build*) **remove a member** that isn't a road member on the path from `road.start` to `road.end`, together with any joint left with fewer than two members. This lets the search simplify a design, which the fully stressed pass only does for members under 5% utilisation. Adding members isn't a move (left for after the MVP).

       A move is accepted by the usual temperature rule, using `mulberry32(seed)`.

       *Revised 2026-11-29 (from the M10 build)*, two additions to the search, both still seeded and fixed by the seed and the steps:
       - **Restarts.** Every 20 steps the walk goes back to a starting point, alternately to the best checked design so far (to keep trying where the gains are) and to the start (to try the moves that a design which already gave up a member no longer allows). With restarts from the best design only, one seed settled on a design that needed M16 and never found the cheaper one.
       - **Removal weighted by cost.** The remove-a-member move picks the member to try with a probability proportional to its cost (its length times its material's cost per metre), because removing a dear member saves the most.
    3. **Checking:** any candidate cheaper than the current best that passes the static check (no member or anchor over 90%) is run with the full margin (AC-M10-06, 07). Only designs that pass become the best.
  - **On the fixtures:**
    - `fx-easy` (a reference with obviously redundant members) gives a checked design at least 10% cheaper than its reference;
    - `fx-medium` gives one at or under its reference's cost;
    - *added 2026-11-29:* `fx-removable` (a reference with a member that carries real load, above 5% utilisation, but that the design passes without) gives a checked design without that member, cheaper than its reference: only the remove-a-member move can find it;
    - each with `--steps 300`, in under 60 s on CI.
  - The best design always passes AC-M10-06 and 07, follows AC-M8-12's rules, and is under the budget.
- **AC-M10-10** `[Logic]` (§12, §14.2). *Revised 2026-11-25 (decision 6).* **It's reproducible.**
  - The same level, `--seed` and `--steps` give byte-identical results: the best design's JSON and its cost.
  - Different seeds may differ.
  - The default seed is 1.
  - `--time-limit` (default 300 s per level) is only a safety stop. If it's hit, the tool prints "Stopped by the time limit after N of M steps: this result can't be reproduced. Re-run with --steps N to reproduce it." It doesn't `--write` unless `--steps` is lowered to fit.
- **AC-M10-11** `[Logic]` (§12). *Revised 2026-11-25 (exact formula and rounding).* **Calibration.**
  - With best cost `c` (the cheapest checked design) and the level's `difficulty` `d`:
    - **budget** = c × f, rounded up to $50, where f = 1.5 − 0.2 × (d − 1) / 9. That's 1.5 at difficulty 1, and 1.3 at difficulty 10;
    - **★★★** = c × 1.05, rounded down to $10, but never below c;
    - **★★** = halfway between ★★★ and the budget, rounded to $10.
  - Without a `difficulty`, calibrating fails with "difficulty: needed to calibrate the budget (1 easiest to 10 hardest)".
  - **`--write`** sets `budget`, `stars` and `calibration` (`bestCost`, `design`, `seed`, `steps`, `optimiser`) in the level's JSON file. It changes nothing else: `reference`, `hints`, `why` and the layout of the rest of the file stay byte-for-byte the same (decision 3).
  - **Without `--write`**, the tool prints what it would set: "Would set: budget $2,500 → $2,750; ★★ $2,100 → $2,330; ★★★ $1,900 → $1,910." and writes nothing.
  - *Revised 2026-12-16 (M16 pier placement): `--write` calibrates levels with two or more pier slots with `pier: 'choose'` (AC-M16-03); `calibration.design.piers` records the set.*
- **AC-M10-12** `[Logic]` (§12). *Revised 2026-11-25 (two levels of drift check; decision 5).* **Drift.**
  - **The quick check, in `validate-levels` on every push:**
    - the stored `calibration.design` must still pass with the margin;
    - its cost, recomputed with today's materials, must be within 10% of `calibration.bestCost`. If it isn't: "Level 2 (soft-ground): the stored best design now costs $2,050, 13% more than its recorded $1,821. Recalibrate with `npm run optimize-level -- soft-ground --write`".
    - A stored design that no longer passes is `calibration-drift`, with the run's banner text.
    - A `calibration` stored by an older `OPTIMISER_VERSION` is only a warning.
  - **The full check, `optimize-level --all --check`:**
    - it re-runs the optimiser with each level's stored `seed` and `steps`;
    - it fails when a new best cost differs by more than 10% from `calibration.bestCost`: "Level 2 (soft-ground): best cost changed −12% ($1,821 → $1,602). Recalibrate with `npm run optimize-level -- soft-ground --write`".
    - It runs on pull requests that touch `src/core/materials.ts`, `src/core/vehicles.ts`, `src/physics/**`, `src/levels/**` or `src/validation/**`, and on demand: `workflow_dispatch`, or locally with `npm run calibrate-check`, which runs `optimize-level -- --all --check` (AC-M10-15). *Revised 2026-11-25 (decision 5): there's no nightly run.*
  - *Revised 2026-12-16 (M16 pier placement): `calibrate-check` re-runs only the stored pier sets (AC-M16-04).*
- **AC-M10-16** `[Logic]` (§12; for M11's AC-M11-06 to 08). *New.* **Restricted runs.**
  - `--materials road,wood,steel` limits the optimiser to those materials, for example "no cables".
  - `--pier with` or `--pier without` fixes the pier, while `free` (the default) lets it be bought or sold.
  - `--rock-anchors` turns every soil anchor into a rock anchor.
  - A restricted run never `--write`s. It reports its best cost, or "no checked design found within the budget" with exit code 3.
  - Checked on a fixture: with `--pier without`, River crossing's result buys no pier.
  - *Revised 2026-12-01 (user's agreement):* the River crossing check never tested the pier: probed 2026-12-01, `optimiseLevel` on River crossing with `pier: 'without'` takes 20 s at 0 steps and 55 s at 30, and finds no checked design, so the pier assertion was skipped. It's now checked on the `fx-easy` fixture with one pier slot added (P1 at x = 4): with `--pier without` (5 steps) a checked design is found and buys no pier; with `--pier with` (5 steps, the reference buying P1) the design buys P1. The test takes about 2 s.
  - *Revised 2026-12-16 (M16 pier placement): the restricted run keys change (see AC-M11-14's note): `pier-with` is retired.*

## The tool, its report and CI (step 4)
- **AC-M10-13** `[Logic]` (§12). *Revised 2026-11-25 (exact output; the hint lines were revised on 2026-11-22).* **`validate-levels`.**
  - **For every level, it checks:**
    - the schema (`validateLevel`, which includes M8's hints and reference rules and M9's `why`);
    - feasibility (AC-M10-01 to 05);
    - the reference and its margin (AC-M10-06, 07);
    - that the budget is at least the best known cost × 1.2 (`budget-margin`);
    - that ★★★ can be reached, meaning `stars.three` is at least the best known cost (`three-star-unreachable`);
    - that the level has its hints and a "Why this works" text. *Revised 2026-11-29 (from the M10 build):* a level with no reference isn't also reported for missing hints or `why`: they're knock-on effects of `reference-missing`, which already says so. *Revised 2026-11-22 for M8's four-hint scheme:*
      - `hints` has two texts;
      - hint 3 is valid, either as the first third of the span or as a `hints.partial` override (AC-M8-10);
      - `why` is present (AC-M9-20);
    - the quick drift check, when there's a `calibration` (AC-M10-12).
  - **The report** has one block per level, one line per check, with ✓ (passed), ! (warning) or ✗ (failed). For example (the figures are only illustrative):

    ```
    Level 1, First crossing (first-crossing)
      ✓ schema
      ✓ feasibility: reach, supports, cost lower bound ($800 ≤ $2,500), strength (worst case 23%)
      ✓ reference passes: car, $1,821
      ✓ margin: vehicles 10% heavier; 5 nudged trials (seeds 1–5)
      ✓ budget $2,500 ≥ 1.2 × best known $1,821 ($2,186)
      ✓ ★★★ reachable: best known $1,821 ≤ $1,900
      ✓ hints and "Why this works"
      · not calibrated yet
    3 levels: 3 passed, 0 failed, 0 warnings (2.4 s)
    ```

    Each ✗ line starts with its reason code.
  - **`--json`** prints the same results as JSON, `{ levels: LevelReport[]; passed; failed; warnings; seconds }`, for CI and tests.
  - **Exit codes:** 0 when every level passes (warnings allowed), 1 when any fails, 2 on a usage error (an unknown flag, an unreadable folder, or no levels found).
  - *Revised 2026-12-16 (M16 pier placement): `validate-levels` also prints the rivers' scenery note (the bed) and an info line for the feasibility lower bound with every pier bought (AC-M16-02).*
- **AC-M10-14** `[Logic]` (§14.2). *Revised 2026-11-25.* **Node only.**
  - Validation and the optimiser run in Node without a browser.
  - `src/validation/` is already covered by the DOM-free lint rule (AC-M2-11). `tools/validate-levels.ts` and `tools/optimize-level.ts` import nothing from `src/ui` or `src/render`.
- **AC-M10-15** `[Build]` (§12, §14.3). *Revised 2026-11-25 (was `[Manual]`; exact jobs and limits).* **CI.**
  - *Revised 2026-11-30 (Actions minutes):* CI now runs on pull requests, on pushes to `main` and on demand, not on every push to every branch, and a change to `docs/**`, `**/*.md` or `.claude/**` alone doesn't start it. Run the full suite locally before a PR.
  - **On every push and pull request:** `.github/workflows/ci.yml` gains a "Validate levels" step, after the unit and integration tests, that runs `npm run validate-levels`. It must take under 60 s for the bundled levels. The simulation runs for today's three take under 2 s in all; with the strength mesh, ten levels should take under 30 s. The job's 30-minute timeout stays.
  - *Revised 2026-11-29 (from the M10 PR):* "the job's 30-minute timeout stays" means **each CI job keeps `timeout-minutes: 30`**, not that there's only one job. The acceptance tests alone take about 25 minutes, and with M10's tests the single job ran past its 30 minutes and was cancelled. So `ci.yml` is split into three parallel jobs, each with a 30-minute timeout: `test` (lint, type check, unit and integration tests with coverage, "Validate levels", traceability), the acceptance tests (gated by `tests/milestones.json` as before: a `done` milestone's failures block, an `in-progress` one's are only reported), and `e2e` (the workflow tests, then the site and single-file builds). The first job keeps the name `test`, the check name the repository has always had. *Revised 2026-11-29 (from the M11 build):* the acceptance tests alone took about 26 of those 30 minutes, so they are now three jobs by milestone (`acceptance-m02-m07`, `acceptance-m08-m09`, `acceptance-m10-m12`), run with `npm run test:acceptance -- --only M2,M3,…`; a unit test checks that every milestone in `tests/milestones.json` is in exactly one of them. *Revised 2026-12-22 (build speed; the user agreed):* `acceptance-m10-m12` had grown to 13 to 20 minutes, so the acceptance tests are now one `acceptance` job run for six balanced groups of milestones in parallel. Each keeps the 30-minute timeout, one group failing doesn't cancel the others, and the unit test still checks that every milestone is in exactly one group.
  - *Revised 2026-12-28 (faster CI; the user agreed):* the group M5, M11, M13 and M23 took about 18 to 23 minutes, close to its 30-minute limit, and held up the whole run. So M23 now runs as three jobs in parallel, and M5, M11 and M13 stay together in their own group.
    - The `acceptance` job has 13 entries: ten groups of milestones without M23, and M23's shards 1/3, 2/3 and 3/3.
    - `tools/run-acceptance.ts` gains `--shard i/n`, which it passes to both Vitest and Playwright. The three shards together run every M23 test exactly once.
    - Gating by `tests/milestones.json` is unchanged, in every shard.
    - The unit test checks that M23 has exactly these three shards, and that every other milestone is still in exactly one group.
    - Each job keeps `timeout-minutes: 30`, and the check name `test` is kept.
  - **`.github/workflows/calibrate.yml`** runs `npm run optimize-level -- --all --check`:
    - on pull requests whose paths match AC-M10-12's list, and on `workflow_dispatch`. It has **no `schedule` trigger** (*revised 2026-11-25, decision 5*);
    - with a 90-minute timeout, and each level limited to its stored `steps` and a 300 s safety limit.
    - *Revised 2026-12-22 (build speed; agreed with the user): it runs in three parts side by side, each with `--all --check`: `--only heavy-river`, `--only the-canyon`, and `--except heavy-river,the-canyon` for every other level of the main pack, so a new level there is always covered. The runs, their steps and their limits are the same as before.*
    - *Revised 2026-12-22 (later the same day; agreed with the user): it covers every pack (`--all-packs`), so the Stone arch and the Stone viaduct are re-checked too. There are four parts: `--only heavy-river`, `--only the-canyon`, `--only stone-viaduct`, and `--except` those three for every other level of every pack.*
  - `package.json` gains the scripts `validate-levels`, `optimize-level` and `calibrate-check`.
  - A test reads both workflow files and `package.json`, and checks these triggers (including that there's no `schedule`), commands, scripts and timeouts.
- **AC-M10-18** `[Logic]` (§12). *New.* **Failure paths are reported, not thrown.**
  - In a `--dir` with a file that isn't valid JSON, a level that fails the schema, and a level whose reference crashes the simulation (for example a member referring to a missing joint):
    - each problem is reported against its file name with its reason code;
    - the other levels are still checked;
    - the exit code is 1.
  - No stack trace is printed unless `--verbose` is given.
- **AC-M10-19** `[Logic]` (§11, §12). *New (decision 7).* **`difficulty` and `calibration` in the level JSON.** `validateLevel` checks them, with these errors word for word:
  - "difficulty: must be a whole number from 1 to 10";
  - "calibration.bestCost: must be a cost ≥ 0";
  - "calibration.design: …" (the reference rules of AC-M8-12, applied to this design);
  - "calibration.seed: must be a whole number";
  - "calibration.steps: must be a whole number > 0";
  - "calibration.optimiser: must be a whole number".

  Levels without either field still load. The starter levels gain a `difficulty` (First crossing 1, Soft ground 2, River crossing 3), which M11 may change. *Revised 2026-11-29 (M11):* they are levels 1, 4 and 5 of the ten, so First crossing is 1, Soft ground 4 and River crossing 5.
- **AC-M10-20** `[Logic]` (§12). *New (decision 2).* **The starter levels in M10.**
  - `validate-levels` passes on the three bundled levels.
  - M10 doesn't change their `budget` or `stars`. *Revised 2026-11-29 (M11):* M11 re-sets them (decision 2 above), so the test no longer expects the M10 figures ($2,500, $2,700 and $7,700); it checks that the three pass validation.
  - `optimize-level -- <id>` without `--write` reports the calibrated values for each of them, and the acceptance test records them, so you can see what M11's calibration will do.
  - Re-setting thresholds later doesn't change any stars already earned and saved (M6, M8): saved stars are what you earned, not re-scored.
- **AC-M10-21** `[Logic]` (§12). *New.* **Time limits for the test suite.**
  - The M10 acceptance tests, including the optimiser on `fx-easy` and `fx-medium` with `--steps 300`, take under 3 minutes in total on CI. That adds at most a few minutes to today's run of about 15 minutes.
  - The full calibration check (`calibrate-check`) isn't part of the test suite.

## Implementation tests expected
- **Unit:**
  - each feasibility check, including the rank test and the pier variants;
  - `mulberry32`, and the nudges it produces;
  - scaling the vehicles;
  - each optimiser step: removing members, downgrading materials, re-bracing, and the annealing move and its acceptance;
  - the calibration formula and its rounding;
  - the `difficulty` and `calibration` schema;
  - formatting the report and the JSON.
- **Integration:**
  - the optimiser, static solver and simulation together on `fx-easy`;
  - `validate-levels` on a folder of fixture levels (pass, fail, warning, bad JSON), checking the exit codes, the text and the JSON;
  - `--write` on a copy of a level, checking that only `budget`, `stars` and `calibration` changed.
- **E2E:** none. This is a tool for authoring levels. Its effect on players is covered by WF-11 in M11.

## Manual sign-off
- [x] Run `npm run validate-levels`: the report is easy to read, and a failure says what to fix.
- [x] Run `npm run optimize-level -- first-crossing` (without `--write`): the cheaper design it reports looks like a sensible bridge, and the budget and stars it would set feel fair.
- [x] Soft ground at 40 kN still teaches "keep it light": the wood bridge holds and the steel one pulls an anchor out.
- [x] After merging, the CI run (with "Validate levels") is green. `npm run calibrate-check` passes locally, and so does the calibration workflow when started by hand (`workflow_dispatch`).

## Later (not in M10)
- The level editor's "Verify level" button, and the procedural generator (§12).
- Several references per level, each checked.
- Running the optimiser in a worker, in the game.
