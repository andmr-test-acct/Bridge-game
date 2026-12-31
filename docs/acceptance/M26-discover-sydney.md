# M26: Discover, with the Sydney Harbour Bridge

**Status:** **approved 2026-12-29** (the user: the rules, with the About panel wording). All four slices built 2026-12-29, their tests pass, and you said Discover goes ahead (AC-M26-21). Backlog card B-064. You asked for this.

## What you asked for
1. Choosing Discover shows a splash screen, describing the section, over a bridge selection screen.
2. The selection screen looks like the level selection, with three bridges: Sydney Harbour Bridge first, two "coming soon".
3. Choosing a bridge opens it already built.
4. A panel on the right gives its name, place, years built, type and why that type was chosen. Close it; an "About the bridge" button brings it back.
5. You can play with it, using the game's physics.
6. A button restores the original.
7. You can export it to the Sandbox.

## What was probed (2026-12-29)
A simplified Sydney: 32 m, the arch above the road in the middle, the road hung from it by cables and stood on posts near the ends. 47 joints, 98 legal pieces, $29,942. Files and a sketch are in `docs/ideas/m26-sydney-probe/`; run `npm run probe -- --level-file docs/ideas/m26-sydney-probe/level.json --design docs/ideas/m26-sydney-probe/design.json`.

| Try | Result |
|---|---|
| Car | Crosses; highest stress 37% |
| Truck | Crosses; 46% |
| Heavy truck | Crosses; 60% |
| Diagonals removed | Folds and falls |
| Cable hangers removed | Road falls |
| Lower curve removed | Falls |

Not probed: trains, Brooklyn (suspension). A Leonel Viera ribbon made of plain road pieces doesn't work (it breaks, or the truck can't climb it), so it needs its own design round.

## Decisions (the user, 2026-12-29)
1. **Who can open Discover: everyone,** for this first trial. The unlock rule (a star on 8 of the first 10 levels) comes with the new opening screen (B-078).
2. **The splash screen shows every time.**
3. **Playing:** every building tool, no budget and no stars; the cost still shows.
4. **Your changes are kept** until you press Restore.
6. **Coming soon:** the Brooklyn Bridge, and the Leonel Viera Bridge (Uruguay, a concrete stressed ribbon bridge, opened 1965; https://en.wikipedia.org/wiki/Leonel_Viera_Bridge).
7. **Splash words:** "Discover flips the script. Here are famous bridges, already built and simplified. See how each one works, then change it and find out if you can do better."

5. **Export to the Sandbox: a.** An "Export to Sandbox" button on the bridge asks for a name, saves a copy and opens it. *(You first chose "Remix a level", for simplicity; you changed it when it turned out to need more, including a change to approved sandbox rules.)*

**Scenery (your request, 2026-12-29):** each Discover bridge has its own backdrop, like the real place but in the game's style; Sydney shows the Opera House. Sydney's should follow the lead photo on its Wikipedia page (captioned "from the northwest in 2025"), with the dusk colors. The photo hasn't been seen by a session (its image host is blocked here): it needs attaching to the chat. The first sketch is a guess at the layout.

*Probed 2026-12-29:* a Leonel Viera ribbon made of plain road pieces doesn't work: with little sag it breaks under its own weight, with more the truck can't climb it. It needs its own design round before it's more than "coming soon". Brooklyn (suspension) hasn't been probed.

## Your answers on these rules (2026-12-29)
- **Panel: b.** It covers part of the bridge until you close it.
- **Vehicles: a.** Car, truck or heavy truck; heavy truck first.
- **After a crossing: b.** Only your cost and highest stress.
- **Continue: a.** Discover doesn't count as your last bridge in this trial.

- **Export: a.** A button on the bridge, with a name box. No approved test changes.

## The "About the bridge" words (please check)
> **Sydney Harbour Bridge**
> **Where:** Sydney, Australia
> **Built:** 1923 to 1932
> **Type:** steel through arch. The road passes through the arch.
> **How it works:** the arch carries the weight out to its two ends, so nothing has to hold up the middle from below.
> **Why an arch:** it was cheaper than the cantilever and suspension designs offered, and stiffer, so better for heavy loads.
> Simplified: far smaller and road only. Its stone towers are scenery here and carry nothing.

*Revised 2026-12-30 (B-096, your request): new "How it works" words, and under them a "Try this" list:*
- Take out the slanting braces inside the arch. It folds and falls.
- Take out the cables the road hangs from. The road falls.

*The last line revised 2026-12-29 (the scenery now has the towers; the user agreed)*

The dates and the "why" are from [the Wikipedia article](https://en.wikipedia.org/wiki/Sydney_Harbour_Bridge), read 2026-12-29 (work began in July 1923; it opened in 1932).

## Acceptance criteria

### Slice A: getting there
- **AC-M26-01** `[Browser]`. The opening screen has a **Discover** button after "Choose a level" (or "Play"), side by side with "Sandbox" so the screen isn't taller, open to everyone, new players too. *Revised 2026-12-29 (a fourth row crowded the opening drawing; kept for now: you put the decision off until you decide whether Discover goes ahead, then B-078)* The screen still fits at all six sizes, as today.
- **AC-M26-02** `[Browser]`. Pressing it shows the choice screen with a splash on top, every time: the heading "Discover", your words (decision 7) and one button, "Choose a bridge". That button or Escape closes it. Nothing behind it can be pressed meanwhile.
- **AC-M26-03** `[Browser]`. The choice screen looks like the level selection: three cards in order, **Sydney Harbour Bridge** (picture, "Sydney, Australia"), **Brooklyn Bridge** and **Leonel Viera Bridge**, and a button back to the opening screen. *Revised 2026-12-30 (M28): the cards are Sydney Harbour Bridge, Brooklyn Bridge and Bandra-Worli Sea Link; AC-M28-01.*
  - *Revised 2026-12-30 (M29): four cards, the Golden Gate last; AC-M29-04.*
- **AC-M26-04** `[Browser]`. The last two say "Coming soon". They aren't buttons and take no keyboard focus. *Revised 2026-12-30 (M28): no card says "Coming soon"; all three open their bridge.*
- **AC-M26-05** `[Browser]`. Choosing Sydney opens it already built (the probed bridge). The top bar says "Discover", its name and the cost. No budget, stars, hint, guide, demo or badge shows.
  - *Revised 2026-12-30 (S20, [Help elsewhere](S20-help-elsewhere.md); the user agreed):* a famous bridge has Help; still no hints.
- **AC-M26-06** `[Browser]`. Every building tool and material in the main game works, with no spending limit and the usual building rules.
- **AC-M26-07** `[Browser]`. The bridge screen has a button back to the choice screen, without the splash. The splash, cards and buttons work by mouse, touch and keyboard.

### Slice B: on the bridge
- **AC-M26-08** `[Browser]`. The About panel opens on the right each time the bridge opens, with the words above. It sits below the toolbar and covers neither it nor Test. It is at most **340 px** wide. *(Mock-up, DejaVu Sans, 1024×768: about 338 px wide and 320 px tall, before the "How it works" line.)*
- **AC-M26-09** `[Browser]`. "Close" hides it. An **About the bridge** button, there while it's closed, brings it back. Neither changes the bridge.
- **AC-M26-10** `[Browser]`. The panel may cover part of the bridge until you close it. It doesn't move or zoom the view, and you can build beside it while it's open.
- **AC-M26-11** `[Logic]` + `[Browser]`. Test uses the game's physics. The original bridge carries the car, truck and heavy truck, at 37%, 46% and 60% highest stress. You pick the vehicle; it starts as the heavy truck. *Revised 2026-12-30 (M28): also the monster truck and two trucks (convoy), not the train; AC-M28-04.*
- **AC-M26-12** `[Browser]`. After a crossing, the result shows your cost and highest stress. No stars and no "Next level". A failure reports what broke, as on a level. *Revised 2026-12-30 (M28): when the highest stress can't be worked out, the line says so; AC-M28-05.*
- **AC-M26-13** `[Logic]` + `[Browser]`. Your changes are kept after you leave and after a reload. **Restore original** brings back the bridge exactly. It is one step, so Undo brings your changes back.
- **AC-M26-14** `[Logic]`. Nothing you do in Discover changes level progress, stars, badges, best bridges, unlocks or Continue.

### Slice C: the Sydney scenery
- **AC-M26-15** `[Browser]`. Sydney has its own dusk backdrop in the game's style, following your photo, with the Opera House bigger than in it and the stone towers at each end (scenery only). Open harbour fills the gap between the banks, with no rock behind the bridge. *Revised 2026-12-29 (your photo, with the Opera House bigger)*
- **AC-M26-16** `[Browser]`. The scenery never covers a piece, joint, vehicle or force color, can't be pressed, and changes nothing in the physics.
- **AC-M26-17** `[Logic]`. All of M26 adds at most **16,000 bytes** to the single file (an estimate; 32,502 are free), which stays within 580,000.

### Slice D: export to the Sandbox *(uses the sandbox chat's saving)*
- **AC-M26-18** `[Browser]`. The bridge screen has an **Export to Sandbox** button. It opens free build's name box, filled in with "Sydney Harbour Bridge copy 1" (or the next free number), with Save and Cancel. With no pieces, it says "Add a piece first" instead.
- **AC-M26-19** `[Logic]` + `[Browser]`. Save opens the copy in the Sandbox, with your bridge as it is and your vehicle. It's a saved Sandbox bridge like any other, Destroy it included. Cancel saves nothing and leaves you on your bridge. If it can't be saved (100 saved bridges, or storage blocked), the box says why.
- **AC-M26-20** `[Logic]`. Exporting, and changing the copy, change neither your Discover bridge nor level progress.

### Your check
- **AC-M26-21** `[Manual]`. You play it on a laptop and on the iPad, and check the scenery against the photo.

## Before the build
- The Wikipedia photo, attached to a chat (needed for slice C only).
- Build order: A, B, C, D. New code goes in its own files, not `src/game.ts`.
- The sandbox chat's S14 also changes the opening screen; whichever merges second updates from the first.
