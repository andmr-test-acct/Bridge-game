# S20: Help in Create, Discover and Survive

**Status: draft, not approved.** Written 2026-12-30, checked the same day by the Help redesign chat and the campaign chat; their changes are in. Backlog card B-099. No tests or code until you say yes. Build only after the campaign's M32 is merged.

**Words:** section 6 of `docs/design/2026-12-help-and-forces-wording.md` on `claude/bold-archimedes-f3ne9j` (approved 2026-12-30). Words marked **New** or **Changed** below differ from it and need your yes.

**In:** a Help button and sheet in Create, Discover and Destroy it (Survive). **Out:** any change to Help in the levels; All the forces in plain words (campaign); result lines.

## Questions (your answers change the criteria below, which assume each recommendation)

Checked in the game on `main` (`ed7b5c9`), 2026-12-30.

1. **Help me fix it is offered in Create after a failed test** (and in Discover, by the code). Section 6 assumed it wasn't, so it left out two things. **Recommended: keep both** the Help me fix it entry and "From your test". Other: leave them out, as written.
2. **Edit, inside Destroy it, shows the building toolbar and no Help.** Which Help there? **Recommended: the building Help,** as in Create, because you're building. Others: none, as today; or the page about disasters.
3. **Create has two buttons the levels don't:** the vehicle picker and Save a copy. **Recommended: a row for each** (words in AC-S20-05). Other: no rows.
4. **"What does this mean?" links** (from M32, levels only). **Recommended: also in Create and Discover,** which now have the entries they open. None in Destroy it. Other: levels only.
5. **"Press Reset to change it"** (Traffic) is only true once a disaster has started. Before that, the Traffic button works. **Recommended: "Without it, an earthquake does much less. Once a disaster starts, press Reset to change it".** Other: the approved words.
6. **M32 also adds a sentence to Why,** in the levels only: "By our estimate, 5 of your 23 pieces go over their limit during the crossing." **Recommended: show it in Create and Discover too** (the campaign chat suggested it). Other: levels only.
7. **Size.** 3,000 bytes (AC-S20-12) is a guess. **Recommended: first build a throwaway rough version to measure it,** never pushed. Other: approve the guess; the build stops and reports if it runs over.

## Criteria

Sizes: 1366 × 768 and 1280 × 720 with a mouse, 1024 × 768 with touch, in the test font.

### Create and Discover

"Create" is every place you build there: the six sites, Remix a level and your saved bridges. "Discover" is every famous bridge.

- **AC-S20-01** `[Browser]`. **The Help button** is in the toolbar's top row, in the same place as in the levels (before Force Analysis), and in that place in Tab order. It goes away during a test, on a result and in the replay. The toolbar stays as tall as today, and nothing in it overlaps.
  - *Measured 2026-12-30 (DejaVu Sans):* with Help added, the bar is 102 px by touch and 82 px by mouse, no overlap. Tried on Soft ground and High rocks with "Two trucks (convoy)" chosen, and on Bandra-Worli Sea Link. The button is 59 × 44 px by touch, 67 × 32 px by mouse.
- **AC-S20-02** `[Browser]`. **Opening and closing** work as in the levels: it opens on How to build; Close, Esc or a press outside closes it. Your bridge and Undo are untouched, opening and closing it isn't a change to the bridge, and nothing is saved by it. There is no Demos entry.
- **AC-S20-03** `[Logic]`. **How to build:** Road first, Triangles, Build taller, Mirror, Change a piece, Building below, Piers, Moving around, with today's words. All eight are there whatever your campaign progress. No The goal, Stars and the badge, Bridges of the world, Demos or "Still to come".
- **AC-S20-04** `[Logic]`. **Materials:** one entry for each material the toolbar offers, with the levels' words. No "Unlocked" label and no "Still to come".
- **AC-S20-05** `[Browser]`. **What the buttons do:** as in the levels (AC-M30-05, keys for a mouse only), with these differences.
  - No Hint row.
  - **Changed** (the Levels row takes the button's name): in Create, "Menu: Goes back to the menu. Your bridge is kept"; in Discover, "Bridges: Goes back to the bridges. Your bridge is kept".
  - **New**, where the toolbar has the button: "Vehicle: Chooses what crosses the bridge"; "Save a copy: Keeps this bridge under a name of its own" (question 3).
- **AC-S20-06** `[Logic]`. **Reading the forces:** the levels' seven entries, same words (question 1).
- **AC-S20-07** `[Browser]`. **"What does this mean?" links** work in Create and Discover as in the levels, in Force Analysis and in Why (AC-M32-06 and 07) (question 4).
- **AC-S20-14** `[Browser]`. **Why's count sentence** shows in Create and Discover as in the levels (AC-M32-03) (question 6).

- **AC-S20-15** `[Browser]`. **It fits:** at the three sizes no tab scrolls, and the sheet keeps one size from tab to tab.
  - *Measured 2026-12-30 (DejaVu Sans, mouse's words),* by changing today's sheet in the browser: What the buttons do, without Hint and with the Vehicle, Save a copy and "Bridges" rows, is 522 px at 1024 × 768 and 508 px at the other two sizes. No scroll.

### Survive (Destroy it)

- **AC-S20-08** `[Browser]`. **The Help button** is in Destroy it's top bar, just before Menu. The bar stays one row and nothing overlaps. It is at least 44 × 44 px by touch. While a disaster or a replay is moving, it's greyed out and stays in its place.
  - *Measured 2026-12-30 (DejaVu Sans)* at all three sizes, with a saved bridge's 40-character name: one row, 58 px, no overlap. The button is 44 × 44 px by touch, 49 × 44 px by mouse.
- **AC-S20-09** `[Logic]` + `[Browser]`. **One page,** no tabs, six entries, each with a picture. No scrolling at the three sizes.

  | Entry | Words |
  |---|---|
  | Pick a disaster | Choose one, then how hard it hits: Strong, Severe or Extreme. Then press the big button |
  | Aim or Random | Aim picks the spot for the monster and the rocks. Random surprises you |
  | Traffic | **Changed:** Without it, an earthquake does much less. Once a disaster starts, press Reset to change it (question 5) |
  | Disasters add up | Damage and snow stay. Reset gives you a whole bridge |
  | Stronger, same disaster | It starts fresh, unless something broke, you mixed disasters, or it's snow |
  | Why did it break? | What broke first, and why. See it shows the forces |

  "Stronger, same disaster" matches the rule you approved for S19 (AC-S19-01).
  - *Tried 2026-12-30* with these six entries in today's sheet: no scroll at the three sizes. The page itself isn't built yet.
- **AC-S20-10** `[Browser]`. **Closing** Help (Close, Esc or a press outside) closes only Help. You're still in Destroy it, with the same bridge, run and card.

### Edit, inside Destroy it (question 2)

- **AC-S20-11** `[Browser]`. Edit's toolbar has the same Help button as Create, and its building Help, without what isn't true there. There is no traffic test in Edit.
  - **Reading the forces:** four entries: Stretched or squeezed?, How hard?, Long pieces bend, This bridge can move. No Help me fix it, Pause and replay, or Estimate or test?.
  - **What the buttons do:** no Normal or Slow-mo row (the speed doesn't change a disaster). The Test row takes the button's name ("Shake it!", "Call it!" and so on), with its key T by mouse: **New:** "Goes back and starts the disaster". **Changed:** "Force Analysis: Shows which pieces work hardest"; "Other keys: Delete removes the piece you selected"; "Menu: Goes back to the menu", plus "Your bridge is kept" for one of your saved bridges.
  - No "What does this mean?" links and no count sentence.
  - Opening and closing Help isn't a change to the bridge: the end card and Disaster moment are still there afterwards (AC-S18-02).

### Size and play

- **AC-S20-12** `[Logic]`. **Size.** At most **3,000 bytes** over `main` when the build starts, and at most 650,000 in all. *A guess, not measured (question 7).* If a build goes over, it stops and reports. I'd drop the links (AC-S20-07, 14) and Edit's Help (AC-S20-11) first, and keep Survive's page. `main` is 640,988 before M32, which may add up to 4,000. The campaign says about 5,000 bytes will be left after M32 (2026-12-30), shared with All the forces.
- **AC-S20-13** `[Manual]`. **You play it,** on the laptop and the iPad: open Help in a Create site, on a famous bridge, in Destroy it and in its Edit.

## Approved criteria this changes (each needs your yes)

| Criterion | Today | Becomes |
|---|---|---|
| AC-M23-33, AC-M23-77 | No Help in the sandbox | Help in Create and in Destroy it's Edit |
| AC-S4-08 | Edit shows no Help | It shows Help (question 2) |
| AC-M26-05 | A famous bridge has no help | It has Help; still no hints |
| AC-S4-05 | Destroy it's top bar | Gains Help before Menu |
| AC-M32-06, AC-M32-07 | Links in the levels | Also in Create and Discover (question 4) |
| AC-M32-03 | Why's count sentence in the levels | Also in Create and Discover (question 6) |

The test-writer lists any other old test that expects no Help (known: the M26, M28 and M29 Discover tests).
