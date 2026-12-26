# S6 build prompt (Codex)

You're building **S6, the landing**: the Sandbox screen, with two doors, your bridges as rows with pictures, the starter last, and Carry on. The game is a 2D bridge-building browser game, in repository `andmr-test-acct/Bridge-game`.

Claude, the sandbox coordinator, reviews your work, opens the PR and merges with the user's yes.

**Branch:** start from the latest `origin/main` (at least `42b57b5`), and push only to `codex/s6-build`. No PR, and don't push to any other branch.

## Read first
- `CLAUDE.md`.
- `docs/acceptance/S6-landing.md`: approved, with its dated notes. Read "Conventions" closely: the tests rely on them.
- The failing tests, already on main:
  - `tests/acceptance/s06/`;
  - `tests/s6-updates/README.md` and `earlier-tests.patch`.
- Today's screen: `src/ui/sandbox/remixes.ts` (`mountRemixes`). Also `src/sandbox/` and S4's door entry (`src/ui/sandbox/destroy*.ts`).

## How to build
1. **Apply the earlier-tests patch first, in its own commit:** run `git apply tests/s6-updates/earlier-tests.patch`, then delete the `tests/s6-updates/` folder. It revises S1's and S2's tests as the user approved.
2. **Build to the criteria.** The landing stays in `src/ui/sandbox/remixes.ts`, and the new DOM-free logic goes in `src/sandbox/carry-on.ts`. Carry on is remembered in one key, `bridge-game.sandbox.last`. The level pictures (`pictureLog`, `getLevelPictures()` and the level cards) must stay exactly as they are; row pictures get their own log (`getSandboxPictures()`).
3. **Shared files:**
   - Before changing `src/game.ts`, `src/app.ts`, `src/ui/level-pictures.ts`, `src/ui/toolbar.ts`, `src/render/design-renderer.ts` or `styles.css`, stop and write in the report why you need to. The main lane must agree first.
   - Adding `getSandboxPictures()` to `src/testing/test-hook.ts` is expected. Keep it small.
4. **Size:** at most **3,000 bytes** over the merge base (AC-S6-07; `sh tests/acceptance/s06/compare-size.sh`). The user's rule is no squeezing work now. If it measures over, stop and report the figure; don't cut agreed features.
5. **Campaign isolation:** no writes outside `bridge-game.sandbox.` (AC-S1-21). Campaign saves, levels and physics stay unchanged.
6. **Approved tests:** if one looks wrong, stop and report it. Don't change it: only the user can approve a change.
7. **Another build is running:** S5 PR B, on `claude/s5-build-a`. It touches S4's Destroy it screen, the toolbar, the renderer and `test-hook.ts`, but not `remixes.ts`. Whichever merges second merges `main` in and re-checks, so expect a small conflict in `test-hook.ts` or `tests/milestones.json`.
8. **When done:** set S6 to "in-progress" in `tests/milestones.json`, with AC-S6-01 to 07 on its built list. AC-S6-08 is the user's play-test. S6 stays in CI acceptance group g with S4.

## Checks before you report
- S6:
  - `npm run acceptance:logic -- tests/acceptance/s06/`;
  - `npx playwright test tests/acceptance/s06/ --project acceptance`.
- The re-tests, in CI mode: `CI=true npm run -s test:acceptance -- --only S1,S2`, then S4 on its own, then `--only M20,M21,M22`. Run S3 and S4 separately because of a known `.test-cache` issue.
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run trace`, and `npm run lessons` if it exists.
- The size script.

Browser tests use the fake clock (`tests/support/clock.ts`). Never wait in real time.

## Report
Update `docs/sandbox/STATUS.md` with the following, then give the user the final pushed SHA:
- the starting main SHA and the final SHA;
- the commits;
- the size;
- a table of each command, with run, passed, failed and skipped;
- any shared file touched, and why;
- anything you'd like the coordinator to check.

Plain English, British spelling, "you" for the player. Never describe the solutions of levels 9 and 10: the repository is public.
