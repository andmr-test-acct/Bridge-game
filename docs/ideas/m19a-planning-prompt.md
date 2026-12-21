# M19a planning chat prompt (Editing)

Written 2026-12-21, after the user agreed the direction in `docs/ideas/2026-12-review-direction.md`. Start a fresh chat on Opus (criteria) and paste the block below. The criteria can be written while M18b3 is built; M19a's failing tests wait until M18b3 has merged to `main` (M18b3 changes pier choice by touch, AC-M18-53, and Erase has to decide where "Sell pier" goes). Check that no other planning chat is using the branch first.

```text
You are the planning chat (branch claude/gallant-goldberg-0pilmn). Task: write the acceptance criteria for M19a, "Editing" (provisional number). Planning only: never change src/. Don't write tests yet: M19a's failing tests wait until M18b3 has merged to main.

Read first, narrowly:
- docs/PLANNING-SESSION.md: "Start here" and "Build order (current)".
- docs/ideas/2026-12-review-direction.md: the M19a outline, its five Erase points, and the traceability table.
- docs/ideas/2026-12-independent-review.md: only U4 (Erase), U6 (grid), U2 (road) and A3 (tests).
- The criteria M19a may revise: AC-M3-13, 14 and 24 (docs/acceptance/M03-builder.md); AC-M12-15, 16 and 19 (M12-touch.md); AC-M13-03 and 09 (M13-usability.md); the M18a2 rule that the snap opens at the level's grid (M18-real-bridges.md).
- Code, to check claims only: src/ui/toolbar.ts (Delete is also "Sell pier"), src/ui/builder.ts, src/ui/builder-input.ts, src/core/editor.ts, tests/support/ui-only.ts.

Scope (agreed with the user 2026-12-21):
1. Universal Erase tool beside Build and Select, as in the review's U4. One click or tap removes one editable piece. Erase stays on. Each removal is one undo. Escape or toggling returns to the previous tool. Delete and Backspace still work in Select. No drag-erasing.
2. Main levels open on Grid 0.5 m. Change only the opening snap, never a level's gridSpacing. Specialist grids stay as they are (the Stone arch opens on 0.25 m). Manual cycling stays. Test helpers must set the grid they need.
3. A "Lay road" action: one action lays Road across the gap at the longest allowed piece length, as ordinary undoable members. No level, save or calibration change. Pre-built roads are out of scope.
4. Seeded edit-sequence tests: IDs stay unique, costs stay finite, endpoints stay valid, and undo and restore are exact.
Out of scope: mirror tool rework, toolbar redesign beyond Erase, tutorial, hint wording, Force Analysis, save changes.

Put these to the user as numbered options, each with a recommendation:
a. Where "Sell pier" goes once the Delete button is gone.
b. Whether Erase on a free joint removes the joint and its members (as AC-M3-14 does), or Erase never touches joints. Either way, deleting a joint must still be possible by touch (AC-M12-19).
c. The on-screen control for deleting a selection in Select (AC-M12-19).
d. The Erase highlight colour: red already means "squeezed" in Force Analysis.
e. What Erase does with the mirror tool on.
f. Lay road: where the button sits; whether it's offered when a level's road isn't a straight bank-to-bank line (river levels with piers, world levels); what happens when some road already exists; and whether it's on every level or only the main ten.
g. Confirm the milestone number (M19a) and name.

Rules: probe before you promise (npm run probe -- <level-id>), and quote what it prints. Lay road's pieces must respect the 2.0 m length limit: the probe and the optimiser don't enforce it. Approved criteria change only with the user's agreement, marked "*Revised YYYY-MM-DD (reason)*". IDs never change. Aim for one slice of about 6 to 8 criteria, each tagged [Logic], [Browser] or [Manual]. Include laptop and iPad (1024 × 768, touch) checks, and the manual play-test. List which earlier tests need updating: wf01-editing, wf12-tablet, the M3 editing, M12 touch, M13 layout and building, and M16 pier-tap specs. Set a size target against AC-M14-27. Plain English, British spelling, "you" for the player.

Output: docs/acceptance/M19-usability.md (an M19a section, its decisions at the top), plus a pass 1 questions list for the user. Keep chat messages short. Update docs/PLANNING-SESSION.md and push after each user decision. Stop for the user's approval before any tests.
```
