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
- **S18 (B-077) merged and published** (2026-12-30): [#190](https://github.com/andmr-test-acct/Bridge-game/pull/190) `d166294`, +686 bytes (636,380 of 650,000). The disaster's card and moment stay until the bridge changes. Card done; main lane told. **Next in this lane:** B-097 (stacked disasters and the card wording, the Help chat's rules 6 to 8), after Help and the result lines. Keep the run itself, not a copy of its card (B-097's slice needs its history). Wording: Help and Force Analysis redesign chat (`session_017SqYsekQhYoYi5goXD1Fj7`, branch `claude/bold-archimedes-f3ne9j`). B-097 is a later slice, after Help and the result lines; run the fresh-start rule on the 7 order cases then. Since then the campaign merged #191 (M30, new Help), `65d916d`: **single file 639,389, 10,611 left**; bring `main` in before any new work.
- **S19 (B-097): tests written, ready to build** (rules approved 2026-12-30). On `claude/laughing-bell-mftit0` (`078dc8e`): `docs/acceptance/S19-stacked-disasters.md`, `tests/acceptance/s19/` (27 fail and 7 guards pass on `main` `dca1f1f`), and `tests/s19-updates/` (apply when building). A rough version passes them all with every disaster test; it added 1,632 bytes (limit +2,200; `main` 639,563). Next: ask the user to build. After that: Help in Create, Discover and Survive (section 6 of the Help chat's design doc), built after M32; have the campaign check the Discover part.
- **Bring `main` in before the next PR:** #188 (campaign, B-093 to B-095) merged 2026-12-30 (`24cd995b`), touching `src/game.ts`, `src/app.ts`, `src/ui/input.ts` and two render files. The new campaign coordinator took over the same day.
- Waiting on the user (no action): play-tests B-010, B-011, B-012.
- **How the user likes messages:** plain words, short, **one question at a time**, numbered options with a recommendation. Say what you would notice in the game, not how the code works.
- **Campaign coordinator:** `session_017SqYsfUbDNRs31sU8Zpae7` (branch `claude/modest-pasteur-46ep1k`). Tell it when you open a PR. Its M18d2 shares `src/render/design-renderer.ts` and `src/testing/test-hook.ts` with the sandbox.
- `src/game.ts` doesn't grow with new features (`CLAUDE.md`). The player-facing name of the Destroy section is "Survive".
- Codex works from prompts in `docs/sandbox/` on this branch (`S15-*-prompt.md`). Claude build helpers get the same kind of brief (`S10-*-build-prompt.md`); the user asked for Sonnet for PR B's build.
- **Every merge to `main` publishes the game** to the user's friends.

## Older reports
The build handoffs up to S12 are unchanged in [the history file](../history/sandbox-status-to-2026-12-28.md).
