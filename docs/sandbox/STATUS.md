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
- **Now: the tornado, S17 (card B-074)**, started 2026-12-29 at the user's request. The draft [S17-tornado.md](../acceptance/S17-tornado.md) holds the user's answers (decisions.md, 2026-12-30) and re-measured strengths, but is **not approved**. Still to ask, **one plain question at a time** (they found a table confusing): (1) the replay is 16 to 27 s, not the "up to 20" they were told; (2) what the "Watch" button shows after a held run that lost a vehicle; (3) approval of the settled points, the criteria and the dated notes to earlier criteria. The user's vision says "Typhoon"; they meant a tornado. No fire card.
- **B-019** ("Try it in the sandbox", S7b) is still next by rank; not started.
- Waiting on the user (no action): play-tests B-010, B-011, B-012.
- **Approved, not done:** mark S6, S8, S10, S13, S14, S15 and S16 "done" in `tests/milestones.json`, in the next sandbox pull request.
- **Campaign coordinator:** `session_017SqYsd4qf1s5vFGn4NshxF` (branch `claude/modest-pasteur-46ep1k`). Tell it when you open a PR. Its M18d2 shares `src/render/design-renderer.ts` and `src/testing/test-hook.ts` with the sandbox.
- `src/game.ts` doesn't grow with new features (`CLAUDE.md`). The player-facing name of the Destroy section is "Survive".
- Codex works from prompts in `docs/sandbox/` on this branch (`S15-*-prompt.md`). Claude build helpers get the same kind of brief (`S10-*-build-prompt.md`); the user asked for Sonnet for PR B's build.
- **Every merge to `main` publishes the game** to the user's friends.

## Older reports
The build handoffs up to S12 are unchanged in [the history file](../history/sandbox-status-to-2026-12-28.md).
