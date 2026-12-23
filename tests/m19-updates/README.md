# M19: changes to earlier tests

Slices 1, 2 and 4 are replacement copies; from M19b2 (slice5) on they are patches (the user). Each copy sits at its target path under `tests/`, with that path's relative imports, so swapping it in is a plain copy. Changed lines are marked `// M19a revision`, and each file's first line says what changed. The originals aren't edited until the slice is built.

## slice1: AC-M19-04 and AC-M19-05 (levels open on Grid 0.5 m; Lay road in the editor)

Swap in with: `cp -r tests/m19-updates/slice1/. tests/`

All of them change for AC-M19-04. AC-M19-05 changes no earlier test. None needs Erase or removes Delete.

| File | For | What changes |
|---|---|---|
| `support/ui-only.ts` | AC-M19-04 | `clickDesign` presses `grid-size` until it reads "Grid 0.5 m", instead of once |
| `acceptance/m03/editing.spec.ts` | AC-M19-04 | AC-M3-16's cycle starts at 0.5 m; reaches 0.25 m by reading the label |
| `acceptance/m03/placing.spec.ts` | AC-M19-04 | AC-M3-02 reaches 0.25 m by reading the label |
| `acceptance/m08/guide.spec.ts` | AC-M19-04 | two AC-M8-14 tests set the 1 m grid first |
| `acceptance/m12/layout.spec.ts` | AC-M19-04 | AC-M12-19: one tap of `grid-size` now gives 0.25 m |
| `acceptance/m12/snapping.test.ts` | AC-M19-04 | tests that need 0.25 m or 1 m set it |
| `acceptance/m14/scenery.spec.ts` | AC-M19-04 | AC-M14-24 walks the sizes from 0.5 m |
| `acceptance/m16/pier-taps.test.ts` | AC-M19-04 | one AC-M16-11 test sets the 1 m grid |
| `acceptance/m18/stone-arch-grid.test.ts` | AC-M19-04 | 1 m levels and odd spacings open on 0.5 m |
| `acceptance/m18/size.spec.ts`, `size-m18a2.spec.ts` | AC-M19-08's target | 346,500 becomes 348,663 bytes (main measured 345,663 + 3,000; the user agreed, 2026-12-22) |

Three unit and integration tests also assume the 1 m opening. They aren't approved tests, so the build updates them:

- `tests/integration/builder-input.test.ts`: "keyboard: undo/redo shortcuts, tool and toggle keys"
- `tests/integration/hints-guide.test.ts`: "ends a member exactly on a guide joint within the radius while the guide is drawn, and on the grid otherwise"
- `tests/unit/testing/test-hook.test.ts`: "reports the design with member lengths, the editor state and cost"

The build also has to put the opening size back on a new visit (`Builder.newVisit`): reopening the same level reuses its Builder.

## slice2: AC-M19-01, 02, 03, 06 and 08 (Delete goes; Erase, Lay road and the new note wording arrive)

Swap in after slice1, with: `cp -r tests/m19-updates/slice2/. tests/`

Files marked * also have a slice1 copy; their slice2 copy is based on it.

| File | For | What changes |
|---|---|---|
| `acceptance/m03/editing.spec.ts` * | AC-M19-03 | AC-M3-24: the Erase tool replaces the Delete button |
| `acceptance/m06/pier-note.spec.ts` | AC-M19-03 | the note's wording (not in the criteria's list) |
| `acceptance/m09/pier-select.spec.ts` | AC-M19-01, 03 | the pier is sold by Erase, not the Delete button |
| `acceptance/m12/layout.spec.ts` * | AC-M19-03 | AC-M12-19: Delete's on-screen control is Erase |
| `acceptance/m12/touch-ui.spec.ts` | AC-M19-01 | AC-M12-16: the member is removed with Erase |
| `acceptance/m13/building.spec.ts` | AC-M19-03 | the note's wording; the pier sold with Erase, no "Sell pier" label (the frozen river's hint check is unchanged) |
| `acceptance/m13/layout.spec.ts` | AC-M19-08 | AC-M13-03: no "Delete's label" case; "Erase on" added; still checks every level |
| `acceptance/m14/chrome-icons.spec.ts` | AC-M19-03 | AC-M14-33: the Delete button's recorded tooltip is skipped (not in the criteria's list) |
| `acceptance/m16/pier-taps.spec.ts` | AC-M19-03 | AC-M16-12: each pier sold with Erase takes its own price off, in place of the "Sell pier" label |
| `acceptance/m16/price-rule.test.ts` | AC-M19-03 | AC-M16-08: the note's wording (not in the criteria's list) |
| `acceptance/m18/b3-viaduct-piers-touch.spec.ts` | AC-M19-03 | AC-M18-53: sold with Erase |
| `acceptance/m18/stone-viaduct-touch.spec.ts` | AC-M19-03 | AC-M18-20: sold with Erase |
| `e2e/wf01-editing.spec.ts` | AC-M19-01 | the journey also erases one member, undone and redone with the session; the keyboard deletion is kept |
| `e2e/wf02-analyse.spec.ts` | AC-M19-03 | the hanger is deleted with the Delete key (not Erase, which M19b turns off while Force Analysis is open) |
| `e2e/wf12-tablet.spec.ts` | AC-M19-01, 03 | the hanger is deleted by an Erase tap; a free joint and its members by a 0.5 s press and hold, then undone |

Listed in the criteria but not changed, because nothing in them breaks: `m09/why.spec.ts`, `m14/scenery-cache.spec.ts`, `m16/several-piers.test.ts` (only a comment names the Sell label), `m18/stone-arch-touch.spec.ts`. The copies under `m13-updates`, `m14-updates` and `m18-updates` are records and aren't run.

One unit test isn't an approved test, so the build updates it: `tests/unit/ui/level-note.test.ts` (the note's wording). The size target in the slice1 copies of `m18/size*.spec.ts` also holds for slice 2.

The build also adds `'erase'` to `getEditor().tool` in `tests/support/hook.ts` (and can merge in `hook-m19.ts`): until then `npm run typecheck` fails in `tests/unit/testing/test-hook.test.ts`.

## slice3: AC-M19-07 (random edit sequences)

No earlier test changes. It needs only slice 1's `Editor.layRoad()`.

## slice4: M19b1 (AC-M19-10 to 15: plain-English hints, the two road cards, Force Analysis, size)

Swap in with: `cp -r tests/m19-updates/slice4/. tests/` (slices 1 to 3 are already in `tests/`; slice4 is based on those files).

| File | For | What changes |
|---|---|---|
| `acceptance/m04/analysis-view.spec.ts` | AC-M19-14 | AC-M4-13: the tooltip says "pulled", "squeezed" or "loose", not the state's name |
| `acceptance/m04/clarity.spec.ts` | AC-M19-14 | AC-M4-21: chooses Scaled first, which is no longer the default |
| `acceptance/m08/touch.spec.ts` | AC-M19-11 | AC-M8-20: the panel can scroll with "Why?" in it, so each control is scrolled into view, then measured; "Why?" is measured too |
| `acceptance/m10/levels.test.ts` | AC-M19-10 | AC-M10-17: "32 kN" is in hint 1's Why, not hint 2 |
| `acceptance/m13/analysis.spec.ts` | AC-M19-14 | AC-M13-16: Scaled is chosen, not assumed; a reload gives % of capacity |
| `acceptance/m13/building.spec.ts` | AC-M19-10 | AC-M13-06: First crossing's new description |
| `acceptance/m14/chrome-panels.spec.ts` | AC-M19-10, 11 | AC-M14-30: plays First crossing with its old words (`fixtures/m19/before-first-crossing.json`); in the failed-test states the level note's height isn't compared |
| `acceptance/m14/nothing-else-changes.test.ts` | AC-M19-12 | AC-M14-28: First crossing's road-only attempt has the bare-road card |
| `acceptance/m15/soft-ground.test.ts` | AC-M19-10 | AC-M15-06: no kN figure in the hints; "lower supports" |
| `acceptance/m18/stone-cards-unchanged.test.ts` | AC-M19-12 | AC-M18-12: the same road-only card |
| `acceptance/m18/stone-look.spec.ts` | AC-M19-14 | AC-M18-11: the legend and tooltip words (the stone line is unchanged) |
| `acceptance/m18/size.spec.ts`, `size-m18a2.spec.ts`, `acceptance/m19/size-m19a.spec.ts` | AC-M19-15 | the target is 353,338 bytes |

No unit, integration or E2E test needed a change when tried against a throwaway prototype of M19b1. The criteria also named `wf02`, `wf04`, `wf07`, `wf08`, the M8 hint tests, `m11/levels`, `m16/rivers`, `m13/cards`, `m13/touch`, `m12/touch-ui`, `m14/look` and `m14/hints-show`; none of them breaks.

## slice5: M19b2 (the guided First crossing, AC-M19-17 to 21), a patch

Apply with: `git apply --3way tests/m19-updates/slice5.patch`. Changed places are marked `M19b2 revision`. It's based on `main`
with M19b1 merged (slice4 already swapped in).

The guide shows on First crossing while it has no star and `bridge-game.guide` isn't `done`. So the shared openers set the flag, and
no other earlier test needs a change. The helper is `tests/support/guide-flag.ts` (already on the branch: `skipGuide`, and `keepGuide`
for the guide's own tests).

| File | For | What changes |
|---|---|---|
| `support/loop.ts` | AC-M19-19 | `openApp` and `startLevel` mark the guide done |
| `support/level-by-id.ts` | AC-M19-19 | `startLevelById` does the same |
| `acceptance/m08/touch.spec.ts`, `e2e/wf10-offline.spec.ts` | AC-M19-19 | they open the page themselves, so they call `skipGuide` too |
| `acceptance/m18/size.spec.ts`, `size-m18a2.spec.ts`, `acceptance/m19/size-m19a.spec.ts`, `size-m19b1.spec.ts` | AC-M19-21 | the size target is 356,898 bytes (M19b1's measured 352,898 + 4,000) |

Tests that take `localStorage` away (`m06/saving`, `m08/hints`, `m14/chrome-panels`' storage notice) will see the guide on First
crossing once it's built. None of them reads the level note there, so they aren't changed.

**Contract for the build:** merge `tests/support/hook-m19b2.ts` (`getGuide()`) into `hook.ts`.

## slice6: M19b2 after its play-test (AC-M19-17 to 21 and 23), a patch for `claude/bridge-m19b2-build`

It applies to the build branch (checked on `a8fb61c`, slice5 already in), not to `main`. From the build branch:

```
git fetch origin claude/zen-babbage-k1ajse
git show origin/claude/zen-babbage-k1ajse:tests/m19-updates/slice6.patch | git apply --3way
git show origin/claude/zen-babbage-k1ajse:docs/acceptance/M19-usability.md   # the revised criteria (AC-M19-17 on)
```

| File (`tests/acceptance/m19/` unless it says) | For | What changes |
|---|---|---|
| `guide-step.test.ts`, `support/guide-texts.ts` | AC-M19-17, 18 | the new texts and steps, `note`, `outline` and `marks` in what `guideStep` returns; strange bridges |
| `guide-panel.spec.ts`, `support/guide.ts`, `tests/support/hook-m19b2.ts`, `tests/support/hook.ts` | AC-M19-18 | the welcome card, the card, numbered marks (`getGuide().marks`, was `rings`), the pulse, the wood ending by itself, the steps beside a result |
| `guide-once.spec.ts` | AC-M19-19 | when the welcome card shows |
| `guide-path.spec.ts` | AC-M19-20 | starts at the welcome card; taps the marks in order |
| `guide-fit.spec.ts` | AC-M19-21 | where the card may sit; the iPad inspects on the 1.5 m bridge |
| `size-m19b2`, `size-m19b1`, `size-m19a`, `m18/size`, `m18/size-m18a2` (`.spec.ts`) | AC-M19-21 | 362,000 bytes |
| `analysis-closed.spec.ts` (new) | AC-M19-23 | a level always opens in the normal view |
| `m14/chrome-panels.spec.ts` | AC-M14-30, for AC-M19-19 | the box check hides "Show me again", which moves First crossing's hint panel (the user agreed 2026-12-23) |

**For the build:**
- Take AC-M19-17 to 21 off the `built` list in `tests/milestones.json` until they pass again, or CI blocks; then add AC-M19-23 too.
- Its own `tests/integration/guided-level.test.ts` needs two changes: the step beside a lost result is `fell` (was `triangles`), and beside a win over budget `over-budget` (was `forces`).
- The interfaces are in the headers of `guide-step.test.ts`, `support/guide.ts` and `hook-m19b2.ts`.
- `src/learning/guide.ts` counts as code that decides results (`tests/unit/tools/exact-maths.test.ts`), so no `Math.hypot` there.
- `game.builder` is made anew when a level loads: anything hooked onto it must be hooked on again.

**Checked 2026-12-23.** On today's build 26 of the 27 logic tests and 23 of the 24 browser tests fail, for the missing feature (the other two pass because what they check hasn't changed). Against a throwaway version all pass (single file 361,697 bytes, 303 spare), and so do 270 of 273 earlier browser tests in M4 to M9, M12 to M14, M18 and M19. The other three were AC-M14-30's box check, which this patch now settles (checked on `a8fb61c`).

*CI time:* 24 browser tests, about 1 minute; the logic tests about 1 second.

## Replay fix (AC-M19-24 to 28): `replay-fix.patch`

Apply it in the same change as the replay fix, from the repository root: `git apply --3way tests/m19-updates/replay-fix.patch`. Checked against `main` at `33176d1` (M19 done, PR #87). M19 stays done, so the tests, this patch and the fix reach `main` in one PR. Changed places are marked `Replay fix revision`.

| File | For | What changes |
|---|---|---|
| `tests/acceptance/m07/rerun.test.ts` | AC-M7-01, 02 (and 08's players) | Players get the run's frames. No restarts: it counts simulation steps and builds (none). AC-M7-02 compares every frame, stepping forward and back, with the run **and** with a separate fresh run, `Object.is` on every number, and checks what the drawing reads as well |
| `tests/acceptance/m07/performance.test.ts` | AC-M7-14 | Every seek limit is 10 ms; the 200-member bridge is also sought back to the start; playing and stepping cost no simulation step |
| `tests/acceptance/m09/determinism.test.ts` | AC-M9-19 | The fresh re-run is stepped by the test, not by the replay |
| `tests/unit/replay/player.test.ts` | unit | Stand-in frames instead of a stepping stand-in simulation |
| `tests/m13-updates/acceptance/m07/rerun.test.ts` and `performance.test.ts` | type check | **Removed.** Record copies, swapped in on 2026-12-07 and never run since, but still type-checked, so they would break `npm run typecheck` (AC-M2-10). Git history keeps them |
| `m18/size`, `m18/size-m18a2`, `m19/size-m19a`, `m19/size-m19b1`, `m19/size-m19b2` (`.spec.ts` in `tests/acceptance/`) | AC-M19-28, AC-M14-27 | the target is 362,500 bytes (was 362,000), and the overall limit 410,000 (was 370,143) |

Not in the patch, because nothing runs them on `main` yet: `size-replay-fix.spec.ts` (362,500) and `tests/acceptance/m18/size-m18b2.spec.ts` (370,000, AC-M18-57). They already have the final numbers. M18b2's own patch takes the five above to 370,000.

## Guide fixes (AC-M19-17, 18, 21 revised; AC-M19-29 and 30 new): `guide-fixes.patch`

The criteria are `docs/ideas/guide-fixes-criteria.md` (agreed 2026-12-23). Apply the patch in the same change as the fixes, from the repository root, **after M18b2 is merged**: `git apply --3way tests/m19-updates/guide-fixes.patch`. M19 stays done, so the new tests are in the patch too: new failing tests in `tests/acceptance/m19/` on their own would block CI. Changed places in old tests are marked `Guide fixes revision`.

| File (`tests/acceptance/m19/` unless it says) | For | What changes |
|---|---|---|
| `guide-fixes.test.ts` (new) | AC-M19-17, 18 | every new text, mouse and touch; section 3's table; mark 2; the line about Clear; the four cases with no "folded"; "never stuck" (seed 20261223); following only the card from 14 awkward starts; text lengths; the game sets `fell` |
| `guide-fixes.spec.ts` (new) | AC-M19-18 | a wrong start by mouse (Esc, then Clear keeping the road) and by touch (Cancel); a win with no road triangles, with no Skip |
| `size-guide-fixes.spec.ts` (new) | AC-M19-29 | at most M18b2's size + 1,000 bytes, and at most 371,000 (+ 1,300 since the build, agreed 2026-12-23) |
| `size-m19a`, `size-m19b1`, `size-m19b2`, `size-replay-fix`, and `m18/size`, `size-m18a2`, `size-m18b2` | AC-M18-08, 57; AC-M19-08, 15, 21, 28 | the target goes from 370,000 to 371,000 (agreed 2026-12-23) |
| `tests/fixtures/m19/no-triangles.json` (new) | AC-M19-17 | wins with no triangle on any road piece. Probed: $1,869, stable, worst 28%, win after 4.17 s |
| `support/guide-texts.ts` | AC-M19-17 | the new texts |
| `guide-step.test.ts` | AC-M19-17, 18 | `fell`; the new "doesn't help" text; your own top at y = 0.5 (2 can't be reached by wood); the count pattern is now "triangles done", and a triangles text with no count fails |
| `guide-panel.spec.ts`, `guide-path.spec.ts`, `guide-once.spec.ts` | AC-M19-17 | "The road folded…" after a real fall |
| `guide-fit.spec.ts` | AC-M19-21 | the new texts; Skip is measured by touch at every step it shows on (not after the win, where it's now hidden) |
| `tests/integration/guided-level.test.ts` | AC-M19-18 | "Skip on 'done' hides it" goes |

**Contract for the build:**
- `LastResult` (`src/learning/guide.ts`) gains `fell?: boolean`: in that run a vehicle fell, and no piece or anchor broke. Left out, it means false. The game sets it when the run ends, so it's in `game.tour.last`.
- `guideStep`'s signature doesn't change. No new test IDs or hook methods. `guide-skip` stays in the page, hidden beside a pass.
- `size-guide-fixes.spec.ts` has one constant marked **FOR THE BUILD**, `M18B2_MEASURED`: 369,284, M18b2 as signed off. Change it if `main` measures differently.

**Checked 2026-12-23.**
- On today's code with the patch: 49 of 68 tests in `guide-fixes.test.ts` and `guide-step.test.ts` failed, and 15 of 30 browser tests in the guide files, each for the missing feature. The few new tests that passed check what mustn't change.
- Against a throwaway version (not pushed), on `claude/bridge-m18b2-build` with the patch: 737 of 737 unit and integration tests, typecheck and lint pass, and `npm run test:acceptance -- --only M13,M19` passes (M19's browser run: 85 passed). The texts fit at 1280 x 720 and 1024 x 768.
- Size with the throwaway version: 369,090 bytes on the M18b2 branch (368,371 + 719), within 369,371. On `main`, 362,246 + 723.
- `git apply --check` passes on this branch, `main` (`53cbbd2`) and `claude/bridge-m18b2-build` (`ecdf0e3`).
- The four older 362,500 size tests fail on `main` with the fixes (362,969 bytes), until M18b2 raises them to 370,000. So build this after M18b2.
- **After M18b2's play-test** (369,284 bytes), the fixes would reach about 370,003, so the limit went up to 371,000 (the user). The patch now needs M18b2 in `main` to apply. Checked again on `main` with M18b2's final version: the same 49 of 68 logic tests fail; lint passes. The throwaway version wasn't run again.

*CI time:* 3 new browser tests, about 20 to 30 seconds together; the new logic tests about 5 seconds, nearly all of it "never stuck".

