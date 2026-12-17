# Level packs: building new levels apart from the first ten

*Architect's note, 2026-12-17. Status: proposal. The user decides (section 8). Written on branch `claude/jolly-fermat-zvck5w`. Nothing in `src/`, `tests/` or `tools/` was changed; the measurements below ran on a scratch copy of the repo in the session's scratchpad. Levels 9 and 10: no designs read or shown (only their IDs and the byte size of all ten `calibration` blocks together).*

## 1. The question, and what a good answer does

How should levels, packs, progress, the level select, calibration, the lesson check, the size budget and the tests be arranged so that:
- (a) a new pack touches as little shared code as possible;
- (b) a change that touches only a pack re-runs a small, named set of tests, with the same safety as today;
- (c) a pack could later be an optional extension, without breaking the single-file build.

First user: M18, "Bridges of the world" (`docs/acceptance/M18-real-bridges.md`, pass 1, not approved).

**Answer in short:** keep `LEVELS` and `BUNDLED_LEVEL_JSON` as the **main pack only, frozen at ten**, and add a small **pack registry** beside them (Option B). Each pack has its own folder, order, unlock rule, lesson table and determinism fingerprints. The level IDs stay global and the save stays as it is. Leave run-time extension loading (Option C) for later; shape the registry so it can be added.

A limit to say plainly: most of M18 is **new engine code** (stone, the train, given towers, the ship channel, cards). That is shared code whatever we choose, and it still needs today's full tiers (TESTING.md §7, rule 1 for physics). Option B saves test runs on the **level-data steps** of M18 and on **every later pack** that uses features the game already has. *(2026-12-17: stone no longer needs engine code: it is an ordinary material with a small pull strength, and nothing under `src/physics/` changes for it.)*

## 2. The coupling today (measured)

### Code that reads the one list
`src/levels/index.ts` is the only source of play order: `BUNDLED_LEVEL_JSON` (10 raw JSON), `LEVELS` (loaded), `levelIndex(id)`. It is read by:

| File | What it uses the list for |
|---|---|
| `src/game.ts` | `Place = { kind: 'level'; index }` is an index into `LEVELS`; `canGoNext` (`next < LEVELS.length && progress.unlocked(LEVELS[next].id)`); `levelList()`; the default `new Progress(null, LEVELS.map(id))` |
| `src/app.ts` | `new Progress(safeStorage(), LEVELS.map(id))` |
| `src/ui/screens.ts`, `src/ui/toolbar.ts` | tiles from `game.levelList()`; `levelTitle(place, level, LEVELS)` |
| `src/ui/level-title.ts` | already numbers within a pack (`pack ?? 'main'`) |
| `src/storage/progress.ts` | `unlocked(id)`: the previous ID in the one ordered list needs a star (or the level has its own stars, AC-M11-15). Saves are keyed **by level ID**, and `parse` keeps records for IDs it doesn't know |
| `tools/lib/levels.ts` | `loadEntries({})` = `BUNDLED_LEVEL_JSON`, numbered 1 to 10; `bundledFiles()` reads `src/levels/*.json` **without sub-folders** |
| `src/validation/lessons.ts`, `src/validation/restricted.ts` | `LESSONS` and `RESTRICTED_RUNS`: one table each, keyed by level ID |
| `vite.config.ts` | `stripLevelCalibration` matches `/src[\\/]levels[\\/][^\\/]+\.json$/`: **files in sub-folders are not stripped** (checked with `node -e`: `src/levels/world/stone-arch.json` → false) |

`pack` is in the schema (`level-schema.ts:216`, a lower-case name) and in `LoadedLevel`, but only `level-title.ts` reads it.

### Tests that read the whole list
`grep -rlE "\bLEVELS\b|levelIndex|BUNDLED_LEVEL_JSON|levelList" tests` → **87 files**: unit 17, integration 7, acceptance 53, support 7, plus 3 unrun copies in `tests/m13-updates`, `tests/m14-updates`.

| How they use it | Files | Effect of adding levels to the one list |
|---|---|---|
| A fixed position, `LEVELS[0]`, `[1]`, `[2]` (78, 10 and 4 uses) | 29 | None if new levels go at the end |
| Iterate every level (`for … of LEVELS`, `.map`) | 42 | Re-run with the new levels as input: they then test the new pack, and fail where the pack lacks a fixture (wrong attempt, mood, baseline) |
| Pin the count or the exact order to ten (`toHaveLength(10)`, `PLAN_IDS`, `tenLevels`, `toHaveCount(10)`, `LEVELS.length === MOOD_IDS.length`, 40 framings) | 14 (incl. 4 browser) | Fail |
| By ID through `tests/support/level-ids.ts` (68 importers) | — | None |

Acceptance files reading the list, by milestone: M5 1, M6 1, M7 1, M8 7, M9 2, M10 3, M11 4, M13 4, M14 18, M15 3, M16 9. Support files that read it are imported by M8, M10, M11, M13, M14, M16 and the unit determinism test. **So under TESTING.md §7 a change to the one list re-runs 11 of the 15 listed milestones** (all but M2, M3, M4, M12): all three CI acceptance jobs. Browser tests that count tiles: `m11/campaign.spec.ts`, `m11/level-select.spec.ts`, `m14/look.spec.ts`, `e2e/wf11-campaign.spec.ts`.

### The experiment: one more level in the one list
On a scratch copy, a copy of First crossing with `id: "world-test"`, `pack: "world"` was appended to `BUNDLED_LEVEL_JSON`.
- `npx vitest run --project unit --project integration` → **3 failed, 658 passed** (31 s): `unit/tools/rewrite.test.ts` (the ten IDs in order), `unit/validation/restricted.test.ts` (keys equal `LEVELS`), `unit/physics/determinism.test.ts` (no stored fingerprint for the new reference).
- `tsx tools/run-acceptance.ts --runners vitest --only M5,M6,M7,M8,M9,M10,M11,M13,M14,M15,M16` → 5 min 19 s; **M11: 44 failed of 75** (4 files: `tenLevels` throws), **M14: 11 failed of 180** (10 files: moods, 40 framings, wrong attempts for every level, the M13 baseline count), **M15: 1 failed** (the lesson table), M7: 1 failed (AC-M7-14, the seek-time test known to sit on its limit; not caused by the level). M5, M6, M8, M9, M10, M13, M16 passed. Browser tests were not run (the four tile-count specs above would fail by reading).

So Option A doesn't just re-run tests: it forces about 60 tests in 18 files to be revised, and the determinism and M13/M14 baselines to be re-recorded, each needing your agreement.

## 3. Three options

### Option A: one list, with a `pack` filter
**What changes:** pack levels go at the end of `BUNDLED_LEVEL_JSON`; the level select groups by `pack`; `Progress.unlocked` and `canGoNext` learn about packs.
**Cost:** least new code (about 1 to 2 KB, as M18 pass 1 estimated). But the 14 pinning files and the iterate-all fixtures must be revised (about 60 tests, measured above), and **every later pack change re-runs 11 milestones**, because 53 acceptance files read `LEVELS`.
**Risks:** "ten levels" tests keep being re-revised; M11's plan tests lose their meaning; M14's per-level scenery checks silently grow to new levels and fail for reasons unrelated to what you changed.
**Later:** an extension can't be added without first separating the list anyway.

### Option B: a pack registry, main pack frozen (recommended)
**What changes** (where each piece goes and what reads it):
1. `src/levels/index.ts`: **unchanged in meaning**. `BUNDLED_LEVEL_JSON` and `LEVELS` are the main pack, ten levels. Its comment says so. All 87 test files keep their meaning.
2. `src/levels/world/` (new): the pack's JSON files and `index.ts` exporting `WORLD_LEVEL_JSON` in play order. One folder per pack: a pack-only change is a path rule (`src/levels/world/**`, `tests/acceptance/m18/**`, its fixtures).
3. `src/levels/packs.ts` (new): `interface PackDef { id; title; raw: readonly unknown[]; levels: readonly LoadedLevel[]; opensWhen: OpenRule | null }`, `PACKS = [main, world]`, `ALL_LEVELS` (main first, so indices 0 to 9 are unchanged and `openLevel(0)` in 38 test calls keeps its meaning), `packOf(id)`, and `levelOpen(progress, id)` = the pack is open and `progress.unlockedIn(pack order, id)`. `OpenRule` for D10: `{ starsInPack: 'main', count: 5 }`. Read by `game.ts`, `screens.ts`, `toolbar.ts`, `app.ts`. The overrides hook (`__bridgeLevelOverrides`) applies here to every pack.
4. `src/storage/progress.ts`: **no save change** (key and version 1 stay). Add `unlockedIn(order: readonly string[], id)`; `unlocked(id)` stays as `unlockedIn(this.levelIds, id)`, so the 18 tests that build `new Progress(store, LEVELS.map(…))` keep working. A level with saved stars of its own stays open even if its pack's rule isn't met (the AC-M11-15 rule, carried over). No namespace: IDs are already global, and a namespace would mean migrating saves. Instead, a check that **IDs are unique across all packs**, and the rule that a shipped level ID never changes.
5. `src/game.ts`: `Place.index` indexes `ALL_LEVELS`; `canGoNext` requires the same pack (D11); `levelList()` adds `pack`. `levelTitle` gets `ALL_LEVELS`.
6. `src/ui/screens.ts`: one section per pack (`data-testid="level-pack"`, `data-pack="main"`), tiles keep `data-testid="level-tile"`. The four tile-count browser tests need a **one-time dated revision** to look inside `[data-pack="main"]` (decision 3).
7. Lesson and run tables: `src/levels/world/checks.ts` exports the pack's `LESSONS` and `RESTRICTED_RUNS` rows. `src/validation/lessons.ts` and `restricted.ts` gain `lessonsFor(id)` and a pack-aware `runsFor(id)` (it exists) that look in the pack's table; the two existing tables stay main-only (so `restricted.test.ts` holds). Two call sites change: `lessons.ts:135` and `tools/lessons.ts:22`.
8. Build: widen the strip regex to `src/levels/**.json` (else each pack level ships its `calibration`: the ten main blocks are **56,133 bytes** minified, measured, so about 5.6 KB a level). D12's compact references go into the same transform.
9. Tools: `tools/lib/levels.ts` gains `pack` (`loadEntries({ pack: 'world' })`, numbered within the pack) and finds files in sub-folders; `--level <id>` searches every pack. `validate-levels`, `lessons` and `optimize-level`/`calibrate-check` gain `--pack <id>` and `--all-packs`. **The default stays the main pack**, because AC-M10-13 compares the default output with `LEVELS` line by line. CI's "Validate levels" step runs `--all-packs` (a workflow change).
10. Determinism: `tests/fixtures/determinism/hashes.json` stays main-only; the pack gets `hashes-world.json` and its own case list. Re-recording a pack's fingerprints never touches main's.
11. A guard test (new, unit): no file under `tests/acceptance/m02` to `m16`, `tests/integration` or the existing unit tests imports `src/levels/packs` or `src/levels/world`. This makes "earlier milestones don't depend on the pack" checkable rather than a promise.
12. Per-level checks that M14, M11 and M15 run "on every bundled level" (scenery, framing, effects, wrong attempts, moods) must be **re-used over the pack** in M18's own tests (the helpers take a level list), so the pack doesn't lose coverage the main levels have.

**Cost:** code about 1.5 to 3 KB minified in the bundle (estimate: registry, sections, unlock); tools and tests a few hundred lines. One-time: 4 browser tests revised; CI workflow one step; TESTING.md §7 gains a "pack-only change" rule.
**Risks:** two notions of "all levels" (`LEVELS` main, `ALL_LEVELS` every pack): a build chat might use the wrong one. Mitigation: name them clearly; the guard test; `ALL_LEVELS` used only in `game.ts`, `screens.ts`, `toolbar.ts`, `app.ts`, tools and M18+ tests.
**Later:** a third pack is a new folder, a registry line, and its own milestone folder. Run-time extension (C) is a later step: a `PackDef` built from stored JSON.

### Option C: an optional extension loaded at run time
**What it would be:** the pack's levels in a separate file, added to `PACKS` when present.
- **The single-file promise:** REQUIREMENTS §14.2 says "No files loaded at run time … browsers block `fetch` on pages opened from `file://`". A side file can't be fetched beside `bridge-game.html`. A `<script src="pack.js">` does load from `file://`, but when the file is missing it logs a console error, and the smoke test (§14.3) and many browser tests fail on console errors. The workable form is "Add a pack from a file" (`<input type="file">`), validated by `loadLevel`, then kept in `localStorage` (tens of KB, well within the 5 MB quota): offline after the first install.
- **Code can't come with it.** M18 needs stone, the train, towers, the channel and cards in the engine. An extension can carry only data that uses features already built (running code from a file is a security change we shouldn't make). So C doesn't help M18's code or its tests.
- **Size:** it moves the pack's level data out of the single file (about 17 to 32 KB with D12, 23 to 41 KB without: M18 pass 1 estimates).
- **Saves:** fine, since progress is keyed by ID and unknown IDs are kept. A pack needs `requires` (a minimum schema or engine version) so an old game refuses a pack it can't play.
- **New test surface:** the install flow, bad or hostile JSON, a pack removed after progress, two versions of one pack. A new requirement too, since it changes §14.2.
**Recommendation:** not now. Keep B's `PackDef` shape so C can be added in its own milestone.

## 4. What a pack-only change re-tests, by option

"Pack-only change": files under the pack's folder (`src/levels/world/**`, or its lines in the one list under A), its fixtures (`tests/fixtures/known-designs/<id>.json`, wrong attempts, determinism fingerprints) and its milestone's tests. Not stone, the train, the renderer or the UI.

| Layer | A: one list | B: registry | C: extension |
|---|---|---|---|
| Unit + integration (`npm test`, 31 s measured) | Yes; 3 fail today (measured) | Yes (cheap; includes the guard and ID-uniqueness tests) | Yes, plus loader tests |
| `validate-levels` | All levels | `--pack world` | The pack file, plus a load check in the game |
| Lesson check (`npm run lessons`) | All | `--pack world` | `--pack` |
| `calibrate-check` (about 15 min, tracked) | All levels | `--pack world` only, and only when the reference, materials or geometry changed (D17) | Same as B |
| Acceptance, the pack's milestone | M18 | **M18** | M18 |
| Acceptance, earlier milestones | **11 of 15** (M5 to M11, M13 to M16), because 53 files read `LEVELS` | **None**: no earlier test imports the registry (guard test), and the 4 tile tests look only at the main section | None for the data; the loader is new |
| The single-file size (AC-M14-27 size spec) | Yes | **Yes**: the pack is in the bundle | Not for the data |
| Determinism run (`npm run test:determinism`) | Yes, and main's fingerprints file is re-recorded | Yes, the pack's own file only | Yes, pack file |
| M13/M14 exact baselines (AC-M13-23, AC-M14-28) | Fail on the count (measured) | **Not needed**: they cover main levels only | Not needed |
| e2e | WF-11 fails on the tile count | None, unless a pack workflow is added | Install workflow |

**How you know (B):** (1) the guard test fails if an earlier milestone's test imports the pack; (2) `LEVELS` and `BUNDLED_LEVEL_JSON` keep the same ten levels in the same order (AC-M11-01 checks the IDs and names), so the 87 files' inputs don't change; (3) the only shared things a pack's data reaches are the bundle size and the level select's pack sections, which M18's own tests and the size spec cover. A pack change that edits `src/levels/packs.ts`, `game.ts`, `screens.ts` or anything outside the pack's folder is **not** pack-only and uses today's §7 rules.

**Named set for a pack-only change under B** (proposed wording for TESTING.md §7):
`npm test` · `npm run validate-levels -- --pack <p>` · `npm run lessons -- --pack <p>` · `npm run test:acceptance -- --only <the pack's milestone>` · `npm run build:single` and the size spec (AC-M14-27) · `npm run test:determinism` (the pack's file) · `calibrate-check --pack <p>` when the reference, materials or geometry changed. Estimate: under 10 minutes, plus calibrate-check when needed; against about 25 minutes per CI acceptance job for the 11 milestones under A.

## 5. What M18 should do now to stay compatible

In M18a (the first slice), as one "packs" step, before any pack level:
1. `src/levels/packs.ts` and `src/levels/world/` as in Option B items 2 to 5; `LEVELS` stays main.
2. `Progress.unlockedIn`; no save change; an ID-uniqueness check across packs (in `validate-levels --all-packs` and a unit test).
3. `game.ts`, `screens.ts`, `toolbar.ts`, `app.ts` read the registry; the D10 rule is data in `PackDef.opensWhen`.
4. `vite.config.ts`: strip regex over sub-folders; D12's compact references in the same transform, with a unit test that `loadLevel(compact(raw))` equals `loadLevel(raw)` for every level of every pack.
5. `tools/lib/levels.ts` (`pack`, sub-folders); `--pack` and `--all-packs` on `validate-levels`, `lessons`, `optimize-level --check`; CI's validate step uses `--all-packs`.
6. `src/levels/world/checks.ts` for `LESSONS` and `RESTRICTED_RUNS` rows; `lessonsFor(id)`; the `locomotive-only` run goes there and in `restricted.ts`'s `runOptions`. *(2026-12-17: no `no-masonry` run; the user ruled out comparing stone levels with wood.)*
7. Determinism: `hashes-world.json` and a world case list.
8. The guard test, and level-list helpers so M18 can run M14's per-level checks over the pack.
9. With your agreement, a dated revision of the four tile-count browser tests (scope to `[data-pack="main"]`).
10. Planning chat: TESTING.md §7 gains the "pack-only change" rule and the named set above.

This step is shared code: it runs today's full tiers once (all browser milestones, since the level select changes; and M13, M14 and determinism once, since D12 changes the built bytes of every main level).

**`tests/milestones.json`:** no change of shape now. The pack's tests live in `tests/acceptance/m18/` and are gated by M18 as usual. (`parseMilestones` reads only `milestones`, and `parseBuilt` only `built`, so an extra key such as `"packs": { "world": ["M18"] }` would be ignored by today's runner; whether any test checks the file's keys is still to check.)

**Left for later:** `--pack <p>` on `run-acceptance` (which would expand to the pack's milestones and the size spec); a per-pack size budget (a Node check of the stripped, compacted JSON, without a build); run-time extensions (Option C) with `requires`; a pack manifest file instead of a TypeScript registry.

## 6. D10, D11 and D12 under Option B

- **D10 (the pack opens once 5 levels of the first pack have a star):** still right. Store it as data, `opensWhen: { starsInPack: 'main', count: 5 }` in `PackDef`, not in `Progress`, so a later pack chooses its own rule. Add: a pack level with stars of its own stays open even if the rule later changes (the AC-M11-15 rule). No save change.
- **D11 (Next stays within a pack):** still right. `canGoNext` checks `packOf(next) === packOf(current)`; the design check's "Bridge book" in place of Next at the pack's last level fits.
- **D12 (compact references at build time):** still right, with two changes: apply it to `src/levels/**.json` (sub-folders), in the same plugin as the calibration strip; and add the round-trip unit test. Note it changes the built bytes of the ten main levels, so M18a runs the browser milestones, M13, M14 and determinism once.

## 7. Guards (true whichever option)
- Physics stays deterministic and bit-for-bit equal across Node, Chromium and WebKit: nothing here touches `src/physics/`.
- Older saves load: no save change in A or B; C keeps unknown IDs.
- Levels 9 and 10 designs appear nowhere.
- The single file stays within its limit: 322,731 of 370,143 bytes today (M18 pass 1, probed 2026-12-17). B adds the pack's data either way; the size spec runs for every pack change.
- Touch on iPad landscape: the pack sections are covered by AC-M18-04 (pass-1 ID AC-M18-06; renumbered 2026-12-17).
- Approved tests change only with your agreement: B needs four, dated.

## 8. Decisions for you
1. **How to add packs.** A: one list with a filter. B: a pack registry, main pack frozen at ten. C: run-time extensions. **Recommended: B**, built so C can be added later.
2. **Where pack files live.** (a) `src/levels/<pack>/` folders (needs the strip regex and the tools loader widened); (b) flat in `src/levels/` with a prefix. **Recommended: (a)**: a pack-only change is then a path rule.
3. **The level select's tile tests.** (a) One screen with a section per pack (as the M18 design check drew it), and a one-time dated revision of four browser tests to look in the main section; (b) one pack per screen with a pack switcher (no test revision, but a different layout from the design check). **Recommended: (a).**
4. **Tool defaults.** (a) `validate-levels`, `lessons` and `calibrate-check` default to the main pack, with `--pack` and `--all-packs`, and CI uses `--all-packs`; (b) default to every pack, revising AC-M10-13 (then M10 re-runs for every pack change). **Recommended: (a).**
5. **Progress.** (a) No namespace: global unique IDs, checked, never renamed; (b) a pack namespace in the save (a migration). **Recommended: (a).**
6. **D10, D11, D12.** Keep all three, with the changes in section 6. **Recommended: yes.**
7. **TESTING.md §7.** Add the "pack-only change" rule and its named set (section 4). **Recommended: yes, in the planning chat once 1 is decided.**

## Also noticed
- The design check's "show only the level's materials" toolbar change (pass 1 check, item 12) is a shared UI change on every level: it re-runs the browser milestones that read the toolbar (M3, M12, M14 at least), pack or not.
- `tests/m13-updates/` and `tests/m14-updates/` hold copies that read `LEVELS` and count tiles; they aren't run, but any future adoption of them should follow the same scoping.
- AC-M7-14 (seek time) failed once in the scratch run, unrelated to levels; it is the known wall-clock test (`docs/test-speed-measurements.md`).

## The user's decisions (2026-12-17)
Questions 23 (a pack registry, Option B), 24 (one folder per pack), 25 (the level select as one screen with a section per pack, with a one-time dated revision of four tile-count browser tests), 26 (tools default to the main pack, with `--pack` and `--all-packs`; CI uses `--all-packs`), 27 (**no namespace in the save**: level IDs are unique across packs, checked by a unit test and `validate-levels --all-packs`, and never renamed) and 28 (a "pack-only change" rule in `docs/TESTING.md` §7) were all **agreed as recommended**. The unlock rule in `PackDef.opensWhen` uses a count of **8** (a star on at least 8 of the first ten levels), not 5 as written above (the user's change to D10).
