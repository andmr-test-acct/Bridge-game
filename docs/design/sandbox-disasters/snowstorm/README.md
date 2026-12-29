# Snowstorm (S10, card B-031): design trial, 2026-12-29

Throwaway code, not a build. The mock is `src/snow-mock.patch` (it borrows the earthquake's buttons and words).

## The user's choices (2026-12-29)
1. Snow piles up on the bridge and gets heavier until weak spots break.
2. It falls on the whole bridge: nothing to aim.
3. At Extreme, an avalanche (a slab of snow sliding along the bridge). First thing to cut if size is tight.
4. A short trial before criteria.

## What was tried
Extra weight on every unbroken piece except cables, in proportion to its level span, rising over 6 to 8 s. No new engine rules. Bridges: the five ready-made ones and the 16 campaign level solutions (`src/evidence-break-loads.txt`).

| Strength | Load (kN per m) | Result |
|---|---|---|
| Strong | 0.25 | all 21 hold, with and without the car (the weakest breaks at 0.4) |
| Severe | 1.5 | the starter falls, with and without the car |
| Extreme, pile only | 3.5 | four level solutions hold |
| Extreme, pile 2.5 + avalanche 3 over 4 m | | two level solutions hold |

So the agreed strength rule can be met. Final numbers belong in the criteria. Not tried: snow sheltered by pieces above (too slow in the trial script), diagnosis words, replay, Reduce motion.

## Pictures
`snow-1-strong-holds`, `snow-2-severe-piling`, `snow-3-severe-falls`, `snow-4-extreme-avalanche` (.jpg). The avalanche picture uses a lighter pile (1.0) so Two towers is still standing.

## Size
The card's estimate is 4,000 to 7,000 bytes; 9,357 are spare at `a1d9e1ff`.
