# M23: Force Analysis, the simple view first, Acceptance Criteria

**Status: approved by the user, 2026-12-25** (AC-M23-64 to 76, and the four choices at the end), and the five gaps the tests chat found, agreed the same day (marked *Revised* in AC-M23-65, 67, 68 and 70), with the changes to earlier criteria listed below; each is now marked in its own file. **Built by Codex, played and liked by the user, and merged in PR #134, 2026-12-26** (`main` d431892). Written against `main` at 9209742.
**From:** `docs/design/force-analysis/options.md`. **Pictures:** [How hard?](../design/force-analysis/16-chosen-how-hard-ipad.jpg), [Pulled or squeezed?](../design/force-analysis/17-chosen-pulled-or-squeezed-ipad.jpg), [a piece picked](../design/force-analysis/03-option-b-ipad.jpg), [All the forces](../design/force-analysis/05-all-the-forces-ipad.jpg), [a bridge that can move](../design/force-analysis/06-bridge-can-move-ipad.jpg). Where a picture and a criterion differ, the criterion wins (see "Where the pictures are out of date").

**Goal:** a new player opens Force Analysis and understands one thing: how hard each piece works. An engineer gets everything they have today, one press away.

**Out:** the solver and every number it gives; the toolbar (the user is working on it); disasters (Phase 1 adds its own label); any new way of pointing at the piece to change.

## What we measured
- **The moment it broke and the whole crossing are different pictures.** *Corrected 2026-12-25: the first figures (152 and 51 of 491) came from a script that ran past the break.* In the 7 wrong attempts of 13 that can be compared, 107 of 264 pieces have another colour in the worst case than they had in the test just before the first break. So the two must never be mixed (AC-M23-67). Working out that same moment gives nearly the test's own picture: 1 piece of 264 differs. The frame after the break is wrong for 33. The other 6: 4 break in the first frame, 1 can move, and in 1 nothing breaks.
- The test records how hard each piece works, but not whether it was pulled or squeezed. The build has to add that.
- **White stripes need to be 85% white** to reach 3:1 against every colour they sit on. In the sketch they were 72%, which gives 2.8:1 on the test's red. At 85%: red 3.4, squeezed 5.7 or more, pulled 6.5 or more.
- **Cable is only 3 px wide,** too thin for stripes. White dashes along it read well (tried on Cable stays).
- Three texts elsewhere explain the old colours, and would be wrong: Level 1's guide, Where after a bridge that cost too much, and the Why? of level 3's second hint (AC-M23-71).

## Conventions
Sizes as in M23: 1366 × 768 and 1280 × 720 with a mouse, 1024 × 768 with touch, in the wide test font. {vehicle} is the car, the truck, the train and so on. "Near its limit" is over 90% of what a piece can take, over 100% included; "Working hard" is 60 to 90%; "Easy" is under 60%: the test's own limits (AC-M5-15). New test IDs: `forces-panel`, `forces-hard`, `forces-pull`, `forces-all`, `forces-close`, `forces-title`, `forces-text`, `forces-source`, `forces-scale`, `forces-key`. Everything under All the forces keeps its ID.

## 1. The strip
- **AC-M23-64** `[Browser]`. **Three views, the simple one first.**
  - Force Analysis opens a strip along the bottom, where Help me fix it goes. It has three buttons, **How hard?**, **Stretched or squeezed?** and **All the forces**, and **Close**. The button in use shows as on.
  - It opens on How hard? the first time. After that it opens on the view you used last, on any level and after a reload. If saving isn't possible, it's remembered until the page closes.
  - Close, F and the toolbar's button all close it, as today. The tools work as today while it's open (AC-M4-17, AC-M19-13).
  - **The bridge stays in view:** the strip covers no piece, joint, support or vehicle when it opens. The view moves up if it has to. The left panel ends above the strip.
  - How hard? and Stretched or squeezed? are at most 160 px high and keep one height, whatever you pick. All the forces is at most 200 px, and scrolls inside.
  - The bar across the top goes, except in the compare view, which keeps it as it is.

## 2. How hard?
- **AC-M23-65** `[Logic]` + `[Browser]`. **The whole bridge in the test's colours, and one piece explained.**
  - *Revised 2026-12-25 (M23, the toolbar H+ Light; the user agreed), [M23-toolbar.md](M23-toolbar.md), from the build of that slice:* the piece you pick has a purple outline with a white edge, not dark orange (AC-M23-81). Until then it stays as written.
  - Every piece is green, amber or red, as in the test, with stripes on red (AC-M23-66). A loose piece is grey and dashed, as today.
  - The key reads **Easy · Working hard · Near its limit**, each with its colour, the last with its stripes.
  - Nothing is picked when you open it from the toolbar. By mouse, pointing at a piece shows it in the strip and pressing it with Select keeps it. By touch, a tap does. The piece has the outline Where uses (dark orange with a white edge).

    | What's picked | Title | Text |
    |---|---|---|
    | Nothing | How hard is each piece working? | Tap a piece to see. *(Point at, by mouse)* |
    | A piece, estimate | This piece: 33% of its limit | It's **squeezed**. That's the most it has to take as the {vehicle} drives across. |
    | The same, over 100% | This piece: 132% of its limit | It's **squeezed**. That's more than it can take as the {vehicle} drives across. |
    | The piece that broke, from your test | This piece reached its limit and broke | It was being **squeezed**. The {vehicle} is where it was at that moment. |
    | Another piece, from your test | This piece: 48% of its limit | It was being **stretched** when the first piece broke. |
    | The support that gave way, from your test | This support reached its limit | The {vehicle} is where it was at that moment. |
    | A loose piece | This piece is loose | It isn't carrying anything here. |
  - Beside them, a **scale** with the same colours and stripes, a mark at its limit, and a pointer at this piece's share. Past the limit the pointer stops at the scale's end and the title has the number.
  - No kN, piece names, joint names or arrows in this view. Soft supports keep today's labels.
  - *Revised 2026-12-25 (gaps found while writing the tests; the user agreed):* if a support gave way first, another piece reads "It was being **stretched** when the support gave way." With the two trucks, an estimate ends "as the trucks drive across"; from your test, {vehicle} is the leading one, as in the result.

- **AC-M23-66** `[Logic]` + `[Browser]`. **Stripes mean near its limit, everywhere.**
  - A piece over 90% has white diagonal stripes, 85% white, in the test, the replay, the result's scene, Help me fix it, all three views here and the compare view. No other piece ever has them. They reach at least 3:1 against every colour under them.
  - On cable, which is too thin, white dashes run along it instead.
  - They take the place of the material's own marks on that piece, stay between its joints, and follow it as it moves. They don't move by themselves.
  - The test's and the replay's keys show them on the red swatch. Their words stay (<60%, 60–90%, >90%).
  - Colours and limits don't change, so a piece is striped exactly when it's red in the test.

- **AC-M23-67** `[Logic]` + `[Browser]`. **You always know where the picture comes from.**
  - *Revised 2026-12-30 (M32; the user agreed), [M32-result-lines.md](M32-result-lines.md), from its build:* the result's line is an estimate: it says "probably", and its link opens the view labeled Estimate (AC-M32-01, 02).
  - *Revised 2026-12-25 (M23, the toolbar H+ Light; the user agreed), [M23-toolbar.md](M23-toolbar.md), from the build of that slice:* the piece you pick has a purple outline with a white edge, not dark orange (AC-M23-81). Until then it stays as written.
  - **From your test** (a solid tag): after Open Force Analysis from Help me fix it, until you change the bridge. It's the moment on Where: every piece has the colour it had there, stretched or squeezed as it was in the test, and the vehicle stands where it was.
  - **Estimate** (a tag with a dashed edge): every other time. It's the worst case over the whole crossing, as today.
  - Any change to the bridge, Undo included, turns From your test into Estimate at once. It doesn't come back until the next test. Closing and opening from the toolbar also gives Estimate.
  - When nothing broke, there's nothing from the test to show: it opens on Estimate with nothing picked.
  - *Revised 2026-12-25 (gaps found while writing the tests; the user agreed):* when it breaks the instant the test starts, the test has no forces from before the break. Open Force Analysis then opens on Estimate, with the piece that broke picked. If a support gave way, nothing is picked (AC-M23-68).
  - All the forces is always worked out, so there it always says Estimate, with today's line about what it models.
  - *Revised 2026-12-30 ([S18-keep-disaster.md](S18-keep-disaster.md); the user agreed; applies from the S18 build)*: in Destroy it, after See it, closing and opening Force Analysis gives the disaster moment again, not Estimate, until the bridge changes; where it says Estimate there, the label reads "Without the disaster".

- **AC-M23-68** `[Browser]`. **After a change, it stays on your piece.** Change the picked piece's material or move its joint: it stays picked, and its colour, title and scale follow within 200 ms (AC-M4-15). If you erase it, nothing is picked. **It never moves to another piece by itself.**
  - *Revised 2026-12-25 (gaps found while writing the tests; the user agreed):* a support that's picked is let go at the first change, so nothing is picked. It keeps today's label.

## 3. Stretched or squeezed?
- **AC-M23-69** `[Logic]` + `[Browser]`. **Today's blue and red, explained.**
  - *Revised 2026-12-25 (after the play-test; the user agreed):* the word is **stretched**, not pulled, here and everywhere in Force Analysis: this button, the key, the titles and texts, and, in All the forces, the legend, its title, the stone line and what pointing at a piece says (AC-M19-14, AC-M18-11). "Its ends are pulled apart" stays, because it says what stretching is. The rest of the game's lines change with the toolbar slice.
  - Pieces are blue when stretched and red when squeezed, darker the harder they work ("% of capacity", as today), with stripes near the limit. Loose is grey and dashed.
  - The key reads **Squeezed · Stretched · Loose**, and stripes on both colours with **Near its limit**.
  - Nothing picked: "**Red is squeezed, blue is stretched**" and "Neither is a problem in itself. Stripes mean near its limit."
  - A piece picked: "**This piece is squeezed**", "Its ends are pushed together. Too much, and a long piece bends." or "**This piece is stretched**", "Its ends are pulled apart. Too much, and it snaps." For stone, stretched: "Stone can take only a little of this."
  - With stone on the level, today's stone line shows (AC-M18-11).
  - The tag, the picked piece and the moment are the same as in How hard?. Changing view never changes them.

## 4. A bridge that can move
- **AC-M23-70** `[Logic]` + `[Browser]` (revises AC-M13-25). **One clear message, in every view.**
  - "**This bridge can move, so nothing can be measured yet**" and "The {n} ringed joints are free to swing. Triangles stop a bridge from moving." *(One: "The ringed joint is free to swing.")*
  - The rings are today's. No colours, stripes, scale, key, tag or vehicle. The other two views are off until it's fixed, then your view comes back by itself.
  - *Revised 2026-12-25 (gaps found while writing the tests; the user agreed):* when the test has a real moment but the estimate finds that the bridge can move (Cable stays, when its cables go slack), From your test shows first. This message comes at the first change. All the forces shows it straight away.

## 5. The words elsewhere
- **AC-M23-71** `[Logic]`. **Nothing explains the old colours.**
  - *Revised 2026-12-31 (M33; the user agreed), [M33-all-the-forces.md](M33-all-the-forces.md):* the toolbar’s tooltip changes (AC-M33-06).

  | Where | Today | New |
  |---|---|---|
  | Level 1's guide, with Force Analysis open | Tap any piece. Darker means closer to breaking. | Tap any piece. Stripes mean near its limit. |
  | Where, when it cost too much | Look for the palest pieces. Force Analysis shows which ones hardly work. | Look for pieces that hardly work. In Force Analysis, tap the green ones to see how little they do. |
  | Level 3, hint 2's Why? | Force Analysis shows where: look for the darkest red pieces. All in wood, the worst one is at 132%… | Force Analysis shows where: look for the striped pieces. All in wood, the worst one is at 132%… |
  - The toolbar button keeps its label, place and tooltip: the toolbar is with the user.
  - The guide's step is done when you've picked or pointed at a piece in any view.

## 6. All the forces
- **AC-M23-72** `[Browser]`. **Everything engineers have today, with nothing lost.**
  - *Revised 2026-12-31 (M33; the user agreed), [M33-all-the-forces.md](M33-all-the-forces.md):* the words change, the numbers don’t (AC-M33-01 to 06).
  - The load cases and the vehicle's slider, kN, capacity and % for a piece, the free body diagram with its rows, sums and linked highlighting, reactions, soil supports, the names, the overload note, Scaled and % of capacity, and the explanation. The numbers are the same to the last digit shown.
  - The colours are today's blue and red, now with stripes. In Scaled too, stripes mean over 90%, whatever the shade.
  - The free body diagram is a table in the strip, not a floating panel: its rows aren't cut off, and it covers none of the bridge. Its words don't change.
  - From Open Force Analysis with this view remembered, it does what it does today: the moment, the piece, the joint and the zoom (AC-M13-17).

## All of it
- **AC-M23-73** `[Logic]` + `[Browser]`. **It never gives the answer.**
  - Nothing in How hard? or Stretched or squeezed? counts, lists or names the pieces near their limit, steps through them, or says what to change or to which material. Opening from the toolbar picks nothing.
  - Checked over every level's wrong attempt, main and world, with the same rules as Help me fix it.
  - Opening, picking and changing view never count as a hint, mark a pass as assisted, or change the bridge, its undo history, a cost, a star or a saved bridge.
- **AC-M23-74** `[Browser]`. **For everyone.** The strip is a named region. All of it works by keyboard, except picking a piece, as today. By touch, buttons are at least 44 × 44 px. The title and text are read out when a piece is picked, not at every pointer move. Near its limit, stretched, squeezed, loose, estimate and from your test can each be told apart without colour in the strip's words; on the bridge, near its limit by its stripes. With the network off, it all works the same.
- **AC-M23-75** `[Logic]`. **Size, and nothing else changes.** At most **10,500 bytes**, measured from `main` when the build starts. *Revised 2026-12-25 (measured from a full rough version; the user agreed): it was 5,000.* Simulation results, costs, stars and saves are the same on every level, and a test with stripes draws within today's frame limits. *(Measured: the rough version adds 10,301.)* *Revised 2026-12-25 (the user agreed): once the sandbox's win panel fix (AC-S2-09, 67 bytes) is on `main`, it's measured from 459,356, not 459,289. The 10,500 stays.*
  - *Revised 2026-12-26 (it has merged, #134):* the growth check is retired (docs/TESTING.md §6); only the overall limit is kept, now 531,000 bytes (AC-M14-27).
- **AC-M23-76** `[Manual]`. **You play it,** laptop and iPad: level 3 from a fall to a pass using it, level 1's guide, Cable stays, the Stone arch, and one joint's free body diagram.

## Where the pictures are out of date
- "Four pieces are near their limit" in How hard?: gone. **Counting them breaks your rule about not giving the answer.**
- "It's being squeezed" for a piece that has broken: now "It was being squeezed".
- Dark bars on red and amber: now white stripes on red only. Stretched or squeezed? and All the forces are blue and red.
- The arrows on the bridge that can move, and "nothing holds them up": gone. The arrows always point up and down, and some bridges move sideways.
- The Hardest piece button: left out.

## Approved criteria this changes
The user agreed on 2026-12-25. Each is marked in its own file.

| Criterion | Change |
|---|---|
| AC-M4-12, AC-M4-21, AC-M13-16, AC-M19-14 | Blue and red, Scaled and their words stay, in Stretched or squeezed? and All the forces. How hard? comes first, in the test's colours. Stripes near the limit |
| AC-M4-13, AC-M12-15 | In the first two views the strip shows the piece. The tooltip with kN stays in All the forces |
| AC-M4-14, 15, 18, 20, 22, 23, 24; AC-M5-26, 28, 29 | The same content, under All the forces. The free body diagram is in the strip |
| AC-M4-16, AC-M13-25 | The words, and where they are. The rings stay |
| AC-M13-01 | The strip in place of the 72 px bar, except in the compare view |
| AC-M13-17, AC-M23-45 | Open Force Analysis opens your last view, How hard? the first time, with the piece picked and the test's own moment |
| AC-M5-15, AC-M7-06, AC-M20-28 | Stripes on red pieces and on the key's red swatch |
| AC-M14-04 | Stripes take the place of the material's marks on a piece near its limit |
| AC-M19-13 | The "Tap a piece" prompt is the strip's own text. The tools' rules stay |
| AC-M19-10 | Level 3, hint 2's Why? |
| AC-M23-45's words, and AC-M19-17's (level 1's guide) | AC-M23-71 |
| *Looked at, no change:* AC-M4-17, 19; AC-M5-27; AC-M9-17 and AC-M13-18 (the compare view keeps its bar); AC-M18-11; AC-M20-17 to 19; AC-M23-41, 48 | |

**Tests:** 58 test files open Force Analysis or read it. Most only need All the forces open, which one line of set-up can do through the remembered view, so their checks don't change. The tests chat lists those that do.

## Choices, all agreed as recommended (2026-12-25)
1. **Remember the last view,** after a reload too? *Recommend yes:* an engineer chooses All the forces once.
2. **Stripes in the test and the replay too,** not only in Force Analysis? *Recommend yes:* one rule everywhere, and it helps colour-blind players.
3. **No count of the pieces near their limit,** unlike the picture you saw? *Recommend no count.*
4. **The size limit of 5,000 bytes?** *Recommend yes.* After it and the six fixes, the game is at most 464,438 of 470,000.
