# S15 build prompt (Codex): ready-made bridges to destroy

Paste into a **fresh** Codex session, **once the user has approved the tests**.

You're building **S15: ready-made bridges to destroy**, in repository `andmr-test-acct/Bridge-game`. Claude, the sandbox coordinator, reviews your work, opens the PR and merges with the user's yes. **Every merge to `main` publishes the game to the user's friends.**

**Branch:** `git fetch origin main codex/sb-s15-tests`, create `codex/sb-s15-build` from `98d1f975479579d7cbcea5f2992518a59b794d96` (the approved tests), then merge `origin/main` if it has moved. Record the starting SHA. Push only to that branch. No PR. (The user agreed that the tests merge together with the build, not before it.)

## Read first
- `CLAUDE.md` and `AGENTS.md` (the sandbox sections).
- `docs/acceptance/S15-ready-bridges.md` in full, with every dated note it added to older criteria.
- `tests/acceptance/s15/` (the notes at the top of each file) and `tests/s15-updates/README.md`.
- `git show origin/claude/modest-babbage-mbzc29:docs/sandbox/reviews/s15-tests-review-1.md`: **its import trap will bite you.**

## How to build
1. **Your files:** `src/sandbox/`, `src/ui/sandbox/`, `src/learning/destroy-words.ts`, and `src/game.ts` only so `Place` gains `ready` and a ready-made bridge opens by ID. `src/game.ts` doesn't grow otherwise (`CLAUDE.md`). List every shared file you change and why.
2. **Apply the older tests' changes:** `git apply tests/s15-updates/earlier-tests.patch`, and commit them with your change.
3. **The starter behaves as before,** including its leave question's wording. A new bridge's question names it: "You changed Two towers and haven't saved it."
4. **One bridge's changes never appear on another** (AC-S15-07).
5. **No physics, level file, save-format or campaign progress changes.** Don't rely on the level checker (`validateLevel`) at run time: shipped builds are due to stop running it.
6. **Tests and criteria:** don't change them beyond that patch. If one looks wrong, stop and report with the output.
7. **Size (AC-S15-08).** At most 2,900 bytes over the merge base, and 580,000 overall. Measure with `tests/acceptance/s15/compare-size.sh`. If you're over, report the figure: don't cut agreed features or squeeze other code. The user decides.
8. **When done:** in `tests/milestones.json`, add AC-S15-01 to 07 to an S15 `built` list (and AC-S15-08 only if the size script passes). S15 stays `in-progress`.

## Checks before you report
- `npm run lint`, `npm run typecheck`, `npm run test:coverage` (lines at least 80%), `npm run trace`.
- If you have a browser, in CI mode, a few at a time: `CI=true npm run -s test:acceptance -- --only S15`, then `--only S4,S6`, then `--only S2,S7,S12`, then `--only S14`, then `--only S8,S9,S11,S13`.

If a command won't run in your setup, say so plainly and the coordinator will run it. Don't report a result you didn't see.

## Report
Update `docs/sandbox/STATUS.md` (starting and final SHA, size, each check with passed, failed and skipped, shared files, anything to look at), merge the latest `origin/main` before your last push, and give the user the final pushed SHA.

Plain English, US spelling, "you" for the player. Never describe the solutions of levels 9 and 10: the repository is public.
