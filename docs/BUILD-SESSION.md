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
5. **Don't edit later milestones' criteria or tests** (they belong to the planning chat). Note conflicts for the user instead.
6. **Git:** commit messages end with the session's attribution lines; push to the session's own branch; open PRs only when the user asks; after each push, check CI.

## Project facts a new session needs
- Repository: <https://github.com/andmr-test-acct/Bridge-game>. The default branch is `main`. Live build: GitHub Pages (`.github/workflows/deploy.yml`).
- Stack: TypeScript, Vite, Vitest (projects `unit`, `integration`, `acceptance`), Playwright (projects `acceptance`, `e2e`), ESLint. No UI framework: plain DOM over one canvas.
- Plan and requirements: `docs/REQUIREMENTS.md` (§16 has the milestones in build order and the backlog). Status of every milestone: `docs/acceptance/README.md`.
- Determinism matters: the simulation runs in fixed 1/60 s frames and must give identical results every time (the M7 replay re-runs it).
- Touch rules from M12 apply to every new control: at least 44 × 44 px and nothing cut off. Up to M8 that's checked in iPad portrait and landscape; from M9 onwards in landscape only (1024 × 768), and portrait may need panning but mustn't break (decided 2026-11-22).
- The user signs off manually; the iPad checks are deferred until a tablet is available (backlog row in REQUIREMENTS §16).

## Next build: M10, Level validation pipeline
- Criteria: `docs/acceptance/M10-validation.md` (approved 2026-11-25, 21 criteria, decisions 1–8 at the top). Key points:
  - `npm run validate-levels`: per-level feasibility checks (reach, supports, cost lower bound, a strength warning, with and without a pier), the reference passing, and the robustness margin (vehicles 10% heavier, five nudged trials at up to 2% of the grid);
  - `npm run optimize-level`: a seeded optimiser that stops after a fixed number of steps (the time limit is only a safety stop), with restricted runs for M11 (`--materials`, `--pier`, `--rock-anchors`);
  - calibration from `difficulty` (1–10, a new level field) into budget and star thresholds; `--write` stores the best design in a new `calibration` field and keeps `reference`. M10 doesn't re-set the starter levels' budgets or stars (M11 does) — it only reports what it would set;
  - the drift check: quick on every push; full on pull requests touching physics, materials, vehicles, levels or validation, and on demand (`npm run calibrate-check`, workflow_dispatch). No nightly run;
  - Soft ground's anchors go from 39 to 40 kN in `src/levels/l02.json`, with "40 kN" in its description, hint 2 and "Why this works" (AC-M10-17).
- Tests: `tests/acceptance/m10/` (7 logic files; M10 has no UI), `tests/support/validation.ts`, fixtures in `tests/fixtures/validation/`. The interfaces (function names, CLI options, output lines, exit codes) are fixed in the test file headers: read them first.
- CI time: the "Validate levels" step stays under 60 s; the M10 acceptance tests under 3 minutes.
- Testing during the build: run the affected tests while building, the full suite once before handing over a build, and rely on CI for the PR.
