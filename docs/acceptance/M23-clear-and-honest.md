# M23: "Clear and honest", Acceptance Criteria

**Status: approved by the user, 2026-12-25** (AC-M23-53 to 63), with the changes to earlier criteria listed below; each is now marked in its own file. The tests are written and checked (`claude/clear-and-honest-tests`); **being built since 2026-12-25, with the user's go-ahead.** The pull request and the merge need their yes. Written against `main` at 9209742.
**From:** the independent reviewer's *Campaign UX feedback* and *Shared decisions* (`codex/campaign-sandbox-ux-review`, 734383d). What we agreed and didn't: `docs/ideas/2026-12-campaign-review-round-2.md`.
**Pictures** (the real game, throwaway version): `docs/design/clear-and-honest/`. Where a picture and a criterion differ, the criterion wins: the pictures still show a star target after a fall, "Unlocked" beside Change a piece, and a fill inside the circle.

**Goal:** the game says one true thing at a time. Every screen agrees on what happened, you see a price before you pay it, and a finished level looks finished.

**Out:** Force Analysis and the toolbar (their own design round), the sandbox's button on the result, physics, costs, stars, budgets, and what unlocks a level.

## What we measured
- **What every screen says, for 35 failures** (each kind in the diagnosis table, and every level's wrong attempt). In 17 of the 30 where a vehicle left the road, it was left hanging, and **the bar says "a vehicle fell" all 17 times.** The result's sentence is right each time.
- Two more mismatches, which no review mentioned. With **a slack cable** (level 6), the result blames a broken wood piece, Try this blames the cable, and Where outlines the wood. When **nothing broke** (stuck, or out of time), Where says "Look for the reddest pieces", but red in Force Analysis means squeezed, and with nothing broken it doesn't show the cause.
- **By touch there's no preview,** so a price beside the pointer never shows to someone who taps. It shows while dragging.
- **All six together: +3,025 bytes** (457,963 against 454,938), roughly built. They fit at 1366 × 768 and 1024 × 768 in the states tried. The result panel stayed within its limits there; its tallest M17 state is still to measure.

## Conventions
Sizes as in M23: 1366 × 768 and 1280 × 720 with a mouse, 1024 × 768 with touch, in the wide test font. {vehicle} is the car, the truck, the train and so on. New test ID: none, except where one is named.

## 1. One account of the crossing
- **AC-M23-53** `[Logic]` + `[Browser]`. **Every screen tells the same story.**
  - The Test bar uses the vehicle's real state, the one the result uses. With several vehicles, it's the first one off the road.

    | What happened | The bar | The result's sentence |
    |---|---|---|
    | It hangs off an edge | Failed: the {vehicle} was left hanging | as today |
    | It fell | Failed: the {vehicle} fell | as today |
    | It got stuck | Failed: the {vehicle} got stuck | as today |
    | Out of time | Failed: out of time | as today |
    | The bridge folded and nothing broke | as its vehicle | **Your bridge folded.** Then as today: "The car was left hanging off the edge." |
    | It held, but cost too much | **Everyone made it across, but it cost too much** | as today |
    | It passed | Success: every vehicle made it across | as today |
  - **Help me fix it agrees with the result.** With a slack cable, Where reads "A cable went slack, then this piece gave way". When nothing broke (stuck, out of time, anything else), Where reads "Nothing gave way" and "Rewatch shows where the traffic stopped."
  - A test plays every kind of failure in the diagnosis table and every level's wrong attempt, and checks the bar, the result, the replay and all four steps. None may say "fell" of a vehicle that's hanging, or that a piece broke when none did.

## 2. One hint at a time
- **AC-M23-54** `[Logic]` + `[Browser]`. **Each press shows one hint, and says so.**

  | Hints seen | The strip's button | What it does |
  |---|---|---|
  | none | Show me a hint | Build, with **hint 1 only** |
  | hint 1 | Show me the next hint | Build, with hint 2 too, scrolled to it |
  | 1 and 2, or more | See my hints again | Build, with the hints open. Reveals nothing |
  - A hint counts as used only when it's first shown. Opening, closing, going back, reopening or leaving the level never changes the count, your stars or whether a pass had help.
  - **Hints 3 and 4 are never shown or named here.** They come only from the Hint button, after its question.
  - To read hint 1 again without seeing hint 2, go back to Build: the hints panel is there, as today.
  - The rest of AC-M23-44 stays: from the second fall on, not without hints, not over budget.

## 3. When a piece is too long
- **AC-M23-55** `[Logic]` + `[Browser]`. **You see how far you can reach, and what to do next.**
  - While the end is too far away, a dashed circle shows how far this material reaches from your start, inside the build area. It's an outline, so supports and joints stay clear. The label by the pointer still says "Max length 2.0 m".
  - Pressing there places nothing. One message says what to do: **"Max length 2.0 m. Put a joint inside the circle first, then go on from it."**
  - **If you clicked or tapped,** your start is kept, as today. **If you dragged,** nothing is left half done, as today (AC-M12-07): you start again from the same joint. *(Keeping the start after a drag looked kinder, but pressing it again would then cancel, so a second drag would do nothing.)*
  - Either way the message and the circle stay until your next press on the scene, or until you cancel or change tool. By touch they stay after you lift your finger. Changing material redraws the circle.
  - **It never picks a spot for you,** and draws the same circle whatever your bridge needs.
  - Other refusals (outside the build area, already joined, a mirrored piece that can't go there) keep their words. None shows a circle.

## 4. The price before you place it
- **AC-M23-56** `[Logic]` + `[Browser]`. **The label by the pointer says what it costs.**
  - Two lines: "1.80 m · Wood · **$90**" and "**Leaves $3,089**". Past the budget, the second line is "**$240 over budget**", in words and not only in red. *Revised 2026-12-25 (the user's play-test; the user agreed):* the label turns amber, not red. Red is only for a piece that can't be placed. You can still place it.
  - **It's exactly what the budget bar then changes by,** to the dollar. With Mirror it's "**$180 for both**", counting each piece that's really added once: a piece on the middle line, or whose other half is already there, is counted once.
  - With Mirror, the other half is previewed too. If it can't go there, the label says so before you press; today you find out after.
  - **By touch:** the same label while you drag. If you tap instead, a label by your start says "Wood · $50 a metre" and "Up to 2.0 m", until you place the end or cancel.
  - Without a budget (the sandbox) there's one line and no "Leaves".
  - It never covers either end of the piece, at any of the three sizes, near every edge of the scene.
  - Moving the pointer changes nothing in the design, its undo history or anything saved.

## 5. Help that says how
- **AC-M23-57** `[Logic]` + `[Browser]`. **The words for the parts players miss.**

  | Tab | Entry | Words | From |
  |---|---|---|---|
  | How to build | **Change a piece** (new) | Press Select, tap a piece, then a material. Undo puts it back | level 3 |
  | How to build | Piers | If you want one, tap its price tag. Build up from it. Erase sells it back | level 5 |
  | Materials | Steel | Much stronger than wood, at three times the price and weight. You can mix them | level 3 |
  | What the buttons do | Select | Tap a piece to change its material, or drag a joint to move it | the start |
  - "Click" by mouse and "tap" by touch.
  - *Checked in the materials table:* steel costs $150 a metre against $50, weighs 60 kg against 20, and holds 250 kN against 60 (pulled) or 90 (squeezed).
  - **The pictures are of no level's answer,** and no words say where steel or a pier should go.
  - "Unlocked" stays only on steel, cable and stone (AC-M23-35). Every tab still fits without scrolling, and the sheet keeps one size from tab to tab (AC-M23-34). *(In the rough version it didn't: the longer tab was 45 px taller.)*

## 6. A finished goal looks finished
- **AC-M23-58** `[Logic]` + `[Browser]`. **One star goal: the next one.**
  - *Revised 2026-12-30 (M32; the user agreed), [M32-result-lines.md](M32-result-lines.md), from its build:* a pass may be one line (22 px) taller, when the forces line shows (AC-M32-04).

  | The pass | The line today | The new line |
  |---|---|---|
  | One star, $4,900 | ★★ at $4,760 or less / ★★★ at $3,970 or less | **★★ at $4,760 or less: $140 to save** |
  | Two stars, $4,110 | the same two | **★★★ at $3,970 or less: $140 to save** |
  | Three stars, on your own | ★★★ at $3,970 or less | *(none)* |
  | Any pass, when your best already has three | the same two | *(none)* |
  | With help | the same two | ★★ at $4,760 or less *(what's left to earn on your own)* |
  | Over budget, or a fall | the same two | *(none: first it has to cross, within the budget)* |
  - The stars and "Passed!" are this run's. "Your best" is the saved one. The two are never mixed in one line.
  - The primary button, the focus, the vehicle and the flag stay as they are. The panel is never taller than today, in every state in AC-M20-34's table.

- **AC-M23-59** `[Logic]` + `[Browser]`. **The engineer's line and the badge's button.**
  - When this pass isn't your best, the line starts "**Your best is** $180 more than our engineer's bridge." When it is, it reads as today. The gap is still from your best.
  - The badge card's button says "**See what's new**" when an unlock follows it, and "Got it" when nothing does. "Next" goes: only "Next level" moves you on.
  - The order stays: the badge, then the unlock, then the guide's last card or the real bridge's card.

## Level 3's second hint
- **AC-M23-63** `[Logic]` (revises AC-M19-10). **It says what to look for, not where.** Stronger stuff's hint 2 reads: "Wood along the top can't take the squeeze here. Steel is stronger but costs more, so use it only where wood isn't enough." Its Why? and everything else in the level stay. No hint 1 or 2 of level 3 says "middle". `docs/ideas/m19b-hint-wording.md` has the new words too.

## All of it
- **AC-M23-60** `[Logic]`. **Size, and nothing else changes.** At most **4,500 bytes**, measured from `main` when the build starts. *(3,025 for the rough version; not in it: the other half's preview with Mirror, the words by touch, reading out.)* *Revised 2026-12-25 (it has merged, #131; docs/TESTING.md §6): its size test now checks only the overall limit.* Simulation results, costs, stars and saves are the same on every level. *Revised 2027-01-01 (M37; the user agreed): M37 also saves the bridge of your latest pass.*
- **AC-M23-61** `[Browser]`. **For everyone.** The circle, the label's two lines and the new hint read without colour. The refusal message and the bar's outcome are read out once; the price isn't read out at every move. Buttons are at least 44 × 44 px by touch. It all works by keyboard where it does today, and with Reduce Motion.
- **AC-M23-62** `[Manual]`. **You play it,** laptop and iPad: road only on level 1, three falls on level 3, a long piece on level 4, Mirror near the budget, and one, two and three stars on one level.

## Approved criteria this changes
The user agreed on 2026-12-25. Each is marked in its own file.

| Criterion | Change |
|---|---|
| **AC-M23-44** | One hint at a time instead of both; the button's three labels (AC-M23-54) |
| **AC-M23-49** | "Only Show me a hint counts, as the two free hints it shows" becomes "only a newly shown hint counts" |
| AC-M8-01's note (made for AC-M23-44) | The strip shows hints 1 and 2 one at a time |
| AC-M23-45's words, in M23's table | Where, for a slack cable and when nothing broke |
| AC-M23-30, AC-M6-14 | The folded bridge's sentence. The tools' own banner doesn't change |
| AC-M20-28's bar | The longest text is now "Everyone made it across, but it cost too much": it must still fit |
| AC-M3's length rule | The label keeps its words. The *message* gains a sentence |
| AC-M12-02 | The label also has the price; a label by the start after a tap |
| AC-M12-07 | None in what it promises. The message is longer, and it and the circle stay until your next press |
| AC-M23-15, AC-M23-35 | One new entry and three changed texts in Help |
| **AC-M17-36** | One row: the $6,500 pass with a $6,392 best starts "Your best is" |
| **AC-M17-37, AC-M20-34** | The ★★★ target no longer stays beside the engineer's line; one goal instead of two |
| **AC-M6-13** | "The cost compared with the ★★ and ★★★ thresholds" becomes the next star's. *(Not in the reviewer's list or our first one: found by running the tests.)* |
| **AC-M19-10** | Level 3's hint 2 (AC-M23-63) |
| AC-M23-24 | "Next" becomes "See what's new" |
| *Looked at, no change:* AC-M23-23, 45 (the outline rule), 48; AC-M8-04; AC-M23-16 (the offer after three falls) | |

## Tests this changes
Found by running today's tests on the rough version: the unit, integration and M8, M9, M17, M19, M20 and M23 logic tests (1,629 of 1,646 pass), and the browser tests for placing, the results, Help, Help me fix it and the cards. Not run: the rest of the browser tests, and the last few in `m23/fixes-cards.spec.ts` (buying piers, AC-M23-22, 28 and 29), which were cut short when the rough version was deleted.

| Tests | Why |
|---|---|
| `m23/fix-game.test.ts` (4), `m23/fix-build.spec.ts` | Two hints at once |
| `m23/fix-words.test.ts` (4) and `fixtures/m23/fix-words.json` | Where's words |
| `m17/engineer-text.test.ts` (1), `m17/engineers-badge.test.ts` (3), `unit/scoring/engineer.test.ts` (1) | "Your best is" |
| `m23/fixes-game.test.ts` (1), `m23/fixes-cards.spec.ts` | "See what's new" |
| `m23/s2-finding.test.ts` (2) and `fixtures/m23/words.json` | Help |
| `integration/builder-input.test.ts` (1) | The refusal message |
| `m20/win-panel.spec.ts` (AC-M20-34's fit, 4 states at each size), `m17/win-panel.spec.ts`, `m17/win-panel-fit.spec.ts`, `m06/result.spec.ts` (AC-M6-13) | They expect two star targets, or the ★★★ one beside the engineer's line. In M20's tests the height and scrolling checks come first, and passed in all 12 states. **M17's stopped at the changed words, before their fit checks**, so its tallest state (the longest gap, a pass that opens the collection, 4 hints) isn't measured yet |
| `tests/fixtures/m19/hint-wording.json` | Level 3's hint 2 |
| `m23/s2-help.spec.ts` (AC-M23-34, 35) | The new entry, and the sheet's size |
| `m12/placing.spec.ts` (AC-M12-07) | Failed only because the rough version cleared the message; with AC-M23-55 as written it shouldn't need changing |
| `m23/size-help-me-fix.spec.ts` (AC-M23-51) | "Help me fix it" has merged, so its size test checks only the overall limit (`docs/TESTING.md` §6) |
