# S9 PR B build prompt (Codex)

Paste into a Codex session, **once #156 (the tests) is merged**.

You're building **S9 PR B: rock fall's screen and drawing** in Destroy it. The engine (PR A) is on `main`. The game is a 2D bridge-building browser game, in repository `andmr-test-acct/Bridge-game`.

Claude, the sandbox coordinator, reviews your work, opens the PR and merges with the user's yes. The main lane reviews any shared file you change.

**Branch:** `git fetch origin main`, create `codex/s9b-build` from the latest `origin/main` (it must have `tests/acceptance/s09/room.spec.ts`), and push only to `codex/s9b-build`. No PR.

## Read first
- `CLAUDE.md` and `AGENTS.md` (the sandbox sections).
- `docs/acceptance/S9-rock-fall.md`: "Conventions", AC-S9-07 to 14, with every dated note (brown rocks; Edit's "Drop it!").
- `docs/acceptance/S11-destroy-buttons.md`: rock fall uses S11's buttons. Where S9 still says "New spot" or "Put it back", S11 wins.
- The failing tests in `tests/acceptance/s09/` (run, draw, room, drawn, cards, access) and the contract: `tests/support/hook-s09.ts` and the file headers.
- `docs/design/sandbox-disasters/rockfall/`: the approved look, except that the rocks are now brown (`#5e4222`).

## How to build
1. **Your files.** The user has asked you to build this slice, so you may change what it needs: `src/ui/sandbox/`, `src/learning/destroy-words.ts`, a new `src/render/rocks.ts`, `src/testing/test-hook.ts`, and these shared files only where needed: `src/render/design-renderer.ts`, the toolbar (Edit's "Drop it!"), app, screens, game, input, styles. List every shared file you change and why.
2. **No physics changes.** Nothing under `src/physics/`, no determinism file regenerated.
3. **Apply the held revision:** `git apply --3way tests/s9-updates/s5.patch`, and commit it with your change.
4. **The chooser** is too narrow for three entries ("Earthquake" doesn't fit 340px): widen it.
5. `rocks` in the test hook is `null` from 5.5 s after a press; a ring still showing then comes from `spot.shown`, as the monster's does.
6. **Tests and criteria:** don't change them. If one looks wrong, stop and report.
7. **Size (AC-S9-13).** PR A and PR B together add at most 6,500 bytes; PR A added about 2,970. Measure with `tests/acceptance/s09/compare-size.sh` (read its header). If you're over, report the figure: don't cut agreed features or squeeze other code. The user decides. The overall limit is 550,000.
8. **When done:** add AC-S9-07 to 12 to S9's built list in `tests/milestones.json` (and AC-S9-13 only if the size script passes).

## Checks before you report
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage` (lines at least 80%), `npm run trace`.
- In CI mode, a few at a time: `CI=true npm run -s test:acceptance -- --only S9`, then `--only S4,S5,S11`, then `--only S1,S2,S8`, then `--only M7,M14,M19`, then `--only M20,M23`. If you change input or the camera, `--only M2` too.

If a command won't run in your setup, say so plainly and the coordinator will run it.

## Pictures for the user
At most 12 compressed JPGs from the built game, in `docs/design/sandbox-disasters/rockfall/build/`: Strong and Severe rocks falling and resting; the meteor coming, striking (the meteor itself must be seen) and its card; an aim in the middle and near each bank; a long bridge; the chooser and the buttons at 1024 × 768.

## Report
Update `docs/sandbox/STATUS.md` (starting and final SHA, size, each check with passed, failed and skipped, shared files, anything to look at), merge the latest `origin/main` before your last push, and give the user the final pushed SHA.

Plain English, British spelling, "you" for the player. Never describe the solutions of levels 9 and 10: the repository is public.
