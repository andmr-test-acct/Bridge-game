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

## slice2: AC-M19-01, 02, 03, 06 and 08

Filled in later. A file that also has a slice1 copy above gets a slice2 copy based on that one.
