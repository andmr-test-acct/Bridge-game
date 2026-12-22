# M19a Editing: pass 1 questions (2026-12-21)

The criteria are in [M19-usability.md](M19-usability.md), written to the recommended option for each question. Answer by number, for example "1a, 2a, 3b…". Nothing is approved until you say so.

**Q1. Where does "Sell pier" go once the toolbar Delete button is gone?** *Answered 2026-12-22: (b). Selling should take the attached pieces, since you'd redo them anyway; undo and zoom make a stray iPad tap easy to fix.* (Today `src/ui/toolbar.ts:219` turns Delete into "Sell pier ($1,500)" while a pier is selected; AC-M13-09 teaches that.)
- **(a) Recommended:** Erase never sells a pier. Sell from the button beside a selected pier (Q3), or with Delete/Backspace, or by tapping the pier again with the Build tool (as today). A pier costs $1,500 and takes its attached members with it, so it shouldn't go with one stray Erase tap. The level note says "press Sell pier" instead of "press Delete".
- (b) Erase on a bought pier also sells it (one undo, the same message), as well as (a)'s controls.
- (c) Erase sells it, and there's no button beside the selection (only the keyboard and the Build-tool tap).

**Q2. Does Erase remove joints?** *Answered 2026-12-22: (c). Joints aren't tap targets in Erase; pressing and holding a free joint for 0.5 s removes it and its members, by mouse and by touch alike.*
- **(a) Recommended:** never. Erase removes members only (Road included); a joint goes when its last member goes (AC-M3-13). Deleting a joint and all its members stays in Select (AC-M3-14), with the button from Q3, so it works by touch (AC-M12-19). Reason: with finger-sized radii a tap near a member's end often lands on the joint, and erasing a joint takes every member on it.
- (b) Erase on a free joint removes it and its members, as AC-M3-14 does. Anchors and pier tops never.

**Q3. The on-screen control for deleting a selection in Select (AC-M12-19).** *Answered 2026-12-22: (d), offered after Q1 and Q2: no button beside the selection; Erase is the on-screen way to delete; the "Sell pier ($1,500)" label goes.*
- **(a) Recommended:** a small button drawn beside the selection on the canvas (`selection-delete`), reading "Delete", or "Sell pier ($1,500)" for a pier. It's where your eyes are, and the toolbar doesn't grow.
- (b) Keep a toolbar Delete button next to Erase (two removal buttons side by side: likely confusing, and Lay road then needs another slot).
- (c) In Select, pressing Erase with something selected deletes it (one button, but turning a tool on would then remove things, which the review ruled out).

**Q4. Erase's highlight colour (red already means "squeezed" in Force Analysis).** *Answered 2026-12-22: (a), after seeing mock-ups of all three (`docs/design/mockups/m19a-erase-highlight.png`).*
- **(a) Recommended:** no colour: the targeted piece is drawn faded, with a dashed outline in the dark ink colour, plus an eraser cursor. Works for colour-blind players too.
- (b) Orange outline.
- (c) Red anyway (as the review suggested), since Force Analysis is a separate view.

**Q5. Erase with the mirror tool on.** *Answered 2026-12-22: (a).*
- **(a) Recommended:** Erase removes only the piece you click, as Delete does today. The mirror tool stays a placing aid (its rework is out of scope).
- (b) Erase also removes the mirrored piece, if one is there exactly (one undo for both).

**Q6. Lay road.** *Answered 2026-12-22: (a) for 6.1 to 6.4.* Checked: every level's road is straight from bank to bank at y = 0; every main gap is even; every main reference lays its road in 2 m pieces at even x; every pier top is at an even x. So on the main levels Lay road builds exactly the reference's road. The world references don't: the Stone arch uses 1.5 m pieces, the viaduct 1.25 m and 1.5 m.
- **6.1 Where the button sits.** **(a) Recommended:** in the old Delete slot beside Erase (Delete was 150 px wide; Erase and Lay road fit in it, so no other control moves). (b) Row 2, between Hint and Speed (about 100 px free). (c) A button on the canvas shown only while the bridge has no road.
- **6.2 Levels whose road isn't simple.** River levels with piers are fine (the joints land on the pier tops; a bought pier is joined, an unbought slot's joint attaches when you buy it). **(a) Recommended:** on the main ten and the sandbox; on world levels the button is there but disabled ("The road is part of this puzzle"). (b) Every level, world ones included, in 2 m pieces. (c) Main ten only (not the sandbox).
- **6.3 When some road already exists.** **(a) Recommended:** disabled once any Road piece is on the bridge; Undo or "Clear everything" brings it back. Simple and predictable. (b) It fills only the missing stretches (harder: your joints may not be on 2 m points).
- **6.4 Undo.** **(a) Recommended:** the whole road is one undo step. (b) One undo per piece.

**Q7. Milestone number and name.** *Answered 2026-12-22: (a).* **(a) Recommended:** M19a, "Editing", criteria AC-M19-01 to 09, in `docs/acceptance/M19-usability.md`; M19b continues the IDs. (b) Another number or name (say which).

**Q8. Which levels open on 0.5 m?** *Answered 2026-12-22: (a).* (Not in the brief, but the rule needs it.)
- **(a) Recommended:** every level whose `gridSpacing` is 1: the main ten, the sandbox, and the later 1 m world levels (Railway truss, Cable-stayed, Cantilever). Finer grids open on their own (Stone arch and viaduct 0.25 m). One simple rule.
- (b) Only the main ten; the sandbox and 1 m world levels stay on 1 m.

**Q9. A keyboard shortcut for Erase.** *Answered 2026-12-22: (a).*
- **(a) Recommended:** E (free today). Added to AC-M12-19's list; the button covers touch. No shortcut for Lay road.
- (b) No shortcut.

**Also for your approval (no choice needed unless you disagree):**
- Nine criteria rather than 6 to 8: the play-test is its own `[Manual]` criterion (AC-M19-09).
- Size target: M18b3's measured size + 3,000 bytes (estimate about 2.4 KB), fixed when M18b3 merges. Limit 370,143 unchanged.
- The seeded tests: at least 20 sequences of 60 edits on three levels, under 10 s.
