# M18d2 criteria check, December 29, 2026

AC-M18-38 to 44 checked against be2494a1 (M18d1 in). Nothing in `docs/acceptance/` or `src/` changed. The tests assume the "proposed" column.

| AC | Problem | Proposed fix (assumed by the tests) |
|---|---|---|
| 38 | Asks for an exact message for each bad channel but gives only the build-area one. | `shipChannel: minX must be less than maxX`; `shipChannel: topY must be below the road`; `shipChannel: must be over the gap` (inside road start to end). |
| 38 | Says nothing about Sandbox. Today `scenarioOf` drops `shipChannel`. | Remix a level keeps the channel and its words, after save and reload (your M18d1 rule). |
| 38 | "In the channel" has no lower limit. | Below `topY`, between `minX` and `maxX`. Points on the edges aren't tested. |
| 39 | "getEditorMessage()"-style hook doesn't exist (as in M18d1). | Read the `message` element. New: `getLevel().shipChannel`, `getScenery().shipChannel`, draw-order entry `ship-channel` (after `water`, before `road-members`). |
| 40, 41 | Prices and stars are fixed figures. | Not pinned. Tests check they follow from the stored best, and that the best is no dearer than a known design. |
| 40 | `pier-without`'s $40,237 is over the $28,950 budget; "+93%" can't happen (lesson runs keep the budget). | Passes with no percentage; no `pier-without` best stored; $40,237 is a comparison, not a known design. |
| 40 | Optimiser from the reference gives $21,969 (seed 1) and $21,503 (seed 2), not $20,820. | $20,820 does reproduce from the 2 m truss start (seed 1). It's in known designs, so calibration starts there. |
| 40 | "The same shape only 2 m deep" doesn't give the heights. | 0, 1, 1.5, 2, 2, 2, 1.5, 1, 1 gives the quoted $21,363. |
| 40 | Wrong attempt's words are old. | "The road was doing too much"; Help me fix it asks "What could take some of the load off it?". |
| 40, 41 | Cards need `about`, `link`, `picture`; "more" for Golden Gate is still to source. | Tests pin name, place, year, span, link and Forth's "why" and "more". The build drafts the rest for your approval. |
| 41 | $22,309 is stale. With the loop guard and tower rule, seed 1 no longer crashes: $21,868 (seed 2 $21,952). Would set $29,900, ★★ $26,430, ★★★ $22,960. | $21,868 is in known designs. Approve figures after the build's search. |
| 41 | The $28,698 steel design's file is lost, and "braced to its neighbours" doesn't define it. Side-span cables are too long for one steel piece. | Rebuilt at **$28,656** (44 joints, 93 members: no side-span pieces, four split hangers, six braces). Robust, within budget, +31% on $21,868. |
| 41 | The diagonals' direction isn't given; it changes the load from 66% to 92%. | The mirrored pattern in the draft gives the quoted 79%, $24,518, and 1.5× wins. |
| 41 | Card title "Part of the bridge can fold" is old. | "Squares fold, triangles don't" (`mechanism`). |
| 42 | "The Steel arch now has Next level" is already true since M18d1. | Test Cable-stayed to Cantilever to Suspension, then Bridge book. |
| 42 | "Nine tiles": the screen also shows Coming soon cards. | Nine level tiles, then one Coming soon (10). |
| 42 | "Bought and sold by tap": selling now uses Erase. | Tap buys; Erase and tap sells. |
| 43 | "About 110 joints and 270 members". | Fixture has 111 and 282. With 274 it fell in 0.35 s. |
| 43 | The local 8 ms mean may fail (the criteria already flag it). | Kept as written; see below. |

## Probe figures (`probe`, or the same functions, on the drafts)

- Cantilever reference: $22,641, 75%, win 13.17 s, robust; 1.5× loses at 2.78 s (criteria 2.77). 2 m truss: $21,363, 71%. Below the road: loses. No pier, 3 m above: $21,719, 282%, loses 0.33 s. No pier, above and below: $40,237, 88%.
- Suspension reference: $24,518, 79%, win 13.18 s, robust; 1.5× wins, 2× loses. No truss: $11,168, mechanism, stalls 8.65 s. 1 m truss: loses.

## Frame time (AC-M18-43)

Measured with the two drafts registered in a throwaway copy, in this cloud container, CPU slowed 4×:

- Dense Suspension, 1024 × 768 at DPR 2: mean 11.5 and 14.5 ms, p95 17 and 22.5 ms (two runs). Local bounds 8 and 16; CI bounds 12 and 24.
- AC-M14-26's Heavy river on the same machine: mean 5.1, p95 7.4 ms.
- Laptop: 2.0 ms (bound 4).

So the iPad test may fail, in CI too.

## Checks on the tests

In the same throwaway copy (levels registered, no channel code), every browser test passed except the two channel tests, the frame test (no `getLevel().shipChannel`), and, with that line removed, the iPad frame bound. The M18c touch tests passed with nine tiles.
