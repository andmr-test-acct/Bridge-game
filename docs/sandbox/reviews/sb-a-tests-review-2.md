# Review 2 (recheck): S1 slice (a) tests

**Rechecked:** `codex/sb-a-tests` at `5c59056ba59bea7ac0ec367ff086182574fc94b4`, against review 1 (`89467ae`).  
**Reviewer:** a Claude session, 2026-12-23. **Verdict: nothing left to fix. Ready for the owner's approval**, together with Claude's guards.

| Review 1 item | Result |
|---|---|
| MF1 titles | **Fixed.** Every title starts `AC-S1-nn: `. Between the two commits, only titles changed in the six logic files, besides the size move |
| SF1 size check | **Fixed.** `tests/acceptance/s01/size.spec.ts` reads the shared build with `requireBuild('single')`, keeping the stored `main` size (395,071 at `c985bc5`). AC-S1-08's tag is `[Build]`, with the approved revision note and no other criteria change |
| Protected files | `guards.test.ts`, `support/guarded-storage.ts`, and `remix()` and `design()` in `fixtures.ts`, unchanged |

**The combined run** (Codex's tests plus Claude's guards, on `claude/modest-babbage-mbzc29` with S1 registered as `planned`):
- `npm run acceptance:logic -- tests/acceptance/s01/`: **257 failed, 5 passed (262)**. That's Codex's 256 plus Claude's storage scenario, all on assertions. The 5 passes are Claude's guard fixture checks and the import guard on the stub.
- `BRIDGE_FAST_FAIL=1 npx playwright test tests/acceptance/s01/ --project acceptance`: **3 passed**, AC-S1-08, as intended before the build.
- `npm run test:acceptance -- --only S1`: "S1: skipped (planned)". `npm run trace`: "S1 (planned): 8/8". Type checking leaves out `s01` while S1 isn't done.

**Found and fixed on our side:** the browser command in `AGENTS.md` (`npm run acceptance:browser -- <folder>`) passed the folder as a Playwright project name, so it ran nothing. Codex worked around it by putting `--reporter=list` first. `AGENTS.md` now gives `npx playwright test <folder> --project acceptance`.
