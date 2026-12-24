# Review 1: S1 UI tests

**Reviewed:** `codex/sb-ui-tests` at `23ef11e540f4713461b84e6ae3ff59ed9096eb63` (from `main` `ba20135`): 31 browser tests for AC-S1-14 to 20 and 22, the AC-S1-23 checklist (`docs/sandbox/S1-ui-manual.md`) and the UI build prompt. **Reviewer:** a Claude session, 2026-12-24. **Verdict:** no must-fix items. One should-fix, for the build prompt.

## Re-run in a clean worktree
- `npx playwright test tests/acceptance/s01/ --project acceptance`: **54 failed, 2 passed** (the 2 are slice (a)'s size checks). The failures are the intended ones: 42 × "Remixes button not found", 7 × "Named save still shows budget", and 6 save-failure warnings that aren't shown yet (AC-S1-20).
- Those warnings match the store's real reasons exactly: "Save not found.", "Storage is blocked or full." and "Sandbox storage exceeds the 500,000 character limit."
- Every title starts `AC-S1-nn: `. No real-time waits, skips or `only`. Slow tests are capped (20 s). Nothing outside `tests/acceptance/s01/` and `docs/sandbox/` changed.
- The fault injection leaves M21's `bridge-game.probe` alone unless it is simulating unavailable storage.

## Should fix
**SF1. Name the accessibility contract in the build prompt.** The tests find new controls by role and name, which is right (AC-S1-22), but the build needs the list. Add it to `S1-ui-build-prompt.md`:
- a button named exactly "Remixes" on the opening;
- the panel, forms and confirmations as `dialog` (or `alertdialog`);
- each save as a `group` whose name includes its ID (`s1`…), with Open, Rename and Delete buttons;
- the level buttons named after the level, the four starts as `radio` named Empty, Road, Best and Last, and the name field a `textbox` with "name" in its label;
- Create, Rename and Delete confirmed by buttons whose names start Create/Save, Rename and Delete/Confirm; Back and Cancel likewise;
- failures in a live region (`role=alert` or `status`, or `aria-live`) with the store's reason as its text;
- the existing `hud-cost`, `hud-budget`, `hud-bar`, `hud-left` and `hud-over-budget` IDs.

## Claude's part: AC-S1-21
Written in `tests/acceptance/s01/ui-campaign.spec.ts` (it goes in with these tests). A recorder wraps `localStorage` before the game starts and keeps its log across reloads. Only `bridge-game.sandbox.` keys may change, plus M21's probe, which must be removed again. The four campaign keys must read the same before and after, and the opening's buttons stay the same.
- The journey covers First crossing and Stone arch: create (Road, Last), undo and redo, Test, reopen, rename with a cancel, delete with a cancel, a missing save, and a reload.
- A fixture check proves the recorder catches a planted campaign write and allows the probe.
- Checked locally: the fixture check passes. The journey fails at "Remixes button not found", as intended. Lint is clean. The game's own start-up and reload record only the probe, which is removed again.
