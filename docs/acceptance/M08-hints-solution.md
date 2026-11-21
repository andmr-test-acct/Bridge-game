# M8: Hints and Show Solution, Acceptance Criteria

**Status:** Approved 2026-11-21 (decisions recorded). Revised after M5, M6, M7 and M12, and again for your decisions. IDs that keep their meaning are unchanged and marked *Revised 2026-11-21*. AC-M8-10 to 23 are new.

**Decisions (2026-11-21):**
1. **Seeing the solution counts as assisted, tracing included** (REQUIREMENTS §1 and §8). Tracing can't be detected, so the rule works per visit (decision 6C).
2. **Clearing the badge.** Every pass earns at least ★, because passing means crossing within budget. A pass with your own design and ★★ or more clears the Assisted badge; a ★ pass of your own doesn't. A level's stars stay the most ever earned, with or without help, as in M6.
3. **A design loaded with Load into editor stays assisted**: its origin is `'solution'`, even on later visits, until it has no members left.
4. **The guide is drawn under your members.**
5. **The guide's joints are snap points** while it's shown.
6. **Hints have four tiers, and hint 4 is the only way to the solution.** Every level has exactly four hints, revealed in order by the one **Hint** button:
   1. **Getting started:** text about the materials and the general approach. Not assisted.
   2. **The core idea:** text about the key structural idea, not the layout. Not assisted.
   3. **Part of the solution:** the see-through guide for a subset of the reference's members, chosen by the level's author and listed in the level JSON. Assisted.
   4. **The full solution:** the see-through guide for the whole reference, plus **Load into editor** with one undo. Assisted.
   - A confirmation appears before the guide is first shown on a visit.
   - Hints 1 and 2 count towards "Hints used" but don't make a pass assisted.
   - **(A)** Hint 4 replaces the separate Show Solution button.
   - **(C)** Seeing hint 3 or 4 makes every pass assisted for the rest of that visit to the level. On your next visit, the text hints are still shown, while hints 3 and 4 show as revealed but collapsed, with the guide hidden. Showing the guide again, after the confirmation, makes that visit assisted too.
   - **(E)** Exactly four hints per level.
7. **No `NoHints` objective yet.** M8 adds only the hook it needs.
8. **"Hints used: N of 4"** shows on the result panel only when at least one hint was used, and never in the sandbox.
9. **The saved-data version stays at 1.** The new fields are optional.

**Goal:** four tiers of hints in which the last two show the solution as a see-through guide; loading the solution into the editor with one undo; and tracking whether a level was passed with help (§1, §2, §8, §13).
**Builds on:**
- M3 and M12: the editor's undoable edits, snapping, and the touch rules (44 × 44 px controls, nothing cut off in iPad portrait or landscape).
- M5: the deterministic simulation. Help never changes a run.
- M6: level JSON v2 with its `reference` design, the objectives registry, `Progress` (stars, best, last), the result panel, level select's reserved `level-tile-assisted` slot, and the three starter levels (which have references but no hints yet).
- M7: the result panel's **Replay** button and the replay bar. M8 adds text to the result panel, not buttons, and draws nothing in the replay.

**Out of scope:**
- "Why this works", its generated facts and the compare view. M9 adds them to hint 4 (AC-M9-15 to 17).
- A built-in `NoHints` objective (decision 7).
- More than one reference design per level.

## Conventions
These details aren't fixed by the criteria themselves. The full interfaces will be in the headers of the test files in `tests/acceptance/m08/`.

- **Level JSON** (`src/core/level-schema.ts`, `src/core/level.ts`):
  - `hints?: { text: [string, string]; partial: string[] }`. `text[0]` is hint 1 and `text[1]` is hint 2. `partial` lists the IDs of the reference members that hint 3 shows. Hint 4 is the whole `reference`.
  - `LevelSpec` gains `hints?`. `LEVEL_SCHEMA_VERSION` stays 2, because the field is optional. Levels without hints, and v1 levels, load as before.
  - `validateLevel` checks `hints` (AC-M8-10) and checks that `reference` follows the level's rules (AC-M8-12). Errors keep the M6 form `"<path>: <message>"`, with list positions counted from 0 as in M6.
- **Design origin** (`src/core/design.ts`):
  - `Design` gains `origin?: 'solution'`. If it's missing, the design is your own. The test hook reports `'player'` or `'solution'`.
  - `serializeDesign` writes `origin` only when it's `'solution'`. Designs saved before M8, and your own designs, therefore stay byte-for-byte the same.
  - `parseDesign` keeps `origin: 'solution'` and rejects any other value with an error that names `origin`.
- **Editor** (`src/core/editor.ts`):
  - `Editor.loadSolution(design: Design): EditResult` replaces the design with a copy marked `origin: 'solution'`, as **one undoable step**. It goes through the same commit as `loadDesign`.
  - It doesn't use `Editor.restore`. That method clears the undo history (it's for opening a level with its saved design), so it can't give the one undo that AC-M8-06 needs.
- **Learning** (`src/learning/`, the folder planned in REQUIREMENTS §14.1). Both modules are DOM-free.
  - `hints.ts`:
    - `HINT_COUNT = 4`;
    - `HINT_TITLES`: "Getting started", "The core idea", "Part of the solution", "The full solution";
    - `hintButtonLabel(revealed): string`.
  - `solution.ts`:
    - `referenceOf(level): Design | null`;
    - `partialOf(level): Design | null`: the reference cut down to the `partial` members, their joints, and the piers they attach to;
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
  - `ResultInfo` gains `assisted: boolean` and `hintsUsed: number`.
- **Rendering:** `src/render/solution-overlay.ts` provides `overlayShapes(game, camera): DrawnOverlay | null`, in screen pixels. `drawDesign` draws it, and the test hook reports it. This follows the pattern of `analysisArrows`.
- **Progress** (`src/storage/progress.ts`):
  - `hintsRevealed(id): number` (0 to 4) and `revealHint(id): void`.
  - `assisted(id): boolean`.
  - `recordResult(id, { stars, cost, design, assisted })` gains `assisted: boolean`. It's passed in, because the visit rule can't be read from the design.
  - `isBetter` and `BestDesign` are unchanged: the best design is still ranked by stars, then cost (AC-M6-16).
  - Each level record gains optional `hints` (a whole number) and `assisted` (true or false). `PROGRESS_VERSION` stays 1 (decision 9).
- **Scoring** (`src/scoring/registry.ts`):
  - `ObjectiveContext` gains `hintsUsed?: number` (default 0) and `assisted?: boolean` (default false).
  - They're optional so that M6's `done` acceptance tests, which build contexts without them, still type-check.
  - `SimResult` doesn't change, because it's a simulation output.
- **UI test IDs** (`data-testid`):
  - Build toolbar, after Force Analysis: `hint-button`. There's no `solution-button`.
  - `hint-panel` (under `level-note`) holds:
    - `hint-toggle`, which collapses or expands the whole panel;
    - `assist-note`;
    - one `hint-item` per revealed hint, with `data-index` (1 to 4) and `data-expanded`.
  - Hint 3's item holds `hint-guide-partial` (`aria-pressed`).
  - Hint 4's item holds `hint-guide-full` (`aria-pressed`), `solution-cost` and `solution-load`. It leaves room for M9's "Why this works".
  - `hint-confirm` (a modal dialog), holding `hint-confirm-ok` and `hint-confirm-cancel`.
  - On the result panel: `result-assisted` and `result-hints`.
  - Level select: `level-tile` gains `data-assisted` (`"true"` or `"false"`). The existing `level-tile-assisted` span stays on every tile (AC-M6-08). It is empty, and so hidden by the existing CSS, unless the level is assisted.
- **Test hook:** new methods go in a planned `tests/support/hook-m08.ts` contract, kept apart from `hook.ts` until M8 is built, as M7 did:
  - `getHints(): { available: boolean; revealed: number; texts: string[]; panelOpen: boolean; guide: 'off' | 'partial' | 'full'; confirmOpen: boolean; visitAssisted: boolean; partialMembers: string[]; solutionCost: number | null }`. `texts` holds the revealed hint 1 and 2 texts.
  - `getDrawnOverlay(): null | { kind: 'partial' | 'full'; members: { id; material; from: Vec2; to: Vec2; colour: string; alpha: number; width: number }[]; joints: { id; at: Vec2 }[]; piers: string[] }`. Positions are in screen pixels. It is null whenever the guide isn't drawn.
  - `getDesign()` gains `origin: 'player' | 'solution'`.
  - Each `getProgress()` entry gains `assisted: boolean` and `hintsUsed: number`.
  - `getResult()` gains `assisted: boolean` and `hintsUsed: number`.
  - `getEditor().snapTarget` keeps its M12 type. Snapping to a joint of the guide makes a new joint, so it reports `null` (AC-M8-14).
- **No new keyboard shortcuts.** Every M8 action is a button, so AC-M12-19 needs nothing extra.

## Hints in the level
- **AC-M8-10** `[Logic]` (§7.3, §8, §11). *Revised 2026-11-21 (four tiers).* **Where hints live, and how they're checked.**
  - `hints` is optional. A level that has it must also have a `reference`.
  - Each text hint must contain at least one character that isn't a space, and be no more than 240 characters long.
  - The errors, word for word:
    - `hints` isn't an object: "hints: must be { "text": [hint 1, hint 2], "partial": [reference member IDs] }"
    - no `reference`: "hints: hints 3 and 4 need a reference design"
    - `text` isn't a list of exactly 2: "hints.text: must be a list of exactly 2 hints"
    - an entry that isn't a string, or is blank: "hints.text[1]: must be a non-empty string"
    - a hint that's too long: "hints.text[0]: is 251 characters long (at most 240)"
    - `partial` isn't a list, or is empty: "hints.partial: must be a non-empty list of reference member IDs"
    - an entry that isn't a reference member: "hints.partial[2]: 'M99' is not a member of the reference"
    - an ID listed twice: "hints.partial[3]: 'M4' is listed twice"
    - every reference member listed: "hints.partial: must leave out at least one reference member (it lists all 15)"
  - **Piers:** `partial` lists members only. A pier is part of hint 3 when a listed member is attached to it. AC-M8-12 makes sure the reference buys every pier its members use, so that pier is always one the reference buys.
  - `loadLevel` keeps `hints` as written. A level without `hints`, and a v1 level fixture, still load, with no hints.
  - The schema version stays 2.
- **AC-M8-11** `[Logic]` (§7.3, §8). *Revised 2026-11-21 (four tiers).* **The three starter levels have their hints.**
  - Each of `l01` to `l03` has `hints` and passes the schema.
  - The texts and member lists below are proposals for your manual sign-off. The tests check the structure, the length limit and the member IDs, not the wording.

  | Level | Hint 1: Getting started | Hint 2: The core idea | Hint 3: Part of the solution (`partial`) |
  |---|---|---|---|
  | First crossing (`l01`) | "Road is the only material wheels can drive on, and no piece can be longer than 2 m. Start with a road from bank to bank, then use wood to hold it up." | "Triangles keep their shape under load; squares fold flat. Make every part of your bridge out of triangles." | The left half of the truss: road M1 and M2, diagonals M5 to M8, and top chord M13 (7 of 15 members). |
  | Soft ground (`l02`) | "You have road, wood and steel. Steel is strong, but it weighs three times as much as wood per metre, and everything the bridge weighs ends up on the two soil anchors." | "Each soil anchor holds only 39 kN before it pulls out. The lighter the bridge, the more of that grip is left for the truck." | The road and the top chord, without the diagonals: M1 to M4 and M13 to M15 (7 of 15). It shows the depth, and leaves the triangles to you. |
  | River crossing (`l03`) | "The river is 16 m wide, far more than any one piece can reach. The pier in the middle costs $1,500: tap its dashed outline to buy it, and tap it again to sell it." | "The forces in a bridge grow quickly with its span. A support in the middle turns one long span into two short ones, each about as hard as First crossing." | The whole left-hand truss, M1 to M15 (15 of 30). M4 and M12 attach to the pier, so the guide shows pier P1 too. |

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
  - `SimResult` gains no fields in M8.

## The guide
- **AC-M8-05** `[Browser]` (§8). *Revised 2026-11-21 (the guide is part of hints 3 and 4).* **The guide leaves your design alone.**
  - Showing or hiding either guide doesn't change your design, the cost, the HUD or the undo history: `getDesign()`, `getCost()` and `canUndo`/`canRedo` stay as they were.
  - You can keep building with the guide on. Clicks and taps go through it: with the Select tool, a tap on a member of the guide selects only what's yours underneath, or nothing.
- **AC-M8-13** `[Browser]` (§8, §14.1). *New; revised 2026-11-21 (partial and full).* **How the guide is drawn.**
  - **Members:** `getDrawnOverlay().kind` is `'partial'` or `'full'`.
    - The partial guide draws exactly the `partial` members. The full guide draws every reference member.
    - Each one runs between the screen positions of its two joints or anchors, within 0.5 px.
    - Each is drawn in its material's colour, at alpha 0.4.
    - Each is the width used in Build: 8 px for road and 5 px for the other materials.
  - **Joints:** each joint of the members shown is drawn as a hollow ring (`joints`).
  - **Piers:** a pier that the members shown attach to, and that you haven't bought, is drawn see-through, filled, at its slot (`piers` lists it). The slot's dashed outline and price still show. Once you've bought the pier, it isn't listed.
  - **Order:** the guide is drawn after the terrain, the build area and the pier slots, and before your members, joints, anchors, placement preview and snap highlights. So a member you've traced covers its part of the guide (decision 4).
  - **Camera:** the guide follows pan and zoom. After `setCamera`, its positions match the new view.
  - **When it isn't drawn:** while Force Analysis is open, and in Test mode, on the result panel and in the replay. In all of these, `getDrawnOverlay()` is null. It comes back as it was when you return to Build, or when you close Force Analysis.
- **AC-M8-14** `[Browser]` (§3, §8). *New (decision 5).* **Tracing snaps to the guide.**
  - While the guide is drawn, the joints it shows are snap points for placing members, like grid points. They use the AC-M12-03 joint radius: 12 px for a mouse and 28 px for touch.
  - Ending a member on one makes a new joint exactly there. If one of your joints is already there, the member connects to that joint instead.
  - For example, with the grid at 1 m and the partial guide on First crossing, placing from A1 to the guide's joint T1 at (1, 1.5) gives a member that ends at (1, 1.5).
  - With the guide off, the same press snaps to the 1 m grid.
  - Your own joints and anchors still win over the guide's joints when both are within the radius. Snapping to a member's span (AC-M12-04) still works.

## Load into editor
- **AC-M8-06** `[Browser]` (§8). *Revised 2026-11-21 (it's now part of hint 4).* **Loading the solution, with one undo.**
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
    - Build is left for level select or the main menu: the **Levels** button, the result panel's **Level select**, or the browser's Back button;
    - another level, or the sandbox, is opened. **Next** does this;
    - the page is reloaded or closed.
  - **These don't end a visit:**
    - testing, the result panel and the replay;
    - **Back to build** and **Retry**;
    - Force Analysis, undo and redo;
    - collapsing the hint panel, and hiding the guide.
  - Going to level select and straight back into the same level is a new visit, even though the game keeps the design and the undo history (M6).
  - **The visit is assisted** from the moment you accept the confirmation (AC-M8-04) until it ends.
  - **A pass is assisted** when the visit is assisted or the design tested has origin `'solution'`. This is decided when the run is scored, and it's reported as `ResultInfo.assisted` and `ObjectiveContext.assisted`.
  - While the visit is assisted, or your design's origin is `'solution'`, the hint panel shows `assist-note`. Its text is the first of these that applies:
    - visit assisted: "You've seen the solution on this visit, so passes count as assisted. Leave the level and come back to build on your own."
    - origin `'solution'`: "Your design came from the solution, so passes count as assisted until it has no members left."
- **AC-M8-08** `[Browser]` (§1, §2, §8). *Revised 2026-11-21 (decisions 1 and 2).* **Passing with help.**
  - An assisted pass (AC-M8-23):
    - earns stars as usual from `CostTier`, and the next level unlocks (AC-M6-07);
    - sets `getResult().assisted` to true;
    - shows `result-assisted` on the result panel: "Assisted: you saw the solution on this visit." or "Assisted: your design came from the solution.", whichever applies first in that order, followed by " Pass with your own design at ★★ or better to clear the badge."
  - Level select then shows the badge: `data-assisted="true"`, and `level-tile-assisted` reads "Assisted".
  - A pass of your own never shows `result-assisted`. A failed run never sets or clears the badge.
  - **Example:** reveal hint 3 on First crossing, close the guide, build your own bridge and pass. The pass is assisted. Go to level select, open the level again, and pass with your own design at ★★. The badge clears.
- **AC-M8-15** `[Logic]` (§1, §2). *New; revised 2026-11-21 (decision 2).* **When the badge is set and cleared.**
  - `recordResult(id, { stars, cost, design, assisted })` does the following:
    - an assisted pass (★ or more) sets the level's badge;
    - a pass of your own with ★★ or ★★★ clears it;
    - a pass of your own with ★ leaves it as it was;
    - a run with 0 stars changes nothing.
  - `Progress.assisted(id)` returns the badge.
  - `Progress.stars(id)` stays the most stars ever earned, with or without help, and the best design is chosen as in AC-M6-16. Assisted stars unlock levels.

  | Before | Pass | Badge afterwards | Stars shown |
  |---|---|---|---|
  | no badge, never passed | assisted ★ | yes | ★ |
  | badge | own ★ | yes | unchanged |
  | badge (from an assisted ★★★) | own ★★ | no | ★★★ (the most earned) |
  | badge | own ★★★ | no | ★★★ |
  | badge | assisted ★★ | yes | the most earned |
  | badge | failed run | yes | unchanged |
  | no badge (own ★★★ earlier) | assisted ★★ | yes | ★★★ |

- **AC-M8-16** `[Browser]` (§2, §8). *New; revised 2026-11-21 (decision 8).* **The result panel and level select, with M7's Replay.**
  - When at least one hint has been revealed on the level, the result panel shows `result-hints`: "Hints used: N of 4". It's hidden when none have been, and always hidden in the sandbox.
  - `result-assisted` and `result-hints` are text, not buttons. The panel's buttons, including M7's **Replay**, stay as they were.
  - Replay still opens from an assisted result, and leaving the replay brings back the same panel with the same lines (AC-M7-07).
  - Level select tiles keep their M6 layout. The badge sits in the reserved slot and doesn't push the stars or the name out of the tile.
- **AC-M8-17** `[Logic]` (§11). *New.* **Saved data from before M8.**
  - A saved profile written before M8 loads with its stars, unlocks, last designs and best designs unchanged. The fixture is the M6 shape at version 1, with no `hints` and no `assisted`.
  - In that profile, every level has 0 hints revealed and no badge, and every design is your own. Before M8 there was no way to see a solution, so nothing in it can have been assisted.
  - A `hints` value that isn't a whole number from 0 to 4 reads as 0, and an `assisted` value that isn't true or false reads as false. In both cases the rest of the profile is kept and isn't put aside.
  - Data written by M8 reads back unchanged. The M6 upgrade from version 0 still works.
  - Last and best designs saved without `origin` read as your own.

## Levels without help
- **AC-M8-09** `[Logic]` (§8). *Revised 2026-11-21 (hints 3 and 4 come from the reference).* **The solution comes only from the level's reference.**
  - `referenceOf(level)` returns the parsed reference, or null when there's none.
  - `partialOf(level)` returns the reference cut down to the `partial` members, with only their joints and the piers they attach to. It returns null when the level has no hints.
  - `solutionCost(level)` is null when there's no reference.
  - Hint 4 is the only way to see or load the solution. No other control in the game shows it.
- **AC-M8-19** `[Browser]` (§8, §11). *New.* **The sandbox and custom levels.**
  - **Sandbox:** `hint-button` is hidden, and `getHints().available` is false.
  - **A level without `hints`** (only custom levels can lack them, since every bundled level has them): `hint-button` is disabled, with the title "This level has no hints", and the hint panel never shows.
  - **A custom level** loaded through the test hook, with hints:
    - all four hints, both guides and Load into editor work;
    - visits follow AC-M8-23;
    - the result panel shows `result-assisted` and `result-hints`;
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
  - **Retry** stays on the same visit, so an assisted visit gives an assisted result again.
  - **Next** and **Level select** end the visit (AC-M8-23).
  - The result, including `assisted`, is saved when the result panel first appears. Opening the replay changes nothing (AC-M7-15).

## Touch and layout
- **AC-M8-20** `[Browser]` (M12). *New.* **Hints work by touch.**
  - In both iPad orientations (1024 × 768 and 768 × 1024, DPR 2), each of these meets the 44 × 44 px rule and isn't cut off:
    - `hint-button` and `hint-toggle`;
    - `hint-guide-partial`, `hint-guide-full` and `solution-load`;
    - both buttons of the confirmation dialog;
    - the result panel's buttons, including M7's Replay, with the M8 lines showing.
  - The hint panel doesn't overlap the toolbar, the HUD, the Force Analysis bar or the free body diagram panel. If it's taller than the space it has, it scrolls.
  - With all four hints revealed and the panel expanded, in portrait, the toolbar, the level note and the hint panel together leave at least half the canvas's height clear.
  - Taps on the canvas go through the guide to the builder (AC-M8-05). Two-finger pan and pinch zoom move the guide with the scene.
  - Tapping outside the confirmation dialog cancels it.

## Implementation tests expected
- **Unit:**
  - the `hints` schema, every error message listed in AC-M8-10, and the reference checks;
  - `hintButtonLabel`, `referenceOf`, `partialOf` (including the piers they attach to) and `solutionCost`;
  - origin through every kind of edit, undo and redo, and the "no members left" rule;
  - origin when serialising and parsing designs;
  - the visit: when it begins and ends, and the assisted decision (`visitAssisted || origin === 'solution'`);
  - setting and clearing the badge (the AC-M8-15 table);
  - `Progress` hints and badge, and reading old and malformed data;
  - `overlayShapes` for the partial and the full guide: positions, colours, alpha and piers.
- **Integration:**
  - revealing hints → the confirmation → the guide, then editing and the cost together;
  - Load into editor, then undo and redo, on River crossing, so the pier is bought and sold with it;
  - the drawing order of the guide against your members, using the recording canvas (`tests/support/fake-canvas.ts`);
  - a result feeding `assisted` and `hintsUsed` into progress, the result panel and the level list;
  - the visit's help state saved and restored around a test and the replay, and reset when the visit ends;
  - snapping to the guide's joints in the builder.
- **E2E:** **WF-08** (getting help), in its M8 form:
  1. On a fresh profile, open level 1 and reveal hints 1 and 2. Nothing asks for confirmation, and no `assist-note` is shown.
  2. Reveal hint 3. Cancel the confirmation, and check that nothing was revealed. Reveal it again and accept. The partial guide is drawn. Trace one member onto a joint of the guide.
  3. Reveal hint 4: the full guide replaces the partial one. Load into editor, undo (your traced member is back), then redo.
  4. Test and pass. The result panel shows the Assisted line and "Hints used: 4 of 4", and level select shows the badge on level 1. Level 2 is unlocked.
  5. Reload, then open level 1. Hints 1 and 2 show their text, hints 3 and 4 are collapsed, the guide is off, and the design is the loaded solution, with its note.
  6. Delete every member, so the design is your own again. Rebuild the truss by hand at ★★ or better, test and pass. The pass isn't assisted, and the badge clears.

  M9 extends it with "Why this works" in hint 4.

## Manual sign-off
Use the single-file build on your laptop, then the iPad when one is available, and look out for the following.

**The four hints**
- [ ] On each starter level, read hints 1 and 2. Does hint 1 get you started on the materials without giving away the shape? Does hint 2 give the key idea without the layout? Are the facts right, such as 39 kN on Soft ground and $1,500 for the pier?
- [ ] Hint 3's part of the solution helps without being the whole answer. On First crossing that's the left half; on Soft ground, the road and top chord; on River crossing, the left truss and the pier. Is each the right amount?
- [ ] "Hint (2 left)", the "Next: …" title and "No more hints" make it clear where you are.

**The confirmation and the visit rule**
- [ ] The confirmation before hint 3 makes it clear that every pass on this visit will count as assisted, even if you build the bridge yourself.
- [ ] The assist note in the hint panel makes it clear why a pass will be assisted, and how to get back to building on your own (leave and come back).
- [ ] Coming back to a level, the text hints are still there and hints 3 and 4 are collapsed, so you aren't shown the solution without asking.

**The guide**
- [ ] The guide is easy to see against the sky and the terrain, wood and road included, without hiding your own members.
- [ ] As you trace, the members you've built cover the guide, so what's still visible is what's left to build.
- [ ] On River crossing, the see-through pier makes it obvious that the solution buys the pier.
- [ ] Snapping to the guide's joints helps when tracing, but doesn't pull your joints there when you want them somewhere else.

**Load into editor**
- [ ] Load into editor feels safe: one Undo gets your design back, and the message says so.
- [ ] After loading, the cost display and the pier (on River crossing) match the solution.

**Assisted and stars**
- [ ] The Assisted line on the result panel and the badge in level select are clear, and they don't feel like a punishment.
- [ ] Clearing the badge with a pass of your own at ★★ or better feels fair, and a ★ pass not clearing it makes sense.
- [ ] "Hints used: N of 4" reads as information, not as a penalty.
- [ ] After updating from M6, your existing stars and saved designs are all still there, with no badges.

**Around a test**
- [ ] Hints and the guide disappear during a test and the replay, and come back as you left them when you're back in Build.

**On the iPad (with M12's checks)**
- [ ] The Hint button, the confirmation, the guide buttons and Load into editor all work by touch in both orientations, and tracing the guide with a finger works.

## Later (not in M8)
- The `NoHints` challenge objective, and showing objectives on the result panel (post-MVP challenges, §11).
- Several reference designs per level.
- Snapping to the guide when dragging joints with the Select tool.
- Resetting a level's revealed hints.
