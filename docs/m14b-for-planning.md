# M14b build summary for the planning chat (2026-12-09)

Branch `claude/bridge-m14b-build` (from `main` 4ca92ea). Built: AC-M14-09 to 16. Not yet signed off; the single-file play-test build and the draft PR come after.

## Results (local)
- Unit and integration 608 tests, lint, typecheck, `npm run trace` clean.
- Slice IDs (AC-M14-09 to 16): logic 39 of 40, browser 12 of 12. The one failure is a test bug (below).
- Frozen run `--only M5,M6,M7,M8,M9,M13`: see the bottom of this file once it's filled in.

## Needs planning (test changes are yours)
1. **`tests/acceptance/m14/effects-snap.test.ts`, "both members of a mirrored pair each pop their own end joint; a later placement starts its own ring".** It places J1 at clock 10 and J3 at 10.1, then reads at **10.11** and expects only J3 ("J1 has ended"). J1's age is then 0.11 s, under the 0.12 s duration, so by the contract ("alive while age < duration") it's alive. The first test in the same file reads at 10 + 11 × 0.01 = 10.11 and expects the ring alive ("alive at 110 ms"). The two can't both hold. Recommended: read at **10.13** in the mirrored-pair test (J1's age 0.13 is over; J3's is 0.03 and its scale is about 1.21, above the test's 1.2). Please send a replacement copy, or tell me to change the criterion.

## Decisions taken while building (please record)
- **Where the run's frames come from.** `TestSession.frames` keeps every frame of the run (`frameOf` after each step). The replay's effects are worked out from the same frames, so the replay shows the run's effects on every frame by construction (AC-M14-16). The cost is one `frameOf` per sim step.
- **`effectsAt` plans every effect once per view**, then filters by frame. The plans are cached per run object and re-made when the camera, free rectangle, clip line, reduced-motion setting or the crossings change. A run that's being played is a persistent object whose frames array grows.
- **"Over a member" (0.3 s).** A splash's box can't reach below the line, where the wreckage and its members are, so the rule uses the effect's start box joined with the crossing's own point (`at`, in px) against each unbroken member's drawn width (fill plus outline). For an anchor puff, the start box. Tests only use clear cases.
- **`Effect.at`:** the crossing's `at` for a line crossing; the point on the free rectangle's bottom edge (at the crossing's x) for a frame-edge one (the test data gives both; real crossings are below the edge).
- **A splash at the line:** droplets rise at most 1 m from the line, a half-ellipse ripple sits on the line; nothing is below `clipY`. At the frame's bottom edge: droplets, no ripple (Q2).
- **Confetti** from the corner (the flag's top is outside the free rectangle) goes left and mostly down: going up would leave the frame at once, since the corner is only 24 px from the top. From the cloth it goes up and back, as the criterion says.
- **Break splinter count** is seeded by the member ID (6 to 10), or 3 when 16 or more break and anchor effects are already alive; effects started earlier in the same frame count.
- **Ring pop:** ink `#1e1b2e`, 2.5 px, alpha 0.9 fading to 0.45; smoothstep ease from 1.25 to 1. `Game.onPlaced` carries the end joints (the builder is replaced with each level, so a hook on the builder was lost); the app records them only when the scenery clock isn't fixed and motion isn't reduced.
- **`getDrawOrder()`** now lists `anchors` then `joints` (in the order they're drawn) in Build, Test mode and the replay, then `effects` on frames that draw one. AC-M13-11's example shows `joints, anchors`; the tests only need both before `effects`.
- **`flushRender()`** also redraws when the reduced-motion setting changed since the last frame. Without it, the AC-M14-16 browser test read `reducedMotion: false` right after `emulateMedia`, because the media query's change event can arrive after the test's wait when the scenery clock is fixed.
- **Compare view** draws its vehicle in the `compare` look (0.4 alpha, solid ink outline); a convoy there is two trucks.
- **Removed:** the blue vehicle colour `#1e88e5` and the old `drawVehicle` in `design-renderer.ts`.

## Build-owned tests changed
None.

## Docs changed
`docs/BUILD-SESSION.md` (current build entry), this file. The criteria file is untouched; the dated "Extended by AC-M14-09 to 16" notes are yours to add.

## Play-test checks owed
Laptop and iPad: the car, truck and heavy truck read as three different vehicles (colour-blind: by pattern and shape); the convoy's roundels (numbers 1 and 2) read at the iPad's zoom; a heavy truck behind a dense truss, and the ghosts in the compare view and the replay; the ring pop on placing a member (also chain and mirror); break splinters and the cream puff; the soil-anchor puff on Last crossing and Soft ground; splashes on Heavy river and River crossing, dust on The canyon; the flag waving and the confetti on a pass (none over budget); reduced motion on the iPad (no confetti, no flag wave, short still effects); a heavy truck's crate and exhaust at 2.6 m (Q4).
