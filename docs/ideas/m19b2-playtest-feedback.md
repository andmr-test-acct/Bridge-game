# M19b2 play-test feedback (the user, 2026-12-23): brief for the planning chat

Build played: branch `claude/bridge-m19b2-build` (single file 356,876 bytes). Nothing below is changed yet. AC-M19-17 and 18
are approved and their texts are tested word for word, so changes need dated revisions and new failing tests first.

## The feedback, and what's behind it
1. **"The instructions are off on the side and nothing says we need to follow it."** The panel sits where the level note was
   and looks much like it, apart from an orange border. No heading says what it is.
2. **"The instructions are still technical."** The texts are AC-M19-17's; step 5 is the user's own wording of 2026-12-22.
3. **"When placing wood, it's not clear where to start."** Only the triangle tops are ringed (as AC-M19-18 says). The
   support and road joint you click first and third aren't marked.
4. **"A new user needs to be told to press Escape or Test to stop laying wood."** The chain carries on after the last
   triangle (AC-M13-07). The next click, on the first top, tries a piece from the right support and is refused as too long.
   On touch there's no Esc: the toolbar's Cancel does it.
5. **"After a failed test ... it's not clear what they should do."** The guide shows the next *building* step ("Choose
   Wood") while Wood is disabled, and outlines nothing. Only "Close!" (which outlines Explain) was specified for a result.

## Recommendations (to decide)
1. **Make it look like something to follow.** (a, recommended) A heading "Let's build your first bridge", a plain
   instruction in larger type, a gently pulsing outline on the next thing to press (still with reduced motion), and the card
   nearer the bridge, not in the rail. (b) The same, left in the rail. (c) A welcome card first: "Show me how" / "I'll work
   it out". Worth a design-reviewer mock-up before choosing; AC-M19-21 (covers no toolbar control) still applies.
2. **Plainer words.** A first draft to react to (mouse; touch says "tap"):

   | Step | Now | Draft |
   |---|---|---|
   | road | First, a road. Press Lay road. | Your car needs a road. Press **Lay road**. |
   | test | Will it hold? Press Test and see. | Will it hold? Press **Test** to find out. |
   | triangles | The road folded, because nothing holds it up. Choose Wood. Click the left support, ... | The road needs holding up. Press **Wood**, then click 1, 2 and 3. |
   | tops | Now join the tops of the triangles, from left to right. | Nearly there. Click the tops one after another to join them. |
   | forces | It won't fold now. Before you test it, if you want to know how much stress ... | It stands up! Want to see which pieces work hardest? Press **Force Analysis**. Or press **Test**. |
   | retest | Now press Test again. | Now press **Test**. |
   | after a fall (new) | (the building step) | The car fell. That's normal! Press **Back to build**. |

3. **Mark all three points,** numbered 1, 2, 3, with the next one to click highlighted. Moves on as you click.
4. **End the chain for them** when a step finishes (all four triangles; tops joined), and say how to stop: "Press Esc" /
   "Tap Cancel". Both recommended. Check against "Nothing is placed, tested or chosen for you".
5. **A step of its own while a result shows:** "Press Back to build", with that button outlined. For "Close!", pick one of
   Explain or Back to build to point at.

## Also to settle in the same pass
- **Size:** 22 bytes spare of 356,898. These changes need a new limit (guess: 1 to 2 KB more; suggest 359,000; the overall
  limit is 370,143).
- **AC-M19-21's iPad walk fails:** `guide-fit.spec.ts` taps (4, 0.5) on the 0.5 m bridge, within a finger of joint J2 at
  1024 x 768, so the joint is picked. Proposed: inspect on `joined-1.5m` first, then load the 0.5 m one (tried on a
  temporary copy: passes).
- **AC-M14-30 fails on all three sizes** (`m14/chrome-panels.spec.ts`, not in slice5's list): "Show me again" sits under
  First crossing's level note (AC-M19-19), so the hint panel is 36 px lower than recorded. Proposed: that test hides
  `guide-again` before measuring (tried on a temporary copy: all pass). Or move the button, if the redesign does.
- The `triangles` text says "of {road pieces}", not "of 4" (a hand-laid road of short pieces). Confirm or revert.
- With one road piece laid by hand, step 1 says "Press Lay road" while it's greyed out.
- The fresh-player test (P1) should wait for these changes.
