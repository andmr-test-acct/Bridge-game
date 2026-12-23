# Next session · S1 slice (b) acceptance tests only

You are the sandbox TESTS session for S1 slice (b). The user continued the trial on 2026-12-23. The joint criteria session did not combine the later phases. Write failing logic acceptance tests for **AC-S1-09 to 13 only**. No implementation, UI tests, criteria changes or PR.

## Start

- Read `AGENTS.md` (Sandbox milestone), `CLAUDE.md`, `docs/sandbox/decisions.md`, `docs/sandbox/STATUS.md`, the approved `docs/acceptance/S1-sandbox.md`, M22's approved contract, architecture §§5, 8 and 10–12 and TESTING §§6–7.
- Fetch the latest `origin/main`. Verify the reviewed, user-approved criteria and answers have merged. Record the starting SHA and create `codex/sb-b-tests`. Use M22's `src/sandbox/campaign-view.ts` type. If that dependency is missing, flag it to Claude before relying on it. Do not recreate the type or adapter. The build must wait for M21 and M22 to merge.
- Read the existing store, import check, pack data, editor's Lay road and S1 tests and guards. Use a fake campaign view and in-memory inputs. Never write, remove or clear campaign, guide or grid data. Never read a bundled answer to supply a starting design.

## Write and demonstrate

- New acceptance tests and fixtures only under `tests/acceptance/s01/`. Cover each approved clause, including eligibility changes, independent choices, refusal reasons, copy isolation and the boundary between design checks and final save size. Use observable results and independent expectations. Every test title starts exactly **`AC-S1-nn: `** with the colon and space, for example `AC-S1-09: an assisted star counts`. Put the prefix on the individual title, including generated cases.
- Leave approved tests, Claude's guards, shared hooks, milestone registry and CI untouched. If necessary to reach assertions, add only minimal missing slice (b) stubs under `src/sandbox/` in a separate commit marked **stub**. No working logic.
- Run S1 directly. The in-progress gate skips unbuilt IDs. Use `npm run acceptance:logic -- tests/acceptance/s01/` and `BRIDGE_FAST_FAIL=1 npx playwright test tests/acceptance/s01/ --project acceptance` for existing browser/build checks. The folder goes before `--project`. Do not pass the folder through the npm browser wrapper.
- Run lint, typecheck, `npm test` and trace per AGENTS. Check the new files are covered by typecheck or report the gap. Follow TESTING §7 for long runs. Any PR touching `tests/milestones.json` also runs M2's tests (`npm run test:acceptance -- --only M2`), even if Claude makes that edit.
- Record the exact tested SHA, commands, counts run/passed/failed/skipped and why each new failure reaches the intended assertion. Fix import, setup and unrelated failures. Explain any existing pass. For an already passing guard, demonstrate a planted violation in a throwaway change and leave it out of the commit.

## Handoff

Update `docs/sandbox/STATUS.md` and write the slice (b) build prompt in `docs/sandbox/`. Include the approved size decision and re-tests. Commit and push your branch. Give the user the full starting and pushed SHAs for Claude's review. Resolve must-fix items in this phase, then await recheck, user approval and merge. The build and both UI phases remain separate.
