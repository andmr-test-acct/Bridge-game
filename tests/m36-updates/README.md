# M36: changes to done milestones' tests

Apply in the build with `git apply --3way tests/m36-updates/slice1.patch`. Both changes only loosen a check, so they pass before and after M36.

| File | Criterion | What changes |
|---|---|---|
| `tests/acceptance/s08/drawing.spec.ts` | AC-S8-04 | In Test and the replay the truck's rear may be off screen to the left. Its height, right side and labels are still checked, and the fallen truck must be wholly in view. |
| `tests/acceptance/s08/picker.spec.ts` | AC-S8-04 | In Destroy it the truck's rear may be off screen to the left. Its height and right side are still checked. |

No change for AC-M13-02 (its tests use the car on First crossing) or AC-S4-05 and AC-S4-09 (their tests drive the car).
