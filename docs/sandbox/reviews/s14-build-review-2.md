# S14 build review 2 (2026-12-29): Ravine, the pictures, High rocks

Build `37af85c` (the same Sonnet build chat). **Passes.** It changed no test or criterion.

- **Three stale test values**, mine, covered by the user's yes: `s14/saved.test.ts` five bridges → six; `s04/run.test.ts` and `s07/store.test.ts` the starter's site is "Ravine" (its hash is now `29392fb3`, recomputed in Python; the same method gives the old `fc2f0d31`).
- **Fixed in review:** pier places were thin white dashes, hard to see; now as in the approved mock-up.
- Lint, typecheck, trace, unit (913), S4, S7, S12, S14 pass here. The build chat ran M13, M20, M22, M24, M25, S1, S2, S6, S13 and the M18 size test.
- Size 547,498 → 552,079, +4,581 of 5,000.
- On screen: the chooser at 1024 × 768 and 1280 × 720, and High rocks in Build with the test cable bridge.
- Not run: M6, M18 and M23 since this change, WebKit, a real iPad, a screen reader. CI will run on the PR.
