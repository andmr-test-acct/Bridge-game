# M8: Hints and the solution guide, Acceptance Criteria

**Status:** **Done**, signed off on 2026-11-29. All 24 criteria pass; the iPad checks are deferred with M12's. (Approved 2026-11-21, decisions recorded.) Revised after M5, M6, M7 and M12, then for your decisions 1 to 9, then for decisions 10 to 13. IDs that keep their meaning are unchanged and marked *Revised 2026-11-21*. AC-M8-10 to 23 are new. *Amended 2026-11-22 after M8 play-testing:* decisions 14 to 16, and AC-M8-24 (new); AC-M8-13, 20, 22 and 23 revised.

**Decisions (2026-11-21):**
1. **Seeing the solution counts as assisted, tracing included** (REQUIREMENTS §1 and §8). Tracing can't be detected, so the rule works per visit (decision 6C).
2. *Replaced by decision 10.* (It was: an own pass at ★★ or more clears an Assisted badge.)
3. **A design loaded with Load into editor stays assisted**: its origin is `'solution'`, even on later visits, until it has no members left.
4. ~~The guide is drawn under your members.~~ *Revised 2026-11-22 by decision 14:* the guide is drawn on top of your members, as dashed lines.
5. **The guide's joints are snap points** while it's shown.
6. **Hints have four tiers, and hint 4 is the only way to the solution.** Every level has exactly four hints, revealed in order by the one **Hint** button:
   1. **Getting started:** text about the materials and the general approach. Not assisted.
   2. **The core idea:** text about the key structural idea, not the layout. Not assisted.
   3. **Part of the solution:** the see-through guide for part of the reference. *Revised by decision 12:* that part is worked out automatically, unless the level overrides it. Assisted.
   4. **The full solution:** the see-through guide for the whole reference, plus **Load into editor** with one undo. Assisted.
   - A confirmation appears before the guide is first shown on a visit.
   - Hints 1 and 2 count towards "Hints used" but don't make a pass assisted.
   - **(A)** Hint 4 replaces the separate Show Solution button.
   - **(C)** Seeing hint 3 or 4 makes every pass assisted for the rest of that visit to the level. On your next visit, the text hints are still shown, while hints 3 and 4 show as revealed but collapsed, with the guide hidden. Showing the guide again, after the confirmation, makes that visit assisted too.
   - **(E)** Exactly four hints per level.
7. **No `NoHints` objective yet.** M8 adds only the hook it needs.
8. **"Hints used: N of 4"** shows on the result panel only when at least one hint was used, and never in the sandbox.
9. **The saved-data version stays at 1.** The new fields are optional.
10. **The stars shown are your highest score without help** (this replaces decision 2 and the Assisted badge).
    - Progress keeps the best stars you earned on your own and the best stars you earned with help, separately.
    - Stars earned only with help are shown **semi-solid**: an outlined star with a light fill and a small "assisted" marker. They appear on the level-select tile, and on the result panel after an assisted pass.
    - A semi-solid star becomes solid when you earn that star yourself.
    - There is no separate badge.
    - An assisted pass still counts as passing, so it unlocks the next level.
    - **Help on a level you already have ★★★ on yourself** changes nothing you can see.
    - **An assisted ★★★ followed by your own ★★** shows two solid stars and one semi-solid star.
11. **Load into editor shows only while the full guide is on.**
12. **Hint 3 shows the first third of the span, worked out automatically.**
    - It shows every reference member whose midpoint lies in the first third of the gap. A level may give its own member list instead (`hints.partial`).
    - Either way, the validator checks that the part shown is non-empty and isn't the whole reference.
    - An override must list fewer than half of the reference's members. That limit is enforced for overrides only; for the automatic third it's a guideline for authors.
13. **Backlog:** a "joints only" hint step, before the partial solution, is logged in REQUIREMENTS §16 for after the MVP.

**Amendments (2026-11-22, from M8 play-testing):**

14. **The guide is drawn on top of your members, as dashed lines** (this replaces decision 4). Drawn underneath, hints 3 and 4 were hidden by a bridge you'd already built.
    - Guide members that one of your members already matches fade, so what's still missing stands out (AC-M8-13).
    - Taps still go through the guide, and snapping to its joints is unchanged.
15. **A Clear button** in the Build toolbar removes the whole bridge after a confirmation, as one undoable step (AC-M8-24).
16. **Retry is removed from the result panel.** It only re-ran the same deterministic test, which Replay does better. The panel's buttons are now Back to build, Next (after a pass), Level select and Replay. M6, M7 and M9 are updated to match.
17. **The guide keeps the materials' colours** (2026-11-24, revises part of decision 14). Each dashed line is drawn in its member's material colour over a dark dashed outline, so it shows which material to use and still stands out. A guide member only counts as built (matched) when your member is in the same place **and** of the same material.

*Review 2026-11-21, after M7 and AC-M5-28/29 were built:* the browser's Back button from the replay keeps the visit (AC-M8-23); River crossing's hint 2 now says "as long as" rather than "as hard as" First crossing (it has a truck, not a car); Soft ground's hint 2 points at Force Analysis's anchor check (AC-M5-28); and the milestone is renamed from "Hints and Show Solution", since there's no Show Solution button.

**Goal:** four tiers of hints in which the last two show the solution as a see-through guide; loading the solution into the editor with one undo; and stars that show what you earned on your own (§1, §2, §8, §13).
**Builds on:**
- M3 and M12: the editor's undoable edits, snapping, and the touch rules (44 × 44 px controls, nothing cut off in iPad portrait or landscape).
- M5: the deterministic simulation. Help never changes a run.
- M6: level JSON v2 with its `reference` design and `road`, the objectives registry, `Progress` (stars, best, last), the result panel and its stars, level-select tiles, and the three starter levels (which have references but no hints yet).
- M7: the result panel's **Replay** button and the replay bar. M8 adds text to the result panel, not buttons, and draws nothing in the replay.

**Out of scope:**
- "Why this works", its generated facts and the compare view. M9 adds them to hint 4 (AC-M9-15 to 17).
- A built-in `NoHints` objective (decision 7).
- More than one reference design per level.
- The "joints only" hint (decision 13).

## Conventions
These details aren't fixed by the criteria themselves. The full interfaces will be in the headers of the test files in `tests/acceptance/m08/`.

- **Level JSON** (`src/core/level-schema.ts`, `src/core/level.ts`):
  - `hints?: { text: [string, string]; partial?: string[] }`:
    - `text[0]` is hint 1 and `text[1]` is hint 2;
    - `partial`, if it's given, is the override for hint 3: the IDs of the reference members to show;
    - without `partial`, hint 3 shows the first third of the span (AC-M8-10);
    - hint 4 is the whole `reference`.
  - `LevelSpec` gains `hints?`. `LEVEL_SCHEMA_VERSION` stays 2, because the field is optional. Levels without hints, and v1 levels, load as before.
  - `validateLevel` checks `hints` (AC-M8-10) and checks that `reference` follows the level's rules (AC-M8-12). Errors keep the M6 form `"<path>: <message>"`, with list positions counted from 0 as in M6.
- **Design origin** (`src/core/design.ts`):
  - `Design` gains `origin?: 'solution'`. If it's missing, the design is your own. The test hook reports `'player'` or `'solution'`.
  - `serializeDesign` writes `origin` only when it's `'solution'`. Designs saved before M8, and your own designs, therefore stay byte-for-byte the same.
  - `parseDesign` keeps `origin: 'solution'` and rejects any other value with an error that names `origin`.
- **Editor** (`src/core/editor.ts`):
  - `Editor.loadSolution(design: Design): EditResult` replaces the design with a copy marked `origin: 'solution'`, as **one undoable step**. It goes through the same commit as `loadDesign`.
  - *New 2026-11-22 (decision 15):* `Editor.clear(): EditResult` removes every member and joint and sells every bought pier, as **one undoable step**. On a design that's already empty, it changes nothing and adds no undo step (`changed: false`).
  - It doesn't use `Editor.restore`. That method clears the undo history (it's for opening a level with its saved design), so it can't give the one undo that AC-M8-06 needs.
- **Learning** (`src/learning/`, the folder planned in REQUIREMENTS §14.1). Both modules are DOM-free.
  - `hints.ts`:
    - `HINT_COUNT = 4`;
    - `HINT_TITLES`: "Getting started", "The core idea", "Part of the solution", "The full solution";
    - `hintButtonLabel(revealed): string`.
  - `solution.ts`:
    - `referenceOf(level): Design | null`;
    - `firstThirdIds(level): string[]`: the reference members in the first third of the span, in reference order;
    - `partialIds(level): string[] | null`: `hints.partial` if it's given, otherwise `firstThirdIds(level)`. It's null when the level has no hints;
    - `partialOf(level): Design | null`: the reference cut down to those members, their joints, and the piers they attach to;
    - `solutionCost(level): number | null`: the cost including the piers the reference buys.
- **Visit** (`src/game.ts`):
  - A *visit* to a level is defined in AC-M8-23.
  - `Game` holds the visit's help state: `visitAssisted`, `guide: 'off' | 'partial' | 'full'`, whether the confirmation is open, and whether the hint panel is collapsed.
  - None of the visit's help state is saved. It's saved and restored around a test, like Force Analysis (AC-M6-13).
  - A pass is assisted when `visitAssisted || design.origin === 'solution'`. That decision is taken when the run is scored.
  - The logic tests drive the visit through these `Game` members (added when the acceptance tests were written; the hint panel's buttons call the same ones):
    - read-only `visitAssisted: boolean`, `guide: 'off' | 'partial' | 'full'`, `confirm: null | 'partial' | 'full'` (the confirmation that's open) and `hintsCollapsed: boolean`;
    - `hintsRevealed(): number`: the current level's count (from `Progress` on a bundled level, from memory on a custom one);
    - `revealHint()`: the Hint button. Hints 1 and 2 are revealed straight away. On a visit that isn't assisted, hint 3 or 4 opens the confirmation instead, and is revealed only when it's accepted;
    - `toggleGuide(kind: 'partial' | 'full')`: a hint's Show guide / Hide guide button (asking first when the visit isn't assisted);
    - `answerConfirm(ok: boolean)`: Show it or Cancel;
    - `toggleHints()`: Hide hints / Show hints.
  - `src/learning/hints.ts` also exports `assistNote(visitAssisted: boolean, origin: 'player' | 'solution'): string | null`, the `assist-note` text (AC-M8-23).
  - `ResultInfo` gains `assisted: boolean` and `hintsUsed: number`. *Revised 2026-11-21 (decision 10):* it also gains `starStates`, which is how the panel draws its three stars (AC-M8-08). *Revised 2026-11-25 (from the M8 build):* the star states aren't stored on `ResultInfo` itself, so an assisted and an unassisted run of the same design give equal `ResultInfo`s apart from `assisted` and `hintsUsed` (AC-M8-21). They come from `Game.resultStarStates()`, and the hook reports them as `getResult().starStates`.
- **Rendering:** `src/render/solution-overlay.ts` provides `overlayShapes(game, camera): DrawnOverlay | null`, in screen pixels. `drawDesign` draws it, and the test hook reports it. This follows the pattern of `analysisArrows`.
  - *Revised 2026-11-22 (decision 14):* it also exports:
    - ~~`GUIDE_COLOUR = '#c026d3'`~~ *(replaced 2026-11-24, decision 17)*: `GUIDE_OUTLINE = '#111827'`, the dark outline under each dash and the colour of the guide's joint rings. The dash itself is the member's material colour (`MATERIALS[material].colour`);
    - `GUIDE_OUTLINE_EXTRA = 2` (px): the outline is this much wider than the dash;
    - `GUIDE_DASH = [10, 6]` (10 px dashes with 6 px gaps);
    - `GUIDE_ALPHA = 0.9` and `GUIDE_MATCHED_ALPHA = 0.25`;
    - `GUIDE_MATCH_TOLERANCE = 0.01` (m).
- **Stars** (*revised 2026-11-21, decision 10*): `src/scoring/stars.ts` provides `starStates(own: number, withHelp: number): StarState[]`. It's DOM-free.
  - `StarState` is `'solid' | 'assisted' | 'empty'`.
  - It always returns three states, in order: star k is `'solid'` if k ≤ own, `'assisted'` if own < k ≤ withHelp, and `'empty'` otherwise.
  - For example, `starStates(2, 3)` is `['solid', 'solid', 'assisted']`.
- **Progress** (`src/storage/progress.ts`). *Revised 2026-11-21 (decision 10):* the earlier `assisted(id)` and the badge flag are gone.
  - **The level record stays at version 1 (decision 9):**
    - `stars`: unchanged from M6, the most stars ever earned, with or without help. Unlocking still uses it, and older builds still read it;
    - optional `ownStars`: the most stars earned without help;
    - optional `assistedStars`: the most stars earned with help;
    - optional `hints`: the number of hints revealed (0 to 4);
    - `best` and `last`, as in M6.
  - **Reading:**
    - a missing `ownStars` reads as `stars`, so data from before M8 counts every star as your own;
    - a missing `assistedStars` reads as 0;
    - `stars` always equals the larger of `ownStars` and `assistedStars`;
    - M8 writes both fields whenever it records a result.
  - **The methods:**
    - `stars(id)` is unchanged;
    - `ownStars(id)` and `assistedStars(id)` are new;
    - `hintsRevealed(id): number` (0 to 4) and `revealHint(id): void`;
    - `recordResult(id, { stars, cost, design, assisted })` gains `assisted: boolean`. It's passed in, because the visit rule can't be read from the design.
  - `isBetter` and `BestDesign` are unchanged. Only passes of your own can become the best design (AC-M8-15).
- **Scoring** (`src/scoring/registry.ts`):
  - `ObjectiveContext` gains `hintsUsed?: number` (default 0) and `assisted?: boolean` (default false).
  - They're optional so that M6's `done` acceptance tests, which build contexts without them, still type-check.
  - `SimResult` doesn't change, because it's a simulation output.
- **UI test IDs** (`data-testid`):
  - Build toolbar, after Force Analysis: `hint-button`. There's no `solution-button`.
  - *New 2026-11-22 (decision 15):* `clear-design` in the Build toolbar, after Redo. Its confirmation is `clear-confirm` (a modal dialog over `clear-confirm-backdrop`), holding `clear-confirm-ok` and `clear-confirm-cancel`.
  - *Retry removed 2026-11-22 (M8 play-testing):* the result panel no longer has `result-retry`.
  - `hint-panel` (under `level-note`) holds:
    - `hint-toggle`, which collapses or expands the whole panel;
    - `assist-note`;
    - one `hint-item` per revealed hint, with `data-index` (1 to 4) and `data-expanded`.
  - Hint 3's item holds `hint-guide-partial` (`aria-pressed`).
  - Hint 4's item holds `hint-guide-full` (`aria-pressed`), `solution-cost` and `solution-load`. It leaves room for M9's "Why this works".
  - `hint-confirm` (a modal dialog), holding `hint-confirm-ok` and `hint-confirm-cancel`.
  - **Stars** (*revised 2026-11-21, decision 10*):
    - **Result panel:** `result-stars` keeps `data-stars` (this run's stars, as in M6) and gains `data-assisted` (`"true"` or `"false"`). It holds three `result-star` elements, each with `data-state` set to `solid`, `assisted` or `empty`.
    - **Level select:** `level-tile`'s `data-stars` is now your own stars (`ownStars`), and it gains `data-assisted-stars`, the stars shown including the semi-solid ones (`stars`). Each tile holds three `level-star` elements with `data-state`.
    - With no help used, both tile attributes are equal and every earned star is solid, so M6's tests keep their meaning.
    - The text of each star is ★ (solid or semi-solid) or ☆ (empty), so the stars still read as text, as M6's tests check.
  - On the result panel: `result-assisted` and `result-hints`.
  - The M6 `level-tile-assisted` slot stays on every tile (AC-M6-08), always empty and hidden. Semi-solid stars replace the badge it was reserved for.
- **Test hook:** new methods go in a planned `tests/support/hook-m08.ts` contract, kept apart from `hook.ts` until M8 is built, as M7 did:
  - `getHints(): { available: boolean; revealed: number; texts: string[]; panelOpen: boolean; guide: 'off' | 'partial' | 'full'; confirmOpen: boolean; visitAssisted: boolean; partialMembers: string[]; partialSource: 'first-third' | 'override' | null; solutionCost: number | null }`. `texts` holds the revealed hint 1 and 2 texts.
  - `getDrawnOverlay(): null | { kind: 'partial' | 'full'; members: { id; material; from: Vec2; to: Vec2; colour: string; alpha: number; width: number; dash: number[]; matched: boolean }[]; joints: { id; at: Vec2; matched: boolean }[]; piers: string[] }`. Positions are in screen pixels. It is null whenever the guide isn't drawn. *Revised 2026-11-22 (decision 14):* `dash` and `matched` are new. *Revised 2026-11-24 (decision 17):* `colour` is the material's colour, and members gain `outline: { colour: string; width: number }` (`GUIDE_OUTLINE`, `width + GUIDE_OUTLINE_EXTRA`); joints gain `colour` (`GUIDE_OUTLINE`).
  - `getDesign()` gains `origin: 'player' | 'solution'`.
  - Each `getProgress()` entry keeps `stars` (with help, as `Progress.stars`) and gains `ownStars`, `assistedStars` and `hintsUsed`. *Revised 2026-11-21:* the entry's `assisted` field is gone.
  - `getResult()` gains `assisted: boolean`, `hintsUsed: number` and `starStates: StarState[]`.
  - `getEditor().snapTarget` keeps its M12 type. Snapping to a joint of the guide makes a new joint, so it reports `null` (AC-M8-14).
- **No new keyboard shortcuts.** Every M8 action is a button, so AC-M12-19 needs nothing extra.

## Hints in the level
- **AC-M8-10** `[Logic]` (§7.3, §8, §11). *Revised 2026-11-21 (four tiers; decision 12, the first third).* **Where hints live, and how they're checked.**
  - `hints` is optional. A level that has it must also have a `reference`.
  - Each text hint must contain at least one character that isn't a space, and be no more than 240 characters long.
  - **The first third of the span:**
    - Let `a = road.start.x` and `b = road.end.x`.
    - A reference member is in the first third when the x of its midpoint (halfway between its two joints or anchors, pier tops included) lies from `a` to `a + (b − a) / 3`, both ends included, within 1e-9 m.
    - Members whose midpoint is left of `a`, on the near bank, aren't included.
  - **The part hint 3 shows** is `hints.partial` if it's given, and the first third otherwise.
  - *Test revised 2026-11-29 (M11):* the test of the span's decimals finds River crossing by its ID, not by its place in the list, because it is level 5 of ten.
  - **Piers:** a pier is shown in hint 3 when a member in the part shown is attached to it. AC-M8-12 makes sure the reference buys every pier its members use, so that pier is always one the reference buys.
  - **The errors, word for word.** Numbers in messages are given to at most 2 decimal places, with trailing zeros dropped.
    - `hints` isn't an object: "hints: must be { "text": [hint 1, hint 2], "partial"?: [reference member IDs] }"
    - no `reference`: "hints: hints 3 and 4 need a reference design"
    - `text` isn't a list of exactly 2: "hints.text: must be a list of exactly 2 hints"
    - an entry that isn't a string, or is blank: "hints.text[1]: must be a non-empty string"
    - a hint that's too long: "hints.text[0]: is 251 characters long (at most 240)"
    - with no `partial`, the first third is empty: "hints: the first third of the span (x 0 to 2.67) has no reference members; list them in hints.partial"
    - with no `partial`, the first third takes in every member: "hints: the first third of the span (x 0 to 2.67) takes in every reference member; list a smaller part in hints.partial"
    - `partial` given but not a list, or empty: "hints.partial: must be a non-empty list of reference member IDs (or left out, for the first third of the span)"
    - an entry that isn't a reference member: "hints.partial[2]: 'M99' is not a member of the reference"
    - an ID listed twice: "hints.partial[3]: 'M4' is listed twice"
    - `partial` lists half the members or more (which also rules out listing them all): "hints.partial: must list fewer than half of the reference members (it lists 8 of 15)"
  - **Guideline for authors, not enforced:** if the automatic first third holds half the reference members or more, give a smaller `partial` instead.
  - `loadLevel` keeps `hints` as written. A level without `hints`, and a v1 level fixture, still load, with no hints.
  - The schema version stays 2.
  - *Revised 2026-12-16 (M16 pier placement): hint 3 shows every pier of the reference when the first third doesn't reach it (AC-M16-14). Tests that rely on River crossing's reference buying P1 load the frozen copy in `tests/fixtures/m16/before/`.*
  - *Revised 2026-12-22 (M19b First steps, approved by the user; [M19-usability.md](M19-usability.md)):* a level may have `hints.why`, exactly two texts of at most 160 characters (AC-M19-10).
- **AC-M8-11** `[Logic]` (§7.3, §8). *Revised 2026-11-21 (four tiers; decision 12).* **The three starter levels have their hints.**
  - *Revised by AC-M13-09 (2026-11-30):* River crossing's hint 1 now teaches selling the pier with Select and Delete.
  - Each of `l01` to `l03` has `hints` with two texts and no `partial`, so hint 3 shows the first third of the span. Each passes the schema.
  - The tests check the structure, the length limit and the members of hint 3 (`partialIds`), as listed below. The texts are for your manual sign-off; the tests don't check the wording.
  - *Revised 2026-12-22 (M19b First steps, approved by the user; [M19-usability.md](M19-usability.md)):* the hint texts are the plain-English ones in `docs/ideas/m19b-hint-wording.md` (AC-M19-10). Hints 3 and 4 are unchanged.

  | Level | Hint 1: Getting started | Hint 2: The core idea |
  |---|---|---|
  | First crossing (`l01`) | "Road is the only material wheels can drive on, and no piece can be longer than 2 m. Start with a road from bank to bank, then use wood to hold it up." | "Triangles keep their shape under load; squares fold flat. Make every part of your bridge out of triangles." |
  | Soft ground (`l02`) | "You have road, wood and steel. Steel is strong, but it weighs three times as much as wood per metre, and everything the bridge weighs ends up on the two soil anchors." | "Each soil anchor holds only 40 kN before it pulls out. The lighter the bridge, the more of that grip is left for the truck. Force Analysis shows how much of each anchor's grip your bridge uses." *Revised 2026-11-25: 40 kN rather than 39 kN. This takes effect with M10's change to the level file (AC-M10-17).* |
  | River crossing (`l03`) | "The river is 16 m wide, far more than any one piece can reach. The pier in the middle costs $1,500: tap its dashed outline to buy it, and tap it again to sell it." | "The forces in a bridge grow quickly with its span. A support in the middle turns one long span into two short ones, each about as long as First crossing." |

  | Level | Road, and the end of the first third | Hint 3 shows (checked against `src/levels/l0N.json`) |
  |---|---|---|
  | First crossing | x 0 to 8; up to x 2.67 | M1, M5, M6, M7 and M13: the first panel of road plus the first triangles (5 of 15 members) |
  | Soft ground | x 0 to 8; up to x 2.67 | M1, M5, M6, M7 and M13 (5 of 15). The reference is the same truss as on First crossing. *Revised 2026-12-16 (M15): M1, M5, M6, M7, M13, M16, M17 and M18 (8 of 21): the reference gained a braced strut from each lower anchor, and the left one is in the first third* |
  | River crossing | x 0 to 16; up to x 5.33 | M1, M2, M3, M5, M6, M7, M8, M9, M13 and M14: road to x 6 and the first triangles (10 of 30). No member reaches the pier, so no pier is shown |
  - *Revised 2026-12-16 (M16 pier placement): hint 3 shows every pier of the reference (AC-M16-14); Heavy river's reference is all wood now. See the 'Changes to earlier criteria' list in M16.*

- **AC-M8-12** `[Logic]` (§8, §12). **The reference follows the level's rules.** Load into editor must give a design the editor itself would allow. So, on top of the M6 structure check, `validateLevel` rejects a `reference` in which any of the following is true:
  - a member uses a material the level doesn't allow. Example: "reference.members[5]: steel isn't allowed on this level".
  - a member is longer than its material's maximum length;
  - a member has zero length;
  - a joint is outside the build area (anchors may be outside it, as in the editor);
  - two joints are at the same point;
  - two members join the same pair of joints;
  - `piers` names something that isn't one of the level's pier slots;
  - a member is attached to a pier slot that `piers` doesn't buy. Example: "reference.members[3]: uses pier P1, which reference.piers doesn't buy".

  The three starter levels pass. For each of them, `Editor.loadSolution(referenceOf(level))` gives a design in which every member also passes `Editor.validateMember` against the rest of the design.

## Revealing hints
- **AC-M8-01** `[Browser]` (§8). *Revised 2026-11-21 (four tiers).* **The Hint button reveals the four hints in order.**
  - *Revised 2026-12-25 (M23, Clear and honest; the user agreed), [M23-clear-and-honest.md](M23-clear-and-honest.md):* Help me fix it shows hints 1 and 2 one at a time (AC-M23-54).
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* hints 1 and 2 can also be shown from Help me fix it, both at once (AC-M23-44). What counts as assisted doesn't change.
  - On a level with hints, the button reads "Hint (4 left)", then "Hint (3 left)", "Hint (2 left)" and "Hint (1 left)". After the fourth hint it reads "No more hints" and is disabled.
  - Its title names the next hint, for example "Next: Part of the solution".
  - A press reveals one hint and expands the hint panel. It never reveals more than one.
  - The panel lists the revealed hints in order (`hint-item`, `data-index` 1 to 4). Each starts with "Hint N: {title}", using the titles in Conventions.
    - **Hints 1 and 2** show their text exactly as in the level JSON.
    - **Hint 3** reads "{n} of the solution's {m} members, as a see-through guide." and has **Hide guide** / **Show guide** (`hint-guide-partial`).
    - **Hint 4** has **Hide guide** / **Show guide** (`hint-guide-full`). While the full guide is on, it also shows the cost (`solution-cost`) and **Load into editor** (`solution-load`). The cost reads "The solution costs $X.", or "The solution costs $X, including the pier ($1,500)." when the reference buys one. The figure equals the reference's cost.
  - Revealing hint 3 turns the partial guide on. Revealing hint 4 turns the full guide on in its place.
  - Only one guide is shown at a time. Showing one turns the other off, and pressing the guide that's showing hides it.
  - **Hide hints** (`hint-toggle`) collapses the whole panel to one row reading "Show hints (N)", and expands it again. Collapsing hides nothing that has been revealed, and leaves the guide as it is.
  - *Revised 2026-12-22 (M19b First steps, approved by the user; [M19-usability.md](M19-usability.md)):* a press also opens a collapsed left rail, so you always see the new hint; hints 1 and 2 can have a "Why?" (AC-M19-11).
- **AC-M8-04** `[Browser]` (§1, §8). *Revised 2026-11-21: the confirmation now comes before hint 3, not before Show Solution.* **The guide asks first.**
  - Any action that would show the guide on a visit that isn't yet assisted first opens a dialog (`hint-confirm`). That means revealing hint 3, revealing hint 4, or pressing a **Show guide** button.
  - Its text is exactly:
    - title: "Show part of the solution?" for hint 3 and the partial guide, or "Show the full solution?" for hint 4 and the full guide;
    - body: "You'll see {part of this level's solution | this level's full solution} as a see-through guide. From now until you leave this level, every pass counts as assisted, even if you build the bridge yourself."
  - **Show it** (`hint-confirm-ok`) goes ahead and makes the visit assisted (AC-M8-23).
  - **Cancel** (`hint-confirm-cancel`), Esc, or a tap outside the dialog does nothing. No hint is revealed, the count doesn't change, and `localStorage` is unchanged.
  - Once the visit is assisted, showing either guide again doesn't ask.
  - Hints 1 and 2 never ask.
- **AC-M8-02** `[Browser]` (§8). *Revised 2026-11-21 (decision 6C).* **What's kept between visits.**
  - The number of hints revealed is kept per level: after you go to level select and back, after you play another level, and after you reload the page.
  - **On a new visit:**
    - hints 1 and 2 are shown with their text;
    - hints 3 and 4 are shown as revealed but collapsed (`data-expanded="false"`): just their heading and **Show guide**;
    - the guide is off, and the visit isn't assisted.
  - Showing the guide again (after the confirmation, AC-M8-04) expands that hint and makes the visit assisted.
  - If storage isn't available (AC-M6-17), hints still work for the rest of the session, with no error.
  - On a custom level (loaded through the test hook), revealed hints are kept until another level is loaded. They're never saved.
- **AC-M8-03** `[Logic]` (§8, §13). *Revised 2026-11-21: hint counts belong to progress, not to `SimResult`.*
  - `Progress.revealHint(id)` adds one to the level's count, up to 4, and saves it straight away. `Progress.hintsRevealed(id)` returns the count.
  - Revealing is the only way the count changes. Nothing in the game lowers it.
  - Showing or hiding the guide doesn't change the count.
  - When a run is scored, `ResultInfo.hintsUsed` and `ObjectiveContext.hintsUsed` are the level's count at that moment, and all four tiers count.
  - `SimResult` gains no fields in M8. *Test revised 2026-11-25: checks SimResult has no help fields, rather than an exact key list, since M9 adds leftRoad (M9 decision 12).*

## The guide
- **AC-M8-05** `[Browser]` (§8). *Revised 2026-11-21 (the guide is part of hints 3 and 4).* **The guide leaves your design alone.**
  - Showing or hiding either guide doesn't change your design, the cost, the HUD or the undo history: `getDesign()`, `getCost()` and `canUndo`/`canRedo` stay as they were.
  - You can keep building with the guide on. Clicks and taps go through it: with the Select tool, a tap on a member of the guide selects only what's yours underneath, or nothing.
- **AC-M8-13** `[Browser]` (§8, §14.1). *New; revised 2026-11-21 (partial and full; decision 12); revised 2026-11-22 (decision 14: dashed, on top, with matched members faded).* **How the guide is drawn.** *Revised by AC-M14-08 (2026-12-01):* the road's dash is `#7a8090`, not the road's material colour; the other materials' dashes follow their new fills. Replacement test `tests/m14-updates/acceptance/m08/guide.spec.ts` (2026-12-08).
  - **Members:** `getDrawnOverlay().kind` is `'partial'` or `'full'`.
    - The partial guide draws exactly the members of `partialIds(level)`, from the first third or the override. The full guide draws every reference member.
    - Each one runs between the screen positions of its two joints or anchors, within 0.5 px.
    - Each is drawn as a dashed line with 10 px dashes and 6 px gaps (`dash` is `[10, 6]`) and square-ended dashes, so the gaps show. It's 4 px wide for road and 3 px for the other materials.
    - *Revised 2026-11-24 (decision 17):* the dash is in the member's **material colour**, drawn over a dark dashed outline (`GUIDE_OUTLINE`, #111827, 2 px wider, with the same dash pattern), so it stands out over the sky, the terrain and your own members and still shows which material to use.
    - An unmatched member is drawn at alpha 0.9. A matched one fades to alpha 0.25.
  - **Matching:** a guide member is matched (`matched: true`) when your design has a member whose two ends are at the guide member's two end positions, within 0.01 m, in either order, **and of the same material** (*revised 2026-11-24, decision 17*: a wood member where the solution has steel stays bright). When you add, delete or move members, the matching updates in the same frame.
  - **Joints:** each joint of the members shown is drawn as a hollow ring in the outline colour (#111827), 6 px in radius with a 2.5 px line (`joints`). It's at alpha 0.9, or 0.25 when one of your joints, an anchor or a bought pier is within 0.01 m of it (`matched`).
  - **Piers:** a pier that the members shown attach to, and that you haven't bought, is drawn see-through, filled, at its slot (`piers` lists it). The slot's dashed outline and price still show. Once you've bought the pier, it isn't listed. On River crossing, the full guide lists P1 and the partial guide doesn't (AC-M8-11).
  - **Order** (*revised 2026-11-22, decision 14*):
    - the see-through piers are drawn after the pier slots and before your members, so a filled pier never covers your bridge;
    - the guide's dashed members and rings are drawn after your members, anchors and joints (with their selection rings), so they're never hidden by a bridge you've already built;
    - your placement preview, the invalid-drag ring, the placement start, the snap-target highlights (AC-M12-05) and the cursor are drawn after the guide, so building feedback stays on top.
  - This replaces "before your members… so a member you've traced covers its part of the guide". Fading matched members now does that job.
  - **Camera:** the guide follows pan and zoom. After `setCamera`, its positions match the new view.
  - **When it isn't drawn:** while Force Analysis is open, and in Test mode, on the result panel and in the replay. In all of these, `getDrawnOverlay()` is null. It comes back as it was when you return to Build, or when you close Force Analysis.
  - *Revised 2026-12-16 (M16 pier placement): the guide follows the new references, piers included (AC-M16-14). Tests that rely on River crossing's old reference load the frozen copy in `tests/fixtures/m16/before/`.*
- **AC-M8-14** `[Browser]` (§3, §8). *New (decision 5).* **Tracing snaps to the guide.**
  - While the guide is drawn, the joints it shows are snap points for placing members, like grid points. They use the AC-M12-03 joint radius: 12 px for a mouse and 28 px for touch.
  - Ending a member on one makes a new joint exactly there. If one of your joints is already there, the member connects to that joint instead.
  - For example, with the grid at 1 m and the partial guide on First crossing, placing from A1 to the guide's joint T1 at (1, 1.5) gives a member that ends at (1, 1.5). T1 belongs to M5, M6 and M13, which are all in the first third.
  - With the guide off, the same press snaps to the 1 m grid.
  - Your own joints and anchors still win over the guide's joints when both are within the radius. Snapping to a member's span (AC-M12-04) still works.

## Load into editor
- **AC-M8-06** `[Browser]` (§8). *Revised 2026-11-21 (part of hint 4; decision 11).* **Loading the solution, with one undo.**
  - *Revised by AC-M13-22 (2026-11-30):* Load into editor now turns the full guide off.
  - **Load into editor** (`solution-load`) is shown only while the full guide is on, which means the visit is already assisted.
  - It replaces your design with the reference. The joints and members have the same IDs, positions and materials as the reference, and its `piers` are bought.
  - `getDesign().origin` is `'solution'`. The cost and the HUD equal the solution's cost.
  - Any placement in progress is cancelled and the selection is cleared. If Force Analysis is open, it re-analyses the loaded design.
  - **Undo once** brings back the design from before: deep-equal, including its origin and bought piers. The cost is restored too. **Redo** loads the solution again.
  - Loading when your design already equals the solution changes nothing and adds no undo step.
  - The message area says: "Solution loaded. Undo brings your design back. Passes with it count as assisted until it has no members left."
  - The loaded design is saved as the level's last design straight away (AC-M6-15). Reopening the level, or reloading the page, brings it back with `origin: 'solution'`.
- **AC-M8-07** `[Logic]` (§8). *Revised 2026-11-21 (decision 3).* **Where a design came from.**
  - `Editor.loadSolution` marks the design `origin: 'solution'`.
  - Every other edit keeps the current origin: adding, splitting, deleting, moving, changing material, and buying or selling a pier. Undo and redo bring the origin back with the design.
  - The origin stays across visits and reloads, because it's part of the saved last design.
  - An edit that leaves the design with **no members** clears the origin, so it's your own again.
  - A design built by hand, including one traced from the guide, has origin `'player'`. On a visit where you saw the guide, it's still assisted through the visit rule (AC-M8-23).
  - `Editor.loadDesign(json)`, which the test hook uses, takes the origin from the JSON.
  - Serialising and parsing work as in Conventions: `origin` is stored only when it's `'solution'`, and any other value is an error that names `origin`.

## Visits, assisted passes, stars and progress
- **AC-M8-23** `[Logic]` (§1, §8). *New (decision 6C).* **What a visit is, and what makes a pass assisted.**
  - **A visit begins** when Build opens on a level. That's from level select, from **Next**, or with the test hook's `loadLevel`.
  - **A visit ends** when any of these happens:
    - Build is left for level select or the main menu: the **Levels** button, the result panel's **Level select**, or the browser's Back button from Build (*revised 2026-11-21*: Back from the replay doesn't count, see below);
    - another level, or the sandbox, is opened. **Next** does this;
    - the page is reloaded or closed.
  - **These don't end a visit:**
    - testing, the result panel and the replay;
    - the browser's Back button from the replay, which only goes back to the result panel (AC-M7-07). *Added 2026-11-21 after M7 was built.*
    - **Back to build**; *Retry removed 2026-11-22 (M8 play-testing).*
    - Force Analysis, undo and redo;
    - collapsing the hint panel, and hiding the guide.
  - Going to level select and straight back into the same level is a new visit, even though the game keeps the design and the undo history (M6).
  - **The visit is assisted** from the moment you accept the confirmation (AC-M8-04) until it ends.
  - **A pass is assisted** when the visit is assisted or the design tested has origin `'solution'`. This is decided when the run is scored, and it's reported as `ResultInfo.assisted` and `ObjectiveContext.assisted`.
  - While the visit is assisted, or your design's origin is `'solution'`, the hint panel shows `assist-note`. Its text is the first of these that applies:
    - visit assisted: "You've seen the solution on this visit, so passes count as assisted. Leave the level and come back to build on your own."
    - origin `'solution'`: "Your design came from the solution, so passes count as assisted until it has no members left."
- **AC-M8-08** `[Browser]` (§1, §2, §8). *Revised 2026-11-21 (decisions 1 and 10).* **Passing with help: semi-solid stars.**
  - *Revised by AC-M13-15 (2026-11-30):* a semi-solid star is drawn half-filled, with no marker outside its box.
  - An assisted pass (AC-M8-23) earns stars as usual from `CostTier`, and the next level unlocks (AC-M6-07). `getResult().assisted` is true.
  - **The result panel after an assisted pass:**
    - `result-stars` has `data-stars` set to this run's stars and `data-assisted="true"`;
    - the three `result-star` elements follow `starStates(ownStars, runStars)`, where `ownStars` is your own best on the level and `runStars` is this run's stars. So each star this run earned is solid if you already have it yourself, and semi-solid otherwise; the rest are empty;
    - `result-assisted` reads "Assisted: you saw the solution on this visit." or "Assisted: your design came from the solution.", whichever applies first in that order;
    - when at least one star is semi-solid, it then adds: " Stars earned with help stay outlined until you earn them with your own design."
  - **After a pass of your own:** `data-assisted="false"`, every earned star is solid, and `result-assisted` is hidden, as in M6.
  - **A semi-solid star** is ★ drawn as an outline with a light fill, plus a small "assisted" marker. Its accessible name is "star earned with help". A solid star is the M6 filled ★, and an empty star is ☆.
  - **Level select:** each tile's three `level-star` elements follow `starStates(ownStars, stars)` (AC-M8-15).
  - **Example:** reveal hint 3 on First crossing and pass with ★★★. The panel shows three semi-solid stars, and the tile has `data-stars="0"`, `data-assisted-stars="3"`. Go to level select, reopen the level, and pass with your own design at ★★. The tile shows two solid stars and one semi-solid, with `data-stars="2"` and `data-assisted-stars="3"`.
- **AC-M8-15** `[Logic]` (§1, §2). *New; revised 2026-11-21 (decision 10 replaces the badge).* **Own stars, stars with help, and the best design.**
  - `recordResult(id, { stars, cost, design, assisted })` does the following:
    - an assisted pass raises `assistedStars` to `stars` if that's higher;
    - a pass of your own raises `ownStars` to `stars` if that's higher;
    - a run with 0 stars changes neither;
    - `Progress.stars(id)` stays the larger of the two, so it's the most ever earned, with or without help, and it still decides unlocking (AC-M6-07). An assisted pass therefore unlocks the next level.
  - **The best design** is the best of your **own** passes, ranked as in AC-M6-16 (more stars, then lower cost). An assisted pass never becomes the best design: the solution is always available from hint 4. A level passed only with help has no best design, and `bestCost` is null.
  - **The last design** is unchanged from M6: it's saved after every edit, with its origin (AC-M8-07).

  | Before (own, with help) | Pass | After (own, with help) | Tile shows |
  |---|---|---|---|
  | 0, 0 (never passed) | assisted ★★ | 0, 2 | 2 semi-solid, 1 empty |
  | 0, 2 | own ★ | 1, 2 | 1 solid, 1 semi-solid, 1 empty |
  | 0, 3 | own ★★ | 2, 3 | 2 solid, 1 semi-solid |
  | 3, 0 | assisted ★★ | 3, 2 | 3 solid: nothing you can see changes |
  | 2, 3 | own ★★★ | 3, 3 | 3 solid |
  | 1, 2 | a failed run | 1, 2 | unchanged |

- **AC-M8-16** `[Browser]` (§2, §8). *New; revised 2026-11-21 (decisions 8 and 10).* **The result panel and level select, with M7's Replay.**
  - When at least one hint has been revealed on the level, the result panel shows `result-hints`: "Hints used: N of 4". It's hidden when none have been, and always hidden in the sandbox.
  - `result-assisted` and `result-hints` are text, not buttons. The panel's buttons, including M7's **Replay**, stay as they were.
  - Replay still opens from an assisted result, and leaving the replay brings back the same panel with the same stars and lines (AC-M7-07).
  - Level-select tiles keep their M6 layout. Semi-solid stars take the same space as solid ones, so the stars and the name stay inside the tile.
  - The stars' accessible label reads "N of 3 stars", plus ", K more earned with help" when K stars are semi-solid. For example: "2 of 3 stars, 1 more earned with help".
- **AC-M8-17** `[Logic]` (§11). *New; revised 2026-11-21 (decision 10).* **Saved data from before M8.**
  - A saved profile written before M8 loads with its stars, unlocks, last designs and best designs unchanged. The fixture is the M6 shape at version 1, with no `hints`, `ownStars` or `assistedStars`.
  - In that profile, every star is your own: `ownStars` equals `stars` and `assistedStars` is 0, so every earned star is solid. Every level has 0 hints revealed, and every design is your own. Before M8 there was no way to see a solution, so none of it can have been earned with help.
  - **Malformed values** are replaced, and the rest of the profile is kept and isn't put aside:
    - `hints` that isn't a whole number from 0 to 4 reads as 0;
    - `ownStars` that isn't 0 to 3 reads as `stars`;
    - `assistedStars` that isn't 0 to 3 reads as 0;
    - `stars` is then the largest of the three.
  - Data written by M8 reads back unchanged. It's still readable by an M6 build, which sees `stars` and the best design (your own) as before. The M6 upgrade from version 0 still works.
  - Last and best designs saved without `origin` read as your own.

## Levels without help
- **AC-M8-09** `[Logic]` (§8). *Revised 2026-11-21 (hints 3 and 4 come from the reference; decision 12).* **The solution comes only from the level's reference.**
  - `referenceOf(level)` returns the parsed reference, or null when there's none.
  - `firstThirdIds`, `partialIds` and `partialOf` follow AC-M8-10. `partialOf` holds only the members shown, their joints, and the piers they attach to. It returns null when the level has no hints.
  - `solutionCost(level)` is null when there's no reference.
  - Hint 4 is the only way to see or load the solution. No other control in the game shows it.
- **AC-M8-19** `[Browser]` (§8, §11). *New.* **The sandbox and custom levels.**
  - **Sandbox:** `hint-button` is hidden, and `getHints().available` is false.
  - **A level without `hints`** (only custom levels can lack them, since every bundled level has them): `hint-button` is disabled, with the title "This level has no hints", and the hint panel never shows.
  - **A custom level** loaded through the test hook, with hints:
    - all four hints, both guides and Load into editor work;
    - visits follow AC-M8-23;
    - the result panel shows its stars (semi-solid after an assisted pass), `result-assisted` and `result-hints`;
    - nothing is saved, and `localStorage` stays exactly as it was.

## Objectives
- **AC-M8-18** `[Logic]` (§11, §13). *New; revised 2026-11-21.* **The hook for a "no hints" objective.**
  - An objective registered only in a test reads `ctx.hintsUsed` and `ctx.assisted`, and is evaluated correctly with no changes to the engine (like AC-M6-11). For example, "passed with no hints" passes with 0 hints and fails with 1.
  - A level fixture that names it passes the schema once it's registered.
  - When the game scores a run, it passes the level's hint count and the pass's assisted flag.
  - Neither of them changes the required objectives or the stars from `CostTier`.
  - M8 ships no built-in `NoHints` objective (decision 7).

## Around a test and the replay
- **AC-M8-21** `[Logic]` (§14.2). *New.* **Help never changes a run.**
  - These two runs give bit-for-bit identical results (`SimResult`, and M7's replay marks):
    - a design tested with the full guide on, all four hints revealed, an assisted visit and `origin: 'solution'`;
    - the same members tested with no guide, no hints and an own design.
  - The simulation never reads `origin`, the hints or the visit.
- **AC-M8-22** `[Browser]` (§2, §5). *New.* **Hints and the guide during a test.**
  - In Test mode, on the result panel and in the replay:
    - `hint-button` is disabled, like the other Build controls;
    - the hint panel and the confirmation are hidden;
    - the guide isn't drawn.
  - **Back to build**, by any route (including Esc, a tap outside the panel, and the replay's `replay-build`), restores the hint panel (expanded or collapsed) and the guide (off, partial or full) exactly as they were before the test. This extends AC-M6-13.
  - Testing again with the Test button stays on the same visit, so an assisted visit gives an assisted result again. *Retry removed 2026-11-22 (M8 play-testing).* (It said "**Retry** stays on the same visit".)
  - **Next** and **Level select** end the visit (AC-M8-23).
  - The result, including `assisted` and the star counts, is saved when the result panel first appears. Opening the replay changes nothing (AC-M7-15).

## Touch and layout
- **AC-M8-20** `[Browser]` (M12). *New.* **Hints work by touch.**
  - *Revised by AC-M13-01 and AC-M13-05 (2026-11-30):* the hint panel lives in the left rail at full height and scrolls; portrait is no longer a target.
  - *Revised 2026-12-22 (AC-M19-11, the user agreed):* with "Why?" the panel can scroll, so each control is scrolled into view and then measured. `hint-why-toggle` is measured too.
  - In both iPad orientations (1024 × 768 and 768 × 1024, DPR 2), each of these meets the 44 × 44 px rule and isn't cut off:
    - `hint-button` and `hint-toggle`;
    - `hint-guide-partial`, `hint-guide-full` and `solution-load`;
    - both buttons of the confirmation dialog;
    - `clear-design`, and both buttons of its confirmation (*added 2026-11-22*, AC-M8-24);
    - the result panel's buttons, including M7's Replay, with the M8 lines showing.
  - The hint panel doesn't overlap the toolbar, the HUD, the Force Analysis bar or the free body diagram panel. If it's taller than the space it has, it scrolls.
  - With all four hints revealed and the panel expanded, in portrait, the toolbar, the level note and the hint panel together leave at least half the canvas's height clear.
  - Taps on the canvas go through the guide to the builder (AC-M8-05). Two-finger pan and pinch zoom move the guide with the scene.
  - Tapping outside the confirmation dialog cancels it, and so does tapping outside the Clear confirmation.

## Clearing the bridge (added 2026-11-22, from M8 play-testing)
- **AC-M8-24** `[Browser]` (§3). *New (decision 15).* **The Clear button.**
  - *Revised by AC-M13-10 (2026-11-30):* Clear offers "Clear the structure (keep the road)", the default, and "Clear everything".
  - **Where it is:** **Clear** (`clear-design`) is in the Build toolbar, after Redo. It's there on levels, in the sandbox and on custom levels.
  - **When it's disabled:**
    - when the design is already empty, meaning no members, no joints and no bought piers;
    - in Test mode, on the result panel and in the replay, like the other Build controls;
    - while the hint confirmation is open.
  - **It asks first.** Pressing it cancels any placement in progress and opens `clear-confirm`. Its text is exactly:
    - title: "Clear the bridge?"
    - body: "This removes every member and joint, and sells any pier you've bought. Undo brings it back."
    - buttons: **Clear** (`clear-confirm-ok`) and **Cancel** (`clear-confirm-cancel`).
  - **Cancel, Esc, or a tap outside the dialog** close it with nothing changed. The design, the cost, the undo history and `localStorage` are all as they were. Esc closes the dialog only; it doesn't also cancel a selection.
  - **Clear** calls `Editor.clear()`:
    - every member and joint is removed, and every bought pier is sold, as **one** undo step;
    - the cost display drops to $0;
    - the selection is cleared;
    - the message area says: "Bridge cleared. Undo brings it back."
  - **Undo once** brings back the design from before, deep-equal: its joints, members, bought piers and origin. **Redo** clears it again.
  - **How it fits the rest of M8:**
    - the empty design's origin is your own again (the "no members left" rule in AC-M8-07), so a design loaded with Load into editor stops being assisted;
    - clearing doesn't end the visit, so a visit where you've seen the guide stays assisted (AC-M8-23);
    - the guide, if shown, stays shown, and nothing in it is matched any more (AC-M8-13).
  - **Saving:** the cleared design is saved as the level's last design straight away, as any edit is (AC-M6-15). Reloading and reopening the level shows it empty. On a custom level nothing is saved.
  - **Touch:** `clear-design` and the two dialog buttons meet the 44 × 44 px rule in both iPad orientations (AC-M8-20).

## Implementation tests expected
- **Unit:**
  - the `hints` schema and every error message listed in AC-M8-10, including the first-third and override messages;
  - the reference checks;
  - `firstThirdIds`, at the boundary (a midpoint exactly at a third, and one just past it) and for members left of the road's start;
  - `hintButtonLabel`, `referenceOf`, `partialIds` (the first third or the override), `partialOf` (including the piers they attach to) and `solutionCost`;
  - origin through every kind of edit, undo and redo, and the "no members left" rule;
  - origin when serialising and parsing designs;
  - the visit: when it begins and ends, and the assisted decision (`visitAssisted || origin === 'solution'`);
  - `starStates`, and `recordResult` for own and assisted stars and the best design (the AC-M8-15 table);
  - `Progress` hints and star counts, and reading old and malformed data;
  - `overlayShapes` for the partial and the full guide: positions, the material colours and dark outline, the dash pattern, alpha, matching (both orders, the 0.01 m tolerance, same material required) and piers;
  - `Editor.clear()`: one undo step, piers sold and restored, origin, and no step when the design is already empty.
- **Integration:**
  - revealing hints → the confirmation → the guide, then editing and the cost together;
  - Load into editor, then undo and redo, on River crossing, so the pier is bought and sold with it;
  - the drawing order of the guide against your members (the guide's lines and rings after them, the piers and building feedback as in AC-M8-13), using the recording canvas (`tests/support/fake-canvas.ts`);
  - Clear → confirm → undo → redo on River crossing with the pier bought, together with the cost and the last saved design;
  - a result feeding `assisted`, `hintsUsed` and the star counts into progress, the result panel and the level list;
  - the visit's help state saved and restored around a test and the replay, and reset when the visit ends;
  - snapping to the guide's joints in the builder.
- **E2E:** **WF-08** (getting help), in its M8 form:
  1. On a fresh profile, open level 1 and reveal hints 1 and 2. Nothing asks for confirmation, and no `assist-note` is shown.
  2. Reveal hint 3. Cancel the confirmation, and check that nothing was revealed. Reveal it again and accept. The partial guide (the first third) is drawn. Trace one member onto a joint of the guide.
  3. Reveal hint 4: the full guide replaces the partial one. Load into editor, undo (your traced member is back), then redo.
  4. Test and pass. The result panel shows the Assisted line, semi-solid stars and "Hints used: 4 of 4". Level 1's tile shows semi-solid stars (`data-stars="0"`), and level 2 is unlocked.
  5. Reload, then open level 1. Hints 1 and 2 show their text, hints 3 and 4 are collapsed, the guide is off, and the design is the loaded solution, with its note.
  6. Clear the bridge (*revised 2026-11-22*: with the Clear button and its confirmation, instead of deleting every member), so the design is your own again. Rebuild the truss by hand, test and pass. The pass isn't assisted, and the stars you earned are solid on the panel and the tile.

  M9 extends it with "Why this works" in hint 4.

## Manual sign-off
Use the single-file build on your laptop, then the iPad when one is available, and look out for the following.

**The four hints**
- [x] On each starter level, read hints 1 and 2. Does hint 1 get you started on the materials without giving away the shape? Does hint 2 give the key idea without the layout? Are the facts right, such as 40 kN on Soft ground (39 kN until M10 changes the level file) and $1,500 for the pier?
- [x] Hint 3's first third of the span helps without being the whole answer. On First crossing and Soft ground that's the first triangles. On River crossing it's the road to x 6 and the first triangles, without the pier. Is that enough on River crossing, or should it override the third to reach the pier?
- [x] "Hint (2 left)", the "Next: …" title and "No more hints" make it clear where you are.

**The confirmation and the visit rule**
- [x] The confirmation before hint 3 makes it clear that every pass on this visit will count as assisted, even if you build the bridge yourself.
- [x] The assist note in the hint panel makes it clear why a pass will be assisted, and how to get back to building on your own (leave and come back).
- [x] Coming back to a level, the text hints are still there and hints 3 and 4 are collapsed, so you aren't shown the solution without asking.

**The guide**
- [x] *Revised 2026-11-22 (decision 14):* the dashed fuchsia guide is easy to see on top of a bridge you've already built, and against the sky and the terrain, without making your own members hard to read.
- [x] As you trace, the guide members you've matched fade, so what's still bright is what's left to build. Is 0.25 faint enough? A member in the wrong material stays bright: does that make the right material clear?
- [x] On River crossing, the see-through pier in the full guide makes it obvious that the solution buys the pier.
- [x] Snapping to the guide's joints helps when tracing, but doesn't pull your joints there when you want them somewhere else.

**Clear** (*added 2026-11-22*)
- [x] Clear asks first, the wording is clear, and one Undo brings the whole bridge back, pier included.
- [x] It's disabled when there's nothing to clear and during a test, and it's hard to press by accident.

**Load into editor**
- [x] Load into editor feels safe: one Undo gets your design back, and the message says so.
- [x] After loading, the cost display and the pier (on River crossing) match the solution.

**Stars with and without help**
- [x] Semi-solid stars are easy to tell from solid and empty ones, on the result panel and on the level-select tiles (the iPad's screen is part of the deferred iPad check). The small "assisted" marker is visible but not loud.
- [x] The Assisted line on the result panel explains why the stars are outlined, and doesn't feel like a punishment.
- [x] After an assisted ★★★ and then your own ★★, the tile shows two solid stars and one semi-solid, and that reads as "one more to earn yourself".
- [x] "Hints used: N of 4" reads as information, not as a penalty.
- [x] After updating from M6, your existing stars are all solid and your saved designs are all still there.

**Around a test**
- [x] Hints and the guide disappear during a test and the replay, and come back as you left them when you're back in Build.

**On the iPad (with M12's checks)**
- [ ] (Deferred: no tablet yet) The Hint button, the confirmation, the guide buttons and Load into editor all work by touch in both orientations, and tracing the guide with a finger works.

## Later (not in M8)
- The `NoHints` challenge objective, and showing objectives on the result panel (post-MVP challenges, §11).
- A "joints only" hint step, before the partial solution (REQUIREMENTS §16 backlog, decision 13).
- Several reference designs per level.
- Snapping to the guide when dragging joints with the Select tool.
- Resetting a level's revealed hints.
