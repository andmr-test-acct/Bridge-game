# Updated tests for M18a2 (stone and the Stone arch)

**Swapped in 2026-12-19 by the M18a2 build** (all nine files are now at their real paths under `tests/`); this folder is kept as the record.

Replacement copies of earlier milestones' tests, revised for M18a2 (`docs/acceptance/M18-real-bridges.md`, "Earlier criteria and tests that M18a affects"), plus one new browser test that can't run until the build exists. The runners don't pick up this folder, so it can't break CI. The M18a2 build swaps each file in **in the same change as the stone material**, because the originals stop compiling or passing once `masonry` exists.

Each changed line ends with `// M18a2 revision`; the first line of each file says what changed. Base: the files on `claude/jolly-fermat-zvck5w` at `124d1f1`.

## Swapping a file in

Each copy mirrors its target path under `tests/`, with its relative imports one level deeper. Take that level back out:

```sh
f=acceptance/m14/looks.test.ts
sed -e "s#'\.\./\.\./\.\./\.\./#'../../../#g" -e "s#'\.\./\.\./\.\./support/#'../../support/#g" \
    tests/m18-updates/$f > tests/$f
```

For `e2e/…` files use `-e "s#'\.\./\.\./support/#'../support/#g"` instead of the second expression (and no first one). `determinism/determinism-world.spec.ts` needs no edit: move it to `tests/determinism/`.

## Edited in place later

- **2026-12-19, `acceptance/m14/chrome-panels.spec.ts` (AC-M14-30, the first test)**: the level select's `screen-card` compares x and width only (it grows with the world pack's section); every other panel and state keeps all four sides, and `tests/fixtures/m14e/baseline-boxes.json` is not re-recorded. Edited directly in `tests/acceptance/m14/`; the lines end `// M18a2 revision`. No copy here.

## The files

| File | For | What changes | Needs before it compiles |
|---|---|---|---|
| `acceptance/m03/materials.test.ts` | AC-M3-08 | "has road, wood, steel and cable" checks `MAIN_MATERIAL_IDS`, and that the table contains them (stone has its own tests, AC-M18-09) | `MAIN_MATERIAL_IDS` (stone material) |
| `acceptance/m14/looks.test.ts` | AC-M14-01, AC-M14-08 | the four-row look table and the guide-contrast table loop over `MAIN_MATERIAL_IDS` (and are typed by it); stone's look is in `tests/acceptance/m18/stone-look.test.ts` | `MAIN_MATERIAL_IDS` |
| `acceptance/m14/look.spec.ts` | AC-M14-02, AC-M14-03 | the per-level width check reads tiles in the **main section**; the swatch loop covers the four main materials | `MAIN_MATERIAL_IDS`; M18a1's `[data-testid="level-pack"][data-pack="main"]` |
| `acceptance/m14/structure-build.test.ts` | the M14 fixture check | Heavy river's materials equal `MAIN_MATERIAL_IDS` | `MAIN_MATERIAL_IDS` |
| `acceptance/m11/campaign.spec.ts` | AC-M11-10 | the ten tiles are counted in the main section | M18a1's pack sections |
| `acceptance/m11/level-select.spec.ts` | AC-M11-17 | the same | M18a1's pack sections |
| `e2e/wf11-campaign.spec.ts` | WF-11 | the same | M18a1's pack sections |
| `acceptance/m15/known-designs.test.ts` | AC-M15-01 (**not in the criteria's table**) | its `files()` only takes files named for a main level, because `known-designs/` now holds `stone-arch.json` | nothing new |
| `determinism/determinism-world.spec.ts` | AC-M18-10 (new) | the browser half of the world fingerprint (Chromium, WebKit) against `tests/fixtures/determinism/hashes-world.json` | `src/levels/packs.ts`, the Stone arch |

## Fixtures that wait here

- **`tests/fixtures/m18/known-designs-stone-arch.json`** must move to `tests/fixtures/known-designs/stone-arch.json` together with the M15 copy above. Until then it can't sit in `known-designs/`: the M15 test (AC-M15-01) fails on a file for a level that isn't in `LEVELS`. `tests/support/m18-stone-data.ts` reads either place; `stone-arch-level.test.ts` has a test that fails until the file is at the criterion's path.
- `tests/fixtures/levels-wrong/stone-arch.json` and `tests/fixtures/determinism/hashes-world.json` are already at their final paths (checked: no earlier test reads them as a list).
- `tests/fixtures/m18/stone-arch-draft.json` is a checked draft of `src/levels/world/stone-arch.json` (the build may copy it): `validate-levels` passes it, with the stone entry of AC-M18-09 (`$2,974` reference; `$2,744` calibration; `$4,000` budget).

## Checked

On a scratch worktree with only the stone entry, the packs shim and the diagnosis variants added (never committed): the copies of `m03/materials`, `m14/looks`, `m14/structure-build` and `m15/known-designs` pass, and all copies typecheck. The browser copies (`look.spec`, `campaign`, `level-select`, `wf11`) are checked for syntax and types only; they need M18a1's level select to run.


# M18b1 (cards, the bridge book and the Stone viaduct)

Three more replacement copies, in `acceptance/m18/`. Each changed line ends with `// M18b1 revision`, and the first line says what changed. Swap each in **in the same change as the Stone viaduct** (the originals fail once the pack has two levels, or once `hashes-world.json` holds the viaduct's runs). Same swap as above; these three also import `./support/…`, which needs no edit.

| File | For | What changes | When it breaks |
|---|---|---|---|
| `acceptance/m18/stone-arch-touch.spec.ts` | AC-M18-14 | the last test expects **Next level** (the Stone arch is no longer the pack's last level) instead of no `result-next` | the viaduct is in the pack |
| `acceptance/m18/stone-arch-level.test.ts` | AC-M18-13 | `validate-levels --pack world` prints "2 levels: 2 passed, 0 failed" (was "1 passed, 0 failed") | the viaduct is in the pack |
| `acceptance/m18/stone-physics.test.ts` | AC-M18-10 | `hashes-world.json` must **contain** the Stone arch's two runs (was: be exactly those two) | the build records the viaduct's hashes |

**For the build chat (not a copy, but needed at the same time):**
- `tests/fixtures/determinism/hashes-world.json` needs the viaduct's two runs, `stone-viaduct/reference` and `wrong/stone-viaduct`. The cases come from `tests/acceptance/m18/support/m18-determinism-cases.ts`, which loops over the world levels (so they appear by themselves); the hashes are for the build to record, with the same tool as the Stone arch's (`tests/support/m18-determinism.ts`). `determinism/determinism-world.spec.ts` compares the case names with the stored keys exactly and fails until they are there. I did not invent hashes.
- `tests/fixtures/m18/known-designs-stone-viaduct.json` moves to `tests/fixtures/known-designs/stone-viaduct.json` with the Stone arch's file (AC-M15-01's M18 copy ignores non-main files; `stone-viaduct-level.test.ts` has a test that fails until the file is there).
- `tests/fixtures/levels-wrong/stone-viaduct.json` is already at its final path. `tests/fixtures/m18/stone-viaduct-draft.json` is the checked draft of `src/levels/world/stone-viaduct.json`; **its card's `why` is a placeholder ("TO SOURCE …"), which is a ship blocker**.
- `size-m18a2.spec.ts` pins 321,000 bytes (the size after M18a2). M18b raises the target to 330,000 (AC-M18-16's size note); the build chat writes the M18b size test (not in these slices).

**Checked, no copy needed** (read for assumptions about a one-level world pack, a last-level result panel without a main button, the level select header, and `--pack world` output): `acceptance/m18/{result-panel,level-select,flow,packs,tools,unlocking,toolbar,hint-guide-line,stone-look,size-m18a2,stone-arch-grid,stone-diagnosis,stone-cards-unchanged,stone-material,build}`, `tests/unit/levels/packs.test.ts`, `tests/e2e/wf11-campaign.spec.ts` (and its copy here), `tests/acceptance/m11/{campaign,level-select}.spec.ts`. Those use the two-level fixture pack, where the book and the cards need no change (a fixture level without a card must still work: the book then has nothing to show for it, which M18b1's tests don't touch). `stone-look.spec.ts` and `hint-guide-line.spec.ts` open the Stone arch by tile ID, so the viaduct after it changes nothing; they pass the Stone arch's first pass, where its card opens beside the result panel (they don't use the result panel).


# M18b3 (the M18b1 play-test changes: AC-M18-46 to 54)

New tests are at their real paths (`tests/acceptance/m18/b3-*.ts` and `.spec.ts`, helpers `support/m18b3-*.ts`, contract `tests/support/hook-m18b3.ts`). Four replacement copies of M18b1 tests wait in `acceptance/m18/`, because the criteria revise what those tests assert. Each changed line ends `// M18b3 revision`; the first line says what changed. Swap them in **in the same change as the build of M18b3** (the originals fail once the book is a diary, the viaduct has four slots, or a card needs `about` and `picture`). Same swap as above (the sed turns `../../../../src` into `../../../src` and `../../../support` into `../../support`); the `./support/…` imports need no edit.

| File | For | What changes |
|---|---|---|
| `acceptance/m18/card-schema.test.ts` | AC-M18-16 | `GOOD` has `about` and `picture`; the card fixtures are the b3 ones (`world-card-b3-1`, `-2`) |
| `acceptance/m18/bridge-book.spec.ts` | AC-M18-18 | the book is a diary (spreads and tabs, no list; no card opened from it; Play this level and the link in an open spread; none on a locked one); uses the b3 two-level pack |
| `acceptance/m18/stone-viaduct-level.test.ts` | AC-M18-19 | four slots P1 8, P2 16, P3 6, P4 18; hint 1 "Buy two piers, and build three short arches. Which two is up to you." |
| `acceptance/m18/stone-viaduct-touch.spec.ts` | AC-M18-20 | all four slots show $1,700 and are bought and sold by tap, each with a 44 x 44 px tap area |

**Fixtures (new names, nothing shared edited):**
- `tests/fixtures/m18/world-card-b3-1.json`, `-2.json`, `-3.json`: the card fixtures with `about` and `picture` (three levels, for the book's three spreads). **Selectors the swap touches:** the unchanged M18b1 files that read `world-card-fixture-1` and `-2` through `cardLevels()` (`card.spec.ts`, `level-select.spec.ts` and `result-panel.spec.ts` via `support/m18-cards.ts`) need those two fixtures to carry `about` and `picture` once the schema requires them. At the swap, overwrite `world-card-fixture-1.json` and `-2.json` with the `world-card-b3-1.json` and `-2.json` files (they are supersets; only `card.about` and `card.picture` are added). Also read the card (`card.spec.ts`: its layout checks now see the drawing inside the card).
- `tests/fixtures/m18/stone-viaduct-draft-b3.json`: the checked draft with four slots, the new hint 1, and the card's `about` and `picture` (its card `why` is still the placeholder: ship blocker). It replaces `stone-viaduct-draft.json`, which the build must not copy any more.
- `tests/fixtures/m18/known-designs-stone-viaduct-b3.json`: **moves to `tests/fixtures/known-designs/stone-viaduct.json`**, replacing M18b1's one-design file (the same step as before; it is a superset).
- `tests/fixtures/m18/pictures-b3.json`: the three drawings and `about` lines (Stone arch, Stone viaduct, Railway truss), for the build to copy into the level files (the Railway truss's waits for M18b2). 
- `tests/fixtures/m18/viaduct-one-pier-fails.json`: one-pier designs (one for each slot) that still lose.

## M18b2: `m18b2.patch`

*Written 2026-12-23.* Apply it in the same change as M18b2, from the repository root: `git apply --3way tests/m18-updates/m18b2.patch`. Changed places are marked `M18b2 revision`. Checked against a throwaway version of M18b2, on `main` with the replay fix (PR #88).

| File | For | Change |
|---|---|---|
| `tests/acceptance/m05/vehicle-picker.spec.ts` | AC-M5-20 | the picker has a fifth option, "Train (28.0 t)" |
| `tests/unit/core/vehicles.test.ts` | unit | the same fifth choice |
| `tests/acceptance/m14/vehicles-looks.test.ts` | AC-M14-09 | the table and colour rules cover `ROAD_VEHICLE_IDS`; `VEHICLE_LOOKS` has a look for every vehicle |
| `tests/support/hook-m14b.ts` | AC-M14-10 (type check) | `VehicleType` gains the locomotive and wagon |
| `tests/acceptance/m18/stone-arch-level.test.ts` | AC-M18-13 | hints read from `wording-b2.json`; `validate-levels` counts three levels; two rows say "no lesson to check" |
| `tests/acceptance/m18/stone-viaduct-level.test.ts` | AC-M18-19 | hints read from `wording-b2.json`; hint 2 ends with crossing two sloping pieces in every gap; `validate-levels` counts three levels |
| `tests/acceptance/m18/b3-viaduct-slots.test.ts` | AC-M18-52 | hint 1 says "one on each side of the middle" |
| `tests/acceptance/m19/hint-wording.test.ts` | AC-M19-10 | world levels now have a "Why?" |
| `tests/acceptance/m19/road-cards.test.ts` | AC-M19-12 (revised by AC-M18-56) | "a level without wood keeps today's card" uses road and cable, not road and steel |
| `tests/acceptance/m18/size.spec.ts`, `size-m18a2.spec.ts`, `tests/acceptance/m19/size-m19a.spec.ts`, `size-m19b1.spec.ts`, `size-m19b2.spec.ts`, `size-replay-fix.spec.ts` | size targets (362,500 after the replay fix) | 370,000, as AC-M18-57 (the user agreed 2026-12-23; the criteria are marked: AC-M18-08, AC-M19-08, 15, 21 and 28) |

The build updates these unit tests itself: `tests/unit/levels/packs.test.ts`, `bridge-book-pages.test.ts`, `tests/unit/tools/calibrate-check.test.ts`.

## M18c: `m18c.patch`

*Revised 2026-12-27 (six real bridges, the current toolbar, engineer’s costs and earned pictures)*

Apply `git apply --3way tests/m18-updates/m18c.patch` once with the six-level build. The 31 files in it belong to earlier tests. Keeping them together lets the three-level game retain its original checks until the levels arrive. The shared size limit and M18c’s own tests are already on the branch. See [the change log](../../docs/ideas/m18c-test-changes.md) for each change, the crop review and the proof runs.

| Criteria | Check |
|---|---|
| AC-M18-28 to 30 | `m18c-levels.test.ts` covers the drafts, shipped files, costs, designs, diagnoses, validation and lessons |
| AC-M18-31 | `m18c-saves.test.ts` and `m18c-touch.spec.ts` cover progression, grid, toolbar, framing, results and book |
| AC-M18-32 | Manual play-test |
| AC-M18-61 | The patch updates both `coming-soon` suites for cards 7 to 10 |
| AC-M18-62 | `m18c-stamp.spec.ts` checks name and place on every stamp |
| AC-M18-63 | `size-m18c.spec.ts` checks the shared limit (the growth allowance ended when M18c merged) |
| AC-M18-64 | `m18c-pictures.spec.ts` checks the six transitions, saved progress, all ten main scenes and three viewport sizes |

### Building from the fixtures

Use `tests/fixtures/m18/<id>-draft.json` as the base, including the top-level `engineerCost`. Merge `wording-c.json` into it, preserving the draft’s `card.picture`. The three wrong attempts and the known designs are already at their final paths. For the S8 complete-level digests the proof kept the draft key order, merged the words, then appended calibration. It used `bestCost`, `design`, `seed` 2, `steps` 300 and `optimiser` 1 in that order, without `fromKnown`. Take the first known design on the level’s own ground. For Tied arch append `restricted["rock-anchors"]` with the $9,974 design in the same format. Running `optimize-level --write` with the known designs as extra starts would move the calibration.

Register the levels in the order in AC-M18-31. Add the Tied arch lesson and restriction to the world tables. The browser helper `tests/support/world-ids.ts` reads the imports and list in the world index, cross-checked against the loaded pack. Keep the existing M20 level-picture canvas and its drawing log. The proof used the original SVG scaled uniformly and CSS cover, with the picture refreshed even on an already visited tile.

Run the focused commands in the change log and the earlier suites touched by the patch. The 580,000-byte limit is already shared. If the build starts on a newer main, measure that base with the same toolchain and record the new baseline. The growth proposal still needs approval.

## M18d1 proposed updates (2026-12-29)

Apply m18d1.patch only after approval at build time. Check with git apply --check first. Regenerated in a detached worktree at 0d484cf4 and verified with git apply --check.

- AC-M18-35 and AC-M17-34: not in the patch. Once the search is re-run with the tower rule and you have approved the figures, the build adds "cable-stayed" to fixtures/m17/engineer-costs.json (its kept bridge is the calibration design).
- AC-M18-16, 61 and AC-M20-01 update card-schema.test, coming-soon.test and .spec, start-state.test and unit/levels/packs.test for seven world levels and three placeholders.
- AC-M18-13, 19, 25 and 28 update world validator counts in stone-arch-level, stone-viaduct-level, railway-truss-level and m18c-levels.
- AC-M21-01 and AC-M23-43 update design.test and fix-tips.test for 17 levels. AC-M27-01 adds the new Lay road case in lay-road.test.
- AC-M18-33 and 35 append the two new runs to fixtures/determinism/hashes-world.json. AC-S5-01, AC-S8-02 and S9 update the file digest in s05/engine, s08/campaign and s09/engine. Preserve every earlier run.

- AC-M18-35 extends the existing lessons --pack world check in m18c-levels with the budgeted Cable-stayed row (any best cost, no design, no percentage, passes). Neither comparison is an optimizer start.
- AC-S5-03 adds the three Cable-stayed strike positions to s05/fixtures.ts. Seeds 1–3 produced no breaks over 900 frames each.

Still needed at build time after approval and final data: budget, stars, engineerCost and calibration in the level (the draft's money figures are placeholders); the optimiser's best in fixtures/known-designs/cable-stayed.json; S8 scenario and full level digests in s08/baseline.json, M23 clear-results.json for Cable-stayed and review any previous last-level changes. Do not blanket-record earlier entries.

## M18d2: `m18d2.patch`

*Written 2026-12-29.* Apply it in the same change as M18d2, from the repository root: `git apply --3way tests/m18-updates/m18d2.patch`. Changed places are marked `M18d2 revision` (the hash file can't carry a mark). Checked with `git apply --check` on be2494a1, and run against a throwaway copy with the two levels registered (no channel code): only the channel and card tests and AC-S8-02 (needs its new baseline entries) failed.

| File | For | Change |
|---|---|---|
| `tests/unit/levels/packs.test.ts`, `tests/acceptance/m18/card-schema.test.ts`, `tests/acceptance/m20/start-state.test.ts` | AC-M18-16, 40, 41 | nine world levels, 19 in all |
| `tests/acceptance/m18/coming-soon.test.ts`, `coming-soon.spec.ts` | AC-M18-61 | one placeholder (10); "1 more bridge coming soon" |
| `tests/acceptance/m18/m18c-levels.test.ts`, `stone-arch-level.test.ts`, `railway-truss-level.test.ts`, `stone-viaduct-level.test.ts` | AC-M18-13, 19, 25, 28 | `validate-levels` counts nine; lesson rows for Cantilever and Suspension |
| `tests/acceptance/m21/design.test.ts`, `tests/acceptance/m23/fix-tips.test.ts` | AC-M21-01, AC-M23-43 | 19 levels |
| `tests/acceptance/m27/lay-road.test.ts` | AC-M27-01 | 16 road pieces on each new level |
| `tests/fixtures/determinism/hashes-world.json`, `s05/engine`, `s08/campaign`, `s09/engine` | AC-S5-01, S8-02, S9-01 | the four new runs and the file's new digest; every earlier run is kept |
| `tests/acceptance/s05/fixtures.ts` | AC-S5-03 | strike positions for the two levels (no breaks at seeds 1 to 3, checked on the drafts) |

Still for the build, after the user approves the figures: budget, stars, `engineerCost` and `calibration` in both level files (the drafts' money figures are placeholders from the 2026-12-18 probes); a line each in `tests/fixtures/m17/engineer-costs.json`; the S8 scenario and level digests in `tests/acceptance/s08/baseline.json`; M23's `clear-results.json`. Add only new entries. Cards: the drafts have none; `validate-levels` fails a world level without one.
