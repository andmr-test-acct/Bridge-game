# S20: Help in Create, Discover and Survive

**Status: approved by you, 2026-12-30,** with the new wording and the changes to earlier criteria listed at the end. Written 2026-12-30, checked the same day by the Help redesign chat and the campaign chat; their changes are in. Backlog card B-099. Build only after the campaign's M32 is merged.

**Words:** section 6 of `docs/design/2026-12-help-and-forces-wording.md` on `claude/bold-archimedes-f3ne9j` (approved 2026-12-30). Words marked **New** or **Changed** below differ from it (approved with these).

**In:** a Help button and sheet in Create, Discover and Destroy it (Survive). **Out:** any change to Help in the levels; All the forces in plain words (campaign); result lines.

## Decided by you, 2026-12-30
You agreed with the Help redesign chat's answers to the seven questions.

1. Create and Discover explain **Help me fix it** and "From your test": Help me fix it is offered there after a failed test (checked in the game on `main` `ed7b5c9`; section 6 had assumed it wasn't).
2. **Edit inside Destroy it** gets the building Help, without what isn't true there.
3. **The vehicle picker and Save a copy** each get a row.
4. **"What does this mean?" links** also in Create and Discover, if there's room. None in Destroy it.
5. Traffic reads **"Once a disaster starts, press Reset to change it"**. *Reworded 2026-12-31: see AC-S20-09.*
6. **Why's count sentence** also in Create and Discover, if there's room. (This answer came from the Help chat after your message; question 6 was added after its first check.)
7. **A throwaway rough version** was measured first (below).

**There is room.** See AC-S20-12.

## Measured on a rough version, 2026-12-30
`main` `ed7b5c9` with the M32 build (`claude/bridge-m32-build` `d6b4dd9`, not yet merged), in DejaVu Sans. Never pushed.

| Build | Bytes | Over M32 |
|---|---|---|
| `main` today | 640,988 | |
| With M32 | 644,963 | |
| All of S20 | 647,673 | 2,710 |
| Without the links (4) | 647,687 | 2,724 |
| Without Edit's Help | 647,197 | 2,234 |

- The links and the count sentence (4 and 6) are free: M32 already has them, and this only stops hiding them.
- Left after all of S20: **2,327 bytes**, for the campaign's All the forces (the campaign expects about 2,000; not measured). *2026-12-30: you said not to worry about it; its size is sorted out later.*
- No tab and no page scrolls at the three sizes. The sheet is 522 px at 1024 × 768 and 508 px at the other two in Create, Discover and Edit, and 496 px in Destroy it.

## Criteria

Sizes: 1366 × 768 and 1280 × 720 with a mouse, 1024 × 768 with touch, in the test font.

### Create and Discover

"Create" is every place you build there: the six sites, Remix a level and your saved bridges. "Discover" is every famous bridge.

- **AC-S20-01** `[Browser]`. **The Help button** is in the toolbar's top row, in the same place as in the levels (before Force Analysis), and in that place in Tab order. It goes away during a test, on a result and in the replay. The toolbar stays as tall as today, and nothing in it overlaps.
  - *Measured 2026-12-30 (DejaVu Sans):* with Help added, the bar is 102 px by touch and 82 px by mouse. The button is 59 × 44 px by touch, 67 × 32 px by mouse. No overlap with the site names.
  - *Revised 2026-12-30 (the tests found clashes that an earlier check missed; you chose this fix):* **on a laptop window 1200 to 1365 px wide, a saved or famous bridge's cost takes less room, so the name before it fits.** "Discover" stays above a famous bridge's name. You first chose to hide that word, then chose this instead.
    - *Why:* with Help, a famous bridge's name ran 12 px into the second row, and a 40-character saved name was cut off at 1280 x 720. One very long word pushed Test off the screen.
    - *Measured 2026-12-30 (DejaVu Sans)* on a rough version: with the cost at 120 px, all four famous bridges and a 40-character name fit at 1280 and 1366 px.
- **AC-S20-02** `[Browser]`. **Opening and closing** work as in the levels: it opens on How to build; Close, Esc or a press outside closes it. Your bridge and Undo are untouched, opening and closing it isn't a change to the bridge, and nothing is saved by it. There is no Demos entry.
- **AC-S20-03** `[Logic]`. **How to build:** Road first, Triangles, Build taller, Mirror, Change a piece, Building below, Piers, Moving around, with today's words. All eight are there whatever your campaign progress. No The goal, Stars and the badge, Bridges of the world, Demos or "Still to come".
- **AC-S20-04** `[Logic]`. **Materials:** one entry for each material the toolbar offers, with the levels' words. No "Unlocked" label and no "Still to come".
- **AC-S20-05** `[Browser]`. **What the buttons do:** as in the levels (AC-M30-05, keys for a mouse only), with these differences.
  - No Hint row.
  - **Changed** (the Levels row takes the button's name): in Create, "Menu: Goes back to the menu. Your bridge is kept"; in Discover, "Bridges: Goes back to the bridges. Your bridge is kept".
  - **New**, where the toolbar has the button: "Vehicle: Chooses what crosses the bridge"; "Save a copy: Keeps this bridge under a name of its own".
- **AC-S20-06** `[Logic]`. **Reading the forces:** the levels' seven entries, same words.
- **AC-S20-07** `[Browser]`. **"What does this mean?" links** work in Create and Discover as in the levels, in Force Analysis and in Why (AC-M32-06 and 07).
- **AC-S20-14** `[Browser]`. **Why's count sentence** shows in Create and Discover as in the levels (AC-M32-03).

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
  | Traffic | **Changed:** Without it, an earthquake does much less. Once a disaster starts, Reset lets you change it |
  | Disasters add up | Damage and snow stay. Reset gives you a whole bridge |
  | Stronger, same disaster | It starts fresh, unless something broke, you mixed disasters, or it's snow |
  | Why did it break? | What broke first, and why. See it shows the forces |
  - *Revised 2026-12-31 (AC-M20-25 wants "press X" to name a toolbar button; you agreed):* the Traffic entry ends "Reset lets you change it", not "press Reset to change it".

  "Stronger, same disaster" matches the rule you approved for S19 (AC-S19-01).
  - *Tried 2026-12-30* with these six entries in today's sheet: no scroll at the three sizes. No scroll in the rough version too.
- **AC-S20-10** `[Browser]`. **Closing** Help (Close, Esc or a press outside) closes only Help. You're still in Destroy it, with the same bridge, run and card.

### Edit, inside Destroy it

- **AC-S20-11** `[Browser]`. Edit's toolbar has the same Help button as Create, and its building Help, without what isn't true there. There is no traffic test in Edit.
  - **Reading the forces:** four entries: Stretched or squeezed?, How hard?, Long pieces bend, This bridge can move. No Help me fix it, Pause and replay, or Estimate or test?.
  - **What the buttons do:** no Normal or Slow-mo row (the speed doesn't change a disaster). The Test row takes the button's name ("Shake it!", "Call it!" and so on), with its key T by mouse: **New:** "Goes back and starts the disaster". **Changed:** "Force Analysis: Shows which pieces work hardest"; "Other keys: Delete removes the piece you selected"; "Menu: Goes back to the menu", plus "Your bridge is kept" for one of your saved bridges.
  - No "What does this mean?" links and no count sentence.
  - Opening and closing Help isn't a change to the bridge: the end card and Disaster moment are still there afterwards (AC-S18-02).

### Size and play

- **AC-S20-12** `[Logic]`. **Size.** At most **3,000 bytes** over `main` when the build starts, and at most 650,000 in all. *The rough version added 2,710.* If a build goes over, it stops and reports. *Revised 2026-12-30 (your permission):* **up to 3,200 bytes if needed.** Aim for 3,000; over 3,200, it stops and reports. The 650,000 in all is unchanged. `main` is 640,988 before M32, which may add up to 4,000. About 5,000 bytes are left after M32, shared with All the forces.
- **AC-S20-13** `[Manual]`. **You play it,** on the laptop and the iPad: open Help in a Create site, on a famous bridge, in Destroy it and in its Edit.

## Approved criteria this changes (approved with these; applied from the S20 build)

| Criterion | Today | Becomes |
|---|---|---|
| AC-M23-33, AC-M23-77 | No Help in the sandbox | Help in Create and in Destroy it's Edit |
| AC-S4-08 | Edit shows no Help | It shows Help |
| AC-M26-05 | A famous bridge has no help | It has Help; still no hints |
| AC-S4-05 | Destroy it's top bar | Gains Help before Menu |
| AC-M32-06, AC-M32-07 | Links in the levels | Also in Create and Discover |
| AC-M32-03 | Why's count sentence in the levels | Also in Create and Discover |

The test-writer lists any other old test that expects no Help (known: the M26, M28 and M29 Discover tests).

## Notes for the build (found by running the tests on a rough version, 2026-12-30)
- **Long saved names.** With Help in, a 40-character name is cut off at 1280 x 720, and one long word pushes Test off the screen (1280 and 1024). What fixed both: on saved bridges, a 120 px cost slot at 1200 to 1365 px wide (not on an unsaved Create site), and `min-width: 0` on the toolbar's title.
- The same cost slot keeps famous bridges' names clear with "Discover" shown (your choice, 2026-12-30).
- **The links** ("What does this mean?" and "?") make the Force Analysis strip 2 px taller than Edit's, which has none (AC-S4-08, AC-S18-04). What fixed it: `margin-block: -7px` on those two links.
- **iPad, unsaved Create site.** Help would push the name, View and the cost 42 px left of where a level has them (AC-M20-19, AC-S12-01). What fixed it: below 1200 px, an 80 px Save a copy button and a 64 px cost slot.
- **Size (rough, on M32 at e44f8aa, 644,955 bytes):** 648,057 (+3,102) with all these fixes, 102 bytes over 3,000. Trim in the build if you can; you may use up to 3,200.
- **M32's own failures on e44f8aa** (not S20's): 6 tests in M14 `chrome-buttons` and `chrome-fit`. The campaign was told.

## As built (2026-12-30)
- 647,891 bytes, **+2,764** over `main` with M32 (645,127): within the 3,000.
- The CSS fixes in the notes above are in. Help's words for outside the levels are in `src/ui/help-panel.ts` and `SURVIVE_TIPS` in `src/learning/intros.ts`.
- From PR #195's full CI: on an unsaved Create site at 1200 to 1365 px wide, Help moved View 25 px. Fixed with a 172 px cost slot there (648,005 bytes, +2,878).
