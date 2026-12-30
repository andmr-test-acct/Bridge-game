# Sandbox: where things are

For the sandbox coordinator (branch `claude/modest-babbage-mbzc29`). Updated 30 December 2026.

**What's left to do is on the backlog board, not here** (`CLAUDE.md`, "The backlog"). Sandbox cards have `owner: sandbox`.

## To resume
1. Read `CLAUDE.md`, then [COORDINATOR.md](COORDINATOR.md) (your job and rules).
2. Read your cards in `now`, `waiting` and `next`. The board has the order.
3. Read [decisions.md](decisions.md) only for what you need.

## State
- **Coordinator chat: `session_017SqYseJg8z2hTkeAdzVsSb`** (took over 2026-12-30 from `session_017SqYsd1gu4ydpbbEQenC8p`; the campaign coordinator has been told). B-036 and B-077 are in `now`: looking into both, nothing built until the user says yes.
- **S10, the snowstorm, is merged and published** (2026-12-29): [#180](https://github.com/andmr-test-acct/Bridge-game/pull/180) the engine, [#181](https://github.com/andmr-test-acct/Bridge-game/pull/181) the screen, drawing and avalanche (`3b891ae0`). Single file 584,304 bytes of 650,000. Card B-031 done. Its history is in [sandbox-s10.md](../history/sandbox-s10.md).
- **S17, the tornado, is merged and published** (2026-12-30): #185 the engine, [#187](https://github.com/andmr-test-acct/Bridge-game/pull/187) the button and drawing (`7e6e822`). Single file 635,104 bytes of 650,000. **Waiting for the user's play-test** (AC-S17-13, `tests/acceptance/s17/manual.md`; card B-074). History: [sandbox-s17.md](../history/sandbox-s17.md).
- **B-036 is merged** (2026-12-30): [#189](https://github.com/andmr-test-acct/Bridge-game/pull/189), `46273074`, +218 bytes, single file 635,694 of 650,000. Card done; the campaign coordinator has been told.
- **Next: discuss B-077, then B-097, with the user** (they asked for this order: talk first, nothing built).
- **B-077 waits** (card `waiting`): the user asked to discuss it and B-097 after B-036. **Nothing built.**
- **B-077 and B-036 are with the user** (2026-12-30): proposals shown, **nothing built**. Ask about B-077 first, then B-036.
  - **B-077 proposal:** the tag says why it's an estimate (no other layout change; Destroy it only). On All the forces with a moment to go back to: "Estimate · How hard? shows the disaster". After a change to the bridge: "Estimate · you changed the bridge". After close and reopen: "Estimate · you closed the disaster moment". Otherwise unchanged. Longest is 323 px, one line at 1024 × 768 touch, 1280 × 720 and 1366 × 768 (DejaVu Sans, 14 px; strip height unchanged). Needs a dated revision of AC-S4-08.
  - **B-036 proposal:** clip the monster's body to the bank's real outline below road level (`clipToGap` in `src/render/monster.ts`: an even-odd clip over `drawnBanks`, points capped at road height, so High rocks' cliffs stay as now). Tried on the four ready bridges and the starter: only the starter's sloped walls differ, and only with Rift.
- **B-034 is closed** (2026-12-30): the disasters keep their different strengths ([b034-strengths.md](reviews/b034-strengths.md)); the two oddities not explored are on card B-097.
- **B-097 added to this chat** (2026-12-30, the user): after B-077 and B-036. Moved to `next` (two cards are already in `now`). Its card was reworded so the two problems are clear (and sent to the campaign coordinator for B-098, Help). They were left as they are when B-034 closed, so ask what the user wants before looking.
- **B-077:** the user found the three reason labels confusing (2026-12-30). Offered instead: one label, "Without the disaster", in every case.
- **Help and Force Analysis redesign chat** (`session_017SqYsekQhYoYi5goXD1Fj7`, branch `claude/bold-archimedes-f3ne9j`) **reports** that the user approved a direction there on 2026-12-30 (not yet confirmed to this chat; **nothing to build**, no wording, criteria or tests yet). For us: (5) the disaster's forces and end card stay until the bridge changes or another disaster starts, else "Without the disaster" (B-077); (6) raising the strength of the same disaster starts fresh, unless something broke, another disaster was used, or it's snow; (7) cards say what came before; (8) the 100% figure becomes disaster, strength and pieces broken (B-097). Order: 5, Help wording, result lines, 6 to 8, Help elsewhere. That chat drafts all wording (`docs/design/2026-12-help-and-forces-wording.md`); we review it. My reading, not run: 6 covers all 7 measured order cases (same disaster, nothing broken, not snow), if the spot and seed are kept. **Wording reviewed** (their `111225f`, 2026-12-30): 14 changes sent back; no reply needed from the user for that. **It now reports** the wording approved (`0c84d10`, not criteria, tests or code) and hands us the first slice: criteria for keeping the disaster's forces and end card until the bridge changes (B-077), revising AC-S4-08, AC-M23-67 and AC-S10-03 (check AC-S10-11, AC-S17-10). **Waiting for the user's yes here before drafting.** Later slice: rules 6 to 8 (B-097); run the fresh-start rule on the 7 order cases then. Size left for all of it: about 11,400 (their estimate).
- **Bring `main` in before the next PR:** #188 (campaign, B-093 to B-095) merged 2026-12-30 (`24cd995b`), touching `src/game.ts`, `src/app.ts`, `src/ui/input.ts` and two render files. The new campaign coordinator took over the same day.
- Waiting on the user (no action): play-tests B-010, B-011, B-012.
- **How the user likes messages:** plain words, short, **one question at a time**, numbered options with a recommendation. Say what you would notice in the game, not how the code works.
- **Campaign coordinator:** `session_017SqYsfUbDNRs31sU8Zpae7` (branch `claude/modest-pasteur-46ep1k`). Tell it when you open a PR. Its M18d2 shares `src/render/design-renderer.ts` and `src/testing/test-hook.ts` with the sandbox.
- `src/game.ts` doesn't grow with new features (`CLAUDE.md`). The player-facing name of the Destroy section is "Survive".
- Codex works from prompts in `docs/sandbox/` on this branch (`S15-*-prompt.md`). Claude build helpers get the same kind of brief (`S10-*-build-prompt.md`); the user asked for Sonnet for PR B's build.
- **Every merge to `main` publishes the game** to the user's friends.

## Older reports
The build handoffs up to S12 are unchanged in [the history file](../history/sandbox-status-to-2026-12-28.md).
