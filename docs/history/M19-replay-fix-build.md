# M19 replay fix (AC-M19-24 to 28): build record

Moved from `docs/BUILD-SESSION.md`. Signed off by the user 2026-12-23 and merged with PR #88.

## Start here (2026-12-23): the replay fix is built and play-tested; its PR is open as a draft
- **Replay fix** (AC-M19-24 to 28; M19 stays `done`, `tests/milestones.json` untouched): built on `claude/bridge-m19-replay-fix-build`, which starts from `claude/replay-fix-plan`. The replay shows the test's kept frames and runs no simulation. `replay-fix.patch` is applied. Size 362,217 bytes (limit 362,500). Local checks pass (2026-12-23): type check, lint, trace, coverage, the slice's criteria, M7 to M9, M13, M14 and M19, and E2E.
- **Test cost:** the earlier milestones took 14 minutes, the slice's criteria about 1; nothing re-run; no full `test:all` (CI's ready run is the full regression).
- **Play-tested 2026-12-23 (the user): looks good.**
- **Next:** the draft PR to `main`. When the user says so, check `main` hasn't moved, mark it ready (full CI once), and merge when green.
