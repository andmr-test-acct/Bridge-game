# M28: build prompt for Codex (2026-12-30)

Milestone build: M28, AC-M28-01 to 15 in `docs/acceptance/M28-discover-bridges.md` (approved 2026-12-30). Read `AGENTS.md` first.

**Branch:** `codex/m28-build`, from `origin/claude/modest-pasteur-46ep1k` (not `main`: the criteria and tests are only there). One branch for both slices. No pull request.

**Order:** slice A (the bridges, AC-M28-01 to 09), get its tests green and commit; then slice B (the backdrops, 10 to 15).

**Also part of the task** (the user agrees):
- Apply `tests/m28-updates/sliceA.patch` with `git apply --3way` (M26's tests for the approved revisions; see the README beside it).
- In `tests/milestones.json`, add M28 as `in-progress` and list the IDs you've built under `built`. Never list 09 or 15 (manual).

**Read:** the criteria file (Conventions first; the bridge data is its appendix) and `tests/acceptance/m28/`. Art: `docs/design/b065/*.svg`, copied byte for byte.

**Notes from writing the tests**
- Widening the drawings' frames is not enough for AC-M28-13. At the widest zoom the screen is far bigger than the drawings, so the game carries on the sky and water around them in each drawing's own colors: top sky `#508ac2` (Brooklyn) and `#786493` (Sea Link), deep water `#34366a`.
- Draw each SVG as an image on the main canvas. Don't redraw the SVG itself every frame: a trial that did made the AC-M28-05 test time out.
- `getScenery().backdrop` replaces `harbour`. On the two new bridges `sun` is null, and `clouds` and `props` are empty.
- The stress words come from `game.famous.stressLine()`. No new test IDs or hook methods.
- New code goes in its own files, not `src/game.ts`.

**Checks:** as in `AGENTS.md`, plus `npm run test:acceptance -- --only M28,M26`. If browser tests can't run where you are, say so plainly.

**Finish with:** branch, full commit ID, pushed or not, test results, the built file's size in bytes, anything you couldn't do, and what the user should check by hand. Offer the user a single-file build to play.
