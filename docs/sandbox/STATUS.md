# Sandbox handoff · S8 build · blocked on shared code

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

