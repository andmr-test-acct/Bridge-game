# Updated tests for M16a

Full replacement copies of earlier logic, unit and integration tests, revised for M16's behaviour (`docs/acceptance/M16-pier-placement.md`, "Changes to earlier criteria"). They describe M16, so some fail on code without it. The test runners don't pick up this folder, so it can't break CI. The M16a build swaps them in when it builds the behaviour each covers. M16b's browser tests (the `.spec.ts` files that load either river) wait for M16b's slice and aren't here.

Each copy is the live file as on `claude/gallant-goldberg-0pilmn` at the time of writing (2026-12-16), with a dated note on its first line. Two shared helpers carry the "before" data (both new files, in `tests/support/`):
- `m16-frozen.ts`: `LEVELS_FROZEN` and `BUNDLED_JSON_FROZEN` (the bundled levels with the two rivers replaced by `tests/fixtures/m16/before/<id>.json`, today's files verbatim: one slot P1, its own cost and bottomY, no riverbed), `frozenLevel(id)`, `frozenRaw(id)`, and `wrongAttemptBefore(id)` (today's wrong-attempt recipes, `tests/fixtures/m16/before-wrong/<id>.json`). Most copies only change their `import { LEVELS }` line to `LEVELS_FROZEN as LEVELS`.
- `m16-plan.ts`: `PLAN_M16`, the plan table of `tests/support/m11.ts` with the rivers' new restricted runs and Heavy river's card (`bottom-chord-tension`).

## Swapping files in

```sh
npx tsx tests/m16-updates/swap.ts                                # every copy
npx tsx tests/m16-updates/swap.ts acceptance/m11/calibration.test.ts   # named copies
```
The script re-points every relative import (each copy sits one folder deeper than its target). Checked 2026-12-16 in a scratch worktree: all 30 copies swap in and run.

## The files

| File | For | What changes |
|---|---|---|
| `unit/core/level-schema-m11.test.ts` | AC-M16-04 (AC-M11-14) | The unknown-run message lists nine runs; the test checks its shape and that it names each. |
| `unit/validation/restricted.test.ts` | AC-M16-04 | Heavy river names five runs; `pier-without` is `{ piers: [] }`; rivers frozen. **Fails until M16a is built** (the two runs). |
| `unit/validation/checks.test.ts`, `unit/validation/optimiser.test.ts` | AC-M16-05 | Frozen River crossing ($1,500 pier, $5,142 reference; `starterRaw(3)` becomes `frozenRaw`). |
| `unit/core/design-origin.test.ts`, `unit/core/level-schema-m8.test.ts`, `unit/learning/compare.test.ts`, `unit/learning/solution.test.ts` | AC-M16-05 (AC-M8-09 to 11) | Frozen River crossing (the reference buys P1; hint 3's first third stops short of the pier). |
| `integration/hints-guide.test.ts` | AC-M16-05 | Frozen River crossing. |
| `integration/game-loop.test.ts` | AC-M16-05 | The reference buys P2 now, so the test checks the piers the reference buys, not P1. |
| `acceptance/m08/clear.test.ts`, `hints-schema.test.ts`, `origin.test.ts`, `reference.test.ts` | AC-M16-05 | Frozen River crossing (the $1,500 and P1 hard-codes; hint 3's member list). `clear.test.ts` is the live file, which equals `tests/m13-updates`'s copy. |
| `acceptance/m10/feasibility.test.ts` | AC-M16-05 (AC-M10-05) | Frozen River crossing: with three slots, buying them all is over the budget, which is info in `validate-levels` (AC-M16-05), not a pass of "every variant". The $1,500 budget case still fails (checked). |
| `acceptance/m10/robustness.test.ts` | AC-M16-05 (AC-M10-06) | Frozen River crossing (P1 fixture check). |
| `acceptance/m11/calibration.test.ts` | AC-M16-04 (AC-M11-07, 12, 14) | `PLAN_M16`; AC-M11-07 removed (replaced by `tests/acceptance/m16/restricted-lessons.test.ts`); level 8's steel check is `no-pier-no-steel`; the unknown-run message lists nine runs; the run-ID guard lists nine. |
| `acceptance/m11/levels.test.ts` | AC-M16-06 (AC-M11-04) | Heavy river's reference is all wood, so it is exempt from "hint 3 shows a cable". (Its hint 3 shows the piers: AC-M16-14, M16b.) |
| `acceptance/m11/progress.test.ts` | AC-M16-05, 07 (AC-M11-16) | River crossing keeps terrain, road, build area, anchors and P1's ID and place; its other slots and its reference IDs aren't compared. |
| `acceptance/m11/wrong-attempts.test.ts` | AC-M16-08 (AC-M11-13) | The rivers' fixtures are `tests/fixtures/m16/wrong/<id>.json`; Heavy river's card is `bottom-chord-tension`. After the build copies those over `tests/fixtures/levels-wrong/`, this copy still works. |
| `acceptance/m13/editor.test.ts` | AC-M16-05 (AC-M13-08, 10) | Frozen River crossing ($1,500; the reference buys P1). |
| `acceptance/m14/structure-build.test.ts` | AC-M16-01 (AC-M14-06) | Ghost tags per slot: River crossing P1 "Pier $3,400", P2 and P3 "Pier $2,150"; Heavy river P1 "Pier $3,400", P2 and P5 "Pier $1,900", P3 and P4 "Pier $2,650"; five slots drawn. (The second tag line is AC-M16-09, M16b.) |
| `acceptance/m14/scenery-terrain.test.ts` | AC-M16-02 (AC-M14-20) | River crossing and Heavy river: line -4.4 and bed -8.4 (was -6); depth = line less bed on a level with a riverbed; the lowered-floor example uses the frozen River crossing. **Fails until M16a is built.** |
| `acceptance/m14/nothing-else-changes.test.ts` | AC-M16-05, 06 (AC-M14-28) | The rivers are left out like Soft ground (redesigned on purpose); the other seven must match. |
| `acceptance/m14/effects-breaks.test.ts`, `effects-ground.test.ts`, `effects-rules.test.ts`, `scenery-crossings.test.ts`, `structure-run.test.ts` | AC-M16-08 (AC-M11-13) | **Not in the criteria's list; found by trying.** They play the rivers' wrong attempts at fixed frames (141, 144, M17, M18 ...). The new Heavy river fixture breaks at frame 111 (M63), so every number would move. These copies play today's recipes on the frozen levels instead (`wrongAttemptBefore`), so nothing in them changes. |
| `acceptance/m15/lessons.test.ts` | AC-M16-04 (AC-M15-03) | River crossing's rows are `one-pier` against `pier-without`, and `one-pier` against `deep-pier` (matters, dearer: without). **Fails until M16a is built.** |

## Not copied, and why
- Browser tests that load either river (`m06/flow`, `m06/pier-note`, `m08/*.spec`, `m09/pier-select`, `m09/compare-materials`, `m13/analysis`, `building`, `layout`, `m14/*.spec`, `e2e/wf09-pier`): M16b's slice, with `m13-updates` and `m14-updates` copies as their base.
- `tests/support/hook-m14d.ts` (a comment about Heavy river's reference), `help.ts`, `level-by-id.ts`, `level-ids.ts`, `m11.ts` (the plan table; `PLAN_M16` is the revision), `wrong-attempts.ts`: shared helpers, left alone.
- Tests that passed unchanged on today's code with the new levels' data put in (checked in a scratch worktree: slot lists, hints and costs as in the criteria, today's floors): `m10/calibration`, `m10/levels`, `m10/validate-levels`, `m11/campaign`, `m13/cards`, and the rest of `m14`. The data-only check can't see the new floor, so re-run `m14`'s logic tests in the build (`scenery-*`, `contrast-framed`, `looks`).
