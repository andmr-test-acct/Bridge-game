# Sandbox handoff · S8 build · ready for main-lane review

27 December 2026 · `codex/s8-build` · S8's automated checks pass. The main lane reviews before opening/merging a PR; no PR was opened here. AC-S8-07 (your laptop and real iPad play-test) remains outstanding.

## Revisions

| Revision | Full SHA (GitHub) |
| --- | --- |
| Starting main, including PR #147 | `516352ce7defffc65aac3ce965bb3c1acaf29ef9` |
| Approved earlier-test patch and criteria | `07fc5ca26b9fa2712fa4767bd662d6e72b8609e4` |
| Build monster truck and widen picker | `6e1b321f88aefe2893d403d3ebd8c24db1745a9d` |
| Share the scale screenshots | `088610385627af99546ddc3b0dc6e5291b9e79a9` |
| Initial blocker report | `5e6f56b0bb37d2cbad8d1ffb28306722e2139d6f` |
| Approved shared framing, Compare and hook types | `b8bdf86254b030690a80efb28807ea564d6052a3` |
| Add the Compare method to the hook target type | `618c0f2e98c02af9e4181f442a849a198f7a6bd4` |
| Agreed train/convoy framing exceptions and dated AC-S8-04 note | `d6b18ed6ff7942b138174a2541c0d00e206f8f43` |
| Latest main (PR #148, S7a tests) | `ebe7913fe2564d6a77a3e84722217f79e6cfe30d` |
| Merge main, not rebase (both parents retained) | `df2e8a4441997a521d99a9c57ac8bbb170d8308c` |
| Gate AC-S8-01 to 06 (final tested commit, parent of this report) | `55615ce5847a82098198ced4e506e838dde350eb` |

The corresponding local gate commit was `85f364194c10a250f5063754097330e5dce72f07` (tree `9fd8e7f4d91f520c961cc5276ec26cebac5840d0`). Git push could not read a username; the GitHub connector recreated the commits with byte-identical trees and the merge's second parent. The report commit changes only this file; the final branch SHA is given in the handoff to the user. Main was re-fetched before publishing and was still at PR #148. S7 is kept planned, in group h; S8 is in-progress with AC-S8-01 to 06 built, in group i. No other status was changed.

## Shared-code changes (agreed by the user)

- `src/app.ts`: use the chosen vehicle's level to frame the scene outside Destroy it. The train keeps the old level view; a two-truck convoy frames its first truck, like one truck (the second may start off screen). The picker re-frames only while the view is automatic; Test and replay leave the view in place. Destroy it still uses the chosen vehicle's level, and campaign framing is unchanged. The dated amendment is in AC-S8-04, In view.
- `src/render/compare-view.ts`, `src/ui/compare-view.ts`, `src/testing/test-hook.ts`: record the vehicles that are actually drawn in the player pane, in pane-local CSS pixels; the hook returns these while Compare is open. Closing Compare returns the usual main-canvas records, not stale Compare records.
- `tests/support/hook-m14b.ts`: types only, adding monster-truck and bolt with the agreed dated note; the hook target declares its new method. No new changes to approved test assertions; the earlier patch was applied as supplied.
- Scratch browser probes at 1024 × 768 passed: the full monster truck is visible at Test frame zero and the camera does not change; the picker preserves a manual view; Compare reports only the player vehicle and clears Compare records on Close. After the framing amendment, a scratch probe also verified that the train keeps the car/default-level camera and the convoy camera equals the single-truck camera, and repeated the Test-start check. The approved S8 replay test verifies frame zero, intermediate frames and the fallen truck. Temporary probes were removed; no approved assertions changed.

## Size and screenshots

`sh tests/acceptance/s08/compare-size.sh` (Node v24.24.0, final gate): merge base `ebe7913fe2564d6a77a3e84722217f79e6cfe30d` = 523,731 bytes; build = 525,230 bytes; growth **+1,499** of 1,500 bytes (**1 byte spare**). Overall limit 531,000, 5,770 spare. The same size was measured before and after merging PR #148. No design features were cut and no unrelated code squeezed.

- [s8-smallest-scale.png](s8-smallest-scale.png): widest saved remix, 1024 × 768, DPR 2, 18 px/m (canyon sunset).
- [s8-smallest-scale-meadow.png](s8-smallest-scale-meadow.png): same scale and viewport against green hills and grass. Both images were published in the earlier slice.

## Final checks on the merged base

All commands exited zero. Acceptance regressions run with CI=true and the default two Playwright workers, using frozen copies of the gate commit with the fake clock. S8's direct logic/browser runs were on the merged code just before the gate-only commit. S4, S6 and M18 run their built criteria; M23 runs the 15 selected IDs. Run counts are selected automated tests, not unbuilt/manual criteria. For the individual non-test commands, one run counts as one check.

| Command | Run | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| npm run acceptance:logic -- tests/acceptance/s08/ | 34 | 34 | 0 | 0 |
| npx playwright test tests/acceptance/s08/ --project acceptance | 14 | 14 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --ids AC-M23-77,AC-M23-78,AC-M23-79,AC-M23-80,AC-M23-81,AC-M23-82,AC-M23-83,AC-M23-84,AC-M23-85,AC-M23-86,AC-M23-87,AC-M23-88,AC-M23-89,AC-M23-90,AC-M23-91 | 114 | 114 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only M5,M14,M18 | 690 | 690 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only S1,S2 | 435 | 435 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only S4 | 116 | 116 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only S6 | 143 | 143 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only M2 | 39 | 39 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only M13 | 137 | 137 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --only M9 | 155 | 155 | 0 | 0 |
| **Selected acceptance total** | **1,877** | **1,877** | **0** | **0** |
| npm run lint | 1 | 1 | 0 | 0 |
| npm run typecheck | 1 | 1 | 0 | 0 |
| npm test | 901 | 901 | 0 | 0 |
| npm run test:coverage | 901 | 901 | 0 | 0 |
| npm run trace | 1 | 1 | 0 | 0 |
| npm run lessons | 1 | 1 | 0 | 0 |
| sh tests/acceptance/s08/compare-size.sh | 1 | 1 | 0 | 0 |

Coverage: **82.02% lines**, above 80%. S8's campaign hashes, determinism fingerprints and reference wins pass. M2/M13/S1/S4 framing, M9/M14 vehicle and Compare checks, all six picker choices, the campaign and sandbox train checks, and the toolbar fit checks all pass. No full CI run has been triggered by this task; the main lane reviews before merge.

Test cost: the original complete regression run was green after correcting the hook target's TypeScript declaration and applying the train/convoy amendment (the earlier run's type error is superseded). The regression sequence took about 32 minutes; the complete repeat after merging PR #148 took about 35 minutes, plus the direct S8 suites, size and repository checks. The original and merged-base unit suites both passed all 901 tests; original coverage 82.08%, final 82.02%. The slowest sets were M18 world-pack logic and M23 card framing. The browser used the previous session's wide-font override and local tsx IPC workaround; no tracked environment changes. Lessons: recheck the shared hook target declaration with its interface and test the selected framing before running the broad suite. The size margin is only one byte, so remeasure if main moves again.

## Coordinator review

Review the framing exceptions, Compare's actual records and their closure behaviour, and the chosen truck at both smallest-scale screenshots. Keep the design and the 1,500-byte limit; do not merge until the main lane has reviewed and you agree. AC-S8-07 is still the human play-test. No changes to main or any other branch.

---

# Historical handoff · S8 first build (superseded by the completion report above)

27 December 2026 · branch `codex/s8-build` · published for the sandbox coordinator to review. No PR. The approved [S8 criteria](../acceptance/S8-monster-truck.md) and tests from PR #147 are the inputs. The [tests-phase handoff](https://github.com/andmr-test-acct/Bridge-game/blob/516352ce7defffc65aac3ce965bb3c1acaf29ef9/docs/sandbox/STATUS.md) remains available on main.

## Revisions

| Revision | Full SHA (GitHub) |
| --- | --- |
| Starting main, including PR #147 | `516352ce7defffc65aac3ce965bb3c1acaf29ef9` |
| Apply approved earlier-test patch and dated criterion notes, alone | `07fc5ca26b9fa2712fa4767bd662d6e72b8609e4` |
| Build monster truck and widen its picker | `6e1b321f88aefe2893d403d3ebd8c24db1745a9d` |
| Share DPR 2 scale checks (tested tree, report's parent) | `088610385627af99546ddc3b0dc6e5291b9e79a9` |

Local commits `f0ff98728704fb34c3286a028c1b676dcf3de28d`, `04d8af111bbb50133a6731f11bcc93fc4432ab29` and `99b7f970811e8b3c981199e562e050af63c5e5de` were published through the GitHub connector because git push could not read a username. Each GitHub tree SHA matches its local counterpart. The final parent tree is `8e03d25939f6560b4ffcbb67d27d4b30c86193fd`; fetched and verified. The last commit changes only this report. Main was still at the starting SHA on the last fetch.

## Built so far

- New sandbox-only Monster truck (8.2 t), 8200 kg, two axles 3.5 m apart, equal shares. Existing fleet and the road ID list unchanged. No level, physics, save format or campaign changes.
- Crusher–Rampage hybrid in Canvas: a mint open pickup, pale outlined bolt, sloped window, cream trim, two angled shocks and crossed links, two equal tyres with broad tread marks and plain hubs. Drawing dimensions 5.5 × 3.65 m, 1 m front overhang and 1 m wheel radius. Shared ink, existing draw order.
- Only the vehicle picker gains fixed widths of 172 px (touch/narrow window) and 190 px (laptop). The full label fits at all four approved screen sizes with the wide test font.
- Applied the supplied patch unchanged, removed its folder, and added the three approved dated notes to M5/M18. Updated the vehicle unit expectations. No other approved test or fixture edits.
- S8 stays planned in `tests/milestones.json`: the prompt says to set it in-progress when done, and AC-S8-04/05 do not yet pass. CI group i is unchanged. No other milestone status changed.

## Screenshots and size

- [s8-smallest-scale.png](s8-smallest-scale.png): saved remix of the widest site, 1024 × 768 at DPR 2, camera explicitly set to 18 px/m. Compressed PNG, 210,396 bytes. The widest site's mood is canyon sunset, not green hills.
- [s8-smallest-scale-meadow.png](s8-smallest-scale-meadow.png): separate saved remix with the meadow mood at the same viewport, DPR and zoom to check mint against the green hills and grass. Compressed PNG, 171,759 bytes. Both use ordinary road-only designs, not campaign solutions.
- Node v24.24.0, `sh tests/acceptance/s08/compare-size.sh`: base 523,731 bytes; build 524,892; growth **+1,161** of 1,500, 339 spare. Overall limit 531,000, 6,108 spare. Size check measured the code commit; subsequent commits add docs only.

## Checks (same code at `6e1b321f88aefe2893d403d3ebd8c24db1745a9d`)

| Command | Run | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| npm run acceptance:logic -- tests/acceptance/s08/ | 34 | 34 | 0 | 0 |
| npx playwright test tests/acceptance/s08/ --project acceptance (wide font, final run) | 14 | 12 | 2 | 0 |
| Picker fit recheck alone (wide font) | 4 | 4 | 0 | 0 |
| sh tests/acceptance/s08/compare-size.sh | 1 | 1 | 0 | 0 |
| npm run lint | 1 | 1 | 0 | 0 |
| npm run typecheck | 1 | 0 | 1 | 0 |
| npm test | 901 | 901 | 0 | 0 |
| npm run test:coverage | 901 | 901 | 0 | 0 |
| npm run trace | 1 | 1 | 0 | 0 |
| npm run lessons (command exit) | 1 | 1 | 0 | 0 |
| CI=true npm run -s test:acceptance -- --ids AC-M23-77 through AC-M23-91, individually listed | 0 | 0 | 0 | not run |
| CI=true npm run -s test:acceptance -- --only M5,M14,M18 | 0 | 0 | 0 | not run |
| CI=true npm run -s test:acceptance -- --only S1,S2 | 0 | 0 | 0 | not run |
| CI=true npm run -s test:acceptance -- --only S4 | 0 | 0 | 0 | not run |
| CI=true npm run -s test:acceptance -- --only S6 | 0 | 0 | 0 | not run |

Coverage: **82.1% lines** (passes 80%). Every S8 logic test passes, including both campaign fingerprint files and all reference wins, all scenario and complete level hashes, both fixtures' repeated results, existing vehicle data and colour rules. The unit determinism test passes too. The full browser determinism and broader regression runs are deferred until the shared-code fixes are agreed. No M2 run yet (no input or camera changes in this build). AC-S8-07 is the user's laptop and real iPad play-test.

Runtime notes: first browser run 8/14, with four title/HUD text bounds failures at the old environment font configuration; after restoring the previous session's fontconfig override to pin the wide font, all four fit tests pass, and the complete suite is 12/14. Chromium 153.0.8010.0 from the earlier session's @sparticuz/chromium cache. First unit run 897/901 (four calibration CLI tests failed because the tsx launcher could not bind its IPC socket, EPERM); a local node_modules launcher using node --import tsx resolved all four. The first coverage run was stopped to apply that workaround, then rerun successfully. No tracked setup edits. Typecheck first hit the same launcher error; with the workaround the two real TypeScript errors below remain. Trace and lessons exited zero. Single-command checks count exit statuses; no skipped test cases in the completed test suites.

## Stop: the coordinator must agree three shared-code changes

1. **AC-S8-04 replay framing.** `drawing.spec.ts:80`, `support.ts:15`: expected x >= -0.5, received -55.166666666666714 on replay (1024 × 768). Live framing, fallen truck and the Destroy it starter traffic test pass where exercised. `src/app.ts:153` frames `game.vehicleLevel` only in Destroy it, otherwise the base `game.level`, despite the sandbox choice being different. The likely fix is to frame the selected vehicle on sandbox Test/replay, retaining campaign framing and using the correct vehicle at replay start. Check `src/render/scene-of-interest.ts` if needed. Do not shrink or offset the truck to make the test pass. Requires main-lane approval to touch framing/app code; add M2 to regression checks.
2. **AC-S8-05 Compare report.** `drawing.spec.ts:131` receives undefined for a compare drawing. `src/render/compare-view.ts:79` already draws the chosen vehicle with `vehiclesFromWheels`; `src/ui/compare-view.ts:285` passes the selected level. But `src/testing/test-hook.ts:291` returns the last main-canvas vehicles only from `src/render/design-renderer.ts`. Recommend sharing the actual player-pane vehicle draw records, in pane-local coordinates, through the hook when Compare is open; avoid a test-only fabricated record. This needs shared renderer/UI or hook changes.
3. **Typecheck.** Two TS2345 errors in `tests/acceptance/m14/vehicles-drawn.test.ts:105,140`: the source DrawnVehicle type cannot be assigned to the old test-hook contract. `tests/support/hook-m14b.ts` has a hard-coded VehicleType without monster-truck and a pattern union without bolt. Recommend extending those two unions only; this is a shared approved test contract, not the vehicle unit test authorised in the prompt.

No fix outside the authorised paths has been made. No test assertions were weakened. Next: get the main lane's agreement, fix the three blockers, check S8 again, re-run the mandated regressions and measure against the then-current merge base. Only add AC-S8-01 to 06 to the built list once they pass. The coordinator opens the PR; full CI is required for the core table. Keep the size limit; if the additional shared changes exceed it, ask rather than cut the design.

Test cost: two S8 browser runs (30.0s and 19.9s), plus 9.3s fit recheck, 7.85s S8 logic, repository checks plus coverage. Lost time was browser font setup and the tsx IPC failure; no CI started. Slowest new logic case was the campaign fingerprint check (~3s); the first restricted-run coverage test took ~97s. Lesson: check the renderer's shared hook type and replay camera against the new vehicle choice before running broad regressions.

---

# Sandbox handoff · S7a tests · approved

26 December 2026 · `claude/s7a-tests` · approved by the user. Written by the Claude test-writer agent; no implementation. The milestone ID is `S7`.

- Tests: `tests/acceptance/s07/`, hook contract `tests/support/hook-s07.ts`, stub `src/sandbox/save-copy.ts` (the build replaces it).
- Earlier-test changes: `tests/s7a-updates/earlier-tests.patch`, applied by the build in its own commit.
- Before the merge of S8's tests: S7 logic 36 failed, 4 guards passed; the 61 browser tests failed; the patched earlier tests failed only the five revised ones; S1, S4 and S6 passed (666 of 666).
- Next: the S7a build (Codex).

---
