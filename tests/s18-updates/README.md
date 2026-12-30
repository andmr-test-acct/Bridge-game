# S18 build only

From the repository root run `git apply --check tests/s18-updates/earlier-tests.patch`, then `git apply tests/s18-updates/earlier-tests.patch`. Run S4, S10, S14, S16, S17 and S18 after building.

Every change follows from the two things S18 changes (user-approved, 2026-12-30):

- **The label** reads "Without the disaster" (S4 `edit.spec.ts`).
- **The end card is back after an unchanged visit to Edit.** Tests that expected the dock there now close the card (S10 and S17 waits for its guard, or presses Back), Reset for a whole bridge (S16 `fit.spec.ts`), or accept the card or the dock (S14 `copy.spec.ts`, where it depends on whether the bridge held).

No earlier test changes apply during the tests phase.
