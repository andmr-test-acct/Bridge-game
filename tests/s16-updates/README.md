# S16 build only

From the repository root run `git apply --3way tests/s16-updates/earlier-tests.patch` after building the button. Then run S4.

- `tests/acceptance/s04/cards.spec.ts`, AC-S4-07: on the four held and held-extreme rows, "Try a truck" comes after the main button.

No other approved test lists the held cards' buttons exactly (S5, S7, S9, S11, S13 and S15 read the first button or one by ID). The approved criteria revision dated 2026-12-29 (AC-S4-07) applies from the S16 build.
