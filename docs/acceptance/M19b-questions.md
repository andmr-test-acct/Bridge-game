# M19b First steps: pass 1 questions (2026-12-22)

The criteria are in [M19-usability.md](M19-usability.md), under "M19b", written to the recommended options. The hint wording is in [../ideas/m19b-hint-wording.md](../ideas/m19b-hint-wording.md). Nothing is approved until you say so.

**Q1. Guided Level 1, or a separate "Learn to play" level?** *Answered 2026-12-22: (a).*
- **(a) Recommended, as agreed on 2026-12-21:** guide First crossing itself. One level to maintain, and the first win counts. It leads you to the reference bridge ($1,821), which earns three stars (the limit is $1,910).
- (b) A separate level: First crossing stays a puzzle, but there's a new level to build and a step before the real game. The play-test can still tell us we need it.

**Q2. How is "shown once" remembered?** *Answered 2026-12-22: (a).*
- **(a) Recommended:** its own small storage key. The progress save doesn't change, so no old save is at risk. Without storage, it's remembered until you reload.
- (b) A field in the progress save: a save-format change.
- (c) Nothing saved: show it until First crossing has a star. Then Skip only lasts until you reload.

**Q3. What if you go off script?** *Answered 2026-12-22: (a).*
- **(a) Recommended:** the step is worked out from your bridge. Undo, Erase and Clear move it back; a different bridge that's stable goes straight to "Test again". It never blocks anything, and Skip is always there.
- (b) A fixed script that waits for the exact action: easier to build, but it gets stuck.

**Q4. Should the guide include a Force Analysis step?** *Answered 2026-12-22: (c), offered in the discussion: a step before the second test.*
- **(a) Recommended:** no. The first win should come quickly, and Force Analysis gets its own prompt (AC-M19-13).
- (b) One optional step after the win.

**Q5. Which colours does Force Analysis open on?** Picture: `docs/design/mockups/m19b-force-analysis-modes.jpg` (left: today's "Scaled"; right: "% of capacity"). *Answered 2026-12-22: (a).*
- **(a) Recommended:** "% of capacity". Darker means closer to breaking. Today First crossing's reference bridge shows a dark red piece that's only 36% used, which looks like danger.
- (b) Keep "Scaled": stronger contrast, and no change to old tests.

**Q6. Split the work?** *Answered 2026-12-22: (a).*
- **(a) Recommended:** two slices. M19b1: hints, cards, Force Analysis (7 criteria). M19b2: the guided level (6). M19b1 first, because the guide relies on its cards.
- (b) One slice of 13: too big for one build.

**Q7. A second card for loose tops?** *Answered 2026-12-22: (a).* New, from the probes: four triangles on the road still fold until their tops are joined.
- **(a) Recommended:** yes. Without it, a player who does what the first card says fails again and is told to "add a diagonal across each square".
- (b) Only the first card, with both steps in it.

**Q8. Where do the engineering words go?** *Answered 2026-12-22: (a).*
- **(a) Recommended:** a small "Why?" under hints 1 and 2, closed at first. It adds an optional field to the level files.
- (b) Drop them from the hints; they stay in Explain and "Why this works".

**Q9. Inspecting by touch in Force Analysis.** *Answered 2026-12-22: (a).*
- **(a) Recommended:** opening it switches to Select and closing it switches back. Erase is disabled while it's open; Build still works.
- (b) Keep your tool, and make every tap inspect: you couldn't build with it open, which works today.

**Q10. Two corrections to M19a, which you've already approved.** *Answered 2026-12-22: (a) for both.*
- **10.1 River crossing's hint 1.** AC-M19-03 says it ends "tap its dashed outline to buy it, and tap it with the Erase tool to sell it". That was my mistake: M16 replaced that hint, and today's says nothing about buying or selling. **(a) Recommended:** drop that sentence from AC-M19-03; the level note already teaches it. (b) Add it to the new hint.
- **10.2 Size target.** I used 345,165 bytes, from a comment in the test. `main` measures 345,663 today. **(a) Recommended:** 348,663 (345,663 + 3,000). (b) Keep 348,165.

**Q11. Level descriptions.** *Answered 2026-12-22: (b), offered in the discussion: as (a), plus "To add a piece, choose where it starts, then where it ends." on First crossing.* Three use engineering words or mouse wording (First crossing, Wider gap, Soft ground).
- **(a) Recommended:** change them with the hints; the new wording is at the end of the wording file.
- (b) Hints only.

**For information: size.** The limit leaves 24,480 bytes above today's `main`. M19a may use 3,000 and M19b about 9,000, which leaves about 12,500 for the rest of M18.
