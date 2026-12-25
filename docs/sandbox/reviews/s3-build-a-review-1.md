# S3 PR A build, review 1 (Claude)

*25 December 2026. Build chat (Claude, Opus) on `claude/s3-build-a` at 86f78b7, from main 0e7ff73.*

## Verdict
Sound. It's ready once item 1 is settled with the main lane and the user answers questions A and B.

- **Size:** 461,006 bytes, +1,650 over main. The limit for PR A and PR B together is 6,500.
- **Ordinary path untouched:**
  - `hashes.json` and `hashes-world.json` are unchanged;
  - every new statement is guarded (`if (this.events)`, or `ground` stays null while still, so no zero is ever added);
  - the `event` key is spread only when events are present;
  - an event run with no shake is bit for bit the ordinary run (unit-tested).
- **Files:**
  - core: `event-plan.ts`;
  - physics: `events/engine.ts`, `quake.ts` and `simulation.ts`;
  - diagnosis: `shared.ts`, `index.ts`, `context.ts`, `types.ts` and four rules;
  - `eslint.config.js`.

  Nothing in `ui`, `render`, `replay` (beyond the stub already on main), `game.ts` or `storage`. `vehicles.ts` is untouched: the tyre push sits inside the guarded block.
- **Checks:**
  - lint, typecheck and trace pass, and `npm test` 852 of 852;
  - determinism: Chromium 3 of 3; WebKit not run here (see 2);
  - calibrate-check and lessons pass, and lessons gives the same output as main;
  - M5, M9, M13, M14 and M18 pass; one M23 test fails (see 1);
  - S3: logic 93 of 98 and browser 3 of 6. The failures are exactly AC-S3-08 and 09, which belong to PR B;
  - the Severe sweep: 479 of 480.
- **Choices I accept:**
  - a press during a shake replaces it;
  - each later shake takes the next seed;
  - repeating traffic sets off 0.7 s after the last vehicle crosses.

## Items
1. **AC-M23-60** (`tests/acceptance/m23/size-clear.spec.ts`, the main lane's test) still checks growth over 454,938, with 4,500 allowed. That slice has merged, so under TESTING §6 it should keep only the overall limit. `main` itself is already at +4,418. This is for the main lane to retire; it would block any of our PRs.
2. **WebKit determinism** runs in CI's Determinism workflow on the ready PR. Fine, since the PR merges only after the raise anyway.

## Questions for the user (wording gaps in the approved AC-S3-06)
A. **A break before any shake has started** would say "after the earthquake stopped", which is untrue. In S4 the car waits, so this is rare, but possible. Proposed: the cause also records whether the shaking had begun. Before it begins, the sentence says "before the earthquake began".
B. **A break while the bridge is empty between crossings,** or with traffic off, says "before the car reached the bridge", even after it has crossed. Proposed, for event runs only: "…during the earthquake, with no vehicle on the bridge." (and "after the earthquake stopped, with no vehicle on the bridge."). That is true in every case.

Both are dated revisions of AC-S3-06 and AC-S3-05, with small test changes. Neither blocks PR A's code.
