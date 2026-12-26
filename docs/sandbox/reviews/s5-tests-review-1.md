# Review: S5 tests (Codex), round 1

26 December 2026 · `codex/s5-tests` at `383af262` (tested `addb2196`) · base main `706284f`

## Verdict
Good work, ready to approve after two decisions. The criteria are copied unchanged (no diff against `cc43774`). Main stays green: S1, S2 and S3 pass 554 of 554 in CI mode, and `npm test` passes 861 of 861. S5 sits alone in group h, with S4 alone in g. The revisions to S3's and S4's tests wait as patches, each marked with a dated note. The three stubs aren't used by the game, and the test-only build grows by 0 bytes. Every failure is an assertion, not a missing import, and the report lists them all.

## Points for the user
1. **AC-S5-13's phase 1 limit is out of date.**
   - The criterion, and the S3 patch's revision of AC-S3-10, keep "phase 1, excluding the monster, within 28,600 over 459,356". `compare-size.sh` checks it through `PHASE_ONE_OTHER_BYTES`.
   - S4 alone is 20,349 (accepted 2026-12-26). With S3's own growth, S6 and S7a, phase 1 will go over 28,600.
   - Recommend: drop the phase 1 limit from AC-S5-13 and the AC-S3-10 revision, with dated notes. The overall limit governs (531,000 now; a raise later). Remove that check from the script.
2. **The monster's checkpoint fixture came from a throwaway probe, not the build.**
   - Codex recorded `hashes-monster.json` from its own adaptation of the design patch. The build would have to match that probe's arithmetic exactly, to the last bit.
   - Earlier fixtures were recorded by their builds (M18b1, M18b2).
   - Recommend: the build records `hashes-monster.json` once, with a dated note. The tests stay as they are: they still check that Node, Chromium and WebKit agree with the fixture.

## Smaller notes (no action)
- AC-S5-14 is a checklist only, as asked.
- Below 1,100 px, the dock test accepts the short "Call it!" label or the full one if it fits. That matches the approved fallback.
- The S4 patch is made against `23e522bf`. Refresh it if S4 changes before merging.
- Five S4 Edit failures also fail on the untouched S4 branch; they wait for the toolbar.

## Round 2 · `188891e7`
Both points are fixed. The revised criteria were copied in unchanged (no diff against `d864d71`), in their own commit. The phase 1 check is gone from `compare-size.sh`, and the AC-S3-10 and AC-S4-10 size revisions are gone from both patches. The 8,500 and 531,000 limits remain. The README says the build replaces `hashes-monster.json` once from the real implementation, with a dated note; the checks are unchanged. **Ready for the user's approval.**
