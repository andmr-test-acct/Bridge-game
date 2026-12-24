# M17a updates: the new tests, and changes to earlier ones

Criteria: `docs/acceptance/M17a-engineers-badge.md` (AC-M17-34 to 39 and 08; approved 2026-12-24). The new tests are in `tests/acceptance/m17/`. M17 is `planned` in `tests/milestones.json`, so they don't run in CI until the build makes it `in-progress` with these six IDs under `built`: AC-M17-34 to 39. The IDs kept for M17b (01, 02, 09 to 15) aren't listed.

| Criterion | Tests |
|---|---|
| AC-M17-34 every level has a cost | `engineer-costs.test`; a level with no figure: `win-panel.spec`, `level-cards.spec` |
| AC-M17-35 who has the badge | `engineer-text.test`, `engineers-badge.test` |
| AC-M17-36 the line in the win panel | `engineer-text.test`, `engineers-badge.test`, `win-panel.spec` |
| AC-M17-37 it fits, and clears the piers | `win-panel-fit.spec` |
| AC-M17-38 the badge on the cards | `level-cards.spec` |
| AC-M17-39 size | `size-m17a.spec` |
| AC-M17-08 | manual |

**To add a level:** one line in `tests/fixtures/m17/engineer-costs.json`. Its kept bridge is the design stored with its calibration, unless there's a `tests/fixtures/m17/bridges/<level-id>.json` (First crossing and Marsh have one).

## Earlier tests

| Patch | File (`tests/acceptance/`) | For | What changes |
|---|---|---|---|
| `m17a.patch` | `m20/win-panel.spec.ts` | AC-M20-34 | one star target, not two, when the engineer's line shows |
| | `m06/result.spec.ts` | AC-M6-13 | after First crossing's own bridge (three stars), the engineer's line is there and the ★★ figure isn't |
| `m17a-level-files.patch` | `m19/hint-wording.test.ts` | AC-M19-10 | the hash of each level file leaves out `engineerCost` |
| | `m18/world-wording-b2.test.ts` | AC-M18-55 | the same, for the two stone levels |

`git apply --3way tests/m17-updates/<patch>`, with the build. Changed places are marked `M17a revision`. Both patches are agreed (the user, 2026-12-24). The second was found while writing the tests: both its tests are guards that hash a whole level file, so any new field fails them.

## Contract for the build
The interfaces are in the criteria's "Conventions" and each test file's header. The tests add these:
- `hasBadge(engineerCost, bestCost)` and `engineerText(engineerCost, stars, assisted, before, after)`, with `before` and `after` as in `bestText`.
- `Game.engineerLine`, beside `Game.bestLine`. It isn't in `ResultInfo` (AC-M8-21).
- `result-badge`, the test ID of the badge's picture in the win panel.
- `validate-levels` reports a bad or missing figure as a failed check whose message has the word `engineerCost` in it. `--dir` levels may have none.

## For the build
- **`MAIN_BEFORE_M17A`** in `size-m17a.spec.ts` is 418,639 (`main` at 263f280). Measure `main` again before you start.
- **The level check adds no line when a figure is right.** An extra line changes the reports that AC-M14-28 compares with the M13 build.
- **`tests/unit/ui/level-select.test.ts`** saves a best cost of $1 on each level, so its cards get badges. Raise that cost, or expect the badge. Its fake page has no `insertAdjacentHTML` on a card.
- **Draw the badge once,** not on every frame: the panel updates each frame, and a test that measures the picture can catch it missing.
- **Both marks on one card:** a damaged save can keep a best cost and lose its stars. Then the card has the badge and the arrow, and they mustn't overlap.

## What the tests found
- **"To the right of 'Passed!'" (AC-M17-36) doesn't hold for short names.** With "Level 2 · Wider gap", "Passed!" fits on the title's first line, and the badge is below it, to the right of the cost. The test asks for "to the right" only when the two are side by side. *The user agreed, 2026-12-24; there's a dated note on the criterion.*
- **River crossing on the iPad, with hints used:** the panel covers 4.1 px of the pier's foot. `main` does exactly the same today (143 px high in both), so M17a doesn't cause it. The pier test uses no hints on that level. *The user agreed to leave it; it's in the backlog (`docs/REQUIREMENTS.md`).*

## Checked 2026-12-24, on 293de07 (its `src/` is `main` at 263f280)
- **On today's code:** 67 of the 69 logic tests fail (27 of them because `src/scoring/engineer` isn't there) and so do all 37 browser tests, each for a missing feature. The two that pass check what must stay the same: a custom level needs no figure, and calibrating again leaves a figure alone.
- **Against a throwaway version** (not pushed; from `docs/ideas/m17a-designs/mockup.patch`): all 69 logic and 37 browser tests pass.
- **Earlier browser tests, with `m17a.patch`:** M5 to M9, M11 to M16, M18 to M22, S1 and the end-to-end tests: 905 of 937 pass. The 32 others are AC-S1-24, 25 and 27 to 30, which this checkout hasn't built. The throwaway version then changed slightly (how the badge is put on the page); after that, only M17's and the level selection's 84 browser tests ran again, and they pass.
- **Earlier logic tests:** 11 of 2,145 failed. Seven are AC-S1-25 and 26, not built either. The others were the two guards above, AC-M14-28 (the extra line) and the unit test above, through AC-M2-10. With `m17a-level-files.patch` and no extra line, all but the unit test pass.
- **Deliberate faults,** all caught: the gap from this pass; a line with help; the best read after saving; no whole dollars; a line with any stars; an old figure; the level check off; no room kept on the card; the badge under the arrow; both star targets; a line on a custom level; a 40 px badge in the panel, over the title.
- **Size:** 421,940 bytes, 3,301 more than `main`. So about 200 of the 3,500 are spare.
- **Not checked:** a real iPad, CI's own font hinting, and `main` after 263f280.

*CI time:* 37 browser tests, about 2 minutes here with three workers; the logic tests take about 25 s.
