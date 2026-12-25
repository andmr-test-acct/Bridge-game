# M23 play-test: the user's feedback, 2026-12-25

From the user's play-test of `bridge-game-onboarding-test.html` (M17a and M23, PR #127). Paraphrased. "Agreed" means the user asked for it outright; "to decide" waits for their answer.

| # | Level | What they saw or want | Finding | State |
|---|---|---|---|---|
| 1 | 1 | "$155 above the engineer's cost" means nothing to a new player | The line appears with no introduction. The guide's bridge is $1,821, the engineer's $1,666 | To decide, with 3 |
| 2 | 2 | The demo plays by itself and is hard to follow. Step through Mirror, Undo and Redo with Back and Next, add a title, and mention Escape to stop building | An iPad has no Escape: say Cancel there | Agreed; title to approve |
| 3 | 2 | "Build taller" only makes sense if level 1's bridge is lower | Both are 1.5 m. **Probed:** 1 m high holds on level 1 (52%, $1,666, the engineer's cost exactly) and fails on level 2 (a top piece buckles). At 1.5 m level 2 holds (70%, $2,782) | To decide |
| 4 | 2 | End the card with: lay the road first, then triangles, with Mirror on to go faster | | Agreed |
| 5 | 2 | Celebrate the engineer's badge with its own card | | Agreed; mock-up |
| 6 | 2 | The steel unlock should feel like congratulations | | Agreed; mock-up |
| 7 | 3 | Likes the card. Remind about Mirror and laying the road | | Agreed |
| 8 | 3 | The failure message is still technical, and "help me" isn't there | "Help me fix it" is slice 4: agreed as a direction, planned after M18c, not built | To decide |
| 9 | 3 | Explain was to be redesigned | Same: slice 4 | To decide |
| 10 | 3 | The steel card comes back after every failed test | Only OK marks a card as seen (`dropIntro` in `game.ts`). Testing should too | Agreed: fix |
| 11 | 4 | Good | | |
| 12 | 5 | Ring all the piers | `rings: ['P2']` in `intros.ts` | Agreed |
| 13 | 5 | Say you can buy 1, 2 or 3 piers: buy first, then the road, then the rest | **Probed:** three piers and a bare road cost $9,300, over the $8,800 budget. One is $3,750, P2 and P3 $5,900 | To decide: "one or two" |
| 14 | 5 | The middle pier couldn't be bought until the card was closed | **Not reproduced as described:** its tag buys with the card up. But pressing the pier itself above the water starts a wood piece, and its tag then does nothing until that's cancelled, card or no card | Agreed: a tag always buys |
| 15 | 6 | Say: lay the road, hang it with cables, then mix in other materials | **Probed:** road and four cables alone fall; with wood triangles all along it holds | Agreed |
| 16 | 6 | The rings on the high rock should go after the first cable | | Agreed |

Also open: how the user would like Help to work.
