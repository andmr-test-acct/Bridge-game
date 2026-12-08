# Updated tests for M14

These are full replacement copies of earlier milestones' tests, revised for M14's behaviour (`docs/acceptance/M14-visual-polish.md`, "Earlier criteria this revises"). They describe M14, so they fail on code without it. The test runners don't pick up this folder, so it can't break CI. The M14 build swaps each file in when it builds the behaviour it covers.

The base for each copy is the file on `main` at `2eccf52`. Each copy carries a dated note: "Revised 2026-12-08 for AC-M14-NN".

## Swapping a file in

Each copy mirrors its target path under `tests/`, with its relative imports one level deeper. When you move it, take that level back out:

```sh
f=acceptance/m08/guide.spec.ts
sed -e "s#'\.\./\.\./\.\./\.\./src/#'../../../src/#g" -e "s#'\.\./\.\./\.\./support/#'../../support/#g" \
    tests/m14-updates/$f > tests/$f
```

## Swapped in so far
- **M14a (merged 2026-12-08, PR #26):** `acceptance/m08/guide.spec.ts`. Its copy here is now the same as the live test; don't swap it in again.

## The files

| File | For | What changes |
|---|---|---|
| `acceptance/m08/guide.spec.ts` | AC-M14-08 (revises AC-M8-13) | Each guide member's colour is the guide colour: the road's dash is `#7a8090`, the others their material's (new) colour. The on-top pixel test samples your own road member's drawn pixel, checked against an empty scene, instead of the road's flat fill. Checked 2026-12-08 on `claude/bridge-m14a-build`: 15 of 15 pass (the current file fails 5 there). |
