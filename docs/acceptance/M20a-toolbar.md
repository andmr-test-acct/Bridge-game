# M20a: The toolbar, the budget and the grid, Acceptance Criteria

*Revised 2026-12-24 (the user agreed):* **once a slice has merged, its size test checks only the overall limit** (AC-M14-27, now **531,000 bytes**; *revised 2026-12-25*, was 470,000). So the limits written in AC-M20-26 no longer apply; the slice met them when built.

**Status:** **approved 2026-12-23 (the user),** in one slice, with every recommendation accepted ("Answers", at the end). **Built 2026-12-23** (`claude/bridge-m20a-build`); **signed off by the user on the laptop 2026-12-23** (AC-M20-27; the iPad items 8 to 10 are still owed). **Failing tests written 2026-12-23,** in `tests/acceptance/m20/`, with a patch to earlier tests; `tests/m20-updates/README.md` has what was checked.

**Goal:** you find each control beside the ones you use with it, see at a glance how much of the budget is left, and only meet the grid when a level needs it.

**Direction:** `docs/ideas/2026-12-visual-review-response.md`, sections 2, 3, 6 and 7 (agreed 2026-12-23). **Order:** built after M20c, before M20b. IDs carry on from M20c's (AC-M20-01 to 16, in `M20-visual-redesign.md`).

**Mock-ups:** `docs/design/mockups/m20a-toolbar-laptop.jpg` and `m20a-toolbar-ipad.jpg`. They're screenshots of a throwaway version of the game (not in the repository), and update the agreed `m20-toolbar.html`. Where they and these criteria differ, the criteria win.

**Out:** physics, scoring, stars, unlocking, the replay and the saved progress. Test mode's bar, the win panel and the hint panel (M20b). The opening and the level selection (M20c). The Force Analysis step of the guide, and what any control does.

*Revised 2026-12-24 (the View button; the user agreed, after the iPad checks):* Undo and Redo were hard to find without a border, and Fit view stood out though it's rarely used. So:
- **Undo and Redo** have the outline and the lip, like the other buttons. **Clear** still has none, so it doesn't invite an accidental press.
- **View** (`grid-size`) takes the place of Fit view and its arrow. It opens a menu with **Fit view** at the top, then the three grid sizes.
- **During a test** nothing changes: Fit view is its own button in the Test bar.

AC-M20-17, 18, 22, 23, 24 and 25 say what that changes. Where older text says "the arrow", read "View". Picture: `docs/design/mockups/toolbar-undo-options.png` (option A).

## Already agreed (the user, 2026-12-23)
1. The combined toolbar: the grouping from design B2, with B1's outlined buttons.
2. Room for long level names on the iPad, and more space between Test and the budget.
3. The Grid control moves into a menu on an arrow beside Fit view. It's introduced at the Stone arch, with a short reminder at the Stone viaduct, and nothing about it in the first ten levels.
4. Amber and green mean stress only. The accent is grape, `#5a2d82`. iPad targets are at least 44 × 44 px.
5. Every `data-testid` stays.

## What changed from the agreed mock-up
| Change | Why |
|---|---|
| At 0.25 m and 1 m the arrow shows the size **and** the arrow | The mock-up showed only "0.25 m" there. The message says "the arrow beside Fit view", and the Stone arch opens on 0.25 m, so there was no arrow to find |
| On a laptop, the budget is one line of text above its bar | With three lines, the mock-up left about 3 px under Test. Now it's 12 px, and 8 px on the iPad |
| On the iPad, the bar is 7 px high, with clear space between it and the words under it | They almost touched (answer 9) |
| Undo and Redo keep their words on the iPad | There's room: 35 px is spare in the first row, in the widest font |
| Small text is 11.5 px (was 10.5) | Easier to read |
| The level's name takes a second line on the iPad when it needs one | "Covered truss" was cut short |

## Conventions (M20a)
- **Sizes tested:** laptop 1366 × 768 and 1280 × 720 (mouse); iPad 1024 × 768 and 1180 × 820 (touch, DPR 2). Also a narrow window, 1024 × 768 with a mouse, and a large iPad, 1366 × 1024 (touch), where the criterion says so. Always in the wide test font.
- **Tall and compact rows:** toolbar rows are 44 px with touch, or in a window under 1200 px wide. Otherwise they're 32 px.
- **Kept test IDs:** all of them, including `grid-size` (now the arrow), `fit-view`, `hud-cost`, `hud-budget`, `hud-members`, `hud-over-budget`, `level-title` and `level-pack-label`. **Kept classes:** `.top-bar`, `.toolbar`, `.hud`. `.toolbar` holds every toolbar button. The title and the HUD may sit inside it.
- **New test IDs:** `grid-menu`; `grid-0.25`, `grid-0.5` and `grid-1` (its choices); `grid-note` (the message); `hud-left`; `hud-bar`, whose first child is the filled part.
- **`grid-size` keeps its words:** its text is "Grid 0.5 m", "Grid 0.25 m" or "Grid 1 m", as today, partly hidden from sight. So the tests that read it, and screen readers, still get the size.
  - *Revised 2026-12-24 (the View button; the user agreed, after the iPad checks):* its text is "View grid 0.5 m" (or 0.25 or 1), with the size hidden from sight.
- **`hudModel`** (`src/ui/hud.ts`, no DOM) adds `left`, `over` (both text) and `used` (0 to 100).
- **`Builder.setGrid(size)`** sets the grid. `cycleGrid()` and **G** stay.
- **`Game.gridNote`** *(added with the tests, 2026-12-23)*: the message for this visit, `'first'` (the full one), `'again'` (the reminder) or `''` (none). It's worked out when a level opens. What has been shown is remembered outside `bridge-game.progress`.
- **Icons** *(added with the tests, 2026-12-23)*: `ICONS` gains `undo`, `redo` and `fit`, on `undo`, `redo` and `fit-view`.
- **Test hook:** nothing new. `getEditor().gridSize` and `getLayout()` are enough.

---

## The toolbar

- **AC-M20-17** `[Browser]` (agreed 1, 3; revises AC-M19-06, 08). *Revised 2026-12-25 (Help; the user agreed): row 1 has Help before Force Analysis (AC-M23-33).* **Where everything is.**
  - *Revised 2026-12-30 (S20, [Help elsewhere](S20-help-elsewhere.md); the user agreed):* in Create, Help is in row 1 too.
  - *Revised 2026-12-27 (S12: in the free build only, Save a copy (AC-S12-01) comes after the cost in row 1 and in the Tab order; applies from the S12 build; the user agreed)*
  - *Revised 2026-12-25 (M23, the toolbar H+ Light; the user agreed), [M23-toolbar.md](M23-toolbar.md), from the build of that slice:* the new order of both rows (AC-M23-77): Hint is between Help and Force Analysis, the budget is in row 1, and Undo, Redo and Clear start row 2.
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* this is for Build. During a test, on the result panel and in the replay, AC-M20-28 says what's shown.
  - **Row 1:** Levels, the level's title, Undo, Redo, Clear, Fit view with the grid arrow joined to it; then, at the right, Force Analysis, Hint, Speed, Test.
  - *Revised 2026-12-24 (the View button; the user agreed, after the iPad checks):* row 1 has **View** instead of Fit view and its arrow. In Test mode, Fit view works from the Test bar and View doesn't.
  - **Row 2:** Build, Select, Erase; the materials; Lay road, Mirror, Cancel's place; then, at the right, the budget, under Test.
  - **Tab** goes through the buttons in that order. A hidden Cancel is skipped.
  - **The sandbox:** the first button reads Menu, and the vehicle picker sits in Hint's place. Hint isn't there, because the sandbox has no hints.
  - **Materials:** as today. A main level shows all four, with the ones it doesn't allow greyed out ("Locked on this level"). A world level shows only its own, so its later buttons sit further left. Lay road stays greyed out on world levels.
  - **Unchanged:** what each control does, its shortcut, its tooltip, and when it's greyed out. That includes Test mode, the replay, the compare view and Force Analysis. Fit view still works in Test mode; the grid arrow doesn't, as today.
  - *Revised 2026-12-23 (S1 UI, AC-S1-14 to 22; the user agreed): In a named sandbox save, show cost alone in the budget's place under Test.*
  - *Revised 2026-12-29 ([S14-more-sites.md](S14-more-sites.md); the user agreed; applies from the S14 build):* free build has a fifth material, Stone. Compared with the campaign levels, only the top row and row 2 up to Erase stay in the same places; the material buttons and what follows them may differ. Everything still fits, at the same height.

- **AC-M20-18** `[Browser]` (agreed 1, 4; revises AC-M14-31, 33, 43). **How it looks.**
  - *Revised 2026-12-25 (M23, the toolbar H+ Light; the user agreed), [M23-toolbar.md](M23-toolbar.md), from the build of that slice:* the light look (AC-M23-78): no dark outline or lip on the buttons, one dark block for the tool in use, a purple tick and outline for the material in use, more icons, and Hint's pale yellow while a hint is offered.
  - Buttons are white with a 2 px ink outline, the lip and 8 px corners. Test is grape, with larger words, and at least 88 px wide. What's on has the grape tint and outline, as now.
  - **Undo, Redo and Clear** have no visible outline or lip. They keep their size, press and greyed-out look, and Tab shows the focus on them as clearly as on the others.
  - *Revised 2026-12-24 (the View button; the user agreed, after the iPad checks):* only **Clear** has no outline or lip. Undo and Redo look like the other buttons. View has the down chevron after its word, and all four corners are 8 px. In the menu, Fit view's icon is 16 px.
  - **Icons:** Levels and Menu have the left chevron. Undo, Redo and Fit view get an icon each. All are drawn like the rest: 14 px, ink, hidden from screen readers. No icon stands alone without words except the grid arrow at 0.5 m.
  - **Text:** button labels are at least 11.5 px at weight 600, and other toolbar text is at least 11.5 px. Contrast is at least 4.5:1.
  - **No amber or green** in the toolbar except the material swatches. The over-budget red is `#b3261e`. *Measured 2026-12-23: 6.5:1 on white, and ΔE 11.8 from the nearest stress colour (the limit is 10). Today's red, `#d32f2f`, is only 4.6 away.*
  - *Revised 2026-12-23 (S1 UI, AC-S1-14 to 22; the user agreed): A named sandbox save hides the budget. Its cost keeps the ordinary text colour even above the source budget.*

- **AC-M20-19** `[Browser]` (agreed 2, 4; M12; revises AC-M13-03, AC-M14-34). *Revised 2026-12-25 (Help; the user agreed): row 1 has Help before Force Analysis (AC-M23-33).* **It fits, and nothing moves.**
  - *Revised 2026-12-27 (S12: the free build gains Save a copy, AC-S12-01; its comparison of controls leaves that one out, and every place and size check stays; applies from the S12 build; the user agreed)*
  - *Revised 2026-12-25 (M23, the toolbar H+ Light; the user agreed), [M23-toolbar.md](M23-toolbar.md), from the build of that slice:* new widest cases (AC-M23-79), with the speed as a dial and "Normal" or "Slow-mo ¼×", and "Over by $11,111". The heights, the two rows, the 20 px and "nothing moves" stay.
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* this is for Build. During a test, AC-M20-29 gives the bar's height.
  - **Height:** 84 px (±0.5) with compact rows and 104 px with tall ones. That's what it is today on the laptop and the iPad, so no level is framed differently.
  - **Exactly two rows.** Every control is wholly inside the bar and the screen, none overlaps another, and no label is cut off. With touch, every control is at least 44 × 44 px.
  - **Nothing moves:** each control keeps its box (within 0.5 px) in every state in AC-M13-03's list, and with Erase on, the grid menu open, each grid size, both speeds, every Hint label and every vehicle. It also keeps its box from one main level to the next, and in the sandbox.
  - **The widest case fits:** Cancel showing, "Speed: Slow-mo ¼×", "0.25 m", four materials, "$99,999 / $88,888" and "Over budget by $11,111 · 999 members".
  - **Room to spare:** at least 20 px between the left and right groups of each row, in that case. *Measured 2026-12-23 in the throwaway version, first row and second: 192 and 122 px at 1366; 178 and 149 at 1280; 35 and 98 on the iPad at 1024.*
  - **Also checked:** the narrow window and the large iPad. *The large iPad has a fault today: the bar is held to 96 px, so the second row runs 2 px past its bottom edge. The 104 px height fixes it.*
  - **Under 1000 px wide** (not a target): the rows wrap, the bar grows, and nothing is cut off.
  - Resizing the window puts everything in place at once, with no mouse move needed.
  - *Revised 2026-12-23 (S1 UI, AC-S1-14 to 22; the user agreed): For a named sandbox save, check the two rows, spacing and stable controls with only the cost visible in the budget area. Keep the full budget example elsewhere.*
  - *Revised 2026-12-29 ([S14-more-sites.md](S14-more-sites.md); the user agreed; applies from the S14 build):* free build has a fifth material, Stone. Compared with the campaign levels, only the top row and row 2 up to Erase stay in the same places; the material buttons and what follows them may differ. Everything still fits, at the same height.

- **AC-M20-20** `[Browser]` (agreed 2; revises AC-M13-04, AC-M18-05 and 14). **The level's title has room.** *Revised 2026-12-28 (the long name made the win panel scroll on iPad)*
  - Two parts, one above the other: "Level 4" in small text, then **Soft ground**. On a world level: "Bridges of the world 2", then **Stone viaduct**. These are the words Continue uses (AC-M20-02).
  - The sandbox shows only **Sandbox**. A custom level shows only its name.
  - **"Covered truss"**, the longest name planned, is shown in full: on one line on the laptop, and on one or two on the iPad. *Measured in the widest font: one line, and two.*
  - A longer name (a custom level) stops after two lines with "…", and its tooltip has the whole name. It never pushes a button.
  - Read as text, it's one line: "Level 4 · Soft ground", and "Bridges of the world 2 · Stone viaduct". The result panel's title doesn't change.

## The budget

- **AC-M20-21** `[Logic]` + `[Browser]` (agreed 2, 4; revises AC-M3-11, AC-M13-03). **The budget and its bar.**
  - *Revised 2026-12-27 (S12: the free build shows the cost alone, as a named save does (AC-S12-01); campaign figures stay; applies from the S12 build; the user agreed)*
  - *Revised 2026-12-25 (M23, the toolbar H+ Light; the user agreed), [M23-toolbar.md](M23-toolbar.md), from the build of that slice:* the budget is in row 1, and past it the words are "Over by $11,111", not "Over budget by $11,111" (AC-M23-87). Its numbers, bar and stripes stay.
  - **`[Logic]`** `hudModel`:

    | Cost | Budget | Members | Text | Bar |
    |---|---|---|---|---|
    | 0 | 2,750 | 0 | $2,750 left · 0 members | empty |
    | 1,821 | 2,750 | 15 | $929 left · 15 members | 66.2% |
    | 2,750 | 2,750 | 1 | $0 left · 1 member | 100%, **not** over budget |
    | 2,751 | 2,750 | 26 | Over budget by $1 · 26 members | full, striped |
    | 99,999 | 88,888 | 999 | Over budget by $11,111 · 999 members | full, striped |
    | 0 | 0 | 0 | $0 left · 0 members | empty |
  - **`[Browser]`** It shows the cost in bold and the budget ("$1,821 / $2,750"), the bar, and the text above. On a laptop the text is beside the cost, over the bar. On the iPad it's under the bar.
  - **The bar** fills with grape from the left. **Over budget,** it's full, with red and white stripes, the cost is red, and the words say by how much. So it doesn't rely on colour.
  - It all updates straight after every edit, undo and pier bought or sold.
  - **At least 8 px** between the bottom of Test and the top of the budget, at every size and in every state. *Measured: 12 px on the laptop, 8.2 px on the iPad.*
  - **On the iPad, at least 3 px clear** between the bar and the words under it. *Measured on the drawn letters: 3.5 px, with the bar 7 px high and the toolbar still 104 px.*
  - It's hidden, with its place kept, in the replay, as today.
  - **Screen readers** hear "Cost" before the figure, and changes are announced politely, as today. The bar is hidden from them, because the words say the same.
  - *Revised 2026-12-23 (S1 UI, AC-S1-14 to 22; the user agreed): In a named sandbox save, show and announce the current cost alone. Omit the budget, separator, bar, amount left and over-budget warnings. Keep the existing budget calculation and the campaign and default sandbox displays.*

## The grid

- **AC-M20-22** `[Browser]` (agreed 3; revises AC-M3-16, AC-M19-04). **The grid menu.**
  - Pressing the arrow (`grid-size`) opens a small panel under it: "Grid spacing", with **0.25 m**, **0.5 m** and **1 m**. The size in use is marked as on.
  - *Revised 2026-12-24 (the View button; the user agreed, after the iPad checks):* the button is **View**, and **Fit view** is at the top of the panel, above the sizes. Pressing it frames the scene and closes the panel. The button never shows the size, so it looks the same at all three. Its tooltip is "Fit view, and grid size (G)". This replaces what's said below about the arrow's look, its tooltip and Fit view.
  - **Choosing one** sets the grid, closes the panel and draws the new grid at once. It's not an undo step, and a piece being placed stays in hand.
  - **The arrow** shows only the arrow at 0.5 m, and the size with the arrow at 0.25 m and 1 m. Its width never changes. Its tooltip is still "Grid size (G)".
  - **G** still steps 0.5, 0.25, 1, 0.5 m, with the panel open or closed. The panel follows.
  - **Fit view** is still one press, and doesn't open the panel.
  - The panel is wholly on screen and on top of the toolbar, the scene and the guide's card. With touch, its buttons are at least 44 × 44 px. *Measured: 222 × 88 px on the iPad.*
  - Levels open on the same grid sizes as today (AC-M19-04).
  - A player can find and use it **by mouse and by touch**: both are tested.

- **AC-M20-23** `[Browser]` (agreed 3). **Closing it, and using it without a mouse.**
  - **Escape** closes the panel and does nothing else: a piece being placed, or a selection, stays. A second Escape works as today.
  - *Revised 2026-12-24 (the View button; the user agreed, after the iPad checks):* choosing Fit view closes it too. By keyboard, Fit view comes just before the sizes. To a screen reader the button is "View grid 0.25 m" (or 0.5 or 1), and "Grid spacing" is the group of three sizes.
  - **A click or tap on the scene** closes the panel and does nothing else: no joint, piece, pier or selection. *(Answer 4)*
  - **A click or tap on another button** closes the panel, and the button does its job. Pressing the arrow again closes it.
  - It also closes when a test starts, a dialog or the compare view opens, you leave the level, or the window changes size.
  - **By keyboard:** Enter on the arrow opens the panel and moves the focus to the size in use. Tab moves between the sizes, and Enter chooses. *Revised 2026-12-23 (the user agreed; found writing the tests): it said "Enter or Space", but Space pans the view and presses no button in the game (AC-M2-07).* Closing it returns the focus to the arrow. Opened by mouse or touch, the focus stays where it was, so shortcuts still work.
  - **Screen readers:** the arrow is "Grid 0.25 m", with `aria-expanded` true or false. The panel is a group named "Grid spacing", and each size says whether it's on (`aria-pressed`).

- **AC-M20-24** `[Logic]` + `[Browser]` (agreed 3). **The grid is introduced once, where it matters.**
  - *Revised 2026-12-29 (M27; the user agreed):* the Stone arch shows no note: its walkthrough introduces the finer grid, and later levels get the short reminder (AC-M27-06).
  - *Revised 2026-12-24 (the View button; the user agreed, after the iPad checks):* the message now ends "You can change it under **View**."
  - **At the first level that opens on 0.25 m** (the Stone arch, for a player going in order), under the level's description: "This level starts with a finer **0.25 m grid**. You can change it with the arrow beside **Fit view**."
  - **At each other level that opens on 0.25 m** (the Stone viaduct), the first time only: "This level starts on the **0.25 m grid** too." *(exact words: check in play-test)*
  - It stays for that visit, and isn't there on the next visit or after a reload. *(Answer 2)*
  - It doesn't appear on the ten main levels, in the sandbox, or on a world level that opens on 0.5 m (Railway truss).
  - If the left rail is folded away, it opens for the message, as it does for a new hint (AC-M19-11).
  - It blocks nothing: you can build straight away, and it needs no closing. With it showing, a revealed hint still fits its panel or scrolls (AC-M13-05).
  - **Saved progress** (`bridge-game.progress`) doesn't change. If the browser refuses to save, the message may show again after a reload, and nothing breaks.

## The rest

- **AC-M20-25** `[Browser]` (section 7; AC-M19-17, 18, 21). **The guide and the cards still point at the right place.** *Revised 2026-12-25 (the user's play-test of M23): a text may name "Escape", as the demo does (AC-M23-21).*
  - *Revised 2026-12-25 (M23, the toolbar H+ Light; the user agreed), [M23-toolbar.md](M23-toolbar.md), from the build of that slice:* the same buttons are outlined, in their new places (AC-M23-77).
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* a text may name Help me fix it, and none names Explain.
  - In every step of the guide, the outlined button is the one the card names, at both row heights. Its whole outline is visible (it reaches 5 px beyond the button) and isn't cut off by the edge of the bar.
  - Checked for each button the guide outlines in the toolbar: Lay road, Test, Wood, Build, Select, Force Analysis, and Cancel by touch.
  - The guide's card covers no toolbar button and no mark on the bridge, at the four main sizes.
  - **Every name of a toolbar control** in the hints, level notes, guide and diagnosis cards is a button you can see in the toolbar with exactly those words. No text mentions a "Grid" button.
  - The message "You can change it with the arrow beside **Fit view**" is true: the arrow is visible at 0.25 m.
  - *Revised 2026-12-24 (the View button; the user agreed, after the iPad checks):* the same goes for "You can change it under **View**".
  - *Revised 2026-12-25 (M23; the user agreed):* a text may also name **Hint**, though its button reads "Hint (4 left)". The offer of a hint says "Press **Hint**" (AC-M23-16).

- **AC-M20-26** `[Build]` (AC-M14-27). **Size.** The single file is at most **6,000 bytes** larger than `main` before this slice, and at most **398,000 bytes**. The overall limit stays 430,000. *Revised 2026-12-23 (M20b; the user agreed): the 398,000 is now 400,000.* *Revised 2026-12-24 (M21; the user agreed): M21 may add 2,500 bytes, so the growth this size test allows over `main` before M20a goes up by that much, to 12,100.*
  - *Measured 2026-12-23:* `npm run build:single` gives 370,498 bytes on `main`, and **375,893 (+5,395)** with a throwaway version of the whole slice. It had everything above except opening a folded rail and shortening a very long name, so about 600 bytes are left for those and for play-test fixes.
  - *Measured again 2026-12-23 on `main` with M20c1:* 389,781 (+5,597) for the whole slice, folded rail and long names included. So about 400 bytes are left.
  - M20c's limit is 392,000, and 392,000 + 6,000 = 398,000. *Not measured on top of M20c2, which isn't built yet.*

- **AC-M20-27** `[Manual]`. **You sign off the toolbar,** on a laptop and on a real iPad (the list is under "Manual sign-off").

*CI time budget:* about 1 minute: 68 short browser tests, and 15 logic tests under 1 s (measured 2026-12-23).

---

## Awkward cases, and where they're covered
| Case | What happens | Criterion |
|---|---|---|
| Longest level name | In full, on two lines on the iPad | 20 |
| Largest cost and budget; exactly on budget; one dollar over | In the table | 21 |
| Largest real budget: Railway truss, $34,200 | Well inside the widest case | 19 |
| Over budget while placing a piece, in slow motion, at 0.25 m | Fits, nothing moves | 19 |
| The sandbox | Vehicle picker in Hint's place, no Hint, "Menu" | 17, 19 |
| Tools a level doesn't allow | Greyed out (main) or not there (world) | 17 |
| The guide outlines a button at the bar's edge | The outline isn't cut off | 25 |
| The grid menu covers a toolbar button | Only while it's open; any press elsewhere closes it | 22, 23 |
| The menu is open and a test starts by **T** | It closes | 23 |
| A narrow window with a mouse; a large iPad | Tall rows, all inside the bar | 19 |
| Players who have already passed the Stone arch | They see the message on their next visit, because the Grid button they knew has gone | 24 |

---

## Earlier criteria these change (agreed 2026-12-23)

IDs don't change. They are all marked "*Revised 2026-12-23 (M20a; the user agreed)*" in their own files. The size targets are marked by the build.

| Criterion | Now | After |
|---|---|---|
| AC-M3-11 | Over budget, the cost turns red and an "Over budget" label shows | The label reads "Over budget by $X". The amount left and the bar are added |
| AC-M3-16 | The grid button steps through the sizes | The menu chooses a size. **G** steps through them |
| AC-M12-13 | On the iPad, the toolbar and the cost display don't overlap | No toolbar **button** overlaps the cost display (they now share a row) |
| AC-M12-19 | The grid button is G's on-screen control | The grid menu is |
| AC-M13-01 | The title is on the left, then the toolbar, then the HUD. At most 96 px high at 1280 × 800 | The title is after Levels, and the HUD is under Test. 96 px stays for compact rows. With touch it's 104 px at any width |
| AC-M13-03 | The HUD fits "$99,999 / $99,999 · Members 999 · Over budget" on one line | AC-M20-19's widest case. The rule that nothing moves stays, for the controls |
| AC-M13-04 | The title reads "Level 4 · Soft ground" on one line | The same words, one above the other |
| AC-M14-24 | Its test presses the grid button | Its test uses the menu. The criterion doesn't change |
| AC-M14-27 | Size: 430,000 overall | No change. This slice's target is AC-M20-26 |
| AC-M14-31 | Compact toolbar buttons are 23.6 px tall with 6 px corners, and touch ones have 10 px corners. Every button has an outline. Material chips are at most 14 px wide | 32 px tall. 8 px corners on both. Undo, Redo and Clear have no outline. Chips are up to 20 px wide on a laptop |
| AC-M14-33 | Levels has the menu icon | The left chevron. Undo, Redo and Fit view get icons, and the grid arrow gets the down chevron |
| AC-M14-34 | iPad rows at 6–50 and 54–98 px. Each row ends at least 4 px before the toolbar's edge. The 1024 px mouse window has compact buttons | Rows at 5–49 and 53–97. The right-hand group ends at the edge, and the room is in the middle (AC-M20-19). That window has tall rows |
| AC-M14-35 | The Hint button is as wide as "No more hints" (94.5 or 96.5 px) | Wide enough for every label (112 or 102 px in the mock-up), and still fixed |
| AC-M14-43 | No text size or weight changes | Toolbar labels are at weight 600, with the sizes in AC-M20-18 |
| AC-M18-05 and 14 | A world level reads "Level 1 · Stone arch" with the collection's name beside it | "Bridges of the world 1", then "Stone arch". The result panel doesn't change |
| AC-M19-04 | "Grid 0.5 m" shows on the button, and pressing it changes the size | The same words for screen readers. Pressing it opens the menu |
| AC-M19-06 and 08 | Lay road sits beside Erase, and no control moves from its place before M19a | Lay road comes after the materials, before Mirror. The recorded places are taken again |
| Size targets of earlier slices | 392,000 after M20c | 398,000, as each slice has done |

**Checked and unchanged:** AC-M12-06 (Cancel), AC-M5-20, 21 and 24 (the vehicle and the speed), AC-M6-23 (the level note), AC-M13-02 (framing), AC-M18-06 (which materials show), AC-M19-13 (Force Analysis and Erase), AC-M19-17 and 18 (the guide's words and outlines).

### Tests that change
*Found by running them, 2026-12-23:* the 649 earlier browser tests against a first throwaway version (without M20c): **603 pass and 46 fail**. Every failure comes from an agreed change to the layout, the grid control, a world level's title or the file size. A test stops at its first failure, so the test-writer should run them again after each patch. Of the 737 unit and integration tests, 2 fail. Of the acceptance tests that need no browser, only the eight files nearest the toolbar were run, on the later version: 63 pass and 2 fail. The others weren't run. They'd change with a patch, as M20c's do (`tests/m20-updates/`).

| Tests (`tests/acceptance/` unless it says) | Fail | What changes |
|---|---|---|
| `m03/editing`, `m03/placing`, `m08/guide`, `m12/layout` (AC-M12-19), `m14/scenery`, `m18/stone-arch-touch` (the grid), `m19/opening-grid`; `tests/e2e/wf01-editing` | 12 | They press the grid button to step through the sizes. They choose from the menu instead, through one shared helper |
| `m12/layout` (AC-M12-13), `m13/layout`, `m19/guide-fit`, `m19/toolbar-fit`, `m19/lay-road-button` | 11 | Where the controls are. "Nothing moves" looks at buttons and pickers, not at the budget's figures. The recorded places (`fixtures/m19/toolbar-boxes.json`) are taken again |
| `m14/chrome-buttons`, `chrome-fit`, `chrome-icons`, `hints-show` | 12 | Heights, corners, icons, outlines, row places and the Hint button's width |
| `m18/result-panel`, `stone-arch-touch` (the title), `stone-viaduct-touch` | 3 | A world level's title in the toolbar |
| `m18/size`, `size-m18a2`, `size-m18b2`; `m19/size-m19a`, `size-m19b1`, `size-m19b2`, `size-replay-fix`, `size-guide-fixes` | 8 | The size target. M20c's two size tests need it as well |
| `m14/chrome-icons.test.ts` | 2 | The list of icons, and which control has which |
| `tests/unit/ui/hud.test.ts`, `layout.test.ts` | 2 | `hudModel`'s new fields, and the bar's height limit |

Two shared helpers press the grid button too and need the same change, though their tests pass today: `tests/support/ui-only.ts` and `m19/support/slice2-toolbar.ts`.

## Implementation tests expected
- **Unit:** `hudModel`'s table; `setGrid` and `cycleGrid`; which message shows for which level, first visit and later, and when saving is refused; the bar's height limits in `layout.ts`.
- **Integration:** every toolbar name used in the hints, notes, guide and cards is a label in the toolbar.
- **E2E:** one journey: open the Stone arch, read the message, change the grid from the menu, place a piece on it, reload, and the message has gone.

## Manual sign-off
**Laptop**
1. Can you find everything without hunting? Is anything where you don't expect it?
2. Build past the budget and back: is the change clear at a glance, and calm?
3. Stone arch, first visit: read the message, then find the menu from its words alone. Go back in: the message has gone. Stone viaduct: the short one.
4. Open the menu, then close it by Escape, by clicking the scene and by clicking another button.
5. Tab through the toolbar: the order makes sense, and you can always see where you are.
6. Follow the guide on First crossing from start to finish: each outline is where the card says.
7. Turn on a screen reader (VoiceOver: Cmd + F5): the buttons, the grid menu and the budget make sense.

**A real iPad in landscape**
8. Every button is easy to hit, and nothing is cut off, in Safari and from the Home Screen.
9. Can you read the small text (the level number, and the amount left)?
10. The grid menu by finger: open, choose, and tap the scene to close it. No stray piece appears.

---

## Answers (the user, 2026-12-23)
1. **One slice.**
2. **"Shown once"** is remembered in a small note of its own in the browser, as the guide's is. Saved progress doesn't change.
3. **At 0.25 m and 1 m** the arrow shows the size and the arrow together.
4. **A click on the scene** while the grid menu is open only closes the menu.
5. **The Stone viaduct's reminder:** "This level starts on the **0.25 m grid** too."
6. **Size:** at most 6,000 bytes more, and 398,000 in all. *With today's estimates, M18 ends at about 421,500 to 426,500, close to the 430,000 limit.*
7. **The changes to earlier criteria and their tests** are agreed, as listed above.
8. **The updated mock-ups** are right.
9. **On the iPad, at least 3 px clear** between the budget bar and the words under it, with the 8 px under Test kept (raised by the design-review chat).
10. **Enter only** opens the grid menu and chooses a size from the keyboard, not Space (asked while writing the tests).
