# Save resilience: questions (2026-12-23)

The draft criteria are in [../acceptance/M21-save-resilience.md](../acceptance/M21-save-resilience.md), 8 of them, written to the recommended options. What happens today, with the probes, is in its table "What happens now". **Answered 2026-12-23 (the user): all ten recommended options, Q1 to Q10 (a).** The criteria themselves aren't approved yet: that follows the coordinator's review.

**Q1. What number does it get?** *Answered 2026-12-23: (a).*
- **(a) Recommended: M21.** It's the next free number: M17 is kept for Replay, and M20 is in use. Numbers are IDs, not build order. The README's "M21+ Post-MVP" row would become "M22+".
- (b) M6b, as an extension of the game loop's saving. But M6 is done, and its criteria IDs would have to carry on from there.

**Q2. A level's saved bridge is damaged. What do you see?** *Answered 2026-12-23: (a).*
- **(a) Recommended:** the level opens empty and says "Your saved bridge here couldn't be read, so you're starting empty. Your stars are safe."
- (b) It opens with your best design instead, if that's readable, and says so. Kinder, but it isn't the bridge you left, and it's more to build.
- (c) It opens empty and says nothing. You might think the game lost your work.

**Q3. What happens to the damaged data?** *Answered 2026-12-23: (a).*
- **(a) Recommended:** the whole save's text is copied to today's `.corrupt` key before anything is dropped. There's one copy, and the newest wins, as today. If the copy can't be made, nothing is overwritten.
- (b) Keep the first copy instead. It protects the oldest damage, but a later and bigger loss gets no copy.
- (c) No copy for a single damaged design or level; only for a wholly unreadable save, as today. Simplest, but that part is gone for good.

There's no button to restore a copy in any option. It's there so that someone can help you.

**Q4. The save is from a newer version. What can you do?** This needs an old copy of the game, such as an old downloaded file or a tab left open. *Answered 2026-12-23: (a).*
- **(a) Recommended:** play from a fresh start, with a notice that nothing will be saved. The newer save is never touched.
- (b) Show your stars and levels from it, but save nothing. Nicer, but we'd be guessing at a format that doesn't exist yet.
- (c) Save to a second key beside it. You'd end up with two sets of progress, and no way to join them.

**Q5. Should an open tab check for a newer save each time it saves?** Today, a tab left open overwrites a newer save at its next edit (probed). *Answered 2026-12-23: (a).*
- **(a) Recommended:** yes. It costs one extra read per save, and it has to be in place before the first version 2 ever ships. Two tabs on the same version stay as today: the last to save wins.
- (b) No: check only at start-up.

**Q6. A write fails while you play. How are you told?** *Answered 2026-12-23: (a).*
- **(a) Recommended:** one notice that stays until a write works: "Your latest progress isn't saved. This browser's storage is full or blocked." The game tries again at each change. If storage is already full when you start, your progress still shows (today it looks lost).
- (b) A message for 3 seconds, as for a refused piece. Easy to miss, and it would come back at each edit.
- (c) A dialog you have to close. Hard to miss, but it interrupts building.

**Q7. Where does the notice go, and what else does it say?** Today's notice covers Fit view and the grid arrow in Build (and Clear and Force Analysis on the iPad). *Answered 2026-12-23: (a).*
- **(a) Recommended:** one notice for every save message. In Build it sits just under the toolbar, in the middle, and taps go through it. It also tells you when part or all of a save couldn't be read, which is silent today. The place needs a look in the play-test: I haven't mocked it up beside the guide's card.
- (b) In the left rail, under the level's description. But the rail can be folded away, and its note is hidden during a test and while the guide is on.
- (c) As (a), but damaged saves stay silent, and only failed writes, newer saves and a level opening empty are mentioned.

**Q8. May two approved criteria get a dated note?** Their words and tests otherwise stay. *Answered 2026-12-23: (a).*
- **(a) Recommended:** yes. AC-M6-17: "*When storage can be read but not written, see AC-M21-06.*" AC-M6-18: "*One damaged level (AC-M21-03) or a newer version (AC-M21-05) no longer counts as corrupt.*"
- (b) No notes: M21 only refers back to them. Then AC-M6-18, read alone, would be misleading.

**Q9. Size.** The single file is 395,071 bytes today, against a target of 398,000 and an overall limit of 430,000. *Answered 2026-12-23: (a).*
- **(a) Recommended:** at most 2,500 bytes more, inside the 398,000. No earlier size test changes. It's an estimate, not measured, and leaves about 400 bytes under that target for M20b and the sandbox, which will need their own decision anyway.
- (b) Allow 4,000, and raise the target to 399,500 in the earlier size tests too.

**Q10. One slice, or two?** *Answered 2026-12-23: (a).*
- **(a) Recommended:** one slice of 8. The parts share one file and one notice.
- (b) Two: reading damaged and newer saves first (01 to 05, with their notices), then failed writes (06). The sandbox's slice (b) could start after the first, but the notice would be built and play-tested twice.
