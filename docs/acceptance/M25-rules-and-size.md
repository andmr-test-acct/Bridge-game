# M25: building rules on load, and a smaller game file

**Status:** draft, 2026-12-28; waiting for your approval. Backlog cards B-026 and B-023, built and merged together. Design notes: `docs/architecture/2026-12-building-rules.md` and `2026-12-size-cuts.md`, where every figure was measured.

## Decisions (recommended: a in all four)
1. **A saved bridge that breaks a building rule.** a: it opens, says what's wrong, and Test waits until it's fixed. Nothing is deleted. b: it runs, but earns no stars. c: the level opens empty and a hidden copy is kept.
2. **Stars and bests already earned with such a bridge.** a: keep them. b: take them back.
3. **Sandbox saves that break a rule.** a: keep refusing them, as agreed in S1, now also doubled pieces and pieces of no length. b: open them for repair, as in 1a.
4. **Making the file smaller.** a: leave the level checker and the test-only functions out of the shipped builds (15,093 bytes; no approved test changes). b: a, and a second minifier, Terser (about 8,000 more; changes one approved test, adds a dependency, needs every test run). If players can ever load level files, the checker (13,771 bytes) has to come back.

The Destroy it clean-up (511 bytes) is left until those files next change.

## Building rules (B-026)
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
- **AC-M25-11** `[Logic]`. With both parts in, the single file is at least **13,000 bytes** smaller than `main` before them, and within 580,000.

## Your check
- **AC-M25-12** `[Manual]`. You play a few levels and a Sandbox bridge: nothing should look or behave differently.
