# M34: changes to earlier tests

The build applies `earlier-tests.patch` with `git apply --3way tests/m34-updates/earlier-tests.patch`. Words only: no test ID or step changes.
Every file changes for M34's wording (docs/acceptance/M34-one-name.md, "Older criteria this revises").

| File (under `tests/`) | For | What changes |
|---|---|---|
| `acceptance/m22/opening.test.ts` | AC-M34-06 | Saved bridges can't be used here |
| `acceptance/m22/size-m22.spec.ts` | AC-M34-06 | The same, in the build check |
| `unit/discover/discover.test.ts` | AC-M34-06 | The same |
| `acceptance/m26/discover.spec.ts` | AC-M34-01 | The Discover button's words, in the build check |
| `acceptance/m27/create-survive.spec.ts` | AC-M34-03 | My bridges |
| `acceptance/s01/finding.spec.ts` | AC-M34-03 | My bridges |
| `acceptance/s01/ui-create.spec.ts` | AC-M34-03 | Build progress stays the same (was a pattern with "campaign") |
| `acceptance/s01/ui-failures.spec.ts` | AC-M34-06 | The storage limit message |
| `acceptance/s02/access.spec.ts` | AC-M34-03 | My bridges |
| `acceptance/s02/routes.spec.ts` | AC-M34-03 | My bridges; Build progress stays the same |
| `acceptance/s02/win-panel.spec.ts` | AC-M34-05 | The result's button reads Create |
| `acceptance/s04/routes.spec.ts` | AC-M34-04 | The empty shelf |
| `acceptance/s06/carry-on.spec.ts` | AC-M34-03 | Carry on testing |
| `acceptance/s06/navigation.spec.ts` | AC-M34-03 | Carry on testing |
| `acceptance/s06/rows.spec.ts` | AC-M34-03 | Try in Survive |
| `acceptance/s06/screen.spec.ts` | AC-M34-03 | Build progress stays the same |
| `acceptance/s06/size.spec.ts` | AC-M34-03 | My bridges, Try in Survive |
| `acceptance/s06/support.ts` | AC-M34-03 | My bridges |
| `acceptance/s07/copy.test.ts` | AC-M34-06 | The storage limit message |
| `acceptance/s07/save.spec.ts` | AC-M34-03 | Carry on testing; Try in Survive |
| `acceptance/s12/failures.spec.ts` | AC-M34-06 | The 100-bridges message |
| `acceptance/s12/flow.spec.ts` | AC-M34-02,03 | The saved notice; Carry on testing |
| `acceptance/s12/form.spec.ts` | AC-M34-02 | The dialog's words and "My bridge copy N" (selection 0 to 16) |
| `acceptance/s12/size.spec.ts` | AC-M34-02 | The saved notice, in the build check |
| `acceptance/s14/copy.spec.ts` | AC-M34-02 | My bridge copy 1 |
| `acceptance/s15/choose.spec.ts` | AC-M34-03 | Try in Survive |
