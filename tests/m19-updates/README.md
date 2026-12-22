# M19a: replacement copies of earlier tests

Each file sits at its target path under `tests/`, with that path's relative imports, so swapping it in is a plain copy. Changed lines are marked `// M19a revision`, and each file's first line says what changed. The originals aren't edited until the slice is built.

## slice1: AC-M19-04 and AC-M19-05 (levels open on Grid 0.5 m; Lay road in the editor)

Swap in with: `cp -r tests/m19-updates/slice1/. tests/`

All of them change for AC-M19-04. AC-M19-05 changes no earlier test. None needs Erase or removes Delete.

| File | For | What changes |
|---|---|---|
| `support/ui-only.ts` | AC-M19-04 | `clickDesign` presses `grid-size` until it reads "Grid 0.5 m", instead of once |
| `acceptance/m03/editing.spec.ts` | AC-M19-04 | AC-M3-16's cycle starts at 0.5 m; reaches 0.25 m by reading the label |
| `acceptance/m03/placing.spec.ts` | AC-M19-04 | AC-M3-02 reaches 0.25 m by reading the label |
| `acceptance/m08/guide.spec.ts` | AC-M19-04 | two AC-M8-14 tests set the 1 m grid first |
| `acceptance/m12/layout.spec.ts` | AC-M19-04 | AC-M12-19: one tap of `grid-size` now gives 0.25 m |
| `acceptance/m12/snapping.test.ts` | AC-M19-04 | tests that need 0.25 m or 1 m set it |
| `acceptance/m14/scenery.spec.ts` | AC-M19-04 | AC-M14-24 walks the sizes from 0.5 m |
| `acceptance/m16/pier-taps.test.ts` | AC-M19-04 | one AC-M16-11 test sets the 1 m grid |
| `acceptance/m18/stone-arch-grid.test.ts` | AC-M19-04 | 1 m levels and odd spacings open on 0.5 m |
| `acceptance/m18/size.spec.ts`, `size-m18a2.spec.ts` | AC-M19-08's target | 346,500 becomes 348,663 bytes (main measured 345,663 + 3,000; the user agreed, 2026-12-22) |

Three unit and integration tests also assume the 1 m opening. They aren't approved tests, so the build updates them:

- `tests/integration/builder-input.test.ts`: "keyboard: undo/redo shortcuts, tool and toggle keys"
- `tests/integration/hints-guide.test.ts`: "ends a member exactly on a guide joint within the radius while the guide is drawn, and on the grid otherwise"
- `tests/unit/testing/test-hook.test.ts`: "reports the design with member lengths, the editor state and cost"

The build also has to put the opening size back on a new visit (`Builder.newVisit`): reopening the same level reuses its Builder.

## slice2: AC-M19-01, 02, 03, 06 and 08 (Delete goes; Erase, Lay road and the new note wording arrive)

Swap in after slice1, with: `cp -r tests/m19-updates/slice2/. tests/`

Files marked * also have a slice1 copy; their slice2 copy is based on it.

| File | For | What changes |
|---|---|---|
| `acceptance/m03/editing.spec.ts` * | AC-M19-03 | AC-M3-24: the Erase tool replaces the Delete button |
| `acceptance/m06/pier-note.spec.ts` | AC-M19-03 | the note's wording (not in the criteria's list) |
| `acceptance/m09/pier-select.spec.ts` | AC-M19-01, 03 | the pier is sold by Erase, not the Delete button |
| `acceptance/m12/layout.spec.ts` * | AC-M19-03 | AC-M12-19: Delete's on-screen control is Erase |
| `acceptance/m12/touch-ui.spec.ts` | AC-M19-01 | AC-M12-16: the member is removed with Erase |
| `acceptance/m13/building.spec.ts` | AC-M19-03 | the note's wording; the pier sold with Erase, no "Sell pier" label (the frozen river's hint check is unchanged) |
| `acceptance/m13/layout.spec.ts` | AC-M19-08 | AC-M13-03: no "Delete's label" case; "Erase on" added; still checks every level |
| `acceptance/m14/chrome-icons.spec.ts` | AC-M19-03 | AC-M14-33: the Delete button's recorded tooltip is skipped (not in the criteria's list) |
| `acceptance/m16/pier-taps.spec.ts` | AC-M19-03 | AC-M16-12: each pier sold with Erase takes its own price off, in place of the "Sell pier" label |
| `acceptance/m16/price-rule.test.ts` | AC-M19-03 | AC-M16-08: the note's wording (not in the criteria's list) |
| `acceptance/m18/b3-viaduct-piers-touch.spec.ts` | AC-M19-03 | AC-M18-53: sold with Erase |
| `acceptance/m18/stone-viaduct-touch.spec.ts` | AC-M19-03 | AC-M18-20: sold with Erase |
| `e2e/wf01-editing.spec.ts` | AC-M19-01 | the journey also erases one member, undone and redone with the session; the keyboard deletion is kept |
| `e2e/wf02-analyse.spec.ts` | AC-M19-03 | the hanger is deleted with the Delete key (not Erase, which M19b turns off while Force Analysis is open) |
| `e2e/wf12-tablet.spec.ts` | AC-M19-01, 03 | the hanger is deleted by an Erase tap; a free joint and its members by a 0.5 s press and hold, then undone |

Listed in the criteria but not changed, because nothing in them breaks: `m09/why.spec.ts`, `m14/scenery-cache.spec.ts`, `m16/several-piers.test.ts` (only a comment names the Sell label), `m18/stone-arch-touch.spec.ts`. The copies under `m13-updates`, `m14-updates` and `m18-updates` are records and aren't run.

One unit test isn't an approved test, so the build updates it: `tests/unit/ui/level-note.test.ts` (the note's wording). The size target in the slice1 copies of `m18/size*.spec.ts` also holds for slice 2.

The build also adds `'erase'` to `getEditor().tool` in `tests/support/hook.ts` (and can merge in `hook-m19.ts`): until then `npm run typecheck` fails in `tests/unit/testing/test-hook.test.ts`.

## slice3: AC-M19-07 (random edit sequences)

No earlier test changes. It needs only slice 1's `Editor.layRoad()`.

## slice4: M19b1 (AC-M19-10 to 15: plain-English hints, the two road cards, Force Analysis, size)

Swap in with: `cp -r tests/m19-updates/slice4/. tests/` (slices 1 to 3 are already in `tests/`; slice4 is based on those files).

| File | For | What changes |
|---|---|---|
| `acceptance/m04/analysis-view.spec.ts` | AC-M19-14 | AC-M4-13: the tooltip says "pulled", "squeezed" or "loose", not the state's name |
| `acceptance/m04/clarity.spec.ts` | AC-M19-14 | AC-M4-21: chooses Scaled first, which is no longer the default |
| `acceptance/m08/touch.spec.ts` | AC-M19-11 | AC-M8-20: the panel can scroll with "Why?" in it, so each control is scrolled into view, then measured; "Why?" is measured too |
| `acceptance/m10/levels.test.ts` | AC-M19-10 | AC-M10-17: "32 kN" is in hint 1's Why, not hint 2 |
| `acceptance/m13/analysis.spec.ts` | AC-M19-14 | AC-M13-16: Scaled is chosen, not assumed; a reload gives % of capacity |
| `acceptance/m13/building.spec.ts` | AC-M19-10 | AC-M13-06: First crossing's new description |
| `acceptance/m14/chrome-panels.spec.ts` | AC-M19-10, 11 | AC-M14-30: plays First crossing with its old words (`fixtures/m19/before-first-crossing.json`); in the failed-test states the level note's height isn't compared |
| `acceptance/m14/nothing-else-changes.test.ts` | AC-M19-12 | AC-M14-28: First crossing's road-only attempt has the bare-road card |
| `acceptance/m15/soft-ground.test.ts` | AC-M19-10 | AC-M15-06: no kN figure in the hints; "lower supports" |
| `acceptance/m18/stone-cards-unchanged.test.ts` | AC-M19-12 | AC-M18-12: the same road-only card |
| `acceptance/m18/stone-look.spec.ts` | AC-M19-14 | AC-M18-11: the legend and tooltip words (the stone line is unchanged) |
| `acceptance/m18/size.spec.ts`, `size-m18a2.spec.ts`, `acceptance/m19/size-m19a.spec.ts` | AC-M19-15 | the target is 353,338 bytes |

No unit, integration or E2E test needed a change when tried against a throwaway prototype of M19b1. The criteria also named `wf02`, `wf04`, `wf07`, `wf08`, the M8 hint tests, `m11/levels`, `m16/rivers`, `m13/cards`, `m13/touch`, `m12/touch-ui`, `m14/look` and `m14/hints-show`; none of them breaks.

## slice5: to do after M19b1 merges (M19b2, the guided Level 1; AC-M19-17 to 21)

No copies yet. The guide shows on First crossing while it has no star and `bridge-game.guide` isn't `done`: it replaces the level note,
outlines controls and draws rings. Found by searching `tests/`, not yet run against a build. Base the copies on slice4's files.

**Fix in one place first.** Have the shared openers set `bridge-game.guide` = `done` (an init script, or a helper) unless the test is
about the guide: `tests/support/level-by-id.ts` (`startLevelById`), `loop.ts` (`openApp`, `startLevel`) and `m13-browser.ts` (`openAt`).
`support/help.ts`'s `storage()` and `support/explain.ts`'s copy list every localStorage key, so the new key shows up in snapshots
(m07/opening, m09/saved compare before with after: a flag set before the first snapshot is harmless). The M19b2 specs need the guide,
so the shared setting must be opt-out for them (`tests/acceptance/m19/support/guide.ts` uses `openApp` and `startLevelById`).

**Read `level-note` on First crossing (will meet the guide):** `acceptance/m13/building.spec.ts` (AC-M13-06), `m13/cards.spec.ts`
(selectable text), `m13/layout.spec.ts` (AC-M13-05: the panel sits below the note), `m06/pier-note.spec.ts` (checks it's hidden on
other levels: probably fine), `m14/chrome-panels.spec.ts` (AC-M14-30, panel list and heights), `support/m13-browser.ts` (left-rail
panel list: add `guide-panel` if the layout checks should cover it).

**Open First crossing in a fresh browser without reading the note (layout, pictures or outlines may change):** `m06/flow`, `result`,
`saving`; `m07/opening`; `m08/*` (hints, touch: the guide takes height in the rail); `m09/explain`, `saved`, `touch`, `why`;
`m11/campaign`, `level-select`; `m13/analysis`, `layout`, `results`, `run-scene`, `touch`, `unstable-warning`; `m14/chrome-buttons`,
`chrome-dialogs`, `chrome-fit`, `effects`, `look`, `scenery*`, `stars-*`, `support/m14e-states.ts`; `m18/result-panel`, `toolbar`,
`hint-guide-line`; `m19/analysis-*`, `erase*`, `hint-rail`, `lay-road-button`, `toolbar-fit`; `e2e/wf04`, `wf05`, `wf06`, `wf08`,
`wf10`, `wf11`, `ui-only-view` (production builds: no hook, so set the key by init script).

**Size:** `acceptance/m19/size-m19b1.spec.ts` and slice4's `m18/size.spec.ts`, `size-m18a2.spec.ts`, `m19/size-m19a.spec.ts` hold the
file to 353,338 bytes. They need M19b2's figure (M19b1's measured size + 4,000). Set the same figure in
`acceptance/m19/size-m19b2.spec.ts` (`TARGET_M19B2`, now a provisional 357,338).

**Contract:** merge `tests/support/hook-m19b2.ts` (`getGuide()`) into `hook.ts`.
