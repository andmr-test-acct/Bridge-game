# B-092: the stress calculation can squeeze a cable

Found 2026-12-30 while testing Brooklyn for Discover (M28). Not fixed.

## What you see
In Discover, remove one piece of the tuned Brooklyn's main cable and test with the heavy truck. It crosses, then the result reads **"Highest stress Infinity%"** (seen in the browser by the requirements writer).

## Cause
A cable only pulls, so its limit for squeezing is 0. The static analysis can leave a cable with a squeeze force, call the bridge stable, and divide by that 0.
- `src/physics/static/analyse.ts` (envelope): `cCap > 0 ? e.maxCompression / cCap : … Infinity`
- `src/physics/static/envelope.ts` and `solver.ts` have the same rule.
- `src/game/discover.ts`, `stressLine`, prints the number.

In the crossing itself the cable just goes slack.

## Reproduce
Bridge: `docs/ideas/b092-cable-squeeze-brooklyn.json` (packed like `src/discover/sydney.json`).

*Probed 2026-12-30* (a throwaway script calling `analyseDesign`, envelope, heavy truck, removing one non-road piece at a time): 16 of 82 pieces give Infinity, always on a cable, with `stable=true`. Examples: remove A1-C2 → Infinity on C2-C4; remove C22-E8 → Infinity on C10-C12.

## What a fix would involve
The static analysis would treat a squeezed cable as slack and solve again. It's shared physics: Force Analysis, the levels and the Sandbox use it, so their tests need running and the sandbox coordinator reviews it.

**Not checked:** what Force Analysis shows for these bridges, and whether a level or Sandbox bridge can reach this.

**Meanwhile (decided, M28 decision 3a):** Discover's result says "Highest stress: can't be worked out for this shape".
