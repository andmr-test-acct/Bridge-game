# Sandbox: where things are

For the sandbox coordinator (branch `claude/modest-babbage-mbzc29`). Updated 29 December 2026.

**What's left to do is on the backlog board, not here** (`CLAUDE.md`, "The backlog"). Sandbox cards have `owner: sandbox`.

## To resume
1. Read `CLAUDE.md`, then [COORDINATOR.md](COORDINATOR.md) (your job and rules).
2. Read your cards in `now`, `waiting` and `next`. The board has the order.
3. Read [decisions.md](decisions.md) only for what you need.

## State
- **S14, S15 and S16 merged** (PRs #174, #176, #177; S16 is `a1d9e1ff`, 2026-12-29): single file 570,643 bytes of 580,000. Cards B-083, B-071 and B-089 done. The ready-made cable bridge is parked as B-088.
- **Now: B-031 (snowstorm, S10).** Criteria approved (Strong = 0.2, thinnest margin 14%). PR A ([#180](https://github.com/andmr-test-acct/Bridge-game/pull/180)) merged 2026-12-29 as `f8f85dab` (+1,575 of 6,500 bytes; snow not yet in the chooser). PR B's tests approved (no monster ring after a snow cut) and pushed (`ea3e2d33` on `claude/friendly-gates-f1wa0x`). PR B is built (Sonnet helper), reviewed and pushed (`62927f1f` on `claude/friendly-gates-f1wa0x`; +4,911 bytes, 6,486 of 6,500 for both). The avalanche is its own commit (`41d8a623`; revert it to cut). Play-test round 1 done (2026-12-29): the left bank's snow stays; caps wait 0.6 s (drawing only). Head `fecb7250`, +5,067 bytes: 6,642 bytes; **the user raised the share to 6,700** and accepted the 500 px chooser and "Snow!". Round 2 done and pushed (`da7b10c6`, 6,478 of 6,700). The user passed the play-test and approved open and merge: [#181](https://github.com/andmr-test-acct/Bridge-game/pull/181). **Next:** mark ready after the quick job, merge when green and level with `main`, then card B-031 done.
- Also waiting on the user (no action): play-tests B-010, B-011, B-012.
- Rule to remember: once a slice has merged, its size test checks only the overall limit (`tests/support/size.ts`). Codex works from prompts in `docs/sandbox/` on this branch (`S15-*-prompt.md` are the latest pattern).
- **Campaign coordinator is now** `session_017SqYsbqceiozF2LF8PwkF4` (branch `claude/modest-pasteur-46ep1k`), building M27 slice B.
- **Coming from the campaign:** M27 slice B (approved by the user) renames the Destroy section "Survive", opens S14's chooser from Create and Destroy it from Survive, and locks sections until levels 1 and 2 are passed. Not on `main` yet; S14 and S15 are, so check their screens against it when it lands.
- **From the campaign (B-023, 2026-12-29):** shipped builds will stop running the level checker (`validateLevel` in `loadLevel`), so S14 and S15 mustn't rely on it at run time (tell the build chat). Its build frees about 15,000 bytes. Merges take turns: tell the campaign coordinator when you open a PR.
- **Also from the campaign (2026-12-29, relayed as the user's decision for both lanes):** `src/game.ts` shouldn't grow with new features. A new feature gets its own file in `src/game/`, `Game` gets one field for it, callers use `game.<part>.<name>`, no new pass-throughs. It reaches `CLAUDE.md` with their next docs merge. S14 and S15 as approved need no redo; put it in the build chat's brief.
- S1 to S3 are done. S4 to S9, S11 and S12 are merged and published; their play-tests are cards B-007 to B-014.
- **Every merge to `main` publishes the game** to the user's friends.

## Older reports
The build handoffs up to S12 are unchanged in [the history file](../history/sandbox-status-to-2026-12-28.md).
