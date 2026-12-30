# S17 PR B build brief (Codex): the tornado on screen

For a fresh Codex session. The user approved the criteria (2026-12-30) and asked Codex to build this part.

You're building **S17 PR B: the chooser and buttons, the drawn tornado, the vehicle's flight, the cards and access** (AC-S17-07 to 12), in `andmr-test-acct/Bridge-game`. Claude, the sandbox coordinator, reviews your work, opens the PR and merges with the user's yes. **Every merge to `main` publishes the game to the user's friends.**

The first part, PR A (the engine, AC-S17-01 to 06), is finished and in pull request #185, **not merged yet**.

## Push early (the user's instruction)
1. **As soon as you have a working version,** commit, push, and tell the user the **GitHub link and the full SHA** straight away. "Working" means: you can call a tornado in the game, the S17 tests pass, and `npm run lint` and `npm run typecheck` pass.
2. **Don't wait there.** Carry on with the full regression suite in the same session.
3. When it finishes, report the results. If you had to fix anything, push again and give the **new** link and SHA.

## Branch
`git fetch origin main claude/bridge-s17-build claude/modest-babbage-mbzc29`, then create `codex/sb-s17b-build` from `origin/claude/bridge-s17-build` (it has PR A and M29). Record that SHA as your start. Push only to `codex/sb-s17b-build`. No PR. **Don't reuse `codex/sb-s17-build`:** it's out of date.

## Read first
- `CLAUDE.md` and `AGENTS.md`.
- `docs/acceptance/S17-tornado.md`: the top, "Conventions", "Fixtures", AC-S17-07 to 13 and "Changes to approved criteria and tests".
- `tests/acceptance/s17/` (the notes at the top of each file) and `tests/s17-updates/README.md`.
- The approved trial, to read only: `git show origin/claude/weather-research:docs/ideas/weather-trial/trial-7.patch`. It was throwaway code: don't apply it.

## How to build
1. **Expected files:** a new drawing file in `src/render/`, `src/render/design-renderer.ts`, `src/render/vehicle-looks.ts`, `src/ui/toolbar.ts` (Edit's button), the Destroy it files in `src/ui/sandbox/`, the words, styles and `src/testing/test-hook.ts`. This brief allows these shared files. List every one you change and why.
2. **Keep it narrow.** `src/game.ts` doesn't change. No physics changes: if something needs one, stop and report it. A run with no tornado looks and behaves as before, and no determinism file changes.
3. **Older tests:** apply `git apply --3way tests/s17-updates/sliceB.patch` in the commit that adds Tornado to the chooser. The user agreed those changes.
4. **Tests and criteria:** don't change any others. These tests were written before anything was built, so some may be wrong. If one looks wrong, stop and report it with the output and your proposed change.
5. **Size:** PR A and PR B together add at most **7,000 bytes**. PR A used 3,748, so **3,252 are left**. Run `sh tests/acceptance/s17/compare-size.sh` (your base is PR A's branch until it merges, so report both byte counts and the difference from your starting SHA). If you're over, **don't cut anything yet and don't squeeze other code**: push the complete version, report the figure, and the user decides. (AC-S17-12's order, if asked to cut: the dust, then the leaves.)
6. **When done:** in `tests/milestones.json`, keep S17 `in-progress` and add AC-S17-07 to 12 to its `built` list. Add them before you run the acceptance tests, or they're skipped. AC-S17-13 is the user's play-test.

## Checks
**Before your first push:** `npx vitest run tests/acceptance/s17`, `npm run -s test:acceptance -- --only S17`, `npm run lint`, `npm run typecheck`, `npm run trace`.

**The full regression, after that push:** `npm run test:coverage` (lines at least 80%), `npm run test:determinism` (Chromium and WebKit), `CI=true npm run -s test:acceptance`, `npm run test:e2e`, and the size script.

If a command won't run in your setup, say so plainly and the coordinator will run it. Don't report a result you didn't see.

## Report
Don't edit `docs/sandbox/STATUS.md`: the coordinator keeps it. In your final summary give the starting and final pushed SHA, the link, the sizes, each check with passed, failed and skipped, the shared files, and anything to look at.

Plain English, US spelling, "you" for the player. Never describe the solutions of levels 9 and 10: the repository is public.
