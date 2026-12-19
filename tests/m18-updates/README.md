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
