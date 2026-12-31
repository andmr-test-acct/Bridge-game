# M33: All the forces in plain words (B-098, last campaign slice)

**Status: approved by you, 2026-12-31** (all seven decisions, as the help chat recommended). **Done 2026-12-31:** built by Codex, and you said the build looks good to merge (AC-M33-09).

Words: section 4 of `docs/design/2026-12-help-and-forces-wording.md` on `claude/bold-archimedes-f3ne9j` (approved 2026-12-30).

## Decisions (you, 2026-12-31)
1. **The soft ground label.** **"Soft ground: 12.0 kN of 40.0 kN (30%)"**, and the label always stays on screen. The draft's "Soft ground support:" runs off the right edge.
2. **A joint's own weight line.** Today "Self-weight: 3.22 kN". **"The bridge's own weight: 3.22 kN"**.
3. **Whole crossing, when a support is the hardest.** **"Hardest of all: a soft ground support, at 122% of what it can hold."**
4. **The toolbar tooltip.** **"Force Analysis (F): see how hard each piece works. In All the forces, select a joint to see its forces"**.
5. **A support's row.** The approved "Push from the support" reads badly ("…: 7.19 kN, pushes up"), and a support can hold down. **"From the support"**.
6. **A piece's row** says "M5 (Wood, compression)". **squeezed, stretched, loose**, as when you point at a piece.
7. **"3 overloaded (drawn thick)".** **"3 over the limit (drawn thick)"**.

*2 to 7 were checked with the help chat, 2026-12-31.*

*Measured 2026-12-31 on a throwaway over #195 (e6335bf), test font, soft-ground and marsh with a test bridge, how far the right-hand label runs past the screen:*

| Screen | Today, "Soil anchor:" | Draft, "Soft ground support:" |
|---|---|---|
| 1366 × 768 | on screen | 11 to 22 px off |
| 1280 × 720 | on screen | 29 to 36 px off |
| 1024 × 768 touch | 22 to 82 px off | 75 to 135 px off |

"Soft ground:" has as many characters as "Soil anchor:", so it should be about as wide as today's. Not measured.

## Not in this slice
Words outside Force Analysis: cards, the result's messages and hints still say "soil anchor" and "capacity". No change to colours, numbers or layout.

## Criteria
Everywhere All the forces appears: levels, the other sections and the compare view. Sizes as before: 1366 × 768 and 1280 × 720 with a mouse, 1024 × 768 with touch, in the test font. {vehicle} is the same word How hard? uses: the car, the truck, the train and so on; with two trucks it reads "the trucks drive" and "The trucks are drawn there"; in Vehicle in one place, "the trucks with their front wheels" *(Revised 2026-12-31: you chose "their")*. Tests cover a car, a truck, a train and two trucks.

- **AC-M33-01** `[Browser]`. **The names.**

  | Today | New |
  |---|---|
  | Load case (also read out) | What's on the bridge |
  | Self-weight | Just its own weight |
  | Vehicle at position | Vehicle in one place |
  | Worst case | Whole crossing |
  | Scaled | Compare pieces |
  | % of capacity | % of limit |

  What each does, which one is on at first, and what's remembered don't change.
- **AC-M33-02** `[Logic]` + `[Browser]`. **Each choice says what it shows.**

  | Choice | Text |
  |---|---|
  | Whole crossing | Each piece at its hardest moment as the {vehicle} drives across. Hardest of all: 132% of its limit. The {vehicle} is drawn there. |
  | The same, a support hardest | …Hardest of all: a soft ground support, at 122% of what it can hold. … |
  | Just its own weight | Only the bridge's own weight. |
  | Vehicle in one place | The bridge's own weight, and the {vehicle} with its front wheels 40% across. |

  No piece or support name, and no count of steps. Soft ground is mentioned only when a soft ground support is the hardest.
- **AC-M33-03** `[Browser]`. **The scale and compare lines.** "Darkest = 100% of the limit" in % of limit; "Darkest = 74% of the limit" in Compare pieces. In the compare view: "Whole crossing: each bridge at its own hardest moment".
- **AC-M33-04** `[Logic]` + `[Browser]`. **A joint's forces.**
  - The title is "Forces at joint J3".
  - The load row is "Weight here", with its parts under it: "The bridge's own weight: 3.22 kN", then the wheels as today.
  - A support's row starts "From the support".
  - A piece's row says squeezed, stretched or loose.
  - Under the sums: "These forces cancel out, so the joint stays still." It shows only when both sums read 0.00.
  - The numbers, kN, ΣFx, ΣFy, piece names and "pulls" and "pushes" stay.
  - Above 100%, the bar counts "3 over the limit (drawn thick)".
- **AC-M33-05** `[Browser]`. **Soft ground on the bridge.** The label reads "Soft ground: 12.0 kN of 40.0 kN (30%)", in all three views. It's wholly on screen at the three sizes, on Soft ground and Marsh. It moves sideways only as far as it needs to, and never covers its support. Checked with the longest label, over 100%.
  - *Revised 2026-12-31 (from writing the tests; you agreed):* "never covers its support" counts in the normal view only. Zoomed in, the label may cover it, as today's does.
- **AC-M33-06** `[Browser]`. **Nothing else changes.** Every number is the same to the last digit shown. None of the old names in 01 to 05 is left in Force Analysis, and the toolbar tooltip reads as decision 4.
- **AC-M33-07** `[Browser]`. **It fits.** All the forces stays at most 200 px high and scrolls inside (AC-M23-64). Every control is inside the strip's width, 44 px by touch as today. In the compare view the bar covers neither bridge.
- **AC-M33-08** `[Logic]`. `bridge-game.html` grows by at most **500 bytes** over `main` at the start of the build, and stays within 650,000. *The throwaway, without the label's move or decisions 4 to 7, was 136 bytes smaller.* *Revised 2026-12-31 (you agreed): was 300; the tests chat's trial build added 294. Measured on `main` with S20 (648,005): M33 makes it 648,107, +102.*
- **AC-M33-09** `[Manual]`. **You play it,** laptop and iPad: one level with soft ground, a joint, a support and the compare view. Watch: does each line make sense?

## Approved criteria this changes
Each is marked in its own file.

| Criterion | Change |
|---|---|
| AC-M4-15, AC-M5-27, AC-M9-17, AC-M14-10, AC-M14-11, AC-M18-24 | Names only: the new load case names |
| AC-M4-20, AC-M5-28, AC-M5-29 | Whole crossing no longer says the step count, the position or the hardest piece's name. The position stays in Vehicle in one place |
| AC-M4-21, AC-M13-16, AC-M19-14 | The toggles' names and the scale line |
| AC-M5-26 | "Weight here" no longer lists what's in its title; the parts under it do |
| AC-M13-18 | The compare view's line |
| AC-M23-71, and the toolbar tooltips in `tests/fixtures/m14e/titles.json` | Force Analysis's tooltip |
| AC-M23-72 | The words change; the numbers don't. `tests/fixtures/m23/forces-today.json` is recorded again, and its number fingerprints must stay the same |

The sandbox's Force Analysis changes too, so its coordinator was told.
