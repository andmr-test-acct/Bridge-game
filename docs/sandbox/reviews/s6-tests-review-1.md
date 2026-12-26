# Review: S6 tests (test-writer), round 1

26 December 2026 · `claude/s6-tests` at `526e1e48` · up to date with main `207a7db6`

## Verdict
Ready for the user's approval.
- **The criteria** are copied unchanged, then updated with two dated notes from this review: the phase 1 limit is dropped, and the AC-S1-20 and 28 storage checks allow the Carry on key.
- **CI:** S6 is "planned" and joins group g with S4, so there's no new group letter and no clash with S8. `ci-workflow.test.ts` passes.
- **Counts:** S6 logic fails 26 of 26 and browser 117 of 117, all on assertions, run on a copy of the S4 build. On a throwaway S6 build, all of them pass.
- **Main stays green:** S1, S2 and S3 pass 553 of 554, with 1 skipped. Lint, typecheck and `npm test` pass (862).
- **Earlier tests:** the S1 and S2 revisions wait as one patch (`tests/s6-updates/earlier-tests.patch`), based on S4's branch. S4's own tests don't change.
- **One stub:** `src/sandbox/carry-on.ts`, which the game doesn't import.

## Points
1. **Revisions found while writing,** now in the criteria's table with a dated note, and part of this approval:
   - AC-S1-20's and 28's storage comparisons allow the one new Carry on key;
   - the old "No remixes yet" check becomes the starter row and its line.
2. **AC-S2-02's "Omit previews":** the patch drops "no canvas in Build it", because the door now has a decorative picture. An S6 test checks that the picture is the same with or without a free build, so it's still not a preview of your bridge. This matches the criteria's table.
3. **Not tested, and noted:**
   - whether the Carry on record is refused at the storage limit (the criteria don't say);
   - the damaged rows' "plain empty box" is checked only as "no drawn picture".
4. **A small risk:** the test-writer checked its tests against a throwaway S6 build of its own. Its expected values come from the criteria, but the real build may expose a test that fits that throwaway too closely. Any such case comes back to the user.
5. **The patch's base is S4's branch.** It needs a refresh if S4 changes before merging.
