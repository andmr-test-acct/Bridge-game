# Prompt: S4 Destroy it, tests (Codex)

Paste the block below into a fresh Codex session.

```text
You are the sandbox TESTS session for S4, Destroy it (phase 1, slice C). Write failing tests for AC-S4-01 to AC-S4-11. The user approved the criteria on 2026-12-26; take them from commit c218ac1a634b47c3e6504fe9999e85e840be0891 on branch claude/modest-babbage-mbzc29. This session writes tests only.

Setup
- git fetch origin claude/modest-babbage-mbzc29 claude/s3-build-a main. Create codex/s4-tests from the latest origin/main and record the starting SHA.
- Copy in the approved criteria unchanged: git checkout c218ac1a634b47c3e6504fe9999e85e840be0891 -- docs/acceptance/S4-destroy-it.md. Commit that alone first.

Read first
- CLAUDE.md and AGENTS.md (the sandbox sections).
- docs/acceptance/S4-destroy-it.md in full: the criteria are what count, including the dated revisions it asks for (AC-S2-01, 04, 05, 06; AC-S1-21; AC-M23-64 and 67).
- docs/acceptance/S3-disaster-engine.md (on main) and the S3 PR A build on origin/claude/s3-build-a: S4 builds on its names (EventPlan, createEvents, FailureInfo.event, EventCause). Use S3's real API in your tests, not new names.
- docs/design/sandbox-disasters/round-2/README.md and screens.md §2 to §5 (on the Claude branch: git show c218ac1a634b47c3e6504fe9999e85e840be0891:<path>).
- Codex's throwaway prototype (origin/codex/sb-prototype: src/ui/sandbox/destroy.ts, ending.ts, disaster-run.ts) for ideas only; the criteria win.
- docs/TESTING.md §6 and §7.

Scope
- Tests go in tests/acceptance/s04/. Approved tests of other milestones change only where S4's criteria list a dated revision (AC-S2-01, 04, 05, 06; AC-S1-21's zero-writes check, allowing bridge-game.forces by name). Mark each with "Revised 2026-12-26 (S4: <reason>; the user agreed)". Touch no others.
- Add S4 to tests/milestones.json as "planned", and give it its own CI acceptance group in .github/workflows/ci.yml, in the same commit. Its tests take about 9 minutes, so it can't share S3's group. The CI-workflow unit test checks both.
- No implementation. Only if a missing module or export stops a test reaching its assertion, add the smallest loadable stub, in its own commit marked "stub". Stubs never throw.
- The main-lane parts (celebration.ts 'paper' kind; the Force Analysis "Disaster moment" tag; failureLine; drawFixMarks and getFixMarks; toolbar.ts "Shake it!") are tested through their public behaviour. Don't change main-lane tests beyond the listed revisions.
- Force Analysis (AC-S4-08) isn't on main yet (codex/force-analysis-build). Write those tests against the approved criteria and the names on that branch. Say which tests can only pass once it merges.
- Two scenes the criteria need weren't found in probes: a bridge left damaged but standing, and a break at the very first instant. Find or build a design for each (Vitest, with S3's engine on claude/s3-build-a). Save them as fixtures, and say how you found them.
- Browser tests use the fake clock (tests/support/clock.ts) and deviceScaleFactor 1. Check the iPad landscape (1024 × 768, touch) and laptop layouts as the criteria say. Cap slow tests.
- AC-S4-10: follow AC-S2-08's method. The slice limit is 13,000 bytes over the merge base, plus the overall limit.

Writing the tests
- One test per check, each titled with its full criterion ID and the behaviour. Give parameterised cases their own titles.
- Use independent expected values and fixed seeds. Don't copy production logic into the tests.
- Use "stretched", not "pulled", in any new text.

Prove what ran
- S4 is "planned", so run its folder directly:
  npm run acceptance:logic -- tests/acceptance/s04/
  npx playwright test tests/acceptance/s04/ --project acceptance
- Record the tested SHA and, for each command, the counts run, passed, failed and skipped, plus each failure's assertion message. A missing import or collection error proves nothing.
- Run the revised S1 and S2 tests on today's code. They should fail only where S4 changes the behaviour; say which.
- Run npm run lint, npm run typecheck, npm test and npm run trace, and report them separately.

Handoff
Commit and push codex/s4-tests. Give the user the exact pushed SHA and the starting main SHA, for Claude's review. No PR, and don't start the build.
```
