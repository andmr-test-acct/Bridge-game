# S20 build only

**Approved by the user, 2026-12-30** (these are approved tests). Apply it when building S20, not before. From the repository root run `git apply --check tests/s20-updates/earlier-tests.patch`, then `git apply tests/s20-updates/earlier-tests.patch`. Then run the files it changes, and S20's.

Made and checked 2026-12-30 on a rough version on top of M32 (e44f8aa): all the changed files and S20's tests passed (320). Every change follows from S20's approved rules:

- **Help is shown where it used to be hidden:** M23 `s2-help` and `toolbar-places`, M20 `toolbar-places` (Create); M26, M28, M29 (famous bridges); S4 `edit` (Edit).
- **Help is in the Tab order:** S4 `access`, S5, S9, S10, S11, S17 (Destroy it's top bar, before Menu) and S12 (Create's toolbar, before Force Analysis).
- **Destroy it's top bar list has Help:** S4 `routes`.

Nothing else changes: no positions, sizes or limits.

No earlier test changes apply during the tests phase.

## m13-help-button.patch: not approved yet
Found by PR #195's full CI. AC-M13-03 compares where the toolbar's buttons are in a level and in Create. Create now has Help, one Hint-width to
the left of where a level has it (Create has no Hint), so the test must leave Help out of that comparison, as it already does Force Analysis.
**Apply only after the user says yes.** The same run found View 25 px out of place at 1280: fixed in `src/ui/styles.css`, no test change.

