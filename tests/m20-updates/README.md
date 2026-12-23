# M20 updates: changes to earlier tests

M20c's new tests are in `tests/acceptance/m20/`, with the shared contract in `tests/support/hook-m20.ts`. They don't run in CI until the build puts M20 in `tests/milestones.json`. The patches here change **earlier** milestones' tests. Each goes in with its slice's build, from the repository root, and `m20c2.patch` needs `m20c1.patch` first. Changed places are marked `M20c1 revision` or `M20c2 revision`. All of it was agreed in `docs/acceptance/M20-visual-redesign.md` ("Earlier criteria these change").

## M20c1, the opening: `m20c1.patch`

`git apply --3way tests/m20-updates/m20c1.patch`

| File (`tests/acceptance/`) | For | What changes |
|---|---|---|
| `m14/chrome-buttons.spec.ts` | AC-M14-31, AC-M20-02 | the walk has saved progress, so the opening's main button is `menu-continue`, not `menu-play` |
| `m14/chrome-dialogs.spec.ts` | AC-M14-32 | only the level select keeps the pale wash |
| `m14/chrome-panels.spec.ts` | AC-M14-30, AC-M20-02 | the storage notice keeps its look, width and height, but may sit elsewhere up and down, clear of the new title |
| `m14/single-size.spec.ts` | AC-M14-27 | the overall limit is 430,000 bytes (was 410,000) |
| `m18/size`, `size-m18a2`, `size-m18b2`; `m19/size-m19a`, `size-m19b1`, `size-m19b2`, `size-replay-fix`, `size-guide-fixes` (`.spec.ts`) | AC-M20-06 | the target is 386,500 bytes (was 371,000), the limit 430,000 |

## M20c2, the level selection: `m20c2.patch`

`git apply --3way tests/m20-updates/m20c2.patch`

| File (`tests/acceptance/` unless it says) | For | What changes |
|---|---|---|
| `tests/support/level-by-id.ts` | AC-M20-09 | `startLevelById` reads the play order and what's open from the hook, not from the tiles: a closed collection has none |
| `m11/level-select.spec.ts` | AC-M11-17 | only open levels show a name |
| `m14/stars-draw.spec.ts` | AC-M14-36 | a locked card has the padlock, no stars, and a name ending ", locked." |
| `m14/chrome-icons.spec.ts` | AC-M14-33 | the padlock is looked for anywhere on a locked card |
| `m14/chrome-dialogs.spec.ts` | AC-M14-32 | neither screen takes the ink dim (the pale wash has gone) |
| `m14/chrome-panels.spec.ts`, `text-weight.spec.ts` | AC-M14-30, 43 | the menu and level select are no longer white panels with ink titles |
| `m18/level-select.spec.ts` | AC-M18-04 | a closed collection is one row with no tiles |
| `m18/bridge-book.spec.ts`, `b3-book.spec.ts` | AC-M18-18, 50; AC-M20-11 | the Bridge book doesn't name a level that's still locked *(added after the first check, the user agreed)* |
| `m18/size-m18a2.spec.ts` | AC-M18-08 | looks for the Stone arch with eight levels passed; size below |
| the size tests above, and `m20/size-m20c1.spec.ts` | AC-M20-15 | the target is 392,000 bytes (was 386,500) |

## Contract for the builds
- The interfaces are in "Conventions (M20c)" in the criteria, `tests/support/hook-m20.ts` and each test file's header.
- **`FOR THE BUILD`:** `MAIN_BEFORE_M20C1` (`size-m20c1.spec.ts`) and `MAIN_BEFORE_M20C2` (`size-m20c2.spec.ts`). Measure `main` before you start each slice.
- `levelOpen` and `packProgress` need the packs as an optional last argument: `start-state.test.ts` passes longer world packs.
- `opening-picture.spec.ts` uses the real clock, because it times the drawing.

## Checked 2026-12-23
- **On today's `main` (`92e4af1`):** both logic files fail (no `src/ui/start-state`), and the browser tests fail for missing scenery, buttons, message and hook methods.
- **M20c1 against a throwaway version** (not pushed; new opening, today's level select): all 21 logic and 18 browser tests pass. Earlier browser tests: 636 of 649 pass. The 13 others are in the files `m20c1.patch` changes, and pass with it. Single file 386,184 bytes; `main` 370,498.
- **M20c2 against a throwaway version of both slices:** all 27 logic and 71 browser tests pass, twice over. Earlier browser tests: 621 of 649 pass. 27 of the 28 others pass with `m20c2.patch`; the last is the flaky test below. 737 unit and integration tests pass. Single file 391,404 bytes. *Later the same day,* with the Bridge book change: its new test, M18's book and card tests and the size test pass (25 browser tests), and 46 unit tests of the interface; the rest wasn't run again. Single file 391,462 bytes.
- **Not checked:** a real iPad (AC-M20-07 and 16).
- **A flaky test that `main` already has:** AC-M8-04, "once the visit is assisted, showing either guide again doesn't ask" (`m08/confirm.spec.ts:99`), failed 3 times in 60 on unmodified `main`. After the confirmation, the click on the full guide sometimes has no effect. It isn't caused by M20c; it needs its own look.

*CI time:* M20c1, 18 browser tests, about 30 seconds; M20c2, 54, about 1 minute.

# M20a, the toolbar, the budget and the grid

Criteria: `docs/acceptance/M20a-toolbar.md` (AC-M20-17 to 27; approved 2026-12-23). The new tests are in `tests/acceptance/m20/`, beside M20c's: `hud-model`, `grid-intro` and `toolbar-names` (`.test.ts`); `toolbar-places`, `toolbar-look`, `toolbar-fit`, `toolbar-title`, `budget`, `grid-menu`, `grid-note`, `toolbar-guide` and `size-m20a` (`.spec.ts`); helpers in `support/toolbar.ts` and `support/toolbar-labels.ts`. They run once the build adds their criteria to `built` in `tests/milestones.json`.

| Criterion | Tests |
|---|---|
| AC-M20-17 places | `toolbar-places.spec` |
| AC-M20-18 look | `toolbar-look.spec` |
| AC-M20-19 fits, nothing moves | `toolbar-fit.spec` |
| AC-M20-20 title | `toolbar-title.spec` |
| AC-M20-21 budget | `hud-model.test`, `budget.spec` |
| AC-M20-22, 23 grid menu | `grid-intro.test`, `grid-menu.spec` |
| AC-M20-24 the message | `grid-intro.test`, `grid-note.spec` |
| AC-M20-25 the guide and the words | `toolbar-names.test`, `toolbar-guide.spec`, `toolbar-places.spec` |
| AC-M20-26 size | `size-m20a.spec` |
| AC-M20-27 | manual |

## Earlier tests: `m20a.patch`

`git apply --3way tests/m20-updates/m20a.patch`, after M20c's two patches. Changed places are marked `M20a revision`.

| File (`tests/acceptance/` unless it says) | For | What changes |
|---|---|---|
| `m03/editing`, `m03/placing`, `m08/guide`, `m14/scenery`, `m18/stone-arch-touch`, `m19/opening-grid`, `m19/support/slice2-toolbar.ts`; `tests/e2e/wf01-editing`, `tests/support/ui-only.ts` | AC-M3-16, AC-M12-19, AC-M14-24, AC-M19-04 | the grid is set with `setGrid` (`tests/support/grid.ts`, new; it works before and after M20a) |
| `m12/layout` | AC-M12-13, 19 | each button is checked against the cost display; the grid menu is G's control |
| `m13/layout` | AC-M13-03 | the boxes compared are the controls'; the HUD's widest lines; separators are found by place |
| `m14/chrome-buttons`, `chrome-fit`, `chrome-icons` (`.spec` and `.test`), `hints-show` | AC-M14-31, 33, 34, 35 | corners, the three buttons without an outline, chips up to 20 px, row places, room in the middle, icons, the Hint button's width |
| `m18/result-panel`, `stone-arch-touch`, `stone-viaduct-touch` | AC-M18-05, 14, 20 | a world level's title in the toolbar |
| `m19/lay-road-button`, `toolbar-fit`, `support/slice2-toolbar.ts` | AC-M19-06, 08 | Lay road is after the materials; the recorded places are taken again |
| the size tests in `m18`, `m19` and `m20` | AC-M20-26 | 398,000 bytes (was 392,000); the growth allowed since M20c1 and M20c2 is 6,000 more |
| `tests/unit/ui/hud.test.ts`, `layout.test.ts` | AC-M20-19, 21 | more fields in `hudModel`; the bar may be 104 px high at any width |

## For the build
- **`MAIN_BEFORE_M20A`** in `size-m20a.spec.ts`: measure `main` before you start.
- **`tests/fixtures/m19/toolbar-boxes.json`** isn't in the patch. Take it again on the finished toolbar with the command in `slice2-toolbar.ts`, and look at the change before committing it.
- **Space** presses no focused button in the game: it pans (`src/ui/input.ts`). So only Enter works the grid menu (AC-M20-23, revised 2026-12-23; the user agreed).

## Checked 2026-12-23, on `main` with M20c1 in it (`d6f0aa3`)
- **On `main` as it is:** 14 of the 15 logic tests and 61 of the 68 browser tests fail, each for a missing feature. The other eight check what must stay the same (Fit view, what's greyed out, the buttons' words, a resize, the guide's laptop outlines, the texts), so they pass before and after.
- **Against a throwaway version of M20a** (not pushed): all 15 logic and 68 browser tests pass, the browser ones twice over.
- **Earlier browser tests with `m20a.patch`,** against the same version: 658 of 668 pass. Nine of the others are size tests, still at M20c1's 386,500 there; `m20c2.patch` and then `m20a.patch` raise them to 398,000. The tenth, AC-M5-22 (`m05/run-end.spec.ts`), is timed by the real clock and failed once on a busy machine; alone it passed 3 times out of 3.
- **748 unit and integration tests** pass. Of the earlier logic acceptance tests, only the six files nearest the toolbar were run; they pass.
- **The patch** applies to `main` after `m20c2.patch`, without a clash.
- **Deliberate faults** in the throwaway version were caught: a click on the scene that also builds, Escape reaching the game, the words touching the bar, and a cut-off outline.
- **Size:** 389,781 bytes, 5,597 more than `main` (384,184). So about 400 of the 6,000 bytes are spare.
- **Not checked:** a real iPad.
- **Again with M20c2 in** (194237e, 390,166 bytes): the patch needed new context in `size-m20c2.spec.ts` (the real measured size); its changes are the same. Types, lint and trace pass, and 14 of the 15 logic tests fail for missing features, as before. The trial version, rebuilt on top of M20c2 (721fada), passes all 68 new browser tests and the 44 M20 and icon logic tests, and measures 395,755 bytes (+5,589; 411 under the limit).

*CI time:* M20a, 68 browser tests, about 1 minute; the logic tests take under 1 s.

# M20b, the Test bar, the win panel and the hint panel

Criteria: `docs/acceptance/M20b-test-and-results.md` (AC-M20-28 to 38; approved 2026-12-23). The new tests are in `tests/acceptance/m20/`, beside the others: `best-cost`, `run-speed` and `pier-words` (`.test.ts`); `test-bar`, `test-bar-controls`, `win-panel`, `hint-height` and `size-m20b` (`.spec.ts`); helpers in `support/test-run.ts`. They run once the build adds their criteria to `built` in `tests/milestones.json`.

| Criterion | Tests |
|---|---|
| AC-M20-28 what's in the Test bar | `test-bar.spec` |
| AC-M20-29 it fits, and the bridge stays still | `test-bar.spec` |
| AC-M20-30 Pause, Play and Slow-mo | `run-speed.test`, `test-bar-controls.spec` |
| AC-M20-31 changing from one bar to the other | `test-bar-controls.spec` |
| AC-M20-32 your best cost | `best-cost.test`, `win-panel.spec` |
| AC-M20-33 the next level's name | `best-cost.test`, `win-panel.spec` |
| AC-M20-34 the win panel fits, and clears the piers | `win-panel.spec` |
| AC-M20-35 the hint panel's height | `hint-height.spec` |
| AC-M20-36 size | `size-m20b.spec` |
| AC-M20-37 | manual |
| AC-M20-38 what piers cost, once | `pier-words.test` |

## Earlier tests: `m20b.patch`

`git apply --3way tests/m20-updates/m20b.patch`, on `main` with M20a. Changed places are marked `M20b revision`. All of it was agreed in the criteria ("Earlier criteria these change").

| File (`tests/acceptance/` unless it says) | For | What changes |
|---|---|---|
| `m05/run-end`, `m05/test-mode`, `m06/result`, `m07/opening`, `m07/frames`, `m12/layout`; `tests/e2e/wf03-test` | AC-M5-16, 22, 24, AC-M12-19 | the speed is set with `runAt` (`tests/support/test-speed.ts`, new; it works before and after M20b); once the run stops, the Test bar's buttons have gone |
| `m13/layout` | AC-M13-03, 05 | the toolbar isn't shown in a test or the replay, and comes back in the same places; the hint panel ends inside the rail |
| `m14/chrome-buttons`, `chrome-icons` (`.spec` and `.test`), `chrome-panels`, `chrome-fit` | AC-M14-30, 31, 33, 34 | the Test bar's buttons look like the toolbar's, and it isn't a floating panel; Back to build has no icon there; the bar is one row high in a test; on the iPad the explanation is taller beside a result, so its Close button is scrolled back into view before it's checked; the pointer is moved off Back to build before its colour is read |
| `m13/cards` | AC-M13-21, AC-M20-34 | each star target has its own line, so a triple click selects one of them |
| `m19/guide-fit`, `lay-road-button`, `toolbar-fit` | AC-M19-06, 08, 21 | the toolbar isn't there beside a result, in a test or in the replay |
| `m20/toolbar-places`, `toolbar-fit` | AC-M20-17, 19 | the same, and the Next button's words |
| the size tests in `m18`, `m19` and `m20` | AC-M20-36 | 400,000 bytes (was 398,000); the growth allowed since M20c1, M20c2 and M20a is 3,600 more |

## For the build
- **`MAIN_BEFORE_M20B`** in `size-m20b.spec.ts` is 395,071 (`main` at c985bc5). Measure `main` again before you start.
- **Two presses in one place:** Test and Back to build share a place. The rule in AC-M20-31 must still let a quick *separate* press through: by mouse, only the second click of a double click is ignored (`event.detail`). The first throwaway version went by time alone, and four earlier tests that press Back to build and then Test failed.
- **`.sim-clock`** is the replay's clock too, so a new look for the Test bar's clock must not reach it.
- **`src/scoring/best.ts` formats the money itself:** lint stops `src/scoring` from importing `src/ui`.
- **Neither the best cost nor the next name goes into `ResultInfo`** (AC-M8-21's test compares it with help and without).
- **`result-thresholds`** is one element with two lines in it; its text can still be selected (AC-M13-21).
- **Force Analysis:** `startTest` closes it before the run is there, which is why the bridge moves 36 px. That's agreed (answer 4); leave it.

## Checked 2026-12-23, on `main` with M20a in it (`c985bc5`)
- **On `main` as it is:** `run-speed` and `pier-words` fail, `best-cost` can't load (no `src/scoring/best`), and 54 of the 61 browser tests fail, each for a missing feature. The other seven check what must stay the same (a double press, separate presses, leaving by a click or by Back, Force Analysis), so they pass before and after.
- **Against a throwaway version of M20b** (not pushed): all 33 logic and 61 browser tests pass.
- **All 853 browser tests, with `m20b.patch`,** against the same version: 845 passed. The eight others showed what the patch still missed (`m13/cards`, `m14/chrome-buttons`, `chrome-icons` and `chrome-fit`, `m19/toolbar-fit`). It covers them now, and those files pass.
- **2,288 unit, integration and logic tests, with the patch:** 2,287 passed. The last is lint (AC-M2-10): the throwaway `src/scoring/best.ts` imported from `src/ui`. Fixed, and lint passes.
- **Deliberate faults** in the throwaway version were all caught: no guard on a double press; a guard by time alone; Slow-mo starting a paused test; the focus going to a button; the best read after saving; a pass with help counted as your best; a locked level named; a 720 px panel; the star targets on one line; the hint panel at full height; the Test bar's buttons staying with the result.
- **With CI's font hinting** (`hintslight`): all of `tests/acceptance/m20/` ran: 201 of 202 passed. The other was a fault in a new test, not a matter of fonts: by touch it could press Back to build within 0.4 s of Test, which is a double tap. Its helper now waits; 30 of 30 repeats pass.
- **Size:** 398,164 bytes, 3,093 more than `main` (395,071). So about 500 of the 3,600 bytes are spare.
- **Not checked:** a real iPad.

*CI time:* M20b, 61 browser tests, 3.6 minutes here with three workers, because nearly every one runs a whole crossing; the logic tests take under 5 s.
