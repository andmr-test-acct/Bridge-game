# M18b3 bridge book: mock-up notes (design check, 2026-12-20)

## Chosen (the user, 2026-12-20): option C2 = C (passport) on A's grape cover
C's ruled cream paper, taped-in postcard drawing and stamp slots, on A's deep-grape cover (`#3f1f5c`) with A's numbered ribbon tabs on the right edge (both the tabs and the six slots are `bridge-book-entry`-style controls; build one set and style it, or keep the tabs only on laptop if the footer feels crowded; recommend tabs plus slots, as drawn). Screenshots: `mockups/m18b3-{laptop,ipad}-c2-{open,locked}.jpg`; open the HTML with no parameters. Settled: the book opens on the newest stamped spread (spread 1 if none); the stamp shows name, place and PASSED. The stamp sits on the paper, only its top edge overlapping the postcard's corner, so the drawing stays clear and the stamp text reads. A locked spread has no button by default (question 3 still open). Rechecked at both sizes: every control at least 48 px (tabs 52 x 58), text at least 14 px, no page scroll.
The rest of this file describes A, B and C as first shown; where it says A or C, read C2.

For the user to approve before AC-M18-16 and AC-M18-18 are revised. Open `docs/design/mockups/m18b3-bridge-book.html` in a browser. Parameters: `?o=A|B|C` (option), `?s=passed|locked|card|drawings`, `?i=0..5` (spread). Sample "about" wording is invented to fill the layout; the real text comes only from verified rows of `docs/ideas/m18-bridge-facts.md`.

## Screenshots (deviceScaleFactor 1, JPEG; laptop 1280 x 800, iPad landscape 1024 x 768)
| State | Laptop | iPad |
|---|---|---|
| A, passed spread with stamp | `mockups/m18b3-laptop-a-open.jpg` | `mockups/m18b3-ipad-a-open.jpg` |
| A, locked spread, empty stamp outline | `mockups/m18b3-laptop-a-locked.jpg` | `mockups/m18b3-ipad-a-locked.jpg` |
| B, passed spread | `mockups/m18b3-laptop-b-open.jpg` | `mockups/m18b3-ipad-b-open.jpg` |
| C, passed spread | `mockups/m18b3-laptop-c-open.jpg` | `mockups/m18b3-ipad-c-open.jpg` |
| Card beside the result panel | `mockups/m18b3-laptop-card.jpg` | `mockups/m18b3-ipad-card.jpg` |
| The three drawings, big and card size | `mockups/m18b3-laptop-drawings.jpg` | |

Measured in the mock-up on both viewports, all options: every button and tab is at least 48 x 52 px (tabs 52 x 58); no text below 14 px (body 16 to 19 px, small labels 14 to 15 px); the page never scrolls and neither page needs to scroll inside itself. The book is 1180 x 740 on the laptop and 1004 x 740 on the iPad.

## The three options
- **A, cream diary with a grape cover (recommended).** Cream pages (`#fff4e0`, the game's tag fill) on a deep-grape cover, a soft shadow at the spine, numbered ribbon tabs on the right edge. Warmest, reads as a travel diary at once, and uses only colours already in the brief (cover `#3f1f5c` is the one new shade: grape `#5a2d82` darkened about 30%).
- **B, flat white pages.** The standard game panel (white, ink border, lip), two pages split by an ink line, a row of numbered squares at the bottom instead of tabs. Cheapest to build and exactly matches other panels, but least like a diary.
- **C, passport.** Ruled cream paper, the drawing taped in like a postcard (slight tilt, dashed border), and a row of six stamp slots along the bottom (filled grape tint when stamped, dashed when locked). Most playful; the tilted postcard and ruled lines add CSS and fight a little with the stamp.

Recommendation: **A**, with C's bottom row of six squares as the tab strip on the iPad only if the right-edge tabs feel cramped (they don't at 768 px high).

## Layout (all options)
- **Left page:** the drawing (5:3) in an ink-bordered frame, "Level n · name" under it, the stamp overlapping the frame's bottom-right corner. **Right page:** "Inspired by a real bridge", name, place, two chips (year, span), the `about` text (two sentences at 17 to 19 px), then **Read more on Wikipedia** and **Play this level**.
- **Locked spread:** left, a dashed, hatched, empty frame with a faint "?" and an empty dashed stamp ring. Right, "Not visited yet", "A blank page" and "Pass Level n · <level name> to add this card." Nothing names the real bridge, in the text, the drawing or the tab label.
- **Stamp:** two grape rings, the name round the top, place round the bottom, **PASSED** and a star in the middle, rotated -9 degrees, ink at 88% opacity, drawn with `mix-blend-mode: multiply`. No date. It is grape, never red or green (physics colours). The name's size shrinks to fit (the current three names fit at 8.5 to 12 px; if a future name is over about 24 characters, the stamp should switch to the place). Stamp text is decoration, so it is `aria-hidden`; the spread's `data-state` carries the meaning.
- **Turning pages:** (1) **Previous** and **Next** buttons in the cover footer, 48 px tall, at least 96 px wide, with text and an arrow; disabled (40%) at the ends, never hidden. (2) A horizontal swipe on the spread (more than 60 px and mostly sideways; `touch-action: pan-y`). (3) The tabs (A) or squares (B, C), one per level, 52 x 58 px; tapping jumps to that spread. (4) Left and right arrow keys. The turn is a 200 ms slide and fade, and none under `prefers-reduced-motion`.
- **Which spread opens first:** the newest stamped one when you come from the result panel's **Bridge book**; otherwise the newest stamped one too, or spread 1 if none. (Question for the user, below.)
- **Close:** a white 48 px **Close** button (x and word) top right of the cover; Esc and a tap on the dimmed backdrop also close it. Closing returns you to where you opened it.
- **Entry state:** a tab per level shows a filled dot (stamped) or a dashed dot (locked), and its label reads "Level n · <name>" or "Level n · locked". The header says "3 of 6 stamped". The old header button stays "Bridge book (n of m)".

## The drawings (game's own style, no photos)
Flat shapes, 1.6 px ink `#1e1b2e` outlines, palette from brief sections 1.2, 1.3 and 2 (stone `#cbc5bd`, rock `#8a8f99`, cap `#6cbf4a`, steel `#8fb0d8`, slate `#5c6270`, the level's own sky and water). One viewBox, `0 0 200 120`, two sky bands and a water band, then the bridge as one or two paths; stone arches are one `evenodd` path with the openings cut out. Measured as written, then gzipped (the build's file will gzip them):
| Drawing | Bytes | Gzipped |
|---|---|---|
| Stone arch / Alcántara (two big arches, two flood arches, gate tower) | 978 | 378 |
| Stone viaduct / Charles Bridge (five arches, two slate-roofed gate towers) | 1,029 | 391 |
| Railway truss / Hayden (through truss, one pier, rail deck) | 1,206 | 402 |
So each is about 1 KB, comfortably inside the 1 to 2 KB target; six will add about 7 KB raw (about 2.4 KB gzipped) against the 130 KB build. Rules to keep them small: no gradients or filters, no text, at most about 12 paths, the truss drawn as one path stroked twice (ink under steel). They are inline SVG strings in code, one per level (a new `card.drawing` key or a `DRAWINGS[levelId]` table; the architect decides). The physics never reads them.
- **Colour safety:** the drawings are DOM pictures, not canvas, so no stress or analysis colour sits on them. They avoid the reserved reds, greens, yellows and ambers (no highlight yellow `#ffd54f`); the lone green is the grass cap `#6cbf4a`, which is scenery already used by the Granite quarry mood. Steel `#8fb0d8` is the game's steel colour.
- **On the card:** the same SVG at about 270 x 162 px at the top of the card, between "Inspired by a real bridge" and the name (see `m18b3-*-card.jpg`). It grows the card by about 160 px. In the iPad shot (1024 x 768) the card and the result panel still sit side by side with no overlap. Shrunk to 150 px wide (the drawings sheet) the arches and truss are still readable; the 1.6 px outline holds. Nothing else on the card changes, and the card still shows `why`, not `about` (the book shows `about`).

## Test-id proposal (replaces the book part of AC-M18-18; card ids as AC-M18-16)
- `bridge-book` (dialog), `bridge-book-close`, `bridge-book-prev`, `bridge-book-next` (each with `disabled` at the ends).
- `bridge-book-page`: the visible spread. Attributes `data-level-id`, `data-state="open"|"locked"`, `data-index` (0 to n-1). Only one is in the DOM at a time.
- `bridge-book-drawing` (an `<svg>` when open; the empty frame when locked), `bridge-book-stamp` with `data-state="passed"|"locked"`, `bridge-book-about` (open only), `bridge-book-link` and `bridge-book-play` (open only; absent when locked), plus the existing name, place, year and span ids (`bridge-book-name` and so on) if wanted.
- `bridge-book-entry`: one tab per level in order, each with `data-level-id`, `data-state="open"|"locked"` and `aria-current="true"` on the visible one. Tapping one turns to its spread. (This keeps the old meaning of "one entry per level".)
- Hook: `getBook()` gains `page: number | null` (the visible spread's index) and `levelId` (its level), keeping `entries: { levelId, state }[]`. Locked entries still carry no real name anywhere in the DOM (a test can scan `bridge-book` text for the card names).
- Card: `bridge-card-drawing` (the `<svg>`); `bridge-card-why` stays.
- Swipe: a test dispatches a horizontal touch drag on `bridge-book-page` and expects `data-index` to change by one; the first and last spreads ignore it.

## Risks and what to play-test
- The `about` text must add something the year and span chips don't (my samples partly repeat them). Needs a 1 to 2 sentence rule: no repeating the chips.
- Hayden's span and `about` are still "to source", so its spread has a placeholder until then (the chips would read "span to source" in the mock-up only; shipping blocked, not tests).
- The stamp's curved text is small (8.5 to 12 px). It is decoration, so it is exempt from the 14 px rule, but it should be checked on the iPad by eye. Name and place are also in the page text at full size.
- Tabs sit outside the cover on the right; on a 1024 px screen the book is 1004 px wide with 10 px of margin. A play-test should check the tabs aren't clipped on a real iPad (Safari's toolbar).

## Questions for the user
1. **Style:** A (recommended), B or C?
2. **Which spread does the book open on?** Recommendation: the newest stamped one, so a player coming from the result panel sees the bridge they have just passed.
3. **Locked spread:** leave it without a button (recommended; Play is only for open spreads), or add "Go to Level n" when that level is open?
4. **Stamp wording:** name round the top and place round the bottom with PASSED in the middle (shown), or just PASSED plus the level number?
