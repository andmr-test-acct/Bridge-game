# M20c design round: the opening and the level selection (2026-12-23)

**Status: shown to the user, waiting for approval.** Agreed brief: `docs/ideas/2026-12-visual-review-response.md`, sections 3, 6 and 7.

**Open** `mockups/m20c-mockup.html` in a browser: the bar at the bottom switches between the states and options. Pictures: `mockups/m20c-1-opening.jpg` to `m20c-5-cards.jpg`. Sources and build script: `mockups/m20c-src/`.

## What changed since the first pass
- **Rocks and trees:** faceted cliffs in four tones lit from the sun's side, grass that overhangs, two rows of distant trees, haze under the mountains, water with foam and reflections. You can see through the viaduct's arches.
- **The truck** stands inside one wide triangle, with a cream edge and a cream stripe. The truss has fewer, wider triangles and is taller, so the truck's whole top is well below the top beam. Only its rear corner and nose pass behind a beam.
- **Nothing overlaps:** the side scenery is laid out from the middle outwards. Buttons are at least 21 px clear of it at 1366 × 768, 1024 × 768, 1180 × 820, 1280 × 800, 1366 × 650 and 1024 × 690.

## Options (recommendation first)
| Choice | A | B |
|---|---|---|
| Title | Two timber boards with the game's joints as bolts. The boards stretch to any name | Tilted cream and gold letters with a grape edge |
| Left-hand bridge | Small steel truss | Road on two concrete piers. Shorter gaps are the idea behind two river levels, so it hints more |
| Level cards | Picture on top, five in a row | Picture at the left, three in a row; more sky in each picture, but level 10 sits alone on a row |
| Every open level passed | "Every bridge built! 31 of 39 stars", then Choose a level (main button), Sandbox | "Improve a bridge" opens the first level with fewer than three stars |

**The left-hand truss can be built.** Its shape in wood (`mockups/m20c-src/left-bridge.json`), probed on First crossing: `$2,121 of budget $2,750 (77%)`, `win (reached_goal) after 4.17 s`, `Margin: passes, robust`. It's the guide's own row of triangles plus posts, so it shows nothing the guide doesn't already teach.

## Level selection
- Ten main and nine world levels fit without scrolling at 1366 × 768 and 1024 × 768 (752 px tall). In a shorter window the page scrolls.
- The pictures come from the game's scenery code, on one scale up to a 16 m gap, so a wider gap looks wider. Covered wooden truss, Tied arch and Railway truss use stand-in scenes with their approved banks and moods (they are not built on this branch yet).
- Long names take two lines in the widest test font and still fit.
- Contrast: every label is at least 7.6:1; a locked card's border is 4.5:1 against the card.

## Measurements
| | Result |
|---|---|
| Drawing script (both lights, both left bridges) | 10,864 bytes minified, 4,853 gzipped; 16,225 as source |
| Styles for the mock-up (both options) | about 5,600 bytes minified |
| Opening: making the drawing | 7 ms here; 22 ms at a quarter of the speed. With layout: 19 and 73 ms |
| 15 level pictures, first time | 73 ms here (about 5 ms each); 361 ms at a quarter of the speed, 529 ms at a sixth |

- Headless Chromium, 1024 × 768 at double density, middle of 7 fresh loads. **Not a real iPad:** that check stays in the requirements.
- The pictures are worth drawing one per frame after the page appears, then keeping.
- **Size estimate for M20c: 16,000 to 18,000 bytes,** not the 10,000 to 14,000 first estimated. With the other slices' estimates the file would reach about 412,000 to 422,000, under the agreed 430,000.

## Not checked
- The title in the iPad's own rounded font. It was seen in two fonts here.
