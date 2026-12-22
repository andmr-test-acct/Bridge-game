# M19: Usability after the independent review, Acceptance Criteria

**Status:** **M19a (Editing) approved 2026-12-22 (the user)**, AC-M19-01 to 09, with nine criteria, the size target and the seeded-test sizes as written. The earlier criteria it revises are marked in their files. Nine criteria, AC-M19-01 to 09. The questions and answers are in [M19a-questions.md](M19a-questions.md); a *(Qn)* tag marks where a criterion follows an answer. M19b (First steps) is not yet written. Milestone numbers are provisional.

**Direction:** [../ideas/2026-12-review-direction.md](../ideas/2026-12-review-direction.md) (agreed 2026-12-21). **Review items:** U4 (Erase), U6 (opening grid), U2 (Lay road, the cheaper alternative to pre-built roads), A3 (seeded edit tests), in [../ideas/2026-12-independent-review.md](../ideas/2026-12-independent-review.md).

**Tests:** AC-M19-01 to 08 written and reviewed 2026-12-22, in `tests/acceptance/m19/`; replacement copies of earlier tests in `tests/m19-updates/` (its README has the swap commands). Build slices: **1** = AC-M19-04, 05; **2** = 01, 02, 03, 06, 08; **3** = 07.

---

## M19a: Editing

### Decisions

Agreed with the user 2026-12-21 (the scope):

1. **Erase** is a third tool beside Build and Select. One click or tap removes one editable piece. Erase stays on. Each removal is one undo. Escape, or pressing Erase again, returns to the tool you had before. Delete and Backspace still work in Select. No drag-erasing.
2. **Main levels open on Grid 0.5 m.** Only the opening snap changes, never a level's `gridSpacing`. Specialist grids stay (the Stone arch opens on 0.25 m). Cycling with `grid-size` stays. Test helpers set the grid they need.
3. **Lay road**: one action lays Road across the gap in pieces no longer than Road's 2.0 m limit, as ordinary undoable members. No level, save or calibration change. Pre-built roads are out of scope.
4. **Seeded edit-sequence tests**: IDs stay unique, costs stay finite, endpoints stay valid, and undo and restore are exact.
5. **Out of scope:** mirror tool rework, any toolbar redesign beyond Erase (and the Lay road button), the tutorial, hint wording, Force Analysis, save changes.

Settled by the user's answers, 2026-12-22 (the choices are in the questions file):

6. *(Q1, answered 2026-12-22: (b))* **Erase sells a bought pier**, with every member attached to it, as one undo step, with the AC-M13-09 message (you'd redo the pieces near the pier anyway). The other ways stay: select it and press Delete or Backspace, or tap it again with the Build tool. *The user accepted the risk of a stray tap on an iPad: undo and zoom are easy there.*
7. *(Q2, answered 2026-12-22: (c), with a long press by mouse too)* **A tap or click never removes a joint; a long press does.** In Erase, joints aren't tap targets, so a tap goes to the nearest member within its radius, even right at its end (a 0.5 m piece is about 26 px long on the iPad at First crossing's opening zoom, inside the 28 px joint radius at both ends). **Pressing and holding a free joint for 0.5 s**, by mouse or by touch, removes it and every member on it, as one undo step (AC-M3-14's rule). Anchors and pier tops are never removed. Select with the Delete key still deletes a joint too.
8. *(Q3, answered 2026-12-22: (d))* **Erase is the on-screen way to delete.** No button is added beside a selection, and the toolbar's Delete button goes. Delete and Backspace still delete the selection in Select on a keyboard; AC-M12-19's on-screen control for them is the Erase tool. The "Sell pier ($1,500)" label goes too: you see the price on the dashed outline before you buy, and in the message after you sell. By touch, Select is for selecting, dragging joints and changing a member's material.
9. *(Q4, answered 2026-12-22: (a), after seeing mock-ups: `docs/design/mockups/m19a-erase-highlight.png`)* **Erase's highlight is not a colour:** the targeted piece is drawn faded, with a dashed outline in the toolbar's dark ink colour. Red stays for "squeezed" and blue for "pulled".
10. *(Q5, answered 2026-12-22: (a))* **Erase ignores the mirror tool:** it removes only the piece you click, as Delete does today. The mirror tool stays a placing aid.
11. *(Q6, answered 2026-12-22: (a) for all four parts)* **Lay road:**
    - the button `lay-road` sits in the old Delete slot, beside Erase, so no other toolbar control moves;
    - it's offered on the ten main levels and the sandbox; on the world levels it's there but disabled, because their roads are part of the arch puzzle (the Stone arch's reference road uses 1.5 m pieces, the Stone viaduct's 1.25 m and 1.5 m);
    - it's disabled once any Road piece is on the bridge (Undo or Clear takes you back);
    - the whole road is one undo step.
12. *(Q7, answered 2026-12-22: (a))* **Milestone:** M19a, "Editing". Criterion IDs AC-M19-01 onwards; M19b continues the numbering.
13. *(Q8, answered 2026-12-22: (a))* **Which levels open on 0.5 m:** every level whose `gridSpacing` is 1 opens on 0.5 m (the ten main levels, the sandbox, and the later 1 m world levels: Railway truss, Cable-stayed, Cantilever). A level with a finer `gridSpacing` opens on it (Stone arch and Stone viaduct 0.25 m; Covered wooden truss 0.5 m).
14. *(Q9, answered 2026-12-22: (a))* **Keyboard shortcut for Erase:** E (free today: `src/ui/builder-input.ts` uses B, V, M, G, F, T, P, S, Delete, Backspace, Esc and Ctrl/⌘+Z/Y). Lay road gets no shortcut.

### What we checked (2026-12-21)

- **The Delete button is also Sell pier.** `src/ui/toolbar.ts:219` sets its label to "Sell pier ($1,500)" while a pier is selected, and AC-M13-09's level note teaches "select it with the Select tool and press Delete, or tap it again with the Build tool".
- **Deleting today.** `Editor.deleteMember` and `deleteJoint` (`src/core/editor.ts:233` and `240`) are one undo step each and remove orphaned joints. Neither mirrors. `Builder.deleteSelection` sells a selected pier (`src/ui/builder.ts:191`).
- **The opening snap.** `Builder` starts at the level's `gridSpacing` when it's 1, 0.5 or 0.25, otherwise 1 m (`src/ui/builder.ts:106`; M18a2's rule). Every main level and the sandbox has `gridSpacing` 1; the Stone arch and Stone viaduct 0.25. `tests/support/ui-only.ts:70` clicks `grid-size` once, assuming it goes from 1 m to 0.5 m.
- **Every road is a straight bank-to-bank line at y = 0.** Gaps: First crossing and Soft ground 8 m, Wider gap 12, Stronger stuff 14, River crossing, Marsh and Cable stays 16, Heavy river 20, The canyon 24, Last crossing 28; Stone arch 12, Stone viaduct 24. All the main gaps are even, so 2.0 m pieces fit exactly.
- **Every main reference lays its road in 2 m pieces at even x** (read from each level's reference), and every pier slot's top is at an even x on the road (River crossing 4, 8, 12; Heavy river 6, 8, 10, 12, 14; Stone viaduct 8, 16). So Lay road's joints land on the pier tops, and the road matches every main reference's road exactly. The world references don't: the Stone arch uses 1.5 m pieces, the Stone viaduct 1.25 m and 1.5 m.
- **Probe of a road-only bridge** (what Lay road builds; `npm run probe -- first-crossing --design road-first-crossing.json`, 2026-12-21):
  ```
  Cost $800 of budget $2,750 (29%)
  Static worst case: NOT stable (mechanism); free joints J1, J2, J3
  Simulation (vehicles as the level): lose (vehicle_fell) after 0.55 s; max deflection 1.33 m
  Diagnosis: mechanism: "Part of the bridge can fold"
  ```
  River crossing, no piers: "Cost $1,600 of budget $8,800 (18%)", "NOT stable (mechanism); free joints J1, J2, J3, J4, J5, J6, J7", the truck falls after 0.55 s. So Lay road on its own never wins, and it costs what laying the same pieces by hand costs. *Checked again 2026-12-22 on merged `main`:* the probe now warns about pieces that are too long (PR #63). The same road with its first two pieces joined into one prints "Warning: A player can't build this design. These members are too long: M2 (road): 4.000 m (limit 2.000 m)". AC-M19-05 still checks the length itself, without relying on the probe.
- **The toolbar at 1024 × 768** (the `main` single file, 333,660 bytes, measured 2026-12-21): row 1 is Levels, Build, Select, **Delete (150 px wide, x 286 to 436)**, Cancel, Road, Wood, Steel, Cable, Mirror; row 2 is Grid, Undo, Redo, Clear, Fit view, Force Analysis, Hint, Speed, Test. Erase (about 55 px) and Lay road (about 80 px) fit in Delete's 150 px.

### Criteria

- **AC-M19-01** `[Browser]` (U4; decisions 1, 7, 9). **Erase removes one piece per click or tap.**
  - **The tool.** The toolbar has **Erase** (`tool-erase`) after Select, with an eraser icon and the title "Erase tool (E): click a piece to remove it". While Erase is on, `tool-erase` has `aria-pressed="true"` and Build and Select have `"false"`. *(Q9 for the key.)*
  - **What it removes.** With Erase on, a click or tap on a member (Road included) removes that member and nothing else, as `deleteMember` does: a joint left with no members goes too (AC-M3-13). Erase stays on afterwards, so a second click removes a second member.
  - **Selling a pier.** A click or tap on a bought pier, away from any member (the Select tool's pier area, `pierSelectAt`), sells it with every member attached to it, as one undo step, and shows the AC-M13-09 message ("The pier was sold, with 4 members attached to it. Undo brings them back."). A member under the pointer wins over the pier. With a mouse, hovering a bought pier draws it and its attached members faded, so you see what goes. Erase stays on. *(Q1.)*
  - **What it leaves alone.** A click or tap (a press shorter than 0.5 s) on an anchor, an unbought pier slot, the terrain or empty space removes nothing, adds no undo step and leaves Erase on. A short press on a joint isn't aimed at the joint: it goes to the nearest member within the member radius (AC-M12-03: 20 px touch, 8 px mouse), or does nothing if there's none. *(Q2.)*
  - **Removing a joint: press and hold** *(Q2)*. Pressing a free joint (the joint radius, AC-M12-03) and holding still for **0.5 s**, by mouse or by touch, removes the joint and every member on it, as one undo step, and leaves Erase on. While you hold, a ring fills around the joint and the joint and its members are drawn faded. Releasing before 0.5 s does what a short press does (above). Moving further than the drag threshold (3 px mouse, 8 px touch) cancels the hold and pans. A second finger cancels it (AC-M12-12). Holding on an anchor or a pier's top does nothing; holding on a member or a bought pier does what a tap does. Browser tests drive the hold with the fake clock (`tests/support/clock.ts`).
  - **Targeting** uses the Select tool's member and pier hit rules and radii (AC-M12-03), with joints left out: with a mouse, the member under the pointer is drawn faded, with a dashed dark outline, and the cursor is an eraser. *(Q4.)*
  - **No drag-erasing.** Pressing on a member and dragging across others removes at most the member the press began on, and only if the press ends as a click or tap (AC-M12-12: gestures never edit). A drag on empty space pans, as in the other tools. A two-finger pan or pinch removes nothing.
  - **Mirror.** With the mirror tool on, Erase removes only the member you clicked. *(Q5.)*
  - **Touch:** on the iPad project (1024 × 768, touch), a tap on a road member removes it, a second tap on a wood member removes that, and a two-finger pan between them removes nothing. On River crossing with P1 bought and members on its top, a tap on P1's column sells it and its members; one undo brings them all back.

- **AC-M19-02** `[Logic]` + `[Browser]` (U4; decision 1). **Erase fits around the other tools.**
  - **Turning it on** from Build cancels any unfinished placement (Cancel hides, as Esc does today). Turning it on from Select keeps the selection drawn; Erase never deletes the selection by itself. Turning it on removes nothing and adds no undo step.
  - **Undo.** Each removal is exactly one undo step: after three removals, three undos bring back the design exactly (`getDesign()` deep-equal, joint and member IDs included), and three redos remove them again.
  - **Leaving.** Esc, E or pressing `tool-erase` again returns to the tool you had before Erase (Build or Select). Pressing Build or Select goes to that tool. Pressing a material button goes to Build with that material. Starting a test leaves Erase; after "Back to build" you're in the tool you had before Erase.
  - **A new visit** (opening a level, AC-M13-06) starts in Build, never Erase.
  - **Logic:** `Builder` has `tool === 'erase'` and remembers the previous tool; `Builder.eraseAt(world, pxToWorld)` returns what it removed (or null) and calls `deleteMember` or `sellPier` once; `Builder.eraseJointAt(world, pxToWorld)` (the long press) calls `deleteJoint` once and returns null on an anchor or pier top. The 0.5 s hold is a named constant.

- **AC-M19-03** `[Browser]` (U4; AC-M12-19; decisions 6, 7, 8). **Deleting still works by keyboard, and Erase covers it by touch.**
  - **Delete and Backspace** in Select delete the selection as today (AC-M3-13, AC-M3-14), and sell a selected pier (AC-M9-24), with the same messages.
  - **The toolbar's Delete button is gone:** `delete` isn't on the page, and nothing is drawn beside a selection. *(Q3.)*
  - **Every deletion has an on-screen way, through Erase** (AC-M12-19): a member by a tap, a bought pier by a tap (with its members), a free joint by a 0.5 s press and hold (with its members).
  - **Touch:** on the iPad project, with nothing but touch: erase a member; press and hold a free joint until it goes with its members (AC-M3-14); on River crossing, tap a bought pier with Erase and see "The pier was sold, with N members attached to it. Undo brings them back."; then select a joint with Select and drag it, which still works (AC-M12-16).
  - **Text:** the level note for one pier slot reads exactly "To buy the pier ({price}), tap or click its dashed outline. To sell it, tap it with the Erase tool, or tap it again with the Build tool. A joint you've already built at its top attaches to it when you buy it." River crossing's hint 1 ends "…tap its dashed outline to buy it, and tap it with the Erase tool to sell it." Heavy river's hints are checked for the same wording. On levels with a riverbed (AC-M16-08's note), "To sell it, tap it with the Erase tool, or tap it again in the water." replaces the Select-and-Delete sentence. *(Revises AC-M13-09 and the AC-M16 note for several slots; wording follows Q1 (b).)*

- **AC-M19-04** `[Logic]` + `[Browser]` (U6; decisions 2, 13). **Levels open on Grid 0.5 m, except finer specialist grids.**
  - **Rule:** a new `Builder` opens at 0.5 m when its level's `gridSpacing` is 1, and at the level's `gridSpacing` when that's 0.5 or 0.25. Any other spacing opens on 0.5 m. *(Q8.)*
  - **Logic:** `new Builder(new Editor(level)).gridSize` is 0.5 for each of the ten main levels and the sandbox, and 0.25 for the Stone arch and the Stone viaduct. No level file's `gridSpacing` changes (a test compares every level's `gridSpacing` with today's).
  - **Browser:** opening First crossing shows "Grid 0.5 m" on `grid-size`; pressing it gives 0.25 m, then 1 m, then 0.5 m. A new visit to the level (AC-M13-06) opens on 0.5 m again, whatever you chose before.
  - **Snap by touch:** on the iPad project at First crossing's opening zoom, a tap at the screen point of (2.5, 1.5) starts a member at (2.5, 1.5), not at a 1 m point.
  - **Test helpers:** `tests/support/ui-only.ts` sets the grid it needs by reading `grid-size` and pressing it until it reads the size wanted, never by counting presses.

- **AC-M19-05** `[Logic]` (U2; decisions 3, 11). **Lay road lays the shortest-count road of ordinary pieces.**
  - **Pieces:** `Editor.layRoad()` adds n Road members along the level's road, from its start to its end, where n is the smallest count whose pieces are at most Road's `maxLength` (2.0 m); all n are the same length. On every main level and the sandbox that's 2.0 m: for example 4 pieces on First crossing, 14 on Last crossing. No piece is longer than 2.0 m (checked by the test itself, without relying on the probe's warning).
  - **Joints:** the ends join the road-level anchors (A1 and A2). A joint point that's already a joint, an anchor or a bought pier's top is reused; otherwise a new free joint is made. On River crossing with P1 bought, the road joins P1's anchor at (8, 0); with no pier bought, the joint at (8, 0) is a free joint that attaches when you buy P1 (AC-M13-08).
  - **All or nothing, one undo:** the road is one undo step; one undo removes every piece, one redo puts them back. If any piece fails the editor's checks (for example a member in the way), nothing is added, no undo step is added, and the result says why.
  - **When it isn't offered** *(Q6)*: `canLayRoad` is false on a level without `road` in its materials, on a world-pack level, and when the design already has any Road member. `layRoad()` then changes nothing.
  - **Cost:** the HUD's cost goes up by exactly the pieces' cost (First crossing: $800, River crossing: $1,600, matching the probe above). Mirror on or off makes no difference.
  - **Saves and data:** no level, save format, reference, calibration or known design changes; a laid road saves and reloads like hand-placed pieces.

- **AC-M19-06** `[Browser]` (U2; decision 11). **The Lay road button.**
  - **Place:** `lay-road`, reading "Lay road", with the title "Lay Road across the gap in 2 m pieces (one undo)", sits beside Erase in the space Delete used. *(Q6.)*
  - **Laptop:** on First crossing, pressing `lay-road` adds the 4 pieces, the HUD reads $800, the button becomes disabled with the title "There's already road on the bridge. Undo or Clear to lay it again.", and Undo removes all 4 and enables it again.
  - **Touch:** on the iPad project, tapping `lay-road` on River crossing adds 8 pieces.
  - **Disabled:** on the Stone arch (title "The road is part of this puzzle: lay it piece by piece."), in Test mode, in the replay and in the compare view.
  - **After Clear:** "Clear the structure" (keeps the road) leaves it disabled; "Clear everything" enables it again (AC-M13-10).

- **AC-M19-07** `[Logic]` (A3; decision 4). **Random edit sequences keep the design sound.**
  - A seeded generator (fixed seeds, at least 20 sequences of 60 edits each, on First crossing, River crossing with piers, and Last crossing) applies a mix of: place a member (with and without the mirror tool), move a joint, erase a member, delete a joint, change a member's material, buy and sell a pier, lay road, clear (both kinds), undo and redo. Rejected edits are allowed and must change nothing.
  - **After every edit:** joint and member IDs are unique; every member's two ends name a joint or an anchor that exists, and aren't the same; no free joint is left with no members; every member is at most its material's `maxLength` and longer than zero; the cost is finite and equals the sum of the members' costs plus the bought piers.
  - **Undo is exact:** undoing every successful edit returns the starting design (deep-equal); redoing them all returns the final design.
  - **Restore is exact:** the final design, saved as JSON and loaded into a new editor for the same level, is deep-equal and gives the same cost.
  - A failing seed prints the seed and the edit list, so the build chat can replay it. Runtime under 10 s.

- **AC-M19-08** `[Browser]` + `[Logic]` (AC-M13-03; AC-M14-27). **The toolbar still fits, and the file stays small.**
  - **AC-M13-03 still holds**, with Erase and Lay road in place of Delete: every toolbar control keeps its box (within 0.5 px) in every state AC-M13-03 lists, plus "Erase on". The "Delete's label" case is dropped (there's no Delete button).
  - **Laptop (1280 × 720) and iPad (1024 × 768, touch):** the toolbar keeps two rows; Erase and Lay road are fully on screen, don't overlap any control, and meet the 44 × 44 px touch rule (AC-M12-13). No other control moves from where it is on `main` today.
  - **Size:** the single file stays within AC-M14-27's limit (370,143 bytes). *Target after M19a:* at most **348,663 bytes** (`main`'s measured 345,663 + 3,000). *Revised 2026-12-22 (the user agreed: it was 348,165, from a wrong figure of 345,165 for M18b3. M18b3 really measured 345,625, and `main` is 345,663 with PR #63's replay fix)* (estimate: Erase and its icon, cursor and highlight about 1.2 KB; the long press and its ring about 0.4 KB; Lay road about 0.8 KB; the grid rule a few bytes). `size.spec.ts` gets the new number.

- **AC-M19-09** `[Manual]` (U4, U6, U2; P1 prepares for it). **Play-test: editing feels quick.** Signed off by the user, on a laptop and on an iPad (a real one if possible):
  - On First crossing, you can lay the road, build a truss, make a mistake and fix it with Erase without changing tools twice, and win.
  - Erase is easy to find and to leave; you never erase something you didn't mean to by panning or zooming. The long press on a joint is easy to discover and to do, by mouse and by finger, and short pieces are easy to erase by tap without zooming.
  - Selling a pier on River crossing with Erase is easy to find, by mouse and by touch, and a stray tap that sells it is easy to undo.
  - 0.5 m feels right for the first levels, and the grid isn't cluttered (if it is, note it for M19b: stronger 1 m lines).
  - Lay road's road is the one you'd have built by hand.

### Earlier criteria this revises (marked in their files 2026-12-22)

| Criterion | Change |
|---|---|
| AC-M3-13, AC-M3-14 | The rules stay. The controls: Delete/Backspace in Select, and Erase's tap for members and its 0.5 s press and hold for a joint |
| AC-M3-24 | The toolbar Delete button is replaced by the Erase tool (decision 8) |
| AC-M12-15 | No change to the rule; Erase's hover highlight has a touch equivalent only as the removal itself (a tap erases). Noted, not revised |
| AC-M12-16 | Select by touch keeps selecting and dragging joints; "deleting with the toolbar button" moves to the Erase tool (AC-M19-01) |
| AC-M12-19 | The building list gains E (Erase); Delete's on-screen control is the Erase tool |
| AC-M13-03 | Erase and Lay road replace Delete; "Delete's label" case dropped; "Erase on" added as a state |
| AC-M13-09 | The note and River crossing's hint 1 teach selling with the Erase tool; the "Sell pier ($1,500)" label case is dropped |
| AC-M9-24 | Delete/Backspace still sell; the "Sell pier ($1,500)" label goes |
| AC-M16-08 (the note for levels with a riverbed) | "To sell it, tap it with the Erase tool, or tap it again in the water." |
| M18a2 convention "The snap opens at the level's grid" (M18-real-bridges.md) | 1 m levels open on 0.5 m (AC-M19-04) |

### Earlier tests likely to need updating

- **`tests/e2e/wf01-editing.spec.ts`**: deleting through the toolbar button; add Erase.
- **`tests/e2e/wf12-tablet.spec.ts`**: deleting by touch moves to Erase (tap, and press and hold for a joint); the opening grid.
- **`tests/e2e/wf02-analyse.spec.ts`** and **`tests/m13-updates/e2e/wf02-analyse.spec.ts`**: use the `delete` button.
- **M3:** `tests/acceptance/m03/editing.spec.ts` (AC-M3-24's button; grid-size), `placing.spec.ts` (grid-size; clicks that assume the 1 m snap).
- **M9:** `tests/acceptance/m09/pier-select.spec.ts`, `why.spec.ts` (and their `m13-updates` copies): Sell through `delete`.
- **M12:** `touch-ui.spec.ts` (AC-M12-16, 19), `layout.spec.ts` (the `delete` box, grid-size).
- **M13:** `layout.spec.ts` (and `tests/m14-updates/acceptance/m13/layout.spec.ts`): AC-M13-03's boxes and Delete's label; `building.spec.ts`: the level note text and "Sell pier ($1,500)".
- **M14:** `scenery.spec.ts`, `scenery-cache.spec.ts`: they press `grid-size`.
- **M16:** `pier-taps.spec.ts`: selling through `delete`.
- **M18:** `stone-arch-grid.test.ts` (sandbox and First crossing now 0.5, not 1), `stone-arch-touch.spec.ts`, `stone-viaduct-touch.spec.ts`, `b3-viaduct-piers-touch.spec.ts` (and the `m18-updates` copies): `delete` and grid-size; `size.spec.ts`: the new target.
- **`tests/support/ui-only.ts`**: `placeDesignByClicking` presses `grid-size` once to reach 0.5 m; with 0.5 m as the opening size that press would give 0.25 m. Set the grid by reading the label (AC-M19-04).
- **`tests/acceptance/m16/several-piers.test.ts`**: the river note's "select it with the Select tool and press Delete" sentence (AC-M16-08).
- *Checked 2026-12-22 on merged `main` (with M18b3's specs):* a search of `tests/` for the `delete` test ID, `grid-size` and "Sell pier" finds 25 files, all listed above; `several-piers.test.ts` is the only one that wasn't listed before.

### What the build chat re-runs
Unit tests; `--ids AC-M19-01..09`'s automated criteria; `--only M3,M9,M12,M13,M14,M16,M18` (the builder, the toolbar, the snap and the pier controls are shared); WF-01, WF-02, WF-09, WF-12. No physics or calibration change, so no calibration runs.

*CI time budget (estimate):* about 1.5 minutes of new tests: AC-M19-07 under 10 s; the other logic tests about 2 s; about 10 browser tests at about 6 s each.
