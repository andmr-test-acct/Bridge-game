# M33: changes to earlier tests

The build applies `slice1.patch` with `git apply --3way tests/m33-updates/slice1.patch`. Words only: no number, ID or step changes.

| File | For | What changes |
|---|---|---|
| `tests/acceptance/m04/fbd-loadcases.spec.ts` | AC-M33-01 (AC-M4-15) | The load cases' names |
| `tests/acceptance/m04/clarity.spec.ts` | AC-M33-02, 03 (AC-M4-20, M4-21) | What Whole crossing says (no step count, position or "most severe"); the scale line |
| `tests/acceptance/m05/anchors-worst-case.spec.ts` | AC-M33-02 (AC-M5-28, 29) | The hardest support or piece is given without its name |
| `tests/acceptance/m05/fbd-loads.spec.ts` | AC-M33-04 (AC-M5-26) | "Weight here"; the self-weight part's words |
| `tests/acceptance/m13/analysis.spec.ts` | AC-M33-03 (AC-M13-16, 18) | The scale and compare lines |
| `tests/acceptance/m23/forces-all.spec.ts` | AC-M33-06 (AC-M23-72) | The words the fixture check looks for |
| `tests/acceptance/m23/forces-strip.spec.ts` | AC-M33-02 (AC-M23-67) | Vehicle in one place's sentence |
| `tests/fixtures/m14e/titles.json` | AC-M33-06 | Force Analysis's tooltip (18 states) |
| `tests/fixtures/m23/forces-today.json` | AC-M33-01 to 05 (AC-M23-72) | The words. Every `numbers` fingerprint is unchanged |
| `tests/unit/ui/analysis-panel.test.ts` | AC-M33-02, 03 | The same words, in the unit test |

`forces-today.json` was rewritten from the old record by the criteria's word rules, not recorded from a build. `forces-all.spec.ts` compares it
with the finished build. If a word differs and the criteria are on the build's side, record it again with the command at the top of that
spec, and check that every `numbers` value is as before (`tests/acceptance/m33/words.test.ts` checks this against
`tests/fixtures/m33/forces-numbers.json`).

The fingerprints cover `getAnalysis()`'s data, so the build changes what's shown, not `fbd.loadTitle` or `fbd.loadParts[].label`.
