# M18: Bridges of the world (working title)

**Status:** **M18a pass 2 draft, for approval** (2026-12-17). Full criteria for slice M18a only, split in two (M18a1 the pack foundation, M18a2 stone and the Stone arch), with probes. Slices M18b to M18d are one-line lists. Nothing here is approved yet, so criterion IDs may still be renumbered before approval. `tests/milestones.json` doesn't list M18 (leave it unlisted until criteria are approved).
**Goal:** a second pack of nine levels, each **inspired by** a real bridge type at a real kind of site. After you pass one, a **bridge card** names a real bridge of that type (slice b). The game's own M14 style; no photos or logos.
**Builds on:** M6 (levels, progress, unlocking), M8 (hints, reference), M9 (diagnosis cards), M10 and M11 (validation, calibration, restricted runs, AC-M11-15), M12 (touch), M13 (fixed layout, result panel), M14 (looks, the size limit AC-M14-27), M15 (lesson check, known designs, 10% and 15% rules), M16 (pier slots, `riverbed`, test-build level overrides).
**Out of scope (whole milestone):** levels 9 and 10 (nothing changes; no document shows their designs); a tenth pack level; a sag limit; moving supports (a lifting or swing bridge); conditions (M17 is parked); stone in the sandbox (the sandbox keeps today's four materials); feel, sound and family features.

## Slices (agreed 2026-12-17)
The nine levels, in play order: 1 Stone arch, 2 Covered wooden truss, 3 Stone viaduct, 4 Tied arch, 5 Railway truss, 6 Steel arch, 7 Cable-stayed, 8 Cantilever, 9 Suspension.

- **M18a: the pack foundation, stone and level 1.** Too big for one slice of 6 to 8 criteria (16), so it's split. Both halves can be built by one build chat in turn; M18a1 is checked with a test-only fixture pack, and the play-test comes after M18a2.
  - **M18a1: level packs (foundation)**, AC-M18-01 to 08 (below).
  - **M18a2: stone and the Stone arch**, AC-M18-09 to 16 (below).
- **M18b: the train, bridge cards and the bridge book, Stone viaduct and Railway truss** (planned, one line each):
  - AC-M18-17 `[Logic]` the train: `locomotive` and `wagon` vehicles, a convoy through `vehicles` (no schema change); static and simulation over 12 axles.
  - AC-M18-18 `[Browser]` the train's looks (slate green `#446655`), result text "the train", the sandbox picker offers it.
  - AC-M18-19 `[Logic]` a `card` field in the level JSON: name, place, year phrase, span phrase, why, more examples; validated; "Inspired by a real bridge".
  - AC-M18-20 `[Browser]` the card beside the result panel on the first pass; "About the real bridge" afterwards.
  - AC-M18-21 `[Browser]` the bridge book on the level select; "Bridge book" replaces Next at a pack's last level.
  - AC-M18-22 `[Logic]` Stone viaduct level (pier slots and stone; lessons to be probed).
  - AC-M18-23 `[Logic]` Railway truss level (the train; a `locomotive-only` run).
  - AC-M18-24 `[Manual]` play-test of M18a and M18b, and the card facts.
- **M18c: Covered wooden truss, Tied arch, Steel arch** (no new engine features):
  - AC-M18-25 `[Logic]` Covered wooden truss level. AC-M18-26 `[Logic]` Tied arch level. AC-M18-27 `[Logic]` Steel arch level. AC-M18-28 `[Browser]` the three by touch at 1024 × 768 (toolbar, framing). AC-M18-29 `[Manual]` play-test.
- **M18d: given towers, the ship channel, Cable-stayed, Cantilever, Suspension:**
  - AC-M18-30 `[Logic]` given towers. AC-M18-31 `[Logic]` the ship channel rule and its messages. AC-M18-32 `[Browser]` towers and channel drawn, the refusal by touch. AC-M18-33 `[Logic]` Cable-stayed level. AC-M18-34 `[Logic]` Cantilever level. AC-M18-35 `[Logic]` Suspension level. AC-M18-36 `[Browser]` frame time of the largest level (AC-M14-26's method). AC-M18-37 `[Manual]` play-test.

---

## M18a1: Level packs (foundation)
**Goal:** the game can hold a second pack without changing the first ten levels or their tests. You see one level select with a section per pack; the second pack opens once you have a star on any 8 of the first ten levels.
**Scope:** the pack registry (the architect's Option B), unlocking, Next, the level select sections, the result panel's unlock line, the pack-scoped toolbar, tools, the build transform (calibration strip in sub-folders, compact references). **Not in M18a1:** stone and the Stone arch (M18a2). In M18a1 the `world` pack is registered with **no levels**, and a pack with no levels shows no section, so the shipped game looks exactly as today. The browser tests use a test-only fixture pack (see Conventions).

**Conventions (M18a1):**
- **Files.**
  - `src/levels/index.ts`: unchanged in meaning. `BUNDLED_LEVEL_JSON` and `LEVELS` stay the main pack: the same ten levels in the same order. Its comment says so.
  - `src/levels/world/index.ts` (new): `WORLD_LEVEL_JSON: readonly unknown[]`, the pack's raw JSON in play order (empty in M18a1). The pack's level files live beside it (`src/levels/world/<level-id>.json`).
  - `src/levels/packs.ts` (new):
    ```ts
    export interface OpenRule { starsInPack: string; count: number }
    export interface PackDef {
      id: string;                    // the level JSON's `pack` value: 'main', 'world'
      title: string;                 // the heading: 'First bridges', 'Bridges of the world'
      raw: readonly unknown[];
      levels: readonly LoadedLevel[];
      opensWhen: OpenRule | null;    // null: always open
      toolbar: 'all-materials' | 'own-materials';
    }
    export const PACKS: readonly PackDef[];   // [main, world], in that order
    export const ALL_LEVELS: readonly LoadedLevel[]; // main's ten first, then world's, so indices 0 to 9 are unchanged
    export function packOf(levelId: string): PackDef | null;
    export function packOpen(pack: PackDef, progress: Progress): boolean;
    export function levelOpen(levelId: string, progress: Progress): boolean;
    export function packProgress(pack: PackDef, progress: Progress): { have: number; need: number } | null; // null for an always-open pack
    ```
    `main` = `{ id: 'main', title: 'First bridges', opensWhen: null, toolbar: 'all-materials' }`; `world` = `{ id: 'world', title: 'Bridges of the world', opensWhen: { starsInPack: 'main', count: 8 }, toolbar: 'own-materials' }`. The title is a working title: renaming it is a one-line change.
  - `src/levels/world/checks.ts` (new): the pack's `LESSONS` and `RESTRICTED_RUNS` rows (empty in M18a1). `src/validation/lessons.ts` gains `lessonsFor(levelId)` and `src/validation/restricted.ts`'s `runsFor(levelId)` looks in the pack tables too. The existing `LESSONS` and `RESTRICTED_RUNS` stay main-only.
- **Progress** (`src/storage/progress.ts`): no save change (key `bridge-game.progress`, version 1). New `unlockedIn(order: readonly string[], id: string): boolean`, with today's rule applied to `order`. `unlocked(id)` stays exactly as today (`unlockedIn(this.levelIds, id)`).
- **Game** (`src/game.ts`): `Place = { kind: 'level'; index }` indexes `ALL_LEVELS`. `levelList()` returns every pack's levels in display order (main first), each entry with today's fields plus `pack: string` and `number: number` (its place within its pack, from 1). `ResultInfo` gains `packOpened: string | null` (the title of a pack this result opened, or null).
- **Level select DOM:** one section per pack with at least one level: `data-testid="level-pack"`, `data-pack="<id>"`; its heading `data-testid="level-pack-title"`; for a locked pack, a line `data-testid="level-pack-lock"`. Tiles keep `data-testid="level-tile"` and every attribute and child they have today (including `level-tile-assisted`); `.level-number` counts within the pack.
- **Result panel DOM:** the unlock line `data-testid="result-pack-opened"`, in the left column under the cost lines.
- **Top bar and result title:** for a level outside the main pack, a small label `data-testid="level-pack-label"` with the pack's title beside "Level n · name" `(check in play-test)`.
- **Test hooks** (`src/testing/test-hook.ts`): `getProgress()` returns the new `levelList()` (with `pack` and `number`); new `getPacks(): { id: string; title: string; open: boolean; have: number | null; need: number | null; levels: string[] }[]`; `getResult()` gains `packOpened`.
- **Test-only fixture pack:** test builds read `window.__bridgePackOverrides?: Record<string, unknown[]>` (set by an init script, as M16a's `__bridgeLevelOverrides`) to replace a pack's raw levels; production builds drop it with the test hook (AC-M2-14). M18a1's browser tests use a fixture pack `world` of two levels: copies of First crossing with IDs `world-fixture-1` and `world-fixture-2`, `pack: "world"`, and `materials: ["road", "wood"]`.
- **Tools** (`tools/lib/levels.ts`, `validate-levels`, `lessons`, `optimize-level`): `loadEntries({ pack?: string; allPacks?: boolean; dir?; level? })`; files are found in `src/levels/` and its sub-folders; numbering is within each pack. `--pack <id>` and `--all-packs`; **the default stays the main pack**, so AC-M10-13's output is unchanged. `--level <id>` finds a level in any pack. CI's "Validate levels" step runs `validate-levels --all-packs` (a workflow change for the build chat).
- **Build** (`vite.config.ts`, `tools/lib/strip-calibration.ts`): the level-file pattern reaches sub-folders: `/[\\/]src[\\/]levels[\\/](?:[^\\/]+[\\/])*[^\\/]+\.json$/`. The same transform strips `calibration` and writes `reference` in the compact form below. Source files, tests and tools keep the full form.
- **Compact reference form** (shipped builds only): `{ j: [x, y][], m: [a, b, k][], J?: string, M?: string, p?: string[] }`.
  - `a` and `b`: a joint's index in `j` (a number), or an anchor or pier-slot ID (a string).
  - `k`: a material code: `r` road, `w` wood, `s` steel, `c` cable, `m` masonry (M18a2).
  - `J` and `M`: the joint and member IDs, space-separated, only when they aren't `J1, J2, …` and `M1, M2, …` in order. `p`: the design's `piers`, if any.
  - `src/core/level-schema.ts` gains `expandReference(raw)`, applied by `loadLevel` before validation when `reference` has a `j` key.

### Criteria (M18a1)

#### The registry
- **AC-M18-01** `[Logic]` (§11 Level packs, §14). **A pack registry beside the main ten.**
  - `LEVELS` and `BUNDLED_LEVEL_JSON` hold exactly the ten main levels, in today's order (AC-M11-01's IDs and names).
  - `PACKS` is `[main, world]`. `ALL_LEVELS` is main's ten followed by world's levels; `ALL_LEVELS[i] === LEVELS[i]` for i = 0 to 9.
  - `packOf(id)` returns the pack a level is listed in; null for an unknown ID. Every level's JSON `pack` equals its pack's `id`.
  - **IDs are unique across packs.** A unit test checks every pack. `validate-levels --all-packs` fails a level whose ID is used in more than one pack with `id: "<id>" is used in more than one pack (<pack>, <pack>)`, and a level whose `pack` differs from the pack it's listed in with `pack: "<value>" doesn't match the pack it's listed in ("<id>")`.
  - **Guard:** a unit test fails if any file under `tests/acceptance/m02` to `m16`, `tests/integration`, `tests/e2e`, or any unit test written before M18 imports `src/levels/packs` or `src/levels/world`. (The earlier tests then provably don't depend on the pack.)
  - **Level-list helpers:** M14's, M11's and M15's per-level helpers that M18 reuses take a level list as an argument, so M18's own tests can run them over the world pack (from M18a2).

#### Unlocking and saves
- **AC-M18-02** `[Logic]` (§2, §11). **The second pack opens after 8 stars in the first.**
  - A pack with `opensWhen: null` is always open. `world` is open when at least **8** levels of `main` have at least one star, earned **with or without help** (`stars(id) >= 1`, the value unlocking uses today). Any eight count; levels 9 and 10 count if they have stars but are never needed.
  - Inside an open pack, the order works as today, within the pack: its first level is open; each later one needs a star on the one before it **in the same pack**; a level with saved stars of its own is always open, even if its pack is closed (AC-M11-15's rule, carried over to every pack).
  - The main pack's unlocking is unchanged: `unlocked(id)` gives exactly today's answers for the ten main levels.
  - `packProgress(world, p)` is `{ have, need: 8 }`, where `have` counts main levels with a star (it can pass 8).
  - Table (fixture saves in `tests/fixtures/progress/`, one per row):

    | Save | world open? | `have` |
    |---|---|---|
    | none (fresh) | no | 0 |
    | stars on main levels 1 to 7 | no | 7 |
    | stars on main levels 1 to 8 | yes | 8 |
    | stars on main levels 3 to 10 (8 levels, not 1 or 2) | yes | 8 |
    | stars on 7 main levels and on `world-fixture-2` | no; `world-fixture-2` itself is open (own stars) | 7 |
    | a save made before M18 with all ten starred | yes | 10 |

  - **Older saves:** a save written before M18 loads with every star, hint count, best and last design unchanged (deep-equal), and saves records for IDs the game doesn't know (as today). Saving after M18 adds no new top-level keys. *Probed 2026-12-17:* `parse` in `progress.ts` keeps unknown IDs' records (read, not run).

#### Game flow
- **AC-M18-03** `[Logic]` (§2). **Next, titles and the unlock moment.**
  - `canGoNext` is true only when the next entry of `ALL_LEVELS` is in the **same pack** and is open. So Last crossing never offers Next into the second pack, and a pack's last level offers no Next.
  - `levelTitle(place, level, ALL_LEVELS)` gives "Level 1 · <name>" for the first level of the second pack (numbering within a pack, as `level-title.ts` already does).
  - `levelList()` lists main's ten first (numbers 1 to 10), then the second pack's levels (numbers from 1).
  - `packOpened`: after a run whose recorded result raises `have` from 7 to 8 (the pack opens at that moment), `ResultInfo.packOpened` is `'Bridges of the world'`; on every other result it's null. So it shows once: not on a replay, not on a later pass, not when an older save already had 8, and not in the sandbox.
  - Opening a level of a closed pack through `openLevel(i)` does nothing (as for a locked main level today).

#### What you see
- **AC-M18-04** `[Browser]` (§2, §11; M12). **One level select, a section per pack.**
  - Sections in order: "First bridges" with the ten main tiles, unchanged (same order, numbers 1 to 10, same attributes), then "Bridges of the world" with the pack's tiles numbered from 1.
  - While the pack is closed: its tiles show their names, locked, with the lock icon (as a locked main tile does today); under the heading, the line **"Get a star on any 8 levels above to open these. You have 3 of 8."**, with the count from `have` (0 to 7) `(check in play-test)`. Tapping a locked tile does nothing.
  - Once open: no lock line; the first tile is open; the rest follow AC-M18-02.
  - A pack with no levels has no section (so the shipped M18a1 build looks as today).
  - **iPad landscape (1024 × 768, DPR 2, touch):** every tile and button is at least 44 × 44 px, nothing is cut off, and the two sections are reachable: if the card is taller than the screen, the tile grid scrolls inside the card (the M18 design check measured the locked card at 637 px, so with one pack level it should fit; target, measured in the test).
  - *Tests use the fixture pack* (Conventions).
- **AC-M18-05** `[Browser]` (§2; M13). **The result panel.**
  - When `packOpened` is set, the panel shows **"New: Bridges of the world is open"** (`result-pack-opened`) in its left column, and the buttons don't move `(check in play-test)`. The Level select button keeps its label.
  - On the second pack's levels, Next level goes to the next level **of that pack**. At a pack's last level there's no Next level button; Back to build is the main button and Level select is there, exactly as at Last crossing today. (M18b replaces this with "Bridge book".)
  - The top bar and the result title read "Level 1 · <name>", with the pack label beside them on the second pack's levels `(check in play-test)`.

#### The toolbar
- **AC-M18-06** `[Logic]` + `[Browser]` (§3, §6; M12, M13). **A pack-scoped toolbar.**
  - New pure function `toolbarMaterials(level, pack): MaterialId[]` (in `src/ui/toolbar.ts` or a DOM-free helper):
    - `all-materials` (main): exactly today's list, `['road', 'wood', 'steel', 'cable']`, with the level's unavailable ones disabled and titled "Locked on this level" as today. Main levels never show a fifth button.
    - `own-materials` (world): only the level's `materials`, in material-table order, with Road always first.
  - Levels 1 to 10 and the sandbox: the toolbar's DOM is unchanged (same buttons, order, titles and states). No earlier test changes.
  - **Guard (browser):** on every second-pack level at 1024 × 768 with touch, the toolbar is at most **two rows** (its height at most two button rows, as measured on Heavy river today: 96 px in the M18 design check) and every material button is at least 44 × 44 px. In M18a1 this runs on the fixture pack; from M18a2 on every world level.

#### Tools and the build
- **AC-M18-07** `[Logic]` (§12). **Tools by pack.**
  - `validate-levels`, `lessons` and `optimize-level` (including `--check`) take `--pack <id>` and `--all-packs`; with neither, they work on the main pack and their output is unchanged (AC-M10-13, AC-M15's `lessons` output).
  - With `--pack world`, levels are numbered within the pack ("Level 1 (<id>)"). `--level <id>` finds a level in any pack. An unknown pack: exit 2 with `no pack with the id "<id>"`.
  - `--all-packs` checks every pack, plus ID uniqueness and the `pack` match (AC-M18-01).
  - `npm run lessons -- --pack world` reads `lessonsFor` and the pack's stored restricted results.
  - `--dir <folder>` keeps working as today (a folder is one list, numbered by file name).
- **AC-M18-08** `[Logic]` (§14.2, §14.3; AC-M14-27). **The build: sub-folders and compact references.**
  - The shipped builds strip `calibration` from every level file in `src/levels/` and its sub-folders (a test runs the plugin's transform on a sub-folder path).
  - **Round trip:** for every level of every pack, `loadLevel(JSON.parse(compactLevelJson(text)))` deep-equals `loadLevel(JSON.parse(text))` minus `calibration`. Also for a design with non-sequential IDs (First crossing's `T1`…), with piers (Heavy river), and with an empty reference list.
  - `loadLevel` still accepts the full form, and its messages for a bad full-form reference are unchanged.
  - **Size:** `dist-single/bridge-game.html` stays within AC-M14-27's limit (370,143 bytes). *Target after M18a1:* at most **313,000 bytes** (the compaction saves about 11.5 KB; the registry, sections and unlock add an estimated 1.5 to 3 KB).
    - *Probed 2026-12-17:* `vite build --mode single` on a scratch worktree at this branch's `HEAD` → **322,731 bytes**; with the compact form above (joint indices, material codes, ID lists only when not sequential; no unpack code yet) → **311,230 bytes (−11,501)**. Keeping joint IDs as strings saved only 8,061 (314,670), because no main reference has sequential joint IDs. The unpack code is an estimate (0.3 to 0.5 KB), not measured.
  - Determinism: the compact form changes no number: the main levels' determinism fingerprints and M13/M14 baselines are unchanged (checked once, see "What the build chat re-runs").

### Implementation tests expected (M18a1)
- **Unit:** `packs.ts` (order, `ALL_LEVELS`, `packOf`, uniqueness, the guard), `Progress.unlockedIn` and the open rule (the table in AC-M18-02), `canGoNext` across a pack boundary, `packOpened` once, `toolbarMaterials`, `expandReference` and `compactLevelJson` round trip, the strip pattern on sub-folder paths, `loadEntries` with `pack` and `allPacks`.
- **Integration:** game loop with the fixture pack: pass to the eighth star, `packOpened` set once; Next inside the fixture pack; no Next at its last level.
- **E2E:** none new (WF-11 is revised in M18a2, when the shipped pack first has a level).

### Manual sign-off (M18a1)
None on its own: M18a1 changes nothing you can see in the shipped game. Its manual checks are folded into M18a2's.

*CI time budget (M18a1, estimate):* about **2.5 minutes** of new tests: about 6 unit files (under 10 s together) and 4 or 5 browser tests (level select by touch, the lock line and count, the unlock line, Next in a pack, the toolbar guard) at 15 to 30 s each, plus the `--all-packs` tool tests (about 20 s; they spawn the tools). No acceptance job grows past about 20 minutes.

---

## M18a2: Stone and the Stone arch
**Goal:** a new material, Stone, that is cheap and strong when squeezed but can't pull; and the second pack's first level, Stone arch, where you build below the road.
**Scope:** stone in the material table, the static solver's one-way loop (cables and stone together), the simulation, stone's look and Force Analysis wording, a diagnosis card, the Stone arch level (calibration, lesson check, wrong attempt), its tests by touch, and the one-time revisions of earlier tests that adding a fifth material and a shipped second-pack level force.

**Conventions (M18a2):**
- **Material** (`src/core/materials.ts`): `MATERIAL_IDS = ['road', 'wood', 'steel', 'cable', 'masonry']` (appended). New constant `MAIN_MATERIAL_IDS = ['road', 'wood', 'steel', 'cable'] as const` (the main pack's toolbar list; AC-M18-06 uses it). Entry: `masonry: { id: 'masonry', name: 'Stone', tensionCapacity: 0, compressionCapacity: 200, bucklingStiffness: 80, axialStiffness: 300_000, massPerMetre: 150, costPerMetre: 30, maxLength: 2, colour: '#c2b49c', deck: false }`. (`axialStiffness` wasn't among the agreed numbers: 300,000 kN is what the probes used; it's a target, ±50%, to be confirmed by the build's probes.)
- **One-way members:** a member whose material has `compressionCapacity` 0 (cable: it can only pull) or `tensionCapacity` 0 (stone: it can only push). Helper `oneWay(material): 'pull-only' | 'push-only' | null` in `src/physics/static/capacity.ts` (DOM-free); every rule that today says `material === 'cable'` for slackness uses it.
- **Solver counters (for tests):** `src/physics/static/solver.ts` exports `solverStats(): { solves: number; iterations: number; maxPerSolve: number }` and `resetSolverStats()`.
- **The iteration cap:** `25 + 4 × (number of one-way members)` per solve. Reaching it throws the error it throws today ("Cable slack iteration did not converge").
- **Looks** (`src/render/looks.ts`): `MATERIAL_LOOKS.masonry = { fill: '#c2b49c', details: { mortar: '#7a6a55', highlight: '#d8ccb6' }, widthM: 0.30, minPx: 5.5, capPx: 18, pattern: 'mortar' }` (from the M18 design check, item 11; `capPx` 18 is a target `(check in play-test)`). Mortar lines across the member every 0.5 m, at least 8 px apart (fewer lines when zoomed out), alternate ones offset; square ends.
- **Diagnosis:** no new `RuleId`. The `mechanism` rule gains the variant `'stone-cant-pull'` (`Rule.variant`), so `RULES` and AC-M9-09's order are unchanged. Helper `stoneThatWouldPull(level, design): string[]` in `src/learning/diagnosis/context.ts`: the stone members in tension when the design is solved under its own weight with **stone able to pull and cables able to push**.
- **Restricted runs:** `RESTRICTED_RUN_IDS` stays the main nine (AC-M11-14 unchanged). New `PACK_RUN_IDS = ['no-masonry'] as const` in `src/core/level.ts`; `RestrictedRunId` covers both lists; the schema accepts both in `calibration.restricted`. `runOptions(level, 'no-masonry')` = `{ materials: level.materials without masonry, start: 'reference' }` (the reference made to fit: stone members become wood; never the mesh, D17). The pack's `RESTRICTED_RUNS` row: `'stone-arch': ['no-masonry']`.
- **Level file:** `src/levels/world/stone-arch.json`; `WORLD_LEVEL_JSON = [stoneArch]`.
- **Fixtures:** `tests/fixtures/levels-wrong/stone-arch.json` (the wrong attempt), `tests/fixtures/known-designs/stone-arch.json` (M15 format), `tests/fixtures/stone/` (the solver fixtures in AC-M18-10 and 11), `tests/fixtures/determinism/hashes-world.json` and a world case list.
- **Test hooks:** `getAnalysis()` member entries for stone report `state: 'slack'` with `oneWay: 'push-only'`; `getDrawnStructure()` reports stone members' `pattern: 'mortar'`.

### Criteria (M18a2)

#### Stone, the material
- **AC-M18-09** `[Logic]` (§6). **Stone in the material table.**
  - `MATERIALS.masonry` holds exactly the entry in Conventions; `isMaterialId('masonry')` is true; `MATERIALS.masonry.name` is "Stone".
  - Capacities: tension 0; compression `compressionCapacity(masonry, len)` = min(200, π²·80/len²), so crushing governs up to about 1.99 m (π²·80/200 = 3.95 m², √ = 1.99 m) and buckling just below 2 m. (Within 2 m both are close; a test checks both values at 1 m and 2 m: 200 kN and 197.4 kN.)
  - A design with a `masonry` member parses (`parseDesign`), and is refused on a level whose `materials` don't list it, with the editor's existing message for a material the level doesn't allow.
  - The sandbox's materials are unchanged (four, no Stone).
  - *Probed 2026-12-17* (scratch worktree, the entry above): the Stone arch reference crosses (AC-M18-14). At 250 kg/m and 150 kN (pass 1) the 12 m arch crushed under its own weight; at the agreed numbers it doesn't.

#### The static solver
- **AC-M18-10** `[Logic]` (§4, §9; M4, M5; D5). **A sturdier one-way loop, for cables and stone together.**
  - **The rule (mirror of a cable):** a stone member that would pull is slack (force 0); a slack stone member that would be squeezed comes back. A cable keeps today's rule.
  - **The returned state is consistent:** every active cable has tension ≥ 0, every active stone member compression ≥ 0 (force ≤ 0), every slack cable would not stretch and every slack stone member would not shorten (each to the solver's existing tolerances: 1e-9 × the largest force, 1e-12 m).
  - **How (probed, not required):** each step switches every one-way member on or off by its own sign at once; if a step's set is a mechanism or repeats an earlier set, it falls back to the one-at-a-time loop from all members on, which **steps back** (keeps a member and tries the next) when a drop makes a mechanism. The build may use another method if every bullet here holds.
  - **The false-mechanism fixture** (`tests/fixtures/stone/false-mechanism.json`): a Stone arch variant with springing anchors at y = −1.75; ring joints at x = 1 to 11 with y = −1.25, −1.0, −0.75, −0.75, −0.5, −0.5, −0.5, −0.75, −0.75, −1.0, −1.25; a stone ring from A3 to A4; road joints every 1 m; wood posts; stone diagonals in both directions where they're at most 2 m. The static envelope says **stable**, governed by a member at 85 to 91%, and the simulation wins.
    - *Probed 2026-12-17:* `stonearch.ts arch` (E=1.75, crown 0.5, snap 0.25) with **today's loop** → "NOT stable" at vehicle positions s = 0.37 to 0.39 and 0.67 to 0.71 (17 members dropped), while the simulation **wins** (6.00 s); with the new loop → **stable, governs M13 88%**, simulation wins. This is the case D5 was about.
  - **Order doesn't matter:** for each fixture, solving with the members listed in 5 seeded random orders gives the same `stable`, the same slack set and forces equal to within 1e-9 kN.
  - **The main levels don't change:** on every stored main-level design (each level's reference, `calibration.design`, every `calibration.restricted` design, and the known designs), the static envelope's result is identical bit for bit to today's.
    - *Probed 2026-12-17:* `cmp.ts old pdas` → **35 of 35 designs identical** (JSON equality); time 302 ms old, 277 ms new (with a warm start: 346 / 315).
  - **Never throws** on any fixture in this milestone, and no solve reaches the cap.
  - **Guards:** no division of 0 by 0: a slack stone member's `capacity` is its compression capacity and its utilisation 0; the envelope's utilisation for a stone member in tension is 0, not NaN (`envelope.ts`, the line that divides by the tension capacity).
  - **Time (targets, Node, one core):** the Stone arch reference's envelope at most 250 ms; each wrong attempt's at most 1.5 s.
    - *Probed 2026-12-17:* `iters.ts` → reference 44 to 49 ms (100 to 113 iterations, at most 3 per solve) with any of the loops; stone-posts wrong attempt 74 ms (old loop) to 192 ms (new loop with fall-back; 541 to 1,513 iterations); all-stone 48 to 313 ms (547 to 3,930 iterations). On a pass-1 24 m two-ring stone mechanism the new loop took 3.9 s, so **a 24 m stone level (Stone viaduct, M18b) needs this re-measured**; a warm start from the dead-load set halved iterations on some shapes (1,204 → 380 on the pass-1 12 m arch) and is an option for the build.
- **AC-M18-11** `[Logic]` (§5; M5). **The simulation: stone never pulls.**
  - In the simulation a stone member's force is never above 0 (no pull): it carries compression, and it crushes or buckles at its compression capacity like any member. It never fails in tension.
  - Stone and cable in one design work: each keeps its own one-way rule.
  - **Static and simulation agree** on every fixture in `tests/fixtures/stone/` and on the Stone arch's reference, wrong attempt and known designs: (1) if the simulation wins, the static check says stable; (2) if the static check says not stable, the simulation loses.
    - *Probed 2026-12-17* (new loop): reference stable 89% / win 6.02 s; stone posts not stable / lose (vehicle_fell, 1.02 s); all stone not stable / lose (0.48 s); stone ring with stone X braces stable 99% / win; false-mechanism fixture stable 88% / win; stone ring with cable X braces (`stone-cable-x`, a scratch level allowing cable) **stable 81% / win, margin passes, robust**; stone ring with cable single diagonals not stable / lose (1.53 s). One shape (springing −2, crown 0.75) is stable at 92% but loses to a stone member crushing in the simulation: allowed by (1) and (2), and the reason a level's reference must pass the margin, not just the static check.
  - **Determinism:** the same run twice gives identical results, bit for bit; the Stone arch reference's fingerprint is in `hashes-world.json` and matches in Node, Chromium and WebKit (`npm run test:determinism`). No `Math.hypot` or `**` in physics code (use `src/core/trig.ts`).

#### What you see
- **AC-M18-12** `[Browser]` (§4, §6; M14; M12). **Stone's look, its button and "can't pull".**
  - On the Stone arch the toolbar shows Road, Wood, Stone (material-table order; AC-M18-06) `(check in play-test)`. The Stone button (`material-masonry`) reads "Stone", is at least 44 × 44 px, has a swatch filled `#c2b49c` with the 1 px `#1e1b2e` border (as AC-M14-03), and its title is "Stone: $30/m, max 2 m".
  - On the bridge, a stone member draws with the look in Conventions; `getDrawnStructure()` reports `pattern: 'mortar'` and a width within 0.01 px of `memberWidthPx('masonry', zoom)`.
  - Its guide colour (hint 4's overlay) is its fill; contrast against the guide outline `#111827` is at least 3.0:1. *Computed 2026-12-17:* 8.70:1 (against the ink `#1e1b2e`: 8.23:1).
  - **Force Analysis:** a slack stone member is drawn as a slack cable is (dashed, slack grey). Hovering it, or tapping it on touch (AC-M12-15), shows **"M27: Slack: stone can't pull · capacity 200.0 kN · 0% used"** (its own ID and compression capacity) `(check in play-test)`. On a level that allows stone, the legend's last entry reads "Slack (cable or stone)"; elsewhere it stays "Slack".
    - *Probed 2026-12-17:* `probe --level-file stone-arch` → the reference has one slack stone member (M27).

#### The diagnosis card
- **AC-M18-13** `[Logic]` (§9; M9). **"Stone can't pull".**
  - When the `mechanism` rule matches (unchanged: unstable under its own weight with cables able to push) **and** `stoneThatWouldPull` is not empty **and** the design is stable once stone may pull too, the card's variant is `'stone-cant-pull'`:
    - title **"Stone can't pull"**;
    - what: "Your bridge can only stand if some stone pulls, and stone can't: <members> would have to pull." (the IDs from `stoneThatWouldPull`, joined with `listAnd`) `(check in play-test)`;
    - why: "Stone is strong when squeezed, but its blocks only press on each other: they can't hold on. Where a member has to pull, such as a post the road hangs from, it must be wood." `(check in play-test)`;
    - fixes: "Make the members that pull out of wood.", "Keep stone where it's squeezed: the arch." `(check in play-test)`;
    - See it: Force Analysis, self-weight, focusing those members.
  - Otherwise the `mechanism` card is unchanged (title "Part of the bridge can fold"). Every main-level diagnosis fixture gives today's card and variant (no stone there).
  - *Probed 2026-12-17:* `probe --level-file stone-arch --design ws2` (the reference with its 11 posts in stone) → static "NOT stable (mechanism)"; simulation lose (vehicle_fell, 1.02 s; first failure M4 road tension 100% at 0.14 s, self-weight); **today's card: mechanism, "Part of the bridge can fold"**. `pull.ts` (stone able to pull) → stable, stone that would pull: **M34, M37, M40, M43, M46** (five posts). The reference: none would pull.

#### The level
- **AC-M18-14** `[Logic]` (§7, §8, §9, §12; M11, M15, M16). **Stone arch (the second pack's level 1).**
  - **Geometry:** `id` "stone-arch", `name` "Stone arch", `pack` "world", `difficulty` 3 `(check in play-test)`, rock banks with vertical faces at x = 0 and x = 12, road from (0, 0) to (12, 0), goal x = 13. Anchors: A1 (0, 0) pin, A2 (12, 0) roller, A3 (0, −1.5) pin, A4 (12, −1.5) pin (the arch's springing ledges). Build area x −1 to 13, y −4 to **0** (below the road only). `gridSpacing` 0.5 (the reference's ring needs the 0.25 m grid) `(check in play-test)`. `mirrorAxisX` 6. Vehicle: truck. Materials: road, masonry, wood.
  - The level note includes "Build below the road, as on a stone bridge." `(check in play-test)`. A tap or click above the road gives the existing "Outside the build area".
  - **Reference:** a stone ring through the springing anchors and joints at x = 1 to 11, y = −1.25, −1.0, −0.75, −0.5, −0.5, −0.5, −0.5, −0.5, −0.75, −1.0, −1.25; road joints every 1 m; a wood post at each metre; one wood diagonal per panel. 22 joints, 47 members (12 road, 12 stone, 23 wood).
    - *Probed 2026-12-17:* `probe --level-file stone-arch --margin` → **$2,789**; static stable, governs M26 (wood, tension) 89%; simulation **win** (reached_goal, 6.02 s), max deflection 0.01 m; **Margin: passes, robust**. (The mirror-image version costs $2,754 but isn't robust: 94%.)
  - **Calibration** (from the reference and known designs only, never the mesh, D17; budget formula AC-M10-11): `calibration.bestCost` is the cheapest known; budget and stars follow. With $30/m stone and difficulty 3: best **$2,789** → budget **$4,100**, ★★ **$3,510**, ★★★ **$2,920** (targets: they move with question 1 below).
    - *Probed 2026-12-17:* `optimize-level --start reference --steps 300`, seeds 1 to 3 → no cheaper design than the reference ($2,789); with the known designs added the optimiser returned **$2,924**, dearer than its own start (see Risks).
  - **Hints:** two text hints, then hint 3 (the first third) and hint 4 (the solution) from the reference; a `why` text. Draft text `(check in play-test)`:
    - Hint 1: "Stone is cheap and strong when squeezed, but it can't pull. Use it where the load pushes: in an arch from ledge to ledge."
    - Hint 2: "Stand the road on posts that rest on the arch, with a diagonal in each panel. Make those wood: some of them have to pull."
    - Why: "The arch is squeezed from ledge to ledge, so stone carries it for less than wood would. The road stands on wood posts, and a wood diagonal in each panel stops the arch swaying as the truck crosses. Some posts and diagonals have to pull, and stone can't, so they're wood."
  - **Lesson check (M15):** `lessonsFor('stone-arch')` = `[{ lesson: 'Stone where it is squeezed', kind: 'matters', with: 'level', without: 'no-masonry', dearer: 'without' }]`; the `no-masonry` best must be **at least 10% dearer** than the level's best.
    - *Probed 2026-12-17:* **it isn't, at $30/m.** `optimize-level --materials road,wood --steps 300`, seeds 1 to 3, with the known designs → **$2,930, $2,975, $2,972** (a wood ring in place of stone; static 88%, margin robust). $2,930 against $2,789 is **+5.1%**. The ring carries modest force here (the road takes much of it), so stone saves only its price on 12 m of ring. Pass 1's +30% compared the same shape in wood, not an optimised wood design. **Question 1.** At $20/m stone: $2,666, +9.9% (just fails); at $15/m: **$2,605, +12.5%** (passes).
  - **Known designs** (`tests/fixtures/known-designs/stone-arch.json`): the stone ring with stone X braces ($2,948, passes, not robust); the wood truss below the road tied to the springing ledges ($3,332, robust); the stone ring with wood X braces ($3,585, robust); the stone ring with a crown 0.75 m down ($2,924, robust).
  - **Wrong attempt** (`tests/fixtures/levels-wrong/stone-arch.json`): the reference with its 11 posts made of stone; `rule: 'mechanism'`, `variant: 'stone-cant-pull'`; the card as AC-M18-13 (probed there).
  - `validate-levels --pack world` passes it with no errors; the per-level checks M14 runs on every main level (a mood from `MOOD_IDS`, scenery, framing) run on it through the level-list helpers (AC-M18-01).
- **AC-M18-15** `[Browser]` (§3, §12; M12, M13). **Stone arch by touch.**
  - At 1024 × 768 with touch, from a save with 8 main stars: the level select shows "Stone arch" open as the second pack's level 1; tapping it opens Build with the title "Level 1 · Stone arch".
  - The toolbar is Road, Wood, Stone (AC-M18-06 guard: at most two rows); the build area is drawn below the road only.
  - Placing a joint above the road by touch is refused with "Outside the build area".
  - Hint 4's Load into editor gives the reference; testing it, the truck crosses and the result panel shows "Passed!" with no Next level button (it's the pack's last level in M18a; AC-M18-05).
- **AC-M18-16** `[Manual]`. **Play-test of M18a** (the checks below).

### Implementation tests expected (M18a2)
- **Unit:** the material entry and capacities; `oneWay`; the solver: the mirror rule on a three-member hand fixture, the consistent-state check, order independence, the false-mechanism fixture, the cap, no NaN; `stoneThatWouldPull`; the card variant; `runOptions('no-masonry')`; `toolbarMaterials` for the Stone arch.
- **Integration:** the main-level static identity check (35 stored designs, bit for bit); static against simulation on the stone fixtures; the Stone arch through `validate-levels --pack world` and `lessons --pack world` (stored results).
- **E2E:** WF-11 revised (see below); no new workflow.

### Manual sign-off (M18a)
- [ ] The level select reads well with two sections on the iPad and the laptop: the lock line says what to do; the count goes up as you earn stars; nothing feels hidden.
- [ ] The eighth star: the line "New: Bridges of the world is open" is noticed, and isn't confusing on a main level.
- [ ] Stone looks like stone, and is told apart from wood, steel and the cable grey by its mortar lines, also when zoomed out.
- [ ] Stone arch: "build below the road" is clear before you start; you can build the arch with the 0.5 m grid, or know to switch to 0.25 m.
- [ ] Trying stone posts first gives "Stone can't pull", and the card's advice gets you to a passing bridge.
- [ ] The Force Analysis tooltip "Slack: stone can't pull" makes sense on a slack ring piece.
- [ ] Your cheapest bridge, and whether a wood-only bridge feels as good (the lesson, question 1).

*CI time budget (M18a2, estimate):* about **3 minutes** of new tests: unit and integration about 1 minute (the main-level identity check about 1 s; each Stone arch simulation about 0.15 s; `validate-levels --pack world` with the margin's nudged runs about 10 to 20 s); 3 browser tests (look and button, Force Analysis wording, Stone arch by touch) at 15 to 30 s each. Optimiser runs stay in `calibrate-check` (about 10 to 15 s a run at 300 steps for this level, probed). With M18a1, M18 adds about **5.5 minutes**; no acceptance job passes about 20 minutes.

---

## Earlier criteria and tests that M18a affects
**Need a dated revision** ("*Revised 2026-12-17 (M18a: …)*") and **replacement copies** in `tests/m18-updates/` (the pattern of `tests/m13-updates/` and `tests/m14-updates/`), for the build chat to swap in. Each copy keeps the test's meaning for the ten main levels. Your agreement is needed (question 2).

| When | Criterion | File | Why it fails | The copy |
|---|---|---|---|---|
| M18a2 (a shipped second-pack level) | AC-M11-10 | `tests/acceptance/m11/campaign.spec.ts` | "ten levels": `level-tile` count 10 | count tiles inside `[data-pack="main"]` |
| M18a2 | AC-M11-17 | `tests/acceptance/m11/level-select.spec.ts` | `expectTenInOrder`: 10 tiles | the same, in the main section |
| M18a2 | AC-M14-02 (laptop and iPad tests) | `tests/acceptance/m14/look.spec.ts` (line 100) | `LEVEL_IDS.length` 10, read from every tile | read tiles in the main section |
| M18a2 | WF-11 | `tests/e2e/wf11-campaign.spec.ts` | tile count = `PLAN.length` | the main section |
| M18a2 (a fifth material) | AC-M3-08 | `tests/acceptance/m03/materials.test.ts` ("has road, wood, steel and cable") | `MATERIAL_IDS` and `MATERIALS` keys equal the four | equal `MAIN_MATERIAL_IDS`; the table contains them (stone has its own test, AC-M18-09) |
| M18a2 | AC-M14-01 (the looks table) | `tests/acceptance/m14/looks.test.ts` (line 44) | loops over `MATERIAL_IDS` against a four-row table; and a type error | loop over `MAIN_MATERIAL_IDS` |
| M18a2 | AC-M14-08 (guide contrast) | `tests/acceptance/m14/looks.test.ts` (line 266) | `probed[masonry]` undefined; a type error | loop over `MAIN_MATERIAL_IDS` |
| M18a2 | AC-M14-03 (swatches) | `tests/acceptance/m14/look.spec.ts` (line 124) | expects a `material-masonry` button on Heavy river; a type error | loop over `MAIN_MATERIAL_IDS` |
| M18a2 | (fixture check, M14) | `tests/acceptance/m14/structure-build.test.ts` (line 376) | Heavy river's materials equal `MATERIAL_IDS` | equal `MAIN_MATERIAL_IDS` |

The three type errors (`Record<MaterialId, …>` literals with four keys) also fail `npm run typecheck` for M14, which is `done`, so the copies must land in the same change as the material.
*Probed 2026-12-17:* `tsc --noEmit` on the scratch worktree with `masonry` added → exactly those three errors (`look.spec.ts:126`, `looks.test.ts:49`, `looks.test.ts:268`) plus `looks.ts` (the build's own).

**Don't need a revision** (checked):
- AC-M10-13 (`validate-levels`' default output): the default stays the main pack.
- AC-M11-15 (levels with their own stars stay open): unchanged; AC-M18-02 carries the rule to packs.
- AC-M11-14 ("the plan names only the nine runs"): `RESTRICTED_RUN_IDS` stays nine; `no-masonry` is in `PACK_RUN_IDS`.
- AC-M9-09 (the rule order): no new rule; stone is a variant of `mechanism`.
- AC-M6-08 and the other M6 flow tests: they iterate `getProgress()` and the tiles together; both include the pack levels in the same order, and pack tiles keep the assisted-badge slot.
- The 87 test files that read `LEVELS`, `BUNDLED_LEVEL_JSON`, `levelIndex` or `levelList` (*counted 2026-12-17:* `grep -rlE … tests | wc -l` → 87; unit 17, integration 7, acceptance 53, support 7, unrun copies 3): `LEVELS` keeps its ten. The ones that read `levelList` through `getProgress` are covered above.
- `tests/unit/core/level-schema-m11.test.ts` (the unknown-run message): it checks with `toContain`, so a longer list passes.

## What the build chat re-runs
- **Once, for the shared-code steps** (the registry, the level select, the toolbar, the result panel, the build transform, the solver and simulation, the material table):
  - every browser milestone's acceptance tests and e2e (the level select and toolbar are on every screen path);
  - `npm run test:acceptance -- --only M13,M14` locally (TESTING.md §7 rule 1: a physics change; and the compact references change the built bytes of every main level);
  - `npm run test:determinism` (Node, Chromium, WebKit), main and world fingerprints;
  - `npm run typecheck` with the `tests/m18-updates/` copies swapped in;
  - `calibrate-check` once for the cable levels (Cable stays, The canyon, Last crossing), because the one-way loop changed: the stored designs give identical static results (probed), but the optimiser explores others. Run it as a tracked background task (about 15 minutes).
- **After that, a change only to the world pack's files** (`src/levels/world/**`, its fixtures, `tests/acceptance/m18/**`) uses the "pack-only change" set (the architect's note, section 4): `npm test`, `validate-levels --pack world`, `lessons --pack world`, `--only M18`, `build:single` with AC-M14-27, the world determinism fingerprints, and `calibrate-check --pack world` when the reference, materials or geometry change. It skips M2 to M16 acceptance and e2e. (The planning chat adds this rule to TESTING.md §7, decision 28.)

## Questions for you (pass 2)
1. **The Stone arch's lesson doesn't reach 10% at $30/m.** An optimised wood-only bridge costs $2,930, only 5.1% more than the stone reference ($2,789). Options:
   - (a) Stone at **$15/m** (probed: +12.5%). It changes D4's price; stone is then clearly the cheap material for arches, which also helps the Stone viaduct.
   - (b) Keep $30/m and give the Stone arch no 10% lesson check: it teaches "stone can't pull" through the wrong attempt and the card, and the `no-masonry` result is only recorded (as First crossing has no lesson row today).
   - (c) Keep $30/m and look for a shape where the ring carries more than wood can (another probe round; flatter arches failed in the simulation).
   **Recommended: (a)**, with the build re-probing once with the real code.
2. **Revising earlier tests.** Adding a fifth material forces a dated revision of AC-M3-08, AC-M14-01, AC-M14-03, AC-M14-08 and one M14 fixture check (they pin "every material" to the four), on top of the four agreed tile-count revisions (AC-M11-10, AC-M11-17, AC-M14-02, WF-11). Options: (a) revise them through `tests/m18-updates/` copies that pin the four main materials (REQUIREMENTS §6: a new material is one entry in one table); (b) keep the four-material table frozen and put stone in a second "pack materials" table, with no revision but two notions of "all materials" in the code. **Recommended: (a).**
3. **Splitting M18a into M18a1 and M18a2** (8 criteria each; one build chat may build both in turn; the play-test comes after M18a2). **Recommended: yes.**
4. **The pack label beside "Level 1 · Stone arch"** (from the design check): add it now `(check in play-test)`, or leave it out. **Recommended: add it** (it stops "Level 1" being confused with First crossing).
5. **Stone arch's difficulty rating 3** (budget 1.46 × the best; level 1 of the first pack is 1.5×). **Recommended: 3** (a new material, for players who've passed 8 levels).

## Pass 2 probes (2026-12-17)
All in a scratch git worktree in the session's scratchpad (since removed): the masonry patch from pass 1 with the agreed numbers and a prototype loop (`m18a/scratch-loop.patch`), and scripts `stonearch.ts`, `iters.ts`, `cmp.ts`, `opt.ts`, `pull.ts`, all kept with the scratch designs in the scratchpad's `m18a/` folder; nothing in this repo's `src/` or `tests/`. The scratchpad can be cleared, so the build chat re-probes with the real code. "Node" is one core of the 4-core sandbox. Levels 9 and 10: their stored designs were run through the static comparison (`cmp.ts`) but no design or number of theirs is shown; only "identical" is reported.
- **Stone arch shapes** (`stonearch.ts arch`, springing E, crown depth, ring joints snapped to 0.25 m; wood posts):
  - Springing −1.5, crown −0.5, one wood diagonal per panel: **$2,789, stable 89%, win, robust** (the reference). With stone X braces: $2,948, 99%, passes, not robust. Mirror-image diagonals: $2,754, 94%, not robust.
  - Springing −1.75 or −2 with stone X braces: today's loop reports mechanisms; with the new loop most become stable, and the simulation agrees (AC-M18-10, 11).
  - Flatter arches (springing −1 or −1.25) and 0.5 m snapping fail in the simulation (the road or a diagonal breaks).
  - 16 m: the generator's shapes were mechanisms in wood too, so **16 m is still to be probed** (not needed for M18a).
- **The `no-masonry` gap:** `opt.ts` (the optimiser with known designs) → level best $2,789 (reference); `--materials road,wood` → $2,930 / $2,975 / $2,972 (seeds 1 to 3). +5.1%. Stone at $20/m → $2,666 (+9.9%); $15/m → $2,605 (+12.5%). A wood truss below the road tied to the springing ledges: $3,332, robust (a known design).
- **The one-way loop:** today's loop, a step-back loop, and a "switch every one-way member by its sign at once" loop with step-back fall-back. All give the same results on the reference and on all 35 stored main-level designs; only the last finds the false-mechanism fixture stable. The step-back alone changed no verdict on any fixture and costs 2 to 7 times the iterations on mechanisms.
- **Single file:** 322,731 bytes at `HEAD`; 311,230 with compact references (−11,501).
- **Tests reading the level list:** 87 files (the architect's count confirmed). Tile counts: the four specs in the table above. Material lists: the five tests in the table above, found by `grep -rn "MATERIAL_IDS" tests` and `tsc`.

## Risks and dependencies (M18a)
- **The lesson (question 1)** is the main open point: at $30/m the Stone arch doesn't pass the 10% rule.
- **The optimiser with known designs returned a dearer best ($2,924) than its own start ($2,789)**, with today's loop as well as the new one (probed). Calibration from "the reference and known designs" would then store a best dearer than the reference. The build chat should check `optimiseLevel`'s handling of known starts (M15) before calibrating.
- **Speed on mechanisms:** the new loop's fall-back costs up to 3.9 s on a pass-1 24 m stone mechanism. Fine for 12 m; re-measure before the Stone viaduct (M18b).
- **The unlock line on a main level:** it appears on the result that brings the eighth star, which AC-M11-10's campaign and WF-11 reach. They check by test ID, not layout, so they should pass; M13's result-panel layout tests start from fresh saves.
- **Shared code:** the registry, toolbar, result panel, solver and build transform are shared, so M18a re-runs every browser milestone once (above). Later pack-only changes don't.
- **Older copies of the game:** they never open a stone design (stone is allowed only on the second pack's levels, which they don't have); `parseDesign` would reject one (`Member … has unknown material "masonry"`). No save change.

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
- **Ninth batch (2026-12-17), question 1 of the M18a pass 2 draft: option (b).** Stone's real-world reason is **longevity, not cheapness**, so stone levels offer **no wood** and are **not compared with wood**: the Stone arch (and later the Stone viaduct) show only Road and Stone; there is **no `no-masonry` lesson check** (so the `no-masonry` run and its pack list entry are dropped for these levels), and the lesson is carried by the level's wrong attempt and its card. **Knock-on, being re-probed:** (1) the pass 2 draft's Stone arch reference uses wood posts and wood diagonals, and its probe found an all-stone arch collapses (the posts would have to pull), so a **stone and road only** reference must be found, and AC-M18-12 to 15 (toolbar, card wording, level, hints, wrong attempt) rewritten; (2) the user's reasoning says stone should be dearer than wood, but stone is $30/m against wood's $50/m (D4, agreed): **the price is asked again** (keep $30/m, or raise it above wood's price).
- **Eighth batch (2026-12-17):** M18 in **four slices** (M18a the pack foundation, stone and the Stone arch; M18b the train, cards, bridge book, Stone viaduct and Railway truss; M18c Covered wooden truss, Tied arch, Steel arch; M18d given towers, ship channel, Cable-stayed, Cantilever, Suspension); nine levels in the order above; start pass 2 with M18a.

## Pass 1 probes (2026-12-17, kept for slices b to d)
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
- **Stone arch (12 m, truck):** *Probed 2026-12-17:* `scratch-arch.ts spandrel-x truck 12` with scratch stone (200 kN, 150 kg/m, $30/m, EI 80; also tried 300 kN, 120 kg/m) → a stone arch (springing 1.7 m below the road, crown 0.5 m below), stone X-braces, **wood posts**: **$3,017**, wins, "Margin: passes, robust". The same shape in wood: **$3,923 (+30%)**; with a steel ring and wood elsewhere: **$5,154 (+71%)**. So `no-masonry` bites, if you can't build above the road. *Superseded 2026-12-17 (pass 2):* that compared the same shape in wood; an optimised wood-only design is only +5.1% dearer (AC-M18-14, question 1). A wood truss above the road on a 12 m truck crossing cost about $3,382 in M16's pass-1 curve (another level shape), so with building above allowed the arch would win by only about 11%: **to be probed** (D6).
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

## Design check and measurements (2026-12-17)
Full text: `docs/design/m18-pass1-check.md` (18 verdicts; mock-up `docs/design/mockups/m18-pack.html`). Measured on scratch levels: a 32 m level opens at **18.8 px/m on the iPad** and 24.4 on the laptop (Heavy river: 25.8 on the iPad), the touch snap radius there is **1.49 m** (wider than the 1 m grid), and a 32 m box truss of 111 joints and 275 members draws in **10.4 ms mean, 16.2 ms p95** with the iPad canvas slowed 4x, against 6.1 to 7.3 ms for Heavy river on the same machine (1.5 to 1.7 times, about 7 ms on M14d's machine). Findings that change pass 1: a fifth material button makes the iPad toolbar three rows on every level (show only the level's materials); the card sits beside the result panel; card year and span are short phrases; add an "unlock moment" line; "Bridge book" replaces Next at the pack's last level; the train says "the train". Seven design questions are folded into the list sent to you (numbers 18 to 22 below).

## Architecture note (2026-12-17, the architect agent)
Full text: `docs/architecture/2026-12-level-packs.md`. Recommendation (**Option B**): keep `LEVELS` and `BUNDLED_LEVEL_JSON` as the main ten, and add a pack registry (`src/levels/packs.ts`, one folder per pack, `src/levels/world/`) with each pack's own order, unlock rule (D10 as data, `PackDef.opensWhen`), lesson and run tables and determinism fingerprints. Level IDs stay global and the save doesn't change. *Measured:* 87 test files read the level list (53 acceptance); appending one level to the one list failed 3 unit tests and about 56 acceptance logic tests (M11 44 of 75, M14 11 of 180, M15 1), so Option A means revising about 60 tests. A pack-only change under B re-runs `npm test`, `validate-levels --pack`, `lessons --pack`, `--only M18`, `build:single` with AC-M14-27, and the pack's fingerprints; it doesn't re-run M2 to M16 acceptance or e2e. M18a's own "packs" step is shared code and re-runs the browser milestones once. Changes to D10 to D12 are in section 8 of the note; the calibration strip regex skips sub-folders, so it needs a one-line fix (otherwise pack levels ship about 5.6 KB of `calibration` each). A run-time extension bundle (Option C) is not recommended now (REQUIREMENTS §14.2 bans run-time file loads). Answers are in the question list under numbers 23 to 28.

## Pass 1 decisions (all answered; see "Answers so far")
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

## Risks and dependencies (pass 1, kept for slices b to d)
- **The stone loop (D5)** is the largest risk: today's loop calls a stable stone arch a mechanism and would throw on longer ones.
- **Lessons not yet probed:** Stone viaduct, Railway truss (needs a `locomotive-only` run the optimiser doesn't support), Cable-stayed (no-cable), Cantilever's shape, Suspension (needs the channel).
- **Bridge facts:** none written here; another agent checks them; you confirm any it can't.
- **Older copies of the game:** low risk. The progress save keeps designs as they are (`readRecord` doesn't check them), and stone is only allowed on the new pack's levels, which an older copy doesn't have, so it never opens a stone design (`parseDesign` would reject one: `Member … has unknown material "masonry"`). No save format change is planned. Pass 2 adds a test that an older save loads unchanged.
- **M14** is treated as signed off; `tests/milestones.json` may still say in progress until a build chat marks it done.
