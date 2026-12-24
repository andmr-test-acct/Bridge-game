# Prompt for the M20a build chat (the toolbar, the budget and the grid)

Used on 2026-12-23, once M20c2 was merged (PR #98).

---

You are a build chat. Task: build M20a, the toolbar, the budget and the grid (AC-M20-17 to 26), in one slice, and nothing else. AC-M20-27 is the user's play-test. M20b (the Test bar, the win panel, the hint panel) comes later.

**0. Branch.** Start `claude/bridge-m20a-build` from `origin/claude/modest-pasteur-46ep1k`: it's the latest `main` plus M20a's criteria, tests, patch and planning notes. They aren't on `main` yet, and reach it with your build. Check first that `git diff origin/main -- src` is empty and that `git apply --check tests/m20-updates/m20a.patch` passes. If either isn't so, stop and tell the user.

**Read, narrowly:** `docs/BUILD-SESSION.md`; `docs/acceptance/M20a-toolbar.md` (all of it: it's your specification); the M20a part of `tests/m20-updates/README.md`; the headers of the new tests; `src/ui/hud.ts`, `toolbar.ts`, `layout.ts`, `input.ts` and `chrome.ts` (the icons: `ICONS` and `CONTROL_ICONS`).

**The look:** `docs/design/mockups/m20a-toolbar-laptop.jpg` and `m20a-toolbar-ipad.jpg`. Where they and the criteria differ, the criteria win. No source came with them: you write this one.

**Build, saving as you go:**
1. **Places and look** (AC-M20-17, 18): the two rows, the button styles, three new icons.
2. **Fit and the title** (AC-M20-19, 20): nothing moves, and long names fit on the iPad.
3. **The budget** (AC-M20-21): `hudModel`'s `left`, `over` and `used`, and the bar.
4. **The grid menu and its message** (AC-M20-22 to 24): `Builder.setGrid`, `Game.gridNote`.
5. **The guide and the words** (AC-M20-25).

**Known traps:**
- The level selection's Bridge book button takes its drawn box from the shared `#ui button` rule (`.level-bridge-book::before` in `styles.css`). If you change that rule (height, padding or corners), check the box is still as tall as its heading (AC-M20-09), and that the other screens' buttons haven't changed.
- Only Enter opens the grid menu and chooses a size, not Space: Space pans (AC-M2-07; AC-M20-23).
- A click on the scene with the menu open only closes it: no stray piece.
- What the message has shown is remembered outside `bridge-game.progress`. The save format doesn't change.
- Every `data-testid` stays. Amber and green mean stress only.

**More traps, from the M20a planning chat's trial version** (added after the build started; sent to it as a message):
- `layout.ts` caps the top bar at 96 px from 1200 px wide, which cuts the second row on a large iPad (1366 x 1024, touch). It must allow 104 there, and more under 1000 px, where the rows wrap.
- Levels and Menu have different widths. Without a fixed width, row 1 shifts by about 1 px in the sandbox. The same goes for "Speed: Slow-mo" and "0.25 m".
- `.top-bar` hides what overflows it. So the grid menu must be mounted outside it, and rows need at least 5 px above and below, or the guide's outline is cut off.
- Stop the press on the scene that closes the menu at `pointerdown`, in the capture phase, before the canvas sees it. Escape likewise.
- On the iPad, 3 px clear under the budget bar fits only with the bar 7 px high and the budget at the bottom of its row.
- The title and the budget may sit inside `.toolbar`: the tests measure buttons and pickers only.

**Tests:** apply the patch in the same change (`git apply --3way tests/m20-updates/m20a.patch`). Add AC-M20-17 to 26 to M20's `built` list in `tests/milestones.json` as their tests pass. M20 is already in a CI group. Take `tests/fixtures/m19/toolbar-boxes.json` again on the finished toolbar (the command is in `slice2-toolbar.ts`), and look at the change before you commit it.

**Size:** at most 6,000 bytes over `main` and at most **398,000 bytes** (AC-M20-26). `main` with M20c2 measured 390,166; measure it again and put it in `size-m20a.spec.ts` (`FOR THE BUILD`). So the first limit decides: about 396,166. A trial version added 5,597, so only about 400 bytes are spare. If it won't fit, stop and tell the user; don't raise a target. Mark the earlier slices' size targets as 398,000 in their criteria.

**Check, locally:**
- `npm test`, `npm run typecheck`, `npm run lint`, `npm run trace`, and `npm run test:coverage` (CI fails under 80% of lines; add unit tests for new code).
- `npm run test:acceptance -- --ids` with AC-M20-17 to 26.
- `npm run test:acceptance -- --only M2,M3,M5,M6,M8,M12,M13,M14,M18,M19,M20` and `npm run test:e2e`, through `npm run test:frozen` as tracked background tasks. The toolbar is on every level, so this list is long on purpose.
- No physics changes, so no determinism or calibration runs.
- Look at it yourself at 1366 x 768, 1280 x 720, 1024 x 768 (touch and mouse) and 1180 x 820, on First crossing, the Stone arch, Covered wooden truss and the sandbox, within and over budget.
- A known flaky test on `main`: AC-M8-04, `tests/acceptance/m08/confirm.spec.ts:99` (about 3 in 60). If only that fails, re-run it once and say so. Don't change, skip or fix it here.

If a test or criterion looks wrong, stop and say so: don't change an approved one.

**Finish:** update `docs/BUILD-SESSION.md` (move the finished M20c2 section to `docs/history/`), M20's row in `docs/acceptance/README.md` and the status line of the criteria. Push. Stop for the user's play-test: give them the "Manual sign-off" list, the single-file game with a "Test save" menu as M20c2's had, and what to look for. Items 8 to 10 need a real iPad.

**Rules:** no changes to physics, scoring, unlocking or the save format. Never show or describe solutions to main levels 9 and 10; the repository is public. Push only to your own branch, and never merge. Open a pull request only when the user asks: push first, let that run start, then mark it ready, and check the full jobs are running and not skipped. Plain English, British spelling, short sentences.
