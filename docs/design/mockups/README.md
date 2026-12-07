# Style mock-ups for M13

**Your direction (2026-11-30):**
- fun, not serious: a cartoon feel;
- a simple, flat-shaded, faceted ("low-poly") look, drawn in 2D canvas only, in an original style;
- the mood may change across levels;
- no image library: everything drawn in code;
- the physics colours must stay clearly readable;
- colour-blind safety is out of scope (it's on the backlog).

**What's here:** three standalone HTML pages, each drawing River crossing (pier bought, the truck on the left span) entirely in code, plus a screenshot of each at 1280 × 800 and 1024 × 768. Open a page in any browser: the water moves.
- Every page shows the bridge twice: the **Build look** (material colours), and the **Test look** (the game's own stress colours, #43a047, #fbc02d and #e53935, with one top-chord member in danger red).
- The bridge is River crossing's two Warren trusses with a **steel top chord added** for illustration, so all three solid materials show. A sample card shows road, wood, steel and cable as they'd look.
- The screenshots are reduced to 256 colours to keep the repository small, with the physics colours, the outline and the truck's violet kept exact. The slight grain on gradients is from that reduction; the HTML pages are the true render.
- The drawing code is shared. It's in each page, and it's about **31 KB of source, 19 KB minified, 7 KB gzipped**.

| Variant | Page | Laptop | iPad landscape |
|---|---|---|---|
| A. Soft pastel | [a-soft-pastel.html](a-soft-pastel.html) | ![A laptop](a-soft-pastel-laptop.png) | ![A iPad](a-soft-pastel-ipad.png) |
| B. Bold cartoon | [b-bold-cartoon.html](b-bold-cartoon.html) | ![B laptop](b-bold-cartoon-laptop.png) | ![B iPad](b-bold-cartoon-ipad.png) |
| C. Level moods (on B) | [c-level-moods.html](c-level-moods.html) | ![C laptop](c-level-moods-laptop.png) | ![C iPad](c-level-moods-ipad.png) |
| D. Elements sheet for the brief (added 2026-11-30) | [d-elements.html](d-elements.html) | ![D laptop](d-elements-laptop.png) | ![D iPad](d-elements-ipad.png) |
| E. Ten moods for the brief (added 2026-11-30) | [e-ten-moods.html](e-ten-moods.html) | ![E laptop](e-ten-moods-laptop.png) | ![E iPad](e-ten-moods-ipad.png) |
| F. Vehicle looks, M14b decision B3 (added 2026-12-07) | [f-vehicle-looks.html](f-vehicle-looks.html) | ![F laptop](f-vehicle-looks-laptop.png) | ![F iPad](f-vehicle-looks-ipad.png) |
| G. Vehicle visibility in a truss, M14b (added 2026-12-07) | [g-vehicle-visibility.html](g-vehicle-visibility.html) | ![G laptop](g-vehicle-visibility-laptop.png) | ![G iPad](g-vehicle-visibility-ipad.png) |

**D and E** follow the decisions of 2026-11-30 and the [design brief](../brief.md). They use the brief's material colours (silver cable), vehicle colours (pink car, violet truck, teal heavy truck, numbered convoy), rock and soil anchors, the pier's three states, and the ten level moods. Where they differ from A to C, the brief wins.

**F (vehicle looks):** three rows, A two-tone faces (brief), B soft gradient (body shade +12% at the top to -12% at the bottom), C flat colour with a low-contrast pattern per type (car dots, truck cream stripes, heavy truck diagonal hatching). Vehicles sit behind a Warren truss web. The bottom strip shows each option at 40% in Force Analysis.
- **Delta-E 2000 against brief 1.1 (rule C4, at least 18)** (brief's own base values: car 20.3, truck 18.6, heavy 22.9): B car 20.7 and 19.4, pass. **B truck: lightest `#9970f7` is 17.0 (tension 45%), below 18; darkest `#7a51d8` is 17.9 (tension 80%), just below.** B heavy 22.0 and 23.4, pass. C patterns: car dots `#f27fb8` 20.9, pass; **truck stripe `#cbb0ea` 16.8 (tension 10%), below 18**; heavy hatch `#0b827e` 23.4, pass. A's own facets are the same as B's ends (truck lightest 17.0 too). Against the building-feedback colours too, the truck's darkest is 15.0 (member arrows `#6a1b9a`) and the heavy truck's lightest is 15.5 (snap `#10b981`).
- **Colour-blind (Machado, full deuteranopia or protanopia):** car and heavy truck are the weak pair, in all three options (deuteranopia 8, protanopia 18 for car vs heavy; both go grey). Gradients in B change nothing; C's patterns and the differing silhouettes keep them apart. Truck stays distinct (blue) in all.
- The screenshots are reduced to 256 colours.

**G (vehicle visibility):** four looks (rows) on a dense Warren through truss with verticals (1.5 m panels), 1.5 m deep (left) and 3 m deep (right), in Test mode, with the chosen vehicle patterns (car dots, heavy truck crate hatching, truck two-tone faces). 1 today; 2 car about 2.0 m tall (van shape); 3 cream `#fff4e0` halo, 2 px outside the ink; 4 diagonals and verticals at 45% where they cross a vehicle's box (chords and deck stay opaque). Bottom strip: 3 and 4 with one diagonal snapped (`#8d6e63`) over the car.
- **Delta-E 2000 against brief 1.1 (at least 18, ramps every 5%):** truck base `#8b5cf6` 18.7; **+8% (`#9469f7`) is 17.6, below 18**; -8% (`#8055e2`) 18.3, pass. So the truck uses base as its lit face and -8% as its shaded face. +5% would pass (18.1). Car dots `#f27fb8` 20.7 and heavy hatch `#0b827e` 24.1 pass. Halo cream is the trim colour, not reserved. The screenshots are reduced to 256 colours.
- **Build cost:** the halo is one extra stroke pass per vehicle part (cheap). See-through needs the web drawn to a layer and composited twice, or per-member clipping; measure on an iPad.

---

## What every variant shares

These are the parts that answer the audit, whichever style you choose.
- **A floor to every gap:** a river with a sandy bed and faceted water that drifts; a canyon bed with pebbles; marsh water with reeds. The far wall of the gorge is faded towards the sky colour, so the gap reads as deep without being busy.
- **Terrain shows the rules.** Rock banks have strata. Soft soil is a different, darker earth, with its own anchor symbol (a plate on two stakes) instead of the rock triangle. The pier is faceted concrete with a cap. This fixes audit issue 8.
- **Members look like their material** in Build:
  - road is a thick asphalt band with a white centre dash;
  - wood is a tan beam with a broken grain;
  - steel is a blue-grey I-beam with dark flanges and rivets;
  - cable is a thin, dark twisted line.

  In Test, **each keeps its shape and width, and only its fill turns to the stress colour**, so you can still tell cable from steel while the test runs (audit issue 6).
- **The vehicle is drawn behind the truss web** (road first, then the vehicle, then the web members on top). It's violet, a hue that no physics colour uses. The stress colours over the load stay visible (audit issue 5).
- **The goal flag is chequered**, not red, so red is left for danger.
- **Every member has a dark outline.** This is what keeps the physics readable (see the contrast table below).

## How the physics colours stay readable

The stress colours have **low contrast against the scenery itself**. Even today's pale grey sky gives only 1.5:1 for the warn yellow. What makes them readable is **a dark outline around every member**: the colour stands out against the outline, and the outline against the scenery.

| Contrast (WCAG ratio) | ok #43a047 | warn #fbc02d | danger #e53935 |
|---|---|---|---|
| Against the outline #1e1b2e | 5.1 | 10.1 | 4.0 |
| Against B's sky #8fd8f7 | 2.1 | 1.1 | 2.7 |
| Against B's green hills #46b956 | **1.3** | 1.5 | 1.7 |
| Against the desert's red rock #c8643c | 1.2 | 2.4 | **1.1** |
| Against the dusk sky #a94f7c | 1.6 | 3.1 | 1.2 |

The outline #1e1b2e itself is at least 3.3:1 against every background used here (lowest: the dusk sky). Against light skies it reaches 10 to 15:1.

**Rules this leads to, for the design brief:**
1. Every member, joint and anchor is drawn with a dark outline: at least 1.5 px in A, and 2.5 px in B, whatever the zoom.
2. **Keep the band behind the build area calm.** Use desaturated, lighter far layers (aerial perspective), and no saturated green, yellow or red directly behind the bridge. B's bright green hills and the desert's red rock are fine at the edges, but not right behind a member. In the mock-ups the gorge's far wall is faded for exactly this reason.
3. Reserve hues for the physics, and keep the chrome and scenery off them: green, amber and red for stress; blue and red for Force Analysis; #ffd54f and #ffb300 for highlights. Vehicles go violet or cream, flags chequered, and the sun pale yellow and away from the bridge.
4. A danger member gets a soft red glow as well as its colour, so it's found at a glance even on a busy scene.

---

## Variant A: soft pastel

**The look:** a pale sunny sky with gentle gradients, lilac mountains, soft greens, clay banks, low facet contrast, thin outlines, and a lavender truck.
- **Good:** calm and friendly. The Test look's stress colours are the most saturated things on screen, so they win easily. It's the closest to today's restraint.
- **Weak:** the vehicle and the pier fade into the scenery (the lavender truck reads as a ghost behind the truss). It feels less "cartoon fun" than you asked for. The Build look's materials are quieter, too.
- **Size:** about the same as B (the code is shared; only the palette differs): **about 19 KB minified** for this scene. A full version (every terrain type, three vehicles, effects) would be **about 25–35 KB**, on top of today's single file of about 130 KB.
- **Drawing speed:** see the performance section. It's the same as B.

## Variant B: bold cartoon

**The look:** a saturated sky, bold blue mountains, bright greens, terracotta banks, high facet contrast, chunky dark outlines on everything, and a violet truck that's slightly taller than life, with big wheels and an exhaust puff.
- **Good:** it's the most "game", and the chunky outlines make the stress colours pop best of the three. Materials are easiest to tell apart, and it reads well at the iPad's size.
- **Weak:** the saturated green hills sit close to the "ok" green (1.3:1), so the hills behind the bridge must be toned down (rule 2). It's busier, so the UI panels need solid backgrounds.
- **Size:** about 19 KB minified for this scene, and about 25–35 KB for the full version, as for A.

## Variant C: level moods, on B's base

**The look:** four quarters, one scene each.
- **River at dawn** (Build): a violet-to-peach sky and a low sun.
- **River at dusk** (Test): a plum and orange sky, and pink water. This is the hardest background for red, and the outlines carry it.
- **Desert canyon at midday** (Test, cable-stayed): red rock, a sand bed, cacti, and cables to the high rock.
- **Autumn marsh under cloud** (Build): soft dark soil, reeds, rust and ochre trees, soil anchors, and no pier.
- **Good:** the mood changes are mostly a **palette swap** (around 20 colours per mood) plus a few props per terrain (cacti, reeds, pines). That's cheap, and it breaks the monotony as you asked.
- **Size:** each extra mood is **about 0.5 KB**. Each terrain's props are about 1–2 KB.
- **Risk:** some moods fight the physics colours: dusk against red, and the desert's red rock and the marsh's olive against red and green. Rule 2 (a faded far wall behind the bridge) and the outline handle it in the mock-up. Each new mood should be checked against the contrast table before it ships.
- **Suggestion:** tie the mood to the terrain (green river, desert canyon, autumn marsh, rocky gorge), and use the time of day as an accent on a few levels (dusk on the last level, dawn on the first river), rather than at random.

---

## Drawing speed on an iPad

- **Measured** in headless Chromium at the iPad's canvas size (2048 × 1536, DPR 2), redrawing **everything every frame** (sky, hills, faceted banks, water, bridge, truck):
  - one scene takes about **3 ms** of script time a frame unslowed, and **about 17–20 ms** with the CPU slowed 4× (a rough stand-in for an older iPad);
  - the pages draw two scenes a frame (C draws four), so their totals are double (or four times) that.
- **The static scenery is about 95% of the work.** The moving parts (water, bridge and vehicle) cost about 5% of a full scene.
- **So the game must cache the scenery:**
  - draw the sky, the hills, the banks and the far wall once into an offscreen canvas whenever the camera changes, and copy it each frame;
  - redraw only the bridge, the vehicle, the water's surface and any effects.
- With that, the per-frame cost on an iPad should stay well under the 16 ms budget.
- **Risk if it isn't done:** a slow iPad drops to 30 fps or below during a test.
- **Panning and zooming** re-render the cache. Facets should then be drawn at a lower detail while the gesture is moving.

## Recommendation

**B as the base, with A's restraint behind the bridge, and C's moods tied to terrain.**
- B's bold outlines and cartoon truck are the most fun, and they give the physics colours the strongest frame.
- A's lesson is to keep the far layers pale, so the stress colours are always the loudest thing near the bridge.
- C shows that moods are cheap: a palette per terrain and a few props.

Whichever you pick, the decisions that matter most for usability are the same, and they are style-independent:
- outlines on members;
- the vehicle behind the web, and not blue;
- materials kept by shape in Test;
- a floor and visible terrain types;
- reserved physics hues.

---

## Suggested priorities for M13

The split below is a suggestion by share of effort, in the order to build it. Do the usability fixes first: several of them (draw order, reserved colours, camera framing) set the rules the art has to follow.

| Order | Area | Share | What's in it |
|---|---|---|---|
| 1 | **Usability fixes from the audit** | about 35% | Panel homes and camera framing (audit 1). The hint panel's height and scroll (2). First minutes: Road by default, the gap card for a wood deck, the parked vehicle (3). The failure moment behind the result panel (4). The vehicle's draw order and colour (5). A stable toolbar and HUD (7). |
| 2 | **Scenery and terrain** | about 30% | Cached sky and hills layers, faceted banks per terrain type (rock, soft soil, river with water, canyon bed), a floor to every gap, vegetation, moods per terrain, and the far wall faded behind the build area. |
| 3 | **Vehicles and members** | about 20% | A cartoon car, truck, heavy truck and convoy; members with material shapes in both looks (audit 6); restyled joints, anchors, a soil-anchor symbol, and the pier. |
| 4 | **Feedback effects** | about 15% | See the list below. |

**The feedback effects for row 4:**
- a small pop when a member snaps into place, and a grow-in when it's placed;
- dust and splinters when a member breaks, and a splash when wreckage or a vehicle hits the water (or a puff on the canyon bed);
- a cheerful win: stars that pop in, confetti in non-physics colours, and the truck bouncing and honking at the flag.

No effects while Force Analysis is open. They stay short (under a second), and never hide a member.

**What to measure in M13's tests** (for the requirements-writer):
- the stress colours drawn match `stress-colours.ts` exactly;
- every member has an outline of at least the set width;
- the vehicle is drawn before the web members;
- a frame-time budget on an iPad-sized canvas with static layers cached;
- the single file's size stays under an agreed cap (for example +40 KB).

## Questions for you
1. **A, B or a mix?** (Recommended: B with A's calm far layers.)
2. **Moods:** tied to terrain (recommended), to the time of day, or both?
3. **The vehicle colour:** violet as here, or another hue that no physics colour uses (cream, white, magenta)?
4. **The size budget:** is +25–40 KB on the single file acceptable for the art?
5. **The M13 split:** are you happy for the usability fixes to come first, inside M13, or should they be their own milestone before it?
