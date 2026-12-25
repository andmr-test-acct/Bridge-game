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
