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

## Next build: M11, Levels 1–10 and balancing
- Criteria: `docs/acceptance/M11-levels.md` (approved 2026-11-29, 20 criteria, decisions 1–8 at the top). Key points:
  - ten levels in the order of REQUIREMENTS §7.3 and AC-M11-01's table: seven new ones (named by ID, e.g. `src/levels/wider-gap.json`), with Soft ground and River crossing moving to 4 and 5; the play order lives only in `src/levels/index.ts`; `l01`–`l03` keep their file names;
  - each level has a reference, four hints (two texts, plus a `hints.partial` override where the first third doesn't show the key material), `why`, `difficulty` (= its position for these ten), `pack: "main"` and `tags`;
  - budgets and stars are set by M10's calibration for all ten (the starter levels are re-set; First crossing's budget rising is accepted, decision 8); restricted-run results are stored in `calibration.restricted` (decision 4);
  - each level's typical wrong first attempt gets the M9 card in AC-M11-13's table (River crossing: `buckling`);
  - saved progress: a level with saved stars stays unlocked after the reorder (AC-M11-15);
  - level select: ten tiles, iPad landscape only.
- Tests: `tests/acceptance/m11/`, `tests/support/m11.ts`, `tests/support/wrong-attempts.ts`, `tests/fixtures/levels-wrong/`, `tests/fixtures/levels/m11-before/`, `tests/fixtures/progress/m11-before-m11.json`. Earlier milestones' tests already open levels by ID (`startLevelById`, `byId`).
- Expected updates in the build: the M10 tests M11 deliberately supersedes (starter difficulties, "budgets unchanged"), and the build's own unit and integration tests listed in the planning notes; WF-11 gets an E2E copy.
- CI: the acceptance job is near its 30-minute limit; split it by milestone before adding M11's tests.
- Manual sign-off: the owner plays all ten levels; notes in `docs/playtest-notes.md`.
