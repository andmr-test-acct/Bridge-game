# M19b2: the guide card (mock-ups, 2026-12-23)

Mocked in a throwaway copy of `claude/bridge-m19b2-build`, so the pictures are the real game. Nothing in `src/` has changed.
Pictures are in `mockups/`: `m19b2-guide-1-options-step1.jpg`, `-2-A-laptop-states.jpg`, `-3-A-ipad.jpg`, `-4-marks-contrast.jpg`.

## Options
| | What | Added to the single file (measured on the mock) |
|---|---|---|
| **A** (recommended) | Card at the top centre, over the bridge and just under the toolbar. While a result shows, it moves beside the result panel. | about 3.1 KB |
| B | The same card in the left rail. Text wraps at 288 px, and it's still off to the side. | about 2.3 KB |
| C | A welcome card first ("Show me how" / "I'll work it out"), then A. One more press; Skip already does the second button's job. | about 3.9 KB |

Every figure includes the numbered marks and the pulse, but not ending the wood chain. The build is 356,876 bytes, so A lands near 360,000. The brief's guess of 359,000 is too low; 361,000 leaves about 1 KB.

## Placement of A
- The card is out of the rail, so the rail closes (unless hints are open) and the bridge is re-centred. The camera gives up 40 px at the top, which is enough to put the build area below the card.
- Scale: laptop 63.6 to 59.7 px/m (6% smaller); iPad 52.6 to 62.5 px/m (19% bigger).
- After a failed test the card sits in the bottom band, to the right of the result panel. At the top it would clash with the test bar.
- While Explain is open the card steps aside: on the iPad there isn't room for both. Back to build stays outlined.

## Measured boxes (left, top, right, bottom in CSS px)
| State | Laptop 1280 x 720 | iPad 1024 x 768 |
|---|---|---|
| Toolbar bottom | 84 | 104 |
| Card, building steps | 300, 92, 980, 180 (181 when the text takes two lines) | 172, 112, 852, 200 (201) |
| Build area top (y = 4 m) | 184 | 206 |
| 2 m above the road | 303 | 331 |
| Road line, x = 0 to 8 | y 422, x 476 to 953 | y 456, x 340 to 840 |
| Lower supports (y = -2 m) | 541 | 581 |
| Card, hints open | 450, 92, 1130, 180 | 302, 112, 982, 200 |
| Force Analysis bar; card below it | bar to 156; card 164 to 252; build area from 249 | bar to 176; card 184 to 272; build area from 271 |
| Result panel | 6, 621, 726, 714 | 6, 665, 726, 762 |
| Card beside it | 732, 621, 1092, 714 | 732, 665, 1012, 762 |

- **Covers:** no toolbar control, no part of the bridge up to 2 m, no mark, no support, no Force Analysis bar, no result button. With Force Analysis open it overlaps the top 3 px (laptop) or 1 px (iPad) of the build area.
- **Hint panel:** no clash; the card moves right with the scene. **Explain:** no clash, because the card steps aside. **Member tooltip:** 346 to 368 on the laptop, clear of the card for a top at 1.5 m; the iPad tooltip was only seen on screen, not measured. A top at 3.5 to 4 m could bring it under the card, so draw tooltips over the card.
- **Clicks:** in both sizes the canvas received every click and tap at the marks, and two wood pieces were placed.
- **Not measured:** See it leaving Explain open, a wider system font, a zoomed or panned camera.

## Sizes and colours
- **Card:** 680 px wide (or the free width less 16), at least 88 px high; cream `#fff4e0`, ink border `#1e1b2e`, 10 px left edge `#b34f00`.
- **Text:** heading 15 px at weight 800; step count 13 px `#5b5870` (6.3:1); instruction 19 px ink (15.4:1). Beside a result: 360 px (laptop) or 280 px (iPad) wide, instruction 17 px.
- **Outline:** 3 px `#b34f00`, 2 px away from the button, with a fading glow every 1.6 s. With reduced motion it stays still (checked). `#b34f00` replaces today's `#c85a00`, because white numbers on it reach 5.2:1 (4.3:1 before).
- **Next mark:** `#b34f00` disc, radius 17, white number 21 px, plus an outer ring at radius 25. **Later marks:** white disc, radius 14, ink number 17 px. **Done:** white disc with a tick.
- Every mark has an ink ring and a white halo. Against sky, hills, water, wood, grass, road and earth, one of the two is always at least 4:1. The orange alone isn't (1.5:1 on deep water, 2.2:1 on wood), so keep both.
- **Colour-blind safe:** the next mark also differs by size, by its extra ring and by its filled disc. It reads in the simulated red-blind, green-blind and greyscale views.
- **Physics colours:** the orange isn't a stress, tension, compression or highlight colour, and the marks never show with stress colours. It's closest to wood `#e39a4a`, which is why the disc has its ring and number.

## Risks
- The marks don't pulse. A pulse on the canvas would redraw the whole scene all the time in Build, which costs iPad battery.
- AC-M19-18 (panel in the rail) and AC-M19-21 (`guide-fit.spec.ts` checks the panel is inside the rail) both need revising.
- Skipping or finishing the guide re-frames the scene once, because the level note's rail comes back.
- Marks 1 and 3 must follow the ends of a hand-laid road piece. The mock assumes 2 m pieces.
