# One size plan for both lanes

**Proposal, 2026-12-25. Kept by the campaign coordinator; refreshed after every merge.** Bytes of the single offline file. Limit today: **470,000** (`tests/support/size.ts`).
**How it's measured:** `main` 9209742, `npm run build:single`. *M* = measured, *R* = a rough working version, *E* = estimate from a trial or a plan, *G* = a guess, nothing to go on yet.

| Order | What | Lane | Low | High | Kind | Running total, low | High |
|---|---|---|---|---|---|---|---|
| 0 | `main` today | | | | M | 454,938 | 454,938 |
| 1 | Clear and honest | Campaign | 3,000 | 4,500 | R | 457,938 | 459,438 |
| 2 | Force Analysis, simple view (option B) | Campaign | 3,000 | 5,000 | R ² | 460,938 | 464,438 |
| 3 | **M18c** | Campaign | 15,600 | 15,600 | E | **476,538** | **480,038** |
| 4 | Phase 1: engine, earthquake, Destroy it, results | Sandbox | 26,000 | 38,000 | E | 502,538 | 518,038 |
| 5 | The sandbox's landing screen | Sandbox | 4,000 | 6,000 | G ¹ | 506,538 | 524,038 |
| 6 | The starter bridge | Sandbox | 500 | 1,000 | G ¹ | 507,038 | 525,038 |
| 7 | "Try it in the sandbox": button, copy, return | Both | 1,000 | 3,000 | G ¹ | 508,038 | 528,038 |
| 8 | Giant monster | Sandbox | 4,000 | 4,000 | E ¹ | 512,038 | 532,038 |
| 9 | Ice storm | Sandbox | 2,000 | 3,000 | E | 514,038 | 535,038 |
| 10 | Toolbar (option 1) | Campaign | 1,000 | 1,500 | G | 515,038 | 536,538 |
| 11 | M17b | Campaign | 4,000 | 8,000 | G | 519,038 | 544,538 |
| 12 | M18d | Campaign | 18,000 | 18,000 | E | 537,038 | 562,538 |
| 13 | Rockfall and meteor, tornado, fire | Sandbox | 13,000 | 19,000 | E | 550,038 | 581,538 |
| 14 | Survive it | Sandbox | 11,000 | 21,000 | E | 561,038 | 602,538 |
| | *Sandbox clean-up, any time* | Sandbox | *−3,000* | *−1,000* | E | | |

¹ The sandbox chat confirmed (2026-12-25) that these are **not** in Phase 1's figure. It will send better estimates with its second design round. Its full accessibility work is only partly counted. The clean-up hasn't started.
² The mock-up with both options in it was 4,993 bytes bigger than today, with some things left out. M17b has no figure from anyone, so ours is a guess.

## What it says
- **Clear and honest and Force Analysis fit** under today's limit, even at the high figures (464,438).
- **M18c is the first merge that goes over,** by about 6,500 to 10,000. That's before any disaster. The clean-up saves 1,000 to 3,000, which isn't enough.
- The planning figure of 560,000 covers everything up to M18d only if the figures come in low to middling (537,038 to 562,538). All of it could reach about 603,000. *(The reviewer's 548,500 to 579,500 leaves out M17b, the toolbar, the six fixes and Force Analysis.)*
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

**Nothing to decide today.** The limit isn't in the way until M18c is ready to merge. I'll bring you the number then, before anything goes over.

## Rules
- Each slice keeps its own growth limit until it merges. After that, its test checks only the overall limit.
- One merge at a time, and whoever merges second measures again on the new `main`.
- An estimate becomes a measured figure as soon as there's a working version. Savings count only once they're merged.
