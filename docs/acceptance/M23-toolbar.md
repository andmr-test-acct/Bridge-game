# M23: the toolbar, H+ Light

**Status: approved by the user, 2026-12-25** (AC-M23-77 to 92, the eight choices, and the changes to earlier criteria listed at the end; each is marked in its own file), and AC-M23-93 on 2026-12-26. Measured on a rough version (`rough-h-plus.patch` on `claude/toolbar-mockups`). Next: the failing tests, in their own chat. The build comes after Force Analysis and the size raise, and waits for the user's go-ahead.

**From:** the user's review with mock-ups, [h-plus-light](../design/toolbar/h-plus-light/README.md) (where it says "repair", the game says Help me fix it), and the comparison of the five layouts, `docs/design/toolbar/options.md` on `claude/toolbar-mockups`. Where a picture and a criterion differ, the criterion wins.

**Pictures of the rough version in the game:** [the card with one idea, iPad](../design/toolbar/hplus-card-one-idea-ipad.jpg), [the card with three ideas, laptop](../design/toolbar/hplus-card-three-ideas-laptop.jpg). They were opened directly, so the Levels button and the level number are missing.

**The point:** you can see which tool you're using, what a change costs before you make it, and that there's more help if you want it. The toolbar and its messages never say which piece to change.

## Choices the user made, 2026-12-25
All eight as recommended. The criteria below say the final version.

1. **How far does the light look go?** In the mock-ups the toolbar loses the game's dark outlines, but the panels on the left keep them. **Agreed:** *the light look for the toolbar only. The returning card keeps the dark outline, like every other card. Restyling all the panels would be a separate, bigger piece of work.*
2. **When is Hint yellow?** The mock-ups make it yellow all the time. Then it's the brightest button after Test, and it draws people to the hints before they've tried. Yellow also means "working hard" on the bridge, and an approved rule keeps it out of the toolbar. **Agreed:** *always the bulb and "4 left", and pale yellow only while the game is offering a hint.*
3. **When does the card offer "Select a piece"?** Some tips have more than one idea, such as "Try a stronger material or a taller bridge". A button for one of them would tell players which to choose. **Agreed:** *only when changing a material is the tip's only idea, or when the bridge cost too much. Otherwise the card has just Got it.*
4. **When do the short messages stop?** One for every piece you place would soon be tiresome. **Agreed:** *each message stops once you've done that action on this visit to the level.*
5. **When does Mirror introduce itself?** The review says "at the first useful symmetric build". **Agreed:** *once ever, after you've built a piece and then its mirror image by hand. That shows a time-saver for what you're already doing, and doesn't suggest a design.*
6. **Purple for the piece you pick?** Today it's amber in Build. In Force Analysis's approved design it's dark orange, the same as "this piece broke". **Agreed:** *purple wherever you pick a piece, Force Analysis included. Dark orange then only ever means "it went wrong here".*
7. **Pressing a material in Select with nothing picked.** Today it quietly changes what you'll build with next. In the mock-ups no material is ticked there, so the press would seem to do nothing. **Agreed:** *it switches to Build, as it already does from Erase.*
8. **"Normal" or "Speed: Normal"?** On its own, "Normal" doesn't say what it is. **Agreed:** *"Speed: Normal" if it fits, otherwise the dial with "Normal", and "Speed" in its tooltip and for screen readers.* **Measured: it doesn't fit, so it's the dial with "Normal".**

## Where things are
- **AC-M23-77** `[Browser]` (revises AC-M20-17, AC-M23-33). **Two rows at the top.**
  - *Revised 2026-12-30 (S20, [Help elsewhere](S20-help-elsewhere.md); the user agreed):* in Create the toolbar has Help, before Force Analysis; still no Hint.
  - *Revised 2026-12-27 (S12: in the free build only, Save a copy (AC-S12-01) comes after the cost in row 1 and in the Tab order; applies from the S12 build; the user agreed)*
  - **Row 1, the puzzle:** Levels, the title, View, the budget; at the right, Help, Hint, Force Analysis, Speed, Test.
  - **Row 2, the bridge:** Undo, Redo, Clear; Build, Select and Erase as one group; the materials; Lay road, Mirror, Cancel's place.
  - Tab goes in that order and skips a hidden Cancel. Clear still asks first.
  - **The sandbox:** Menu first; no Help or Hint, as today; the vehicle picker before Speed. A named save shows its cost alone.
  - Every action takes one press, as today. No shortcut changes. What's greyed out in a test, the replay, the compare view and Force Analysis stays as it is.
  - The guide, the demos and the cards outline the right button in its new place (AC-M20-25, AC-M23-37).
  - *Revised 2026-12-29 ([S14-more-sites.md](S14-more-sites.md); the user agreed; applies from the S14 build):* free build has a fifth material, Stone. Compared with the campaign levels, only the top row and row 2 up to Erase stay in the same places; the material buttons and what follows them may differ. Everything still fits, at the same height.

- **AC-M23-78** `[Browser]` (revises AC-M20-18). **The light look.**
  - The rows have a pale background, with no dark outline or lip on their buttons. Groups are set apart by space and a thin line.
  - **One dark block** marks the tool in use. **A purple tick and outline** mark the material in use. Nothing else in row 2 looks switched on, except Mirror when it is.
  - Test is the only solid purple button. Clear and Speed are quieter.
  - Icons have words beside or under them: above the label on the iPad, beside it on the laptop. Materials show the bridge's own colour and texture.
  - Words are at least 11.5 px, with contrast of at least 4.5:1, greyed-out ones aside. What shows a state (the dark block, the tick and its outline, Mirror's switch, the keyboard focus) is at least 3:1; a pale fill alone never shows one. *(In the rough version the pale fills and thin borders are 1.1 to 1.6:1.)*
  - No green, and no amber but the material's own colours and Hint's pale yellow (AC-M23-88), which is at least ΔE2000 15 from every stress colour. *(Measured: 20.6 from the nearest, amber.)*
  - The panels on the left, the cards and the strips at the bottom keep their look.

- **AC-M23-79** `[Browser]` (revises AC-M20-19, AC-M13-03). **It fits, and nothing moves.**
  - 104 px high with touch and 84 px with a mouse, as today, so the bridge is the same size. Two rows, nothing cut off, at least 20 px between the left and right groups. Touch targets are at least 44 × 44 px.
  - Every control keeps its place, within 0.5 px, in every state AC-M20-19 lists, and when prices, ticks, "Current", "Too long" or Cancel come and go.
  - **The widest cases:** placing in slow motion with "$99,999 / $88,888", over by $11,111 and 999 members; and five materials in the sandbox with Mirror on, Cancel showing and the longest vehicle name.
  - At 1366 × 768, 1280 × 720 and 1024 × 768 touch, and allowing for the iPad's safe area.
  - *Measured: nothing is cut off. In the tests' wide font the iPad's gap is 13 px, so 7 px must be found there; on a 1280 laptop row 2 is exactly full.*

## Materials and prices
- **AC-M23-80** `[Logic]` + `[Browser]`. **What each material costs.**
  - With no piece picked, each shows its name and price: "Wood", "$50/m". On the iPad the price is under the name; on a laptop it's beside it, or under it when there are five. The prices come from the game's own table.
  - The tick is on the material you're building with. In Select and Erase with nothing picked, there's no tick.
  - One this level doesn't allow says "Locked" and shows no price. Its tooltip stays.
  - Choosing a material in Select with nothing picked switches to Build, as it does from Erase.

- **AC-M23-81** `[Logic]` + `[Browser]`. **What a change would cost.**
  - *Revised 2026-12-26 (a bug found in review; the user agreed):* opening Force Analysis from the toolbar lets go of a picked piece, in all its views, so a material there can't change a piece that no longer looks picked.
  - *Revised 2026-12-26 (gaps found while writing the tests; the user agreed):* the purple is for whatever you pick: a piece or joint in Build, **a bought pier** (amber until now, AC-M9-24), and **a support in Force Analysis**. AC-M14-05's amber goes with it.
  - *Revised 2026-12-26 (gaps found while writing the tests; the user agreed):* with a joint picked, pressing a material goes to Build with that material, as when nothing is picked.
  - Pick a piece: its own material shows **Current** and the tick. The others show what changing **that whole piece** would add or save: "+$200", "−$100".
  - **It's exactly what the budget then changes by,** to the dollar. With Mirror on it's still the one piece, as that's all that changes today.
  - A material this piece is too long for says **Too long** and can't be chosen.
  - Changing it updates the piece, the budget and all the prices at once. It's one undo step, and Undo puts everything back. The piece stays picked. Nothing tests by itself.
  - A change that takes you over budget is allowed, as today.
  - With a joint, support or pier picked, the prices are per metre.
  - The picked piece has a purple outline with a white edge, close against it, in Build and in Force Analysis. A picked joint's ring is purple too. The dark orange outline is only for what went wrong, in Where.

## Mirror
- **AC-M23-82** `[Logic]` + `[Browser]`. **You can see it, and it introduces itself once.**
  - Mirror is a labelled switch with its own icon. On or off is clear without colour. M still works. Both halves show before you place a piece (AC-M23-56).
  - **Once ever,** with Mirror off, when you've built a piece and then its mirror image by hand, roads not counted: "**Mirror builds the other side too.**", pointing at the switch, with **Got it** on one line, inside the screen at all three sizes. Turning Mirror on closes it.
  - It never comes if you've ever used Mirror, during level 1's guide, or over another card. It waits its turn (AC-M23-17).
  - It says nothing about where to build. Your progress isn't touched: only "it's been shown" is saved, as the guide does. If the browser won't save, it may come again.

## Short messages
- **AC-M23-83** `[Logic]` + `[Browser]`. **One line, when it helps.**

  | When | Words |
  |---|---|
  | Build, a start chosen | "Tap where the wood ends." With Mirror on, it adds "Mirror copies it across the middle." |
  | Select, nothing picked | "Tap a piece or a joint to pick it." |
  | A piece picked | "**Wood picked.** Choose a material to change it." |
  | A joint picked | "**Joint picked.** Drag it to move it." |
  | Erase | "Tap a piece to remove it." |

  - "Click" with a mouse. It names the material you're using.
  - It sits just under the toolbar and never covers the build area, a card or a panel. Nothing shows while you're idle in Build.
  - Each stops for the rest of the visit once you've done what it says.
  - Not during level 1's guide, a demo, or while a card or the returning tip shows. If the game has something to say, such as "Max length 2.0 m", that shows and this doesn't.

## Help me fix it, back in Build
- **AC-M23-84** `[Browser]` (revises AC-M23-48). **The tip comes back at the bottom.**
  - The card sits at the bottom centre, where the strip was. It keeps **Try this's own title and text.** The words in the mock-ups are only an example.
  - Everything else in AC-M23-48 stays: it comes after a second fall, or when the bridge cost too much; it goes at Got it or Test; the guide and the demo come first; it's hidden in Force Analysis; the hints take its place after Show me a hint. **Nothing on the bridge is marked.**
  - **It covers no support, price tag or part of the build area,** at the three sizes, with the left panel open or folded. If it would, the view moves up when the card comes, as it does for the strip (AC-M23-41). The view never moves back by itself while you build, so nothing shifts under your finger; Fit view and the next test frame it as usual.
  - It may cover the foot of a pier under water. On The canyon, on a laptop with the left panel folded, it may also cover up to 0.5 m of the bottom of the build area: there isn't quite room. *Measured on all 13 levels: without the move it covers price tags on River crossing and Heavy river, and up to 1.5 m of the build area elsewhere. The move needs up to 84 px and there are at least 111, except there (118 and 127).*

- **AC-M23-85** `[Browser]`. **Select a piece.**
  - *Revised 2026-12-26 (a bug found in review; the user agreed):* "Changed to steel." also goes when you pick something else, or let go of the piece.
  - *Revised 2026-12-26 (gaps found while writing the tests; the user agreed):* when the bridge cost too much and nothing cheaper would help, the card has only **Got it**. The tip's words are new too (AC-M23-42).
  - The card has it only when changing a material is the tip's only idea, or when the bridge cost too much. Then **Got it** is beside it.
  - Pressing it closes the card and turns on Select, with nothing picked. In the card's place: "Tap a piece to change its material." Pick one: "**Wood picked.** Choose a material to change it." Change it: "**Changed to steel.**"
  - The line goes, for good, when you change a piece, choose another tool, undo, open Force Analysis or press Test. After a change it stays for 3 seconds.
  - **It never picks or marks a piece, or says which one.** It uses no hint, changes no star, and adds nothing to undo.

- **AC-M23-86** `[Logic]` + `[Browser]`. **One thing at the bottom.** At most one of these shows: the result, Help me fix it, the replay's bar, Force Analysis's strip, the returning card and its line, the sandbox's own controls. The game's brief messages ("Max length 2.0 m…") show just above whatever is there, and never on top of it.

## Budget and hints
- **AC-M23-87** `[Logic]` + `[Browser]` (revises AC-M20-21). **The budget is in row 1.** Its numbers, bar and stripes stay. Past the budget it says "**Over by $11,111**". *("Over budget by" fits only at 1366.)* There's always a gap between the members and the cost.
  - *Revised 2026-12-27 (S12: the free build shows the cost alone, as a named save does, with Save a copy beside it (AC-S12-01); campaign figures stay; applies from the S12 build; the user agreed)*

- **AC-M23-88** `[Logic]` + `[Browser]` (revises AC-M23-16). **You can tell there are more hints.** *(From your play-test.)*
  - The button has a bulb and "4 left". While the game offers a hint it's pale yellow, with today's still outline kept, as the yellow alone is too faint to rely on. When none is left it says so, as today.
  - **The panel on the left says how many you've seen:** "1 of 4 hints", under the last one, however you opened it. It's a count: it doesn't offer or describe the next. When hints 1 and 2 have been seen, Help me fix it still offers no more (AC-M23-54).

## For everyone, and what doesn't change
- **AC-M23-89** `[Browser]`. **For everyone.** Everything but picking a piece works by keyboard, as today, and the focus is always clear to see. Screen readers hear the tool in use, whether Mirror is on, each material with its price or "current", "locked" or "too long", and the result of a change ("Changed to steel. $2,360 left."), once each. It works in high contrast and with Reduce Motion.
  - *Revised 2026-12-26 (gaps found while writing the tests; the user agreed):* what's left is said once. The budget stays quiet for that change, as "Changed to steel. $2,360 left." says it.

- **AC-M23-90** `[Logic]`. **It never gives the answer, and nothing else changes.** No message, card or price names, marks or ranks a piece to change, or reads the level's solution. Simulation results, costs, stars, hints and saves are the same on every level.

- **AC-M23-91** `[Logic]`. **Size.** At most **11,000 bytes** more than `main` when the build starts. *(The fuller rough version adds 8,971, with Mirror's introduction and the short messages working. The hint count, the words for screen readers and the messages moving above the card are estimated at 400 to 800 more; moving the view isn't in either figure.)* The overall limit goes from 470,000 to **531,000** first (the user, 2026-12-25; AC-M14-27), as `main` with Force Analysis is about 469,600.
  - *Revised 2026-12-26 (gaps found while writing the tests; the user agreed):* at most **13,000 bytes**, not 11,000: a complete version, not yet tidied, adds 13,339. The overall limit stays 531,000.
  - *Revised 2026-12-26 (the user agreed):* the figure it starts from follows `main` when a sandbox PR merges first, so only the toolbar's own bytes count: 471,566 since #137, 473,239 since #138.
  - *Revised 2026-12-26 (it has merged, #140; it added 12,997):* the growth check is retired (docs/TESTING.md §6); only the overall limit is kept.

- **AC-M23-92** `[Manual]`. **You play it,** on a laptop and a real iPad: build both sides; fall twice on level 3, change one piece from the card, say what it will cost before you do it, then undo it; go over budget. Watch for wrong taps beside Mirror and Cancel. Then a new player: do they find Mirror and the next hint without being told? And someone who's played before: can they ignore the tip and carry on?
  - **Played by the user, 2026-12-26: "looks good".** Still to come: a new player, and someone who has played before.

- **AC-M23-93** `[Logic]`. **A piece is squeezed or stretched, never "pulled".** *Added 2026-12-26 (from the Force Analysis play-test; the user approved all 19 lines).* The lines below read as in the last column. No other words, numbers, hints or prices change. 64 bytes, measured, inside AC-M23-91's limit.

  | # | Where you read it | Today | New |
  |---|---|---|---|
  | 1 | After a fall | … was **pulled too hard** and snapped. | … was **stretched too far** and snapped. |
  | 2 | Help me fix it, stone (title) | Stone is weak when it's **pulled** | Stone is weak when it's **stretched** |
  | 3 | Help me fix it, a piece snapped | This piece was **pulled** harder than its material can take … how hard each piece is **pulled** depends on the shape of your bridge. | This piece was **stretched** harder than its material can take … how hard each piece is **stretched** depends on the shape of your bridge. |
  | 4 | The same, The physics | … it broke because it was **pulled** harder than its material can take. | … it broke because it was **stretched** harder than its material can take. |
  | 5 | Help me fix it, the road broke | … it was **pulled or pushed** harder than it can take. | … it was **stretched or squeezed** harder than it can take. |
  | 6 | Help me fix it, the bottom broke (title) | A bridge is **pulled** hardest along the bottom | A bridge is **stretched** hardest along the bottom |
  | 7 | The same, the text | … that's where its bottom edge is **pulled** hardest. A taller bridge is **pulled** much less … | … that's where its bottom edge is **stretched** hardest. A taller bridge is **stretched** much less … |
  | 8 | The Stone card | Strong when it's squeezed, weak when it's **pulled**. | Strong when it's squeezed, weak when it's **stretched**. |
  | 9 | River crossing, a hint's Why? | … squeezed along the top and **pulled** along the bottom. | … squeezed along the top and **stretched** along the bottom. |
  | 10 | Heavy river, a hint's Why? | The same as 9 | The same as 9 |
  | 11 | Railway truss, a hint's Why? | … the less they are squeezed and **pulled**. | … the less they are squeezed and **stretched**. |
  | 12 | Railway truss, a hint's Why? | The bottom of a bridge is **pulled**. | The bottom of a bridge is **stretched**. |
  | 13 | Railway truss, why it works | … the less they are squeezed and **pulled**. | … the less they are squeezed and **stretched**. |
  | 14 | Railway truss, about the real bridge | … each piece is only squeezed or **pulled**. | … each piece is only squeezed or **stretched**. |
  | 15 | Stone arch, a hint | Stone is strong when squeezed but weak when **pulled**. | Stone is strong when squeezed but weak when **stretched**. |
  | 16 | Stone arch, a hint's Why? | A flat stone frame gets **pulled** instead, and snaps. | A flat stone frame gets **stretched** instead, and snaps. |
  | 17 | Stone arch, why it works | Stone holds only a little when **pulled** … | Stone holds only a little when **stretched** … |
  | 18 | Stone viaduct, a hint | … stone snaps when **pulled**. | … stone snaps when **stretched**. |
  | 19 | Stone viaduct, why it works | Stone holds only a little when **pulled** … | Stone holds only a little when **stretched** … |

  **What stays:** "pulled apart"; "stone can take a small pull"; cables that "can pull, but not push"; and ground supports that "pull out".

**Not in this:** folding the left panel by default. It's its own piece of work, later.

## Approved criteria this changes
| Criterion | Change |
|---|---|
| AC-M20-17, AC-M23-33 | The new order; Hint between Help and Force Analysis |
| AC-M20-18 | The light look; Hint's pale yellow; more icons |
| AC-M20-19, AC-M13-03 | New widest cases. The heights and "nothing moves" stay |
| AC-M20-21 | The budget is in row 1, and says "Over by" |
| AC-M14-05, AC-M9-24 | What you pick is purple, not amber (AC-M23-81) |
| AC-M23-42, 46 | When the bridge cost too much: a different shape is among the ideas; with nothing cheaper, a Why of its own |
| AC-M3-11, M8's Hint words, AC-M14's buttons and icons, AC-M19-08, AC-M22-09 | The same changes, in tests the rows above don't name (`toolbar.patch`) |
| AC-M20-25, AC-M23-37 | The same outlines, in new places |
| AC-M23-16 | Hint also turns pale yellow with its outline |
| AC-M23-17 | Mirror's introduction joins the list, after a level's card |
| AC-M23-48 | The card moves to the bottom and may have Select a piece |
| AC-M23-65, 67 | The piece you pick in Force Analysis is outlined in purple. *Codex is building these now; it stays as approved until this slice* |
| AC-M6-14 (now AC-M23-30), AC-M13's card texts, AC-M18-12, AC-M19's hint texts, AC-M23-03, 46 | "Stretched", not "pulled", for a piece (AC-M23-93) |
| AC-S1-16 | The sandbox's cost and vehicle picker are in new places |

**Tests not listed yet:** the tests that press the toolbar, and the pictures they compare, are counted when the tests are written.
