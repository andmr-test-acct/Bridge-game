# M27: Lay road on the real bridges (B-020) and the new opening screen (B-078)

**Status:** **draft, 2026-12-29**, not approved. You asked for both next. Slice A goes first: it doesn't overlap the sandbox's S14, which also changes the opening screen. Slice B is built after S14 merges.

## Slice A: Lay road on the real-bridge levels
**What we checked (2026-12-29):** with the world-level block taken out in a trial run, Lay road succeeds on all six, and every pier top is at an even x, so the road joins the piers.

- **AC-M27-01** `[Logic]` (revises AC-M19-05). **Lay road is offered on the real-bridge levels too.** The same rule as on the other levels: the fewest equal pieces of at most 2.0 m, from bank to bank, as one undo step, all or nothing. Stone arch 6 pieces, Covered truss 8, Stone viaduct 12, Tied arch 10, Railway truss 12, Steel arch 12. It stays off where Road isn't allowed or road is already laid.
- **AC-M27-02** `[Browser]` (revises AC-M19-06). **The button and its note.** On a real-bridge level the button works by mouse and touch, with the usual title. After you press it, this note shows until your next press: "Road laid in 2 m pieces. Your supports may not line up with its joints." No note on other levels.
- **AC-M27-03** `[Manual]`. You try it on the Stone arch and the Covered truss: the note is clear, and laying the road yourself (after Undo) still works.

No level, save, price or physics change. Older tests that expect the button off on real-bridge levels change with your agreement.

## Slice B: the opening screen
Rules to follow once a layout is chosen: three mock-ups are in [the design write-up](../design/opening-screen/options.md) (A two by two, B signs on the bridge, C a list).

**Already decided (B-078):** Continue plus four sections, Build, Discover, Create and Destroy. **Discover, Create and Destroy all open once levels 1 and 2 are passed with at least one star** (you, 29 December; this replaces the 8-level rule for Discover, and AC-M26-01's open to everyone). Locked sections are shown, with what opens them. No special handling for people already playing. The free build door "Build it" is renamed, so it isn't confused with Build.

**Open:** what do Create and Destroy open? (a) Create: today's Sandbox screen without the Destroy it door (free build, Remix a level, Your bridges). Destroy: straight to Destroy it. (b) Both open today's Sandbox screen.
