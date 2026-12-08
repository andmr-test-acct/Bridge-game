# M13e and M13 closure: summary for planning (2026-12-08)

**Result:** M13 is done. PR #23 (slice e, `main` f8bfe1b) and PR #24 (milestone done, `main` 2eccf52) are merged. Full CI was green on both, with `behind_by` 0 before each merge. The user signed off the laptop play-test. **Four iPad checks are still owed** and are listed in `docs/BUILD-SESSION.md` under "Manual checks still owed":
1. Every toolbar button can be tapped, especially Force Analysis, Hint, the test speed and Test.
2. The HUD (cost and members) still reads well in its narrower wrapped form, including "Over budget".
3. The two colour-mode buttons, Fit view and the rail tab are easy to hit.
4. Chained placement by tap works, and a second finger mid-chain stops it with no extra member.

## What was built (AC-M13-16, 17, 18, 23, 24, 25)
- **25 with 16:** `UNSTABLE_MESSAGE` is the new text. An unstable design's bar shows only the load case and the warning on its first row, and hides the slider, legend (`analysis-legend`), scale, explainer and toggles. Free-joint rings are 14 px radius and 4 px wide, over a white halo 8 px wide. The compare view keeps "Unstable — add bracing".
- **16:** `AnalysisView.colourMode` lasts across levels and is never saved. Toggles are `analysis-mode-scaled` and `analysis-mode-capacity`, with `aria-pressed` and 44 px size. The compare view follows the mode.
- **17:** `frameBox` and `game.frameRequest` zoom See it on the focus and the joint. `analysisLabels` returns every label with a `box` and adds `force` labels, which are moved outwards until nothing overlaps. The Select-tool message is said by `seeIt()`. `centreCamera` is gone.
- **18:** member rows carry `data-member`, and hover or tap highlights the member in both panes. The slider shows only on Vehicle at position, and the bar says "Worst case: each bridge at its own worst position". The materials line has the pier clause.
- **24:** `Builder.abort()` now takes back the member a first finger's tap had already placed when a second finger lands.
- **23:** passes.

## Test changes
- **Swapped in** (README logged): `m04/analysis-view.spec.ts`, `m09/see-it.spec.ts`, `e2e/wf02-analyse.spec.ts`, `integration/analysis-view.test.ts`.
- **AC-M13-16's third test:** revised 2026-12-08 as planning decided (option 1). Its helper reloaded the page to unlock Soft ground and wiped the in-memory mode, so the test now unlocks Soft ground first.
- **Added** to AC-M13-24's touch test: with touch on, each visible toolbar control is the topmost element at its centre and inside the top bar.
- **Build-owned:** `tests/integration/explain-flow.test.ts`'s gap case now checks `frameRequest`.
- **Type only:** `tests/support/hook.ts` `DrawnLabel.kind` gains `'force'`.

## Decisions to record as dated notes
- **`analysis-overloaded`:** the "N overloaded (drawn thick)" note moved out of `analysis-scale` into its own span, because the AC-M13-16 test matches the label exactly. In Scaled mode the label reads "Darkest = 100%" whenever any member is overloaded.
- **Shared compare camera:** one camera is framed on the level's scene of interest widened to both designs' joints, instead of one camera per pane.
- **Same-place highlighting:** the highlight in the other pane uses the member in the same place, not the same ID.
- **40% zoom box:** See it fills about 40% of the free width.
- **Two-finger take-back:** a second finger removes the first finger's already-placed member.

## The iPad toolbar bug (from planning)
It reproduced on the branch. With touch on at 1024 × 768 the toolbar wrapped to three rows inside the 104 px top bar, and the third row sat under the canvas.
- **Cause:** 44 px controls need about 1,430 px of row width, and the toolbar got about 540 px because of the fixed 340 px HUD and 7 px button padding.
- **Fix** (`styles.css`, `any-pointer: coarse` only): less button padding and a 140 px wrapping HUD. The top bar stays 104 px, with two rows at y = 6 to 50 and y = 54 to 98.
- **Needs a look:** the narrower HUD on touch devices. Check "Over budget" on the iPad.

## Process lessons
- **Handoff timing:** my handoff commit written after PR #23 merged never reached `main`, so I redid it in PR #24. Push the handoff before the merge.
- **Skipped heavy jobs:** pushing just before marking ready left the heavy CI jobs skipped. Converting to draft and marking ready again fixed it, as the handoff rules say.
- **PR text:** the first PR text file was never written, because the `gh` call that held it was refused. I wrote it again before opening.
- **Remote branches:** the proxy refuses remote branch deletion (HTTP 403), so merged build branches pile up.

## Left for planning or the user
- **Stray branches to delete on GitHub:**
  - Merged: `m8-build-t2537a`, `m9-build`, `m11-build`, `m13d-build`, `m13-done`.
  - Merged by PR, though git can't tell: `m13a-build` (#13), `m13b-build` (#15), `m13c-build` (#18), `m13e-build` (#23).
  - Check first: `m10-build` (1 commit ahead; I didn't check how it went in).
  - Also `claude/backlog-branch-cleanup`, identical to `main`.
- **Backlog row:** the user asked me to undo my backlog row for branch cleanup, so there isn't one. Add it if wanted.
- **Docs changed in these slices:** `docs/BUILD-SESSION.md`, `docs/acceptance/README.md`, `tests/milestones.json` (M13 `done`, `built` entry removed), `tests/m13-updates/README.md`, `docs/m13e-for-planning.md`.
