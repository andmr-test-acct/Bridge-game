# S6 revisions held for the build

The S6 build applies `earlier-tests.patch` from the repository root, in its own commit, then deletes this folder:

    git apply --check tests/s6-updates/earlier-tests.patch
    git apply --3way tests/s6-updates/earlier-tests.patch

**Base:** `origin/claude/s3-build-a` at `431bf1e` (main with S4 built). It does **not** apply to a main without S4. If S4 changes before it
merges, or S5 changes these files, refresh the patch. Checked again on `ed8f28fd` (S4 with main and its toolbar part): it applies, with
the same results.

**No S4 patch.** AC-S4-01 is reworded, but its tests are unchanged and pass with the doors (checked against a throwaway S6). AC-M22-05 is
wording only. (At `431bf1e` five AC-S4-08 Edit tests fail with or without this patch; on `ed8f28fd` all 76 S4 browser tests pass.)

Each changed place is marked "Revised 2026-12-26 (S6: …; the user agreed)".

| File | Criterion | What changes |
|---|---|---|
| `acceptance/s01/ui.ts` | AC-S1-14, 18, 19, 30 | `emptyList` matches the starter row's line, not "No remixes yet" |
| `acceptance/s01/finding.spec.ts` | AC-S1-30 | "Your bridges"; Remix a level beside the heading; Tab goes Build it, Destroy it, Remix a level, rows |
| `acceptance/s01/finding.spec.ts` | AC-S1-28 | The storage comparison leaves out `bridge-game.sandbox.last` |
| `acceptance/s01/ui-failures.spec.ts` | AC-S1-20 | The same, for the write and full failures |
| `acceptance/s02/routes.spec.ts` | AC-S2-01, 02, 04 | Build it's name and line; a door picture is allowed; "Your bridges" below the doors; row pictures; the starter after the last delete |
| `acceptance/s02/access.spec.ts` | AC-S2-06 | Tab order with the doors and Open a copy; doors side by side, then Remix a level on the heading's line |
| `acceptance/s02/navigation.spec.ts` | AC-S2-05 | After deleting the only save, focus goes to Open a copy |

`tests/integration/sandbox/remixes.test.ts` is the build's own test, not an approved one. Check it in the build.
