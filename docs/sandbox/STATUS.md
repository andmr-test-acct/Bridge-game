# Sandbox handoff · S7a tests · approved

26 December 2026 · `claude/s7a-tests` · approved by the user. Written by the Claude test-writer agent; no implementation. The milestone ID is `S7`.

- Tests: `tests/acceptance/s07/`, hook contract `tests/support/hook-s07.ts`, stub `src/sandbox/save-copy.ts` (the build replaces it).
- Earlier-test changes: `tests/s7a-updates/earlier-tests.patch`, applied by the build in its own commit.
- Before the merge of S8's tests: S7 logic 36 failed, 4 guards passed; the 61 browser tests failed; the patched earlier tests failed only the five revised ones; S1, S4 and S6 passed (666 of 666).
- Next: the S7a build (Codex).

---

# Sandbox handoff · S8 tests · second picker-width revision

**Approved by the user · 26 December 2026.** The coordinator merged `main` at `d3860df` (S5 and S6 built) into this branch for the tests PR. Next: the S8 build, once the tests are on `main`. The results below predate that merge.

26 December 2026 · `codex/s8-tests` · ready for Claude to review the branch tip. The final commit updates only this report. No PR or implementation. The [S6 handoff](https://github.com/andmr-test-acct/Bridge-game/blob/42b57b534c3b052db84ee9f09a2e914785b4db25/docs/sandbox/STATUS.md) remains available at the merged main revision.

| Revision | SHA |
| --- | --- |
| Reviewed S8 tip | `74a70c4b48c45ac6104b3d644f96d89aabf52431` |
| First revision of [criteria](../acceptance/S8-monster-truck.md) source | `cd5a57f64ac934f31061211b4779c6d869907f18` |
| Criteria copied unchanged, alone | `8896b8faeea74688855531b6dcb9607f6214d8a2` |
| Main with S4, toolbar and S6 tests | `42b57b534c3b052db84ee9f09a2e914785b4db25` |
| Merge keeping S4 and S6 in g, S5 in h and planned S8 in i | `8c89da2a4e5a44c4f57a8f63b80bd884183c31b4` |
| Picker checks and earlier-test patch | `7d720ddf95d94329f16d1e6401602aa27f563bfd` |
| [Previous S8 revision](../../tests/acceptance/s08/) including M23 wording digests | `c5715d865ad7ff1d409ec411290abce06ee624d1` |

## AC-S8-04 · second revision

The approved [criteria](../acceptance/S8-monster-truck.md) from `6a42ede7b5cc152b3fa6d0b97c16b9453b99f129` were copied unchanged in `a5ff011cee3783b72f918acaa07289ed78bbd828` alone. The [fit test](../../tests/acceptance/s08/picker.spec.ts) changed only its two expected widths. Tested local `c83474e4cfc5b862f28940ee18219d2a36e4927b` and verified the identical tree on GitHub at `c3839dcedeceea9de71551505014f18cefd77948`.

| Command | Run | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| `npx playwright test tests/acceptance/s08/ --project acceptance` | 14 | 1 | 13 | 0 |
| `npm run lint` | 1 | 1 | 0 | 0 |

The campaign picker guard passed. All 13 failures reached assertions. Eight cases expected the missing truck after Heavy truck, four reported the width and label failures below, and the single-file check expected the truck ID. The game and styles are unchanged. The build still needs to verify the new widths in play, including on a real iPad.

## Findings for the build

**Both Destroy it tests reach the real S4 Edit picker.** The saved bridge opens from the shelf. The starter opens in its own test. Both fail “Heavy truck followed by Monster truck”. Expected slot four to be `monster-truck`, “Monster truck (8.2 t)”. Received `truck-convoy`, “Two trucks (convoy)”. The tests cannot yet exercise saving the truck, reopening after reload, or Shake it traffic and framing.

**Use 172 px on touch and 190 px on laptops** with the full label “Monster truck (8.2 t)”. Each fit case measures the selected text inside the real Chromium control with DejaVu Sans, the fake clock and DPR 1.

| View | Expected picker width | Actual width | Bar height |
| --- | ---: | ---: | ---: |
| 1024 × 768 touch | 172 | 102 | 104 |
| 1180 × 820 touch | 172 | 102 | 104 |
| 1280 × 720 | 190 | 112 | 84 |
| 1366 × 768 | 190 | 112 | 84 |

All dimensions are CSS pixels. Truck, Heavy truck, Two trucks and Train still clip at the current widths. No overlap, movement or bar-height assertion failed. Repeat AC-M23-77 through 91 and full CI for the core table during the build.

The [earlier-test patch](../../tests/s8-updates/README.md) still applies cleanly. The M5 option list, core label assertion and browser tests now require the full label. Apply the patch in a separate build commit and remove its folder. The build owns the vehicle unit expectations. Recheck the player pane's Compare drawing and replay-start framing flagged in review 1. Share the smallest-scale compressed DPR 2 screenshot before finishing the build. [AC-S8-07](../../tests/acceptance/s08/manual.md) remains a checklist only.

## Previous verification · first revision

The GitHub connector published the commits with verified matching trees. S8 ran again on c5715d86. The CI-mode regression and repository commands used local `60c66a5619faec63a19d23ff996a158b56d6b96f`, the same tree as 7d720ddf. The subsequent change affects only the planned S8 campaign test and its baseline. The first logic run on that earlier tree had 16 passes and 18 failures. Five complete-level digests differed after the merge. Comparing the five JSON files to 15fd375a verified the only changes were M23 wording using “stretched”. The follow-up refreshed those five expectations, preserving every scenario hash, vehicle, look and both fingerprint files. All campaign guards now pass.

| Command or check | Run | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| `npm run acceptance:logic -- tests/acceptance/s08/` | 34 | 17 | 17 | 0 |
| `npx playwright test tests/acceptance/s08/ --project acceptance` | 14 | 1 | 13 | 0 |
| S8-specific TypeScript including src and the hook | 1 | 1 | 0 | 0 |
| `sh tests/acceptance/s08/compare-size.sh` | 1 | 1 | 0 | 0 |
| `CI=true npm run -s test:acceptance -- --only M5,M14,M18,M23` | 1,455 | 1,455 | 0 | 0 |
| `npm run lint` | 1 | 1 | 0 | 0 |
| `npm run typecheck` | 1 | 1 | 0 | 0 |
| `npm test` | 881 | 881 | 0 | 0 |
| `npm run trace` | 1 | 1 | 0 | 0 |

CI mode finished in 26m 25s. M5 passed 48 logic and 17 browser tests, M14 passed 181 and 103, M18 passed 261 and 80, M23 passed 476 and 289. Counts include the selected built criteria. Trace found all six automated criteria and one manual checklist. Repository typecheck excludes planned milestones, so S8 also ran separately through TypeScript.

Single checks count command exits. Both size archives were 507,408 bytes, growth 0 of 1,500 with an overall cap of 531,000. The separate inclusion assertion fails until the game contains the truck. Chromium 153 came from @sparticuz/chromium with local fontconfig selecting DejaVu Sans. The local tsx launcher used node --import tsx because the CLI socket was denied. Neither workaround changes tracked files.

## Previous assertion evidence · first revision

All tests collected. Repeated failures are grouped below.

| Check | Failure |
| --- | --- |
| AC-S8-01 ID sequence and choice sequence (2) | Expected five entries to deeply equal six. Missing monster-truck after wagon in IDs and after heavy-truck in choices. |
| AC-S8-01 vehicle data | Expected undefined to strictly equal the monster-truck entry with mass 8200 and two half-load axles. |
| AC-S8-01 recognition | Expected [false, false] to deeply equal [true, true]. |
| AC-S8-01 picker and axles (2), AC-S8-03 Just enough, Sturdy and Starter (3) | “monster-truck entry” expected undefined to be defined. |
| AC-S8-01 fall | Expected “The monster-truck fell into the gap.” to be “The monster truck fell into the gap.” |
| AC-S8-01 event | Expected the earthquake explanation to contain “while the bridge was carrying the monster truck”. Received “monster-truck”. |
| AC-S8-05 colours (6) | Expected undefined to match the mint body and pale bolt look. Reserved, feedback, fleet, deuteranopia and protanopia each reported “monster-truck look” expected undefined to be defined. |
| AC-S8-04 Free build, saved Build, both Destroy it tests and framing, AC-S8-05 live/ghost, FA and Compare (8) | “Heavy truck followed by Monster truck” received the convoy in slot four. |
| AC-S8-04 fit (4) | “picker width in CSS pixels” expected [152] or [168], received [102] or [112]. “clipped native labels” expected none, received four per size. Expected six options, received five. No overlap, height or movement assertion failed. |
| AC-S8-06 | “fixture check: a build with "monster-truck"” expected true, received false. |

## Heavy-truck probe evidence

On the original tested S8 revision 437b0e6b, export DEFAULT_LEVEL with vehicles set to the heavy truck alone. Run `npm run probe -- --level-file <site> --design tests/fixtures/sandbox/monster-<name>.json` at normal mass and with `--heavier 1.05` and `--heavier 1.1`. All six commands completed. These multipliers keep the heavy truck's axle layout.

| Design | Cost | Normal | 1.05× | 1.1× |
| --- | ---: | --- | --- | --- |
| just-enough | $5,966 | win (reached_goal) after 6.52 s | win (reached_goal) after 6.52 s | lose (vehicle_fell) after 3.58 s |
| sturdy | $5,446 | win (reached_goal) after 6.5 s | win (reached_goal) after 6.5 s | win (reached_goal) after 6.5 s |
