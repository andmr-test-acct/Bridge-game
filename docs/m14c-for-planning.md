# M14c build summary for the planning chat (2026-12-08)

Branch `claude/bridge-m14c-build` (from `main` b152f1e). Built: AC-M14-17, 18, 19, 21, 22, 23, 24, and AC-M14-20 apart from one test (below). Not yet signed off; the single-file play-test build and the draft PR come after.

## Results (local)
- Unit and integration 608 tests, lint, typecheck clean. Slice IDs: all logic tests and all six browser tests pass, except the one below.
- Frozen run `--only M3` to `M13`: see the bottom of this file once it's filled in.

## Needs planning (test changes are yours)
1. **AC-M14-20, `scenery-terrain.test.ts`, "a build area reaching below the banks lowers the floor…", the `just` case.** It sets the build area's bottom to **-5.2** and expects `lowered: true` and `y = -5.2 - 0.25 - 0.5`. On First crossing the floor is -6 and the line -5.5, so a build area bottom of -5.2 leaves the line 0.3 m below it, which is more than 0.25 m: not lowered. The case before it (-5.25, "exactly 0.25 m, not lowered") is right. The comment says "the line 0.2 m below the build area", which needs a bottom of **-5.3** and `y = -5.3 - 0.25 - 0.5 = -6.05`. The code follows the criterion text word for word. Please send a replacement copy (-5.3 in both places), or tell me to change the criterion.
2. Nothing else. No test needed changing; the browser spec passed first time apart from two hook behaviours I added (below).

## Decisions taken while building (please record)
- **Browser-free scenery facts live in `src/core/`.** `validate-levels` must print the scenery note and the `floor-lowered` warning, and `src/validation` may not import `src/render` (lint rule, REQUIREMENTS §14.2). So `mood-ids.ts`, `colour.ts` (`mix`, re-exported by `looks.ts`), `ground.ts` (`groundOf`, `floorOf`) and `moods.ts` are in `src/core/`; `src/render/moods.ts` and `ground.ts` re-export them, so the tests' import paths hold.
- **`drawScenery(ctx, camera, level, scenery, dpr, { record })`** takes the level as well: the bank polygons aren't in `Scenery`. The compare panes pass `record: false` so `getScenery()` keeps describing the main canvas.
- **`floorOf` also returns `bed` and `water`.** M14b's `tests/acceptance/m14/support/effects-run.ts` reads `floor.water` and `floor.bed` from it; the criteria's convention lists only `y, lineY, depth, kind, crossing, lowered`. `Scenery.floor` adds `clipY`.
- **`getScenery()` flushes a pending redraw first, and `setSceneryClock()` asks for a redraw.** Without them the AC-M14-22 drag test read the last frame drawn before the drag finished (27 px, not 30), and a frozen clock didn't redraw the frame that had been drawn with the running clock.
- **The canvas redraws every frame while the scenery clock runs** (clouds and water move), unless reduced motion is on or the hook has fixed the clock. These redraws skip `refresh()` (panels and framing): my first version ran it every frame and made M8's iPad-portrait touch tests time out (the Hint button was reported as covered). `tests/support/browser.ts` `waitForHook` fixes it at 0 (decision P1); `tests/integration/app.test.ts` does the same.
- **Water is painted under the banks** (so it shows only where there is no bank, whatever the bank outline). `getDrawOrder()` still lists `water` after `terrain`.
- **Props:** placed on the flat tops of the banks, clear of the build area (1.05 m if a colour is within ΔE 15 of a reserved colour, else 0.1 m; narrower copies at 65% size when a bank has little room beside the build area). Boulders are pale stone (`#d8cbb8`, `#e8e2d8`, 15.6 and 17.2 from the nearest reserved colour): the brief's grey boulders sit near slack grey, and on Cable stays there is no room for a prop 1 m clear. Reeds stand on the floor beside each bank's foot.
- **A level with no banks** gets `lowered: false` from `floorOf` (its `y` is still B - 0.25 - depth), so the validator never prints a warning with no banks' bottom to quote.
- **Removed `drawScene`, `COLOURS` and `src/render/renderer.ts`** (their only users were the old integration test and the app).

## Build-owned tests changed
`tests/integration/renderer.test.ts` removed, replaced by `tests/integration/scenery-draw.test.ts`; `tests/integration/app.test.ts` (fixes the scenery clock); `tests/unit/validation/validate.test.ts` (the scenery check comes second); `tests/unit/render/grid.test.ts` (`gridPlan`); new `tests/unit/core/colour.test.ts`. `tests/support/fake-canvas.ts` returns a colour-stop stub from `createLinearGradient` and `createRadialGradient`. `tests/support/browser.ts` `waitForHook` fixes the clock.

## Docs changed
`docs/BUILD-SESSION.md` (current build entry), this file. The criteria file is untouched; the dated "Extended by AC-M14-22" notes and the new `drawScenery` signature in the Conventions are yours to add.

## Play-test checks still owed
Laptop and iPad: the sky, sun and clouds read as a mood on every level; the water and clouds move (and stand still with reduced motion); a green cap or bush beside an ok-green member; the Force Analysis wash (scenery still recognisable at 65%); the grid at 12 px on the iPad (fallback 15% and 25%); wreckage disappearing at the water line on Heavy river and River crossing; the canyons' depth haze; the sun sits behind the level note on some levels (M14e moves it); colour-blind check of ok green against brown earth; whether the redraw every frame feels slow on the iPad (decision C9: then the scenery cache comes forward).
