# S7a: changes to earlier tests

S4, S5 and S6's browser tests run in CI, and S7a's changes to them need the build. So they wait here as a patch. The S7a build applies
it in its own commit (`git apply --3way tests/s7a-updates/earlier-tests.patch`) and deletes this folder. The originals aren't edited.

| File | For | What changes |
|---|---|---|
| `acceptance/s04/routes.spec.ts` | AC-S4-02 | "starter edits survive Put it back but disappear on leave": after Back, press Leave |
| `acceptance/s04/routes.spec.ts` | AC-S4-01 | "third choice…": the starter's top bar has Back, the bridge's name, Save a copy and Menu |
| `acceptance/s04/access.spec.ts` | AC-S4-09 | keyboard order: Save a copy comes between the bridge's name and Menu |
| `acceptance/s05/access.spec.ts` | AC-S5-12 | the same keyboard order, with the monster's controls |
| `acceptance/s06/rows.spec.ts` | AC-S6-02 | the starter row's line says "save a copy", not "Changes aren't kept" |

The criteria's "Approved criteria this touches" table lists AC-S4-01, AC-S4-02 and AC-S6-02 only. The top bar's button list and the two
keyboard orders follow from AC-S7-03's "Save a copy sits in the top bar", and are **to be confirmed by the user** (AC-S4-09, AC-S5-12).
The keyboard order assumes Save a copy follows the bridge's name in the page, as it sits beside the tag.
