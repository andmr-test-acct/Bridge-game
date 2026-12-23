# M18c brought up to date (agreed 2026-12-23)

For AC-M18-28 to 32. **Agreed 2026-12-23: the user agreed to all eight recommendations** (section 7). The criteria now have them. "Checked" quotes `npm run probe` and `optimize-level` on 2026-12-23, on three draft levels in a scratch copy of today's game.

**In short:** the three levels still work, and every reference design gives the figures in the criteria. Six things need a decision: two budgets, one span on a card, a cut-off label, a cut-off stamp, a level that locks again, and the file size.

## 1. The words, as the player reads them
They live in one file, `tests/fixtures/m18/wording-c.json`. They follow the rules at the top of `m19b-hint-wording.md`.

### Covered wooden truss

**Under the title:** Wood only, and a truck. Build above the road, as on a covered bridge.

| | Hint | Why? |
|---|---|---|
| 1 | Build two rows of wood triangles above the road, one on top of the other. One row isn't tall enough here: its top gets crushed under the truck. | Wood pieces are 2 m at most, so a single row can't be tall enough. A taller frame of triangles, called a truss, is squeezed less. |
| 2 | Put a joint every 1 m along the road, and again 1.5 m and 3 m above it. Join them with uprights and rows of wood, then add one sloping piece to every four-sided gap. | Four-sided gaps fold; sloping pieces stop them. With joints 1 m apart, no sloping piece is longer than 2 m. |

**Why this works** (after the solution): Wood pieces are short, so one row of triangles can't be tall enough for a truck. Two rows make a taller bridge: its top is squeezed less and its bottom is pulled less. A real covered bridge has a roof as well, to keep the wood dry.

*Checked:* One row 1.5 m high: 141%, falls ("A member was crushed"). One row 1.7 m high: 126%, falls. One row with joints every 0.5 m, 1.75 m and 1.9 m high: 137% and 128%, falls. Two rows (the reference): 69%, wins, robust; the sloping pieces can lean either way (70 to 71%). No sloping pieces, or none in the top row: "NOT stable (mechanism)".

**Card:** **Cornish–Windsor Covered Bridge**, New Hampshire and Vermont, USA · built 1866 · 137 m long, two spans
- About: It joins two states across the Connecticut River, and cost $9,000 to build. People paid a toll to cross it until 1943.
- Why this structure works: The roof keeps rain off the wooden truss. An uncovered wooden bridge may last only about 20 years; a covered one can last over 100.
- More like this: Kapellbrücke, Switzerland, McConnell's Mill Covered Bridge, USA
- Link: https://en.wikipedia.org/wiki/Cornish%E2%80%93Windsor_Covered_Bridge

### Tied arch

**Under the title:** Soft ground: the banks, and the ledges below, can't take much push.

| | Hint | Why? |
|---|---|---|
| 1 | The ground is soft here. An arch pushes outwards at its feet, so one built on the low supports tears them out. Build your arch above the road instead. | A steel arch on the low supports asks them for 170% of what they can hold. |
| 2 | Run a steel arch from one end of the road to the other: 1.5 m up after the first 2 m, and 3.5 m up in the middle. Hang the road from it on steel uprights, and add one sloping piece to every four-sided gap. | The road joins the arch's two feet and stops them spreading, so the ground only has to hold the weight. If the arch starts too low, the road is pulled apart. |

**Why this works** (after the solution): An arch pushes outwards at its feet, and soft ground can't hold that push. Here the road ties the two feet together and is pulled tight instead, so the ground only has to hold the bridge up. That's why it's called a tied arch.

*Checked:* Steel arch on the low supports: anchor A4 at 170%, A3 pulls out after 0.61 s. The reference: 87%, wins, robust. First joint 1 m up instead of 1.5 m: the road is pulled apart (103%), "The road was overloaded". One sloping piece missing: "NOT stable (mechanism)". All in wood: 208%, falls.

**Card:** **Fremont Bridge**, Portland, Oregon, USA · opened 1973 · longest span 383 m
- About: The middle of its arch came by barge, and 32 hydraulic jacks lifted it 52 m into place. At the time, Guinness listed it as the heaviest lift ever completed.
- Why this structure works: A tied arch's outward push is carried by a tie joining its ends, not by the ground, so it can stand on soft soil.
- More like this: Fort Pitt Bridge, USA
- Link: https://en.wikipedia.org/wiki/Fremont_Bridge_(Portland,_Oregon)

### Steel arch

**Under the title:** A deep gorge with solid rock walls. The heavy truck must cross.

| | Hint | Why? |
|---|---|---|
| 1 | The rock walls can take a big push, so build a steel arch from one low support to the other, under the road. One curve on its own folds: build two, one above the other. | The arch turns the truck's weight into a push on the rock. A single curve with posts has nothing to stop it changing shape. |
| 2 | Start both curves at the low supports and keep them about 2 m apart. Join them with uprights, and add one sloping piece to every four-sided gap. Then stand steel posts on the top curve to hold up the road. | Triangles between the curves keep the arch in shape. Steel can do this because it holds as well pulled as squeezed; stone would snap. |

**Why this works** (after the solution): The arch turns the truck's weight into a push on the rock walls. Steel holds as well pulled as squeezed, so two curves with triangles between them make one stiff arch, twice as long as the stone one and strong enough for a heavy truck.

*Checked:* One curve with posts: "NOT stable (mechanism)". Two curves drawn only from hint 2, always 2 m apart: 69% and 75%, wins, robust. No sloping pieces, or no posts: "NOT stable (mechanism)". One sloping piece missing: 199%, falls. The stone arch spans 12 m, this one 24 m.

**Card:** **Sydney Harbour Bridge**, Sydney, Australia · opened 1932 · arch span 504 m
- About: It was built out from both shores, with steel cables holding back each half, until the two met in 1930. Six million rivets hold it together.
- Why this structure works: Its arch is a pair of steel trusses. An arch pushes outwards at both ends, so the foundations on each shore are angled to hold that push.
- More like this: Hell Gate Bridge, USA, Bayonne Bridge, USA
- Link: https://en.wikipedia.org/wiki/Sydney_Harbour_Bridge

**Where the card facts come from:** `m18-bridge-facts.md`, "Fifth reading". The Sydney Harbour Bridge's "why" and "more" now have sources, so that ship blocker is closed once you confirm the wording. Its "why" joins two pages: Sydney's says the foundations are angled, and the arch bridge page says why an arch needs that.

**The drawings** (1,394, 1,330 and 1,799 bytes; the limit is 2,048): in the Bridge book in `docs/design/mockups/m18c-book.jpg`. The drawings themselves are in the three drafts, `tests/fixtures/m18/<id>-draft.json`.

## 2. The criteria beside today's game

| Point | Criteria (2026-12-18) | Today | Proposal |
|---|---|---|---|
| Covered wooden truss: reference | $8,634, 69%, 7.33 s, robust | The same | None |
| Its best design | $7,462 (that design wasn't kept) | **$7,285** (seed 2; seed 1 $7,467) | Budget $10,900 → **$10,650**, ★★ $9,370 → **$9,150**, ★★★ $7,830 → **$7,640**. The reference still earns ★★ |
| Tied arch: reference, wrong attempt | $12,786, 87%; $13,891, 170% | The same | None |
| Its best design and budget | $11,966; $17,200 / $14,880 / $12,560 | The same | None |
| Its lesson check (soil against rock) | $10,153 on rock: +17.9% | **$9,974** on rock: **+20%**, passes | Use the new design. The optimiser finds it from the low arch, so the check is safer than before |
| Steel arch: reference, wrong attempt | $20,027, 72%, 10.5 s; $9,303, folds | The same | None |
| Its best design | $17,950 (that design wasn't kept) | **$17,772** (seed 2; seed 1 $17,838) | Budget $25,350 → **$25,100**, ★★ $22,100 → **$21,880**, ★★★ $18,840 → **$18,660**. The reference still earns ★★, and the $18,488 rib ★★★ |
| Its $22,696 design | "the reference's chords with X braces" | That costs $24,889. $22,696 is the **shallower rib** with X braces | Correct the description; the number stands |
| Tied arch: build area | y −4 to 5 | The two low "80 kN" labels are cut off by the water | **y −5 to 5**: the water sits 1 m lower and the labels show. All costs stay the same, the optimiser's too |
| Fremont Bridge's span | "main span 275 m" | The page gives 275 m for the part where the arch is above the road, and 383 m as the longest span | **"longest span 383 m"** |
| Hints | Old style, engineering words | The plainer style, with a "Why?" each | Section 1 |
| Cards | No `about`, drawing or link | Every world card needs all three (M18b3) | Section 1 |
| Level selection | Six tiles, "scrolling if needed" | Picture cards; locked ones show a number and a padlock | All six fit without scrolling at 1366 × 768, 1280 × 720 and 1024 × 768. No change |
| Grid | 0.5, 0.25 and 0.25 m | The Covered wooden truss opens on 0.5 m, the other two on 0.25 m with the short grid message | No change |
| Lay road | Not mentioned | Greyed out on every world level (AC-M20-17) | No change |
| Next button | Not mentioned | M20b measured "Next level: Covered wooden truss": one line on a laptop, two on an iPad. **Not checked again here**: M20b isn't built | Check after M20b merges |
| Size | "about 340,000 bytes" | **+15,080 bytes** | Section 5 |

`--heavier` agrees with the criteria: 1.5 times the load wins on the Covered wooden truss and the Steel arch and loses on the Tied arch (A1 pulls out at 85.2 of 80 kN); 2 times loses on the first two.

## 3. The level selection
Real screens from the throwaway version, not drawings:
- `docs/design/mockups/m18c-select-laptop.jpg`: only the Stone arch passed, 1366 × 768.
- `docs/design/mockups/m18c-select-ipad.jpg`: the same on an iPad, then a player who had passed all three of today's world levels.
- `docs/design/mockups/m18c-levels.jpg`: the three levels as they open, hints showing.

The last card ends at 739 of 768 px, and at 699 of 720 px on the smallest laptop size.

**A fault in today's game:** the stamp in the Bridge book cuts off long names. The Hayden Railroad Bridge already reads "AYDEN RAILROAD BRIDG". Two of the new names are cut too, the Cornish–Windsor one badly (its name needs 176 units and the arc has 119). The fix is small: shrink the letters until they fit. It's in `src/ui/bridge-card.ts`, so M18c would no longer change levels only.

## 4. Players who already have progress
Checked with saves loaded into today's game and into the throwaway version. No stars and no saved bridges are lost.

| Already passed | Today | After M18c |
|---|---|---|
| Stone arch | The Stone viaduct is open | The Covered wooden truss is open. **The Stone viaduct locks again** until it's passed; a half-built bridge there is kept |
| Stone arch, Stone viaduct | The Railway truss is open | The Covered wooden truss and Tied arch are open. **The Railway truss locks again** until the Tied arch is passed |
| All three | "Every bridge built!" | All six open. Continue leads to the Covered wooden truss. A Master builder loses that title until the new levels are done |

## 5. Size
- `main` is 395,071 bytes; with the three levels, 410,151: **15,080 more**, about 5,000 a level. The December estimate was 9,000 to 11,000, before cards had drawings, an `about` and a link.
- After M20b (398,108 measured, 400,000 at most) that makes about 413,200 to 415,100.
- **Suggested target:** at most 15,600 bytes more than `main` before M18c, and at most 416,000 in all. About 500 are spare, for the stamp and play-test changes.
- **What that leaves for M18d:** 14,000 bytes at least, and about 16,800 if M20b stays at its measured size. M18d probably needs 17,000 to 18,000 (*an estimate:* three levels at 5,000, and the criteria's 2,000 to 3,000 for towers and the ship channel). **So M18d probably won't fit under 430,000.** Decide that when M18d's tests are planned: raise the limit, or make the levels smaller.

## 6. Criteria this would change
If you agree, each is marked "*Revised 2026-12-23 (reason)*": AC-M18-28, 29 and 30 (words, cards, budgets, known designs, the Tied arch's build area) and AC-M18-31 (locked cards, the grid message). Two new ones: **AC-M18-61**, the stamp shows the whole name and place; **AC-M18-62**, size.

## 7. Questions
1. **The words** (section 1): hints, "Why?", "Why this works". **Recommended: approve as written.** Or name the lines to change.
2. **The cards**, with Fremont's span as 383 m. **Recommended: approve.** Or keep "main span 275 m", which the page now contradicts.
3. **The three drawings** (`m18c-book.jpg`). **Recommended: approve,** and judge them again in the play-test.
4. **Budgets and stars** for the Covered wooden truss and the Steel arch (section 2). **Recommended: the new numbers,** 1 to 2% tighter, because they come from a design we have. Or keep the old ones, which are a little more generous.
5. **The Tied arch's build area** down to −5 m. **Recommended: yes,** so all four "80 kN" labels can be read.
6. **The stamp's cut-off names.** **Recommended: fix it in M18c.** Or as a separate small fix sooner, since players see it today.
7. **Levels that lock again** (section 4). **Recommended: accept it.** Nothing is lost, and the levels stay in order of difficulty. Or keep a level open if it has a saved bridge; that changes the unlocking rule for every level.
8. **Size:** at most 15,600 bytes more, and 416,000 in all. **Recommended: yes,** knowing that M18d will probably need the limit raised.
