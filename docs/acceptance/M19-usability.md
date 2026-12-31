# M19: Usability after the independent review, Acceptance Criteria

*Revised 2026-12-24 (the user agreed):* **once a slice has merged, its size test checks only the overall limit** (AC-M14-27, now **531,000 bytes**; *revised 2026-12-25*, was 470,000). So the limits written in AC-M19-08, 15, 21, 28 and 29 no longer apply; the slices met them when built.

**Status:** **Done 2026-12-23** (the user). M19b2 (AC-M19-17 to 23) merged in PR #85. Play-test feedback from other players is kept outside M19. **M19a (Editing) approved 2026-12-22 (the user)**, AC-M19-01 to 09, with nine criteria, the size target and the seeded-test sizes as written. The earlier criteria it revises are marked in their files. Nine criteria, AC-M19-01 to 09. The questions and answers are in [M19a-questions.md](M19a-questions.md); a *(Qn)* tag marks where a criterion follows an answer. **M19a built (AC-M19-01 to 08) and signed off by the user 2026-12-22 (AC-M19-09).** M19b (First steps) is approved (see its section). Milestone numbers are provisional.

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
13. *(Q8, answered 2026-12-22: (a))* **Which levels open on 0.5 m:** every level whose `gridSpacing` is 1 opens on 0.5 m (the ten main levels, the sandbox, and the later 1 m world levels: Railway truss, Cable-stayed, Cantilever). A level with a finer `gridSpacing` opens on it (Stone arch and Stone viaduct 0.25 m; Covered truss 0.5 m).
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
  - **What it leaves alone.** A click or tap (a press shorter than 0.5 s) on an anchor, an unbought pier slot, the terrain or empty space removes nothing, adds no undo step and leaves Erase on. A short press on a joint isn't aimed at the joint: it goes to the nearest member within the member radius (AC-M12-03: 20 px touch, 8 px mouse), or does nothing if there's none. *(Q2.)* *Revised 2026-12-22 (the user agreed, from the test review): an anchor is the exception. A short press on an anchor (within the joint radius) removes nothing, even with members on it; the two sentences above disagreed.* *Revised 2026-12-22 (the user agreed, from the slice 2 build): "on an anchor" means the anchor is the nearest joint within the joint radius. A press nearer a free joint goes to the member, so a short piece attached to an anchor can still be tapped without zooming in.*
  - **Removing a joint: press and hold** *(Q2)*. Pressing a free joint (the joint radius, AC-M12-03) and holding still for **0.5 s**, by mouse or by touch, removes the joint and every member on it, as one undo step, and leaves Erase on. While you hold, a ring fills around the joint and the joint and its members are drawn faded. Releasing before 0.5 s does what a short press does (above). Moving further than the drag threshold (3 px mouse, 8 px touch) cancels the hold, and doesn't pan (*revised 2026-12-22, see "No drag-erasing"*). A second finger cancels it (AC-M12-12). Holding on an anchor or a pier's top does nothing; holding on a member or a bought pier does what a tap does. Browser tests drive the hold with the fake clock (`tests/support/clock.ts`).
  - **Targeting** uses the Select tool's member and pier hit rules and radii (AC-M12-03), with joints left out: with a mouse, the member under the pointer is drawn faded, with a dashed dark outline, and the cursor is an eraser. *(Q4.)*
  - **No drag-erasing.** Pressing on a member and dragging across others removes at most the member the press began on, and only if the press ends as a click or tap (AC-M12-12: gestures never edit). A drag on empty space with the left button or one finger does nothing, as in the other tools. *Revised 2026-12-22 (the user agreed, from the test review): it said such a drag pans, but it pans in neither Build nor Select. The other ways to pan still work: Space, the middle or right button, two fingers.* A two-finger pan or pinch removes nothing.
  - **Mirror.** With the mirror tool on, Erase removes only the member you clicked. *(Q5.)*
  - **Touch:** on the iPad project (1024 × 768, touch), a tap on a road member removes it, a second tap on a wood member removes that, and a two-finger pan between them removes nothing. On River crossing with P1 bought and members on its top, a tap on P1's column sells it and its members; one undo brings them all back.
  - *Revised 2026-12-22 (M19b First steps, approved by the user; [M19-usability.md](M19-usability.md)):* from M19b1, Erase is disabled while Force Analysis is open (AC-M19-13). M19a's own tests don't check Erase with Force Analysis open.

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
  - **Text:** the level note for one pier slot reads exactly "To buy the pier ({price}), tap or click its dashed outline. To sell it, tap it with the Erase tool, or tap it again with the Build tool. A joint you've already built at its top attaches to it when you buy it." *Revised 2026-12-22 (the user agreed, M19b Q10): the sentence about River crossing's hint 1 is dropped. M16 had already replaced that hint, and neither river's hints mention buying or selling; the level note teaches it.* On levels with a riverbed (AC-M16-08's note), "To sell it, tap it with the Erase tool, or tap it again in the water." replaces the Select-and-Delete sentence. *(Revises AC-M13-09 and the AC-M16 note for several slots; wording follows Q1 (b).)*
  - *Revised 2026-12-24 (M23; the user agreed): on a level with a riverbed or several slots the sentence is "To sell one, click it with Erase." ("tap" by touch).*

- **AC-M19-04** `[Logic]` + `[Browser]` (U6; decisions 2, 13). **Levels open on Grid 0.5 m, except finer specialist grids.**
  - **Rule:** a new `Builder` opens at 0.5 m when its level's `gridSpacing` is 1, and at the level's `gridSpacing` when that's 0.5 or 0.25. Any other spacing opens on 0.5 m. *(Q8.)*
  - **Logic:** `new Builder(new Editor(level)).gridSize` is 0.5 for each of the ten main levels and the sandbox, and 0.25 for the Stone arch and the Stone viaduct. No level file's `gridSpacing` changes (a test compares every level's `gridSpacing` with today's).
  - **Browser:** opening First crossing shows "Grid 0.5 m" on `grid-size`; pressing it gives 0.25 m, then 1 m, then 0.5 m. A new visit to the level (AC-M13-06) opens on 0.5 m again, whatever you chose before.
  - *Revised 2026-12-24 (the View button, [M20a-toolbar.md](M20a-toolbar.md); the user agreed):* the text of `grid-size` is "View grid 0.5 m", with the size hidden from sight, and you choose a size from its menu.
  - **Snap by touch:** on the iPad project at First crossing's opening zoom, a tap at the screen point of (2.5, 1.5) starts a member at (2.5, 1.5), not at a 1 m point.
  - **Test helpers:** `tests/support/ui-only.ts` sets the grid it needs by reading `grid-size` and pressing it until it reads the size wanted, never by counting presses.
  - *Revised 2026-12-23 (M20a; the user agreed), from the build of M20a ([M20a-toolbar.md](M20a-toolbar.md)):* `grid-size` keeps its words, for screen readers, but pressing it opens the grid menu, where you choose the size (AC-M20-22). **G** still steps through the sizes.

- **AC-M19-05** `[Logic]` (U2; decisions 3, 11). **Lay road lays the shortest-count road of ordinary pieces.**
  - *Revised 2026-12-29 (M27; the user agreed):* Lay road is offered on the real-bridge levels too (AC-M27-01).
  - **Pieces:** `Editor.layRoad()` adds n Road members along the level's road, from its start to its end, where n is the smallest count whose pieces are at most Road's `maxLength` (2.0 m); all n are the same length. On every main level and the sandbox that's 2.0 m: for example 4 pieces on First crossing, 14 on Last crossing. No piece is longer than 2.0 m (checked by the test itself, without relying on the probe's warning).
  - **Joints:** the ends join the road-level anchors (A1 and A2). A joint point that's already a joint, an anchor or a bought pier's top is reused; otherwise a new free joint is made. On River crossing with P1 bought, the road joins P1's anchor at (8, 0); with no pier bought, the joint at (8, 0) is a free joint that attaches when you buy P1 (AC-M13-08).
  - **All or nothing, one undo:** the road is one undo step; one undo removes every piece, one redo puts them back. If any piece fails the editor's checks (for example a member in the way), nothing is added, no undo step is added, and the result says why.
  - **When it isn't offered** *(Q6)*: `canLayRoad` is false on a level without `road` in its materials, on a world-pack level, and when the design already has any Road member. `layRoad()` then changes nothing.
  - **Cost:** the HUD's cost goes up by exactly the pieces' cost (First crossing: $800, River crossing: $1,600, matching the probe above). Mirror on or off makes no difference.
  - **Saves and data:** no level, save format, reference, calibration or known design changes; a laid road saves and reloads like hand-placed pieces.

- **AC-M19-06** `[Browser]` (U2; decision 11). **The Lay road button.**
  - *Revised 2026-12-29 (M27; the user agreed):* the button works on the real-bridge levels too, so the "part of this puzzle" title is gone (AC-M27-02).
  - **Place:** `lay-road`, reading "Lay road", with the title "Lay Road across the gap in 2 m pieces (one undo)", sits beside Erase in the space Delete used. *(Q6.)*
  - **Laptop:** on First crossing, pressing `lay-road` adds the 4 pieces, the HUD reads $800, the button becomes disabled with the title "There's already road on the bridge. Undo or Clear to lay it again.", and Undo removes all 4 and enables it again.
  - **Touch:** on the iPad project, tapping `lay-road` on River crossing adds 8 pieces.
  - **Disabled:** on the Stone arch (title "The road is part of this puzzle: lay it piece by piece."), in Test mode, in the replay and in the compare view.
  - **After Clear:** "Clear the structure" (keeps the road) leaves it disabled; "Clear everything" enables it again (AC-M13-10).
  - *Revised 2026-12-23 (M20a; the user agreed), from the build of M20a ([M20a-toolbar.md](M20a-toolbar.md)):* Lay road comes after the materials, before Mirror (AC-M20-17).

- **AC-M19-07** `[Logic]` (A3; decision 4). **Random edit sequences keep the design sound.**
  - A seeded generator (fixed seeds, at least 20 sequences of 60 edits each, on First crossing, River crossing with piers, and Last crossing) applies a mix of: place a member (with and without the mirror tool), move a joint, erase a member, delete a joint, change a member's material, buy and sell a pier, lay road, clear (both kinds), undo and redo. Rejected edits are allowed and must change nothing.
  - **After every edit:** joint and member IDs are unique; every member's two ends name a joint or an anchor that exists, and aren't the same; no free joint is left with no members; every member is at most its material's `maxLength` and longer than zero; the cost is finite and equals the sum of the members' costs plus the bought piers.
  - **Undo is exact:** undoing every successful edit returns the starting design (deep-equal); redoing them all returns the final design.
  - **Restore is exact:** the final design, saved as JSON and loaded into a new editor for the same level, is deep-equal and gives the same cost.
  - A failing seed prints the seed and the edit list, so the build chat can replay it. Runtime under 10 s.

- **AC-M19-08** `[Browser]` + `[Logic]` (AC-M13-03; AC-M14-27). **The toolbar still fits, and the file stays small.**
  - **AC-M13-03 still holds**, with Erase and Lay road in place of Delete: every toolbar control keeps its box (within 0.5 px) in every state AC-M13-03 lists, plus "Erase on". The "Delete's label" case is dropped (there's no Delete button).
  - **Laptop (1280 × 720) and iPad (1024 × 768, touch):** the toolbar keeps two rows; Erase and Lay road are fully on screen, don't overlap any control, and on the iPad meet the 44 × 44 px touch rule (AC-M12-13). *Revised 2026-12-22 (the user agreed, from the test review): the rule is for the iPad only; on the laptop they're as high as the other buttons, 23.6 px today.* No other control moves from where it is on `main` today.
  - **Size:** the single file stays within AC-M14-27's limit (410,000 bytes; 370,143 until 2026-12-23). *Target after M19a:* at most **348,663 bytes** (345,663 + 3,000). *Revised 2026-12-22 (the user agreed, M19b Q10): was 348,165, from an old figure in a test comment; `main` with PR #63 measures 345,663 (`npx vite build --mode single`).* (estimate: Erase and its icon, cursor and highlight about 1.2 KB; the long press and its ring about 0.4 KB; Lay road about 0.8 KB; the grid rule a few bytes). `size.spec.ts` gets the new number. *Revised 2026-12-23 (the user agreed: the train and the Railway truss grow the file): from the replay fix this size target is 362,500 bytes (AC-M19-28), and from M18b2 370,000 (AC-M18-57); the overall limit is 410,000 (AC-M14-27, revised 2026-12-23).* *Revised 2026-12-23 (the guide fixes; the user agreed): this size target is now 371,000 bytes.* *Revised 2026-12-23 (M20c; the user agreed): this size target is now 386,500 bytes, and the overall limit 430,000.* *Revised 2026-12-23 (M20c2, build; agreed in M20's criteria): this size target is now 392,000 bytes.* *Revised 2026-12-23 (M20a, build; agreed in M20's criteria): this size target is now 398,000 bytes.*
  - *Revised 2026-12-23 (M20a; the user agreed), from the build of M20a ([M20a-toolbar.md](M20a-toolbar.md)):* the controls take M20a's places (AC-M20-17), and the recorded places are taken again. From then on, nothing moves, as before (AC-M20-19).

- **AC-M19-09** `[Manual]` (U4, U6, U2; P1 prepares for it). **Play-test: editing feels quick.** Signed off by the user, on a laptop and on an iPad (a real one if possible):
  - On First crossing, you can lay the road, build a truss, make a mistake and fix it with Erase without changing tools twice, and win.
  - Erase is easy to find and to leave; you never erase something you didn't mean to by panning or zooming. The long press on a joint is easy to discover and to do, by mouse and by finger, and short pieces are easy to erase by tap without zooming.
  - Selling a pier on River crossing with Erase is easy to find, by mouse and by touch, and a stray tap that sells it is easy to undo.
  - 0.5 m feels right for the first levels, and the grid isn't cluttered (if it is, note it for M19b: stronger 1 m lines).
  - Lay road's road is the one you'd have built by hand.

  *Signed off 2026-12-22 (the user: "I have play tested and good to sign off").*

### Earlier criteria this revises (marked in their files 2026-12-22)

| Criterion | Change |
|---|---|
| AC-M3-13, AC-M3-14 | The rules stay. The controls: Delete/Backspace in Select, and Erase's tap for members and its 0.5 s press and hold for a joint |
| AC-M3-24 | The toolbar Delete button is replaced by the Erase tool (decision 8) |
| AC-M12-15 | No change to the rule; Erase's hover highlight has a touch equivalent only as the removal itself (a tap erases). Noted, not revised |
| AC-M12-16 | Select by touch keeps selecting and dragging joints; "deleting with the toolbar button" moves to the Erase tool (AC-M19-01) |
| AC-M12-19 | The building list gains E (Erase); Delete's on-screen control is the Erase tool |
| AC-M13-03 | Erase and Lay road replace Delete; "Delete's label" case dropped; "Erase on" added as a state |
| AC-M14-33 | An `eraser` icon joins the list, on `tool-erase` (added 2026-12-22 from the build; the user agreed) |
| AC-M13-09 | The note teaches selling with the Erase tool; the "Sell pier ($1,500)" label case is dropped |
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

---

## M19b: First steps

**Status:** **approved 2026-12-22 (the user).** Thirteen criteria, AC-M19-10 to 22 (and AC-M19-23, added 2026-12-23), in two slices (Q6): **M19b1** (hints, cards, Force Analysis; AC-M19-10 to 16) and **M19b2** (guided Level 1; AC-M19-17 to 22). Questions: [M19b-questions.md](M19b-questions.md). Each *(Qn)* tag marks where a criterion follows an answer. Approved hint wording: [../ideas/m19b-hint-wording.md](../ideas/m19b-hint-wording.md).

**Goal:** an adult who has never played can start Level 1 without help, fail, understand what to try next, retry and win. The engineering stays there for players who want it.

**Tests:** M19b1's (AC-M19-10 to 15) in `tests/acceptance/m19/`; replacement copies of earlier tests in `tests/m19-updates/slice4/`. M19b2's (AC-M19-17 to 21) are in the same folder, with the changes to earlier tests in `tests/m19-updates/slice5.patch`. The play-test's revisions (2026-12-23) are in `slice6.patch`, for `claude/bridge-m19b2-build`.

**M19b1 built (AC-M19-10 to 15) 2026-12-22.** Single file 352,856 bytes (limit 353,338). **M19b1 signed off by the user 2026-12-22 (AC-M19-16).**

### Decisions

Agreed with the user (2026-12-21, and item 5 on 2026-12-22): the scope is a guided Level 1, plain-English hints for the ten main levels, a card for a road with nothing holding it up, Force Analysis discovery, and showing a new hint when the left rail is collapsed. Out of scope: world-pack hints, a separate tutorial level, pre-built roads, "show the most stressed piece", save resilience, sound and animation.

Answered 2026-12-22, (a) unless marked: **Q1** guide First crossing itself; **Q2** "shown once" has its own storage key; **Q5** Force Analysis opens on "% of capacity"; **Q6** two slices, M19b1 then M19b2; **Q8** engineering words go behind a "Why?" under hints 1 and 2; **Q10** the two M19a corrections, made in AC-M19-03 and AC-M19-08. **Q3** the guide's step follows your bridge. **Q4 (c)** a Force Analysis step before the second test (the user chose it over the recommended (a)). **Q7** a second card, for loose tops. **Q9** by touch, Force Analysis switches to Select and back; Erase is off while it's open. **Q11 (b)** reword the three level descriptions, with a line on First crossing about adding a piece. The hint wording was approved line by line.

### What we checked (2026-12-22, merged `main`)

- **Two wood pieces above each road piece are not enough.** The agreed card advice was "connect each end of a road piece to a point above it with two wood pieces". Probed on First crossing (`npm run probe -- first-crossing --design …`):

  | Design | Cost | Result |
  |---|---|---|
  | Road only | $800 | "NOT stable (mechanism); free joints J1, J2, J3"; the car falls after 0.55 s |
  | Road and one triangle | $980 | the same, 0.55 s |
  | Road and four triangles, tops loose | $1,521 | "NOT stable (mechanism)"; the car falls after 0.55 s |
  | The same, tops joined, 0.5 m high | $1,547 | "M14 (wood) buckling at 100%"; "A long member buckled" |
  | Tops joined, 1 m high | $1,666 | wins; worst piece 52% |
  | Tops joined, 1.5 m high (the reference) | $1,821 | wins; worst piece 36% |

  All the failures but the 0.5 m one get "Part of the bridge can fold", whose first fix is "add a diagonal across each square". So the cards need a second step: join the tops.
- **Hints and the left rail:** with the rail collapsed, Hint reveals the hint but the rail stays shut (reproduced with hint 3; hints 1 and 2 go through the same code). `Game.revealHint` clears `hintsCollapsed` only; `showHints` in `src/ui/hint-panel.ts` already opens the rail.
- **Force Analysis stays open while you edit** (AC-M4-17). By touch, a tap inspects a piece only with the Select tool (`src/ui/analysis-panel.ts`, AC-M12-15). With M19a's Erase on, a tap would delete it.
- **Progress** is saved under `bridge-game.progress`, version 1. A version it doesn't know is put aside as corrupt, so the guide's flag must not change that format.
- **Size:** `main` is 345,663 bytes today; the limit is 370,143.

### Criteria: M19b1, hints, cards and Force Analysis

- **AC-M19-10** `[Logic]` (U3; revises the texts of AC-M8-11, M11 and M16). **The ten main levels' hints are in plain English.**
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* level 3's second Why? says "striped pieces", not "darkest red pieces" (AC-M23-71).
  - *Revised 2026-12-25 (M23, Clear and honest; the user agreed), [M23-clear-and-honest.md](M23-clear-and-honest.md):* level 3's hint 2 has new words, which don't say where the steel goes (AC-M23-63).
  - *Revised 2026-12-24 (M17a; the user agreed), from the build of M17a ([M17a-engineers-badge.md](M17a-engineers-badge.md)):* each main level's file also gains `engineerCost` (AC-M17-34). The check that nothing else changed leaves out that one field.
  - Hints 1 and 2 of each main level read exactly as the approved table in `docs/ideas/m19b-hint-wording.md`, and so do the three level descriptions there *(Q11)*.
  - No hint 1 or 2 contains any of: chord, strut, truss, deck, stays, hanger, buckle (or buckling), tension, compression, capacity, kN, anchor, moment (ignoring case, as whole words or their plurals).
  - Each is at most 240 characters. Each level has `hints.why`, two texts of at most 160 characters *(Q8)*. The schema accepts a level without `why` (the world levels), and rejects one that isn't exactly two non-empty texts within the limit.
  - Cable stays' "Why this works" says the triangles are along the road, not "under the road": its reference has them above.
  - Nothing else in a level file changes: geometry, budget, stars, references and calibration are as before.
  - *Revised 2026-12-23 (the user, M18b2): from M18b2 the world levels have a `why` too (AC-M18-55).*
  - *Revised 2026-12-24 (M23; the user agreed): Soft ground's description is shorter. Its words, and those of the other level descriptions M23 changes, are in AC-M23-03 and `tests/fixtures/m23/words.json`.*
- **AC-M19-11** `[Browser]` (U3; AC-M8-01, AC-M14-35). **You always see the hint you asked for, and can ask why.**
  - Pressing Hint with the left rail collapsed opens the rail, expands the panel and brings the new hint fully into view (AC-M14-35's rule). Checked for all four hints, hint 3 after `hint-confirm-ok`. Cancelling the confirmation leaves the rail as it was.
  - The button counts down as today, and one press reveals one hint.
  - Hints 1 and 2 have a **Why?** button (`hint-why-toggle`), closed at first. Pressing it shows the text (`hint-why`) and sets `aria-expanded`. A hint without `why` has no button. *(Q8.)*
  - Laptop and iPad (1024 × 768, touch).
- **AC-M19-12** `[Logic]` (U3; revises AC-M9-03, AC-M13-19's table and AC-M9-11's fixes). **A plain road gets advice that works.**
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* the titles are new, and the fixes go: what to try is AC-M23-42's.
  - `mechanism` gains two variants, on levels whose materials include wood and not masonry. They're tried in this order, before today's card, which is otherwise unchanged. The rule's ID, priority and match don't change.
  - **`bare-road`:** at least one free joint of the road has only Road pieces on it.
    - Title: "Nothing is holding the road up"
    - What happened: "Your road is a row of pieces joined end to end, and nothing holds up the joints between them. So it folds as soon as the {vehicle} drives on."
    - Why: "Road pieces can swing where they join, like the links of a chain. Triangles can't fold, so they keep the road straight."
    - Fixes: "Make a triangle on each road piece: join both its ends to a point above it with two wood pieces." and "Then join the tops of the triangles to each other with wood."
  - **`loose-tops`:** the design has two or more tops (joints off the road line whose pieces all go to the road), and adding a wood piece between each neighbouring pair of tops would make it stable *(Q7)*.
    - Title: "The tops of your triangles are loose"
    - What happened: "Each triangle keeps its shape, but nothing joins one to the next. So they tip, and the road folds between them."
    - Why: "The road joints work like hinges. Joining the tops stops the triangles tipping towards each other."
    - Fixes: "Join the top of each triangle to the next one with a wood piece." and "Keep the tops about 1 m or more above the road: a very low bridge is squeezed too hard."
  - **See it** is as today for `mechanism`. The physics text is as today.
  - **Checked on:** road only, and road with one triangle, give `bare-road`; four loose triangles give `loose-tops`; `square-unbraced` and every existing `mechanism` fixture and wrong attempt keep today's card; the Stone arch keeps `stone`. Following `bare-road`'s two fixes with 1.5 m tops wins (the table above).
  - *Revised 2026-12-22 (First crossing's wrong attempt is the road on its own):* that one wrong attempt now gets `bare-road`, not today's card. Every other keeps today's. So AC-M18-12 and AC-M14-28 compare it apart. The user agreed.
  - *Revised 2026-12-23 (the user, M18b2): from M18b2 the two new variants also apply to levels with steel and neither wood nor masonry, saying "steel" (AC-M18-56).*
- **AC-M19-13** `[Browser]` (U5; revises AC-M12-15 and 18). **Force Analysis tells you how to look at a piece, and looking never changes the bridge.**
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* the prompt is the strip's own text (AC-M23-65). The rules for the tools stay.
  - On a stable bridge with Force Analysis open, `analysis-prompt` reads "Hover over a piece to see how hard it's working." or, after a touch, "Tap a piece to see how hard it's working." It goes once you've inspected one piece, and stays away until the page is reloaded.
  - **By touch,** opening Force Analysis from Build or Erase switches to Select, so a tap inspects. Closing it returns you to the tool you had. By mouse the tool stays, because hovering already works, except that Erase switches to Select. *(Q9.)*
  - **Erase** (`tool-erase` and E) is disabled while Force Analysis is open. Build stays available, so you can still build and watch the forces change (AC-M4-17).
  - Checked on the iPad with Erase on: open Force Analysis, tap a piece, see its tooltip, and `getDesign()` is unchanged with no new undo step.
  - *Revised 2026-12-22 (two gaps found writing the tests):* by mouse, if it was opened from Erase, closing it returns you to Erase, as by touch. A slack piece's tooltip says "loose", as the legend does. The user agreed.
  - *Revised 2026-12-22 (play safety, found building; the user agreed):* if you pick a tool while Force Analysis is open (Build, or Select even when it's already on), closing it leaves you on that tool. So Erase never comes back under your next tap unasked. A test run that closes and reopens Force Analysis leaves your tool as it was.
  - *Revised 2026-12-24 (the user's remix play-test; the user agreed):* **you can choose Erase while Force Analysis is open** (`tool-erase` and E). Without it, touch had no way to delete a piece there. Opening Force Analysis from Erase still switches to Select, so looking never changes the bridge; Erase is only on if you pick it. It works as in Build: a tap or click removes the piece, the forces change, and Undo brings it back. Choosing Erase again goes back to the tool before it. The "Tap a piece" prompt is hidden while Erase is on. Closing Force Analysis leaves you on Erase, as for any tool you pick.
- **AC-M19-14** `[Browser]` (U5; revises AC-M4-21, AC-M13-16). **The colours are explained in plain words.**
  - *Revised 2026-12-31 (M33; the user agreed), [M33-all-the-forces.md](M33-all-the-forces.md):* the toggles read Compare pieces and % of limit, the scale says "of the limit", and the count says "over the limit" (AC-M33-01, 03, 04).
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* these words go with Stretched or squeezed? and All the forces (AC-M23-69, 72). Force Analysis opens on How hard?.
  - The legend reads "Blue: being stretched · Red: being squeezed · Grey: loose". Its title gives the terms: "Stretched is tension, squeezed is compression, loose is slack." *Revised 2026-12-25 (M23, after the play-test; the user agreed):* "stretched", was "pulled" (AC-M23-69), here and in the tooltip.
  - The member tooltip reads, for example, "M14: squeezed 21.9 kN · can take 61.7 kN · 36% used".
  - Force Analysis opens on **% of capacity** *(Q5)*. The mode is still kept for the session.
  - One line (`analysis-mode-note`) explains the mode that's on: "Darker means closer to breaking." for % of capacity, and "Darkest is your hardest-working piece, even if it's safe." for Scaled.
  - The bar still fits at 1280 × 720 and 1024 × 768 with nothing overlapping. The Stone legend is unchanged.
- **AC-M19-15** `[Logic]` (AC-M14-27). **Size.** The single file is at most **M19a's measured size + 5,000 bytes** (estimate: hint texts and their Whys 2.7 KB, cards 1 KB, Force Analysis 0.8 KB). The number is fixed when M19a merges. *Revised 2026-12-23 (the user agreed: the train and the Railway truss grow the file): from the replay fix this size target is 362,500 bytes (AC-M19-28), and from M18b2 370,000 (AC-M18-57); the overall limit is 410,000 (AC-M14-27, revised 2026-12-23).* *Revised 2026-12-23 (the guide fixes; the user agreed): this size target is now 371,000 bytes.* *Revised 2026-12-23 (M20c; the user agreed): this size target is now 386,500 bytes, and the overall limit 430,000.* *Revised 2026-12-23 (M20c2, build; agreed in M20's criteria): this size target is now 392,000 bytes.* *Revised 2026-12-23 (M20a, build; agreed in M20's criteria): this size target is now 398,000 bytes.*
- **AC-M19-16** `[Manual]`. **Your play-test of M19b1,** on a laptop and an iPad: read every hint in place; lay a plain road, fail, and follow each card in turn to a win; use Force Analysis without being told how.

  *Signed off 2026-12-22 (the user: "I play tested and this looks fine"). The build played was the one from before AC-M19-13's "a tool you picked stays" revision; devices not stated.*

### Criteria: M19b2, the guided Level 1

- **AC-M19-17** `[Logic]` (U1). **The guide's steps follow the bridge you have.** A DOM-free `guideStep(design, lastResult, inspected, pointer, now)` returns one step, worked out from the design, the last test on this visit, whether you've inspected a piece in Force Analysis on this visit, and what's on screen (a result, Explain, Force Analysis, Wood in hand, a piece being laid). It's never a script. So Undo, Erase and Clear move it back by themselves *(Q3)*. *Revised 2026-12-25 (the user's play-test of M23): the guide's bridge is 1 m high and costs $1,666 (AC-M23-22).*
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* with Force Analysis open, `forces` says "Point at (touch: Tap) any piece. Stripes mean near its limit." You've inspected a piece once you've picked or pointed at one in any view (AC-M23-71).
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* `close` says "Close! Press **Help me fix it** to see what to try."
  - *Revised 2026-12-23 (your play-test: the words were technical, and nothing said where to start, how to stop or what to do after a failed test). The table below replaces the one of 2026-12-22. Decisions: `docs/ideas/m19b2-playtest-decisions.md`.*

  *Revised 2026-12-23 (onboarding review; the user agreed): the count says what it counts; a piece started somewhere that doesn't help says how to stop and where to start; "Now click 1."; the card says why the tops need joining, and says the road folded only after a run where it did; `done` credits triangles only if the bridge uses them; no Skip after a pass. The tables show the current words. Decisions: `docs/ideas/guide-fixes-criteria.md`.*

  | Step | Shown when | Text ("click" for a mouse, "tap" for touch) |
  |---|---|---|
  | `road` | the road isn't complete, and no road is laid | "Your car needs a road. Press **Lay road**." |
  | `road` | the road isn't complete, and some is laid by hand (Lay road is greyed out) | "Keep going: lay road all the way to the other side." |
  | `test` | the road is complete, no wood, not yet tested | "Will it hold? Press **Test** to find out." |
  | `triangles` | the road is complete, a road piece has no triangle, and you've either failed a test on this visit or placed some wood; the Build tool is on and Wood isn't chosen | "The road needs holding up. Press **Wood**." If in the last test on this visit the road was complete, the car fell and nothing broke: "The road folded at its joints. Triangles will hold it up. Press **Wood**." |
  | `triangles` | the same, with the Build tool not on (Select or Erase), whichever material is chosen | "The road needs holding up. Press **Build**." After such a fall: "The road folded at its joints. Triangles will hold it up. Press **Build**." |
  | `triangles` | the same, with Wood in hand | "Make a triangle: click 1, 2 and 3. {done} of {road pieces} triangles done." Then "Now click 2. …" and "Now click 3. …" as you go. While you lay from a point and 1 is next: "Now click 1. …" |
  | `triangles` | the same, and the piece you're laying starts somewhere that doesn't help | "Press **Esc**, then start at {n}. {done} of {road pieces} triangles done." By touch: "Tap **Cancel**, then start at {n}. …" |
  | `tops` | two neighbouring tops that aren't joined are further apart than wood can reach (the first such pair from the left), whichever tool is on, even while wood is being laid | "{n} and {n+1} are too far apart to join. Press **Select** and drag them closer." |
  | `tops` | every road piece has a triangle, and the tops aren't all joined; the Build tool is on and Wood isn't chosen | "Join the tops so the triangles can't tip over. Press **Wood**." |
  | `tops` | the same, with the Build tool not on (Select or Erase), whichever material is chosen | "Join the tops so the triangles can't tip over. Press **Build**." |
  | `tops` | the same, with Wood in hand | "Join the tops so the triangles can't tip over: click 1, 2, 3 and 4." (as many as there are tops). Then "Now click 2." and so on. While you lay from 2 and 1 is next: "Now click 1." |
  | `tops` | the same, and the piece you're laying starts somewhere that doesn't help | "Press **Esc**, then start at {n}." By touch: "Tap **Cancel**, then start at {n}." |
  | `forces` *(Q4)* | the design is stable, and you haven't inspected a piece yet | "The triangles are done! Press **Force Analysis** to see how hard each piece is working, or press **Test**." |
  | `forces` | the same, with Force Analysis open | "Point at (touch: Tap) any piece. Darker means closer to breaking." |
  | `retest` | the design is stable, and you've inspected a piece | "Now press **Test**." If any piece is over 100% in the worst case: "One piece is working too hard. Try taller triangles, or press **Test** and see." |
  | `retest` | the stable bridge that just failed is still in front of you | "One piece gave way. Make your triangles taller, then press **Test**." |
  | `retest` | the bridge that was just over budget is still in front of you | "Take some pieces out, then press **Test**." |

  *Revised 2026-12-23 (Select left on with Wood chosen; the user agreed): the two `Build` rows are new, and the rows above them say "Wood isn't chosen" (was "isn't in hand"). Wood is *in hand* when it's chosen and the Build tool is on.*

  *Revised 2026-12-23 (Wood pressed with a piece selected turned it into wood; the user agreed): the card says "Press **Build**" whenever the Build tool isn't on, whichever material is chosen, and "Press **Wood**" only with Build on. What a material button does to a selected piece is unchanged.*

  *Revised 2026-12-23 (second play-test; the user agreed): the first `tops` row is new. It comes before the other three `tops` texts. The length is wood's maximum (2 m).*

  Beside a result, there's no step number:

  | Step | Shown when | Text | Outlined |
  |---|---|---|---|
  | `fell` | the test failed, and the bridge isn't stable | "It didn't hold. That's normal! Press **Back to build**." | Back to build |
  | `close` | the test failed, and the bridge is stable | "Close! Press **Explain** to see which piece gave way." | Explain; once it's open, Back to build |
  | `over-budget` | every vehicle crossed, but it cost too much | "It held, but it cost too much. Press **Back to build** and take some pieces out." | Back to build |
  | `done` | First crossing is passed by a bridge with a triangle on every road piece and the tops joined | "You built a bridge! Triangles kept it from folding. Press **Next level** to carry on." | Next level |
  | `done` | First crossing is passed by any other bridge | "You built a bridge! Press **Next level** to carry on." | Next level |

  *The tops text without Wood in hand, "Take some pieces out" and the shorter `forces` text for other shapes were added while writing the tests; the user agreed 2026-12-23.*

  - The last test isn't saved, so after a reload a road with no wood shows `test` again.
  - A triangle is two wood pieces from a road piece's ends to one shared joint, at any height, above or below the road.
  - **Strange bridges** *(2026-12-23)*. The count is out of the road pieces you have, so a road of eight short pieces says "of 8", never "8 of 4". A stable bridge of any other shape goes straight to `forces`, without "The triangles are done!", or to `retest` if you've already inspected a piece. Whatever you build, the card always has something to say, the count stays below its total, and **Skip** is there until you pass.
  - `forces` never blocks **Test**: you can test without opening Force Analysis, and a pass goes to `done`. Pressing Test with Force Analysis open works as it does today.
  - Over budget is still "Not passed" and opens no level (AC-M6-07, AC-M6-09) *(the user, 2026-12-23)*.
  - Checked: the designs in the table above give `test` (then `triangles` after a failed test), `triangles`, `tops`, and `forces` for the three with joined tops. Once a piece is inspected, those three give `retest`: the 0.5 m one with the "working too hard" text (103% in the probe), the 1 m and 1.5 m ones with "Now press Test."
    - *Probed 2026-12-23:* `npm run probe -- first-crossing --design <the 1.5 m reference with the same truss again below the road>` → "Cost $2,842 of budget $2,750", stable, "win (reached_goal)"; worst piece 21%. In the game: "Not passed — over budget by $92", with no Next level.
- **AC-M19-18** `[Browser]` + `[Logic]` (U1). **The guide shows you where, and never gets in the way.** *Revised 2026-12-23 (your play-test; mock-ups in `docs/design/m19b2-guide-card.md`, option C, then A). It replaces the panel in the left rail and the plain rings of 2026-12-22.* *Revised 2026-12-25 (the user's play-test of M23): mark 2 is 1 m above the road's middle; the last card waits for the badge's card (AC-M23-22 and 24).*
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* `close` outlines Help me fix it, then the strip's Back to build. The tip's card waits for the guide (AC-M23-48).
  - *Revised 2026-12-23 (onboarding review; the user agreed):*
    - **When the piece you're laying starts somewhere that doesn't help** (in `triangles` or `tops`), no mark is next until you stop it, and the card's main text says how to stop and names the next useful point {n}: the mark that would be next if you stopped now. It's never the joint you're laying from. It holds however you stop (Esc, Cancel or clicking the start point again), wherever the piece starts, and after correct clicks too. Esc and Cancel take no wood away. By touch, Cancel is outlined.
    - **The second line** is then "Want to start again? Press **Clear**." (touch: "Tap **Clear**.") if there's any wood on the bridge, and nothing otherwise; the piece being laid doesn't count. Clear isn't outlined. It works as before.
    - While you lay from a point and 1 is next, the text is "Now click 1."
    - **Your own joint takes mark 2** only if a piece of wood (2 m) can reach it from both ends of the road piece. Otherwise mark 2 stays 1.5 m above the middle.
    - **Never stuck.** In `triangles` and `tops` with Wood in hand, on any bridge and from any start, either one mark is next, or the text says how to stop and names a mark that's next once you do.
    - **Skip** is hidden beside the result of a pass. It's there in every other step, and beside a fall, "Close!" and "over budget".
  - *Revised 2026-12-23 (your play-test of the guide fixes; the user agreed):* **while the guide is showing, wood can't cut the road.** A start or end partway along a road piece, by click, tap or drag, goes to that piece's joint nearer the pointer, and the preview shows it there. This includes a near miss that the grid would round onto the road, and the mirrored piece. Wood still cuts wood. After **Skip**, **I'll work it out** or the first win, building works as before. A road already cut stays cut: **Clear everything** or **Undo** puts it right.
  - **A welcome card comes first** (`guide-welcome`), while nothing is built: "Let's build your first bridge", "The car has to get across the gap. We'll take it one step at a time.", **Show me how** (`guide-start`) and **I'll work it out** (`guide-decline`). Nothing is outlined or marked until you choose. When it shows is in AC-M19-19.
  - **Then the card** (`guide-panel`): the heading "Let's build your first bridge", "Step n of 6", the step's text and **Skip** (`guide-skip`). It sits at the top centre of the scene, under the toolbar (and the Force Analysis bar), not in the left rail. The level note is hidden meanwhile, and the rail closes unless a hint is open.
  - **Beside a result,** the card moves next to the result panel. While Explain is open next to a result, the card steps aside and the outline stays.
  - **The control to press next is outlined** (`data-guide="true"`) and pulses gently; with reduced motion the outline stays still. A control that's greyed out or already chosen isn't outlined. In `forces`, both Force Analysis and Test are outlined.
  - *Revised 2026-12-23 (Select left on with Wood chosen; the user agreed). Revised 2026-12-23 (Wood pressed with a piece selected turned it into wood; the user agreed):* while the Build tool isn't on (Select or Erase), in `triangles` and `tops`, **Build** (`tool-build`) is outlined, not Wood, whichever material is chosen, and no marks show until Build is on. Wood is outlined only with Build on.
  - *Revised 2026-12-23 (second play-test; the user agreed):* when two tops are too far apart to join, **Select** (`tool-select`) is outlined until it's chosen, and the marks show whichever tool is on, with {n+1} as the next one. Both named marks keep their numbers, even while you lay from {n}.
  - **Numbered marks on the bridge** (`getGuide().marks`), only while Wood is in hand (and as above):
    - `triangles`: 1, 2 and 3 on the leftmost road piece with no triangle. They're its left end, the point 1.5 m above its middle (on the 0.5 m grid), and its right end. If you've put a leg to a joint of your own, 2 moves there.
    - `tops`: 1, 2, 3 … on your own tops from left to right, whatever their height. A top shared by two road pieces has one mark.
    - The next one to click stands out by size, an extra ring and its fill, not by colour alone. The ones done have a tick. The text moves on with each click.
    - After a triangle, the next piece already starts at its right end, so the next triangle's 1 is ticked and 2 is next: clicking 1 again would cancel the piece (AC-M12-06). If you stop halfway, the marks pick up from what you have.
    - If the piece you're laying starts somewhere that doesn't help, no mark is next until you stop it.
    - They don't pulse. They take no clicks, and you can place a piece anywhere else.
  - **How to stop:** all the while wood is being laid, a second line says "To stop laying wood, press **Esc**." (except when the main text already says how to stop; see the revision above). After a touch, it says "To stop laying wood, tap **Cancel**.", with Cancel (`cancel-placement`) outlined.
  - **The wood ends by itself** when the piece you place finishes the road, the last triangle or the last top (adds to AC-M13-07's list, only while the guide shows). A change of step partway through a triangle doesn't end it. It places, tests and chooses nothing.
  - "Close!" shows only beside the result; back in Build, the step's text is about that bridge until you change it.
  - *Revised 2026-12-23 (the open Explain panel covered the right half of the bridge, marks included; the user agreed):* while the guide is showing, going back to Build (Back to build, the replay's Back to build, Esc or a tap outside the result panel) closes the Explain panel. **See it** keeps it open, and once the guide is gone it stays open as AC-M9-13 says.
  - "Click" shows for a mouse and "tap" for touch, following the last pointer used.
  - Nothing is placed, tested or chosen for you.
- **AC-M19-19** `[Browser]` (U1; Q2, Q3). **It's shown once, and you can bring it back.**
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* beside a result the guide's card steps aside for the strip, as it did for Explain.
  - It shows on First crossing when that level has no star and the guide hasn't been finished or skipped. No other level, nor the sandbox, ever shows it.
  - Finishing or skipping is remembered in its own storage key, `bridge-game.guide` = `done`. `bridge-game.progress` keeps its format and version. If storage isn't available, it's remembered until the page is reloaded, and nothing breaks.
  - **Show me the guide** (`guide-again`) sits under First crossing's level note. It starts the guide at the step your bridge is on, and doesn't clear your bridge. *Revised 2026-12-23 (second play-test; the user agreed): the button was "Show me again".*
  - *Added 2026-12-23 (the user agreed):* **the welcome card** (AC-M19-18) shows only while nothing is built. Once you press either button or place a piece, it doesn't come back on that visit. **I'll work it out** does the same as Skip. **Show me the guide** goes straight to the steps.
  - Leaving the level and returning, or reloading, picks up at the right step.
  - The guide isn't a hint: it doesn't count as one, doesn't make a pass assisted, and stars are earned normally. Hints work as usual while it's on.
- **AC-M19-20** `[Browser]` (U1, U3). **The beginner's path works without the guide.** One test, with the guide skipped: a road piece across the whole gap is refused with "Max length 2.0 m"; lay the road; test; the car falls; Explain shows `bare-road`; Back to build keeps all four pieces; add four triangles; test; Explain shows `loose-tops`; join the tops; test; win; Wider gap unlocks. A second test follows the guide from first launch to the win using only what it outlines, Force Analysis included, on the iPad by touch. *Revised 2026-12-23: from the welcome card ("I'll work it out" in the first test, "Show me how" in the second); in the second, the marks are tapped in order and the wood ends by itself.* *Revised 2026-12-25 (the user's play-test of M23): the triangles are 1 m high (AC-M23-22).*
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* the beginner reads the strip, not Explain's card.
- **AC-M19-21** `[Browser]` + `[Logic]` (AC-M13-01 and 03, AC-M14-27). **It fits.** *Revised 2026-12-23 (the card has moved out of the rail).*
  - *Revised 2026-12-23 (onboarding review; the user agreed):* the rules and places don't change, and also cover the new texts: "The road folded at its joints…", "Join the tops so…" (also with a hint open), both "start at {n}" texts (with the line about Clear), and both `done` texts beside the result. By touch, Skip is at least 44 × 44 px wherever it shows. With four or eight road pieces, no new text is longer than the `forces` text.
  - At 1280 × 720 and 1024 × 768, the welcome card and every step's text are fully visible and inside the screen, beside a result too.
  - The card covers no toolbar control, Force Analysis bar, hint, result panel or test bar, no mark, and nothing of the bridge from the lower supports (2 m below the road) to 2 m above it. The marks cover no toolbar control. AC-M13-03's boxes don't move.
  - By touch, the cards' buttons are at least 44 × 44 px.
  - *The test inspects a piece on the 1.5 m bridge, not the 0.5 m one, where every point is within a finger's reach of a joint (the user agreed 2026-12-23).*
  - The single file is at most **362,000 bytes** *(revised 2026-12-23, the user agreed; was M19b1's measured size + 4,000 = 356,898)*. *Measured 2026-12-23:* a throwaway version that passes these tests is 361,697 bytes. From the replay fix this size target is 362,500 bytes (AC-M19-28), and from M18b2 370,000 (AC-M18-57); the overall limit is 410,000. *Revised 2026-12-23 (the guide fixes; the user agreed): this size target is now 371,000 bytes.* *Revised 2026-12-23 (M20c; the user agreed): this size target is now 386,500 bytes, and the overall limit 430,000.* *Revised 2026-12-23 (M20c2, build; agreed in M20's criteria): this size target is now 392,000 bytes.* *Revised 2026-12-23 (M20a, build; agreed in M20's criteria): this size target is now 398,000 bytes.*
- **AC-M19-22** `[Manual]`. **Your play-test of M19b2,** then the agreed play-test (P1) with 2 or 3 people who have never played, one on a real iPad.

  *Signed off 2026-12-23. The user play-tested M19b2 ("looks good"). Then the user: "other players have played. Feedback is captured in a different thread and won't be part of m19. we can close m19 for now".*
- **AC-M19-23** `[Browser]` (added 2026-12-23, your play-test; adds to AC-M13-06). **A level always opens in the normal view.** Opening a level or the sandbox closes Force Analysis, by Next level, Level select or the menu, and also when it's the same level again. Back to build after a test still brings it back if it was open (as today).
  - *Checked 2026-12-23 on `d6f95fe`:* with Force Analysis left on in First crossing, Wider gap opened with it on by all three routes tried, with the guide or without.

### Earlier criteria this revises (marked in their files 2026-12-22)

AC-M4-21 (legend), AC-M8-01 and AC-M14-35 (the rail), AC-M8-10 (schema: `hints.why`), AC-M8-11 and the M11 and M16 hint texts, AC-M9-03 and AC-M13-19 (new variants), AC-M10-17 and AC-M15-06 (Soft ground's "32 kN" leaves the hints), AC-M12-15 and 18 (inspecting by touch), AC-M13-16 (default mode), AC-M19-01 (Erase is off in Force Analysis). *Added 2026-12-23:* AC-M9-13 (Explain closes on the way back to Build while the guide shows). *Added 2026-12-22:* AC-M8-20 (the panel can scroll), AC-M14-30 (the level note's height), AC-M18-12 and AC-M14-28 (the road-only card).

### Earlier tests likely to need updating

- **Workflows:** `wf02-analyse`, `wf04-first-time`, `wf07-learn-from-failure`, `wf08-getting-help`.
- **Hint and level texts:** `m08/hints.spec.ts`, `m08/hints-schema.test.ts`, `m10/levels.test.ts` (hint 2 contains "32 kN"), `m11/levels.test.ts`, `m15/soft-ground.test.ts` (both hints say "32 kN"), `m16/rivers.test.ts`, `m13/building.spec.ts`, `m14/hints-show.spec.ts`.
- **Cards:** the `m09` card tests and `m13/cards.test.ts`, `m13/cards.spec.ts`; `m18/stone-diagnosis.test.ts` should pass unchanged.
- **Force Analysis:** `m13/analysis.spec.ts`, `m13/touch.spec.ts`, `m12/touch-ui.spec.ts`, `m14/look.spec.ts`, `m18/stone-look.spec.ts`.
- **First crossing in a fresh browser:** any test reading `level-note` there now meets the guide. The helpers should set `bridge-game.guide` unless the test is about the guide.
- To be confirmed by a search of `tests/` once M19a has merged.

---

## Replay fix (review R1)

**Status:** **approved 2026-12-23 (the user)**, AC-M19-24 to 28. They were approved as AC-M19-23 to 27 and renumbered the same day, because M19b2's play-test had taken 23. A small slice of its own. **Built and signed off 2026-12-23** (the user, after trying it); 362,217 bytes; PR #88. **M19 stays done** (the user, 2026-12-23): these criteria, their tests and the fix reach `main` together, in one PR from the build. Record, measurements and prototype: [../ideas/replay-fix-criteria.md](../ideas/replay-fix-criteria.md).

It revises AC-M7-01, 02, 14 and 15 and AC-M9-19 (marked in their files 2026-12-23).

- **AC-M19-24** `[Logic]` (R1; revises AC-M7-01). **The replay runs no physics.**
  - After a run has stopped, no simulation is built and none is stepped by: opening the replay; each of its controls (play, slow-mo, step, scrub, jump to failure, previous and next mark); closing it; or the scene behind the result panel.
  - This includes playing, stepping and jumping forward after going back.
  - Checked by counting, not timing, on a win and on a loss.
- **AC-M19-25** `[Browser]` (R1; AC-M7-14, AC-M14-26). **Going back doesn't freeze.**
  - On Last crossing's reference and on the baseline's large sandbox design (110 joints, 270 members), each of these blocks the page for at most **10 ms** on the laptop and **20 ms** on the iPad stand-in (CPU slowed 4 times), as the middle of five: a step back from the end; a jump from the end to the middle; a jump from there to the start; a jump to the end; and a step forward straight after a step back.
  - Dragging the scrubber from the end to the middle: no single scrubber event blocks the page for longer than that, and the frame shown at the end is the one under the thumb.
  - Drawing the frame is not included: AC-M14-26 covers it.
  - *Measured 2026-12-23 (prototype):* at most 0.3 ms on the laptop and 1.7 ms on the stand-in. Today: 237 to 1,226 ms and 925 to 5,144 ms, going back.
- **AC-M19-26** `[Logic]` (AC-M7-02). **The replay shows exactly what it showed before.**
  - On every frame of a win, a loss with breaks, a soil anchor pulling out and a two-truck convoy, reached forward and backward, these equal what is drawn from a fresh simulation stepped to that frame, with `Object.is` on every number: the drawn structure, the drawn vehicles and the effects.
  - The halo, ringed joints and vehicle outlines are those of the moment of failure, wherever you came from.
  - The result, stars, cost, `SimResult` and physics fingerprints are unchanged. No physics file changes.
- **AC-M19-27** `[Logic]` + `[Browser]` (AC-M7-01, AC-M7-15). **The frames go when you leave.**
  - Opening the replay copies no frames, and using it changes none.
  - Back to build, starting another test, and changing level each drop the test, its frames, the replay and the result scene.
  - After three tests of the large sandbox design, each replayed and left with Back to build, the page holds at most **1 MB** more than after the first. *(Measured: 0.2 MB, today and with the prototype. One run's frames are 2.2 MB, so keeping even one would fail.)*
- **AC-M19-28** `[Browser]` (AC-M14-27). **Size.** The single file is at most **362,500 bytes** (M19b2's limit, 362,000, + 500; M19b2 measures 361,887). The overall limit is 410,000 (AC-M14-27). AC-M18-57's target goes up by the same 500, to 370,000. *(Prototype: +87.)* *Revised 2026-12-23 (the user agreed: the train and the Railway truss grow the file): from M18b2 this size target is 370,000 bytes (AC-M18-57).* *Revised 2026-12-23 (the guide fixes; the user agreed): this size target is now 371,000 bytes.* *Revised 2026-12-23 (M20c; the user agreed): this size target is now 386,500 bytes, and the overall limit 430,000.* *Revised 2026-12-23 (M20c2, build; agreed in M20's criteria): this size target is now 392,000 bytes.* *Revised 2026-12-23 (M20a, build; agreed in M20's criteria): this size target is now 398,000 bytes.*

## Guide fixes

**Status:** **approved 2026-12-23 (the user).** Build order row 6a, from the onboarding review. It revises AC-M19-17, 18 and 21 (above) and adds AC-M19-29 and 30. M19 stays done: the criteria, tests and fixes reach `main` together. Decisions, edge cases and probes: [../ideas/guide-fixes-criteria.md](../ideas/guide-fixes-criteria.md).

`LastResult` gains `fell?: boolean`: in that run a vehicle fell, and no piece or anchor broke. The game sets it when the run ends, from the run itself. Left out, it means false. `guideStep`'s signature doesn't change, and there are no new test IDs.

- **AC-M19-29** `[Browser]` (AC-M14-27). **Size.** The single file is at most **1,300 bytes** larger than M18b2 measured (369,284), so **370,584**, and at most **371,000**. *Revised 2026-12-23 (the user agreed; was 370,000): M18b2 grew after its play-test and left 716 bytes.* *Revised 2026-12-23 (the user agreed; was 1,000 bytes, 370,284): your play-test's fix, wood no longer cutting the road, didn't fit.* *Measured 2026-12-23 (build):* 370,498 bytes (+1,214). *Revised 2026-12-23 (M20c; the user agreed): this size target is now 386,500 bytes, and the overall limit 430,000.* *Revised 2026-12-23 (M20c2, build; agreed in M20's criteria): this size target is now 392,000 bytes.* *Revised 2026-12-23 (M20a, build; agreed in M20's criteria): this size target is now 398,000 bytes.*
- **AC-M19-30** `[Manual]`. **Your play-test of the guide fixes,** on a laptop and an iPad (section 8 of the decisions file), before new players try it. *Signed off 2026-12-23 (the user: "this is fine"), after the fix that keeps the road whole. An iPad check wasn't reported.*
