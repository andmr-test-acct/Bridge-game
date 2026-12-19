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

## 4. Recommendation: A now, B if you will lift the target a little (SUPERSEDED 2026-12-19: the user chose Direction B; see section 6)
A is numbers only, and the cross-member joints are the cue that matters. B looks best and is worth it if you raise the 319,000 target by about 100 bytes (the hard limit is 370,143). Not C.

**Exact numbers for A:** `masonry`: fill `#a59f95`; details `mortar: '#3d3830'`, `highlight: '#c9c4ba'`; widthM 0.3, minPx 5.5, capPx 18 (unchanged); pattern `'mortar'`. Drawing: mortar line width 1.2 to 2; line spans the full width (drop `lo`/`hi` offset); minimum spacing 8 to 9 px; `NEUTRAL_OVERLAY.mortar` alpha 0.3 to 0.4. `MATERIALS.masonry.colour` follows the fill (AC-M14-01). Contrast: joint against body 4.42:1; body against the ink outline 6.75:1; touch targets and widths are unchanged (stone bar 5.5 to 18 px; joints 2 px at 1x on the iPad, 20 px apart at fit zoom).

## 5. What it would revise (not done)
- **AC-M18-11:** the look line (fill `#c2b49c`, mortar, highlight, "alternate lines offset") and the guide line (guide colour is cream, not "its fill"; add 3:1 against the outline and state the build-area figure 1.89:1). Button swatch `#c2b49c` becomes the new fill. The build-record note on "mortar every 0.5 m, alternate offset" is revised.
- **Manual check (AC-M18-15):** "Stone looks like stone…" stays; add "hint 3's guide can be seen on an empty canvas".
- **Tests pinning today's numbers (grep on the build branch):** `tests/acceptance/m18/stone-look.test.ts` (fill, mortar, highlight, `guideColour('masonry')` and 8.70/8.23); `stone-look.spec.ts` (swatch and drawn fill `#c2b49c`); `stone-material.test.ts` (`colour: '#c2b49c'`); `tests/unit/render/stone-mortar.test.ts` (mortar colour `#7a6a55`, 8 px spacing and line counts); the comment in `tests/support/hook-m18a2.ts`. No M14 test pins stone (they loop over the four main materials). The size test needs no change if A.

## 6. Direction B: exact spec (decided 2026-12-19)
The user chose **B (irregular courses)**, the **cream guide `#f6f0e2`** (second exception to "guide colour is the fill", beside the road), and the guide core stays **3 px** for every material. Applied and measured on a worktree of `origin/claude/optimistic-einstein-rob42w` (not committed). Pictures: [laptop arch, 50 px/m](mockups/m18a2-stone-B-laptop-arch.jpg), [iPad arch, 40 px/m, 2x](mockups/m18a2-stone-B-ipad-arch.jpg), [iPad, hint 3 guide on an empty canvas](mockups/m18a2-stone-B-ipad-hint3-guide.jpg).

**Look entry (`MATERIAL_LOOKS.masonry`):** pattern `'mortar'`; `fill` = **light tint `#aca69c`**; details `mortar: '#3d3830'`, `highlight: '#c9c4ba'`, `dark: '#948e84'` (the dark tint; `DETAIL_ROLES.mortar` = mortar, highlight, dark, so the hook's `detail` list for stone has **three** entries, in that order); `widthM 0.3`, `minPx 5.5`, `capPx 18` (unchanged). `MATERIALS.masonry.colour` = `#aca69c` (AC-M14-01); the Stone button swatch = `#aca69c`.

**Block-length rule (pure; no random, no IDs):** a stone member (or each drawn piece of a broken one) is measured from its **start point** (the piece's `from`) in metres, `L = screen length / zoom`. Block lengths come from the fixed table `BLOCK = [10, 7, 12, 9, 13, 8, 11, 10]` in **units of 0.05 m** (0.50, 0.35, 0.60, 0.45, 0.65, 0.40, 0.55, 0.50 m; the mean is exactly 0.5 m), indexed by **block number k from 0, wrapping: `BLOCK[k mod 8]`**. Candidate joints sit at the running sums, kept in integer units: `u_k = BLOCK[0] + ... + BLOCK[k]`, `t_k = 0.05 * u_k` m (0.50, 0.85, 1.45, 1.90, 2.55, 2.95, 3.50, 4.00, 4.50, ...). Walk k upward and stop at the first candidate with **`L - t_k < 0.25 m`**: the last block takes the remainder, so it is never shorter than 0.25 m, and can be up to 0.25 m longer than its table entry (a joint is not placed at the end; the member's end is the joint). Keep a candidate only if it is **at least 8 px from the last kept joint (the start counts as 0) and at least 8 px from the member's end**; otherwise skip it (the walk goes on). So at 23 px/m or more nothing is skipped (smallest block 0.35 m = 8.05 px); below that, some are. Same members give the same picture on every run and at every zoom except for the skips. Neighbouring members meet at their shared joint circle; interior joints of neighbours are not aligned (members have no shared start), which is fine for rubble.
**Tints:** the visible blocks (after skips) alternate **block 0 light (`fill`), block 1 dark, block 2 light, ...**. The dark blocks are painted as a full-width butt-capped stroke of `#948e84` over the fill; the joints are full-width 2 px `#3d3830` lines across the member (no offset); the 1 px `highlight` edge on the upper side stays as today. Draw order: dark blocks, highlight edge, joints.

**Force Analysis and Test mode:** fill = the stress band (unchanged). Detail roles become neutral overlays: `mortar` black **0.4** (was 0.3; joints still read on yellow), `highlight` white 0.18 (unchanged), new role `dark` black **0.14** over the odd blocks (even blocks are the plain band, so the pair is a subtle stripe). **Guide (hint 3 and the full guide):** `guideColour('masonry') = '#f6f0e2'`; the guide stays **plain** (3 px cream core in a 5 px `#111827` outline, dashed, as for other materials; no block joints, no tints). Matched members keep the existing 0.25 alpha.

**Contrast (WCAG ratios, computed from the hex values):**
| Pair | Ratio |
|---|---|
| light `#aca69c` / ink `#111827` | 7.34 |
| dark `#948e84` / ink | 5.46 |
| light / build area `#c8ac95` | 1.13 |
| dark / build area | 1.52 |
| joint `#3d3830` / light, / dark | 4.81, 3.58 |
| light / dark (the tint step) | 1.34 |
| light vs steel `#8fb0d8`, cable `#d0d6de`, wood `#e39a4a`, road `#3a3d4a` | 1.08, 1.65, 1.03, 4.46 |
| dark vs steel, cable, wood, road | 1.45, 2.22, 1.39, 3.32 |
| cream `#f6f0e2` / ink | 15.61 |
| cream / build area | 1.89 |
| cream / light tint, / dark tint | 2.13, 2.86 |
Honest reading: the light tint is about as bright as steel and wood (1.03 to 1.08), so stone is told apart from them by **pattern** (cross joints, dark blocks, grey hue), not by brightness; it separates from the build area by the 2.5 px ink outline (7.34 and 5.46 against ink), not by the fill (1.13 and 1.52). The cream guide passes 3:1 against the outline only; against the area (1.89) and the tints (2.13, 2.86) it relies on the outline, as decided.

**Byte cost (measured, `build:single`):** before 318,830 bytes; with this spec **319,303 bytes (+473)**. That is 303 over the current 319,000 target (the 370,143 hard limit is far away). Not changed here, as asked. `build:test` and `tsc --noEmit` pass on the worktree.

**Tests that would pin it (grep on the build branch):** `tests/acceptance/m18/stone-look.test.ts` (fill, mortar, highlight, guide colour, the 8.70 and 8.23 figures: now `#aca69c`, `#3d3830`, `#c9c4ba`, `#f6f0e2`, 15.61 against ink); `stone-look.spec.ts` (swatch and drawn fill); `stone-material.test.ts` (`colour: '#aca69c'`); `tests/unit/render/stone-mortar.test.ts` (rewrite: for L = 4 m at 40 px/m the joints are [0.5, 0.85, 1.45, 1.9, 2.55, 2.95, 3.5], 7 in all, because 4.0 is within 0.25 m of the end; also the 8 px skips at 10 px/m, the remainder rule, and the tint order); `tests/support/hook-m18a2.ts` (comment). **M14:** `tests/acceptance/m14/looks.test.ts` and `structure-build.test.ts` loop over `MAIN_MATERIAL_IDS` (the four main materials) and do not see stone; `structure-run.test.ts` compares the neutral overlay per member (`overlayOf`), so check it does not include stone (it has no stone members; the `mortar` alpha change is invisible to it).
