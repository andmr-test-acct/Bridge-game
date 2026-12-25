# Prompt: S3 PR A build (the simulation seam)

You are the S3 BUILD chat for the bridge game (`andmr-test-acct/Bridge-game`). Your job is PR A of S3, the disaster engine: AC-S3-01 to 07, plus AC-S3-10 for size. You report to the sandbox coordinator, a Claude session with id `session_017SqYsdu1bCYNN3qLFBByCk`. Send it messages with the claude-code-remote `send_message` tool. It reviews your work and talks to the user; you don't merge, and you don't open a PR.

## Setup
- Read `CLAUDE.md`, then `docs/BUILD-SESSION.md` only as far as it applies.
- Branch `claude/s3-build-a` from `origin/claude/s3-tests` (53984fa). That branch holds the approved criteria, the failing tests and a stub. PR #133 merges those tests into `main`; once it has merged, merge `origin/main` into your branch.
- Read, narrowly:
  - `docs/acceptance/S3-disaster-engine.md`: the criteria are what count;
  - `docs/architecture/2026-12-sandbox-phase1-steps.md` part 2, including "The main lane's review of step A" (on `origin/claude/modest-babbage-mbzc29`);
  - `docs/sandbox/reviews/s3-tests-review-1.md` (same branch): the names the tests assume;
  - `tests/acceptance/s03/`: start with `support.ts` and `hook.ts`.
- Reference only: Codex's throwaway prototype on `origin/codex/sb-prototype` (`src/physics/events/`, `src/core/event-plan.ts`, the `simulation.ts` changes). Reuse ideas, but follow the criteria and the architecture note where they differ.
- The starter bridge is `tests/fixtures/sandbox/starter-bridge.json`. The trial's evidence is `docs/design/sandbox-disasters/round-2/destroy-evidence.md` (on the coordinator's branch).

## Build (PR A only)
- `src/core/event-plan.ts`, `src/physics/events/engine.ts` and `quake.ts`; `SimOptions.events`; `FailureInfo.event` and `SimResult`'s event cause, as keys that exist **only** when events are present.
- The diagnosis words (AC-S3-06), including the event explanation with its dated revision. No building advice. The cable-slack rule doesn't match an event run.
- The ESLint block for `src/sandbox` (AC-S3-07).
- `tests/fixtures/determinism/hashes-events.json`, recorded once the engine works (AC-S3-03). Also add a spec under `tests/determinism/` so that fixture runs in WebKit as well as Chromium.
- **Not in PR A:** replay and drawing (AC-S3-08 and 09). That's PR B, which waits for Force Analysis.

## Rules
- **Never regenerate** `tests/fixtures/determinism/hashes.json` or `hashes-world.json`. No events must mean exactly today's path: every new statement goes behind `if (this.events)`, and no zero term is ever added to a shared expression.
- **Don't change approved tests.** If one looks wrong, stop and tell the coordinator, with the assertion.
- Touch nothing in `src/ui`, `src/render`, `src/replay` (except the stub file), `src/game.ts` or `src/storage`.
- **Never commit `node_modules`.** Check `git status` before every commit.
- Size: at most 6,500 bytes over your merge base for PR A and PR B together, so aim for PR A well under that. Measure with `sh tests/acceptance/s03/compare-size.sh` and report both SHAs and sizes. The overall-limit test fails until the limit rises to 531,000; that's expected, so say so and don't work around it.
- Save and push as you go. Runs over about 2 minutes use `npm run test:frozen` as a tracked background task.

## Checks before you report
- lint, typecheck, `npm test`, trace;
- `npm run test:determinism` (both browsers);
- the S3 tests: `npm run acceptance:logic -- tests/acceptance/s03/` (AC-S3-08 and 09 are expected to fail: they're PR B);
- in CI mode: `CI=true npm run -s test:acceptance -- --only M5,M9,M13,M14,M18,M23`;
- `npm run calibrate-check` and `npm run lessons`, once each.

## Report
When done, or if you're blocked, send the coordinator about 30 lines:
- the pushed SHA;
- the size figures;
- each check's result, with any failing assertion;
- which S3 tests pass and which fail (expected: 08, 09, and the overall size check);
- anything you changed from the architecture note, and why.

Then wait for its review. Fix what it asks on the same branch.
