# Prompt: S7a Save a copy, tests

For a fresh tests session: Codex, or a Claude test-writer. The block is the whole task.

```text
You are the sandbox TESTS session for S7a, Save a copy. Write failing tests for AC-S7-01 to AC-S7-08 (AC-S7-08 is manual: write its checklist only). The user approved the criteria on 2026-12-26; take them from commit 02428506f0e038823e2f07944fcadc63aff4b7bf on branch claude/modest-babbage-mbzc29. This session writes tests only.

Setup
- git fetch origin main claude/modest-babbage-mbzc29. S6 is merged (main d3860df or later). Create codex/s7a-tests from the latest origin/main and record the starting SHA.
- Copy in the approved criteria unchanged: git checkout 02428506f0e038823e2f07944fcadc63aff4b7bf -- docs/acceptance/S7a-save-a-copy.md. Commit that alone first.

Read first
- CLAUDE.md and AGENTS.md (the sandbox sections).
- docs/acceptance/S7a-save-a-copy.md in full: its conventions, the approved criteria it touches, "How the earlier tests change" and the implementation tests expected. All eight questions are answered as recommended.
- src/sandbox/store.ts, save-format.ts, starter.ts, carry-on.ts; src/ui/sandbox/destroy.ts and destroy-room.ts; game.back() in src/game.ts (all read only).
- tests/acceptance/s01/ (store tests), s04/routes.spec.ts and s06/ as models.
- docs/TESTING.md §6 and §7.

Scope
- Tests go in tests/acceptance/s07/. The runner accepts only IDs like S7, not S7a (the criteria say "S7a"; use S7). Add "S7": "planned" to tests/milestones.json and put it in the shortest acceptance group in .github/workflows/ci.yml, in the same commit. Update tests/unit/tools/ci-workflow.test.ts to match, keeping its checks on the existing groups. npm run test:acceptance -- --only S7 then finds the folder.
- Revisions to earlier approved tests go in tests/s7a-updates/earlier-tests.patch, with a README listing each file and criterion, like the other tests/*-updates folders. Recount them on main: the known one is "AC-S4-02: starter edits survive Put it back but disappear on <exit>" in s04/routes.spec.ts, where the test presses Leave after Back. Mark each change "Revised 2026-12-26 (S7a: <reason>; the user agreed)". Never edit those test files directly.
- No implementation. Only if a missing export stops a test reaching its assertion, add the smallest loadable stub, in its own commit marked "stub". Stubs never throw, and nothing in the game imports them. Don't touch src/game.ts.
- AC-S7-01: saves made without a vehicle must be byte for byte what today's create writes. Take the expected text from today's code on main and fix it in the test.
- Every way out in AC-S7-05 gets its own test, with and without browser history where it says so.
- Browser tests use the fake clock (tests/support/clock.ts) and deviceScaleFactor 1, except the iPad layouts at 2 (AC-S7-06). Cap slow tests. The budget is about 6 minutes of new tests.
- Size (AC-S7-07): 2,500 bytes over the merge base, following AC-S3-10's method.
- The repo is public: never use or describe a campaign level's reference design as a fixture.

Writing the tests
- One test per check, each titled with its full criterion ID and the behaviour.
- Use independent expected values and fixed inputs. Don't copy production logic into the tests.
- Words marked "(check in play-test)": check they exist and fit, not the exact text.
- Use "stretched", not "pulled", in any new text.
- If a criterion can't be tested as written, or disagrees with main, stop and report it. Don't bend the test.

Prove what ran
- npm run acceptance:logic -- tests/acceptance/s07/
- npx playwright test tests/acceptance/s07/ --project acceptance
- Apply the tests/s7a-updates patch in a throwaway copy and run the revised tests. They should fail only where S7a changes the behaviour; say which.
- Record the tested SHA and, for each command, the counts run, passed, failed and skipped, plus each failure's assertion message. A missing import or collection error proves nothing.
- Prove main stays green: run the milestones your change touches in CI mode (at least S1, S4 and S6, with CI=true npm run -s test:acceptance -- --only S1,S4,S6). All must pass.
- Run npm run lint, npm run typecheck, npm test and npm run trace, and report them separately.

Handoff
Commit and push codex/s7a-tests. Update docs/sandbox/STATUS.md with the report. Give the user the exact pushed SHA and the starting main SHA, for Claude's review. No PR, and don't start the build.
```
