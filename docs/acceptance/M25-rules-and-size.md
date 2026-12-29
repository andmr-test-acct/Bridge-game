# M25: a smaller game file

**Status:** approved 2026-12-29 (the user: only the smaller file for now, with choice a of decision 4), merged the same day (PR #171). Backlog card B-023. Design note: `docs/architecture/2026-12-size-cuts.md`, where the figures were measured. The building-rules part (B-026) is put off.

## Decisions (the user, 2026-12-29)
4. **Making the file smaller: a.** Leave the level checker and the test-only functions out of the shipped builds. No approved test changes. If players can ever load level files, the checker (13,771 bytes) has to come back.

Not now: Terser (about 8,000 bytes more) and the Destroy it clean-up (511 bytes). Decisions 1 to 3 belong to the building rules and aren't decided.

## Building rules (B-026): put off 2026-12-29, not approved, not built
No player can reach this gap today without editing browser storage. It matters once bridges move between sections or a rule gets tighter.

- **AC-M25-01** `[Logic]`. One check covers every building rule. It names the rule and the first part that breaks it, and passes a legal bridge. A piece at its limit plus 0.5e-9 m passes; plus 2e-9 m fails.
- **AC-M25-02** `[Logic]`. It agrees with the editor: every bridge made by a fixed-seed run of random building presses passes, and so does every bundled reference.
- **AC-M25-03** `[Logic]`. A saved bridge that breaks a rule still opens whole, on a level, in free build and through Continue. Opening it writes nothing to the save.
- **AC-M25-04** `[Browser]`. A notice says what's wrong: "This saved bridge breaks a building rule: a Road piece is over 2 m. Change or delete it to test." It covers no button, names one problem at a time and goes when the last is fixed. *(Its width isn't measured in the test font yet.)*
- **AC-M25-05** `[Logic]` + `[Browser]`. Test starts no run while a rule is broken, by button or key. Once fixed, it runs and scores as usual.
- **AC-M25-06** `[Logic]`. Stars, badges, hints and best bridges stay as they were.
- **AC-M25-07** `[Logic]`. Old saves still work: a Soft ground bridge with its own joint where an anchor now is gets no notice.
- **AC-M25-08** `[Logic]`. A Sandbox save with a doubled piece or one of no length is refused with a reason and left unchanged. *(Adds to AC-S1-04.)*

## Smaller file (B-023)
- **AC-M25-09** `[Logic]`. The single file and the hosted build don't contain the level checker or the functions only tests call.
- **AC-M25-10** `[Logic]`. Tests, tools, the dev server and the test build still check every level: a broken level still fails.
- **AC-M25-11** `[Logic]`. The single file is at least **13,000 bytes** smaller than the `main` it's built on, and within 580,000. *Built: 547,498, down 15,079 from `main` at 771f2a0 (562,577).*
  - *Revised 2026-12-29 (the user agreed: the cap left 2,079 bytes for any later work):* M25 has merged, so only the overall limit is checked.

## Your check
- **AC-M25-12** `[Manual]`. You play a few levels and a Sandbox bridge: nothing should look or behave differently.
