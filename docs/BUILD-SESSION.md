# Build sessions: how the work is split

## Start here (2026-12-22): M19b1 is built and signed off; no PR yet
- **Done:** M18b3 (PR #59). **M19a, Editing (AC-M19-01 to 09): merged (PR #70).** Records: `docs/history/M19a-build.md`. M18a1, M18a2, M18b1 and M18b3 are built. M18 and M19 stay `in-progress`.
- **M19b1 (AC-M19-10 to 16): built and signed off** on `claude/happy-volta-igchua`. **Next: a PR to `main`, when the user asks.** When it merges, move "Current build" below to `docs/history/M19b-build.md`.
- **Then M19b2** (AC-M19-17 to 22), once the planning chat's tests are on `main`.
- **Size:** the single file is **352,898** bytes after M19b1 (limit 353,338). M19b2's limit is this + 4,000 = **356,898**.
- **Before marking M19 `done`:** `npm run typecheck` then includes `tests/m19-updates/`, whose copies sit a folder deeper than the earlier ones, so their imports don't resolve (380 errors, tried 2026-12-22). Proposed: leave `tests/*-updates/*/` out in `tools/typecheck.ts`.
- **When M18 resumes (after M19 and its play-test):**
  1. **M18b2** (the train, Railway truss; AC-M18-22 to 27, approved, no tests). First revise its hint text to M19b's plain style (with the user's agreement). Raise the single-file size target (346,500 leaves 875 bytes). Add the Railway truss's `about` (two sentences, verified facts only), `more` and drawing; fix its drawing in `tests/fixtures/m18/pictures-b3.json` to the M18b3 style (water-coloured openings, no line under them). The book then gets its third spread.
  2. **M18c** (AC-M18-28 to 32), new hint style from the start.
  3. Before **M18d1:** decide the backward-replay question (R1) and take the long-span baseline (R2). Then M18d1 (AC-M18-33 to 37, 45) and M18d2 (AC-M18-38 to 44).
  - Full checklist: "M18 resume checklist" in `docs/ideas/2026-12-review-direction.md`. No criterion ID changes. M18's status line in `docs/acceptance/README.md` needs a fresh look then.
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
- Determinism matters: the simulation runs in fixed 1/60 s frames and must give identical results every time (the M7 replay re-runs it).
- Touch rules from M12 apply to every new control: at least 44 × 44 px and nothing cut off. Up to M8 that's checked in iPad portrait and landscape; from M9 onwards in landscape only (1024 × 768), and portrait may need panning but mustn't break (decided 2026-11-22).
- The user signs off manually; the iPad checks are deferred until a tablet is available (backlog row in REQUIREMENTS §16).

## Current build: M19b1, hints, road cards and Force Analysis (branch `claude/happy-volta-igchua`, 2026-12-22)
**Built** (AC-M19-10 to 15, all on the `built` list): the approved hint and description wording with a Why? on hints 1 and 2; a new hint opens a collapsed left rail; `mechanism` variants `bare-road` and `loose-tops`; Force Analysis's prompt, mode note, plain legend and tooltip, opening on % of capacity; Erase off while it's open, with Select taking over from Erase (and from Build by touch or pen) until it closes. `tests/m19-updates/slice4/` swapped in (originals checked unchanged since the copies were made).

**Checks on `main` 271919f merged in:** 721 unit and integration tests; all acceptance milestones pass; 15 E2E workflows. After the AC-M19-13 revision, M2 to M5, M7, M9, M12, M13, M19 and the 15 E2E passed again (the other milestones were not re-run; CI runs all).

**Decisions made while building**
- The bar's prompt, mode note, scale and explanation run as one paragraph (`analysis-text`): the bar is capped at 72 px, and on separate lines they pushed the explanation out of sight.
- `builder.pointerType` now follows the last press anywhere on the page, toolbar included.
- "Why?" state is kept in `game.expanded`, so it closes on a new visit.
- A tool you pick while Force Analysis is open stays when you close it (AC-M19-13 revised, the user agreed). A test closing and reopening it hands nothing over.

**Doc changes:** the M19 criteria file (status and tests lines, AC-M19-13's dated revision, AC-M19-16's sign-off) and the M19 row in `docs/acceptance/README.md`. The AC-M14-28 copy got a type-only cast (agreed).

**Test cost note**
1. Local: about 50 minutes (full acceptance 29, re-runs after merging `main` 7 and after the revision 10, E2E 3).
2. Lost: little; AC-M7-14 (timing) failed once on the older code and passed with `main`'s fix. The type error was found late, by M2.
3. CI wall time: none yet (no PR).
4. Slowest new tests: the four-hint rail test and the Force Analysis prompt test, about 3 s each.
5. Lesson: the bar test checks width only; look at the screenshots for text clipped by a fixed height.

## Lessons that still apply
From past builds; the full list is `docs/LESSONS.md`.
- **Remove finished frozen worktrees** (`git worktree remove --force .test-cache/frozen/<commit>`) before running Vitest in the main checkout, or it also runs that copy's tests. Run one `test:frozen` at a time, and don't pipe it into `head`.
- **Run a slice's tests by criterion ID** (`--ids`), not by folder: a folder also runs later slices' tests, which fail by design.
- **Browser tests pin a wide font** (`tests/support/fonts.conf`). Check that a layout fits in that font, not your own.
- **Finish every push before marking a PR ready:** a later push cancels the full CI run.

## Manual checks still owed
None of these blocks a build. The user does them, the iPad ones when they have a tablet.
- **Levels 9 and 10** (M11), played by the user; the same for M14's look at Last crossing (level 10).
- **iPad, by milestone:** M6, M7, M8 and M12 (both orientations); M9 (landscape); M14a, M14c and M14e (toolbar rows, nothing cut off, hint 4 with Why open, touch sizes, joints not crowding, touch selection); M18b3 (the bridge book's tabs against Safari's toolbar).
- **M13 on the iPad (1024 × 768, touch):** (1) every toolbar button can be tapped, especially Force Analysis, Hint, the test speed and Test; (2) the HUD reads well in its narrower wrapped form, including "Over budget"; (3) the two colour-mode buttons, Fit view and the rail's tab are easy to hit; (4) chained placement by tap, and a second finger mid-chain stops it with no extra member.
