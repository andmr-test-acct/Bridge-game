# Guide fixes: acceptance criteria

**Status: built 2026-12-23** on `claude/bridge-guide-fixes-build` (370,498 bytes, limit 370,584, with the play-test fix that keeps the road whole); signed off by the user 2026-12-23 (AC-M19-30). All ten decisions agreed by the user, 2026-12-23 (1 and 3 to 10 as recommended; 2 with an added line about Clear). The criteria are marked in `M19-usability.md`, under "Guide fixes" and in AC-M19-17, 18 and 21.

**In:** the words on the guide's card in First crossing, one fix to where mark 2 sits (decision 5), and Skip after a win.
**Out:** Force Analysis's step (review point 4: it waits for the play-test). Physics, scoring, unlocking, the replay, hints and the save format. Level 2 (Wider gap) never shows the guide, and that stays (AC-M19-19).

Checked against `main` at `eda9878`. "Prototype" means a scratch copy of `guide.ts` with the recommended answers in it. It isn't in the repository.

---

## 1. Already agreed (the user, 2026-12-23)
- When the piece you're laying starts somewhere that doesn't help, the card's main text says to press Esc (touch: tap Cancel), then start at the next useful point. No mark is next until you stop.
- The count says what it counts: "1 of 4 triangles done".
- The card says why the tops need joining. It says the road folded only after a run where it did.
- No Skip after a win. Triangles get the credit only if the bridge uses them.

## 2. The decisions (agreed 2026-12-23)
The recommended option was agreed each time; 2 gained a second line.

1. **Name and home.** M19 is closed.
   - (a) **"Guide fixes", a new section at the end of `M19-usability.md`**, with M19 still done. The replay fix was handled this way. IDs carry on from AC-M19-28, and the criteria, tests and code reach `main` in one PR. **Recommended:** the texts being changed are in that file.
   - (b) Its own file and milestone, for example M19c.
   - (c) Part of M20a. That would hold up the play-test.

2. **The words when a piece starts in the wrong place** *(check in play-test)*.
   - (a) **"Press Esc, then start at 1. 0 of 4 triangles done."** It keeps the count while you build triangles. **Recommended:** short, and it doesn't blame you. You can also get here by clicking the right marks (section 3), so "wrong joint" would be unfair.
   - **Added by the user's question (agreed 2026-12-23):** if there's already wood on the bridge, a second line says "Want to start again? Press **Clear**." It helps a player left with badly placed pieces. It isn't in the main text, because often nothing has been placed yet, and it could cost good triangles. Clear asks first, can keep the road, and Undo brings everything back.
   - (b) The same without the count.
   - (c) With a reason first: "You can't finish the triangle from here. Press Esc, then start at 1."

3. **The second line, "To stop laying wood, press Esc."**, while the main text already says Esc.
   - (a) **Hide it in that state only. Recommended:** otherwise the card says it twice. The line about Clear (decision 2) takes its place when there's wood on the bridge.
   - (b) Keep it always, as AC-M19-18 says today.

4. **Which triangle the guide wants next.** Say you start at the third road piece while the first has no triangle.
   - (a) **Always the leftmost missing one, as now. Recommended:** simple and predictable. The card asks you to stop, but you can ignore it: your piece still counts.
   - (b) Move the marks to the road piece you started on. Kinder to someone working from the right, but the numbers jump about. It's a bigger change.

5. **New: a second trap, found while checking this.** Click 1, then miss 2 by one square to the left. The card says "Now click 3", but the game refuses with "Max length 2.0 m". Nothing on the card gets you out.
   - (a) **Mark 2 moves to your joint only if wood can reach it from both ends of the road piece. Recommended:** the card then says "Press Esc, then start at 1." The stray leg can stay: the finished bridge still wins (section 3).
   - (b) Leave it, and watch for it in the play-test.
   - (c) Keep the mark on your joint, and add a text: "3 is too far away. Press **Undo**."

6. **After a fall, back in Build.** Old: "The road needs holding up. Press **Wood**."
   - (a) **"The road folded at its joints. Triangles will hold it up. Press Wood."** It shows only if, in your last test on this visit, the road was complete, the car fell and nothing broke. Otherwise the old text stays. **Recommended.**
   - (b) The same, but only if the bridge you tested had no wood at all. Simpler to explain, but silent when one triangle wasn't enough.

7. **Why the tops need joining.**
   - (a) **"Join the tops so the triangles can't tip over: click 1, 2, 3 and 4."**, and the same reason in the "Press Wood" and "Press Build" versions. **Recommended:** if you follow the marks, Wood is already in hand, so the "Press Wood" version never shows. The reason has to be in the main one.
   - (b) The reason only in the "Press Wood" and "Press Build" versions. Shorter, but most players would never see it.

8. **The win, when the bridge has no such triangles.** The credit would follow the same rule as "The triangles are done!": every road piece has a triangle, and the tops are joined.
   - (a) **"You built a bridge! Press Next level to carry on." Recommended.**
   - (b) "You built a bridge, and in your own way! Press **Next level** to carry on."

9. **A small extra: "Now click 1."** If you're laying from 2 and 1 is next, the card still gives the whole instruction, "Make a triangle: click 1, 2 and 3."
   - (a) **Say "Now click 1." Recommended:** it matches "Now click 2." and "Now click 3."
   - (b) Leave it.

10. **File size.** The limit after M18b2 is 370,000 bytes, with about 1,500 to spare.
    - (a) **At most 1,000 bytes more than M18b2 measures, and still within 370,000. Recommended.** My estimate is 700 to 900 (section 3), with the line about Clear.
    - (b) Only the 370,000 limit.
    - *Revised 2026-12-23 (the user agreed):* M18b2 measured 369,284 after its play-test, so the limit is now **371,000**. The 1,000 stays, so at most 370,284.
    - *Revised 2026-12-23 (the user agreed):* after the play-test fix (wood can't cut the road while the guide shows), **1,300**, so at most **370,584**. Measured 370,498. The criterion in `M19-usability.md` is the current one.

---

## 3. What I checked (2026-12-23)

**The trap is real, and wider than the review said.** Read from `guideStep` and the game's own builder:

| What you do | Card today | Mark next |
|---|---|---|
| Bare road, start at (4, 0) or in mid-air | "Make a triangle: click 1, 2 and 3. 0 of 4 done." | none |
| Start at 2, then click 1 as the marks say | the same | none |
| 1 to 2 is laid, you stop, then start at 1 again | the same | none (you need 2) |
| The second triangle is done first, then the first one from 1 to 3 | "…2 of 4 done." | none |
| Tops: start at a road joint | "Now join the tops: click 1, 2, 3 and 4." | none |
| Tops 1 and 2 are joined, start at 1 again | the same | none (you need 2) |

So it also happens **at a numbered point**, and **after correct clicks**.

**The way out works.** In the prototype, 121,158 stuck starts on made-up bridges (mouse and touch) all named a mark that really is next once you stop. None named the joint you were already at. I also followed only the card from 14 awkward starts. Twelve got to the test or Force Analysis step. The other two reached the "too far apart" text, which already has its own way out.

**What falls and what stands:** `npm run probe -- first-crossing --design <file>`

| Bridge | What the probe printed |
|---|---|
| `road-only` | "NOT stable (mechanism)", "lose (vehicle_fell) after 0.55 s", "no member or anchor failed" |
| `one-triangle` | the same, 0.55 s, "no member or anchor failed" |
| `loose-tops` | "NOT stable (mechanism)", "lose (vehicle_fell) after 0.55 s", "no member or anchor failed", card "The tops of your triangles are loose" |
| `joined-1.5m` | "stable", "win (reached_goal) after 4.17 s" |
| `joined-half-metre` with a loose piece hanging from it | "NOT stable (mechanism)", but "first failure: M14 (wood) buckling at 100%" |
| Half a road | "lose (vehicle_fell) after 0.53 s", card "The road stops short of the bank" |
| `other-shape` (a triangle on only one road piece) | "stable", "win (reached_goal) after 4.17 s", $1,690 |
| No triangle on any road piece (new, section 7) | "stable", worst piece 28%, "win (reached_goal) after 4.17 s", $1,869 of $2,750 |
| Four joined triangles plus the stray leg of decision 5 | "NOT stable" (only the loose end), "win (reached_goal) after 4.18 s", $1,900 |

- The fifth row is why "not stable" isn't enough for "the road folded": there, a piece broke. The sixth is why the road must have been complete.
- `other-shape` and the bridge with no triangles both get "Triangles kept it from folding" today.

**The second trap (decision 5).** From (0, 0) to (0.5, 1.5): the card says "Now click 3.", and (0.5, 1.5) to (2, 0) is refused with "Max length 2.0 m". It's 2.12 m.

**Size (estimate).** `guide.ts` on its own, minified, grows from 4,660 to 5,109 bytes with every recommended answer. The game's flag and hiding Skip are extra. The whole file hasn't been built.

---

## 4. Exact wording (with the recommended answers)

"Click" and "press **Esc**" for a mouse; "tap" and "tap **Cancel**" for touch. A row without a touch text reads the same for both. {n} is the next useful point.

| When it shows | Old text | New text (mouse) | Touch |
|---|---|---|---|
| `triangles`, after a run where the road folded, Wood not chosen | The road needs holding up. Press **Wood**. | The road folded at its joints. Triangles will hold it up. Press **Wood**. | |
| The same, Build tool not on | The road needs holding up. Press **Build**. | The road folded at its joints. Triangles will hold it up. Press **Build**. | |
| `triangles`, no such run | The road needs holding up. Press **Wood**. (or **Build**) | *no change* | |
| `triangles`, Wood in hand | Make a triangle: click 1, 2 and 3. 0 of 4 done. | Make a triangle: click 1, 2 and 3. 0 of 4 triangles done. | Make a triangle: tap 1, 2 and 3. 0 of 4 triangles done. |
| `triangles`, going on | Now click 2. 1 of 4 done. (or 3) | Now click 2. 1 of 4 triangles done. (or 3) | Now tap 2. 1 of 4 triangles done. |
| `triangles`, laying from 2 with 1 next | Make a triangle: click 1, 2 and 3. 0 of 4 done. | Now click 1. 0 of 4 triangles done. | Now tap 1. 0 of 4 triangles done. |
| `triangles`, the piece starts where it doesn't help | Make a triangle: click 1, 2 and 3. 0 of 4 done. | Press **Esc**, then start at {n}. 0 of 4 triangles done. | Tap **Cancel**, then start at {n}. 0 of 4 triangles done. |
| `tops`, Wood not chosen | Now join the tops. Press **Wood**. | Join the tops so the triangles can't tip over. Press **Wood**. | |
| `tops`, Build tool not on | Now join the tops. Press **Build**. | Join the tops so the triangles can't tip over. Press **Build**. | |
| `tops`, Wood in hand | Now join the tops: click 1, 2, 3 and 4. | Join the tops so the triangles can't tip over: click 1, 2, 3 and 4. | Join the tops so the triangles can't tip over: tap 1, 2, 3 and 4. |
| `tops`, laying from 2 with 1 next | Now join the tops: click 1, 2, 3 and 4. | Now click 1. | Now tap 1. |
| `tops`, the piece starts where it doesn't help | Now join the tops: click 1, 2, 3 and 4. | Press **Esc**, then start at {n}. | Tap **Cancel**, then start at {n}. |
| Second line, in both "doesn't help" rows, no wood on the bridge yet | To stop laying wood, press **Esc**. | *none* | *none* |
| Second line, in both "doesn't help" rows, with wood on the bridge (always so in `tops`) | To stop laying wood, press **Esc**. | Want to start again? Press **Clear**. | Want to start again? Tap **Clear**. |
| `done`, every road piece has a triangle and the tops are joined | You built a bridge! Triangles kept it from folding. Press **Next level** to carry on. | *no change* | |
| `done`, any other bridge | the same | You built a bridge! Press **Next level** to carry on. | |

Every other text stays as it is.

---

## 5. Criteria

### Conventions
- `src/learning/guide.ts` stays DOM-free, and `guideStep`'s signature doesn't change.
- `LastResult` gains `fell?: boolean`: in that run a vehicle fell, and no piece or anchor broke. The game sets it when the run ends, from the run itself, not from a new analysis. `guideStep` checks that the tested road was complete, using `lastResult.design`. Left out, it means false.
- No new test IDs. `guide-skip` stays in the page but is hidden beside a win.
- **The next useful point** is the mark that would be `next` if you stopped laying now.

### Revised criteria
Each is marked "*Revised 2026-12-23 (onboarding review; the user agreed)*" in its file once you approve.

- **AC-M19-17** `[Logic]` (U1), revised. **The guide's steps follow the bridge you have.** The texts in section 4 replace the old ones, word for word. Also:
  - **Count.** "{done} of {road pieces} triangles done." It's still out of the road pieces you have, so a road of eight says "of 8". The done number stays below the total.
  - **"The road folded at its joints"** shows only in `triangles` before Wood is in hand, and only if in the last test on this visit the road was complete, the car fell and nothing broke. It's the old text if:
    - you haven't tested on this visit, or you've reloaded or left the level since;
    - the road you tested was incomplete;
    - a piece broke, even in an unstable bridge;
    - the bridge held but was over budget.
    - *Probed 2026-12-23:* section 3's table.
  - **"So the triangles can't tip over"** is in all three "join the tops" texts. "Too far apart to join" doesn't change, and still comes first.
  - **`done`** credits triangles only if the bridge that passed has one on every road piece, with the tops joined. That's the rule for "The triangles are done!" in `forces`. The rest of the card is the same.
    - *Probed 2026-12-23:* `other-shape` and section 7's new fixture win without meeting the rule.
  - "Skip is always there" becomes "**Skip** is there until you pass".

- **AC-M19-18** `[Browser]` + `[Logic]` (U1), revised. **The guide shows you where, and never gets in the way.**
  - **When the piece you're laying starts somewhere that doesn't help** (in `triangles` or `tops`), no mark is next until you stop it, as today. New: the card's main text says "Press **Esc**, then start at {n}." After a touch it's "Tap **Cancel**, then start at {n}."
    - {n} is the next useful point. It's on the bridge, it isn't always 1, and it's never the joint you're laying from.
    - Once you stop, that mark is next, and starting there puts you back on the way. This holds however you stop: Esc, the Cancel button, or clicking the start point again. Esc and Cancel take no wood away.
    - It holds wherever the piece starts: a road joint further on, a joint of your own, mid-air, or a numbered point whose sides are already done.
    - It holds after correct clicks too, when the triangle you just finished doesn't lead to the next one.
    - By touch, Cancel is outlined, as today.
  - **The second line** ("To stop laying wood, …") shows all the while wood is being laid, except when the main text already says how to stop. Then, if there's any wood on the bridge, it says "Want to start again? Press **Clear**." (touch: "Tap **Clear**."); with no wood on the bridge there's no second line. The piece being laid doesn't count as wood on the bridge.
    - Clear (`clear-design`) isn't outlined: it's an offer, not the next step. It works as today: it stops the piece, asks first, and can keep the road (AC-M8-24, AC-M13-10). Afterwards the card follows the bridge that's left.
  - **While you lay from a point and 1 is next,** the text is "Now click 1."
  - **Your own joint takes mark 2** only if a piece of wood (2 m) can reach it from both ends of the road piece. Otherwise mark 2 stays 1.5 m above the middle.
    - *Probed 2026-12-23:* a leg from (0, 0) to (0.5, 1.5), then the card followed from there → "win (reached_goal)", with the stray leg still on.
  - **Never stuck.** In `triangles` and `tops` with Wood in hand, on any bridge and from any start, either one mark is next, or the text says how to stop and names a mark that's next once you do.
  - **Skip** (`guide-skip`) is hidden beside the result of a pass. It's there in every other step, and beside a fall, "Close!" and "over budget". The finished card goes with the result panel, as today. You leave by Next level, Back to build, the replay or Levels.
  - The guide still places, tests and chooses nothing. You can ignore the card and place a piece anywhere.

- **AC-M19-21** `[Browser]` (AC-M13-01 and 03), revised. **It fits.** The rules and places don't change. They also cover the new texts:
  - "The road folded at its joints…", "Join the tops so…" (also with a hint open), both "start at {n}" texts (with the line about Clear), and both `done` texts beside the result.
  - Checked at 1280 × 720 and 1024 × 768, as now. 1280 × 720 is smaller than a 1366 × 768 laptop both ways, so that one is covered.
  - By touch, Skip is at least 44 × 44 px wherever it shows. Measure it before the win: afterwards it's hidden.
  - With four or eight road pieces, no new text is longer than today's longest (the `forces` text).

### New criteria
- **AC-M19-29** `[Browser]` (AC-M14-27). **Size.** The single file is at most **1,000 bytes** larger than M18b2 measured, and at most **371,000**. *Revised 2026-12-23 (the user agreed; was 370,000): M18b2 grew after its play-test and left 716 bytes.* AC-M18-57 and the older size targets of 370,000 go up with it. *The 1,000 is a target. The estimate is 700 to 900, to be measured in the build.*
- **AC-M19-30** `[Manual]`. **Your play-test of the guide fixes,** on a laptop and an iPad (section 8), before new players try it.

*CI time budget (estimate):* about 1.5 minutes of new tests: three browser tests at 15 to 30 seconds each, and logic tests under 5 seconds. No acceptance job gets near 20 minutes because of it.

---

## 6. Edge cases

| Case | What happens |
|---|---|
| **You press Clear while a piece is being laid** | The piece stops and Clear asks. "Clear the structure (keep the road)" goes back to `triangles` with "0 of 4 triangles done"; "Clear everything" goes back to `road`; Cancel leaves the bridge as it was, with a mark next |
| **Undo mid-step** | Undo also stops the piece you're laying (as today). The card goes back to what your bridge needs, with a mark next. It never says "Press Esc" with nothing being laid |
| **Erase mid-step** | Choosing Erase stops the piece too. The card says "Press **Build**." |
| **You erase a triangle later** | Back to `triangles`. "The road folded…" shows only if your last test was a fold |
| **Some triangles are done** | 1, 2 and 3 are on the leftmost road piece without one, so "start at 1" can be halfway along the bridge |
| **One leg is already there** | 1 to 2 laid: "start at 2". 3 to 2 laid: "start at 1" |
| **A joint of your own** | It takes mark 2 if one leg reaches it and wood can reach the other end. Starting from an unconnected joint gives "Press Esc, then start at…". If you go on anyway, the leg counts |
| **Drag to place** | The text can show while your finger is down. Lifting it ends the piece, and the normal text returns |
| **Mouse, but you press the Cancel button** | It works the same as Esc. The text says Esc, because that's the quicker way with a keyboard |
| **You switch between touch and mouse** | The words follow the last pointer used, as today |
| **Tops too far apart** | "{n} and {n+1} are too far apart…" wins over "start at {n}" |
| **`test`, `forces` and `retest` with wood being laid** | No change: they keep the "To stop laying wood" line |
| **Your own design with no road triangles wins** | "You built a bridge! Press **Next level** to carry on." No Skip |
| **You skipped the guide, then win** | No card, as today |
| **"Show me the guide" on a level you've passed, then you win again** | The same `done` card, with no Skip |
| **Saved data** | Nothing new is saved. `bridge-game.guide` and `bridge-game.progress` are unchanged |

---

## 7. Tests

**Approved tests that change.** They'd come as one patch, `tests/m19-updates/guide-fixes.patch`, based on `main` after M18b2. I ran `guide-step.test.ts` against the prototype: 13 of its 32 tests fail on the old words. With the words updated, only the two marked * need more.

| File | Change |
|---|---|
| `m19/support/guide-texts.ts` | The new texts |
| `m19/guide-step.test.ts` | `fell` in the contract; the folded, stuck and `done` cases. * "A piece started somewhere that doesn't help" now expects the new text, with no second line on a bare road and the line about Clear once there's wood. * "Your own top counts" uses a top at (1, 2), which can't be built (2.24 m), so it needs another height |
| the same, "the count never passes its total" | **It looks for "of 4 done", so it would pass without checking anything.** Update the pattern |
| `m19/guide-panel.spec.ts`, `guide-path.spec.ts`, `guide-once.spec.ts` | "The road folded…" after a real fall. The old text stays where a bridge is loaded without a test |
| `m19/guide-fit.spec.ts` | The new texts. **It measures Skip after the win, where it would now be hidden and quietly not checked,** so measure it earlier |
| `tests/integration/guided-level.test.ts` (not an approved test) | "Skip on 'done' hides it" goes, since there's no Skip there |

`m19/hint-wording`, `road-cards` and `m18/steel-road-cards` don't change: their similar sentences belong to hints and Explain. The size tests go from 370,000 to 371,000 (agreed 2026-12-23), in the patch.

**Approved files to mark once you approve:** `M19-usability.md` (AC-M19-17, 18 and 21, and the new IDs).

**New tests**
- **Logic:**
  - every row of section 4, mouse and touch;
  - every row of section 3's first table;
  - the line about Clear: shown only when the piece starts where it doesn't help and there's wood on the bridge; never on a bare road, and never with a mark next;
  - "never stuck" over made-up bridges and starts;
  - following only the card, from each awkward start, gets past `tops`;
  - the four cases where "folded" must not show.
- **Integration:** the game sets `fell` for a fold, and not when a piece breaks.
- **Browser:** start at the wrong joint in `triangles` and in `tops`, by mouse with Esc, and by touch with Cancel (two tests). One of them also presses Clear, keeps the road, and checks the card is back at "0 of 4 triangles done". A win with no road triangles: the text, and no Skip (one test).
- **New fixture:** a bridge that wins with no triangle on any road piece. It's `other-shape` without M15, plus a joint at (5, -1) joined to (4, 0), (6.5, -1.5) and (3, -1).

---

## 8. What to look for

**Your play-test (AC-M19-30)**
1. Lay the road, test it, go back. Does "The road folded at its joints" match what you saw?
2. Take Wood and start at the wrong joint on purpose, in the triangles and then the tops. Is it clear what to do, by mouse and by touch?
3. Miss 2 by one square. Can you get back on the way from the card alone?
4. Do the triangles from right to left. Does "Press Esc" feel helpful, or like nagging (decision 4)?
5. Leave a few bad pieces on the bridge and start in the wrong place again. Do you notice the line about Clear, and is it clear that you can keep the road?
6. Win. Does the card feel finished without Skip?

**The play-test with new players**
- Does anyone get stuck laying wood? What do they press first?
- Do they read "start at 1" as the mark on the bridge? No mark stands out at that moment, by design.
- Can they say afterwards why the tops need joining?
- Is "0 of 4 triangles done" understood?
- Does Force Analysis slow them down (review point 4)?

## 9. Found, but not proposed
- `retest` can say "Make your triangles taller" or "Try taller triangles" to a stable bridge that has none. It gives advice, not credit, so I left it.
- With decision 5 (a), a stray leg makes the finished bridge count as not stable. The card then goes from the tops to "Will it hold? Press **Test**", skipping Force Analysis. The bridge still wins.
