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

## Current build: M11, finishing (handoff, updated 2026-12-01)
**Where it stands:** M11 (Levels 1–10 and balancing) is built on `claude/bridge-m11-build` (`e0f7845`, 2026-11-30), with the full suite green and M11 `in-progress` in `tests/milestones.json`. The criteria (`docs/acceptance/M11-levels.md`) already carry the build's changes (Marsh's soil at 30 kN, Last crossing's at 50 kN, the revised wrong-attempt cards). **Waiting for the user's sign-off.** Levels 9 and 10 are deferred: the user is keeping them fresh and will play them later.

**Start here (a fresh M11 build chat):**
1. **Model:** Sonnet at medium effort (`/model`). Switch to Opus only for physics or balancing changes.
2. **Branch:** `claude/bridge-m11-build`. Pull it.
3. **Bring in the ways-of-working files** from the planning branch, unchanged, in one commit. They aren't on this branch yet, and they make M11's PR cheap on Actions minutes:
   - `git fetch origin claude/gallant-goldberg-0pilmn`
   - `git checkout FETCH_HEAD -- CLAUDE.md docs/BUILD-SESSION.md tools/probe.ts .github/workflows/ci.yml .github/workflows/calibrate.yml tests/unit/tools/ci-gating.test.ts playwright.config.ts`
   - add `"probe": "tsx tools/probe.ts",` to `package.json`'s scripts, after `optimize-level`;
   - check: `npm run lint`, `npm run typecheck`, `npm test`, and `npm run probe -- marsh --margin`.
   - The planning branch's `ci.yml` is this branch's own, plus the draft gating, so nothing else in CI changes. Don't bring in anything else: the rest of the planning branch (M13's tests and criteria) reaches `main` after M11.
4. **Ask the user** whether they have played levels 1 to 8 and want to sign off now (with 9 and 10 left for later), or have play-test feedback first.

**To finish M11:**
- **Play-test feedback:** each issue becomes a dated criterion with a test first (rule 4). Notes go in `docs/playtest-notes.md`. If a fix changes a level's numbers, probe it, and update the criteria in the same commit (rule 4, lesson 7).
- **On sign-off:** mark M11 `done`: the status line and manual checklist in `docs/acceptance/M11-levels.md` (noting levels 9 and 10 as played later, if so), its row in `docs/acceptance/README.md`, and `tests/milestones.json`.
- **The PR, cheaply:** run `npm run test:all` in the session first. Then open the PR to `main` **as a draft** (only the quick job runs), and mark it ready once (the full CI, about 25 minutes per acceptance job, and the calibration check, since levels changed). If CI fails, convert it back to a draft, fix it, and mark it ready again. Before anyone merges, check that `main` hasn't moved since the checks passed; if it has, update the PR from `main` and let the checks run again (`CLAUDE.md`, "Merge only what was tested"). The user merges, or asks you to once every check is green.
- **Hand over:** in your last message, list every doc this branch changed, so the planning chat can sync them (lesson 7), and update this section for the next build: **M13** (criteria and tests on the planning branch; the planning chat first decides with the user whether to slice it and probes its numbers).

**Manual sign-off:** the user plays all ten levels (9 and 10 may come later); notes in `docs/playtest-notes.md`. The iPad checks are still deferred until a tablet is available.
