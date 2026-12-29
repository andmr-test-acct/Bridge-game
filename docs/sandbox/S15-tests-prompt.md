# S15 tests prompt (Codex): ready-made bridges to destroy

Paste into a **fresh** Codex session, **once andmr-test-acct/Bridge-game#174 (S14) is merged**.

You're the sandbox **TESTS** session for **S15: ready-made bridges to destroy**. Write failing tests for AC-S15-01 to AC-S15-08; for AC-S15-09 (manual) write its checklist only. This session writes tests only. A separate session builds.

**Setup:** `git fetch origin main`, create `codex/sb-s15-tests` from the latest `origin/main`, and record the starting SHA. It must have `docs/acceptance/S15-ready-bridges.md` and `tests/acceptance/s14/`; if not, stop and say so. Push only to that branch. No PR.

## Read first
- `CLAUDE.md` and `AGENTS.md` (the sandbox sections).
- `docs/acceptance/S15-ready-bridges.md` in full, and the six older criteria it dates (the notes are already in them).
- `src/sandbox/starter.ts`, `src/sandbox/sites.ts`, `src/ui/sandbox/destroy-room.ts`; `tests/acceptance/s04/`, `s06/`, `s07/`, `s13/` and `s14/` (helpers and test IDs); `docs/TESTING.md` §6 and §7.

## Scope
- Tests go in `tests/acceptance/s15/`. The fixture is `tests/fixtures/sandbox/ready-bridges.json`: write it from the criteria's notation, not from any code.
- In the same commit: `"S15": "in-progress"` in `tests/milestones.json` (no `built` list yet), and S15 in the `S4,S6` group in `.github/workflows/ci.yml`, with `tests/unit/tools/ci-workflow.test.ts` updated to match and its checks on the other groups unchanged.
- Changes to earlier approved tests go in `tests/s15-updates/` as patches with a README, like `tests/s7a-updates/`. Mark each changed test "Revised 2026-12-29 (S15: <reason>; the user agreed)". Never edit those test files directly. The criteria lists some; it was written by reading, and before S14 was built, so also search S6, S7, S12 and S14's tests for the ready-made row, the shelf's list and the no-saves line, and run them.
- No implementation. Only if a missing export (`READY`, `readyOf`, `DestroyRoom.choose`'s second argument) stops a test reaching its assertion, add the smallest loadable stub, in its own commit marked "stub".
- Use the test IDs in the criteria. List any new ID or interface the build must follow at the top of the spec that uses it.
- **Don't depend on section or door names** (a campaign change will rename "Destroy"); find things by test ID.
- **Size (AC-S15-08):** a script like `tests/acceptance/s14/compare-size.sh`, at most 2,900 bytes over the merge base. In the spec, check only the overall limit (`tests/support/size.ts`); no fixed ceiling.
- Keep the Strong sweep and its 10% guard in logic tests, and in the browser use one bridge per disaster. Aim for about 6 minutes of new tests in all.
- Never write or describe a passing design for a campaign level; the repository is public.
- Browser tests use the fake clock (`tests/support/clock.ts`) and `deviceScaleFactor` 1. Cap slow tests. US spelling.
- If a criterion turns out wrong or impossible (for example a probed number no longer holds), stop and report with the output. Don't change the criterion.

## Proving they fail properly
As `AGENTS.md` says: run the logic and browser tests of `tests/acceptance/s15/`, and record the SHA, the counts run, passed, failed and skipped, and why each fails (an assertion, not a missing import). For a test that already passes, show it catching a deliberate fault in a throwaway change you don't commit. If Chromium isn't available, say so plainly; don't report browser results you didn't see.

## Finish
Update `docs/sandbox/STATUS.md`, push, and give the user the final SHA. The coordinator reviews that SHA, then the user approves.
