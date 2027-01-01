# M11: Levels 1–10 and Balancing, Acceptance Criteria

**Status:** **Done**, signed off on 2026-12-01 for levels 1 to 8; **levels 9 and 10 are played later** (the user is keeping them fresh), and their manual checks stay open until then. (Approved 2026-11-29, decisions recorded.) Revised on 2026-11-29 after M5 to M9 (done) and M10 (approved, being built), then for your decisions. AC-M11-01 to 11 keep their IDs (each marked *Revised 2026-11-29*); AC-M11-12 to 20 are new.
**Goal:** ten finished levels that follow the plan in REQUIREMENTS §7.3. Every one is proven solvable with a margin, has its budget and stars set by calibration, comes with its four hints and a "Why this works" text, and teaches the one lesson it's built around (§6, §7, §8, §9, §12).
**Builds on:**
- M6: level JSON v2, `LEVELS` in play order, and progress and unlocking.
- M8: the four hints, the first-third rule, Load into editor, and semi-solid stars.
- M9: `why`, the diagnosis rules and the cards.
- M10 (being built): `validate-levels`, `optimize-level` with `--write`, restricted runs (AC-M10-16), calibration from `difficulty` (AC-M10-11), the drift check, and Soft ground at 40 kN (AC-M10-17).
- M12: the touch rules.

**Out of scope:**
- New materials, vehicles or terrain types.
- Wind and other loads (§10).
- Level packs beyond `main`.
- Visual polish (M14; renumbered from M13 on 2026-11-30, when M13 became the usability fixes).

**What exists today, and the problem with it.**
- The three starter levels are First crossing (rock, car, road and wood), Soft ground (soft soil, **truck**, **steel** allowed) and River crossing (river, truck, steel).
- §7.3 puts the car on levels 1 to 3 and steel at level 3. Soft ground and River crossing match §7.3's levels 4 and 5 instead.
- About 26 test files, some in milestones that are done, open them as levels 2 and 3, by tile position or by file name. Decision 1 is about this.

**Decisions (2026-11-29):**
1. **The order follows REQUIREMENTS §7.3.**
   - Wider gap and Stronger stuff go in at levels 2 and 3, and Soft ground and River crossing move to 4 and 5.
   - You approved a one-off change to the tests that open levels by position (about 26 files, including those of done milestones), so that they open levels by ID instead.
   - Saved progress keeps re-ordered levels open (AC-M11-15).
2. **File names:** new level files are named by level ID (for example `src/levels/wider-gap.json`), and the play order is set only in `src/levels/index.ts`. `l01` to `l03` keep their names.
3. **`difficulty` is a rating from 1 to 10**, not a level number or a count of levels.
   - For the ten MVP levels, it equals their position, 1 to 10.
   - The "never goes down" check applies within a pack, so a later pack can start easy again, and several levels can share a rating.
   - The game isn't limited to ten levels.
4. **Restricted-run results are stored** in `calibration.restricted` and re-checked quickly on every push. Full re-runs happen only in `calibrate-check`, on relevant pull requests and on demand (AC-M11-14).
5. **`pack` and `tags` are added to the level schema now**, with exact validation messages (AC-M11-20).
6. **River crossing's hint 3 keeps the automatic first third**, which doesn't reach the pier.
7. **Strength-heuristic warnings are allowed on bundled levels**, but each is listed in the manual sign-off.
8. **First crossing's budget may go up** when M11 re-sets it from calibration (from $2,500 to about $2,750 on today's numbers; ★★★ barely moves). That's intended: the approved formula gives level 1 the most room (1.5× the cheapest bridge, down to 1.3× by level 10). Decided 2026-11-29.

## The ten levels (decision 1)
The geometry, costs and thresholds are set while authoring and are recorded here at sign-off. The tests check the structural properties in AC-M11-01 to 03, not exact coordinates. "Span" is `road.end.x − road.start.x`. Every level has a pinned anchor and a roller at road level on its two banks (§7.1), and its banks are rock unless marked soil.

| # | ID, name | Terrain, anchors and pier | Span | Materials | Vehicles | Difficulty | The lesson | A typical wrong first attempt, and its M9 card | Intended solution |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `first-crossing`, First crossing (exists) | Rock. Pin and roller at road level; pins 2 m down each face | 8 m | road, wood | car | 1 | Triangles keep their shape | A road on its own, or square panels → `mechanism` | Warren truss above the deck |
| 2 | `wider-gap`, Wider gap (new) | Rock, the same pattern as level 1 | 12 m | road, wood | car | 2 | Longer spans need depth, and long struts buckle | A truss only 0.5 m deep → `buckling` | A Warren or Pratt truss about 1.5 m deep |
| 3 | `stronger-stuff`, Stronger stuff (new) | Rock. Road-level anchors only; the build area reaches just 1 m above and below the road | 14 m | road, wood, steel | car | 3 | Put steel where the force is | An all-wood shallow truss → `buckling` (top chord) | A shallow truss with a steel top chord and a wood web |
| 4 | `soft-ground`, Soft ground (exists; was 2) | Soft soil, 40 kN (M10); *revised 2026-12-16 (M15): 32 kN, with soil pins A3 and A4 2 m down each face* | 8 m | road, wood, steel | truck | 4 | Lighter is better on soft ground; *revised 2026-12-16 (M15): spread the load over more anchors* | A steel truss → `anchor-pullout` (*revised 2026-12-16 (M15): the light two-anchor wood truss, the old answer → `anchor-pullout`; the steel version of the new reference passes*) | A light wood Warren truss; *revised 2026-12-16 (M15): the same truss, plus a braced strut from each lower anchor to the first deck joint* |
| 5 | `river-crossing`, River crossing (exists; was 3) | River, with pier slot P1 in the middle ($1,500) | 16 m | road, wood, steel | truck | 5 | A pier, or a longer span? | One wood truss with no pier → `buckling` (*revised 2026-11-29: on the real level, a no-pier wood truss always buckles first, at any depth; the lesson still holds: long members buckle, so add the pier or shorten them*) | Two trusses meeting on the pier, or one deeper steel truss |
| 6 | `cable-stays`, Cable stays (new) | Rock, with two high rock pins about 6 m above the road, one behind each edge | 20 m | road, wood, steel, cable | truck | 6 | Cables only pull | A cable used as a strut → `cable-slack-collapse` | A cable-stayed deck: stays from the high anchors, with a light deck truss |
| 7 | `marsh`, Marsh (new) | Soft soil at the edges (40 kN), plus rock pins about 4 m back from each edge | 16 m | all | truck | 7 | Take the load back to firm ground | A heavy truss on the soil anchors → `anchor-pullout` | A light truss, with back-stays or ties to the rock anchors |
| 8 | `heavy-river`, Heavy river (new) | River, with one pier slot in the middle | 20 m | all | heavy truck | 8 | Heavier loads need stronger, deeper trusses | Level 5's wood trusses → `buckling` | Deep trusses with steel chords, on the pier or without it |
| 9 | `the-canyon`, The canyon (new) | Canyon at least 12 m deep, with no support in the middle, plus high rock pins about 8 m up the walls | 24 m | all | heavy truck | 9 | Hang the deck from above | A long deck truss → `bottom-chord-tension` (*revised 2026-11-29*) | A suspension or cable-stayed bridge from the high anchors |
| 10 | `last-crossing`, Last crossing (new) | Canyon with soft-soil rims (road-level soil anchors), plus high rock pins on the walls | 28 m | all | truck, truck (convoy) | 10 | Put it all together | A deep all-steel truss on the soil anchors, with no cables → `anchor-pullout` (*revised 2026-11-29*) | Cables to the high rock, a light deck, and little load on the soil |

*Revised 2026-11-29 (from the M11 build): the table's soil capacities are not all built as drawn. Marsh's soil holds 30 kN, with its pins 1 m behind the edge; Last crossing's holds 50 kN. Their text (description, hints and "Why this works") says so, and a unit test checks that every "N kN" in a level's text is one of its soil anchors' capacities.*

*Revised 2027-01-01 (B-035; the user agreed): Marsh's soil holds **28 kN**, not 30, so that soil again costs at least 10% more than rock. Its text says 28 kN. Budget and stars don't change.*

*Revised 2027-01-02 (B-035; the user agreed): the engineer's cost does change, from $5,082 to $5,292 (M17a).*

## Content
- **AC-M11-01** `[Logic]` (§7.3). *Revised 2026-11-29 (testable definitions).* **Ten levels, in the planned order.**
  - `LEVELS` has exactly 10 levels, in the order and with the IDs of the table, each with `pack: "main"` (decision 5).
  - **Terrain, checked from the level data:**
    - **rock:** every anchor is `rock`, and there's no pier slot;
    - **soft soil:** every road-level anchor is `soil`, with a `capacity`;
    - **river:** there's at least one pier slot, between `road.start.x` and `road.end.x`;
    - **canyon:** no anchor or pier slot lies strictly between `road.start.x` and `road.end.x`; the banks reach at least 12 m below the road; and at least two anchors are 4 m or more above the road.
  - **Spans:** 8 m for "short" (levels 1 and 4), 12 to 14 m for "medium" (2 and 3), 16 to 20 m for "long" (5 to 8), and 24 m or more for "very long" (9 and 10).
  - *Revised 2026-12-16 (M16 pier placement): rows 5 and 8: terrain 'River, three pier slots priced by depth' and 'River, five pier slots priced by depth'; level 8's lesson becomes 'A pier, or steel'; wrong attempts as AC-M16-08.*
- **AC-M11-02** `[Logic]` (§6). *Revised 2026-11-29.* **Materials arrive in order and stay.**
  - Levels 1 and 2 allow road and wood.
  - Levels 3 to 5 add steel.
  - Levels 6 to 10 add cable.
  - Once a material is allowed, every later level allows it.
- **AC-M11-03** `[Logic]` (§7.2). *Revised 2026-11-29.* **Vehicles get heavier.**
  - Levels 1 to 3 have the car, levels 4 to 7 the truck, levels 8 and 9 the heavy truck, and level 10 the two-truck convoy (`["truck", "truck"]`).
  - The total vehicle mass never goes down from one level to the next.
  - No bundled level has `vehicleChoice`.
- **AC-M11-04** `[Logic]` (§8, §9.2, §11). *Revised 2026-11-22 for M8's four hints, and again 2026-11-29.* **Every level is complete.** Every level has:
  - **its four hints:**
    - two texts, "Getting started" and "The core idea";
    - hint 3 as the first third of the span, or a `hints.partial` override where the third doesn't make sense, listing fewer than half the reference's members (AC-M8-10);
    - hint 4, which is the reference itself;
  - a `reference` that earns ★★★ (*added 2026-11-29, from play-testing*): its cost is at or under `stars.three`, so hint 4's solution always shows the top score. (It is the optimiser's best design, `calibration.design`, so it is the cheapest bridge found.) A unit test checks it;
  - a `why` text (AC-M9-20);
  - `difficulty` and `tags` (decision 5). `tags` is 1 to 4 lower-case words, for example `["truss", "wood"]`, and it must name the level's terrain.
  - **Hint 3 shows the key material** (*new 2026-11-29*): on level 3 it shows at least one steel member, and on levels 6 to 10 at least one cable. Where the first third doesn't, the level has a `hints.partial` override.
  - *Revised 2026-12-16 (M16 pier placement): level 8's reference has no cable now, so level 8 is exempt from 'hint 3 shows the key material'; its hint 3 shows the piers instead (AC-M16-14).*
  - *Revised 2026-12-22 (M19b First steps, approved by the user; [M19-usability.md](M19-usability.md)):* the ten levels' hint texts are the plain-English ones, each with a "Why?" (AC-M19-10). The check that every "N kN" matches a soil support covers `hints.why` too.
- **AC-M11-05** `[Logic]` (§12). *Revised 2026-11-29.* **Every level is validated and calibrated.**
  - `npm run validate-levels` passes for all ten levels. Strength-heuristic warnings are allowed, but each is listed in the sign-off (decision 7).
  - Every level has a `calibration` (AC-M10-11), stored with `optimize-level --write`. Its `budget` and `stars` are exactly what `calibrate(calibration.bestCost, difficulty)` gives.
  - `calibration.bestCost` is at or under the cost of the level's `reference`.
  - **Difficulty** (*revised 2026-11-29, decision 3*): `difficulty` is a rating from 1 to 10, not a position. Within each pack, in play order, it never goes down, though several levels may share a rating. For the ten `main` levels, it equals their position, 1 to 10. A later pack may start again at a low rating.
  - This re-sets the starter levels' budgets and stars, as M10 decision 2 left to M11.

## Each new material or terrain earns its place (teaching intent)
These checks use M10's restricted runs (AC-M10-16). Their results are stored and re-checked as decision 4 sets out (AC-M11-14).
- **AC-M11-06** `[Logic]` (§7.1). *Revised 2026-11-29.* **Soft soil shapes the design (level 7).** With `--rock-anchors`, the best checked design is at least 10% cheaper than `calibration.bestCost`.
  - *Revised 2026-11-29 (from the M11 build):* only Marsh is checked. On Soft ground the light wood truss isn't limited by the soil (its best design costs the same on rock anchors), so its lesson is shown by its wrong-attempt card instead: a steel truss pulls out soil anchor A1 (AC-M11-13). On Last crossing, lowering the soil capacity from 50 kN to 40 kN leaves no passing design at all (the soil limit is a cliff: a design either holds or doesn't), and at 44 kN and 45 kN the best design costs the same as on rock, so the soil stays at 50 kN and the level isn't checked for a saving.
  - *Revised 2026-12-16 (M15, Soft ground redesigned):* Soft ground is checked again. Its soil is now 32 kN with four anchors, and its best design on soil must cost at least 10% more than on rock anchors (AC-M15-05; probed $2,245 against $1,821). Marsh's fresh runs have drifted to +9.5% (rock $4,728 against soil $5,178; the stored results still show 21%); it's reported by `npm run lessons` as a narrow fail and left for a later milestone (M15 decision 7).
- **AC-M11-07** `[Logic]` (§7.1). *Revised 2026-11-29.* **The pier is a real trade-off (levels 5 and 8).**
  - A checked design exists with `--pier with` and another with `--pier without`, and both cost at or under the level's budget.
  - Neither best cost is more than 25% above the other, so neither choice is obviously wrong.
  - *Revised 2026-11-29 (from the M11 build):* on level 5 the limit is **35%**; level 8 keeps 25%. River crossing's pier costs $1,500, which is fixed, and the no-pier design costs 32% more than the one with the pier ($6,809 against $5,142), so the pier is the better choice but the other still works within the budget.
  - *Revised 2026-12-16 (M16 pier placement): replaced by AC-M16-04's lesson rows (no pier against one pier; 0, 1 and 2 piers; the deepest spot alone).*
- **AC-M11-08** `[Logic]` (§7.1). *Revised 2026-11-29.* **The canyon needs cables (levels 9 and 10).**
  - With `--materials road,wood,steel`, starting from the mesh, the run finds no checked design within the budget (exit code 3, AC-M10-16).
- **AC-M11-09** `[Logic]` (§7.3). *Revised 2026-11-29.* **Cables matter (level 6).**
  - The stored best design (`calibration.design`) has at least one cable member at over 30% of its capacity in the worst case (`analyseDesign`, envelope).
  - With `--materials road,wood,steel`, the best checked cost is above `stars.three`. So you can pass without cables, but you can't get ★★★.
  - *Revised 2026-12-01 (from the play-test):* the second bullet doesn't hold for every player design. A deep all-wood truss (3 m deep, a 1.5 m mid chord, 51 members, no cables) probes at $5,604, passes with the worst member at 91% and still passes at 1.1× load, which is under `stars.three` ($6,390) and under the reference ($6,092). The user decided this is intended (an easter egg), so level 6's numbers don't change. The test only checks the optimiser's best checked cost, so it still passes; it doesn't prove that cables are needed for ★★★. A level where cables are essential is in the backlog (REQUIREMENTS §16).
  - *Revised 2026-12-16 (M15):* the wood truss is now stored as a known design (`tests/fixtures/known-designs/cable-stays.json`, AC-M15-01). Started from it, the optimiser finds $5,063 without cables, and nothing cheaper with them, so `npm run lessons` reports level 6 as failing. You decided not to recalibrate level 6 now (M15 decision 6). Its stored results carry no `fromKnown`, so they and this test are unchanged.
- **AC-M11-12** `[Logic]` (§6, §7.3). *New.* **Steel matters (levels 3 and 8).** With `--materials road,wood`, starting from the mesh:
  - on level 3, the best checked cost is above `stars.three`;
  - on level 8, no checked design is found within the budget.
  - *Revised 2026-12-16 (M16 pier placement): level 8's steel check runs with no pier (`no-pier-no-steel`, AC-M16-04).*
- **AC-M11-13** `[Logic]` (§9). *New.* **The typical wrong first attempt gets the intended card.**
  - For each level there's a fixture of the "typical wrong first attempt" in the table, in `tests/fixtures/levels-wrong/<id>.json`.
  - On the real level, its test fails.
  - M9's `diagnose` chooses the rule named in the table.
  - *Revised 2026-11-29 (from the M11 build):* on the real canyon, the long deck truss's bottom chord pulls apart before anything buckles, so level 9's card is `bottom-chord-tension` (not `buckling`). Level 10's wrong attempt is a deep all-steel Warren truss with no cables, resting on the two soil anchors; it is so heavy that soil anchor A1 pulls out (`anchor-pullout`). Cables tied to the soil anchors at road level can't pull an anchor out: they break or go slack first (`cable-slack-collapse`), so they aren't the attempt.
  - *Revised 2026-12-16 (M16 pier placement): both rivers' wrong attempts are replaced by `tests/fixtures/m16/wrong/` (AC-M16-08).*

## Saved data from before M11
- **AC-M11-15** `[Logic]` (§2, §11). *New (decision 1).* **Re-ordered levels stay open.**
  - A level is unlocked when:
    - it's the first;
    - the level before it has at least ★ (M6);
    - **or it has saved stars itself, own or with help** (new).
  - So a player who passed Soft ground and River crossing when they were levels 2 and 3 still finds them open as levels 4 and 5. They still find level 3, Stronger stuff, locked until they pass level 2, Wider gap.
  - This extends AC-M6-07 in M11; M6's own tests are unchanged.
- **AC-M11-16** `[Logic]` (§2, §11). *New.* **Re-set thresholds don't re-score saved stars.**
  - A profile saved before M11, with stars and best designs on the three starter levels, keeps them all after the levels are re-calibrated: `ownStars`, `assistedStars`, `stars` and `best` unchanged.
  - Saved stars are what you earned, and they aren't recalculated against the new thresholds.
  - The starter levels' geometry, anchor IDs and reference IDs don't change in M11, apart from Soft ground's 40 kN from M10. So every saved last design still loads (AC-M6-15).
  - *Revised 2026-12-16 (M15):* Soft ground's soil goes to 32 kN and it gains anchors A3 and A4. A1, A2 and every old reference ID stay, so saved designs still load. The test checks the old anchors and reference IDs are kept, not that nothing was added.

## Storing and re-checking the evidence
- **AC-M11-14** `[Logic]` (§12). *New (decision 4).* **The restricted results are stored and re-checked.**
  - `optimize-level -- <id> --write --restricted` stores each restricted run named for this level (AC-M11-06 to 09 and 12) under `calibration.restricted`:
    - the key is `rock-anchors`, `pier-with`, `pier-without`, `no-cable` or `no-steel`;
    - the value is `{ bestCost: number | null; design: Design | null; seed: number; steps: number }`.

    This extends M10's `calibration` schema (AC-M10-19), with the same kind of exact errors.
  - **On every push, the acceptance tests:**
    - read the stored results and check the conditions of AC-M11-06 to 09 and 12 against today's budget and stars;
    - re-run each stored `design` with the margin (AC-M10-07) and recompute its cost. A result that no longer passes, or whose cost has moved by more than 10%, fails with the M10 drift message.
  - **`npm run calibrate-check`** (M10 decision 5: on pull requests that touch physics, materials, vehicles, levels or validation, and on demand) also re-runs every restricted run with its stored seed and steps. It fails when a condition no longer holds.
  - *Revised 2026-12-16 (M16 pier placement): new run keys `one-pier`, `two-piers`, `deep-pier` and `no-pier-no-steel`; `pier-with` and `pier-without` are retired for the two rivers (AC-M16-04).*
  - *Revised 2026-12-22 (agreed with the user): when the time limit cuts off a restricted run, `calibrate-check` says so and how far it got, and doesn't say "still finds no design, as recorded". It doesn't fail for that alone.*
  - *Note 2026-12-22: The canyon's `no-cable` result is stored as "no design, 300 steps", but the longest run measured since reached 55 steps (20 minutes) and found none. In CI it's cut off at 5 minutes every time. Heavy river's `no-pier-no-steel` run was confirmed over all 300 steps. See `docs/test-speed-review-2026-12-22.md`.*

## Player experience
- **AC-M11-10** `[Browser]` (TESTING §5). *Revised 2026-11-22 for M8, and again 2026-11-29.* **WF-11, the full campaign.**
  - On a fresh profile, each level is passed in turn through the UI. On each, you reveal hints 1 to 4, accept the confirmation, use hint 4's **Load into editor**, press Test, and pass.
  - All ten levels unlock in order, and there are no console errors.
  - Every pass is assisted, so each tile then shows its stars as semi-solid (`data-stars="0"`, `data-assisted-stars` at least 1).
  - The whole workflow takes under 8 minutes in CI. Tests run in real time.
- **AC-M11-11** `[Manual]` (§7.3). *Revised 2026-11-22 and 2026-11-29.* **You play all ten.**
  - You play all ten levels yourself, in order. Each can be solved without seeing the solution (hints 3 and 4).
  - ★★★ takes real effort, and the difficulty rises steadily.
  - Notes go in `docs/playtest-notes.md`. Any change they lead to gets its own dated criterion, with tests first.
- **AC-M11-20** `[Logic]` (§7.3, §11). *New (decision 5).* **`pack` and `tags` in the level JSON.**
  - Both are optional, so levels without them still load, and `LEVEL_SCHEMA_VERSION` stays 2. Every bundled level must have both (AC-M11-01, AC-M11-04).
  - **`pack`** is a lower-case name: letters, digits and hyphens, starting with a letter.
  - **`tags`** is a list of 1 to 4 lower-case words (letters and hyphens), with no repeats.
  - `validateLevel`'s errors, word for word:
    - "pack: must be a lower-case name such as \"main\"";
    - "tags: must be a list of 1 to 4 tags";
    - "tags[1]: must be a lower-case word, such as \"truss\"";
    - "tags[2]: 'wood' is listed twice".
  - Among the bundled levels, `pack` is `"main"`, and each level's `tags` includes its terrain: one of `rock`, `soil`, `river` or `canyon`.
- **AC-M11-17** `[Browser]` (§2, M12). *New.* **Level select with ten levels.**
  - *Revised 2026-12-23 (M20c; the user agreed), from the build of M20c2:* only open levels show their names; locked ones show a number and a padlock (AC-M20-09). All ten cards still fit.
  - Ten tiles fit the level-select screen with nothing cut off, and each tile still meets the 44 × 44 px rule. That's in iPad landscape. *Revised 2026-11-29: portrait isn't checked, following the rule that touch is iPad landscape only from M9 onwards; portrait may need scrolling but mustn't break.*
  - Tiles are in play order, with their numbers 1 to 10.
- **AC-M11-18** `[Logic]` (§12). *New.* **Time limits.**
  - `npm run validate-levels` on the ten levels takes under 60 s on CI (AC-M10-15), and each level under 15 s.
  - The M11 acceptance tests, excluding WF-11, take under 2 minutes.
  - `calibrate-check` on all ten levels, restricted runs included, takes under 60 minutes (its workflow's timeout is 90).
  - *Test revised 2026-11-29 (from the M11 build):* the `--all --check` calls in the tests carry `--steps 10`, as the test of this criterion requires of every `optimize-level` call (they lacked it).
- **AC-M11-19** `[Logic]` (§9.2). *New.* **Each "Why this works" fits its level.**
  - Each `why` names the level's lesson word from the table: "triangle", "deep", "steel", "light", "pier", "cable", "rock", "steel", "hang" and "rock", for levels 1 to 10.
  - A test checks that the word appears (ignoring case). The wording is signed off by hand.

## Implementation tests expected
- **One-off test changes** (*approved 2026-11-29, decision 1*): the tests that open the starter levels by position (`startLevel(page, 2)`, `nth(1)`, `LEVELS[1]` and so on, in about 26 files across M5 to M10) change to open levels by ID, with a helper such as `startLevelById(page, 'soft-ground')`. `starterLevel(n)` keeps reading `l0n.json`, which keeps its name (decision 2).
- **Unit:**
  - the terrain classification (rock, soft soil, river, canyon) used by AC-M11-01;
  - the unlock rule with saved stars;
  - the `calibration.restricted` schema;
  - the `pack` and `tags` schema, and the per-pack difficulty check;
  - any authoring helpers.
- **Integration:**
  - `optimize-level --write --restricted` on a copy of a level;
  - re-checking stored restricted designs;
  - the wrong-first-attempt fixtures through `diagnose`.
- **E2E:**
  - **WF-11**, the full campaign;
  - **WF-04** (first-time player), re-run on the real level 1;
  - **WF-09** (pier trade-off), re-run on the real level 5, River crossing.

## Manual sign-off
*Signed off 2026-12-01 on levels 1 to 8. Levels 9 and 10: their hints, wrong-attempt cards and difficulty step are still to be checked when played.*
- [x] AC-M11-11 (levels 1 to 8; 9 and 10 to be played later, signed off 2026-12-01): you've played all ten, and the notes are in `docs/playtest-notes.md`.
- [x] Each level's two hint texts and "Why this works" read well. Each level's hint 3 (the first third of the span, or its override) shows a useful part of the solution without giving it all away.
- [x] Each level's wrong first attempt in the table really is what you'd try first, and its card helps.
- [x] The difficulty rises steadily, and no level is a big jump from the one before.
- [x] Each new thing (steel at 3, soft soil at 4, the pier at 5, cables at 6, the canyon at 9) is introduced on a level where you can learn it, before a level that needs it.
- [x] The re-set budgets and stars feel fair. Your old stars on the starter levels are still there, and Soft ground and River crossing are still open at their new places.
- [x] Strength-heuristic warnings, if any, are listed here with a note on each (decision 7).

## Later (not in M11)
- **Breathing-room levels:** as more levels are added after the MVP, insert easier levels between harder ones to give the player a break. Difficulty is a rating that can repeat or dip between packs, and level order is a separate list, so this needs no schema change (REQUIREMENTS §16 backlog).
- More packs, and grouping level select by pack (§11).
- A per-level "par" or best-cost leaderboard.
- Re-balancing after play-testing on the iPad.
