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
