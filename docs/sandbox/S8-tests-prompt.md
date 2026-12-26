# Prompt: S8 monster truck, tests (Codex)

Paste the block below into a fresh Codex session.

```text
You are the sandbox TESTS session for S8, the monster truck. Write failing tests for AC-S8-01 to AC-S8-07 (AC-S8-07 is manual: write its checklist only). The user approved the criteria on 2026-12-26; take them from commit 02428506f0e038823e2f07944fcadc63aff4b7bf on branch claude/modest-babbage-mbzc29. This session writes tests only.

Setup
- Wait until andmr-test-acct/Bridge-game#139 (the S5 tests) is merged, then git fetch origin main codex/toolbar-build claude/modest-babbage-mbzc29. Create codex/s8-tests from the latest origin/main and record the starting SHA. If #140 (the toolbar) has merged too, so much the better.
- Copy in the approved criteria unchanged: git checkout 02428506f0e038823e2f07944fcadc63aff4b7bf -- docs/acceptance/S8-monster-truck.md. Commit that alone first.

Read first
- CLAUDE.md and AGENTS.md (the sandbox sections).
- docs/acceptance/S8-monster-truck.md in full: its conventions, the main lane's conditions a to g, the approved criteria it touches, and the answers at the end. The label is "Monster truck (8.2 t)"; if that doesn't fit the picker, it's "M. Truck (8.2 t)", never "Monster".
- The look: docs/design/monster-truck.md and its picture on origin/codex/monster-truck-concepts (03c87ec). Mint #72ffb6, pale bolt #f6ffcc.
- src/core/vehicles.ts, src/render/vehicle-looks.ts, src/render/vehicle-draw.ts and src/io/save-format.ts (read only).
- tests/acceptance/m14/vehicles-looks.test.ts (the C4 colour method), m05/vehicle-picker.spec.ts and m18/train.test.ts.
- docs/TESTING.md §6 and §7.

Scope
- Tests go in tests/acceptance/s08/. S8 is "planned" in tests/milestones.json, with its own CI acceptance group in .github/workflows/ci.yml, in the same commit. Update tests/unit/tools/ci-workflow.test.ts to match, keeping its checks on the existing groups.
- Revisions to earlier approved tests (AC-M5-20, AC-M18-22 and AC-M18-23, as the criteria list them) go in tests/s8-updates/ as patches with a README, like tests/s5-updates/. Mark each changed test "Revised 2026-12-26 (S8: <reason>; the user agreed)". Never edit those test files directly. The unit test tests/unit/core/vehicles.test.ts is updated by the build, not here.
- No implementation. Only if a missing export stops a test reaching its assertion, add the smallest loadable stub, in its own commit marked "stub". Stubs never throw, and nothing in the game imports them.
- The fixtures are the two small sandbox bridges the criteria specify: tests/fixtures/sandbox/monster-just-enough.json and monster-sturdy.json. Build them exactly as the criteria describe, probe them with the heavy truck, and say what the probe prints. Never use or describe a campaign level's reference design as a fixture. The repo is public: never write which piece fails, or its material, for levels 9 and 10.
- The campaign guard (condition d): no level in PACKS lists the truck, and nothing else changes: hashes.json, hashes-world.json and the existing vehicles' mass, axles and looks.
- The picker label fit (condition f) needs the new toolbar. If #140 isn't on main yet, run that browser test in a throwaway copy with origin/codex/toolbar-build merged in, and say so. The test accepts either the full label, if it fits, or "M. Truck (8.2 t)".
- The colour test (AC-S8-05): the same rules as AC-M14-09 for this truck (18 against reserved colours, 15 against building feedback, 20 against other vehicles, the train included), with the colour-blind simulations.
- Browser tests use the fake clock (tests/support/clock.ts) and deviceScaleFactor 1. Cap slow tests.
- Size (AC-S8-06): 1,500 bytes over the merge base, following AC-S3-10's method.

Writing the tests
- One test per check, each titled with its full criterion ID and the behaviour.
- Use independent expected values and fixed inputs. Don't copy production logic into the tests.
- Use "stretched", not "pulled", in any new text.

Prove what ran
- npm run acceptance:logic -- tests/acceptance/s08/
- npx playwright test tests/acceptance/s08/ --project acceptance
- Apply each tests/s8-updates patch in a throwaway copy and run the revised M5 and M18 tests. They should fail only where S8 changes the behaviour; say which.
- Record the tested SHA and, for each command, the counts run, passed, failed and skipped, plus each failure's assertion message. A missing import or collection error proves nothing.
- Prove main stays green: run the milestones your change touches in CI mode (at least M5, M14 and M18, with CI=true npm run -s test:acceptance -- --only M5,M14,M18). All must pass.
- Run npm run lint, npm run typecheck, npm test and npm run trace, and report them separately.

Handoff
Commit and push codex/s8-tests. Update docs/sandbox/STATUS.md with the report. Give the user the exact pushed SHA and the starting main SHA, for Claude's review. No PR, and don't start the build.
```
