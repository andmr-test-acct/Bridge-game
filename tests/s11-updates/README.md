# S11 revisions held for the build

The S4 and S5 criteria these change are built, so editing their tests now would break `main`'s CI (as in S7a). The S11 build applies them from the
repository root and commits them with its change:

```bash
git apply --3way tests/s11-updates/earlier-tests.patch
```

Checked with `git apply --check` at 55e6992, and run against a throwaway version of the change: all passed, apart from the size limit, which
that rough version went over.

| File | Criteria | What changes |
|---|---|---|
| `tests/acceptance/s04/shake.spec.ts` | AC-S4-05 | The row's order; "Put it back" is "Reset" |
| `tests/acceptance/s04/cards.spec.ts` | AC-S4-07 | The cards' button reads "Reset" |
| `tests/acceptance/s04/access.spec.ts` | AC-S4-09 | The keyboard order: the big button is last |
| `tests/acceptance/s05/access.spec.ts` | AC-S5-08, 12 | The row's order; the slider above the pair; Random in place of "Aim again" and New spot; keyboard order |
| `tests/acceptance/s05/room.spec.ts` | AC-S5-04, 09, 11 | Random turns aiming off; New spot is Random again; Aim stays through a change of bridge; Reset is greyed after Edit, so that test calls first |
| `tests/integration/sandbox/destroy-screen.test.ts` | (integration) | Aim again changes nothing; Random stays shown; the Disaster button may hold "▾" as words |

The other presses of `destroy-restore` (S1, S4's routes and access, S7) all come after a call, so they need no change.
