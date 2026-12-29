# Older tests S10 changes

**PR A (AC-S10-01 to 06): none, so there's no patch.** Checked 2026-12-29 against a throwaway build of the slice (the criteria's trial
patch with Strong at 0.2): the unit and integration tests and the logic tests of M5, M7, M9, S3, S4, S5, S8, S9, S13, S14, S15 and
S16 pass unchanged. Their browser tests weren't run: PR A changes no screen.

**PR B (AC-S10-07 to 12): `sliceB.patch`.** Apply it with `git apply --3way tests/s10-updates/sliceB.patch` in the commit that
adds Snowstorm to the chooser; before that these tests would fail. Each place is marked `S10 revision`.

| File | Criterion | What changes |
|---|---|---|
| `tests/acceptance/s05/access.spec.ts` | AC-S5-12 | Tab goes Rock fall, Snowstorm, Cancel |
| `tests/acceptance/s09/access.spec.ts` | AC-S9-12 | The same Tab order, and the test's name |
| `tests/acceptance/s09/room.spec.ts` | AC-S9-08 | The chooser lists four, and the test's name |

**If M18d1 (PR #179) merges first:** its Cable-stayed level joins F1 and F2 by itself (the fixtures read every level).
