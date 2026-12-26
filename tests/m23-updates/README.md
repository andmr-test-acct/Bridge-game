# M23 updates: the new tests, and changes to earlier ones

Criteria: `docs/acceptance/M23-learn-as-you-play.md` (AC-M23-01 to 19; slices 1 and 2 approved 2026-12-24). The new tests are in `tests/acceptance/m23/`: files starting `s1-` and `size-slice1` are slice 1's, `s2-` and `size-slice2` slice 2's. M23 is `planned` in `tests/milestones.json`, so nothing runs in CI yet. Slice 1's build makes it `in-progress` with AC-M23-01 to 10 under `built`; slice 2's adds AC-M23-12 to 18.

| Criterion | Tests |
|---|---|
| AC-M23-01 anything new has an introduction | `s1-introductions.test` |
| AC-M23-02 the card | `s1-cards.test`, `s1-card.spec` |
| AC-M23-03 the words | `s1-words.test`, `s1-cards.test`; as drawn, `s1-card.spec` (04) |
| AC-M23-04 it fits | `s1-card.spec` |
| AC-M23-05 "Unlocked" | `s1-cards.test`, `s1-unlock.spec` |
| AC-M23-06 old saves | `s1-cards.test` |
| AC-M23-07 buying a pier | `s1-build.test`, `s1-build.spec` |
| AC-M23-08 tap a support | `s1-build.test`, `s1-build.spec` |
| AC-M23-09 the discovery | `s1-build.test`, `s1-build.spec` |
| AC-M23-10 size | `size-slice1.spec` |
| AC-M23-12 the demo | `s2-finding.test`, `s2-demo.spec` |
| AC-M23-13 it touches nothing of yours | `s2-finding.test`; the whole game with Help open, `s2-help.spec` (15) |
| AC-M23-14 Help's button | `s2-help.spec` |
| AC-M23-15 what's in Help | `s2-finding.test`, `s2-help.spec` |
| AC-M23-16 the offer of a hint | `s2-finding.test`, `s2-offer.spec` |
| AC-M23-17 one thing at a time | `s2-finding.test`, `s2-help.spec` |
| AC-M23-18 size | `size-slice2.spec` |
| AC-M23-11, 19 | manual |

**To change a sentence:** one line in `tests/fixtures/m23/words.json`, and one in the game (`src/learning/intros.ts`, or the level's `description`). The fixture says "tap"; the tests work out "click".

## Earlier tests

| Patch | File (`tests/`) | For | What changes |
|---|---|---|---|
| `slice1.patch` | `acceptance/m13/building.spec.ts` | AC-M13-08 | a message also when nothing is at the pier's top |
| | `acceptance/m16/price-rule.test.ts`, `m19/level-note.test.ts`, `m19/erase-deleting.spec.ts`, `m20/pier-words.test.ts` | AC-M16-08, AC-M19-03, AC-M20-38 | the shorter side note |
| | `acceptance/m16/tags.test.ts`, `m16/tags-bed.spec.ts` | AC-M16-09 | "Buy $2,150" in Build |
| | `acceptance/m19/hint-wording.test.ts`, `fixtures/m19/hint-wording.json` | AC-M19-10 | Soft ground's description is now in M23's fixture, so it's in one place |
| | `unit/core/pier-price.test.ts` | a unit test | the shorter side note |
| `slice1-tag-words.patch` | `acceptance/m14/structure-build.test.ts`, `m16/bed.test.ts` | AC-M14-06, AC-M16-10 | the same tag, "Buy $3,400" for "Pier $3,400" |
| `slice2.patch` | `acceptance/m20/support/toolbar-labels.ts` | the list behind AC-M20-25's test | "Hint" joins the names a text may use: the offer says "Press Hint", and the button says "Hint (4 left)" |

`git apply --3way tests/m23-updates/<patch>`, with the slice's build. Changed places are marked `M23 revision`.

**All of slice 1's patches are approved.** The user agreed to the second one on its own (2026-12-24), as its two criteria weren't on the first list. Apply both with slice 1's build.

**The start helper** (`tests/support/guide-flag.ts`) is changed already, as it does no harm before M23: it marks the cards, the discovery, the demo and the offer as seen. M23's tests opt out with `keepIntros(page)`. **A new card needs its level's ID in `ALL_SEEN` there.**

## Contract for the build
The interfaces are in the headers of `tests/acceptance/m23/support/game.ts` (the game and its data) and `support/page.ts` (the page). They add these test IDs to the criteria's: `discovery-burst`, `help-item`.

## For the build
- **`BEFORE_SLICE_1`** is 422,671 (`main` at 68d2c25), and **`BEFORE_SLICE_2`** 431,652 (slice 1 in the throwaway version). Measure both again.
- **M17a's size test** still has its own growth limit. M17a has merged, so slice 1's build changes it to check only the overall limit (`docs/TESTING.md` §6).
- **A support's card must let presses through.** It sits beside the pier, over the bridge, and AC-M9-24's test presses a road piece under it.
- **Rings on level 4 must be small.** On the iPad the lower support's ring is close to the upper one's "32 kN".
- **"Tap" from the start:** each level has a new `Builder`, which forgets the last pointer. The game has to carry it over.
- **Words are plain text in the data.** AC-M20-25's test reads them, so the bold goes in when they're drawn.
- **Pier P2's ring:** earlier tests swap in old rivers, where only P1 exists. A ring for a place the level doesn't have must not break anything.
- **Opening Help on level 1** has no side panel to sit in while the guide is on (the note is hidden). Help still shows, at the same place.

## Choices the criteria leave open
Each is easy to change; the tests that depend on it are named.
1. **Title of Level 2's card:** "Your turn", without the table's full stop, like the other cards' titles (`s2-finding.test`).
2. **The lines in "What you've learned"** aren't in the approved tables. The tests check the seven names, a picture and some words for each. The throwaway version uses the ones in `docs/design/mockups/m23-help-sheet.webp`.
3. **Stone** shows there once the stone bridges are open: that collection opens with eight levels passed, not with "the level before".
4. **One tag without a riverbed** keeps its long side note. No level in the game has one.
5. **Closing by Help or a support** counts as closing the card for good; "Try it" isn't pressed for you.
6. **After the demo from Help** you're back on the level or back in Help: the test accepts both.
7. **The offer on level 4, on a laptop,** covers the top 24 to 27 px of the build area in the throwaway version. The criterion says nothing about it, so it isn't tested.
8. **A support's card in Force Analysis:** not tested. The throwaway version has none there, as the forces panel shows instead.

## Checked 2026-12-24: slice 1
The base is `claude/bridge-m17a-build`. The throwaway versions are patches in `docs/ideas/m23-trial/`.
- **On today's code:** 63 of the 64 logic tests fail, and all 20 browser tests, each because the feature is missing. The one that passes checks what must stay the same: where a tap buys a pier (AC-M16-11).
- **Against a throwaway version of slice 1 alone:** all 64 logic and 20 browser tests pass. It adds 8,981 bytes; the limit is 9,500 (*revised 2026-12-24, the user agreed; it was 8,000*). Roughly: words 1,500, the cards' other data and pictures 1,200, and the rest, 6,300, is code and styles.
- **Earlier browser tests:** a full run (1,047 with M23's and the end-to-end tests) had seven failures. Two are for `slice1.patch` (tags), one is for the same patch (the side note), one is the size test (at the old limit), and one is M17a's own growth limit. The other two were real: a support's card took presses meant for the bridge (AC-M9-24), and the start helper's own write was recorded by a sandbox test (AC-S1-21). Both are fixed and pass.
- **Earlier logic tests:** 12 failures in the whole run: 11 for the patches, and AC-M2-10, which runs the unit tests. With the patches, those files and all 832 unit and integration tests pass.

## Checked 2026-12-24: slice 2
- **On today's code:** its tests fail because the feature is missing (`src/learning/demo.ts` isn't there; the page has no demo, Help or offer).
- **Against a throwaway version of both slices** (`docs/ideas/m23-trial/`): all 20 logic and 20 browser tests pass, the size test included (10,703 bytes; the limit is 11,000, *revised 2026-12-24, the user agreed; it was 7,500*). By part: Help 3,925; the demo and Level 2's card 3,354; the hint offer 1,187; shared 2,237.
- **`size-slice1.spec` fails once slice 2 is in,** as it should: when slice 1 has merged, change it to check only the overall limit.
- **Earlier browser tests,** all of them against both slices: 1,062 of 1,067 pass. Three were size tests (two at the old limits, and M17a's own). Two were one real fault: a hint on a custom level saved something (AC-M8-02, AC-M8-19). Fixed in the throwaway version.
- **Earlier logic tests,** all of them against both slices: 2,228 of 2,229 pass. The other, AC-M2-10, runs the unit tests: one needs every milestone in a CI group, so M23 is now in group a of `.github/workflows/ci.yml`. All 832 unit and integration tests pass since.
- **Deliberate faults:** 29 in the logic and 8 on the page, both slices. All are caught, three after a test was tightened: a support's card left up when the tool changes, "tap" forgotten on the next level, and time out of sight counting towards the offer.
- **Not checked:** a real iPad, CI's font hinting, and CI's times with M23 in group a.

*CI time:* 40 browser tests, about a minute here with three workers; the 84 logic tests take about 5 seconds.

## The play-test fixes (2026-12-25, AC-M23-20 to 31)
The new tests: `fixes-game.test` (the game and the words), `fixes-cards.spec` (the screen), `size-fixes.spec`; the demo's are `s2-demo.spec`. The words are under "fixes" in `tests/fixtures/m23/words.json`. The user approved the criteria, so earlier tests are changed in place, marked "Revised 2026-12-25 (the user's play-test".

| File (`tests/`) | For | What changes |
|---|---|---|
| `acceptance/m23/s1-words`, `s1-introductions`, `s1-cards`, `s2-finding` | AC-M23-20, 21, 24, 27, 28 | new words, 140 characters, three rings; Test closes a card; the badge comes before the unlock |
| `acceptance/m23/s1-card.spec`, `s1-unlock.spec`, `s2-demo.spec` | AC-M23-20, 21, 25, 27, 28 | the same on the screen; `s2-demo.spec` is rewritten for a demo at your pace |
| `acceptance/m23/size-slice2.spec` | AC-M23-31 | only the overall limit |
| `acceptance/m17/engineer-text`, `engineers-badge`, `win-panel.spec`, `win-panel-fit.spec`, `support/panel.ts`; `unit/scoring/engineer`; `e2e/wf15-results.spec` | AC-M23-23 (AC-M17-36, 37) | the gap's words, on two lines at most; WF-15 also closes the badge's card |
| `acceptance/m19/guide-step`, `guide-fixes`, `guide-path.spec`, `guide-panel.spec` | AC-M23-22, 24 (AC-M19-17, 18, 20) | marks 1 m up; the badge's card before the guide's last |
| `acceptance/m06/result.spec`; `unit/scoring/banner`; `e2e/wf07-learn-from-failure.spec`; `acceptance/m07/frames.spec`; `acceptance/m14/chrome-panels.spec` | AC-M23-30 (AC-M6-14) | the words after a fall. They're shorter, so the replay's bar is up to 7 px less tall (AC-M14-30); its bottom edge stays |
| `acceptance/m20/support/toolbar-labels.ts` | AC-M23-21 (AC-M20-25) | "Escape" joins the names a text may use |

**Left to the build:** which pieces count as "flat" or "upright" (1 in 3), and what a wood piece lying along the road is called (the table says "slanted").

## "Help me fix it" (2026-12-25, AC-M23-40 to 51)
Criteria: `docs/acceptance/M23-help-me-fix-it.md` (approved 2026-12-25). Every new test is in `tests/acceptance/m23/`, and none is under `built` in `tests/milestones.json` yet, so nothing runs in CI. The build adds AC-M23-40 to 51 there.

| Criterion | Tests |
|---|---|
| AC-M23-40 one button leads | `fix-game.test`, `fix-strip.spec` |
| AC-M23-41 the strip | `fix-strip.spec` |
| AC-M23-42 a question, then a tip; never the answer | `fix-words.test`, `fix-tips.test`, `fix-game.test` |
| AC-M23-43 a tip is always possible here | `fix-tips.test`, `fix-words.test` |
| AC-M23-44 it points to the hints | `fix-game.test`, `fix-build.spec` |
| AC-M23-45 Where | `fix-words.test`, `fix-tips.test`, `fix-game.test`; as drawn, `fix-scene.spec` |
| AC-M23-46 Why | `fix-words.test`, `fix-game.test`; "The physics" as drawn, `fix-strip.spec` (under 41) |
| AC-M23-47 Rewatch | `fix-words.test`, `fix-scene.spec` |
| AC-M23-48 the tip comes with you | `fix-game.test`, `fix-build.spec`; nothing marked in Build, `fix-scene.spec` |
| AC-M23-49 what it never does | `fix-game.test`, `fix-build.spec` |
| AC-M23-50 keyboard and screen reader | `fix-strip.spec`; the card, `fix-build.spec` |
| AC-M23-51 size | `size-help-me-fix.spec` |
| AC-M23-52 | manual |

**To change a sentence:** one line in `tests/fixtures/m23/fix-words.json`, and one in the game's data. The level 1 guide's sentence is also in `m19/support/guide-texts.ts`.

**The contract** is in the headers of `fix-words.test.ts` (the words and tips, `src/learning/fix.ts`), `fix-game.test.ts` (the game) and `support/fix-page.ts` (test IDs and the test hook).

### Earlier tests: `help-me-fix.patch`
`git apply --3way tests/m23-updates/help-me-fix.patch`, with the build. Changed places are marked `M23 revision` or "Revised 2026-12-25 (M23, Help me fix it; the user agreed)". The patch also puts that mark, with a line on what changes, on each earlier criterion (`docs/acceptance/`) and in `docs/REQUIREMENTS.md` §5 and §9.1.

| File (`tests/`) | For | What changes, and what replaces a check that goes |
|---|---|---|
| `acceptance/m09/explain.spec` | AC-M9-13 | Rewritten. Where the button is, the panel and its staying open go: `m23/fix-strip`, `fix-build`. Kept: it closes on every way out, and changes nothing else |
| `acceptance/m09/see-it.spec` | AC-M9-14 | See it is Open Force Analysis. A gap, a tilt, a slope and a step are marked on Where, not in Build |
| `acceptance/m09/touch`, `saved`, `why.spec` | AC-M9-21, 22, 17 | The strip in place of the panel. The compare view has the whole width |
| `acceptance/m09/cards.test`, `rules.test`; `unit/learning/diagnosis-fixtures`, `diagnosis-rules` | AC-M9-10 | No fixes. The advice is `m23/fix-words` and `fix-tips` |
| `acceptance/m13/cards.test`, `cards.spec`; `support/cards-m13.ts`; `fixtures/m13/m9-cards.json` | AC-M13-19, 20, 21 | No titles or fixes. The cable fix is now "more support" (`m23/fix-words`, AC-M23-43) |
| `acceptance/m13/results`, `layout`, `analysis`, `touch.spec`; `support/m13-browser.ts` | AC-M13-14, 01, 02, 17, 24 | The main button after a loss, no one-row form, nothing in the right rail |
| `acceptance/m07/frames.spec` | AC-M7-11 | The slot's name |
| `acceptance/m14/chrome-buttons`, `chrome-fit`, `chrome-icons` (both), `chrome-panels`, `text-weight`; `support/m14e-states.ts`, `hook-m14e.ts`; `fixtures/m14e/*.json` | AC-M14-30, 31, 33, 34, 43 | The strip's three states in place of Explain's. It has no box from before M14e, so 22 boxes are compared, not over 25 |
| `acceptance/m14/nothing-else-changes.test` † | AC-M14-28 | A diagnosis is compared by its rule and variant, without the title and text |
| `acceptance/m18/stone-diagnosis`, `steel-road-cards`, `railway-truss-level`, `stone-viaduct-level`, `stone-cards-unchanged` †; `m19/road-cards`; `support/m18-cards.ts` | AC-M18-12, 56, 25, 19; AC-M19-12 | New titles, no fixes |
| `acceptance/m18/cable-loop-guard.spec` | AC-M18-45 | Opens the strip |
| `acceptance/m17/win-panel.spec`, `m20/win-panel.spec` †; `m20/support/toolbar-labels.ts` | AC-M17-36, AC-M20-32, 25 | The one-row form goes. A text may name Help me fix it |
| `acceptance/m19/guide-step`, `guide-panel`, `guide-path`; `support/guide.ts`, `guide-texts.ts`; `integration/guided-level` | AC-M19-17, 18, 20 | The `close` words, what's outlined, and what comes to Build |
| `acceptance/m23/s2-finding`, `s2-offer.spec` | AC-M23-16 | Three losses, not two |
| `acceptance/m23/size-fixes.spec` | AC-M23-31 | Only the overall limit |
| `e2e/wf02-analyse`, `wf07-learn-from-failure`; `integration/explain-flow`; `unit/testing/test-hook`; `support/explain.ts`, `hook-m09.ts`, `hook-m13.ts`, `ui-only.ts` | the workflow | Help me fix it throughout |

† Not named in the criteria's list, or only as "may not need a change". Each follows directly from AC-M23-41 or 46.

In the list, and not changed: `m18/card`, `bridge-book`, `b3-card-drawing.spec` and `m18/train.test` don't open Explain or read a title that changes, and `support/m13-baseline.ts` still works.

### For the build
- **`tools/typecheck.ts`** checks old whole-file copies in `tests/m13-updates/` and `m14-updates/`. They still name Explain, so AC-M2-10 fails. Leave out all of `../tests/*-updates/**`, or delete the copies: they were applied long ago.
- **The Test bar** shows its own Back to build whenever the result panel is hidden. It must stay away beside the strip.
- **Force Analysis closed:** its yellow mark must go too, or it stays in plain Build.
- **`BEFORE`** in `size-help-me-fix.spec.ts` is `main` at 459eccc. Measure it again if the sandbox's S2 has merged.

### Choices the criteria leave open
1. **A slack cable, when a piece also broke:** Where marks the piece that broke, as AC-M23-45 says, not the cable that See it marks today. Open Force Analysis still picks out the cable.
2. **Over budget, Where has Open Force Analysis.** Its text sends you there. It opens with nothing picked out.
3. **"Anything else"** has no title for Why in the table, so none is tested.
4. **Both wood and steel in a bridge that cost too much:** not tested. The table's "in use already" can be read two ways.
5. **After Open Force Analysis on a second fall,** whether the tip's card comes when you close it isn't tested.
6. **Close puts the view back** where it was before the strip moved it ("the result, as it was").

### Checked 2026-12-25
- **On today's code** 104 of the 105 logic tests fail (75 of them because `src/learning/fix.ts` isn't there), and all 38 browser tests. The one that passes is a fixture check: that the bridges fall, pass and cost too much as measured.
- **Against a throwaway version, with the patch applied:** all 143 pass. It isn't pushed.
- **Earlier logic tests,** the whole run, 3,214 with the new ones: two failed. One was `nothing-else-changes`, now in the patch and passing. The other is AC-M2-10, for the old copies (above); with those left out, the type check and lint pass.
- **Earlier browser tests:** every file in the patch, and all of M4, M6, M7, M8 and M23, the bridge card, the book and the 20 end-to-end tests. All pass, six of them after the patch was corrected and they were run again.
- **Size:** 449,339 bytes, 3,715 more than `main` (the limit is 4,500).
- **Deliberate faults:** 20, all caught. Two got past at first, and the tests were tightened: "more support" when every support is in use, and the view not moving up for a lower support. Among the 20: outlining the pieces that work hard, keeping a mark in Build, revealing or asking about hint 3, naming a stronger material on a level without steel, and saying how many pieces work too hard.
- **Not checked:** a real iPad; a real screen reader; the rest of the earlier browser tests; the patch with the sandbox's S2.
- **The iPad's layout tests** draw at one device pixel to a CSS pixel, which is faster. An earlier form of them passed at two.

*CI time:* 38 browser tests, about 3 to 4 minutes with two workers; the 105 logic tests take about 20 seconds.

## "Clear and honest" (2026-12-25, AC-M23-53 to 61 and 63)
Criteria: `docs/acceptance/M23-clear-and-honest.md` (approved 2026-12-25). Every new test is in `tests/acceptance/m23/`, in files starting `clear-`, and none is under `built` in `tests/milestones.json` yet, so nothing runs in CI. The build adds AC-M23-53 to 61 and 63 there. AC-M23-62 is the user's play-test.

| Criterion | Tests |
|---|---|
| AC-M23-53 one account | `clear-story.test` (every failure that can be played, and every wrong attempt), `clear-bar.spec` |
| AC-M23-54 one hint at a time | `clear-hints.test`, `clear-hints.spec` |
| AC-M23-55 how far you can reach | `clear-placing.test`, `clear-placing.spec` |
| AC-M23-56 the price | `clear-placing.test`, `clear-placing.spec` |
| AC-M23-57 Help | `clear-help.test`, `clear-help.spec` |
| AC-M23-58 one star goal | `clear-result.test`, `clear-result.spec` |
| AC-M23-59 the engineer's line, the badge's button | `clear-result.test`, `clear-result.spec` |
| AC-M23-60 size, and nothing else changes | `size-clear.spec`, `clear-same.test` |
| AC-M23-61 for everyone | `clear-everyone.spec`; by keyboard and by touch in the other browser files |
| AC-M23-63 level 3's hint | `clear-help.test` |

**To change a sentence:** one line in `tests/fixtures/m23/clear-words.json`, and one in the game. A sentence that an earlier test also checks is in that test's fixture too (`fix-words.json`, `words.json`, `m19/hint-wording.json`).

**The contract** is in the headers of `support/clear.ts` (the game) and `support/clear-page.ts` (test IDs and the test hook).

### Earlier tests: `clear-and-honest.patch`
`git apply --3way tests/m23-updates/clear-and-honest.patch`, with the build. Changed places are marked "M23 revision" or "Revised 2026-12-25 (M23, Clear and honest; the user agreed)". The criteria are marked already.

| File (`tests/`) | For | What changes |
|---|---|---|
| `fixtures/m23/fix-words.json`, `acceptance/m23/support/fix.ts`, `fix-words.test` | AC-M23-45 | Where's words with a slack cable and when nothing broke; the button's three labels |
| `acceptance/m23/fix-game.test`, `fix-build.spec` | AC-M23-44, 49 | One hint a press. `fix-build` presses twice to reach hint 2 |
| `fixtures/m23/words.json` | AC-M23-15, 24, 35 | Help's new entry and three texts; "See what's new" and "Got it". `s2-finding`, `fixes-game` and `fixes-cards` read it, and need no other change |
| `acceptance/m23/s2-help.spec` | AC-M23-35 | One more entry from level 3; "click" by mouse |
| `acceptance/m23/size-help-me-fix.spec` | AC-M23-51 | Only the overall limit, as it has merged |
| `fixtures/m19/hint-wording.json` | AC-M19-10 | Level 3's hint 2 |
| `acceptance/m17/engineer-text`, `engineers-badge.test`; `unit/scoring/engineer.test` | AC-M17-36 | "Your best is" when this pass isn't your best. `engineerText` is given this pass's cost |
| `acceptance/m17/win-panel`, `win-panel-fit.spec`, `support/panel.ts` | AC-M17-37 | No star target at three stars, or once your best has three |
| `acceptance/m20/win-panel.spec` | AC-M20-34 | One star target at most |
| `acceptance/m06/result.spec` | AC-M6-13 | No target at three stars |
| `integration/builder-input.test` | AC-M23-55 | The longer message |
| `acceptance/m13/cards.spec` † | AC-M13-21 | The star target's text can still be selected: checked after a pass, as a fall has none now |
| `acceptance/m18/train.test` † | AC-M18-23 | "Your bridge folded." before "The train was left hanging off the edge." |

† Not in the criteria's list: found by running the earlier tests. Each follows directly from AC-M23-58 or 53. No criterion's meaning changes, so neither is marked in its own file.

`m12/placing.spec` needs no change, as the criteria expected.

### For the build
- **The result panel needs two small style changes, or it's taller than today.** Measured: with the longer "Your bridge folded." sentence, a fall with 4 hints used is 12 px taller on the laptop and 18 px on the iPad; a narrower left column lets the four buttons share a row, and it's then 22 to 31 px shorter than today. And "Your best is $1,190 more…" takes three lines at today's 44% column, where AC-M23-23 allows two; at 52% it takes two.
- **Work out "it folded" after the falls are counted.** `game.fix` keeps what it said about a result, so asking for it earlier makes a second fall look like a first.
- **The bar must name the first vehicle off the road and not look again.** In `convoy-pullout` the second truck falls, then the first is left hanging, before the result shows.
- **The price is the difference between two rounded totals,** not the piece's own rounded cost: they can differ by a dollar.
- **By touch the last preview stays** after a finger lifts, and a finger that trembles gives a piece of no length. The label by the start must show in both cases.
- **Mirror (M) while pointing** must work the price out again.
- **`BEFORE`** in `size-clear.spec.ts` is `main` at 9209742, 454,938 bytes. Measure it again when the build starts.
- **`clear-results.json` and `clear-panels.json`** were recorded on `main` at 9209742, by the tests themselves with `RECORD` set (see the top of `clear-same.test.ts` and `clear-result.spec.ts`). If something else merges first and moves a cost or a panel, record them again on that `main`, before the build starts.

### Choices the criteria leave open
Each is easy to change; the test that depends on it is named.
1. **Another material after a refused press** changes the number in the message as well as the circle, so the two agree (`clear-placing.test`).
2. **With help, and no star of your own yet,** the goal is ★★, as in the table's row (`clear-result.test`).
3. **A pass with fewer stars than your best** (one star, best two) shows this run's next star. Only a best with three hides it (`clear-result.test`).
4. **A slack cable with nothing broken** may say anything but "gave way" (`clear-story.test`). Where's second line isn't tested when a cable is slack: the patch keeps today's.
5. **After you place a piece by touch, the next one starts at its end.** Whether the start's label shows there at once isn't tested.
6. **An end that's both too far and outside the build area** keeps today's words, "Outside the build area", with no circle (`clear-placing.test`).
7. **"Got it" replaces "Great"** wherever no unlock follows, also when the guide's last card or the real bridge's card comes next (`clear-result.test`).

### Checked 2026-12-25
- **On today's code** 87 of the 107 logic tests fail, and all 41 browser tests, each because the feature is missing. The 20 that pass are guards on what must stay: the 13 of `clear-same`; the tools' own banner; that a gap or a step still shows its place; that nothing names hints 3 and 4; that opening, closing and leaving spend no hint; where the hint button is; that the nudge stays away once a hint is used; and that the goal isn't in the result itself.
- **Against a throwaway version, with the patch applied:** all 148 pass. It isn't pushed.
- **Earlier tests on it:** all the unit and integration tests, all the logic tests, all the browser tests and the 20 end-to-end tests. Two failed that weren't in the patch, and now are (†); both pass since.
- **Size:** 459,155 bytes, 4,217 more than `main` (the limit is 4,500). So there's little to spare: 283 bytes.
- **The result panel,** its tallest state at each size, with the wide test font. The limit for the panel is 188 px on the laptop and 168 px on the iPad.

  | State | Laptop, both sizes | iPad | Before (laptop, iPad) |
  |---|---|---|---|
  | The longest gap, a pass that opens the collection, 4 hints | 142 px | 158 px | 159, 159 |
  | The longest gap, not your best, 4 hints | 124 px | 158 px | 160, 160 |
  | With help, a world level, 4 hints (the tallest of all) | 147 px (1366 only) | 163 px | 147, 163 |
  | A fall, 4 hints | 100 px (1366 only) | 115 px | 121, 146 |

  "Your best is" and a pass that opens the collection can't come together: a best means the level already counted.
- **Deliberate faults:** 42, all caught: 29 in the game's logic and 13 on the page. Two showed a weak test, now tightened: hint 2 not being scrolled to got past, and a pointer that splits a piece and undoes it was caught only by chance, by another test. Among them the five asked for: both hints at once, a reopened hint counted, the circle at a joint of the answer, "fell" for a hanging vehicle, and the ★★★ line kept at three stars.
- **Not checked:** a real iPad; a real screen reader; the determinism run (no physics changes); the patch with other work merged first.

*CI time:* 41 browser tests, about 3 minutes with two workers; the 107 logic tests take about 15 to 20 seconds.

## Force Analysis, the simple view first (2026-12-25, AC-M23-64 to 75)
Criteria: `docs/acceptance/M23-force-analysis.md` (approved 2026-12-25). Every new test is in `tests/acceptance/m23/`, and none is under `built` in `tests/milestones.json` yet, so nothing runs in CI. AC-M23-76 is the user's play-test.

**Two slices, A first.** Each can be built and tested by itself.

| Slice | Files | Criteria for `built` | Earlier tests |
|---|---|---|---|
| **A, the stripes** | `forces-stripes-*` | AC-M23-66 | `forces-stripes.patch` |
| **B, the strip** | `forces-*` without `stripes`, and `size-forces.spec` | AC-M23-64, 65, 67 to 75 | `forces-strip.patch` |

`forces-stripes-frame.spec` is named AC-M23-75 but needs only A. Run it with slice A by its file.

| Criterion | Tests |
|---|---|
| AC-M23-64 the strip | `forces-strip.spec`; the view that's remembered, also `forces-views.test` |
| AC-M23-65 How hard? | `forces-views.test`, `forces-moment.test`, `forces-strip.spec` |
| AC-M23-66 stripes | `forces-stripes-drawn.test`, `forces-stripes-scene.spec` |
| AC-M23-67 From your test or Estimate | `forces-moment.test`, `forces-strip.spec` |
| AC-M23-68 it stays on your piece | `forces-views.test`, `forces-moment.test` (a support), `forces-strip.spec` |
| AC-M23-69 Pulled or squeezed? | `forces-views.test`, `forces-strip.spec` |
| AC-M23-70 a bridge that can move | `forces-views.test`, `forces-moment.test`, `forces-strip.spec` |
| AC-M23-71 the words elsewhere | `forces-never.test`, `forces-strip.spec` |
| AC-M23-72 All the forces | `forces-all.spec` |
| AC-M23-73 never the answer | `forces-never.test` |
| AC-M23-74 for everyone | `forces-everyone.spec` |
| AC-M23-75 size, and nothing else changes | `size-forces.spec`, `forces-stripes-frame.spec`, `forces-moment.test` |

**To change a sentence:** one line in `tests/fixtures/m23/forces-words.json`, and one in the game. Where's words and level 3's hint are also in `fix-words.json` and `m19/hint-wording.json`.

**The contract** is in the headers of `support/forces.ts` (the game, and slice A) and `support/forces-page.ts` (test IDs and the page).

**What engineers have today** is `tests/fixtures/m23/forces-today.json`: every word and number of 35 states, read from today's page (`main` at 9209742). How to record it again is at the top of `forces-all.spec.ts`.

### Earlier tests: `forces-stripes.patch`, `forces-strip.patch`
`git apply --3way tests/m23-updates/<patch>`, each with its slice, after `clear-and-honest.patch`. Checked in that order. The stripes' patch also applies to `main` on its own. Changed places are marked "M23 revision".

**One helper does most of it.** `support/guide-flag.ts` chooses All the forces for every page that the shared openers open, so tests that open Force Analysis see what they always saw. The new views' tests opt out with `keepForces(page)`. `support/game.ts` calls it for the tests that skip the menu.

| Patch | File (`tests/`) | For | What changes |
|---|---|---|---|
| stripes | `acceptance/m14/structure-run.test` | AC-M14-04 | A piece over 90% has no material marks |
| strip | `support/guide-flag.ts`, `support/game.ts` | AC-M23-64 | The helper above |
| | `integration/analysis-view`, `explain-flow`; `unit/testing/test-hook`; `acceptance/m23/fix-game.test`, `m14/structure-run.test` | AC-M23-64, 45 | One line: All the forces open. The checks stay |
| | `acceptance/m04/analysis-view.spec`, `m18/cable-loop-guard.spec`, `m19/analysis-touch.spec`; `e2e/wf02-analyse`; `support/m14e-states.ts` | AC-M4-16, AC-M13-25 | The new message, in the strip |
| | `acceptance/m13/unstable-warning.spec` | AC-M13-25 | The same, wholly inside the strip, not a 72 px bar. What's hidden and what comes back stay |
| | `acceptance/m13/layout.spec`, `m14/chrome-fit.spec`; `support/m13-browser.ts`, `ui-only.ts` | AC-M13-01, AC-M14-34 † | The bar across the top only in the compare view, checked there; the strip along the bottom |
| | `acceptance/m14/chrome-panels.spec` | AC-M14-30 † | The strip is a panel; the free body diagram isn't one of its own. With no bar, the left panel starts higher |
| | `acceptance/m09/touch.spec`, `m12/layout.spec` | AC-M9-21 †, AC-M12-18 † | The free body diagram's last line is reached by scrolling the strip |
| | `acceptance/m19/support/guide-texts.ts`; `fixtures/m19/hint-wording.json`, `fixtures/m23/fix-words.json` | AC-M23-71 | The three texts |

**`forces-stretched.patch`** comes after both, in the same commit as the new words (2026-12-25, after the play-test; the user agreed): "stretched", was "pulled", in `m04/analysis-view.spec`, `m18/stone-look.spec` and `m19/analysis-words.spec` (AC-M23-69, 72; AC-M19-14; AC-M18-11). The new tests and their fixtures already say it.

† Not in the criteria's list. Each follows directly from AC-M23-64 or 72: no bar across the top, and the free body diagram in the strip.

### For the build
- **Size:** the user raised the limit to 10,500 bytes on 2026-12-25. A rough version, `src/` only, is `docs/design/force-analysis/rough.patch`. It was refreshed the same day to apply on top of Clear and honest.
- **How hard each piece worked is already recorded,** and the tests want that number. Only pulled or squeezed is missing; it may be recorded or worked out for that frame, but Cable stays has nothing to work it out from.
- **On the iPad a tap often misses the piece.** Today a finger within 28 px of a joint picks the joint, and a 2 m piece is under 56 px long when Cable stays, Marsh, Heavy river and Railway truss open. So no 2 m piece there could be picked at all. AC-M23-65 says a tap does: in the first two views, a press that doesn't drag should go to the piece. A drag still moves the joint.
- **Under All the forces the load case must stay while the bridge can move.** With cables, a bridge can stand in one load case and not in another (`m18/cable-loop-guard`).
- **Don't give the strip the class `fix-panel`,** or change `app.ts`: it finds Help me fix it's strip by that class, and would move the view to the wrong place.
- **A replay frame's new field must be optional,** or `m14/support/effects-run.ts` no longer type-checks.
- **`BEFORE`** in `size-forces.spec.ts` is Clear and honest's build, 459,289 bytes. Measure `main` again when the build starts. When it has merged, keep only the overall limit.
- **No level's cable gets near its limit** (77% at most, with any vehicle), so the dashes will hardly be seen in play. The tests use a small level of their own.

### Choices the criteria leave open
1. **A cable that's loose in the test** is grey and dashed (AC-M23-65), though on Where it's green (AC-M23-67 says "the colour it had there"). The tests take grey.
2. **A soft support's label from your test:** its kN is worked out, not recorded. Not tested there.
3. **After Undo of an erased piece,** or when a picked piece is split, the tests accept the same piece (or a half of it) or none, never another.
4. **Pointing at a piece:** whether it gets the outline too isn't tested, only that a picked one does.
5. **100.4% reads "This piece: 100% of its limit … more than it can take".** The number is rounded, as today.
6. **From your test, on a bridge the estimate finds can move:** under All the forces, whether the first two buttons stay on isn't tested. They should, or you can't go back to the test's picture.
7. **Level 1's guide draws its numbers over some rings,** so there can be fewer rings than the message says. Not tested.

### Checked 2026-12-25
- **On today's code** 67 of the 69 logic tests fail, and 50 of the 51 browser tests, each because the feature is missing. Three pass: the check of the "never the answer" rules themselves, the check of what was recorded in `forces-today.json`, and that the test's own frames are bit for bit the simulation's.
- **Against the throwaway version** (`docs/design/force-analysis/rough.patch`) all 69 logic tests and 50 of the 51 browser tests pass. The other is size.
- **Size: 465,239 bytes, 10,301 more than `main`,** so 5,301 over the limit. The stripes alone are 660. Before a tidy-up that saved about 560, the largest parts were the strip's page code 2,400, its styles 2,100, the views' logic 2,000, the words 1,600, the game's side of From your test 900, and the view moving up 500. Nothing big is left to tidy; the features cost this. **With Clear and honest's rough version (459,155) the game would be about 469,460 of 470,000.**
- **Earlier tests,** with the strip's patch applied: all 837 unit and integration tests, every logic test, and every browser and end-to-end test pass, in pieces, not in one run: files that failed were run again after a fix. The exceptions are the size tests (this one, and Help me fix it's own growth limit, which Clear and honest's patch removes), and AC-M2-10, which failed in the long run on a type since fixed and on three `probe.test` tests under load. The type check and those unit tests pass by themselves; AC-M2-10 itself wasn't run again.
- **Deliberate faults:** 56, one at a time, all caught, the nine in the brief among them (with the worst case and the frame after the break, as corrected).
- **The patches** apply after `clear-and-honest.patch` with `--3way`, in the order given. Both features' code together was tried by the coordinator later the same day: 420 M23 logic tests and the 90 browser tests of the two slices passed, 469,477 bytes before the amber label.
- **Not checked:** a real iPad, a real screen reader, colour-blind players, CI's times, and slice A's build by itself against every earlier test.

*CI time:* 51 browser tests, about a minute and a half here with two workers; the 69 logic tests take about 10 seconds.

## The new toolbar, H+ Light (2026-12-25, AC-M23-77 to 91)
Criteria: `docs/acceptance/M23-toolbar.md` (approved 2026-12-25). Every new test is in `tests/acceptance/m23/`, and none is under `built` in `tests/milestones.json` yet, so nothing runs in CI. AC-M23-92 is the user's play-test.

| Criterion | Tests |
|---|---|
| AC-M23-77 where things are | `toolbar-places.spec`; what's greyed out, and the outlines of the guide, the demos and the cards: the earlier tests, with the patch |
| AC-M23-78 the light look | `toolbar-look.spec` |
| AC-M23-79 it fits, and nothing moves | `toolbar-fit.spec` |
| AC-M23-80 what each material costs | `toolbar-prices.test`, `toolbar-prices.spec` |
| AC-M23-81 what a change would cost | `toolbar-prices.test`, `toolbar-prices.spec` |
| AC-M23-82 Mirror | `toolbar-mirror.test`, `toolbar-mirror.spec` |
| AC-M23-83 short messages | `toolbar-line.test`, `toolbar-line.spec` |
| AC-M23-84 the tip at the bottom | `toolbar-card.spec` |
| AC-M23-85 Select a piece | `toolbar-card.test`, `toolbar-card.spec` |
| AC-M23-86 one thing at the bottom | `toolbar-card.test`, `toolbar-card.spec` |
| AC-M23-87 the budget | `toolbar-never.test`, `toolbar-hints.spec` |
| AC-M23-88 more hints | `toolbar-hints.spec` |
| AC-M23-89 for everyone | `toolbar-everyone.spec` |
| AC-M23-90 never the answer | `toolbar-never.test`; every level's results, costs and stars: `clear-same.test`, which stays |
| AC-M23-91 size | `size-toolbar.spec` |

**To change a sentence:** one line in `tests/fixtures/m23/toolbar-words.json`, and one in the game. **The contract** is in the headers of `support/toolbar-words.ts` (the game) and `support/toolbar-page.ts` (test IDs and the page).

### Earlier tests: `toolbar.patch`
`git apply --3way tests/m23-updates/toolbar.patch` with the build, after Force Analysis is in. Checked: it applies to `codex/force-analysis-build` at 0a675e0. Changed places are marked "M23 revision". `support/hint-label.ts` is new: the Hint button's words.

| For | Files (`tests/`) | What changes |
|---|---|---|
| AC-M23-77, 79: new places | `m13/layout`, `m14/chrome-fit`, `m19/toolbar-fit` †, `m20/toolbar-fit`, `toolbar-places`, `m22/sandbox-look` †, `m23/s2-help`, `s01/ui-layout` | The order; the budget in row 1; the sandbox's picker before Speed. `m19/toolbar-fit` no longer compares with where things were on `main` |
| AC-M23-78: the light look | `m14/chrome-buttons` †, `chrome-fit`, `chrome-icons` (both) †, `m20/toolbar-look`, `test-bar-controls` †, `support/toolbar`, `support/toolbar-labels` | No outline, lip or tint in the toolbar; eight more icons; words under the icon on the iPad; the tick may cross its button's corner; "Normal" |
| AC-M23-80: prices | `m20/toolbar-places`, `m22/sandbox-look` | A price follows the material's name |
| AC-M23-82: Mirror's turn | `m23/s2-finding`, `s1-build` | Two pieces in each mirror each other, so Mirror counts as used |
| AC-M23-84, 85: the card | `m23/fix-build` | At the bottom, and it may have Select a piece |
| AC-M23-87: "Over by" | `unit/ui/hud`, `m03/materials-hud` †, `m13/layout`, `m20/hud-model`, `budget`, `support/toolbar`, `m23/clear-placing` (both) | The words; no "8 px under Test" |
| AC-M23-88: "4 left" | `m08/confirm`, `hints` †, `m14/hints-show`, `chrome-fit` †, `m19/hint-rail` †, `m20/toolbar-fit`, `m23/clear-hints`, `fix-build` | "Hint" and "4 left", not "Hint (4 left)" |
| AC-M23-81: purple for what you pick | `m23/forces-strip`, `integration/design-renderer`, `m14/structure-build` (AC-M14-05, 06), `m09/pier-select` | A piece, a joint, a bought pier |
| AC-M23-42, 46: it cost too much | `fixtures/m23/fix-words.json`, `m23/support/fix`, `fix-choices`, `fix-tips` | The new tips, and Why with nothing cheaper |

† The criterion the test is named after isn't in the criteria's table, but the reason is.

### For the build
- **Earlier tests that stay and that the rough version breaks:** a hint label must never widen its button ("No more hints" is wider than "Hint 4 left"); the guide's outlines need 5 px under row 2; icons in the toolbar are 14 px; a 40-character sandbox name has two lines on the iPad; under 1000 px wide the rows wrap; Help, Hint and the vehicle picker together, on the tests' own custom level, fit at 1024.
- **A price is the difference between two rounded totals,** not the piece's own rounded cost. The rough version is a dollar out on some pieces.
- **Too long:** the tests accept a button that's off, or one that says why. AC-M3-12's test presses it and expects "Max length…", so keep it pressable.
- **After a third fall** the offer of a hint comes when the card goes, and moves the view to make room, as today.
- **The title when a test starts** (AC-M20-28) can stay still, shown on the throwaway with the toolbar's fit and title tests passing too. It has to be where the Test bar puts it: its left 90 px in on the laptop and 84 px on the iPad (Levels then starts at 10 px, not 9), and its top 4.5 px (laptop) or 8.5 px (iPad) below the first row's buttons' top, aligned to the top and not the middle.
- **What's left, said once:** turning the budget's `aria-live` off for that change, and back on after half a second, was enough. At rest it must stay `polite` (AC-M20-21).
- **A complete version to start from:** `docs/design/toolbar/complete-h-plus.patch`, `src/` only, on Force Analysis with `main` at 0e7ff73. It's written quickly and isn't tidied. There the game goes from 469,813 to 483,742 bytes: 13,929 more, against a limit of 13,000.
  - **The whole suite on it, with `toolbar.patch`, 2026-12-26:** all pass but the 28 size tests, and the sandbox's S3 tests, whose feature isn't built (86 logic, 5 browser).
  - **Where the bytes are,** roughly, before the bundler shortens names: the styles 5,800; `src/ui/tool-state.ts` 4,000; `toolbar.ts` 1,400; the icons 600; the view moving up for the card, in `app.ts`, 600.
  - **Where to save:** the styles say many things twice, as later rules correct earlier ones, and repeat long `data-testid` selectors; `keepClearOfTip` in `app.ts` is nearly `keepClearOfForces`; the toolbar still builds what `ToolState` already knows.
  - **Known to be rough:** `game.ts` imports `ui/tool-state.ts`, which imports the toolbar, so the game depends on the page: move it out of `ui/`. The same change made twice running isn't read out the second time, as the sentence hasn't changed. Mirror's introduction remembers your last piece even if the bridge is replaced in between. The budget is quietened by a timer. Colours and widths are written straight into the styles.
  - **Two cases with no test,** done as recommended: a material pressed with a bought pier picked goes to Build; past the budget it says "Changed to steel. Over by $120." Both were tried once in a scratch test.
- **`BEFORE`** in `size-toolbar.spec.ts` is `main` at 0e7ff73 with Force Analysis, 469,813 bytes. *Now 471,566 (the user agreed, 2026-12-26): it follows `main` when another PR merges first.*

### Choices the criteria leave open
1. **"And then its mirror image"** means the next piece you build, roads aside. A piece in between isn't tested.
2. **On the iPad** only Undo, Redo, Build, Select and Erase must have the icon above the label; the others may have it beside.
3. **"It's been shown"** is the word `mirror` in `bridge-game.seen`, also once Mirror has been used.
4. **Not tested:** a material pressed with a bought pier picked; the short messages in Force Analysis; what's said after a change that goes over the budget.

### Checked 2026-12-25 and 26
- **On the base** (3deb568 with Force Analysis's rough version) all 115 new tests fail, 34 logic and 81 browser, each because the feature is missing.
- **On the rough version** (`rough-h-plus.patch`, with only a test ID added) 47 of the 81 browser tests pass. The 34 logic tests fail there, because it keeps all this in the page and hasn't the contract.
- **On an extended throwaway** (the contract and the gaps filled in; not pushed) all 34 logic tests pass and 80 browser tests. The other is size.
- **Earlier tests:** the whole suite ran on the throwaway with the patch: 3,443 unit, integration and logic tests, and 1,329 browser and end-to-end tests. All pass but the 27 size tests (it's 483,497 bytes, against 470,000 there), and five that passed after a fix each: `m23/s1-build`, now in the patch, and `m20/hint-height`, four tests: the hint count's own margin made the panel 5 px too tall, so it needs none. The run after both fixes, with 0e7ff73 in it, is under "For the build".
- **Not checked:** a real iPad, a real screen reader, CI's times. The 13-level tests of the card (`toolbar-card.spec`) are the slowest.

## "Stretched" in the rest of the game (2026-12-26, AC-M23-93)
- **The new test:** `tests/acceptance/m23/stretched.test.ts`, 20 tests: each of the 19 lines where the game reads it, and no text that says a piece is pulled. All 20 fail on today's words.
- **The earlier tests:** `git apply --3way tests/m23-updates/stretched-rest.patch`, after `toolbar.patch`: 13 files, only those words. `m18/world-wording-b2.test` (AC-M18-55) puts the old word back before it compares the stone levels, so it still guards everything else.
- **The game's side:** `docs/design/toolbar/stretched-words.patch`, 10 files in `src/`. It adds 64 bytes.
- **Checked 2026-12-26** with both patches on Force Analysis (30318f7): every logic, unit and integration test that failed needs the toolbar or the sandbox's disasters, which aren't built. Browser tests weren't run.
- `size-forces.spec` now checks only the overall limit (on this branch), so it's no longer in `toolbar.patch`.
