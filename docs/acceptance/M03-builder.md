# M3: Model and Builder, Acceptance Criteria

**Status:** **Done**, signed off on 2026-11-18, with the mirror tool accepted for now (see the sign-off below).
**Goal:** the player can build a bridge design, with grid snap, materials, cost, undo and redo, and the mirror tool (§3, §6). There is no physics yet.
**Fixture:** `tests/fixtures/levels/m3-builder.json`. It has:
- two rock anchors 8 m apart at the same height, at (0,−2) and (8,−2), so the point (0,0) used in AC-M3-01 is a free grid point;
- a build area of 10 × 6 m (x from −1 to 9, y from −3 to 3);
- the materials Road and Wood allowed;
- a budget of $1,000;
- a centre line at x = 4 m.

**Conventions used by the tests:** these interaction details aren't fixed by the criteria themselves.
- **Placing a member:** click the start point, then click the end point. That places one member and ends the placement; it doesn't chain into the next member.
- **Tools:** there are two. **Build** is the default and places members. **Select** clicks a member or joint to select it, drags joints, and deletes with the Delete key. Right-drag, middle-drag and Space + drag still pan, as in M2.
- **Changing a material:** clicking a material while a member is selected changes that member's material.
- **Snapping:**
  - the cursor snaps to an existing joint or anchor within 12 screen pixels;
  - otherwise it snaps to the grid.
- **Joint counts** cover player-made joints only. Anchors belong to the level, and members can connect to them by their ID.
- **UI hooks for tests** (`data-testid`):
  - tools: `tool-build`, `tool-select`;
  - materials: `material-<id>`;
  - toggles and buttons: `mirror-toggle`, `grid-size`, `undo`, `redo`, `delete`;
  - the HUD: `hud-cost`, `hud-budget`, `hud-members`, `hud-over-budget`;
  - messages: `placement-tooltip`, `message`.

  The test-hook additions are described in `tests/support/hook.ts`.

## Placing members
- **AC-M3-01** `[Browser]` (§3). *Given* Wood is selected, *when* the user clicks grid point (0,0) and then (2,0), *then* the design has 1 member and 2 joints. The member is 2.00 m long, Wood, and both joints sit exactly on grid points.
  - *Revised by AC-M13-06 and AC-M13-07 (2026-11-30):* a level now starts on Road, and after two clicks the placement chains on from the last joint.
- **AC-M3-02** `[Browser]` (§3). *Given* a joint already at (2,0), *when* the user starts or ends a member within the snap distance of it, *then* the existing joint is reused, and no second joint appears within 1e-6 m of it.
- **AC-M3-03** `[Browser]` (§3, §6). *Given* Wood (maximum length 2 m), *when* the user moves the cursor to a point 2.5 m from the start point, *then*:
  - *Revised 2026-12-25 (M23, Clear and honest; the user agreed), [M23-clear-and-honest.md](M23-clear-and-honest.md):* the tooltip keeps its words. A dashed circle shows how far the piece reaches, and a press there gives the message in AC-M23-55.
  - the preview is shown as invalid;
  - a tooltip shows "Max length 2.0 m";
  - clicking adds no member.
- **AC-M3-04** `[Browser]` (§3). *When* the user tries to place a joint outside the build area, *then* it is rejected and the design doesn't change.
- **AC-M3-05** `[Browser]` (§3). *When* the user tries to add a second member between two joints that are already connected, or a member of length 0, *then* it is rejected and the design doesn't change.
- **AC-M3-06** `[Browser]` (§3). Pressing Esc while placing a member cancels the placement and leaves the design unchanged.
- **AC-M3-07** `[Browser]` (§3). Anchors can't be moved or deleted. Members can connect to them.

## Materials and cost
- **AC-M3-08** `[Logic]` (§6). `materials.ts` has entries for road, wood, steel and cable. Each one passes the material schema: tension and compression capacities (with compression 0 for cable), an Euler stiffness parameter, mass per metre, cost per metre, maximum length, a colour, and a `deck` flag that is true only for road.
- **AC-M3-09** `[Browser]` (§3). Only the materials the level allows can be selected. Any others are shown greyed out with a "Locked" tooltip.
- **AC-M3-10** `[Logic]` (§3). The cost of a design equals the sum of each member's length × the cost per metre of its material, rounded to the nearest $1. This is checked against a fixture design with a hand-calculated total.
- **AC-M3-11** `[Browser]` (§3). The HUD shows the cost, the budget and the number of members. All three update straight after every edit. When the cost is over the budget, the cost turns red and shows an "Over budget" label.
  - *Revised 2026-12-23 (M20a; the user agreed), from the build of M20a ([M20a-toolbar.md](M20a-toolbar.md)):* the label reads "Over budget by $X", and the amount left and a spending bar are added (AC-M20-21).
- **AC-M3-12** `[Browser]` (§3). Selecting a member and choosing a different material changes that member's material. The cost updates. If the member would then be longer than the new material's maximum, the change is rejected with a message.

## Editing
- **AC-M3-13** `[Browser]` (§3). Deleting a member removes it. Any non-anchor joint left with no members is removed as well.
  - *Revised 2026-12-22 (M19a Editing, approved by the user; [M19-usability.md](M19-usability.md)):* the rule stays. The controls are Delete/Backspace in Select and the Erase tool (a tap removes a member, AC-M19-01); the toolbar Delete button is gone.
- **AC-M3-14** `[Browser]` (§3). Deleting a joint removes that joint and every member connected to it.
  - *Revised 2026-12-22 (M19a Editing, approved by the user; [M19-usability.md](M19-usability.md)):* the rule stays. The controls are Delete/Backspace in Select and Erase's 0.5 s press and hold on a free joint (AC-M19-01).
- **AC-M3-15** `[Browser]` (§3). Dragging a joint moves it with grid snap, and its connected members follow. If the drop position would make any member too long, or put the joint outside the build area, the joint goes back to where it was.
- **AC-M3-16** `[Browser]` (§3). Changing the grid size cycles through 1 m, 0.5 m and 0.25 m, and new points snap to the current size.
  - *Revised 2026-12-23 (M20a; the user agreed), from the build of M20a ([M20a-toolbar.md](M20a-toolbar.md)):* the grid menu beside Fit view chooses the size (AC-M20-22). **G** still steps through the sizes.
  - *Revised 2026-12-24 (the View button, [M20a-toolbar.md](M20a-toolbar.md); the user agreed):* the grid sizes are in the **View** menu.
- **AC-M3-24** `[Browser]` (§3). The toolbar has a **Delete** button, added on 2026-11-18 after play-testing feedback. It is enabled only when a member or a non-anchor joint is selected. Clicking it deletes the selection, following the same rules as the Delete key (AC-M3-13, AC-M3-14). *Revised 2026-11-22 (M8):* the test now checks the joints and members with `toMatchObject`, because `getDesign()` also reports the design's `origin` from M8 on.
  - *Revised 2026-12-22 (M19a Editing, approved by the user; [M19-usability.md](M19-usability.md)):* the toolbar Delete button is removed; the Erase tool (`tool-erase`) replaces it, and Delete/Backspace still delete a selection (AC-M19-01, AC-M19-03). The test checks Erase instead.

## Undo, redo and mirror
- **AC-M3-17** `[Logic]` (§3). Every edit can be undone:
  - adding a member;
  - deleting a member or joint;
  - moving a joint;
  - changing a material;
  - adding a mirrored pair.

  For any sequence of N edits, N undos give back exactly the original design (deep equality), and N redos then give back exactly the final design.
- **AC-M3-18** `[Logic]` (§3). Making a new edit after an undo clears the redo history.
- **AC-M3-19** `[Browser]` (§3). Ctrl+Z undoes, and Ctrl+Y or Ctrl+Shift+Z redoes.
- **AC-M3-20** `[Browser]` (§3). *Given* the mirror tool is on, *when* the user places a member from (1,0) to (2,1), *then* a second member from (7,0) to (6,1), reflected about x = 4, is added as well.
- **AC-M3-21** `[Logic]` (§3). With the mirror tool on:
  - a member that lies exactly on the centre line, or is its own reflection, is not added twice;
  - joints on the centre line are shared by both halves;
  - a single undo removes both members of a mirrored pair.

## Data model
- **AC-M3-22** `[Logic]` (§11). Converting a design to JSON and back gives an identical design. The JSON includes `schemaVersion`.
- **AC-M3-23** `[Logic]` (§11). Loading a design JSON with an unknown `schemaVersion`, or with references to joints that don't exist, fails with an error that names the problem. It never fails partway, leaving the design half-loaded.

## Implementation tests expected
- **Unit:**
  - snapping to the grid;
  - finding the nearest joint;
  - checking that a member is valid (its length, the build area and duplicates);
  - working out cost;
  - each edit command applying and then undoing;
  - the mirror reflection;
  - turning a design into JSON and back.
- **Integration:**
  - input, then the editor commands, then the design, then the cost shown in the HUD;
  - undo and redo running across mixed edit commands;
  - the mirror tool together with undo.
- **E2E:** **WF-01** (editing session).

## Manual sign-off
- [x] Placing, dragging and deleting feel responsive and predictable. Play-testing found that deleting needed the keyboard, so a toolbar Delete button was added (AC-M3-24).
- [x] Invalid placements are obvious before you click. Accepted as part of the M3 sign-off.
- [ ] The mirror tool works the way you expect. **Not accepted:** you don't like how it works, but asked to set it aside for now. It's recorded as an open item in REQUIREMENTS §11, with details to be agreed.

**Tablet play-testing:** this found that building on an iPad is awkward. Snapping isn't visible before you tap, you can't connect to the middle of a member, and there's no touch panning. These are covered by the new milestone M12, "Touch and tablet controls", which is built after M5.
