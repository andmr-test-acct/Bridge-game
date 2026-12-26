# Review: S8 tests (Codex), round 1

26 December 2026 · `codex/s8-tests` at `74a70c4b` (tested `437b0e6b`) · base main `15fd375a`, which is now behind main (S4 merged)

## What checks out
- **The criteria** are copied unchanged, in their own commit (no diff against `02428506`).
- **CI:** S8 is "planned", in its own CI group i. S9 will need another letter.
- **Fixtures:** the two sandbox bridges are probed with the heavy truck. "Just enough" holds at 1.05× and falls at 1.1×. "Sturdy" holds at 1.1×. No campaign reference is used.
- **The campaign guard:** in a throwaway copy, all six guards fire when broken on purpose.
- **Revisions to earlier tests** (AC-M5-20, M18-22 and M18-23) wait as one patch, and only those three lists fail with it.
- **Main stays green:** M5, M14 and M18 pass 681 of 681 in CI mode. Lint, typecheck, `npm test` (861) and trace pass.
- No source stubs; size growth is 0.

## Points
1. **The label doesn't fit the picker, not even the fallback.**
   - In the new toolbar at 1024 × 768 touch, the picker is 102 px wide.
   - A select with the same styles needs 172 px for "Monster truck (8.2 t)" and 134 px for "M. Truck (8.2 t)". At 1280 × 720 and 1366 × 768: 112 px available, against 190 and 149.
   - **AC-S8-04's fit check can't pass as written.** This needs a decision: widen the picker, use a shorter label, or accept truncation as today's labels may already. I've asked the main lane, since it's their toolbar.
2. **The tests were written before S4 merged,** so the Destroy it checks only reached the missing screen. The branch must merge main, and those tests must be re-run against S4's real screen before the PR.
3. **Found while testing, outside S8:**
   - the Compare drawing was missing for the player's pane in a dry run;
   - the ordinary truck went off-screen at the start of a replay.

   Both are to check in the S8 build, and to raise with the main lane if they're real.
