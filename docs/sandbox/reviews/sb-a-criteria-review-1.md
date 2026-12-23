# Review 1: S1 slice (a) criteria

**Reviewed:** `codex/sb-a-criteria` at `175799e6033209c322500caa792836e4cfb5f02d` (`docs/acceptance/S1-sandbox.md`, AC-S1-01 to 08; `docs/sandbox/STATUS.md`). The criteria file is identical at `fdb8bd0`.  
**Checked against:** `main` at `c77f15d`, the architecture note, the decision log and the code each criterion relies on (`src/core/level.ts` `parseLevelSpec`, `src/core/design.ts` `parseDesign`, `src/core/editor.ts` length and build-area checks, `src/core/vehicles.ts`, `src/game.ts` `defaultChoice`).  
**Reviewer:** a Claude session, 2026-12-23. **Verdict:** a careful, testable draft. Three must-fix items, all about storage edge cases and the size baseline. Then it's ready for the owner.

Fix every must-fix item on the same branch, update `STATUS.md`, push, and ask for a recheck naming the new SHA.

## Must fix

**MF1. Index entries for saves that can't be read (AC-S1-05, 06, 07 disagree).**
- AC-S1-06 says the index has "one entry per **readable** save" with a name, source and timestamp.
- AC-S1-07 lists unreadable and newer saves.
- AC-S1-05 counts them towards the caps, and AC-S1-07 picks `nextId` beyond them.

So the list in AC-S1-07 can't come from the index, and the criteria don't say where it does come from. Worse, a newer version of the game will write its saves into a version 1 index. Under "readable only", this version treats that index as stale and rewrites it on **every** load, dropping the newer save's entry each time. That's a write on every load, and it undoes the other version's work.

Choose one and say it in AC-S1-06:
- (a) **Recommended:** the index lists **every** save key. A readable save's entry is as now. An unreadable or newer save's entry is `{ id, status: 'unreadable' | 'newer', chars }`, with no name, source or `updatedAt`. "Stale" means the index and the keys disagree about which IDs exist, or about a readable save's details. An entry for a newer save is never stale just because this version can't read it.
- (b) The index holds readable saves only, and every list comes from a key scan. A newer save's absence from the index is not "stale".

**MF2. A repair blocked by the caps can strand you (AC-S1-05 with AC-S1-07).**

AC-S1-05 checks every write against the caps, including backups and repairs. AC-S1-07 then says only "if backup or repair fails, report why and keep the original keys intact." Near the 500,000 limit with a corrupt index, the backup (`index.corrupt`) and the rebuilt index can be refused. Deleting a save also writes the index, so it is refused too. You can then neither use nor clear the store.

Add to AC-S1-07:
- When a repair can't be written, the store still **lists and opens** saves from the key scan, in memory. It reports that the list couldn't be saved, and tries the repair again on the next write.
- An **explicit delete is always allowed** by the caps, because it only frees space. It removes the save key first, then writes the smaller index, so that write can't pass a cap that was already met. The read-only rule for a newer index (AC-S1-07, last point) still wins.

Test both: a corrupt index at the limit still lists and opens; deleting a save there succeeds and leaves a valid index.

**MF3. The size baseline must follow `main` (AC-S1-08).**

"The same build on the slice's starting `main` commit" goes wrong as soon as the build branch merges a newer `main`, which our process requires whenever `main` moves. The slice then contains everything `main` added since, so with a 0-byte allowance it fails, or passes against the wrong figure.
- Define the baseline as the `main` commit the branch **currently** contains: the merge base with `origin/main` after the latest merge. Record its SHA and size beside the slice's own size, measured with the same Node and `npm ci`.
- The reference figure came from `39a98fd`. Say instead that 390,166 bytes was measured on a tree identical to `main` at `c77f15d`, or re-measure on `c77f15d`.

## Should fix

**SF1. Rename (AC-S1-06).** Renaming is in scope (the prompt's store list), but no criterion checks it. Add: renaming keeps the ID and the design, applies AC-S1-01's name rules, updates the index entry's name and `updatedAt`, and follows the same write order and failure rules.

**SF2. Match the editor's own checks exactly (AC-S1-04 step 5).**
- **Length:** the editor refuses a member over `maxLength + 1e-9` m (`editor.ts:302`, `EPS`). Name that tolerance, so tests can check `maxLength + 0.5e-9` passes and `maxLength + 2e-9` fails.
- **Build area:** `Editor.inBuildArea` accepts any point within `1e-9` of the area, and **always** accepts a point at an anchor, even outside the area. Say the same, or the import check will refuse designs the editor builds. One example: a joint placed on an anchor outside the build area.

**SF3. One rule for the default vehicle (AC-S1-03).** The game's rule is `vehicleChoiceOf(level.vehicles.filter(isVehicleId)) ?? 'car'` (`game.ts` `defaultChoice`). `vehicleChoiceOf` is exported from `src/core/vehicles.ts`, which the sandbox may import. Say the default is that same expression, and test it against every bundled level, so the sandbox and the campaign never disagree.

**SF4. A load that finds nothing wrong writes nothing (AC-S1-06, 07).** Repairing on load is right. Add that a load finding a consistent index makes **no** writes or removals, checked by counting storage calls on a second load. That keeps reading cheap and makes the repair rule testable.

**SF5. `STATUS.md` names the wrong review SHA.** It gives `fdb8bd0` as the last work SHA for review, but the branch head is `175799e`. The criteria are the same at both, but the handoff should name the head, or say the criteria haven't changed since `fdb8bd0`.

## Questions

**Q1 to Q3 (yours, for the owner).** I agree with all three recommendations: 0 bytes of growth, once MF3 is fixed; key plus value for the per-save cap; and remembering the last vehicle choice for each save.

**Q4. Duplicate names.** May two saves have the same name? I recommend **yes**: the ID tells them apart, and refusing would be a surprise. Say so in AC-S1-01 either way.

**Q5. Density, for information only.** AC-S1-05 to 07 each hold six to ten separate checks. That's fine for the criteria. The tests prompt should ask for one test per check, each titled with its ID, so a failure names exactly what broke.

## Fixed on our side

You spotted that the trace showed S1 at 2 of 8 covered. `tests/unit/tools/sandbox-ids.test.ts` used `AC-S1-01` and `AC-S1-02` as example IDs, and the trace counts any mention under `tests/` as coverage. The examples now use `S9`, and no file under `tests/` names a real S1 criterion. The change is on `claude/modest-babbage-mbzc29` and goes to `main` in a small PR.

## Not findings (checked and fine)

- `parseLevelSpec` needs `id`, `gridSpacing`, `anchors`, `materials` and a budget. The allow-list copy plus the completion in AC-S1-03 (`id: 'sandbox:<saveId>'`, materials from the rules) supplies all of them. None of the dropped fields (`reference`, `hints` and so on) is required.
- The materials rule, unlimited spending with a finite budget, the hash definition, the write order and the read-only newer index all match the note and the decision log.
- Leaving the two campaign guards to Claude, and the re-test list, match the agreed process.
