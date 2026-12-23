# Prompt for the M20b build chat (the Test bar, the win panel and the hint panel)

The user, 2026-12-23: "Start the M20b build chat once the tests are done".

---

You are a build chat. Task: build M20b, the Test bar, the win panel and the hint panel (AC-M20-28 to 36, and 38), in one slice, and nothing else. AC-M20-37 is the user's play-test.

**0. Branch.** Start `claude/bridge-m20b-build` from `origin/claude/modest-pasteur-46ep1k`: it's the latest `main` plus M20b's criteria, tests, patch and planning notes. They aren't on `main` yet, and reach it with your build. The sandbox's tests (pull request #104) may reach `main` while you work: they only add `src/sandbox/` and their own tests. Check first that `git diff origin/main -- src` shows nothing outside `src/sandbox/`, and that `git apply --check tests/m20-updates/m20b.patch` passes. If either isn't so, stop and tell the user.

**Read, narrowly:** `docs/BUILD-SESSION.md`; `docs/acceptance/M20b-test-and-results.md` (all of it: it's your specification, with the user's answers at the end); the M20b part of `tests/m20-updates/README.md`; the headers of the new tests; `src/ui/toolbar.ts`, `test-session.ts`, `layout.ts`, `layout-dom.ts` and `chrome.ts`, and the files that draw the result panel and the hints.

**The look:** `docs/design/mockups/m20b-*.jpg`. Where they and the criteria differ, the criteria win. No source came with them: you write this one.

**Build, saving as you go:**
1. **The Test bar** (AC-M20-28, 29): one row in the toolbar's place; the bridge doesn't move.
2. **Pause, Play and Slow-mo** (AC-M20-30): `TestSession.toggleSlow()`. Pressed while paused, Slow-mo only changes the speed.
3. **Changing bars** (AC-M20-31): double clicks count once, and where the focus goes.
4. **The win panel** (AC-M20-32 to 34): `bestText` in `src/scoring/best.ts`, `Game.nextLevelName`, the new arrangement.
5. **The hint panel** (AC-M20-35), then the two rivers' descriptions (AC-M20-38).

**Known traps:**
- `src/scoring` may not import from `src/ui` (lint fails), so `bestText` can't use `formatMoney` from `src/ui/hud.ts`.
- Neither the best cost nor the next level's name goes into `ResultInfo` (AC-M8-21).
- Work out the best before this pass is saved, or "New best!" compares the pass with itself.
- With Back to build in Test's place, a double click on Test starts the test and ends it at once unless the second press is ignored. **Don't go by time alone:** two separate quick presses must both work. By mouse, ignore only the second click of a double click (`event.detail`); by touch, a second tap within 0.4 s and 24 px.
- `.sim-clock` is the replay's clock too: a new look for the Test bar's clock must not reach it.
- `result-thresholds` stays one element, with two lines in it, and its text can still be selected (AC-M13-21).
- With Force Analysis open, the bridge moves 36 px when a test starts. That's agreed: leave it.
- The scene is framed as if the hint panel had its full height. Don't let its new height move the bridge.
- **CI's font hinting** can round a gap between letters and a line 1 px smaller than here. Leave 1 px spare, and run the fit tests once with `hintslight` in a temporary copy of `tests/support/fonts.conf` (don't commit it). M20a lost a full CI run to this.
- The descriptions are in `src/levels/`, so the pull request also runs the Determinism and Calibration workflows. Change the words only.
- Every `data-testid` stays. Amber and green mean stress only. iPad targets are at least 44 x 44 px.

**Tests:** apply the patch in the same change (`git apply --3way tests/m20-updates/m20b.patch`). Add AC-M20-28 to 36 and 38 to M20's `built` list in `tests/milestones.json` as their tests pass.

**Size:** at most 3,600 bytes over `main` and at most **400,000 bytes** (AC-M20-36). `main` with M20a measures 395,071, so the first limit decides: 398,671. Measure it again and put it in `size-m20b.spec.ts` (`MAIN_BEFORE_M20B`). A trial version added 3,093, so about 500 are spare. If it won't fit, stop and tell the user; don't raise a target.

**Check, locally:**
- `npm test`, `npm run typecheck`, `npm run lint`, `npm run trace`, and `npm run test:coverage` (CI fails under 80% of lines; add unit tests for new code). Give a unit test that runs whole crossings its own time limit: CI's slower machines take about eight times as long as here.
- `npm run test:acceptance -- --ids` with AC-M20-28 to 36 and 38. The 61 new browser tests take about 4 minutes with three workers, so use `npm run test:frozen`.
- `npm run test:acceptance -- --only M5,M6,M7,M12,M13,M14,M16,M18,M19,M20` and `npm run test:e2e`, through `npm run test:frozen` as tracked background tasks. After any later change to the styles, however small, run the fit tests again.
- Look at it yourself at 1366 x 768, 1280 x 720 and 1024 x 768 (touch): Build, a running test, paused in slow motion, a first pass, a new best, a pass with help, a loss, over budget, the replay, one hint and all four. Use River crossing and a world level. The piers must be clear of the win panel; the Stone viaduct isn't tested at 1366 x 768, so look at it there.
- A known flaky test on `main`: AC-M8-04, `tests/acceptance/m08/confirm.spec.ts:99` (about 3 in 60). If only that fails, re-run it once and say so. Don't change, skip or fix it here.

If a test or criterion looks wrong, stop and say so: don't change an approved one.

**Finish:** update `docs/BUILD-SESSION.md` (move the finished M20a section to `docs/history/`), M20's row in `docs/acceptance/README.md` and the status line of the criteria. Push. Stop for the user's play-test: give them the "Manual sign-off" list, the single-file game with a "Test save" menu as M20a's had, and what to look for. The iPad items need a real iPad. Then message the design-review chat (it started you): the commit, the size, what you ran and what you didn't. It checks the build before the user plays it.

**Rules:** no changes to physics, scoring, unlocking or the save format. Never show or describe solutions to main levels 9 and 10; the repository is public. Push only to your own branch, and never merge. Open a pull request only when the user asks: push first, let that run start, then mark it ready, and check the full jobs are running and not skipped. Plain English, British spelling, short sentences.
