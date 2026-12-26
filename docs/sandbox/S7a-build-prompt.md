# S7a build prompt (Codex)

Paste into a fresh Codex session, separate from the S8 build.

You're building **S7a, Save a copy**: keep a bridge you made from the starter, and be asked before you leave an edited one. The game is a 2D bridge-building browser game, in repository `andmr-test-acct/Bridge-game`.

Claude, the sandbox coordinator, reviews your work, opens the PR and merges with the user's yes.

**Branch:** `git fetch origin main`, create `codex/s7a-build` from the latest `origin/main` (at least `ebe7913`), and push only to `codex/s7a-build`. No PR, and don't push to any other branch.

## Read first
- `CLAUDE.md` and `AGENTS.md` (the sandbox sections).
- `docs/acceptance/S7a-save-a-copy.md`: approved, with its dated notes. Read "Conventions" closely: the tests rely on them. The milestone's ID is **S7**.
- The failing tests, already on main: `tests/acceptance/s07/`, `tests/support/hook-s07.ts`, and `tests/s7a-updates/README.md` with `earlier-tests.patch`.
- `src/sandbox/save-copy.ts` is a stub with wrong answers on purpose. Replace it.

## How to build
1. **Apply the earlier-tests patch first, in its own commit** (`git apply --3way tests/s7a-updates/earlier-tests.patch`), and delete that folder. The dated notes on the earlier criteria are already on main.
2. **Build to the criteria.** Your files are `src/sandbox/`, `src/ui/sandbox/`, `src/learning/destroy-words.ts`, the `edited` field in `src/testing/test-hook.ts`, and your own unit and integration tests.
3. **`src/game.ts`: the user has asked you to build S7a, so for this slice you may make exactly the two changes in the Conventions:** `game.adoptSave(saveId, name)`, and `game.back()` asking the open Destroy it room first. `game.navigate()` stays unguarded. The main lane reviews both before merge.
4. **Anything else** (`src/app.ts`, the toolbar, `styles.css`, the renderer, physics, levels): stop and write in the report why you need it. The main lane must agree first.
5. **Size:** at most **2,500 bytes** over the merge base (AC-S7-07; `sh tests/acceptance/s07/compare-size.sh`), within the overall limit. If it measures over, stop and report the figure; don't cut agreed features and don't squeeze other code.
6. **Campaign isolation:** no writes outside `bridge-game.sandbox.` (AC-S1-21). Campaign saves, levels and physics stay unchanged.
7. **Approved tests:** if one looks wrong, stop and report it. Don't change it: only the user can approve a change.
8. **Other work is running:** S8 (the monster truck), on `codex/s8-build`. It changes `src/app.ts`'s framing, the vehicle files and the compare view. Whichever merges second merges `main` in (no rebase), re-runs the checks and measures its size again. Expect small conflicts in `tests/milestones.json` and `docs/sandbox/STATUS.md`.
9. **When done:** set S7 to "in-progress" in `tests/milestones.json`, with AC-S7-01 to 07 on its built list. AC-S7-08 is the user's play-test. S7 stays in CI acceptance group h.

## Checks before you report
- S7:
  - `npm run acceptance:logic -- tests/acceptance/s07/`;
  - `npx playwright test tests/acceptance/s07/ --project acceptance`.
- The re-tests, in CI mode: `CI=true npm run -s test:acceptance -- --only S1,S2`, then S4, S5 and S6 each on its own, then `--only M21,M22`. Add `--only M2` if you touch input or the camera.
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage` (lines at least 80%), `npm run trace`, and `npm run lessons` if it exists.
- The size script.

Browser tests use the fake clock (`tests/support/clock.ts`). Never wait in real time.

## Report
Update `docs/sandbox/STATUS.md` with the following, then give the user the final pushed SHA:
- the starting main SHA and the final SHA;
- the commits;
- the size;
- a table of each command, with run, passed, failed and skipped;
- the two `src/game.ts` changes, and any other shared file you think you need, with why;
- anything you'd like the coordinator to check.

Plain English, British spelling, "you" for the player. Never describe the solutions of levels 9 and 10: the repository is public.
