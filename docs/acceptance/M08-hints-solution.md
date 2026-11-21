# M8: Hints and Show Solution, Acceptance Criteria

**Status:** Draft, revised on 2026-11-21 after M5, M6, M7 and M12. Awaiting approval. AC-M8-01 to 09 keep their IDs (each revised and dated); AC-M8-10 to 22 are new.
**Goal:** tiered hints, a see-through solution guide you can trace over, loading the solution into the editor with one undo, and tracking whether a level was passed with help (§1, §2, §8, §13).
**Builds on:**
- M3 and M12: the editor's undoable edits, snapping, and the touch rules (44 × 44 px controls, nothing cut off in iPad portrait or landscape).
- M5: the deterministic simulation. Help never changes a run.
- M6: level JSON v2 with its `reference` design, the objectives registry, `Progress` (stars, best, last), the result panel, level select's reserved `level-tile-assisted` slot, and the three starter levels (which have references but no hints yet).
- M7 (being built): the result panel's **Replay** button and the replay bar. M8 adds text to the result panel, not buttons, and draws nothing in the replay.

**Out of scope:**
- "Why this works", its generated facts and the compare view. M9 adds them to the solution panel (AC-M9-15 to 17).
- A built-in `NoHints` objective (decision 7). M8 only adds the hook.
- More than one reference design per level. The schema keeps one `reference`.

**Open decisions (recommendations in bold; see the end of this file):**
1. What makes a pass *assisted*: **only a design loaded with Load into editor**, or any use of Show Solution.
2. When the badge clears: **an own pass with at least as many stars**, or any own pass.
3. When a loaded design becomes your own again: **when it has no members left**, or a Clear button, or per-member tracking.
4. The guide is drawn **under your members**, or on top.
5. While tracing, **the guide's joints are snap points**, or not.
6. **Hint reveals the next hint straight away**, or a two-step reveal.
7. **Hook only for `NoHints`**, or ship the objective now.
8. **Show "Hints used" on the result panel when any were used**, or not.
9. **Keep `PROGRESS_VERSION` at 1** with optional new fields, or bump it to 2.

## Conventions
These details aren't fixed by the criteria themselves. The full interfaces will be in the headers of the test files in `tests/acceptance/m08/`.

- **Level JSON** (`src/core/level-schema.ts`, `src/core/level.ts`):
  - `hints?: string[]`: 1 to 3 hints, weakest first. `LevelSpec` gains `hints?: string[]`.
  - `LEVEL_SCHEMA_VERSION` stays 2, because `hints` is optional. Levels without hints, and v1 levels, load as before.
  - `validateLevel` checks `hints` (AC-M8-10) and checks that `reference` follows the level's rules (AC-M8-12). Errors keep the M6 form `"<path>: <message>"`.
- **Design origin** (`src/core/design.ts`):
  - `Design` gains `origin?: 'solution'`. If it's missing, the design is your own. The test hook reports `'player'` or `'solution'`.
  - `serializeDesign` writes `origin` only when it's `'solution'`. Designs saved before M8, and your own designs, therefore stay byte-for-byte the same.
  - `parseDesign` keeps `origin: 'solution'` and rejects any other value with an error that names `origin`.
- **Editor** (`src/core/editor.ts`):
  - `Editor.loadSolution(design: Design): EditResult` replaces the design with a copy marked `origin: 'solution'`, as **one undoable step**. It goes through the same commit as `loadDesign`.
  - It doesn't use `Editor.restore`. That method clears the undo history (it's for opening a level with its saved design), so it can't give the one undo that AC-M8-06 needs.
- **Learning** (`src/learning/`, the folder planned in REQUIREMENTS §14.1). Both modules are DOM-free.
  - `hints.ts`: `hintsOf(level): string[]` and `hintButtonLabel(revealed, total): string`.
  - `solution.ts`: `referenceOf(level): Design | null`, `isAssisted(design): boolean` and `solutionCost(level): number | null`. The cost includes the piers the reference buys.
- **Rendering:** `src/render/solution-overlay.ts` provides `overlayShapes(game, camera): DrawnOverlay | null`, in screen pixels. `drawDesign` draws it, and the test hook reports it. This follows the pattern of `analysisArrows`.
- **Progress** (`src/storage/progress.ts`):
  - `hintsRevealed(id): number` and `revealHint(id): void`.
  - `assisted(id): boolean`.
  - `recordResult(id, { stars, cost, design })` reads whether the pass was assisted from `design.origin`.
  - `BestDesign` gains `assisted?: boolean`.
  - `isBetter(candidate, current)` accepts an optional `assisted` on both sides. If it's missing, it counts as false.
  - Each level record gains an optional `hints` (a whole number). `PROGRESS_VERSION` stays 1 (decision 9).
- **Scoring** (`src/scoring/registry.ts`):
  - `ObjectiveContext` gains `hintsUsed?: number`, which defaults to 0.
  - Whether a pass was assisted is read from `ctx.design.origin`.
  - The field is optional so that M6's `done` acceptance tests, which build contexts without it, still type-check.
  - `SimResult` doesn't change, because it's a simulation output.
- **Game** (`src/game.ts`):
  - `ResultInfo` gains `assisted: boolean` and `hintsUsed: number`.
  - The help state for the current visit to a level (confirmation given, solution panel open, guide on, hint panel collapsed) lives on `Game`. It's saved and restored around a test, like Force Analysis (AC-M6-13).
  - The logic tests use these `Game` members (added when the acceptance tests were written):
    - `revealHint(): void` reveals the current level's next hint: through `Progress.revealHint` on a bundled level, in memory on a custom level, never past the last hint.
    - `revealedHints(): string[]` gives the current level's revealed hints in order. A saved count above the level's number of hints gives all of them (AC-M8-17).
    - `showSolution(): void` does what confirming does: it opens the solution panel and turns the guide on for this visit.
    - `readonly help: { confirmed: boolean; panelOpen: boolean; guideOn: boolean; hintsCollapsed: boolean }`.
- **UI test IDs** (`data-testid`):
  - Build toolbar, after Force Analysis: `hint-button` and `solution-button`.
  - `hint-panel` (under `level-note`), holding one `hint-item` per revealed hint (`data-index` 1 to 3) and `hint-toggle`.
  - `solution-confirm` (a modal dialog), holding `solution-confirm-ok` and `solution-confirm-cancel`.
  - `solution-panel`, holding `solution-cost`, `solution-overlay-toggle` (`aria-pressed`), `solution-load` and `solution-close`. It leaves room for M9's "Why this works".
  - On the result panel: `result-assisted` and `result-hints`.
  - Level select: `level-tile` gains `data-assisted` (`"true"` or `"false"`). The existing `level-tile-assisted` span stays on every tile (AC-M6-08). It is empty, and so hidden by the existing CSS, unless the level is assisted.
- **Test hook:** new methods go in a planned `tests/support/hook-m08.ts` contract, kept apart from `hook.ts` until M8 is built, as M7 did:
  - `getHints(): { total: number; revealed: string[]; panelOpen: boolean }`. `revealed` holds the hint texts in order.
  - `getSolution(): { available: boolean; confirmOpen: boolean; panelOpen: boolean; overlayOn: boolean; cost: number | null; piers: string[] }`. `overlayOn` is the toggle's state; `piers` lists the slots the reference buys.
  - `getDrawnOverlay(): null | { members: { id; material; from: Vec2; to: Vec2; colour: string; alpha: number; width: number }[]; joints: { id; at: Vec2 }[]; piers: string[] }`. Positions are in screen pixels. It is null whenever the guide isn't drawn.
  - `getDesign()` gains `origin: 'player' | 'solution'`.
  - Each `getProgress()` entry gains `assisted: boolean` and `hintsUsed: number`.
  - `getResult()` gains `assisted: boolean` and `hintsUsed: number`.
  - `getEditor().snapTarget` keeps its M12 type. Snapping to a joint of the guide makes a new joint, so it reports `null` (AC-M8-14).
- **No new keyboard shortcuts.** Every M8 action is a button, so AC-M12-19 needs nothing extra.

## Hints in the level
- **AC-M8-10** `[Logic]` (§7.3, §8, §11). **Where hints live, and how they're checked.**
  - `hints` is optional. When it's present, it must be a list of 1 to 3 strings, weakest first.
  - Each hint must contain at least one character that isn't a space, and be no more than 240 characters long.
  - Errors:
    - not a list, an empty list, or more than 3 hints: "hints: must be a list of 1 to 3 hints";
    - an entry that isn't a string, or is blank: "hints[1]: must be a non-empty string";
    - a hint that's too long: "hints[2]: is 251 characters long (at most 240)".
  - `loadLevel` keeps the hints in their order. A level without `hints`, and a v1 level fixture, still load, with no hints.
  - The schema version stays 2.
- **AC-M8-11** `[Logic]` (§7.3, §8). **The three starter levels have hints.**
  - Each of `l01` to `l03` has exactly 3 hints and passes the schema.
  - The texts below are a draft for your approval (manual sign-off). The tests check the count and the length limit, not the wording.

  | Level | Hint 1 (concept) | Hint 2 (approach) | Hint 3 (near-spoiler) |
  |---|---|---|---|
  | First crossing | "Triangles keep their shape under load; squares fold flat. Build in triangles." | "Lay the road across in 2 m pieces, then add a row of wood triangles above it, joined to the road at every joint." | "Put the top joints 1.5 m above the road, halfway between the road joints, and link them with a wood top chord. A 0.5 m grid lets you place them." |
  | Soft ground | "Everything the bridge weighs, plus the truck, ends up on the two soil anchors, and each one holds only 39 kN." | "Keep the bridge light. Steel weighs three times as much as wood per metre, and a wood truss is strong enough for the truck over this short gap." | "The wood truss from First crossing works here too: road in 2 m pieces, with triangles 1.5 m above it." |
  | River crossing | "The longer the span, the bigger the forces in the bridge. A support in the middle halves the span." | "Buy the pier (tap its dashed outline), then build two short bridges, one from each bank to the top of the pier." | "Build the First crossing truss twice, one 8 m truss on each side of the pier: road in 2 m pieces with wood triangles 1.5 m above it." |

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

## Hints in Build
- **AC-M8-01** `[Browser]` (§8). *Revised 2026-11-21.* **Revealing hints in order.**
  - On a level with 3 hints, the Hint button reads "Hint (3 left)".
  - Each press reveals the next hint and shows the hint panel. Before the press, the button reads "Hint (2 left)", then "Hint (1 left)". After the third press, it reads "No more hints" and is disabled.
  - The panel lists the revealed hints in order (`hint-item`, `data-index` 1, 2, 3). Each one is shown as "Hint N:" followed by its text, exactly as in the level JSON.
  - A press never reveals more than one hint.
  - **Hide hints** (`hint-toggle`) collapses the panel to a single row reading "Show hints (N)", and expands it again. Collapsing doesn't un-reveal anything.
  - When the panel is collapsed, pressing Hint reveals the next hint and expands the panel.
- **AC-M8-02** `[Browser]` (§8). *Revised 2026-11-21.* **Revealed hints are kept.**
  - Hints are counted per level. They stay revealed after you go to level select and back, after you play another level, and after you reload the page.
  - If storage isn't available (AC-M6-17), hints still work for the rest of the session, with no error.
  - On a custom level (loaded through the test hook), revealed hints are kept until another level is loaded. They're never saved.
- **AC-M8-03** `[Logic]` (§8, §13). *Revised 2026-11-21: hint counts belong to progress, not to `SimResult`.*
  - `Progress.revealHint(id)` adds one to the level's count and saves it straight away. `Progress.hintsRevealed(id)` returns the count.
  - The game never reveals more than the level has. Revealing is the only way the count changes, and nothing in the game lowers it.
  - When a run is scored, `ResultInfo.hintsUsed` and `ObjectiveContext.hintsUsed` are the level's count at that moment.
  - `SimResult` gains no fields in M8.

## Show Solution: the confirmation and the guide
- **AC-M8-04** `[Browser]` (§8). *Revised 2026-11-21.* **Show Solution asks first.**
  - The first time you press **Show solution** on a visit to a level, a dialog (`solution-confirm`) opens over Build. Its text is exactly:
    - title: "Show the solution?"
    - body: "You'll see this level's solution as a see-through guide that you can trace over. Tracing it yourself still counts as your own bridge. If you load it into the editor and pass with it, the level is marked Assisted until you pass again with your own design."
  - It has two buttons: **Show solution** (`solution-confirm-ok`) and **Cancel** (`solution-confirm-cancel`).
  - **Cancel**, Esc, or a tap outside the dialog closes it. Nothing is shown and nothing is recorded.
  - **Show solution** opens the solution panel and turns the guide on.
  - Until you leave the level, pressing Show solution again opens the panel without asking.
  - Viewing the solution leaves `localStorage` exactly as it was (decision 1).
  - The wording follows decision 1 and changes with it.
- **AC-M8-05** `[Browser]` (§8). *Revised 2026-11-21.* **The guide leaves your design alone.**
  - Turning the guide on or off doesn't change your design, the cost, the HUD or the undo history: `getDesign()`, `getCost()` and `canUndo`/`canRedo` stay as they were.
  - You can keep building with the guide on. Clicks and taps go through it: with the Select tool, a tap on a member of the guide selects only what's yours underneath, or nothing.
  - **Hide guide** / **Show guide** (`solution-overlay-toggle`) turns the guide off and on. **Close** (`solution-close`) closes the panel and turns the guide off.
  - The panel shows the solution's cost (`solution-cost`): "The solution costs $X.", or "The solution costs $X, including the pier ($1,500)." when it buys one. The figure equals the cost of the reference design.
- **AC-M8-13** `[Browser]` (§8, §14.1). **How the guide is drawn.**
  - **Members:** every member of the reference is drawn once (`getDrawnOverlay().members`). Each one:
    - runs between the screen positions of its two joints or anchors, within 0.5 px;
    - is drawn in its material's colour, at alpha 0.4;
    - is the width used in Build: 8 px for road and 5 px for the other materials.
  - **Joints:** each joint of the reference is drawn as a hollow ring (`joints`).
  - **Piers:** if the reference buys a pier that you haven't bought, the pier is drawn see-through, filled, at its slot (`piers` lists it). The slot's dashed outline and price still show. Once you've bought the pier, it isn't listed.
  - **Order:** the guide is drawn after the terrain, the build area and the pier slots, and before your members, joints, anchors, placement preview and snap highlights. So a member you've traced covers its part of the guide (decision 4).
  - **Camera:** the guide follows pan and zoom. After `setCamera`, its positions match the new view.
  - **When it isn't drawn:** while Force Analysis is open, and in Test mode, on the result panel and in the replay. In all of these, `getDrawnOverlay()` is null. It comes back as it was when you return to Build, or when you close Force Analysis.
- **AC-M8-14** `[Browser]` (§3, §8). **Tracing snaps to the guide** (decision 5).
  - While the guide is drawn, its joints are snap points for placing members, like grid points. They use the AC-M12-03 joint radius: 12 px for a mouse and 28 px for touch.
  - Ending a member on one makes a new joint exactly there. If one of your joints is already there, the member connects to that joint instead.
  - For example, with the grid at 1 m, placing from A1 to the guide's top joint at (1, 1.5) on First crossing gives a member that ends at (1, 1.5).
  - With the guide off, the same press snaps to the 1 m grid.
  - Your own joints and anchors still win over the guide's joints when both are within the radius. Snapping to a member's span (AC-M12-04) still works.

## Load into editor
- **AC-M8-06** `[Browser]` (§8). *Revised 2026-11-21.* **Loading the solution, with one undo.**
  - **Load into editor** (`solution-load`) replaces your design with the reference. The joints and members have the same IDs, positions and materials as the reference, and its `piers` are bought.
  - `getDesign().origin` is `'solution'`. The cost and the HUD equal the solution's cost.
  - Any placement in progress is cancelled and the selection is cleared. If Force Analysis is open, it re-analyses the loaded design.
  - **Undo once** brings back the design from before: deep-equal, including its origin and bought piers. The cost is restored too. **Redo** loads the solution again.
  - Loading when your design already equals the solution changes nothing and adds no undo step.
  - The message area says: "Solution loaded. Undo brings your design back. Passing with it marks the level as Assisted."
  - The loaded design is saved as the level's last design straight away (AC-M6-15). Reopening the level, or reloading the page, brings it back with `origin: 'solution'`.
- **AC-M8-07** `[Logic]` (§8). *Revised 2026-11-21 (there's no Clear button, and origin now has an exact storage form).* **Where a design came from.**
  - `Editor.loadSolution` marks the design `origin: 'solution'`.
  - Every other edit keeps the current origin: adding, splitting, deleting, moving, changing material, and buying or selling a pier. Undo and redo bring the origin back with the design.
  - An edit that leaves the design with **no members** clears the origin, so it's your own again (decision 3).
  - A design built by hand, including one traced from the guide, is `'player'`.
  - `Editor.loadDesign(json)`, which the test hook uses, takes the origin from the JSON.
  - Serialising and parsing work as in Conventions: `origin` is stored only when it's `'solution'`, and any other value is an error that names `origin`.

## Assisted passes, stars and progress
- **AC-M8-08** `[Browser]` (§1, §2, §8). *Revised 2026-11-21.* **Passing with the solution.**
  - Pass a level with a design whose origin is `'solution'`, and:
    - stars are awarded as usual by `CostTier`, and the next level unlocks (AC-M6-07);
    - `getResult().assisted` is true;
    - the result panel shows `result-assisted`: "Assisted: you passed with the loaded solution. Pass with your own design at {stars} or better to clear the badge." Here {stars} is the stars earned, for example ★★.
  - Level select then shows the badge: `data-assisted="true"`, and `level-tile-assisted` reads "Assisted".
  - Passing again with your own design and at least as many stars clears the badge (AC-M8-15).
  - A pass with your own design never shows `result-assisted`. A failed run never sets or clears the badge.
- **AC-M8-15** `[Logic]` (§1, §2). *New; extends AC-M6-16 for assisted designs.* **Which design is best, and when the badge shows.**
  - Best designs are ranked by more stars first, then own before assisted, then lower cost. Ties keep the current best.
  - `Progress.assisted(id)` is true exactly when the level's best design is assisted.
  - `Progress.stars(id)` is still the most stars ever earned, so assisted stars unlock levels.

  | Saved best | New pass | Best afterwards | Badge |
  |---|---|---|---|
  | none | assisted ★★ | assisted ★★ | yes |
  | assisted ★★ | own ★ | assisted ★★ | yes |
  | assisted ★★ | own ★★, at any cost | own ★★ | no |
  | own ★★ | assisted ★★★ | assisted ★★★ | yes |
  | own ★★ at $2,000 | assisted ★★ at $1,800 | own ★★ at $2,000 | no |
  | own ★★ at $2,000 | own ★★ at $1,900 | own ★★ at $1,900 | no |

  - The M6 cases, which have no `assisted`, give the same answers as before.
- **AC-M8-16** `[Browser]` (§2, §8). **The result panel and level select, with M7's Replay.**
  - When hints were used on the level, the result panel shows `result-hints`: "Hints used: N of M". It's hidden when none were used, and in the sandbox (decision 8).
  - `result-assisted` and `result-hints` are text, not buttons. The panel's buttons, including M7's **Replay**, stay as they were.
  - Replay still opens from an assisted result, and leaving the replay brings back the same panel with the same lines (AC-M7-07).
  - Level select tiles keep their M6 layout. The badge sits in the reserved slot and doesn't push the stars or the name out of the tile.
- **AC-M8-17** `[Logic]` (§11). **Saved data from before M8.**
  - A saved profile written before M8 loads with its stars, unlocks, last designs and best designs unchanged. The fixture is the M6 shape at version 1, with no `hints` and no `assisted`.
  - In that profile, every level has 0 hints revealed and no badge, and every design is your own. Before M8 there was no way to load a solution, so nothing in it can have been assisted.
  - A `hints` value that isn't a whole number of 0 or more reads as 0. The rest of the profile is kept and isn't put aside.
  - A count above the level's number of hints reads as all revealed. That can happen if a level's hints are cut in a later version.
  - Data written by M8 reads back unchanged. The M6 upgrade from version 0 still works.
  - Last and best designs saved without `origin` read as your own.

## Levels without help
- **AC-M8-09** `[Logic]` (§8). *Revised 2026-11-21.* **A solution is offered only when there is one.**
  - `referenceOf(level)` returns the parsed reference design, or null when the level has none.
  - `getSolution().available` is true exactly when it isn't null.
  - `solutionCost(level)` is null when there's no reference.
- **AC-M8-19** `[Browser]` (§8, §11). **The sandbox and custom levels.**
  - **Sandbox:** `hint-button` and `solution-button` are hidden. `getHints().total` is 0, and `getSolution().available` is false.
  - **A level with no hints:** `hint-button` is disabled, with the title "This level has no hints", and the hint panel never shows.
  - **A level with no reference:** `solution-button` is disabled, with the title "This level has no solution to show".
  - **A custom level** loaded through the test hook, with hints and a reference:
    - hints, the guide and Load into editor all work;
    - the result panel shows `result-assisted` after an assisted pass;
    - nothing is saved, and `localStorage` stays exactly as it was.

## Objectives
- **AC-M8-18** `[Logic]` (§11, §13). **The hook for a "no hints" objective.**
  - An objective registered only in a test reads `ctx.hintsUsed` and `ctx.design.origin`, and is evaluated correctly with no changes to the engine (like AC-M6-11). For example, "passed with no hints and no loaded solution" passes with 0 hints and an own design. It fails with 1 hint, and it fails with an assisted design.
  - A level fixture that names it passes the schema once it's registered.
  - When the game scores a run, it passes the level's hint count as `hintsUsed`.
  - Hints and origin never change the required objectives or the stars from `CostTier`.
  - M8 ships no built-in `NoHints` objective (decision 7).

## Around a test and the replay
- **AC-M8-21** `[Logic]` (§14.2). **Help never changes a run.**
  - These two runs give bit-for-bit identical results (`SimResult`, and M7's replay marks):
    - a design tested with the guide on, all hints revealed and `origin: 'solution'`;
    - the same members tested with the guide off, no hints and an own design.
  - The simulation never reads `origin` or the hints.
- **AC-M8-22** `[Browser]` (§2, §5). **Hints and the guide during a test.**
  - In Test mode, on the result panel and in the replay:
    - `hint-button` and `solution-button` are disabled, like the other Build controls;
    - the hint panel and the solution panel are hidden;
    - the guide isn't drawn.
  - **Back to build**, by any route (including Esc, a tap outside the panel, and the replay's `replay-build`), restores the hint panel (expanded or collapsed), the solution panel and the guide's toggle exactly as they were before the test. This extends AC-M6-13.
  - **Retry** runs the same design again. An assisted design gives an assisted result again.
  - **Next** and **Level select** leave the level. The solution panel closes, the guide turns off, and the confirmation is asked again on the next visit. Revealed hints stay revealed.
  - The result, including `assisted`, is saved when the result panel first appears. Opening the replay changes nothing (AC-M7-15).

## Touch and layout
- **AC-M8-20** `[Browser]` (M12). **Help works by touch.**
  - In both iPad orientations (1024 × 768 and 768 × 1024, DPR 2), each of these meets the 44 × 44 px rule and isn't cut off:
    - `hint-button`, `solution-button` and `hint-toggle`;
    - both buttons of the confirmation dialog;
    - every control in the solution panel;
    - the result panel's buttons, including M7's Replay, with the M8 lines showing.
  - The hint panel and the solution panel don't overlap the toolbar, the HUD, the Force Analysis bar or the free body diagram panel. If either is taller than the space it has, it scrolls.
  - Taps on the canvas go through the guide to the builder (AC-M8-05). Two-finger pan and pinch zoom move the guide with the scene.
  - Tapping outside the confirmation dialog cancels it.
  - With all three hints revealed and the panel expanded, in portrait, the toolbar, the level note and the hint panel together leave at least half the canvas's height clear.

## Implementation tests expected
- **Unit:**
  - the hints schema and its error messages;
  - the reference checks;
  - `hintButtonLabel`;
  - `referenceOf` and `solutionCost`, including piers;
  - origin through every kind of edit, undo and redo, and the "no members left" rule;
  - origin when serialising and parsing designs;
  - `isBetter` with assisted designs (the AC-M8-15 table);
  - `Progress` hints and assisted, reading old and malformed data;
  - `overlayShapes`: positions, colours, alpha and piers.
- **Integration:**
  - the guide, editing and the cost together;
  - Load into editor, then undo and redo, on the river level, so the pier is bought and sold with it;
  - the drawing order of the guide against your members, using the recording canvas (`tests/support/fake-canvas.ts`);
  - a result feeding `assisted` and `hintsUsed` into progress, the result panel and the level list;
  - the help state saved and restored around a test and the replay;
  - snapping to the guide's joints in the builder.
- **E2E:** **WF-08** (getting help), in its M8 form:
  1. On a fresh profile, open level 1 and reveal hints 1 to 3. The button reads "No more hints".
  2. Reload, reopen level 1, and check that the three hints are still there.
  3. Show solution, then confirm. The guide is drawn. Trace one member onto a joint of the guide.
  4. Load into editor, undo (your traced member is back), then redo.
  5. Test and pass. The result panel shows the Assisted line, level select shows the badge on level 1, and level 2 is unlocked.
  6. Back on level 1, build the solution by hand by tracing the guide, so it has the same stars. Test and pass. The badge clears.

  M9 extends it with "Why this works".

## Manual sign-off
Use the single-file build on your laptop, then the iPad when one is available, and look out for the following.

**Hints**
- [ ] Read all three hints on each starter level. Does each one say a little more than the one before? Does hint 3 nearly give it away while still leaving the building to you? Are the facts in them right, such as 39 kN on Soft ground and $1,500 for the pier?
- [ ] "Hint (2 left)" and "No more hints" make it clear how many are left. Revealing one feels deliberate, not something you'd do by accident.
- [ ] The hint panel doesn't hide the part of the bridge you're working on, and Hide hints is easy to find.

**Show Solution and the guide**
- [ ] The confirmation is clear about what counts as Assisted and what doesn't. It isn't a nag: it asks once per visit.
- [ ] The guide is easy to see against the sky and the terrain, wood and road included, without hiding your own members.
- [ ] As you trace, the members you've built cover the guide, so what's still visible is what's left to build.
- [ ] On River crossing, the see-through pier makes it obvious that the solution buys the pier.
- [ ] Snapping to the guide's joints helps when tracing, but doesn't pull your joints there when you want them somewhere else.
- [ ] The solution's cost in the panel is useful, and doesn't spoil the challenge of beating it.

**Load into editor**
- [ ] Load into editor feels safe: one Undo gets your design back, and the message says so.
- [ ] After loading, the cost display and the pier (on River crossing) match the solution.

**Assisted and stars**
- [ ] After passing with the loaded solution, the Assisted line on the result panel and the badge in level select are clear, and they don't feel like a punishment.
- [ ] Clearing the badge by passing with your own design at the same stars or better feels fair.
- [ ] "Hints used: N of M" on the result panel reads as information, not as a penalty.
- [ ] After updating from M6, your existing stars and saved designs are all still there, with no badges.

**Around a test**
- [ ] Hints and the guide disappear during a test and the replay, and come back as you left them when you're back in Build.

**On the iPad (with M12's checks)**
- [ ] Hint, Show solution, the confirmation and the solution panel all work by touch in both orientations, and tracing the guide with a finger works.

## Decisions for you (recommendations first)
1. **What makes a pass assisted?**
   - **(a) Only passing with a design loaded with Load into editor. Tracing the guide by hand is your own build** (recommended: you still place every member, which is the learning).
   - (b) Any use of Show Solution on the level. This is how REQUIREMENTS §8 currently reads ("Either way the level is marked assisted"). It needs a rule for when you're back on your own, for example "until the design has no members left".
   - If you choose (a), §8 gets a one-line edit to match.
2. **When does the badge clear?**
   - **(a) When you pass with your own design and at least as many stars as the assisted best** (recommended: stars without the badge then always mean you earned them).
   - (b) Any pass with your own design (the first draft). Its loophole: ★★★ from the solution, then a ★ pass of your own, leaves ★★★ with no badge.
   - (c) Show your own stars and the assisted stars separately on the tile.
3. **When is a loaded design your own again?**
   - **(a) Only when it has no members left** (recommended: simple and impossible to game).
   - (b) Add a **Clear design** button.
   - (c) Track each member and count the design as yours once enough of it has been rebuilt (fuzzy, and harder to explain).
4. **Draw the guide under your members, or on top of them?** **Under** (recommended: what you've traced covers the guide, so what's left shows the remaining work). On top shows mismatches more clearly, but clutters your design.
5. **Snap to the guide's joints while tracing?** **Yes** (recommended: the starter references put joints 1.5 m up, which the default 1 m grid can't reach, and it helps fingers on the iPad). Without it, hint 3's "use a 0.5 m grid" has to carry the load.
6. **How does Hint reveal?** **Each press reveals the next hint** (recommended; it's what §8 says). The alternative is a two-step reveal: Hint opens the panel, and a second button reveals. That's safer against accidental taps, but adds a step.
7. **`NoHints` objective?** **Hook only in M8, with the objective shipped alongside the other challenge objectives after the MVP** (recommended). Non-required objectives don't show anywhere yet, so shipping it now would be invisible.
8. **Show "Hints used: N of M" on the result panel?** **Yes, only when at least one hint was used** (recommended), or never.
9. **Saved data version.** **Keep `PROGRESS_VERSION` at 1 and add optional fields** (recommended). Bumping it to 2 would make an older single-file build put newer saved data aside as corrupt (AC-M6-18), if you ever open both.

## Later (not in M8)
- The `NoHints` challenge objective and showing objectives on the result panel (post-MVP challenges, §11).
- Several reference designs per level, with a choice in the solution panel.
- Snapping to the guide when dragging joints with the Select tool.
- Resetting a level's revealed hints.
