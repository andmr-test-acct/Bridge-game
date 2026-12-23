# Prompt for the replay fix's build chat

Ready to use since 2026-12-23. Build order: row 5 in `docs/PLANNING-SESSION.md`. Paste everything below the line.

---

You are a build chat. Task: build the replay fix (review item R1), AC-M19-24 to 28, and nothing else. Today, going back in a replay re-runs the test from the start, which can freeze the page for several seconds. After this, the replay shows the frames the test already keeps, in both directions, and runs no simulation.

**One PR carries everything.** M19 is `done` and stays done (the user, 2026-12-23), so its failing tests can't go to `main` before the fix. The criteria, tests, patch and size targets are finished on `claude/replay-fix-plan` and aren't on `main`: that is expected, so rule 1 of `docs/BUILD-SESSION.md` (start from `main`) doesn't apply here. Don't edit `tests/milestones.json`: a done milestone has no `built` list.

**0. Branch.** Start `claude/bridge-m19-replay-fix-build` from `origin/claude/replay-fix-plan` and say so first. Merge the latest `origin/main` into it if it has moved. Then check that `git apply --check tests/m19-updates/replay-fix.patch` passes. If the merge clashes in a test or criterion, or the patch doesn't apply, stop and tell the user.

**Read, narrowly:** "Replay fix" at the end of `docs/acceptance/M19-usability.md`; AC-M7-01, 02, 14 and 15 and "Conventions" in `docs/acceptance/M07-replay.md`; section 1 of `docs/ideas/replay-fix-criteria.md`; "Replay fix" in `tests/m19-updates/README.md`; the headers of `tests/acceptance/m19/replay-*.ts`.

**Build** (a throwaway prototype did it in three files, for 87 bytes):
1. `src/replay/player.ts`: `ReplaySource` gains `sim` (the run's own, read only for its IDs and `dt`) and `frames`. The player keeps a frame number. `current()` returns the kept frame itself. `sim` becomes a read-only view of that frame, with only what the drawing reads: `nodes`, `members`, `supportIds`, `frameIndex`, `vehicles` (`id`, `wheels`, `state`), `position`, `member` (`utilisation`, `broken`) and `released`. `restarts` goes.
2. `src/ui/test-session.ts`: `replaySource` passes `sim` and `frames`; `simMemberStyle` accepts the view. `make` stays (tests and the test hook use it).
3. `src/ui/result-scene.ts`: the player goes straight to its frame. Keep `ready` and `work()`: the app's frame loop calls them.

Joint and member IDs can be the same, so look them up in separate maps. Build the maps once per player, not per frame. Leave the physics, the drawing code and the test hook alone. Bring the header comments up to date in these files and in `src/replay/run-log.ts`.

**Tests:** apply the patch in the same commit as the change (`git apply --3way tests/m19-updates/replay-fix.patch`). It also deletes two old record copies in `tests/m13-updates/` that would break the type check.

**Check, locally:**
- `npm run typecheck`, `npm run lint`, `npm run trace` and `npm run test:coverage`.
- `npm run test:acceptance -- --ids AC-M19-24,AC-M19-25,AC-M19-26,AC-M19-27,AC-M19-28,AC-M18-08`.
- `npm run test:acceptance -- --only M7,M9,M13,M14,M19`, through `npm run test:frozen` as a tracked background task.
- Run the timing tests (AC-M19-25, AC-M7-14, AC-M14-26) with nothing else running.
- Report the size: the limit is **362,500 bytes** (AC-M19-28). `main` is 361,887.

If a test looks wrong, stop and say so: don't change an approved test or criterion.

**Finish:** update `docs/BUILD-SESSION.md`, the M7 and M19 rows of `docs/acceptance/README.md`, the status line of "Replay fix" in `docs/acceptance/M19-usability.md`, and row 5 of the build order in `docs/PLANNING-SESSION.md`. Push. Ask the user to try it: open a replay on a big bridge, step back, drag the scrubber back, then play on. Open the one PR (as a draft, to `main`) only when the user asks.

**Rules:** don't show the user Last crossing's or level 9's design (timings are fine). Plain English, British spelling, short sentences.
