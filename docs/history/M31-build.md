## Next build (2026-12-30): M31, how close each soft-ground support came (B-098), on `claude/bridge-m31-build`
- **What:** AC-M31-01 to 04 ([M31-support-peaks.md](../acceptance/M31-support-peaks.md)). One read-only getter, `supportPeaks`, on `Simulation` (`src/physics/dynamic/simulation.ts`); the contract is in `tests/acceptance/m31/support-peaks.test.ts`. `SimResult` doesn't change.
- **Also:** add M31 to CI group i in `.github/workflows/ci.yml` (and the group's list in `tests/unit/tools/ci-workflow.test.ts`, dated); `tests/milestones.json` M31 to `in-progress` with 01 to 04 built.
- **Size:** at most 500 bytes over `main` (639,389).
- **Start from** `claude/modest-pasteur-46ep1k`. No PR and no merge; report to the campaign coordinator.
- **Built (2026-12-30):** `bridge-game.html` 639,563 bytes (+174). M31 tests (62 logic, 1 size), 941 unit and integration, lint and typecheck pass; `main` was still 65d916d. No full regression. Card: B-098.
