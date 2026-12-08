# M13e: issues for the planning chat (build chat, 2026-12-08)

Branch `claude/bridge-m13e-build`. Built and passing by ID: AC-M13-17, 18, 23, 24, 25. AC-M13-16 is built, but one of its three tests can't pass as written, so it isn't in `built` yet.

## 1. AC-M13-16: the third test can't pass (needs a test change)

Test: "the mode applies to the compare view and lasts the session across levels, but isn't saved" (`tests/acceptance/m13/analysis.spec.ts`, line 86).

What goes wrong:
- The test sets % of capacity on First crossing, then calls `startLevelById(page, 'soft-ground')`.
- Soft ground is locked on a fresh profile. The helper (`tests/support/level-by-id.ts`) saves a star and **reloads the page** to unlock it. I confirmed the reload happens.
- A reload wipes in-memory state, so "kept across levels" gets `scaled`, not `capacity`.
- Later the test calls `page.reload()` and expects `scaled`. So the mode must **not** survive a reload.
- Nothing can pass both: in-memory state fails the first check; `sessionStorage` (survives reloads) fails the last one; `localStorage` breaks "not saved".

Options (recommended first):
1. **Unlock first.** The test unlocks Soft ground (saves the star, reloads) before it sets the mode. No reload then falls between setting the mode and checking it. The mode stays in memory only, and the final reload check passes unchanged.
2. **Use `sessionStorage`.** The mode survives the helper's reload. The final check must change (a reload would still show `capacity`), and "not saved" becomes "not in `localStorage`".
3. **Drop the unlock path.** Check the mode across two levels that are already unlocked. This shrinks what the criterion tests.

The code is ready for option 1 or 3 as it stands. Option 2 needs a small change in `AnalysisView`.

## 2. Wording conflict: the scale label and the overload note

AC-M4-21 says the scale label says when members are overloaded. The AC-M13-16 test matches `analysis-scale` exactly (`/^Darkest = \d+% of capacity$/` and "Darkest = 100% of capacity (fixed scale)") with an overloaded member present.

Build decision: the note "N overloaded (drawn thick)" is now its own span, `analysis-overloaded`, beside the label. No test checks the note's text. Please confirm, or reword AC-M4-21 / AC-M13-16.

## 3. Test-support change (type only)

`tests/support/hook.ts`: `DrawnLabel.kind` gains `'force'`. AC-M13-17's kN labels now appear in `getDrawnLabels()`, and `hook-m13.ts` already says so. Without this, `test-hook.test.ts` doesn't type-check. Logged in `tests/m13-updates/README.md`.

## 4. Build decisions not in the criteria

- **AC-M13-17:** the zoom box fills about 40% of the free width (the test needs more than 25% and at most 50%). `game.centreCamera` is removed; `frameRequest` replaces it. The integration test `explain-flow.test.ts` (gap case) now checks `frameRequest`.
- **AC-M13-18:** both panes share one camera, framed on the level's scene of interest widened to take in both designs' joints. The criterion says "each pane frames its own design". With one shared camera this is the closest fit, and the test passes. Say if you want two cameras.
- **AC-M13-18:** the hover/tap highlight in the other pane uses the member in the same place, not the same ID.
- **AC-M13-24:** a two-finger gesture now takes back the member the first finger's tap had already placed (`Builder.abort()`). Before, one member was left behind.

## 5. Docs changed (for your sync)

`docs/BUILD-SESSION.md` (M13e entry), `tests/m13-updates/README.md` (M13e swaps, hook.ts note), `tests/milestones.json` (`built`). No criteria file was changed; items 2 and 4 may want dated notes in `docs/acceptance/M13-usability.md`.

## 6. iPad toolbar wrap with touch (planning's bug, 2026-12-08): reproduced and fixed

**Still there on this branch:** yes. With touch on at 1024 × 768 the toolbar wrapped to three rows in the 104 px top bar. The third row (`analysis-toggle`, `hint-button`, `test-speed`, `test-start`) sat at y = 102 to 146, and `elementFromPoint` at each centre returned the canvas.

**Cause:** with 44 px controls the toolbar needs about 1,430 px of row width. It got about 540 px: the HUD was a fixed 340 px, and each button had 7 px padding each side.

**Fix** (`src/ui/styles.css`, last block, `@media (any-pointer: coarse)`; mouse layouts are unchanged):
- toolbar button padding 4 px 4 px (was 4 px 7 px) and right margin 3 px (was 4 px);
- the HUD is a 140 px block that wraps, right-aligned (was a 340 px nowrap flex row), so the toolbar gets about 750 px.

**Top bar height with touch:** 104 px, unchanged. The toolbar is now two rows: row 1 at y = 6 to 50, row 2 at y = 54 to 98. Every control is inside the bar and the topmost element at its centre.

**Check added** (`tests/acceptance/m13/touch.spec.ts`, "with touch on, each toolbar control is the topmost element at its centre and inside the top bar", dated 2026-12-08): the bar is at most 104 px, and each visible toolbar button, select and input is the topmost element at its centre and inside the bar. Controls with `visibility: hidden` (Cancel outside a placement, the vehicle picker outside the sandbox) are skipped. I confirmed it fails without the CSS (`analysis-toggle is the topmost element`) and passes with it.

**For planning to look at:** the HUD is now a narrow wrapped block on touch devices. When over budget, "Over budget" wraps onto an extra line; it still fits the 92 px of the two rows.
