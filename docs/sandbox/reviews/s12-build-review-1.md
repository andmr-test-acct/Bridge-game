# S12 build: review 1

Reviewed `f56ffd633848fe2f668c4854eb2b91175db0d7d4` (27 December 2026), with a browser. **The build passes: no must-fix in the code.** Three S12 tests are wrong and need a fix, which needs the user's yes.

## Run here
- Lint, typecheck, trace, unit and integration with coverage (905/905, 80.97% lines): pass.
- Size: 539,895 → 542,251 bytes, +2,356 of 3,000; under 550,000.
- Test changes equal the approved `tests/s12-updates/earlier-tests.patch`.
- On screen at 1024 × 768 touch, 1366 × 768 and 1366 × 1024 touch: nothing beside the budget's space moves; the saved message goes when you touch the scene.
- Main lane: **pass** on the shared files, no must-fix.
- S12 as written: 27 passed, 3 failed. With the three corrections below, in a throwaway copy: **30 passed**.

## Must fix (tests only)
1. **`failures.spec.ts`, failed list write:** after the repair the list reads `s2, s1`. The order follows the browser's storage, which AC-S12-05 doesn't set (and `save-index.ts` hasn't changed there). Sort the IDs before comparing.
2. **`flow.spec.ts`:** `onScreen()` has no `schemaVersion`; a stored design has one. Compare joints and members, at lines 50 and 61 and in the last check.
3. **`layout.spec.ts`, long cost:** any frame puts the real cost back, so `toHaveText('$99,999')` fails now and then (seen at 1180 × 820). Set the text and read the boxes in one `page.evaluate`: the cost starts after View, ends before Save a copy, leaves 20 px before Force Analysis, and doesn't spill. Checked here: it holds at all five sizes. *(My review 1 of the tests suggested the weaker way.)*

## Note, not for fixing
- Browser Back with the form open closes it and leaves Build, as it does with Build's other pop-ups.
