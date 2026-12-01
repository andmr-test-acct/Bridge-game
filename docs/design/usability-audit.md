# Usability audit: M2 to M11 build

**Reviewed:** branch `claude/bridge-m11-build` at `4293d7a` (all ten levels), test build (`npm run build:test`), driven with Playwright through the test hook.
**Viewports:** laptop 1280 × 800, and iPad landscape 1024 × 768 (DPR 2, touch).
**Date:** 2026-11-30.
**Screenshots:** `docs/design/audit/` (39 PNGs, numbered in the order this document uses them).
**Scope:** usability first, then a short section of visual notes for M13. No style decisions are made here; the mock-ups are in [mockups/README.md](mockups/README.md).

**Ranks:** **Blocker** (a player gets stuck or can't do the task), **Major** (it slows or confuses most players, or hides what the game is trying to teach), **Minor** (a nuisance; it has a workaround), **Polish** (it looks unfinished, but works).

---

## Executive summary: the top 10

| # | Issue | Rank | Seen in | Suggested fix |
|---|---|---|---|---|
| 1 | **Panels pile up over the scene and cover what you need to see.** The hint panel sits over the left third of the span, which is exactly where hint 3's guide is drawn. The explanation panel covers the right third, the free body diagram the bottom left, and the result panel the middle of the gap. On the canyon levels the Force Analysis bar covers the high anchors. On the iPad, the result panel and the explanation together hide the whole bridge. The camera never re-frames for an open panel. | Major (close to a blocker on iPad) | 14, 18, 28, 33, 36, 38 | Give panels fixed homes: a left rail for hints, a right rail for the explanation, the bottom for result, replay and the free body diagram. Then frame the camera on the space that's left. Shrink the result panel to a one-line bar once the explanation opens. |
| 2 | **The hint panel is capped at about 200 px and cuts off its content with no sign that it scrolls.** Hint 2 stops mid-sentence. After you press Hint for the 4th time, hint 4's buttons (Load into editor, Why this works, Compare) are out of view, and "Why this works" opens out of sight. | Major | 16, 19, 20, 38 | Scroll the newest hint into view when it's revealed. Let the panel grow to the height of the rail. Show a fade or a scroll bar when there's more below. |
| 3 | **A new player's first try fails, and the explanation doesn't say why.** Wood is the default material, but wheels only roll on Road. Click from bank to bank and you get a wood deck. The result is "left hanging off the edge", and the card says "There is a gap in the road… from x = 0 m to x = 8 m", even though you can see a continuous deck. Nothing on screen says "click a start point, then an end point", the car isn't shown until you press Test, and each member needs two fresh clicks (no chaining). | Major | 03, 04, 05 | Start on Road while the design has no road. Add a card variant: "Your deck is wood. Wheels only roll on Road members." Park the vehicle at the start in Build. Add a one-line prompt on level 1 ("Click a bank, then click 2 m away to lay road"). Consider chained placement (the next member starts where the last one ended). |
| 4 | **After a failure you can't see what broke.** The scene plays on for 3 s, so the bridge has collapsed and the vehicle has fallen off screen by the time the result panel appears. The failed member is gone, and the panel covers the gap anyway. The banner names "M24", but member IDs never appear in Build. | Major | 12, 30, 36 | Show the failure moment behind the result panel (the replay already knows the frame), with the failed member highlighted. Place the panel away from it. Describe members in words, such as "the top chord, 3rd panel from the left (M24)". |
| 5 | **The vehicle hides the members carrying its load.** In Test mode and the replay, the vehicle's body is opaque blue and is drawn over the truss, so the stress colours under it can't be seen. In Force Analysis it's translucent blue on top of blue (tension) members. | Major | 08, 11, 15, 29, 37 | Draw the vehicle behind the members, or only its outline and wheels over them. Don't use a blue that clashes with tension blue: any non-physics hue will do. |
| 6 | **Materials are hard to tell apart.** Road (#4a4a4a), cable (#2b3a4a) and steel (#5f7690) are all dark grey-blues, and the guide's outline (#111827) is darker still. So a steel or cable dash in the guide reads as "some dark dashes". Wood is brown on brown banks. In Test mode every member turns the same green, so you can't tell cables from steel. | Major | 18, 19, 31, 29 | Give the four materials clearly different hues and shapes (road a thick band, steel a mid-width girder, wood with a grain, cable a thin line). In Test mode, keep the shape and let the stress colour fill it. |
| 7 | **The toolbar re-flows under your pointer.** It wraps onto two rows on both viewports. The Cancel button appears while you place a member and pushes Redo and Clear onto the other row. At 1280 × 800, when you're over budget, the HUD's "Over budget" chip overlaps the toolbar and hides Redo. | Major | 03 vs 04, 33, 35 | Give Cancel a fixed slot (or show it next to the placement tooltip). Group the tools in stable clusters, and keep the HUD off the toolbar's row. In Test mode, collapse the build tools instead of greying them out. |
| 8 | **The terrain doesn't show the lesson.** River crossing has no water. Soft soil is drawn in the same brown as rock, and soil anchors use the same symbol as rock anchors. The canyon has no floor, its "high rock" is a flat block, and every bank ends in mid-air. The level note is the only clue. | Major (teaching) | 23, 27, 32 | M13's terrain work. A minimal version first: a water band, soil in its own colour with a different anchor symbol labelled with its kN limit, and a canyon bed. |
| 9 | **See it and the compare view are dense.** See it doesn't zoom to the failed member, and the kN labels and IDs pile up on the very joint it points at. The compare view draws both bridges small inside large panes; its rows name members (M25, M4) that aren't labelled in the panes; rows are cut off on the iPad; and the hint and explanation panels show through its background. On River crossing the materials line doesn't mention that you have no pier. | Major | 14, 21, 33, 39 | Zoom See it to the focused member. Frame the compare panes on the build area. Highlight a member in both panes when you hover or tap its row. Give the compare view an opaque background. Mention a pier difference on the materials line. |
| 10 | **Results don't point you forward or reward you.** After a 3-star pass, "Back to build" is the primary button and "Next level" is secondary. There's no celebration. The Explain button looks like a text field. Semi-solid stars carry a little ring that runs into the next star, and nothing explains what they mean. | Minor to major | 10, 12, 26, 34 | After a pass, make Next level the primary button. Style Explain as a normal button. Draw semi-solid stars as half-filled, with a one-line key on level select. A short win effect (see the M13 priorities). |

**The four known fixes, checked in this build:**
- **The guide on top** is right: dashed, in material colours, over a dark outline, matched members faded (18, 19, 31). It loses force where the material colour is dark (issue 6), and the hint panel covers the first third of it (issue 1).
- **Selling a pier with Select and Delete** works: the pier gets an orange outline when selected, Delete sells it, and the message counts the members (24, 25). But the level note and River crossing's hint 1 still only say "tap its dashed outline; tap it again to sell it", so the new way isn't taught anywhere (23, 38).
- **The explanation panel stays open through Back to build** (14, 38). Correct.
- **The materials-differ line** reads well on Stronger stuff: "6 members use wood where the solution uses steel. Your design costs $1,200 less." (21). On River crossing it says "Your members that match the solution's use the same materials. Your design costs $1,400 less." (39). That's true, but the real difference, the missing pier, goes unmentioned. This follows decision 20, but you may want a pier clause.

---

## What works well

- **The physics language is excellent.** The cards' "What happened / Why / How to think about fixing it" read like a good textbook, with numbers you can check (13, 33). "Force Analysis, with the car in the same place, shows 100%" builds trust.
- **Force Analysis is clear when it isn't crowded.** It shows the legend, "Darkest = 36% of capacity", reaction arrows, and "the car is drawn where the highest load occurs" (08). The unstable message with ringed free joints is immediate (07).
- **Placement feedback is good.** The ghost member, the green snap ring, and the tooltip with length and material, or "Max length 2.0 m" in red (04, 06, 35).
- **The guide fix works.** Dashed on top, faded where you've matched it, with key members highlighted in "Why this works" (18 to 20).
- **The hint confirmation** is honest and short (17), and the assisted note says exactly what it means.
- **The replay** jumps to the failure frame and shows the broken member as two highlighted stubs (15).
- **Touch sizing:** every visible control measured at least 44 × 44 px on the iPad, and nothing was cut off at rest (34, 35). The touch tooltip sits above the finger.
- **Level select** fits ten tiles with room to spare on both viewports (26, 34).

---

## Per-screen detail

### 1. Main menu (01)
- **Polish:** a plain white card over a faded, off-centre level 1. It works, but it gives no sense of the game. "Sandbox" isn't explained.

### 2. Level select (02, 26, 34)
- **Minor:** locked tiles differ from unlocked ones only by a paler number and name, plus a colour lock emoji that clashes with the flat icons. A fresh level 1 shows three empty orange stars, which reads as "failed" rather than "not played".
- **Minor:** semi-solid stars (a light fill, an outline and a small ring) are muddled at tile size: the ring runs into the next star, and they're hard to tell from empty ones (26, zoomed). Nothing on the screen explains them. Suggest a half-filled star and a one-line key under the grid ("◐ earned with help").
- **Polish:** "← Menu" is a full-width bar. There's no level preview, description or best cost on a tile.

### 3. Build mode, first minutes on level 1 (03 to 06, 35)
- **Major (top 10 #3):** the default material is Wood, and the road needs Road. Nothing tells you how to place a member, and the car isn't shown.
- **Minor:** placement doesn't chain. After A1 → (2, 0), the next click starts a new member, so a deck of four pieces takes eight clicks, and it's easy to leave gaps.
- **Minor:** an invalid end point (too long) keeps the placement going from the old start. A message toast at the bottom then repeats the tooltip, so "Max length 2.0 m" shows twice. The next click, meant as a new start, becomes this member's end, which is easy to miss.
- **Minor:** the default 1 m grid doesn't reach the 1.5 m truss heights the references and hint 3 use. Tracing does snap to the guide, but a player building from a picture of a Warren truss will hit "Max length" at (1, 2).
- **Minor:** the road-level grid line runs straight across the gap and looks like a road is already there (03).
- **Polish:** the start side isn't marked; only the goal flag shows which way the vehicle goes. The flag sits beyond the roller, on the bank.

### 4. Build with each tool (06, 24)
- **Build:** good feedback (above). The Cancel button shifts the toolbar (top 10 #7).
- **Select:** a selected joint is hard to spot. In 09 the J5 marker is a small dark notch among labels. Suggest the #ffb300 selection ring at 1.5× size. A selected pier gets a clear orange outline (24).
- **Delete:** with a pier selected, the button still just says "Delete". Suggest "Sell pier ($1,500)" while one is selected, which would also teach the feature.
- **Mirror:** not reviewed (it's on the backlog for rework).
- **Clear:** the confirmation is clear and says Undo brings it back.

### 5. Force Analysis (07, 08, 09, 14, 28, 33)
- **Major:** the vehicle overlay is translucent blue on blue tension members (top 10 #5).
- **Major:** with a joint selected, the kN labels, member IDs, the hover tooltip and the arrows pile up on the joint (09, 14, 33). Arrows are short at normal zoom. This is the "overlapping kN labels" backlog item, but See it makes it the first thing many players see.
- **Minor:** the explainer runs to three lines on the laptop, and the bar (about 100 px) covers the top of tall levels: in 28 the left high anchor and its cable end are under it.
- **Minor:** on the canyon, the reaction arrow at the top-right anchor lies along the cable and is hard to pick out (28).
- **Question:** colours are scaled to the most-used member ("Darkest = 36% of capacity"). So a safe bridge (08, peak 36%) shows strong reds and blues that look alarming. That's deliberate (AC-M4-21), but you may want an "absolute" option, or a paler ramp when the peak is low.
- **Minor:** in the compare view the vehicle slider shows while the load case is Worst case ("front wheels 59% across" beside "drawn at 57%"), which contradicts the explainer (21, 39).

### 6. Test mode (11, 29)
- **Major:** the vehicle covers the members it loads (top 10 #5). On Stronger stuff the car body hides the whole height of the 1 m truss (11).
- **Major:** every member is the same green below 60%, so in Test mode you can't tell materials apart (top 10 #6). Green is also the grass edge, the Test button and success.
- **Minor:** the build toolbar stays on screen, greyed out, above the test bar: 17 disabled buttons of clutter.
- **Minor:** the camera doesn't move. On The canyon the heavy truck starts half off screen to the left (30), and a falling vehicle leaves the frame.
- **Minor:** two different statements: the test bar says "Failed: a vehicle fell", and the banner says "Wood member M24 failed in buckling".

### 7. The result panel (10, 12, 13, 36)
- **Major (top 10 #4):** the panel covers the gap, and the scene behind it shows the aftermath, not the failure.
- **Minor:** after a pass, Next level isn't the primary action (10).
- **Minor:** Explain is a full-width box styled like a text input; pressed, it turns solid blue (12, 13). Every other button is a pill.
- **Minor:** three empty stars on a failure add nothing.
- **Polish:** a pass has no moment of reward: no sound (out of scope), no motion, no confetti.

### 8. The replay (15, 37)
- **Works:** the failure frame, the highlighted broken member, Step, and the ⚠ Failure jump.
- **Minor:** 13 controls in one bar, wrapping to three rows when the explanation is open. "⏮ Mark" and "Mark ⏭" are jargon, and the coloured ticks on the scrubber (red failure, dark result, yellow breaks) have no key.
- **Minor:** the disabled build toolbar stays on screen.
- **Minor:** the vehicle body covers the truss here too (37).

### 9. Hints and the guide (16 to 20, 22, 31, 38)
- **Major (top 10 #1 and #2):** the hint panel overlaps the first third of the span, where the partial guide is drawn, and clips its own content.
- **Major (top 10 #6):** steel's dash (#5f7690) on the dark outline is low-contrast. Seen at normal size, Stronger stuff's key member, the steel top chord, is a "dark dashed line", not obviously "steel" (18, 19). Cable has the same problem.
- **Minor:** after Load into editor, the full guide stays on over an identical design, so every member is drawn twice (22). Suggest turning the guide off once loaded (Show guide brings it back).
- **Works:** the confirmation text, the assisted note, "9 of the solution's 27 members", "The solution costs $4,190", and the yellow highlights from "Why this works" on the guide (20).

### 10. The explanation side panel (05, 13, 14, 33, 36)
- **Works:** wording, the context line "About your last test", See it, and staying open.
- **Major (top 10 #3):** the gap card for a wood deck (05).
- **Minor:** the panel's lower part is slightly see-through, so the scenery bleeds into it (13, 36).
- **Minor:** when the result panel is open, the dimmed backdrop stops at the panel's left edge. The right end of the toolbar stays bright and the rest is dimmed, which looks broken on the iPad (36).
- **Minor:** See it switches you to the Select tool without saying so (14).

### 11. The compare view (21, 39)
- See top 10 #9. Also: the hint panel's text shows faintly through the compare view's background on the iPad (39: "Show guide", "Hint 4: The full solution", "About your last test"). The solution's figures are cut off at the bottom of the pane (39: "P1 reaction").

### 12. River crossing and the pier (23, 24, 25)
- **Works:** Select and Delete, the selection outline, one undo, and the message.
- **Minor:** the level note is three lines long and only teaches the tap. It's also the only text that explains "joints you built at that spot before buying stay separate", which is a trap a sentence can't fix. Suggest snapping existing joints at the pier top onto the pier when you buy it (a design question for you).
- **Minor:** "Pier P1 sold…" uses an ID the player never sees; "The pier was sold…" is enough on a one-pier level.
- **Polish:** the unbought pier and the build area are both dashed rectangles with different meanings.

### 13. Long spans: The canyon and Last crossing (27 to 30, 32, 33)
- **Works:** the default camera fits the whole span horizontally on both viewports.
- **Major (top 10 #1):** the high anchors are at the very top, under the level note (27, 32) or the Force Analysis bar (28). Suggest framing the camera on the build area plus the anchors, inside the space the panels leave.
- **Minor:** the truck starts half off screen, and the camera doesn't follow it (30).
- **Minor:** on Last crossing the wrong attempt also goes over budget, and the "Over budget" chip pushes the HUD over the toolbar (33, top 10 #7).
- **Major (top 10 #8):** soft-soil rims look like rock, and the "high rock" reads as a tall box.

### 14. The iPad (34 to 39)
- **Works:** 44 px targets everywhere, the tooltip above the finger, level select.
- **Major:** the toolbar takes about 110 of 768 px. Add the level note, the hint panel, the explanation panel and the HUD, and the scene is a narrow strip in the middle (38). With the result panel and the explanation open, none of it shows (36).
- **Minor:** a trailing separator is left at the end of the toolbar's first row (34, 35).

---

## Visual observations (for M13)

- **It looks like a diagram, not a game.** A pale grid fills the sky, the banks are flat brown slabs, and there's nothing below the banks. Vehicles are a rectangle and some circles. Nothing moves except the test.
- **Colour roles collide.** Green means grass, the Test button, the "<60%" stress band, success and See it. Blue means the vehicle, tension, selected tools and the Explain button. Red means compression, ">90%", the goal flag, invalid and "Not passed". Each physics colour should be reserved for the physics, and the chrome should use other hues.
- **The materials have no character.** They're straight strokes of 4 to 6 px in four similar dark tones plus brown.
- **The chrome is heavy and inconsistent.** Three styles of panel (white cards, a tinted note, a translucent explanation), a full-width Explain box, a full-width Back button, an emoji lock, emoji-style ⏪ icons next to plain text icons (✕, ▶).
- **Dashes are overused.** The build area, an unbought pier, the guide, the vehicle in Force Analysis, slack members and the replay ghost are all dashed.
- **Flatness hurts clarity in three places:** you can't tell soil from rock, water from air, or road from cable. Each of these is a game rule, not decoration.
- **Good things to keep:** crisp vector lines at any zoom, the white joint rings, the anchor symbols (pin and roller are distinct), and the restrained typography.

---

## Questions for you

1. **Default material and chaining:** should a fresh design start on Road, and should placement chain from the last joint (with Esc or a tap on empty space to stop)?
2. **Panel layout:** are you happy for panels to get fixed homes (hints in a left rail, the explanation in a right rail, results along the bottom), with the camera framing what's left? Or do you prefer floating panels you can move and minimise?
3. **After a failure:** should the scene behind the result panel jump back to the failure moment automatically, rather than showing the aftermath?
4. **Force Analysis colours:** keep the "scaled to the most-used member" ramp, or add an absolute mode, so a bridge at 36% looks calm?
5. **Buying a pier over existing joints:** should joints already at the pier top attach to the pier when you buy it?

## How this was checked
Every screen was reached through the UI (clicks or taps) or the test hook (`loadDesign`, seeded progress), and every screenshot was looked at before it was judged. The wrong designs are each level's M11 "typical wrong first attempt" (`tests/fixtures/levels-wrong/`), and the bridges for hints, the pier and the canyon are the level references. There were no console errors in any session.
