# A simpler Force Analysis, and the toolbar: options

**Mock-ups only (2026-12-25). Nothing here is agreed.** Drawn in a throwaway copy of the game, so the bridges, forces and percentages are real. Part 1 is Force Analysis. Part 2 is the toolbar.

**The bridges.** Level 3, all wood (`tests/fixtures/levels-wrong/stronger-stuff.json`): piece M24, in the top, is squeezed until it breaks. Level 1, road only: it folds with nothing broken.

# Part 1: Force Analysis

## Today
One press on Open Force Analysis gives you arrows, piece names, kN, a load case menu and a free body diagram. On the iPad the key to the colours is cut off, so nothing in view says what red means. [Today, iPad](01-today-ipad.jpg)

## The idea
The same strip as Help me fix it, in the same place, asks three questions:

| Button | What you get |
|---|---|
| **How hard?** | How close a piece is to its limit |
| **Pulled or squeezed?** | Which way the force goes |
| **All the forces** | Today's detail: arrows, kN, reactions, load cases, the vehicle slider, the free body diagram |

The game remembers which one you used last. An engineer presses All the forces once, and it opens there from then on.

## The first view: two options

| | A. One piece at a time | B. The whole bridge (recommended) |
|---|---|---|
| Picture | [iPad](02-option-a-ipad.jpg) | [iPad](03-option-b-ipad.jpg) |
| A beginner sees | Their bridge as built. One piece is coloured, with a card and a scale beside it. Tap another piece to read that one | The whole bridge in the test's green, amber and red. One piece is outlined, with a scale and a sentence below |
| An engineer presses | All the forces, on the card | All the forces, on the strip |
| For | The calmest. It shows nothing about the other pieces | Your players said the colours help. They're the ones just seen in the test. The strip never covers the bridge |
| Against | You tap piece by piece to compare. The card covers the scene, and must dodge tall bridges | More colour at once |
| Gives the answer? | Least | It outlines one piece, but the colours show which others work hard, as today's Force Analysis does. On Where, the test's colours already show them |
| Size (a guess) | 4 to 6 KB | 3 to 5 KB |

**I recommend B.** What overwhelms is the arrows, names and numbers, more than the colours.

*On size:* the mock-up with both options in it is 4,993 bytes bigger than today's build. It leaves some things out (see "Not drawn"). 15,062 bytes are left.

## What the first view says
- **After a fall:** "This piece reached its limit and broke", marked **From your test**.
- **After you change something, or from the toolbar:** a percentage, marked **Estimate**, for the vehicle's whole way across. The tag's edge is dashed, so it doesn't rely on colour.
- **When the bridge can move:** no scale and no percentage. The joints that can swing are ringed, with arrows. [Level 1, iPad](06-bridge-can-move-ipad.jpg)
- Ordinary Force Analysis never includes shaking or any other disaster.

**The route:** [Where, How hard?, a change, Test](07-the-route-laptop.jpg). In the picture, the changed piece drops to 33%. The estimate puts three others over their limit, and the next test fails too. The strip stays on the piece you changed, so you see what your change did. It doesn't jump to the next weak one, because that would lead you to the answer piece by piece. **Hardest piece** takes you there if you ask.

## One meaning for red
**Colour says how hard. Arrows say which way.**

| | Meaning | Second cue |
|---|---|---|
| Green | Easy (under 60%) | Plain |
| Amber | Working hard (60 to 90%) | Bars, set wide |
| Red | Near its limit (over 90%) | Bars, set close |
| ▸◂ | Squeezed | The word |
| ◂ ▸ | Pulled | The word |
| Dashed grey | Loose | The dashes |

- The limits are the test's own. [Test, Force Analysis and the sandbox, with one key](08-one-meaning-for-red.jpg). Every piece in the sandbox's picture is green, so it wouldn't change.
- [Pulled or squeezed?, laptop](04-pulled-or-squeezed-laptop.jpg) says that being squeezed isn't a problem in itself.
- **What goes:** blue for pulled and red for squeezed. Engineers may miss it. All the forces keeps the words tension and compression.
- **Scaled** goes too, since its darkest shade can mean 4%, which red can't.
- The rings on joints that can move become dark orange, like Where's outline.

## All the forces
[iPad](05-all-the-forces-ipad.jpg). The free body diagram gets a full-width table, so its rows aren't cut off. The arrows on the pieces go away while a joint is picked: the diagram shows the force on the *joint*, which points the other way, and both at once would confuse.

## Keep this mark (a separate question)
[Laptop](09-keep-this-mark-laptop.jpg). A small label in Build, "Broke here last test", only if you ask for it, and gone at the next Test. You took marks out of Build on 2026-12-25 because the outlines gave the answer away. This marks one piece, which you've already been shown. I'd still leave it out until new players say they lose the place.

## Approved criteria this would change
| Criteria | Change |
|---|---|
| AC-M4-12, AC-M4-21, AC-M13-16, AC-M19-14 | The colours, the key; Scaled goes |
| AC-M4-13, AC-M12-15, AC-M19-13 | A piece's numbers show in the strip or card |
| AC-M4-14, 15, 18, 20, 22 to 24 | Same content, now under All the forces |
| AC-M4-16, AC-M13-25 | The words, the ring's colour, and where the message sits |
| AC-M13-17, AC-M23-45 | Open Force Analysis shows the whole bridge and picks the piece. The zoom and the free body diagram stay for All the forces |
| AC-M5-15 and the replay's key | The bars are added; the colours and limits stay |
| AC-M18-11 | The stone line can't say "red is squeezed" |

**Option A** also needs a rule for where the card goes. AC-M4-17, AC-M5-27 and AC-M23-48 stay as they are.

## Not drawn, not checked
- **The other pieces' colours after a fall** are worked out, not recorded, so one piece is amber here and green on Where. The build should use the test's own colours until you change something.
- The compare view, which uses Force Analysis's bar today, and soil supports' labels.
- The camera is further out than today in All the forces, so labels sit closer together at a busy joint.
- Checked: the strip and card fit at 1366 × 768, 1280 × 720 and 1024 × 768 with touch, and on the iPad in the wide test font. Touch buttons are at least 44 px high. **Not checked:** a real iPad, a screen reader, colour-blind players, or new players.

## Questions for you: Force Analysis
1. **First view:** A (one piece) or B (the whole bridge)? *Recommend B.*
2. **One meaning for red** on every screen, with bars as the second cue, and arrows for pulled and squeezed? *Recommend yes.*
3. **Blue and red for pulled and squeezed:** drop them everywhere, or keep them inside All the forces? *Recommend drop, or red has two meanings again.*
4. **Scaled:** drop it? *Recommend yes.*
5. **After a change:** stay on the piece you changed, with a Hardest piece button? *Recommend yes.*
6. **Remember the last view** between visits? *Recommend yes.*
7. **Keep this mark:** add it? *Recommend not now.*

# Part 2: the toolbar

## Today's trap
With Select or Erase on, the material looks just as "on" as the tool, so two buttons claim to be in use. Nothing says what a tap will do. See the first row of [the states](12-toolbar-states-ipad.jpg).

## Two options

| | 1. Clearer, same places (recommended) | 2. Materials belong to Build |
|---|---|---|
| Picture | [iPad](10-toolbar-option-1-ipad.jpg) | [iPad, with Select on](11-toolbar-option-2-ipad.jpg) |
| What changes | Build, Select and Erase become one joined switch, with the tool in use dark. A few words beside Mirror say what you're doing: "Building with wood" | As 1, but the materials only show with Build on. Otherwise a sentence takes their place |
| For | Every button keeps its order and its shortcut. The second row moves 8 px left; the first row doesn't move | The materials can't be mistaken for a tool |
| Against | Still a full bar | From Select or Erase, a material is two presses away. Erase then Wood is one press today. The locked materials vanish too |
| Size (a guess) | 1 to 1.5 KB | 1.5 to 2 KB |

**I recommend 1.** It fixes the trap and nobody has to relearn anything.

## The states, without relying on colour
[Six states, iPad](12-toolbar-states-ipad.jpg)

| State | How it looks |
|---|---|
| Tool in use | Dark, with white words |
| Material in use, Mirror on | A thick outline and a tick |
| Material remembered, another tool on | A dashed outline |
| Locked on this level | A padlock and a dashed outline |
| Can't be used now (Redo, Lay road) | Faded, as today |
| The guide points at it | Today's thick orange outline |

- **Speed** loses its outline, like Clear, so Test, Hint and Help stand out more. Undo and Redo, View and Help stay as you decided.
- **A crowded joint by touch:** [with Erase held on a joint](13-crowded-joint-ipad.jpg), today's ring fills and its pieces fade. New: the words say "Hold: removes 4 pieces" before anything goes.

## Steel still picked after Try it and Lay road
Today Steel stays picked, and only its button says so. With option 1 the bar also reads "Building with steel" (the last row of the states). **I'd change nothing else yet.** Watch new players first: if they build all in steel without meaning to, the simplest fix is for Lay road to go back to the material you had before Try it.

## Approved criteria this would change
| Criteria | Change |
|---|---|
| AC-M20-17 | The words share Cancel's place (they hide while Cancel shows). Option 2 also changes when the materials show |
| AC-M20-18, AC-M14-31 | The joined switch, the dark tool, the tick, the padlock; Speed has no outline |
| AC-M20-19 | The second row's places move once, by 8 px. After that nothing moves |

## Checked, and not checked
- Checked in the mock-up on level 3: nothing overlaps, is cut off or moves between states at 1366 × 768, 1280 × 720 and 1024 × 768 with touch, and on the iPad in the wide test font. Touch buttons are at least 44 px high.
- **Not checked:** the other levels, the sandbox's bar (its vehicle picker is in Hint's place), a mouse in a 1024 px window, a real iPad, a screen reader, or new players.

## Questions for you: the toolbar
8. **Option 1 or 2?** *Recommend 1.*
9. **The words beside Mirror,** such as "Building with wood"? *Recommend yes.*
10. **Speed without its outline?** *Recommend yes.*
11. **Steel after Try it:** leave it, and watch new players? *Recommend yes.*
12. **Order:** Force Analysis first, the toolbar as its own slice? *Recommend yes; neither needs the other.*

## Added after the user's answers (2026-12-25, coordinator)
- **The user's idea for red:** keep today's blue for pulled and red for squeezed, and mark pieces near their limit with a pattern. [Tried in the real game, with stripes and with dots](14-stripes-idea.jpg). **Stripes are clearer** at iPad size. If chosen, one rule holds everywhere: *stripes mean near its limit* (over 90%). How hard? keeps the test's green, amber and red, with the same stripes on red; amber has no pattern. The wide and close bars above go. Scaled can stay in All the forces, since the stripes mark the limit whatever the shade. Red still has two meanings between the first two views; the key and the stripes say which.
- [A and B side by side](15-a-or-b.jpg), for the first view.
- **Chosen by the user, 2026-12-25:** B, with stripes; no "Hardest piece", no "Keep this mark". **Both toolbar options were turned down;** the user is working on the toolbar. The chosen views: [How hard?](16-chosen-how-hard-ipad.jpg), [Pulled or squeezed?](17-chosen-pulled-or-squeezed-ipad.jpg). Pictures 01 to 13 are from before this choice, so their dark bars, and their colours in Pulled or squeezed? and All the forces, are out of date.
