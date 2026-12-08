# M14e pass 1: design check of ten decisions

Read: M14e section and probes, brief §1.5, §1.6, §3.10, §4. Built a static mock-up (toolbar and result panel, E2 to E5, E7 applied): `docs/design/m14e-mock.jpg` (DPR 1, JPEG). Not run against the iPad build; the touch overflow is the known M13 bug.

| Decision | Verdict | Guard |
|---|---|---|
| E2 corners | Agree with guard | 6 px on 23.6 px buttons looks right in the mock. 10 px works on 44 px buttons. Tie the 6 px to the compact size (one CSS rule on the toolbar's size), not to "laptop", so touch buttons get 10 px. |
| E3 lip and press | Agree with guard | Move the button with `transform`, never margin or border, so nothing reflows. Reserve the 3 px lip as a box-shadow (it takes no layout space), and check the lip isn't clipped by the bar's 84 px or 104 px height. |
| E4 toggle on | Agree | Clearly different from off in the mock: tint, 4 px grape edge, bold text. Draw the ring as an inset shadow, so the box doesn't grow. Guard: weight 600 widens text (about 3 px on "Force analysis"); use a hidden bold ghost, or keep weight and rely on the ring, so toggling never moves a neighbour (AC-M13-03). |
| E5 icons | Agree with guard | Line icons match the outline look. Each 14 px icon plus a 4 px gap adds about 18 px per button; the laptop's first row has only 35.4 px spare. Put icons only on Test, Pause, Reset, Step and Replay on the toolbar, or measure first. On the iPad an icon must not push a third toolbar row. |
| E7 SVG stars | Agree | The mock shows the outline carrying the 2:1 gold. Keep the semi-solid half readable at 16 px (test it by eye). |
| E8 star pop | Prefer the alternative | A star at scale 0 is invisible and makes tests wait. Start at 30% with a fade. It reads the same to a player and tests aren't flaky. |
| E9 sun | Agree with guard | The "stays fixed after framing" rule is least surprising: a sun that follows your pan feels like a bug. Guard: a sun that has stayed fixed while you pan or zoom may sit behind members; that is fine as a backdrop. Play-test the 30% morning sun at the iPad's smaller free rectangle. |
| E11 hint label | Agree | "Show hints" with a minimum width from "No more hints" is the least surprising. Check the 96.5 px minimum fits the iPad row. |
| E12 title colour | Agree | Ink title, with stars and banner for pass and fail. A green title is small chrome gain and breaks rule C5's spirit. |
| E13 dim | Agree | A pale wash on menus says "this is a page"; a dark dim on a dialog says "this is blocking". Different meaning, so keep both. |

## Notes
- E2 to E5 and E7 pass the 44 px touch rule only if the touch size sets height and min-width; icons and bold text must not shrink it.
- Nothing in E2 to E13 makes the iPad toolbar wrap worse by itself, but E5's icons and E4's bold text both add width. Re-probe once the M13 fix is built; AC-M14-34 depends on it.
- Needs a play-test: E2 on the real laptop toolbar, E4 on the iPad with the real two-toggle colour mode, E9 per mood.
