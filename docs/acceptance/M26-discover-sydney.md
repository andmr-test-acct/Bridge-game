# M26: Discover, with the Sydney Harbour Bridge

**Status:** 2026-12-29, scope and decisions (planning pass 1); all seven decided, backdrop added; criteria not written, nothing built. Backlog card B-064. You asked for this.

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

## Decisions (the user, 2026-12-29)
1. **Who can open Discover: everyone,** for this first trial. The unlock rule (a star on 8 of the first 10 levels) comes with the new opening screen (B-078).
2. **The splash screen shows every time.**
3. **Playing:** every building tool, no budget and no stars; the cost still shows.
4. **Your changes are kept** until you press Restore.
6. **Coming soon:** the Brooklyn Bridge, and the Leonel Viera Bridge (Uruguay, a concrete stressed ribbon bridge, opened 1965; https://en.wikipedia.org/wiki/Leonel_Viera_Bridge).
7. **Splash words:** "Discover flips the script. Here are famous bridges, already built and simplified. See how each one works, then change it and find out if you can do better."

5. **Export to the Sandbox: b, for now, for simplicity.** Discover bridges are listed under the Sandbox's "Remix a level", as campaign levels are, with no star needed. *Coordinator's note: looking at the code, a (a button that saves a copy, using the Sandbox's existing "save a copy") is likely the smaller change; b changes the Sandbox's Remix list, star rule and start choices. You've been told.*

**Scenery (your request, 2026-12-29):** each Discover bridge has its own backdrop, like the real place but in the game's style; Sydney shows the Opera House. Sydney's should follow the lead photo on its Wikipedia page (captioned "from the northwest in 2025"), with the dusk colors. The photo hasn't been seen by a session (its image host is blocked here): it needs attaching to the chat. The first sketch is a guess at the layout.

*Probed 2026-12-29:* a Leonel Viera ribbon made of plain road pieces doesn't work: with little sag it breaks under its own weight, with more the truck can't climb it. It needs its own design round before it's more than "coming soon". Brooklyn (suspension) hasn't been probed.

## Planned slices
- **Slice 1:** the section, splash, selection screen, the Sydney bridge, the About panel, Test and Restore.
- **Slice 2:** export to the Sandbox (shared with the sandbox chat's work).

New code goes in its own files, not `src/game.ts`.
