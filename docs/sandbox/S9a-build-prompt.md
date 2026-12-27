# S9 PR A build prompt (Codex)

Paste into a fresh Codex session.

You're building **S9 PR A, the rock-fall engine**: the plan, the rocks and the meteor, what they hit, the strength rule, the words and the replay data. No screen and no drawing: that's PR B. The game is a 2D bridge-building browser game, in repository `andmr-test-acct/Bridge-game`.

Claude, the sandbox coordinator, reviews your work, opens the PR and merges with the user's yes. The main lane reviews it too (physics, diagnosis, replay).

**Branch:** `git fetch origin main`, create `codex/s9a-build` from the latest `origin/main` (at least `e8bb3c1`), and push only to `codex/s9a-build`. No PR, and don't push to any other branch.

## Read first
- `CLAUDE.md` and `AGENTS.md` (the sandbox sections).
- `docs/acceptance/S9-rock-fall.md`: approved, with its dated notes. Read "Conventions", "Fixtures" and AC-S9-01 to 06 closely.
- `docs/design/sandbox-disasters/rockfall/README.md` and `src/s3-rock.patch`: the trial, a model for the engine, without its `'remove'` mode and `Blast`. The patch was written against an older `main`.
- The failing tests, already on main: `tests/acceptance/s09/` and `tests/determinism/determinism-rocks.spec.ts`. **The header of `tests/acceptance/s09/fixtures.ts` is the contract** (names, shapes and units).

## How to build
1. **Your files.** The user has asked you to build S9 PR A, so for this slice you may change the shared code it needs:
   - `src/core/event-plan.ts`;
   - `src/physics/events/` (a new `rock.ts`, and `engine.ts`);
   - `src/physics/dynamic/simulation.ts` (the contact call, inside the existing `if (this.events)` guard only);
   - `src/replay/` (the frame's optional `rocks`);
   - `src/learning/diagnosis/` and `src/learning/destroy-words.ts` (the words);
   - your own unit and integration tests.
2. **Anything else** (the UI, the toolbar, the renderer, levels, vehicles): change only what typecheck forces, and say why in your report. If it's more than that, stop and report.
3. **The campaign must not change.** `hashes.json`, `hashes-world.json`, `hashes-events.json` and `hashes-monster.json` stay as they are: never regenerate them. Quake, monster and ordinary runs and frames stay the same, byte for byte.
4. **The rock-fall fingerprints.** Commit the engine first. Then record `tests/fixtures/determinism/hashes-rocks.json` **once**, as `{ note, runs: fingerprintAll(rockCases()) }` from `tests/acceptance/s09/determinism-cases.ts`, with the date and that engine commit in the note. Don't commit the throwaway script, and never regenerate the file.
5. **The seed counter:** earlier quakes and rock falls count, monster visits don't (AC-S9-02's note of 2026-12-27).
6. **Tests and criteria:** don't change them. If one looks wrong, or the engine can't meet a strength fixture (for example, Marsh is cut at 2 kg), stop and report with the numbers. Don't tune a fixture or pick other seeds: only the user can approve that. The coordinator adds the dated notes on the earlier S3 and S5 criteria.
7. **Size (AC-S9-13).** PR A and PR B together add at most **6,500 bytes**; PR A was estimated at about 2,500. Measure with `sh tests/acceptance/s09/compare-size.sh`. **Expect its overall check to fail:** `main` is at 529,480 bytes, only 1,520 under 531,000. Report the figure. Don't cut agreed features, don't squeeze other code, and don't change the limit: the user decides, and this PR can't merge until then.
8. **When done:** in `tests/milestones.json`, set S9 to "in-progress" with AC-S9-01 to 06 on its built list (only if their tests pass). That also switches the determinism spec on. S9 is in CI acceptance group j.

## Checks before you report
- `npm run acceptance:logic -- tests/acceptance/s09/`.
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage` (lines at least 80%), `npm run trace`, `npm run lessons`.
- `npm run test:determinism` (Chromium and WebKit).
- The re-tests, in CI mode, a few at a time: `CI=true npm run -s test:acceptance -- --only M5,M7,M9`, then `--only M13,M14,M23`, then `--only S3,S5`.
- `npm run calibrate-check`, once.
- The size script.

If you have no browser, or a command won't run in your setup, say so plainly and the coordinator will run it. Browser tests use the fake clock (`tests/support/clock.ts`): never wait in real time.

## Report
Update `docs/sandbox/STATUS.md` with the following, then give the user the final pushed SHA:
- the starting main SHA and the final SHA;
- the commits, including the engine commit named in the fingerprint note;
- the size;
- a table of each command, with run, passed, failed and skipped;
- every shared file you changed, with why;
- anything you'd like the coordinator or the main lane to check.

Plain English, British spelling, "you" for the player. Never describe the solutions of levels 9 and 10: the repository is public.
