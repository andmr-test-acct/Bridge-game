# M23 play-test: the user's feedback, 2026-12-25

From the user's play-test of `bridge-game-onboarding-test.html` (M17a and M23, PR #127). Paraphrased. "Agreed" means the user asked for it outright; "to decide" waits for their answer.

| # | Level | What they saw or want | Finding | State |
|---|---|---|---|---|
| 1 | 1 | "$155 above the engineer's cost" means nothing to a new player | The line appears with no introduction. The guide's bridge is $1,821, the engineer's $1,666 | Decided below |
| 2 | 2 | The demo plays by itself and is hard to follow. Step through Mirror, Undo and Redo with Back and Next, add a title, and mention Escape to stop building | An iPad has no Escape: say Cancel there | Agreed; title to approve |
| 3 | 2 | "Build taller" only makes sense if level 1's bridge is lower | Both are 1.5 m. **Probed:** 1 m high holds on level 1 (52%, $1,666, the engineer's cost exactly) and fails on level 2 (a top piece buckles). At 1.5 m level 2 holds (70%, $2,782) | Decided below |
| 4 | 2 | End the card with: lay the road first, then triangles, with Mirror on to go faster | | Agreed |
| 5 | 2 | Celebrate the engineer's badge with its own card | | Agreed; mock-up |
| 6 | 2 | The steel unlock should feel like congratulations | | Agreed; mock-up |
| 7 | 3 | Likes the card. Remind about Mirror and laying the road | | Agreed |
| 8 | 3 | The failure message is still technical, and "help me" isn't there | "Help me fix it" is slice 4: agreed as a direction, planned after M18c, not built | Decided below |
| 9 | 3 | Explain was to be redesigned | Same: slice 4 | Decided below |
| 10 | 3 | The steel card comes back after every failed test | Only OK marks a card as seen (`dropIntro` in `game.ts`). Testing should too | Agreed: fix |
| 11 | 4 | Good | | |
| 12 | 5 | Ring all the piers | `rings: ['P2']` in `intros.ts` | Agreed |
| 13 | 5 | Say you can buy 1, 2 or 3 piers: buy first, then the road, then the rest | **Probed:** three piers and a bare road cost $9,300, over the $8,800 budget. One is $3,750, P2 and P3 $5,900 | Decided below |
| 14 | 5 | The middle pier couldn't be bought until the card was closed | **Not reproduced as described:** its tag buys with the card up. But pressing the pier itself above the water starts a wood piece, and its tag then does nothing until that's cancelled, card or no card | Agreed: a tag always buys |
| 15 | 6 | Say: lay the road, hang it with cables, then mix in other materials | **Probed:** road and four cables alone fall; with wood triangles all along it holds | Agreed |
| 16 | 6 | The rings on the high rock should go after the first cable | | Agreed |

## Decided by the user, 2026-12-25 (yes to all four, "show me the mockups first")
1. **Level 1's guide leads to a bridge 1 m high** ($1,666, the engineer's cost). The new badge card explains the badge there. Others see "$155 more than our engineer's bridge. Match it to earn the engineer's badge."
2. **Level 5:** "Buy one or two piers first, lay the road across them, then build the rest."
3. **"Help me fix it" is built next, before new players try the game** (it was after M18c). The failure message changes now, for example "The top of your bridge was squeezed too hard and gave way."
4. **These fixes go into PR #127,** the user tries them, then it merges.

**Mock-ups come first:** the demo's steps, the badge card, the steel card and the changed words. Nothing is built until the user has seen them. **Shown 2026-12-25:** `docs/design/m23-playtest/` (three pictures; `mock-up.patch` is the rough code behind them, on e31ccd9: for the look only, not to be merged). **Approved by the user, 2026-12-25,** with cards up to 140 characters and 5 KB for the fixes. They also asked for confetti, or something like it in the game's style, when you earn a badge or a material. Criteria and build brief: `2026-12-m23-playtest-build.md`.

For the build: the demo's bridge should be 1 m high too, like level 1's new guide. On an iPad the demo says "Tap Cancel", not Escape. On level 1 the guide's last card waits until the badge card is closed (one at a time).

Also open: how the user would like Help to work.
