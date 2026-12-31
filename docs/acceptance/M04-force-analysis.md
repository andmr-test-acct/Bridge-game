# M4: Static Solver and Force Analysis, Acceptance Criteria

**Status:** **Done**, signed off on 2026-11-20. All 28 criteria pass, including AC-M4-19 to AC-M4-28, which were added after play-testing.
**Goal:** a correct static truss solver, and the Force Analysis view in build mode (§4), including free body diagrams for joints.

**Conventions used by the tests:** these interaction details aren't fixed by the criteria themselves. The full interfaces are in the headers of the test files in `tests/acceptance/m04/`.
- **Solver:** `solveTruss(model, { selfWeight })` takes:
  - nodes and members;
  - supports, with a restraint flag per direction, plus a type and capacity for soil anchors;
  - loads in kN, with y pointing up.

  Forces are positive in tension. Self-weight is massPerMetre × length × 9.81 / 1000 kN, applied half at each end. Each material gains an `axialStiffness` (EA) value, needed when a structure has more members than the minimum.
- **Soil anchors:** utilisation is the size of the whole reaction force divided by the anchor's capacity. Levels set this with `anchors[].capacity`.
- **Vehicles** (`src/core/vehicles.ts`): car, truck and heavy truck, each with a mass and axles (each axle has an offset and a share of the weight). Levels list their vehicles in `vehicles`, and the default is the car.
- **Vehicle position:**
  - the vehicle drives left to right;
  - its front axle is at x = deck start + s × (deck length + wheelbase);
  - wheels at or beyond either end of the deck are on the approach roads.
- **Load cases:**
  - "Vehicle at position" is self-weight plus the vehicle;
  - "Worst case" takes the extremes over a sweep of the vehicle across the deck, in steps of at most 0.1 m.
- **Display:**
  - a member's colour gets darker as its utilisation rises (tension blue, compression red, slack grey and dashed);
  - hovering over a member in the Force Analysis view shows its tooltip;
  - the free body diagram follows the Select tool's selection, so you can keep building while the view is open.
- **UI hooks for tests** (`data-testid`):
  - controls: `analysis-toggle`, `load-case` (options `self-weight`, `vehicle`, `envelope`) and `vehicle-position` (0 to 1);
  - messages and tooltips: `analysis-message`, `member-tooltip`;
  - the free body diagram: `fbd-panel`, `fbd-row`, `fbd-sum-x`, `fbd-sum-y`;
  - anchor labels: `anchor-label-<id>`.
  - free body diagram rows also carry `data-kind`, `data-id` and, while highlighted, `data-highlighted="true"`.

  The test-hook additions are described in `tests/support/hook.ts`.
- **Balancing:** the first pass (AC-M4-27 and AC-M4-28) means buckling now takes over at about 70–83% of each material's maximum length, and the reference Warren truss meets all four targets: wood + car 70%, wood + truck 127%, steel + truck 71%, steel + heavy truck 111%. Final tuning happens in M11.

## Fixtures (hand-calculated)

| Name | Setup | Expected results |
|---|---|---|
| `tri-apex` | Supports: a pin at (0,0) and a roller at (4,0). Joint at the apex (2,2). Members: (0,0)–(2,2), (4,0)–(2,2) and (0,0)–(4,0). Load: 10 kN downwards at the apex. Self-weight turned off | Each sloping member carries **7.071 kN in compression**. The base carries **5.000 kN in tension**. Each support pushes up with **5.000 kN**. The pin has no horizontal reaction |
| `warren-6` | A 6-panel Warren truss with set loads | Reference member forces from a hand-done method-of-joints calculation, stored in the fixture |
| `square-unbraced` | A 2 × 2 m square, pinned at both bottom corners, with no diagonal | It is a mechanism, and the two top joints are free to move |
| `square-braced` | `square-unbraced` with one diagonal added | It is stable |

## Solver logic
- **AC-M4-01** `[Logic]` (§4). Solving `tri-apex` gives the member forces and reactions above, within 0.5%.
- **AC-M4-02** `[Logic]` (§4). Solving `warren-6` gives every member force within 1% of the reference.
- **AC-M4-03** `[Logic]` (§4). The solver reports `square-unbraced` as a mechanism and lists the two top joints as free. It reports `square-braced` as stable.
- **AC-M4-04** `[Logic]` (§4). For every stable fixture, the forces balance (equilibrium):
  - at each free joint, the totals |ΣFx| and |ΣFy| are each at most 1e-6 × the total applied load;
  - the reactions add up to the total applied load.
- **AC-M4-05** `[Logic]` (§5, §6). A member's compression capacity is the smaller of its crushing limit and its buckling (Euler) limit. When buckling is the limit, doubling the length quarters the capacity, within 1e-9. Tension capacity doesn't change with length.
- **AC-M4-06** `[Logic]` (§6). *Given* a fixture where a cable would be in compression, *when* it is solved, *then* the cable is reported as slack with a force of 0. The rest of the structure is solved again without it, and if removing it makes the structure unstable, that is reported.
- **AC-M4-07** `[Logic]` (§4). With self-weight on, each member's weight is split equally between its two end joints. The total vertical reaction equals the total weight of the members.
- **AC-M4-08** `[Logic]` (§4, §7.2). *Given* a vehicle at position s on the deck, from 0 to 1, *then*:
  - each wheel's load is shared between the two joints of the deck member it sits on, in proportion to how close the wheel is to each;
  - the joint loads add up to the vehicle's weight;
  - at s = 0 and s = 1, the whole vehicle is on the approach roads.
- **AC-M4-09** `[Logic]` (§4). The worst-case envelope comes from a sweep with the vehicle moved at most 0.1 m at a time. Each member's envelope value is the largest tension and the largest compression it sees at any position in the sweep. It is never less than the result at any single position.
- **AC-M4-10** `[Logic]` (§4). Soil anchors report their reaction, their pull-out capacity and how much of that capacity they're using.
- **AC-M4-11** `[Logic]` (§2.2). A fixture with 200 joints solves in under 50 ms, and a full envelope in under 1 s, measured in Node as the median of 5 runs on CI.

## Force Analysis UI
- **AC-M4-12** `[Browser]` (§4). Pressing the **Force Analysis** button switches the view on and off. While it's on, each member's display state reports its type (tension, compression or slack) and its utilisation. Tension is drawn in blue, compression in red, and slack in grey and dashed, with colour strength increasing with utilisation.
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* How hard? comes first, in the test's green, amber and red (AC-M23-65). Blue and red stay in Stretched or squeezed? and All the forces. White stripes mean over 90% (AC-M23-66).
- **AC-M4-13** `[Browser]` (§4). Hovering over a member shows a tooltip with its force in kN to 1 decimal place, its capacity, and its utilisation as a whole-number percentage. The values match the solver's output.
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* this tooltip shows in All the forces. In the other two views the strip shows the piece (AC-M23-65, 69).
- **AC-M4-14** `[Browser]` (§4). Clicking a joint opens its free body diagram panel. The panel:
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* the same content, now under All the forces (AC-M23-72). The diagram is a table in the strip, not a floating panel.
  - lists one arrow for each connected member, plus any applied load and any support reaction;
  - draws each arrow on the canvas in the correct direction and to scale;
  - shows ΣFx and ΣFy, each displayed as 0.00 kN.
- **AC-M4-15** `[Browser]` (§4). The load case selector offers Self-weight, Vehicle at position (with a slider) and Worst case. Changing either the load case or the slider updates the colours and the free body diagram within 200 ms.
  - *Revised 2026-12-31 (M33; the user agreed), [M33-all-the-forces.md](M33-all-the-forces.md):* the load cases read Just its own weight, Vehicle in one place and Whole crossing (AC-M33-01).
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* the same content, now under All the forces (AC-M23-72).
- **AC-M4-16** `[Browser]` (§4). An unstable design shows the message "Structure is unstable — add bracing" and highlights the joints that are free to move. No forces are shown. *Revised by AC-M13-25 (2026-12-08):* the message is "This bridge isn't stable, so no vehicle or forces are shown. The ringed joints can move freely: join each one to another joint with a new member; triangles are strongest.", shown first in the bar, and the rings are wider with a white halo.
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* new words, in the strip (AC-M23-70). The rings stay.
- **AC-M4-17** `[Browser]` (§4). Editing the design while Force Analysis is open runs the analysis again automatically. Analysing never changes the design itself: the design is identical before and after.
- **AC-M4-18** `[Browser]` (§4). Anchor reactions are drawn as arrows. Soil anchors also show their capacity and utilisation.
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* the same content, now under All the forces (AC-M23-72). Soft supports keep their labels in every view (AC-M23-65).

### Added after play-testing on 2026-11-20
- **AC-M4-19** `[Browser]` (§4, §7.2). **The vehicle is shown.** In "Vehicle at position", the vehicle is drawn at the slider position, and it moves when the slider moves. The test hook reports `vehicle.wheels`, with each wheel at x = front axle x − axle offset (as in the vehicle-position convention below). A wheel on the deck sits on the road surface. A wheel on an approach road sits at the height of that end of the deck. No vehicle is shown for self-weight.
- **AC-M4-20** `[Browser]` (§4). **Each load case says what it models.** A line of text (`analysis-explainer`) describes the current load case:
  - *Revised 2026-12-31 (M33; the user agreed), [M33-all-the-forces.md](M33-all-the-forces.md):* Whole crossing no longer says the step count, the position or the hardest piece’s name (AC-M33-02).
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* the same content, now under All the forces (AC-M23-72).
  - **Self-weight:** the bridge's own weight only.
  - **Vehicle at position:** self-weight plus the named vehicle, and how far across it is as a percentage.
  - **Worst case:** the named vehicle driven across in 0.1 m steps, with the number of positions, plus self-weight. It says that each member shows its most severe force, and states the critical position. *(2026-11-21: AC-M5-28 and 29 add what governs the critical position, and give positions as where the front wheels are across the gap.)* The vehicle is drawn at that critical position, which is also the load state used for the free body diagram and reactions.
- **AC-M4-21** `[Browser]` (§4). **Colours spread across the actual range.** Colours are scaled to the most heavily used member in the current view:
  - *Revised 2026-12-31 (M33; the user agreed), [M33-all-the-forces.md](M33-all-the-forces.md):* the toggles read Compare pieces and % of limit, the scale says "of the limit", and the count says "over the limit" (AC-M33-01, 03, 04).
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* this is All the forces (AC-M23-72). In Scaled too, stripes mean over 90%, whatever the shade.
  - *Revised by AC-M13-16 (2026-11-30):* this scaled mode stays the default, and a fixed "% of capacity" mode is added.
  - that member is drawn in the darkest shade;
  - a scale label (`analysis-scale`) states the utilisation the darkest shade represents, for example "Darkest = 4% of capacity";
  - members above 100% are drawn thicker, and the scale label says they are overloaded.
    - *Revised 2026-12-08 (M13e build; the user agreed):* the overload note sits in its own span, `analysis-overloaded`, beside the scale label, so `analysis-scale` keeps its exact wording (AC-M13-16).
  - *Revised 2026-12-22 (M19b First steps, approved by the user; [M19-usability.md](M19-usability.md)):* the legend reads "Blue: being pulled · Red: being squeezed · Grey: loose", with the terms in its title, and Force Analysis opens on "% of capacity" (AC-M19-14). *Revised 2026-12-25 (M23, after the play-test; the user agreed):* "stretched", was "pulled" (AC-M23-69).
- **AC-M4-22** `[Browser]` (§4). **Free body diagram direction is clear.**
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* the same content, now under All the forces (AC-M23-72).
  - Every arrow in the free body diagram is drawn with an arrowhead at least 10 px long, at the end the force points to, over a light outline.
  - Each row in the panel states the direction in words:
    - a member "pulls *joint* toward *other end*" (tension) or "pushes *joint* away from *other end*" (compression);
    - a load "acts down";
    - a reaction "pushes" in its direction.

### Added after play-testing on 2026-11-20 (second round)
- **AC-M4-23** `[Browser]` (§4). **Labels for what the free body diagram mentions.**
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* the same content, now under All the forces (AC-M23-72).
  - While a joint's free body diagram is open, the canvas labels:
    - the selected joint;
    - each member in the diagram, near its midpoint;
    - each joint or anchor at the other end of those members.
  - Labels use the same IDs as the panel, and nothing else is labelled.
  - The labels disappear when the selection clears or the view closes.
- **AC-M4-24** `[Browser]` (§4). **Linked highlighting.**
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* the same content, now under All the forces (AC-M23-72).
  - Hovering a row of the free body diagram panel highlights that member, or that load or reaction, and its arrow on the canvas.
  - Hovering a member on the canvas highlights its row in the panel, if that member is in the diagram.
  - Moving away clears the highlight.
- **AC-M4-25** `[Logic]` (§7.1). **Roller supports.**
  - **Levels:** `anchors[].support` may be `"pin"` (the default) or `"roller"`, and any other value is rejected.
  - **The solver:** a roller holds only vertically, so its horizontal reaction is 0.
  - **The physics it shows:** a king-post truss on a pin and a roller carries real tension in its deck under self-weight, whereas on two pins the deck carries almost none.
  - **The sandbox:** its right-bank road-level anchor is a roller, and its other anchors are pins.
- **AC-M4-26** `[Browser]` (§7.1). **Rollers are visible.** Anchors are drawn as either a pin or a roller (the test hook reports the symbol drawn for each anchor), matching the level's `support` values.

### Balancing, first pass (agreed on 2026-11-20; final tuning in M11)
- **AC-M4-27** `[Logic]` (§6). **Long members buckle.** For road, wood and steel, the buckling crossover length π√(EI ÷ crushing capacity) lies between 50% and 90% of the material's maximum length.
- **AC-M4-28** `[Logic]` (§6, §7.2). **Materials progress.** On the reference 12 m Warren truss (`tests/fixtures/designs/balance-warren.json` on the `balance-12m` level: road deck, wood diagonals and top chord, 1.5 m deep, pin at A1 and roller at A2), the worst-case peak member utilisation is:

  | Version | Vehicle | Required peak |
  |---|---|---|
  | Wood | Car | 40% to 90% |
  | Wood | Truck | Over 100% |
  | Steel (same geometry, wood replaced by steel) | Truck | Under 100% |
  | Steel | Heavy truck | Over 100% |

## Implementation tests expected
- **Unit:**
  - the stiffness matrix for a single member;
  - putting the global matrix together;
  - applying the support conditions;
  - the linear solve and the check for an unstable (singular) structure;
  - buckling capacity;
  - the cable slack iteration;
  - sharing the load across deck joints;
  - the envelope sweep;
  - the colour mapping.
- **Integration:**
  - the design, the solver and the display state together;
  - the editor and solver re-running when the design changes;
  - the materials table feeding into the solver's capacities.
- **E2E:** **WF-02** (analyse while building).

## Manual sign-off
- [x] On a truss you build yourself, the tension and compression pattern matches what you'd expect. For example, in a simple truss carrying load downwards, the top chord should be in compression and the bottom chord in tension. Confirmed on the sandbox Warren truss, which shows the classic pattern now that the right bank has a roller.
- [x] The free body diagram arrows are easy to read at a normal zoom level. Confirmed after AC-M4-22 to AC-M4-24 (arrowheads, labels, highlighting). Arrow labels can still overlap a little at a busy joint; that's acceptable for now.
