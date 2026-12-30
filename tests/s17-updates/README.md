# Older tests S17 changes

**PR A (AC-S17-01 to 06): no patch.** It changes no screen. (The browser tests weren't run against a PR A build.)

**PR B (AC-S17-07 to 11): `sliceB.patch`.** Apply it with `git apply --3way tests/s17-updates/sliceB.patch` in the commit that
adds Tornado to the chooser; before that these tests would fail. Each place is marked `S17 revision`.

| File | Criterion | What changes |
|---|---|---|
| `tests/acceptance/s05/access.spec.ts` | AC-S5-12 | Tab goes Snowstorm, Tornado, Cancel |
| `tests/acceptance/s09/access.spec.ts` | AC-S9-12 | The same Tab order, and the test's name |
| `tests/acceptance/s09/room.spec.ts` | AC-S9-08 | The chooser lists five, and the test's name |
| `tests/acceptance/s10/destroy-access.spec.ts` | AC-S10-12 | The same Tab order, and the test's name |
| `tests/acceptance/s10/destroy-room.spec.ts` | AC-S10-08 | The chooser lists five (both places), and the test's name |

The other change, `tests/unit/tools/ci-workflow.test.ts` (S17 joins group h), is made with the failing tests, not patched.
