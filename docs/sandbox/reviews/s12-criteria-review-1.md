# S12 criteria: review 1

Reviewed `1b710f04ee82e6f99ba2acecde490307f694b080` (27 December 2026). Verdict: **good; two must-fix items and two should-fix**. Codex fixes them in the criteria phase; then a recheck, then the user approves.

Checked against the code, and with a throwaway build that hides the figures in the free build: 10 toolbar, budget, result and sandbox spec files, 84 tests passed and 1 failed (finding 1). Nothing was committed.

## Must fix
1. **View must keep its place (AC-S12-01).** Hiding the fraction, meter and line without filling their space moves View and the grid-size control: `AC-M20-19` at 1024 × 768 fails ("the sandbox with car: grid-size x: 288, was 222"). The criteria keep AC-M23-79 unchanged, so say that the cost and Save a copy together take the space the budget took, and that nothing left of them moves. Name AC-M20-19 among the rechecks.
2. **The index-only failure can't be told apart today (AC-S12-05).** `store.create` returns `{ ok: false, reason }` both when the record fails and when only the list fails; the reason then starts "Could not save the list." The S7a form shows "Try again", and trying again says the name is taken. Say how the form knows the copy was written (for example a flag in the store's result, in `src/sandbox/`), and add it to the `[Logic]` checks. Say whether the starter's form (AC-S7-04) changes with it or stays.

## Should fix
3. **The warning for a name used on another site is new (AC-S12-02).** S7a's form has no such warning; AC-S1-25 covers Create and Rename only. Either drop it, or say it's new, whether the starter's form gets it too, and count its bytes.
4. **Question 3 should say what you give up.** Today's free build shows "$0 / $10,000", "$10,000 left · 0 members" and an over-budget warning. Say that all of these go, and that this makes the free build match the new door subtitle, "Unlimited spending".

## Fine
IDs and tags; reuse of `copyName` and `saveCopy`; the free build and campaign untouched; Carry on; the shelf; the size limit (3,000 bytes; about 10,000 are free). No level solutions are described.
