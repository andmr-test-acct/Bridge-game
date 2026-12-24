# Earthquake and wind: what the research found

*Weather research chat, 2026-12-24, branch `claude/weather-research`, measured at commit `70a29df`. Brief: `weather-research-prompt.md`. Technical design: `docs/architecture/2026-12-weather.md`. The trial's patch and the measuring scripts: `docs/ideas/weather-trial/`.*

Nothing here is decided. Strengths are the ground's peak sideways push as a share of gravity (g). Unless it says otherwise, the up-and-down part is half of that, the rhythm is centred on 2 Hz, and the shaking lasts the whole crossing. For main levels 9 and 10 this gives only pass or fail and margins.

**The user played the trial on 2026-12-24.** Their answers, the second trial and the decisions still open are in `docs/design/weather-design-round.md`. Agreed there: with shaking, any broken part is a fail. The size estimate below is out of date: plan for 15 to 17 KB (measured on trial 4).

## Part 1: the earthquake

### The answer first
1. **It works, and it's a small change.** Pushing every joint by its mass × the ground's acceleration gives the same member forces as really moving the anchors (within 0.001 kN on all 16 designs tried).
2. **It gives the same result on every engine tried:** 60 shaken runs matched bit for bit in Node, Chromium and JavaScriptCore (Safari's engine). A real iPad and Safari itself weren't tested.
3. **It changes the answer on about half the levels, and only when strong.** At 0.2 g only Marsh is hurt (with other seeds, sometimes level 10 and the cheapest Stone viaduct and Railway truss too). At 0.8 g the cheapest known design fails on 6 of the 10 main levels and Marsh loses an anchor. First crossing, Wider gap and River crossing never fail.
4. **What it teaches is less than you'd hope.** On plain trusses, sideways shaking hardly matters. What hurts is the vehicle's weight going up and down, so it acts like a heavier truck. Sideways shaking matters on soil anchors, cables, the cheapest Stone viaduct and the long railway. That's where it teaches something new.
5. **A sideways-only Force Analysis view would mislead.** With the up-and-down part added it's a fair "at risk" view, but it can't say what will break.
6. **One fairness problem, with a simple fix.** On Marsh and level 10, a weaker shake can fail a bridge that a stronger one passes. Counting any broken part as a fail cures it in every case tried.

### 1. The physics
- `ModifierNode` has only a position, so a modifier can't work out mass × acceleration. The smallest sound change gives the simulation the ground's acceleration directly (see the technical note).
- **Vehicles need their own push.** They drive at a set speed over the ground, so when the ground moves they must move with it, and their tyres push on the deck. Pushing only the joints leaves that out, and it matters: with it left out, Soft ground survives above 1.6 g instead of failing at 0.8 g. The trial includes it, limited to a tyre grip of 0.7 × the load (an assumption, not measured).
- **Soil anchors** need nothing new: they come loose when the reaction passes their limit, which now includes the shaking.
- **Piers** move with the ground as rigid supports. Real piers sway; ours don't.
- **Cables** need nothing new: they go slack and tighten again.
- **Left out:** the two banks shaking differently (real on long bridges), and vehicle springs. Real springs soften fast shaking, so rhythms above about 3 Hz would be too harsh on the bridge here.

### 2. The motion
Six seeded waves each way, building up over 1 s. Weakest strength (g) at which anything breaks:

| Design | 1 Hz | 2 Hz | 4 Hz | 8 Hz | 2 Hz, seeds 2 to 5 | 2 s long | No vehicle, 2 Hz |
|---|---|---|---|---|---|---|---|
| First crossing | >1.2 | >1.2 | >1.2 | >1.2 | all >1.2 | >1.2 | >1.2 |
| Wider gap | >1.2 | >1.2 | 0.53 | 0.35 | 1.07 to >1.2 | >1.2 | >1.2 |
| Stronger stuff | 1.15 | 0.60 | 0.13 | 0.18 | 0.75 to 0.82 | 0.95 | >1.2 |
| Soft ground | 0.95 | 0.77 | 0.38 | 0.63 | 0.38 to 0.70 | 0.97 | >1.2 |
| River crossing | >1.2 | 0.95 | 1.02 | 0.20 | 0.95 to >1.2 | >1.2 | >1.2 |
| Cable stays | 0.60 | 0.47 | 0.15 | 0.20 | 0.25 to 0.50 | >1.2 | >1.2 |
| Marsh | 0.40 | 0.18 | 0.18 | 0.10 | 0.13 to 0.20 | 0.90 | 1.20 |
| Heavy river | 1.02 | 0.80 | 0.60 | 0.53 | 0.63 to 0.97 | >1.2 | >1.2 |
| Level 9 | 0.65 | 0.40 | 0.33 | 0.15 | 0.35 to 0.55 | >1.2 | >1.2 |
| Level 10 | 0.40 | 0.23 | 0.05 | 0.08 | 0.18 to 0.30 | 0.67 | 0.95 |
| Stone arch, cheapest | 0.97 | 0.77 | 0.15 | 0.28 | 0.38 to 0.75 | 0.55 | >1.2 |
| Stone viaduct, cheapest | 0.55 | 0.35 | 0.18 | 0.05 | 0.10 to 0.20 | 0.35 | 0.82 |
| Railway truss, cheapest | 0.30 | 0.35 | 0.25 | 0.13 | 0.20 to 0.35 | 0.75 | >1.2 |

The world levels' reference designs are sturdier: Stone arch >1.2, Stone viaduct 1.17, Railway truss 0.40 (at 2 Hz).

- **A bridge's own sway:** the slowest sway of each design is 4.2 to 27.7 Hz. At 2 Hz (waves from 1 to 4 Hz) mostly the peak push is felt. From 4 Hz up, the rhythm meets the bridge's sway and results jump about. The cheapest Stone viaduct (4.2 Hz) is the only one caught at 2 Hz.
- **An empty bridge hardly notices.** The shaking has to come while something is crossing, or nothing happens.
- **Length** matters only because a short shake may miss the moment the vehicle is in the worst place.
- **The seed matters** by up to about 2 times (3.5 times on the cheapest Stone viaduct), through that same timing. Each level would need one fixed, checked seed.

### 3. Does it change how you'd build?
Each main level's reference is also its cheapest known design. Seed 1; "seeds" is how many of five seeds stop the vehicle crossing.

| Design | 0.2 g | 0.4 g | 0.8 g | First to go (at the lowest failing strength) | Cheapest repair found |
|---|---|---|---|---|---|
| First crossing | holds | holds | holds (42% used) | none | none needed |
| Wider gap | holds | holds | holds (83%) | none | none needed |
| Stronger stuff | holds | holds | **fails** (4 of 5 seeds) | road pulled apart | **+34%** ($3,790 to $5,064) |
| Soft ground | holds | holds (1 of 5) | **fails** (4 of 5) | a lower anchor pulled loose | **+8%** ($2,245 to $2,426) |
| River crossing | holds | holds | holds (96%, 0 of 5) | none | none needed |
| Cable stays | holds | holds (3 of 5) | **fails** (5 of 5) | road buckled | **+12%** ($6,092 to $6,841) |
| Marsh | crosses, anchor lost (2 of 5 fail) | **fails** (4 of 5) | crosses, anchor lost (4 of 5) | anchor pulled loose | **+12%** at 0.4 g ($5,739 to $6,422); none found at 0.8 g |
| Heavy river | holds | holds | **fails** (2 of 5) | wood pulled apart | +0.6% ($8,503 to $8,557) |
| Level 9 | holds | **fails** (2 of 5) | **fails** (5 of 5) | not shown | +0.1% at 0.4 g; none found at 0.8 g |
| Level 10 | holds | crosses, part broken (3 of 5) | **fails** (5 of 5) | not shown | +0.5% at 0.4 g; none found at 0.8 g |
| Stone arch, cheapest | holds | holds | **fails** (5 of 5) | road pulled apart | no extra cost |
| Stone viaduct, cheapest | holds | **fails** (5 of 5) | **fails** | stone pulled apart | +0.3% at 0.4 g |
| Railway truss, cheapest | holds | **fails** (5 of 5) | **fails** | steel buckled | none complete in the time |

- **By the rule used so far** (the cheapest design fails, or costs clearly more), it clearly works on Stronger stuff, Soft ground and Cable stays at 0.8 g, and on Marsh at 0.4 g. On Heavy river and level 9 (0.4 g) a tiny tweak is enough. On First crossing, Wider gap and River crossing it changes nothing.
- **Swapping the broken part for steel rarely helps** (only Heavy river). You need to add a brace or change the shape, which is a better lesson.
- **How the repairs were found:** a search adding a member, moving a joint or changing a material, one step at a time. A cheaper repair may exist, and "none found" doesn't mean impossible. Repairs aim at no part over 97%; those for Soft ground, Cable stays, Heavy river, Stone viaduct and levels 9 and 10 don't also pass the game's 10% heavier and nudged checks. The game's own optimiser, with those checks, gave +3.6% for Heavy river and +7.4% for River crossing at 0.8 g.

### 4. Fairness
- The result is the same every time (seeded, fixed time steps).
- Nudging every joint by up to 2% of the grid changes the result only within 0.1 g of the breaking point, on 8 of the 10 main levels and all the stone designs tried. The railway wasn't nudged.
- **Marsh and level 10 aren't orderly:** Marsh fails at 0.4 g, crosses at 0.5 and 0.6 g, fails at 0.7 g and crosses at 0.8 g. An anchor comes loose early, and whether the deck then hangs on or falls is luck. If any broken part counts as a fail, every design and nudge tried is orderly.

### 5. Same on every device
60 runs (14 designs × 2 strengths × 2 seeds, and the 2 railway designs × 1 strength × 2 seeds): every joint and wheel position on every frame, bit for bit the same in Node 22, Chromium 159 and Bun 1.5 (JavaScriptCore). WebKit itself isn't installed here; CI's WebKit check should repeat this if it's built.

### 6. Force Analysis
An equivalent static force (sideways, plus or minus half as much up and down) against 210 shaken runs (14 designs, 3 strengths, 5 seeds; no railway). 73 runs broke something.

| | Sideways only | Sideways and up-and-down |
|---|---|---|
| Something broke, but the view showed all parts under 100% | **14 of 73** | 4 of 73 (all the cheapest Stone viaduct) |
| The part that broke first was the view's worst | 38 of 73 | 38 of 73 |
| ... or in its worst three | 55 of 73 | 50 of 73 |
| Nothing broke, but the view showed a part over 100% | 11 of 137 | **51 of 137** |

So the sideways-only view must not be used. The fuller view is on the safe side, and it's honest only if it says "at risk", never "this will break".

### The old brief's assumptions, checked
1. **Physics hook:** still true (position only, no modifier types).
2. **Same physics on every device:** still true, and it holds under shaking.
3. **Replay (M17) decides how extras unlock and save:** M17 isn't planned yet, so there's nothing to follow.
4. **Lesson check:** `npm run lessons` exists. It would need extending to conditions.
5. **Size:** 412,292 bytes now, limit 470,000, about 464,000 spoken for. So about 6,000 bytes are really free (see below).
6. **Scenery cache:** still there. The trial shakes the finished picture by a few pixels and leaves the cache alone.
7. **Levels 9 and 10:** still owed a play by the user, so kept out of the trial file altogether.
8. **Tacoma Narrows card:** doesn't exist.

### Size
Measured: the physics adds 1.0 KB and the motion 1.5 KB. Estimated on top: about 1 KB to show it, 1 to 2 KB of new explanation cards, 1.5 KB for Force Analysis, and 2 to 3 KB of menus. **In all about 8 to 10 KB, which is more than the 6 KB free,** so the limit would have to rise or something else give way.

### What each place would need
No recommendation, as the user asked.
- **An extra on passed levels:** M17's unlock and save rules first; a seed and strength checked per level; leaving out First crossing, Wider gap and River crossing, where it does nothing.
- **Its own set of levels:** new levels on soil, cables and stone, where it teaches most; the usual calibration for each.
- **The sandbox:** the least checking (no stars, no budgets); a strength picker; it must be saved with the sandbox's own data.

### Not checked
A real iPad or Safari; how it feels to play; shaking with M17's extras; any repair for level 10 or the railway in full.

## Part 3: wind, more lightly

### The answer first
**There isn't much there, on these levels.** Drag does almost nothing. Gusts on the road act like a weaker earthquake: again, a truck that gets heavier and lighter. Only hurricane-strength wind (50 m/s) changes the answer, and only on some levels. I haven't added it to the trial, because it would feel much like the shaking but weaker.

### What was measured
Seeded gusts that lift and drop the road, plus drag on every member's height (steady part and gusts). Seed 1; busiest member, and **bold** where the vehicle doesn't cross. The railway wasn't run.

| Design | No wind | 30 m/s | 40 m/s | 50 m/s | 60 m/s |
|---|---|---|---|---|---|
| First crossing | 36% | 39% | 43% | 47% | 52% |
| Wider gap | 70% | 83% | 94% | **fails** | **fails** |
| Stronger stuff | 74% | 89% | **fails** | **fails** | **fails** |
| Soft ground | 39% | 41% | 42% | 44% | 47% |
| River crossing | 74% | 71% | 74% | 79% | 86% |
| Cable stays | 89% | 95% | 100%, holds | **fails** | **fails** |
| Marsh | 56% | 59% | 61% | **fails** | **fails** |
| Heavy river | 85% | 83% | 82% | 83% | 88% |
| Level 9 | 89% | 87% | 87% | 85% | 87% |
| Level 10 | 89% | 90% | 90% | 91% | **fails** |
| Stone arch, cheapest | 87% | 83% | 84% | 89% | 96% |
| Stone viaduct, cheapest | 79% | 80% | 80% | 82% | 85% |

- **Drag alone** never moved the busiest member by more than 2 points, except on Marsh, where it pulls an anchor loose at 50 m/s. Even level 9 and level 10 hardly notice wind.
- **Seeds matter:** at 50 m/s, Stronger stuff fails on 3 of 5 seeds, Cable stays on 5, Marsh on 3 and Soft ground on 1. At 40 m/s, Stronger stuff and Cable stays each fail on 1.
- **An empty bridge** holds at 50 m/s on every design run (levels 9 and 10 weren't run empty). So lifting the bridge off its supports isn't a lesson here.
- **Tacoma Narrows can't happen in this game.** That bridge twisted slowly, and the wind fed its movement. Our bridges are short and stiff, can't twist in a side view, and don't change the wind.
- **The numbers I assumed:** a road 4 m wide with a lift factor of 0.4, members 0.2 m deep, cables 0.05 m. Twice the lift factor would act like about 1.4 times the wind speed.
- **The work is small:** wind fits the existing `LoadModifier` hook with no change to the simulation, because it depends on each part's size, not its mass.
- To matter, wind needs longer, lighter bridges with tall towers: new levels, not these ones.

### Snow, floods and heat on one page
Snow and heat were measured quickly on the same designs. Floods were only thought through.

| | Snow | Floods | Heat |
|---|---|---|---|
| **Realism** | Good: extra weight along the road | Good for the push on piers and for floating debris | Good, but real bridges have gaps and sliding supports for it |
| **What it would teach** | "Weight along the whole road": every part of the span matters, not just where the truck is | Fewer piers in the water; keep the bridge above the flood | "Let it move": a bridge held at both ends squeezes itself |
| **Does it change the answer?** | **Yes, the most widely.** At 2 kN per metre 4 of the 10 main cheapest designs fail (levels 2, 3, 4, 6); at 3 kN per metre, 7 (levels 2 to 8) | Not as things are: piers here are rigid and never fail. Only three levels have piers | At +30 °C the vehicle fails to cross on 5 main levels (4, 5, 6, 8, 9), and Marsh loses an anchor |
| **Force Analysis** | Exact: it's a steady load | Needs a new idea: pier strength | Needs a new step in the static solver |
| **Work** | Smallest: the existing hook and one number | Largest: pier strength, water level, building limits | Middling, **plus supports the player can choose**, or it can't be solved fairly |
| **Main risk** | Less exciting to watch; may feel like "a heavier truck" | A new rule on few levels | Feels unfair: the ground supports break it, not your design |

2 kN per metre is roughly half a metre of settled snow on a 4 m road, shared between two trusses (assumed, not a design code).

**In short:** the earthquake is the most dramatic, and snow is the cheapest and changes the most levels. Wind and heat need new levels or new parts before they'd be worth it, and floods need a new rule. This is for the choice at step 10 of the build order, against the Heavy loads pack: note that snow, wind and much of the earthquake all come out close to "a heavier load", which is what that pack does already.
