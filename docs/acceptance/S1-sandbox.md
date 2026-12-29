# S1 — Expanded sandbox

**Slice (b) and UI criteria approved 2026-12-23 (the user)** (AC-S1-09 to 23, after Claude's reviews 1 and 2). Slice (b) and the UI share this planning session. Each gets its own tests phase and build phase. Slice (a) is approved and built (#107). See the dated notes in AC-S1-01 and AC-S1-08 for revisions to its original decisions.

**Play-test fixes (AC-S1-24 to 30)** — Revised for Claude's recheck with the user's answers of 2026-12-24. The criteria still need approval before the tests phase.

## Questions for slice (b) and the UI (answered 2026-12-23: all A)

The user agreed these five decisions and kept the UI as one slice of ten criteria. The user approved the criteria on 2026-12-23.

1. **UI files.** The sandbox team may add files under `src/ui/sandbox/`, including scoped CSS, and make only the shared changes below. Claude reviews every shared change and retains `src/game.ts`, shared CSS (`src/ui/styles.css`), test hooks, configuration and all other shared files.
   - `src/ui/opening.ts` — add the entry button and its callback.
   - `src/ui/screens.ts` — mount, update and remove the sandbox panel and show M22's message.
   - `src/ui/toolbar.ts` — show cost alone for a named sandbox save.
   - `src/app.ts` — connect the panel to browser history and Back if needed.
2. **Single-file size.** Allow **0 bytes of growth for (b)**, which has no caller in the game yet, and **12,000 bytes for the UI**, including the first use of (b). Keep **430,000 bytes in all** (AC-M14-27). This leaves 4,000 bytes if M22 finishes at 414,000 and nothing else grows.
   - Slice (a) measured 395,071. The old 398,000 target predates integration. [AC-M22-08](M22-sandbox-integration.md) reports a trial increase of 12,388 bytes and allows 13,500, with 414,000 in all including M20b and M21. M22 also forecasts that the rest of M18 alone could take the total past 430,000. Recheck before either build. Agree any savings or revised targets with the user and Claude before exceeding a limit, including changes needed to earlier size checks. This draft changes none.
3. **Opening.** Put **Remixes** beside **Sandbox**. You can open the original sandbox in one tap and reach old remixes even with no stars.
4. **Road on world levels.** Offer Road on a sandbox copy whenever the editor can lay it there. Lay road stays disabled on campaign world levels. The saved scenario omits `pack`, so the campaign restriction in `src/core/editor.ts` does not apply to the copy.
5. **Saving and deleting.** Name and create once. M22 saves edits automatically. Ask for confirmation before deleting any save.

## Slice (a) decisions (approved)

**Status** — Slice (a) approved by the user 2026-12-23

1. The single file may grow by **0 bytes** in slice (a).
2. A save's **key plus value** counts towards the 25,000-character limit.
3. When you reopen a save, you get **your last vehicle choice** for that save.
4. **Two saves may share a name.** Their IDs tell them apart. See the dated revision in AC-S1-01 for the same-level restriction on new or changed names.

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
  - *Revised 2026-12-26 (S7a: `start` may also be `copy`, and `rules.vehicle` is written at creation when a vehicle is given; applies from the S7a build, whose tests are in `tests/s7a-updates/`; the user agreed)*

  | Field | Check |
  |---|---|
  | `version`, `id`, `name` | Version `1`. The ID matches its key, for example `s7`. Trim the save's name. Accept 1 to 40 characters after trimming. Refuse a blank or longer name. |
  | `source` | `{ packId, levelId, levelHash }` identifies the original. |
  | `start` | One of `empty`, `road`, `best`, `last`. It records how you began. Reopening uses the saved design. |
  | `scenario`, `rules`, `design` | The copy and rules below, and a schema 1 `Design`. |
  | `createdAt`, `updatedAt` | ISO strings from `now()`. Both start at the creation time. Advance the clock and edit. Only `updatedAt` moves. |

  *Revised 2026-12-24 (S1 play-test; the user agreed):* The original duplicate-name rule from question 4 now applies across different levels. On create and rename compare exact trimmed names among readable saves, using the saved source pair `{ packId, levelId }` to identify the level. A same-level match refuses the operation with a reason before any save or index write. If matches exist on both the same level and a different level, the refusal takes priority. A match only on a different level is allowed and receives the visible warning in AC-S1-25.

  On rename use the target save's source pair and exclude its own ID. Keeping its current trimmed name is allowed, including for an existing same-level duplicate. Open two saves that already share a name and level by their own IDs and check that each returns its own design. They remain readable and can be renamed or deleted by ID. Apply the duplicate check to names being created or changed. Existing duplicates can still be edited and saved.

  Reject broken JSON, missing required fields, invalid starts, malformed timestamps, unknown rule values and a scenario that fails `parseLevelSpec` when completed as in AC-S1-03. Check the version before applying version 1 rules. Upgrade supported older formats on read. There are none yet, so an unknown lower version is unreadable. Distinguish a newer version even when it lacks today's fields.

- **AC-S1-02** `[Logic]` (§6). **The copy and source hash cover the same fields.** Copy only the following fields present on the source `LevelSpec`, including their nested data. Changing the original afterwards must leave the copy intact.

  `schemaVersion`, `name`, `gridSpacing`, `terrain`, `anchors`, `buildArea`, `mirrorAxisX`, `budget`, `vehicles`, `stallSeconds`, `timeLimit`, `road`, `goal`, `pierSlots`, `riverbed`, `mood`.

  Compute `levelHash` from this copy of the current source. Use 32-bit FNV-1a over the UTF-8 bytes of compact JSON with object keys sorted recursively in UTF-16 order. Keep array order. Compare with an independently calculated eight-digit lower-case hex value, including a non-ASCII name. Reordering object keys leaves it unchanged. Moving an anchor changes it. Changing `reference`, `hints`, `why`, `card`, `calibration`, `objectives`, `stars` or an invented future field changes neither copy nor hash. Even if inserted into saved JSON, these fields must never reach the session.

- **AC-S1-03** `[Logic]` (§§4, 8, 11). **Each save gives you its own level and rules.**
  - Set `rules.materials` to the union of the source level's `materials` and `DEFAULT_LEVEL.materials`, once each in `MATERIAL_IDS` order. Keep this list fixed for the life of the save. Stone arch and Stone viaduct retain `masonry`. A source without Stone gains none. The default sandbox stays unchanged.
  - Keep the source's finite `budget` unchanged through JSON and into the session. With `spending: 'unlimited'`, an otherwise valid design over budget passes. Never substitute infinity or a large stand-in number.
  - With `vehicles: 'choice'`, use the game's `defaultChoice` rule, `vehicleChoiceOf((level.vehicles ?? []).filter(isVehicleId)) ?? 'car'`. Check the default against that expression for every bundled level and the car fallback when vehicles are absent. Accept every `VEHICLE_CHOICES` entry and reject an unknown choice. Keep your last choice in `rules.vehicle` and use it on reopening (question 3).
  - Complete the stored scenario with `id: 'sandbox:<saveId>'` and the saved rules' materials for `parseLevelSpec`. Set `vehicleChoice: true` on the resulting level. Return the level and rules without looking up the original. For two saves of one source, check distinct level IDs, the same original `source.levelId` and independent data. Changing one session must not change either save or the other session.
  - *Revised 2026-12-29 ([S14-more-sites.md](S14-more-sites.md); the user agreed; applies from the S14 build):* the default sandbox gains Stone, and so do saved bridges from free build or the starter. Remixes of campaign levels keep their materials.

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

- **AC-S1-08** `[Build]` (§12). *Revised 2026-12-25 (the user agreed): the overall limit is 531,000 bytes, was 470,000 (AC-M14-27).* *Revised 2026-12-24 (the user agreed): the overall limit is 470,000 bytes, was 430,000 (AC-M14-27).* *Revised 2026-12-23 (it measures the build output; the user agreed)* *Revised 2026-12-23 (the zero-growth check applied to the slice (a) build, which met it at 395,071 bytes on both revisions; from now on only the 430,000 overall limit applies, so other slices can grow the file within their own limits; the user agreed).* **The single file grows by at most 0 bytes** (question 1). Use the `main` commit the branch currently contains, given by `git merge-base HEAD origin/main` after the latest merge. Refresh the baseline whenever that commit changes.
  - Use the same Node version and run `npm ci` then `npm run build:single` on both revisions. Record each SHA and the byte length of its `dist-single/bridge-game.html` side by side. Check both files are non-empty, the slice meets the growth limit and the result stays within **430,000 bytes** (AC-M14-27).
  - For reference, **390,166 bytes** was measured on a tree identical to `main` at `c77f15d`.
  - *Revised 2026-12-27 (the user agreed):* the overall limit is **550,000 bytes**, was 531,000 (AC-M14-27).

### Written by Claude

- **Storage guard** — Records writes, removals and clears to protect campaign progress, its corrupt copy, the legacy sandbox record and the guide flag.
- **Import guard** — Checks that sandbox logic cannot reach campaign storage or browser storage directly, including a planted import to prove the check works.

### Re-tests for slice (a)

Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run trace`. Compare the two single-file builds as in AC-S1-08. While S1 is planned, run `npm run acceptance:logic -- tests/acceptance/s01/` directly, including Claude's guards. No earlier milestone needs a separate `--only` run. Nothing in the game imports this slice yet. The wider regression checks in §12 start with integration.

## Slice (b) — Catalogue and starting designs

**Depends on** — Build after [M21 (save resilience)](../sandbox/decisions.md) and [M22 (sandbox integration)](M22-sandbox-integration.md) have merged. Use M22's existing `CampaignView` type in `src/sandbox/campaign-view.ts`. M22 owns the adapter, sandbox-save place, routing and the name returned by `SandboxStore.open()`.

**Scope** — Browser-free logic in `src/sandbox/` only. Use core and pack data. Read campaign state solely through the supplied view. No imports from storage, Game, UI, render or physics. No browser globals. No campaign or guide writes, removals or clears. See [architecture](../architecture/2026-12-sandbox.md) §§5, 8, 10–12 and “Sandbox of cleared levels” in [Requirements](../REQUIREMENTS.md).

- **AC-S1-09** `[Logic]` **List the levels you have cleared.** In `catalogue.ts`, include a bundled level exactly once if `levelOpen` is true and `stars` is at least one. An assisted star counts even with zero `ownStars`. Exclude an open level with no stars and a closed level even with three. With none cleared the list is empty. With all cleared it follows pack order and level order within each pack. Keep the pack ID, level ID, name and original position within its pack even when earlier rows are absent. Never list a custom level, either kind of sandbox or a stray progress ID.

- **AC-S1-10** `[Logic]` **Use the current selection.** Read a fresh view of eligibility each time the catalogue or starting choices are requested. A newly cleared level appears on the next request. Refuse an unknown or now ineligible ID with a reason and no starts, even if previously listed. Listing needs no designs. Request `best` and `last` only for the chosen eligible level. No lookup of hints or reference bridges.

- **AC-S1-11** `[Logic]` **Start from scratch or just the road.** In `start-options.ts`, Empty is a fresh schema 1 design with no joints, members or bought piers. Road is the result of Lay road on an empty sandbox copy (Q4). It joins A1 to A2 with the editor's equal Road pieces and only the joints they need. No truss, bought pier or solution mark. Include a main level and Stone arch. If laying fails, Road is unavailable with a reason. Never return an empty or partial road as a success.

- **AC-S1-12** `[Logic]` **Best and Last are independent.** Take each from its own view result. A null result means that choice is unavailable, including the solution case filtered by M22. Check either missing, both missing, two different designs and two equal designs. Keep both choices when equal. Preserve every supplied design field, including IDs and bought piers. Mutating a returned design must leave the view's data, the level, the other choices and the next request unchanged.

- **AC-S1-13** `[Logic]` **Offer only usable designs.** Consider Empty, Road, Best and Last in that order. Check each candidate against the copied scenario and AC-S1-03 rules using steps 1–5 of AC-S1-04. A rejected candidate gives its first fault and leaves other choices available. Include a missing endpoint, an unavailable material and a valid Stone design on a Stone copy. Never trim a design to fit or substitute a different start.
  - The chosen input for the store carries the original level and pack, the selected `start` value and its matching design. Choosing alone creates nothing. At creation the store checks the actual key and complete save, including the name, against AC-S1-04 to 06. A design that fits alone can still be refused. Surface that reason. No reservation of IDs or guessed final size while listing.

### Re-tests for slice (b)

Run lint, typecheck, unit and integration tests, coverage (90% lines for sandbox logic), trace and S1 directly, including both of Claude's guards. Compare clean single-file builds as in AC-S1-08 against Q2 and AC-M14-27. No earlier milestone or end-to-end run for these isolated additions. A change to `tests/milestones.json` also needs M2.

## UI slice — Make and keep remixes

**Depends on** — Build after M20b (Test and results), M21, M22 and slice (b) are built and merged. Use the approved hooks from Q1 only. Consume `Game.campaignView`, `Game.sandboxStore`, M22's open and save behaviour and `Game.sandboxMessage`. Keep the existing campaign notice separate. No new save format, campaign controls, terrain editor or physics changes.

- **AC-S1-14** `[Browser]` **Find your remixes.** In each M20 opening state, Remixes opens a panel with your saves and a way to make a new one. Sandbox still opens the original sandbox directly. Play, Continue and Choose a level keep their existing destinations. Explain that remixes have unlimited spending and leave the campaign alone. *Revised 2026-12-29 (M26 adds Discover before Sandbox; the user agreed)*
  - *Revised 2026-12-24 (S1 play-test; the user agreed):* Put Make a remix above the saved list in the Remixes panel (AC-S1-30).
  - With no saves, say so. With no eligible levels, explain that you need a star and that help counts. You can still open existing saves. Otherwise show exactly AC-S1-09's levels by collection, original number and name. Reopening the panel refreshes both lists.
  - Back from a form returns to the list. Back from the list returns to the opening. Browser Back and Escape dismiss the topmost choice or confirmation first. Cancelling leaves saves unchanged. Return focus to the invoking control when it still exists.

- **AC-S1-15** `[Browser]` **Choose a start and name it.** Show the chosen level and the four labelled choices Empty, Road, Best and Last. Explain what each gives you. Show unavailable choices disabled with their reason, including a plain explanation when no usable Best or Last exists. Changing levels refreshes the choices and drops any invalid selection.
  - *Revised 2026-12-24 (S1 play-test; the user agreed):* Create opens with a suggested name that you can use as-is (AC-S1-24). Enter in the name field behaves like Create (AC-S1-25).
  - Give the name field a visible label. Apply AC-S1-01 on create and rename. Accept 1 and 40 after trimming. Explain blank or 41 without silently shortening it, losing the selection or changing a save. Treat names as plain text, including angle brackets. Typing spaces or game shortcuts in a name only edits the field.
  - Confirming a valid name and start creates one save and opens it in Build. Check all four starts against what you chose, including distinct Best and Last. Show the trimmed save name. Cancelling before creation adds nothing.

- **AC-S1-16** `[Browser]` **Build and test without a spending limit.** In a named save show the current cost, including after edits and undo. Hide the budget, fraction separator, bar, remaining amount and over-budget warnings, including from screen readers, even above the source budget. Keep the campaign budget display and original sandbox unchanged.
  - *Revised 2026-12-27 (S12: the free build now shows the cost alone too, so the original sandbox no longer keeps the old budget display (AC-S12-01); applies from the S12 build; the user agreed)*
  - *Revised 2026-12-25 (M23, the toolbar H+ Light; the user agreed), [M23-toolbar.md](M23-toolbar.md), from the build of that slice:* the cost and the vehicle picker are in new places (AC-M23-77). What's shown stays.
  - Keep M22's Menu, vehicle picker, materials and save title. Check Stone on a Stone copy and its absence on an ordinary copy. During Test keep M20b's single row and the vehicle choice out of reach. On return to Build the choice remains. Results show the save name, outcome and cost. No stars, new best, Next, hint, guide, bridge card or campaign reward. Menu takes you back to the opening.

- **AC-S1-17** `[Browser]` **Keep separate attempts.** Tell the player that changes save automatically. Open each save by its own row. After an edit and a vehicle change, switch saves, reload and reopen. Only the edited save has those changes. Reopening uses the saved bridge even if the source is no longer eligible. Browser Back into a deleted save leaves the current screen usable and shows the reason.
  - *Revised 2026-12-24 (S1 play-test; the user agreed):* Use two existing saves of the same level with identical names for the isolation check. New same-level duplicates are refused under AC-S1-01. Show the saved level name on each readable row and keep IDs in accessible names and action targets only (AC-S1-27). Use the order in AC-S1-28.

- **AC-S1-18** `[Browser]` **Rename or delete one save.** Rename starts with the current name. After confirmation the list and the next opening show the new name, including when you just left that bridge. Its ID, bridge and vehicle stay the same. Cancel keeps the old name. Delete asks you to confirm the chosen save. Cancel keeps it. Confirm removes only that row, also after reload. Deleting the last save restores the empty list. No action targets a neighbour with the same name.
  - *Revised 2026-12-24 (S1 play-test; the user agreed):* Show the name and level in confirmation, or the reason for an unreadable or newer save. Include the target ID only in the accessible name. Enter in the rename field behaves like Rename and follows the duplicate-name rules (AC-S1-25). A successful rename can move the row in the refreshed list (AC-S1-28).

- **AC-S1-19** `[Browser]` **Keep damaged and newer saves visible.** Alongside good saves, show “can't be read” or “made by a newer version”, respectively. Neither can be opened, renamed or overwritten. Only confirmed deletion can remove one. Good saves still work. With a newer **index**, explain that the list is read-only. You can inspect the list and open readable saves. No changes persist, even explicit deletion.
  - *Revised 2026-12-24 (S1 play-test; the user agreed):* Keep each affected ID in the accessible name and action target only (AC-S1-27).
  - When listing or repair reports a problem, show the store's reason and any rows it could recover. If storage is unavailable, explain why saves cannot be used. Keep a way back to the opening. Never present a failed read as an ordinary empty list.

- **AC-S1-20** `[Browser]` **Say what went wrong where it happened.** On a failed open or automatic write, display the reason from **`Game.sandboxMessage`** visibly and announce it to assistive technology. A failed open leaves the current screen and bridge in place. A failed write leaves your edits visible and warns that saving failed. Keep the warning until M22 clears it. On recovery, the next successful write keeps the accumulated changes. Check a missing save, blocked storage and a full store.
  - Show the store's own reasons for failed create, rename and delete. Let the player correct a refused name or choice and retry. If the save changed but the list write failed, show the warning and refresh from the actual saves. A removed key stays removed. A created save appears once. Never report success for a refused write, silently replace a bridge or delete another save to make room.

- **AC-S1-21** `[Browser]` **Leave the campaign alone.** Across listing, creating, opening, editing, testing, replaying, renaming, deleting, cancelling and failures, record zero writes, removals or clears outside `bridge-game.sandbox.`. Compare progress (including the old sandbox), its corrupt copy, guide and grid keys before and after, including absent keys. Stars, unlocks, hints, best and last designs and the opening's campaign choices stay the same. Include First crossing and Stone arch. Do not exercise the legacy sandbox's own edit path as part of this workflow. *Revised 2026-12-26 (S4: allow Force Analysis's `bridge-game.forces` key, written only after an explicit view change; applies from the S4 build, whose tests are in `tests/s4-updates/`; the user agreed).*
  - *Revised 2026-12-28 (M24, AC-M24-06; the user agreed):* the opening's Continue may name a Sandbox bridge you changed. The other buttons, and every campaign key, stay as before.
  - **Claude writes the browser campaign-protection check in the UI tests phase.** A browser init script records calls to `localStorage.setItem`, `removeItem` and `clear` from before the game starts. The sandbox team leaves this check and Claude's existing logic guards untouched.

- **AC-S1-22** `[Browser]` **Fit the screens and controls.** Use the M20 wide font at 1366 × 768 and 1280 × 720 with a mouse and 1024 × 768 and 1180 × 820 in landscape with touch at DPR 2. Check the opening, panel, forms, warning, confirmation, Build, Test and results. Include 100 saves, repeated names, a 40-character unbroken name and a long error.
  - Allow vertical scrolling within the list or form. Reach the last action without sideways scrolling, clipped controls, overlapping text or a hidden confirmation. Wrap names in the list. Keep M22's toolbar title rules. Every new touch target is at least 44 × 44 CSS px. Keep M20a's two Build rows and M20b's Test and result layout.
  - Use the game's grape primary action. Keep amber and green for stress. Pair status with words. Give actions accessible names, visible keyboard focus and a logical tab order. Focus stays inside an open dialogue and underlying controls cannot fire.

- **AC-S1-23** `[Manual]` **Play on a laptop and a real iPad in landscape.** Record each separately, including any item still owed.
  1. Find Remixes without instructions. Explain which bridge will open, where your edits go and how to get back to the original sandbox.
  2. By keyboard on the laptop and by finger on iPad, start from Road, name the save, edit, pick a vehicle, test and reopen. On iPad use the on-screen keyboard for creation and rename. Keep the field and confirmation reachable. Dismissing the keyboard must not place a piece.
  3. Scroll a long list, distinguish two matching names, rename one, cancel deletion and then confirm it. Check VoiceOver reads the chosen row, unavailable starts and a save failure. Read a damaged and a newer row and recover a good bridge without guessing.

  *Revised 2026-12-24 (S1 play-test; the user agreed):* Find Make a remix above Your remixes. Create once with the suggested name, replace it on another creation, and use Enter or the on-screen keyboard's equivalent for Create and Rename. Distinguish matching names across levels by their visible level labels. Check the warning across levels, the refusal on the same level and the newest-first order. Use VoiceOver to identify the selected row, including its accessible ID. Record laptop and real iPad results separately.

### Approved criteria this touches

These notes apply to the UI slice. The dated revisions below were added to the earlier files on 2026-12-23, when the user approved these criteria.

| Approved criterion | Effect of the UI |
|---|---|
| [AC-M20-02](M20-visual-redesign.md) | *Revised 2026-12-23 (S1 UI, AC-S1-14).* Add **Remixes** immediately after **Sandbox** in all three opening states. It opens the list of remixes. Keep the existing primary button in each state. |
| [AC-M20-17](M20a-toolbar.md) | *Revised 2026-12-23 (S1 UI, AC-S1-16).* In a named sandbox save, show cost alone in the budget's place under Test. |
| [AC-M20-18](M20a-toolbar.md) | *Revised 2026-12-23 (S1 UI, AC-S1-16).* A named sandbox save hides the budget. Its cost keeps the ordinary text colour even above the source budget. |
| [AC-M20-19](M20a-toolbar.md) | *Revised 2026-12-23 (S1 UI, AC-S1-16 and 22).* For a named sandbox save, check the two rows, spacing and stable controls with only the cost visible in the budget area. Keep the full budget example elsewhere. |
| [AC-M20-21](M20a-toolbar.md) | *Revised 2026-12-23 (S1 UI, AC-S1-16).* In a named sandbox save, show and announce the current cost alone. Omit the budget, separator, bar, amount left and over-budget warnings. Keep the existing budget calculation and the campaign and default sandbox displays. |
| [AC-M22-09](M22-sandbox-integration.md) | Keep the save name alone in the toolbar and results, including the toolbar's existing rules for long names. See AC-S1-27 for list labels. |
| [AC-M22-05](M22-sandbox-integration.md) | Unchanged. **Sandbox** still opens the original sandbox directly, with its own bridge and saving behaviour. |
| [AC-M21-07](M21-save-resilience.md) | Unchanged. Keep one campaign notice with its existing priorities and lifetime. AC-S1-20 shows sandbox failures separately, without adding a row to the campaign notice. |
| [AC-M6-17](M06-game-loop.md) | Unchanged. Keep “Progress can't be saved in this browser” for unavailable campaign storage. A sandbox message never replaces it. |

### Re-tests for the UI

Run lint, typecheck, unit and integration tests, coverage (general 80% tier for screens), trace and all S1 checks directly. Run all browser milestones for shared layout, including M20a/b and M22, plus the end-to-end suite including `wf05-reload`, touch in iPad landscape and Claude's campaign checks across the full journey. Compare single-file builds against Q2 and AC-M14-27. Neither slice changes physics or level data, so no separate determinism, calibration or lesson run.

For both builds use the same Node version and clean installs on the current merge base with `origin/main` and the build commit. Record both SHAs, non-empty `dist-single/bridge-game.html` byte counts and the difference. Refresh the comparison when the base moves.

## Play-test fixes — Naming and finding a remix

The four fixes come from feedback 2, 3, 8 and 7 in `docs/playtest/s1-feedback/README.md` at `4333bda3c563e4d14506f9518685e1d77b3b4c83`. The user's answers and panel ordering decision are in `docs/sandbox/decisions.md` at `4b8b5b9b2abbd561b5fc6c72b02642eb56460c5c`. Work is in the Remixes panel in `src/ui/sandbox/` and its store in `src/sandbox/`. S2 option B is a Sandbox screen with Free build, Remix a level and saved remixes below. The train, failure wording and Erase feedback belong to the main lane.

- **AC-S1-24** `[Browser]` **Create with a name already filled in.** On opening Create, focus the labelled field and select the whole suggestion so typing replaces it. Try “Remix 1”, “Remix 2” and so on. Use the first name that no readable save on any level already uses, comparing exact trimmed names. The suggestion contains only “Remix” and the number. The chosen level has its own label.
  - Check the empty list and a gap such as existing “Remix 1” and “Remix 3” on other levels. Create with the suggestion as-is, replace the entire selection by typing, and cancel without making a save. Compute a fresh suggestion each time the form opens and keep the player's value while they change the start choice or correct an error.

- **AC-S1-25** `[Browser]` **Enter confirms a name.** Pressing Enter in the focused Create or Rename name field has the same result as clicking its primary button. A valid name makes one save and opens the chosen start, or renames only the chosen save and returns to the list. Both paths trim the name in the same way. For a blank or 41-character name after trimming, show the same visible error as the button, keep the entered text and selected start where applicable, and leave storage as it was. Correct the name and retry.
  - Check that a single press or its auto-repeat submits at most once, including when an invalid submission leaves the form open. Enter used to confirm text composition stays with the input. Cancellation and delete confirmation keep their existing actions.
  - On Create and Rename, visibly warn before confirmation if the trimmed name matches a save on a different level only. The player can continue with the same primary action. For a same-level match, show an error on either submission path, keep the form and its values available for correction, and leave storage unchanged. Check both types of match, a name that matches saves on both levels, and keeping the current name of a save, including an existing same-level twin. The error takes priority over the warning.

- **AC-S1-26** `[Logic]` **Supply the saved level and last change to the list.** Extend the readable entries returned by `SandboxStore.load()` with the saved source's pack and level IDs, the level name from the validated `scenario.name` and the save's `updatedAt`. Keep the existing list fields, failure reasons and index repair rules. Supply this metadata for existing version 1 saves, including when the original level is absent or now has a different name, and for readable records recovered from a missing or stale index. Unreadable and newer entries still carry their own ID and reason without guessed metadata. Reading this information from a consistent store requires no writes or removals.

- **AC-S1-27** `[Browser]` **Know which level each remix is for.** Each readable row shows the save name and its saved level name as plain text, for example “My arch · Stone arch”. An unreadable or newer row shows its reason. Include the ID in each row's accessible name with the visible labels, and keep it off screen throughout the panel, including rename and delete forms. Check two saves with the same name on different levels and two existing saves with the same name and level. Open, Rename and Delete target only the chosen ID. Long names and level labels wrap within AC-S1-22's layouts.

- **AC-S1-28** `[Browser]` **See the most recently changed remix first.** Order the readable rows by `updatedAt`, latest instant first. For equal times, compare save IDs as strings in ascending code-unit order. Put unreadable and newer rows after the readable rows, using that same ID order. Say “Most recently changed first” above a list with readable saves. Apply the order to the displayed rows only. The save and index formats, catalogue order and storage enumeration stay as they are.
  - Seed records whose key order and creation times differ from their last change times. Check equal times and a mix of readable, unreadable and newer rows. A successful rename or saved bridge or vehicle edit changes the order on the refreshed list when its timestamp advances. Simply opening a bridge, cancelling a change or failing to write the save leaves its position as it was. If a save write succeeded and only the index write failed, order by the saved record and show the existing warning (AC-S1-20). Check the same order after reload, including when listing recovered records after failed repair or from a read-only index.

- **AC-S1-29** `[Build]` **Keep the single-file build within budget.** Allow **2,000 bytes** of growth over the build branch's current merge base with `origin/main`. The result must also meet AC-M14-27's **470,000-byte** overall limit. Use the same Node version, `npm ci` and `npm run build:single` for both revisions. Record both full SHAs, both non-empty `dist-single/bridge-game.html` sizes and the difference. Refresh the baseline when the merge base changes. Once the slice has merged, keep only the overall size check under the rule in `docs/TESTING.md` §6. *Revised 2026-12-24 (the user's rule for merged slices, docs/TESTING.md):* the 2,000-byte limit was met when these fixes merged; the test now checks only the overall limit.

- **AC-S1-30** `[Browser]` **Find the levels you can remix above your saves.** Put the Make a remix heading and eligible levels before the Your remixes heading and saved list in the existing panel. Keep the same order on screen, in the reading order and when tabbing through available actions. Check a long saved list, the no-saves message under Your remixes and the no-eligible-levels message under Make a remix. A newer read-only index still lets you inspect and open readable saves and disables or hides creation as in AC-S1-19.

### Approved test impact

Proposed changes for user approval in the tests phase:

| File in `tests/acceptance/s01/` | Approved test title | Proposed change |
|---|---|---|
| `ui-saves.spec.ts` | AC-S1-17: automatic saving keeps two identical names separate through switching and reload | Seed two same-level twins as existing version 1 records. Keep the automatic-save, bridge and vehicle checks through switching and reload. Check the visible name and level, and find each ID through its accessible row name. |
| `ui-saves.spec.ts` | AC-S1-18: cancel, correct and rename the last open twin to 1 characters<br>AC-S1-18: cancel, correct and rename the last open twin to 40 characters | Use the legacy twin fixture. Keep cancellation, validation, saved bridge and neighbour checks by ID. |
| `ui-saves.spec.ts` | AC-S1-18: delete by ID, cancel first, reload and remove the last twin | Use the legacy twin fixture. Confirm the visible name and level and the selected ID in the confirmation's accessible name. Keep cancel, reload, exact-key and neighbour checks. |
| `ui-saves.spec.ts` | AC-S1-19: only confirmed deletion can change an unreadable or newer row beside a working bridge | Check IDs in the accessible row and confirmation names. Keep the visible reasons and all selected-key, cancel and delete checks. |
| `format.test.ts` | AC-S1-01: opens two equal trimmed names by their own IDs | Seed same-level legacy twins with different designs. Keep both open-by-ID assertions. Add create and rename coverage for the new duplicate rule, including same-level refusal before any write, cross-level acceptance and unchanged-name rename. |
| `scenario.test.ts` | AC-S1-03: two sessions from one source have distinct level IDs and share no mutable data | Create the second save with a distinct name. Keep the same source and isolation assertions. |
| `writes.test.ts` | AC-S1-06: allocates s1 then s2 at the same instant, saving each before its index | Use a distinct name on the second create and reflect it in the expected index. Keep the timestamps, IDs and write order. |
| `writes.test.ts` | AC-S1-06: uses a saved nextId ahead of the highest remaining ID | Use a new name when creating s7 beside s1. Keep the nextId assertions. |
| `recovery.test.ts` | AC-S1-07: allocates above the highest unreadable save number after a scan | Use a new name for the created save. Keep the unreadable record and the allocation assertions. |
| `caps.test.ts` | AC-S1-05: create accepts 500,000 characters including the new index, counting replacements once<br>AC-S1-05: create refuses 500,001 even when only the updated index would cross the limit | Use a free name for the second save and recalculate the fixture to reach the same character limits. |
| `caps.test.ts` | AC-S1-05: accepts the hundredth save alongside unreadable and newer keys<br>AC-S1-05: refuses save 101 with a complete index and no evictions<br>AC-S1-05: refuses save 101 with a missing newer entry and no evictions | Use a free name for the attempted create so the save-count assertions exercise the cap. |

In `ui.ts`, seed old duplicate records and their matching index as legacy data, instead of asking the current store to create duplicate names. Keep `row()` and `rows()` using accessible IDs. The remaining specs that seed repeated names can use the same fixture path without edits to their assertions. This includes the legacy twins in the layout and storage-failure checks, and the 100-save fixture in `ui-failures.spec.ts`. Keep Claude's campaign-protection test and the logic guards as approved.

### Store and panel changes

`SandboxStore.create()` and `SandboxStore.rename()` must enforce the same-level duplicate rule in `src/sandbox/`. Use each operation's fresh save scan before writing so a stale panel or stale index cannot bypass the check. For rename, check the new name against other saves and allow the target's current trimmed name. Keep the duplicate rule out of parsing, opening, bridge edits and deletion so existing duplicates remain usable. The panel uses AC-S1-26's source metadata for the cross-level warning. The save and index formats already hold the necessary data.

Test the new criteria under `tests/acceptance/s01/` in the tests phase. Run all S1 logic and browser checks directly for the build, since new IDs are gated until built. Include the existing S1 layout and campaign-protection checks, the M22 save-routing checks and the AC-S1-23 manual follow-up.
