# Sandbox: where things are

For the sandbox coordinator (branch `claude/modest-babbage-mbzc29`). Updated 29 December 2026.

**What's left to do is on the backlog board, not here** (`CLAUDE.md`, "The backlog"). Sandbox cards have `owner: sandbox`.

## To resume
1. Read `CLAUDE.md`, then [COORDINATOR.md](COORDINATOR.md) (your job and rules).
2. Read your cards in `now`, `waiting` and `next`. The board has the order.
3. Read [decisions.md](decisions.md) only for what you need.

## State
- **S13 merged** as PR #169 (`cdf1eddf`, single file 560,105 bytes); cards B-072, B-073, B-016 done.
- **Now: B-083 (S14, more sites in Create), then B-071 (S15, ready-made bridges to destroy).** Criteria drafted (`docs/acceptance/S14-more-sites.md`, `S15-ready-bridges.md` on `claude/friendly-gates-f1wa0x`), **approved 2026-12-29** (every recommendation). S14's tests written; both follow-up questions settled 2026-12-29 (five toolbar criteria revised; AC-S14-10 Continue remembers the site). **S14 built and reviewed 2026-12-29** (`claude/friendly-gates-f1wa0x` at `62d37aff`, single file 549,844, +2,346 of 2,600). Play-test file sent; B-083 `waiting`. Both fixes agreed and pushed (three test mistakes; AC-M25-11 now only the overall limit; branch at `6d302026`). **Play-test (2026-12-29, iPad):** extra tap, piers, low supports and saving fine; **the site thumbnails must change** (options sent; they draw no supports or pier places and each site is scaled to fill). A strong Wide river bridge standing through extreme monster is physics, noted on B-034. **The first site becomes "Ravine"** (the user, 2026-12-29; ID `sandbox` stays; Continue will read "Sandbox · Ravine"). **Approved 2026-12-29 ("Option 1. Build it"):** Ravine, the mock-up's pictures, a sixth site **High rocks** (22 m, rocks 9 m up, every material), 5,000 bytes. **Built and reviewed 2026-12-29** (`claude/friendly-gates-f1wa0x`, single file 552,079, +4,581 of 5,000; `docs/sandbox/reviews/s14-build-review-2.md`). Second play-test file sent; B-083 `waiting`. **`main` (M26, `6fb4422`) merged in** and pushed: 565,388 bytes (+4,567 over `main`; 14,612 left of 580,000); affected tests pass except **AC-M24-09** (a fixed ceiling of 562,605; recommended to the user: overall limit only). **Play-test passed; PR #174 open and ready (2026-12-29), the user approved merging when full checks pass.** After the merge: B-083 done, check the Pages deploy. **Then S15** (B-071, four bridges as approved; tests not written yet). A ready-made cable bridge at High rocks was wanted, then parked as B-088 (design unsolved). Rule to remember: once a slice has merged, its size test checks only the overall limit (`tests/support/size.ts`).
- **S15 goes to Codex** (the user, 2026-12-29): separate tests and build chats, the coordinator reviews. Tests prompt: [S15-tests-prompt.md](S15-tests-prompt.md), to paste once PR #174 is merged; then review `codex/sb-s15-tests`.
- **Coming from the campaign:** M27 slice B (approved by the user) renames the Destroy section "Survive", opens S14's chooser from Create and Destroy it from Survive, and locks sections until levels 1 and 2 are passed. Built after S14 merges; check S15's screens against it.
- **From the campaign (B-023, 2026-12-29):** shipped builds will stop running the level checker (`validateLevel` in `loadLevel`), so S14 and S15 mustn't rely on it at run time (tell the build chat). Its build frees about 15,000 bytes. Merges take turns: tell the campaign coordinator when you open a PR.
- **Also from the campaign (2026-12-29, relayed as the user's decision for both lanes):** `src/game.ts` shouldn't grow with new features. A new feature gets its own file in `src/game/`, `Game` gets one field for it, callers use `game.<part>.<name>`, no new pass-throughs. It reaches `CLAUDE.md` with their next docs merge. S14 and S15 as approved need no redo; put it in the build chat's brief.
- S1 to S3 are done. S4 to S9, S11 and S12 are merged and published; their play-tests are cards B-007 to B-014.
- Single file: 558,109 bytes at `5840e511` (M18c); the limit is 580,000.
- **Every merge to `main` publishes the game** to the user's friends.

- PR 168 is merged: follow `CLAUDE.md` (four new section names, US spelling).

## Older reports
The build handoffs up to S12 are unchanged in [the history file](../history/sandbox-status-to-2026-12-28.md).
