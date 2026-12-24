# Review 1: S1 UI build

**Reviewed:** `codex/sb-ui-build` at `3cb7e7265cf1130702d10c1e6502ee5179b0167c` (base `main` `2820120`), merged with `claude/modest-babbage-mbzc29` at `0af0de2` (the approved AC-M20-02, AC-S1-21 and AC-M22-08 test revisions). **Reviewer:** a Claude session, 2026-12-24. **Verdict:** no must-fix items.

## Scope
- New: `src/ui/sandbox/remixes.ts` (187 lines) and `remixes.css`, and unit tests in `tests/unit/sandbox/`.
- Hooks only, as Q1 allows: `src/ui/opening.ts` (the Remixes button, `menu-remixes`, after Sandbox), `src/ui/screens.ts` (mount, update, Back), `src/ui/toolbar.ts` (cost alone for a named save, never shown as over budget) and `src/app.ts` (Back goes to the panel first).
- `tests/milestones.json`: AC-S1-14 to 22 built. No approved test, `src/game.ts`, shared CSS, test hook, physics or level changed.

## Re-run on the merged result
- Lint, typecheck and trace pass. Sandbox unit and integration tests: 16 of 16.
- Size: **418,080 bytes**, 5,793 more than `main`. Within the UI's 12,000 allowance and the 470,000 overall limit.
- Browser, in CI mode, `--only S1,M20,M22,M2,M12,M21`: every group passed (12, 20, 199, 28, 14 and 58 tests), none failed.

## Notes (no change needed)
- **Browser history:** opening the panel, and each form inside it, pushes a history entry, so Back leaves one step at a time. Add a check of the browser's own Back button to the AC-S1-23 play-test.
- **Partial writes:** when the record is written but the list isn't, the panel reloads the list instead of letting a retry create a second copy. Good.
- **Size test:** AC-M22-08's own limits (414,000, +13,500) were retired under the user's rule for merged slices; it now checks only the overall limit, as M20b's does.
