# Response to the visual design and onboarding reviews (2026-12-23)

**Status: agreed by the user on 2026-12-23**, after a joint message from the reviewer and the user. Exact criteria still come back for approval with each slice, and M20c needs one more design round first. The "New requests" in section 7 are waiting for the user's review.

**Mock-ups** (in `docs/design/mockups/`): `m20-toolbar-laptop.jpg`, `m20-toolbar-ipad.jpg` (with the grid menu open), `m20-toolbar.png` (the awkward states) and `m20-opening.jpg`. The `.html` files beside them open in a browser and let you switch between states.

**The handoff is a day behind `main`:** it was written before M19b2 merged. M19 is now closed, the single file is 361,887 bytes, and the limit is already 410,000 (not "17 KB left").

## 1. What to adopt, change or reject

| Proposal | Verdict | Why, and what changes |
|---|---|---|
| Resize bug | **Done** | Fixed on `claude/modest-pasteur-46ep1k`, with a test that fails without the fix |
| Toolbar B1 or B2 | **B2's grouping, B1's outlines** | Section 2 |
| Grid moved away | **Adopt** | In a small menu on Fit view. Section 2 |
| Spending bar | **Adopt** | Grape, never amber or green: those colours mean stress. Over budget: red text, stripes and "Over budget by $X" |
| Compact hint panel | **Change** | Keep it in its place at the left, but only as tall as its text. The review's floating card sits over the bank, where you build. It still grows downwards and scrolls, so nothing jumps |
| Single Test bar | **Change** | One row in place of the greyed-out toolbar. The bridge stays exactly where it was. **Reset** goes: it already does what "Back to build" does. Pause and Play become one button |
| Win screen | **Change** | Add your best cost, and the next level's name on the button. Keep the panel at the bottom: the review's card is about 270 px tall (our limit is 200) and would cover piers. Keep the star targets. Keep "Back to build", not "Improve" |
| Hidden locked levels | **Adopt** | Number and padlock only, also for screen readers. A locked collection becomes one row with its progress: nine identical padlocks tell you nothing and wouldn't fit without scrolling |
| Level pictures | **Adopt** | Drawn by the game from each unlocked level's own empty scene, so no image files |
| Opening screen | **Adopt the collage, drawn in code** | Section 3 |
| "Opens on level select" | **No bug found** | A fresh start and a reload both open the menu. Only the Levels button in a level goes straight to the list, which is what the review asks for |
| Heading font | **Reject for now** | Extra weight for little gain. The title can be drawn with what's there |

### The onboarding review
All five points are fair. The first is a real trap.

| Point | Verdict | Notes |
|---|---|---|
| 1. Starting at the wrong joint | **Adopt first** | Reproduced. It also happens when joining the tops (step 4), which the review didn't test. The text becomes "Press **Esc**, then start at 1." (touch: "Tap **Cancel**…"). The number must be the next useful point: it isn't always 1 |
| 2. "1 of 4 triangles done" | **Adopt** | |
| 3. Say why | **Adopt, with a condition** | "The road folded at its joints" only after a fall: you can add wood without testing first. "Join the tops so the triangles can't tip over" is right: probed on 2026-12-22, loose tops do fall |
| 4. Make Force Analysis quieter | **Wait for the play-test** | You chose this step on purpose (M19b, Q4). New players will show whether it slows them down |
| 5. Finish cleanly | **Adopt** | No Skip after a win. Praise triangles only if the bridge has them |

## 2. The toolbar and the grid

![Laptop](../design/mockups/m20-toolbar-laptop.jpg)

![iPad, with the grid menu open](../design/mockups/m20-toolbar-ipad.jpg)

![Over budget, the sandbox and a world level, on both](../design/mockups/m20-toolbar.png)

- **Row 1:** Levels, the title, Undo, Redo, Clear, Fit view with the grid menu; then Force Analysis, Hint, Speed and a large Test at the right.
- **Row 2:** Build, Select, Erase; the materials; Lay road, Mirror, Cancel's reserved place; then the budget at the right, under Test.
- **Why this mix:** B2 puts the things you use together side by side. B1 keeps our approved outlined buttons; B2's pale ones would undo M14.
- **It's no taller than today:** 84 px on a laptop and 104 px on the iPad. The review's versions are about 110 and 116 px, over the approved limits of 96 and 104 (AC-M13-01), and would take space from the scene. Laptop buttons still grow from 24 to 32 px.
- **Checked in the mock-up** at 1366, 1180 and 1024 px, in our widest test font: over budget, $99,999 with 999 members, Cancel showing, the sandbox's vehicle picker and a world level. Everything fits, and iPad buttons are at least 44 × 44 px. Only "Covered wooden truss" is cut short, so long names need a second line or smaller text.
- **The review's mock-ups leave out two things:** Cancel's place, and the sandbox's vehicle picker. The picker can use Hint's place, because the sandbox has no hints.

**The grid:** an arrow joined to Fit view opens 0.25, 0.5 and 1 m. Fit view stays one tap, and **G** still works. The arrow shows the size whenever it isn't 0.5 m, in a fixed width, so nothing moves.

**When to introduce it** (*agreed 2026-12-23*): at the **Stone arch**, the first level that opens on 0.25 m. Nothing about it in the first ten levels. The Stone arch gets a brief message, shown once: "This level starts with a finer **0.25 m grid**. You can change it with the arrow beside **Fit view**." The Stone viaduct gets only a short reminder. Players can start building without opening the menu. (This response first named the Stone viaduct, overlooking that the Stone arch comes first and opens on 0.25 m too.)

## 3. The opening screen

![Opening](../design/mockups/m20-opening.jpg)

**Recommended: draw the collage in code, in the game's own flat style.** *Agreed 2026-12-23:* **the opening is always Morning. Golden Hour goes on the level select, once all ten main levels are passed;** until then the level select is Morning too. The layout stays the same: only the scenery and decorative colours change, and the cards stay readable. It's worked out from saved progress, so players who already qualify get it. Levels and the sandbox keep their own scenery. There's no theme setting.

| | The paintings | Drawn in code |
|---|---|---|
| Size | About 100 to 190 KB each at laptop size (70 to 280 KB across the sizes and qualities tried) | **7 KB for both**, before the title and buttons |
| iPad shape | Needs a second painting | The same drawing adjusts |
| Look | Richer, but a jump in style when the level opens | Plainer, and matches the levels |
| Title and buttons | Painted in, so they need removing | Real text and buttons |
| New name at launch | Repaint | Change the text |

- **The honest cost:** it's plainer than the paintings. The mock-up is a first pass; I'd give it one proper design round (rocks, trees, the title's shape) before judging.
- **Morning first,** because level 1 is a morning meadow.
- **The left-hand bridge** is a suspension bridge in my version. The review's cable span between cliffs gives away the idea of level 6.
- **Buttons:** Play and Sandbox for a new player. With saved progress: **Continue** (your next level), Choose a level, Sandbox. No timer or intro.
- **How:** one inline SVG, built when the menu opens (5 to 19 ms here) and removed when you leave. It never runs during a level. No looping animation at first.

## 4. Grouping and order

| Order | Work | Why here |
|---|---|---|
| Now | **Resize fix** | Goes in on its own, before M18b2 (the user, 2026-12-23) |
| 1 | **M18b2** (the train) is built, while M20a is planned on paper | Agreed 2026-12-23. No redesign code before this |
| 2 | **Guide fixes:** onboarding points 1, 2, 3 and 5 | Agreed 2026-12-23: after M18b2 |
| 3 | **Play-test with new players**, on today's toolbar | Agreed 2026-12-23: waits for the guide fixes. Gives us something to compare with |
| 4 | **M20a:** toolbar, budget, grid | Uses what the play-test shows |
| 5 | **M20b:** Test bar, win panel, hint height | |
| 6 | **M18c** (three levels) | |
| 7 | **M20c:** opening, hidden levels, level pictures | A natural pause before M18d, the riskiest part of M18 |
| 8 | M18d1, M18d2, then M17, as now (the replay fix went in on 2026-12-23, #88) | |

This differs from the handoff in one way: **M18b2 goes before the toolbar**, not after both gameplay slices. The user agreed on 2026-12-23.

## 5. What it affects

**Approved criteria that would need a dated change** (IDs stay the same; exact wording comes to you with each slice):

| Slice | Criteria |
|---|---|
| Guide fixes | AC-M19-17 and 18 (texts, Skip after a win) |
| M20a | AC-M13-03, AC-M19-06 and 08 (where controls sit), AC-M19-04 (the grid button), AC-M14-31 (button height; Undo, Redo and Clear without a border), AC-M14-33 (new icons), AC-M3-11 (the budget) |
| M20b | AC-M13-03 (the toolbar stays in Test mode today), AC-M13-05 (hint panel height), AC-M6-13 (Reset, best cost) |
| M20c | AC-M6-06 (Continue), AC-M6-08 and AC-M18-04 (names of locked levels) |

- **Tests:** keep every control's test ID. Test appears in 50 test files and the result panel in 51, so renaming would be costly; moving them isn't. The grid button is in 12 files, and those need changing.
- **The guide** highlights controls by ID, so it follows them to their new places. Its card needs a fresh fit check.
- **File size (estimates, except the opening's 7 KB):** M20a 3 to 5 KB, M20b 2 to 3 KB, M20c 10 to 14 KB. With M18 finished (391,000 to 396,000 bytes) that comes to about 406,000 to 418,000. I'd raise the limit once, to **430,000**, when M20c is planned. Each slice keeps its own lower target.
- **Speed:** no change while building or testing. Level pictures are drawn once and kept; M20c needs a time limit for that, measured on a real iPad.
- **Not touched:** physics, scoring, stars, unlocking, replay and the save format. The best cost is already saved; the win panel only has to read the old one before it's replaced. It counts unassisted passes only, as now.

## 6. Decisions (the user, 2026-12-23)
1. **Toolbar:** the mix in section 2, with room for long level names on the iPad and more space between Test and the budget.
2. **Opening and level select:** as in section 3.
3. **Order:** resize fix (PR #89), M18b2, guide fixes (points 1, 2, 3 and 5), then the play-test, then the toolbar. The play-test waits for the guide fixes.
4. **M18b2 comes before all of the redesign.** M20a is planned on paper meanwhile.
5. **Size limit:** 430,000 bytes, set when M20c is planned. Each slice keeps its own lower target.
6. **Grid message:** as in section 2.

## 7. New requests (from the joint message; the user will review them)
- **One more design round before M20c is final:** the Morning opening for new and returning players, and the level select in both lights, on laptop and iPad. More character in the title, more depth in the rocks and trees, and a truck that's easier to see against the truss (keep it low enough that its top shows). For the left-hand bridge, something players could plausibly build that doesn't give a puzzle away.
- **Continue** when every available level is complete: show what it does.
- **Tests:** level pictures timed on a real iPad; the level select at eight, nine and ten levels passed, also after a reload; players can find the grid menu by mouse and by touch; the guide rechecked at both toolbar heights.
