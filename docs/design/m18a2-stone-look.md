# M18a2: the stone look and its guide colour (design note, 2026-12-19)

Checked on `origin/claude/optimistic-einstein-rob42w` (built `build:test`, driven with Playwright). Mock-up page: [mockups/m18a2-stone.html](mockups/m18a2-stone.html) (`?p=arch|zoomout|mats|guide&z=<px per metre>`). The user decides; nothing in `src/` or the tests was changed.

## 1. The guide (hint 3): your reading is right
- **What I saw:** revealing hint 3 turns the guide on at once (button reads "Hide guide"). On the empty canvas only thin dark dashes show: [laptop, today](mockups/m18a2-stone-0-today-hint3-laptop.jpg). The cream-beige fill disappears into the build area. If you press "Show guide" again it turns the guide **off**, which may read as "it did not load".
- **Numbers:** stone fill `#c2b49c` against the build area (`#c8ac95`, measured on the canvas) is **1.05:1**. The fill is only a 3 px core inside a 5 px ink outline, so you see ink edges, not stone. Against the outline `#111827` it is 8.70:1 (AC-M18-11 passes, but it asks the wrong question). Over a loaded bridge the ink outline carries it, and it reads, but the core is still the same beige as the stone it sits on (1.3:1).
- **3:1 against both is not possible with one colour.** Lighter than the build area tops out at 2.14:1 (white). Darker needs luminance about 0.12 to meet either, and then both land near 2.9:1 (a dark brown `#4a3f35` gives 4.77 against the build area but only 1.73 against the outline). **Proposal: cream `#f6f0e2`:** 15.61:1 against the outline, 1.89:1 against the build area, 2.31:1 against look A's stone body. It is not the highlight yellow `#ffd54f` (the ink outline sits between them). See [guide mock-up](mockups/m18a2-stone-5-guide.jpg): the dashes now read on an empty canvas and over the bridge.
- **Cost:** a second exception beside the road (`GUIDE_STONE_COLOUR`): about 40 bytes. AC-M14-08 says guide = fill for wood, steel and cable; stone joins the road as an exception.
- **Not changed:** the 3 px core. Widening it (to 4 px, all materials) would help most but revises AC-M8-13. Cable has the same weak spot on beige (fill `#d0d6de`, 1.47:1); not looked at here.

## 2. Why stone reads as grey wood
The fill is nearly the build area's colour, the mortar is a hairline (1.2 px) on only **half** the width, alternating, so it looks like stitching on a plank. A plank's cue is lines **along** the member; stone's should be joints **across** it. That rule also helps colour-blind players: wood's grain and steel's flanges run along, stone's joints run across.

## 3. Three directions
All three: darker body so it separates from the beige build area and from steel (`#8fb0d8`) and cable (`#d0d6de`); joints full width. In Force Analysis the fill is the stress band; the joints stay as a dark overlay, so stone reads in all three bands ([zoomed out and stress](mockups/m18a2-stone-3-zoomed-out-and-force-analysis.jpg), [five materials](mockups/m18a2-stone-4-five-materials.jpg)).
- **A. Cut blocks.** Body `#a59f95`, full-width joints `#3d3830`, 2 px, every 0.5 m (9 px minimum). Numbers plus removing the half-width offset. About 0 to +20 bytes.
- **B. Irregular courses.** A, plus block lengths varying 0.7 to 1.3 times the spacing and alternate light/dark tints per block. Looks most like masonry. New code for block lengths and tints: about +200 to +250 bytes (over the 319,000 target by about 50).
- **C. Pale mortar on dark stone.** Body `#8c867c`, joints `#ece5d6`. Strongest body contrast against the build area (1.68:1), but the pale ticks read as ladder rungs at laptop size. Build look only: in Force Analysis the overlay must go dark (black 0.4), as in A and B, because white mortar vanishes on the yellow band. About +10 bytes.
- Images: [laptop](mockups/m18a2-stone-1-laptop-arch.jpg), [iPad](mockups/m18a2-stone-2-ipad-arch.jpg) (arch reference at 50 and 40 px per metre; the mock-up's arch uses the 28-member reference). Zoomed out (22 px/m) the joint dots hide most members in every direction; A and B still show a grey body with a ladder of joints where today's beige shows nothing.

## 4. Recommendation: A now, B if you will lift the target a little
A is numbers only, and the cross-member joints are the cue that matters. B looks best and is worth it if you raise the 319,000 target by about 100 bytes (the hard limit is 370,143). Not C.

**Exact numbers for A:** `masonry`: fill `#a59f95`; details `mortar: '#3d3830'`, `highlight: '#c9c4ba'`; widthM 0.3, minPx 5.5, capPx 18 (unchanged); pattern `'mortar'`. Drawing: mortar line width 1.2 to 2; line spans the full width (drop `lo`/`hi` offset); minimum spacing 8 to 9 px; `NEUTRAL_OVERLAY.mortar` alpha 0.3 to 0.4. `MATERIALS.masonry.colour` follows the fill (AC-M14-01). Contrast: joint against body 4.42:1; body against the ink outline 6.75:1; touch targets and widths are unchanged (stone bar 5.5 to 18 px; joints 2 px at 1x on the iPad, 20 px apart at fit zoom).

## 5. What it would revise (not done)
- **AC-M18-11:** the look line (fill `#c2b49c`, mortar, highlight, "alternate lines offset") and the guide line (guide colour is cream, not "its fill"; add 3:1 against the outline and state the build-area figure 1.89:1). Button swatch `#c2b49c` becomes the new fill. The build-record note on "mortar every 0.5 m, alternate offset" is revised.
- **Manual check (AC-M18-15):** "Stone looks like stone…" stays; add "hint 3's guide can be seen on an empty canvas".
- **Tests pinning today's numbers (grep on the build branch):** `tests/acceptance/m18/stone-look.test.ts` (fill, mortar, highlight, `guideColour('masonry')` and 8.70/8.23); `stone-look.spec.ts` (swatch and drawn fill `#c2b49c`); `stone-material.test.ts` (`colour: '#c2b49c'`); `tests/unit/render/stone-mortar.test.ts` (mortar colour `#7a6a55`, 8 px spacing and line counts); the comment in `tests/support/hook-m18a2.ts`. No M14 test pins stone (they loop over the four main materials). The size test needs no change if A.
