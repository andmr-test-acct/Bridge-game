# S7a: Save a copy, and ask before you leave (phase 1, plan row E, first half)

**Approved by the user · 2026-12-26 (all eight questions as recommended) · one slice, one PR.** *Revised 2026-12-26 (main lane review)*: four points, of `8eac822`, read against `claude/s3-build-a`: held starter edits cleared on saving; saving the held starter from the leave question; every exit listed, with Menu in Edit guarded in `game.back()`; `adoptSave`'s contract. Plan: [phase1-plan.md](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/sandbox/phase1-plan.md) (row E, and "Changes, 2026-12-26"). Design: [round-2/README.md](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/round-2/README.md) §6 and your answers 10 to 12; [round-2/screens.md](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/round-2/screens.md) §5 (rules 7 to 13); pictures `screens-20` to `26` and `30` (they show a campaign copy; here the copy is the starter). Architecture: [2026-12-sandbox-phase1-steps.md](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/architecture/2026-12-sandbox-phase1-steps.md) Part 1 (the `copy` start). Builds on [S1](S1-sandbox.md) (storage, AC-S1-01, AC-S1-21), [S4](S4-destroy-it.md) (Destroy it, the temporary copy) and [S6](S6-landing.md) (the landing, Carry on).

**S7 is two slices (your decision, 2026-12-26).** **S7a** (this file) is the sandbox part, before the play-test. **S7b** is the campaign's "Try it in the sandbox" on the victory screen, after the play-test. **S7b stays in the plan**; its criteria come later, in its own file, numbered on from S7a (AC-S7-09 onwards). See "What S7b needs from S7a" at the end.

You can now keep a bridge you made from the starter. In Destroy it, **Save a copy** puts the starter, with your changes, into Your bridges. From then on it is one of your bridges, and changes to it save by themselves. If you have changed the starter and try to leave without saving, the game asks first, so your work is never lost without warning.

- **Depends on S4 and S6 (both merged before S7a's tests are written).** Uses S4's `{ kind: 'sandbox-copy' }` place, `DestroyRoom` (`room.bridge`, `room.choose`, its held starter edits) and the top bar and Edit bar in `src/ui/sandbox/destroy.ts`; S6's landing and `carry-on.ts`.
- **Main lane:** a short review of the two small `src/game.ts` changes (`adoptSave`, and the check in `back()`; see Conventions). No campaign files. No toolbar files: Save a copy lives in Destroy it's own top bar and Edit bar, and the toolbar's Menu reaches the leave question through `game.back()`. *Revised 2026-12-26 (main lane review)*

**In:** the `copy` start and the saved vehicle in the store (AC-S1-01, dated revision); Save a copy of the starter, in Destroy it and in its Edit; its name form, refusals, read-only and full cases; becoming one of your bridges in place; asking before you leave an edited copy (every way out of Destroy it); the starter row's line; keyboard, touch and layouts.

**Out:** "Try it in the sandbox", campaign copies and returning to the campaign result (S7b); keeping a temporary copy across a reload (your answer 11: no, in phase 1); a "Choose one to delete" list inside Destroy it when you have 100 bridges (question 4); Save a copy in Build (question 1).

## Your decisions this rests on (2026-12-25 and 26)

- Round 2: **10** ask before leaving an edited copy; **11** no copy across a reload in phase 1; **12** Save a copy of the starter, the store change being small.
- The architect's recommendation 1, approved 2026-12-25: a `copy` start for saves, with a dated revision of AC-S1-01, and an optional vehicle on `create`.
- screens.md §5: no automatic save (rule 7); Save a copy asks for a name, ready-filled, makes one save, later edits save to it and Save a copy goes (8); a refused save keeps the form and says why (9); a full library says so and removes nothing (10); an unchanged or saved copy closes at once, an edited one asks Stay, Leave or Save a copy, and Menu asks the same (11); reload loses the copy only (12); Back closes one layer at a time (13).
- S4's: the starter always opens as built; damage is never saved; the starter's edits are held while you look at other bridges on the shelf, until you leave Destroy it.
- S6's: Carry on only for saved bridges; the starter row's line was marked to change "when Save a copy arrives".
- Size: phase 1 will run over its 28,600 share (your decision on S4's size); a limit raise is being decided with the main lane from measured trials.

## Settled in this draft (each with a question where you might want otherwise)

| Topic | Recommended | Question |
|---|---|---|
| The starter row's Open a copy | Stays on Destroy it (S6's answer 3). Its line changes to say you can save a copy | 1 |
| What counts as "edited" | The bridge's pieces differ from the starter as built. Undoing back to it counts as unchanged. The vehicle, strength, Traffic and damage don't count | 2 |
| After Save a copy from the leave question | The save happens, then you go where you were going | 3 |
| 100 bridges already | A message, and the copy waits; no list to delete from inside Destroy it | 4 |
| The level name on a saved copy's row | The site's own name, "Sandbox" *(check in play-test)* | 5 |
| Size limit | 2,500 bytes | 6 |
| When the tests are written | After S6's build merges; earlier-test changes held in `tests/s7a-updates/` | 7 |

## Conventions (the interfaces the tests rely on)

- **Store** (`src/sandbox/store.ts`, `src/sandbox/save-format.ts`), as the architect proposed:
  - `Remix['start']` gains `'copy'`; `readSave` accepts it.
  - `Remix` gains optional `vehicle?: VehicleChoice`. `newSave` writes `rules.vehicle` **only when it's given**, so every save made today comes out byte for byte the same.
- **New, DOM-free: `src/sandbox/save-copy.ts`**, so `[Logic]` tests can drive it:
  - `copyName(entries, base)`: the first of "`base` copy 1", "`base` copy 2", … that no readable save on any level uses (exact trimmed names, as AC-S1-24), cut so it stays within 40 characters.
  - `saveCopy(store, { level, packId, name, design, vehicle })`: calls `store.create({ …, start: 'copy' })` and nothing else. Returns S1's `Result<{ id }>`.
  - `edited(design, original)`: `true` when the pieces differ (joints by ID and position, members by ID, ends and material, bought piers). A piece deleted and drawn again usually gets a new ID, so it counts as a change. The highest-numbered piece gets its old ID back: the bridge is identical, and you aren’t asked. *Revised 2026-12-26 (the tests found the editor reuses the highest ID; the user agreed)*
*Revised 2026-12-29 (S14: the first site is renamed Ravine; the user asked)*: where this file says a copy's row reads "Sandbox", it reads "Ravine", older copies included (AC-S14-06).

- **For the starter:** `level` is `STARTER.level` (the Sandbox site, `DEFAULT_LEVEL`, name "Sandbox"), `packId` is `STARTER.packId` (`'sandbox'`), `base` is "Starter bridge". *Revised 2026-12-26 (main lane review):* which design and vehicle depends on what's on show:
  - **The starter on show:** `design` is the bridge as in Edit (whole, no damage), `vehicle` is `game.vehicleChoice`.
  - **One of your bridges on show, the starter's edits held** (only from the leave question, AC-S7-05): `design` is the **held** starter design (`DestroyRoom`'s `starter`), never the open bridge's; `vehicle` is the **car** (`STARTER.vehicle`), because S4 doesn't hold the starter's vehicle and reopens it with the car (question 8). `adoptSave` is **not** called: the open bridge stays the save it was, unchanged.
- **`src/game.ts`, change 1: `game.adoptSave(saveId, name)`.** *Revised 2026-12-26 (main lane review).* After a successful save of the starter **on show**, the open bridge becomes that save **without navigating**:
  - It works only when `game.place.kind === 'sandbox-copy'`; otherwise it does nothing and returns `false`.
  - It sets `place` to `{ kind: 'sandbox-save', saveId }`, `level.name` to the save's name and `picked` to the current `vehicleChoice` (so each later write keeps the vehicle). It clears `unsaved` and `sandboxMessage`.
  - It clears the open `DestroyRoom`'s held starter, so "Starter bridge" opens as built afterwards and the leave question doesn't ask about edits already saved.
  - It writes nothing itself (the save was already written by `saveCopy`). It emits `'change'` only, not `'level'` or `'screen'`, so S6's `update()` sees the new place.
  - The run, its view (ready, card, replay), the strength, Traffic, the camera and Edit stay as they are. **Undo history stays:** Undo after saving steps back past the save, and that step is saved like any edit.
  - After it, `destinationOf` gives `{ store: 'sandbox', saveId }`, so the next edit saves through S1's automatic saving.
  - *(Names optional; if the build picks others, the Conventions follow with a dated note.)*
- **`src/game.ts`, change 2: `game.back()` asks the open `DestroyRoom` first.** *Revised 2026-12-26 (main lane review).* When `game.destroy` is set and the starter copy is edited (on show or held), `back()` opens the leave question instead of navigating, and the question's Leave then navigates as `back()` would have. **`toolbar.ts` isn't touched.** **`game.navigate()` stays unguarded,** so no campaign route can change. *Checked 2026-12-26:* the toolbar's Menu in Edit is `levels-button`, which calls `game.back()` (`src/ui/toolbar.ts` line 60 on `23e522b`; line 46 on `codex/toolbar-build`), and `back()` from Build in the sandbox navigates to the opening at once (`src/game.ts` line 630).
- **Destroy it's own exits** (in `destroy.ts` and `destroy-room.ts`) go through the same check: `DestroyRoom.back()` at the last layer (today `game.navigate('sandbox')`), and Destroy it's Menu (`destroy-menu`, today `game.navigate('menu')` directly, `destroy.ts` line 43).
- **Test IDs** (prefix `destroy-`, in `src/ui/sandbox/destroy.ts`):
  - `destroy-save-copy`: Save a copy, in the top bar beside the "Temporary copy" tag, and in Edit's bar beside Back to Destroy it (the same control moves, as Back does today).
  - `destroy-copy-form` (the name form, `role=dialog`), `destroy-copy-name` (its field), `destroy-copy-save`, `destroy-copy-cancel`, `destroy-copy-error`.
  - `destroy-leave` (the leave question, `role=alertdialog`), `destroy-leave-stay`, `destroy-leave-go`, `destroy-leave-save`.
- **Test hook** (test builds only): `getDestroyState()` (S4's; *Revised 2026-12-26, its name corrected; the user agreed*) gains `edited: boolean` and `bridge.kind` `'starter' | 'save'` as today.
- **Words** from the pictures and S4 are decided: "Save a copy", "Temporary copy", "Saves as you edit", "Leave your changes?", "Stay", "Leave", "Cancel", "Save". Everything else is marked *(check in play-test)*, and its tests check that the words exist and fit, not their exact text.

## Criteria

### Saving a copy

- **AC-S7-01** `[Logic]` **The store takes a copy.** *(Revises AC-S1-01, dated; see "Approved criteria this touches".)*
  - A save created with `start: 'copy'` round-trips with every field as AC-S1-01's table, for the starter's site (`source` `{ packId: 'sandbox', levelId: 'sandbox', levelHash }`) and for a campaign level (S7b's case, tested now because it costs nothing).
  - Given `vehicle: 'heavy-truck'`, `rules.vehicle` is `'heavy-truck'` and `open()` returns it. Without `vehicle`, the stored text is **byte for byte** what today's `create` writes, for each of `empty`, `road`, `best` and `last`.
  - `readSave` still refuses an unknown start (`'other'`).
  - S1's caps, name rules and write order apply unchanged: 25,000 characters a save, 500,000 in all, 100 saves; a same-level duplicate name is refused before any write.
  - Writes only `bridge-game.sandbox.` keys.
  - *Checked 2026-12-26:* `create` with `start: 'copy'` is refused today only by `readSave`'s start list (`src/sandbox/save-format.ts` line 78 on the S4 build, `origin/claude/s3-build-a` `23e522b`); `newSave` takes no vehicle (line 40).
  - **An older game** reading a `copy` save says "This save can't be read." and offers Delete (the architect's accepted risk). Nothing to test.

- **AC-S7-02** `[Logic]` **Naming and saving a copy, and what "edited" means.** With `save-copy.ts`, S1's store and an in-memory storage:
  - `copyName` gives "Starter bridge copy 1" with no saves; "…copy 2" when "Starter bridge copy 1" exists on any level; "…copy 1" again once that save is deleted. Unreadable rows don't count.
  - `saveCopy` makes exactly one new save, with `start: 'copy'`, the given design, the vehicle and the site. The design given is not changed, and later changes to it don't change the save.
  - **Refusals** return `{ ok: false, reason }` with S1's words and write nothing: a blank or 41-character name; a same-level duplicate; 100 saves already; over 25,000 or 500,000 characters; a `setItem` that throws; a read-only (newer) index.
  - `edited` is `false` for the starter as built and after undoing back to it; `true` after adding, removing or moving a piece, or changing a material; `true` after deleting a piece and drawing it again (not the highest-numbered one; see the Conventions). *Revised 2026-12-26 (the editor reuses the highest ID; the user agreed)*
  - The same inputs give the same save, every time (the clock injected).

- **AC-S7-03** `[Browser]` **Save a copy of the starter.**
  - *Revised 2026-12-27 (S12: the free build has its own Save a copy, reusing this form (AC-S12-02); "starter only" is about Destroy it; applies from the S12 build; the user agreed)*
  - **Where:** in Destroy it, while the starter is on show, **Save a copy** (`destroy-save-copy`) sits in the top bar beside "Temporary copy". In Edit it sits in Edit's bar. It shows in every view of Destroy it (ready, shaking, replay, card, "Why") *(check in play-test)*. It doesn't show for one of your bridges.
  - **The form** (as `screens-22`): the heading "Save a copy", a line such as "It joins your bridges in Sandbox. Changes to it then save by themselves." *(check in play-test)*, a labelled Name field ready-filled with `copyName` and selected, Cancel and Save. **Enter** in the field does what Save does (AC-S1-25). Cancel and Escape close it with nothing written, focus back on Save a copy.
  - **On Save,** in place, with nothing reloaded:
    - The top bar shows the new name, and the tag changes from "Temporary copy" to S4's tag for your bridges, "Saves as you edit" (`src/learning/destroy-words.ts`). Save a copy goes.
    - The status strip says it was saved, for example "Saved to your bridges. Changes now save by themselves." *(check in play-test)*, announced once.
    - What was on screen stays: the run and its phase, any end card or replay, the strength, Traffic, the camera, Edit if you were in it.
    - The saved bridge is the whole bridge as in Edit, with your edits and without damage, and the vehicle chosen. A shake after saving writes nothing; a later edit saves to that one save (AC-S1-17), never a second one.
  - **Afterwards:** the bridge is in Your bridges (newest first, with its picture) and on Destroy it's shelf. It opens in Build and in Destroy it with the same pieces and vehicle, after a reload too. Its row reads its name and "Sandbox" (question 5). Back from Destroy it now leaves without asking, and Carry on reads "Carry on destroying" with its name (S6).
  - **The starter itself is unchanged:** choosing Starter bridge on the shelf, the door or the row opens it as built.
  - **Held edits don't come back** (*Revised 2026-12-26 (main lane review)*): edit the starter, choose one of your bridges on the shelf, choose Starter bridge again (your edits are back, as S4 does), then Save a copy. Choosing Starter bridge on the shelf now opens it **as built**, and Back leaves without asking. *Found by the main lane:* without clearing, `choose(null)` passes on the held design, because `room.starter` stays set (`destroy-room.ts` lines 218 to 227 on `23e522b`).
  - **A later edit keeps the vehicle** (*Revised 2026-12-26 (main lane review)*): save a copy with the heavy truck chosen, edit it, reload, reopen it in Build and in Destroy it: the heavy truck is still its vehicle (`picked`, set by `adoptSave`).
  - **Undo after saving** steps back past the save, and the reopened save matches what's on screen.
  - **The starter row's line** (AC-S6-02) becomes, for example, "A bridge to shake. Save a copy to keep your changes." *(check in play-test)*. Open a copy still opens Destroy it (question 1).
  - **Campaign isolation:** across saving, refusing, cancelling and leaving, AC-S1-21's check holds: zero writes, removals or clears outside `bridge-game.sandbox.` (S4's allowed `bridge-game.forces` aside), and campaign progress byte for byte the same.
  - *Revised 2026-12-29 ([S15-ready-bridges.md](S15-ready-bridges.md); the user agreed; applies from the S15 build):* Save a copy works for all five ready-made bridges, and suggests that bridge's name.

- **AC-S7-04** `[Browser]` **When the copy can't be saved.**
  - **A refused write** (full storage, `setItem` throws): the form stays open with the reason (`destroy-copy-error`, announced) and Save reads "Try again" *(check in play-test)*. The copy, your other bridges and Your bridges are unchanged. Try again works once storage allows.
  - **A name refused** (blank, 41 characters, a starter copy already called that): S1's message in the form, the text kept.
  - **Read-only** (a newer index, AC-S1-19) or **no sandbox storage:** Save a copy is shown but disabled, with its reason associated and visible on focus or tap, in S1's words.
  - **100 bridges already** (as `screens-24`, without "Choose one to delete"; question 4): the form is replaced by "You have 100 saved bridges, the most there can be. Delete one in Sandbox, then save this copy." *(check in play-test)* and one button, OK, back to Destroy it. Nothing is removed. The copy stays, with your edits.
  - In every case you stay in Destroy it with your edits, and the leave question still guards them.

### Leaving

- **AC-S7-05** `[Browser]` **Ask before leaving an edited copy.**
  - **When it asks:** you leave Destroy it while the starter copy is edited (`edited` true), **whether or not it is on show**: S4 keeps the starter's edits while you look at one of your bridges, and leaving would lose them.
  - **When it doesn't:** the starter is unchanged (including after Undo back to as built); it was saved (it's now your bridge); or you're only moving inside Destroy it (Edit and back, the shelf, the card, the replay, Why). Changing only the vehicle, strength or Traffic, or shaking, doesn't count (question 2).
  - **Every way out asks,** each one tested (*Revised 2026-12-26 (main lane review)*):
    1. Destroy it's Back (`destroy-back`) at the last layer;
    2. Escape at the last layer;
    3. the browser's Back at the last layer (through `app.ts`'s `onPop` and S4's `sandboxHistory`, which close Destroy it's layers);
    4. Back again **without browser history** (AC-S2-05's init script);
    5. Destroy it's Menu (`destroy-menu`);
    6. the toolbar's Menu in Edit (`levels-button`, through `game.back()`);
    7. Back in Edit's bar while Edit is the last layer is **not** an exit: it returns to Destroy it (S4).
    - Not exits: the shelf and its choices, the card's "Change bridge" and "Now try to smash the starter bridge", Edit and Back to Destroy it, Why and the replay. `app.ts`'s `game.navigate('menu')` at line 420 runs once at start-up, before Destroy it can open.
  - **The question** (`destroy-leave`, as `screens-25`): "Leave your changes?", a line such as "You changed the starter bridge and haven't saved it." *(check in play-test)*, and **Stay**, **Leave**, **Save a copy** (the purple one). It's modal; keys underneath are inactive.
    - **Stay**, Escape, or the browser's Back while it's open: closes it, nothing else changes. Asking again works the same way.
    - **Leave:** goes where you were going, as S4 does today. The starter's edits are gone; it opens as built next time.
    - **Save a copy:** opens AC-S7-03's form. On Save you go where you were going (question 3); Cancel returns to the question. A refused save keeps you in the form, then the question, never leaving silently.
    - **From one of your bridges, with the starter's edits held** (*Revised 2026-12-26 (main lane review)*): Save a copy saves the **held** starter design with the car (Conventions; question 8), and doesn't adopt it. **Test:** the open save's stored text is **byte for byte** the same before and after, and the new save holds the held design, not the open one.
  - **Reload or closing the tab** doesn't ask (your answer 11). The edits are lost, nothing else.
  - **Browser history stays tidy:** after Stay, the browser's Back asks again (the entry is put back); after Leave, one Back press has left. Ten rounds of edit, Back, Stay, Back, Leave leave no stale layer, entry or timer.
  - *Checked 2026-12-26:* `DestroyRoom.choose` keeps the starter's edits in `room.starter` while another bridge is open (`src/ui/sandbox/destroy-room.ts` lines 49 to 51 and 217 to 227 on `23e522b`).
  - *Revised 2026-12-29 ([S15-ready-bridges.md](S15-ready-bridges.md); the user agreed; applies from the S15 build):* the question names the bridge, and also asks when you choose another ready-made bridge.

### For everyone, size and you

- **AC-S7-06** `[Browser]` **Keyboard, screen reader, touch and layouts.**
  - *Revised 2026-12-27 (S12: the free build reuses this form, with its own focus return (AC-S12-02, AC-S12-07); applies from the S12 build; the user agreed)*
  - Both forms are native dialogs with labelled controls. Focus goes to the Name field (selected) and to **Stay** respectively, so Enter on the question never leaves or saves *(check in play-test)*. Tab stays inside; Escape is Cancel or Stay; Enter activates; Space types in the field and otherwise stays the pan key. Closing returns focus to the control that opened it, or after Save to the bridge's name in the top bar.
  - The headings and messages are read out once.
  - **Touch:** every new control is at least 44 × 44 CSS px.
  - **Layouts:** iPad landscape 1024 × 768 and 1180 × 820 at DPR 2, and laptop 1280 × 800, 1366 × 768 and 1280 × 720, with S1's wide test font. The top bar fits Back, "Starter bridge", "Temporary copy", Save a copy and Menu in one row; Edit's bar fits Back, Back to Destroy it and Save a copy without covering the toolbar; both dialogs fit with a 40-character name and the longest message. Nothing overlaps, is clipped or scrolls sideways. *To be measured:* S4's top bar has not been measured with a fifth control.
  - iPad portrait may need panning, but nothing is cut off or unreachable.

- **AC-S7-07** `[Build]` **Small.** This slice adds at most **5,000 bytes** to the single file over its merge base (question 6), measured as in AC-S3-10 (same Node, `npm ci`, `npm run build:single`, both SHAs recorded). *Revised 2026-12-27 (the build measured 4,422; the user agreed)*
  - The file stays within the overall limit in force when it merges (531,000, or the raised figure agreed with the main lane).
  - **Evidence:** the prototype's "campaign route, save and leave dialogues" measured **5,339** together (`docs/sandbox/prototype-size.md` on `codex/sb-prototype`). S7a has the save form, the leave question and the store change, but not the victory-screen button, the return route or the result restore; about 40 to 50% of it, so 2,100 to 2,700 (*estimate*). The architect estimated the store part at 60 to 120 and the button and name form at 400 to 800.

- **AC-S7-08** `[Manual]` **You play it,** on a laptop and a real iPad in landscape (Safari and the Claude app recorded separately):
  - Edit the starter so it survives Severe, save a copy, and find it in Your bridges and on the shelf. Was the ready-made name fine?
  - After saving, edit it again, leave, and reopen it in Build. Are the changes there?
  - Edit the starter, then press Back, Menu and the iPad's back gesture. Did the question appear each time, and were Stay, Leave and Save a copy clear?
  - Undo all your edits, then press Back. Did it leave without asking, as you expected?
  - Edit the starter, look at one of your bridges on the shelf, then press Back. Did the question make sense?
  - Use Carry on for the saved copy.
  - Keyboard only, touch and VoiceOver on both forms.

## Approved criteria this touches (each needs your yes, dated)

Each note says "*Revised YYYY-MM-DD (S7a: …; applies from the S7a build, whose tests are in `tests/s7a-updates/`; the user agreed)*".

| Criterion | Change | Kept |
|---|---|---|
| AC-S1-01 | `start` is one of `empty`, `road`, `best`, `last` **or `copy`** (a bridge saved from a temporary copy). `rules.vehicle` is written at creation when a vehicle is given | Every other field and check; saves made today byte for byte the same |
| AC-S4-01 | Back, Escape and the browser's Back from Destroy it's last layer, and Menu, ask first when the starter copy is edited (AC-S7-05). The starter’s top bar gains Save a copy (AC-S7-03). *Revised 2026-12-26 (the user agreed)* | Every route and its focus when nothing is edited |
| AC-S4-02 | "Edits to the starter are kept only while you stay in Destroy it; leaving or reloading loses them" becomes: leaving asks first (AC-S7-05); Save a copy keeps them (AC-S7-03); reloading still loses them | The starter always opens as built; damage never saved; everything else |
| AC-S4-09, AC-S5-12 | The keyboard order has Save a copy in the top bar, between the bridge’s name and Menu. *Added 2026-12-26 (the user agreed)* | Every other stop in the order |
| AC-S6-02 | The starter row's line says you can save a copy. "S7 changes it" is done | Open a copy opens Destroy it; everything else |

**Not changed:** AC-S1-13 and 15 (the chooser's four starts; `copy` is never offered there); AC-S1-21 (a copy writes only inside the prefix); AC-S6-03 (a saved copy is a `sandbox-save` place, so `recordFor` already handles it); AC-M22 (the free build is untouched).

## How the earlier tests change without turning `main` red

As S4 and S6 did. S1 and S4's tests run on every full check, and can't see the question until the S7a build exists.

- **The S7a tests PR** adds S7a's failing tests (gated as `planned`) and **`tests/s7a-updates/earlier-tests.patch`** with a README listing each file and criterion. The originals aren't edited.
- **The S7a build PR** applies the patch in its own commit and deletes the folder.
- **Provisional list** (the test writer recounts on `main` after S6 merges): `s04/routes.spec.ts`, "starter edits survive Put it back but disappear on leave" (line 152 on main `706284f`): after Back, press **Leave**. Probably unchanged: S1's `format.test.ts` and `import.test.ts` (they loop over the four starts and refuse `'other'`; *per the architect, not re-run here*); S4's other routes (they leave without editing); S6's starter-row test (its line is *check in play-test*, so the test checks only that a line exists).

## Implementation tests expected

- **Logic (Vitest):** AC-S7-01 (round trip, byte-for-byte old saves, vehicle, refusals); AC-S7-02 (`copyName`, `saveCopy`, every refusal, `edited`, determinism).
- **Browser (Playwright, fake clock):**
  - AC-S7-03: save from Destroy it and from Edit; Enter and Cancel; the in-place change; the row, shelf, Build and reload; the starter unchanged; held edits not coming back; the vehicle kept after a later edit; Undo after saving; Carry on; the zero-writes recorder. *Revised 2026-12-26 (main lane review)*
  - AC-S7-04: refused write and Try again; refused names; read-only and no storage; 100 saves.
  - AC-S7-05: each of the six ways out, with and without history; Stay, Leave, Save a copy; unchanged, undone, saved and held cases; saving the held starter with the open save byte for byte unchanged; reload; 10 rounds. *Revised 2026-12-26 (main lane review)*
  - AC-S7-06: focus, Tab, Escape, names, 44 px, the five sizes plus portrait.
- **Build:** AC-S7-07, the size script as in S3.

*CI time budget:* about **6 minutes** of new tests (*Revised 2026-12-26 (main lane review)*: was 5, with the added exits and routes): about 18 browser tests at 15 to 30 s, and logic tests in seconds. It joins the shortest acceptance group (with `"S7": "planned"` (*Revised 2026-12-26: the runner’s milestone ID is S7; the user agreed*) in `tests/milestones.json` in the same commit); no group goes past about 20 minutes.

## Re-tests

S1 (the store, every format test), S4 (routes, shelf, edit), S6 (the landing, Carry on, the starter row), M21 (always opens) and M22 (saves), plus the main lane's review of `game.adoptSave` and the check in `game.back()`. Campaign navigation is unchanged because `game.navigate()` isn't guarded; the M6 and M13 route tests run in CI's full check as usual.

## What S7b needs from S7a (leave room; don't build)

- **Campaign copies** reuse Save a copy and the leave question unchanged. S7b supplies `level` and `packId` from `packOf(levelId)` (the architect's note), `base` from the level's name (for example "Wider gap copy 1"), and a place for the copy whose `destinationOf` is `null`.
- **The question's line** names the campaign bridge for a campaign copy ("Your Level 2 bridge is safe either way", as pictured); for the starter it doesn't.
- **Leaving a campaign copy** returns to the same result screen (screens.md §5 rules 13 and 14), not to the Sandbox screen. `edited` and the question don't change.
- **IDs** continue at AC-S7-09.

## Questions for you (answered 2026-12-26: all eight as recommended)

Recommendations first. You can answer in one line, such as "all as recommended" or "yes except 4".

1. **The starter row's Open a copy keeps opening Destroy it** (S6's answer 3), now that copies can be saved? *Recommend yes.* Opening it in Build would need Save a copy and the leave question in the Build toolbar (the main lane's files, being redesigned), and a temporary copy in Build that S4 doesn't have. In Destroy it, Edit already gives you the full editor, with Save a copy beside it. The other option is Build, matching the other rows' Open, at about 500 to 1,000 more bytes and a toolbar change.
2. **"Edited" means the pieces differ from the starter as built,** so undoing back to it leaves without asking, and changing only the vehicle doesn't ask? *Recommend yes.* It asks only when you'd really lose work. The other option asks after any edit, even undone, which is simpler but asks when nothing would be lost.
3. **After Save a copy from the leave question, you go where you were going?** *Recommend yes:* you had already chosen to leave. The other option keeps you in Destroy it on the saved bridge.
4. **With 100 bridges, a message and no delete list inside Destroy it,** for phase 1? *Recommend yes.* Reaching 100 is rare; the list costs perhaps 500 to 1,000 bytes. The copy waits with your edits, and the leave question still protects it. The other option is the pictured "Choose one to delete".
5. **A saved copy's row reads its name and "Sandbox"** (the site's own name), such as "Starter bridge copy 1 · Sandbox"? *Recommend yes,* checked in play-test. The other option is "· Starter bridge", which repeats the name.
6. **This slice's own limit of 2,500 bytes?** *Recommend yes:* the plan's figure for all of row E was 5,500, and the sandbox half is estimated at 2,100 to 2,700 from the prototype. The other options are 2,000 (tight; it may need trimming) or 3,000.
7. **Write S7a's tests after S6's build merges,** with the earlier-test change held in `tests/s7a-updates/earlier-tests.patch`? *Recommend yes,* so the patch sits on S6's applied patch, not beside it.
8. **Saving the starter's held edits from the leave question, while one of your bridges is on show: use the car?** *Recommend yes* (*Revised 2026-12-26 (main lane review)*). S4 already reopens the starter with the car when you go back to it, so the car is what that copy would have had. The other option holds the starter's vehicle with its design (a small change to S4's `choose()`), so a truck you chose for the starter survives a look at another bridge.
