# S12 build prompt (Codex): save your free build

Paste into a **fresh** Codex session, **once andmr-test-acct/Bridge-game#161 (the tests) is merged**.

You're building **S12: save your free build, and use it in Destroy it**. The game is a 2D bridge-building browser game, in repository `andmr-test-acct/Bridge-game`. Claude, the sandbox coordinator, reviews your work, opens the PR and merges with the user's yes. The main lane reviews any shared file you change. **Every merge to `main` publishes the game to the user's friends.**

**Branch:** `git fetch origin main`, create `codex/sb-s12-build` from the latest `origin/main` (it must have `tests/acceptance/s12/`), record the starting SHA, and push only to that branch. No PR.

## Read first
- `CLAUDE.md` and `AGENTS.md` (the sandbox sections).
- `docs/acceptance/S12-save-free-build.md`, with every dated note.
- The failing tests in `tests/acceptance/s12/` and the notes at the top of each file.
- `docs/sandbox/reviews/s12-tests-review-1.md` on `origin/claude/modest-babbage-mbzc29` (`git show origin/claude/modest-babbage-mbzc29:docs/sandbox/reviews/s12-tests-review-1.md`).

## How to build
1. **Your files.** The user has asked you to build this slice, so you may change what it needs: `src/sandbox/`, `src/ui/sandbox/` (move the Save a copy form so both places share it), and these shared files only where needed: the toolbar, styles, app, game, `src/ui/hud.ts`. List every shared file you change and why.
2. **The button leaves the page** outside the free build editor. Hidden isn't enough: `AC-M23-15` lists every button in the toolbar.
3. **The cost and the button** sit side by side in the budget's old space: `.hud` holds the cost only, the button is beside it with its centre level with the other row 1 controls, and nothing to their left or right moves at any of the five sizes.
4. **The starter's form in Destroy it behaves as before** (AC-S7-03 to 06): no new warning, and "Try again" after a failed list write.
5. **Apply the held changes:** `git apply --3way tests/s12-updates/earlier-tests.patch`, and commit them with your change.
6. **No physics, level, save-format or campaign progress changes.**
7. **Tests and criteria:** don't change them beyond that patch. If one looks wrong, stop and report.
8. **Size (AC-S12-08).** At most 3,000 bytes over the merge base and 550,000 overall. Measure with `tests/acceptance/s12/compare-size.sh`. If you're over, report the figure: don't cut agreed features or squeeze other code. The user decides.
9. **When done:** add AC-S12-01 to 07 to an S12 `built` list in `tests/milestones.json` (and AC-S12-08 only if the size script passes), and set S12 to `in-progress`.

## Checks before you report
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage` (lines at least 80%), `npm run trace`.
- If you have a browser, in CI mode, a few at a time: `CI=true npm run -s test:acceptance -- --only S12`, then `--only S1,S4,S6,S7`, then `--only S8`, then `--only M20,M23`, then `--only M13`.

If a command won't run in your setup, say so plainly and the coordinator will run it. Don't report a result you didn't see.

## Report
Update `docs/sandbox/STATUS.md` (starting and final SHA, size, each check with passed, failed and skipped, shared files, anything to look at), merge the latest `origin/main` before your last push, and give the user the final pushed SHA.

Plain English, British spelling, "you" for the player. Never describe the solutions of levels 9 and 10: the repository is public.
