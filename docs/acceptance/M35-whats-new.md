# M35: show what unlocks after Level 2 (B-104)

**Approved by the user · 2026-12-31, including the changes to older tests below. One slice, one PR.**

**Your decisions (2026-12-31):** a one-time card as soon as you pass Level 2; the wording below; a New mark on each section until you first open it; people who already passed Level 2 get the marks but no card; the size limit is raised to 700,000 bytes.

## The card's words
> **Basics mastered!**
> Three new areas are open.
> - **Discover:** explore famous bridges and change them.
> - **Create:** build what you like, with no budget or limits.
> - **Survive:** hit bridges with earthquakes, tornadoes and monsters.
>
> Any time: Levels, then Menu.
>
> [ See what's new ]  [ Keep building ]

## Criteria
- **AC-M35-01** `[Browser]`. **When it shows.** On the win that gives both Level 1 and Level 2 a star (normally your first pass of Level 2; help counts), the card appears over that win's result, whatever you do next.
- **AC-M35-02** `[Browser]`. **What it shows.** The words above. Each of the three lines has the icon from its sign on the main menu.
- **AC-M35-03** `[Browser]`. **Buttons.** **See what's new** opens the main menu. **Keep building** closes the card and leaves you on your result, with its usual buttons. Escape and the browser's Back do the same as Keep building.
- **AC-M35-04** `[Logic]` + `[Browser]`. **Once only.** The card never shows again, also after a reload. It doesn't show if both levels already had a star when the game started.
- **AC-M35-05** `[Browser]`. **New marks.** While Discover, Create and Survive are open and you haven't opened one, its sign shows **New**, and a screen reader says it. Opening that section by any route removes its mark for good, also after a reload. Locked signs have no mark. If the game can't save, nothing else breaks and the marks may come back.
- **AC-M35-06** `[Browser]`. **It fits and works by keyboard.** At 1024 × 768, 1180 × 820, 1280 × 720, 1366 × 650 and 1366 × 768 in the tests' font, the card needs no scrolling and its buttons are at least 44 px high. The marks cover no sign's words. The card is a dialog: focus starts on See what's new and stays inside it.
- **AC-M35-07** `[Logic]`. **Size.** The limit in all is **700,000 bytes** (was 650,000; this revises AC-M14-27). M35 adds at most 3,000 bytes to `main`'s 648,099.
- **AC-M35-08** `[Manual]`. You play it from a fresh start on the laptop and the iPad.

## Older tests
Some automatic tests win Level 2 and then press a button on the result. They may first close the card with Keep building. Tests that check the 650,000 limit check 700,000. No other change to them.
