# One size plan for both lanes

<<<<<<< HEAD
**Proposal, 2026-12-25. Kept by the campaign coordinator; refreshed after every merge.** Bytes of the single offline file. Refreshed 2026-12-26: `main` is 469,813 (d431892). **With every share used in full, M18c would reach 532,413, which is 1,413 over 531,000: look again before M18c (the user agreed).** From row 7 on, the totals below are the old ones. Limit on `main` today: **470,000** (`tests/support/size.ts`). **The user chose 531,000 on 2026-12-25;** it reaches `main` just before the toolbar.
=======
**Proposal, 2026-12-25. Kept by the campaign coordinator; refreshed after every merge.** Bytes of the single offline file. `main` is now 459,356 (13d5842): add 67 to every running total. Limit on `main` today: **470,000** (`tests/support/size.ts`). **The user chose 531,000 on 2026-12-25;** it reaches `main` just before the toolbar.
>>>>>>> origin/main
**How it's measured:** `main` 9209742 for row 0 and 3deb568 (459,289, row 1 merged) since, `npm run build:single`. *M* = measured, *R* = a rough working version, *E* = estimate from a trial or a plan, *G* = a guess, nothing to go on yet.

| Order | What | Lane | Low | High | Kind | Running total, low | High |
|---|---|---|---|---|---|---|---|
| 0–1 | `main` with Clear and honest | Campaign | 459,289 | 459,289 | M | 459,289 | 459,289 |
<<<<<<< HEAD
| 2 | Force Analysis, simple view (merged 2026-12-26, #134; with the 67 bytes of #132) | Campaign | 10,524 | 10,524 | M | 469,813 | 469,813 |
| 3 | Toolbar, H+ Light, with "stretched" (approved; limit 13,000 since 2026-12-26) | Campaign | 12,000 | 13,000 | R, 13,993 before tidying | 481,813 | 482,813 |
| 4 | Phase 1 of the disasters: engine, earthquake, Destroy it, endings and replay, landing, starter, "Try it in the sandbox" | Sandbox | 26,000 | 29,000 | R, 26,074 ¹ | 507,813 | 511,813 |
| 5 | Giant monster (share approved 2026-12-26, 1,000 of it from row 4) | Sandbox | 5,000 | 5,000 | E | 512,813 | 516,813 |
| 6 | **M18c** | Campaign | 15,600 | 15,600 | E | 528,413 | 532,413 |
=======
| 2 | Force Analysis, simple view (Codex is building it) | Campaign | 10,301 | 10,500 | R ² | 469,590 | 469,789 |
| 3 | Toolbar, H+ Light (approved; limit 13,000 since 2026-12-26: add 2,000 to every high total below, so 532,389 at the most; look again before M18c) | Campaign | 9,371 | 11,000 | R, 8,971 plus 400 or more to come | 478,961 | 480,789 |
| 4 | Phase 1 of the disasters: engine, earthquake, Destroy it, endings and replay, landing, starter, "Try it in the sandbox" | Sandbox | 27,000 | 30,000 | R, 26,074 ¹ | 505,961 | 510,789 |
| 5 | Giant monster | Sandbox | 4,000 | 4,000 | E | 509,961 | 514,789 |
| 6 | **M18c** | Campaign | 15,600 | 15,600 | E | 525,561 | 530,389 |
>>>>>>> origin/main
| 7 | Ice storm | Sandbox | 2,000 | 3,000 | E | 527,561 | 533,389 |
| 8 | M17b | Campaign | 4,000 | 8,000 | G | 531,561 | 541,389 |
| 9 | M18d | Campaign | 18,000 | 18,000 | E | 549,561 | 559,389 |
| 10 | Rockfall and meteor, tornado, fire | Sandbox | 13,000 | 19,000 | E | 562,561 | 578,389 |
| 11 | Survive it | Sandbox | 11,000 | 21,000 | E | 573,561 | 599,389 |
| | *Sandbox clean-up, any time* | Sandbox | *−3,000* | *−1,000* | E | | |

¹ Measured from a complete throwaway version (`codex/sb-prototype` 77f8b24, split in its `docs/sandbox/prototype-size.md`). Low adds 1,000 for detailed door pictures; high is the sandbox's proposed share, not yet approved by the user.
² Measured from a complete rough version that passes its tests (27ee09c), alone and with Clear and honest's build. The first figure, 5,000, came from a mock-up with things left out. M17b has no figure from anyone, so ours is a guess.

> **Refreshed 2026-12-25,** with the toolbar and Phase 1 measured. The points under "What it says" were written before this, and are kept as the record of the choice that followed.

## What it says
- **Clear and honest, Force Analysis and the toolbar fit** under today's limit, even at the high figures (465,938).
- **M18c is the first merge that goes over,** by about 7,500 to 11,500. That's before any disaster. The clean-up saves 1,000 to 3,000, which isn't enough.
- The planning figure of 560,000 covers everything up to M18d only if the figures come in low to middling (539,738 to 565,738). All of it could reach about 606,000. *(The reviewer's 548,500 to 579,500 leaves out M17b, the toolbar, the six fixes and Force Analysis.)*
- **There's no 40 KB saving in `level-schema.ts`.** The reviewer asked for that check. About 24,700 of its 40,036 bytes are the levels' own data, credited to the wrong file. The real file is about 15,300.
- Opening time: the sandbox's architect measured 2 to 3 ms for each extra 10 KB on a desktop. Nobody has measured a real iPad; do that at Phase 1.

## When to raise the limit: your choice
You agreed to raise it **once, with Phase 1**. In the order you agreed today, M18c comes first and needs room sooner.

| | How | For | Against |
|---|---|---|---|
| **A (recommended)** | One raise, brought forward to just before M18c merges. The number comes from a working Phase 1 prototype by then | One decision, from measured figures | The sandbox needs its prototype earlier |
| B | Phase 1 merges before M18c | The plan stays as agreed | M18c waits for the biggest piece of work |
| C | A small raise for M18c (say 485,000), then the big one | Nobody waits | Two raises; you asked for one |
| D | Leave something out of M18c | No raise yet | Gaps in the pack; it only puts the question off |

**Decided by the user, 2026-12-25: A, moved earlier.** One raise, just before the **toolbar**, with the number from the sandbox's measured Phase 1 prototype. M18c is delayed until after the UX and UI work. **The number: 531,000** (the user, 2026-12-25). It covers rows 0 to 6 at their high figures, 530,389, so M18c needs no second raise. Rows 7 onwards do need one.

## Rules
- Each slice keeps its own growth limit until it merges. After that, its test checks only the overall limit.
- One merge at a time, and whoever merges second measures again on the new `main`.
- An estimate becomes a measured figure as soon as there's a working version. Savings count only once they're merged.
