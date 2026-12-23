# Design brief: M14 visual polish

**Status:** draft for your review, 2026-11-30.
**For:** the requirements-writer, who turns it into M14's acceptance criteria.
**Built on:**
- [decisions.md](decisions.md) (2026-11-30): style B with A's pale far layers, moods by terrain with time-of-day variety, a colour per vehicle type, +25–40 KB, dark outlines, cached scenery, and the vehicle behind the web;
- the [usability audit](usability-audit.md);
- the mock-ups in [mockups/](mockups/README.md).

**What it covers:** everything drawn on the canvas, plus the look (not the layout) of the DOM panels and buttons.

**Two new mock-ups go with it:**
- [d-elements.html](mockups/d-elements.html): the vehicle types side by side, every material in every look, rock and soil anchors, and the pier's three states.
- [e-ten-moods.html](mockups/e-ten-moods.html): one mood per level, in M11's order.

| | Laptop 1280 × 800 | iPad 1024 × 768 |
|---|---|---|
| Elements | ![](mockups/d-elements-laptop.png) | ![](mockups/d-elements-ipad.png) |
| Ten moods | ![](mockups/e-ten-moods-laptop.png) | ![](mockups/e-ten-moods-ipad.png) |

## 0. What M14 depends on from M13

M13 (the usability fixes) comes first. This brief assumes M13 has delivered:
1. **Fixed panel places:** hints in a left rail, the explanation in a right rail, and the result panel, replay bar and free body diagram along the bottom. The camera frames only the **free scene rectangle** that's left (decision 6). M14 uses that rectangle for three things:
   - the scenery cache's size (§5);
   - where the sun may sit (§1.6, rule C5);
   - the contrast checks (§1.6), which apply to the *build area as framed*.
2. **A stable toolbar and HUD.** M14 restyles them (§3.10) but doesn't move them.
3. **The failure moment behind the result panel** (decision 7). M14's break effects (§4) must look right paused on that frame.
4. **Road as the starting material, with chained placement** (decision 5). M14's snap pop (§4) plays on every chained joint.

If M13 changes any of these, the panel sizes and the contrast checks here should be re-read against them. Nothing else in M14 depends on M13.

---

## 1. Palette

### 1.1 Colours reserved for physics

Scenery, props, vehicles and effects must never use these colours, or colours close to them (rules C3 and C4). They're listed with their source, and none of them changes in M14.

| Name | Hex | Where it's used | Source |
|---|---|---|---|
| Stress ok (<60%) | `#43a047` | Test mode, the replay | `src/render/stress-colours.ts` |
| Stress warn (60–90%) | `#fbc02d` | Test mode, the replay | same |
| Stress danger (>90%) | `#e53935` | Test mode, the replay | same |
| Tension ramp | `#bdd7ee` → `#084594`, overloaded → `#031946` | Force Analysis, the compare view | `src/render/analysis-colours.ts` |
| Compression ramp | `#fcbba1` → `#a50f15`, overloaded → `#500005` | same | same |
| Slack | `#9e9e9e` | Force Analysis (cables) | same |
| Broken member | `#8d6e63` | Test mode, the replay | `stress-colours.ts` |
| Highlight | `#ffd54f` | See it, Why this works, the replay | M9 |
| Selection | `#ffb300` | the Select tool, the selected pier | M3 and M9 |
| Guide outline | `#111827` | hints 3 and 4 | AC-M8-13 |
| Guide material colours | the Build colours in §1.3 | hints 3 and 4 | AC-M8-13 (by reference) |

**Building-feedback colours also stay as they are:**
- snap target `#10b981`;
- hover `#3b82f6`;
- invalid `#d32f2f`;
- reaction arrows `#2e7d32`;
- member arrows `#6a1b9a`;
- load arrows `#37474f`.

These are drawn on top of everything, so they're readable, but vehicles and scenery should avoid them too.

### 1.2 Ink and structure (every mood)

| Role | Hex | Notes |
|---|---|---|
| **Outline ink** | `#1e1b2e` | Every member, joint, anchor, vehicle, pier, bank edge and prop in the foreground. |
| Joint fill | `#ffffff` | A ring in outline ink. |
| Anchor symbol | `#1e1b2e` | The pin triangle and the roller's triangle. |
| Rock footing | `#9aa0aa`, hatch `#5c6270` | Under rock anchors. |
| Soil plate and stakes | `#b07a46`, `#8a5a32` | Under soil anchors. |
| Tag fill | `#fff4e0` | The kN and price tags, in outline ink. |
| Concrete (pier) | `#cbc5bd`, cap 12% lighter | Faceted. |
| Goal flag | `#ffffff` and `#222222` chequers, ink pole | It replaces today's red flag (`#e53935` is danger). |

### 1.3 Materials (Build look)

Each material has its own colour **and** its own shape. Road, steel and cable must be told apart by shape alone (§3.6).

| Material | Fill | Detail colours | Width (m), at least (px) |
|---|---|---|---|
| Road | `#3a3d4a` (asphalt) | Top surface `#5a5f6b`; centre dashes `#ffffff` | 0.34 m, at least 4.5 px |
| Wood | `#e39a4a` | Grain `#b06f2e`; top highlight `#f0b878` | 0.20 m, at least 4.5 px |
| Steel | `#8fb0d8` | Flanges `#4f6d92`; rivets `#e6eef8` | 0.24 m, at least 4.5 px |
| Cable | `#d0d6de` (silver) | Twist ticks `#5d6673` | 0.075 m, at least 3 px |

Widths are multiplied by the style's `memberScale` of 1.15. **This replaces today's `MATERIALS[*].colour`** (road `#4a4a4a`, wood `#b9834a`, steel `#5f7690`, cable `#2b3a4a`), whose three dark tones were the audit's issue 6.
- **The guide uses these colours** (AC-M8-13 refers to "the material colour", so its wording holds), **except for road**.
- The road's guide dash is `#7a8090`, because `#3a3d4a` on the guide outline `#111827` is only 1.6:1. This is a dated revision of AC-M8-13 for the requirements-writer.
- Contrast of each guide dash against the guide outline:

  | Road (`#7a8090`) | Wood | Steel | Cable |
  |---|---|---|---|
  | 4.5:1 | 7.6:1 | 7.9:1 | 12.1:1 |

### 1.4 Vehicles: one body colour per type

| Type | Body | Trim (cab, stripe) | Windows | Wheels and hubs | Smallest ΔE2000 to any reserved colour |
|---|---|---|---|---|---|
| Car | `#ec4899` (pink) | `#fff4e0` | `#9fe6ff` | `#2a2738`, `#e8e6f0` | 20.3 |
| Truck | `#8b5cf6` (violet) | `#fff4e0` | `#9fe6ff` | `#2a2738`, `#e8e6f0` | 18.6 |
| Heavy truck | `#0e9f9a` (teal) | `#fff4e0` | `#9fe6ff` | `#2a2738`, `#e8e6f0` | 22.8 |

- **The convoy** (Last crossing) is two **trucks**, in truck violet, with a cream roundel on each trailer reading **1** and **2**. That matches the explanation cards' "Truck 2, rear axle", so you can see which truck a card means. (Question 1 asks whether the convoy should have its own colour instead.)
- **The ΔE figures** were measured against every colour in §1.1, with the Force Analysis ramps sampled every 5%.
- **The three types differ from each other** by ΔE2000 25.4 (car and truck), 39.4 (truck and heavy truck), and 56.6 (car and heavy truck).

### 1.5 UI chrome (DOM)

| Role | Hex | Notes |
|---|---|---|
| Ink (text, borders) | `#1e1b2e` | The same as the canvas outline, so the panels match the scene. |
| Muted text | `#5b5870` | |
| Panel fill | `#ffffff`, **opaque** | The audit found see-through panels (13, 36, 39). |
| Primary accent | `#5a2d82` (grape) | Test, Next level, Back to build: today these are green (stress ok) and blue (tension), and both move to grape. |
| Toggled-on tint | `#f1e9f8`, with a grape border | Selected tool, material, Force Analysis. |
| Backdrop dim | `#1e1b2e` at 35% | Full screen: the audit found a half-dimmed toolbar (36). |
| Stars | solid `#f5a623` with an ink outline; semi-solid is half-filled; empty is an outline only | DOM only, never on the canvas. |

**The physics colours in the DOM** appear only where the text is about the physics: the stress legend, the Force Analysis legend, the failure banner, and the explanation cards' quoted figures.

### 1.6 Contrast rules (testable)

The stress colours have low contrast against scenery itself (as low as 1.1:1). **The outline carries readability:** each stress colour stands out against the ink, and the ink against the background. So the rules are about the outline, plus hue distance so that a member never "sinks" into scenery of the same hue.

The **bridge band** of a mood means:
- the three sky stops;
- the washed far layer, the washed near layer and the gorge's far wall (formulas in §2);
- the bank earth.

These are the backgrounds any member can sit in front of.

| Rule | What | Threshold | Lowest across the ten moods |
|---|---|---|---|
| **C1** | Outline ink against every bridge-band colour (WCAG ratio) | ≥ 3.0:1 | 3.09:1 (Last crossing, sky top) |
| **C2** | Each stress colour against the outline ink | ≥ 3.0:1 | 4.0:1 (danger) |
| **C3** | Each stress colour against every bridge-band colour, as a hue distance (ΔE2000) | ≥ 15 | 16.9 (The canyon, danger against the red rock) |
| **C4** | Each vehicle body against every reserved colour in §1.1 (ΔE2000), and the types against each other | ≥ 18 against reserved; ≥ 20 between types | 18.6; 25.4 |
| **C5** | The sun is drawn outside the build area's framed rectangle, or with no part of its disc within 0.5 m of any member | Geometry | Placed by `sun.x`, `sun.y` per mood |
| **C6** | Force Analysis: the scenery is washed 55% towards white. For each ramp colour, the larger of (against the ink) and (against the washed band) must reach the threshold | ≥ 3.0:1 | 4.08:1 (dark compression against Last crossing's washed sky) |
| **C7** | The danger member gets a halo: `#e53935` at alpha 0.35, 10 px wider than the member | Present whenever band = danger | — |
| **C8** | Members are at least the minimum widths in §1.3, and the outline is 2.5 px on each side, at every zoom | Width | — |

C1 to C6 can all be computed from the palette in code. No screenshots are needed (§6).

---

## 2. Moods: one per level, in M11's order

**Moods follow terrain**, and the time of day varies across the campaign:

| Time of day | Levels |
|---|---|
| Morning | 1, 5 |
| Midday | 2, 3, 9 |
| Afternoon | 4, 6 |
| Overcast | 7 |
| Dusk | 8 |
| Sunset | 10, the finale |

**Derived colours, the same formula for every mood** (`mix` is linear in sRGB):
- **washed far layer** = `mix(far, skyBottom, 0.35)`;
- **washed near layer** = `mix(near, skyBottom, 0.2)`;
- **gorge far wall** = `mix(earth, skyBottom, 0.45)`.

This is A's "pale far layers" rule, made exact. The table gives each base colour, then (after →) its washed result.

| # | Level and mood | Sky (top → mid → bottom) | Sun | Far → washed | Near → washed | Horizon trees | Earth / strata | Cap (grass or sand) | Gorge wall | Floor and water (surface / deep / foam) | Vegetation (leaf, leaf 2, trunk) | C1 | C3 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | First crossing: **meadow gorge, morning** | #7cc8ef → #b5e2f6 → #eaf7fd | #fff1b0 | #a9bde8 → #c0d1ef | #9fd39a → #aedaae | #6fae7f | #b8743f / #9a5c30 | #5ccf3f | #ceaf94 | stream: bed #cdb68a; water #6fd0ee / #2f93c9 / #d8f6ff | #2e9e4f, #7fd13b, trunk #7a4a2a | 4.48 | 19.8 |
| 2 | Wider gap: **meadow gorge, midday** | #3fb3ee → #8fd8f7 → #dcf6ff | #fff1a8 | #9db4e6 → #b3cbef | #98d197 → #a6d8ac | #5fa874 | #b86f3f / #985a30 | #5ccf3f | #c8ac95 | stream: bed #d6bd8c; water #4cc6ec / #1f84c0 / #d0f4ff | #2e9e4f, #7fd13b, trunk #7a4a2a | 4.30 | 17.5 |
| 3 | Stronger stuff: **granite quarry, midday** | #5bb8e8 → #a8dcf2 → #e8f6fb | #fff1b0 | #b3bfd6 → #c6d2e3 | #a9c3a2 → #b6cdb4 | #6f9c80 | #8a8f99 / #a7acb5 | #6cbf4a | #b4bdc5 | scree: bed #b9bcc2; water #7fcfe6 / #3f95bf / #e0f6fc | #2f7d4f, #5aa04a, trunk #6a4a32 | 5.17 | 23.3 |
| 4 | Soft ground: **farmland, afternoon** | #78bfe8 → #bfe2f2 → #fbeedd | #ffe6b0 | #c3b9d8 → #d7ccda | #b9cf96 → #c6d5a4 | #7fa36a | #9a7350 / #80603f (soil) | #79b84a | #c6aa8f | muddy ditch: bed #5f4a34; water #9ab8ae / #5f7f74 / #e3efe9 | #3f8f4a, #8cc24a, trunk #6a4528 | 3.95 | 20.3 |
| 5 | River crossing: **green river, morning** | #66b9ee → #a6dbf5 → #f0f8ec | #fff3b8 | #93acdf → #b4c7e4 | #9ccf97 → #add7a8 | #5f9e74 | #b86f3f / #985a30 | #5ccf3f | #d1ad8d | river: bed #bfa579 (was #e2b66b until 2026-12-16: too near the highlight yellows once shaded, AC-M16-10); water #2fc0e8 / #1272b4 / #c8f4ff | #2e9e4f, #7fd13b, trunk #7a4a2a | 4.30 | 17.5 |
| 6 | Cable stays: **alpine gorge, afternoon** | #4f9fe0 → #9fcff0 → #f3f0e6 | #fff0c0 | #b4c0dc → #cad1e0 (snowcaps #f7f4ee) | #9dbaa6 → #aec5b3 | #5f8a72 | #8b7d76 / #a3968e | #6cb85a | #bab1a8 | white water: bed #a59a90; water #8fdcf2 / #3a9fcf / #ffffff | #2a6e4a, #4f9a5a, trunk #5a3e2a | 4.23 | 23.3 |
| 7 | Marsh: **autumn marsh, overcast** | #97a5b8 → #c9ccd0 → #e6dfd2 | none | #a9abbd → #bebdc4 | #b3a585 → #bdb194 | #9a7a5a | #957a58 / #7d6548 (soil); rock outcrops #8a8580 | #a3a04a | #b9a78f | marsh: bed #5f5040; water #8f9f8a / #55655a / #d4dccb | russet #9c5a3a, ochre #a8834a, trunk #5a3a26; reeds #8a8a3a | 4.16 | 20.5 |
| 8 | Heavy river: **wide river, dusk** | #6e6aae → #c07494 → #ffb48a | #ffc890 (low, right) | #9a7ea6 → #bd919c | #8a8f8a → #a1968a | #5f6a66 | #9a6a52 / #835844 | #5f9a52 | #c78b6b | river: bed #a07a60; water #d08aa6 / #4a4a80 / #ffd2b8 | #2f6a4a, #4f8a46, trunk #5a3a2a | 3.46 | 18.2 |
| 9 | The canyon: **desert canyon, midday** | #4fc0f0 → #bfe9f8 → #fff3d6 | #fff4c4 | #ebbf98 → #f2d1ae (mesas) | #e2a780 → #e8b691 | #b88a5a | #c97a4e / #b0623c | #efcf8a (sand) | #e1b08b | canyon bed: sand #f0cf8f, pebbles; no water | cacti #4f9a4a, #6fb05a | 5.10 | 16.9 |
| 10 | Last crossing: **desert canyon, sunset** | #6c60a6 → #cc7890 → #ffac90 | #ffd09a (low, left) | #b07e8e → #cc8e8f | #b9866e → #c78e75 | #7a5a5a | #b47a5c / #9a644a; soil rims as cap | #d9b07a | #d69073 | canyon bed: sand #d9a86a; no water | cacti #3f6a4a, #5a8a52; lanterns (nice-to-have) | 3.09 | 17.7 |

**Notes:**
- **Sun position:** each mood's sun has a screen position as a fraction of the free scene rectangle. Morning and sunset are low on the left; dusk is low on the right; midday is high in a top corner. Rule C5 keeps it clear of members.
- **Clouds:** 2 at midday, 3 at other times, 5 when overcast. Their colours: white with a shade of `#cfe4f4` by day, `#f0a0a0` with `#a8607e` at dusk, and `#f4a6a0` with `#a86a88` at sunset.
- **Soil levels** (4, 7, and 10's rims) blend the cap towards the earth (`mix(cap, earth, 0.35)`), so a soil bank reads as muddier than a rock one at a glance.
- **A mood is data:** about 25 colours plus a list of props, about 0.5 KB each. A future level picks an existing mood or adds one; each new mood must pass C1 and C3 (§6).

---

## 3. How each element is drawn

**General style:** flat-shaded low-poly. Areas are filled with faceted triangles (a jittered grid, each triangle ±7.5% lighter or darker than its base colour, and lit slightly from the top left). Foreground shapes get a 2.5 px outline in the ink colour. Far layers get no outline.

### 3.1 Terrain
- **Rock banks:** faceted earth, with darker strata bands about every 1.6 m below the top (the strata colour, slightly wavy). The top edge gets a jagged cap band (grass or sand) 0.25–0.45 m deep with light tufts. Bank edges are outlined.
- **Soft soil banks:** a different earth (the mood's soil colour). Wavy, softer bands and a few pebble dots replace the strata, and the cap is the muddy blend. **The anchors are what tells soil from rock** (§3.8), and the soil colour backs that up.
- **High rock** (Cable stays, Marsh, the canyons): columns in the mood's earth (Marsh uses the grey outcrop `#8a8580`), each with its own cap. Canyon walls get horizontal mesa bands.
- **The gorge's far wall** fills the gap behind the bridge, from road level down to the floor, in the washed wall colour. It's faceted at low contrast, with a fringe of pale bushes on top. This keeps the band behind the bridge calm (rule C3).

### 3.2 Gap floors (decision: a floor to every gap)

| Floor | Levels | How it's drawn |
|---|---|---|
| Stream | 1, 2 | A faceted bed with a narrow water strip 0.5 m deep |
| Scree | 3 | A grey bed of angular stones, with a trickle of water |
| Muddy ditch | 4 | A dark bed with a murky puddle |
| River | 5, 8 | A sand bed, with water 1.6 m deep and the pier standing in it |
| White water | 6 | A river, plus foam flecks drifting faster |
| Marsh | 7 | Murky water 0.5 m deep, with reeds standing in it |
| Canyon bed | 9, 10 | Sand and pebbles 14 m down |

- **The canyon bed** is usually below the framed view. A **depth haze** (a gradient from clear to the pale sky colour at 80%) shows the depth.
- **Wreckage that falls past the bottom** of the frame makes a dust puff that rises into view (§4).

### 3.3 Water and its motion
- **Surface:** a polyline with two summed sine waves (amplitude about 0.06 m, speeds about 1.6 and 1 radians per second), and a foam line in the mood's foam colour on top.
- **Body:** a vertical gradient from surface to deep, plus about 14 pale, slanted shimmer triangles drifting sideways at about 0.35 m/s.
- **Drawn every frame**, outside the cache (§5). The motion uses wall-clock time, not simulation time, so it keeps moving while a test is paused, and the replay's frames stay identical.

### 3.4 Sky, clouds and parallax
- **Sky:** a three-stop vertical gradient, and a low-poly sun (a 12-sided disc with alternating facets, plus a 2× soft glow at 25% alpha).
- **Clouds:** groups of four 7-sided puffs, with the lower facets in the shade colour. They drift sideways at 2–4 px/s and are drawn every frame. There are at most 5, and they're cheap.
- **Parallax:**

  | Layer | Moves with the camera at |
  |---|---|
  | Sky | Fixed |
  | Far ridge | 0.3× |
  | Near ridge and horizon trees | 0.6× |
  | Terrain and bridge | 1× |

  The far and near layers are cached separately from the terrain (§5). Their horizon sits at road level (at canyon levels, 3 m above it), so the background never shows "below" the bridge.

### 3.5 Vegetation and props
- **Pines** are three stacked triangles, each split into a light and a dark half. **Round trees** are 8-sided discs of shaded facets on a trunk. Both are outlined in the foreground, with none on horizon trees, which are tinted 25% towards the sky.
- **Props by mood:**
  - flowers (1);
  - bushes (2);
  - boulders and a small quarry crane (3);
  - fence posts and hay bales in dull `#cfae7a` (4);
  - reeds (5, 7);
  - snowcaps and boulders (6);
  - russet and ochre trees (7);
  - cacti and mesas (9, 10);
  - lanterns (10, nice-to-have).
- **Props stand only on the banks outside the build area,** never behind the bridge. Nothing saturated green, amber or red stands within 0.5 m of the build area (rule C3).

### 3.6 Members in the Build look
Every member is drawn in three steps:
1. the outline: an ink line 2 × 2.5 px wider than the member;
2. the fill;
3. the material's detail.

| Material | Shape |
|---|---|
| **Road** | A thick band, with a lighter top surface strip (22% of its width) and white centre dashes. **The thickest member.** |
| **Wood** | A medium beam, with two broken grain lines along its length and a light top edge. Square ends. |
| **Steel** | An I-beam: a lighter web between dark top and bottom flanges (22% each), with a rivet dot near each end. |
| **Cable** | **Thin**, silver, with round ends and dark diagonal twist ticks every 5 px. **The thinnest member, and the only light, ticked one.** |

- **Road against steel against cable:**
  - by width: thick, medium, thin;
  - by tone: dark, mid blue, light silver;
  - by pattern: dashes, flanges and rivets, ticks.

  Any one of these tells them apart.
- **Placement preview:** the same look at 55% alpha. Invalid stays the red dashed line.
- **Selection:** the `#ffb300` ring and outline, as today, drawn over the member.

### 3.7 Members in Test mode and Force Analysis
- **Test mode:**
  - The fill becomes the stress band colour (§1.1). **The shape, width and outline stay.**
  - The detail becomes a neutral overlay: wood grain and steel flanges as black at 22–25%, highlights as white at 18%, cable ticks as black at 30%. So you can still tell cable from steel.
  - A danger member gets the halo (C7).
  - A broken member is drawn in `#8d6e63` as two splintered halves (§4).
- **Force Analysis:**
  - The fill becomes the ramp colour, scaled as today (decision 8 adds a fixed "% of capacity" mode; the ramp itself doesn't change).
  - The shape and outline stay. A slack cable is a dashed grey line, white underneath. An overloaded member is drawn thicker, as today.
  - The scenery is **washed 55% towards white** (an overlay on the cached layers), so the diagram reads like a diagram and the dark ramp colours stand out against it (C6).
  - The vehicle in Force Analysis is drawn in its own colour at 40% alpha, behind the members. That's no longer blue, so the audit's issue 5 clash goes away.
- **The draw order, in every look:**

  | Step | What's drawn |
  |---|---|
  | 1 | Cached backdrop and terrain |
  | 2 | Pier |
  | 3 | Road members |
  | 4 | The vehicle(s): body, then wheels |
  | 5 | Web members (wood, steel, cable) |
  | 6 | Joints, then anchors |
  | 7 | The guide |
  | 8 | Building feedback (preview, snap, cursor) |
  | 9 | Effects |
  | 10 | Labels and arrows |

  **The vehicle is behind the web, and in front of the road** (decision). Effects never sit over a member for more than 300 ms.

### 3.8 Joints, anchors, piers, the goal flag and the guide
- **Joint:** a white disc with an ink ring 2 px wide. Its radius is the larger of 4 px and 0.12 m.
- **Anchors**, sized at the larger of 9 px and 0.34 m:

  | Ground | Pin | Roller |
  |---|---|---|
  | **Rock** | An ink triangle on a grey hatched rock footing set into the bank | The same, with the triangle on two white wheels |
  | **Soil** | An ink triangle on a **timber plate on two stakes**, with a cream tag below it showing its pull-out limit (for example "40 kN") | The same, with the triangle on two white wheels |

  Rock and soil differ in shape (a footing against a plate on stakes), in colour (grey against timber), and by the tag. See the bottom row of `d-elements`.
- **Pier slot, not bought:** a ghost of the column (white at 35%) with a dashed ink outline, and a cream price tag ("Pier $1,500"). It's the only dashed outline in the scene: the build area's dashed rectangle becomes a thin solid line at 40%. This fixes the audit's "too many dashes".
- **Bought pier:** a faceted concrete column with a cap, outlined, and a rock pin on top.
- **Selected pier:** the same, with a 3 px `#ffb300` outline (AC-M9-24).
- **Goal flag:** an ink pole with a 3 × 2 chequered flag, outlined. It's never red.
- **The guide (hints 3 and 4):** as AC-M8-13 (10/6 dashes in the material colour over the `#111827` outline, matched members at alpha 0.25, drawn after members), with the road's guide colour revised to `#7a8090` (§1.3).

### 3.9 Vehicles

*Revised 2026-12-07 (M14b, AC-M14-09 and 10, the user's decisions after mock-ups F and G):* the car is about 2.0 m tall (a small van shape, still 3.65 m long); the truck and heavy truck are both 2.6 m tall (the heavy truck's crate about 2.4 m, its exhaust up to 2.6 m). The car has dots and the heavy truck's crate diagonal hatching; the truck has two-tone faces (base `#8b5cf6` lit, `#8055e2` shaded) and no pattern. No halo, no see-through web. Where this section differs, AC-M14-09 to 11 win.

All vehicles are low-poly, outlined, two-tone (facets 12% lighter or darker), with 8-facet wheels and pale hubs.
- **Wheels sit exactly where the physics puts them.** The body is decoration around them and tilts with them. Body sizes and wheel positions:

  | Vehicle | Length × height | Wheels behind the front axle |
  |---|---|---|
  | Car | 3.65 m × 1.65 m | 0 and 2.5 m |
  | Truck | 5.75 m × 2.6 m | 0 and 4 m |
  | Heavy truck | 7.25 m × 3.1 m | 0, 4 and 5.5 m |

- **Car:** a bubbly hatchback in pink, with two windows and a cream trim line.
- **Truck:** a violet box trailer with a cream stripe and a cream cab, with a slightly tall cartoon cab and a sloped nose.
- **Heavy truck:** a teal cab and a flatbed carrying a big ribbed crate in the body colour, with an exhaust stack and three axles.
- **Convoy:** two trucks with the numbered roundels "1" and "2".
- **Mood touches** (nice-to-have): headlights at dusk and sunset, as small pale-yellow cones in `#fff6c2` at 30%, never amber.

### 3.10 UI panels and buttons (the look only; the places are M13's)
- **Panels:**
  - opaque white, with a 2 px ink border and 14 px corners;
  - a 3 px ink "lip" shadow at 18% below, which echoes the outlines on the canvas;
  - system-ui text, with titles at weight 700 and ink and muted text colours (§1.5).
- **Buttons:**
  - white, with a 2 px ink border, 10 px corners, and the same lip, which shrinks to 1 px when pressed;
  - primary actions in grape `#5a2d82` with white text;
  - toggles that are on use the grape tint and border;
  - disabled at 40% opacity.
- **Touch targets** stay at least 44 × 44 px on touch (M12).
- **Icons:** simple line icons drawn as inline SVG in ink (▶, ❚❚, ✕, ↶, ↷, ⚠). No emoji (the audit found a colour lock and ⏪).
- **No physics colours in the chrome** except in the legends, the failure banner and the figures quoted in the cards (§1.5). Test, Next level and See it move from green to grape, and Explain becomes an ordinary button (audit issue 10).
- **Readability first:** body text at least 13 px, contrast at least 4.5:1 (ink on white is 16.8:1, white on grape 9.8:1, and muted text on white 6.8:1), and no textures behind text.

---

## 4. Motion and effects

**Rules for every effect:**
- **Deterministic:** an effect is seeded from the member or vehicle ID and the simulation frame it starts on, and driven by simulation time (except idle motion). So the replay, which shows the run's own frames, shows the same effect, and the failure moment shown behind the result panel (decision 7) is a clean frame.
- **Never physics:** no effect changes the simulation or the test hook's reports.
- **Off in Force Analysis** and in the compare view.
- **Short:** under 1 s. Never over a member for more than 300 ms.
- **Colours:** dust in the mood's earth or bed colour, splinters in `#8d6e63`, water in the mood's foam colour, confetti in vehicle and UI colours (pink, violet, teal, grape, cream and white), never the physics colours.
- **Reduced motion:** when `prefers-reduced-motion: reduce` is set, the effects marked (R) are skipped or shown as a single still frame.

| Effect | Priority | Description |
|---|---|---|
| Idle water motion | **Must** | §3.3 |
| Idle cloud drift | **Must** | §3.4 (R: clouds stand still) |
| Member snap | **Must** | When a member is placed, it grows from its start joint over 120 ms, its end joint's ring pops (scale 1.25 → 1), and the snap-target ring pulses once. It plays on each chained member (decision 5). |
| Break | **Must** | The broken member splits at its middle into two `#8d6e63` halves, each with a jagged end, and they fall with the wreckage. 6–10 splinter triangles and a small dust puff at the break point fade over 0.6 s. |
| Splash | **Must** (water levels) | When wreckage or a vehicle crosses the water surface: a ring of 8–12 droplets in the foam colour, and a surface ripple. Wreckage then sinks and fades over 1.5 s. (R: just the ripple.) |
| Landing on a floor | **Must** (dry floors) | Wreckage that reaches the floor makes a dust puff in the bed colour and comes to rest. If the floor is below the frame, a dust puff rises from the bottom edge of the scene instead. |
| Cheerful win | **Must** | When the last vehicle reaches the flag: the vehicle does a small bounce (2 bounces, 0.3 s), the flag waves, and 40 confetti pieces burst from the flag over 0.8 s (R: no confetti). On the result panel, the stars pop in one by one (scale 0 → 1.15 → 1, 120 ms each). |
| Pier buy and sell | Nice | A buy drops the column in from 0.3 m above with a small dust puff. A sell fades it to the ghost. |
| Dust under wheels | Nice | Small puffs from the wheels on dry banks only, never on the bridge. |
| Ambient life | Nice | Birds on far layers at midday, fireflies at dusk, rain streaks on the marsh, swaying grass. All are off the bridge band. |
| Camera shake on a big break | Nice | At most 3 px, 0.25 s (R: off). Off by default until it's play-tested. |

---

## 5. Speed and size

### 5.1 Caching (decision: static scenery in an offscreen canvas)
- **Two cached layers,** each an offscreen canvas the size of the free scene rectangle (§0) at the device pixel ratio, plus a 25% margin on each side for panning:
  - **backdrop:** the sky gradient, the sun, the far and near ridges, and the horizon trees, drawn at parallax 0.3× and 0.6×;
  - **terrain:** banks, high rock, the gorge's far wall, floors and beds, the canyon haze, foreground props, and the unbought pier slot.
- **Drawn every frame** on top of the cached layers: clouds, water surfaces and shimmer, the bought pier (it can be selected), the bridge, the vehicles, the guide, building feedback, effects, labels and arrows. Force Analysis's wash is one rectangle with alpha.
- **When the cache is rebuilt:**
  - the level opens (the mood changes);
  - the free scene rectangle changes size (a window resize, an iPad rotation, or a panel opening or closing in its M13 place);
  - the device pixel ratio changes;
  - **after a zoom gesture ends**, or when the zoom differs from the cached zoom by more than 25%;
  - **after a pan** that leaves the 25% margin.

  While a pan or pinch is moving, the cached bitmaps are translated and scaled instead of redrawn, and they're rebuilt once the gesture has been still for 150 ms.
- **What never triggers a rebuild:** a test running, the replay, the vehicle moving, hints and guides, selection, or Force Analysis opening or closing.
- **A rebuild draws at full detail.** It must finish within the frame-time budget for a rebuild (below).

### 5.2 Frame-time budget

The budget is measured in headless Chromium on the iPad canvas: 1024 × 768 at DPR 2, with the CPU slowed 4× (a stand-in for an older iPad), on Heavy river with a full design and the heavy truck mid-span.

| What | Budget |
|---|---|
| A frame during a test (script and canvas time) | **mean ≤ 8 ms, 95th percentile ≤ 16 ms** |
| A cache rebuild | ≤ 120 ms, and at most once per gesture |
| The same frame on the laptop, not slowed | mean ≤ 4 ms |

**For scale, from the mock-ups:**
- a full scene redrawn uncached takes about 17–20 ms a frame slowed 4×;
- the moving parts are about 5% of that, so with the cache, the budget above leaves plenty of room.

### 5.3 Size budget
- **Today:** the single file is about 130 KB.
- **The M14 drawing code may add at most 40 KB** (minified, not gzipped, because the single file isn't compressed) over the M13 build's `bridge-game.html`.
- **For scale:** the mock-up engine for this brief (moods, terrain, four looks, three vehicles, anchors and piers, no effects) is 33 KB of source, **20.5 KB minified** and 7.6 KB gzipped. With effects, I'd expect 28–38 KB.
- **The ten moods' palettes** add about 5 KB. Moods live in one data file of colour lists, not in code.
- **No images, fonts or external files.**

---

## 6. What to measure in tests

These are suggestions for the requirements-writer. The hook names are placeholders, and the test hook keeps every existing report's meaning.

1. **Outline and width through the hook.**
   - Suggested hook: `getDrawnMembers()` returns, for each member drawn in the last frame, its `{ id, material, look: 'build' | 'test' | 'fa' | 'guide', fill, width, outline: { colour, width }, order }`.
   - Check that every non-guide member has outline colour `#1e1b2e` and outline width 2.5 px, and its width is at least §1.3's minimum at the minimum and maximum zoom.
   - Check that in Test mode `fill` equals the band colour, and in Force Analysis the ramp colour.
2. **The draw order** (from `order`, or a `getDrawOrder()` list): road members, then the vehicle(s), then web members, then joints and anchors, then the guide. The vehicle's index is below every web member's.
3. **Contrast computed from the palette** (a `[Logic]` test over the mood data, with no browser): C1, C2, C3, C4 and C6 for every mood, with the thresholds in §1.6, including any mood added later.
4. **Every level has a mood.** Each bundled level's JSON (or the mood map) names a mood that exists. A missing mood is a `validateLevel` error with an exact message, as in AC-M11-20.
5. **Vehicle colours.** Each vehicle type has a body colour in the vehicle data; none is within ΔE2000 18 of any colour in §1.1 (with the ramps sampled every 5%), and the types are at least ΔE2000 20 apart. A suggested hook, `getDrawnVehicles()`, reports `{ type, body, number }` (the convoy's 1 and 2).
6. **Reserved colours stay reserved.** No mood colour in the bridge band (§1.6) is within ΔE2000 15 of a stress colour, and no confetti, dust or prop colour is within ΔE2000 15 of any colour in §1.1.
7. **Frame time.**
   - A `[Browser]` test measures the mean and 95th-percentile frame time over 120 frames, under §5.2's conditions, during a test.
   - A suggested hook, `getFrameStats()`, reports `{ meanMs, p95Ms, cacheRebuilds }`.
   - A test also checks that panning by a small amount doesn't rebuild the cache, and that a resize does.
8. **The single file's size:** `bridge-game.html` is at most 40 KB larger than the M13 baseline (a `[Build]` check that stores the baseline).
9. **Effects don't touch physics:** a run with effects on and one with them off give identical `SimResult`s and replay frames (as AC-M8-21 does for help). Under `prefers-reduced-motion: reduce`, no confetti is drawn.
10. **Anchors and piers:** `getDrawnAnchors()` (it exists, AC-M4-26) gains `ground: 'rock' | 'soil'`. A soil anchor reports its tag text, for example "40 kN". The pier reports `'slot' | 'bought' | 'selected'`.
11. **The flag isn't red:** the goal flag's colours are only `#ffffff`, `#222222` and the ink.
12. **Manual sign-off:**
    - all ten moods look right on a real iPad and the laptop;
    - stress colours read at a glance in each;
    - the win feels cheerful and not long;
    - nothing feels slow.

---

## 7. Changes to existing criteria that M14 will need

The requirements-writer should mark each of these as a dated revision.
- **Material colours** change (§1.3). AC-M8-13 refers to them by reference, but the road's guide dash becomes `#7a8090`. Tests that compare against the old hex values of `MATERIALS[*].colour` will need updating.
- **The goal flag** changes from `#e53935` to chequered.
- **The build area's** dashed outline becomes a thin solid line, so that only the unbought pier is dashed.
- **The vehicle** is drawn in its type's colour (not `#1e88e5`), and behind the web. Force Analysis draws it at 40% alpha.
- **Force Analysis** washes the scenery 55% towards white. The member colours (AC-M4-12, AC-M4-21) don't change.
- **The UI accent** moves from green and blue to grape. The stress legend and the banners keep their physics colours.

## 8. Questions for you
1. **The convoy:** two violet trucks numbered 1 and 2, as drawn, or should the convoy's trucks have their own colour?
2. **The road's guide colour:** is a lighter grey (`#7a8090`) for the road's dashes in hints 3 and 4 acceptable? It's the only guide colour that differs from its material's Build colour.
3. **The UI accent:** is grape (`#5a2d82`) right for primary buttons, in place of today's green Test button and blue toggles?
4. **The canyon floor:** at 14 m down it sits below the normal view. Is the depth haze plus a dust puff from below enough, or should the camera follow wreckage down after a failure?
5. **Nice-to-have effects:** which, if any, should be in M14 rather than later (pier drop, wheel dust, ambient life, camera shake)?
