# Build sessions: how the work is split

## M22 (sandbox integration): built on `claude/bridge-m22-build`, from M21's branch (2026-12-24)
- **What:** `Game` has the `sandbox-save` place, `inSandbox`, `destinationOf` (one typed destination for saving), `sandboxStore`, `sandboxMessage` and `campaignView`; `sandbox/campaign-view.ts` (type) and `storage/campaign-view.ts`; `open()` returns the name; `designFits` moved from `game.ts` to `core/level.ts`; lint and 90% coverage for `src/sandbox/`; hook `openSandboxSave`.
- **Size:** 412,292 bytes: +12,382 on M21's 399,910 (limit +13,500, 414,000 in all). **Measure `main` again when M21 merges** (`MAIN_BEFORE_M22` in `tests/acceptance/m22/size-m22.spec.ts`).
- **Checks (2026-12-24):** M22 logic and browser pass; M2, M5 to M9, M12 to M14, S1 pass; M18 to M21 pass (size specs re-run after the limit changes); 816 unit and integration (coverage 81.2%, `src/sandbox/` 98%); e2e 20; typecheck, lint, trace. **Not run:** M3, M4, M10, M11, M15, M16, a real iPad, Safari.
- **Size tests (the user agreed 2026-12-24):** the overall limit is 470,000 bytes, in `tests/support/size.ts`. Once a slice has merged, its size test checks only that (`docs/TESTING.md` §6), so a new slice no longer raises the older numbers. Applied to M18 to M21; M22 keeps its own until the next slice.
- **AC-M5-20 (the user agreed 2026-12-24):** its test pressed the Test bar's "Back to build", which hides when the result panel opens; it now presses the panel's own.
- **Fixed by M21 and merged in (ab296ef):** its integration test imported the packs, which AC-M18-01's guard forbids.
- **Judgement calls:** going back to the save already open keeps a failed write's message; `askTour` does nothing in the sandbox (the guide's flag is the campaign's); a long one-word name may break inside the word.
- **Left:** the design-review chat checks it, then opens and merges the PR. No play-test: nothing in the game opens a save.
- **Test cost note:** local test minutes about 30; lost: about 1 (a wrong argument to the frozen run); CI wall time: no PR yet; slowest new tests: under 1 s; lesson: run M18's guard after adding an integration test.

## M21 (save resilience): built on `claude/bridge-m21-build` with M20b merged in, no PR yet (2026-12-24)
- **What:** `Progress` (readable design, best and record checks; a newer save is left alone; copy before dropping; failed writes retried), `isReadableDesign`/`isDesign` in `core/design.ts`, `game.ts` (opening writes nothing; a saved bridge that doesn't fit opens empty), `ui/storage-notice.ts`; `layout-dom.ts` places the notice under the toolbar and moves what's at the top of the scene below it.
- **Size:** 399,910 bytes with `main` 5da7f8d (M20b, 397,416) merged in: +2,494. **90 bytes are left under 400,000.** The limits the user agreed (AC-M21-08, AC-M20-15, 26 and 36) are applied and dated.
- **Storage keys:** besides the progress, its `.corrupt` copy and the guide's and grid's own keys, the start-up check writes and removes `bridge-game.probe`. A later storage guard must allow it.
- **Status:** `in-progress` with all eight criteria on the `built` list; it becomes `done` when the user signs off.
- **Judgement calls:** a piece on a pier slot that isn't bought counts as not fitting (it can't be drawn); with Force Analysis open the notice sits under its bar.
- **Checks (2026-12-24, 554fef4, with M20b):** M21 156 logic and 29 browser; size specs (43 browser tests with M21's); 807 unit and integration (coverage 81.14%); e2e 20; typecheck, lint, trace; M6, M8, M11, M14, M19 and M20 all pass. **Not run:** M12 and M13 since the merge, a real iPad, Safari, a screen reader.
- **Test cost note:** local test minutes about 30; lost: about 10 (the start-up probe broke AC-M20-01, found late by the frozen run); CI wall time: no PR yet; slowest new tests: under 2 s; lesson: after a storage change, run M20's logic tests first (they check that reading writes nothing).
- **Left:** sign-off (lines to paste are in the build chat's report); iPad check owed.

## Start here (2026-12-23): M20b (the Test bar, the win panel and the hint panel) is signed off on the laptop; its PR is opened when the user asks
- **M20b** (AC-M20-28 to 36 and 38; AC-M20-37 is the user's): branch `claude/bridge-m20b-build`, from `claude/modest-pasteur-46ep1k`. No PR until the user asks (then a draft; push first, let that run start, then mark ready and check the full jobs run; the river descriptions also run Determinism and Calibration).
  - **New:** `src/scoring/best.ts` (`bestText`); `Game.bestLine` and `Game.nextLevelName`; `TestSession.toggleSlow()`. The Test bar is in `.top-bar`, and the title and Fit view move into it (`toolbar.ts`).
  - **Decisions made while building:** (1) A second press is dropped only when it follows a Test or Back to build press with nothing in between. (2) The clock takes Levels' measured width, because a font can make that button wider than its box. (3) The Test bar's buttons go only when a result panel is showing: without the game loop's screens (hook-loaded levels) there is none. (4) The win panel's left column is as wide as its text, at most 39.5%: with fixed columns an iPad loss pushed Level select off the screen.
  - **Size:** 397,416 bytes (+2,345 on `main`'s 395,071; limit 398,671, so **1,255 spare**).
  - **Checks (2026-12-23, code at HEAD):** after merging `main` (41e0df0): typecheck, lint, trace; 783 unit and integration tests (coverage 81.1% of lines; CI needs 80); end-to-end (20); acceptance for M2, M5, M6, M7, M12, M13, M14, M16, M18, M19 and M20 all pass. Before the merge, M13, M14 and M20 (381 browser tests) also passed with CI's `hintslight`. No physics change. **Not run:** a real iPad, Safari, a screen reader, M3, M4 and M8 to M11.
  - **Design-review check (2026-12-23):** passed (matches the mock-ups; the four decisions accepted).
  - **Fixed 2026-12-24 (the user agreed):** WF-03 was flaky because `runAt` (`tests/support/test-speed.ts`) looked for `sim-play` and `sim-pause` in two steps. It now looks once. Here: 2 of 60 failed before, 120 of 120 pass after (8 workers); the other 41 tests that import it pass.
  - **Test cost note:** local test minutes about 90; lost: about 40 (the first two full fit runs found what the slice's own tests hadn't: an M5 case with no result panel and an M14 iPad loss); CI wall time: no PR yet; slowest new tests: under 15 s. Lesson: run the earlier milestones once before tidying, not after.
  - **Signed off by the user on the laptop 2026-12-24** ("I did the play test and it looks good on laptop. will defer ipad test for later"). Items 9 to 11 of "Manual sign-off" in [M20b-test-and-results.md](acceptance/M20b-test-and-results.md) are owed, on a real iPad. M20 stays `in-progress` until the iPad checks are done.
- **M20a** is signed off on the laptop and merged (`docs/history/M20a-build.md`; iPad items 8 to 10 owed).
- **M18b2** is signed off and merged (PR #93). Build record in [M18-real-bridges.md](acceptance/M18-real-bridges.md).
- **Done:** **M20c2** (PR #98; `docs/history/M20c2-build.md`, iPad check owed). **M20c1** (PR #96; `docs/history/M20c1-build.md`, iPad check owed). **M19** and its replay fix (PRs #70, #75, #85, #88, and the guide fixes, #95; records in `docs/history/`), signed off 2026-12-23. Feedback from other players is kept outside M19, in another thread. M18a1, M18a2, M18b1 and M18b3 are built; M18 stays `in-progress`.
- **Next:**
  1. **M20b's PR**, when asked: the order is in `docs/PLANNING-SESSION.md`.
  2. **M18c** (AC-M18-28 to 32), new hint style from the start. Its tests are not yet written. It needs a new size target, settled when they're planned.
  3. Before **M18d1:** R2 (the long-span baseline) is dealt with (R1, the replay fix, is done). Then M18d1 (AC-M18-33 to 37, 45) and M18d2 (AC-M18-38 to 44).
  - Full checklist: "M18 resume checklist" in `docs/ideas/2026-12-review-direction.md`. No criterion ID changes.
- **Web page:** not published until GitHub Pages is switched on (Settings → Pages → Source: GitHub Actions).
- **Manual checks still owed (none blocks a build):** see "Manual checks still owed" below.

The project runs in two kinds of Claude Code session.

| Session | Does | Doesn't |
|---|---|---|
| **Requirements and tests** (the planning chat) | Writes and revises acceptance criteria (`docs/acceptance/`), REQUIREMENTS, TESTING, the backlog, and each milestone's failing acceptance tests (`tests/acceptance/mNN/`, `tests/support/hook-mNN.ts`, fixtures), usually with the `requirements-writer` and `test-writer` subagents | Change `src/` |
| **Build** (one chat per milestone, or one long-running build chat) | Builds the milestone in `src/`, with unit, integration and E2E tests, until its acceptance tests pass; prepares the manual checks; marks the milestone done and opens its PR when you sign off | Change approved criteria or acceptance tests on its own |

## Rules for a build session
1. **Start from the latest `main`.** Criteria and tests reach `main` through the planning chat's PRs. If the milestone's criteria or tests aren't on `main` yet, stop and say so.
2. **Read first:** `docs/TESTING.md` (process, gating, conventions), your slice's section of the milestone's criteria file in `docs/acceptance/` (and its Conventions; not the whole file when it's long), its tests in `tests/acceptance/mNN/` and its hook contract `tests/support/hook-mNN.ts`, and the code it builds on.
3. **Process** (TESTING.md §2):
   - Set the milestone to `in-progress` in `tests/milestones.json`.
   - Build test-first: unit tests, then integration, then the milestone's E2E workflow (TESTING.md §5).
   - Merge `tests/support/hook-mNN.ts` into the test hook (`src/testing/test-hook.ts`, and `tests/support/hook.ts` where it helps).
   - **Before starting a slice,** grep `tests/` for the `data-testid` values, hook methods, helpers and test IDs the slice will change, and list the files that read them: those are the earlier tests it may break.
   - **Before saying it's ready:** `npm run lint`, `npm run typecheck`, `npm run test:coverage` (CI fails under 80% of lines, which `npm test` doesn't show), `npm run trace`, the slice's criteria (`npm run test:acceptance -- --ids …`) and the earlier milestones it touches (`--only`), chosen by the scope check in TESTING.md §7. Not a full local `test:all`: CI's ready run is the full regression. Long runs go through `npm run test:frozen` as a tracked background task, never `nohup`; check `npm run test:status` before reporting on one (TESTING.md §7).
   - Summarise the results, with the five-line **test cost note** (TESTING.md §7, rule 7), and list the manual checks: what to look out for, concretely.
   - Give the user a single-file build to try: `npm run build:single`, then send `dist-single/bridge-game.html`.
   - Only when the user signs off: mark the milestone `done` (status line and manual checklist in its criteria file, the row in `docs/acceptance/README.md`, `tests/milestones.json`), then open a PR to `main` when asked.
   - **Earlier tests a slice changes** come as a patch from M19b2 on: `git apply --3way tests/mNN-updates/sliceN.patch`. If it stops at a clash, keep both changes by hand and tell the user. M19b1's are still whole-file copies: before swapping each one in, check the original hasn't changed since the copy was made.
   - **A criterion on the `built` list blocks CI** if it fails (AC-M2-12, 2026-12-22), so add an ID only when its tests pass.
4. **Criteria and acceptance tests are approved inputs.** If one looks wrong, contradictory or untestable while building, stop and tell the user, with a proposed change. Change it only with their agreement, and mark it in the criteria file as *Revised YYYY-MM-DD* with the reason. Bugs found in play-testing become new dated criteria (for example AC-M5-28 and 29) with tests first.
   - **Keep the docs in step with the code (lesson 7).** Whenever the build changes something a criterion states (a level's geometry, soil strength, span or budget, a target number, a message, an interface), update the criteria file **in the same commit**, with a dated note: "*Revised YYYY-MM-DD (build: reason; probe: <command> → <result>)*". Interfaces go in the criteria's **Conventions** block, not only in a test file's header. A change to a planning fixture or an approved number still needs the user's agreement first (rule 4). Before saying the build is ready, list every doc you changed in your summary, so the planning chat can sync them.
5. **Don't edit later milestones' criteria or tests** (they belong to the planning chat). Note conflicts for the user instead.
6. **Git:** commit messages end with the session's attribution lines; push to the session's own branch; open PRs only when the user asks. CI runs only on pull requests and pushes to `main` (not on pushes to work branches, and not for docs-only changes), so run the tests locally while working and check CI on the PR. Open the PR as a **draft** (`-F draft=true`): a draft runs only the quick job, and its heavy jobs show as skipped, which isn't green. When the tiered checks pass locally, mark it ready (`gh api -X POST repos/andmr-test-acct/Bridge-game/pulls/N/ccr/ready_for_review`); that runs the full CI once. To fix a failure, convert it back to a draft (`.../ccr/convert_to_draft`), push, then mark it ready again. A merge to `main` runs only the quick job.
7. **Model:** Sonnet at medium effort by default; switch to Opus (`/model`) for the physics, the simulation or a failure that resists two attempts, and back afterwards.
8. **Check a number before arguing with it:** `npm run probe -- <level-id>` (`--design`, `--wrong`, `--heavier`, `--margin`, `--json`) shows what the physics really does with a level and a design. Quote its output when you propose a change to a criterion.
9. **Keep this file short** (about 15 KB). It holds the current slice, the rules and what's owed. When a slice merges, move its section unchanged to `docs/history/<MNN>-build.md` and leave one line under "Done".

## Project facts a new session needs
- Repository: <https://github.com/andmr-test-acct/Bridge-game>. The default branch is `main`. Live build: GitHub Pages (`.github/workflows/deploy.yml`).
- Stack: TypeScript, Vite, Vitest (projects `unit`, `integration`, `acceptance`), Playwright (projects `acceptance`, `e2e`), ESLint. No UI framework: plain DOM over one canvas.
- Plan and requirements: `docs/REQUIREMENTS.md` (§16 has the milestones in build order and the backlog). Status of every milestone: `docs/acceptance/README.md`.
- Determinism matters: the simulation runs in fixed 1/60 s frames and must give identical results every time (tests rebuild a run and compare it with the replay's frames).
- Touch rules from M12 apply to every new control: at least 44 × 44 px and nothing cut off. Up to M8 that's checked in iPad portrait and landscape; from M9 onwards in landscape only (1024 × 768), and portrait may need panning but mustn't break (decided 2026-11-22).
- The user signs off manually; the iPad checks are deferred until a tablet is available (backlog row in REQUIREMENTS §16).

## Lessons that still apply
From past builds; the full list is `docs/LESSONS.md`.
- **Remove finished frozen worktrees** (`git worktree remove --force .test-cache/frozen/<commit>`) before running Vitest in the main checkout, or it also runs that copy's tests. Run one `test:frozen` at a time, and don't pipe it into `head`.
- **Run a slice's tests by criterion ID** (`--ids`), not by folder: a folder also runs later slices' tests, which fail by design.
- **Browser tests pin a wide font** (`tests/support/fonts.conf`). Check that a layout fits in that font, not your own.
- **Finish every push before marking a PR ready:** a later push cancels the full CI run.

## Manual checks still owed
None of these blocks a build. The user does them, the iPad ones when they have a tablet.
- **M20a on the iPad** (sign-off items 8 to 10 in [M20a-toolbar.md](acceptance/M20a-toolbar.md)).
- **M20b on the iPad** (sign-off items 9 to 11 in [M20b-test-and-results.md](acceptance/M20b-test-and-results.md)).
- **M20c on the iPad** (sign-off items 9 to 14 in M20's criteria): needed before M20c is signed off and before the new-player play-test.
- **Levels 9 and 10** (M11), played by the user; the same for M14's look at Last crossing (level 10).
- **iPad, by milestone:** M6, M7, M8 and M12 (both orientations); M9 (landscape); M14a, M14c and M14e (toolbar rows, nothing cut off, hint 4 with Why open, touch sizes, joints not crowding, touch selection); M18b3 (the bridge book's tabs against Safari's toolbar).
- **M13 on the iPad (1024 × 768, touch):** (1) every toolbar button can be tapped, especially Force Analysis, Hint, the test speed and Test; (2) the HUD reads well in its narrower wrapped form, including "Over budget"; (3) the two colour-mode buttons, Fit view and the rail's tab are easy to hit; (4) chained placement by tap, and a second finger mid-chain stops it with no extra member.
