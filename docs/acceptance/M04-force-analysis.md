# M4: Static Solver and Force Analysis, Acceptance Criteria

**Status:** Draft, awaiting approval
**Goal:** a correct static truss solver, and the Force Analysis view in build mode (§4), including free body diagrams for joints.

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
- **AC-M4-13** `[Browser]` (§4). Hovering over a member shows a tooltip with its force in kN to 1 decimal place, its capacity, and its utilisation as a whole-number percentage. The values match the solver's output.
- **AC-M4-14** `[Browser]` (§4). Clicking a joint opens its free body diagram panel. The panel:
  - lists one arrow for each connected member, plus any applied load and any support reaction;
  - draws each arrow on the canvas in the correct direction and to scale;
  - shows ΣFx and ΣFy, each displayed as 0.00 kN.
- **AC-M4-15** `[Browser]` (§4). The load case selector offers Self-weight, Vehicle at position (with a slider) and Worst case. Changing either the load case or the slider updates the colours and the free body diagram within 200 ms.
- **AC-M4-16** `[Browser]` (§4). An unstable design shows the message "Structure is unstable — add bracing" and highlights the joints that are free to move. No forces are shown.
- **AC-M4-17** `[Browser]` (§4). Editing the design while Force Analysis is open runs the analysis again automatically. Analysing never changes the design itself: the design is identical before and after.
- **AC-M4-18** `[Browser]` (§4). Anchor reactions are drawn as arrows. Soil anchors also show their capacity and utilisation.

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
- [ ] On a truss you build yourself, the tension and compression pattern matches what you'd expect. For example, in a simple truss carrying load downwards, the top chord should be in compression and the bottom chord in tension.
- [ ] The free body diagram arrows are easy to read at a normal zoom level.
