# M30's changes to earlier tests

Apply when the build starts, from the repo root: `git apply --3way tests/m30-updates/slice1.patch`. Each changed place is marked "M30 revision" (JSON files can't be).

| File | For | What changes |
|---|---|---|
| `tests/fixtures/m23/words.json` | AC-M30-01, 02, 04, 05 | A `forces` tab name; three new How to build entries; the materials' new words; Cancel, Levels, Normal or Slow-mo (was Speed) and Force Analysis |
| `tests/fixtures/m23/clear-words.json` | AC-M30-04 | Steel's words |
| `tests/fixtures/m23/forces-words.json` | AC-M30-07 | The How hard? key: red first, and "Far from its limit" |
| `tests/fixtures/m13/m9-cards.json`, `tests/fixtures/m18/diagnosis-baseline.json`, `tests/support/cards-m13.ts` | AC-M30-08 | The buckling card's Why and physics |
| `tests/acceptance/m09/cards.test.ts`, `tests/acceptance/m13/cards.test.ts` | AC-M30-08 | Key phrase "The longer a strut is", not "∝ 1/L²" |
| `tests/acceptance/m23/clear-help.test.ts` | AC-M30-02, 04 | Ten build tips; a maximum length isn't a word about where steel goes |
| `tests/acceptance/m23/clear-help.spec.ts` | AC-M30-01, 05 | The forces tab replaces Demos; the key after "Select" with a mouse |
| `tests/acceptance/m23/s2-finding.test.ts` | AC-M30-01, 05 | Demos' tab words no longer pinned; button rows compared without pinning their column, "Other keys" or "(G)" |
| `tests/acceptance/m23/s2-help.spec.ts` | AC-M30-01, 02, 03, 05 | Tabs; new build entries with Demos before Moving around; Demos' buttons on How to build; Levels and Cancel explained |
| `tests/acceptance/m23/support/page.ts` | AC-M30-03 | The contract comment's test IDs |

Unchanged and still passing: `tests/acceptance/m24/help.*`.
