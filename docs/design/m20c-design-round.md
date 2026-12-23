# M20c design round: the opening and the level selection (2026-12-23)

**Status: approved by the user 2026-12-23.** The criteria are in `docs/acceptance/M20-visual-redesign.md`. Agreed brief: `docs/ideas/2026-12-visual-review-response.md`, sections 3, 6 and 7.

**Open** `mockups/m20c-mockup.html` in a browser: the bar at the bottom switches between the states and the two backgrounds. Sources and build script: `mockups/m20c-src/`.

| Picture | Shows |
|---|---|
| `mockups/m20c-1-opening.jpg` | The chosen opening: new, returning, every level passed, every star |
| `mockups/m20c-3-background-laptop.jpg`, `m20c-4-background-ipad.jpg` | The comparison: with the bridge, or scenery only (chosen) |
| `mockups/m20c-6-completion.jpg` | The three messages when every level is passed |
| `mockups/m20c-2-choices.jpg`, `m20c-5-cards.jpg` | Round 1's options, kept as a record |

## Decided by the user, 2026-12-23
1. **Title A** (timber boards) in every opening state; **left bridge B** (a road on two piers); **Continue A**; **Cards A** (picture on top, five in a row).
2. **Opening:** always Morning, with the full collage. The play triangle is a white SVG, not a text character.
3. **Buttons.** New player: Play, Sandbox. Returning: Continue with the next level's number and name, Choose a level, Sandbox. Every open level passed: a line that celebrates it with the star total, then Choose a level as the main button, then Sandbox. Every star earned: its own, different message.
4. **Continue** opens the first open level you haven't passed, main levels first. You're a returning player once you have any star or saved bridge.
5. **The level Continue would open** has a purple outline and a small arrow on the level selection. The two must always agree.
6. **Locked levels** show the number and a padlock only; a locked collection is one row with its progress. The line about stars earned with help shows only when a level has one.
7. **Screen readers.** Unlocked: collection, number, name, stars earned on your own and stars earned with help. Locked: number and "locked", never the name.
8. **Golden Hour** on the level selection once all ten main levels are passed, with the heading "First bridges · 10/10 complete". The same rule for existing saves. Bridges of the world still opens at eight.
9. **Short screens:** scroll or tighten, so the last row can be reached by touch and by keyboard.
10. **Size:** 16,000 to 18,000 bytes expected for M20c, under the overall 430,000.

11. **The level selection's background: scenery only,** with the grassy near shore and trees. The bridge and truck stay on the opening. (The other option competed with the cards and put triangles behind the early puzzles.)
12. **Stars:** the total counts every star, with or without help. Master builder needs every available star earned on your own.
13. **All the stars, some with help:** "39 of 39 stars · 2 earned with help", and how to earn Master builder. It all follows the levels in the game as more are added. See `mockups/m20c-6-completion.jpg`.

## Checks the user asked the tests to cover
- Eight, nine and ten main levels passed, also after a reload; the opening stays Morning throughout.
- Continue and the highlighted card agree.
- Every level passed with stars remaining, and with every star earned.
- The last row reached by touch and by keyboard on a short screen; the layout on a real iPad.

## Measured on the mock-up
- **Fit, nine world levels:** no scrolling at 1366 × 768, 1280 × 720, 1024 × 768 and 1180 × 820. The rows shrink from 141 to 131 px at 720 px. At 1366 × 650 and 1024 × 690 the page scrolls, and the last tile comes fully into view by Tab and by a touch drag. Checked in two fonts; every button is at least 44 × 44 px.
- **A trap for the build:** without a scroll margin on the tiles, Tab stopped 1.5 px short of showing the last row.
- **Drawing script:** 11,156 bytes minified (4,988 gzipped) with both backgrounds.
- **Time** (headless Chromium, 1024 × 768 at double density, middle of 7 fresh loads; **not a real iPad**): the opening 5 ms, or 14 ms with layout; 15 level pictures 68 ms, or 287 ms at a quarter of the speed. Draw the pictures one per frame after the page appears, then keep them.
- **Contrast** (round 1): every label measured at least 7.6:1; a locked card's border 4.5:1 against the card.
- **Not checked:** the title in the iPad's own rounded font. Covered wooden truss, Tied arch and Railway truss use stand-in scenes.
