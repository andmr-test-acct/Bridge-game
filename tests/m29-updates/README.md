# M29: changes to earlier tests

The approved M29 revisions break some earlier tests. Apply each patch when its part is built:

    git apply --3way tests/m29-updates/sliceA.patch   # Part A, the Akashi card
    git apply --3way tests/m29-updates/sliceB.patch   # Part B, the Golden Gate

Changes are marked "M29 revision" (in s08, the comment the sandbox coordinator asked for).

| Patch | File (under tests/acceptance/) | For | What changes |
|---|---|---|---|
| A | m18/m18d2-suspension-level.test.ts | AC-M18-41 (AC-M29-01) | The card is the Akashi Kaikyo Bridge: title, facts, link and the "why" pattern |
| A | s08/baseline.json | AC-S8-02 (AC-M29-01) | Suspension's second value only; `1271e3ef` and everything else stay |
| A | s08/campaign.test.ts | AC-S8-02 | One comment: "Revised 2026-12-30 (M29: Suspension's card only; user approved M29)" |
| B | m26/discover.spec.ts | AC-M26-03 (AC-M29-04) | Four cards, the Golden Gate last |
| B | m28/bridges.spec.ts | AC-M28-01 (AC-M29-04) | Four cards wherever they're counted or listed |
| B | m28/bridges.test.ts | AC-M28-01 (AC-M29-04) | `BRIDGES` has four, the Golden Gate last |

The sandbox coordinator agreed to the AC-S8-02 change (2026-12-30): `hashes*.json` stay as they are.
