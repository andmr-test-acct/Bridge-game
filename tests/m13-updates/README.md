# Updated tests for M13 (approved 2026-11-30)

These are full replacement copies of earlier milestones' tests, revised for M13's behaviour (docs/acceptance/M13-usability.md, "Earlier criteria this revises"). They describe M13, so they would fail on today's code. The test runners don't pick up this folder, so it can't break CI. The M13 build swaps each file in when it builds the behaviour it covers.

The base for each copy is the file on `claude/bridge-m11-build`. Each copy carries a dated note: "Revised 2026-11-30 for AC-M13-NN".

## Swapping a file in

Each copy mirrors its target path under `tests/`; for example, `tests/m13-updates/acceptance/m07/opening.spec.ts` replaces `tests/acceptance/m07/opening.spec.ts`. Its relative imports are one level deeper, so that it type-checks where it is. When you move it, take that level back out:

```sh
f=acceptance/m07/opening.spec.ts
sed -e "s#'\.\./\.\./\.\./\.\./src/#'../../../src/#g" -e "s#'\.\./\.\./\.\./support/#'../../support/#g" \
    -e "s#'\.\./\.\./\.\./src/#'../../src/#g" -e "s#'\.\./\.\./support/#'../support/#g" \
    tests/m13-updates/$f > tests/$f
```

Run the first pair of substitutions for `acceptance/…` files and the second pair for `e2e/…` files; mixing them would rewrite paths twice. Some copies import `tests/support/hook-m13.ts`, which the build merges into the hook as usual.

## Swapped in so far
- **M13a (merged 2026-12-07, PR #13):** `acceptance/m09/cards.test.ts` and `acceptance/m09/rules.test.ts`. Their copies here are now the same as the live tests; don't swap them in again.

- **M13c (2026-12-07, branch `claude/bridge-m13c-build`):** `acceptance/m06/pier-note.spec.ts`, `acceptance/m08/clear.spec.ts`, `acceptance/m08/clear.test.ts`, `acceptance/m09/pier-select.spec.ts`, `acceptance/m09/why.spec.ts` (its AC-M13-18 line comes with it), `acceptance/m12/placing.spec.ts` and `e2e/wf08-getting-help.spec.ts`. Swapped with the `acceptance/…` and `e2e/…` sed pairs above. Don't swap them in again.

- **M13d (2026-12-07, branch `claude/bridge-m13d-build`):** `acceptance/m05/run-end.spec.ts`, `acceptance/m07/controls.spec.ts`, `acceptance/m07/opening.spec.ts`, `acceptance/m07/performance.test.ts`, `acceptance/m07/rerun.test.ts` and `acceptance/m08/assisted.spec.ts`. Swapped with the `acceptance/…` sed pair. Don't swap them in again.
- **M13e (2026-12-08, branch `claude/bridge-m13e-build`):** `acceptance/m04/analysis-view.spec.ts`, `acceptance/m09/see-it.spec.ts`, `e2e/wf02-analyse.spec.ts` and `integration/analysis-view.test.ts`. Swapped with the `acceptance/…` pair (first two) and the `e2e/…` pair (last two). Don't swap them in again.

## The files

| File | For | What changes |
|---|---|---|
| `acceptance/m05/run-end.spec.ts` | AC-M13-12 | Play-on of 1 s after a win and 2 s after a loss. The test now checks the frame the run ends on. |
| `acceptance/m06/pier-note.spec.ts` | AC-M13-07, 08, 09 | The level note's exact new text. Buying the pier attaches your joint, with the new message. Esc ends the chain before buying. |
| `acceptance/m06/result.spec.ts` | AC-M13-04 | The over-budget status is read from `result-status`. |
| `acceptance/m07/controls.spec.ts` | AC-M13-12 | `resultFrame + 121` after a loss. |
| `acceptance/m07/opening.spec.ts` | AC-M13-12, 13 | `resultFrame + 61` after a win. Behind the result panel, and again on leaving the replay, the scene is the moment of failure (`getResultScene()`), not the run's last frame. |
| `acceptance/m07/performance.test.ts` | AC-M13-12 | The longest run is 3,720 frames. |
| `acceptance/m07/rerun.test.ts` | AC-M13-12 | Play-on of 60 or 120 frames by outcome: `+ 120 / + 121` for the losing run; the helpers step the same. |
| `acceptance/m08/assisted.spec.ts` | AC-M13-15 | An unplayed tile shows "Not played yet" with no stars. The tile-layout test compares semi-solid stars with each other. |
| `acceptance/m08/clear.spec.ts` | AC-M13-10, 22 | AC-M8-24's Clear is now "Clear everything" (`clear-confirm-everything`), with the body "Undo brings it back." After Load into editor, Show guide brings the guide back before it's checked. |
| `acceptance/m08/clear.test.ts` | AC-M13-10 | `clear()` becomes `clear({ keepRoad: false })`. |
| `acceptance/m08/touch.spec.ts` | AC-M13-01 | "Half the canvas in portrait" is replaced by: in landscape the hint panel is inside the left rail with at least 560 × 480 px free; in portrait nothing crashes and hint 4 can be reached. |
| `acceptance/m09/cards.test.ts` | AC-M13-19 | AC-M9-10's sentence count and key phrases are checked on `physics` (M9's Why), not `why`. |
| `acceptance/m09/pier-select.spec.ts` | AC-M13-09 | The sold messages name no ID: "The pier was sold…". |
| `acceptance/m09/rules.test.ts` | AC-M13-20 | Header only: `not-road` joins the variants. The fixtures keep theirs. |
| `acceptance/m09/see-it.spec.ts` | AC-M13-17, 02, 25 | "Centred" means centred in the free scene rectangle, not the canvas. The two unstable `getAnalysis().message` checks read AC-M13-25's new wording (changed 2026-12-08). |
| `acceptance/m09/why.spec.ts` | AC-M13-22, 18 | Show guide after Load into editor. Vehicle at position is chosen before looking for the slider. |
| `acceptance/m12/placing.spec.ts` | AC-M13-07 | Esc ends the chain after a click-click placement, before the tap-tap placement and before AC-M12-05's new placement. |
| `e2e/wf05-reload.spec.ts` | AC-M13-04, 02 | "Passed!" is read from `result-status`; the single-file test places the bridge with the new `initialView(page, level)`. |
| `e2e/wf03-test.spec.ts` | AC-M13-04 | "Passed!" is read from `result-status`, not the whole `result-title`. |
| `e2e/wf06-over-budget.spec.ts` | AC-M13-04 | "Not passed — over budget by $…" is read from `result-status`. |
| `e2e/wf10-offline.spec.ts` | AC-M13-04 | "Passed!" is read from `result-status`; the bridge is placed with the new `initialView(page, level)` (AC-M13-02 framing). |
| `e2e/wf08-getting-help.spec.ts` | AC-M13-10, 22 | Clear everything. After Load into editor the guide is off, and Undo doesn't turn it back on. |
| `acceptance/m04/analysis-view.spec.ts` | AC-M13-25 | AC-M4-16's unstable message is the new wording ("This bridge isn't stable, so no vehicle or forces are shown. …"). Nothing else changes. |
| `e2e/wf02-analyse.spec.ts` | AC-M13-25 | The same new unstable message. |
| `integration/analysis-view.test.ts` | AC-M13-25 | The same new message from `AnalysisView.info().message`. Its imports are one level deeper too: take `integration/…` back out with the `e2e/…` sed pair. |

## Changed in place on this branch (correct before and after M13)

- `tests/support/game.ts`: `placeMember` presses Esc after its second click only when a member was placed and a placement is still going. Before M13 nothing is pressed; from M13 that ends the chain. On the M11 build, the tests that use it (`m03/*`, `m08/guide.spec.ts`, `wf01`, `wf02`, `wf03`, `wf08`) pass: 40 of 40.
- `tests/support/ui-only.ts`: `clickDesign` presses Escape after each member's second click, always (the single-file build has no hook to check `placing`). Before M13 the Escape does nothing here; from M13 it ends the chain. WF-04, 05, 08 and 10 use it. Agreed with the user 2026-12-07.

- `tests/support/hook.ts`: `DrawnLabel.kind` gains `'force'` (AC-M13-17: the kN labels join the ID labels in `getDrawnLabels()`; `hook-m13.ts` already says so). Type only. Build chat, 2026-12-08.

## Checked; no change needed

These were on the M13 file's list, but nothing in them conflicts with M13:

- **Chaining:** `m03/editing.spec.ts`, `m03/placing.spec.ts`, `m03/undo-mirror.spec.ts` (their placements go through `placeMember`), `m04/*`, `m05/fbd-loads.spec.ts`, `m06/flow.spec.ts` (only starts a placement), `m08/guide.spec.ts`, `m08/load.spec.ts`, `m09/explain.spec.ts`, `m12/camera.spec.ts`, `m12/layout.spec.ts`, and `wf01`, `wf02`, `wf03` and `wf09`. No test there places members by direct clicks and then clicks again expecting a fresh start.
- **Starting on Road:** `m03/materials-hud.spec.ts` line 20 (the material is the last one clicked, Wood, either way) and `m03/placing.spec.ts` line 32 (it chooses Wood first).
- **Result buttons:** `m06/flow.spec.ts`, `m08/around-test.spec.ts` (it already reads level 2's ID from the play order), `m08/hints.spec.ts` and `wf04`. None of them checks the button order, `primary` or focus.
- **Pier:** `wf09-pier.spec.ts` builds no joint at the pier's top.
- **Selection:** `m12/layout.spec.ts` checks `user-select: none` on the body only; M13 adds `text` on panel elements.
- **Materials line:** `m09/compare-materials.spec.ts`; its designs never differ from the solution in piers.

## Left to the build

- **The unit and integration tests in the M13 file's table** are the build's own and change with the code they test:
  - `tests/unit/ui/test-session.test.ts`: `PLAY_ON_SECONDS` becomes `playOnSeconds(outcome)`.
  - `tests/unit/replay/player.test.ts`: `frameCount - 181`.
  - `tests/integration/replay.test.ts`
  - `tests/unit/learning/diagnosis-rules.test.ts`: plain leads.
  - `tests/unit/ui/level-note.test.ts`: the pier note.
  - `tests/integration/pier-select.test.ts`: messages.
  - `tests/integration/design-renderer.test.ts`: the draw order.
  - `tests/unit/learning/material-diff.test.ts`: the pier clause.
  - `tests/integration/builder-input.test.ts`: chaining.
- **Comments only:** "3 s" / "3 simulated seconds" in `tests/support/hook.ts` (line 197), `tests/support/hook-m07.ts` (line 4) and `tests/support/replay.ts`. They're harmless; update them with the swap.
- **To check once M13 runs:**
  - the portrait cases in `m06/flow.spec.ts` (AC-M6-22), `m09/touch.spec.ts` and `m12/layout.spec.ts`, since portrait isn't a target;
  - whether `hint-toggle` (M8) survives beside `left-rail-toggle`.
