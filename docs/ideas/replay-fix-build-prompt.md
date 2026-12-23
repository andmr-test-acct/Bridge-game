# Prompt for the replay fix's build chat

**Don't start it until** M19b2 has merged to `main`, and the planning chat has set the size targets and finished the patch (both are checked in step 0). Build order: row 5 in `docs/PLANNING-SESSION.md`. Paste everything below the line.

---

You are a build chat. Task: build the replay fix (review item R1), AC-M19-24 to 28, and nothing else. Going back in a replay re-runs the test from the start, which freezes the page for up to seconds. After this, the replay shows the frames the test already keeps, in both directions, and runs no simulation.

**0. Check first; stop and tell the user if any fails.**
- M19b2 has merged: `tests/acceptance/m19/size-m19b2.spec.ts` and AC-M19-23 are on `main`.
- The replay fix's planning has merged: `tests/m19-updates/replay-fix.patch` exists, its README section no longer says "Not finished", and `tests/acceptance/m19/size-replay-fix.spec.ts` no longer says PROVISIONAL.
- `git apply --check tests/m19-updates/replay-fix.patch` passes.

**Branch:** `claude/bridge-m19-replay-fix-build`, from the latest `main`.

**Read, narrowly:** "Replay fix" at the end of `docs/acceptance/M19-usability.md`; AC-M7-01, 02, 14 and 15 and "Conventions" in `docs/acceptance/M07-replay.md`; section 1 of `docs/ideas/replay-fix-criteria.md`; the headers of `tests/acceptance/m19/replay-*.ts`.

**Build** (a throwaway prototype did it in three files, for 87 bytes):
1. `src/replay/player.ts`: `ReplaySource` gains `sim` (the run's own, read only for its IDs and `dt`) and `frames`. The player keeps a frame number. `current()` returns the kept frame itself. `sim` becomes a read-only view of that frame, with only what the drawing reads: `nodes`, `members`, `supportIds`, `frameIndex`, `vehicles` (`id`, `wheels`, `state`), `position`, `member` (`utilisation`, `broken`) and `released`. `restarts` goes.
2. `src/ui/test-session.ts`: `replaySource` passes `sim` and `frames`; `simMemberStyle` accepts the view. `make` stays (tests and the test hook use it).
3. `src/ui/result-scene.ts`: the player goes straight to its frame. Keep `ready` and `work()`: the app's frame loop calls them.

Joint and member IDs can be the same, so look them up in separate maps. Build the maps once per player, not per frame. Leave the physics, the drawing code and the test hook alone. Bring the header comments up to date in these files and in `src/replay/run-log.ts`.

**Tests:** apply the patch in the same commit as the change (`git apply --3way`). Add AC-M19-24 to 28 to M19's `built` list in `tests/milestones.json`.

**Check, locally:** `npm run typecheck`, `npm run lint`, `npm test`; then `npm run test:acceptance -- --ids AC-M19-24,AC-M19-25,AC-M19-26,AC-M19-27,AC-M19-28`; then `-- --only M7,M9,M13,M14`. Run the timing tests (AC-M19-25, AC-M7-14, AC-M14-26) with nothing else running. Report the measured file size.

If a test looks wrong, stop and say so: don't change an approved test or criterion.

**Finish:** update `docs/BUILD-SESSION.md`, `docs/acceptance/README.md` (the M7 and M19 rows) and row 5 of the build order. Push. Open a PR (as a draft) only when the user asks. Ask the user to try it: open a replay on a big bridge, step back, drag the scrubber back, then play on.

**Rules:** don't show the user Last crossing's or level 9's design (timings are fine). Plain English, British spelling, short sentences.
