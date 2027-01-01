# M13: Usability Fixes, Acceptance Criteria

**Status:** Approved 2026-11-30 (decisions recorded). 24 criteria (AC-M13-01 to 24); AC-M13-25 added 2026-12-08 (the user agreed), so 25. The user approved the updates to earlier milestones' tests listed below, each with a dated note.
**Goal:** fix what the usability audit and the M11 play-test found, through behaviour, layout and wording: panels with fixed places, a camera that frames what's left visible, quicker building, results that show what went wrong, and explanations in plain words. Then M14 can restyle the game without moving anything (REQUIREMENTS §16).
**Built on:** the M11 build, branch `claude/bridge-m11-build`, which isn't merged yet. All ten levels, and M2 to M12 as built.
**Inputs:**
- `docs/design/usability-audit.md` (the audit);
- `docs/design/decisions.md` (decisions 5 to 9 and 16 to 21 are M13's; 19 changes nothing);
- `docs/design/brief.md` §0 (what M14 needs from M13).

**Where M13 stops and M14 starts.** M13 changes *what happens, where things sit, and what the words say*. M14 changes *how things look*. Left to M14:
- every colour: materials, vehicles, the grape accent, the goal flag, panel fills, borders and shadows;
- the scenery: terrain textures, water, floors, moods, the depth haze;
- the shape and look of each material;
- the vehicles' art;
- all effects, including the win celebration and the break splinters;
- the soil-anchor symbol and its kN tag;
- the build area's line style;
- icons in place of emoji.

M13 sets the positions, sizes and draw order that M14 relies on (brief §0).

**Touch:** iPad landscape only (1024 × 768, DPR 2), as from M9. Laptop and desktop stay fully supported; layout checks are made at 1280 × 800 and 1024 × 768.

**Open decisions (recommendations in bold; details at the end):**
1. The scene behind the result panel: **the moment of failure, frame b − 1, with the M7 halo**, or the break frame b.
2. "Clear the structure (keep the road)": **keeps bought piers**, or sells them too. *Revised 2026-12-16 (AC-M16-16): now sells them too.*
3. **The vehicle is drawn behind the web members in M13**, which is only a change of drawing order, or that waits for M14.
4. **Dragging to place makes one member and doesn't start a chain**, or it does.
5. Re-framing when a panel opens: **only if you haven't moved the camera since the last framing, plus a Fit view button**, or always, or never.
6. **The result panel shrinks to one row while the explanation is open**, or it stays full.
7. **An unplayed tile says "Not played yet"; a lost run shows no stars**, or keep the empty stars.
8. **In Test mode and the replay, the build tools stay where they are, disabled**, or they collapse.
9. **Rail and band sizes as specified in AC-M13-01**, or other sizes.

## Conventions
These details aren't fixed by the criteria themselves. The full interfaces will be in the headers of the test files in `tests/acceptance/m13/`.

- *Revised 2026-12-07 (the user's agreement, from M13b's CI run):* **every layout criterion holds with the pinned test font, DejaVu Sans** (`system-ui` and `sans-serif` are mapped to it for all browser tests; see `docs/TESTING.md`). The game still uses the player's own system font (brief: no bundled fonts); DejaVu Sans is one of the widest, so a layout that fits it fits the narrower ones.

- **Layout** (`src/ui/layout.ts`): one module that owns the panels' places.
  - `layoutRects(viewport, open): Layout` is DOM-free. It returns the rectangle of each region and the **free scene rectangle** (`freeRect`), in CSS pixels.
  - The regions are `top-bar` (toolbar, level title and HUD), `analysis-bar` (Force Analysis's bar, under the top bar), `left-rail` (level note and hints), `right-rail` (the explanation panel) and `bottom-band` (the result panel, the replay bar and the free body diagram).
  - The DOM panels are placed from it. `topLeftColumn` is replaced.
- **Framing** (`src/render/camera.ts`): `frameScene(camera, sceneBox, freeRect)`, where `sceneBox` is the level's **scene of interest**. That's the build area, every anchor, every pier slot's top, `road.start`, `road.end`, and the vehicles' starting positions (the front axle 1 m before the road, M5), with a 1 m margin. *Revised 2026-12-23 (the user, after the M18b2 play-test): of a train, only the locomotive's starting position counts (M18, AC-M18-58).*
- **Builder** (`src/ui/builder.ts`): the starting material, `chain: Vec2 | null` (the joint the next member starts from), and `fitView()`.
- **Editor** (`src/core/editor.ts`):
  - `buyPier(id)` attaches joints at the pier's top (AC-M13-08);
  - `clear({ keepRoad: boolean })` replaces `clear()` (AC-M13-10).
- **Play-on** (`src/ui/test-session.ts`): `PLAY_ON_SECONDS` becomes `playOnSeconds(outcome)`, which is 1 after a win and 2 after a loss (AC-M13-12).
- **Cards** (`src/learning/diagnosis/`): `Card` gains `physics: string`. `why` is the plain lead (AC-M13-19).
- **Analysis** (`src/ui/analysis-view.ts`): `colourMode: 'scaled' | 'capacity'` (AC-M13-16).
- **UI test IDs** (`data-testid`):
  - **top bar:** `level-title`, `fit-view`, and `delete` (its label changes while a pier is selected);
  - **left rail:** `left-rail`, `left-rail-toggle` and `hint-more`;
  - **Force Analysis:** `analysis-mode-scaled` and `analysis-mode-capacity`, both with `aria-pressed`;
  - **result panel:** `result-level` and `result-status` (both inside `result-title`), and `data-compact` on `result-panel`;
  - **level select:** `level-select-key`;
  - **explanation:** `card-physics-toggle` (with `aria-expanded`) and `card-physics`;
  - **Clear:** `clear-confirm-structure`, `clear-confirm-everything` and `clear-confirm-cancel` (`clear-confirm-ok` is gone).
- **Test hook:** new methods go in a planned `tests/support/hook-m13.ts`:
  - `getLayout(): { viewport: { width; height }; freeRect: Rect; regions: { id; rect: Rect; open: boolean }[]; sceneBox: Rect; autoFrame: boolean }`. `sceneBox` is the scene of interest, in screen pixels.
  - `getResultScene(): null | { kind: 'failure' | 'left-road' | 'end'; frame: number; highlight: ReplayHighlight | null }`.
  - `getDrawOrder(): string[]`: the layers drawn in the last frame, in order, for example `['terrain', 'piers', 'road-members', 'vehicles', 'web-members', 'joints', 'anchors', 'guide', 'feedback', 'labels']`.
  - `getAnalysis()` gains `colourMode`.
  - `getExplanation()` gains `physics`.
  - `getDrawnLabels()` gains force labels: `kind: 'force'`, each with a `box: Rect`.
  - `getEditor()` gains `chain: Vec2 | null`.
  - `Rect` is `{ x; y; width; height }` in CSS pixels, from the canvas's top-left corner.

## Layout: fixed places for panels
- **AC-M13-01** `[Browser]` (§2, decision 6; brief §0). **Every panel has a fixed place.**
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* Force Analysis's 72 px bar gives way to a strip along the bottom (AC-M23-64), except in the compare view.
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* the right rail has nothing in it; the strip of Help me fix it is in the bottom band (AC-M23-41).
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* the result panel is at most 680 px wide (AC-M20-34). From the start of a test until you're back in Build, the top bar is one row high (AC-M20-29).
  - *Revised 2026-12-23 (M20a; the user agreed), from the build of M20a ([M20a-toolbar.md](M20a-toolbar.md)):* in the top bar, the title comes after Levels and the HUD sits under Test (AC-M20-17). The top bar is at most 96 px with compact rows, and 104 px with touch at any width (AC-M20-19).
  - *Revised 2026-12-07 (the user's agreement, from M13b's CI run):* the result panel in the bottom band may be up to 720 px wide (was 560 px in the build), so its text and buttons fit the band with the test font; it stays between the rails.
  - **The top bar**, at the top, holds the level title on the left, the toolbar, and the HUD on the right. It's at most two rows high: at most 104 px on the iPad and at most 96 px at 1280 × 800.
  - **Force Analysis's bar** sits directly under the top bar, across the full width, while Force Analysis is open. It's at most 72 px high.
  - **The left rail** holds the level note and the hint panel, under the top bar (and the analysis bar if it's open), down to the bottom band or the bottom of the screen. It's 300 px wide on the laptop and 260 px on the iPad.
    - *Revised 2026-12-28 ([S13-plain-words.md](S13-plain-words.md); the user agreed; applies from the S13 build):* in Destroy it's Edit only, the left rail starts below the Back buttons (AC-S13-06).
    - It's shown when there's a level note or a revealed hint.
    - **Hide** (`left-rail-toggle`) collapses it to a 44 px tab and opens it again.
  - **The right rail** holds the explanation panel (M9), across the same height. It's 340 px wide on the laptop and 300 px on the iPad.
  - **The bottom band** holds the result panel, the replay bar and the free body diagram panel, between the rails. It's at most 200 px high on the laptop and 180 px on the iPad.
    - The result panel and the replay bar are never open at once (M7).
    - The free body diagram panel sits at the band's left. It scrolls if it's taller than the band.
  - **No two regions overlap**, and no panel lies outside its region. That's checked through `getLayout()` and the panels' bounding boxes, in every combination of open panels, on both viewports.
  - **The result panel doesn't dim the scene.** It has no backdrop, so the scene behind it stays as bright as in Build. A tap on the scene still counts as Back to build (AC-M6-13).
  - **The compare view (M9)** fills the free scene rectangle, and no panel shows through it.
  - **This revises the placement criteria it touches:** AC-M8-20's "half the canvas in portrait" (portrait is no longer a target, decision 10 of M9), AC-M9-13's "beside the result panel" (now the rails and the band), and AC-M12-13's toolbar layout.
  - *Revised 2026-12-24 (M23; the user agreed): slice 2 only: the left side panel also holds Help (AC-M23-14).*
- **AC-M13-02** `[Browser]` (decision 6). **The camera frames the free scene rectangle.**
  - **The free scene rectangle** (`getLayout().freeRect`) is the canvas minus every open region.
  - **Fitting:** when a level opens, when **Fit view** (`fit-view`) is pressed, and in the case below, the camera frames the scene of interest in the free rectangle. All four corners of `sceneBox` lie inside `freeRect`, it's centred within 1 px on its tighter axis, and it uses the largest zoom that fits within the camera's limits (M2).
  - **When an open panel changes the free rectangle** (decision 5):
    - if you haven't panned or zoomed since the last framing (`autoFrame` is true), the camera frames again;
    - otherwise it keeps the zoom and moves the view so that the world point that was at the old rectangle's centre is at the new one's centre.
    - **except** while Test mode, the result panel or the replay is open: then the camera stays put (the same centre and zoom) when the free rectangle changes, so the left rail closing in Test mode doesn't move the view sideways (AC-M13-13). *Revised 2026-12-07 (found in the M13d build; AC-M13-13 needs the scene to stay still; the user agreed).*
  - **Minimum free space:** in Build with the left rail open, the free rectangle is at least 560 × 480 px on the iPad and at least 760 × 520 px on the laptop. With the result panel and the explanation open, it's at least 400 × 300 px on the iPad and at least 600 × 400 px on the laptop.
  - **Long spans:** on The canyon and Last crossing, the high anchors are inside the free rectangle after fitting, and not under any panel (audit, §13).
  - Fit view has no keyboard shortcut, so AC-M12-19 needs nothing extra.
  - *Revised by AC-M14-38 (2026-12-08; added 2026-12-09):* the framed box is the scene of interest widened on the right to leave room for the goal flag's cloth past its pole (`max(30, flagClothPx(zoom).width + 6)` px, revised 2026-12-09); centring and the largest zoom apply to that box.
  - *Revised 2027-01-01 (one view for every vehicle, [M36](M36-one-view.md); the user agreed): where you pick the vehicle, the scene of interest uses the car's starting position, whatever you've picked.*
- **AC-M13-03** `[Browser]` (audit #7; revises AC-M12-06 and AC-M12-13). *Revised 2026-12-25 (Help; the user agreed): the toolbar's controls gain Help (AC-M23-33).* **The toolbar and the HUD don't move.**
  - *Revised 2026-12-31 (S20, [Help elsewhere](S20-help-elsewhere.md); the user agreed):* Create has Help but no Hint, so Help is left out when Create's toolbar is compared with a level's, as Force Analysis is.
  - *Revised 2026-12-25 (M23, the toolbar H+ Light; the user agreed), [M23-toolbar.md](M23-toolbar.md), from the build of that slice:* the list of states gains the materials' prices, ticks, "Current" and "Too long" (AC-M23-79).
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* in Test mode, on the result panel and in the replay the toolbar isn't shown. Its controls come back in the same places (AC-M20-28, 29). Nothing moves in Build, as before.
  - *Revised 2026-12-23 (M20a; the user agreed), from the build of M20a ([M20a-toolbar.md](M20a-toolbar.md)):* the widest case the HUD must fit is AC-M20-19's. The rule that nothing moves stays, for the controls.
  - *Revised 2026-12-07 (the user's agreement, from the M13b build):* AC-M13-03 is built and checked in slice M13c, not M13b, because its Delete-label case needs AC-M13-09's "Sell pier ($1,500)" label. The criterion and its test are unchanged; the test stays failing until M13c.
  - Every toolbar control has the same bounding box (within 0.5 px) in each of these states:
    - idle;
    - placing (Cancel shown);
    - over budget;
    - Force Analysis open;
    - a member, joint or pier selected;
    - Test mode;
    - the replay;
    - each of the ten levels and the sandbox.
  - **Cancel** (`cancel-placement`) has a slot of its own that keeps its space while hidden.
  - **Delete's label** changes while a pier is selected (AC-M13-09), but its box doesn't.
  - **The HUD** sits at the top bar's right end and is wide enough for "$99,999 / $99,999 · Members 999 · Over budget" on one line. It never overlaps a toolbar control.
  - **No row of the toolbar starts or ends with a separator.**
  - In Test mode and the replay, the build tools stay in place, disabled, as today (decision 8).
  - *Revised 2026-12-22 (M19a Editing, approved by the user; [M19-usability.md](M19-usability.md)):* Erase (`tool-erase`) and Lay road (`lay-road`) take Delete's slot; the "Delete's label" case is dropped and "Erase on" is added to the states (AC-M19-08).
  - *Revised 2026-12-29 ([S14-more-sites.md](S14-more-sites.md); the user agreed; applies from the S14 build):* free build has a fifth material, Stone. Compared with the campaign levels, only the top row and row 2 up to Erase stay in the same places; the material buttons and what follows them may differ. Everything still fits, at the same height.
- **AC-M13-04** `[Browser]` (decision 16). **The level's number and name are shown.**
  - *Revised 2026-12-23 (M20a; the user agreed), from the build of M20a ([M20a-toolbar.md](M20a-toolbar.md)):* in the top bar, "Level 4" sits above "Soft ground"; read as text it's still "Level 4 · Soft ground". A world level names its collection (AC-M20-20). The result panel's title doesn't change.
  - `level-title` in the top bar reads "Level {n} · {name}", where n is the level's position in its pack (1 to 10 for `main`) and the separator is a middle dot with spaces. For example: "Level 4 · Soft ground".
  - In the sandbox it reads "Sandbox", and on a custom level, just its name.
  - *Revised 2026-12-29 (S14: the first site is renamed Ravine; the user asked)*: on a free-build site it reads the site's name, "Ravine" for the first.
  - The result panel's title (`result-title`) holds two parts: `result-level`, the same text, and `result-status`. The status is "Passed!", "Not passed", or "Not passed — over budget by $X", the wording M6 had for the whole title.
- **AC-M13-05** `[Browser]` (audit #2). **The hint panel fits its rail and never hides its content.**
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* the hint panel is only as tall as its text, up to the rail's full height; then it scrolls as before (AC-M20-35).
  - The hint panel takes the left rail's full height below the level note. It isn't capped at 26 % of the height any more. It scrolls inside the rail.
  - **When a hint is revealed**, the panel scrolls so the new hint's item is fully in view. That includes hint 4's buttons: **Load into editor**, **Why this works** and **Compare with my design**.
  - **When there's more below** what's in view, `hint-more` ("More below ▾") shows at the bottom edge of the panel. Tapping it scrolls down one hint.
  - No hint text is cut off mid-line at the panel's edge: an item that doesn't fit is either scrolled into view or behind `hint-more`.
  - Opening **Why this works** scrolls it into view.

## Building
- **AC-M13-06** `[Browser]` (decision 5; audit #3). **A level starts on Road.**
  - Whenever a level or the sandbox is opened, which is a new M8 visit, the Build tool is selected and the material is **Road**, if the level allows it. That holds even when a saved design is restored.
  - The material isn't remembered between visits.
  - *Added by AC-M19-23 (2026-12-23):* Force Analysis starts closed too.
  - Level 1's description (the level note) adds: "Click a bank, then click where the next joint goes: each piece starts where the last one ended. Wheels only roll on Road." That's a level-data change in `src/levels/l01.json`.
  - *Revises M3's starting material* (Wood until now). M3's criteria don't name a starting material, but its tests assume Wood.
- **AC-M13-07** `[Browser]` (decision 5; audit §3). **Placing chains on from the last joint.**
  - **Click by click** (or tap by tap), after a member is placed from A to B, the next member starts at B. `getEditor().chain` is B, the preview follows the pointer from B, and the next click places B to C.
  - **The chain stops** with:
    - Esc;
    - **Cancel**;
    - a click on the chain's current start point again (AC-M12-06's "tap the start point again");
    - switching to the Select tool;
    - Undo or Redo;
    - starting a test;
    - leaving the level;
    - *added by AC-M19-18 (2026-12-23), only while First crossing's guide shows:* placing the piece that finishes the road, the triangles or the tops.
  - **Changing material** mid-chain keeps the chain, and the next member uses the new material.
  - **An invalid end point**, such as one that's too long or outside the build area, places nothing and keeps the chain at its start, as a placement does today (AC-M3-03, AC-M12-07).
  - **The mirror tool** (decision 19, unchanged): the mirrored member is placed too, and the chain continues from the original member's end.
  - **Dragging to place** (AC-M12-01) places one member and doesn't start a chain (decision 4).
  - Each member is still one undo step.
  - *Revises AC-M3-01, which says two clicks make one member.* That still holds, but further clicks now continue the chain instead of starting new members.
- **AC-M13-08** `[Logic]` (decision 9; reverses the last bullet of AC-M6-23). **Buying a pier attaches joints at its top.**
  - `Editor.buyPier(id)` buys the pier and, in the same undo step, attaches every one of your joints within 1e-6 m of the pier's top to it:
    - each member at such a joint is re-joined to the pier's anchor;
    - the joint is removed.
  - The cost changes only by the pier's price.
  - **Undo once** brings back the unbought slot, the separate joint and its members, deep-equal to before. **Redo** buys and attaches again.
  - **The message after buying:**
    - "Pier bought. Your joint at its top is now attached to it." for one joint;
    - "Pier bought. Your joints at its top are now attached to it." for more than one;
    - nothing when there's no joint at the top, as now.
  - The old message, "…isn't attached to the pier: rebuild those members onto the pier", is removed.
  - Selling is unchanged: members attached to the pier go with it (AC-M6-04, AC-M9-24).
  - *Revised 2026-12-16 (M16 pier placement): `m13/editor.test.ts` loads the frozen River crossing (one slot, $1,500).*
  - *Revised 2026-12-24 (M23; the user agreed): there's also a message when nothing is at the pier's top: "Pier bought. Join your road to its top." (AC-M23-07).*
- **AC-M13-09** `[Browser]` (audit §4 and §12). **How to sell a pier is taught.**
  - **The level note** for a level with a pier slot reads exactly: "To buy the pier ({price}), tap or click its dashed outline. To sell it, select it with the Select tool and press Delete, or tap it again with the Build tool. A joint you've already built at its top attaches to it when you buy it." This replaces the AC-M6-23 text.
  - **River crossing's hint 1** (level data) ends with "…tap its dashed outline to buy it, and select it and press Delete to sell it." in place of "…tap it again to sell it". This revises AC-M8-11's table. Heavy river's hints are checked for the same wording.
  - **While a pier is selected**, **Delete** reads "Sell pier ($1,500)", with the pier's price.
  - **The message after selling** names no ID on a level with one pier slot (revises AC-M9-24):
    - "The pier was sold. Undo brings it back.";
    - "The pier was sold, with 1 member attached to it. Undo brings them back.";
    - "The pier was sold, with 4 members attached to it. Undo brings them back."
  - *Revised 2026-12-16 (M16 pier placement): 'Sell pier ($1,500)' is checked on the frozen River crossing; on the new rivers Sell names that slot's price (AC-M16-12).*
  - *Revised 2026-12-22 (M19a Editing, approved by the user; [M19-usability.md](M19-usability.md)):* the level note reads "…To sell it, tap it with the Erase tool, or tap it again with the Build tool. …". (River crossing's hint 1 was replaced by M16 and doesn't mention selling.) The "Sell pier ($1,500)" label case is dropped (no Delete button). The sold messages stay (AC-M19-03).
  - *Revised 2026-12-24 (M23; the user agreed): the note says "To sell one, click it with Erase." on a level with a riverbed or several slots.*
- **AC-M13-10** `[Browser]` (decision 20; revises AC-M8-24). **Clear offers two choices.**
  - **Clear** (`clear-design`) opens `clear-confirm`, which reads exactly:
    - title: "Clear the bridge?";
    - body: "Undo brings it back.";
    - buttons:
      - **Clear the structure (keep the road)** (`clear-confirm-structure`), which is the default: it has keyboard focus, and Enter chooses it;
      - **Clear everything** (`clear-confirm-everything`);
      - **Cancel** (`clear-confirm-cancel`).
  - **Clear the structure** calls `Editor.clear({ keepRoad: true })`. As one undo step, it:
    - removes every member that isn't road;
    - removes the joints left with no member;
    - keeps every road member and its joints, and keeps the bought piers (decision 2).
    - *Revised 2026-12-16 (AC-M16-16, the user, from the M16a play-test): it sells the bought piers too, so only the road is left; a road member on a pier's top ends at a free joint there instead. The button is also enabled when the design has a bought pier.*

    The message says: "Structure cleared; the road is kept. Undo brings it back." This button is disabled when the design has no members other than road.
  - **Clear everything** calls `Editor.clear({ keepRoad: false })`, as AC-M8-24's Clear did: everything goes and the piers are sold. The message says: "Bridge cleared. Undo brings it back."
  - **Cancel**, Esc or a tap outside the dialog changes nothing.
  - **Clear itself is disabled** when the design is already empty, as before.
  - **Origin (AC-M8-07):** keeping the road leaves members, so a design loaded from the solution keeps `origin: 'solution'`. Clearing everything makes it your own.
  - Neither choice ends a visit (AC-M8-23).
- **AC-M13-11** `[Browser]` (audit #5; brief §3.7; decision 3). **The vehicle is drawn behind the web members.** *Extended by AC-M14-22 (2026-12-07; note added 2026-12-08 when M14c was built):* the scenery's layers come first in `getDrawOrder()`; the order of the structure layers is unchanged.
  - In Build (Force Analysis's vehicle), in Test mode, in the replay (including its ghost vehicles), and in the scene behind the result panel, `getDrawOrder()` lists `road-members`, then `vehicles`, then `web-members`. Web members are every member that isn't road.
  - So the stress colours of the members around a vehicle stay visible.
  - The vehicle's colour and shape are unchanged until M14.

## Testing and results
- **AC-M13-12** `[Logic]` + `[Browser]` (decision 21; revises AC-M5-22, AC-M6-13, AC-M7-01, AC-M7-08 and AC-M7-14). **A shorter wait for the result.**
  - After the run's result, the scene plays on for **1 simulated second after a win** (an over-budget pass included, since its outcome is a win) and **2 simulated seconds after a loss**. Then the run stops (`getSim().ended`) and the result panel appears.
  - Before, it was 3 seconds for both.
  - **The replay** covers frames 0 to `resultFrame + 60` after a win, so `frameCount === resultFrame + 61`. After a loss it covers frames 0 to `resultFrame + 120`, so `frameCount === resultFrame + 121`.
  - Breaks during the shorter play-on are still marked (AC-M7-08).
  - AC-M7-14's longest run becomes 3,720 frames: a 60 s timeout plus 2 s.
  - **The simulation and `SimResult` don't change:** frames 0 to `resultFrame` are bit-for-bit as before (AC-M7-02).
- **AC-M13-13** `[Browser]` (decision 7; audit #4; revises AC-M7-07's "the run's last frame"). **The scene shows the moment of failure behind the result panel.**
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* on Where, the scene also shows an outline (AC-M23-45).
  - When the result panel appears, the scene behind it shows this frame (`getResultScene()`):
    - **after a failure mark** (`kind: 'failure'`): the moment of failure, frame b − 1 of the first break (decision 1). It has M7's highlight: the halo on the failed member, its joints ringed, and the vehicles where they were;
    - **after a vehicle left the road with nothing broken** (`'left-road'`): the frame at `SimResult.leftRoad.time`;
    - **otherwise** (`'end'`): the run's last frame.
  - The scene shows that frame within 0.5 s of the panel appearing on the starter levels, and within 2 s on any level. Until then it shows the last frame.
  - Leaving the replay for the result panel shows that same frame again.
  - The camera doesn't move. The failed member or anchor lies inside the free scene rectangle, not under the bottom band. If it would be under the band, the camera shifts up by the least amount needed.
- **AC-M13-14** `[Browser]` (audit #10; revises AC-M6-13's button order and AC-M9-13's layout). **The result panel points you forward.**
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* after a loss Help me fix it is the main button. The one-row form beside Explain is gone (AC-M23-40, 41).
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* the button reads "Next level: {name}" (AC-M20-33).
  - **After a pass with a next level:** **Next level** (`result-next`) is the main button. It's first in the row, has the `primary` class and has keyboard focus, so Enter goes to the next level. **Back to build** comes second and isn't primary.
  - **Otherwise**, **Back to build** is the main button, as before.
  - **Explain** (`result-explain`) is an ordinary button in the same row, the size of the others, not a full-width box. The row's order after a loss is: Back to build, Explain, Replay, Level select.
  - **Compact form (decision 6):** while the explanation panel is open, the result panel is one row (`data-compact="true"`): its title, its stars and its buttons. The cost, thresholds, banner and help lines are hidden there, since the card gives the facts. It goes back to its full form when the explanation closes.
  - Esc and a tap on the scene still count as Back to build (AC-M6-13).
- **AC-M13-15** `[Browser]` (audit #10 and §2; revises AC-M8-08's star drawing and AC-M6-08). **Stars read at a glance.**
  - *Revised 2026-12-23 (M20c; the user agreed), from the build of M20c2:* locked levels show no stars at all (AC-M20-09). The key line, half-filled stars and "Not played yet" stay.
  - **A semi-solid star** is drawn half-filled: the left half solid, the right half an outline. It has no separate ring or marker outside the star's own box, so nothing runs into the next star. Its accessible name stays "star earned with help".
  - **On level select**, a key line (`level-select-key`) reads "◐ Earned with help: pass on your own to fill it in." It's shown only when at least one tile has a semi-solid star.
  - **A tile you've never passed** shows "Not played yet" in place of three empty stars (decision 7). `data-stars` is still "0".
  - **The result panel after a loss** shows no star row (decision 7).

## Force Analysis, See it and the compare view
- **AC-M13-16** `[Browser]` (decision 8; revises AC-M4-21). **A fixed "% of capacity" colour mode.**
  - *Revised 2026-12-31 (M33; the user agreed), [M33-all-the-forces.md](M33-all-the-forces.md):* the toggles read Compare pieces and % of limit, the scale says "of the limit", and the count says "over the limit" (AC-M33-01, 03, 04).
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* both modes are in All the forces, with stripes over 90% (AC-M23-72).
  - Force Analysis's bar gains two toggles: **Scaled** (`analysis-mode-scaled`), the default, and **% of capacity** (`analysis-mode-capacity`).
  - **Scaled** works as AC-M4-21: colours are scaled to the most-loaded member, and the label reads "Darkest = N% of capacity".
  - **In % of capacity**, the darkest shade always means 100%: each member's shade is `analysisColour(state, u, 1)`. The scale label reads "Darkest = 100% of capacity (fixed scale)". So a bridge at 36% looks pale.
  - Overloaded members are drawn as before in both modes.
  - The mode applies to the compare view's panes too. It's kept across levels for the session, but not saved (`getAnalysis().colourMode`).
  - *Revised 2026-12-08 (M13e build; the user agreed):* the overload note ("N overloaded (drawn thick)") is its own span, `analysis-overloaded`, beside `analysis-scale`, so the scale label reads exactly as above in both modes. "For the session" means until the page reloads: the mode lives in memory only. The third test unlocks Soft ground before it sets the mode, because the unlock helper reloads the page.
  - *Revised 2026-12-22 (M19b First steps, approved by the user; [M19-usability.md](M19-usability.md)):* "% of capacity" is the default, and one line explains the mode that's on (AC-M19-14).
- **AC-M13-17** `[Browser]` (audit #9 and §5; revises AC-M9-14). **See it zooms in, and its labels don't pile up.**
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* Open Force Analysis opens the view you used last. With All the forces it does what's below; otherwise it shows the test's own moment with the piece picked (AC-M23-65, 67).
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* this is Open Force Analysis now (AC-M23-45).
  - **The zoom:** after See it, the camera frames the focus (the member, anchor, joints, gap line or point) together with the free body diagram's joint. They sit inside the free scene rectangle, with their box (at least 4 m wide) filling at most half its width, within the zoom limits. `autoFrame` is then false, so opening panels doesn't undo the zoom.
  - **The labels:** in a free body diagram, no two force labels (the kN values) overlap, and no force label overlaps an ID label (AC-M4-23). That's checked through `getDrawnLabels()`'s boxes, on the starter levels' See it targets. Labels move outwards along their arrows to make room.
  - *Noted 2026-12-08 (M13e build; the user agreed):* the built zoom box fills about 40% of the free width. `frameRequest` replaces `game.centreCamera`.
  - **The tool:** when See it switches you to the Select tool, the message area says "The Select tool is on: tap a joint to see its forces."
- **AC-M13-18** `[Browser]` (audit #9 and §11; revises AC-M9-17). **The compare view is readable.**
  - *Revised 2026-12-31 (M33; the user agreed), [M33-all-the-forces.md](M33-all-the-forces.md):* the line reads "Whole crossing: each bridge at its own hardest moment" (AC-M33-03).
  - **Framing:** each pane frames its own design's scene of interest, as AC-M13-02 does. The two panes still pan and zoom together after that (M9 decision 11).
    - *Revised 2026-12-08 (M13e build; the user agreed):* both panes share one camera, framed on the level's scene of interest widened to take in both designs' joints. Since the panes pan and zoom together, this is how "each pane frames its own design" is met.
  - **Rows that name a member** (`compare-row` with `data-member`) highlight it in both panes, with the #ffd54f highlight of AC-M9-17, while the pointer is over the row or after a tap on it.
    - *Noted 2026-12-08 (M13e build; the user agreed):* in the other pane the highlight goes to the member in the same place (the same two joint positions), not the member with the same ID.
  - **The figures** are never cut off: each pane's figures scroll if they don't fit.
  - **The vehicle slider** is shown only on **Vehicle at position**. On **Worst case** the bar reads "Worst case: each bridge at its own worst position" instead.
  - **The materials line** (`compare-material-diff`) gains a pier clause before the cost sentence, when the two designs differ in piers:
    - "The solution buys the pier; you haven't."
    - "You've bought the pier; the solution doesn't."
    - For example: "Your members that match the solution's use the same materials. The solution buys the pier; you haven't. Your design costs $1,400 less."
  - *Revised 2026-12-16 (M16 pier placement): levels with several pier slots use AC-M16-13's wording (the number of piers and their depths); `m13/analysis.spec.ts` loads the frozen copy and keeps today's sentences.*

## Explanations
- **AC-M13-19** `[Logic]` + `[Browser]` (decision 17; revises AC-M9-10). **Cards lead with plain words.**
  - *Revised 2026-12-30 (M32; the user agreed), [M32-result-lines.md](M32-result-lines.md), from its build:* Why's text may be followed by the estimate's count of pieces over their limit (AC-M32-03).
  - *Revised 2026-12-30 (M30; the user agreed), [M30-help.md](M30-help.md):* the buckling card's key phrase in The physics is "The longer a strut is", not "∝ 1/L²"; its physics text changes in that one sentence (AC-M30-08).
  - *Revised 2026-12-26 (M23, "stretched", not "pulled"; the user agreed), [M23-toolbar.md](M23-toolbar.md), from the build of the toolbar slice:* the `generic`, `deck-overload` and `bottom-chord-tension` texts say stretched for a piece in tension (AC-M23-93).
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* the plain leads and the physics stay, on the step Why. The titles are new (AC-M23-46), and the fixes go, the cable one included (AC-M23-42, 43).
  - **The new parts:** each card's **Why** (`card-why`) is a plain lead of at most 3 sentences, each at most 25 words. **The physics** (`card-physics-toggle`, collapsed by default for every new card) opens `card-physics`, which holds the card's previous Why text unchanged.
  - **The plain lead uses none of these words** (ignoring case): chord, ∝, moment, ÷, compression, tension, utilisation, capacity, kN, strut. AC-M9-10's key phrases ("The longer a strut is", "÷ depth", "only pull" and so on) now appear in **The physics**, and its tests move there.
  - "What happened", the fixes and See it are unchanged (AC-M9-11), apart from the level-aware fix below.
  - **The plain leads**, word for word (`{…}` is filled in from the card):
  - *Revised 2026-12-22 (M19b First steps, approved by the user; [M19-usability.md](M19-usability.md)):* `mechanism` gains the variants `bare-road` and `loose-tops`, each with its own plain lead (AC-M19-12).

  | Rule (variant) | Plain lead (`why`) |
  |---|---|
  | `buckling` | "A long piece that's being squeezed bends sideways and gives way, like a ruler pressed from both ends. The longer the piece, the less it can take: twice as long holds only a quarter as much." |
  | `bottom-chord-tension` | "The bottom of your bridge was stretched until it snapped. A bridge sags most in the middle, so that's where its bottom edge is pulled hardest. A taller bridge is pulled much less, because its top and bottom are further apart." |
  | `deck-overload` | "The road was helping to hold the bridge up, and it was pulled or pushed harder than it can take. The longer the stretch between supports, and the flatter the bridge beside it, the harder the road has to work." |
  | `mechanism` | "Part of your bridge can fold, like a square picture frame that can be pushed into a diamond. Triangles can't fold, so a bridge needs triangles everywhere it has to keep its shape." |
  | `anchor-pullout` | "The ground let go of the anchor. Soft ground can only grip so hard, and each anchor carries its share of the bridge and the vehicle. More anchors share the load, and a lighter bridge leaves more grip for the vehicle." (*Revised 2026-12-16, M15: was "…and the heavier your bridge, the more of that grip it uses up. A lighter bridge leaves more grip for the vehicle."; Soft ground now teaches spreading the load, AC-M15-06*) |
  | `cable-slack-collapse` | "A cable is like a rope: it can pull, but it can't push. This one was in a place where something had to push, so it went floppy and the bridge lost that support." |
  | `generic` (a member pulled apart) | "This piece was pulled harder than its material can take, and it snapped. Steel takes more than wood, and how hard each piece is pulled depends on the shape of your bridge." |
  | `generic` (a member crushed) | "This piece was squeezed harder than its material can take, and it was crushed. Steel takes more than wood, and how hard each piece is squeezed depends on the shape of your bridge." |
  | `generic` (timeout) | "Nothing broke, but the vehicles didn't all get across before time ran out." |
  | `generic` (other) | "The test ended without every vehicle getting across." |
  | `vehicle-left-road` (`gap`) | "There's a hole in the road. Wheels need road under them all the way across, and where it's missing the vehicle drops through." |
  | `vehicle-left-road` (`road-end`) | "The road doesn't reach the bank. Wheels need road all the way across, so the vehicle ran off the end." |
  | `vehicle-left-road` (`tilt`) | "The road sloped too steeply for the vehicle to stay on. A road sags and tips when it isn't held up well enough." |
  | `vehicle-left-road` (`not-road`, AC-M13-20) | "Wheels only roll on Road. To the vehicle, a deck made of {material} is a hole." |
  | `vehicle-stalled` (`slope`) | "That part of the road is too steep to drive up. Vehicles can climb a slope of 1 in 4 at most." |
  | `vehicle-stalled` (`step`) | "There's a step where the road meets the bridge, and the vehicle can't climb over it." |
  | `vehicle-stalled` (`stuck`) | "The vehicle stopped and couldn't get going again. Look along the road for a steep part or a step." |

  - **Level-aware fix (the level 6 confusion):** on Cable stays, a sagging deck got the `bottom-chord-tension` card, whose Why ("…a shallow truss needs a much bigger chord force than a deep one") didn't help. Now:
    - the plain lead above is shown first;
    - on a level that allows cable and has an anchor at least 2.5 m above the road (*revised 2026-11-30 from 4 m, so Cable stays' 3 m high anchors qualify*), `bottom-chord-tension` and `deck-overload` gain a first fix: "Hold the middle up with cables from the high anchors."
    - *Probed 2026-12-01:* `npm run probe -- cable-stays` → the reference passes (72% of budget, worst member 89%). Cable stays' anchors H1 and H2 are 3 m above the road (y = 3, road y = 0), so the 2.5 m threshold admits them (the real level, tested in `cards.test.ts`). Every other level that allows cable has high anchors too: Marsh 5 m, The canyon and Last crossing 8 m. So the cable fix can also appear on those levels, for example on level 9's `bottom-chord-tension` card (AC-M11-13). Heavy river allows cable but has no high anchor, so it never gets the fix.
    - *Probed 2026-12-01, not reproduced:* about a dozen hand-made no-cable designs on Cable stays (a deck with a truss below or above it, wood or steel, 0.5 to 3 m deep, and the reference with its four cables removed) gave `buckling` or `mechanism`, never `bottom-chord-tension` or `deck-overload`. So the level 6 confusion couldn't be rebuilt from the audit's description. The fix text appears whenever one of those two cards does, so the criterion stands; whether it helps on level 6 is for the play-test to confirm (and the user's own level 6 design would settle it).
  - Tests check every row's text exactly, the forbidden-word rule, the sentence limits, the toggle, and that `physics` equals the M9 text.
- **AC-M13-20** `[Logic]` (audit #3; revises AC-M9-07). **A deck that isn't Road gets its own card.**
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* its title is "Wheels only roll on road", and its fixes go (AC-M23-42, 46).
  - `vehicle-left-road` gains the variant `not-road`, tried before `gap`. It matches when a gap or a short road end is covered by members of other materials lying along the road. "Along the road" means both of a member's ends are within 0.1 m of the straight line from `road.start` to `road.end`, and together those members cover at least half the gap's length.
  - **"What happened"**: "The road isn't continuous: from x = {a} m to x = {b} m your deck is {material}, and wheels only roll on Road, so the {vehicle} {fell into the gap | was left hanging off the edge}."
  - **The fixes:** "Build the deck from Road, then hold it up with {material}." and "Select each deck piece and switch it to Road."
  - **See it:** Build, with those members focused.
  - Checked on a fixture: First crossing with four wood members from A1 to A2 along the road.
  - *Probed 2026-12-01:* `npm run probe -- first-crossing --design <four wood members A1–J1–J2–J3–A2 at x = 0, 2, 4, 6, 8>` → cost $400 of $2,750; the car falls at x = 0 m after 0.35 s with nothing broken; today's diagnosis is `vehicle-left-road/gap` ("There is a gap in the road"). So the new `not-road` variant is a real change, and it must be tried before `gap`. With one of the four members changed to Road (M2), today's card is `vehicle-left-road/road-end` ("The road stops short of the bank"): that case isn't covered by the criterion (the members must cover at least half the gap), and the road-end variant remains for it.
- **AC-M13-21** `[Browser]` (decision 18; narrows AC-M12-14). **Text in panels can be selected and copied.**
  - These elements have `user-select: text`: the explanation panel's text (`card-context`, `card-title`, `card-what`, `card-why`, `card-physics`, `card-fix-option`), each hint's text, `why-text` and `why-fact`, the level note, and the result panel's text (`result-level`, `result-status`, `result-cost`, `result-thresholds`, `failure-banner`, and the assisted and hints lines).
  - Selecting any of them, by dragging or by the system's long press, gives a selection whose text (`getSelection().toString()`) is that element's text.
  - **The canvas, buttons, the toolbar, the HUD and the tiles stay `user-select: none`.** Presses, drags and two-finger gestures on the canvas still select nothing and show no callout (AC-M12-14).
  - *Revised 2026-12-01 (user's agreement, from the M13a build):* the result panel's `result-level` and `result-status` come with AC-M13-04, in slice M13b. So the AC-M13-21 test that includes them passes only once M13b is built; the rest of AC-M13-21 is checked in M13a. The test is unchanged.

## Other fixes
- **AC-M13-22** `[Browser]` (audit §9; revises AC-M8-06). **Load into editor turns the guide off.**
  - After **Load into editor**, the full guide is turned off (`getHints().guide` is `'off'`), so the design isn't drawn twice.
  - **Show guide** brings it back. Undo doesn't turn it back on.
  - The visit stays assisted (AC-M8-23).
- **AC-M13-23** `[Logic]` (§14.2; decision 19). **Nothing else changes.**
  - **Determinism and saved data:**
    - a run's `SimResult` and its frames up to `resultFrame` are bit-for-bit the same as before M13;
    - nothing new is saved in `localStorage`. The colour mode, the rail's collapsed state and the chain are kept for the session only;
    - saved designs and progress load as before.
  - **The mirror tool is unchanged:** it's off at the start, isn't remembered per level, and works as AC-M3-20 and 21 say (decision 19).
  - *Revised 2026-12-17 (same physics on every device, PR #51; the user agreed):* `tests/fixtures/m13/m11-results.json`'s two runs were re-recorded from the same-physics build (`src/core/trig.ts`). Only peak utilisations and the deflection moved, in the last digits (for example M14 0.35638901337797435 → 0.3563890133776143); outcome, reason, duration, failure and breaks are unchanged. The test stays exact. Old and new values: `docs/ideas/same-physics-test-changes.md`. Probe: `npm run probe -- first-crossing` → "Cost $1,821 of budget $2,750 (66%)", "win (reached_goal) after 4.17 s".
- **AC-M13-24** `[Browser]` (M12; iPad landscape). **Touch and size.**
  - In iPad landscape, every new or moved control meets the 44 × 44 px rule and isn't cut off: `fit-view`, `left-rail-toggle`, `hint-more`, the two colour-mode toggles, `card-physics-toggle`, the three Clear buttons, and the result panel's buttons in both forms.
  - Chained placement works by touch (tap by tap), and a two-finger gesture during a chain stops it, with nothing placed (AC-M12-12).
    - *Noted 2026-12-08 (M13e build; the user agreed):* a two-finger gesture also takes back a member the first finger's tap had already placed, so nothing is left behind.
  - *Revised 2026-12-08 (planning's probe found the toolbar wrapping to three rows under touch, with Force Analysis, Hint, Speed and Test under the canvas; the user agreed it's fixed in slice e):* with touch on at 1024 × 768, the top bar stays at most 104 px and every visible toolbar control is inside it and the topmost element at its centre. The build fits the toolbar in two rows (y = 6–50 and 54–98) by narrowing the HUD to a 140 px wrapping block under `any-pointer: coarse`; checked in `m13/touch.spec.ts`.
  - On the laptop at 1280 × 800, the same no-overlap and minimum-space rules (AC-M13-01 and 02) hold.
  - iPad portrait isn't a target: it may need panning, but nothing may crash or stop working.

- **AC-M13-25** `[Browser]` + `[Logic]` (§4; audit: the user's play-test of First crossing, 2026-12-08; revises AC-M4-16; design mock-up `docs/design/fa-unstable-mockup.jpg`, version 2). **An unstable design's warning is always in view, and says why nothing is shown.** *Added 2026-12-08 (the user's play-test of First crossing, raised by the M13d build chat; the user agreed).*
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* the words, and their place in the strip (AC-M23-70). The rings stay.
  - **The warning comes first.** With Force Analysis open on an unstable design (`getAnalysis().stable` is `false`), the bar (`analysis-bar`) shows only the load-case choice (`load-case`) and the warning (`analysis-message`), on its first row, in the existing warning box (pink background, dark red bold text). The vehicle slider (`vehicle-position`, `vehicle-position-label`), the legend (`analysis-legend`, a new test ID), the scale label (`analysis-scale`), the explainer (`analysis-explainer`) and the colour-mode toggles (`analysis-mode-scaled`, `analysis-mode-capacity`, AC-M13-16) are hidden, since none of them means anything without a solution.
  - **Always in view:** at 1024 × 768, 1280 × 800 and in iPad landscape, the whole of `analysis-message` lies inside the bar's visible box (its scroll position at 0), within 1 px, with the bar still within its 72 px cap (AC-M13-01). The bar doesn't need scrolling to show it.
  - **The wording** (replaces AC-M4-16's): "This bridge isn't stable, so no vehicle or forces are shown. The ringed joints can move freely: join each one to another joint with a new member; triangles are strongest." `getAnalysis().message` reports the same text.
  - **When it becomes stable** (you add the missing member while Force Analysis is open, AC-M4-17), the warning goes and the slider, legend, scale, explainer and toggles come back, with the slider where it was.
  - **Switching load case** keeps the warning first: every load case of an unstable design shows the same bar.
  - **No vehicle:** an unstable design draws no vehicle in any load case, as today (AC-M4-16). M14b's AC-M14-10 already says so.
  - **The rings stand out:** each free joint (`getAnalysis().freeJoints`) gets a red ring at least 4 px wide, with a radius at least 14 px, over a white halo at least 4 px wider than the ring (2 px each side), so it shows against the dark road and the ground. Checked by an integration test (recording canvas); in M14a the ring's colour stays `#d32f2f` (*revised 2026-12-08: was "becomes the danger red `#e53935`"; the approved M14a test uses `#d32f2f`, and the user agreed*) and AC-M14-05's "radius + 3" minimum still holds.
  - **The compare view** (M9) keeps its short "Unstable — add bracing" pane text (AC-M9-17); only the bar's warning changes.
  - *Revises AC-M4-16 (dated note added there):* "*Revised by AC-M13-25 (2026-12-08):* the message is 'This bridge isn't stable, so no vehicle or forces are shown. The ringed joints can move freely: join each one to another joint with a new member; triangles are strongest.', shown first in the bar."
  - *Slice:* M13e (Analysis and touch), built with AC-M13-16, since both change the bar.

## Earlier criteria this revises, and tests likely to need updating
Each old criterion gets a dated note, "Revised by AC-M13-NN (2026-11-30)". The test-writer updates the tests below once this file is approved. The list is from searching `tests/` on `origin/claude/bridge-m11-build`.

| Change | Old criteria | Tests likely to need updating |
|---|---|---|
| Play-on of 1 s or 2 s (AC-M13-12) | AC-M5-22, AC-M6-13, AC-M7-01, 08 and 14 | `tests/unit/ui/test-session.test.ts`, `tests/unit/replay/player.test.ts`, `tests/integration/replay.test.ts`, `tests/acceptance/m05/run-end.spec.ts`, `m06/result.spec.ts`, `m07/rerun.test.ts`, `m07/controls.spec.ts`, `m07/opening.spec.ts`, `m07/frames.spec.ts`, `m07/performance.test.ts`, `m08/help-run.test.ts`, `tests/support/replay.ts`, `tests/support/hook-m07.ts`, `tests/e2e/wf08-getting-help.spec.ts` |
| Plain cards and The physics (AC-M13-19) | AC-M9-10 | `tests/acceptance/m09/cards.test.ts`, `m09/rules.test.ts`, `m09/explain.spec.ts`, `tests/unit/learning/diagnosis-rules.test.ts`, `tests/support/diagnosis.ts`, `tests/support/explain.ts` |
| Clear's two choices (AC-M13-10) | AC-M8-24 | `tests/acceptance/m08/clear.spec.ts`, `m08/clear.test.ts`, `tests/e2e/wf08-getting-help.spec.ts` |
| Selectable panel text (AC-M13-21) | AC-M12-14 | `tests/acceptance/m12/layout.spec.ts` |
| Starting on Road (AC-M13-06) | M3's starting material (none named; tests assume Wood) | `tests/acceptance/m03/materials-hud.spec.ts` (line 20), `m03/placing.spec.ts` (line 32), and any test that places by clicking without choosing a material |
| Chained placement (AC-M13-07) | AC-M3-01 and the placing criteria | `tests/support/game.ts`: `placeMember` should press Esc after its second click, which covers most tests. Also tests that click several times directly: `m03/*.spec.ts`, `m04/*.spec.ts`, `m05/fbd-loads.spec.ts`, `m06/flow.spec.ts`, `m06/pier-note.spec.ts`, `m08/clear.spec.ts`, `m08/guide.spec.ts`, `m08/load.spec.ts`, `m09/explain.spec.ts`, `m09/pier-select.spec.ts`, `m09/see-it.spec.ts`, `m12/camera.spec.ts`, `m12/layout.spec.ts`, `m12/placing.spec.ts`, `tests/e2e/wf01`, `wf02`, `wf03`, `wf08`, `wf09`, `tests/integration/builder-input.test.ts` |
| Pier attaches, the note and the sold message (AC-M13-08, 09) | AC-M6-04, AC-M6-23, AC-M8-11, AC-M9-24 | `tests/acceptance/m06/pier-note.spec.ts`, `tests/unit/ui/level-note.test.ts`, `m09/pier-select.spec.ts`, `tests/integration/pier-select.test.ts`, `tests/e2e/wf09-pier.spec.ts` |
| The result title and buttons (AC-M13-04, 14) | AC-M6-13 | `tests/acceptance/m06/flow.spec.ts`, `m06/result.spec.ts`, `m07/opening.spec.ts`, `m08/around-test.spec.ts`, `m08/assisted.spec.ts`, `m08/hints.spec.ts`, `tests/e2e/wf04-first-time.spec.ts` |
| Stars on tiles and the panel (AC-M13-15) | AC-M6-08, AC-M8-08 | `tests/acceptance/m06/flow.spec.ts`, `m08/assisted.spec.ts` |
| The layout (AC-M13-01 to 03, 05) | AC-M8-20, AC-M9-13, AC-M9-21, AC-M12-06, AC-M12-13 | `tests/acceptance/m08/touch.spec.ts`, `m09/touch.spec.ts`, `m09/explain.spec.ts` (panel positions), `m12/layout.spec.ts`, `m06/flow.spec.ts` (AC-M6-22) |
| The scene behind the result panel (AC-M13-13) | AC-M7-07 | `tests/acceptance/m07/opening.spec.ts` |
| The unstable warning first, its wording and the rings (AC-M13-25, added 2026-12-08) | AC-M4-16 | `tests/acceptance/m04/analysis-view.spec.ts`, `tests/acceptance/m09/see-it.spec.ts` (and its `tests/m13-updates/` copy), `tests/e2e/wf02-analyse.spec.ts`, `tests/integration/analysis-view.test.ts`, `tests/support/hook.ts` (comment only) |
| Drawing order (AC-M13-11) | none | `tests/integration/design-renderer.test.ts` |
| See it, the compare view and Load into editor (AC-M13-17, 18, 22) | AC-M9-14, AC-M9-17, AC-M8-06 | `tests/acceptance/m09/see-it.spec.ts`, `m09/compare-materials.spec.ts`, `m09/why.spec.ts`, `tests/unit/learning/material-diff.test.ts`, `m08/load.spec.ts` |
| A deck that isn't Road (AC-M13-20) | AC-M9-07 | `tests/acceptance/m09/rules.test.ts` (new variant only) |

## Implementation tests expected
- **Unit:**
  - `layoutRects` for every combination of open regions, on both viewports;
  - `frameScene`;
  - the chain's state machine;
  - `buyPier`'s attachment, and undo and redo;
  - `clear({ keepRoad })`;
  - `playOnSeconds`;
  - the plain-lead texts and the forbidden-word check;
  - the `not-road` variant;
  - the colour mode;
  - placing labels so they don't overlap.
- **Integration:**
  - opening panels → the layout → the camera;
  - the result panel → the replay player → the failure-moment frame;
  - the drawing order, with the recording canvas;
  - See it → zoom → labels.
- **E2E:**
  - **WF-01 (editing):** with chaining, lay a four-piece road in five clicks.
  - **WF-07 (learn from failure):** the failure moment behind the panel, then Explain with its plain lead, then The physics.
  - **WF-04 (first-time player):** level 1 starts on Road, the deck is chained, and after the pass Next level is the main button.
  - **WF-12 (tablet):** chained taps.

## Manual sign-off
Use the laptop and then the iPad (landscape), and look out for the following.

**Building**
- [ ] On level 1, the first road just works: Road is already chosen, and each click carries on from the last joint. Stopping a chain (Esc, Cancel, tapping the start again) feels natural.
- [ ] Buying the pier over a joint you've already built just connects it, and the message says so.
- [ ] Clear's two choices are clear, "keep the road" is the one you'd usually want, and Undo brings either back.

**Layout**
- [ ] Panels never cover each other or the bridge you're working on, on the laptop or the iPad. The camera frames the bridge in the space that's left, and Fit view puts it back.
- [ ] The toolbar never jumps under your pointer, including when Cancel appears or you go over budget.
- [ ] The hint panel shows each new hint in full, and hint 4's buttons are always reachable.
- [ ] "Level 4 · Soft ground" in the top bar and the result panel helps you keep your place.

**Results and explanations**
- [ ] After a failure, the scene behind the result panel shows the moment it broke, with the member highlighted, and the panel doesn't hide it.
- [ ] The result appears quickly enough: about 1 s after a win and 2 s after a failure.
- [ ] After a pass, Next level is the obvious button.
- [ ] Each card's plain lead makes sense on its own, without the physics. The physics is there when you want it. Check level 6's sagging-deck card especially.
- [ ] You can select and copy a card's text, a hint and the result text, and touch gestures on the bridge still never select text.

**Force Analysis and the compare view**
- [ ] "% of capacity" makes a safe bridge look calm, and Scaled still shows where the load is.
- [ ] See it zooms in on the right place, and its labels are readable.
- [ ] The compare view frames both bridges, tapping a row shows that member in both panes, and the materials line mentions a missing pier.
- [ ] Semi-solid stars are easy to tell apart at tile size, and the key explains them.

## Decisions (2026-11-30, all approved as recommended)
1. **What does the scene behind the result panel show after a failure?** **The moment of failure, frame b − 1** (recommended): the member is still whole, at its highest stress, with the halo, which is exactly where the replay opens. Or the break frame b, which shows the member already snapped.
2. **Does "Clear the structure (keep the road)" keep bought piers?** **Yes** (recommended: the road often sits on the pier, and selling it would drop the road's support). Or sell them too, so that only road members are left.
3. **The vehicle drawn behind the web: M13 or M14?** **M13** (recommended). It's only a change of drawing order, and the audit ranks it Major for reading the stress colours. M14 then redraws the vehicle in its new look in the same layer. Or leave it all to M14.
4. **Does dragging to place start a chain?** **No: a drag places one member** (recommended: it keeps AC-M12-01 and 07 as they are, and click-by-click is where chaining saves the most). Or a drag's end also continues the chain.
5. **When does the camera re-frame?** **When a panel opening or closing changes the free space, but only if you haven't moved the camera since the last framing, plus a Fit view button** (recommended). Or always re-frame, which fights your own panning. Or never, which leaves the bridge under panels.
6. **The result panel while the explanation is open:** **one compact row** (recommended, as the audit suggests, so the scene stays visible on the iPad). Or its full form.
7. **Empty stars:** **"Not played yet" on an unplayed tile, and no star row after a loss** (recommended: the audit found three empty stars read as "failed"). Or keep them.
8. **Build tools in Test mode and the replay:** **keep them in place, disabled** (recommended for M13, because it keeps the toolbar from moving, which M14 relies on). Collapsing them is in "Later".
9. **Sizes:** **left rail 300 / 260 px, right rail 340 / 300 px, bottom band at most 200 / 180 px, top bar at most two rows (laptop / iPad)** (recommended; these keep the free space in AC-M13-02). Or other sizes.

## Later (not in M13)
- **Left to M14** (brief): colours, the materials' shapes, vehicles' art, scenery and floors, the soil-anchor symbol and tag, the build area's line, effects including the win celebration, icons in place of emoji, and opaque panel styling.
- **From the audit, minor:**
  - collapsing the build tools in Test mode;
  - the camera following the vehicle on long spans;
  - parking the vehicle at the start in Build;
  - a key for the replay's scrubber marks and plainer names than "⏮ Mark";
  - describing members in words ("the top chord, 3rd panel from the left");
  - the road-level grid line that looks like a road;
  - a larger selection ring for joints;
  - the grid not reaching 1.5 m heights.
- **The mirror tool rework** (backlog; unchanged by decision 19).
