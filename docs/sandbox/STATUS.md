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
- **Now: the tornado, S17 (B-074).** Criteria: [S17-tornado.md](../acceptance/S17-tornado.md). **PR A (the engine) merged 2026-12-30: #185, `6be33a3`; `main` is 630,415 bytes.** **PR B (screen and drawing): Codex builds it** on `codex/sb-s17b-build` with [S17-b-build-prompt.md](S17-b-build-prompt.md). First push `b9c01bf` reviewed: test edits = the approved patch; lint, typecheck, quick tests pass. **New SHA `075a6ea` reviewed: ready for its PR.** Changes as agreed; merges `main` cleanly (not merged by Codex: use update-branch on the PR); 1,187 quick tests and 44 S17 screen tests pass; 635,104 bytes (S17 8,437 of 8,500). Codex's full regression not reported (CI runs it). Campaign asked to review the shared files. **Draft PR [#187](https://github.com/andmr-test-acct/Bridge-game/pull/187) opened** (user's yes), `main` brought in (`d1d1260`); watching. The user also got a trial copy of the game to play. Marked ready, full checks running. **The user said to merge it once they pass** (behind `main` by 0, `merge_method=merge` with the head SHA); then tell the campaign coordinator, update the card B-074 and ask for the play-test. After the merge: the play-test (AC-S17-13, `tests/acceptance/s17/manual.md`).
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
