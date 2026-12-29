# S10 PR A build prompt (Codex): the snowstorm's engine

Paste into a **fresh** Codex session. The user approved the criteria and these tests (2026-12-29) and chose Codex to build.

You're building **S10 PR A: the snowstorm's engine, strength rule, diagnosis words and replay data** (AC-S10-01 to 06, and AC-S10-13's size check), in repository `andmr-test-acct/Bridge-game`. Claude, the sandbox coordinator, reviews your work, opens the PR and merges with the user's yes. **Every merge to `main` publishes the game to the user's friends.**

**Not in this task:** the chooser, buttons, cards and drawing (PR B: AC-S10-07 to 12).

**Branch:** `git fetch origin main claude/friendly-gates-f1wa0x`, then create `codex/sb-s10-build` from `7fc6764c` (the approved tests, which aren't on `main`). If `origin/main` has moved past `9ccc86c7`, merge it in. Record the starting SHA. Push only to your branch. No PR.

## Read first
- `CLAUDE.md` and `AGENTS.md` (the sandbox sections).
- `docs/acceptance/S10-snowstorm.md`: the top, "Conventions", "Fixtures" and AC-S10-01 to 06 and 13.
- `tests/acceptance/s10/` (the notes at the top of each file), `tests/determinism/determinism-snow.spec.ts` and `tests/s10-updates/README.md`.

## How to build
1. **This task does allow physics changes,** which `AGENTS.md` otherwise keeps for Claude: the new `src/physics/events/snow.ts`, and what the criteria need in the event plan, the simulation, the disaster run, replay frames and the diagnosis words. List every shared file you change and why.
2. **Keep it narrow.** No level files, materials, vehicles, save formats or static analysis. `src/game.ts` doesn't change. A run with no snow call behaves exactly as before, and the existing determinism files don't change.
3. **Numbers come from the criteria.** If a bridge breaks in fixture F1 or F2 (Strong is the thin one, 14% to spare), stop and report it: don't change a number or drop a bridge.
4. **The "before much snow had landed" line** counts from the first call of any disaster since the bridge was whole, so there's no such line after an earthquake (the user, 2026-12-29).
5. **`tests/fixtures/determinism/hashes-snow.json`:** record it once, with the date and commit, and never regenerate it.
6. **A trial build** is at `git show origin/claude/modest-babbage-mbzc29:docs/design/sandbox-disasters/snowstorm/src/criteria/s10-criteria-trial.patch`. You may read it. Don't just apply it: it was throwaway code, it includes PR B's screen, and its numbers are out of date.
7. **Tests and criteria:** don't change them. If one looks wrong, stop and report with the output.
8. **Size:** at most 6,500 bytes over the merge base for PR A and PR B together. Run `tests/acceptance/s10/compare-size.sh` and report both byte counts and the growth. If it's over, or only the overall limit fails, report the figure: don't cut agreed features or squeeze other code.

## Checks before you report
- `npm run lint`, `npm run typecheck`, `npm run test:coverage` (lines at least 80%), `npm run trace`.
- `npm run test:determinism` (Chromium and WebKit).
- `CI=true npm run -s test:acceptance -- --only S10`, then `--only M5,M7,M9,S3,S5,S9`.

If a command won't run in your setup, say so plainly and the coordinator will run it. Don't report a result you didn't see.

## Report
Don't edit `docs/sandbox/STATUS.md`: the coordinator keeps it. In your final summary give the starting and final pushed SHA, both sizes, each check with passed, failed and skipped, the shared files, and anything to look at.

Plain English, US spelling, "you" for the player. Never describe the solutions of levels 9 and 10: the repository is public.
