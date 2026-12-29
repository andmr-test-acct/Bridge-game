# Sandbox: where things are

For the sandbox coordinator (branch `claude/modest-babbage-mbzc29`). Updated 29 December 2026.

**What's left to do is on the backlog board, not here** (`CLAUDE.md`, "The backlog"). Sandbox cards have `owner: sandbox`.

## To resume
1. Read `CLAUDE.md`, then [COORDINATOR.md](COORDINATOR.md) (your job and rules).
2. Read your cards in `now`, `waiting` and `next`. The board has the order.
3. Read [decisions.md](decisions.md) only for what you need.

## State
- **S13 merged** as PR #169 (`cdf1eddf`, single file 560,105 bytes); cards B-072, B-073, B-016 done.
- **S14 merged** as PR #174 (`91ec069d`, 2026-12-29): six sites (first is **Ravine**, sixth **High rocks**), single file 565,388 bytes of 580,000; card B-083 done. The cable bridge is parked as B-088.
- **Now: B-071 (S15, ready-made bridges to destroy).** Criteria approved 2026-12-29 (`docs/acceptance/S15-ready-bridges.md`, on `main`). Tests not written yet. Rule to remember: once a slice has merged, its size test checks only the overall limit (`tests/support/size.ts`).
- **S15 built by Codex and reviewed 2026-12-29** ([review](reviews/s15-build-review-1.md)): `claude/friendly-gates-f1wa0x` at `54985417`, 570,284 bytes. Play-test liked; renamed to The mantis and The cricket; B-071 `waiting` for the merge yes. New: B-089 (suggest a heavier vehicle), S16: criteria drafted (`docs/acceptance/S16-heavier-vehicle.md` on this branch), waiting on the user. The user asked for a **test writer agent** on it once approved and S15 is on `main`; move the criteria to the dev branch then. **Next:** the user's play-test (AC-S15-09), then ask before the PR and merge; tell the campaign coordinator (it also changes four imports in `src/levels/`).
- **Campaign coordinator is now** `session_017SqYsbqceiozF2LF8PwkF4` (branch `claude/modest-pasteur-46ep1k`), building M27 slice B.
- **Coming from the campaign:** M27 slice B (approved by the user) renames the Destroy section "Survive", opens S14's chooser from Create and Destroy it from Survive, and locks sections until levels 1 and 2 are passed. Built after S14 (now merged); check S15's screens against it.
- **From the campaign (B-023, 2026-12-29):** shipped builds will stop running the level checker (`validateLevel` in `loadLevel`), so S14 and S15 mustn't rely on it at run time (tell the build chat). Its build frees about 15,000 bytes. Merges take turns: tell the campaign coordinator when you open a PR.
- **Also from the campaign (2026-12-29, relayed as the user's decision for both lanes):** `src/game.ts` shouldn't grow with new features. A new feature gets its own file in `src/game/`, `Game` gets one field for it, callers use `game.<part>.<name>`, no new pass-throughs. It reaches `CLAUDE.md` with their next docs merge. S14 and S15 as approved need no redo; put it in the build chat's brief.
- S1 to S3 are done. S4 to S9, S11 and S12 are merged and published; their play-tests are cards B-007 to B-014.
- Single file: 558,109 bytes at `5840e511` (M18c); the limit is 580,000.
- **Every merge to `main` publishes the game** to the user's friends.

- PR 168 is merged: follow `CLAUDE.md` (four new section names, US spelling).

## Older reports
The build handoffs up to S12 are unchanged in [the history file](../history/sandbox-status-to-2026-12-28.md).
