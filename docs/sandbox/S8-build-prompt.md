# S8 build prompt (Codex)

Paste into a fresh Codex session **after andmr-test-acct/Bridge-game#147 has merged**.

You're building **S8, the monster truck**: one more vehicle, in the sandbox only. The game is a 2D bridge-building browser game, in repository `andmr-test-acct/Bridge-game`.

Claude, the sandbox coordinator, reviews your work, opens the PR and merges with the user's yes.

**Branch:** `git fetch origin main`, create `codex/s8-build` from the latest `origin/main` (it must include #147: `tests/acceptance/s08/` exists), and push only to `codex/s8-build`. No PR, and don't push to any other branch.

## Read first
- `CLAUDE.md` and `AGENTS.md` (the sandbox sections).
- `docs/acceptance/S8-monster-truck.md`: approved, with its dated notes. Read "Conventions" closely: the tests rely on them.
- The look: `git fetch origin codex/monster-truck-concepts`, then `git show 03c87ec:docs/design/monster-truck.md` and its picture, `docs/design/mockups/monster-truck-concepts.png` at the same commit. The user chose the Crusher–Rampage hybrid.
- The failing tests, already on main: `tests/acceptance/s08/`, and `tests/s8-updates/README.md` with `earlier-tests.patch`.

## How to build
1. **Apply the earlier-tests patch first, in its own commit,** as `tests/s8-updates/README.md` says, and delete that folder. In the same commit, add the dated notes to every earlier criterion listed in the S8 file's "Approved criteria this touches", with the wording given there. The user has agreed them.
2. **Build to the criteria.** The user has asked you to build S8, so for this slice only you may change these files, which `AGENTS.md` normally keeps for Claude:
   - `src/core/vehicles.ts`: the new entry and choice. No existing vehicle changes.
   - `src/render/vehicle-looks.ts` and `src/render/vehicle-draw.ts`: the look, the `bolt` pattern and the drawing.
   - `styles.css`: only the vehicle picker's fixed width, **172 px on touch and 190 px on a laptop**.
   - `tests/unit/core/vehicles.test.ts`, and your own unit and integration tests.
3. **Anything else** (`src/game.ts`, `src/app.ts`, `src/physics/`, the toolbar, the test hook, levels): stop and write in the report why you need it. The main lane must agree first.
4. **The screenshot comes early** (AC-S8-05). Once the drawing first works, take the truck at the smallest scale it can be drawn (a saved remix of the widest level, 1024 × 768, about 18 px a metre), in front of the hills and grass, at `deviceScaleFactor: 2`, compressed. Save it as `docs/sandbox/s8-smallest-scale.png`, push, tell the user it's there, then carry on.
5. **Size:** at most **1,500 bytes** over the merge base (AC-S8-06; `sh tests/acceptance/s08/compare-size.sh`), within the overall limit. If it measures over, stop and report the figure; don't cut agreed features and don't squeeze other code.
6. **Campaign isolation:** no level lists the truck, and every level hash and determinism fingerprint stays the same.
7. **Approved tests:** if one looks wrong, stop and report it. Don't change it: only the user can approve a change.
8. **Other work is running:** S7a (Save a copy). Its tests, and later its build, may merge first. Expect small conflicts in `tests/milestones.json`, `.github/workflows/ci.yml` and `docs/sandbox/STATUS.md`. If `main` moves, merge it in (no rebase), re-run the checks and measure the size again.
9. **When done:** set S8 to "in-progress" in `tests/milestones.json`, with AC-S8-01 to 06 on its built list. AC-S8-07 is the user's play-test. S8 stays in CI acceptance group i.

## Checks before you report
- S8:
  - `npm run acceptance:logic -- tests/acceptance/s08/`;
  - `npx playwright test tests/acceptance/s08/ --project acceptance`.
- The toolbar, because the picker is wider: `CI=true npm run -s test:acceptance -- --ids` with AC-M23-77 to AC-M23-91, listed one by one.
- The re-tests, in CI mode: `CI=true npm run -s test:acceptance -- --only M5,M14,M18`, then `--only S1,S2`, then S4 and S6 each on its own. Add `--only M2` if you touch input or the camera.
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage` (lines at least 80%), `npm run trace`, and `npm run lessons` if it exists.
- The size script.

Browser tests use the fake clock (`tests/support/clock.ts`). Never wait in real time.

## Report
Update `docs/sandbox/STATUS.md` with the following, then give the user the final pushed SHA:
- the starting main SHA and the final SHA;
- the commits;
- the size;
- a table of each command, with run, passed, failed and skipped;
- the screenshot's path;
- anything you'd like the coordinator to check.

Plain English, British spelling, "you" for the player, "stretched" not "pulled". Never describe the solutions of levels 9 and 10: the repository is public.
