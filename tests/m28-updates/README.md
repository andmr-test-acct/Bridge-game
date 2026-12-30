# M28: changes to earlier tests

The approved revisions to AC-M26-03 and 04 (three bridges, nothing "Coming soon") break M26's browser tests.
Apply when slice A is built:

    git apply --3way tests/m28-updates/sliceA.patch

Changes are marked "M28 revision".

| File (under tests/) | For | What changes |
|---|---|---|
| acceptance/m26/discover.spec.ts | AC-M26-02, 03, 04 | Three cards (Sydney, Brooklyn, Sea Link); no `discover-soon`; the test's title |
| acceptance/m26/discover.spec.ts | AC-M26-05, 11, 13 (and every test that opens Sydney) | Sydney's card is found by its name, since `discover-card` now matches three |

AC-M26-12's revision needs no test change: the whole Sydney bridge still shows "Highest stress 60%". The new words are
covered by AC-M28-05.

## Play-test: more vehicles (2026-12-30)

All three bridges offer every vehicle choice except the train (revises AC-M28-04 and AC-M26-11). Apply after
`sliceA.patch`:

    git apply --3way tests/m28-updates/vehicles.patch

| File (under tests/) | For | What changes |
|---|---|---|
| acceptance/m26/discover.spec.ts | AC-M26-11 | The picker offers car, truck, heavy truck, monster truck and convoy |
