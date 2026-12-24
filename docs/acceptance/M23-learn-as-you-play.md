# M23: Learn as you play, Acceptance Criteria

**Status:** **slice 1 is a draft (2026-12-24), for the user to approve.** No tests and no build before that. Slices 2 to 4 get their criteria later.
**Outline:** `docs/ideas/2026-12-onboarding-outline.md`, still waiting for the user's answers. Anything here marked **(outline)** depends on one of them.
**Why:** `docs/ideas/2026-12-player-feedback.md`. **Pictures:** `docs/design/mockups/m23-*.webp`, and version 2 of the walk-through (`docs/design/onboarding/index.html`). Where a picture and a criterion differ, the criterion wins.

# Slice 1: Unlocks and introductions

**Goal:** when something new appears, you see what it is and what it's for, and a new material feels earned.

**Out:** the Level 2 demo and card, Help, the hint offer (slice 2); the toolbar (slice 3); "Help me fix it" and Force Analysis (slice 4). Physics, costs, stars, budgets, hints and what unlocks a level don't change.

## The words, for you to edit
Today's note stays at the side; the card is new. **A** is my pick, **B** another way to say it.

| Level | Side note today | Side note, new | Card: title and text |
|---|---|---|---|
| 3 Stronger stuff | Rock banks 14 m apart, with only 1 m of room above and below the road. Steel is allowed. | The same, without "Steel is allowed." | **Steel** (Unlocked). **A:** Stronger than wood, but heavier and three times the price. You can mix them in one bridge. **B:** Your strongest beams yet. They cost three times as much as wood, so choose where they go. |
| 4 Soft ground | Soft soil: a support pulls out if it carries more than 32 kN. With just the two top supports, even a light bridge is too heavy. Two more wait lower down the banks: share the load. | Soft soil: a support pulls out if it carries more than 32 kN. There are four: share the load. | **Lower supports.** **A:** You can build below the road too. These two lower supports can help hold it up. **B:** The ground is soft, so share the weight. You can build up to the road from down here too. |
| 5 River crossing | A 16 m river, shallow by the banks and deep in the middle. *Then four sentences on what piers cost, buying, selling and joining.* | A 16 m river, shallow by the banks and deep in the middle. Piers cost more in deeper water. To sell one, tap it with Erase. | **Piers.** **A:** A pier is a support you can buy. Tap its price tag, then join your road to its top. **B:** Need something to stand on? Buy a pier, then join your road to its top. |
| 6 Cable stays | Rock banks 16 m apart, with high rock behind each edge. Cables are allowed: they only pull. | The same, without the last sentence | **Cable** (Unlocked). **A:** A cable can pull, but it can't push. Use it to hang the road from the high rock. **B:** Pulls hard, never pushes. Hang the road from the high rock. |
| 8 Heavy river | A 20 m river and a heavy truck. The river is shallow by the banks and deep in the middle. *Then the same four sentences.* | The first two sentences stay, then: Piers cost more in deeper water. To sell one, tap it with Erase. | **The heavy truck.** **A:** It weighs twice as much as the last one. You can buy as many piers as you can afford. **B:** Twice the weight of the last truck. One pier may not be enough. |
| 10 Last crossing | A 28 m canyon, with soft soil at the rims and firm rock on the walls. | The same, then: Two trucks cross, one behind the other. | No card |
| Stone arch **(outline)** | Build mostly below the road, as on a stone bridge; the road may rise a little in the middle. | No change | **Stone** (Unlocked). **A:** Strong when it's squeezed, weak when it's pulled. Build it so that every stone is pushed together. **B:** Stone loves a squeeze and hates a pull. Think of an arch. |

| Other words | Text |
|---|---|
| When you earn a material | **Unlocked** · **Steel** (or **Cable**). You've earned a new material. Try it on the next level. |
| First time you build below | You're building below the road! |
| A pier bought, nothing at its top | Pier bought. Join your road to its top. |
| A pier bought, a joint at its top | As today: Pier bought. Your joint at its top is now attached to it. |
| Tap a soft support | **Soft ground support.** Build from here to hold the road up. It pulls out if it carries more than {n} kN. |
| Tap a rock support | **Rock support.** Build from here to hold the road up. It won't pull out. |
| Tap a pier you've bought | **Pier.** Join your road to its top. To sell it, tap it with Erase. |
| Buttons | **Try it** (steel, cable, stone), **Got it** (the others), **What's new here?** |

"Tap" is written here for touch; whether a mouse says "click" is question 5.

## Conventions
- **Sizes:** 1366 × 768 and 1280 × 720 with a mouse; 1024 × 768 with touch. In the wide test font.
- **An introduction** is one entry of data in `src/learning/intros.ts` (no DOM): the level it belongs to, what it introduces, title, text, picture, what it rings, and whether it's an unlock.
- **Passed a level** means it has at least one star, with or without help, as for opening the next level.
- **New test IDs:** `intro-card`, `intro-ok`, `intro-again`, `intro-ring`, `unlock-card`, `discovery`, `support-card`.
- **New saved data:** one key of its own, `bridge-game.seen`, listing the cards you've closed and whether you've made the discovery. The progress keeps its format. If storage refuses, the page remembers until it's closed (as with the grid's message, AC-M20-24).

## Criteria: slice 1a, cards and unlocks

- **AC-M23-01** `[Logic]`. **Anything new has an introduction.**
  - For every level in every collection, a test lists what the level uses: materials, kinds of ground, lower and high supports, pier places and vehicles. Each must have an introduction on that level or an earlier one in play order, be taught by the Level 1 guide (road, wood, rock, the car), or be on the **waiting list**.
  - The waiting list at the start: the truck, the locomotive and the wagon (and stone, if you decide against its card). A test fails if anything is added to the list, or if something on it has an introduction.
  - Levels 1 and 2 have lower supports that aren't needed. They count as introduced on Soft ground, and the data says so.
  - Adding an introduction for a new material needs an entry in the data and no other code. The test proves it with a made-up level and material.

- **AC-M23-02** `[Browser]`. **The card.**
  - It shows when you open a level that has one, haven't passed the level, and haven't closed its card before.
  - It has the picture, the title, "Unlocked" where the table says so, the text and one button. **Try it** closes it and picks that material in Build. **Got it** just closes it.
  - You can build, undo and test while it shows. It takes no focus when it appears, is read out once by a screen reader, and can be reached with Tab.
  - It's hidden during a test, beside a result, in the replay and in Force Analysis, and comes back afterwards if you haven't closed it.
  - **What's new here?**, under the side note, shows it again at any time, also after you've passed. It isn't there on levels without a card.
  - No card shows in the sandbox.

- **AC-M23-03** `[Logic]`. **The words** are exactly those approved in the tables above. Each card's text is at most 110 characters. No level shows "Steel is allowed" or "Cables are allowed" any more.

- **AC-M23-04** `[Browser]`. **It fits, and hides nothing it talks about.**
  - The card is at the top centre of the scene. It covers no toolbar control, no side note, no joint, support or pier tag, and no part of the build area.
  - On levels 4 (lower supports), 5 (one price tag) and 6 (high supports), a still ring marks what it's about. A ring covers no "32 kN" label. By touch, buttons are at least 44 × 44 px.
  - **Making room:** if the card would cover the build area, the view moves down as it does for the Level 1 guide. *Measured: needed only on level 4 on a laptop, by 41 px at 1366 × 768 and 44 px at 1280 × 720. Everywhere else there's at least 24 px to spare.* Closing the card doesn't move the view back; Fit view does.
  - Nothing moves with Reduce Motion on.

- **AC-M23-05** `[Browser]`. **"Unlocked", when you've earned it.**
  - The first time you pass Wider gap, a card says steel is unlocked. The first time you pass River crossing, one says cable is.
  - It comes with the result, at the top centre. It covers no part of the bridge, a vehicle, a pier you've bought or the result panel. *Measured on both levels: at least 129 px above the bridge at all three sizes.*
  - Next level keeps the focus and works at once. The card goes when you leave the result.
  - It doesn't show if you've passed the level before, if you're over budget, or if you've already passed the next level.
  - **One thing leads.** When the unlock comes with stars or the engineer's badge, the result panel shows first, as today, and the unlock follows half a second later (at once with Reduce Motion). No other card or message shows with it.

- **AC-M23-06** `[Logic]` + `[Browser]`. **Old saves, and what the cards never do.**
  - A save from before M23 loads as it is. Levels you've passed show no card, no unlock and no discovery when you open them, and nothing shows on the way in.
  - Cards, unlocks and the discovery never count as hints, never mark a pass as assisted, and change no cost, star, best bridge or unlocked level.

## Criteria: slice 1b, piers, supports and the discovery

- **AC-M23-07** `[Browser]` (revises AC-M16-08, AC-M16-09). **Buying a pier.**
  - The price tag reads **"Buy $2,150"** over "1.5 m of water". Where you can tap doesn't change (AC-M16-11).
  - *Measured: "Buy pier $2,650" doesn't fit Heavy river on an iPad: neighbouring tags would overlap by 3 px. "Buy $2,650" is as wide as today's tag.*
  - Buying always shows a message: the new one when nothing is at the pier's top, today's when something is. Undo takes the pier back, as today.
  - The tag stops saying "Buy" once the pier is yours, because it goes, as today.

- **AC-M23-08** `[Browser]`. **Tap a support to ask what it is.**
  - With **Select**, tapping or clicking a support or a pier you've bought shows its small card beside it, with the words in the table. Selecting something else, or nothing, closes it.
  - With Build and Erase, a tap does what it does today.
  - The card covers neither the thing it describes nor the toolbar, and stays on the screen.

- **AC-M23-09** `[Browser]`. **The discovery.**
  - The first time you place a piece with an end below the road, on any main level, a small burst shows at its end and the message appears for 4 seconds. Once ever.
  - It counts only for a piece you place yourself: not a loaded solution, an undo or a saved bridge.
  - If the Level 1 guide or another message is showing, it waits for the next piece you place below the road.
  - It never shows if you've already passed Soft ground. With Reduce Motion there's no burst, only the message.

- **AC-M23-10** `[Logic]` (AC-M14-27). **Size.** Slice 1 adds at most **8,000 bytes**. *Measured on a rough throwaway version with all six cards, their pictures and most of 1a and 1b: 6,161 bytes (426,248 against 420,087 on `main`). It wasn't tested, so it isn't a promise.*

- **AC-M23-11** `[Manual]`. **You play it,** levels 2 to 8, on the laptop and the iPad. **Then two or three new players try it,** with nobody helping. Watch: do they read the cards or close them? Do they build below the road on level 4 by themselves? Do they buy a pier? Does "Unlocked" please them?

## Approved criteria this changes
| Criterion | Change |
|---|---|
| AC-M19-10 | Descriptions of Soft ground and others in its table; its tests compare them word for word |
| AC-M15-05, AC-M15-06 | Soft ground's note is shorter. It still says 32 kN |
| AC-M16-08, AC-M16-09, AC-M6-23, AC-M13-09, AC-M19-03, AC-M20-38 | The pier part of the side note is shorter, also on Stone viaduct; the tag says "Buy" |
| AC-M13-08 | A message also when nothing is at the pier's top |
| AC-M12-15, AC-M9-24 | Selecting a support or pier also shows its card |

Not changed: AC-M16-11 (where a tap buys), AC-M8 (hints and assisted), AC-M20-34 and AC-M17-37 (the win panel). The build chat should check the list against the tests before writing new ones.

## Questions for you
1. **The words:** A or B for each card, or your own?
2. **"Buy $2,150" on the tags?** "Buy pier" is clearer but doesn't fit Heavy river on an iPad. Recommended: "Buy" everywhere, since the card says what a pier is.
3. **Building below on level 1 or 2:** should the discovery show there too, if someone tries it early? Recommended: yes, once ever, wherever it happens first.
4. **After you close level 4's card on a laptop,** the view stays where it is, so nothing jumps while you're building. Recommended: yes.
5. **"Tap" or "click" on a laptop?** Recommended: "click" by mouse and "tap" by touch, as in the Level 1 guide.
6. **Two parts:** build 1a, then 1b, with one play-test at the end? Recommended: yes.
7. **Level 10's note** mentions its two trucks? Recommended: yes.
8. **(outline)** A card for stone? Recommended: yes.
