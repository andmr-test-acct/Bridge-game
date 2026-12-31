# Help and Force Analysis: the wording

**Status: wording approved by the user, 2026-12-30** (all five decisions at the end), after both coordinators' reviews, and section 2's reworded lines and their look, from the mock-up. **Not approved yet:** the criteria and their dated revisions, the tests and any code.

Cards: B-098 (campaign), B-077 and B-097 (sandbox). Findings it answers: `docs/design/2026-12-help-review.md` on the campaign coordinator's branch.

## Decided by the user, 2026-12-30
1. A failed result gets one takeaway line. It never hints at the solution. Not in Survive.
2. A pass gets one force line.
3. Help stays at four tabs with a strict limit. Reading the forces includes Help me fix it, pause and replay.
4. "What does this mean?" links open Help at the right entry, including from a result.
5. The disaster's forces and end card stay until you change the bridge or start another disaster.
6. Disasters stack, except when you raise the strength of the same one: that starts fresh. It still stacks if something has broken, if you've used a different disaster in that run, or if it's a snowstorm.
7. The card says what came before when disasters have stacked.
8. The 100% figure becomes the disaster, its strength and how many pieces broke. (6 and 8 change what B-034 left alone; the different strengths of the disasters stay.)
9. Order: 5, then 3, then 1, 2 and 4, then 6 to 8, then Help in the other sections. The physics addition for supports on a pass is a slice of its own, after the new Help (3) and before the result lines (1, 2 and 4); see section 2.
10. This chat drafts the wording; both coordinators review it.

## 1. Help (decision 3)
The rule: a picture and about 15 words for each entry, four tabs, and no tab scrolls. If something new needs a place, something else goes or gets shorter.

**How to build** (12 entries at most, once everything is unlocked)

| Entry | Words | |
|---|---|---|
| The goal | Get all the traffic across without going over budget | New |
| Stars and the badge | Spend less to earn more stars. Match our engineer's cost for the badge | New |
| Road first, Triangles, Build taller, Mirror, Change a piece, Building below, Piers, Moving around | As today | |
| Bridges of the world | Some start with towers in place. Keep the ship channel clear | New; from Cable-stayed |
| Demos | Two buttons: Your first bridge, Three ways to build faster | Moved from its own tab. Hidden when Help opens from a result, because a demo would leave it |

Moving around stays last, after Demos (AC-M24-04). The rough version has them the other way round.

**Materials** (maximum lengths are new)

| Entry | Words |
|---|---|
| Road | The only one wheels can roll on. Up to 2 m a piece |
| Wood | Light and cheap. Up to 2 m a piece |
| Steel | Much stronger than wood, at three times the price and weight. Up to 4 m a piece |
| Cable | Pulls, but never pushes. Up to 10 m a piece |
| Stone | Strong when it's squeezed, weak when it's stretched. Up to 2 m a piece |

Steel loses "You can mix them", to make room.

**What the buttons do** (changes only). With a mouse, the key follows the name: "Build (B)". Never by touch.

| Button | Words |
|---|---|
| Cancel (Esc) | Stops the piece you are placing |
| Levels | Goes back to the levels. Your bridge is kept |
| Normal or Slow-mo (was "Speed") | The test's speed. Tap it to change |
| Force Analysis (F) | Shows which pieces work hardest, before or after a test |
| View | Shows the whole scene, or changes the grid (G) |
| Other keys | Delete removes the piece you selected. During a test, P pauses and S is slow-mo |

*Other keys changed 2026-12-30 (approved in the campaign chat, AC-M30-05): the buttons' own rows already show the rest.*

Not included: arrows, + and −, and Space with a drag. Moving around already gives the mouse's way.

**Reading the forces** (new; every entry is there from the start)

| Entry | Words |
|---|---|
| Stretched or squeezed? | Blue is stretched, red is squeezed. Neither is bad |
| How hard? | Striped red is near its limit. Yellow is working hard. Green is far from reaching the limit |
| Long pieces bend | Squeeze a long piece and it bends. The longer it is, the less it holds |
| Estimate or test? | Estimate is a normal crossing. From your test is the moment it broke |
| This bridge can move | Ringed joints are free to swing. Triangles hold them still |
| Help me fix it | If you don't pass: what to try, where it went wrong, why, and a slow Rewatch |
| Pause and replay | Pause a test any time. Then replay it slowly, or step by step |

*Changed 2026-12-30 (the user): red first, then yellow, then green, and the words for green. It fits at all three sizes.* The key in Force Analysis's How hard? view says "Easy" for green. It becomes **Far from its limit**, with red first (the user, 2026-12-30; `hardKey` in `src/learning/forces.ts`; needs a dated revision, and its width measured).

**Measured** in a rough version on `main` 4627307 (`help-and-forces/rough-help.patch`), in the tests' font (DejaVu Sans), everything unlocked, on Suspension:

| Screen | Sheet height | Scrolls? |
|---|---|---|
| 1366 × 768 | 495 px | No |
| 1280 × 720 | 495 px | No |
| 1024 × 768, touch | 522 px | No |

- The longest tab on touch is How to build. The other tabs are 14 px shorter there; the build must make them equal (AC-M23-34).
- The patch also stops text wrapping under the pictures (finding H2).
- Size: 638,576 bytes against 635,694, so **2,882 more**. That leaves about 11,400 for everything else here, shared with the sandbox.
- Pictures: `help-and-forces/1-how-to-build-ipad.webp`, `2-reading-the-forces-ipad.webp`, `3-buttons-laptop.webp`. The new pictures are rough. In the rough version the G key is by View's name.

## 2. The result (decisions 1 and 2)
*Reworded 2026-12-30 with the user, from the mock-up: "other pieces are too weak" was hard to understand, because it doesn't say which. The user liked "would have broken later", with a way into Force Analysis to see which. The user then approved the words and the look below, 2026-12-30.*

**After a failure,** one line under today's sentence:

| What the estimate shows | Line |
|---|---|
| A piece broke, and other pieces are over their limit | Other pieces would probably have broken later. **See which in Force Analysis** |
| A support gave way, and some pieces are over | Some pieces would probably have broken later. **See which in Force Analysis** |
| No piece is over, but another support is | Another support would probably have given way later. |
| A piece broke, and nothing else is over | That was probably the only weak spot. |
| A support gave way, and nothing else is over | The support was probably the only weak spot. |
| Nothing broke, or the bridge can move | No line |

- **The link** goes to Build with Force Analysis open on How hard?, on the **Estimate** (the whole crossing), not on the moment it broke. There the stressed pieces are striped red. It marks nothing on the result itself.
- "Probably" is there because it's an estimate (AC-M23-67).

**This changes how the line was first described to the user.** The first idea counted pieces near their limit at the moment of the first break. Measured, that misleads: at that moment the rest usually look fine, even when the bridge is weak all over. The worst-case estimate tells them apart. "Over" is above 100%, leaving out the piece that broke. The levels' wrong attempts, 2026-12-30:

| Level | Broke first | Others at 90% or more at that moment | Others over 100% in the estimate |
|---|---|---|---|
| Wider gap | Piece | 0 of 22 | 4 of 22 |
| Stronger stuff | Piece | 0 of 26 | 3 of 26 |
| River crossing | Piece | 0 of 30 | 4 of 30 |
| Heavy river | Piece | 1 of 67 | 13 of 67 |
| The canyon | Piece | 1 of 46 | 30 of 46 |
| Soft ground | Support | 0 of 15 | 0 of 15 |
| Marsh | Support | 0 of 31 | 0 of 31 |
| Last crossing | Support | 0 of 55 | 10 of 55 |

- Cable stays' wrong attempt can move in the estimate, so it gets no line. No wrong attempt gives "That was probably the only weak spot", or the line about another support: the tests need a bridge for it.
- AC-M23-67 says the test's moment and the estimate are never mixed. The line says "probably" for that reason, and the link opens the view labeled Estimate.
- **Why** in Help me fix it gets the count, without "other": "By our estimate, 5 of your 23 pieces go over their limit during the crossing." None are marked on the bridge there.

**After a pass:** "Hardest-working piece: 74% of its limit", from the test's own peak. It's shorter than the approved sentence, which made the panel cover River crossing's pier. The levels' reference bridges peak between 36% and 89%.
- **A separate slice (the user, 2026-12-30): supports on a pass.** When a support came closer to its limit than any piece, the line is about the support. The test records peaks for pieces only, so this needs a small addition to the shared physics. The campaign chat builds it, in its own pull request, after the new Help and before the result lines (the user, 2026-12-30). It's part of B-098, with no card of its own. Only soft ground supports have a limit, so only levels with soft ground can show this line.
  - Words (the user, 2026-12-30): "Hardest-working support: 88% of what it can hold". Not measured yet: check that it fits before building.

**The mock-up** (`help-and-forces/rough-result-lines.patch` on `main` 4627307; pictures 4 and 5). Panel heights in DejaVu Sans, today and with the line:

| Case | 1366 × 768 and 1280 × 720 | 1024 × 768, touch |
|---|---|---|
| Failed: Wider gap, Soft ground, River crossing | 100 → 105 px | 115 → 121 px |
| Passed with the badge, Wider gap | 90 → 111 px | 109 → 111 px |
| Passed, engineer's-cost line, River crossing | 107 → 128 px | 109 → 128 px |
| Passed, Steel arch | 106 → 127 px | 109 → 127 px |

- Nothing scrolls, and River crossing's piers and price tags stay clear on the iPad.
- After a failure the panel is 830 px wide, not 680, so the sentence takes one line. It stays 680 px while level 1's guide shows a card beside it, and after a pass, when other cards go there. The guide case isn't tested.
- The link's words are 17 px high. The build must give it a 44 px touch area without covering the buttons below it.
- **With 4 hints used, the pass line breaks AC-M24-03** (found 2026-12-30 in the check of M32): on the iPad the panel covers 6 to 8 px of River crossing's bought pier, and the limit is 1. All six laptop cases pass, and so does the iPad with no hints.
  - **Agreed (approved in the campaign chat, 2026-12-30):** move "Hints used: 4 of 4" from the left column to under the buttons (`help-and-forces/6-pass-with-hints-ipad.webp`). Then all six iPad cases pass, and so do 1280 × 720's three with 4 hints. It revises AC-M20-34, which puts the hints on the left.
  - Not rerun with that change: 1366 × 768, and 1280 × 720 without hints. The M17 and M20 panel tests ran out of time, so they gave no result.
- After a failure, 830 px also goes past AC-M20-34's limit of 680, so that rule gets a dated revision (approved in the campaign chat, 2026-12-30).
- Not checked: a pass with help, a real iPad.

## 3. "What does this mean?" (decision 4)
A small link. Help opens on Reading the forces with that entry outlined. Close puts you back where you were.

| Where | Opens |
|---|---|
| Why, for a squeezed piece that bent (`bucklingGoverns`; not one that was crushed) | Long pieces bend |
| Why, for a piece or road that was stretched | Stretched or squeezed? |
| Why, for a bridge that folded | This bridge can move |
| Force Analysis: How hard? | How hard? |
| Force Analysis: Stretched or squeezed? | Stretched or squeezed? |
| Force Analysis: the label (Estimate, From your test) | Estimate or test? |
| Force Analysis: this bridge can move | This bridge can move |

No link where Help has no entry: a hole in the road, a steep road, a slack cable, soft ground, stone.

## 4. All the forces, in plain words (finding F6)
*Its own slice, after the result lines (approved in the campaign chat, 2026-12-30).*

| Today | Draft |
|---|---|
| Load case | What's on the bridge |
| Self-weight | Just its own weight |
| Vehicle at position | Vehicle in one place |
| Worst case | Whole crossing |
| Scaled / % of capacity | Compare pieces / % of limit |
| Free body diagram: J3 | Forces at joint J3 |
| Applied load | Weight here |
| Support reaction | Push from the support |
| Soil anchor: 12.0 kN of 40.0 kN (30%) | Soft ground support: 12.0 kN of 40.0 kN (30%) |

- **The paragraph for Whole crossing** becomes: "Each piece at its hardest moment as the car drives across. Hardest of all: 74% of its limit. The car is drawn there."
- **For Just its own weight:** "Only the bridge's own weight." **For Vehicle in one place:** "The bridge's own weight, and the car with its front wheels 40% across."
- **The scale lines:** "Darkest = 100% of the limit" and "Darkest = 74% of the limit".
- **In the compare view:** "Whole crossing: each bridge at its own hardest moment", for "Worst case: each bridge at its own worst position".
- **A short note at a joint:** "These forces cancel out, so the joint stays still."
- Soft ground is mentioned only where the level has some.
- Numbers, kN, ΣFx and ΣFy stay. This view is for people who want them.

**Changed 2026-12-31** (the campaign chat reports that the user is going with this chat's recommendations; these replace the draft above where they differ):

| Where | Words |
|---|---|
| Label by a soft ground support | Soft ground: 12.0 kN of 40.0 kN (30%), kept wholly on screen (the longer label ran off a 1024 px touch screen) |
| A joint's parts list, "Self-weight" | The bridge's own weight: 3.22 kN |
| Whole crossing, when a support works hardest | Hardest of all: a soft ground support, at 103% of what it can hold. |
| Force Analysis's tooltip | Force Analysis (F): see how hard each piece works. In All the forces, select a joint to see its forces |
| "Push from the support" | From the support: 7.19 kN, pushes up (a support can also hold a bridge down) |
| A joint's rows, "(Wood, compression)" | (Wood, squeezed), and stretched or loose |
| "3 overloaded (drawn thick)" | 3 over the limit (drawn thick) |

## 5. Survive (decisions 5 to 8)
**Force Analysis's label (5).** "Disaster moment" as today. Anywhere else, All the forces included: **"Without the disaster"**, read out as "Estimate, without the disaster." It replaces "Estimate · leaves out disasters".
- Close and reopen Force Analysis with the same bridge: Disaster moment again.
- Back to Destroy it with the same bridge: the end card again.
- Any change to the bridge ends both, even if you undo it. So does changing the vehicle. Save a copy doesn't.
- Edit shows the bridge whole, though the kept run is damaged and may have snow.
- Edit's Shake it! starts a new run, as today.
- A break on the first frame still has no moment, with today's words.

**The end card (7).** The disaster's name comes first:

| Case | Line |
|---|---|
| One disaster | Severe monster. 14 of 35 pieces broke. No supports came loose. |
| After a different one | Severe monster, after a severe snowstorm. 14 of 35 pieces broke. … |
| After several | Severe monster, after 3 other disasters. … |
| The same again | Severe earthquake, 3 in a row. … |
| The same, stronger, after damage | Extreme earthquake, after a severe earthquake. … |
| It held | Severe monster, after a severe snowstorm · Road open. |

An Extreme rock fall is always "an extreme meteor" and an Extreme snowstorm "an extreme avalanche", in every line here. The monster is always "monster".

**Why did it break? (7 and 8).**
- When an earlier disaster broke something first, a line after the first sentence: "That was in the severe rock fall, before the severe earthquake." After repeats: "That was in the first of 3 severe earthquakes."
- The figures line, "Road member M5 failed in tension at 100% of its capacity (…)", becomes the disasters, then today's tally sentence: "Severe rock fall, then severe earthquake. 14 of 35 pieces broke. 1 support came loose."

**Starting fresh (6).** No new words: only the car jumps back, and the strip already names the disaster.
- "Stronger" means stronger than every press since the bridge was whole, as AC-S10-03 does for snow.
- It keeps the monster's or rocks' spot, from the main button too. Otherwise it isn't a fair test.
- An earthquake can be pressed again while it's still shaking. A stronger press then also starts fresh, if nothing has broken.
- By the rule, all 7 of the sandbox coordinator's order cases are covered. Not yet run as code.

**Measured by the sandbox coordinator** (DejaVu Sans, on the real cards, 1024 × 768 touch and 1280 × 720): the end card grows from 144 to 165 px as its line takes two rows, and Why did it break? is 255 px. Both fit on screen without scrolling.

## 6. Help in the other sections (last)
*Correction, 2026-12-30 (found by the sandbox chat; draft criteria in `docs/acceptance/S20-help-elsewhere.md` on its branch): Help me fix it is offered in Create and Discover after a test that didn't pass. So its entry and "From your test" should stay there, not be left out as written below. "Press Reset to change it" is true only once a disaster has started. Both changes need the user's yes.*

- **Create and Discover:** the same Help, without The goal, Stars and the badge, Bridges of the world, Hint, Help me fix it and Demos. Materials follow the toolbar, not campaign progress. Estimate or test? leaves out "From your test", which opens only through Help me fix it.
- **Survive:** one page:

| Entry | Words |
|---|---|
| Pick a disaster | Choose one, then how hard it hits: Strong, Severe or Extreme. Then press the big button |
| Aim or Random | Aim picks the spot for the monster and the rocks. Random surprises you |
| Traffic | Without it, an earthquake does much less. Press Reset to change it |
| Disasters add up | Damage and snow stay. Reset gives you a whole bridge |
| Stronger, same disaster | It starts fresh, unless something broke, you mixed disasters, or it's snow |
| Why did it break? | What broke first, and why. See it shows the forces |

"What does this mean?" has no link on Survive's label: this page has no entry for it.

Not measured, and Create, Discover and Survive have no Help button today.

## 7. Approved criteria this would change
Each needs a dated revision and the user's yes.

| Part | Criteria |
|---|---|
| Help | AC-M23-15, 34 to 37, 57; AC-M24-04; `tests/fixtures/m23/words.json` |
| The buckling card | AC-M9-10 and AC-M13-19: both require "∝ 1/L²" in its physics text, which the new words remove. The user agreed to drop the formula and revise both, 2026-12-30. The card's last sentence, about wood, stays |
| Result and links | AC-M23-33 (Help on a result), 45, 46, 67 |
| All the forces | AC-M13-16, AC-M23-64, and from the coordinator's word search, not yet read one by one: AC-M4-15, 21; M5-08, 26 to 28; M9-11, 14, 15, 17; M11-09; M13-11, 18; M14-10, 11; M18-12, 23, 24; M19-14; M23-66, 72; S5-06; S9-05; S10-05; S17-04 |
| Survive, 5 | AC-S4-08, AC-M23-67, AC-S10-03; check AC-S10-11 and AC-S17-10 |
| Survive, 6 | AC-S4-07 |
| Survive, 7 and 8 | AC-S4-07, AC-S4-08, AC-S13-01, AC-S13-02, AC-S3-06 |
| Help elsewhere | AC-M23-33, AC-S4-08 |

## Review log
**Campaign, 2026-12-30:** all its changes are in. The main one: "Twice as long holds a quarter as much" was false for real pieces, because crushing caps short ones (`src/physics/static/capacity.ts`). Checked, from half the maximum length to the maximum: wood 90 to 62 kN, road 120 to 59, stone 200 to 197, steel 250 to 123. **The game's own card says the same thing today** (Why, "A long piece bends when it's squeezed", in `rules/buckling.ts`): "twice as long holds only a quarter as much". Proposed there: "The longer the piece, the less it can take." The user agreed, 2026-12-30.

**Sandbox, 2026-12-30:** all its changes are in, and "Fresh start" is dropped.

*The rough patch has the reviewed words for Reading the forces only, and so does picture 2. The rest is from before the review.*

## Decided by the user on the wording, 2026-12-30 (yes to all five)
1. The failed-result line uses the whole-crossing estimate (section 2).
2. Force Analysis's How hard? key: "Far from its limit" for "Easy", with red first. Measure its width before building.
3. The game's own Why card (`rules/buckling.ts`): "The longer the piece, the less it can take" for "twice as long holds only a quarter as much". Its physics text, "falls with the square of its length … a strut twice as long carries only a quarter as much", ends instead: "The longer a strut is, the less compression it can carry before it bends." (the user, 2026-12-30).
4. A stronger earthquake pressed while the first is still shaking starts fresh, if nothing has broken.
5. The rest of the wording here.

## Decided by the user on the result mock-up, 2026-12-30 (yes to all four)
1. The failed line and its link into Force Analysis.
2. The shorter pass line, "Hardest-working piece: 74% of its limit".
3. The look: a small plain line under the red message, and a wider panel after a failure.
4. The physics addition for supports on a pass, as a separate slice. The campaign chat builds it after the new Help and before the result lines.

## Who does what's left (the user, 2026-12-30)
Live: the disaster's forces and end card stay (S18, #190), the new Help (M30, #191), support physics (M31, #192), stacked disasters (S19, #193). Merged 2026-12-30: the result lines and links (M32, #194).

| Order | Slice | Chat |
|---|---|---|
| 1 | Help in Create, Discover and Survive (S20, B-099) | Sandbox: approved, tests written, ready to build |
| 2 | All the forces in plain words | Campaign: criteria not written |

**Size:** the sandbox's latest rough S20 is 648,057 bytes, which leaves about 1,900 of 650,000. The user told the sandbox chat not to hold S20 for All the forces: its size is sorted out later (2026-12-30). So there's no size check before S20 merges.

**Changed since in M32** (approved in the campaign chat, 2026-12-30): "Estimate:" replaces "By our estimate," in Why; the link by Force Analysis's label is a small "?"; the support line on a pass may take two rows.
