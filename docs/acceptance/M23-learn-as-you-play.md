# M23: Learn as you play, Acceptance Criteria

**Status:** **slices 1 and 2 approved by the user, 2026-12-24,** with wording A, every recommended answer, and the changes to approved criteria listed under each slice. Asked in the coordinator chat, which passed on the answer: "yes to both, go ahead while I'm away". That also lets the coordinator approve the tests for the user. Tests: `claude/m23-tests`. **Slice 1 is built** (2026-12-24, `claude/bridge-m23-build`: AC-M23-01 to 10; +7,524 bytes); its play-test (AC-M23-11) is owed. **Slice 2 is built** (the same day and branch: AC-M23-12 to 18; +10,446 bytes); its play-test (AC-M23-19) is owed. Slices 3 and 4 get their criteria later.
**Outline:** `docs/ideas/2026-12-onboarding-outline.md`, **approved by the user 2026-12-24.** Slices 1 and 2 are built together after M17a, and play-tested later. Slice 1 comes first and works alone, so a problem in slice 2 can't hold it up.
**All the words players see** are in the tables below, and in one data file in the game, so they're easy to change after a play-test.
**Why:** `docs/ideas/2026-12-player-feedback.md`. **Pictures:** `docs/design/mockups/m23-*.webp`, and version 2 of the walk-through (`docs/design/onboarding/index.html`). Where a picture and a criterion differ, the criterion wins.

# Slice 1: Unlocks and introductions

**Goal:** when something new appears, you see what it is and what it's for, and a new material feels earned.

**Out:** the Level 2 demo and card, Help, the hint offer (slice 2); the toolbar (slice 3); "Help me fix it" and Force Analysis (slice 4). Physics, costs, stars, budgets, hints and what unlocks a level don't change.

## The words
Today's note stays at the side; the card is new. *(Settled: wording A of the two drafted. It may change after the play-test.)*

| Level | Side note today | Side note, new | Card: title and text |
|---|---|---|---|
| 3 Stronger stuff | Rock banks 14 m apart, with only 1 m of room above and below the road. Steel is allowed. | The same, without "Steel is allowed." | **Steel** (Unlocked). Stronger than wood, but heavier and three times the price. You can mix them in one bridge. |
| 4 Soft ground | Soft soil: a support pulls out if it carries more than 32 kN. With just the two top supports, even a light bridge is too heavy. Two more wait lower down the banks: share the load. | Soft soil: a support pulls out if it carries more than 32 kN. There are four: share the load. | **Lower supports.** You can build below the road too. These two lower supports can help hold it up. |
| 5 River crossing | A 16 m river, shallow by the banks and deep in the middle. *Then four sentences on what piers cost, buying, selling and joining.* | A 16 m river, shallow by the banks and deep in the middle. Piers cost more in deeper water. To sell one, tap it with Erase. | **Piers.** A pier is a support you can buy. Tap its price tag, then join your road to its top. |
| 6 Cable stays | Rock banks 16 m apart, with high rock behind each edge. Cables are allowed: they only pull. | The same, without the last sentence | **Cable** (Unlocked). A cable can pull, but it can't push. Use it to hang the road from the high rock. |
| 8 Heavy river | A 20 m river and a heavy truck. The river is shallow by the banks and deep in the middle. *Then the same four sentences.* | The first two sentences stay, then: Piers cost more in deeper water. To sell one, tap it with Erase. | **The heavy truck.** It weighs twice as much as the last one. You can buy as many piers as you can afford. |
| 10 Last crossing | A 28 m canyon, with soft soil at the rims and firm rock on the walls. | The same, then: Two trucks cross, one behind the other. | No card |
| Stone arch | Build mostly below the road, as on a stone bridge; the road may rise a little in the middle. | No change | **Stone** (Unlocked). Strong when it's squeezed, weak when it's pulled. Build it so that every stone is pushed together. |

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

"Tap" is written here for touch. **By mouse it says "click"** (and "Click"), as in the Level 1 guide.

## Conventions
- **Sizes:** 1366 × 768 and 1280 × 720 with a mouse; 1024 × 768 with touch. In the wide test font.
- **An introduction** is one entry of data in `src/learning/intros.ts` (no DOM): the level it belongs to, what it introduces, title, text, picture, what it rings, and whether it's an unlock.
- **Passed a level** means it has at least one star, with or without help, as for opening the next level.
- **New test IDs:** `intro-card`, `intro-ok`, `intro-again`, `intro-ring`, `unlock-card`, `discovery`, `support-card`.
- **New saved data:** one key of its own, `bridge-game.seen`, listing the cards you've closed and whether you've made the discovery. The progress keeps its format. If storage refuses, the page remembers until it's closed (as with the grid's message, AC-M20-24).

## Criteria: slice 1a, cards and unlocks

- **AC-M23-01** `[Logic]`. **Anything new has an introduction.**
  - For every level in every collection, a test lists what the level uses: materials, kinds of ground, lower and high supports, pier places and vehicles. Each must have an introduction on that level or an earlier one in play order, be taught by the Level 1 guide (road, wood, rock, the car), or be on the **waiting list**.
  - The waiting list at the start: the truck, the locomotive and the wagon. A test fails if anything is added to the list, or if something on it has an introduction.
  - Levels 1 and 2 have lower supports that aren't needed. They count as introduced on Soft ground, and the data says so.
  - Adding an introduction for a new material needs an entry in the data and no other code. The test proves it with a made-up level and material.

- **AC-M23-02** `[Browser]`. **The card.**
  - It shows when you open a level that has one, haven't passed the level, and haven't closed its card before.
  - It has the picture, the title, "Unlocked" where the table says so, the text and one button. **Try it** closes it and picks that material in Build. **Got it** just closes it.
  - You can build, undo and test while it shows. It takes no focus when it appears, is read out once by a screen reader, and can be reached with Tab.
  - It's hidden during a test, beside a result, in the replay and in Force Analysis, and comes back afterwards if you haven't closed it.
  - **What's new here?**, under the side note, shows it again at any time, also after you've passed. It isn't there on levels without a card.
  - No card shows in the sandbox.
  - **`bridge-game.seen` is written when you close a card, never when it's shown,** so just opening a level still saves nothing (AC-M13's Force Analysis test checks this).

- **AC-M23-03** `[Logic]`. **The words** are exactly those approved in the tables above. Each card's text is at most 110 characters. No level shows "Steel is allowed" or "Cables are allowed" any more.

- **AC-M23-04** `[Browser]`. **It fits, and hides nothing it talks about.**
  - The card is at the top centre of the scene. It covers no toolbar control, no side note, no joint, support or pier tag, and no part of the build area.
  - On levels 4 (lower supports), 5 (one price tag) and 6 (high supports), a still ring marks what it's about. A ring covers no "32 kN" label. By touch, buttons are at least 44 × 44 px.
  - **Making room:** if the card would cover the build area, the view moves down as it does for the Level 1 guide. *Measured: needed only on level 4 on a laptop, by 41 px at 1366 × 768 and 44 px at 1280 × 720. Everywhere else there's at least 24 px to spare.* Closing the card doesn't move the view back; Fit view does.
  - Nothing moves with Reduce Motion on.

- **AC-M23-05** `[Browser]`. **"Unlocked", when you've earned it.**
  - The first time you pass Wider gap, a card says steel is unlocked. The first time you pass River crossing, one says cable is.
  - It comes with the result, at the top centre. It covers no part of the bridge, a vehicle, a pier you've bought or the result panel. *Measured on both levels at all three sizes: at least 129 px above the bridge, and at least 377 px above the result panel, also with M17a's badge line and two hints used (`claude/bridge-m17a-build` at 9393011).*
  - Next level keeps the focus and works at once. The card goes when you leave the result.
  - It doesn't show if you've passed the level before, if you're over budget, or if you've already passed the next level.
  - **One thing leads.** When the unlock comes with stars or the engineer's badge, the result panel shows first, as today, and the unlock follows half a second later (at once with Reduce Motion). No other card or message shows with it.

- **AC-M23-06** `[Logic]` + `[Browser]`. **Old saves, and what the cards never do.**
  - A save from before M23 loads as it is. Levels you've passed show no card, no unlock and no discovery when you open them, and nothing shows on the way in.
  - Cards, unlocks and the discovery never count as hints, never mark a pass as assisted, and change no cost, star, best bridge or unlocked level.

## Criteria: slice 1b, piers, supports and the discovery

- **AC-M23-07** `[Browser]` (revises AC-M16-08, AC-M16-09). **Buying a pier.**
  - In Build, the price tag reads **"Buy $2,150"** over "1.5 m of water". During a test, beside the result and in the replay, where you can't buy, it reads "Pier $2,150" as today. Its size and place are the same either way. Where you can tap doesn't change (AC-M16-11).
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

- **AC-M23-10** `[Logic]` (AC-M14-27). **Size.** Slice 1 adds at most **9,500 bytes**. *Revised 2026-12-24 (the user agreed; was 8,000: a trial with everything in it added 8,902).* *Measured on a rough throwaway version with all six cards, their pictures and most of 1a and 1b: 6,161 bytes (426,248 against 420,087 on `main`). It wasn't tested, so it isn't a promise.*

- **AC-M23-11** `[Manual]`. **You play it,** levels 2 to 8, on the laptop and the iPad. **Then two or three new players try it,** with nobody helping. Watch: do they read the cards or close them? Do they build below the road on level 4 by themselves? Do they buy a pier? Does "Unlocked" please them?

## Approved criteria slice 1 changes (approved by the user, 2026-12-24)
| Criterion | Change |
|---|---|
| AC-M19-10 | Descriptions of Soft ground and others in its table; its tests compare them word for word |
| AC-M15-05, AC-M15-06 | Soft ground's note is shorter. It still says 32 kN |
| AC-M16-08, AC-M16-09, AC-M6-23, AC-M13-09, AC-M19-03, AC-M20-38 | The pier part of the side note is shorter, also on Stone viaduct; the tag says "Buy" |
| AC-M14-06, AC-M16-10 *(added 2026-12-24, from writing the tests; the user agreed)* | The tag says "Buy" in Build, as in AC-M16-09 |
| AC-M13-08 | A message also when nothing is at the pier's top |
| AC-M12-15, AC-M9-24 | Selecting a support or pier also shows its card |

**Existing browser tests.** Up to about 60 open levels 3 to 6 and 8 from a new save (the coordinator's count), so the cards would show in them. About 15 more test files open Wider gap, where the demo starts, and many lose twice, which brings the hint offer. **For both slices, one shared start helper marks the cards, the demo and the hint offer as seen,** except in M23's own tests. So those tests keep their meaning, and no approved criterion changes. Watch level 4 on a laptop, where a card moves the view by 41 to 44 px, in tests that compare places or pictures.

Not changed: AC-M16-11 (where a tap buys), AC-M8 (hints and assisted), AC-M20-34 and AC-M17-37 (the win panel). The build chat should check the list against the tests before writing new ones.

## Answers on slice 1 (settled 2026-12-24)
1. **The words:** version A for every card.
2. **The tags say "Buy $2,150",** on every level with piers, in Build only.
3. **The discovery** can show on level 1 or 2 too: once ever, wherever it happens first.
4. **After you close level 4's card on a laptop,** the view stays where it is.
5. **"Click" by mouse, "tap" by touch.**
6. **Level 10's note** mentions its two trucks.

# Slice 2: Finding the tools

**Goal:** you find Mirror, Undo, Redo and Hint without being told by a person, and can always look things up.

**Out:** the toolbar itself: nothing in it is added, moved or restyled (slice 3). What the tools do, including Mirror (decision 19). The hints and their rules.

## The words

| Where | Text |
|---|---|
| Demo 1 of 3 | **Build both sides at once.** Press **Mirror**. Each piece you place appears on the other side too. |
| Demo 2 of 3 | **Take it back.** Not what you wanted? Press **Undo**. |
| Demo 3 of 3 | **Bring it back.** Changed your mind? Press **Redo**. |
| Demo buttons | **Skip**, then **Play again** and **Start building** at the end |
| Level 2's card | **Your turn.** Same steps as before: lay the road, add triangles, join their tops. This gap is longer, so build taller. |
| Level 2's side note | Rock banks 12 m apart. A longer bridge needs to be taller too. *(no change)* |
| Hint offer | **Want a nudge?** Press **Hint**. There are four, and the first two never affect your stars. Button: **Not now** |
| Help's parts | **What you've learned**, **What the buttons do**, **Watch the demo**, **Close** |
| In Help, a label on steel, cable and stone only | **Unlocked** |
| Not met yet | Still to come |

**What you've learned** *(added 2026-12-25; the user approved these lines as built)*

| Name | Line |
|---|---|
| Triangles | Keep the road from folding |
| Mirror | Builds both sides at once |
| Steel | Stronger and dearer than wood |
| Building below | Prop the road from lower supports |
| Piers | Supports you can buy |
| Cable | Pulls, but never pushes |
| Stone | Strong when it's squeezed |

**What the buttons do**

| Build | Put things right | Check, and get help |
|---|---|---|
| **Build:** Choose where a piece starts, then where it ends | **Undo:** Takes back the last thing you did | **Test:** Sends the traffic across |
| **Lay road:** Lays the whole road in one go | **Redo:** Brings it back again | **Force Analysis:** Shows which pieces work hardest, before you test |
| **Mirror:** Builds both sides at once | **Erase:** Removes the piece you choose | **Hint:** Four hints. The first two never affect your stars |
| **Select:** Pick a piece, or drag a joint to move it | **Clear:** Starts the bridge again. Undo brings it back | **Speed:** Runs the test in slow motion |
| | | **View:** Shows the whole scene, or changes the grid |

## Conventions (slice 2)
- Sizes, fonts and "passed" are as in slice 1. The words are in the same data file.
- **New test IDs:** `demo`, `demo-skip`, `demo-again`, `demo-done`, `demo-next`, `help-button`, `help`, `help-learned`, `help-buttons`, `help-demo`, `help-close`, `hint-offer`, `hint-offer-close`.
- **Saved data:** the same key as slice 1, `bridge-game.seen`.

## Criteria

- **AC-M23-12** `[Browser]`. **The demo on Level 2.**
  - It plays by itself the first time you open Wider gap, if you haven't passed it. Once: skipping it or reaching the end counts. It's always in Help.
  - It takes about 12 seconds, in three parts: Mirror, Undo, Redo. **The game draws it:** Level 1's gap, with a finger showing each press. There is no video or picture file.
  - While a part plays, the real button in the toolbar has a still outline.
  - **Skip** closes it at once, as Esc does. At the end it stays until you press **Start building** or **Play again**.
  - Then Level 2's card shows (as AC-M23-02).
  - It covers no toolbar control. By touch, its buttons are at least 44 × 44 px. Its words are read out, one part at a time.
  - **Reduce Motion:** three still pictures, with **Next**.

- **AC-M23-13** `[Logic]`. **The demo touches nothing of yours.** Your bridge, its undo history, your tool, material and Mirror setting, the cost, hints, stars and saved bridges are the same before and after, also when it's skipped half-way or played from Help in the middle of a level. The pieces it shows are placed by the game's own editor, so Mirror, Undo and Redo do in the demo what they do for you.

- **AC-M23-14** `[Browser]`. **Help's button.**
  - It's at the left of the row with **Hide**, above the side note, on every level in Build, and as tall as Hide (44 px by touch). It's hidden during a test, beside a result and in the replay. *Measured: that space is empty today at all three sizes, 179 px wide on the iPad and 219 px on a laptop.*
  - **With the side panel folded away,** Help is a tab of its own, 44 × 44 px, just under the tab that opens the panel. *Checked at all three sizes: "Help" fits in it, and it lies in the strip at the edge that's already kept free of the scene (`m23-help-folded.webp`).*
  - No toolbar control moves (AC-M13-03, AC-M20-19). The toolbar round (slice 3) may move Help.
  - Not in the sandbox.

- **AC-M23-15** `[Browser]`. **What's in Help.**
  - **What you've learned:** triangles, Mirror, steel, building below, piers, cable and stone, each with its picture and a line, once you've passed the level before the one that brings it in. The next one shows as "Still to come", without its name. Only the materials carry the label "Unlocked" (the outline's rule 5). *The picture `m23-help-sheet.webp` still has the old heading.*
  - **What the buttons do:** the table above. It names every button in the toolbar except the materials, Levels and Cancel. A test fails if the toolbar gains a button that Help doesn't explain.
  - **Watch the demo** plays it. Afterwards you're back where you were.
  - Close, Esc and a press outside close it, and the focus goes back to Help. It opens on "What the buttons do" until you've unlocked steel, then on "What you've learned".
  - It fits at all three sizes; if it's ever too tall, it scrolls inside. Your bridge isn't touched.

- **AC-M23-16** `[Logic]` + `[Browser]`. **The offer of a hint.**
  - It's offered after **two failed tests in a row** on a level, or **three minutes in Build** on it without a test. Time doesn't count while the game is out of sight, a card, the demo or Help is open, or nothing's been touched for a minute.
  - The Hint button gets a still outline. **Not now**, or pressing Hint, closes the offer.
  - At most once a level, and never again on any level once you've used a hint anywhere. Not on First crossing while its guide is on, not on a level you've passed, and not in the sandbox.
  - It reveals nothing by itself and doesn't count as a hint.

- **AC-M23-17** `[Logic]`. **One thing at a time** (the outline's rule 1). At most one of these shows: the Level 1 guide, the demo, a level's card, an unlock, the discovery, a support's card, the hint offer, Help. Opening Help or tapping a support closes a card or an offer; the rest wait their turn, in that order.

- **AC-M23-18** `[Logic]` (AC-M14-27). **Size.** Slice 2 adds at most **11,000 bytes**. *Revised 2026-12-24 (the user agreed; was 7,500: a trial with everything in it adds 10,735).* *Measured on a rough throwaway version with all three parts: 5,498 bytes (425,585 against 420,087). It wasn't tested.* With slice 1 that's at most 20,500. *Revised 2026-12-24 with AC-M23-10 (was 15,500); it's above the outline's guess for the two (9 to 15 KB).*

- **AC-M23-19** `[Manual]`. **You play it with slice 1** (AC-M23-11), on the laptop and the iPad. Watch: do people watch the demo or skip it? Do they use Mirror and Undo afterwards? Does the hint offer come too early, or annoy anyone? Does anyone find Help without being told?

## Approved criteria slice 2 changes (approved by the user, 2026-12-24)
| Criterion | Change |
|---|---|
| AC-M13-01 | The left side panel also holds Help |
| AC-M20-25 *(added 2026-12-25, from the build; the user agreed)* | A text may name "Hint" |

No others found. The build chat should check this against the tests first.

## Answers on slice 2 (settled 2026-12-24)
1. **Help sits beside "Hide",** not in the toolbar. The toolbar round (slice 3) may move it.
2. **The hint offer** comes after two failed tests in a row, or three minutes in Build without a test. Both numbers are guesses, to check in the play-test.
3. **Level 2's card:** version A.
4. **The demo starts by itself,** with Skip always there.
