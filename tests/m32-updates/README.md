# M32's changes to earlier tests

Apply when the build starts, from the repo root: `git apply --3way tests/m32-updates/slice1.patch`. Each changed place is marked "M32 revision". Every change passes both before and after M32 (the two size tests simply lose their growth limit).

| File | For | What changes |
|---|---|---|
| `tests/acceptance/m13/cards.spec.ts` | AC-M32-03 | Why's text contains the plain lead; the estimate's count may follow |
| `tests/acceptance/m23/fix-words.test.ts` | AC-M32-03 | The same, for every card: the "Estimate:" sentence is left out before comparing |
| `tests/acceptance/m23/clear-hints.test.ts` | AC-M32-03 | "5 of your 23 pieces" reads like a count of hints to its pattern, so the sentence is left out first |
| `tests/acceptance/m23/clear-result.spec.ts` | AC-M32-04 | A pass may be as much taller than recorded as the forces line is, when it shows: one row, or two for the support line (AC-M23-58) |
| `tests/acceptance/m30/size.spec.ts`, `tests/acceptance/m31/size.spec.ts` | AC-M32-09 | Both have merged, so their growth limits go; the overall limit stays. M32's code would break them |

Not changed, though they can fail while M32 is being built. They guard real limits:

- `tests/acceptance/m20/win-panel.spec.ts` (iPad, a pass with help) and `tests/acceptance/m08/touch.spec.ts`: with "Hints used" under the buttons and the note about help there too, the panel scrolls by 12 to 15 px, or the hints are cut off.
- `tests/acceptance/m23/forces-strip.spec.ts`: each link's own box is at least 44 px by touch, and the strip must not scroll or grow.
- `tests/acceptance/m13/unstable-warning.spec.ts`: the link isn't inside the element that holds `forces-title` and `forces-text`.
- `tests/acceptance/m23/fix-strip.spec.ts`: "What does this mean?" isn't inside Help me fix it's read-out (`aria-live`) words, and Why doesn't scroll.
- `tests/unit/ui/analysis-panel.test.ts`: its fake DOM has no `classList`.
- `tests/unit/tools/ci-workflow.test.ts`: fails until `ci.yml` has M32 in a group.
