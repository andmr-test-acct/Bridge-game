# Bridge Builder: Requirements

**Status:** Draft v1. The requirements are agreed, but no implementation has started yet.
**Scope tags:** **[MVP]** means it is in the first playable version. **[Future]** means it is planned, with groundwork laid in the MVP.

---

## 0. Overview

Bridge Builder is a 2D side-view bridge-building puzzle game that runs in the browser. The player builds a bridge from joints and members across a gap. Then a test vehicle drives over it under real structural physics. Levels move through harder terrain, heavier vehicles and more materials (wood, then steel, then cables), so the player needs more advanced designs as they go.

### Goals
1. **A fun puzzle with progression.** There are 10 MVP levels, and there is room to grow to many more.
2. **Teach real structural thinking.** The player should understand *why* a bridge stands or fails: tension, compression, buckling and load paths. It should not just be a puzzle to beat.
3. **Every level is guaranteed to be solvable** within its budget.
4. **Lots of replay value**, through scoring, optional objectives and data-driven content.

### Non-goals (MVP)
- 3D, multiplayer, accounts or online backends.
- Phone-sized screens. Desktop (mouse, keyboard and trackpad) comes first. Tablets such as an iPad are supported from milestone M12, which is built after M5.
- Art assets or sound. The MVP look is flat vector, and colour shows the physics state. Richer visuals come straight after the MVP, in **M14** (§11, §16), after **M13**'s usability fixes.

---

## 1. Key decisions

| Area | Decision |
|---|---|
| Platform | Browser, TypeScript and HTML Canvas 2D, built with Vite and tested with Vitest |
| Physics | 2D side view with real structural physics. Joints and members carry tension and compression, and a member breaks when it goes past its limit |
| Win and score | Every vehicle must cross while the bridge stays within budget. Cheaper bridges earn more stars. Scoring uses plug-in objectives, so goals like stress margin and part count can be added later |
| MVP scope | 10 playable levels |
| Terrain | Rock cliffs, soft soil or sand, a river with an optional pier, and a deep canyon |
| Materials | Road deck, wood, steel and cable. Steel unlocks at level 3 and cable at level 6 |
| Vehicles | They get heavier over time: a car, then a truck, then a heavy truck or a convoy |
| Builder | Grid snap, undo/redo, a mirror tool, live stress colouring, slow motion and failure replay, plus a **Force Analysis** button in build mode that shows free body diagrams |
| Help | A **Hint** button with four tiers. The last two show the solution, so there's no separate Show Solution button **[MVP]** |
| Learning | Physics-based **failure explanations** and a **"Why this works"** explanation for each solution **[MVP]** |
| Level validity | Each level is proven solvable by a reference solution that passes the simulation. Budgets and star thresholds are set from the cheapest solution an automatic optimiser can verify |
| Future | Environmental loads such as wind, plus the growth and replay features in §11 |

### Assumptions (can be changed)
- Progress and saved designs are stored in browser `localStorage`. There are no accounts.
- Seeing the solution (hint 3 or 4) still counts the level as passed, but the pass is **"assisted"**. Every pass for the rest of that visit to the level counts as assisted, and so does any pass with a design loaded from the solution. The stars shown are the player's best **without help**. Stars earned only with help are shown **semi-solid**, and each becomes solid once the player earns it with their own build (M8).
- The game runs on a laptop in a modern desktop browser, such as Chrome, Edge or Firefox. See §14.3 for the three ways to run it.

---

## 2. Game flow [MVP]
- The screens go in this order: Main menu, then Level select, then **Build mode**, then **Test mode**, then the Result screen.
- Level select shows a grid of levels with the stars earned (stars earned only with help are semi-solid) and which levels are locked.
- A level unlocks once the one before it has been passed with at least ★.
- Each level saves the player's **last design** and their **best-scoring design**.

## 3. Build mode [MVP]
- Pick a material, click a joint or grid point, then click a second point to place a member. A member can't be longer than its material's maximum length.
- Joints snap to a grid, and the grid size can be changed.
- A new level starts on the Road material, and placing members chains on from the last joint (M13).
- Undo and redo work with Ctrl+Z and Ctrl+Y. Members and joints can be deleted, and joints can be dragged. A bought pier can be selected and deleted, which sells it with its members (M9). A **Clear** button removes the whole bridge, after a confirmation, as one undoable step (M8).
- The **mirror tool** places each member together with its reflection across the level's centre line.
- The HUD shows the running cost against the budget and the number of members.
- Members can only connect to joints inside the level's allowed build area. Anchor points are fixed by the level.

## 4. Force Analysis [MVP]
This is a static structural analysis that runs in build mode without starting the simulation. It shows how the members share the load.

- **Load cases:**
  - (a) The bridge's own weight only.
  - (b) The vehicle parked at a point the player chooses with a slider along the deck.
  - (c) A **worst-case envelope**: the vehicle is swept across the deck, and each member's highest force is kept.
  - Environmental loads are added as extra load cases when a level has them (§10).
- **Member view:** members in **blue** are in tension and members in **red** are in compression. The stronger the colour, the closer the member is to its limit. Hovering over a member shows its force in kN, its capacity, and how much of that capacity it is using.
- **Joint free body diagram:** clicking a joint isolates it. The view then draws a force arrow for each connected member, plus any applied load and support reaction. The arrows are to scale and labelled. A panel shows that the forces balance, with the horizontal total (ΣFx) and the vertical total (ΣFy) both close to 0. The applied load is broken into its parts: the joint's share of self-weight, and each vehicle wheel pressing on it (AC-M5-26).
- Force Analysis opens on the **worst case**, the usual question being "will it hold?" (AC-M5-27).
- **Supports:** arrows show the reaction force at each anchor. Soil anchors also show how much pull they can take before coming loose.
- **Stability check:** if the structure can't hold its shape at all (a mechanism), the joints that are free to move are highlighted with the message *"Structure is unstable — add bracing"* (*Revised 2026-12-08 by AC-M13-25:* now *"This bridge isn't stable, so no vehicle or forces are shown. The ringed joints can move freely: join each one to another joint with a new member; triangles are strongest."*, shown first in the Force Analysis bar). The solver detects this when its stiffness matrix is singular.
- Force Analysis uses the same material properties as the simulation. The two must agree within a set tolerance (§15).

## 5. Test mode [MVP]
- Vehicles drive across while gravity, the bridge's own weight and the vehicle loads act on it.
- **Live stress colouring** moves from green to yellow to red as each member gets closer to its limit.
- **When things break:**
  - A member breaks when its tension or compression goes past its capacity.
  - A member's **compression capacity drops as it gets longer**. This models buckling with a simplified Euler formula, so long, thin struts are weak.
  - **Cables** go slack under compression and carry no load.
  - **Soil anchors** pull out when the uplift or pull on them goes past their capacity.
- **Controls:** play, pause, slow motion at 0.25×, and reset back to build mode. The starting speed (normal or slow motion) can be chosen before the test starts.
- **End of a run:** the clock stops at the result. The scene plays on for a moment to show what happens (about 1 s after a win, 2 s after a failure, M13), then stops until you reset.
- **Nothing passes through rock:** bridge joints and falling vehicles stop against the terrain (AC-M5-25).
- **Vehicles that leave the road** keep their shape. One whose centre of mass is still over the bank hangs off the edge, and otherwise it falls into the gap. Either way, that's a loss.
- **Failure replay:** the game records frames while the test runs. On a failure it highlights the first member that broke, and the player can scrub back to the moment it happened.
- **Failure banner:** a one-line summary of what broke, for example *"The top of your bridge was squeezed too hard and gave way."* (*Revised 2026-12-25, the user's play-test: AC-M23-30.*) A **Help me fix it** button says what to try, where and why (§9). *(Revised 2026-12-25, the user agreed: it was Explain; AC-M23-40.)*
- **Win:** every vehicle reaches the goal flag. **Lose:** a vehicle falls, a vehicle stays stuck for more than N seconds, or the time limit runs out.

## 6. Materials [MVP]
All material properties live in one file, `materials.ts`. A new material, such as concrete or carbon fibre, only needs a new entry there.

**Balancing.** A first pass (in M4, before the simulation in M5) makes sure bridges can actually fail and that the materials feel different. Final tuning happens in M11. The first pass works to outcomes rather than exact numbers (AC-M4-27 and AC-M4-28):
- **Long members buckle.** For road, wood and steel, the length at which buckling takes over from crushing lies between 50% and 90% of the material's maximum length. Long members of every material are therefore noticeably weaker when squeezed.
- **Materials progress.** On a reference 12 m Warren truss (road deck, 1.5 m deep, pin at one end and roller at the other), each worst-case crossing should produce this peak member utilisation:

  | Version | Vehicle | Target peak utilisation |
  |---|---|---|
  | Wood | Car | 40–90%: it holds, with clearly visible stress |
  | Wood | Truck | Over 100%: it would fail |
  | Steel | Truck | Under 100%: it holds |
  | Steel | Heavy truck | Over 100%: later levels need deeper trusses or cables |

| Material | Role | Tension | Compression | Cost per metre | Max length | Notes |
|---|---|---|---|---|---|---|
| Road | The deck vehicles drive on | Medium | Medium | Medium | 2 m | The only surface wheels touch |
| Wood | Cheap structure | Low | Low–medium | Low | 2 m | Available from the start |
| Steel | Strong beam | High | High | High | 4 m | Heavy, so it adds to the bridge's own weight. Unlocks at level 3 |
| Cable | Tension only | Very high | 0 (goes slack) | Medium | 10 m | For suspension and cable-stayed designs. Unlocks at level 6 |

## 7. Terrain, supports and vehicles [MVP]

### 7.1 Terrain
| Terrain | How anchors behave | What it pushes you towards |
|---|---|---|
| Rock cliff | Fixed anchors that never break | The baseline |
| Soft soil or sand | Anchors have a pull-out limit, and there are fewer of them | Spreading the load and keeping the design shallow |
| River with a pier | An optional pier slot can be bought at a fixed price. Once bought, it acts as a fixed anchor. *M16 (approved 2026-12-16):* a river can have several slots along a riverbed, each priced by its water depth ($1,400 plus $500 for each metre of water), unless the slot gives its own price | Weighing the cost of a pier against a longer span; where the river is deep, a pier costs more, so how many piers and where depends on the river |
| Deep canyon | No supports in the middle, and anchors only high up on the walls | Cables, arches or a suspension design |

**Pins and rollers.** Each anchor is one of two kinds:
- A **pin** holds a joint in place in every direction.
- A **roller** holds it up but lets it slide sideways, like the bearing under one end of a real bridge.

Levels normally put a roller under the road-level anchor on one bank. A bridge's outward push can then no longer go into the ground there, so the deck has to carry it as tension. That makes the classic pattern visible: top chord in compression, bottom chord in tension. Anchors are pins unless a level says otherwise (`anchors[].support`: `"pin"` or `"roller"`). Rollers are drawn with a distinct symbol. In the sandbox, the right bank's road-level anchor is a roller, and the anchors lower down the bank faces are pins (AC-M4-25 and AC-M4-26).

### 7.2 Vehicles
| Vehicle | Mass | Used in |
|---|---|---|
| Car | Light | Levels 1–3 |
| Truck | About 3× the car | Levels 4–7 |
| Heavy truck, or a convoy of 2 trucks | About 6× the car | Levels 8–10 |

A vehicle is a body on two or more wheels that drives at a constant speed. Each wheel passes its load to the joints at both ends of the deck segment it is on. Vehicles are data entries, so a train or a bus can be added later without changing the engine.

**Choosing the vehicle (sandbox).** Normally the level decides which vehicles cross. A level can instead let the player choose (`"vehicleChoice": true`). For now only the sandbox does this, offering a car, a truck, a heavy truck or a convoy of two trucks. Test mode and Force Analysis both use the choice. For a convoy, Force Analysis loads the bridge with both trucks at once, spaced as they drive in Test mode (AC-M5-20, AC-M5-21).

### 7.3 MVP level set
| # | Terrain | Span | Materials | Vehicle | Teaches |
|---|---|---|---|---|---|
| 1 | Rock | Short | Road, Wood | Car | Placing members |
| 2 | Rock | Medium | Road, Wood | Car | Triangles and trusses |
| 3 | Rock | Medium | + Steel | Car | Choosing between materials |
| 4 | Soft soil | Medium | Road, Wood, Steel | Truck | Anchors pulling out |
| 5 | River | Long | Road, Wood, Steel | Truck | A pier versus a longer span |
| 6 | Rock | Long | + Cable | Truck | Cables only carry tension |
| 7 | Soft soil | Long | All | Truck | Combining what came before |
| 8 | River | Long | All | Heavy truck | Heavier loads |
| 9 | Canyon | Very long | All | Heavy truck | Suspension designs |
| 10 | Canyon and soft soil | Very long | All | Convoy | The final challenge |

The M6 starter levels become levels 1, 4 and 5 (First crossing, Soft ground and River crossing); M11 adds the other seven (approved 2026-11-29; see M11's criteria).

Each level is a JSON file. It holds the terrain, anchors, build area, budget, allowed materials, vehicles, objectives, hints, reference solution(s) and the "Why this works" text. The fields `schemaVersion`, `pack`, `difficulty` and `tags` are part of it from the start.

## 8. Hints and the solution guide [MVP]
- **Hint button:** each level has exactly four hints of increasing strength, stored in its JSON. Each press shows the next one:
  1. **Getting started:** text about the materials and the general approach.
  2. **The core idea:** text about the key structural idea, not the layout. For example, *"Triangles keep their shape under load; squares fold flat."*
  3. **Part of the solution:** the first third of the span of the reference solution, as a **see-through guide** that the player can trace over. A level may choose a different part instead.
  4. **The full solution:** the whole reference solution as a see-through guide, plus **Load into editor**, which replaces the player's current design and can be undone.

  The number of hints used is recorded, so objectives can use it later. Hint 4 is the only way to see the full solution.
- **Assisted:** hints 1 and 2 don't count. Before hint 3 shows the guide, a confirmation explains that every pass for the rest of that visit to the level counts as *assisted*, even if the player builds the bridge themselves. A design loaded with Load into editor stays assisted until it has no members left. An assisted pass unlocks the next level, but its stars are shown semi-solid until the player earns them without help. The details are in [acceptance/M08-hints-solution.md](acceptance/M08-hints-solution.md).
- These are the same reference solutions the validation pipeline proves (§12). So every level's "show me" answer is guaranteed to actually work.

## 9. Physics explanations [MVP]
**Goal:** explain *why* the bridge failed and *how to think about* fixing it. Also explain *why the solution works*. The language should be that of an introductory structures textbook, and it should never just say "you lost".

### 9.1 Failure explanations
*Revised 2026-12-25 (M23, Help me fix it; the user agreed): a strip of four steps, Try this, Where, Why and Rewatch, takes the place of the explanation card. After a first fall it asks a question; from the second it gives a general tip and points to the hints. It never gives an exact answer (AC-M23-40 to 51).*
- **Data recorded on failure** in `SimResult.failure`:
  - the failed `memberId` and its `material`;
  - the `mode`: `tension`, `compression`, `buckling`, `anchor_pullout` or `mechanism`;
  - the `force`, the `capacity` and the `utilisation` (force as a share of capacity);
  - `vehicleXRatio`, how far along the span the vehicle was;
  - `neighbourForces[]`, the forces in the members around it;
  - the `loadCase`, plus the static-solver results for the same design.

  The simulation never reports `mechanism` itself: an unbraced design shows up as a break or a fall in the test. The diagnosis finds mechanisms with the static solver instead (M9).
- **Diagnosis engine:** a set of rules, each of which matches a failure pattern. Each rule is a small module in `learning/diagnosis/` with its own tests. The MVP includes these rules:

| Pattern | Explanation | How to think about fixing it |
|---|---|---|
| A long member failed in compression | It buckled. The compression a member can carry drops with the square of its length | Shorten it by adding a joint and bracing the middle, or use a stiffer material |
| The bottom chord failed in tension at mid-span | Bending is greatest at mid-span, which pulls the bottom chord apart | Make the truss deeper, because more depth means less force in the chords, or use a stronger chord |
| Mechanism detected | A four-sided panel without a diagonal can fold flat | Triangulate it |
| A soil anchor pulled out | The vertical force on the anchor was more than the soil could hold | Spread the load over more anchors, or reduce the uplift |
| A cable went slack, then the deck collapsed | Cables can only pull, but this load path needed a member that pushes | Add a compression member, or reshape the bridge so the cable stays in tension |
| The deck was overloaded between supports | The deck span between supports is too long for its material | Add supports under the deck, or a truss that carries it |
| A vehicle fell through a gap | The deck isn't continuous, or a deck member broke | Check that the road is continuous from one anchor to the other |
| A vehicle got stuck | Part of the road is steeper than the 25% a vehicle can climb, or there's a step where it meets the bridge | Flatten that part of the road, or line it up with the approach road |
| A vehicle left the road with nothing broken | The deck tilted more than a vehicle can drive on (a gap or the road's end is the row above) | Stiffen the deck, or check the supports and rollers |

- **Fallback:** if no rule matches, a general card explains the failure type using the member's own numbers.
- **Card layout:**
  - **What happened** gives the facts.
  - **Why** explains the concept in 2–4 sentences, including the key relationship, for example *buckling capacity ∝ 1/L²*.
  - **How to think about fixing it** gives options and trade-offs, not a finished answer.
  - **See it** opens Force Analysis on the failed member or joint, with its free body diagram showing.

### 9.2 "Why this works" (in hint 4, the full solution)
- **Written explanation:** each reference solution comes with a short piece of text in the level JSON (`why`) that covers the main idea and the load path.
- **Generated facts:** the static solver adds facts about the solution. These are the members with the most tension and the most compression, the highest utilisation and where it happens, and the support reactions. Those members are highlighted on the see-through guide.
- **Compare with my design:** a split screen that shows the player's current design and the solution side by side in Force Analysis colours, under the same load case, with the key figures (M9), and a line saying where its materials differ from the solution's and how much more or less it costs.

### 9.3 Possible later upgrade [Future]
An optional "Ask why" panel could send the failure data to an LLM for a tailored explanation. The rule engine stays the default because it works offline and always gives the same answer.

## 10. Environmental loads [Future]
- **`LoadModifier`** entries in the level JSON have the form `{ type, params, seed }`. Both solvers apply them, so they show up in Force Analysis as well as in Test mode. The hook for this exists from the MVP.
- **Wind** pushes sideways on each member, in proportion to the member's exposed length and the wind speed. It has a steady part plus **seeded gusts**, so the wind is the same on every play. A wind sock and arrows show it on screen.
- **Other loads** can use the same interface later:
  - earthquakes, which shake the anchors from side to side;
  - snow or ice, which adds weight along the deck;
  - heat, which makes members expand;
  - moving vehicles that brake or bounce;
  - moving supports, such as a drawbridge or rising flood water.
- **Difficulty tiers:** turning a load up or down gives the same terrain an easy, a windy and a stormy version.

## 11. Growth and replayability
Each feature lists the groundwork that goes into the MVP so it can be added later without rework.

| Feature | What it gives the player | MVP groundwork |
|---|---|---|
| Levels as data | New levels need only JSON, no code | Versioned level schema with a validator and migrations |
| Level editor [Future] | Build terrain, anchors and budgets in the game, then play-test them | Levels and designs share one model, so the editor reuses the builder |
| Level packs [Future] | Themed groups of levels | A `pack` field, and level select groups levels by pack |
| Optional challenges [Future] | Goals such as no steel, under 20 parts, peak stress ≤ 70%, no hints, or survive wind | A pluggable objective registry, and `SimResult` records the metrics these need |
| Environmental variants [Future] | New difficulty tiers for existing levels | The `LoadModifier` hook |
| Procedural levels and a daily challenge [Future] | Endless levels to play | All randomness is seeded, and the validation pipeline is reused (§12) |
| Sandbox [Future] | Unlimited budget and every material | Budgets and material limits are level fields |
| Design gallery [Future] | Several saved designs per level, compared by cost and stress | Storage holds named designs |
| Sharing [Future] | Export and import designs or levels as JSON or a URL | All state is plain JSON |
| Difficulty metadata | Sort and filter levels by difficulty | `difficulty` and `tags` fields |
| Touch, tablet and trackpad controls (**M12**, built after M5) | Drag to place, with snapping visible before you release. Finger-sized snap areas. Connecting to the middle of a member. Two-finger pan and pinch zoom. The mouse wheel and trackpad pinch zoom; sideways trackpad swipes pan. Arrow and `+`/`−` keys. Test mode and Force Analysis usable by touch. A Cancel button. A layout that suits an iPad. Criteria are in [acceptance/M12-touch.md](acceptance/M12-touch.md) | All camera and builder input lives in `src/ui/` and is separate from the core editor, so the work stays in the input layer |
| Labels toggle (key L) [Optional extra, to review at the end of the MVP] | Show the ID of every member and joint on the canvas, for studying a complex design. M4 already labels the selected joint's members and neighbours automatically (AC-M4-23) | The label drawing from AC-M4-23 is reused; only the toggle and its "show everything" mode are new |
| Visual polish (**M14**, after M13's usability fixes) | A game that looks good, not just one that works. Vehicles look like real cars and trucks (body shape, windows, wheels with hubs). Terrain has texture: rock strata, soil, grass on top. Vegetation such as trees and bushes on the banks. Water in river levels, with gentle motion, and scenery such as a waterfall, hills or mountains in the background. Possibly a sky with clouds, layered backgrounds that move at different speeds as you pan (parallax), and nicer-looking members (wood grain, steel, cables). A floor to every gap (a canyon bed, or a river that falling vehicles and wreckage splash into) instead of an endless drop | The physics never depends on how things are drawn: the renderers in `src/render/` only read positions and state, so the art can be replaced without touching the solvers or tests. Constraints for when it is planned: the single-file build must keep working offline, so art is drawn in code or embedded; and the physics colours (stress bands in Test mode, tension and compression in Force Analysis) must stay easy to read over the new scenery |
| Mirror tool rework [Backlog] | You don't like how the M3 mirror tool works (feedback on 2026-11-18), and it is also awkward on the iPad. What should change is still to be discussed. Kept out of M12 on 2026-11-21; see the backlog in §16 | The mirror logic is contained in `Editor.addMember` and covered by AC-M3-20 and AC-M3-21 |

**Guardrails:**
- Every level goes through the validation pipeline (§12) on every change.
- Schema migrations keep old saves loading.
- The simulation is deterministic, so replays, daily challenges and shared designs behave the same everywhere.

## 12. Level validation: every level is solvable within its budget [MVP]
**Principle:** proving that a level *cannot* be solved isn't practical, because the number of possible trusses is enormous. So each level has to **prove that it can be solved** with a design that works, and its **budget is based on that proof**, not on a guess.

### Step 1: Quick feasibility checks
These run in milliseconds and reject levels that are obviously impossible.
- **Reach:** a graph is built of the grid points in the build area, with a link wherever two points are within the longest allowed member. A connected path of road members must exist from the start of the deck to the end. If the level has an optional pier, this is checked both with and without it.
- **Supports:** the anchors must provide at least 3 independent reaction components, for example two pinned anchors, so a stable structure is possible.
- **Cost lower bound:** the road deck is unavoidable, so the cheapest possible deck sets a minimum cost. If that is over the budget, the level is impossible.
- **Strength upper bound (a heuristic):** a dense mesh of every possible member is built in the strongest allowed material, and the static solver checks it with the heaviest vehicle. If even that fails, the level is flagged as very likely unsolvable.

### Step 2: A reference solution that passes with margin (required)
- Every level has at least one reference design, either built by hand or found by the optimiser. It must pass the dynamic simulation without the game running on screen.
- **Robustness margin:** the design must also pass with the vehicle 10% heavier and with its joints nudged slightly. This rules out levels that only a fragile, exact design can pass.

### Step 3: Optimiser to calibrate the budget and stars
The optimiser is an offline tool, run with `npm run optimize-level <id>`.
- **Starting point:** either a dense mesh of all possible members or the reference design.
- **Loop:**
  1. Work out the worst-case forces as the vehicle crosses, using the static solver.
  2. Remove members that carry very little, or switch them to a cheaper material.
  3. Add bracing back wherever the structure becomes unstable.
  4. Repeat.

  This is the "fully stressed design" method from structural optimisation. A short seeded search (simulated annealing) then tries small joint moves and material swaps to save more.
- **Checking:** each candidate must pass the dynamic simulation, including the robustness margin. The output is the **cheapest design that was verified**, and its cost.
- **Setting the budget and stars:**
  - The **budget** is the best cost × 1.3–1.5. It is looser on early levels and tighter on later ones, based on `difficulty`.
  - The **★★★ threshold** is at most the best cost × 1.05, so three stars is always possible.
  - The **★★ threshold** sits between ★★★ and the budget.
- **Drift check:** if the best cost moves by more than 10% from the stored values, for example after a material is tuned, the CI check fails and the level must be recalibrated. Every CI run (pull requests and pushes to `main`) re-checks the stored best design quickly. The full optimiser re-run happens on pull requests that change physics, materials, vehicles, levels or validation, and on demand; there's no nightly run (M10).

### Step 4: Where the checks run
- **CI and the test suite**, on every change. For every level:
  - the schema is valid;
  - the feasibility checks pass;
  - the reference design passes with margin;
  - the budget is at least the best known cost × 1.2;
  - ★★★ is reachable;
  - the hints are complete (two texts, and a valid hint 3: the first third of the span or a `hints.partial` override, as in M8), and there is a "Why this works" text.
- **Level editor [Future]:** a "Verify level" button runs Steps 1–3. A level can't be published until it passes.
- **Procedural generator [Future]:** each generated level goes through Steps 1–3 within a time limit. Any seed without a verified solution is thrown away.

**What this guarantees:** every level is solvable within its budget, ★★★ is reachable, and solutions don't depend on exact, fragile builds. **What it doesn't guarantee:** the optimiser may not find the cheapest possible design. If a player beats it, that becomes a new personal best.

## 13. Scoring [MVP, extensible]
- The **`Objective`** interface is `{ id, label, evaluate(result: SimResult, design: Design): { passed: boolean; value: number } }`. Each level lists its objectives and star thresholds.
- **MVP objectives:**
  - `VehicleCrossed`, which is required;
  - `UnderBudget`, which is required;
  - `CostTier`, which awards ★ for crossing, ★★ and ★★★ at the calibrated thresholds from §12.
- **Planned objectives:** `MaxStressRatio`, `MaxPartCount`, `MaterialRestriction`, `PeakDeflection` and `NoHints`.
- **`SimResult` records** each member's peak utilisation, the maximum deflection, which members broke, how long the crossing took and failure details. The number of hints used and whether the design was loaded from the solution come from the game layer and are passed to objectives alongside it (M8). Future objectives can then use this data without engine changes.

---

## 14. Technical design

### 14.1 Architecture
```
src/
  core/        model.ts (Joint, Member, Design), materials.ts, vehicles.ts,
               level schema + validator + migrations
  physics/
    static/    stiffness.ts: direct stiffness solver → member forces, reactions,
               singularity (mechanism) check, buckling capacity
    dynamic/   verlet.ts: position-based solver (Verlet + distance constraints,
               substeps), breakage, cable slack, anchor pull-out, wheel–deck contact
    loads/     LoadModifier registry (gravity, vehicles; later wind, quake, snow)
  scoring/     objectives, registry, star evaluation, assisted/hint tracking
  learning/    hints, solution overlay, diagnosis/ rules, explanation cards,
               "why this works", compare view
  validation/  feasibility checks, robustness runner, optimiser, budget calibration
  render/      canvas renderer, camera/zoom, stress colours, FBD arrows, ghost overlay
  ui/          DOM overlay: menus, toolbar, HUD, analysis panel, result screen
  editor/      build tools, grid snap, mirror, command-pattern undo/redo
  replay/      run log + player (shows the test's kept frames) + scrubber
  storage/     localStorage progress + designs (versioned)
  levels/      packs/<pack>/levelNN.json
tools/         Node CLIs: optimize-level, validate-levels
tests/         vitest unit tests + level validation suite
```

### 14.2 Key technical choices
- **Custom physics instead of Box2D or Matter.js.** General-purpose rigid-body engines handle forces along members, breakage and tension-only cables poorly. A position-based solver with distance constraints is the standard approach in this kind of game.
- **Two solvers sharing one model.**
  - The **static solver** solves the stiffness equation K·u = f with a dense or banded matrix, which is fine for about 200 joints. It powers Force Analysis, diagnosis, validation and the optimiser.
  - The **dynamic solver** powers Test mode.
  - Both read from `materials.ts` and the `LoadModifier` registry.
- **Determinism.** The simulation uses a fixed timestep (about 1/120 s with substeps) and seeded randomness. Replays, tests, validation, daily challenges and sharing all depend on this.
- **Commands for edits.** Every edit is a command object, which gives undo/redo almost for free.
- **No UI framework.** Plain DOM overlays sit on top of one canvas. Preact can be added later if the level editor needs it.
- **Physics runs without the browser.** The physics, scoring and validation modules don't depend on the DOM, so they can run in Node for the tests and the CLI tools.
- **No files loaded at run time.** Levels and other data are bundled into the code at build time, using JSON imports, and never fetched while the game runs. This is required for the single-file build in §14.3, because browsers block `fetch` on pages opened from `file://`.

### 14.3 How to run and play
There are three supported ways to run the game, and all of them are built from the same code. The single file comes first; local development and hosting follow later.

| # | Option | How the player runs it | Build output | Priority |
|---|---|---|---|---|
| 2 | **Single HTML file** | Double-click `bridge-game.html`. It works offline with nothing installed | `npm run build:single`, using `vite-plugin-singlefile`, which inlines all JavaScript, CSS and level data into one file | **First**, available from milestone 2 |
| 1 | **Local development** | Install Node.js LTS, then run `npm install` and `npm run dev`. The game opens at a localhost address and reloads instantly as code changes | Vite dev server | Later, for editing levels and values |
| 3 | **GitHub Pages** | Open the site's address in any browser | `npm run build` produces a static `dist/`, and a GitHub Actions workflow publishes it | Later. It needs the repository to be **public** (free GitHub Pages) and Pages turned on with GitHub Actions as its source |

**Requirements**
- Every option must behave the same way, with no features specific to one option.
- All asset paths are relative, using Vite `base: './'`, so the same build works from `file://`, from localhost and from a GitHub Pages subpath.
- **Known limitation:** progress saved in `localStorage` belongs to the browser and the page's origin. For the single file, progress can reset if the file is moved, the browser is changed or site data is cleared. Exporting and importing progress to a file is a possible **[Future]** fix, but it isn't planned for now.

**GitHub Actions workflows**
- **CI** runs on pull requests, on pushes to `main`, and on demand; changes that only touch docs (`docs/**`, `*.md`, `.claude/**`) don't start it (changed 2026-11-30, when the free Actions minutes ran out). It runs lint, type checks, unit tests and level validation (§12), then builds both outputs. It uploads `bridge-game.html` as a downloadable workflow artifact, so the latest single file can be fetched from GitHub without Node.
- **Deploy** publishes `dist/` to GitHub Pages on pushes to the default branch. It is skipped until the repository is public and Pages is turned on, so it never fails before then.

---

## 15. Verification and testing
Development is test-driven. Each milestone has **acceptance criteria**, written and approved before the build starts, and those criteria are encoded as tests first. **Unit, integration and end-to-end user-workflow tests** are then written test-first during the build. The full strategy is in [TESTING.md](TESTING.md), and the criteria for each milestone are in [acceptance/](acceptance/README.md). The list below summarises the main areas.

- **Static solver:** a 3-member truss and a Warren truss match hand calculations, the forces balance (ΣF ≈ 0) at every free joint, an unbraced square is flagged as a mechanism, and buckling capacity drops with the square of length (∝ 1/L²).
- **Static and dynamic agree:** at rest under the bridge's own weight, member forces in the simulation are within about 10% of the static solver.
- **Breakage:** a member just over its limit breaks, a cable under compression carries no force, and a soil anchor over its limit releases.
- **Determinism:** the same design and seed give identical results on two runs.
- **Objectives:** fixed `SimResult` inputs produce the expected stars. Objectives also receive the hints-used count and the design's origin (assisted or not).
- **Diagnosis rules:** each rule has a deliberately bad design that should trigger it, and the test checks that this design gets the matching explanation.
- **Level validation** runs with `npm run validate-levels` and in CI. It runs every check from §12 Step 4.
- **Validator self-tests:** levels that are known to be impossible are rejected, such as a span longer than members can reach, or a budget below the cost of the deck. The optimiser must match or beat the hand-built cost on levels 1–2.
- **Builds:** CI checks that `npm run build` and `npm run build:single` both succeed. A headless-browser smoke test opens the single file from `file://` and checks that the game starts with no console errors.
- **Manual play-test:** play levels 1–10 and check that:
  - Force Analysis arrows balance at each joint;
  - hints 1 to 4 show the two texts, the partial and full guides, "Why this works" and semi-solid stars after an assisted pass;
  - a deliberate failure is replayed correctly, the banner names the right member, and Help me fix it gives a sensible tip, with a working way into Force Analysis.

---

## 16. Milestones
Milestone numbers are IDs. This list is in build order, and M12 is built straight after M5.

1. **Requirements document.** This file.
2. **Scaffold.**
   - Vite, TypeScript, Vitest and ESLint, plus the canvas and a camera that can pan and zoom, showing a grid and terrain.
   - The single-file build (`build:single`).
   - The GitHub Actions CI workflow, which uploads the single file as an artifact.
   - The GitHub Pages deploy workflow, which stays inactive until the repository is public.
3. **Model and builder.** Joints and members, grid snap, materials, the cost HUD, undo/redo and the mirror tool.
4. **Static solver and Force Analysis.** The stiffness solver with buckling, tension and compression colouring, joint free body diagrams, reactions, the stability warning, the vehicle-position slider and the worst-case envelope.
5. **Dynamic simulation.** Constraints, gravity, breakage, cables, anchors, stress colours, vehicles, and the `LoadModifier` hook.
- **M12 (built after M5): Touch and tablet controls.** Drag to place with live snapping, finger-sized snap areas, connecting to a member's span, two-finger pan and pinch zoom, trackpad and keyboard camera controls, a Cancel button, an iPad layout, and Test mode and Force Analysis by touch. See [acceptance/M12-touch.md](acceptance/M12-touch.md).
6. **Game loop.** Level loader and validator, win and lose detection, objectives and stars, the result screen and failure banner, and saving progress.
7. **Replay.** Watching the test again (first by re-running it; from the frames it keeps since the 2026-12-23 revision, AC-M19-24 to 28), slow motion, and a scrubber that marks the first failure.
8. **Hints and the solution guide.** Four hint tiers, the see-through guide, loading into the editor, and assisted (semi-solid) stars.
9. **Physics explanations.** The diagnosis rules, explanation cards with "See it" links, "Why this works", and the compare view.
10. **Level validation pipeline.** The feasibility checks, the robustness runner, the optimiser CLI, calibration, and the CI checks.
11. **Levels 1–10 and balancing.** For each level: author it, write its hints and explanation, run the optimiser to set the budget and stars, play-test it, and adjust.
- **M13 (first after the MVP): Usability fixes.** From the usability audit and the M11 play-test (`docs/design/`): fixed panel places with the camera framing what's left, a stable toolbar, starting on Road with chained placement, a pier that attaches joints at its top, Clear's two choices, a shorter wait for the result with the moment of failure behind it, plain-language explanation cards, a fixed "% of capacity" mode, and selectable panel text. See [acceptance/M13-usability.md](acceptance/M13-usability.md).
- **M14: Visual polish** (renumbered from M13 on 2026-11-30). Realistic-looking vehicles, textured terrain, vegetation, water (rivers, a waterfall) and background scenery, so the game is visually appealing (§11). It is built once the game itself works well, and its criteria are written then.
- **M16: Pier placement** (criteria approved 2026-12-16; tests next). Piers priced by their water depth, an optional `riverbed` line under each river, an optimiser that chooses the piers, and River crossing and Heavy river redesigned so that no pier, one pier and two piers are real choices. Two slices: M16a (the rule and the levels) and M16b (what you see and touch). See [acceptance/M16-pier-placement.md](acceptance/M16-pier-placement.md).
- **M17: Engineer's badge and challenges** (*revised 2026-12-24, the user: a slimmer scope in two slices, M17a the badge and the gap, M17b the bonus challenges; `docs/ideas/2026-12-m17-slim.md`, which replaces what follows*; first re-scoped 2026-12-18; not yet planned). The ladder of heavier loads is dropped. On each level: at most one bonus challenge (M15's 10% rule), a "gap to best" shown only with 3 stars above the level's engineer's cost, an engineer's mark for matching or beating it, and "load your best design" when you replay. One "More to try" list and one save key for these extras, ready for earthquake and wind to join later. Decision record: `docs/acceptance/M17-parked.md`; prompt: `docs/ideas/replay-planning-prompt.md`.
- **M18: Bridges of the world** (criteria approved 2026-12-19; tests next). A second pack of nine levels, each inspired by a real bridge type at a real kind of site (stone arch, covered wooden truss, stone viaduct, tied arch, railway truss, steel arch, cable-stayed, cantilever, suspension), with a bridge card naming a real bridge after each pass. Adds level packs, stone (a material that mostly pushes), the train, towers and a ship channel. Slices M18a1 to M18d2; a tenth level, "Stone towers", is backlog (M18e). See [acceptance/M18-real-bridges.md](acceptance/M18-real-bridges.md).
- **Heavy loads pack** (*dropped 2026-12-24, the user: M17's challenges and the sandbox cover heavier loads*). Heavier loads (truck, heavy truck, convoys, the train) on longer spans where they matter, with normal stars, and optional sequel sites that reuse a level-1-to-10 site with a heavier load and a "Start from your bridge" button. Prompt: `docs/ideas/heavy-loads-pack-planning-prompt.md`.
- **M19: Usability after the independent review** (agreed 2026-12-21; provisional number; not yet planned). Starts after M18b3, with M18 paused. **M19a Editing:** a universal Erase tool, main levels opening on Grid 0.5 m, a "Lay road" action, seeded edit tests. **M19b First steps:** a guided Level 1, plain-English hints with the engineering detail kept behind "Why?", a card for an unsupported road, Force Analysis discovery (how to inspect, a plain legend). Then a play-test with fresh adults, then M18 resumes. Record: `docs/ideas/2026-12-review-direction.md`.
- **Post-MVP (milestones M15 onwards), roughly in this order:** wind and other environmental loads, then challenge objectives, the level editor, sandbox mode, the procedural generator and daily challenge, and finally sharing.

**Backlog** (logged for later; each gets criteria when it is scheduled):
| Item | Logged | Notes |
|---|---|---|
| Mirror tool rework | 2026-11-18, kept out of M12 on 2026-11-21 | You don't like how the M3 mirror tool works, and it's awkward on the iPad. Start by agreeing what it should do (for example: mirror the whole design on demand, show the mirrored preview while placing, or make mirroring a selection action), then write criteria. The code is contained in `Editor.addMember`, covered by AC-M3-20 and AC-M3-21 |
| Labels toggle (key L) | 2026-11-20 | Optional extra: show every member and joint ID. Review at the end of the MVP |
| Overlapping kN labels | 2026-11-20 | Force labels can overlap a little at a busy joint in the free body diagram. Accepted for now. *2026-11-30:* M13 stops them overlapping in free body diagrams (AC-M13-17) |
| Richer piers (post-MVP) | 2026-11-21 | M6 uses one pier slot per river level, bought by tapping its outline. Later options to consider: **several possible pier slots**, of which the player picks at most one (adds a placement decision); and **piers as a building material**, drawn anywhere on the riverbed (most freedom; needs new physics and level-design rules) *2026-12-16:* M16 (draft) takes the first option, with several slots priced by depth and no cap: prices decide |
| Replay: scrubbing during a live run (post-MVP) | 2026-11-21 | Drag the timeline back while a test is still running, like rewinding live TV. M7 only replays a run after it has finished |
| Replay: watch the last test from Build (post-MVP) | 2026-11-21 | A "watch the last test again" button after you've gone back to building. In M7 the replay is offered only on the result panel |
| Breathing-room levels (post-MVP) | 2026-11-29 | As more levels are added after the MVP, insert easier levels between harder ones to give the player a break. Difficulty is a rating that can repeat or dip between packs, and level order is a separate list, so this needs no schema change |
| A wide-gap level where cables are essential (post-MVP) | 2026-12-01 | Cable stays (level 6) can be beaten with wood alone, by a deep truss ($5,604, under the ★★★ line; found in play-testing). That is kept as an easter egg. Add a later level that looks like Cable stays but is too wide for a wood-only bridge, so cables are essential. Probe its numbers (span, anchor heights, budget, star lines) when it's planned |
| Marsh's soil lesson has gone soft (M15 lesson check) | 2026-12-16 | Fresh optimiser runs give Marsh $5,178 on soil against $4,728 on rock anchors (+9.5%, just under the 10% threshold; the stored results still say 21%). `npm run lessons` reports it as a narrow fail. Probe a slightly softer soil or anchors placed further back when it's next looked at |
| Accessibility (post-MVP) | 2026-11-30 | A broader accessibility pass: colour-blind safety for the physics colours (stress bands, tension and compression, the guide's materials), for example patterns or labels as well as colour; text size and contrast; keyboard and screen-reader use of the panels. Not part of M14's visual polish |
| Vehicle variations (post-MVP) | 2026-11-30 | Several designs and colours within each vehicle type (cars, trucks, heavy trucks), beyond the one colour per type planned for visual polish |
| Camera follows wreckage into deep gaps (post-MVP) | 2026-11-30 | On deep canyons the floor is below the normal view; M14 shows a depth haze and a dust puff rising from below instead. Later, optionally let the camera follow wreckage down after a failure, then return |
| Extra visual effects (post-MVP) | 2026-11-30 | The design brief's nice-to-haves, left out of M14: a pier dropping into place when bought, dust behind the wheels, ambient birds and fireflies, and a small camera shake on a heavy failure |
| Hints: a "joints only" step (post-MVP) | 2026-11-21 | Show the solution's joint positions as dots, without members, as a puzzle-like hint before the partial solution (hint 3 in M8) |
| Manual iPad checks for M12, M6, M7 and M8 | 2026-11-21 | M12 and M6 were marked done without a tablet. Run M12's five manual checks and M6's touch check on a real iPad (Safari) and the laptop trackpad when possible, and log anything found |
| Save resilience (independent review S1, S2) | 2026-12-21 | Saved `best` and `last` designs are not checked before use (a bad one can throw when the level opens); one malformed level record, or a save from a newer version, moves the whole save aside (`parse()` in `src/storage/progress.ts`); a write that fails mid-session isn't shown (AC-M6-17 reads `available` once). Deferred by the user (limited preview). Bring back with the sandbox of cleared levels, M17, player profiles or any save change |
| Sandbox of cleared levels (independent review U7) | 2026-12-21 | Open a cleared level in the sandbox from your saved bridge, just the road, or empty. Never changes stars, unlocks, hints or saved designs. Plan with or after M17 (which loads your best design); needs save resilience first. Later decisions: do assisted passes count, an optional budget, other materials and vehicles. No terrain editor |
| Save export and import (independent review S3) | 2026-12-21 | Whether progress survives a renamed or moved file is browser-dependent: check in the next play-test. Export and import only if friends want to carry progress across versions. No accounts or backend |
| Backward replay speed (independent review R1) | 2026-12-21 | **Decided 2026-12-23:** draw backward seeks from the frames `TestSession` already keeps, as a small slice of its own. **Moved forward the same day:** before M18b2. **Ready to build** from `claude/replay-fix-plan`; not built. Criteria approved and tests written the same day (AC-M19-24 to 28; revises AC-M7-01, 02, 14 and 15 and AC-M9-19; record in `docs/ideas/replay-fix-criteria.md`). It doesn't wait for the file size limit. Today a step back on Last crossing takes about 0.5 s on a laptop, 1.6 s with the CPU slowed 4 times (`docs/ideas/2026-12-long-span-baseline.md`) |
| Long-span performance baseline (independent review R2) | 2026-12-21 | **Done 2026-12-23:** `docs/ideas/2026-12-long-span-baseline.md`. Repeat it after M18d1. Not yet tried on a real tablet. AC-M18-43 covers drawing on the largest pack level |
| Pre-built roads or a separate Learn to play level (independent review U1, U2) | 2026-12-21 | Only if the play-test after M19b shows the guided Level 1 and "Lay road" aren't enough. Pre-built roads touch the level schema, saves, Clear, hints, calibration, known designs and fingerprints |
| Force Analysis: show the most stressed piece (independent review U5) | 2026-12-21 | A button that highlights the most stressed piece for the chosen load case. After M19b |
| Construction legality checked the same way everywhere | 2026-12-22 | **Investigate first; no fix agreed.** The rules for what a player can build (member length, allowed materials, build area, duplicate members, bought piers) are applied unevenly. **Checked:** the editor's edits, and the level schema (`checkReference` in `src/core/level-schema.ts`) for a level's reference and stored calibration designs, so level validation covers those. **Not checked:** `npm run probe` (a length warning is planned: `docs/ideas/codex-probe-length-prompt.md`); known designs (`parseKnown`, `knownDesignCost`) and the optimiser's starts from them (its own moves do check length); and saved designs, which `Editor.restore` takes as they are (see Save resilience). Questions: one shared check in `src/core/`, or several; refuse, warn or repair in each place, above all for a player's save; whether any stored design would fail; what must be recalibrated. The margin check's nudged trials move joints on purpose, so they must stay exempt. Found through the false $9,103 viaduct result |
| "Ringed joints" message when no joint is ringed | 2026-12-22 | **After M19b.** When a design's cables never settle (AC-M18-45), Force Analysis says it isn't stable and that "The ringed joints can move freely", but no joint is free, so none is ringed. Give that case its own wording. UI text only; the solver's result stays as it is. Found while building AC-M18-45 |
| More vehicles and loads (idea, the user) | 2026-12-24 | **An idea, not a commitment; campaign, sandbox or both isn't decided.** For example a monster truck, or a plane landing on the bridge. **Heavier or odd-shaped vehicles are small jobs:** a weight, axle positions and a drawing (`src/core/vehicles.ts`, `src/render/vehicle-looks.ts`). To be more than "a heavier truck" each needs its own axle pattern. **A plane that lands is new physics:** today every vehicle drives on from the bank at a set speed, so nothing can come down on the road part-way, hit it or brake. A plane that only taxis across would fit today's rules. Suggested: sandbox first, best ones as campaign challenges later. See also "Vehicle variations" |
| A disaster menu (was: more weather than earthquakes and snow) | 2026-12-24 | *Revised 2026-12-25 (the user, in the sandbox chat):* **both modes start in the Sandbox,** and its lane leads; disasters may come back to campaign levels later. What follows is the earlier plan. **Direction decided by the user in the weather chat, 2026-12-24; no criteria, not scheduled.** Details and measurements: `docs/ideas/2026-12-disaster-menu.md` on `claude/weather-research`. **Two modes:** "Destroy it" in the sandbox first (turn a disaster up until the bridge falls; no stars), then "Survive it" in the campaign (fixed, checked challenges on passed levels). **Order** (updated the same day, reported by that chat): earthquake; ice storm; rockfall, with a meteor as its top setting; tornado; fire, which replaces corrosion. Hurricane and ship wait for M18d; flood is last. **The user approved the "Destroy it" trial** (version 3, `trial-7.patch`, reported by that chat, 2026-12-24), with fire and a giant monster in it; the monster has no place in the order yet. Next: detailed criteria in a planning chat, with the file size as the first question: about 28 KB of untrimmed trial code, on top of the earthquake's 13.1 KB, with some overlap. Size is the limit: earthquakes alone are 15 to 17 KB, the others are guesses |
| Improve a famous bridge (idea, the user) | 2026-12-24 | **An idea, not a commitment.** You're given a finished bridge modelled on a real one (for example the Golden Gate), and a few challenges to improve it: carry more, cost less, survive an earthquake. **Suspension (M18d2, AC-M18-41) already has the Golden Gate as its bridge card,** and a complete reference bridge at game size (a 32 m gap; the real main span is 1,280 m). **It could answer the open M17 question** of challenges on the real-world bridges, and uses what M17b needs anyway (a challenge that opens with a bridge in place). **It can be tried without M18d:** the cheapest known Stone arch fails under a truck, and one that carries it costs 9% more (`docs/ideas/2026-12-m17-slim.md`). Open: showing a finished bridge gives away a solution of that level, so it should come after you've passed it |
| Win panel covers River crossing's pier on the iPad, with hints used | 2026-12-24 | **Not caused by M17a; the user agreed to leave it for later.** After a pass of River crossing with hints used, at 1024 × 768, the win panel is 143 px high and covers 4.1 px of the foot of the bought pier (AC-M20-34 allows 1 px). Without hints it's clear. `tests/acceptance/m17/win-panel-fit.spec.ts` uses no hints on that level: put them back with the fix |
