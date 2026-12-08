# M14a build summary for the planning chat (2026-12-08)

Branch `claude/bridge-m14a-build` (from `main` 2eccf52). Built: AC-M14-01 to 08. Not yet signed off; draft PR and single-file play-test build to follow.

## Results (local)
- Unit and integration 601/601, lint, typecheck clean. Slice IDs: 50 logic and 5 browser tests pass.
- Frozen run `--only M3,M4,M5,M6,M7,M8,M9,M12,M13` (7 min 47 s): everything passes except 5 tests in `tests/acceptance/m08/guide.spec.ts` (below).
- `npm run trace` lists AC-M14-29 to 40 (M14d and M14e) as untested. Expected.

## Needs planning (test changes are yours)
1. **M8 `guide.spec.ts`, 5 tests (all AC-M8-13).** Line 68 expects the guide's dash to equal `MATERIALS[m].colour`. AC-M14-08 changes the road's dash to `#7a8090` (got `#7a8090`, expected `#3a3d4a`), and the dash colours for the other materials follow the new fills. Lines 268 to 283 sample the pixel under your own road and wood members, whose look has changed (the fixture check "your road member there" got channel 0 = 154, wanted at most 3). Please send replacement copies (README logged in `tests/m13-updates`-style) and the dated "Revised by AC-M14-08" note on AC-M8-13.
2. **Free-joint ring colour (AC-M14-04).** The criterion text says the ring on an unstable design's free joints is the danger red `#e53935`. The approved test (`structure-run.test.ts`, "an unstable design is drawn in the Build look…") filters rings on `#d32f2f` (today's invalid red). I kept `#d32f2f` so the test passes. Please choose: (a) change the criterion text to `#d32f2f` (recommended, no test change), or (b) change the test to `#e53935` and I switch the ring.
3. **`MATERIAL_LOOKS[*].details` keys** are mine (`strip`, `dashes`, `grain`, `edge`, `flanges`, `rivets`, `ticks`); the tests read values only, so no change is needed. `DrawnMember.detail` is ordered by those roles.

## Decisions taken while building (please record)
- **Test runner (`tools/run-acceptance.ts`, `tools/lib/gate.ts`):** with `--ids` or a `built` list it now lists and runs only the files holding a quoted title that starts with a chosen ID (`mentionsCriteria`, unit-tested). Reason: M14b, c and e's planned test files import modules that don't exist yet, so `vitest list` failed and selected 0 tests. The user agreed to keep this.
- **CI:** the acceptance job now runs `--only M10,M11,M12,M13,M14` (a unit test requires every milestone in one job). The user agreed.
- **`src/ui/snap-radii.ts`** split out of the builder (the pick radius now needs `looks.ts`, which would otherwise form an import cycle). `snapRadii` is still exported from `builder.ts`.
- **`Editor.memberNear`** takes a per-material radius, so a mouse picks half a member's drawn width (min 8 px); touch stays at 20 px.
- **Compare pane** now uses the same member, joint, anchor and pier drawing at its own zoom (integration-level only).
- `MATERIALS[*].colour` in `src/core/materials.ts` is set to the new fills (a test requires equality with `MATERIAL_LOOKS`).

## Build-owned tests updated
`tests/integration/design-renderer.test.ts` (build area is an ink line; anchors are ink triangles, joints white discs) and `tests/integration/hints-guide.test.ts` (your member is found by its fill stroke; the road guide colour is `guideColour('road')`). Also a new unit test for `mentionsCriteria` in `tests/unit/tools/gate.test.ts`.

## Docs changed
`docs/BUILD-SESSION.md` (current build entry), this file. The criteria file is untouched, so the dated revision notes (AC-M8-13, item 2 above) are yours.

## Play-test checks still owed
Laptop and iPad landscape: materials told apart without colour; joints not crowding on Last crossing (iPad); soil plate, rock footing and the "40 kN" tag readable; pier slot reads as buyable; flag reads as a finish line; tapping still selects what you meant.
