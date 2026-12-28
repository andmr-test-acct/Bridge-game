# M21: Save resilience, Acceptance Criteria

*Revised 2026-12-24 (the user agreed):* **once a slice has merged, its size test checks only the overall limit** (AC-M14-27, now **531,000 bytes**; *revised 2026-12-25*, was 470,000). So the limits written in AC-M21-08 no longer apply; the slice met them when built.

**Status:** **Approved 2026-12-23 (the user).** The user agreed the decisions below the same day (all ten recommended options: [../ideas/2026-12-save-resilience-questions.md](../ideas/2026-12-save-resilience-questions.md)). **Failing tests approved 2026-12-23** (`tests/acceptance/m21/`). **Built 2026-12-24** (AC-M21-01 to 08); **signed off by the user on the laptop 2026-12-24** and merged (PR #114); the iPad check ("Manual sign-off", item 4) is owed.

**Goal:** a damaged save never stops you playing, never costs you more than the damaged part, and you're told when something isn't being saved.

**Source:** the backlog row "Save resilience (independent review S1, S2)" in `docs/REQUIREMENTS.md`; scope agreed in `docs/ideas/2026-12-sandbox-sb0-answers.md`, question 7; timing in `docs/sandbox/decisions.md`, decision C. It merges before S1 slice (b), or any sandbox code that reads campaign data.

**Size:** one slice, 8 criteria. **CI time budget:** at most 1 minute more (mostly logic tests; two browser spec files, and one crossing at most).

**Out of scope:** any change to the save format (it stays version 1); export and import; merging two tabs' progress; designs that are readable but break a building rule, such as a piece that's too long (the backlog's "Construction legality" row); the sandbox team's own saves (AC-S1-05 to 07).

## What happens now
*Probed 2026-12-23 on `main` 65d7e88, with a seeded `localStorage` in the test build (Chromium, 1366 × 768), and with `Progress` in Node.*

| Saved data | What you get today |
|---|---|
| A level with no star whose `last` is `{}`, `5`, or has `members: null` | **The game doesn't start.** "Cannot read properties of undefined (reading 'length')", from `startState()`. The opening shows two blank buttons and Sandbox, and the test hook never appears |
| The same `last` on a level with a star | The opening works. The level opens with **no toolbar** (only the scene and grid): "Cannot read properties of undefined (reading 'some')" |
| `last` with a piece on an unknown joint, or an unknown material | The same, with or without a star: "Member m1 references an unknown joint"; "Cannot read properties of undefined (reading 'costPerMetre')". Browser Back leaves you there. Reloading brings back the menu, but the level fails again every time |
| The sandbox's `last` damaged in either way | The sandbox fails in the same way |
| `last` with a joint at `x: null` | Opens with one piece, which costs $0 |
| `last` with design `schemaVersion: 2` | Opens as if it were version 1 |
| `best` is `{}` or `"x"` | Nothing throws, but it's **stuck**: your own 3-star pass at $500 doesn't replace it |
| One level's record is `null` | **All progress goes.** The whole save moves to `.corrupt`, and you start again at level 1. No notice |
| One level's record is `[]` | That level reads as never played; no copy is kept |
| A save with `version: 2` | Moved to `.corrupt`, and removed from its key. After one piece, a new version 1 save is in its place. A later damaged save then **overwrites the only copy**. No notice |
| A version 2 save written by another tab while this one is open | The next edit here overwrites it with version 1 |
| Storage fills up while you play | The last good save stays, exactly as it was. **No notice** |
| Storage is full when the game starts | The notice shows, but so do **0 stars and an empty level**, though the save is intact: `safeStorage()` tests a write, fails, and the save is never read |
| Opening a level with a good save | Writes the progress once, before you've done anything (`Editor.restore()` emits) |
| The existing notice, in Build | It covers Fit view and the grid arrow at 1366 × 768, and Clear, Fit view, the grid arrow and Force Analysis at 1024 × 768 |

*Also checked:* all 13 bundled reference designs, and the First crossing and Soft ground designs in the pre-M8 save fixture, pass `parseDesign`. So the check below refuses none of them.

## Decisions
**Agreed 2026-12-23, the user** (Q numbers are the questions file's).
1. The milestone is **M21** (Q1), in **one slice** (Q10).
2. A level whose saved bridge is damaged opens empty, says so, and keeps its stars (Q2).
3. Nothing the game can't read is thrown away until the whole save's text is copied to today's `.corrupt` key. There's one copy, and the newest wins. If the copy can't be made, nothing is overwritten (Q3).
4. A save from a newer version is never touched. You can play from a fresh start, and you're told nothing will be saved (Q4). Each save checks for a newer version first (Q5).
5. A failed write shows a notice until a write works. The game tries again at each change. If storage is already full at the start, your progress still shows (Q6).
6. One notice, `storage-notice`, carries every save message, and never two at once. In Build it sits just under the toolbar, in the middle, and taps go through it (Q7).
7. AC-M6-17 and AC-M6-18 each get a dated note, added 2026-12-23 with the approval (Q8; the wording is under "Approved criteria this touches").
8. At most 2,500 bytes more, inside the 398,000 target (Q9).

## Conventions (M21)
- **Readable design:** it passes `parseDesign`'s rules (`src/core/design.ts`). `Progress` checks everything that needs no level: the lists, IDs, finite positions, duplicates, known materials, `piers`, `origin` and `schemaVersion` 1. **It fits its level** when every piece also ends on one of its joints, or on an anchor or pier slot of the level. That is checked before `Editor.restore()`, which checks nothing.
- **Readable best:** `stars` is 1, 2 or 3, `cost` is a finite number of 0 or more, and `design` is readable.
- **Readable record:** an object, and not a list. Its bad star and hint values are still replaced as in AC-M8-17.
- **Newer save:** a JSON object whose `version` is a whole number above 1, whatever else it holds.
- **Unreadable save:** anything else that isn't version 1 or the old version 0, as today (AC-M6-18).
- **The copy:** `bridge-game.progress.corrupt`, holding the save's exact text.
- **Test ID:** `storage-notice`, as now. Nothing new.

---

## Reading a damaged save

- **AC-M21-01** `[Logic]` (backlog S1; AC-M8-17). **A damaged design is left out, and the rest of the level stays.**
  - For each of these as a level's `last`, `Progress.last(id)` is null and nothing throws: `{}`; `5`; `"x"`; `[]`; `members: null`; no `joints`; a joint at `x: null`; two joints or two pieces with one ID; an unknown material; a piece joined to itself; `piers: 5`; design `schemaVersion: 2`.
  - The level's stars, hints, unlocks and best design stay as they were.
  - For each of these as `best`, `Progress.best(id)` is null: `{}`; `"x"`; `cost: null`; `stars: 9`; any design from the list above. The level's stars stay, and **your next own pass becomes the best design**.
  - `startState()` never throws for any of them. A damaged `last` doesn't count as a saved bridge: with no stars and nothing else saved, `kind` is `new`.
  - Good designs come back exactly as now, including the pre-M8 fixture and every bundled reference. A readable design that breaks a building rule still comes back.

- **AC-M21-02** `[Browser]` (backlog S1; AC-M6-15, AC-M20-02). **The game always starts, and every level always opens.**
  - Seed `last: {}` on First crossing with no star. The opening shows its working buttons, and Play leads to level 1.
  - Seed a `last` with a piece on an unknown joint, on a level with stars, on a level without, and in the sandbox. Each opens **empty**, with its toolbar, a cost of $0 and Undo off. You can build, test, leave and come back.
  - The level's stars still show on its card.
  - The notice says: "Your saved bridge here couldn't be read, so you're starting empty." In a level with stars it adds: "Your stars are safe." It goes when you change the design or leave the level.
  - There are no page errors at any point.

- **AC-M21-03** `[Logic]` (backlog S1; AC-M6-07, AC-M11-15). **One damaged level doesn't lose the others.**
  - Save three passed levels, then make the middle one's record `null`, `5`, `"x"` or `[]`. The other two keep their stars, hints and designs. The middle one reads as never played.
  - The usual unlocking rules then apply: the middle level is open, because the one before it has a star. The third is open, because it has its own stars. A level with no stars, straight after the damaged one, is locked until you pass the damaged one again.
  - The save isn't treated as unreadable. A save whose `levels` isn't an object still is (AC-M6-18).

- **AC-M21-04** `[Logic]` (backlog S1; AC-M6-18). **Nothing unreadable is thrown away without a copy.**
  - When a version 1 save has an unreadable part (AC-M21-01 or 03), its exact text is copied to `bridge-game.progress.corrupt` before the first write that would drop that part. The damaged save stays in its own key until then.
  - The same applies to a design that is readable but doesn't fit its level: the copy is made before the first write after the level opened empty.
  - If the copy can't be written, the save isn't overwritten. That counts as a failed write (AC-M21-06): the game tries the copy again at the next change, and saves once it works. The same goes for a wholly unreadable save.
  - Each damaged save is copied once, not at every edit. A later damaged save replaces the copy, as today.
  - **Opening a level writes nothing** to `bridge-game.progress` or its copy, whether its saved bridge is good, damaged or missing. The first change you make is saved, as now.

## A save from a newer version

- **AC-M21-05** `[Logic]` (backlog S1; M17 decision 5). **It's kept, and never overwritten.**
  - With `version: 2` or `version: 3` saved, with or without `levels`, the game starts with a fresh profile that lasts until you reload. Passes still unlock levels.
  - After a passed level, a revealed hint and an edit, `bridge-game.progress` holds exactly the same text. Nothing is written to `.corrupt`, and nothing is removed.
  - **It can arrive while you play.** If another tab has saved a newer version since this one started, the next save here leaves it alone, and nothing more is saved until you reload.
  - The guide's and the grid message's own keys still work.
  - Versions 1.5, -1 and "1" are unreadable, not newer, and are put aside as today.

## A write that fails

- **AC-M21-06** `[Logic]` (backlog S2; AC-M6-17). **The last good save stays, and the game tries again.** *(What you see is in AC-M21-07.)*
  - **Mid-session:** make `setItem` throw a quota error, or a security error, after the game has started. The next save counts as failed. The stored text doesn't change, nothing throws, and you can go on playing with all your progress. This covers all three kinds of save: an edit, a result and a revealed hint.
  - **Recovery:** once `setItem` works, the next change saves everything since the failure, and the save no longer counts as failed.
  - **Full at start-up:** if the save can be read but not written, your stars, unlocks and bridges are there as usual, and the save counts as failed from the start.
  - **Reads that start to fail** mid-session, for the guide's or the grid message's key, throw nothing. They count as not set.
  - A failed write of those two keys alone doesn't count as a failed save (AC-M19-19, AC-M20-24).

## Telling the player

- **AC-M21-07** `[Browser]` (§14.3; AC-M6-17). **One notice, in plain words, that covers no button.** *(exact words and place: check in play-test)*

  | When | Words | Until |
  |---|---|---|
  | The save is from a newer version | "Your progress is from a newer version of the game. It's safe, but nothing you do here will be saved." | you reload |
  | `localStorage` can't be read | "Progress can't be saved in this browser" (AC-M6-17, unchanged) | you reload |
  | A write failed, or storage is full at start-up | "Your latest progress isn't saved. This browser's storage is full or blocked." | a write works |
  | This level's saved bridge is damaged | AC-M21-02's words | you change the design or leave the level |
  | One or more level records were damaged | "Some saved progress couldn't be read. The rest is safe." | you open a level |
  | The whole save was unreadable | "Your saved progress couldn't be read, so you're starting again. A copy has been kept." | you open a level |

  - **Failed writes, in the browser:** make `setItem` throw after the game has started, then place a piece. The failed-write notice shows. Let `setItem` work again and place another: the notice goes, and both pieces are there after a reload. Then start the game with a good save and a `setItem` that always throws: your stars show, with the notice.
  - Only one shows at a time: the highest in the table that applies.
  - A damaged design is mentioned only when you open its level, and a damaged `best` isn't mentioned.
  - The notice covers no button on the opening, the level selection, Build, a running test, the result panel or the replay, at 1366 × 768 (mouse) and 1024 × 768 (touch). This also fixes today's overlap in Build. In Build it's just under the toolbar, in the middle. Clicks and taps go through it.
  - Screen readers announce it when it appears or changes (`role="status"`), and not again at each failed save.
  - With a good save and working storage it never shows.

## Size

- **AC-M21-08** `[Build]` (AC-M14-27). The single file is at most **2,500 bytes** larger than `main` before this slice, and at most **398,000 bytes** in all, so the earlier size targets don't move. *Measured 2026-12-23: `main` 65d7e88 is 395,071 bytes, so 2,929 are spare. The growth is an estimate: no throwaway version was built.* If another slice merges first, both numbers are measured again.
  - *Revised 2026-12-24 (the size limits clashed once M20b was counted; the user agreed):* after M20b merges, the limit in all is **400,000 bytes**, and the growth of at most 2,500 is measured from `main` with M20b. In the same change, the growth limits of the M20a, M20b and M20c2 size criteria each go up by 2,500. The tests change then. *Applied 2026-12-24: `main` 5da7f8d is 397,416 bytes; with M21, 399,910.*
  - **The 2,500 is an estimate.** M20b and the sandbox UI need their own size decision: this slice leaves about 400 bytes under 398,000.

**Build order:** build M21 after M20b, or check it against M20b's plan first, since both may touch Build's layout.

---

## Approved criteria this touches
Two have a dated note, **added 2026-12-23** when these criteria were approved (Q8). Their words and tests otherwise stay, and nothing else here has changed.

- **AC-M6-17:** "*Revised 2026-12-23 (M21; the user agreed): when storage can be read but not written, see AC-M21-06.*"
- **AC-M6-18:** "*Revised 2026-12-23 (M21; the user agreed): one damaged level (AC-M21-03) or a save from a newer version (AC-M21-05) no longer counts as corrupt.*"

| Criterion | Effect |
|---|---|
| AC-M6-17 (one notice, the game still runs) | **Stays,** with the same words. AC-M21-06 adds failures mid-session. When storage is full but readable, the notice's words differ and the progress shows: it gets the dated note above. Its test blocks `localStorage` completely, so it doesn't change |
| AC-M6-18 (corrupt data put aside, older data upgraded) | **Stays.** AC-M21-03 narrows what counts as corrupt: one bad record no longer does, nor does a newer version. It gets the dated note above. Its acceptance tests use broken JSON and a list, so they still hold |
| AC-M6-15 (stars, last and best come back) | Stays, for readable designs |
| AC-M6-16, AC-M8-15 (the best design) | Stay. A damaged best counts as none |
| AC-M6-07, AC-M11-15 (unlocking) | Stay |
| AC-M8-03 (a hint is saved straight away) | Stays |
| AC-M8-17 (saves from before M8; malformed values) | Stays. AC-M21-01 does the same for designs |
| AC-M14-30 (the notice's look and size) | Stays: it tests the blocked-storage words on the opening, which don't change |
| AC-M19-19, AC-M20-24 (the guide's and grid's own keys) | Stay |
| AC-M20-01, 02 (the opening's state and buttons) | Stay. AC-M20-01's "saved piece" means a readable one |
| AC-M14-27 and the size targets (398,000) | Stay |

**One existing unit test** needs a look, though it isn't an acceptance test: "puts corrupt data aside" in `tests/unit/storage/progress.test.ts` ends with a `null` record. It only checks for 0 stars, so it should still pass.

## Implementation tests expected
- **Unit:** the design check on its own; the version test (2, 3, 1.5, -1, "1", missing); the notice's order.
- **Integration:** a damaged design in `Game` opens an empty level, and leaving and returning works.
- **Re-tests:** M6, M8, M11, M14 (AC-M14-30), M19 (AC-M19-19) and M20 (AC-M20-01, 02, 24).

## Manual sign-off
1. In a private window, or with site data blocked, start the game: the notice reads well and is in nobody's way in Build, on the result panel and on the level selection.
2. With a damaged bridge (the build chat gives you a line to paste), open the level: is it clear what happened, and that your stars are safe?
3. With a newer save (another line to paste): do you understand that nothing will be saved?
4. The same three on a real iPad in landscape, when one is available.
