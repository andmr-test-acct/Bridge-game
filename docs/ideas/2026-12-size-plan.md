# One size plan for both lanes

**Proposal, 2026-12-25. Kept by the campaign coordinator; refreshed after every merge.** Bytes of the single offline file. Limit today: **470,000** (`tests/support/size.ts`).
**How it's measured:** `main` 9209742 for row 0 and 3deb568 (459,289, row 1 merged) since, `npm run build:single`. *M* = measured, *R* = a rough working version, *E* = estimate from a trial or a plan, *G* = a guess, nothing to go on yet.

| Order | What | Lane | Low | High | Kind | Running total, low | High |
|---|---|---|---|---|---|---|---|
| 0 | `main` today | | | | M | 454,938 | 454,938 |
| 1 | Clear and honest (built) | Campaign | 4,351 | 4,351 | M | 459,289 | 459,289 |
| 2 | Force Analysis, simple view | Campaign | 10,301 | 10,500 | R ² | 469,590 | 469,789 |
| 3 | Toolbar (H, the recommended layout; the user hasn't chosen yet) | Campaign | 7,000 | 9,000 | R | 461,938 | 465,938 |
| 4 | **M18c** | Campaign | 15,600 | 15,600 | E | **477,538** | **481,538** |
| 5 | Phase 1: engine, earthquake, Destroy it, results | Sandbox | 26,000 | 38,000 | E | 503,538 | 519,538 |
| 6 | Phase 1's "held" ending and closest-call replay | Sandbox | 1,000 | 2,000 | E ¹ | 504,538 | 521,538 |
| 7 | The sandbox's landing screen | Sandbox | 4,000 | 6,000 | E ¹ | 508,538 | 527,538 |
| 8 | The starter bridge | Sandbox | 1,200 | 1,200 | E ¹ | 509,738 | 528,738 |
| 9 | "Try it in the sandbox": button, copy, return | Both | 2,000 | 4,000 | E ¹ | 511,738 | 532,738 |
| 10 | Giant monster | Sandbox | 4,000 | 4,000 | E ¹ | 515,738 | 536,738 |
| 11 | Ice storm | Sandbox | 2,000 | 3,000 | E | 517,738 | 539,738 |
| 12 | M17b | Campaign | 4,000 | 8,000 | G | 521,738 | 547,738 |
| 13 | M18d | Campaign | 18,000 | 18,000 | E | 539,738 | 565,738 |
| 14 | Rockfall and meteor, tornado, fire | Sandbox | 13,000 | 19,000 | E | 552,738 | 584,738 |
| 15 | Survive it | Sandbox | 11,000 | 21,000 | E | 563,738 | 605,738 |
| | *Sandbox clean-up, any time* | Sandbox | *−3,000* | *−1,000* | E | | |

¹ The sandbox's estimates from its second design round (2026-12-25; none measured). They're **not** in Phase 1's figure. Its full accessibility work is only partly counted. The load key (300 to 800) is counted once, in row 2. The clean-up hasn't started.
² Measured from a complete rough version that passes its tests (27ee09c), alone and with Clear and honest's build. The first figure, 5,000, came from a mock-up with things left out. M17b has no figure from anyone, so ours is a guess.

> **New on 2026-12-25: rows 1 and 2 are measured, and rows 3 onwards aren't redone yet.** Add about 12,700 to 14,500 to their running totals (the toolbar's figure is new too: H is 7,295 measured, B or C an estimated 8,000 to 9,000). Force Analysis costs about 10,300, not 5,000. Both features together make about 469,590, so **the toolbar is now the first thing that goes over 470,000, not M18c**. The points below were written before this.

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

**Decided by the user, 2026-12-25: A, moved earlier.** One raise, just before the **toolbar**, with the number from the sandbox's measured Phase 1 prototype. M18c is delayed until after the UX and UI work.

## Rules
- Each slice keeps its own growth limit until it merges. After that, its test checks only the overall limit.
- One merge at a time, and whoever merges second measures again on the new `main`.
- An estimate becomes a measured figure as soon as there's a working version. Savings count only once they're merged.
