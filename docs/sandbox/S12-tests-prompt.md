# S12 tests prompt (Codex): save your free build

Paste into a **fresh** Codex session.

You're the sandbox **TESTS** session for **S12: save your free build, and use it in Destroy it**. Write failing tests for AC-S12-01 to AC-S12-08; for AC-S12-09 (manual) write its checklist only. This session writes tests only.

**Setup:** `git fetch origin main`, create `codex/sb-s12-tests` from the latest `origin/main` (it has the approved criteria, `e0e44ef` or later), and record the starting SHA. Push only to that branch. No PR.

## Read first
- `CLAUDE.md` and `AGENTS.md` (the sandbox sections).
- `docs/acceptance/S12-save-free-build.md` in full, and the eight older criteria it dates.
- `tests/acceptance/s07/` (Save a copy: its helpers and test IDs), `tests/acceptance/m23/` and `m20/` (the toolbar), `docs/TESTING.md` §6 and §7.

## Scope
- Tests go in `tests/acceptance/s12/`. Make S12 `planned` in `tests/milestones.json` and add it to the `S5,S7` acceptance group in `.github/workflows/ci.yml`, in the same commit, with `tests/unit/tools/ci-workflow.test.ts` updated to match and its checks on the other groups unchanged.
- Changes to earlier approved tests go in `tests/s12-updates/` as patches with a README, like `tests/s7a-updates/`. Mark each changed test "Revised 2026-12-27 (S12: <reason>; the user agreed)". Never edit those test files directly. Find them by running the older toolbar and sandbox tests against what the criteria describe: at least the row 1 and Tab order checks. `AC-M20-19` must **not** need a change: View and the grid-size control stay put.
- No implementation. Only if a missing export stops a test reaching its assertion, add the smallest loadable stub, in its own commit marked "stub".
- Reuse S7a's test IDs for the form where you can. List any new ID or interface the build must follow (the button is `free-save-copy`; the failed-list flag is `recordWritten`) at the top of the spec that uses it.
- Size (AC-S12-08): a script like `tests/acceptance/s09/compare-size.sh`, limit 3,000 bytes over the merge base and 550,000 overall.
- Fixtures: small sandbox bridges only. Never use or describe a campaign level's reference design; the repository is public.
- Browser tests use the fake clock (`tests/support/clock.ts`) and `deviceScaleFactor` 1 (2 only where AC-S12-07 asks). Cap slow tests.

## Proving they fail properly
As `AGENTS.md` says for a planned milestone: run the logic and browser tests of `tests/acceptance/s12/`, and record the SHA, the counts run, passed, failed and skipped, and why each fails (an assertion, not a missing import). If Chromium isn't available, say so plainly; don't report browser results you didn't see.

## Finish
Update `docs/sandbox/STATUS.md`, push, and give the user the final SHA. The coordinator reviews that SHA, then the user approves.
