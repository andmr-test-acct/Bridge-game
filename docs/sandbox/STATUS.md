# Sandbox: where things are

For the sandbox coordinator (branch `claude/modest-babbage-mbzc29`). Updated 28 December 2026.

**What's left to do is on the backlog board, not here** (`CLAUDE.md`, "The backlog"). Sandbox cards have `owner: sandbox`.

## To resume
1. Read `CLAUDE.md`, then [COORDINATOR.md](COORDINATOR.md) (your job and rules).
2. Read your cards in `now`, `waiting` and `next`. The board has the order.
3. Read [decisions.md](decisions.md) only for what you need.

## State
- **S13 merged** as PR #169 (`cdf1eddf`, single file 560,105 bytes); cards B-072, B-073, B-016 done.
- **Now: B-083 (S14, more sites in Create), then B-071 (S15, ready-made bridges to destroy).** Criteria drafted (`docs/acceptance/S14-more-sites.md`, `S15-ready-bridges.md` on `claude/friendly-gates-f1wa0x`), **approved 2026-12-29** (every recommendation). S14's tests written; both follow-up questions settled 2026-12-29 (five toolbar criteria revised; AC-S14-10 Continue remembers the site). **S14 built and reviewed 2026-12-29** (`claude/friendly-gates-f1wa0x` at `62d37aff`, single file 549,844, +2,346 of 2,600). Play-test file sent; B-083 `waiting`. Both fixes agreed and pushed (three test mistakes; AC-M25-11 now only the overall limit; branch at `6d302026`). **Play-test (2026-12-29, iPad):** extra tap, piers, low supports and saving fine; **the site thumbnails must change** (options sent; they draw no supports or pier places and each site is scaled to fill). A strong Wide river bridge standing through extreme monster is physics, noted on B-034. **The first site becomes "Ravine"** (the user, 2026-12-29; ID `sandbox` stays; Continue will read "Sandbox · Ravine"). **Mock-up of the new pictures sent** (all five at one scale, picture above the words, three columns; supports, pier spots, soft ground). It measured +1,530 bytes (S14 3,876 in all, allowance 2,600). **Waiting:** their yes to the mock-up, to raising AC-S14-08 to 4,200 and to revising the criteria and tests that say "Sandbox" for this site. Then a build step, the play-test file again, and the PR. **The user also wants a sixth site for cables, with high rock anchors** (2026-12-29). Proposed: "High rocks", a new ground matching no campaign level, every material (steel can still do a cable's job); allowance then 5,000. Waiting for their answer. Then the PR (with their yes; tell the campaign coordinator), and S15's tests.
- **From the campaign (B-023, 2026-12-29):** shipped builds will stop running the level checker (`validateLevel` in `loadLevel`), so S14 and S15 mustn't rely on it at run time (tell the build chat). Its build frees about 15,000 bytes. Merges take turns: tell the campaign coordinator when you open a PR.
- **Also from the campaign (2026-12-29, relayed as the user's decision for both lanes):** `src/game.ts` shouldn't grow with new features. A new feature gets its own file in `src/game/`, `Game` gets one field for it, callers use `game.<part>.<name>`, no new pass-throughs. It reaches `CLAUDE.md` with their next docs merge. S14 and S15 as approved need no redo; put it in the build chat's brief.
- S1 to S3 are done. S4 to S9, S11 and S12 are merged and published; their play-tests are cards B-007 to B-014.
- Single file: 558,109 bytes at `5840e511` (M18c); the limit is 580,000.
- **Every merge to `main` publishes the game** to the user's friends.

- PR 168 is merged: follow `CLAUDE.md` (four new section names, US spelling).

## Older reports
The build handoffs up to S12 are unchanged in [the history file](../history/sandbox-status-to-2026-12-28.md).
