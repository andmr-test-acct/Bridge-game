# Sandbox handoff · 26 December 2026

**S8 tests on `codex/s8-tests`**. Claude reviews the final branch tip. The last commit changes only this report. User approval follows review. No PR, implementation, source stubs or direct changes to earlier acceptance tests.

| Revision | SHA |
| --- | --- |
| Starting main after #139 | `15fd375a84742000b74095bec91df7b0074bebd6` |
| Approved criteria source | `02428506f0e038823e2f07944fcadc63aff4b7bf` |
| [Criteria](../acceptance/S8-monster-truck.md) copied alone, unchanged | `312e7261b804387b2fa78ca7d7c49a774e5a2819` |
| Planned S8, CI group i and workflow unit test | `6ff5da1568b60d2c8d6c33c1ef6a1f4961eab4f5` |
| [Tests](../../tests/acceptance/s08/), fixtures and [patch](../../tests/s8-updates/README.md) | `437b0e6bb974687e0e9291b5323d238d10c136c5` |

## Build findings

- The new two-row toolbar needs more room even for **M. Truck (8.2 t)**. At 1024 × 768 touch the control is 102 px wide. A native select with the same styles needs 172 px for **Monster truck (8.2 t)** and 134 px for the fallback. At 1280 × 720 and 1366 × 768 the figures are 112, 190 and 149 px. Keep the selected label consistent with the core label. Preserve other control positions.
- The campaign has no picker. Compare normally needs a full guide, so the test gives the sandbox site a custom guide using Sturdy. The existing main-canvas hook omits Compare. The S8 test expects a compare drawing for the player's pane in pane-local CSS pixels. During a throwaway dry run with the ordinary truck the guide opened, but that drawing was missing. The ordinary truck also extended offscreen at replay start. Check the whole approach, fall, labels and replay framing with the taller truck.
- Destroy it is still planned on this base. Both tests reach its missing entry point. Check Edit, saved choice, actual traffic and starter bounds after S4. S1 already iterates all choices for save round trips. The older game's refusal needs no new test.
- Apply the earlier-tests patch in a separate build commit and remove its folder. The build owns the vehicle unit expectations. Run full CI for the core table and measure actual growth over the merge base. Share the smallest-scale compressed DPR 2 screenshot before finishing the build. [AC-S8-07](../../tests/acceptance/s08/manual.md) remains a blank laptop and real iPad checklist.

## Heavy-truck probe evidence

On the tested S8 revision, export DEFAULT_LEVEL with vehicles set to the heavy truck alone. Run `npm run probe -- --level-file <site> --design tests/fixtures/sandbox/monster-<name>.json` at normal mass and with `--heavier 1.05` and `--heavier 1.1`. All six commands completed. These multipliers keep the heavy truck's axle layout.

| Design | Cost | Normal | 1.05× | 1.1× |
| --- | ---: | --- | --- | --- |
| just-enough | $5,966 | win (reached_goal) after 6.52 s | win (reached_goal) after 6.52 s | lose (vehicle_fell) after 3.58 s |
| sturdy | $5,446 | win (reached_goal) after 6.5 s | win (reached_goal) after 6.5 s | win (reached_goal) after 6.5 s |

## Verification

Git push lacked local credentials. The GitHub connector published the commits with identical trees. Verified by fetching and comparing. The S8 commands, probes, patch checks and size comparison ran on 437b0e6b. Lint, repository typecheck, unit tests and trace ran on the identical local tree at `2f7b77877b29428aa3495984ac5e8a1bdf8cd92c`. The regression run used the frozen CI registration tree at `08595deef53cf93a302967395e1d8cb8e16e00e0`, identical to 6ff5da15, before adding the planned test files.

| Command or check | Run | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| `npm run acceptance:logic -- tests/acceptance/s08/` | 34 | 17 | 17 | 0 |
| `npx playwright test tests/acceptance/s08/ --project acceptance` | 13 | 1 | 12 | 0 |
| Toolbar merge, picker.spec.ts with `-g wide-font` | 3 | 0 | 3 | 0 |
| Patched copy, `npm run acceptance:logic -- tests/acceptance/m18/train.test.ts` | 14 | 12 | 2 | 0 |
| Patched copy, `npx playwright test tests/acceptance/m05/vehicle-picker.spec.ts --project acceptance` | 5 | 4 | 1 | 0 |
| `npm run acceptance:logic -- tests/acceptance/s01/scenario.test.ts` | 49 | 49 | 0 | 0 |
| `sh tests/acceptance/s08/compare-size.sh` | 1 | 1 | 0 | 0 |
| `npm run lint` | 1 | 1 | 0 | 0 |
| `npm run typecheck` | 1 | 1 | 0 | 0 |
| Separate TypeScript check including S8, src and tests/support/hook.ts | 1 | 1 | 0 | 0 |
| `npm test` | 861 | 861 | 0 | 0 |
| `npm run trace` | 1 | 1 | 0 | 0 |
| `CI=true npm run -s test:acceptance -- --only M5,M14,M18` | 681 | 681 | 0 | 0 |

CI mode completed in 10m 59s. M5 passed 48 logic and 17 browser checks, M14 passed 181 and 103, and M18 passed 260 and 72. Counts cover selected built criteria. S8 remains planned.

Counts for non-test checks are command exits. Trace found 6/6 automated S8 criteria and one manual. Repository typecheck excludes planned milestones. The size script built both archives at 473,239 bytes on Node 24.24.0, growth 0 of 1,500, overall limit 531,000. The separate build-content assertion fails as intended.

Playwright used the fake clock at DPR 1. The browser CDN denied the download. An initial Chromium 158 run used Noto Sans and failed four M14 panel checks before interruption. The rerun used Chromium 153 from @sparticuz/chromium with local fontconfig selecting DejaVu Sans. The local tsx launcher used node --import tsx because the CLI's IPC socket was denied. No repository configuration changes were needed for either workaround.

## Assertion evidence

Every new automated case collected. Repeated messages are grouped by check.

| Check | Failure on this base |
| --- | --- |
| AC-S8-01 ID sequence and choice sequence (2) | Expected five entries to deeply equal six. Missing monster-truck after wagon in IDs and after heavy-truck in choices. |
| AC-S8-01 vehicle data | Expected undefined to strictly equal the monster-truck entry with mass 8200 and two half-load axles. |
| AC-S8-01 recognition | Expected [false, false] to deeply equal [true, true]. |
| AC-S8-01 picker and axles (2), AC-S8-03 Just enough, Sturdy and Starter (3) | “monster-truck entry” expected undefined to be defined. |
| AC-S8-01 fall | Expected “The monster-truck fell into the gap.” to be “The monster truck fell into the gap.” |
| AC-S8-01 event | Expected the earthquake explanation to contain “while the bridge was carrying the monster truck”. Received “monster-truck”. |
| AC-S8-05 colours (6) | Expected undefined to match the mint body and pale bolt look. Reserved, feedback, fleet, deuteranopia and protanopia each reported “monster-truck look” expected undefined to be defined. |
| AC-S8-04 Free build, saved Build, framing and AC-S8-05 live/ghost, FA, Compare (6) | “Heavy truck followed by Monster truck” received truck-convoy in slot four. |
| AC-S8-04 saved Destroy it and starter traffic (2) | “Sandbox offers Destroy it” and “Sandbox offers Destroy it (sandbox-destroy)” expected true, received false. |
| AC-S8-04 fit (3 per toolbar) | “room for at least the approved fallback” expected ≤102.5, ≤112.5, ≤112.5 px. Received 124, 128, 128 on main and 134, 149, 149 on the toolbar branch. |
| AC-S8-06 | “fixture check: a build with "monster-truck"” expected true, received false. |
| Patched AC-M5-20, AC-M18-22, AC-M18-23 | Deep equality expected the extra option, appended vehicle ID and inserted choice respectively. Only these three lists failed. |

The patch applied cleanly in a throwaway copy. The toolbar rerun merged `c6fbd342f745dc86c83171c89f434e38ebbb58a4` into the tested revision there, producing local merge `e0271f71c23e5be60ef97745d9f8188c3af3c206`. Neither change entered this branch.

In another throwaway copy, enabling a campaign picker, changing car mass and wagon colour, and appending whitespace to each fingerprint file triggered all six AC-S8-02 guards, including the complete level digest. The unchanged label check passed (7 run, 1 passed, 6 deliberate failures, 0 skipped). The clean run checked both packs, every stored run and reference outcome, both fingerprint files, the five existing vehicles and their looks.
