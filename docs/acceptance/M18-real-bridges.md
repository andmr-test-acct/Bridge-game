# M18: Bridges of the world (working title), pass 1 draft, not approved

**Status:** pass 1 draft, **not approved** (2026-12-17). Scope, a one-line list of planned criteria, the probe results and the decisions for you. No full criteria, no tests, no code. `tests/milestones.json` doesn't list M18 (leave it unlisted until criteria are approved).
**Goal:** a second pack of levels, each **inspired by** a real bridge type at a real kind of site. After you pass one, a **bridge card** names a real bridge of that type. The game's own M14 style; no photos or logos.
**Builds on:** M6 (levels, progress, unlocking), M8 (hints, reference), M9 (cards, `why`), M10 and M11 (optimiser, calibration, restricted runs), M12 (touch), M14 (looks, the size limit), M15 (lesson check, 10% and 15% rules), M16 (pier slots priced by depth, `riverbed`).
**Out of scope:** levels 9 and 10 (nothing changes; no document shows their designs); changes to pier placement itself; conditions (M17 is parked: this pack only keeps the format ready for a train rung); moving supports (a lifting or swing bridge); feel, sound and family features.

## Draft outline (not approved)

### Scope (recommended)
- **In:** a stone material ("masonry": no tension); a train (a convoy of carriages, data only plus its looks); a ship channel (a keep-clear box); given towers; bridge cards; the level select grouped by pack, with an unlock rule that never needs levels 9 or 10; six levels (D2), spans **12 to 32 m**; a build-time compact form for `reference` to keep the single file in its limit.
- **Out (for later):** the lifting or swing bridge (moving supports, REQUIREMENTS §10 `LoadModifier`); a sag limit (`PeakDeflection`, REQUIREMENTS §13: not built anywhere yet); spans over 32 m.

### Slices and planned criteria (one line each)
**M18a: Stone, and the first level** (the pack opens on screen with one level)
- AC-M18-01 `[Logic]` Masonry in the material table: no tension; numbers from D4; max length 2 m.
- AC-M18-02 `[Logic]` Static solver: a stone member that would pull goes slack (the mirror of a cable); a slack one that would be squeezed comes back; the result is the same whatever order members are listed in; a structure that can only stand with a stone member pulling is "not stable" (D5).
- AC-M18-03 `[Logic]` Simulation: a stone member never pulls; it can crush or buckle; stone and cable together on one design; deterministic (same run twice, bit for bit).
- AC-M18-04 `[Browser]` What you see: stone's look in the material picker (44 × 44 px) and on the bridge; Force Analysis shows a slack stone member as "can't pull" (wording `(check in play-test)`).
- AC-M18-05 `[Logic]` Level select by pack: a heading per pack, numbering within a pack ("Level 1 · Stone arch"), the unlock rule (D10), Next stays within a pack (D11); older saves keep every star and open level.
- AC-M18-06 `[Browser]` The pack's tiles by touch at 1024 × 768 (iPad landscape): nothing cut off, 44 px targets, the locked pack says how to open it (wording `(check in play-test)`).
- AC-M18-07 `[Logic]` Stone arch level: geometry, build area below the road (D6), calibration, reference passes the margin, the `no-masonry` run at least 10% dearer (M15 rule), a wrong attempt (all-stone posts) and its diagnosis card.
- AC-M18-08 `[Logic]` Size: the single file stays within its limit, with the compact reference form (D12) if agreed.

**M18b: The train, a viaduct and the cards**
- AC-M18-09 `[Logic]` The train: `locomotive` and `wagon` vehicle IDs; a level's `vehicles` list makes the train (no schema change); static envelope and simulation handle 12 axles over three carriages.
- AC-M18-10 `[Browser]` The train's looks, the result text says "the train", the sandbox picker offers it `(check in play-test)`.
- AC-M18-11 `[Logic]` Stone viaduct level (pier slots, stone; lesson: choice of piers within 15%, and stone matters).
- AC-M18-12 `[Logic]` Railway truss level (the train over 24 to 32 m; lesson: the train needs more than its locomotive alone, at least 10%).
- AC-M18-13 `[Logic]` Bridge card data: a `card` field in the level JSON (D9), validated, with "Inspired by" wording.
- AC-M18-14 `[Browser]` The card after a pass, and the bridge book (if D9 says so), by touch and mouse `(check in play-test)`.
- AC-M18-15 `[Manual]` Play-test of M18a and M18b.

**M18c: Long spans**
- AC-M18-16 `[Logic]` Given towers (D13): fixed anchors high above the deck, drawn as towers.
- AC-M18-17 `[Logic]` Ship channel (D14): a keep-clear box; joints and members can't enter it (editor, optimiser, validation), with exact messages.
- AC-M18-18 `[Browser]` The channel and towers drawn, and the refusal shown by touch.
- AC-M18-19 `[Logic]` Cable-stayed level (lesson: `no-cable` at least 10% dearer, or no design).
- AC-M18-20 `[Logic]` Cantilever level (lesson: `pier-without` at least 10% dearer; the cheapest is deeper over the piers).
- AC-M18-21 `[Logic]` Suspension over shipping level (lesson: no pier in the channel, cables essential).
- AC-M18-22 `[Manual]` Play-test of M18c and the bridge cards' facts confirmed.

*CI time budget (estimates):* M18a about 3 minutes (about 6 logic files at 1 to 10 s each; 3 browser tests at 15 to 30 s; the lesson check reads stored results). M18b about 3 minutes. M18c about 3 to 4 minutes. Fresh calibrations of 24 to 32 m levels (1 to 5 minutes a run) belong in `calibrate-check`, not the acceptance job. No slice should push an acceptance job past about 20 minutes.

### The levels (proposed, D2)
Easy first; a quieter level between the hard ones. Spans and loads are targets, to be probed in pass 2.

| # | Level (working name) | Inspired by (type) | Span, load | New things | Lesson check (restricted run) |
|---|---|---|---|---|---|
| 1 | Stone arch | Roman stone arch bridges | 12 m, truck | stone; build below the road | `no-masonry` ≥ 10% dearer (probed: +30%, below) |
| 2 | Stone viaduct | A multi-span arch viaduct | 20 to 24 m, truck, pier slots | pier slots with stone | piers a choice within 15%; `no-masonry` ≥ 10% (to be probed) |
| 3 | Railway truss | 19th-century Warren or Pratt rail trusses | 24 to 32 m, the train | the train | `locomotive-only` (new run) ≥ 10% cheaper (to be probed; probed: the train differs from its locomotive only from about 24 m) |
| 4 | Cable-stayed | A cable-stayed bridge (the brief names Millau) | 24 to 32 m, truck, two given towers | given towers | `no-cable` ≥ 10% (to be probed) |
| 5 | Cantilever | A cantilever truss (the brief names the Forth Bridge) | 32 m, truck or the train, two given piers | none | `pier-without` ≥ 10% (probed roughly: +32%) |
| 6 | Suspension over shipping | A suspension bridge over a shipping lane | 28 to 32 m, truck | ship channel | `no-cable`: no design (to be probed) |
| — | Lifting or swing bridge | Tower Bridge | — | moving supports | **left for later** (D16) |

Levels 3 and 5 are hard; level 4 is the breather between them only if its towers are given (D13).

### Bridge card fields (no facts here; another agent is checking them)
Each card: `name`, `place` (country), `year` (opened), `span` (main span, with unit), `why` (one or two plain sentences), `inspired` (always shown as "Inspired by …"). All **TODO** until checked:

| Level | name | place | year | span | why |
|---|---|---|---|---|---|
| Stone arch | TODO | TODO | TODO | TODO | TODO |
| Stone viaduct | TODO | TODO | TODO | TODO | TODO |
| Railway truss | TODO | TODO | TODO | TODO | TODO |
| Cable-stayed | TODO | TODO | TODO | TODO | TODO |
| Cantilever | TODO | TODO | TODO | TODO | TODO |
| Suspension over shipping | TODO | TODO | TODO | TODO | TODO |

## Probes (2026-12-17)
Scratch scripts are in the session's scratchpad (`scale.ts`, `scale2.ts`, `train.ts`, `scratch-arch.ts`, `sizeprobe.sh`, `masonry-scratch.patch`); none are in the repo. Masonry was tried in a **scratch git worktree** (a separate checkout in the scratchpad, never this repo's `src/`): a `masonry` entry in the material table and the cable rule mirrored in the static solver, the envelope and the simulation (148-line patch). "Node" times are one core of the 4-core sandbox. The designs below are generated layouts (all steel apart from the road), not optimised answers, so their costs are upper bounds. Levels 9 and 10: no designs used or shown.

### 1. Scale
- *Probed 2026-12-17:* `npx tsx scale.ts 16,24,32,40,48 truss,arch,cantilever,stayed truck` and `scale2.ts` (box truss, two-ring arch) → static envelope **7 to 50 ms** for 16 to 121 joints (96 ms at 163 joints); simulation **0.34 to 1.8 ms per frame** in Node. For comparison, Heavy river's reference (17 joints): 20 ms and **0.25 ms per frame**.
- Largest span that carried the truck, by type (generated designs, truck; "fails" = the simulation lost):
  - **Truss** (box, road at mid-depth, steel): depth L/6 wins at 24 m ($27,582, 37 joints) and 32 m ($40,917, 49 joints); 40 m fails under its own weight (steel compression, 108% static). Depth L/10 fails from 24 m. **Practical: 32 m.**
  - **Arch** (two steel rings 1 m apart, rise 4.5 m, steel posts ≤ 4 m): wins at 16, 24, 32 m (45 joints, $25,629); 40 m fails (flat: rise/span 0.11). **Practical: 32 m** in steel; stone: see 4.
  - **Cantilever** (two given piers at L/4, deep over them): wins at 16 to 40 m with the truck (40 m: 59 joints, $42,172); 48 m fails; with the heavy truck 40 m fails (road buckling). **Practical: 32 to 40 m.**
  - **Cable-stayed** (two given tower tops 6 m up, 10 m cables): wins at 16 to 40 m; at 40 m three road joints have no cable in reach, 48 m fails. A cable of at most 10 m from a 6 m tower reaches 8 m either side. **Practical: 32 m** with two towers.
- **Optimiser** (`optimize-level --dir <scratch> --start reference --steps 100`, 4 runs in parallel): two-ring arch 16 / 24 / 32 m **13 / 22 / 22 s**; box truss 24 / 32 m **21 / 33 s**; cable-stayed 32 m **41 s**; cantilever 32 / 40 m **79 / 101 s**. So a 300-step calibration is about 1 to 5 minutes a run, before restricted runs. **Mesh starts are hopeless at this size:** `--start mesh --steps 30 --time-limit 300` → ring 16 m 20 steps, ring 24 m **3 steps**, box 32 m 17 steps, no design found in 300 s each (build area 18 m tall, cables allowed). Long levels must be calibrated from the reference, templates and known designs (M15), never the mesh.
- **Frame time on the iPad (estimate, not measured):** M14d measured 4.5 ms of drawing script per frame on the iPad canvas slowed ×4. Physics at ×4 would be about 1 ms for Heavy river and about 5 to 7 ms for a 100 to 120 joint design. That fits in 16 ms but halves the spare time. **To be measured** in the design check (`docs/design/`), on a 32 m level.
- **Screen (estimate):** Heavy river (20 m) shows at 25.8 px/m on the iPad (M16 design check). A 32 m level would be about 16 px/m: the 1 m grid is 16 px and the 28 px touch snap radius is 1.75 m, so you'd zoom in to build. **To be measured** in the design check.
- **Recommendation (D3):** no span over **32 m**; keep designs under about **120 joints**.

### 2. Size of the single file
- *Probed 2026-12-17:* `npm run build:single` in the scratch worktree → **322,731 bytes**, as on `main` (limit 370,143; 47,412 spare).
- *Probed 2026-12-17:* `sizeprobe.sh <level> yes|no` (a copy of a level added to the bundle; `calibration` stripped as in the real build) → bytes added, with / without `reference`: First crossing 2,378 / 1,585; Wider gap 2,652 / 1,451; Stronger stuff 2,868 / 1,475; Soft ground 2,858 / 1,781; River crossing 3,296 / 1,832; Cable stays 3,511 / 1,775; Marsh 3,424 / 1,731; Heavy river 3,864 / 1,862. So **a level's text costs 1.5 to 1.9 KB**, and a reference about **40 bytes a member plus 25 a joint** (Heavy river: 39 members, 17 joints, 2.0 KB).
- **Dropping `reference` isn't free:** the schema then requires exactly 2 hints and no `why` (*Probed 2026-12-17:* `loadLevel` → "hints 3 and 4 need a reference design … why: needs a reference design"). So it removes hint 3, hint 4 and "Why this works".
- **The pack's levels are bigger:** 40 to 120 members, so 2 to 5 KB of reference each, plus 1.8 KB of text: **6 levels ≈ 23 to 41 KB**.
- **New code (estimates from comparable minified modules):** stone 1 to 1.5 KB (material entry, solver and simulation lines, its look); train 1.5 to 2.5 KB (two vehicle entries; `vehicle-looks.ts` is 2.4 KB for three vehicles); cards 3 to 5 KB with CSS (`clear-dialog.ts` 1.6 KB, `explain-panel.ts` 2.1 KB) plus about 0.4 KB of text each (2.4 KB); a bridge book 2 to 3 KB; pack grouping and unlock 1 to 2 KB (`screens.ts` is 6.9 KB); ship channel and towers 1 to 2 KB. **Total ≈ 12 to 18 KB.** Confidence: level text ±10% (measured); code ±50%.
- **Verdict: it doesn't reliably fit** (35 to 59 KB against 47.4 KB).
- **Fix (recommended, D12):** pack `reference` designs into a compact form **at build time**, as the calibration strip does: joints as `[x, y]` pairs, members as `[a, b, material]` index triples, IDs kept only when they aren't sequential; `loadLevel` unpacks them. Source files stay readable, and tests and tools still read the full form. *Probed 2026-12-17* (a Python estimate on today's ten references, keys unquoted as esbuild does) → 17,988 → about 6,744 bytes (**−62%**, about 11 KB saved on the main pack, and 60% off every new reference). With it the pack needs about 17 to 32 KB: it fits. The alternatives are a new limit agreed with you, or dropping references (loses hints 3 and 4).

### 3. The lesson check
How a row works (`src/validation/lessons.ts`): a level ID maps to checks `{ lesson, kind: 'matters' | 'choice', with, without, dearer }`, each comparing two runs' best known costs. A run is the level or a `RestrictedRunId` (`src/core/level.ts` `RESTRICTED_RUN_IDS`), turned into optimiser options by `runOptions` (`src/validation/restricted.ts`) and listed per level in `RESTRICTED_RUNS`. **A new material needs** a new run ID (`no-masonry`: the level's materials without it), a `runOptions` case, a `RESTRICTED_RUNS` row, a `LESSONS` row, and `calibration.restricted` stored. A train lesson needs a new kind of run (`locomotive-only`: a vehicle override), which the optimiser doesn't take yet (`heavierVehicles` in `robustness.ts` is the nearest).
- **Stone arch (12 m, truck):** *Probed 2026-12-17:* `scratch-arch.ts spandrel-x truck 12` with scratch stone (200 kN, 150 kg/m, $30/m, EI 80; also tried 300 kN, 120 kg/m) → a stone arch (springing 1.7 m below the road, crown 0.5 m below), stone X-braces, **wood posts**: **$3,017**, wins, "Margin: passes, robust". The same shape in wood: **$3,923 (+30%)**; with a steel ring and wood elsewhere: **$5,154 (+71%)**. So `no-masonry` bites, if you can't build above the road. A wood truss above the road on a 12 m truck crossing cost about $3,382 in M16's pass-1 curve (another level shape), so with building above allowed the arch would win by only about 11%: **to be probed** (D6).
- **All-stone (posts too) collapses:** the same arch with stone posts → "Static: NOT stable (mechanism)"; simulation "lose (vehicle_fell) after 0.85 s". Under its own weight the posts pull (the road, held at the banks, partly carries the arch), and stone can't. A good wrong attempt for the level ("stone can't pull: the posts need wood"), once the diagnosis card for it is probed.
- **Railway truss:** *Probed 2026-12-17:* `train.ts` (locomotive 12 t, two wagons 8 t, below) → on a 16 m arch the train's worst case equals its locomotive's (60% and 60%); on a 32 m cable-stayed design too (97%, 97%); on a 32 m two-ring arch 136% → 163%; on a 40 m cantilever 150% → 165%. **The train only differs from its locomotive from about 24 to 32 m, and on members that the whole span loads.** The lesson needs a level at least 24 m long: to be probed in M18b.
- **Cantilever:** *Probed 2026-12-17:* `optimize-level --start reference --steps 100` → box truss 32 m with no piers **$35,894**; cantilever 32 m with two piers **$27,279** (+32% without). Whether the cheapest answer with the piers is deeper over them: **to be probed** (a uniform-depth start against a cantilever start).
- **Cable-stayed:** with given towers 32 m → **$21,017**. Without cables, unknown: steel members can still reach the tower tops. The box truss with no supports ($35,894) is only an upper bound. **To be probed** (risk: M15 found the optimiser missed a cheaper wood truss on Cable stays).
- **Suspension and ship channel:** needs the channel built first. **To be probed** in M18c.

### 4. Stone (masonry): how, where, and does an arch work?
- **Static solver** (`src/physics/static/solver.ts`): `cablesConsistent` and the active-set loop in `equilibrium` gain the mirror rule (drop a stone member that pulls; bring back a slack one that would shorten); `buildResult` gives a slack stone member its compression capacity and never divides 0 by 0 (tension capacity 0). `src/physics/static/envelope.ts` line about 108 divides a pull by a tension capacity of 0 (NaN): needs a guard. `capacity.ts` needs nothing.
- **Simulation** (`src/physics/dynamic/simulation.ts`): the per-member `cable` flag (about line 268, set from `compressionCapacity <= 0`) becomes a one-way kind; the clamp at about line 539 adds `if stone and f > 0 then f = 0`. `utilisation` and `breakMember` already handle it (a stone member can't fail in tension).
- **Elsewhere:** `src/core/materials.ts` (`MATERIAL_IDS`, the entry); `src/render/looks.ts` `MATERIAL_LOOKS` (a `Record<MaterialId>`, so the type checker lists every place); the toolbar's material picker; Force Analysis's slack wording; `src/learning/diagnosis.ts` (a mechanism from slack stone); the optimiser needs nothing (`strongestMaterial` ranks by min(tension, compression), so stone is never the template material).
- **Risk (D5): the cable loop isn't good enough for stone.** It drops the worst member one at a time and stops at the first mechanism. *Probed 2026-12-17:* on the stone arches above, **95 to 164 active-set solves per envelope, up to 21 iterations each** (the cap is 25), and the envelope took **108 to 397 ms against 19 ms** for the same shape in wood. On a two-ring stone arch with X-braces it reported a mechanism, though the steel version is stable. A 24 m stone arch would pass the cap of 25 and throw "Cable slack iteration did not converge". The fix is a sturdier loop (step back when a drop makes a mechanism; a cap scaled to the number of one-way members), plus a check that static and simulation agree on every fixture.
- **Static and simulation agreed** on every scratch stone design (stable and at most 100% → won; mechanism or over 100% → lost).
- **Shape rule: none needed.** You can already snap to 1, 0.5 and 0.25 m grids (`GRID_SIZES` in `src/ui/builder.ts`), so a polyline arch is buildable. Stone's 2 m maximum means arch joints at most 2 m apart and posts at most 2 m long, so a stone arch's springing is at most about 2 m below the road unless the spandrel is braced. Stone arches longer than 12 m (16, 24 m flat shapes) failed in the probe: **12 m is the safe span**, 16 m to be probed.
- **Numbers (D4), probed:** at 250 kg/m and 150 kN the 12 m arch crushes its first ring piece under its own weight with the truck at mid-span ("first failure M1 masonry compression 100%"); at **150 kg/m, 200 kN, $30/m, EI 80** it wins robustly. The heavy truck breaks a road member at 88% of the span on the same design (the road, not the stone).

### 5. The train
- **No schema change:** a level's `vehicles` list is already a convoy (`levelVehicle` → `combinedVehicle`, `CONVOY_GAP` 3 m between carriages). Add `locomotive` and `wagon` to `VEHICLE_IDS` (`src/core/vehicles.ts`) and use `"vehicles": ["locomotive", "wagon", "wagon"]`.
- *Probed 2026-12-17:* `train.ts` with a locomotive 12 t (4 axles at 0, 1.5, 6.5 and 8 m: 29.4 kN each) and wagons 8 t (19.6 kN each): 28 t, 12 axles, 30 m from first to last axle. The static envelope takes 15 to 32 ms; the simulation runs all three carriages (16 m arch: win at 16.0 s, 0.69 s in Node; 32 m cable-stayed: win at 21.3 s, 1.5 s in Node). The heavy truck's largest axle is 26.5 kN, so the road (120 kN) carries each axle; wheel loads split between a road piece's two joints by position, as today.
- **The simulation's vehicle code** (`src/physics/dynamic/vehicles.ts`) handles any number of axles; each carriage is a rigid body and the carriages follow each other at the convoy gap, so a train needs no physics change. Messages would say "the Locomotive" or "the Wagon" rather than "the train" (AC-M18-10).
- **The parked ladder (M17):** the train becomes a rung (`["locomotive", "wagon", "wagon"]`) with no save change, because conditions would have their own key. Note for M17: on levels 1 to 10 (8 to 20 m) the train would act like its locomotive alone (probe above), so it's a "heavy single vehicle" rung there.

### 6. The level select and unlocking
- **Files and functions:** `src/ui/screens.ts` (the `levels` grid in `update`: group tiles by `pack` with a heading; numbering per pack); `src/game.ts` `levelList()` (add `pack`) and `canGoNext` (Next stays within a pack); `src/storage/progress.ts` `Progress.unlocked(id)` (today: the previous level in the whole list needs 1 star, so pack 2's first level would need Last crossing); `src/levels/index.ts` (`BUNDLED_LEVEL_JSON` order; pack 2 after level 10); `src/ui/level-title.ts` `levelTitle` (already numbers within a pack). `validate-levels`' "difficulty never goes down" already works per pack (M11 decision 3). `styles.css` for the headings.
- **No save change:** the rule reads existing stars. "Any level with stars of its own stays open" (AC-M11-15) keeps working.

### Other checks
- **Ship channel:** M16 didn't add one (its decision 3: "later, with the real-bridges pack"). Today the only build limit is the build-area rectangle (`Editor.inBuildArea`). A channel is a new optional field (a box from the water line up to a clearance height): joints can't go in it and members can't cross it (editor, optimiser moves, mesh, validation), drawn as a marked lane.
- **Towers:** built from steel members (4 m pieces), a 6 m tower needs bracing and adds 10 to 20 members and the optimiser must find it; given by the level (fixed anchors high up, like pier tops), it's drawn as scenery and the lesson stays the cables. *Probed above with given towers.*

## Answers so far (the user, 2026-12-17; recorded here, not yet "approved criteria")
- **D1:** the ID is **M18**. The number of slices is decided after the other decisions.
- **D2 revised:** the pack gets **8 to 10 levels**, not six. The user likes the six and wants more. Candidates for the extra levels are in the question list (numbers 2a and 2b).
- **D3 (32 m, about 120 joints), D4 (stone's numbers and look), D5 (the sturdier one-way loop), D6 (build below the road on the stone arch), D7 (the train, slate green), D14 (ship channel), D15 (conditions later), 19 (headings "First bridges" and "Suspension"), 20 (Next at the pack's last level shows "Bridge book")**: agreed as recommended.
- **Second batch (2026-12-17):** **D9 (cards) agreed**, with an addition: each card also has **an extra line naming more examples of the same type of bridge** (names and countries only, each one checked against a page; the candidates are in `docs/ideas/m18-bridge-facts.md`). The user chooses the main example for each card later. **D10 (bridge book): yes. 21 (card facts): yes. D11 (Next stays within a pack, "Bridge book" at the pack's last level): agreed.**
- **D10 unlock rule revised by the user:** the pack opens only after the player has earned a star on **at least 8 of the first ten levels** (not 5). Reading to confirm: "8 levels" means eight levels with a star, in any order, so levels 1 to 8 are enough and levels 9 and 10 are never required. The lock line becomes "Get a star on any 8 levels above to open these. You have 3 of 8." The unlock moment line stays ("New: Bridges of the world is open").
- **Third batch (2026-12-17):** **D8 agreed** (no sag limit; leave it out). **D12 agreed** (compact references at build time). **12a agreed** (the single-file limit may rise, for example by 25 KB, if the measured size needs it; the user gives the final word once measured). **D16 agreed** (lifting or swing bridge left for later). **D17 agreed** (long levels calibrated from the reference and known designs only). **22a agreed** (a build chat marks M14 `done`; planning doesn't edit `tests/milestones.json`). **22b agreed** (the planning branch is fast-forwarded to this session's branch).
- **Fourth batch (2026-12-17):** the architect's questions **23 to 28 agreed as recommended**, with **27 = no namespace** (IDs unique across packs, checked, never renamed). Details in `docs/architecture/2026-12-level-packs.md`, "The user's decisions".
- **Fifth batch (2026-12-17): toolbar (18) = a pack-scoped toolbar (option 1).** Levels 1 to 10 keep today's toolbar exactly (four material buttons, unavailable ones greyed with "Locked on this level"; Stone doesn't appear on them). Pack levels show **only the level's own materials**, set by a flag on the pack (for example `PackDef.toolbar: 'own-materials'`). A guard test checks the iPad (1024 x 768, touch) toolbar is at most two rows on every pack level. No earlier test is revised. This replaces the design check's recommendation (item 12 of `docs/design/m18-pass1-check.md`: hide for every level), because it would have changed levels 1 to 10 and about six test files.
- **Sixth batch (2026-12-17): D13 agreed: the level gives the towers** (fixed anchors high above the deck, a tower body drawn as scenery, not selectable, no price; the build area excludes the tower footprint). The cable-stayed lesson check (`no-cable` at least 10% dearer, or no design) is still to be probed in pass 2.
- **Seventh batch (2026-12-17): 2a agreed** (add the covered wooden truss, the tied arch on soil and the steel arch: nine levels) and **2b agreed as recommended** (no tenth level for now; the short rail bridge waits for a probe of its lesson). Proposed order: 1 Stone arch, 2 Covered wooden truss, 3 Stone viaduct, 4 Tied arch, 5 Railway truss, 6 Steel arch, 7 Cable-stayed, 8 Cantilever, 9 Suspension.
- **Materials per level (the user asked, 2026-12-17):** a pack level shows only the materials its level file lists (pack-scoped toolbar), and Road is always among them (wheels only roll on Road). **Proposed starting lists, to be probed in pass 2 (they change the cheapest answer, the budget, the stars and the lesson check):** 1 Stone arch: Road, Stone, Wood. 2 Covered truss: Road, Wood. 3 Stone viaduct: Road, Stone, Wood (+ piers). 4 Tied arch: Road, Steel, Wood. 5 Railway truss: Road, Steel. 6 Steel arch: Road, Steel. 7 Cable-stayed: Road, Steel, Cable. 8 Cantilever: Road, Steel. 9 Suspension: Road, Steel, Cable. Risk: on Cable-stayed, steel alone may reach the tower tops, so the `no-cable` check must be probed.
- **All decisions answered.** Next: slices, then pass 2 (the criteria).

## Design check and measurements (2026-12-17)
Full text: `docs/design/m18-pass1-check.md` (18 verdicts; mock-up `docs/design/mockups/m18-pack.html`). Measured on scratch levels: a 32 m level opens at **18.8 px/m on the iPad** and 24.4 on the laptop (Heavy river: 25.8 on the iPad), the touch snap radius there is **1.49 m** (wider than the 1 m grid), and a 32 m box truss of 111 joints and 275 members draws in **10.4 ms mean, 16.2 ms p95** with the iPad canvas slowed 4x, against 6.1 to 7.3 ms for Heavy river on the same machine (1.5 to 1.7 times, about 7 ms on M14d's machine). Findings that change pass 1: a fifth material button makes the iPad toolbar three rows on every level (show only the level's materials); the card sits beside the result panel; card year and span are short phrases; add an "unlock moment" line; "Bridge book" replaces Next at the pack's last level; the train says "the train". Seven design questions are folded into the list sent to you (numbers 18 to 22 below).

## Architecture note (2026-12-17, the architect agent)
Full text: `docs/architecture/2026-12-level-packs.md`. Recommendation (**Option B**): keep `LEVELS` and `BUNDLED_LEVEL_JSON` as the main ten, and add a pack registry (`src/levels/packs.ts`, one folder per pack, `src/levels/world/`) with each pack's own order, unlock rule (D10 as data, `PackDef.opensWhen`), lesson and run tables and determinism fingerprints. Level IDs stay global and the save doesn't change. *Measured:* 87 test files read the level list (53 acceptance); appending one level to the one list failed 3 unit tests and about 56 acceptance logic tests (M11 44 of 75, M14 11 of 180, M15 1), so Option A means revising about 60 tests. A pack-only change under B re-runs `npm test`, `validate-levels --pack`, `lessons --pack`, `--only M18`, `build:single` with AC-M14-27, and the pack's fingerprints; it doesn't re-run M2 to M16 acceptance or e2e. M18a's own "packs" step is shared code and re-runs the browser milestones once. Changes to D10 to D12 are in section 8 of the note; the calibration strip regex skips sub-folders, so it needs a one-line fix (otherwise pack levels ship about 5.6 KB of `calibration` each). A run-time extension bundle (Option C) is not recommended now (REQUIREMENTS §14.2 bans run-time file loads). Answers are in the question list under numbers 23 to 28.

## Decisions for you (recommendation first)
- **D1. ID and slices.** Recommended: **M18**, in three slices: M18a stone and the first level (with the pack on screen), M18b the train, the viaduct and the cards, M18c long spans. Or: cards first (they need no physics).
- **D2. Levels and order.** Recommended: the six in the table (Stone arch, Stone viaduct, Railway truss, Cable-stayed, Cantilever, Suspension over shipping). Or: five, dropping the Stone viaduct; or seven, adding a quiet level (a short rail bridge) before the Cantilever.
- **D3. Largest span.** Recommended: **32 m** and about 120 joints at most. Or: 40 m (cantilever only), after the iPad frame time is measured.
- **D4. Stone's numbers and look.** Recommended: named **"Stone"**; tension 0, compression **200 kN**, EI 80, **150 kg/m**, **$30/m**, 2 m (probed on a 12 m arch); a warm grey block look `(check in play-test)`. Or: heavier stone (250 kg/m) with a deeper arch (to be probed).
- **D5. The one-way member loop.** Recommended: a sturdier loop for cables and stone together (step back on a mechanism; a cap scaled to the number of one-way members), with tests that static and simulation agree. Or: keep today's loop and limit stone levels to 12 m.
- **D6. Stone arch: where you can build.** Recommended: **only below the road** (the road on top, as on a stone bridge), so the arch is the cheapest answer. Or: anywhere, if pass 2's probe shows the arch still wins by 10%.
- **D7. The train.** Recommended: a locomotive (12 t) and two wagons (8 t), 4 axles each, the convoy gap of 3 m; only on the Railway truss and maybe the Cantilever. Or: one long rigid vehicle.
- **D8. A sag limit for the railway level.** Recommended: **leave it out** (`PeakDeflection` isn't built; the train's length is the lesson). Or: add it as a slice.
- **D9. Bridge cards.** Recommended: a `card` field in the level JSON (about 0.4 KB each); shown from the result panel after your first pass ("About the real bridge"), and collected in a **bridge book** on the level select, showing passed levels' cards; no save change (a card is yours once the level has a star) `(check in play-test)`. Or: a separate table; or no book.
- **D10. Unlock rule.** Recommended: **the pack opens once 5 levels of the first pack have a star** (any five; never needs levels 9 or 10); inside the pack, as today. Or: once level 8 (Heavy river) is passed; or open from the start.
- **D11. Next button.** Recommended: Next stays within a pack (no Next after a pack's last level). Or: Next runs on into the next pack.
- **D12. Size fix.** Recommended: **compact references at build time** (about −62%). Or: raise the limit; or no references (loses hints 3 and 4).
- **D13. Towers.** Recommended: **given by the level** (fixed anchors, drawn as towers). Or: built from members.
- **D14. Ship channel.** Recommended: a keep-clear box from the water up to a clearance height, refused with a message ("Keep the ship channel clear") `(check in play-test)`; only on the Suspension level.
- **D15. Conditions later.** Recommended: keep these levels' format ready for M17's ladder; the train is the ladder's top rung on the railway levels only; no calibration for conditions now.
- **D16. Moving supports.** Recommended: **leave the lifting or swing bridge for later** (its own milestone, with `LoadModifier`).
- **D17. Calibration of long levels.** Recommended: calibrate from the reference, templates and known designs only (no mesh); store the results; `calibrate-check` re-runs them outside the acceptance job.

## Risks and dependencies
- **The stone loop (D5)** is the largest risk: today's loop calls a stable stone arch a mechanism and would throw on longer ones.
- **Lessons not yet probed:** Stone viaduct, Railway truss (needs a `locomotive-only` run the optimiser doesn't support), Cable-stayed (no-cable), Cantilever's shape, Suspension (needs the channel).
- **Bridge facts:** none written here; another agent checks them; you confirm any it can't.
- **Older copies of the game:** low risk. The progress save keeps designs as they are (`readRecord` doesn't check them), and stone is only allowed on the new pack's levels, which an older copy doesn't have, so it never opens a stone design (`parseDesign` would reject one: `Member … has unknown material "masonry"`). No save format change is planned. Pass 2 adds a test that an older save loads unchanged.
- **M14** is treated as signed off; `tests/milestones.json` may still say in progress until a build chat marks it done.
