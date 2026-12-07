# Build sessions: how the work is split

The project runs in two kinds of Claude Code session.

| Session | Does | Doesn't |
|---|---|---|
| **Requirements and tests** (the planning chat) | Writes and revises acceptance criteria (`docs/acceptance/`), REQUIREMENTS, TESTING, the backlog, and each milestone's failing acceptance tests (`tests/acceptance/mNN/`, `tests/support/hook-mNN.ts`, fixtures), usually with the `requirements-writer` and `test-writer` subagents | Change `src/` |
| **Build** (one chat per milestone, or one long-running build chat) | Builds the milestone in `src/`, with unit, integration and E2E tests, until its acceptance tests pass; prepares the manual checks; marks the milestone done and opens its PR when you sign off | Change approved criteria or acceptance tests on its own |

## Rules for a build session
1. **Start from the latest `main`.** Criteria and tests reach `main` through the planning chat's PRs. If the milestone's criteria or tests aren't on `main` yet, stop and say so.
2. **Read first:** `docs/TESTING.md` (process, gating, conventions), the milestone's criteria file in `docs/acceptance/`, its tests in `tests/acceptance/mNN/` and its hook contract `tests/support/hook-mNN.ts`, and the code it builds on.
3. **Process** (TESTING.md §2):
   - Set the milestone to `in-progress` in `tests/milestones.json`.
   - Build test-first: unit tests, then integration, then the milestone's E2E workflow (TESTING.md §5).
   - Merge `tests/support/hook-mNN.ts` into the test hook (`src/testing/test-hook.ts`, and `tests/support/hook.ts` where it helps).
   - Run `npm run lint`, `npm run typecheck`, `npm run trace` and the full suite (`npm run test:all`) before saying it's ready.
   - Summarise the results and list the manual checks: what to look out for, concretely.
   - Give the user a single-file build to try: `npm run build:single`, then send `dist-single/bridge-game.html`.
   - Only when the user signs off: mark the milestone `done` (status line and manual checklist in its criteria file, the row in `docs/acceptance/README.md`, `tests/milestones.json`), then open a PR to `main` when asked.
4. **Criteria and acceptance tests are approved inputs.** If one looks wrong, contradictory or untestable while building, stop and tell the user, with a proposed change. Change it only with their agreement, and mark it in the criteria file as *Revised YYYY-MM-DD* with the reason. Bugs found in play-testing become new dated criteria (for example AC-M5-28 and 29) with tests first.
   - **Keep the docs in step with the code (lesson 7).** Whenever the build changes something a criterion states (a level's geometry, soil strength, span or budget, a target number, a message, an interface), update the criteria file **in the same commit**, with a dated note: "*Revised YYYY-MM-DD (build: reason; probe: <command> → <result>)*". Interfaces go in the criteria's **Conventions** block, not only in a test file's header. A change to a planning fixture or an approved number still needs the user's agreement first (rule 4). Before saying the build is ready, list every doc you changed in your summary, so the planning chat can sync them.
5. **Don't edit later milestones' criteria or tests** (they belong to the planning chat). Note conflicts for the user instead.
6. **Git:** commit messages end with the session's attribution lines; push to the session's own branch; open PRs only when the user asks. CI runs only on pull requests and pushes to `main` (not on pushes to work branches, and not for docs-only changes), so run the tests locally while working and check CI on the PR. Open the PR as a **draft** (`-F draft=true`): a draft runs only the quick job. When the full suite passes locally, mark it ready (`gh api -X POST repos/andmr-test-acct/Bridge-game/pulls/N/ccr/ready_for_review`); that runs the full CI once. To fix a failure, convert it back to a draft (`.../ccr/convert_to_draft`), push, then mark it ready again. A merge to `main` runs only the quick job.
7. **Model:** Sonnet at medium effort by default; switch to Opus (`/model`) for the physics, the simulation or a failure that resists two attempts, and back afterwards.
8. **Check a number before arguing with it:** `npm run probe -- <level-id>` (`--design`, `--wrong`, `--heavier`, `--margin`, `--json`) shows what the physics really does with a level and a design. Quote its output when you propose a change to a criterion.

## Project facts a new session needs
- Repository: <https://github.com/andmr-test-acct/Bridge-game>. The default branch is `main`. Live build: GitHub Pages (`.github/workflows/deploy.yml`).
- Stack: TypeScript, Vite, Vitest (projects `unit`, `integration`, `acceptance`), Playwright (projects `acceptance`, `e2e`), ESLint. No UI framework: plain DOM over one canvas.
- Plan and requirements: `docs/REQUIREMENTS.md` (§16 has the milestones in build order and the backlog). Status of every milestone: `docs/acceptance/README.md`.
- Determinism matters: the simulation runs in fixed 1/60 s frames and must give identical results every time (the M7 replay re-runs it).
- Touch rules from M12 apply to every new control: at least 44 × 44 px and nothing cut off. Up to M8 that's checked in iPad portrait and landscape; from M9 onwards in landscape only (1024 × 768), and portrait may need panning but mustn't break (decided 2026-11-22).
- The user signs off manually; the iPad checks are deferred until a tablet is available (backlog row in REQUIREMENTS §16).

## Current build: M13 Usability fixes, in slices (updated 2026-12-07; M13a and M13b merged, slice c next)
**Where it stands:** M11 is merged (PR #11). M13's criteria (`docs/acceptance/M13-usability.md`, 24 criteria) and failing tests (`tests/acceptance/m13/`, `tests/support/hook-m13.ts`, `m13-browser.ts`, `cards-m13.ts`, `tests/fixtures/m13/`, replacement copies of 19 earlier tests in `tests/m13-updates/`) are on the planning branch `claude/gallant-goldberg-0pilmn`. **Don't start building until** (1) the planning branch has reached `main` (draft PR #12, held until the user says so), and (2) the user says to start M13a. If either isn't true, stop and say so.

**M13a (Cards): merged** (PR #13, `main` 24c225c). AC-M13-19, 20, 21 built: `Card.physics`, the `not-road` variant, "The physics" toggle, selectable panel text, and the acceptance runner's `built` list (TESTING.md §3). `"M13": "in-progress"` stays in `tests/milestones.json`, with `"built": { "M13": [...] }` beside it. **Known:** AC-M13-21's first spec needs `result-level` and `result-status` (AC-M13-04, this slice), so it should pass once 04 is built. The M10 test "AC-M10-16: with --pier without" is slow in some environments; planning is rewriting it, so don't touch it.

**M13b (Layout): merged** (PR #15, `main` e5a069c, 2026-12-07). AC-M13-01, 02, 04 and 05 built; `built` in `tests/milestones.json` lists AC-M13-01, 02, 04, 05, 19, 20 and 21. AC-M13-03 (toolbar stability) is **not** built: it moved to slice c, because its test needs the "Sell pier ($1,500)" label from AC-M13-09. It fails whenever the whole `m13/layout.spec.ts` runs (laptop and iPad); the gate ignores it because it isn't in `built`. The user signed it off after a play-test and left one screen size as an owed manual check (the planning chat records which). **What M13b built:** layout module (`src/ui/layout.ts`, `layout-dom.ts`; panels measured and placed on every refresh, with each band panel's scroll position restored), `frameScene` (the camera centre is worked out from the scene and the free rectangle alone, so the same framing gives the same camera exactly) and `src/render/scene-of-interest.ts`, `fit-view`, the top bar (a flex row; under 900 px the cost display floats so the bar stays within its height), left rail with `left-rail-toggle` and `hint-more`, a two-column result panel in the bottom band (up to 720 px wide; accepted by the planning chat), a full-screen transparent backdrop under every panel, the compare view on the free rectangle, and `getLayout()` in the test hook. Free-rectangle changes keep the world point at the old centre and put the camera back exactly when the rectangle returns to its earlier size (`src/app.ts`). `tests/support/ui-only.ts`'s `initialView(page, level)` follows AC-M13-02's framing from the page's bounding boxes, and `tests/e2e/ui-only-view.spec.ts` checks it against the hook within 1 px.

**Lessons from M13b, for every later slice:**
- **Browser tests now pin the font.** Playwright launches Chromium with `tests/support/fonts.conf` (DejaVu Sans, a wide font) in `playwright.config.ts`, so local runs and CI render the same page (TESTING.md §6). Before the pin, layouts that fitted Inter on the laptop overflowed on the CI runner and 12 tests failed there that passed locally. Check layout in the pinned font. If a CI-only failure still appears, suspect an environment difference first.
- **Run slice tests through the gate.** Use `npx tsx tools/run-acceptance.ts --only M13` for the slice's built criteria, or `--grep AC-M13-nn` on one spec. Running the whole `tests/acceptance/m13` folder also runs later slices' tests, which fail by design.
- **Background runs die when the container restarts** (it happened at about 05:50, 07:24 and 10:36 on 2026-12-07; `uptime` showed minutes after the last). Check that the process is alive (`pgrep`) and not only that the log changed. A full `test:all` takes about 37 minutes.
- **Convert a ready PR to a draft while fixing** (`gh api -X POST repos/andmr-test-acct/Bridge-game/pulls/N/ccr/convert_to_draft`); a draft runs only the quick `test` job, and the other four jobs report `skipped`, so a "check suite completed" event for a draft does not mean green.
- **Test timing data** for the test-speed review: `docs/test-timing-m13b.md` and `docs/test-timing-m13b-addendum.md` (they belong to the test-speed chat; don't edit them).

**Start slice c here (new chat, branch `claude/bridge-m13c-build` from `main`, which is at or after `e5a069c`):** slice c is AC-M13-06 to 10 and 22 (building flow). **First job:** the "Sell pier ($1,500)" label for AC-M13-03 (it comes from AC-M13-09). When AC-M13-03 passes on both sizes, add it to `built` in `tests/milestones.json`. Add each criterion's ID to `built` as it passes and run slice tests by ID. Apply the `tests/m13-updates/` copies that `tests/m13-updates/README.md` lists for slice c (for example `m08/clear.spec.ts` and `clear.test.ts`, `m09/pier-select.spec.ts`, `m12/placing.spec.ts`, `e2e/wf08-getting-help.spec.ts`): the README has the exact list, which slice each belongs to, and the sed pairs. Before starting, read "Lessons from M13b" above. Then slice d (AC-M13-11 to 15) and e (16 to 18, 24, then 23 last).

**Slices, in build order (agreed with the user 2026-12-01):**
- **M13a Cards:** AC-M13-19, 20, 21. The pilot of the per-slice process: small, logic-heavy, independent of the layout.
- **M13b Layout:** 01, 02, 03, 04, 05. The foundation: fixed panels, the free scene rectangle, camera framing. AC-M13-04 brings `result-level` and `result-status`, so AC-M13-21's first spec ("the explanation's text and the result panel's text") stays failing until then (by design; the test is unchanged).
- **M13c Building flow:** 06, 07, 08, 09, 10, 22.
- **M13d Run scene and results:** 11, 12, 13, 14, 15.
- **M13e Analysis and touch:** 16, 17, 18, 24, then 23 ("nothing else changes") last.
- The spec files cover several slices, so run a slice's tests by criterion ID (`--grep AC-M13-nn`), not by file. You may start slice n+1 from slice n's branch while the user play-tests n.
- M14 (Visual polish) is built only after M13 is finished.

**For each slice:**
1. Branch `claude/bridge-m13a-build` (then `…m13b-build` and so on), from the latest `main`.
2. Build only that slice's criteria, test-first. Swap in the replacement copies from `tests/m13-updates/` for the earlier tests that slice changes (copy them over the originals, in the same commit as the change). M13 isn't in `tests/milestones.json` yet, so CI skips its tests. Keep `"M13": "in-progress"` in `tests/milestones.json` and list the built criteria under the top-level `built` key (`"built": { "M13": ["AC-M13-19", …] }`, TESTING.md §3): add each slice's criterion IDs as you build them, so that only built criteria's tests run and gate. After the last slice, change M13 to `"done"` and remove M13's `built` entry.
3. Probe any number you rely on (`npm run probe -- <level-id>`). Known: AC-M13-19's cable fix shows when a level allows cable and has an anchor at least 2.5 m above the road: Cable stays (3 m), Marsh (5 m), The canyon and Last crossing (8 m) qualify; Heavy river doesn't. A sagging deck on Cable stays couldn't be reproduced with hand-made designs, so the user's play-test of level 6 is the check.
4. Run `npm run lint`, `npm run typecheck`, `npm run trace` and the slice's tests, then `npm run test:all` once (its acceptance part covers only the built criteria). Give the user a single-file build (`npm run build:single`) to play.
5. After play-test and sign-off of the slice: open a **draft** PR, mark it ready once, merge when the checks are green and `main` hasn't moved (see CLAUDE.md). Then the next slice.
6. Update this section and list every doc you changed in your last message, so the planning chat can sync them (lesson 7).

**Manual checks still owed:** levels 9 and 10 of M11 (the user plays them later), and the iPad checks for M6, M7, M8, M9 and M12 (when the user has a tablet).

## Test-speed work (branch `claude/test-speed`, in progress 2026-12-07)
Measurements and decisions are in `docs/test-speed-measurements.md`. **The user agreed all ten decisions as recommended (2026-12-07)**; until the PR merges, build chats keep the current rules. Idle test: an untracked background process dies about 5 min after the chat goes idle. Found on `main`: AC-M13-21 is flaky (4 of 20 runs fail with 1 worker, 15 of 20 with 3), and AC-M7-14 sits on its 0.5 s limit. Next: the user decides; the test-speed chat makes the changes and opens a draft PR.
