# M13 acceptance tests: check against main (062400b)

Checked 2026-12-01 in a scratchpad worktree of origin/main (062400b, includes M11). No test or criterion was changed.
M13 is not in `tests/milestones.json`, so the runners skip these tests; they were run by path.

## Result

- Logic (`tests/acceptance/m13/*.test.ts`): 57 tests, 50 fail, 7 pass. 3 s.
- Browser (`tests/acceptance/m13/*.spec.ts`, `BRIDGE_FAST_FAIL=1`, build included): 71 tests, all fail (about 6.5 min including the build; 14 of them wait out the 20 s test timeout on a missing control).
- No import, helper or fixture errors; `tsc --noEmit` shows nothing for the m13 files.

## Per criterion

(a) fails for the right reason, (b) wrong reason, (c) passes already.

| ID | Status | Why / what fails |
|---|---|---|
| 01 | a | `getLayout` not a function; result panel still tinted (`result-backdrop`, rgba .18) |
| 02 | a | `getLayout` missing |
| 03 | a | Cancel has no slot of its own (zero-size while hidden); HUD test needs `getLayout` |
| 04 | a | `level-title` text, `result-level` / `result-status` missing |
| 05 | a | `left-rail` and `hint-more` missing (the two hint-panel tests time out on `left-rail`) |
| 06 | a | opens on saved material, not Road; level 1 note lacks new text |
| 07 | a | `getEditor().chain` undefined; no chaining |
| 08 | a | logic: K not attached on `buyPier`; browser: message differs |
| 09 | a | note and hint text, Delete label, sold message differ |
| 10 | a | logic: `clear({keepRoad})` ignored (but the `keepRoad:false` test passes, as intended: it is today's Clear); browser: `clear-confirm-everything` / `-structure` missing |
| 11 | a | `getDrawOrder` missing |
| 12 | a | `playOnSeconds` missing; runs stop at +180, not +60/+120; longest run 3,780 not 3,720. One logic test passes already (see c) |
| 13 | a | `getResultScene` missing |
| 14 | a | button order, primary, compact result panel missing |
| 15 | a | "Not played yet", `level-select-key` missing |
| 16 | a | `analysis-mode-scaled/capacity` missing (3 tests; two time out waiting for the toggle) |
| 17 | a | `getLayout` missing; `getDrawnLabels` has no `kind: 'force'` (fixture check on force labels fails first, which is the missing hook feature) |
| 18 | a | `compare-row[data-member]` missing; slider still shown on Worst case; no materials-diff line |
| 19 | a | plain leads and `card.physics` missing (all rows). `AC-M13-19: the level-aware fix on Cable stays itself` passes (c, regression guard) |
| 20 | a | no `not-road` variant (a real gap stays `gap` passes: regression guard) |
| 21 | a | `result-level` missing; `user-select` still none on the level note |
| 22 | a | guide stays on after Load into editor |
| 23 | c | all 3 tests pass: they are "nothing else changes" guards (SimResult equals the M11 recording; old saves load). They can only fail if M13 breaks something, so passing now is correct. The M11 recording matches main |
| 24 | a | `getLayout` missing; result panel compact attribute; chain by touch |

Counts: (a) 22, (b) 0, (c) 1 (AC-M13-23). Test-level passes inside (a) criteria: 5 logic tests
(AC-M13-08 fixture check, AC-M13-10 keepRoad:false, AC-M13-12 breaks test, AC-M13-19 cable fix, AC-M13-20 real gap), all intended guards except the weak one below.

## Weak spot (c)

`play-on.test.ts` "AC-M13-12: breaks during the shorter play-on are still marked..." passes today. Its bound (marks no later than resultFrame + 120) holds on the current 180-frame run because no mark falls between +121 and +180 in that fixture. It would catch a bug only if a mark landed after +120. Suggested: also assert `s.sim.frameIndex === resultFrame + 120` is covered elsewhere (it is, in the neighbouring test), so this is acceptable; no change needed unless you want a fixture with a late break.

## Support files and fixtures against main

- `tests/support/hook-m13.ts`, `m13-browser.ts`, `cards-m13.ts`: import only modules that exist on main (`hook`, `hook-m07`, `hook-m09`, `level-by-id`, `help`, `game`, `diagnosis`, `repo`); type-check clean. The hook methods they call are the ones M13 must add (listed above).
- Level IDs used: all ten exist on main (first-crossing, soft-ground, river-crossing, wider-gap, stronger-stuff, cable-stays, marsh, heavy-river, the-canyon, last-crossing). Diagnosis fixture names resolve.
- `tests/fixtures/m13/m9-cards.json`: re-derived with `diagnose(cardInput(row))` on main for every row except `left-road-not-road` (no recording by design): title, what, why, fixes, seeIt and rule/variant all equal. M9 card text is unchanged by M11.
- `tests/fixtures/m13/m11-results.json`: AC-M13-23 compares against it and passes.
- Plain-lead text for rules is checked word for word against the criteria's table only when M13 exists; today the diagnosis output differs, as expected.

## `tests/m13-updates/` against main

19 replacement copies. After the README's path rewrite (acceptance pair for `acceptance/…`, e2e pair for `e2e/…`) every diff against main's copy is a dated "Revised … for AC-M13-NN" change. No unintended drift: nothing outside the changes listed in the README table. Import additions are only `hook-m13`, `hook-m07` (`simM7`, `resultScene`) and `showGuide`, which exists in `tests/support/help.ts` on main. Note: apply the rewrite pairs separately (the README says so); applying all four to one file gives false import diffs.
Not run here (they describe M13 behaviour and would fail on main).
`tests/support/game.ts` on main already has the Esc-after-placement change in `placeMember` that the README describes.

## Proposed fixes (for approval)

1. None needed for (b): there are none.
2. Optional: strengthen the weak AC-M13-12 breaks test with a fixture that has a break inside the last second of play-on.
3. Optional: once M13 starts, add `M13: planned` handling as usual; the runner currently skips the folder.
