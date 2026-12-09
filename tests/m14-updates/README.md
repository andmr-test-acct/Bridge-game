# Updated tests for M14

These are full replacement copies of earlier milestones' tests, revised for M14's behaviour (`docs/acceptance/M14-visual-polish.md`, "Earlier criteria this revises"). They describe M14, so they fail on code without it. The test runners don't pick up this folder, so it can't break CI. The M14 build swaps each file in when it builds the behaviour it covers.

The base for each copy is the file on `main` at `2eccf52`. Each copy carries a dated note: "Revised 2026-12-08 for AC-M14-NN".

## Swapping a file in

Each copy mirrors its target path under `tests/`, with its relative imports one level deeper. When you move it, take that level back out:

```sh
f=acceptance/m08/guide.spec.ts
sed -e "s#'\.\./\.\./\.\./\.\./src/#'../../../src/#g" -e "s#'\.\./\.\./\.\./support/#'../../support/#g" \
    tests/m14-updates/$f > tests/$f
```

## Swapped in so far
- **M14e2 (2026-12-09, `claude/bridge-m14e2-build`):** `acceptance/m08/assisted.spec.ts`, `acceptance/m06/flow.spec.ts`, `acceptance/m14/scenery-sky-grid.test.ts`, `acceptance/m14/chrome-panels.spec.ts`, `acceptance/m14/chrome-buttons.spec.ts`.
- **M14a (merged 2026-12-08, PR #26):** `acceptance/m08/guide.spec.ts`. Its copy here is now the same as the live test; don't swap it in again.

## The files

| File | For | What changes |
|---|---|---|
| `acceptance/m08/guide.spec.ts` | AC-M14-08 (revises AC-M8-13) | Each guide member's colour is the guide colour: the road's dash is `#7a8090`, the others their material's (new) colour. The on-top pixel test samples your own road member's drawn pixel, checked against an empty scene, instead of the road's flat fill. Checked 2026-12-08 on `claude/bridge-m14a-build`: 15 of 15 pass (the current file fails 5 there). |
| `acceptance/m13/layout.spec.ts` | AC-M14-33 (revises AC-M13-05) | `hint-more` reads "More below" and holds a `chevron-down` icon, not "More below ▾" (line 385 and the test's name). Nothing else changes. M14e1. |
| `acceptance/m13/results.spec.ts` | AC-M14-33 (revises AC-M13-15) | The level-select key line reads "Earned with help: pass on your own to fill it in." and holds a `star-half` icon, not "◐ …" (line 141). Nothing else changes. M14e1; Checked again for M14e2: this file's star checks read boxes and names only, so AC-M14-36 needs no second revision (but see the risk with `getBoundingClientRect` of a `<clipPath>` child in the M14e2 report). |


**M14e2 (AC-M14-36 to 40), added 2026-12-08:**

| File | For | What changes |
|---|---|---|
| `acceptance/m08/assisted.spec.ts` | AC-M14-36 (revises AC-M8-08) | A star has no text and holds one svg: the two `toHaveText('★' / '☆')` checks (lines 50 and 73) become `toHaveText('')` plus one `svg`. Based on the live file (which already has the M13 copy swapped in). |
| `acceptance/m06/flow.spec.ts` | AC-M14-36 | Line 91: a tile's earned stars are counted by `data-state="solid"`, not read as `'★'.repeat(n)`. |
| `acceptance/m14/scenery-sky-grid.test.ts.txt` | AC-M14-39 (revises AC-M14-22's sun bullet) | A copy of an M14 test, **not yet done**; kept as `.txt` because it imports M14c's modules, which don't exist yet (the type check would fail on it). Swap it in when M14e2 is built (`sed` as above, and drop the `.txt`), *after* M14c (the live file asserts M14c's fixed 12% / 88% x 22%, which M14c must pass first). The sun test checks the side, radius, colour and that `Scenery.sun.at` is the `sunAt` given; `view` passes a `sunAt`. The placement itself is tested in `acceptance/m14/sun-place.test.ts`. |

**M14e2, added 2026-12-09 (AC-M14-43, firmer text):**

| File | For | What changes |
|---|---|---|
| `acceptance/m14/chrome-panels.spec.ts` | AC-M14-43 (revises AC-M14-30's title weight) | Titles at weight 800, not 700 (the contract header, the test's name and one `toBe`). Based on the live file with the M14e1 build's fixes (2026-12-09). Swap in with M14e2. |
| `acceptance/m14/chrome-buttons.spec.ts` | AC-M14-43 (revises AC-M14-31's result title weight) | `result-level` and `result-status` at weight 800, not 700. Based on the live file with the M14e1 build's fixes. Swap in with M14e2. |

M14e1's other earlier tests need no copy: `m08/around-test.spec.ts:70-71` and `m08/hints.spec.ts:93, 281` read "No more hints" with the panel expanded (unchanged), and `tests/unit/learning/hints.test.ts` and `m08/hints-schema.test.ts:224` use the one-argument `hintButtonLabel`. The star-text tests (`m08/assisted.spec.ts:50, 73` and its `m13-updates` copy, `m06/flow.spec.ts:91`) belong to M14e2 (AC-M14-36).
