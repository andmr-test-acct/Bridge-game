# Prompt: S3 disaster engine, tests (Codex)

Paste the block below into a fresh Codex session.

```text
You are the sandbox TESTS session for S3, the disaster engine (phase 1, slice A+B). Write failing tests for AC-S3-01 to AC-S3-10. The user approved the criteria on 2026-12-25 at commit 307ce14b2d6627f7069420adf5525580779c293b on branch claude/modest-babbage-mbzc29. This session writes tests only.

Setup
- git fetch origin claude/modest-babbage-mbzc29 main. Create codex/s3-tests from the latest origin/main and record the starting SHA.
- Copy in the approved criteria unchanged: git checkout 307ce14b2d6627f7069420adf5525580779c293b -- docs/acceptance/S3-disaster-engine.md. Commit that alone first.
- Also copy the starter bridge as a test fixture: git show 307ce14:docs/design/sandbox-disasters/round-2/starter-bridge.json > tests/fixtures/sandbox/starter-bridge.json.

Read first
- CLAUDE.md and AGENTS.md (the sandbox sections).
- docs/acceptance/S3-disaster-engine.md in full: the criteria are what count.
- docs/architecture/2026-12-sandbox-phase1-steps.md part 2, including "The main lane's review of step A". It's on the Claude branch; use git show 307ce14:<path>.
- docs/TESTING.md §6 and §7.
- Your own throwaway prototype on codex/sb-prototype may help with names and setup. Its code is not approved: the criteria and the architecture note win where they differ. Use the names in the architecture note (EventPlan, parseEventPlan, SimEvents, createEvents, FailureInfo.event, EventCause with kind, strength and acting).

Scope
- Tests go in tests/acceptance/s03/ and tests/fixtures/. Don't change approved tests of other milestones, shared helpers or production code.
- Add S3 to tests/milestones.json as "planned", and add it to one CI acceptance group in .github/workflows/ci.yml in the same commit. The CI-workflow unit test (tests/unit/tools/ci-workflow.test.ts) requires both.
- No implementation. Only if a missing module or export stops a test reaching its assertion, add the smallest loadable stub (types, or a function that returns a wrong but valid value) in its own commit marked "stub". Never make a stub throw to force a failure.
- AC-S3-01 must pass on today's code (no events means no change); that's expected. Say so in your report.
- AC-S3-03: create tests/fixtures/determinism/hashes-events.json with expected checkpoints only once the build exists. For now, write the test so it fails clearly while the fixture is missing or empty, and say so. Never regenerate hashes.json or hashes-world.json.
- AC-S3-04: set up the Sandbox's 12 m site with the starter, the car, traffic on, and the car waiting at the left until frame 0. The press-frame sweep (0 to 479 at Severe) is slow: cap it, run it as a logic test, and note its run time.
- AC-S3-06: assert the exact wording in the criteria. Also assert the absence of "own weight", the static-estimate sentence and any building advice in the "What happened" line, the why text and the physics text. List which diagnosis rules may speak for an event run, as the criterion says.
- AC-S3-09 is the only browser test. Use the fake clock (tests/support/clock.ts) and deviceScaleFactor 1. Compare ordinary drawing with today's at the same frames.
- AC-S3-10: follow AC-S2-08's method (tests/acceptance/s02/compare-size.sh). The slice limit is 6,500 bytes over the merge base, plus the overall limit.

Writing the tests
- One test per check, each titled with its full criterion ID and the behaviour, for example "AC-S3-05: a quake break keeps loadCase truthful". Give parameterised cases their own titles.
- Use independent expected values and fixed seeds. Don't copy production logic into the tests.

Prove what ran
- S3 is "planned", so test:acceptance --ids skips it. Run the folder directly:
  npm run acceptance:logic -- tests/acceptance/s03/
  BRIDGE_FAST_FAIL=1 npm run acceptance:browser -- tests/acceptance/s03/
- Record the tested SHA and, for each command, the counts run, passed, failed and skipped, plus each failure's assertion message. A missing import or collection error proves nothing: fix the setup and rerun.
- Run npm run lint, npm run typecheck, npm test and npm run trace, and report them separately.

Handoff
Commit and push codex/s3-tests. Give the user the exact pushed SHA and the starting main SHA for Claude's review. No PR, and don't start the build.
```
