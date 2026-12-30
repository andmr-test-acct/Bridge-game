# B-091: a concrete deck that resists bending

Raised 2026-12-30. An idea; nothing designed.

## The gap
Every joint in the game is a free hinge, and no piece resists bending (`src/core/materials.ts`: "a pin-jointed truss has no bending"). A concrete box girder works by resisting bending.

So the game can't show:
- box girder and plain beam bridges;
- the Bandra-Worli Sea Link's real deck (it uses a steel truss as a stand-in, M28);
- a true stressed ribbon such as Leonel Viera (which also needs a deck strong in pull; see `b065-discover-bridges/notes.md`).

## What it might take
A new deck piece with stiff joints. A new material alone isn't enough. Limiting stiffness to the new piece should leave today's levels as they are (not checked).

It's core physics: the simulation, Force Analysis, replay, breaking and failure explanations, the levels and the Sandbox would need checking.

## Next step
The architect studies it and gives options, before any criteria.
