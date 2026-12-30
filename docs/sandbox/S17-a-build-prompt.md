# S17 PR A build brief (Codex): the tornado's engine

For a fresh Codex session. The user approved the criteria (2026-12-30) and asked Codex to build.

You're building **S17 PR A: the tornado's engine, strengths, vehicle pick-up, words, run and replay data** (AC-S17-01 to 06), in `andmr-test-acct/Bridge-game`. Claude, the sandbox coordinator, reviews your work, opens the PR and merges with the user's yes. **Every merge to `main` publishes the game to the user's friends.**

**Not in this task:** the chooser, buttons, cards and drawing (PR B: AC-S17-07 to 11).

## Push early (the user's instruction)
1. **As soon as you have a working version,** commit, push, and tell the user the **GitHub link and the full SHA** straight away. "Working" means: the AC-S17-01 to 06 tests pass, and `npm run lint` and `npm run typecheck` pass.
2. **Don't wait there.** Carry on with the full regression suite in the same session.
3. When it finishes, report the results. If you had to fix anything, push again and give the **new** link and SHA.

## Branch
`git fetch origin main claude/modest-babbage-mbzc29`, create `codex/sb-s17-build` from `origin/main`, then bring over the approved files:

```sh
git checkout 4698e18 -- docs/acceptance/S3-disaster-engine.md docs/acceptance/S4-destroy-it.md \
  docs/acceptance/S5-monster.md docs/acceptance/S9-rock-fall.md docs/acceptance/S10-snowstorm.md \
  docs/acceptance/S13-plain-words.md docs/acceptance/S16-heavier-vehicle.md docs/acceptance/S17-tornado.md \
  tests/acceptance/s17 tests/s17-updates tests/determinism/determinism-tornado.spec.ts tests/support/hook-s17.ts \
  tests/milestones.json tests/unit/tools/ci-workflow.test.ts .github/workflows/ci.yml
```

If `main` has changed any of those files since `c3bab24`, don't overwrite its changes: merge them and say so. Commit these files first, on their own, and record that SHA as your start. Push only to `codex/sb-s17-build`. No PR. (`tests/milestones.json` also marks S6, S8, S10, S13, S14, S15 and S16 `done`; the user agreed that for this PR.)

## Read first
- `CLAUDE.md` and `AGENTS.md`.
- `docs/acceptance/S17-tornado.md`: the top, "Conventions", "Fixtures" and AC-S17-01 to 06 and 12.
- `tests/acceptance/s17/` (the notes at the top of each file) and `tests/s17-updates/README.md`.
- The approved trial, to read only: `git show origin/claude/weather-research:docs/ideas/weather-trial/trial-7.patch`. It was throwaway code with other numbers: don't apply it.

## How to build
1. **Physics changes are part of this task.** Expected files: a new `src/physics/events/tornado.ts`, the event plan and engine, `src/physics/dynamic/simulation.ts` and `vehicles.ts`, the disaster run, replay frames, the diagnosis words (`src/learning/diagnosis/context.ts`, `shared.ts`) and `src/learning/destroy-words.ts`. This brief allows these shared files. List every one you change and why.
2. **Keep it narrow.** No level files, materials, save formats or static analysis. `src/game.ts` doesn't change. A run with no tornado behaves exactly as before, and the existing determinism files don't change.
3. **Numbers come from the criteria** (0.5, 6 and 17; the pick-up list; 2.2 m; the half-second fade). They were measured on a throwaway engine. If a fixture F1 to F8 comes out differently, **stop and report it**: don't change a number or drop a bridge.
4. **`tests/fixtures/determinism/hashes-tornado.json`:** record it once, with the date and commit, and never regenerate it.
5. **A few test expectations weren't measured:** the starter at Severe (the first break comes after the pick-up; with traffic off the road is cut before the first break) and the heavy truck after a Strong quake. If one fails, it may be the fixture: report it with the output.
6. **Tests and criteria:** don't change them. If one looks wrong, stop and report. `tests/s17-updates/sliceB.patch` is for PR B, not you.
7. **Size:** at most 7,000 bytes for PR A and PR B together. Run `sh tests/acceptance/s17/compare-size.sh` and report both byte counts. If it's over, report the figure: don't cut agreed features or squeeze other code.
8. **When done:** in `tests/milestones.json`, set S17 to `in-progress` with a `built` list of AC-S17-01 to 06. AC-S17-12 waits for PR B (its test looks for PR B's button).

## Checks
**Before your first push:** `npx vitest run tests/acceptance/s17/{plan,engine,determinism,strength,takes,words,endings,replay}.test.ts`, `npm run lint`, `npm run typecheck`. (`draw` and `flight` tests are PR B's and fail until then.)

**The full regression, after that push:** `npm run test:coverage` (lines at least 80%), `npm run trace`, `npm run test:determinism` (Chromium and WebKit), `CI=true npm run -s test:acceptance`, `npm run test:e2e`, and the size script.

If a command won't run in your setup, say so plainly and the coordinator will run it. Don't report a result you didn't see.

## Report
Don't edit `docs/sandbox/STATUS.md`: the coordinator keeps it. In your final summary give the starting and final pushed SHA, the link, both sizes, each check with passed, failed and skipped, the shared files, and anything to look at.

Plain English, US spelling, "you" for the player. Never describe the solutions of levels 9 and 10: the repository is public.
