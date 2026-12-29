# M26: Discover, with the Sydney Harbour Bridge

**Status:** 2026-12-29, scope and decisions (planning pass 1); criteria not written, nothing built. Backlog card B-064. You asked for this.

## What you asked for
1. Choosing Discover shows a splash screen, describing the section, over a bridge selection screen.
2. The selection screen looks like the level selection, with three bridges: Sydney Harbour Bridge first, two "coming soon".
3. Choosing a bridge opens it already built.
4. A panel on the right gives its name, place, years built, type and why that type was chosen. Close it; an "About the bridge" button brings it back.
5. You can play with it, using the game's physics.
6. A button restores the original.
7. You can export it to the Sandbox.

## What was probed (2026-12-29)
A simplified Sydney: 32 m, the arch above the road in the middle, the road hung from it by cables. 47 joints, 98 legal pieces. Files and a sketch are in `docs/ideas/m26-sydney-probe/`; run `npm run probe -- --level-file docs/ideas/m26-sydney-probe/level.json --design docs/ideas/m26-sydney-probe/design.json`.

| Try | Result |
|---|---|
| Heavy truck | Crosses; no piece over 60% of its strength |
| Car | Crosses; 37% |
| Diagonals removed | Folds and falls |
| Cable hangers removed | Road falls |
| Lower curve removed | Falls |

Trains haven't been probed. The bytes this adds haven't been measured; 32,502 are free (547,498 of 580,000).

## What's already there to reuse
The existing Steel arch level's card (name, place, facts, picture, link), the level selection's cards and "Coming soon" cards, saved Sandbox bridges, and "Restore" being a simple reload of the original.

The real bridge differs: it is far bigger, carries rail as well as road, and its stone towers at each end carry none of the arch's load. The text should say it's simplified. Years, type and the "why" text need sources and your approval.

## Decisions (recommended: a in each)
1. **Who can open Discover?** a: everyone, for this first trial; your rule (a star on 8 of the first 10 levels) comes with the new opening screen (B-078). b: that rule now.
2. **When does the splash screen show?** a: the first time, with a link to read it again. b: every time.
3. **Playing with the bridge.** a: every building tool, no budget and no stars; the cost still shows. b: with a budget.
4. **Your changes when you come back.** a: kept, until you press Restore. b: every visit starts from the original.
5. **Export.** a: saves a named copy in your Sandbox and opens it, so Destroy it can use it too. b: opens a free build without saving.
6. **The two "coming soon" cards.** a: no names yet. b: name them, for example Brooklyn Bridge and Tower Bridge (Tower's lifting road needs new physics).
7. **Splash words.** a: "Discover flips the script. Here are famous bridges, already built and simplified. See how each one works, then change it and find out if you can do better." b: your draft, or your own words.

## Planned slices
- **Slice 1:** the section, splash, selection screen, the Sydney bridge, the About panel, Test and Restore.
- **Slice 2:** export to the Sandbox (shared with the sandbox chat's work).

New code goes in its own files, not `src/game.ts`.
