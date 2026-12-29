# S10 PR B build brief: the snowstorm's screen and drawing

For a Claude build agent. The user approved the criteria and these tests, and chose Claude to build (2026-12-29).

You're building **S10 PR B: the chooser, dock, words, drawing, avalanche and cards** (AC-S10-07 to 12, and AC-S10-13's size check), in repository `andmr-test-acct/Bridge-game`. Claude, the sandbox coordinator, reviews your work, opens the PR and merges with the user's yes. **Every merge to `main` publishes the game to the user's friends.**

**Branch:** local branch `s10-prb-tests`, which holds PR A's build and the approved PR B tests. Commit locally; no push, no PR.

## Read first
- `CLAUDE.md`, and the "Rules for a build session" section of `docs/BUILD-SESSION.md`.
- `docs/acceptance/S10-snowstorm.md`: the top, "Conventions" and AC-S10-07 to 13.
- The notes at the top of each new test in `tests/acceptance/s10/`, `tests/support/hook-s10.ts` and `tests/s10-updates/README.md`.

## How to build
1. **Older tests:** apply `tests/s10-updates/sliceB.patch`. It adds Snowstorm to the chooser's list and Tab order. Change no other older test.
2. **The avalanche is the last commit, on its own** (AC-S10-10 and the avalanche card), so it can be cut. Without it the rest must still pass.
3. **Drawing** goes in a new `src/render/snow.ts`. `src/game.ts` doesn't change. No physics changes: if one seems needed, stop and report.
4. **Contracts the tests assume:** `getDrawOrder()` lists `'snow'` after road, vehicles and web members, and before `'fix-marks'`. The hook's `heap` is 0 whenever the road is cut; its `front` stays at the first gap, and is null or at the road's left end before 1.5 s. `snowLook`'s depth depends on the pile only; sky and flakes are 0 once `since` is null.
5. **A snow cut marks no monster spot or ring,** also after switching back to Monster or Rock fall.
6. **Tests and criteria:** don't change them. The pixel thresholds (caps, grey sky, road bank, heap) have never passed against real drawing: if correct drawing fails one, stop and report the measured value.
7. **Size:** PR A used 1,575 of the 6,500 bytes, so you have 4,925. Run `tests/acceptance/s10/compare-size.sh 1575`. If it's over, report the figure and what the avalanche costs: don't cut agreed features or squeeze other code.
8. **Look at it.** Take screenshots (`deviceScaleFactor: 1`) of Strong, Severe and Extreme with the avalanche, on the starter and one other bridge, at 1024 × 768 and 1366 × 768, and check them against the criteria and the trial pictures in `docs/design/sandbox-disasters/snowstorm/` on `origin/claude/modest-babbage-mbzc29`.

## Checks before you report
- `npm run lint`, `npm run typecheck`, `npm run test:coverage`, `npm run trace`, `npm run test:determinism -- --project chromium`.
- `CI=true npm run -s test:acceptance -- --only S10`, then `--only M23,S3,S4,S5,S9,S11,S16`.
- Long runs (over about 2 minutes) go through `npm run test:frozen`, as a tracked background task.

If a command won't run, say so plainly. Don't report a result you didn't see.

## Report
Don't edit `docs/sandbox/STATUS.md`. Give the final commit SHA, both sizes, each check with passed, failed and skipped, anything to look at, and the paths of the screenshots (keep them out of the repository).

Plain English, US spelling, "you" for the player. Never describe the solutions of levels 9 and 10: the repository is public.
