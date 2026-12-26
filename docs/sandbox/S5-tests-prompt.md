# Prompt: S5 Monster, tests (Codex)

Paste the block below into a fresh Codex session.

```text
You are the sandbox TESTS session for S5, the Monster. Write failing tests for AC-S5-01 to AC-S5-14 (AC-S5-14 is manual: write its checklist only). The user approved the criteria on 2026-12-26; take them from commit cc43774365fea2037c636c56a9de4b89518541fa on branch claude/modest-babbage-mbzc29. This session writes tests only.

Setup
- git fetch origin claude/modest-babbage-mbzc29 claude/s3-build-a main. Create codex/s5-tests from the latest origin/main and record the starting SHA.
- Copy in the approved criteria unchanged: git checkout cc43774365fea2037c636c56a9de4b89518541fa -- docs/acceptance/S5-monster.md. Commit that alone first.

Read first
- CLAUDE.md and AGENTS.md (the sandbox sections).
- docs/acceptance/S5-monster.md in full, including its conventions (spot { at, moves, shown, seed, aiming }, ready, look, and the rest), the table of approved criteria it touches, and the user's answers at the end.
- S3 is done on main: docs/acceptance/S3-disaster-engine.md and its tests in tests/acceptance/s03/. Use S3's real API (EventPlan, createEvents, FailureInfo.event, EventCause).
- S4 is approved but not yet on main. Its build is on origin/claude/s3-build-a (DisasterRun, destroy.ts, destroy-room.ts, game.destroy, navigate('destroy', place)). Use those names for PR B's tests. S4's tests are in tests/acceptance/s04/.
- The monster design and evidence: docs/design/sandbox-disasters/monster/README.md (all rounds), src/evidence.txt, s5-probe.test.ts and s5-probe.txt, s5-dock-fit.cjs, the round-3 trial patch, and look-brief.md (on the Claude branch: git show cc43774365fea2037c636c56a9de4b89518541fa:<path>).
- docs/TESTING.md §6 and §7.

Scope
- Tests go in tests/acceptance/s05/. S5 is "planned" in tests/milestones.json, with its own CI acceptance group h in .github/workflows/ci.yml, in the same commit. Update tests/unit/tools/ci-workflow.test.ts from 7 groups to 8, keeping its check that g is S4 alone.
- Revisions to earlier tests: S3 is done, so its tests run on every full check. Never edit S3's or S4's test files directly. Put every revision the criteria list (AC-S3-02, 05, 06, 08 and 10; AC-S4-03, 04, 05, 07, 08, 09 and 10) in tests/s5-updates/, as patches with a README, as tests/s4-updates/ does. Mark each changed test "Revised 2026-12-26 (S5: <reason>; the user agreed)". Make the S4 patch against origin/claude/s3-build-a's tests, and say so. If S4 merges first, it may need refreshing.
- No implementation. Only if a missing module or export stops a test reaching its assertion, add the smallest loadable stub, in its own commit marked "stub". Stubs never throw, and nothing in the game imports them.
- Main-lane parts are tested through their public behaviour: the toolbar's "Call it!" (accessible name "Call it! Call the monster"), celebration.ts (flag confetti unchanged), selection colour #5a2d82, and fixMarks. Don't change main-lane tests.
- Fixtures: the criteria name the starter, Heavy river (survives Extreme), First crossing (cut at Extreme), Wider gap (the third-thump case) and seeds 1 to 3 at 7, 8 and 7.5 m. "Damaged but standing" for the monster is unprobed: find or build one with S3's engine plus the S5 probe patch, and say how. Save the fixtures in tests/acceptance/s05/.
- Browser tests use the fake clock (tests/support/clock.ts) and deviceScaleFactor 1. Check the dock at 1024 × 768 touch and laptop, as AC-S5-08 says, including the "Call it!" fallback below 1,100 px. Cap slow tests.
- AC-S5-13 (size): follow AC-S3-10's method. The limit is 8,500 over the merge base, for PR A and PR B together.

Writing the tests
- One test per check, each titled with its full criterion ID and the behaviour. Mark which tests belong to PR A (AC-S5-01, 02, 03, 06 and 07) and which to PR B.
- Use independent expected values and fixed seeds. Don't copy production logic into the tests.
- Use "stretched", not "pulled", in any new text.

Prove what ran
- npm run acceptance:logic -- tests/acceptance/s05/
- npx playwright test tests/acceptance/s05/ --project acceptance
- Apply each tests/s5-updates patch in a throwaway copy, and run the revised S3 tests on main and the S4 tests on origin/claude/s3-build-a. They should fail only where S5 changes the behaviour; say which.
- Record the tested SHA and, for each command, the counts run, passed, failed and skipped, plus each failure's assertion message. A missing import or collection error proves nothing.
- Prove main stays green: run S1, S2 and S3 in CI mode on your branch (CI=true npm run -s test:acceptance -- --only S1,S2,S3). All must pass.
- Run npm run lint, npm run typecheck, npm test and npm run trace, and report them separately.

Handoff
Commit and push codex/s5-tests. Give the user the exact pushed SHA and the starting main SHA, for Claude's review. No PR, and don't start the build.
```
