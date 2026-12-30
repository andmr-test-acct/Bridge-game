# M28: play-test changes, build prompt for Codex (2026-12-30)

Milestone build: M28, on your branch `codex/m28-build`. First run `git merge origin/claude/modest-pasteur-46ep1k`: it brings the revised criteria, tests and drawing. Read `AGENTS.md`, then the "Revised 2026-12-30" lines in `docs/acceptance/M28-discover-bridges.md`. No pull request.

**The changes** (the user agreed to all of them):
1. **Mumbai drawing:** 2 m lower and 1 m left. Drawing point (450, 600) is the left bank at road height, for `sea-link` only. `sea-link.svg` doesn't change.
2. **Sea Link piers:** anchors Q and R at y = -1.5 (were -3), and the drawn columns' tops with them.
3. **Brooklyn ferry:** copy the new `docs/design/b065/brooklyn.svg` into `src/render/backdrops/`, byte for byte.
4. **Vehicles:** all three Discover bridges, Sydney too, offer `car`, `truck`, `heavy-truck`, `monster-truck`, `truck-convoy`, in that order. Heavy truck stays the starting one.

**Also:** apply `tests/m28-updates/vehicles.patch` with `git apply --3way` (M26's test for change 4). Update your own unit tests where these changes break them. Don't edit the approved tests or criteria.

**Checks:** as in `AGENTS.md`, plus `npm run test:acceptance -- --only M28,M26`. If browser tests can't run where you are, say so plainly.

**Finish with:** branch, full commit ID, pushed or not, test results, the built file's size in bytes, and anything you couldn't do.
