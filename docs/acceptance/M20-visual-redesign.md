# M20: Visual redesign, Acceptance Criteria

*Revised 2026-12-24 (the user agreed):* **once a slice has merged, its size test checks only the overall limit** (AC-M14-27, now **531,000 bytes**; *revised 2026-12-25*, was 470,000). So the limits written in AC-M20-06 and 15 no longer apply; the slices met them when built.

**Status:** **M20c1 built and signed off by the user 2026-12-23 (AC-M20-07, play-tested; no iPad check reported).** **M20c2 built and signed off by the user on the laptop 2026-12-23 (AC-M20-16); the iPad checks (items 9 to 14) are owed.** **M20c: approved 2026-12-23 (the user),** in two slices, with every recommendation accepted ("Answers", at the end). M20a (toolbar, budget, grid) and M20b (Test bar, win panel, hint height) aren't written yet; each gets its own section here, with IDs that carry on from the last one used.

**Direction:** `docs/ideas/2026-12-visual-review-response.md` (agreed 2026-12-23). **Order:** M20c, then M20a, then M20b.

---

## M20c: the opening and the level selection

**Tests:** written 2026-12-23, in `tests/acceptance/m20/`; patches to earlier tests in `tests/m20-updates/` (its README has what was checked). **Build prompts:** `docs/ideas/m20c1-build-prompt.md`, then `docs/ideas/m20c2-build-prompt.md`.

**Goal:** a player opens the game to a picture that says what it is, carries on with one tap, and chooses a level from pictures. Locked levels stay a surprise.

**Design:** `docs/design/m20c-design-round.md`; open `docs/design/mockups/m20c-mockup.html`. The mock-up shows the look. Where it and these criteria differ, the criteria win.

**Out:** physics, scoring, stars, unlocking, the replay and the save format. The toolbar, Test mode and the result panel (M20a, M20b). The levels' and the sandbox's own scenery. A theme setting. Looping animation. The game's name.

**Two slices,** each built, checked and merged on its own:
- **M20c1: the opening,** AC-M20-01 to 07.
- **M20c2: the level selection,** AC-M20-08 to 16.

### Decisions (the user, 2026-12-23)
1. **The opening** is drawn in code, always Morning, with the full collage: a road on two piers (left), a stone viaduct (right), a timber truss with the purple truck (front). The title is on two timber boards.
2. **Buttons.** New player: Play, Sandbox. Returning: Continue, Choose a level, Sandbox. Every open level passed: a message, Choose a level, Sandbox.
3. **Continue** opens the first open level you haven't passed, main levels first. You're returning once you have any star or saved bridge.
4. **The star total** counts every star, with or without help. **Master builder** needs every available star earned on your own.
5. **All the stars, some with help:** say how many had help, and how to earn Master builder.
6. **All of it follows the levels in the game,** as more are added.
7. **The level selection** has picture cards, five in a row, over scenery with a grassy shore and no bridge or truck.
8. **Golden Hour** on the level selection once all ten main levels are passed, with "First bridges · 10/10 complete". Existing saves get it too. Bridges of the world still opens at eight.
9. **Locked levels** show a number and a padlock. A locked collection is one row with its progress.
10. **The next level** has a purple outline and a small arrow.
11. **The overall size limit** goes to 430,000 bytes.
12. **The Bridge book** doesn't name a level that's still locked (agreed 2026-12-23, after the tests; M20c2).
13. **Wider gap and Stone arch** keep the same picture: same scenery, same gap (agreed 2026-12-23).

*Assumptions, agreed by the user 2026-12-23:*
- **Passed** means at least one star, with or without help, as unlocking and the eight-level rule use today. So Golden Hour counts passes with help.
- **A saved bridge** means at least one piece on a level's saved design. A bridge in the sandbox doesn't count, so someone who has only used the sandbox still sees Play.

### Conventions (M20c)
- **`src/ui/start-state.ts`** (no DOM, no browser globals). `startState(progress, packs = PACKS)` returns `{ kind: 'new' | 'continue' | 'complete', next: { index, id, number, name, pack } | null, stars: { earned, withHelp, total }, master: boolean }`. `index` is the one `game.openLevel` takes. `selectorLight(progress, packs = PACKS)` returns `'morning' | 'golden'`.
  - `packs` is used throughout: `levelOpen` and `packProgress` (`src/levels/packs.ts`) take it as an optional last argument.
  - `total` is 3 × the number of levels in all packs. `earned` is the sum of `progress.stars(id)`. `withHelp` is the sum of `progress.stars(id) - progress.ownStars(id)`.
- **Kept test IDs:** `main-menu`, `menu-play`, `menu-sandbox`, `level-select`, `level-select-back`, `level-select-key`, `level-pack` (`data-pack`), `level-pack-title`, `level-pack-lock`, `level-bridge-book`, `level-tile` with its attributes, `level-tile-assisted`, `level-star`, and the classes `.level-number`, `.level-name`, `.level-stars`.
- **`menu-play` is always the button that opens the level selection.** It reads "Play" for a new player and "Choose a level" for everyone else, so the dozens of tests that click it keep working.
- **New test IDs:** `menu-continue`; `menu-message`, `menu-message-title`, `menu-message-stars`, `menu-message-how`; `title-board` (one per word of the title); `level-picture` (the canvas in a tile); `level-next` (the arrow); `level-pack-dot` with `data-filled="true"` or `"false"` (a closed collection's dots).
- **The scenery** is one inline `<svg aria-hidden="true">` in `[data-testid="screen-scenery"]`, with `data-light="morning"` or `"golden"` on the `<svg>`. Its solid parts are groups with `data-part`: `cliff`, `deck`, `viaduct`, `near-tree`, `truss`, `top-beam`, `truck`.
- **Test hook:** `getStartState()` (what `startState` returns) and `getLevelPictures()`: `{ drawn: string[], ms: number[], maxPerFrame: number }`, in the order drawn since the page loaded.
- **Nine world levels in tests:** `window.__bridgePackOverrides` (M18a1) with nine copies of a fixture level, one of them named "Covered truss".
- **Screen sizes, "the six sizes":** 1366 × 768, 1280 × 720, 1180 × 820, 1024 × 768, 1366 × 650 and 1024 × 690.

---

## M20c1: the opening

- **AC-M20-01** `[Logic]` (§2, §11; decisions 3, 4, 6). **The opening's state is worked out from saved progress.**
  - **`next`** is the first level, in pack order then level order, that is open (`levelOpen`) and has no star. **`kind`** is `complete` when there's no such level, else `new` when no level has a star or a saved piece, else `continue`.
  - **`master`** is true only when `kind` is `complete`, `earned` equals `total` and `withHelp` is 0.
  - With the shipped 13 levels:

    | Saved progress | `kind` | `next` | Stars |
    |---|---|---|---|
    | Nothing saved | `new` | level 1 | 0 of 39 |
    | Only the sandbox has a bridge | `new` | level 1 | 0 of 39 |
    | One road piece on level 1, no star | `continue` | level 1 | 0 of 39 |
    | Level 1's bridge cleared again, no star | `new` | level 1 | 0 of 39 |
    | Main levels 1 to 4 passed | `continue` | level 5 | |
    | Main levels 1 to 8 passed, no world level | `continue` | **main level 9**, though world level 1 is open too | |
    | All ten main, no world level | `continue` | world level 1 | |
    | All 13 passed, 31 stars, 2 of them with help | `complete` | none | 31 of 39, `withHelp` 2 |
    | All 39 stars, 2 with help | `complete`, `master` false | none | 39 of 39, `withHelp` 2 |
    | All 39 stars, all your own | `complete`, `master` **true** | none | 39 of 39, `withHelp` 0 |
  - **It follows the levels.** The same saved progress with a longer world pack (4 and 9 levels) gives `total` 42 and 57. Someone with all 39 of 39 becomes `continue`, `master` false, with the first new level as `next`, wherever in the pack it was added. No total is typed into the code: `src/ui` has no literal 39.
  - A level that's in the save but not in the game counts for nothing. Reading the state never writes to the save.

- **AC-M20-02** `[Browser]` (§2; revises AC-M6-06). **The buttons.**
  - The buttons are real, in this order, and usable as soon as the screen shows: no intro, no timer.

    | State | Buttons | Main button (`primary`) |
    |---|---|---|
    | `new` | Play, Discover, Sandbox | Play |
    | `continue` | Continue, Choose a level, Discover, Sandbox | Continue |
    | `complete` | Choose a level, Discover, Sandbox | Choose a level |

    *Revised 2026-12-29 (M26 adds Discover before Sandbox; the user agreed)*
  - **Continue** (`menu-continue`) also shows its level: "Level 5 · River crossing". For a world level: "Bridges of the world 1 · Stone arch". It opens that level in Build, with its saved bridge, as its card would. Its accessible name holds both parts.
  - **Play and Choose a level** (`menu-play`) open the level selection. **Sandbox** opens the sandbox.
  - After Continue, the browser's Back returns to the opening, and the level's **Levels** button opens the level selection, as today.
  - The buttons are right when you come back without a reload: pass level 5, go back to the opening, and Continue names level 6. They're the same after a reload.
  - If progress can't be saved, the notice (`storage-notice`) still shows and covers no button.
  - The triangle on Play and Continue is a white SVG, hidden from screen readers. There's no "▶" character.
  - *Revised 2026-12-23 (S1 UI, AC-S1-14 to 22; the user agreed): Add **Remixes** immediately after **Sandbox** in all three opening states. It opens the list of remixes. Keep the existing primary button in each state.*

- **AC-M20-03** `[Browser]` (§13; decisions 4, 5, 6). **The message when every open level is passed.** *(exact words: check in play-test)*

  | State | `menu-message-title` | `menu-message-stars` | `menu-message-how` |
  |---|---|---|---|
  | Stars left, none with help | Every bridge built! | 31 of 39 stars | not shown |
  | Stars left, 2 with help | Every bridge built! | 31 of 39 stars · 2 earned with help | not shown |
  | All 39, 2 with help | Every bridge built! | 39 of 39 stars · 2 earned with help | Earn the half-filled ones on your own to become a Master builder. |
  | All 39, 1 with help | Every bridge built! | 39 of 39 stars · 1 earned with help | Earn the half-filled one on your own to become a Master builder. |
  | All 39 on your own | Master builder! | All 39 stars earned on your own | not shown |
  - The numbers come from `startState`, so they follow the levels in the game. Checked again with nine world levels (57 stars).
  - **Only Master builder is gold.** The other messages are white.
  - "Half-filled" matches what you see next: those stars are half-filled on the level selection, under the line "Earned with help: pass on your own to fill it in."
  - Pass one of those levels again without help for the same stars, and the count goes down by those stars. At none, Master builder shows, with no reload needed and also after one.
  - In the `new` and `continue` states there's no message.

- **AC-M20-04** `[Browser]` (§14.3; decisions 1, 2). **The picture and the title.**
  - The scenery is `data-light="morning"` in every state, also with all ten main levels passed and as Master builder, and after a reload.
  - It holds the pier bridge, the viaduct with its car, the truss and the truck. **The truck's whole top is visible:** the `truck` part's top is at least 8 px below the `top-beam` part's bottom.
  - It uses no image file, web font or network request, and nothing in it takes a click or keyboard focus.
  - **The title is live text:** one `h1` whose accessible name is the game's name, taken from one constant in the code. Each word is on its own board, and a board is as wide as its word. Letters drawn one by one aren't read out one by one.
  - The scenery is removed from the page when a level or the sandbox opens, so it costs nothing while you build or test.
  - Making and laying out the opening takes at most **150 ms** in the browser tests (median of 5). *Measured 2026-12-23 on the mock-up: 14 ms here, 61 ms at a quarter of the speed. The limit is loose on purpose, for CI.*

- **AC-M20-05** `[Browser]` (M12; decisions 1, 2). **The opening fits, and nothing overlaps.** *Revised 2026-12-28 (the long name made the win panel scroll on iPad)*
  - At each of the six sizes, in every state (the three-line message is the tallest), in the wide test font: the title, the message and all the buttons are on screen without scrolling.
  - No button or message is within **8 px** of a `cliff`, `deck`, `viaduct`, `near-tree` or `truss` part, or of each other. No text is cut off. The longest label counts too: "Bridges of the world 2 · Covered truss" takes two lines on Continue.
  - Every button is at least 44 × 44 px.
  - Resizing or turning the screen redraws the scenery to fit, and keeps the keyboard focus where it was.
  - *Measured on the mock-up, all six sizes, two fonts: the tightest gap is 11 px.*

- **AC-M20-06** `[Build]` (AC-M14-27). **Size, M20c1.** The single file is at most **16,000 bytes** larger than `main` before this slice, and at most **386,500 bytes**. The overall limit becomes **430,000** (decision 11). *Measured 2026-12-23: 370,498 with the guide fixes; a throwaway version of this slice came to 386,184 (+15,686), so only about 300 bytes are spare.* *Revised 2026-12-23 (M20c2, build; agreed in M20's criteria): this size target is now 392,000 bytes.* *Revised 2026-12-23 (M20a, build; agreed in M20's criteria): this size target is now 398,000 bytes.*

- **AC-M20-07** `[Manual]`. **You sign off the opening,** on a laptop and on a real iPad. The list is under "Manual sign-off".

*CI time budget (M20c1):* about 30 seconds: 18 browser tests, and AC-M20-01 under 1 s (measured 2026-12-23).

---

## M20c2: the level selection

- **AC-M20-08** `[Logic]` + `[Browser]` (decision 8). **Morning, then Golden Hour.**
  - `selectorLight` is `golden` when every main level has a star, else `morning`. It doesn't look at world levels.

    | Main levels passed | Light | First heading | Bridges of the world |
    |---|---|---|---|
    | 7 | Morning | First bridges | closed, 7 of 8 |
    | 8 | Morning | First bridges | open |
    | 9 | Morning | First bridges | open |
    | 10 | **Golden Hour** | **First bridges · 10/10 complete** | open |
  - `[Browser]` Rows 8, 9 and 10, each also **after a reload**. The 10 row also with a save from before M18 (`m18-before-m18-all-ten.json`), and with some of the ten passed with help.
  - Passing the tenth main level and going to the level selection shows Golden Hour at once, without a reload.
  - "10/10" is counted from the main pack, not typed.
  - Only the scenery and decorative colours change. Every card, button and heading keeps its place and size (within 0.5 px, except the longer heading's width), and the stars, padlocks and purple outline keep their colours.
  - The scenery has no `truss`, `truck`, `deck` or `viaduct` part.

- **AC-M20-09** `[Browser]` (§2; decisions 7, 9; revises AC-M6-08, AC-M13-15, AC-M14-36 and AC-M18-04). **The cards.**
  - *Revised 2026-12-24 (M17a; the user agreed), from the build of M17a ([M17a-engineers-badge.md](M17a-engineers-badge.md)):* a card whose engineer's badge you have shows it at the right-hand end, beside the name and stars, 40 px across (AC-M17-38). Nothing else on the card moves.
  - Five cards in a row at every one of the six sizes, so the main levels make two full rows.
  - **An open level's card:** a picture of its empty scene, its number, its name, and its stars or "Not played yet". Stars look and mean what they do today (AC-M13-15, AC-M14-36).
  - **A locked level's card:** its number and a padlock. No name, stars, picture or hint of the scene. Tapping it does nothing, as today.
  - **A closed collection** is one row: its title, a padlock, "Get a star on any 8 levels above to open these. You have 4 of 8." (`level-pack-lock`, the same words as today), and eight dots of which 4 are filled. It has no cards.
  - **A closed collection with a level you've already starred** (an older save, AC-M18-02) shows that level's card under the row, with its own number.
  - The key line (`level-select-key`) shows only when a star on the page was earned with help.
  - The Bridge book button stays beside its collection's heading once open (AC-M18-18). *Revised 2026-12-23 (the user's play-test: the button was easy to miss): it has an open-book icon and sits right next to the heading, not at the far end of the row. Its text and both collection headings are the same size (17 px). Its box is drawn as tall as the heading; the area you can tap stays at least 44 px tall.*

- **AC-M20-10** `[Browser]` (decision 10). **The next level is marked, and it's the one Continue opens.**
  - The card of `startState`'s `next` level has a purple (`#5a2d82`) outline and holds the arrow (`level-next`). No other card does. In the `complete` state no card has it.
  - The mark isn't only a colour: the arrow shows it too, and the card's label ends "Next level."
  - **Agreement:** for each `new` and `continue` row of AC-M20-01, the marked card's level is the one `menu-continue` names and opens. With 8 passed both are main level 9, though Stone arch is open and unplayed too. For a new player the mark is on level 1.
  - The outline doesn't change the card's size or place, and touches no other card or button.
  - When the level selection opens, the marked card is on screen, scrolled into view if needed `(check in play-test)`.

- **AC-M20-11** `[Browser]` (decision 9; extends AC-M8-16). **What a screen reader hears.**
  - *Revised 2026-12-24 (M17a; the user agreed), from the build of M17a ([M17a-engineers-badge.md](M17a-engineers-badge.md)):* on a card with the engineer's badge, "Engineer's badge." comes straight after the stars: "First bridges, level 5, River crossing. 3 of 3 stars. Engineer's badge." (AC-M17-38).

  | Card | Accessible name |
  |---|---|
  | Passed on your own | First bridges, level 2, Wider gap. 2 of 3 stars. |
  | Passed, partly with help | First bridges, level 3, Stronger stuff. 1 of 3 stars, 2 more earned with help. |
  | Open, never passed | Bridges of the world, level 1, Stone arch. Not played yet. |
  | The next level | First bridges, level 5, River crossing. Not played yet. Next level. |
  | Locked | First bridges, level 6, locked. |
  - The star words are AC-M8-16's (`starsLabel`).
  - **A locked level's name is nowhere a player or screen reader meets it:** not in the page's text, any `aria-` attribute, `title` or `alt`, on the opening or the level selection. Checked for every locked level with a new save, and with 4 and 8 passed. (`data-level-id` stays: it's for the tests and isn't read out.)
  - **The Bridge book doesn't name a locked level either** *(added 2026-12-23, the user; revises AC-M18-18 and AC-M18-50)*. While a level is locked, its page reads "Pass Level 3 to add this card." and its label "Level 3". Once you can play the level, both show its name, as today: "Pass Level 1 · Stone arch to add this card."
  - A locked card can still be reached with Tab, and has `aria-disabled="true"`.
  - Pictures and scenery are hidden from screen readers. The screen's title is a level 1 heading, and each collection's is level 2.

- **AC-M20-12** `[Browser]` (M12). **It fits, or it scrolls to the last card.** With nine world levels, all ten main passed, in the wide test font: *Revised 2026-12-28 (the long name made the win panel scroll on iPad)*
  - At 1366 × 768, 1280 × 720, 1180 × 820 and 1024 × 768, everything fits without scrolling.
  - At 1366 × 650 and 1024 × 690 the cards scroll over the scenery, which stays still. The last card comes **fully** into view by **Tab** alone, and by a **touch drag** that starts on a card. Such a drag opens no level.
  - Every card and button is at least 44 × 44 px. Nothing is cut off or overlaps, "Covered truss" included (it takes two lines in this font). Nothing scrolls sideways.
  - The keyboard focus is clearly visible on every card, locked ones and the marked one included.
  - *Measured on the mock-up: at 1280 × 720 the last card ends at 697 px; cards are 141 px tall, and 130 to 131 px on short screens. A real fault was found: without a scroll margin, Tab stopped 1.5 px short of showing the last row.*

- **AC-M20-13** `[Browser]` (AC-M14-25; decision 7). **The level pictures.**
  - Each picture is drawn by the game's own scenery code from that level's terrain and mood. It shows no bridge, piece, support mark, pier price, flag or vehicle. Two levels with different moods or gaps have different pictures. *(Wider gap and Stone arch share both, a midday meadow and 12 m, so theirs look the same.)*
  - One scale up to a 16 m gap, so a wider gap looks wider. The water line is in the picture on every level that has water.
  - **Only open levels are drawn.** A level you unlock later gets its picture the next time you see its card.
  - **Drawn once** per page load: opening the level selection again draws none (`getLevelPictures().drawn` has no repeats). None is drawn on the opening, in a level or in the sandbox.
  - **The cards come first.** Names, stars and buttons work before any picture is ready, and no frame draws more than one picture.
  - **Time limits in the browser tests:** each picture at most **60 ms** (median), and all 13 shown within **1.5 s** of the screen opening. *Measured 2026-12-23: about 5 ms each here, 68 ms for 15; 287 ms for 15 at a quarter of the speed. The limits are loose, for CI. The one that matters is AC-M20-16's, on a real iPad.*
  - Drawing a picture leaves the level's own drawing and its cache as they were: after a visit to the level selection, a level's first frame is the same as without one.
  - *Revised 2026-12-28 (your play-test)* The pictures themselves are unchanged. A passed First bridges tile has a finish flag laid over its picture (AC-M18-64).

- **AC-M20-14** `[Browser]` (§14.4; AC-M14-21; both screens). **Contrast and motion.**
  - **Contrast, measured in both lights:** every word on a card, button, message, pill or row is at least **4.5:1** against its own background, locked cards included. The title's and heading's letters are at least 4.5:1 against their own dark edge. A locked card's border, the filled dots and the purple outline are at least **3:1** against what they sit on. *Measured on the mock-up: words at least 7.6:1; a locked card's border 4.5:1.*
  - **Motion:** nothing on either screen moves by itself, whatever the setting: no running animations or transitions while you watch. With reduced motion on, both screens look the same, scrolling a card into view is instant, and the button press follows AC-M14-31.

- **AC-M20-15** `[Build]` (AC-M14-27). **Size, M20c2.** At most **6,000 bytes** larger than `main` before this slice, and at most **392,000 bytes**; overall 430,000. *Measured 2026-12-23: a throwaway version of both slices came to 391,462 (+5,278), so about 500 bytes are spare.* *Measured 2026-12-23 (build): `main` 384,184; with M20c2 390,166 (+5,982), so 18 bytes are spare under the growth limit.* *Revised 2026-12-23 (M20a, build; agreed in M20's criteria): this size target is now 398,000 bytes.* *Revised 2026-12-24 (M21; the user agreed): M21 may add 2,500 bytes, so the growth this size test allows over `main` before M20c2 goes up by that much, to 18,100 (the target is 400,000 since M20b).*

- **AC-M20-16** `[Manual]`. **You sign off the level selection,** on a laptop and on a real iPad, with the timings below.

*CI time budget (M20c2):* about 1 minute: 54 short browser tests (measured 2026-12-23).

---

## Earlier criteria these change

Each is marked "*Revised 2026-12-23 (M20c; the user agreed)*" in its own file, except the size targets, which the build marks. IDs don't change.

| Criterion | Now | After |
|---|---|---|
| AC-M6-06 | Main menu → Level select → Build | Continue also goes straight from the opening to Build |
| AC-M6-08, AC-M13-15 | Every level shows stars, or that it's locked | Locked levels show a number and a padlock only |
| AC-M11-17 | All ten names shown, locked or not | Only open levels' names |
| AC-M14-27 | 410,000 bytes | 430,000 bytes |
| AC-M14-30 | The menu and level select are white cards | They're scenes with their own cards; the storage notice stays a panel |
| AC-M14-31 | Play is a main button | Continue too, and Choose a level when it leads. The next level's card has the purple outline |
| AC-M14-32 | The menu and level select keep a pale wash | Scenery instead |
| AC-M14-36 | A locked tile's label is "0 of 3 stars" | "First bridges, level 6, locked." The padlock icon stays |
| AC-M14-43 | The menu's and level select's titles in ink at 800 | The title on boards, and a cream heading with a grape edge, at 800 or heavier |
| AC-M18-04 | A closed pack lists its locked tiles with names; the heading is always "First bridges" | One row; "· 10/10 complete" at ten |
| AC-M18-18, AC-M18-50 | A locked page of the Bridge book gives the level's number and name | The number only, until the level is open |
| Size targets of earlier slices (AC-M18-08, 57; AC-M19-08, 15, 21, 28, 29) | 370,000 to 371,000 | Raised to this slice's target, as each slice has done |

**Checked and unchanged:** AC-M6-07 (what's unlocked), AC-M18-02 and 03 (the eight-level rule), AC-M8-16 (the star words), and the rest of AC-M18-18 (the Bridge book).

**The save format doesn't change.** Everything here is read from what's already saved, so old saves work, and going back to an older version of the game does no harm.

## Implementation tests expected
- **Unit:** `startState` and `selectorLight`, with packs of 0, 1, 3, 4 and 9 levels; the message's words for 0, 1 and 2 stars earned with help; the picture's camera (gap 8, 12, 16, 24, 28 m).
- **Integration:** the picture code against every shipped level: it draws without error, and draws no structure.
- **E2E:** one journey: new player → Play → pass level 1 → opening → Continue names level 2 → reload → the same.

## Manual sign-off

**Play it with a copy of your own save, and with test saves** at 8, 9 and 10 passed, and at 39 of 39 with and without help. The build chat gives you a file or page for each, so you don't have to earn them.

**Laptop, M20c1 (AC-M20-07)**
1. As a new player, is it clear what the game is and what to press?
2. Continue opens the level you expected. Back returns to the opening.
3. The three messages: is it clear why Master builder hasn't been awarded, and what to do?
4. Make the window small, then large: nothing overlaps or is cut off.

**Laptop, M20c2 (AC-M20-16)**
5. At 8 and 9 passed it's Morning, at 10 it's Golden Hour, and the same after a reload. The opening stays Morning.
6. The outlined card is the one Continue opens.
7. Tab reaches every card in a short window, and you can always see where you are.
8. Turn on a screen reader (VoiceOver: Cmd + F5) and move through the cards: no locked name is spoken.

**A real iPad in landscape** (before M20c is signed off and before the new-player play-test; a slice can merge without it)
9. **Opening:** the title in the iPad's own font looks right on its boards. Every button is easy to hit, and clear of the scenery.
10. **Level selection:** in Safari, with its toolbar showing, and from the Home Screen. Drag to the last card: smooth, and no level opens by accident.
11. **Timings.** The build chat gives you a test page that shows two numbers on screen; they aren't in the shipped game. Read them three times, after closing the page fully each time:

    | Number | Target |
    |---|---|
    | Opening: from the start of drawing to shown | at most 200 ms |
    | Level selection: from your tap until every picture is shown, all levels open | at most 1,000 ms, and the cards usable at once |
12. Go from the level selection into a level and back five times: no pause, flicker or missing picture.
13. VoiceOver on the iPad: swipe through the cards; the names match AC-M20-11's table.
14. Settings → Accessibility → Motion → Reduce Motion: both screens look the same.

**If a timing misses its target,** the slice isn't signed off. The first fix to try is smaller pictures, then fewer details in them.

---

## Answers (the user, 2026-12-23)
1. **Two slices:** the opening, then the level selection.
2. **Play** opens the level selection, as today. The play-test with new players can show whether the extra tap matters.
3. **When new levels are added,** Master builder goes until their stars are earned too. No change to the save.
4. **A starred level in a closed collection** (an older save) shows its card under the closed row, so it's still playable.
5. **The iPad check:** each slice can merge after the laptop check. M20c isn't signed off, and the play-test with new players doesn't start, until the iPad checks pass. *Whether a tablet is available now wasn't answered.*
6. **Size:** at most 386,500 bytes after M20c1 and 392,000 after M20c2; overall 430,000.
