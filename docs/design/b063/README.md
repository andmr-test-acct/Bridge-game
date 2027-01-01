# B-063 (M37): take a passed bridge into Create or Survive

These are mock-ups, made on the real built game with the new parts added in the browser. Test font (DejaVu Sans). 1024 x 768 is touch; 1366 x 768 is mouse.

## Win screen (Stone arch)
| Option | Image | What was measured |
|---|---|---|
| **A. Full-width panel on the iPad only (recommended)** | `win-a-ipad-1024.png`, `win-a-laptop-1366.png` | iPad 1024 x 768: 1012 px wide. All 19 levels fit with no scrolling; 18 are 110 or 111 px tall, about as tall as today, and Cable-stayed is 158 px, as today. Laptop: stays 680 px. All 19 fit at 1366 x 768 and 1280 x 720 (111 to 160 px). |
| B. 680 px everywhere; the two buttons come last | `win-b-third-row-1024.png` | iPad: 158 px on most levels. **Cable-stayed breaks** (scrolls 39 px). On River crossing it covers 19 px of the pier you bought. |
| C. One "Use this bridge" button, then a choice | `win-c-one-button-1024.png`, `win-c-one-button-opened-1024.png` | Same height and same Cable-stayed break as B. Costs an extra tap and hides the words "Create" and "Survive". |

**Recommendation: A.** It keeps your approved words and one tap each. The two buttons go after Level select, so the buttons you know stay where they were, and Next level stays the main button.

- Your measured break happens when the new buttons go **before** Level select. Putting them last helps, but is not enough on the iPad at 680 px.
- The shorter "Copy to Create" does not fix Cable-stayed at 680 px either.
- Do not widen the panel on the laptop: at full width it covers 37 to 39 px of River crossing's pier.
- With A on the iPad, River crossing's pier stays clear (1024 x 768, 1180 x 820, 1366 x 1024).
- With the "passed with help" note added (mocked), A is 146 px on most iPad levels with no scrolling. Cable-stayed scrolls 27 px; today's panel already scrolls 44 px there.
- **A needs your OK to change an approved rule:** "after a pass the panel is at most 680 px wide" (AC-M32-05, and the tests for M17, M20 and M24). It would become "on a laptop".

## Survive's bridge shelf, all 19 levels passed
There are 19 campaign levels today (10 + 9), not 22. With the 5 ready-made bridges the shelf holds 24, before your own saves.

| Option | Image | Length (screen shows 684 px) |
|---|---|---|
| **A. Three columns, grouped by pack (recommended)** | `survive-a-grid-1024.png`, `survive-a-grid-scrolled-1024.png`, `survive-a-grid-1366.png` | 867 px: one short scroll. Cancel stays at the bottom. |
| B. One long list, as the shelf looks today | `survive-b-list-1024.png`, `survive-b-list-scrolled-1024.png`, `survive-b-list-1366.png` | 1503 px: more than two screens. Cancel is at the very end. |

Order in both: ready-made, your saved bridges, then "Levels you've cleared". Every button is at least 44 px tall and no name wraps. The line "Your best bridge from each level." is my suggestion (see question 3). The mock-ups have no saved bridges; with many saves, the cleared levels move further down.

The wider shelf in A hides more of the scene while it is open. It closes as soon as you pick.

## Create
Nothing changes on screen. "Remix a level" already offers "Best — copy your best bridge" for each level you've cleared.

## Questions
1. Win screen: **A**, B or C? (I recommend A. It also means agreeing to change the 680 px rule on the iPad.)
2. Shelf: **A** (three columns) or B (one list)? (I recommend A.)
3. Add the line "Your best bridge from each level."? (I recommend yes.)
4. A level passed only with help has no "best" of your own. In Survive's list, should it (a) **use the bridge you last passed it with**, or (b) be left out? (I recommend a, so every cleared level is listed. The criteria need to check that this bridge was saved and still passes.)
5. From the win screen, "Try in Survive" then Back: (a) **return to the win screen**, or (b) go to the main menu? (I recommend a. Back is what you'd expect to undo the last tap.)
6. "Save a copy to Create": (a) **ask for a name (filled in for you), save, and stay on the win screen**, or (b) save and open Create? (I recommend a. Cancel also returns to the win screen.)

## Survive's shelf, revised: three groups that open and close
This replaces shelf options A and B above (and questions 2 and 3), following your concern about length.

Images: `survive-c-1-closed-*.png`, `survive-c-2-open-*.png` (First bridges, all 10), `survive-c-3-empty-*.png`, each at `1024` and `1366`.

- Ready-made and saved bridges stay on top, as today. The groups follow: First bridges, Bridges of the world, Discover (all its bridges, as built).
- All closed: 533 px, no scrolling. First bridges open: 793 px in a 684 px window. The game scrolls to the opened heading, so all 10 are in view.
- The shelf keeps today's width. Names sit in two columns with no wrapping; every button is at least 44 px.
- With many saved bridges, the three headings move further down.
- Discover is never empty. First bridges should not be either, because Survive opens after Level 2. In practice only Bridges of the world shows the empty words.

New questions:

7. How many groups can be open? (a) **One**: opening one closes the other; all start closed each time you open the shelf. (b) Any number. (I recommend a.)
8. Show a count on closed headings, such as "0 of 9"? (I recommend yes: you see what is inside without opening it. An empty group can still be opened, to read why.)
9. Empty words: "**Nothing to import yet. Pass a level in Bridges of the world and its bridge appears here.**" OK?
10. Drop the heading "Levels you've cleared" that you approved? (I recommend yes: Discover bridges are not levels you've cleared, and the group names already say what is inside. The mock-ups leave it out.)

## Shelf, after building M37: put the ready-made bridges in a group
**Why they are not under My bridges:** you did not make or save them. My bridges should mean yours.

**Recommendation.** A fifth group, **Ready-made** (the word Create already uses), **first** in the list, **closed** like the others. The Starter bridge is already loaded, so nothing is lost.

Images: `shelf-d-1-closed-*.png`, `shelf-d-2-open-*.png` (First bridges), `shelf-d-3-discover-*.png`, each at `1024` and `1366`. Made on the built M37 game, every level passed.

| Space for the groups (1024 x 768 and 1366 x 768 measure the same) | Built now | With Ready-made as a group |
|---|---|---|
| All closed | 212 px | Whole shelf is 370 px; no scrolling |
| First bridges or Bridges of the world open | 322 px; scrolls; 1 of 4 headings in view | 554 px; no scrolling; all 5 headings in view |
| Discover open | Blank space below | 368 px; no blank space |
| My bridges open, 10 saves | 322 px window on 732 px | 582 px window on 784 px; scrolls |

No name wraps. The tallest shelf without saves is 661 px of the 688 px allowed.

**Scrolling.** I agree with the proposed rule: scroll only as far as needed to show the group, and never past its heading. Then remove the extra blank space added at the end. The whole shelf does not need to scroll; keeping the title and Cancel still is enough.

**If the ready-made bridges stay as they are,** that rule helps little, because the window is only about 320 px. Then let the ready-made bridges scroll together with the groups (title and Cancel stay still).

**What it changes:** AC-M37-05 (order), the heading-at-top behavior just built, and one extra tap to pick a ready-made bridge. Older tests in S11, S15, S16 and S18, and M37's own, pick or find a ready-made bridge directly. They would open the group first. These need your OK.

Questions:

11. Ready-made bridges: (a) **a closed group, first**; (b) a closed group, last; (c) leave them as they are. (I recommend a.)
12. Scroll only as far as needed? (I recommend yes.)
