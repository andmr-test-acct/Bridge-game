# S12 tests: review 1

Reviewed `da565814f88b635cc8bc4c26843fe69198a7764b` (27 December 2026), with a browser. Verdict: **good; one must-fix, one should-fix, and one change to an approved test that needs the user's yes.** Codex fixes them in the tests phase; then a recheck, then the user approves.

## Run here
- Lint, typecheck, trace, unit and integration (905/905): pass. The earlier-tests patch applies.
- S12 logic: 11 passed, 2 failed (no `recordWritten`). S12 browser: 28 failed, 2 passed (the two guards). Every failure is the missing button or message.
- Patched older tests on today's build: fail for the missing button, as expected.
- Older specs that open Build it, with a throwaway button (nothing committed): after allowing for the dummy's own layout, the only new conflicts are those below.

## Must fix
1. **The layout checks can't both pass at 1024 × 768 (`layout.spec.ts`).** Today's budget slot ends at x = 490.4 and Force Analysis starts at 505.4: 15 px. The comparison test wants `right(free-save-copy)` equal to the slot's right edge; the fit test wants at least 20 px before Force Analysis. Let the button end inside the slot: `right(save) <= right(budget) + 0.5`. Keep the 20 px check, and the slot's left edge.

## Should fix
2. **The long-cost check tests nothing.** Picking a vehicle redraws the real cost: set `$99,999`, pick truck, and the text reads `$150`. Set it after `selectOption`, inside the loop, or use a real long cost.

## Needs the user's yes
3. **`AC-M20-19` (`tests/acceptance/m20/toolbar-fit.spec.ts`)** compares the list of controls, so the new button fails it. Add `'free-save-copy'` to the `elsewhere` list in its sandbox comparison, in `earlier-tests.patch`, marked "Revised 2026-12-27 (S12: the free build gains Save a copy; the user agreed)", with a README line. Every geometry check stays. The coordinator adds the dated note on the criterion and on S12's "unchanged" list.

## For the build prompt
- Outside the free build the button must be **out of the page**, not only hidden: `AC-M23-15` lists every button in the toolbar.
- The `.hud` box holds the cost only; the button sits beside it, its centre level with the other row 1 controls.
