# M14: Visual Polish, Acceptance Criteria

**Status:** Pass 1 draft, 2026-12-01, not approved. Scope, slices and decisions only; the full criteria come in pass 2, once you've answered the decisions below.

**Decisions answered 2026-12-01:** the user agreed decisions 1 to 11 as recommended, with the guards from the design check (`docs/design/m14-pass1-check.md`). **Build order changed:** M14a → M14c → M14b → M14e → M14d (speed and size last), and all of M14 after M13 is finished.
**Goal:** the game looks good, not just works: new materials, vehicles, scenery and effects, with the physics colours still easy to read (REQUIREMENTS §11, §16). M14 changes *how things look*, never where things sit or what the physics does.
**Inputs:** `docs/design/brief.md` (2026-11-30), `docs/design/decisions.md` (decisions 1–4, 10–15), and the "Left to M14" list in `docs/acceptance/M13-usability.md`.
**Built on:** `main` as of 2026-12-01 (M2–M12, M11's ten levels). M13 is being built in slices (a to d) at the same time.

## Draft outline (not approved)

### Scope of this pass: the parts that don't touch the layout
M13 moves the panels and rails, re-frames the camera and rebuilds the HUD, toolbar, result panel and level tiles (AC-M13-01 to 05, 13 to 15, 17, 18, 24). So the slices planned now (M14a to M14d) only change what's drawn on the canvas, in world coordinates, plus logic over colour data. None of them reads M13's free scene rectangle, layout regions or DOM panels.

**Two small dependencies on M13, neither on layout:**
- M14b's Force Analysis vehicle and draw-order check use `getDrawOrder()` from AC-M13-11 (M13d). If M14b is built first, it adds that hook itself, with the same shape.
- M14b's snap effect plays on each placed member; with M13b it also plays on each chained member. It works the same either way.

### Deferred to M14e (after M13c and M13d are built), with the reason
| Deferred | Why it waits |
|---|---|
| Panel and button look: opaque white, 2 px ink border, corners, the "lip" shadow, the grape accent `#5a2d82`, the toggled-on tint, disabled at 40%, the 35% backdrop dim (brief §1.5, §3.10) | M13c and M13d rebuild those panels (rails, bottom band, result panel, compact form). Restyling them first means doing it twice and re-fixing M13's tests |
| Icons as inline SVG in place of emoji and glyphs (▶, ❚❚, ✕, ⏪, 🔒, ☰) | The buttons live in M13's toolbar, replay bar, result panel and level tiles; an icon can change a button's width, which M13-03 pins |
| Stars' look (solid `#f5a623`, half-filled) and the stars popping in on the result panel (brief §4) | AC-M13-15 redraws the stars and AC-M13-14 the result panel |
| The sun's position and rule C5 (clear of the framed build area) | Placed as a fraction of the free scene rectangle, which AC-M13-01 and 02 define. M14c draws the sun in a fixed corner until then |
| The contrast checks "as framed" and the 44 × 44 px touch re-check of the restyled chrome | Need M13's final layout |

### Planned slices (one line per criterion)

**M14a: the bridge's new look** (canvas only, today's plain background)
- AC-M14-01 `[Logic]` Material looks: fill, detail colours and width in metres per material, replacing `MATERIALS[*].colour`; rule C2 (each stress colour ≥ 3.0:1 against the ink) computed from the palette.
- AC-M14-02 `[Browser]` Every member is drawn outline, fill, detail: ink `#1e1b2e`, 2.5 px each side, width from metres with a minimum in px (and a cap, decision 2), at the smallest and largest zoom (rule C8).
- AC-M14-03 `[Browser]` Road, steel and cable can be told apart by shape (thick with dashes; flanges and rivets; thin with ticks); the placement preview at 55%; invalid still the red dashed line; selection ring unchanged.
- AC-M14-04 `[Browser]` Test mode and the replay keep the shape and outline, with the band colour as the fill; the danger halo (C7); a broken member as two `#8d6e63` halves. Force Analysis keeps the ramp colours, the dashed slack cable and the thicker overloaded member.
- AC-M14-05 `[Browser]` Joints and anchors: rock footing against a timber plate on stakes; a soil anchor's tag shows its limit ("40 kN" on Soft ground); `getDrawnAnchors()` gains `ground` and `tag`.
- AC-M14-06 `[Browser]` Piers: slot (ghost, dashed, "Pier $1,500" tag), bought (concrete) and selected (3 px `#ffb300`); the build area becomes a thin solid line at 40%.
- AC-M14-07 `[Browser]` The goal flag is chequered (`#ffffff`, `#222222`, ink), never red.
- AC-M14-08 `[Logic]` + `[Browser]` The road's guide dash becomes `#7a8090` (a dated revision of AC-M8-13); the other guide colours follow the new material fills.

**M14b: vehicles and effects** (no scenery needed)
- AC-M14-09 `[Logic]` One body colour per vehicle type; rule C4 (≥ ΔE2000 18 from every reserved colour, ramps sampled every 5%; ≥ 20 between types).
- AC-M14-10 `[Browser]` Each vehicle is drawn as its type; wheels sit where the physics puts them; the convoy's trucks carry roundels 1 (leading) and 2. New hook `getDrawnVehicles()`.
- AC-M14-11 `[Browser]` In Force Analysis the vehicle is drawn in its own colour at 40% alpha, behind the members; the draw order of AC-M13-11 holds in every look.
- AC-M14-12 `[Browser]` Snap effect when a member is placed (grows over 120 ms, end ring pops); the design changes at once, the effect is only drawn. (check in play-test)
- AC-M14-13 `[Browser]` Break effect: two halves, 6–10 splinters and a dust puff, gone within 0.6 s; the same in the replay (seeded by member ID and frame). A soil anchor pulling out gets a dust puff (decision 8).
- AC-M14-14 `[Browser]` Win: a small bounce, the flag waves, 40 confetti over 0.8 s (decision 4). (check in play-test)
- AC-M14-15 `[Logic]` + `[Browser]` Effects never touch the physics (identical `SimResult` and replay frames with effects on and off); off in Force Analysis and the compare view; with reduced motion, no confetti and no snap growth.
- AC-M14-16 `[Logic]` Effect colours (confetti, dust) are ≥ ΔE2000 15 from every reserved colour; splinters use the broken colour on purpose.

**M14c: moods and scenery** (world-space scenery; the sun stays in a fixed corner until M14e)
- AC-M14-17 `[Logic]` Ten moods as data; every bundled level names one; an unknown mood is a `validateLevel` error with an exact message; a level file with no mood still loads (decision 6).
- AC-M14-18 `[Logic]` Rules C1, C3 and C6 computed for every mood, including any added later.
- AC-M14-19 `[Browser]` Terrain: rock against soil banks, high rock, the gorge's far wall; props stand only outside the build area. New hook `getScenery()`.
- AC-M14-20 `[Browser]` A floor to every gap, as in brief §3.2; what falls below the floor or water line is hidden there, with a splash or a dust puff where it crosses (decision 3); the canyon's depth haze and the puff rising from below.
- AC-M14-21 `[Browser]` Water and clouds move on wall-clock time, so they move while a test is paused, and the replay's frames don't change; with reduced motion, the clouds stand still.
- AC-M14-22 `[Browser]` Sky, clouds by time of day (2, 3 or 5), parallax 0.3× and 0.6× when you pan.
- AC-M14-23 `[Browser]` Force Analysis washes the scenery 55% towards white; closing it removes the wash.
- AC-M14-24 `[Browser]` The grid in the new scene (decision 7). (check in play-test)

**M14d: speed, size and "nothing else changes"**
- AC-M14-25 `[Browser]` Two cached scenery layers (decision 5); they're rebuilt only on the brief's triggers, never during a test, the replay, hints, selection or Force Analysis toggling; a small pan doesn't rebuild, a resize does. New hook `getFrameStats()`.
- AC-M14-26 `[Browser]` Frame time on the iPad canvas (1024 × 768, DPR 2, CPU slowed 4×, Heavy river, heavy truck mid-span): the brief's mean ≤ 8 ms, 95th percentile ≤ 16 ms; a rebuild ≤ 120 ms (decision 10 on how strict CI is).
- AC-M14-27 `[Build]` The single file grows by at most 40 KB over the baseline (decision 9).
- AC-M14-28 `[Logic]` Nothing else changes: every level's reference and wrong-attempt `SimResult`, validation and diagnosis are identical to the M13 build's.

**M14e (later, after M13c and M13d):** the deferred list above, about 6 criteria; its pass 1 comes once M13d is built.

### Probe results (2026-12-01)
- *Probed 2026-12-01:* `npm run probe -- first-crossing` → win at 4.17 s, static worst case M14 at 36%, so every member stays in the ok band: the "all green" fixture.
- *Probed 2026-12-01:* `npm run probe -- heavy-river` → win at 9.18 s, worst M25/M6 at 83%: the "warn band shows" fixture. `--heavier 1.1` → still a win.
- *Probed 2026-12-01:* `npm run probe -- heavy-river --wrong heavy-river` → lose (vehicle_fell) at 2.4 s; first failure M18 buckling at t = 2.33 s; then M2, M1, M5 break by 2.4 s: the break, danger-halo and splash fixture.
- *Probed 2026-12-01:* `npm run probe -- soft-ground --wrong soft-ground` → A1 pulls out at 103% (41.03 of 40 kN) at t = 1.67 s: the anchor pull-out fixture, and the "40 kN" tag. Soil limits in the level data: Soft ground 40 kN, Marsh 30 kN, Last crossing 50 kN.
- *Probed 2026-12-01:* `--wrong` on all ten levels, then the run continued for M13's 2 s play-on after a loss (scratch script over `createSimulation`, not committed). **The physics has no floor.** Banks end at y = −6 m (−14 m on the canyons) and pier slots at `bottomY` −6 m, but loose joints keep falling, to between −11.9 m (Wider gap) and −24.1 m (Soft ground) by the end of the play-on. Wreckage first passes y = −6 m between 1.17 s (Last crossing) and 3.42 s (Heavy river), always inside the play-on. Hanging vehicles stay near the road (lowest wheel about −0.3 to −0.5 m); falling ones reach −20 to −22 m. So every loss on a water level makes a splash in the replay, and the floor must hide what passes it (decision 3).
- *Probed 2026-12-01:* the palette (scratch WCAG and CIEDE2000 script): C2 ok 5.08, warn 10.13, danger 3.97:1; C4 car 20.3, truck 18.6, heavy truck 22.9, between types 25.4, 39.4, 56.6; C1 and C3 for First crossing 4.48 / 19.8, The canyon 5.10 / 16.9, Last crossing 3.09 / 17.7. All match the brief. **One exception:** the road's guide dash `#7a8090` against `#111827` is **4.49:1**, not 4.5:1 (decision 11).
- *Probed 2026-12-01:* `vite build --mode single` → the single file is **268 KB** today (72.8 KB gzipped), not the brief's 130 KB: M11's levels and reference designs added the rest. The +40 KB limit is a difference, so it still holds (decision 9).
- *Read from the code:* members are drawn today at a fixed 8 px (road) and 5 px (others) at every zoom; the camera's zoom runs from 5 to 400 px per metre. At the default 50 px/m the brief's widths come to road 19.6 px, steel 13.8, wood 11.5, cable 4.3; at 400 px/m road would be 156 px (decision 2).
- *Read from the code:* the grid is drawn over the whole canvas in every mode today (`src/render/renderer.ts`); the brief doesn't mention it (decision 7).
- *Read from the code:* the convoy's trucks are "Truck 1" (leading) and "Truck 2" in the cards (`combinedVehicle`), so roundel 1 goes on the leading truck.

### Interactions to settle in pass 2
- **Wheels where the physics puts them** wins over every effect, except the win bounce, which happens after the vehicle has reached the flag and moves the whole drawing, never the reported positions.
- **"The only dashed outline"** (brief §3.8) is the unbought pier slot among the scenery and supports; the guide (AC-M8-13), the invalid preview and Force Analysis's slack cable stay dashed.
- **The result scene** (AC-M13-13) shows frame b − 1, before the first break, so no break effect shows behind the result panel; the replay shows it.
- **Last crossing's wrong attempt** breaks at t = 0 s (self-weight): the effects must cope with a break on frame 0.
- **Existing tests that will need dated revisions:** `tests/integration/hints-guide.test.ts` (road guide colour, line width 5), `design-renderer.test.ts` and `test-mode.test.ts` (they read the canvas calls for stroke colours and widths), and AC-M8-13 (the road's guide colour). M6's dashed pier slot stays dashed, so its wording holds.

## Decisions for you
Numbered so you can answer in one message. **(play)** marks a choice about what you see or do, for the design check.

1. **Slices:** build M14a (bridge look), M14b (vehicles and effects), M14c (moods and scenery), M14d (speed and size) now, alongside M13, and leave M14e (panels, buttons, icons, stars, sun) until M13c and M13d are built? **Recommended: yes**, in that order.
2. **(play) Member widths.** The brief makes members thick in metres, so they grow as you zoom in (road about 20 px at the default zoom, against 8 px today, and 156 px fully zoomed in). Options: (a) the brief's widths with no cap; (b) **the brief's widths, capped at road 24 px, steel and wood 16 px, cable 6 px, and the selection radius widened to half the drawn width so a click on a thick member's edge still selects it** (recommended, check in play-test); (c) keep fixed pixel widths and only add the outlines and patterns.
3. **(play) What falls below the floor.** The physics has no floor (probed: wreckage falls to −24 m). Options: (a) **hide everything below the floor or water line, with a splash or a dust puff where it crosses** (recommended: simple, honest to the physics); (b) draw wreckage resting on the floor (a second, drawing-only physics; more work, and the hook's positions would disagree with the picture); (c) add a real floor to the physics (changes `SimResult` and validation; not M14).
4. **(play) Confetti on an over-budget pass?** **Recommended: the bounce and the waving flag whenever the vehicles reach the flag; confetti only when you pass within budget.** It's seeded from the run, so the replay shows it too. Or confetti on every win.
5. **Scenery cache size.** (a) **The whole canvas plus the 25% margin** (recommended: doesn't need M13's layout, so M14d can be built now; about 28 MB per layer on an iPad at DPR 2, to confirm on a real iPad); (b) the free scene rectangle, as the brief says (smaller, but waits for M13c).
6. **Where a level's mood is set.** (a) **A `mood` field in the level file; a level without one gets a default mood by its terrain (soil anchors give farmland, otherwise meadow midday); an unknown mood is a validation error** (recommended: custom levels can pick one, and old level files still load); (b) a map from level ID to mood in code.
7. **(play) The grid.** Today it covers the whole canvas in every mode. **Recommended: in Build mode only, inside the build area, pale (white at about 35%), and hidden in Test mode, the replay and Force Analysis** (check in play-test). Or keep it as today over the scenery.
8. **(play) A soil anchor pulling out** (not in the brief). **Recommended: a dust puff in the bank's earth colour at the anchor, and the plate and stakes move with the freed joint** (check in play-test). Or no effect.
9. **The size baseline.** The brief says "over the M13 build", but M14a may be built before M13 is merged. **Recommended: the `main` build that M14a starts from, stored in a file, with a limit of +40 KB** (268 KB today). Or wait for M13's build.
10. **How strict the frame-time test is in CI.** Throttled timing on shared CI machines is noisy. **Recommended: CI checks a loose bound (mean ≤ 12 ms, 95th percentile ≤ 24 ms), and the brief's 8 and 16 ms are checked locally and at sign-off on the iPad.** Or the strict numbers in CI.
11. **The road's guide dash** measures 4.49:1, not 4.5:1. **Recommended: keep `#7a8090` and set the threshold at 3.0:1** (the usual standard for graphics, as rule C1 uses). Or lighten it to pass 4.5:1.

*CI time budget (estimate, refined in pass 2):* M14a about 2.5 min (7 browser tests); M14b about 2.5 min (7 browser tests); M14c about 2.5 min; M14d about 2 min, plus a build for the size check. No slice pushes an acceptance job near 20 minutes.
