# M22: Sandbox integration, Acceptance Criteria

**Status:** **Approved 2026-12-23 (the user).** The user agreed the decisions below the same day (Q1 to Q5 as recommended, and Q6: [../ideas/2026-12-sandbox-integration-questions.md](../ideas/2026-12-sandbox-integration-questions.md)). **Failing tests approved 2026-12-23** (`tests/acceptance/m22/`). **Built 2026-12-24** (`claude/bridge-m22-build`; 412,292 bytes, +12,382 on M21).

**Goal:** the game can open a sandbox save and keep it up to date, and nothing you do there can change your campaign.

**Source:** `docs/architecture/2026-12-sandbox.md` (§§3 to 5, 10 to 13), cited below as "Arch §n"; `docs/sandbox/decisions.md`, decision B; the store built in S1 slice (a) (AC-S1-01 to 08).

**Who:** Claude builds it. The sandbox team's slice (b) and screens depend on it.

**Size:** one slice, 9 criteria. **CI time budget:** at most 1 minute more (mostly logic tests; one browser spec file, with one crossing).

**Out of scope:** any button or list that opens a save; the catalogue of cleared levels; hiding the budget (until the sandbox screens, a save still shows "$4,050 left"); any change to a save format, physics or a level. **You can't reach any of this in the game yet,** so there's nothing to play-test.

## What happens now
*Read on `main` aaf4a61. "Tried" means a throwaway version: `main`, S1 slice (a) at f9e038c (PR #107) and this change. It isn't in the repository.*

| Today | Where |
|---|---|
| Every edit goes to `progress.saveLast(key, …)`. The key is the level's ID, `'sandbox'`, or none for a custom level | `src/game.ts:866`, `:900` |
| Opening a place restores its design, which counts as an edit, so opening saves at once. M21 stops this for the campaign (AC-M21-04) | `src/core/editor.ts:137`, `src/game.ts:877` |
| **Six** campaign writes, not the architecture note's five: results, hints, the guide's flag (twice), the last design, and since M20a **the grid message** (`bridge-game.grid`) | `src/game.ts:280`, `:839`, `:308`, `:573`, `:900`, `:436` |
| "Is it the sandbox?" is asked in 8 places outside the opening and saving code | `src/game.ts:271`, `:463`, `:502`; `src/ui/screens.ts:175`; `src/ui/toolbar.ts:220`, `:275`; `src/ui/level-title.ts:7`; `src/render/effects-frame.ts:62` |
| **A copy of the Stone arch would have no Stone button.** The toolbar finds the pack from the level's ID, and `sandbox:s1` is in no pack, so it shows Road, Wood, Steel and Cable | `src/ui/toolbar.ts:30` |
| **The store doesn't return a save's name** when it opens one, but the title needs it | `src/sandbox/store.ts`, `Session` (PR #107) |

## Decisions
**From the sandbox's decision log** (`docs/sandbox/decisions.md`):
1. The place is `{ kind: 'sandbox-save'; saveId }`, and its level's ID is `sandbox:<saveId>`. `inSandbox(place)` is true for it and for the default sandbox (Arch 1 to 7).
2. Saving goes through one typed destination, so a new kind of place doesn't compile until it's routed (Arch §3).
3. The sandbox reads your campaign only through `CampaignView` (Arch §5). A last design that came from the solution isn't offered (Arch Q1). That includes one you've edited since: the mark stays until the bridge is empty (`src/core/editor.ts:524`).
4. A copy keeps its level's own materials as well as the sandbox's four (E).

**Agreed 2026-12-23, the user** (the Q numbers are the questions file's):
5. The ID is M22 (Q1), built after M20b and M21 (Q2).
6. This change adds two small things in `src/sandbox/`: the `CampaignView` type, and the save's name in what `open()` returns (Q3).
7. When a save can't be opened or written, the game holds the reason in `Game.sandboxMessage`. The sandbox screens show it (Q4).
8. At most 13,500 bytes more, and 414,000 in all (Q5). AC-S1-08 no longer limits growth (Q6).

## Conventions (M22)
- **`Game`** takes a third, optional argument, the browser's storage: `new Game(level, progress, storage)`. It builds its own `SandboxStore` from it, as `Game.sandboxStore` (null without storage). The app passes the same storage as `Progress` gets.
- **`Game.sandboxMessage`:** the reason, or `''`.
- **`Game.campaignView`:** made by `campaignView(progress)` in `src/storage/campaign-view.ts`. *Revised 2027-01-01 (M37; the user agreed):* it also exposes the read-only `offered` method.
- **`CampaignView`** (`src/sandbox/campaign-view.ts`, a type only) has exactly `stars`, `ownStars`, `best`, `last` and `levelOpen`, as in Arch §5.
- **`Game.level.name`** is the save's name in a `sandbox-save` place. The stored copy keeps the level's own name.
- **Back and Menu** lead to the main menu, as from the default sandbox. The sandbox screens may change this.
- **Test hook** (test builds only): `openSandboxSave(saveId)`. Tests put the save in `localStorage` first.
- **Campaign keys:** `bridge-game.progress`, `bridge-game.progress.corrupt`, `bridge-game.guide` and `bridge-game.grid`.
- **Guarded storage:** `GuardedStorage` in `tests/acceptance/s01/support/`. Its `foreignCalls()` lists every write outside `bridge-game.sandbox.`, so it catches the grid key too.

---

## Opening and saving

- **AC-M22-01** `[Logic]` (Arch §4; AC-S1-03, 04, 07). **Each save opens as its own place.**
  - `navigate('build', { kind: 'sandbox-save', saveId: 's1' })` shows Build with that save's design, its materials and its vehicle. The level's ID is `sandbox:s1`, and `referenceOf` gives null for it.
  - **Two saves of one level are two places.** Open A, edit it, then open B: B shows its own design and vehicle, nothing is selected, and Undo is off. Open A again: your edit is there.
  - **The save that's already open** stays as it is, with its undo history, when you go to the menu and back.
  - **One that can't be opened** (missing, damaged, from a newer version, or with a design that fails the import check) doesn't open. You stay on the same screen and place, any open bridge is unchanged, and `sandboxMessage` has the store's reason. Without storage, it says that sandbox saves can't be used here. The next save that opens clears it.

- **AC-M22-02** `[Logic]` (Arch §3; AC-S1-03, 06). **Your changes go to that save, and only there.**
  - An edit, an undo, a redo, a clear and a new vehicle are each in the save when it's opened again from storage. No other save's text changes.
  - **Opening writes nothing** to any key.
  - An edit doesn't record a vehicle: `rules.vehicle` appears only once you pick one (S1, question 3).
  - **A failed write** (storage full or blocked, a limit reached, or the save deleted in another tab) throws nothing. Your bridge stays on screen, the stored save keeps its last good text, and `sandboxMessage` has the reason. A deleted save isn't created again.
  - Once a write works, everything since the failure is saved and the message goes.

## Your campaign

- **AC-M22-03** `[Logic]` (Arch §13; AC-S1-06). **Nothing in a sandbox save writes your campaign.**
  - Use `GuardedStorage` for both `Progress` and the store. In a copy of First crossing and in one of the Stone arch: open it, edit, pass a test within the level's budget, fail one, open and close the replay, ask for a hint and for the guide's solution, change the vehicle, and leave.
  - *Revised 2027-01-01 (M35's New mark; you agreed):* one write outside the sandbox is allowed, by name: `bridge-game.whats-new`.
  - `foreignCalls()` and `changedProtectedKeys()` are both empty. *(First crossing is the guide's level, and the Stone arch opens on the 0.25 m grid: each would write its own key in the campaign.)*
  - Your stars, unlocks, hints, best and last designs read the same from `Progress` afterwards, and no `sandbox:…` record exists.
  - **The other way round:** then open level 1, edit it and pass it. That's saved to the campaign as today, and no `bridge-game.sandbox.` key changes.

- **AC-M22-04** `[Logic]` (Arch §5; decisions Arch Q1 and C; AC-M21-01). **The campaign view only reads.**
  - *Revised 2027-01-01 (M37; the user agreed).* The object has six methods and nothing else. The sixth, `offered`, reads the design available to bring into Survive (AC-M37-06). Calling all six for every level writes and removes nothing.
  - `stars`, `ownStars` and `levelOpen` agree with `Progress` and the level selection, for both packs, with no stars, some and all. The view is live: after a pass, it shows the new star.
  - `best` and `last` return copies. Changing one changes neither `Progress` nor the next copy.
  - They return null when there's no design, when it's damaged, when it doesn't fit its level (AC-M21-01's meaning), and when its `origin` is `'solution'`. They never return the bundled solution instead.
  - An unknown ID, `'sandbox'` or `sandbox:s1` gives 0 stars, null designs and not open.

## The rest of the game

- **AC-M22-05** `[Logic]` (Arch §13; AC-M6-21, AC-M5-20). **The default sandbox doesn't change.**
  - *Revised 2026-12-27 (S12: ordinary free edits still write no sandbox key; only Save a copy makes a sandbox save (AC-S12-03, AC-S12-06); applies from the S12 build; the user agreed)*
  - An older save with a sandbox bridge opens it from the menu's Sandbox button. An edit is saved to the same record in `bridge-game.progress`, and writes no `bridge-game.sandbox.` key.
  - It has the same ID (`sandbox`), title, four materials and vehicles, starting on the car.
  - It and a sandbox save are different places: open one, then the other, and each shows its own bridge.
  - Existing sandbox tests pass unchanged.
  - *Revised 2026-12-29 ([S14-more-sites.md](S14-more-sites.md); the user agreed; applies from the S14 build):* the sandbox offers five materials, with Stone. The ID, title, record and car stay.

- **AC-M22-06** `[Logic]` (Arch §4; AC-M6-13, 21; AC-M8-19). **A sandbox save plays by the sandbox's rules.**
  - A run that holds passes, even over the copied budget, with no stars, no "over budget", no Next, no bridge card and no "New best!" line. The win is celebrated as in the default sandbox. Hints, the guide, "Why this works" and the grid message are never offered.

- **AC-M22-09** `[Browser]` (Arch §4; decision E; AC-M6-06; AC-M8-19; AC-M20-17 to 20). **A sandbox save looks like the sandbox.** *(Split from AC-M22-06 on 2026-12-23, so it takes the next free number.)*
  - The first button reads **Menu**, Hint isn't there, and the vehicle picker is in its place. The toolbar and the result panel show **the save's name**, on its own, with no level number. In the toolbar, an ordinary 40-character name shows in full on two lines, at 1366 × 768 and at 1024 × 768 (touch). A wider one ends in "…", with the whole name in its tooltip (AC-M20-20). *Tried: "My stone arch with forty characters in i" fits at both sizes.*
  - **Materials:** a copy of the Stone arch or the Stone viaduct shows Road, Wood, Steel, Cable and **Stone**, and all five work. Any other copy shows the usual four. *Tried 2026-12-23 in the wide test font: five buttons fit in the second row. On the iPad, 21 px is left between Cancel's place and the budget (AC-M20-19 asks for 20).*
  - **Browser Back** into a save opens it. If the save has been deleted, you stay where you are, with no page error, and the buttons still work.
  - *Revised 2026-12-29 ([S14-more-sites.md](S14-more-sites.md); the user agreed; applies from the S14 build):* a bridge from free build or the starter shows five materials.

## Build

- **AC-M22-07** `[Build]` (Arch §10; AC-M2-11; TESTING §6). **The sandbox's code follows the browser-free rules.**
  - Lint refuses a file in `src/sandbox/` that uses `window`, `document` or `localStorage`, or imports from `src/ui` or `src/render`. The same code is still allowed in `src/ui/`.
  - `vitest.config.ts` asks for 90% of lines in `src/sandbox/**`, measured by unit and integration tests, and `npm run test:coverage` passes. *Tried 2026-12-23: lint passes, and the store's own unit tests cover 98%.*
  - S1's import guard still passes.

- **AC-M22-08** `[Build]` (AC-M14-27; Arch §12). **Size.** The single file is at most **13,500 bytes** larger than `main` before this slice, and at most **414,000 bytes** in all. The overall limit stays 430,000. *Revised 2026-12-24 (the user agreed): the overall limit is 470,000 (AC-M14-27), and once M22 has merged only that one applies.*
  - ***Note 2026-12-23:*** *430,000 looks too low for what's planned. With M20a's estimate for the rest of M18 (23,500 to 28,500 more), the file reaches about **436,000 to 441,000** before any sandbox screens. Decide when M18c or the sandbox screens are planned, whichever is first.*
  - *Measured 2026-12-23:* the throwaway version adds **12,388 bytes** (395,071 to 407,459). The store and the level check it needs are about 10,800 of that, the routing about 1,200 and the campaign view about 400. Arch §12 guessed 4 to 8 KB.
  - *How the total is made:* the M20b build so far (397,363) + M21's most (2,500) + 13,500 = 413,363. Measure `main` again before the build.

---

## Approved criteria this touches
M22's criteria change none of these files. Only the first row means a change to earlier tests, agreed 2026-12-23 (Q5).

| Criterion | Effect |
|---|---|
| **Earlier size targets** (M18, M19, M20, M21) | **Their tests need higher totals**, as each slice has done before (Q5). AC-M14-27's 430,000 stays |
| AC-S1-08 (S1's size) | Stays, and needs nothing from M22. It was revised 2026-12-23 in PR #107 (the user agreed): only the 430,000 limit applies after slice (a) |
| AC-S1-01 to 07 | Stay. `open()` also returns the name; their tests use partial matches, so they still pass |
| AC-M2-11 (browser-free folders) | Stays. One more folder follows the rule |
| AC-M5-20, AC-M6-21, AC-M8-19 (the sandbox, its vehicles, no hints) | Stay, and now apply to sandbox saves too |
| AC-M6-06 (Back), AC-M6-13 (the result panel) | Stay |
| AC-M13-04, AC-M20-20 (titles) | Stay. A sandbox save shows only its name, like a custom level |
| AC-M18-06, AC-M20-17 (the toolbar's materials) | Stay for levels and the default sandbox. Copies of Stone levels show five buttons |
| AC-M20-24 (the grid message) | Stays. It never shows in a sandbox save |
| AC-M21-04 to 07 (saves and the notice) | Stay. The notice gets no new row (Q4) |

## Implementation tests expected
- **Unit:** the destination for each kind of place; `inSandbox`; the campaign view; the toolbar's materials for a sandbox save; the title.
- **Integration:** `Game` with a real store: open, edit, fail, recover and switch.

## Re-tests
Arch §12 lists M6, M7, M8, M9, M12, M13, M18, M19 and M20. Also re-test **M2** (the lint rule), **M5** (the vehicle picker), **M14** (the effects and size), **M21** (the same saving code) and **S1**. Then `npm test`, lint, typecheck, trace, `npm run test:coverage` and the end-to-end `wf05-reload`. No physics changes, so no determinism or calibration run.

## Manual sign-off
None: nothing in the game opens a sandbox save yet. The sandbox screens' play-test covers it.
