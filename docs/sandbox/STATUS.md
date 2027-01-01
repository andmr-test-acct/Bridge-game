# Sandbox: where things are

For the sandbox coordinator (branch `claude/modest-babbage-mbzc29`). Updated 30 December 2026.

**What's left to do is on the backlog board, not here** (`CLAUDE.md`, "The backlog"). Sandbox cards have `owner: sandbox`.

## To resume
1. Read `CLAUDE.md`, then [COORDINATOR.md](COORDINATOR.md) (your job and rules).
2. Read your cards in `now`, `waiting` and `next`. The board has the order.
3. Read [decisions.md](decisions.md) only for what you need.

## State
- **Coordinator:** `session_017SqYsbzsWqDLBvHaPYDVh2`, since 2026-12-30. The campaign and Help chats have been told.
- **Merged: Help in Create, Discover and Survive (B-099, S20),** PR #195, `main` 129312d, 648,005 bytes (1,995 under the limit). **Owed:** the user's play-test on a laptop and an iPad (AC-S20-13). No PR open. M33 (All the forces in plain words, campaign) is merged too (#196, `main` d36222e, 648,107 bytes).
- **Merged: PR #199** (`main` c7b577f, 2026-12-31): documentation review fixes; S4, S5, S9 and S17 are `done` (the user played them). No PR open. On `main`, this file is only a pointer here: keep this branch's copy when merging.
- **Campaign's B-035 (Marsh soil 28 kN), my part: waiting for the user.** Checked `claude/modest-pasteur-46ep1k` 553783c: the re-records are right (only `wrong/marsh` in `hashes.json` and `marsh/extreme` in `hashes-snow.json`). Fails there: AC-S10-04 F8 (Marsh's solution holds 1.05 times Extreme with the car, F8 asks 1.10); **AC-S9-04 F2** (a Strong rock fall cuts it in 4 of 60 tries, seeds 1 to 20; none at 30 kN; even 1.2 kg rocks do); and the `hashes.json` digest in S5-01, S9-01, S10-01 and S17-01 (S8-02 already updated). The campaign is also giving Marsh a new engineer's bridge, so F8 and F2 must be measured on that. **Recommended to the user:** keep F8, require the new bridge to pass F2, F7 and F8, and update the four digests with S8-02's. On their yes: patch in `tests/s10-updates/` with a note for the campaign. Campaign's handoff names its chat `session_017SqYscoaeCzg2mSHnkPqW3`.
- **S19 (B-097) is merged and published** (2026-12-30): [#193](https://github.com/andmr-test-acct/Bridge-game/pull/193), `ed7b5c9`. A stronger try on an unbroken bridge starts fresh, and the cards name what came before. Single file **640,988 of 650,000** (9,012 left, shared with the campaign). Also in it: the M30 and M31 size tests now check only the overall limit.
- **Also merged since the last handoff:** B-036 (#189) and S18, B-077 (#190). Their record is in [sandbox-s18-s19.md](../history/sandbox-s18-s19.md).
- **Waiting on the user (no action):** play-tests B-010, B-011, B-012.
- **Chats:** campaign coordinator `session_017SqYsdWeSvpZQvSeohHxVg` (branch `claude/modest-pasteur-46ep1k`); Help and Force Analysis redesign `session_017SqYsekQhYoYi5goXD1Fj7`. The user asks for wording and criteria to be run past the Help chat before the next step.
- **How the user likes messages:** plain words, short, **one question at a time**, numbered options with a recommendation. Say what you would notice in the game, not how the code works.
- `src/game.ts` doesn't grow with new features (`CLAUDE.md`). The player-facing names are "Build it" (Sandbox) and "Destroy it" / "Survive".
- `npm run test:frozen -- test:acceptance --only S4,S19` runs the last commit only, and takes no second `--`.
- **Every merge to `main` publishes the game** to the user's friends.

## Older reports
The build handoffs up to S12 are unchanged in [the history file](../history/sandbox-status-to-2026-12-28.md).
