# M29: build prompt for Codex (2026-12-30)

Milestone build: M29, AC-M29-01 to 11 in `docs/acceptance/M29-golden-gate.md` (approved 2026-12-30). Read `AGENTS.md` first.

**Branch:** `codex/m29-build`, from `origin/claude/modest-pasteur-46ep1k` (not `main`: the criteria and tests are only there). One branch for both parts. No pull request.

**Order:** part A (the Akashi card, 01 to 03), get its tests green and commit; then part B (the Golden Gate, 04 to 11).

**Also part of the task** (the user agrees; the sandbox coordinator agreed to the S8 value):
- Apply `tests/m29-updates/sliceA.patch` and `sliceB.patch` with `git apply --3way` (see the README beside them).
- In `tests/milestones.json`, add M29 as `in-progress` and list the IDs you've built under `built`. Never list 12 (manual).
- Put the M29 browser tests in a CI group in `.github/workflows/ci.yml`, as M28's are, and update `tests/unit/tools/ci-workflow.test.ts` to match.

**Read:** the criteria file and `tests/acceptance/m29/`. The mock-up data is in `docs/ideas/b090-golden-gate/`.

**Art:** copy byte for byte, with `git show`. Don't merge the art branches.
- From `origin/codex/m29-art`: `docs/design/b065/golden-gate-towers.{svg,png}` and `docs/design/b090/akashi-card.{svg,png}`.
- From `origin/codex/b065-backdrops`: `docs/design/b065/golden-gate.{svg,png}` only (its `sea-link.svg` isn't the chosen one).
- The two Golden Gate drawings also go in `src/render/backdrops/`.

**Notes from writing the tests**
- `.discover-screen .level-grid` in `styles.css` has 3 columns. It needs 4, or the Golden Gate wraps.
- Draw each backdrop as M28 does: an image whose SVG `viewBox` is the drawn area, placed with a five-argument `drawImage`.
- No new test IDs or hook methods. New code goes in its own files, not `src/game.ts`.

**Checks:** as in `AGENTS.md`, plus `npm run test:acceptance -- --only M29,M28,M26,M18,S8`. If browser tests can't run where you are, say so plainly.

**Finish with:** branch, full commit ID, pushed or not, test results, the built file's size in bytes, anything you couldn't do, and what the user should check by hand. Offer the user a single-file build to play.
