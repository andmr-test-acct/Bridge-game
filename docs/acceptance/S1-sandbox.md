# S1 — Expanded sandbox

**Status** — Slice (a) is a draft for Claude's recheck after review 1. User approval is pending. No tests or build yet.

## Questions for the user

The draft uses the recommendations below. The storage limits themselves are agreed.

1. **How much may the single file grow in this slice?** (a) **0 bytes (recommended)** or (b) 100 bytes. Nothing imports this code yet. Comparing builds with the same tools should show no growth.
2. **What counts towards the 25,000 characters for one save?** (a) **Key plus value (recommended)**, matching the index's `chars`, or (b) just the saved JSON. Both options count every key and value towards the total.
3. **When you reopen a save, which vehicle do you get?** (a) **Your last choice for that save (recommended)**, using the optional `rules.vehicle` field, or (b) the original level's vehicles each time. Either way you can change it.
4. **May two saves have the same name?** (a) **Yes (recommended)**, as their IDs tell them apart, or (b) require a different name for each save.

## Slice (a) — Save and open a remix

**Goal** — You can keep several bridges for the same level. Each has its own design and rules. If a bridge cannot open or a change cannot be saved, the caller gets a reason you can understand.

**Scope** — Pure logic in `src/sandbox/`. All checks run without a browser. Use an injected clock and an in-memory store that can refuse individual operations. The future tests belong in `tests/acceptance/s01/`.

**Out of scope** — Reading campaign progress, the catalogue and offering starting designs wait for slice (b), after save resilience. Claude owns the new `Place`, save routing in `src/game.ts` and shared configuration. No changes to the campaign, legacy sandbox, engine or screens. No experiments, terrain editing or weather.

### Decisions

From the [decision log](../sandbox/decisions.md) and [architecture note](../architecture/2026-12-sandbox.md) §§4 and 6–12.

- Each save has its own ID and a copy of the level. You can spend without limit and use the source materials plus the usual sandbox materials. You choose the vehicle, starting with the source level's choice.
- One index and one key per save. At most **25,000 characters per save**, **500,000 characters in all** and **100 saves**. Keep the last readable save. Only you can delete an unreadable save or one made by a newer version.
- Check a design before any restore. Never change it to make it fit. Campaign progress and its old sandbox record stay where they are.

### Criteria

- **AC-S1-01** `[Logic]` (§6). **A version 1 save survives a round trip.** Create, serialise and read a save for each `start` value. Compare every field with the input and the injected clock.

  | Field | Check |
  |---|---|
  | `version`, `id`, `name` | Version `1`. The ID matches its key, for example `s7`. Trim the save's name. Accept 1 to 40 characters after trimming. Refuse a blank or longer name. |
  | `source` | `{ packId, levelId, levelHash }` identifies the original. |
  | `start` | One of `empty`, `road`, `best`, `last`. It records how you began. Reopening uses the saved design. |
  | `scenario`, `rules`, `design` | The copy and rules below, and a schema 1 `Design`. |
  | `createdAt`, `updatedAt` | ISO strings from `now()`. Both start at the creation time. Advance the clock and edit. Only `updatedAt` moves. |

  Allow two saves with the same trimmed name (question 4). Create both and open each by its own ID. Check that each returns its own design.

  Reject broken JSON, missing required fields, invalid starts, malformed timestamps, unknown rule values and a scenario that fails `parseLevelSpec` when completed as in AC-S1-03. Check the version before applying version 1 rules. Upgrade supported older formats on read. There are none yet, so an unknown lower version is unreadable. Distinguish a newer version even when it lacks today's fields.

- **AC-S1-02** `[Logic]` (§6). **The copy and source hash cover the same fields.** Copy only the following fields present on the source `LevelSpec`, including their nested data. Changing the original afterwards must leave the copy intact.

  `schemaVersion`, `name`, `gridSpacing`, `terrain`, `anchors`, `buildArea`, `mirrorAxisX`, `budget`, `vehicles`, `stallSeconds`, `timeLimit`, `road`, `goal`, `pierSlots`, `riverbed`, `mood`.

  Compute `levelHash` from this copy of the current source. Use 32-bit FNV-1a over the UTF-8 bytes of compact JSON with object keys sorted recursively in UTF-16 order. Keep array order. Compare with an independently calculated eight-digit lower-case hex value, including a non-ASCII name. Reordering object keys leaves it unchanged. Moving an anchor changes it. Changing `reference`, `hints`, `why`, `card`, `calibration`, `objectives`, `stars` or an invented future field changes neither copy nor hash. Even if inserted into saved JSON, these fields must never reach the session.

- **AC-S1-03** `[Logic]` (§§4, 8, 11). **Each save gives you its own level and rules.**
  - Set `rules.materials` to the union of the source level's `materials` and `DEFAULT_LEVEL.materials`, once each in `MATERIAL_IDS` order. Keep this list fixed for the life of the save. Stone arch and Stone viaduct retain `masonry`. A source without Stone gains none. The default sandbox stays unchanged.
  - Keep the source's finite `budget` unchanged through JSON and into the session. With `spending: 'unlimited'`, an otherwise valid design over budget passes. Never substitute infinity or a large stand-in number.
  - With `vehicles: 'choice'`, use the game's `defaultChoice` rule, `vehicleChoiceOf((level.vehicles ?? []).filter(isVehicleId)) ?? 'car'`. Check the default against that expression for every bundled level and the car fallback when vehicles are absent. Accept every `VEHICLE_CHOICES` entry and reject an unknown choice. Keep your last choice in `rules.vehicle` and use it on reopening (question 3).
  - Complete the stored scenario with `id: 'sandbox:<saveId>'` and the saved rules' materials for `parseLevelSpec`. Set `vehicleChoice: true` on the resulting level. Return the level and rules without looking up the original. For two saves of one source, check distinct level IDs, the same original `source.levelId` and independent data. Changing one session must not change either save or the other session.

- **AC-S1-04** `[Logic]` (§9). **An import succeeds unchanged or explains the first fault.** Run `checkImport` on each supplied starting design and on every open before returning a usable session. Check in this order, including a case with faults in two different steps.

  1. Apply the format rules of `parseDesign`. Check schema 1, joint and member arrays, unique joint IDs, unique member IDs, finite positions, no member joining a point to itself and known materials. Reject a joint ID that clashes with an anchor or pier slot.
  2. Both ends of each member must name a joint, a scenario anchor or a pier slot you bought. An unbought slot fails.
  3. Every bought pier must name a slot in this scenario.
  4. Each member's material must be in `rules.materials`.
  5. Match the editor's geometry checks, with `EPS = 1e-9` metres.
     - Accept a joint within the inclusive bounds of `buildArea` extended by `EPS` on each side. Also accept a joint at an anchor, including a bought pier, even outside the area. The editor treats the points as the same when each coordinate differs by less than `EPS`. Check that a joint on an outside anchor passes. Away from anchors, accept a joint `EPS` beyond the boundary and reject one `2e-9` metres beyond it.
     - Accept a member up to and including its material's `maxLength + EPS`. Check that `maxLength + 0.5e-9` passes and `maxLength + 2e-9` fails.
  6. Check the complete proposed save against the per-save limit in AC-S1-05. Supply its key and serialised contents for this check. Measuring the design alone would miss the scenario and metadata.

  Success returns `{ ok: true, design }` with the same data. Failure returns `{ ok: false, reason }` naming the first problem in plain words, such as “Member m12 uses Stone, which this sandbox doesn't have”. Neither outcome changes the input. A refusal never substitutes an empty bridge or writes a replacement.

- **AC-S1-05** `[Logic]` (§7). **Check space before writing.** Count UTF-16 code units. For each save, `chars` is its key length plus its stored JSON length. Use that figure for the **25,000** limit (question 2). Count all `bridge-game.sandbox.` keys and values towards **500,000**, including the index and any corrupt copy. Count every save key towards **100**, including unreadable and newer saves.
  - Before creating, editing or renaming a save, check the whole change, including the updated index. Count replacements once. Check each write, including backups and repairs. Include save keys missing from a stale index.
  - At each limit accept equality and refuse one over with the reason and no writes or removals for that change. Check that replacing a save at the count limit still works. Never delete data automatically to make room. The caps never block your explicit removal of a save key (AC-S1-07).

- **AC-S1-06** `[Logic]` (§6). **Write the save before the index and report failures.** Use an injected `SandboxStorage` with `getItem`, `setItem`, `removeItem`, `length` and `key(i)`. Only write or remove keys under `bridge-game.sandbox.`. Never clear storage.
  - Allocate `s1`, `s2`, … from `nextId`, independently of time. Write `bridge-game.sandbox.save.<id>` then `bridge-game.sandbox.index`. An edit replaces its entry and keeps its ID.
  - The version 1 index is `{ version: 1, nextId, saves }`. Its `saves` array lists every save key once. A readable save has `{ id, name, sourceLevelId, updatedAt, chars }`. For an unreadable or newer save, write only `{ id, status: 'unreadable' | 'newer', chars }`. Take its ID from the key and measure `chars` using the actual key and raw value.
  - Rename by ID using AC-S1-01's name rules. Keep the ID, design and creation time. Check the trimmed name and new `updatedAt` in both save and index. An invalid name causes no write. Apply the same write order, caps and failure checks as for an edit.
  - Return `{ ok: true }` only when the change completes. If storage blocks a write or runs out of space, return `{ ok: false, reason }`. If the save write fails, stop. The old save and index remain byte for byte. If the index write fails, keep the successful save and repair the index on the next load.
  - A readable version 1 index is stale if its IDs differ from those in the save keys or a readable save's details differ. Check a missing entry, a leftover entry after deletion and an edit with stale details. An entry written by a newer game is never stale solely because this version cannot read the save. Load a consistent index containing such an entry and check for zero writes and removals.

- **AC-S1-07** `[Logic]` (§6). **Damage stays local.** Load good, corrupt and newer saves together. List the latter two as “can't be read” and “made by a newer version” respectively. Refuse to open or overwrite either. Preserve their exact bytes until you explicitly delete one. Other saves still list, open and accept edits.
  - **Newer index.** An index version above 1 makes the whole store read-only. This takes precedence over every rule below. Even explicit deletion, backup and repair must make no writes or removals.
  - **Repair.** Scan the save keys to rebuild a missing, unreadable or stale index. Include every ID as in AC-S1-06. Keep `nextId` above all existing save numbers, including unreadable and newer ones. Before replacing an unreadable index, copy its exact contents to `bridge-game.sandbox.index.corrupt`. Load again after repair. Expect the same list and count zero `setItem` and `removeItem` calls, including with a newer save present.
  - **Blocked repair.** If the caps or storage prevent backup or repair, preserve the original index and save keys. Report why the list could not be saved. Still list all saves and open readable ones from the scan in memory. Retry the repair on the next write.
  - **Explicit delete.** Remove only the chosen save key first, then update the index without that entry. If removal fails, report why and leave the save and index intact. If the index still cannot be saved, report that the key was removed and follow the blocked repair rule for the remaining keys.
  - **At the limit.** Start with an unreadable index at 500,000 characters in all. Check that a refused backup still lets you list and open saves. Delete a save large enough to free space for the backup and rebuilt index. Check that deletion succeeds, the backup matches the original index and a valid index lists exactly the remaining keys.

- **AC-S1-08** `[Logic]` (§12). **The single file grows by at most 0 bytes** (question 1). Use the `main` commit the branch currently contains, given by `git merge-base HEAD origin/main` after the latest merge. Refresh the baseline whenever that commit changes.
  - Use the same Node version and run `npm ci` then `npm run build:single` on both revisions. Record each SHA and the byte length of its `dist-single/bridge-game.html` side by side. Check both files are non-empty, the slice meets the growth limit and the result stays within **430,000 bytes** (AC-M14-27).
  - For reference, **390,166 bytes** was measured on a tree identical to `main` at `c77f15d`.

### Written by Claude

- **Storage guard** — Records writes, removals and clears to protect campaign progress, its corrupt copy, the legacy sandbox record and the guide flag.
- **Import guard** — Checks that sandbox logic cannot reach campaign storage or browser storage directly, including a planted import to prove the check works.

### Re-tests for slice (a)

Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run trace`. Compare the two single-file builds as in AC-S1-08. While S1 is planned, run `npm run acceptance:logic -- tests/acceptance/s01/` directly, including Claude's guards. No earlier milestone needs a separate `--only` run. Nothing in the game imports this slice yet. The wider regression checks in §12 start with integration.
