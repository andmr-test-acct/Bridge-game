# Review 1: S1 play-test fix tests

**Reviewed:** `codex/sb-fix-tests` at `65208462d293aff46cb338141f275137cbcf5308` (base `main` `ce5186c`). **Reviewer:** a Claude session, 2026-12-24. **Verdict:** no must-fix items.

- The criteria are byte-for-byte the approved AC-S1-24 to 30 (`bf16ab6`). No game code changed.
- **New tests fail at their assertions:** S1 logic 7 failed (the four new duplicate-name tests under AC-S1-01, and AC-S1-26's list metadata), 306 passed. S1 browser 32 failed (AC-S1-24 ×2, 25 ×11, 27 ×7, 28 ×8, 29 ×1, 30 ×3), 58 passed. The failures are missing elements, labels and values, or "Expected a refusal", none at setup.
- **Changed approved tests still pass on today's build:** AC-S1-01, 03, 05, 06, 07 (logic) and AC-S1-17, 18, 19 (browser). Each keeps what it protected: the changes give a second save a new name, seed old twins directly, or look for the ID in the accessible name instead of on screen. Every change carries the dated note.
- AC-S1-17 no longer creates both twins through the panel (the new rule forbids it), but still checks the panel's autosave message and the two saves' separation; creating through the panel is covered by AC-S1-24 and 25.
- M22, the sandbox integration test and the sandbox unit tests: 102 of 102 pass, so none create two same-level saves with one name. Claude's campaign check passes. Lint and trace pass.
