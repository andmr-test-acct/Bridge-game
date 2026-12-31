# S12 · Save your free build and use it in Destroy it

**Approved by the user · 27 December 2026 (all six questions as recommended).** Reviewed at `4422eaa`.

In **Build it**, save a named copy of what you see. Keep building, or go to **Destroy it** and choose the copy by name. Your free build stays yours to change.

Uses [M22](M22-sandbox-integration.md) for the free build, [S1](S1-sandbox.md) for storage, [S7a](S7a-save-a-copy.md) for copies, [S6](S6-landing.md) for Your bridges and [S4](S4-destroy-it.md) for the shelf. The main lane reviews the shared toolbar and styles. No new save format, campaign route or leave question.

## Criteria

- **AC-S12-01** `[Browser]` **Where to save.** Open Sandbox → Build it. Only in the free build editor (`game.place.kind === 'sandbox'`), show **Save a copy** (`free-save-copy`) in row 1. In reading and Tab order you get Menu, title, View, cost, Save a copy, Force Analysis when available, vehicle, Speed and Test.
  - *Revised 2026-12-30 (S20, [Help elsewhere](S20-help-elsewhere.md); the user agreed):* the toolbar has Help after Save a copy; below 1200 px the cost slot is 64 px and the button 80 px, so nothing moves.
  - Use the named bridge's cost display here. The cost still updates on edits and Undo. The cost and Save a copy together occupy exactly the space the budget took. Everything to their left stays put, including View and the grid-size control. Check their positions against the original toolbar at 1024 × 768 with the car selected (AC-M20-19). The right group and row 2 stay put. Keep Test as the only solid purple button.
  - No new button in Test, replay, results, Force Analysis, campaign, custom levels, named saves or Destroy it (including Edit). Keep the starter's own S7a button.
  - With no members, even with loose joints or a vehicle picked, keep the button in place, focusable but unavailable. Show “Add a piece first.” on focus or tap. No form or write. Add one piece to enable it. Undo or Clear back to empty disables it again. A gap or a failed crossing is fine.
  - *Revised 2026-12-29 ([S14-more-sites.md](S14-more-sites.md); the user agreed; applies from the S14 build):* free build has a fifth material, Stone. Compared with the campaign levels, only the top row and row 2 up to Erase stay in the same places; the material buttons and what follows them may differ. Everything still fits, at the same height.

- **AC-S12-02** `[Browser]` **Give it a name.** Use S7a's Save a copy dialogue. Say “Find your copy in Your bridges and Destroy it. You'll keep working on your free build.” Focus and select the labelled Name. Offer Cancel and Save.
  - Use `copyName` with “Free build”. Suggest “Free build copy 1”, then the lowest unused positive number across all readable saves. Delete 1 and it is available again.
  - Save and Enter do the same thing once. Ignore repeats and Enter during text composition. Trim first. Accept 1 to 40 characters. Keep blank or 41-character entries in the form with S1's error. A readable save with the same trimmed name on the same site, including a starter copy, blocks saving. A new warning in free Build appears before confirmation if the name matches only on another site. You can still save with the same button or Enter. This follows Create and Rename (AC-S1-25). The starter form keeps its existing behaviour without this warning. A same-site match takes priority.
  - Cancel and Escape close without writing. Return focus to Save a copy. Opening and cancelling leave your design, view, tool, vehicle and Undo history intact.
  - *Revised 2026-12-29 ([S14-more-sites.md](S14-more-sites.md); the user agreed; applies from the S14 build):* the copy uses the site you have open, not always today's.

- **AC-S12-03** `[Logic]` **One independent bridge.** Use S7a's `saveCopy` and S1's store. With a fixed clock, check one fresh ID, version 1, the trimmed name, equal creation and update times and `start: 'copy'`. Use the free site's `DEFAULT_LEVEL`, pack and level IDs both `sandbox`, and its level hash. Keep the site's materials, unlimited spending and vehicle choice.
  - Save the current editor design, including joint and member IDs and materials. Exclude the placement preview, test damage and replay. Use the current picker value for `rules.vehicle`, even if changed after the last edit. Round-trip every choice, including the convoy, train and monster truck. Neither input changes. Later edits to either design leave the other alone.
  - Keep AC-S1-06's order, save then index. Check both sides of the limits of 25,000 characters per save (key plus value), 500,000 in total and 100 saves. A refusal before writing changes no key. Never remove another save to make room.
  - Make each write fail separately. If the record succeeds and the index fails, `store.create` returns `{ ok: false, reason, recordWritten: true }` and `saveCopy` passes it through. Check the new record is readable and the old index unchanged. If the record fails or creation is refused before writing, the flag is absent and both keys are unchanged.
  - *Revised 2026-12-29 ([S14-more-sites.md](S14-more-sites.md); the user agreed; applies from the S14 build):* the copy uses the site you have open, not always today's.

- **AC-S12-04** `[Browser]` **Keep building.** On success close the form, return focus to Save a copy and announce once “Copy saved. Choose it by name in Destroy it.” Keep the free build open with its original title, design, camera, tool and vehicle. Undo still undoes the last edit. Saving again makes another independent bridge.
  - Back in Sandbox, the landing still offers your free build under Build it. Carry on stays hidden for the free place. Your bridges shows the new name, Sandbox and its picture in newest-first order. Open loads that copy in Build.
  - From Sandbox → Destroy it, start on the starter as usual. Open the bridge name. The starter comes first, then the readable saves, including the copy once. The free build itself never appears. Pick the copy and check the pieces and vehicle in Edit. Run a disaster and check the saved design is undamaged.
  - Reload and check both ways in again. Edit the named bridge and reopen it. Only that save takes the edit. Carry on now follows the last saved bridge you opened and its mode, as in S6. Build it still opens your separate free build.
  - *Revised 2026-12-29 ([S14-more-sites.md](S14-more-sites.md); the user agreed; applies from the S14 build):* the copy uses the site you have open, not always today's.

- **AC-S12-05** `[Browser]` **When saving fails.** Follow AC-S7-04. With a newer index or blocked storage, show the unavailable button with S1's associated reason visible on focus or tap. At 100 saves, count unreadable rows too. Instead of the form show “You have 100 saved bridges, the most there can be. Delete one in Sandbox, then save this copy.” OK or Escape returns to the button.
  - If the record cannot be written, keep the form, name and bridge. Announce the reason and offer **Try again**. Correct a name, or restore storage after a failed write, and retry once. Get one copy. Cancel still works.
  - The free Build form checks `recordWritten` on failure without parsing the error text. When true, report the list error and tell you the copy was saved. Offer only OK to return to Build it. Keep the record. On the next load with storage writable, repair the list and show the copy once. No second create in free Build. The starter form ignores the flag and keeps AC-S7-04’s Try again behaviour.

- **AC-S12-06** `[Browser]` **Protect your work.** Start watching storage after ordinary free edits have saved and before opening the form. Cover success, Cancel, Escape, refusals, retry and index failure. Only the new sandbox record and its index may be written. No removals or clears. Check the old saves, Carry on, `bridge-game.progress` (including the free build), its corrupt copy, guide and grid byte for byte, including absent keys. Check campaign stars, unlocks, hints, best and last designs.
  - Separately, edit the free build after copying and reload. M22 still saves that edit to the original progress record. The named copy keeps its earlier design and vehicle. Deleting the copy leaves the free build intact.

- **AC-S12-07** `[Browser]` **Room to use it.** Check 1024 × 768 and 1180 × 820 touch at DPR 2, plus 1280 × 720, 1366 × 768 and 1440 × 900 laptop, with S1's wide font. Keep the two rows at 104 px total on touch and 84 px with a mouse, 20 px between groups and the picker at 172 and 190 px respectively. Check every vehicle label, Mirror on, Cancel showing, slow speed, long cost, and empty then enabled. No clipping, overlap, sideways scrolling or movement as availability changes.
  - Keep 44 × 44 px touch targets, visible focus and S7a's labelled native dialogue. Tab and Shift+Tab stay inside. Space types in Name. Editor shortcuts cannot change the bridge behind the form. Read each heading and error once. Keep the field, errors and actions reachable with the keyboard up.

- **AC-S12-08** `[Build]` **Size.** Allow at most **3,000 additional bytes** and **550,000 bytes overall**. Compare `npm run build:single` on the build and its merge base with main using the same tools. Record both byte counts and the difference. Estimate **2,650 bytes** with the shared form and store (800 for the toolbar and styles, 1,000 for the form and saving, 600 for messages and recovery including the flag, and 250 for the new cross-site name warning). At #158's reported 540,063 bytes, the slice limit would leave 6,937 bytes. Measure again at build time.

- **AC-S12-09** `[Manual]` **Your play-test.** On a laptop and a real iPad in landscape, ask a new player to build a bridge and drop rocks on a saved copy. Give no directions. Watch where they look for Save a copy and the shelf. Ask which bridge will change if they carry on building. Try a monster truck, name the copy, then remove one piece from the free build. Find the intact copy in Destroy it, drop rocks, reload and compare both bridges. Check the keyboard, wrong taps near Test and whether the missing figures matter.

## Approved criteria this touches

Approved on 27 December 2026; each criterion below carries a dated note. They apply from the S12 build.

| Criteria | Change needed |
|---|---|
| AC-M23-77 and AC-M20-17 | Insert Save a copy after cost in the free Build row and Tab order only. |
| AC-M23-87, AC-M20-21 and AC-S1-16 | Extend cost alone to free Build. Remove the exception keeping the old free budget display. Campaign figures stay. |
| AC-M22-05 | Distinguish explicit Save a copy from ordinary free edits. Only the explicit action creates a sandbox save. Keep the free title, site and progress path. |
| AC-S7-03 and AC-S7-06 | Qualify the scope of the starter-only wording. Free Build reuses the form with its own suggestion, explanation and return focus. Only the starter changes place on success. |

Keep AC-S4-02 and answer 12 (only the named copy joins the shelf), AC-S6-01 to 05 (creating is different from opening), AC-S7-01, 02, 04 and 05, AC-S1-01, 06, 17, 19, 21 and 25, AC-M20-19, AC-M23-79 and AC-S8-04 unchanged. *Revised 2026-12-27 (tests review; the user agreed): AC-M20-19 carries a dated note, because its comparison of controls must leave out Save a copy. Its places and sizes are unchanged.* Recheck those and the revised rows above. S7a's answer 1 still sends the starter to Destroy it.

## Questions for you

1. **What goes on the shelf?** Recommend a named copy only. This keeps your live free build separate from disaster edits.
2. **Where should you land after saving?** Recommend staying in Build it with the message above. Switching to the copy would send later edits to it and change Carry on.
3. **Where should the button fit?** Recommend sharing the budget space between cost and Save a copy. You still see the cost, but “$0 / $10,000”, the meter, “$10,000 left · 0 members” and the over-budget warning all go. This matches the new Build it door subtitle, “Unlimited spending”. A separate action outside the toolbar would keep those figures.
4. **Can you save an empty site?** Recommend requiring one piece. No successful test needed.
5. **What should the copy remember?** Recommend “Free build copy 1” and the vehicle you picked, even if you never tested it.
6. **Approve the listed revisions and 3,000-byte allowance?** Recommend yes, keeping the overall limit.
