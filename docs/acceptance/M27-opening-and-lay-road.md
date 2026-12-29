# M27: Lay road and the Stone arch introduction (B-020), and the new opening screen (B-078)

**Status:** **draft, 2026-12-29.** You approved the Lay road behavior (AC-M27-01, and no warning note). The Stone arch walkthrough (AC-M27-04 to 06) waits for your yes. You asked for both next. Slice A goes first: it doesn't overlap the sandbox's S14, which also changes the opening screen. Slice B is built after S14 merges.

## Slice A: Lay road on the real-bridge levels
**What we checked (2026-12-29):** with the world-level block taken out in a trial run, Lay road succeeds on all six, and every pier top is at an even x, so the road joins the piers.

- **AC-M27-01** `[Logic]` (revises AC-M19-05). **Lay road is offered on the real-bridge levels too.** The same rule as on the other levels: the fewest equal pieces of at most 2.0 m, from bank to bank, as one undo step, all or nothing. Stone arch 6 pieces, Covered truss 8, Stone viaduct 12, Tied arch 10, Railway truss 12, Steel arch 12. It stays off where Road isn't allowed or road is already laid.
- **AC-M27-02** `[Browser]` (revises AC-M19-06). **The button.** On a real-bridge level it works by mouse and touch, with the usual title. No note or warning after you press it (your decision, 2026-12-29).
- **AC-M27-03** `[Manual]`. You try it on the Stone arch and the Covered truss: laying the road, and laying it yourself (after Undo), both work.
- **AC-M27-04** `[Browser]` (revises M23's Stone card). **The Stone arch walkthrough.** It plays by itself the first time you open Stone arch, if you haven't passed it, in the same card as level 2's demo (AC-M23-20: Back, Next, three dots, Skip and Esc, Start building). Title "Three new things". Each step outlines the real button it names:

  | Step | Heading | Words | Outlined | Picture |
  |---|---|---|---|---|
  | 1 | Stone: a new material. | Strong when it's squeezed, weak when it's stretched. Build it so that every stone is pushed together. | Stone | Today's Stone card picture |
  | 2 | Lay road. | Lay road works as before, but some bridges may need shorter road segments than the standard 2 m. | Lay road | A finger lays a road on level 1's gap |
  | 3 | Finer grid. | The grid here is finer (0.25 m) to allow more precise placement. You can always switch the grid size. | View | The fine grid |

- **AC-M27-05** `[Logic]` + `[Browser]`. **Once, and again if you ask.** Skipping or finishing counts as seen. "What's new here?" opens it again. It touches nothing of yours. With Reduce Motion each step is a still picture. It fits on a laptop and an iPad and covers no toolbar control.
- **AC-M27-06** `[Browser]` (revises M23's Stone card and AC-M20-24). **No repeats.** On Stone arch the walkthrough replaces the separate "Unlocked: Stone" card and the side note about the 0.25 m grid. Other levels keep their notes, and Help still lists Stone.

No level, save, price or physics change. Older tests that expect the Stone card, the grid note on Stone arch, or Lay road off on real-bridge levels change with your agreement.

## Slice B: the opening screen
Rules to follow once a layout is chosen: three mock-ups are in [the design write-up](../design/opening-screen/options.md) (A two by two, B signs on the bridge, C a list).

**Already decided (B-078):** Continue plus four sections, Build, Discover, Create and Destroy. **Discover, Create and Destroy all open once levels 1 and 2 are passed with at least one star** (you, 29 December; this replaces the 8-level rule for Discover, and AC-M26-01's open to everyone). Locked sections are shown, with what opens them. No special handling for people already playing. The free build door "Build it" is renamed, so it isn't confused with Build.

**Open:** what do Create and Destroy open? (a) Create: today's Sandbox screen without the Destroy it door (free build, Remix a level, Your bridges). Destroy: straight to Destroy it. (b) Both open today's Sandbox screen.
