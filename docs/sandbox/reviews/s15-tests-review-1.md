# S15 tests review 1

Reviewed `codex/sb-s15-tests` at `98d1f975479579d7cbcea5f2992518a59b794d96` against `docs/acceptance/S15-ready-bridges.md`, 2026-12-29.

**Result: ready to approve. No must-fix, no should-fix.**

## Checked
- Scope: tests, fixture, the CI group, `tests/milestones.json`, a patch for older tests and a handoff. No `src/` changes.
- The fixture's four designs match the notation in the criteria, joint by joint and piece by piece.
- Run by the coordinator: logic 42 run, 42 failed (assertions); browser 19 run, 18 failed (assertions), 1 passed (the size limit).
- With a throwaway, uncommitted version of `READY`, `readyOf` and `choose(saveId, ready)`, **all 42 logic tests pass** (about 80 s, mostly the Strong sweeps).
- The patch applies; lint and typecheck pass with it. `npm run trace`: 8 of 8 automated criteria have tests, 1 manual. The CI workflow unit test passes (9 of 9).
- AC-S15-01 to 07 each have tests for their stated points; AC-S15-08 checks only the overall limit, and `compare-size.sh` measures the 2,900.

## Not checked
- The browser tests past their first assertion: that needs the UI. A fault there will show in the build, which reports it rather than changing the test.

## For the build (not faults in the tests)
1. **Import trap.** `READY` in `starter.ts` needs the S14 sites, but `sites.ts` imports `starter.ts` (a cycle), and older browser specs import `starter.ts`: once it reaches the level files, Playwright fails to load them ("needs an import attribute of type json"). Trying it: `with { type: 'json' }` on the four level imports in `sites.ts` lets all 107 tests in S7, S14 and S15 list, and typecheck passes. The cycle needs its own fix, such as `STARTER` in a file of its own, re-exported.
