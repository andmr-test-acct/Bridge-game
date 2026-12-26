# S4 tests, review 1 (Claude)

*26 December 2026. Codex, `codex/s4-tests` at 13f3430 (tested at 947d473), from main 0e7ff73.*

## Verdict
Approve. The tests are thorough and honest about what they can't reach yet.

- **Criteria imported unchanged** from c218ac1.
- **S4 is "planned", in its own CI group g.** The CI-workflow unit test now expects seven groups, with S4 alone in g. That's a fair extension of a tooling test.
- **Stub in its own commit:** `src/sandbox/starter.ts` (`STARTER = null`) and `src/ui/sandbox/disaster-run.ts` (a `DisasterRun` that does nothing). It never throws. `DisasterRun` sits in `src/ui/sandbox` because `src/sandbox` may not import physics. Fine.
- **Revised approved tests,** each with a dated note, exactly the revisions S4 lists:
  - AC-S1-21: the zero-writes check allows `bridge-game.forces`, and only for an explicit view change;
  - AC-S2-01, 04, 05 and 06: the third choice, fit, focus and order.
- **Fixtures for the two missing scenes,** each found by a recorded search on S3's engine: damaged but standing (`damaged.json`, Stone arch with J12 raised 0.25 m, one break at Severe) and a first-instant break (`instant.json`), plus the support versions of each.
- **Results:**
  - S4 logic: 38 run, 9 pass, 29 fail;
  - Chromium: 76 run, 1 pass, 75 fail;
  - WebKit determinism: 1 run, 1 fail;
  - revised S1 and S2: 20 run, 9 pass, 11 fail;
  - unit and integration 845 of 845; lint, typecheck and trace pass.

  The passes are the six existing rain kinds, ordinary replays and the replay controls. Each was shown to fail when deliberately broken in a throwaway copy.
- **Size:** 0 bytes on the single file.

## Notes for the build
- **Most browser tests stop early.** 73 of the 75 Chromium failures stop at the missing "Destroy it" choice, so the later steps in each test haven't run yet. Expect a second round of failures once the entry exists: re-run the folder after each dependency lands.
- **Some tests depend on main-lane work:** AC-S4-08's view and layout tests and AC-S1-21's new journey (Force Analysis), and AC-S4-05's stripes and the toolbar checks (toolbar slice).
- **Codex asks:** check the cut card's no-break variant ("Watch again" with no first break) in review.
