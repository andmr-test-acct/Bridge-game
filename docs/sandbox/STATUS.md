# Sandbox: where things are

For the sandbox coordinator (branch `claude/modest-babbage-mbzc29`). Updated 30 December 2026.

**What's left to do is on the backlog board, not here** (`CLAUDE.md`, "The backlog"). Sandbox cards have `owner: sandbox`.

## To resume
1. Read `CLAUDE.md`, then [COORDINATOR.md](COORDINATOR.md) (your job and rules).
2. Read your cards in `now`, `waiting` and `next`. The board has the order.
3. Read [decisions.md](decisions.md) only for what you need.

## State
- **Coordinator:** `session_017SqYsbzsWqDLBvHaPYDVh2`, since 2026-12-30. The campaign and Help chats have been told.
- **In progress: Help in Create, Discover and Survive (B-099, S20).** [S20-help-elsewhere.md](../acceptance/S20-help-elsewhere.md) **approved by the user, 2026-12-30** (read its "Notes for the build"). Tests are written (`tests/acceptance/s20/`). The user said yes to the older-test changes (`tests/s20-updates/`: 18 tests in 15 files). **Next: build, only after the campaign's M32 merges** (the campaign will say when). **The user has already said yes to building, the pull request and the merge** (2026-12-30: once you're satisfied the tests are done and the build is ok). Stop and ask only if something needs their decision: over 3,200 bytes, All the forces no longer fitting, or a further change to an approved rule or test. The count sentence follows M32's words ("Estimate: …"). Don't wait for All the forces, but **ask the campaign for its size before asking the user to merge** (on M32 at e44f8aa the rough version is 648,057 bytes: 1,943 left, and 102 over AC-S20-12's 3,000, which the user lets go to 3,200 if needed. If All the forces doesn't fit, the Help chat suggests dropping Edit's Help: the user's choice).
- **S19 (B-097) is merged and published** (2026-12-30): [#193](https://github.com/andmr-test-acct/Bridge-game/pull/193), `ed7b5c9`. A stronger try on an unbroken bridge starts fresh, and the cards name what came before. Single file **640,988 of 650,000** (9,012 left, shared with the campaign). Also in it: the M30 and M31 size tests now check only the overall limit.
- **Also merged since the last handoff:** B-036 (#189) and S18, B-077 (#190). Their record is in [sandbox-s18-s19.md](../history/sandbox-s18-s19.md).
- **Waiting on the user (no action):** play-tests B-074 (tornado), B-010, B-011, B-012.
- **Chats:** campaign coordinator `session_017SqYsfUbDNRs31sU8Zpae7` (branch `claude/modest-pasteur-46ep1k`); Help and Force Analysis redesign `session_017SqYsekQhYoYi5goXD1Fj7`. The user asks for wording and criteria to be run past the Help chat before the next step.
- **How the user likes messages:** plain words, short, **one question at a time**, numbered options with a recommendation. Say what you would notice in the game, not how the code works.
- `src/game.ts` doesn't grow with new features (`CLAUDE.md`). The player-facing names are "Build it" (Sandbox) and "Destroy it" / "Survive".
- `npm run test:frozen -- test:acceptance --only S4,S19` runs the last commit only, and takes no second `--`.
- **Every merge to `main` publishes the game** to the user's friends.

## Older reports
The build handoffs up to S12 are unchanged in [the history file](../history/sandbox-status-to-2026-12-28.md).
