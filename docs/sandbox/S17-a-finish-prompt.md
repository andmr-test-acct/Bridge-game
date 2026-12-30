# S17 PR A: finishing brief (Claude build chat)

Codex built **S17 PR A, the tornado's engine** (AC-S17-01 to 06) and is unavailable. You finish it. The sandbox coordinator (`session_017SqYsd1gu4ydpbbEQenC8p`) reviews your work, opens the PR and merges with the user's yes. **Every merge to `main` publishes the game.**

## Branch
`git fetch origin codex/sb-s17-build main claude/modest-babbage-mbzc29`. Start `claude/bridge-s17-build` from `origin/codex/sb-s17-build` (`ef77ee7`). Push only to `claude/bridge-s17-build`, never to Codex's branch. No PR.

Read `CLAUDE.md`, the build rules in `docs/BUILD-SESSION.md`, `docs/sandbox/S17-a-build-prompt.md` (on the coordinator's branch) and, in `docs/acceptance/S17-tornado.md`, the Conventions and AC-S17-01 to 06 and 12. Don't edit `docs/BUILD-SESSION.md` or `docs/sandbox/STATUS.md`.

## What's left
1. **Three test updates the user approved (2026-12-30).** Mark each "Revised 2026-12-30" with the reason, and update the number in the test's name too. Keep the tolerances.
   - `tests/acceptance/s17/takes.test.ts`, starter at Severe: road cut 4.08 s becomes **4.12 s**.
   - `tests/acceptance/s17/replay.test.ts`, Low rider at Severe: first break 6.62 s becomes **6.08 s**.
   - `tests/acceptance/s17/engine.test.ts`, free piece under a much stronger lift: the speed bound 12.5 m/s becomes **15 m/s**, up and sideways.
2. **Words.** `src/ui/sandbox/destroy-room.ts` makes "lifted the road off its bank" with a string replace. Move that wording into the diagnosis words (`src/learning/diagnosis/`), with the same text on screen in the same cases (AC-S17-04).
3. **Merge `origin/main`** (M28 or later). `.github/workflows/ci.yml` conflicts: keep both sides' changes. Check `tests/milestones.json` and `tests/unit/tools/ci-workflow.test.ts` kept both too.
4. **Milestone flag.** In `tests/milestones.json`, set `S17` to `in-progress` with a `built` list of AC-S17-01 to 06. Keep S6, S8, S10, S13, S14, S15 and S16 `done` (the user agreed).

## Rules
- **No other test or criterion changes.** If another test fails or looks wrong, stop and report it with the output.
- **No physics changes.** Numbers stay as the criteria say. If anything would change physics results, stop and report: `tests/fixtures/determinism/hashes-tornado.json` isn't re-recorded without the coordinator's say.
- `src/game.ts` doesn't change.

## Checks
First: `npx vitest run tests/acceptance/s17/{plan,engine,determinism,strength,takes,words,endings,replay}.test.ts`, `npm run lint`, `npm run typecheck`. Push as soon as these pass. (`draw` and `flight` tests are PR B's and fail until then.)

Then the full regression (long runs through `npm run test:frozen`, as tracked background tasks): `npm run test:coverage` (lines at least 80%), `npm run trace`, `npm run test:determinism`, `CI=true npm run -s test:acceptance`, `npm run test:e2e`, and `sh tests/acceptance/s17/compare-size.sh` (commit first; report both byte counts).

## Report
Send the coordinator a short message (`send_message`) when you first push, and again when the regression ends: the full SHA, each check with passed, failed and skipped, both sizes, and anything to look at. Don't report a result you didn't see.

Plain English, US spelling, "you" for the player. Never describe the solutions of levels 9 and 10: the repository is public.
