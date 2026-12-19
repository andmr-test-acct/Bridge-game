# Stone arch: knowing the arch is good, and the pull idea

Reviewed 2026-12-19 on the M18a2 build (branch `claude/optimistic-einstein-rob42w`), by driving the real game at 1280 × 800. Hints, the guide and the stone look are out of scope (covered in `m18a2-stone-look.md` and elsewhere). Byte figures are estimates for the single file (318,830 now, 319,000 target, limit 370,143); text costs about its length. Nothing here is built.

Screenshots in `docs/design/mockups/`: `m18-help-04-naive-card.jpg` (naive ring, after Test, Explain open) and `m18-help-05-force-analysis.jpg` (Force Analysis on the reference).

## What I saw

### A failed naive arch (road, ring and posts, no diagonals)
- The result panel says: "Stone member M13 failed in tension at 101% of capacity when the car was at 0% of the span." The car is not on the bridge yet, so your own weight broke it. Nothing says that.
- Explain opens the card **"Part of the bridge can fold"**. It lists all 13 joints as free to move and says "Triangles can't fold ... Triangulate it: add a diagonal across each square". This is the same card a wood truss gets. It never says "stone", and it does not say which panels.
- This is where your mental block shows. You expect curved blocks leaning on each other; the card says triangles. The two ideas never meet. A real arch has stone filling above the ring that stops it changing shape when a load sits on one side. In this game the diagonals do that job, and no text says so.
- Good: the first failed piece gets a yellow ring, so you can see where it broke.
- The other card, "Stone is weak when pulled" (AC-M18-12), is nearer the mark ("A stone bridge works by its shape") but does not say what to change.

### Force Analysis on the reference
- Good: the ring is clearly red (squeezed), green arrows show the thrust onto both ledges, and "Darkest = 62% of capacity" tells you how hard the worst piece works.
- Bad 1: **the stone diagonals near the banks are blue (pulled).** You can see stone being pulled, which is the thing you were told it does not like. The legend says only "Tension, Compression, Slack". Nothing says "a little blue stone is allowed".
- Bad 2: the road is also red and blue in places, and the posts are pale. You cannot pick out "the arch" from "the truss".
- Bad 3: no sentence says how the stone is doing. The explainer under the bar is one long paragraph about the car, and it is cut off at the right edge at 1280 px.
- Bad 4: the arch is very shallow (it rises 1.5 m in 6 m, with joints only 0.25 m apart in height near the top). It looks like a slightly bent beam, not a tall arch. The right answer does not match the picture in your head.
- So you can tell a working arch is mostly red. You cannot tell which blue pieces are fine, or how close to the limit they are.

### Ranked
- **Major.** The fold card says "triangulate" with no stone sentence, and contradicts your picture of a stone bridge.
- **Major.** Force Analysis does not separate stone squeezed from stone pulled and still allowed.
- **Minor.** No line says how much spare there is once you pass.
- **Minor.** Neither failure message says "your own weight" for a 0% failure.
- **Polish.** The explainer line is cut off at 1280 px.

## B. Showing "the arch is good" and what to change
All keep tension blue and compression red.
1. **Stone line in the Force Analysis legend** (stone levels only): "Stone: red is squeezed (good). Blue stone is pulled; its limit here is low." One row under the legend. About +250 bytes and one CSS rule. It answers "is that blue OK?". Risk: crowding on a narrow screen.
2. **Stone summary in the explainer** (stone levels only): "Stone: 20 pieces, 14 squeezed, 6 pulled, most pulled 59% of its limit." The forces and capacities already exist. About +500 bytes. Best "is it good" signal. Risk: more numbers; show it only when something is pulled.
3. **A line on the pass panel:** "Stone pulled at most 59% of its limit." About +250 bytes. Teaches that pull has a budget.
4. **A stone line on the fold card:** "In a stone arch, the diagonals stand for the stone filling above the ring. They stop the ring changing shape when the car is on one side." About +200 bytes. A text variant, not a new rule; it needs a dated revision of AC-M18-12.
5. **Dim road and posts in Force Analysis** so only the stone shows. About +600 bytes and a toggle. Clean, but new UI; not now.

## The pull idea: two wordings
Use in the stone cards, the card text and `why` only where they say "pulled".
1. **Mortar and weight:** "Mortar and the weight of the road press the blocks together, so a stone piece can take a small pull. Not much: aim to keep the stone squeezed." Easy to picture. Cost: it sounds like a claim about real stone, and it is a stand-in. If a bending milestone follows, it has to change. About +150 bytes.
2. **Rule of thumb with colours:** "In this game, stone can take a small pull, but its limit is low. In Force Analysis, red stone is squeezed and happy; blue stone is stretched. Keep the blue pieces few and short." Honest and actionable, and tied to colours you already see. About +160 bytes.
- Recommended: **2**. It does not pretend to explain real mortar, and it tells you what to check.
- A third path, "avoid the word": "Stone is strong when squeezed. Shape the bridge so the load squeezes it." It is shorter, but hides a rule you need, because the reference is only legal because some diagonals are pulled a little. Use it only in the opening line, never in the failure card.

## C. Aids that show the shape
| Idea | How it looks | New UI | Gives the answer away? | Bytes |
|---|---|---|---|---|
| Ring line | A pale dashed curve, ledge to ledge, through the ring heights | A toggle; reuse the guide's dashed style | Fully. It is the guide drawn earlier | ~700 |
| Ring dots | Seven small dots at the joint spots, no line, no posts | Reuse guide code, new data | Mostly: where to click, not the bracing | ~500 |
| "Start from a ring" | A button loads road and ring; you add posts and diagonals | One button, like `solution-load` | Gives the hardest part, keeps the bracing puzzle; count it as a hint used | ~900 |
| Worked example you drag in | A translucent copy you drag and drop | Large: new gesture on touch | Fully | 2,500+ |
- A **ring line** also helps with precision: it is a curve to follow. But it is close to the existing guide, so it adds little beyond moving it earlier.
- The **ring dots** give the best effect for the size: you see where, not how.
- The **template** fits the hint ladder (a hint step before the full answer). It is the fallback if dots are not enough.
- I do not recommend the **drag-in example**: biggest cost, a new touch gesture, and it removes the puzzle.
- A related fact for the grid lever: the snap starts at 1 m on this level (button "Grid 1 m"), though the ring needs heights in 0.25 m steps. The level's `gridSpacing` 0.5 only feeds the checks, not the snap. Ring dots would show the 0.25 m positions that have no grid line.

## Recommended combination
- **B1, B3 and B4** (about +700 bytes): a legend line, a pass-panel line, and the stone sentence on the fold card.
- **Pull wording 2** in the stone cards (about +160 bytes, partly replacing existing text).
- **Ring dots** as a step before the guide (about +500 bytes), only if the hint review does not already cover where to click.
- Skip the drag-in example. Keep the template in reserve.
- Total about +1.4 KB with dots, about +0.9 KB without: past the 319,000 target either way, inside the 370,143 limit.

## Questions for you
1. Pull wording 1 (mortar), 2 (rule of thumb with colours), or the shorter "avoid the word" in the opening line only?
2. May the Force Analysis legend and pass panel gain a stone line (a dated revision to AC-M18-12 and AC-M18-13)?
3. Ring dots, the "start from a ring" template, or neither?
4. Should the Stone arch open with a finer snap? I have not probed changing it.
