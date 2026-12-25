# M23 play-test fixes: criteria and brief

**Approved by the user, 2026-12-25,** after seeing the mock-ups (`docs/design/m23-playtest/`): the look, the words, cards up to 140 characters, 5 KB for all the fixes, and in the same message a celebration when you earn something. Their feedback point by point: `2026-12-m23-playtest.md`. They go into **PR #127** (`claude/bridge-m23-build`), which isn't merged until the user has played them and said yes.

Copy the criteria below into `docs/acceptance/M23-learn-as-you-play.md` as "Play-test fixes", and mark each earlier criterion they change "*Revised 2026-12-25 (the user's play-test)*". IDs never change. Where a picture and a criterion differ, the criterion wins.

## The words
| Where | Text |
|---|---|
| Demo's title | **Three ways to build faster** |
| Demo 1 | **Mirror: build both sides at once.** Press **Mirror**. Each piece you place appears on the other side too. Press **Escape** to stop building. *(By touch: "Tap", and "Tap **Cancel** to stop building.")* |
| Demo 2 | **Undo: take it back.** Not what you wanted? Press **Undo**. |
| Demo 3 | **Redo: bring it back.** Changed your mind? Press **Redo**. |
| Demo's buttons | **Skip**, **Back**, **Next**, **Play again**, **Start building** |
| Level 2's card | **Your turn.** This gap is longer, so build taller. Lay the road first, then the triangles. Turn on Mirror to do it faster. |
| Level 3's card | **Steel** (Unlocked). Stronger than wood, but heavier and three times the price. Mix them as you like. It's a long gap, so lay the road first and turn on Mirror. |
| Level 5's card | **Piers.** A pier is a support you can buy: tap its price tag. Buy one or two first, lay the road across them, then build the rest. |
| Level 6's card | **Cable** (Unlocked). A cable can pull, but it can't push. Lay the road, then hang it from the high rock. Mix in other materials to find the best bridge. |
| Badge card | **You earned the engineer's badge!** You matched our engineer: a bridge that holds, for the least money. |
| Badge card, the first one ever | The same title. You built it for as little as our engineer did. Every level has a badge: can you match the engineer again? |
| Badge card's button | **Next** if an unlock follows, else **Great** |
| Steel earned | **Well done! You've unlocked steel.** It's much stronger than wood, and it's yours from now on. Try it on the next level. |
| Cable earned | **Well done! You've unlocked cable.** It holds a road up by pulling, and it's yours from now on. Try it on the next level. |
| Three stars, above the engineer's cost | $155 more than our engineer's bridge. Match it to earn the engineer's badge. |

**After a fall** (the user saw the first; the rest follow its pattern and are for them to judge in the play-test):

| What gave way | Text |
|---|---|
| A piece with both ends above the road, lying flat or nearly | The top of your bridge … |
| A road piece | The road … |
| A piece with both ends below the road | A piece below the road … |
| Any other wood or steel piece | One of the slanted pieces … *(upright: "One of the upright pieces")* |
| A cable / a stone | A cable … / A stone … |
| Squeezed (buckled or crushed) | … was squeezed too hard and gave way. |
| Pulled | … was pulled too hard and snapped. |
| A soft ground support | A soft ground support carried too much and pulled out. |

Every other line (the car fell, got stuck, and so on) stays. Explain still gives the piece, the percentage and the place.

## Criteria
- **AC-M23-20** `[Logic]` + `[Browser]` (revises AC-M23-12). **The demo goes at your pace.** Each of the three steps plays once and then waits; nothing moves on by itself. Next and Back change the step (no Back on the first; Start building instead of Next on the last). Play again repeats the step you're on. Three dots show where you are. Skip and Esc close it. The picture keeps its place and size from step to step. With Reduce Motion each step is a still picture, with the same buttons. New test ID: `demo-back`. The demo's bridge is 1 m high, like the guide's.
- **AC-M23-21** `[Logic]` (revises AC-M23-03, 12, 13). **The words** are exactly those above. A card's text is at most **140** characters. AC-M23-04 still holds for every card at all three sizes.
- **AC-M23-22** `[Logic]` + `[Browser]` (revises the guide's criteria in M19). **The first bridge is lower, so the second has to be taller.** The Level 1 guide puts mark 2 **1 m** above the road's middle. Following it to the end gives a bridge that costs $1,666, passes with three stars and earns the engineer's badge. *Probed 2026-12-25:* the same bridge holds on First crossing at 52%, and on Wider gap a 1 m high one falls (a top piece buckles) while a 1.5 m high one holds at 70% and costs $2,782. Your own joint still takes mark 2, as today. By touch, neighbouring marks stay easy to tap.
- **AC-M23-23** `[Logic]` + `[Browser]` (revises AC-M17-36 and its fit). **The engineer's line** uses the new words. It may take two lines. The result panel still shows every line without scrolling, at all three sizes, with the longest gap and all four hints used.
- **AC-M23-24** `[Browser]`. **Earning the badge is celebrated.** The first time a pass earns a level's badge, its card comes up at the top centre, half a second after the result (at once with Reduce Motion), on main and world levels. It has the large badge, the words and one button. On later passes there's no card. If a material is unlocked too, the badge comes first, and its button brings up the unlock. On level 1 the guide's last card waits until the badge card is closed. Next level keeps the focus and works at once. The card hides no part of the bridge, a vehicle, a bought pier or the result panel, at all three sizes. New test IDs: `badge-card`, `badge-ok`.
- **AC-M23-25** `[Browser]` (revises AC-M23-05). **Unlocking a material feels like a reward:** the words above, rays and confetti pieces on the card, as in the picture. When it shows is as in AC-M23-05, except after a badge card.
- **AC-M23-26** `[Logic]` + `[Browser]`. **A celebration over the scene,** once, as the badge card or the unlock card appears. Pieces rain across the whole scene for about 2.5 seconds, then nothing is left behind. They're made of what you've earned: **for a material,** small pieces of it (steel beams and bolts; cable loops) among the paper confetti; **for the badge,** small gold hard hats and purple ribbons among it. They use the game's flat colours and ink outline. They fall behind the cards and the result panel, never stop a press, and don't slow the game. None with Reduce Motion. None on a pass that earns nothing new, where the flag's small confetti (AC-M14) stays as it is; when both would play, the flag's still plays. The replay shows neither the cards nor this. If a badge and an unlock come together, each has its own as its card appears.
- **AC-M23-27** `[Browser]` (revises AC-M23-02). **A card comes once.** Pressing Test counts as closing the level's card, and is saved the same way. Going back to build shows no card. Force Analysis still only hides it. Opening a level still saves nothing. What's new here? brings it back.
- **AC-M23-28** `[Browser]` (revises AC-M23-04). **Rings.** Level 5 rings all three price tags; each goes when that pier is bought. On level 6 both rings go as soon as a cable is joined to either high support; the card stays until it's closed.
- **AC-M23-29** `[Logic]` + `[Browser]` (adds to AC-M16-11). **A price tag always buys.** With a piece started, a press on a pier's tag, or on its column below the build area, puts the piece down unbuilt and buys the pier in one press, with its message. This works with a card showing and without. Inside the build area a press still builds, as today. *Seen 2026-12-25: with a piece started, the tag does nothing and the message says "Outside the build area".*
- **AC-M23-30** `[Logic]` (revises AC-M6-14 and the line in REQUIREMENTS §5). **After a fall, plain words:** the table above, for every kind of failure. No percentage and no member numbers.
- **AC-M23-31** `[Logic]`. **Size.** These fixes add at most **5,000 bytes** to 440,641. Slice 2's own size test then checks only the overall 470,000, as slice 1's does.
- **AC-M23-32** `[Manual]`. **The user plays it,** laptop and iPad, before the merge.

Nothing else changes: physics, costs, stars, budgets, hints, what unlocks a level, and Help (the user wants something different there, but hasn't said what yet).

## How to work
1. Branch: `claude/bridge-m23-build` only. PR #127 is a draft while you work: don't mark it ready, open another, or merge.
2. **Commit 1: criteria and failing tests.** List every earlier test and criterion that has to change, and change only what these criteria force. If something approved clashes and isn't covered above, ask the coordinator. Check that the new tests fail because the feature is missing. Push, and send the commit; go on without waiting unless told to stop.
3. **Then build,** in small commits, pushed as you go. `docs/design/m23-playtest/mock-up.patch` is rough code for the look only.
4. Run the tests that matter (CLAUDE.md, "Keeping cost down"): unit, M23, M19, M17, M16, M6, the e2e files that change, size, typecheck, lint, trace, coverage (80% needed; it was 80.91%). Slow ones split and in parallel, at most 3 browser workers.
5. Look at every changed screen at 1366 × 768, 1280 × 720 and 1024 × 768 touch, and with Reduce Motion.
6. Update `docs/BUILD-SESSION.md`, push, and send the coordinator: the commit, the size, what you ran and its results, what you didn't run, and any choice you made for the user. The coordinator makes the play-test file.

Never show or describe solutions to main levels 9 and 10. No players' names or details. Don't name a model in anything pushed, except the commit trailer you're given.

## Since the brief (2026-12-25)
The tests commit, 658552d, is read and approved by the coordinator. From the build chat's three points:
1. **Agreed by the user, 2026-12-25:** on a world level (AC-M18-17), a first pass that also earns the badge shows the badge's card first, and the real bridge's card when that's closed.
2. A flat wood or steel piece along the road is "A piece beside the road …" (the coordinator's choice; the user judges the lines in the play-test).
3. With Reduce Motion the demo has no Play again, as in the approved mock-up.

## Play-test file 9 (2026-12-25)
Made from 866e42e (445,574 bytes, +4,933 of 5,000) and sent to the user. The coordinator read the code and looked at the demo, the cards, the celebrations, the engineer's line, the fall message, the piers, the cables and the stone arch's two cards at laptop and iPad sizes: as in the mock-ups. Still being changed, not in the file: "A piece beside the road …" and no Play again with Reduce Motion, plus the merge of `main`. **Next:** the user plays it; then the final commit's checks, their yes, and the merge of #127.

**Final commit, a5ae90d (2026-12-25):** both small changes are in and read, `main` (360f5c5) is merged in, 445,624 bytes (+4,983; 17 bytes left, so any further change needs a trim or a higher limit). File 9 wasn't sent again: only those two rare things differ. On the user's yes: mark #127 ready, wait for all 13 checks, `behind_by` 0, tell the sandbox chat, merge.

**The user, 2026-12-25:** they can't play-test for a while, so merge now and play-test after (AC-M23-32 stays open). #127 marked ready at a5ae90d; it merges when all 13 checks pass and `behind_by` is 0.
