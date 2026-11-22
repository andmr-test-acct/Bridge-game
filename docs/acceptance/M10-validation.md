# M10: Level Validation Pipeline, Acceptance Criteria

**Status:** Draft, awaiting approval
**Goal:** automatically prove that every level can be solved within its budget, and set each level's budget and star thresholds from the cheapest design that has been checked to work (§12).

**Refinement for approval: when the slow optimiser runs.**
- **On every push:** CI runs the fast checks, which are steps 1, 2 and 4 of §12.
- **Overnight and on demand:** the slower optimiser drift check (step 3) runs once a night, and also on any pull request that changes `materials.ts`, `vehicles.ts`, `src/physics/` or any level file. That keeps everyday CI fast.

## Feasibility checks (step 1)
- **AC-M10-01** `[Logic]` (§12). The fixture `imp-reach`, where the gap is wider than any chain of members could reach, is rejected and the reason given is `reach`.
- **AC-M10-02** `[Logic]` (§12). The fixture `imp-supports`, which has a single roller anchor, is rejected with the reason `supports`.
- **AC-M10-03** `[Logic]` (§12). The fixture `imp-budget`, whose budget is lower than the cheapest possible road deck, is rejected with the reason `cost-lower-bound`. The error message states that cheapest deck cost.
- **AC-M10-04** `[Logic]` (§12). The fixture `imp-strength`, where the vehicle is impossibly heavy, is flagged with the reason `strength-heuristic`.
- **AC-M10-05** `[Logic]` (§12). On a level with an optional pier, the reach and cost checks run both with and without the pier. Each result is reported separately.

## Reference solution and robustness (step 2)
- **AC-M10-06** `[Logic]` (§12). Each level's reference solution passes a simulation run with no display, using the level's own vehicles.
- **AC-M10-07** `[Logic]` (§12). The reference solution also passes in all of these conditions:
  - with every vehicle 10% heavier;
  - in 5 trials where the free joints are moved randomly by up to 2% of the grid size, using a fixed random seed.
- **AC-M10-08** `[Logic]` (§12). The fixture `fragile`, which passes normally but fails with the heavier vehicle, is rejected with the reason `not-robust`.

## Optimiser and calibration (step 3)
- **AC-M10-09** `[Logic]` (§12). `optimize-level` on the fixtures `fx-easy` and `fx-medium` produces a design that passes the robustness checks in AC-M10-07 and costs no more than the hand-built reference solution.
- **AC-M10-10** `[Logic]` (§12). The optimiser gives the same result every time for the same seed. It also respects a time limit that can be set (the default is 120 s for each level), after which it returns the best design it has checked so far.
- **AC-M10-11** `[Logic]` (§12). Calibrating a level sets the following, where "best cost" is the cost of the cheapest design the optimiser has checked:
  - the budget to best cost × f, where f runs in a straight line from 1.5 at the easiest difficulty down to 1.3 at the hardest;
  - the ★★★ threshold to at most best cost × 1.05;
  - the ★★ threshold to a value between ★★★ and the budget.

  `optimize-level --write` saves the calibrated values and the best design into the level's JSON file.
- **AC-M10-12** `[Logic]` (§12). If a new optimiser run finds a best cost that differs by more than 10% from the value stored in the level, the drift check fails. Its message says "Level N: best cost changed X% — recalibrate with `npm run optimize-level N -- --write`".

## Command-line tool and CI (step 4)
- **AC-M10-13** `[Logic]` (§12). `validate-levels`:
  - exits with code 0 when every level passes, and with a non-zero code otherwise;
  - prints a short report for each level showing which checks passed and why any failed.

  It checks:
  - the schema;
  - feasibility;
  - the reference solution and its robustness;
  - that the budget is at least the best known cost × 1.2;
  - that ★★★ can be reached;
  - that the level has its hints and a "Why this works" text. *Revised 2026-11-22 for M8's four-hint scheme:*
    - `hints` has two texts;
    - hint 3 is valid, either as the first third of the span or as a `hints.partial` override (AC-M8-10);
    - `why` is present (AC-M9-20).
- **AC-M10-14** `[Logic]` (§14.2). Validation runs in Node without a browser, and only imports modules that don't use the browser's page (DOM). The lint rule from AC-M2-11 enforces this.
- **AC-M10-15** `[Manual]` (§12). The CI workflow runs `validate-levels` on every push. A workflow that runs on a schedule and whenever certain files change runs the drift check, as described above. Both are green.

## Implementation tests expected
- **Unit:**
  - each feasibility check;
  - the random joint perturbation;
  - each step of the optimiser (removing members that carry little load, downgrading materials, re-bracing, and the annealing move);
  - the calibration formulas;
  - formatting the report.
- **Integration:**
  - the optimiser, simulation and static solver together, on the fixtures;
  - the command-line tool run on a folder of fixture levels, checking its exit codes and its output.
- **E2E:** none. This is a tool for authoring levels, and its effects on players are covered by WF-11 in M11.

## Manual sign-off
- [ ] You agree with the refinement above about when the optimiser runs.
- [ ] The validation report is easy to read.
