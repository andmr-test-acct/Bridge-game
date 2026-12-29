# The new opening screen: three options (B-078)

2026-12-29. Mock-ups only: nothing here is approved or built. They are drawn over the real game, and the buttons don't work.

**Already decided:** Continue, plus Build, Discover, Create and Destroy. A new player can use only Build. The other three open together, once levels 1 and 2 are passed with at least one star each. Until then they show as locked, with what opens them.

## The options

| | A. Two by two | B. Signs on the bridge (recommended) | C. A list with reasons |
|---|---|---|---|
| Idea | Today's screen, with four plain buttons in the middle | The bridge is the menu: four boards hang under the road | Title and Continue on the left, four rows on the right that say what each section is |
| Scenery | Not changed. The title's two boards sit side by side to make room, over part of the sun on iPad | The front bridge moves up and is less tall. The banks beside it are narrower | The pier bridge goes. The viaduct and the sun move down. The front bridge is less tall |
| Good | Smallest change | The sections look like part of the game. Continue has the middle to itself. The boards are the biggest targets, in thumb reach on iPad | The clearest words, above all for locked sections |
| Poor | No room to say what a section is, and "Build" and "Create" sound alike | Only two or three words for each section | Looks more like a settings page, and loses a bridge |
| Smallest gap to the scenery (at least 8 px) | 9 px | 11 px | 56 px |
| Smallest section button height (at least 44 px) | 44 px | 90 px | 58 px |
| Fits all six sizes | Yes, just | Yes | Yes, with the most room |
| Added to the file (estimate) | 1 to 1.5 KB | 2 to 2.5 KB | 1.5 to 2 KB |

About 19 KB is left in the file today, before the sandbox's next change. The styles are measured (0.8, 1.2 and 1.1 KB); the code is an estimate.

## Pictures

| State | A | B | C |
|---|---|---|---|
| New player, iPad 1024 x 768 | [picture](a-two-by-two-1-new-ipad.jpg) | [picture](b-signs-1-new-ipad.jpg) | [picture](c-list-1-new-ipad.jpg) |
| Returning, longest level name, iPad 1024 x 768 | [picture](a-two-by-two-2-returning-ipad.jpg) | [picture](b-signs-2-returning-ipad.jpg) | [picture](c-list-2-returning-ipad.jpg) |
| Every level passed, and Continue with a 40-letter bridge name, 1366 x 650 | [picture](a-two-by-two-3-all-passed-small-laptop.jpg) | [picture](b-signs-3-all-passed-small-laptop.jpg) | [picture](c-list-3-all-passed-small-laptop.jpg) |

## Recommendation: B
It gives each section a place in the picture, keeps all three bridges, and leaves Continue as the one clear button in the middle. The short line on each board tells Build from Create, which A can't do. If you'd rather have the clearest words than the best picture, choose C.

## What was measured
- Each option at 1366 x 768, 1280 x 720, 1180 x 820, 1024 x 768, 1366 x 650 and 1024 x 690, in DejaVu Sans, in seven states: new, one level passed, three returning players (short, longest level name, 40-letter bridge name), all passed, and all passed with Continue. All 126 passed: on screen, 8 px clear of the scenery and of each other, no text cut off.
- Contrast: board text 8.8 to 1, locked text 7.6 to 1, white on purple 9.8 to 1.
- Not measured: drawing time, and a real iPad.

## Found on the way
1. **Fault in today's game.** Once every level is passed, Continue still shows if you have a bridge in progress. That makes five things in the middle, and the buttons run over the front bridge at 1366 x 768, 1280 x 720, 1366 x 650 and 1024 x 690 (by 48 px at 1366 x 650). The five states tested for AC-M20-05 don't include it. All three options fix it.
2. **B only:** the "can't save" notice shows at the bottom of this screen, so it would cover the boards. It needs a new place.

## Still to decide
1. A, B or C?
2. Continue's second line says "Sandbox · " and the bridge's name, but the Sandbox button is going. Suggested: "Create · ".
3. The words are placeholders. On B: "Levels to solve", "Famous bridges", "No budget, no limits", "Disasters!" and, when locked, "Pass levels 1 and 2".
4. After level 1 is passed, should a locked section say "Pass level 2"? Suggested: yes. The mock-ups always say "Pass levels 1 and 2".
