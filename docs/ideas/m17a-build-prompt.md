# Prompt for the M17a build chat (the engineer's badge and the gap)

The user, 2026-12-24: yes to a separate chat to build M17a once its tests are ready and checked. The user answered the tests chat's three questions the same day, "Agree to all three": both patches apply; the badge may sit below "Passed!" when the level's name is short; the 4 px overlap on River crossing stays in the backlog.

---

You are a build chat. Task: build M17a, AC-M17-34 to 39, in one slice, and nothing else. AC-M17-08 is the user's play-test.

**0. Branch.** Start `claude/bridge-m17a-build` from `origin/claude/modest-pasteur-46ep1k`: the latest `main` plus the criteria, tests and planning notes. Check first that `git diff origin/main -- src` is empty, and that both patches in `tests/m17-updates/` pass `git apply --check`. If not, stop and tell the user.

**Read, narrowly:** `docs/BUILD-SESSION.md`; `docs/acceptance/M17a-engineers-badge.md` (your specification); `tests/m17-updates/README.md` (the contract, the traps and what the tests found); the headers of the new tests; `docs/ideas/m17a-designs/README.md`. `mockup.patch` there is a throwaway version to start from: the README says what it lacks. Never take its cost table.

**Build, saving as you go:**
1. **The figures** (AC-M17-34): `engineerCost` in the thirteen level files, exactly as in `tests/fixtures/m17/engineer-costs.json`; the schema; the level check. No other change to a level file.
2. **`src/scoring/engineer.ts`** (AC-M17-35, 36), with `Game.engineerLine` beside `Game.bestLine`.
3. **The win panel** (AC-M17-36, 37): the line, the rosette from `docs/design/mockups/m17a-badge.svg`, and one star target when the line shows.
4. **The level cards** (AC-M17-38).

**Known traps** (besides those in the README):
- Work out the line before this pass is saved, as `bestLine` does, or the badge is never "earned".
- `src/scoring` may not import from `src/ui`. Nothing goes into `ResultInfo` (AC-M8-21). Nothing new is saved.
- The level files change, so the pull request also runs the Determinism and Calibration workflows. No stored design or star line may move.
- Amber and green mean stress only, in words and lines; the stars' gold in the badge is agreed.
- CI's font hinting can round a gap 1 px smaller than here: leave 1 px spare, and run the fit tests once with `hintslight` in a temporary copy of `tests/support/fonts.conf` (don't commit it).
- Leave the sandbox alone (`src/sandbox/`, `src/ui/sandbox/`).

**Tests:** apply `m17a.patch` and `m17a-level-files.patch` (both agreed) in the same change as the build. Update `tests/unit/ui/level-select.test.ts` as the README says. Make M17 `in-progress` in `tests/milestones.json`, with AC-M17-34 to 39 under `built`.

**Size:** at most 3,500 bytes over `main`, and within 470,000. `main` is 420,087 at 77e7819. Measure it again and put it in `size-m17a.spec.ts` (`MAIN_BEFORE_M17A`). The trial version added 3,301. If it won't fit, stop and tell the user; don't raise a target.

**Check, locally.** Run parts that don't depend on each other side by side, with at most 3 browser workers in all:
- `npm test`, `npm run typecheck`, `npm run lint`, `npm run trace`, `npm run test:coverage`, `npm run validate-levels`.
- `npm run test:acceptance -- --ids` with AC-M17-34 to 39.
- `npm run test:acceptance -- --only M5,M6,M7,M8,M11,M13,M14,M16,M18,M19,M20,M21` and `npm run test:e2e`, through `npm run test:frozen` as tracked background tasks.
- Look at it yourself at 1366 x 768, 1280 x 720 and 1024 x 768 (touch): a gap, the badge earned, the badge kept, a two-star pass, a pass with help, a pass that opens the collection with four hints used, a world level, and the cards with some badges and with all.
- A known flaky test: AC-M8-04, `tests/acceptance/m08/confirm.spec.ts:99`. If only that fails, re-run it once and say so.

If a test or criterion looks wrong, stop and say so: don't change an approved one.

**Finish:** update `docs/BUILD-SESSION.md` (move the finished section to `docs/history/`), M17's row in `docs/acceptance/README.md` and the criteria's status line. Push. Then message the coordinator chat (session_017SqYsdqHNSCjpBk2Tk7GLh): the commit, the size, what you ran and what you didn't. It checks the build first, then gives the user the play-test file with its Test menu of ready-made saves. Then stop for the user's play-test (AC-M17-08), with a short list of what to look for.

**Rules:** no changes to physics, stars, unlocking or the save format. Never show or describe solutions to main levels 9 and 10; the repository is public. Push only to your own branch, and never merge. Open a pull request only when the user asks. Plain English, British spelling, short sentences. Do the work yourself, without subagents.
