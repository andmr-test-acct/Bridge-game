# Sandbox: where things are

For the sandbox coordinator (branch `claude/modest-babbage-mbzc29`). Updated 29 December 2026.

**What's left to do is on the backlog board, not here** (`CLAUDE.md`, "The backlog"). Sandbox cards have `owner: sandbox`.

## To resume
1. Read `CLAUDE.md`, then [COORDINATOR.md](COORDINATOR.md) (your job and rules).
2. Read your cards in `now`, `waiting` and `next`. The board has the order.
3. Read [decisions.md](decisions.md) only for what you need.

## State
- **New coordinator chat since 2026-12-29** (`session_017SqYsd1gu4ydpbbEQenC8p`); the campaign coordinator has been told.
- **S10, the snowstorm, is merged and published** (2026-12-29): [#180](https://github.com/andmr-test-acct/Bridge-game/pull/180) the engine, [#181](https://github.com/andmr-test-acct/Bridge-game/pull/181) the screen, drawing and avalanche (`3b891ae0`). Single file 584,304 bytes of 650,000. Card B-031 done. Its history is in [sandbox-s10.md](../history/sandbox-s10.md).
- **Now: the tornado, S17 (card B-074).** [Criteria](../acceptance/S17-tornado.md) approved by the user 2026-12-30. Failing tests are on this branch (`tests/acceptance/s17/`, `tests/s17-updates/`), with the S17 "planned" line, CI group h and the hook helper. **Codex builds PR A** (the user, 2026-12-30), from [S17-a-build-prompt.md](S17-a-build-prompt.md), on `codex/sb-s17-build`; it pushes a working version early, then runs the full regression. Work in progress pushed (`3380329`). The coordinator checked Codex's four test corrections (`docs/sandbox/S17-a-test-questions.md` on that branch): all are mistakes in the tests; **recommended, waiting for the user's yes**. Codex asked about a second type-only helper change, the 12 m/s limit and the calibration formula (latest local commit `8d9c946`, not pushed). The temporary engine is saved for it at `reviews/s17-calibration-engine.patch`. Coordinator's finding: that lift formula (load at the centroid, speed fade at the load point) makes the three timing tests pass in Codex's build but then fails repeated-tornado tests, so Codex keeps what meets the rules and reports its own times. The speed test (`engine.test.ts`, 12.5 m/s on node speeds) may ask more than the criterion. **Review of `ef77ee7` (2026-12-30):** tests changed only as approved; lint and typecheck pass; 240 of 243 S17 logic tests pass, all strength rules included; PR A is +3,784 bytes (3,216 left of 7,000: PR B is likely to go over). Three fail on the temporary engine's numbers (starter cut 4.12 s not 4.08; Low rider first break 6.08 not 6.62; test-only free piece 13.8 m/s, bound 12.5): **the user agreed to update them (2026-12-30); sent to Codex with the merge of `main`.** Should-fix: the "off its bank" words are a string replace in `destroy-room.ts`. Waiting for Codex's full regression; then merge `main` in and open the PR. The build branch must start from `main` and take only the S17 files and dated notes from here (this branch's `docs/design` fails lint). The user's vision says "Typhoon"; they meant a tornado. No fire card. The user likes **one plain question at a time**. **Codex is unavailable (2026-12-30): a Claude chat is finishing PR A** on `claude/bridge-s17-build` from `ef77ee7`, with [S17-a-finish-prompt.md](S17-a-finish-prompt.md). Wait for its message, review, then ask the user about the PR. Codex should stop work on the tornado when it's back. It pushed `44f1a7c` (251 of 252 quick tests); the user agreed the last bound, sent to it; its full regression is running.
- **For the build brief:** unprobed test expectations (starter at Severe: break after the pick-up, and road cut before the break with traffic off; the heavy-truck quake-then-tornado case): a failure may be the fixture, not the build. The tests add `getDrawOrder()` entries 'tornado-body' and 'tornado'. The sideways pull and speed fade are tested loosely.
- **B-019** ("Try it in the sandbox", S7b) is still next by rank; not started.
- Waiting on the user (no action): play-tests B-010, B-011, B-012.
- **Done on this branch, goes in the next sandbox pull request:** S6, S8, S10, S13, S14, S15 and S16 marked "done" in `tests/milestones.json`, and their `built` lists removed (the last commit that touches that file). Their logic tests pass (399).
- **Campaign coordinator:** `session_017SqYsd4qf1s5vFGn4NshxF` (branch `claude/modest-pasteur-46ep1k`). Tell it when you open a PR. Its M18d2 shares `src/render/design-renderer.ts` and `src/testing/test-hook.ts` with the sandbox.
- `src/game.ts` doesn't grow with new features (`CLAUDE.md`). The player-facing name of the Destroy section is "Survive".
- Codex works from prompts in `docs/sandbox/` on this branch (`S15-*-prompt.md`). Claude build helpers get the same kind of brief (`S10-*-build-prompt.md`); the user asked for Sonnet for PR B's build.
- **`main` is `7a8a3a8` (M28, PR #183), about 614,500 bytes.** It changed `ci.yml`, `tests/milestones.json` and `ci-workflow.test.ts`, which S17 also changes: merge `main` into `codex/sb-s17-build` before its PR.
- **Every merge to `main` publishes the game** to the user's friends.

## Older reports
The build handoffs up to S12 are unchanged in [the history file](../history/sandbox-status-to-2026-12-28.md).
