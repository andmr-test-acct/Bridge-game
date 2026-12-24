# Earthquake (and wind): the technical design

*Note from the weather research chat, 2026-12-24, at `70a29df`. A proposal; nothing is decided. The findings behind it: `docs/ideas/2026-12-weather-research.md`. A working trial: `docs/ideas/weather-trial/`.*

## The question
What is the smallest sound change that lets the ground shake, without disturbing normal play?

## Options
| | A. A `ground` option on the simulation (recommended) | B. Give `LoadModifier` the masses | C. Really move the anchors |
|---|---|---|---|
| Change | `SimOptions.ground?: { at(t): { x, y } }`, applied in `substep` | `ModifierNode` gains `mass`; the shake is a modifier | Fixed joints follow a path |
| Vehicles | Handled in the same place | **Not possible:** a modifier can't see the wheels | Need extra forces anyway |
| Speed | No objects made per substep | Builds a list for every substep | As A |
| Risk | Low: nothing runs when it's absent | Changes an interface M5's tests use | Rollers, terrain and the road all need care |

A and C agreed within 0.001 kN on all 16 designs (`e1.ts`), so A loses nothing. B can't carry the vehicles' share, which is often the part that decides the result.

## How A works
In the ground's own frame, at each substep:
1. every joint gets −(its real mass) × the ground's acceleration, sideways and up and down;
2. each wheel presses with its weight × (1 + vertical acceleration ÷ g), never below zero;
3. each wheel pushes the deck sideways by −(its share of the mass) × the sideways acceleration, up to its grip.

Supports, soil anchors, cables, terrain and breaking then work unchanged. The motion (`makeShake`) is a sum of seeded sine waves using `src/core/trig.ts`, never `Math.sin`.

**Use the real mass, not the raised one.** The simulation raises very light joints' inertia for stability. No design tried needed it.

## Where it would live
- `src/physics/loads/shake.ts`: the motion (DOM-free).
- `src/physics/dynamic/simulation.ts`: the option, about 20 lines.
- `src/ui/test-session.ts`: the shake is fixed when a test starts, so the replay rebuilds the same run.
- `src/app.ts`: shaking the picture by redrawing the finished frame a few pixels away. It doesn't touch the scenery cache, and does nothing with Reduce Motion.
- Force Analysis: `envelope` gains load cases (sideways each way, with up and down), about 4 times the solves.

## What it forces us to re-test
- With no shake, results must be bit-identical: the determinism fingerprints cover it.
- M5's simulation tests, M7's replay (it rebuilds the run), and M9's cards (they don't know about shaking, so some would explain it wrongly).
- New: shaken fingerprints in Node, Chromium and WebKit, and one seed and strength per level.

## Open points for the build
1. Should any broken part count as a fail? It cures the disorder on Marsh and level 10.
2. The size: about 8 to 10 KB against about 6 KB free.
3. A run costs about the same with shaking as without, so CI time grows only with the number of level and strength pairs.

## Wind, snow, floods and heat
- **Wind and snow** fit today's `LoadModifier` with no change to the simulation: each is worked out once from the design's own geometry. Snow is steady, so the static solver is exact for it.
- **Heat** changes each member's natural length, so both solvers need it. It also needs supports the player can choose.
- **Floods** need piers with a strength of their own. Today a pier is a rigid support.
