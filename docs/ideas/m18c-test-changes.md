# M18c test changes

*Revised 2026-12-27 (the user agreed to update criteria, fixtures, earlier tests and the overall size limit)*

The base is `244a6a3db65873787db9b4e8a0c4bd4356f95c63`. The test draft is `8d3399d3bd24c941b36249777104b68073f2d28c`. The merge retained main’s planning file, Coming soon and later work. The new tests live under `tests/acceptance/m18/`. Apply [m18c.patch](../../tests/m18-updates/m18c.patch) with the build for all 31 earlier-test files, including the existing Coming soon tests. No milestone status changes.

## Decisions to review

**Growth.** On Node 24.24.0, the same locked dependencies and `npm run build:single` produced 542,251 bytes on main and 557,724 in the disposable build. The difference was **15,473 bytes** including all three levels, the stamp fix and earned pictures. I propose **16,000 bytes**, leaving 527 bytes for adjustments. The overall limit is 580,000 bytes. Both limits apply.

**Crop.** I inspected Chromium captures at 1366 × 768, 1280 × 720 and 1024 × 768. The narrowest vertical crop at 1280 × 720 clips the top of Alcántara’s central gate, the crown of Fremont’s arch and the outer rib of Sydney Harbour Bridge. The gate also meets the top edge at 1366 × 768. On Charles Bridge the left tower is partly behind the number and the lower arches lose their feet. The roof of Cornish–Windsor and the truss of Hayden remain recognisable. The iPad-sized viewport gives the most vertical room.

Keep the full width. I propose moving the crop window up on Stone arch, Tied arch and Steel arch, starting at 40% vertical object position instead of 50%. This moves the picture down about 5 px on the short laptop. For Stone viaduct try shifting the crop window down slightly to show more of the arches, with the number kept clear of the tower where possible. Check those adjustments visually before changing the centred test. No new artwork is needed.

## M18c and the shared limit

| Check | Before | Now | Reason |
|---|---|---|---|
| IDs | Draft stamp 61, size 62, no earned picture | Coming soon retains 61, stamp 62, size 63, earned picture 64. Seven M18c criteria become eight | Main already assigned 61 |
| Engineer’s cost | Missing from all three drafts and M17’s list | Covered wooden truss $7,285, Tied arch $11,966, Steel arch $17,772 | The best kept design on the actual ground, below each three-star threshold. The $9,974 design is for rock only |
| Covered wooden truss explanation | “pulled less” | “stretched less” | M23’s player vocabulary |
| Tied arch second Why and explanation | “the arch’s two feet”, “pulled apart”, “pulled tight” | “the arch’s feet”, “stretched too far”, “stretched tight” | Keep the Why within 160 characters and describe tension. An anchor can still pull out |
| Steel arch second Why and explanation | “as well pulled as squeezed” twice | “as well stretched as squeezed” twice | Same vocabulary |
| Wrong attempts | “A member was crushed”, “A soil anchor pulled out”, “Part of the bridge can fold” | “Every piece has a limit”, “Soft ground can only hold so much”, “Squares fold, triangles don't” | Current diagnosis titles for generic, anchor-pullout and mechanism. Historical first-fix text was removed in favour of the current available-material tip and folding lesson. Rule, cost and failure checks remain |
| Toolbar and results | “Grid … m” and any Next level prefix | Exact “View grid 0.5 m” or “View grid 0.25 m”, and “Next level: Steel arch” | The grid value is in View’s accessible text. The train’s result names the destination. The one-row, 44 px, framing and disabled Lay road checks stay |
| Stamp | A missing level stopped the check | A soft fixture assertion still fails but allows measurement of existing stamps | Show real clipping even on main. The arc, placement and separation limits stay |
| Level picture | Empty scene for every unlocked level | An actual pass replaces only that level’s empty scene. Saved stamps, including an assisted one, show the existing 200 × 120 drawing in a centred cover crop | Compare pixels to independently rasterised card data, check the unearned scene against a fresh scenery cache, verify locked tiles and compare all ten main canvases before and after. Six transitions and three viewport tests, with 150 s allowed per real crossing |
| Shared size | 550,000 bytes, 256,657 over M13 | 580,000 bytes, 286,657 over the same 293,343 | User’s new overall limit. Shared helper, M14 and S1 labels, S2, S5 and S12 shell checks. Slice limits stay unchanged |
| M18c size | Historical 395,071 baseline, growth 15,600 and separate 416,000 and 430,000 caps | Measured baseline and proposed growth above, plus shared cap | Remove stale totals and superseded instructions to raise each M20 allowance. Still require all three IDs in the built file |

## Earlier tests in the patch

| Check | Before | Now | Reason |
|---|---|---|---|
| Registry, pack loader, card schema | Three world levels, 13 total. First two were Stone arch and Stone viaduct | Six world levels, 16 total. Stone arch, Covered wooden truss, Stone viaduct, Tied arch, Railway truss, Steel arch | Insert the new levels at 2, 4 and 6. Check the full order and each card |
| Coming soon, AC-M18-61 | Seven placeholders, numbers 4–10, announcement of seven, book example 1 of 3 | Four placeholders, numbers 7–10, announcement of four, book example 1 of 6 | Ten slots remain. Keep the synthetic 3, 6, 9, 10 and 11 cases, lock, contrast, keyboard, layout and accessibility checks |
| Viaduct and railway touch, pier taps and level tests | Viaduct 2 after one star, railway 3 after two | Viaduct 3 after two, railway 5 after four. Title and lesson row numbers follow | Seed all earlier levels so the tests reach the same bridge. The two viaduct lesson prices and outcomes stay |
| Validation and lessons | Three validated or just matching totals, two no-lesson rows | Exactly six pass with zero failures, four no-lesson rows | Covered wooden truss and Steel arch add no lesson, Tied arch adds one. Retain both viaduct rows |
| Whole-pack timeouts, test/process in seconds | Stone arch 120/100, viaduct 150/140, railway 200/190 for validation. Lessons 120/100 | 400/390 for each, as in the new tests | Twice the levels and more simulations per invocation. No change to in-game timings or pass conditions |
| Bridge book and UI units | Three entries, viaduct at zero-based 1, railway at last index 2, invalid turns 3 and 5, second page named viaduct | Six entries, viaduct index 2, last index 5, first invalid index 6, second page Covered wooden truss. Penultimate unlock uses Railway truss | Preserve newest-stamp selection, page bounds, hidden names, locked entries and final button |
| M17 accessible name and M20 selector | Next is Stone viaduct at 2, book 0 of 3, 13 pictures | Next is Covered wooden truss at 2, book 0 of 6, 16 pictures | Match the new order. Keep 60 ms median, 1.5 s total and one per frame |
| M19 mechanism variants | Square and First crossing only | Also wrong/steel-arch with null variant | The single unbraced curve gets the ordinary fold card |
| M20 profiles and opening | 31 of 39 or all 39 | 40 of 48 or all 48 | Three more levels at three stars. The partial profiles remain eight short. Help counts stay fixed. Guard against both the old literal and a hard-coded new total in start-state |
| M20 synthetic expansions | 4 and 9 world levels, totals 42 and 57, insertions at 0/1/3 and 0/2/3 | 7 and 12, totals 51 and 66, insertions at 0/1/6 and 0/2/6 | Exercise one and six additions at the beginning, middle and end of the six shipped levels. Previous master has 48 stars, then earns 66 |
| M21 saved references and M23 fix tips | 13 reference designs and wrong attempts | 16 of each | Include every shipped level in round trips and possible-tip checks |
| S1 catalogue and sandbox start unit | Stone viaduct position 2 | Position 3 | Retain the real pack position when filtering |
| S5 Strong, seed 1/2/3 | No spots for these three bridges | Covered 9/10/10 m, Tied 11.5/13/13 m, Steel 14/15.5/15 m | The existing spot rule on 16, 20 and 24 m roads. Keep the no-break assertion |
| World fingerprints and S5/S8/S9 pins | Six cases, digest `fc1fcb57d0ccd86d834074369b7a783b7f75169cdfb6835942618961d0b7d8cb` | Twelve cases, digest `605e68433bffdfa72480dd3f0089bd2ddf45db283e8a89df53f1303633c68387` | The old patch conflicted. Preserve main’s six runs exactly and append the three references and wrong attempts. Recomputed all twelve in Node and checked Chromium |
| S8 scenario and whole-level digests | No entries for the three levels | Covered `2a339f71`, Tied `886840f9`, Steel `cfbad5b8`, paired with the complete SHA-256 values below | Pin the three additional scenarios and their full loaded data. All 13 existing entries stay fixed |

The new complete-level SHA-256 values, in that order, are

- `e0eb359d780682b13463702dc3217aa50e1d96161f6d3eed29aab45d19fff246`
- `b745eb3405649d783b3b64cedc8fabc7870f969f861ca203b53c0a6bad236a46`
- `b74c6555e1a11dc72ad8c4e83da59863c724544b31b00721ffd5ac164fd104f2`

## Proof

I used detached worktrees from the merge `1f7d1e2a14c70c10ef8475c3661274b99f46e8af`, copying in the revised tests and applying the patch. The red worktree’s source matched the main SHA above. The green worktree added only temporary world data and registration, stamp sizing and canvas drawing. Neither version changed physics or materials. No proof source is in the branch.

Run from the repository root in Bash with the patch applied, first with main’s source and then with the build.

```sh
npm run acceptance:logic -- tests/acceptance/m18/{m18c,coming-soon}
BRIDGE_FAST_FAIL=1 npx playwright test tests/acceptance/m18/{m18c,coming-soon,size-m18c} --project acceptance --workers=3
```

| Focused checks | Run | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| Main, logic | 45 | 20 | 25 | 0 |
| Main, Chromium | 29 | 7 | 22 | 0 |
| Disposable build, logic | 45 | 45 | 0 | 0 |
| Disposable build, Chromium | 29 | 29 | 0 | 0 |

### What failed on main

| Count | Check | Failure |
|---:|---|---|
| 3 | Level registration | The list contains the three old IDs |
| 9 | Shipped geometry, words and calibration per new level | The explicit presence check reports the missing level JSON before reading it. No missing module or collection failure |
| 3 | Ground, materials and prices | Unregistered draft IDs receive the four main toolbar buttons instead of their own materials |
| 3 | Tied arch restriction and two CLI checks | No rock run, no Covered wooden truss in validation and no new lesson rows |
| 6 | Order, three saves, grid visit and successor | The old order keeps viaduct and railway next, has no covered level to visit and lacks all three successors |
| 2 | Coming soon, logic and browser | The list starts at 4, and the pack has three real cards instead of six |
| 7 | Three openings, three solution crossings and soil labels | The level selection has no corresponding tile |
| 2 | Train successor and level selection | The first six IDs are absent and Covered wooden truss is missing |
| 2 | Stamps | Missing cards and real clipping. Hayden measured 130.2 on an arc of 119.4, Alcántara 127.1 on 119.4 |
| 1 | Single-file size | The built file has no covered-truss level |
| 6 | Live picture transitions | The new tiles are missing, either as the level to play or as the following locked tile |
| 3 | Saved pictures | All three viewports still show the empty Stone arch scene |

The 27 passes were the draft design, load, hint and diagnosis checks and existing placeholder rules. In separate negative runs I changed the $7,285 known price to $7,286, mislabelled the Tied arch failure, put “trusses” in the hint and reverted the shipped wording. The matching assertions failed. A one-dollar engineer error, a hard-coded 39-star total, one extra byte of whitespace in the checkpoint file and showing pictures before earning them were caught by the corresponding tests. Padding the build to 558,252 bytes failed growth by one byte. Padding it to 580,001 failed M14, S1 and M18c overall. The non-empty file guard still passed.

Focused earlier-test runs on the old pack also caught the old engineer’s cost list coverage, card order, registry and loader counts, viaduct and railway positions, missing mechanism variant, missing S8 scenarios, save and tip counts, and the sandbox catalogue position. After applying the build all affected suites passed. The focused counts above exclude these additional runs and deliberate faults.

### Wider checks

Final results by distinct test, counting reruns once. The 74 focused checks are included in the green total.

| Disposable build | Passed | Failed |
|---|---:|---:|
| Unit and integration | 905 | 0 |
| Acceptance logic, 28 files | 538 | 0 |
| Chromium acceptance, 20 files | 106 | 0 |
| Chromium world determinism | 1 | 0 |
| **Total** | **1,550** | **0** |

The unchanged game also passed 905 unit and integration tests. Project lint, typecheck and trace passed. An extra unfiltered `tsc --noEmit` reported the same 423 diagnostics on untouched main and the disposable build, including archived test copies. The project typecheck excludes unfinished milestones. The environment denied the tsx CLI’s IPC socket, so a local dependency shim launched the same scripts via `node --import tsx`. Playwright used a temporary headless Chromium binary. No toolchain edits are tracked. WebKit and a physical iPad were not tested.

## Tied arch calibration during the build

*Revised 2026-12-28 (the rock-only calibration needs the known arch as a starting design)*

With the user's agreement, only Tied arch’s `rock-anchors` run gains `fromKnown: true`. This supersedes the fixture instructions for that run alone. Without it the calibration check returned $11,966 against the stored $9,974. With it the run returned $9,655, within 10%. The stored cost and criterion stay at $9,974. The scenario hash stays `886840f9`. The S8 full-level digest in the baseline and patch changes from `e2d106d04139a428af066e474921b0212fb485fe34440b5e838c92eda7560704` to `704ad4b4454c965ae3ba0d35f30fe2c66cbeb4dceb6fbbeac7d1239cfbc3fa58` because it includes the calibration metadata.

## PR #163 follow-up, 2026-12-28

- **AC-M23-80.** Tied arch and its draft now list road, wood, steel in toolbar order (previously road, steel, wood). The S8 scenario hash remains `886840f9`. The ordered list changes the full-level digest from `704ad4b4454c965ae3ba0d35f30fe2c66cbeb4dceb6fbbeac7d1239cfbc3fa58` to `b745eb3405649d783b3b64cedc8fabc7870f969f861ca203b53c0a6bad236a46` in the baseline and M18c patch.
- **AC-M23-60.** Re-recorded `clear-results.json` with `RECORD=1` for the six-level world pack. Added the reference, engineer and wrong-attempt runs for Covered truss, Tied arch and Steel arch. The changed pack order updates `saved` for all three runs of Stone viaduct and Railway truss. Railway truss now has a next level, changing `rest` for its reference and engineer runs. No other existing field changed. All 48 runs matched a fresh recording on `4ce48e8` before the materials reorder, including cost, stars, outcome and time.
