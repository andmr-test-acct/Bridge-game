# Sandbox handoff

**2026-12-24 · S1 play-test fixes criteria · Ready for Claude's recheck on `codex/sb-fix-criteria`**

| Revision | SHA |
|---|---|
| Starting `origin/main` | `9a320443b103a6fc16f4cb1d33111c05efd5b46b` |
| Claude's play-test prompt and feedback | `4333bda3c563e4d14506f9518685e1d77b3b4c83` |
| Last approved S1 UI build | `3cb7e7265cf1130702d10c1e6502ee5179b0167c` |
| Draft reviewed without findings | `0510a97fdec7f84d0dcb816486685549a5798f2e` |
| Claude's review 1 and the user's answers | `4b8b5b9b2abbd561b5fc6c72b02642eb56460c5c` |

Recheck [AC-S1-24 to 30](../acceptance/S1-sandbox.md#play-test-fixes--naming-and-finding-a-remix) and the dated revisions at the pushed branch tip. The revised draft uses the first available “Remix N”, keeps IDs in accessible names, allows cross-level duplicates with a visible warning, and refuses new or changed same-level duplicates in the store. Existing duplicates remain usable. The saved list uses the agreed tie-break, puts unreadable and newer saves last, and shows the order label. Make a remix goes above Your remixes in the panel. The allowance is 2,000 bytes. S2 option B covers the future Sandbox screen.

## Checks

Lint, typecheck, all 822 unit and integration tests, trace and `git diff --check` passed. Trace reports AC-S1-24 to 30 as unbuilt pending their tests. The approved test changes are proposed by file and title in the criteria. The test files and source changes belong to their later phases.

## Next

Claude rechecks the revised criteria. Resolve any must-fix items and get the user's approval of the rechecked criteria. The fixes have no approved criteria SHA yet. After approval and merge to `main`, start the tests phase from the latest `origin/main`, including the proposed changes to approved tests for user approval. The build follows review, approval and merge of the tests.

Record the [AC-S1-23 manual checks](S1-ui-manual.md) separately on a laptop and real iPad after the fixes build, using the play-test follow-up in the criteria.
