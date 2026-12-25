# The reviewer's second round: what we agree with, and what we don't

2026-12-25. About *Campaign UX feedback* and *Shared decisions* (`codex/campaign-sandbox-ux-review`, 734383d), with a look at *Sandbox UX feedback* for overlaps. Checked against `main` 9209742, by reading the code and by trying all six fixes in a throwaway version.
**Nothing is built, and no approved criterion has changed.** Drafts: [criteria](../acceptance/M23-clear-and-honest.md) · [size plan](2026-12-size-plan.md) · [observation sheet](2026-12-player-observation-sheet.md) · [mock-ups brief](force-analysis-toolbar-design-prompt.md).

## In short
The advice is good and we take most of it. We disagree on five points, and found five things it missed.

## Where we disagree
1. **Suggesting a middle joint after "Max length".** Choosing the spot is choosing the design: on level 4, where to join the lower supports is a large part of the puzzle. We draw **how far you can reach**, the same circle whatever you're building, and you pick the spot.
2. **"Keep this mark" in Build.** You took marks out of Build because they gave answers away. One mark that you ask for, on the piece you already saw break, is milder. But the outline is easy to remember for the few seconds it takes to go back. **Watch new players first** (the sheet asks); mocked up only as an option.
3. **Reviewing hint 1 separately from showing hint 2, in the strip.** Going back to Build already shows hint 1. A second button would crowd the strip. One button that says exactly what it will do is enough.
4. **"Experiment with this bridge" as the button's words.** On the iPad it makes a third row and the panel 49 px taller. **"Try it in the sandbox"** fits on the second row and adds nothing in the usual case.
5. **Its size total.** It stops at 579,500 and leaves out M17b, the toolbar and this work. Ours goes to about 606,000.

## Already done, or already decided
- After a refused piece, your start is kept already if you click or tap. What was missing is what to do next.
- The engineer's gap already counts from your best. Only its words were unclear when this pass was dearer.
- Hints 3 and 4 already come only after a question.
- Undo, Fit view, the grid and Help in the toolbar: settled with you, so the toolbar round keeps them.
- Its rules for "Experiment" match what we'd told the sandbox chat.

## The dependencies it named, checked
All real. **AC-M23-49, AC-M17-37 and AC-M20-34 were missing from our first list;** they're in now. Running today's tests on the rough version found more: **AC-M6-13** (two star targets), **AC-M12-02** (the label), AC-M23-15 and 35 (Help's words). AC-M23-45 and 48 don't change.

## What it missed
1. **By touch, the price would never show to someone who taps:** there's no preview then. The draft adds a label by your start.
2. **With a slack cable, three screens blame two different things** (level 6).
3. **When nothing broke, Where says "Look for the reddest pieces".** But red in Force Analysis means squeezed, and with nothing broken it doesn't show the cause.
4. **After a refused drag, your start is dropped** (AC-M12-07), and dragging is the natural way on an iPad. The draft leaves that rule alone, and keeps the message and the circle on the screen until you press again.
5. **With Mirror, you only learn that the other half can't go there after you press.** The new price check finds it before.

## Protecting discovery
- After a second fall you now get hint 1, not both. On most levels hint 1 says how to start and hint 2 says what to do.
- **Level 3's hint 2 still gives the answer:** "use it only in the middle of the top". Suggested instead: *"Wood along the top can't take the squeeze here. Steel is stronger but costs more, so use it only where wood isn't enough."* You then find the place yourself, in the test or in Force Analysis. That changes AC-M19-10's approved words, so it's a decision for you. *(The world levels' second hints are close to full plans too. They're hard, and we'd leave them until people have played them.)*
- No new text names a piece, a place or a number to build. Help's pictures are of no level's answer.
- The first view of Force Analysis may point to one piece at most (it's in the mock-ups' brief).

## The victory screen, with the sandbox
Tried in the real game: [picture](../design/clear-and-honest/02-victory.jpg). **Proposed split:** the campaign owns the panel, when the button shows, and coming back; the sandbox owns the button's place, the copy and everything after. Proposed rules: not on level 1 until level 2 is passed; then on every pass, with or without help; never after a fall or over budget; it opens the bridge you just saw, as a copy; Back returns to the same result and awards nothing again. **The sandbox chat agrees with all of it (2026-12-25), the short label included,** and will use this panel in its next mock-ups. It isn't final until you agree.

| Panel height, level 2 | No button | "Try it in the sandbox" | "Experiment with this bridge" |
|---|---|---|---|
| iPad: badge, then an unlock | 109 px | 109 | 158 |
| iPad: the tallest, engineer's line and 4 hints | 141 px | 158 | 158 |
| Laptop: badge, then an unlock | 90 px | 90 | 111 |

Still to check: a tall bridge, low supports, a bought pier, a world level with its card, and a pass with help.

## Force Analysis and the toolbar: my view of the mock-ups
The options and all 13 pictures: [options.md](../design/force-analysis/options.md). I agree with its recommendations, **except one**.

- **Force Analysis: option B,** the whole bridge in the test's colours, with one piece picked, a scale and one sentence. Today's detail is one press away, under All the forces, and the game remembers if you use it.
- **Does it give the answer?** It shows no more than today, which already opens on the worst case for the whole crossing. But it's **easier to read off**: on level 3, red is close to the list of pieces to change, before you've even tested. Option A hides that, at the cost of tapping piece by piece. If discovery matters more to you than comparing, choose A. I still lean to B, because colours were the one part players said helped.
- **Where I disagree: leave out the "Hardest piece" button.** Change a piece, press it, change the next: that solves a level without thinking. You can still tap any piece you see.
- **After a fall, B must show the colours the test showed,** not worked-out ones, until you change something. In the pictures one piece differs.
- **One meaning for red undoes two things you approved:** blue for pulled with red for squeezed (AC-M19-14), and the Scaled colours (design decision 8). I think it's right: red can't mean both "squeezed" and "about to break". The words tension and compression stay for engineers.
- **Toolbar:** we suggested option 1. *The user turned down both options (2026-12-25) and is working on it.*
- Not checked by anyone: other levels than 1 and 3, colour-blind players, a real iPad, a screen reader.
