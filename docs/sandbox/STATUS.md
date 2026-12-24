# Sandbox handoff

**2026-12-24 · S1 play-test fixes criteria · Ready for Claude's review on `codex/sb-fix-criteria`**

| Revision | SHA |
|---|---|
| Starting `origin/main` | `9a320443b103a6fc16f4cb1d33111c05efd5b46b` |
| Claude's play-test prompt and feedback | `4333bda3c563e4d14506f9518685e1d77b3b4c83` |
| Last approved S1 UI build | `3cb7e7265cf1130702d10c1e6502ee5179b0167c` |
| Criteria draft | `0923aecd6e8faf334a52f4a0bc1ee1143148ef75` |

The commit after the criteria draft records this handoff. Review the pushed branch tip. The prompt and feedback were read from the pinned Claude revision.

The user agreed four fixes after the laptop play-test. [AC-S1-24 to 29](../acceptance/S1-sandbox.md#play-test-fixes--naming-and-finding-a-remix) cover the suggested name, Enter in Create and Rename, level names on rows, and ordering by last change. They also cover the store's list metadata and the single-file budget. The draft proposes keeping visible IDs for otherwise identical rows. The test impact section identifies the approved assertions this preserves.

## Checks

Lint, typecheck, all 822 unit and integration tests, trace and `git diff --check` passed. Trace reports the six new IDs as unbuilt pending their tests. The criteria phase used the existing unit and integration suite. Browser acceptance and the size comparison belong to the later phases. The prior UI build's evidence is in this file at the starting `main` SHA above.

## Next

Claude reviews this draft. Resolve any must-fix items and get the user's approval of the criteria, including the four numbered questions on naming, IDs, list order and the proposed 2,000-byte allowance. The fixes have no approved criteria SHA yet. After approval and merge to `main`, start the tests phase on a fresh branch from the latest `origin/main`. The build follows review, approval and merge of the tests.

Record the [AC-S1-23 manual checks](S1-ui-manual.md) separately on a laptop and real iPad after the fixes build, using the play-test follow-up in the criteria. The Remixes location and panel design remain S2 questions. The train, failure wording and Erase feedback are with the main lane.
