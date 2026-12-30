# S19 build only

From the repository root run `git apply --check tests/s19-updates/earlier-tests.patch`, then `git apply tests/s19-updates/earlier-tests.patch`. Run S3, S4, S5, S9, S10, S13, S14, S16, S17, S18, S19 and the unit tests after building.

Every change follows from S19's approved revisions (user-approved, 2026-12-30):

- **A stronger try on an unbroken bridge starts fresh:** S4 `cards.spec.ts`, S17 `cards.spec.ts`, S18 `card.spec.ts` (the taken car's next try) and `tests/unit/sandbox/destroy-room.test.ts`.
- **The end card names the disasters:** S10 `avalanche.spec.ts` and `destroy-access.spec.ts`.
- **Why did it break? has the disasters and the tally instead of the sentence:** S4 `edit.spec.ts`, S5, S9, S10, S13 and S17. The logic tests still check the sentence, from `diagnose()`.
- **The line for an earlier disaster:** S13 `why-words.test.ts`, the two "damaged, then finished" tests.

No earlier test changes apply during the tests phase.
