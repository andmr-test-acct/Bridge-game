# M14: Visual Polish, Acceptance Criteria

**Status:** **Done: signed off by the user 2026-12-17, marked `done` 2026-12-22.** **M14a: Approved 2026-12-01 (decisions recorded)**; **M14c: Approved 2026-12-07 (decisions recorded)**; **M14b: Approved 2026-12-07 (decisions B1 to B9 and Q1 to Q4 recorded; layout-dependent numbers provisional until M13b is merged)**; **M14e: pass 1 decisions approved 2026-12-08 (E1 to E13 as recommended, with the design check's guards); pass 2 criteria AC-M14-29 to 40 approved 2026-12-08 (Q1 to Q3 as recommended); AC-M14-43 (firmer text) added 2026-12-09 (the user's choice)**; **M14d: Approved 2026-12-09 (AC-M14-25 to 28, 41 and 42; Q1 to Q5 as recommended; AC-M14-41 comes forward into M14b's build)**. Tests for M14a are written near the end of M13, after re-probing the default zoom against M13's built layout.

**M14a decisions (approved 2026-12-01, all as recommended):** (A1) members' touch pick radius stays AC-M12-03's 20 px (no member is drawn wider than 14.5 px from its centre line), replacing the design check's "about 22 px"; (A2) joints capped at 8–12 px radius, anchors at 9–24 px; (A3) the 8 px joint minimum stays, checked on Last crossing on the iPad in play-test; (A4) a broken member is two short outlined, splintered stubs (22% each), not halves; (A5) tested mostly as [Logic] through a DOM-free `drawnStructure(game, camera)`, with three browser tests; (A6) the toolbar's material swatches get a 1 px ink border in M14a.

**Decisions answered 2026-12-01:** the user agreed decisions 1 to 11 as recommended, with the guards from the design check (`docs/design/m14-pass1-check.md`). **Build order changed:** M14a → M14c → M14b → M14e → M14d (speed and size last), and all of M14 after M13 is finished.
**Goal:** the game looks good, not just works: new materials, vehicles, scenery and effects, with the physics colours still easy to read (REQUIREMENTS §11, §16). M14 changes *how things look*, never where things sit or what the physics does.
**Inputs:** `docs/design/brief.md` (2026-11-30), `docs/design/decisions.md` (decisions 1–4, 10–15), and the "Left to M14" list in `docs/acceptance/M13-usability.md`.
**Built on:** M13 as approved (all slices built and merged before M14 starts). M14a is written against M13's layout and hooks: the camera framing of AC-M13-02, the drawing order and `getDrawOrder()` of AC-M13-11, the result scene of AC-M13-13 and the colour mode of AC-M13-16.

**M14a build decisions (recorded 2026-12-08, the user agreed):** (1) `tools/run-acceptance.ts` with `--ids` or a `built` list lists and runs only the files holding a quoted test title that starts with a chosen ID (`mentionsCriteria` in `tools/lib/gate.ts`, unit-tested), because later slices' planned test files import modules that don't exist yet; (2) CI's acceptance job runs `--only M10,M11,M12,M13,M14`; (3) `src/ui/snap-radii.ts` is split out of the builder to avoid an import cycle (`snapRadii` still exported from `builder.ts`); (4) with a mouse, a member is picked within half its drawn width (at least 8 px); touch stays at AC-M12-03's 20 px (A1); (5) the compare pane draws members, joints, anchors and piers with M14a's look at its own zoom; (6) `MATERIALS[*].colour` equals the new fills; (7) the M8 guide test's replacement copy is `tests/m14-updates/acceptance/m08/guide.spec.ts`; (8) *added 2026-12-08 (PR #26's trace check failed on M14e's untested criteria; the user agreed):* `tools/trace.ts` fails an `in-progress` milestone with a `built` list only for a built criterion with no test, and prints its unbuilt untested criteria as a warning; a `done` milestone, or one with no `built` list, keeps the strict rule, so M14 can't be marked done until M14d's and M14e's tests exist (`docs/TESTING.md` §4 gets a dated line).

## Decisions (2026-12-01, all agreed as recommended)
1. **Slices:** M14a (the bridge's look), M14c (moods and scenery), M14b (vehicles and effects), M14e (panels, buttons, icons, stars, sun), M14d (speed and size), in that order, after M13.
2. **Member widths:** the brief's widths in metres, capped at road 24 px, steel and wood 16 px, cable 6 px. The selection radius widens to half the drawn width. *Guards:* joint dots at least 8 px in radius; a touch pick radius of about 22 px whatever the width (see question 1); a cable's fill at least 3 px wide so its stress colour reads; say in the criterion that zooming in past the caps barely thickens members.
3. **Below the floor:** hidden, with a splash or a dust puff where it crosses (M14c).
4. **Confetti** only on a pass within budget; the bounce and the waving flag on every win (M14b).
5. **Scenery cache:** the whole canvas plus a 25% margin (M14d). *Revised 2026-12-09 (M14d Q2): no margin; drawn live while the camera moves, rebuilt once it's still.*
6. **Mood:** a `mood` field in the level file, with a default by terrain; an unknown mood is a validation error (M14c).
7. **Grid:** Build mode only, inside the build area, pale; hidden in Test mode, the replay and Force Analysis (M14c).
8. **A soil anchor pulling out:** a dust puff in the bank's earth colour (M14b); the plate and stakes move with the freed joint (M14a, AC-M14-05).
9. **Size baseline:** the `main` build M14 starts from, stored in a file, +40 KB at most (M14d). *Revised 2026-12-09 (M14d Q5): +60 KB. Revised again 2026-12-09 (after M14e1): +75 KB (370,143 bytes). Revised 2026-12-23 (room for the rest of M18): 410,000 bytes in all (+116,657).*
10. **Frame time in CI:** a loose bound in CI; the brief's 8 and 16 ms locally and on the iPad (M14d).
11. **The road's guide dash** stays `#7a8090`, with a 3.0:1 threshold (AC-M14-08).

## Questions for you on M14a (pass 2)
Numbered so you can answer in one message. Each is a choice the decisions above didn't settle.
1. **Touch pick radius for members.** AC-M12-03 already gives touch 20 px, and with the caps half a road's drawn width is at most 14.5 px, so touch never needs more. **Recommended: keep 20 px** (no change to an approved criterion; it's "about 22 px", and joints keep 28 px). Or raise it to 22 px, which revises AC-M12-03 and its test.
2. **Caps for joints and anchors.** The brief's sizes have no upper limit: an anchor at 0.34 m would be 136 px wide fully zoomed in, a joint 48 px. **Recommended: joints between 8 and 12 px in radius, anchors between 9 and 24 px** (the same idea as decision 2's caps). Or no caps.
3. **Joints when zoomed out.** Last crossing on the iPad frames at about 18 px per metre, so an 8 px joint dot is about 1 m across, and joints 1 m apart touch. **Recommended: keep the 8 px floor (the agreed guard) and check it in play-test.** Or let the floor drop to 6 px below 30 px per metre.
4. **A broken member.** The brief says "two splintered halves"; AC-M7-06 says "snapped stubs". **Recommended: keep today's two stubs (each 22% of the member from its joint), now outlined and with a splintered end**, so the gap shows at once. Or halves, which touch at the moment of the break.
5. **Test style.** **Recommended: most of M14a is checked as `[Logic]`** through a DOM-free `drawnStructure(game, camera)` (as `overlayShapes` does for the guide), with three browser tests for the wiring and the pixels. That saves about 1.5 minutes of CI against pass 1's seven browser tests. Or keep them all `[Browser]`.
6. **The material swatches** in the toolbar take the new fills. Cable's silver is only 1.46:1 against a white button. **Recommended: give each swatch a 1 px ink border in M14a** (no size change, so AC-M13-03 holds). Or leave the swatches to M14e.

## Scope
M13 moves the panels and rails, re-frames the camera and rebuilds the HUD, toolbar, result panel and level tiles. M14a, M14b, M14c and M14d only change what's drawn on the canvas, plus logic over colour data. M14e restyles M13's panels.

### Deferred to M14e (after M13c and M13d are built), with the reason
| Deferred | Why it waits |
|---|---|
| Panel and button look: opaque white, 2 px ink border, corners, the "lip" shadow, the grape accent `#5a2d82`, the toggled-on tint, disabled at 40%, the 35% backdrop dim (brief §1.5, §3.10) | M13c and M13d rebuild those panels (rails, bottom band, result panel, compact form). Restyling them first means doing it twice and re-fixing M13's tests |
| Icons as inline SVG in place of emoji and glyphs (▶, ❚❚, ✕, ⏪, 🔒, ☰) | The buttons live in M13's toolbar, replay bar, result panel and level tiles; an icon can change a button's width, which AC-M13-03 pins |
| Stars' look (solid `#f5a623`, half-filled) and the stars popping in on the result panel (brief §4) | AC-M13-15 redraws the stars and AC-M13-14 the result panel |
| The sun's position and rule C5 (clear of the framed build area) | Placed as a fraction of the free scene rectangle, which AC-M13-01 and 02 define. M14c draws the sun in a fixed corner until then |
| The contrast checks "as framed" and the 44 × 44 px touch re-check of the restyled chrome | Need M13's final layout |
| Framing keeps at least 30 px clear to the right of the goal flag's pole, so its 24 px cloth is never cut (M14b's Q3; *added 2026-12-07*, the user agreed) | Re-probed on M13b: the cloth is cut by 0.2 px on Last crossing on the iPad, and the laptop has 29.8 px. A framing change, so it goes with the sun's placement rather than revising AC-M13-02 |
| **A way back to hidden hints** (found in M13c's play-test; *added 2026-12-07*, the user agreed): once all four hints are revealed, while the hints are hidden (`hint-toggle`) or the left rail is collapsed, `hint-button` reads "Show hints" and is enabled; pressing it opens the rail, shows the hints and scrolls to the last one. While they're showing it reads "No more hints" and is disabled, as today. The label change mustn't move the toolbar (AC-M13-03). Revises AC-M8's hint-button wording (dated note) and its tests (`m08/clear.spec.ts` and its `tests/m13-updates/` copy, `m08/around-test.spec.ts`) | Today the only way back is the rail's own toggle, which is easy to miss. It's a gap in AC-M13-01 and 05, not a bug; kept out of M13 so M13 closes as planned, and it sits with M14e's panels and buttons |

---

## M14a: the bridge's new look

**Scope.** Members, joints, anchors, piers, the goal flag, the build area's line and the guide's road colour, in every look: Build, the placement preview, Test mode, the replay, Force Analysis and the compare view. The background stays today's plain sky, grid and earth until M14c. The vehicles stay as today until M14b. No effects (M14b).

**Out of M14a:** vehicles, effects, scenery, moods, the grid's new rules, panels and icons. Nothing saved changes: no new fields in progress, designs or level files, so saved data from older versions loads as before.

### Conventions (M14a)
These fix the interfaces the tests rely on. The full contract will be in the header of `tests/support/hook-m14.ts`.

- **Looks** (`src/render/looks.ts`, new, DOM-free):
  - `INK = '#1e1b2e'`, `OUTLINE_PX = 2.5` (each side), `MEMBER_SCALE = 1.15`.
  - `MATERIAL_LOOKS: Record<MaterialId, { fill: string; details: Record<string, string>; widthM: number; minPx: number; capPx: number; pattern: 'road-dashes' | 'grain' | 'flanges' | 'ticks' }>`.
  - `memberWidthPx(material, zoom): number`: the **fill's** width in CSS px, `clamp(widthM × MEMBER_SCALE × zoom, minPx, capPx)`. The outline adds `OUTLINE_PX` on each side, so the drawn width is `memberWidthPx + 5`.
  - `memberPickPx(material, zoom, pointer): number`: `max(snapRadii(pointer).member, (memberWidthPx + 5) / 2)`.
  - `jointRadiusPx(zoom)` and `anchorSizePx(zoom)` (question 2).
  - `guideColour(material): string` (AC-M14-08).
  - `contrastRatio(a, b): number` (the WCAG 2 formula, on `'#rrggbb'`) and `deltaE2000(a, b): number` (CIEDE2000, used again by M14b and M14c).
  - `STRUCTURE_COLOURS`: joint fill, rock footing and hatch, soil plate and stakes, tag fill, concrete and cap, flag colours (values in the criteria).
- **`MATERIALS[*].colour`** stays (AC-M3-08 needs "a colour") and equals `MATERIAL_LOOKS[*].fill`. So the toolbar swatches and any other reader follow the new fills.
- **What's drawn** (`src/render/structure.ts`, new, DOM-free): `drawnStructure(game, camera): DrawnStructure` says what `drawDesign` draws this frame, and `drawDesign` draws from it, as `overlayShapes` works for the guide (M8). All positions and sizes are in CSS px.
  ```
  DrawnStructure = {
    members: {
      id: string | null;              // null for the placement preview
      material: MaterialId;
      look: 'build' | 'preview' | 'invalid' | 'test' | 'broken' | 'fa';
      from: Vec2; to: Vec2;
      fill: string;                   // '#rrggbb'
      width: number;                  // the fill's width
      outline: { colour: string; width: number } | null;   // per side; null only for 'invalid'
      pattern: 'road-dashes' | 'grain' | 'flanges' | 'ticks' | null;
      detail: { colour: string; alpha: number }[];
      alpha: number;
      dash: number[];                 // [] unless 'invalid' ([8, 6]) or a slack cable ([7, 6])
      underlay: string | null;        // '#ffffff' under a slack cable's dashes, else null
      dangerHalo: null | { colour: '#e53935'; alpha: 0.35; width: number };
      selected: boolean;
      pieces: { from: Vec2; to: Vec2 }[];   // one, or two when broken
    }[];
    joints: { id: string; at: Vec2; radius: number; fill: string; ring: { colour: string; width: number } }[];
    anchors: { id: string; at: Vec2; symbol: 'pin' | 'roller'; ground: 'rock' | 'soil' | 'pier'; size: number; tag: string | null; loose: boolean }[];
    piers: { id: string; state: 'slot' | 'bought' | 'selected'; tag: string | null; dashed: boolean; fill: string; alpha: number; outline: { colour: string; width: number } }[];
    goal: null | { at: Vec2; colours: string[] };
    buildArea: { colour: string; alpha: number; width: number; dash: number[] };
  }
  ```
- **Test hook:** `getDrawnStructure(): DrawnStructure`, for the last frame drawn on the main canvas. `getDrawnAnchors()` is unchanged (AC-M4-26). `getDrawOrder()` (AC-M13-11) keeps its layer names: footings, plates and tags are part of `anchors`; pier ghosts, concrete and tags part of `piers`; halos part of their member's layer.
- **Fixtures** (all probed below): First crossing's reference (all ok band), Heavy river's wrong attempt (danger, broken and overloaded), Soft ground's wrong attempt (a soil anchor pulls out), Last crossing's wrong attempt (anchors loose and a break, both first shown on replay frame 1), River crossing and Heavy river (pier slots), M4's `m4-pratt-cables` (slack cables).
- **Default zoom** below means the zoom AC-M13-02 frames a level at when it opens. Logic tests set the zoom directly, so they don't depend on M13's framing.

### Materials and widths
- **AC-M14-01** `[Logic]` (§6, §11; brief §1.3, §1.6). **Each material has a look of its own.**
  - `MATERIAL_LOOKS` holds exactly these values:

    | Material | Fill | Details | Width (m) | Min (px) | Cap (px) | Pattern |
    |---|---|---|---|---|---|---|
    | Road | `#3a3d4a` | top strip `#5a5f6b`, centre dashes `#ffffff` | 0.34 | 4.5 | 24 | `road-dashes` |
    | Wood | `#e39a4a` | grain `#b06f2e`, top edge `#f0b878` | 0.20 | 4.5 | 16 | `grain` |
    | Steel | `#8fb0d8` | flanges `#4f6d92`, rivets `#e6eef8` | 0.24 | 4.5 | 16 | `flanges` |
    | Cable | `#d0d6de` | twist ticks `#5d6673` | 0.075 | 3 | 6 | `ticks` |

  - `MATERIALS[id].colour === MATERIAL_LOOKS[id].fill` for every material, and AC-M3-08's schema test still passes.
  - **Rule C2:** each stress colour (`STRESS_COLOURS`) has `contrastRatio(colour, INK) ≥ 3.0`. The broken colour `#8d6e63` does too.
    - *Probed 2026-12-01:* scratch `contrast.ts` (WCAG formula) → ok `#43a047` 5.08, warn `#fbc02d` 10.13, danger `#e53935` 3.97, broken `#8d6e63` 3.63, all against `#1e1b2e`. Matches the brief's "4.0:1 (danger)" to rounding.
  - **The test reads the palette, not a copy of it**, so a later palette change that breaks C2 fails the test.
- **AC-M14-02** `[Logic]` + `[Browser]` (§3, §11; brief §3.6, rule C8; decision 2). **Members are outlined, sized in metres and capped.**
  - **Widths:** `memberWidthPx(m, zoom)` equals `clamp(widthM × 1.15 × zoom, minPx, capPx)` to within 0.01 px, at zoom 5, 17.8, 50, 61.4, 100 and 400.
    - At every zoom from 5 to 400 px per metre: road ≥ steel ≥ wood ≥ cable.
    - At every level's default zoom, on both viewports: road > steel > wood > cable, strictly.
    - *Probed 2026-12-01:* scratch `zoom.ts` → at 5 px/m: road 4.5, steel 4.5, wood 4.5, cable 3.0 (all at their minimum, so below about 11.5 px/m only shape tells road from steel). At 17.8: 7.0, 4.9, 4.5, 3.0. At 50: 19.6, 13.8, 11.5, 4.3. At 61.4 and above: road 24, steel 16, wood 14.1 rising to 16 by 69.6, cable 5.3 rising to 6 by 69.6.
    - *Probed 2026-12-01:* scratch `zoom.ts`, M13's framing approximated from AC-M13-01's largest band sizes (top bar 96 / 104 px, left rail 300 / 260 px open) → default zooms run from 22.8 (Last crossing) to 67.6 px/m (First crossing) on the laptop, and 17.8 to 52.7 px/m on the iPad. With the rail closed: 29.8–70.4 and 23.8–66.4. Today's framing gives 37.5–72 and 29.5–68.8.
    - *Re-probed 2026-12-07 (M13b on `main`; scratch `m14probe/framing.spec.ts` reads `getCamera()` and `getLayout()` in the test build at the pinned font):* with the rail open (as a level opens), unchanged: 22.8 (Last crossing) to 67.6 px/m (First crossing) on the laptop, 17.8 to 52.7 on the iPad. With the rail closed: 28.7–71.6 and 22.8–66.4. In Test mode the left rail is hidden, so runs are framed at 29.8–71.6 (laptop) and 23.8–66.4 (iPad); at 71.6 px/m (First crossing and Soft ground, laptop, in a run) wood and steel are both at their 16 px cap, which this criterion allows, since it claims the strict order only at the default zoom. The laptop's top bar is 84 px, not 96.
  - **The caps:** the caps bite from about 58 px/m (steel), 61 (road) and 70 (wood and cable). So on First crossing on the laptop the road is already at its cap at the default zoom (Soft ground, at 61.2 px/m, is just under it: 23.9 px), *Revised 2026-12-07 (re-probe after M13b; the user agreed): was "First crossing and Soft ground"*, and zooming in further makes members longer, not thicker. **That's intended, not a bug.**
  - **Outline:** every member drawn in the `build`, `preview`, `test`, `broken` and `fa` looks has `outline` `{ colour: '#1e1b2e', width: 2.5 }`, at zoom 5 and at 400 (rule C8). Only the `invalid` preview has no outline.
  - **Drawing order within a member:** the outline, then the fill, then the detail (brief §3.6). The selection band, the See it halo and the danger halo go under the outline.
  - **Picking (decision 2):** with the Select tool, a press selects a member within `memberPickPx(material, zoom, pointer)`:
    - mouse: road 12.3 px at 50 px/m and 14.5 px at the cap; wood 8.25 px at 50 px/m; never less than AC-M12-03's 8 px;
    - touch: 20 px for every material at every zoom (question 1), since half the widest drawn member is 14.5 px;
    - a joint or anchor within its AC-M12-03 radius still wins over a member, and of several members the nearest wins;
    - the Build tool's snapping (AC-M12-03, AC-M12-04) is unchanged.
    - *Probed 2026-12-01:* arithmetic → road fill at the cap 24 px, so (24 + 5) / 2 = 14.5 px; at 50 px/m (19.6 + 5) / 2 = 12.3 px. AC-M12-03's own test (wood, 50 px/m, a mouse press 15 px away selects nothing) still passes, since 8.25 < 15.
  - **`[Browser]` pixels:** on First crossing with the reference loaded, at the default zoom on the laptop (DPR 1), on a road member's midpoint:
    - the pixel `width / 2 + 1.25` px out from the centre line, on the underside, is within 40 per channel of `#1e1b2e` (the outline);
    - the pixel `width / 2 − 2` px out, on the underside, is within 40 per channel of `#3a3d4a` (the fill).
    - `getDrawnStructure()` reports the same members as `drawnStructure(game, camera)` would for that frame.
- **AC-M14-03** `[Logic]` + `[Browser]` (§3, §11; brief §3.6). **Road, steel and cable can be told apart by shape; the preview, invalid line and selection.**
  - **Shape:** in the `build` look, each member reports its material's pattern and detail colours:
    - road: `road-dashes`, the top strip on the upper 22% of its width and white centre dashes;
    - wood: `grain`, two broken grain lines and a light top edge, with square ends;
    - steel: `flanges`, dark flanges on the top and bottom 22% each, and a rivet near each end;
    - cable: `ticks`, round ends and dark diagonal ticks every 5 px.
    - Road, steel and cable differ in width, fill and pattern, so any one of the three tells them apart (check in play-test).
  - **Placement preview:** while placing, the preview is the same look as the material at `alpha` 0.55 (`look: 'preview'`, `id: null`). The width follows the zoom.
  - **Invalid:** an invalid preview stays as today: `look: 'invalid'`, fill `#d32f2f`, 3 px, `dash` `[8, 6]`, no outline.
  - **Selection:** a selected member has `selected: true` and a `#ffb300` band 3 px beyond the outline on each side, drawn under the outline, so the outline stays ink (check in play-test).
  - **Snap target on a span** (AC-M12-05): the `#10b981` glow is at least the member's drawn width + 6 px wide, so it shows round a thick road (check in play-test).
  - **Swatches `[Browser]`:** each material button's swatch has the material's new fill as its background and a 1 px `#1e1b2e` border (question 6). The button's box doesn't change (AC-M13-03).
    - *Probed 2026-12-01:* scratch `contrast.ts` → against white: road 10.79, wood 2.34, steel 2.24, cable **1.46**:1.

### Test mode, the replay and Force Analysis
- **AC-M14-04** `[Logic]` + `[Browser]` (§4, §5; brief §3.7, rule C7; revises nothing in AC-M5-15, AC-M7-06 or AC-M7-10). **The physics colours fill the same shapes.**
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* on a piece over 90%, white stripes take the place of the material's marks; on cable, white dashes (AC-M23-66).
  - **Test mode and the replay** (`look: 'test'`):
    - `fill` equals the member's stress colour from `getSim().members` (or `getReplay().members` on that frame), and the width, outline and pattern are the Build ones;
    - the detail becomes a neutral overlay: grain and flanges as `#000000` at alpha 0.25, the top strip, top edge and rivets as `#ffffff` at 0.18, cable ticks as `#000000` at 0.30, road's centre dashes as `#ffffff` at 0.5 (check in play-test);
    - a cable's fill is at least 3 px wide at every zoom, so its band colour reads (the design check's guard).
  - **The danger halo (C7):** every unbroken member in the danger band (utilisation above 0.9) has `dangerHalo` `{ colour: '#e53935', alpha: 0.35, width: width + 5 + 10 }`, drawn under its outline. No member in another band has one.
    - **With the replay's first-failure halo** (AC-M7-10, `#ffd54f`, `width + 5 + 8`): both are drawn, the danger halo first, so the yellow stays clear (check in play-test).
    - *Probed 2026-12-01:* scratch `danger.ts` over `createSimulation` with `wrongDesign` → Heavy river's wrong attempt: frame 140 (the frame before the first break, as AC-M13-13's result scene shows) has M17 at 0.99 and M18 at 1.00 in danger, 2 members in warn and 34 in ok; M18 breaks on frame 141. `npm run probe -- heavy-river --wrong heavy-river` → first failure M18 buckling at t = 2.33 s, then M2, M1 and M5 by 2.4 s.
    - *Probed 2026-12-01:* scratch `maxu.ts` over the reference runs → First crossing's highest utilisation over the whole run is 0.356 (M14, frame 101), so every member stays green with no halo; Heavy river's is 0.831 (M25, frame 370), so it shows warn but never a danger halo. `npm run probe -- first-crossing` → M14 at 36% static, a win at 4.17 s.
  - **A broken member** (`look: 'broken'`, question 4): fill `#8d6e63`, with its outline, as two `pieces`, each from its own end joint to 22% of the way along, with a splintered free end. The halo of AC-M7-10 goes round both pieces, as now. *Revised 2026-12-27 (pieces whose ends fell far apart drew very long stubs; the user asked for the fix): each stub runs towards the other joint for 22% of the built length or of the current distance, whichever is shorter.*
    - **A break on frame 1:** on Last crossing's wrong attempt, both soil anchors are loose and M8 is broken from replay frame 1 (frame 0 is before the first step); `drawnStructure` reports them so on the first frames of the replay without error. *Revised 2026-12-07 (the test-writer found that pull-outs timed at 0 s are first shown on frame 1; the user agreed): was "loose from frame 0".*
    - *Probed 2026-12-01:* `npm run probe -- last-crossing --wrong last-crossing` → A1 and A2 pull out at t = 0 s, M8 breaks at 0.01 s; `danger.ts` → first member break on frame 1, nothing in danger on frame 0.
  - **Force Analysis** (`look: 'fa'`), in both colour modes of AC-M13-16:
    - `fill` equals `getAnalysis().members[id].colour`, with the Build width, outline and the same neutral overlay;
    - an overloaded member (utilisation above 1) is `width + 4` wide, as today (AC-M4-21);
    - a slack cable keeps its ink outline, has `underlay` `#ffffff`, `fill` `#9e9e9e` and `dash` `[7, 6]` (AC-M4-12);
    - an unstable design is drawn in the `build` look, with its free joints ringed in red, as today. *Revised 2026-12-08 (AC-M13-25; the user agreed):* the ring is at least 4 px wide, radius at least 14 px, over a white halo 2 px wider on each side; in M14a its red is ~~the danger red `#e53935`~~ `#d32f2f`, today's invalid red. *Revised 2026-12-08 (found in the M14a build: the approved test filters rings on `#d32f2f`; the user agreed to change the text, not the test).*
    - *Probed 2026-12-01:* `npm run probe -- heavy-river --wrong heavy-river` → static worst case M17 at 153%, M18 at 146%, M16 at 109%: overloaded in Force Analysis on Worst case. M4's `m4-pratt-cables` fixture has K1 and K2 slack (AC-M4-12's test).
  - **The compare view** (M9): each pane's members, joints and anchors use the `fa` look and the same sizes at the pane's zoom (check in play-test; an integration test, no acceptance test).
  - **`[Browser]` wiring:** on First crossing with the reference, start a test and pause after about 1 s: every member in `getDrawnStructure()` has `look: 'test'`, its `fill` equals its `getSim().members` colour (all green on this run, probed above), and its outline is ink, 2.5 px. Then open Force Analysis in Build: every member has `look: 'fa'`.

### Joints, anchors, piers, the flag and the guide
- **AC-M14-05** `[Logic]` (§7.1; brief §1.2, §3.8; decision 8). **Joints and anchors.**
  - *Revised 2026-12-26 (M23, the toolbar; the user agreed), [M23-toolbar.md](M23-toolbar.md), from the build of that slice:* a picked joint is purple, not amber (AC-M23-81).
  - **Joints:** a white disc (`#ffffff`) with a `#1e1b2e` ring 2 px wide. `radius = jointRadiusPx(zoom) = clamp(0.12 × zoom, 8, 12)` px (question 2). The same in Test mode, the replay and Force Analysis.
    - Joints are drawn after members (AC-M13-11), so a joint on a road at its cap (12 px radius against a 24 px fill) covers the road's width and isn't hidden.
    - Every ring drawn round a joint (selection, snap target, the replay's ringed joints, Force Analysis's free joints) has a radius at least `radius + 3` px. The guide's joint rings (AC-M8-13, 6 px) are unchanged and are drawn on top.
    - *Probed 2026-12-01:* scratch `zoom.ts` → 8 px from zoom 5 up to 66.7 px/m, 12 px from 100 px/m. White against the road fill is 10.79:1. On Last crossing on the iPad (about 17.8 px/m) an 8 px dot with its ring is about 1 m across (question 3).
  - **Anchors:** `size = anchorSizePx(zoom) = clamp(0.34 × zoom, 9, 24)` px (question 2), the triangle's half-width. An ink triangle (`#1e1b2e`); a roller sits on two white wheels, as today.
    - **Rock** (`ground: 'rock'`): the triangle on a rock footing, `#9aa0aa` with a `#5c6270` hatch, outlined in ink, set into the bank. `tag: null`.
    - **Soil** (`ground: 'soil'`): the triangle on a timber plate `#b07a46` on two stakes `#8a5a32`, outlined in ink, with a cream tag (`#fff4e0`, ink text and border, at least 11 px text) below it reading `"{capacity} kN"`.
    - **A bought pier's anchor** (`ground: 'pier'`): the triangle on the pier's cap, no footing.
    - *Probed 2026-12-01:* scratch `contrast.ts` over `LEVELS` → soil anchors and their tags: Soft ground A1, A2 "40 kN"; Marsh A1, A2 "30 kN" (R1, R2 rock); Last crossing A1, A2 "50 kN" (H1, H2 rock). Every other anchor is rock.
    - *Revised 2027-01-01 (B-035; the user agreed): Marsh's tags read "28 kN".*
    - *Probed 2026-12-01:* scratch `contrast.ts` → against today's bank earth `#9a7b5f`, the plate is **1.06:1** and the footing 1.49:1; the ink outline is 4.29:1. Until M14c's moods, the plate and footing read by their outline, not their fill (check in play-test).
  - **A loose anchor** (Test mode and the replay): `loose: true`. The triangle turns white with a `#d32f2f` outline, as today, and the plate, stakes and tag move with the freed joint (decision 8). The replay's ring (AC-M7-10) and "anchor pulled out" wording point at the same place.
    - *Probed 2026-12-01:* `npm run probe -- soft-ground --wrong soft-ground` → A1 pulls out at 103% (41.03 of 40 kN) at t = 1.67 s.
  - *Revised 2026-12-16 (M15, Soft ground redesigned):* Soft ground's soil tags are "32 kN" on A1 to A4. Its wrong attempt is now the two-anchor wood truss, so A1 comes loose on frame 100 (re-probed; was 101).
- **AC-M14-06** `[Logic]` (§7.1; brief §3.8; AC-M6-04, AC-M9-24). **Piers and the build area.**
  - **An unbought slot** (`state: 'slot'`): a ghost of the column, `#ffffff` at alpha 0.35, with a dashed ink outline (`dashed: true`) and a cream tag reading `"Pier $1,500"` (the cost with a thousands comma). An unbought slot is still not selectable (AC-M9-24) and still bought by a tap (AC-M6-04).
    - *Probed 2026-12-01:* scratch over `LEVELS` → River crossing P1 "Pier $1,500"; Heavy river P1 "Pier $3,000"; no other level has a slot.
  - **A bought pier** (`state: 'bought'`): a faceted concrete column, `#cbc5bd`, with a cap `#d1ccc5` (12% towards white), outlined in ink, with its anchor on top (AC-M14-05). `dashed: false`.
    - *Probed 2026-12-01:* scratch `contrast.ts` → `#cbc5bd` mixed 12% towards white is `#d1ccc5`; concrete against ink 9.80:1.
  - **A selected pier** (`state: 'selected'`): the same, with a 3 px `#ffb300` outline (AC-M9-24). It goes back to `bought` when the selection goes.
  - **The build area:** a thin solid line: `{ colour: '#1e1b2e', alpha: 0.4, width: 1, dash: [] }` (check in play-test).
  - **The only dashed outlines** in the scene's structure are unbought slots. The guide, the invalid preview, a slack cable in Force Analysis and the mirror axis stay dashed: they aren't outlines of things in the scene.
  - *Revised 2026-12-16 (M16 pier placement): the ghost tags become two lines, 'Pier $3,400' and '4 m of water' (AC-M16-09). River crossing: P1 $3,400, P2 and P3 $2,150. Heavy river: P1 $3,400, P2 and P5 $1,900, P3 and P4 $2,650.*
  - *Revised 2026-12-24 (M23; the user agreed): in Build the tag says "Buy $2,150". During a test, beside the result and in the replay it says "Pier $2,150" (AC-M16-09, AC-M23-07).*
- **AC-M14-07** `[Logic]` (§11; brief §1.2, §3.8). **The goal flag is chequered, never red.**
  - `goal.colours` is exactly `['#1e1b2e', '#ffffff', '#222222']` in any order: an ink pole, 1.6 m tall from the road's end level as today, and a 3 × 2 chequered flag outlined in ink, 24 × 16 px. *Revised by AC-M14-38 (2026-12-09, M14a play-test: the cloth looked tiny next to everything else, which scales with the zoom; the user agreed; built in M14e2):* the cloth is 0.9 × 0.6 m, never smaller than 24 × 16 px.
  - No colour within ΔE2000 15 of `#e53935` is drawn for the flag, in any look.
  - The flag is drawn in Build, Test mode, the replay and Force Analysis, at the same place as today.
- **AC-M14-08** `[Logic]` (§8; brief §1.3; decision 11; revises AC-M8-13). **The guide's colours follow the new fills.**
  - `guideColour('road') === '#7a8090'`; for wood, steel and cable, `guideColour(m) === MATERIAL_LOOKS[m].fill`.
  - `overlayShapes()` (`getDrawnOverlay().members[].colour`) uses `guideColour`. Everything else in AC-M8-13 is unchanged: the dashes, widths (4 px road, 3 px others), the `#111827` outline, alpha and matching.
  - **Contrast:** each guide colour against `GUIDE_OUTLINE` (`#111827`) is at least **3.0:1** (decision 11).
    - *Probed 2026-12-01:* scratch `contrast.ts` → road `#7a8090` 4.49, wood 7.59, steel 7.91, cable 12.13; the road's Build fill `#3a3d4a` would be 1.64, which is why road differs.
  - *Revised AC-M8-13 (dated note added 2026-12-08):* "*Revised by AC-M14-08 (2026-12-01):* the road's dash is `#7a8090`, not the road's material colour."

### Interactions with earlier rules (which wins)
- **Physics colours win over material colours** in Test mode, the replay and Force Analysis: the fill is always the band or ramp colour; only the shape and outline come from the material.
- **The replay's first-failure halo (AC-M7-10) and the result scene (AC-M13-13)** are unchanged in meaning; at frame b − 1 the failed member also shows the danger halo when it's above 90% (it is, on Heavy river's wrong attempt).
- **Draw order (AC-M13-11)** is unchanged; M14a adds no layer names.
- **An unstable design in Force Analysis** keeps the Build look (no ramp colours), as today.
- **A slack cable in Test mode** has no special look: it's in the ok band, as today.
- **Touch (M12):** no DOM control changes size, so the 44 × 44 px rule and AC-M13-03 hold. Canvas picking only widens for a mouse.

### Earlier criteria this revises, and tests likely to need updating
Each revised criterion gets a dated note, "Revised by AC-M14-NN (2026-12-01)", once this file is approved. The test list is from searching `tests/` on this branch; M13's updates may move some lines.

| Change | Old criteria | Tests likely to need updating |
|---|---|---|
| The road's guide colour (AC-M14-08) | AC-M8-13 | `tests/acceptance/m08/guide.spec.ts` (line 68 compares each dash to `MATERIALS[m].colour`; lines 260–283 sample pixels of wood and road members, whose look changes); `tests/integration/hints-guide.test.ts` (line 253, the road dash colour) |
| Member widths, outlines and fills (AC-M14-01 to 04) | none (AC-M3-08, AC-M4-12, AC-M4-21, AC-M5-15, AC-M7-06 and AC-M7-10 keep their wording) | `tests/integration/hints-guide.test.ts` (lines 214 and 234 find your member by `lineWidth 5`); `tests/integration/design-renderer.test.ts` (stroke colours of members and the build area); `tests/integration/test-mode.test.ts` (band colours as strokes, if fills are drawn with `fill`); `tests/integration/explain-render.test.ts` (the compare pane's strokes and `[7, 6]` dash); `tests/integration/replay.test.ts` (the halo count) |
| Pier look (AC-M14-06) | none (AC-M6-04 and AC-M9-24 keep their wording: dashed slot with its price; 3 px outline) | `tests/integration/pier-select.test.ts` (line 52 expects `strokeRect` after the 3 px outline; a faceted pier may draw a path) |
| Selection radius (AC-M14-02) | none (AC-M12-03's radii are minimums and stay; question 1) | none expected: `tests/acceptance/m12/snapping.test.ts` still passes (probed above) |
| The flag and the build area (AC-M14-06, 07) | none | `tests/integration/design-renderer.test.ts` (build area stroke colour) |

### Implementation tests expected
- **Unit:** `memberWidthPx`, `memberPickPx`, `jointRadiusPx`, `anchorSizePx`, `guideColour` and `contrastRatio` (against known WCAG pairs, such as black on white 21:1).
- **Integration** (recording canvas): `drawDesign` draws each member as outline, fill, detail in that order, and its calls agree with `drawnStructure`; the compare pane's `fa` look; the Select tool picks a thick road by its edge with a mouse and a joint over a member by touch.
- **E2E:** none new. WF-01 (editing) and WF-12 (tablet) run unchanged as a check that building still works with the new sizes.

### Manual sign-off
Use the laptop and then the iPad (landscape), and look out for the following.
- [ ] On each of the ten levels, road, wood, steel and cable can be told apart at a glance, without colour (try squinting, or a greyscale screenshot).
- [ ] Zooming in past the caps (about 60 px per metre) makes members longer, not fatter, and that feels right rather than broken.
- [ ] On Last crossing on the iPad, at the default zoom, joints don't crowd each other and the cables still show their stress colour (question 3).
- [ ] In Test mode the stress colours read at once on every material, including the thin cables; the red halo makes a member about to fail stand out; a broken member looks broken.
- [ ] In Force Analysis the ramp colours read on each material, slack cables are clearly dashed, and overloaded members look thicker.
- [ ] Soil and rock anchors look different, and the "40 kN" tag is readable on Soft ground, even against today's brown banks.
- [ ] The pier slot looks like "you could buy this", a bought pier looks solid, and the build area's line doesn't compete with the bridge.
- [ ] The flag reads as a finish line, not a warning.
- [ ] Tapping and clicking members, joints and piers still selects what you meant, on both devices.

*CI time budget:* about 0.5 minutes of new tests: five browser tests (AC-M14-02 pixels and default-zoom order on both viewports, AC-M14-03 swatches, AC-M14-04 wiring), about 10 s in all, and logic tests of about 4 s (the longest runs Heavy river's wrong attempt to frame 141). No acceptance job goes near 20 minutes. *Revised 2026-12-07 (measured when the tests were written; the user agreed): was about 1.5 minutes, three browser tests at 20–30 s each and logic tests of about 10 s.*

---

## M14c: moods and scenery (pass 2 draft 2026-12-07, for approval)
Built second, after M14a (and after all of M13). Decisions are numbered C1 to C11. To keep them apart, the brief's contrast rules are written "rule C1" and so on. New questions from pass 2 are numbered P1 to P6 (below).

**M14c build decisions (recorded 2026-12-08, from `docs/m14c-for-planning.md`; M14c signed off by the user 2026-12-08):** (1) browser-free scenery facts live in `src/core/` (`mood-ids.ts`, `colour.ts`, `ground.ts` with `groundOf` and `floorOf`, `moods.ts`), re-exported from `src/render/`, because `src/validation` may not import `src/render` (REQUIREMENTS §14.2); (2) `drawScenery` takes the level and a `record` option (Conventions); (3) `floorOf` also returns `bed` and `water`, and `Scenery.floor` adds `clipY` (Conventions); (4) `getScenery()` flushes a pending redraw first, and `setSceneryClock()` asks for a redraw; (5) the canvas redraws every frame while the scenery clock runs, unless reduced motion is on or the hook has fixed the clock; those redraws skip panel layout and framing; `tests/support/browser.ts` `waitForHook` fixes the clock at 0 (decision P1); (6) water is painted under the banks, so it shows only where there's no bank; `getDrawOrder()` still lists `water` after `terrain`; (7) props stand on the banks' flat tops, clear of the build area (1.05 m if a colour is within ΔE 15 of a reserved colour, else 0.1 m; 65% copies where a bank has little room); boulders are pale stone `#d8cbb8` and `#e8e2d8`, not the brief's grey, which sits near slack grey; reeds stand on the floor beside each bank's foot; (8) a level with no banks is never `lowered`, so the validator never quotes a banks' bottom it hasn't got; (9) `drawScene`, `COLOURS` and `src/render/renderer.ts` are removed. The floor rule itself was revised after the play-test (AC-M14-20, dated note).

**M14c decisions answered 2026-12-07** (the user: "yes to all", with C8 revised; design check in `docs/design/m14c-pass1-check.md`):
- **C1:** M14c hides what goes below the floor line and lists each crossing (`lineCrossings`); M14b draws the splash and dust.
- **C2 and C10 (decided together):** keep the brief's floor depths. The puff fires when wreckage leaves the bottom of the frame or reaches the floor line, whichever comes first. **No extra hold:** AC-M13-12's 2 s play-on after a loss is unchanged. (On The canyon the floor is 0.9 to 6.3 m below the frame, so a landing is never visible and a hold would show nothing.) Re-check in the iPad play-test.
- **C3:** the Force Analysis wash at 65% (worst C6 case 3.21:1), never above 70%; play-test that the scenery is still recognisable on the iPad.
- **C4:** the grid in dark ink, 12% for minor lines and 20% for major, at least 1 device pixel wide on the iPad.
- **C5:** grid spacing is the snap size (1, 0.5 or 0.25 m), major lines on whole metres, thinned when lines would be closer than 8 px (laptop) or 12 px (iPad); it updates at once when the snap changes.
- **C6:** keep the brief's colours; green props stand at least **1 m** outside the build area (0.5 m is only 15 to 20 px on the iPad). Play-test a green grass cap beside a green "OK" member, and do a quick colour-blind check of ok green against brown earth.
- **C7:** descriptive mood names (e.g. `meadow-morning`); default by ground: canyon, soil, pier slot, high rock, else meadow.
- **C8 (revised):** each bank's ground is worked out by the game when a level loads (high rock if its top is above the road, soil if a soil anchor is on its edge, else rock), so the picture always matches the anchors' physics. No `ground` field. **`npm run validate-levels` prints each bank's ground** (for example "bank 2: soil (anchor A2)"), so the designer sees it.
- **C9:** no scenery cache in M14c; bring it forward only if the iPad play-test feels slow.
- **C11 (new, from the design check):** with reduced motion, the floor puff is a short fade, and clouds and water stay still; the longer view after a loss adds no movement.

**Scope.** The background behind the bridge, in world space: ten moods as data and the level file's optional `mood` field; the sky, a sun in a fixed corner, clouds and two parallax ridges; terrain (rock, soil and high-rock banks worked out from the level, the gorge's far wall, props); a floor to every gap, with water where the mood has it; hiding what falls below the floor or water line, and listing each crossing for M14b; the canyons' depth haze; Force Analysis's wash; the grid's new rules; a scenery note in `validate-levels`. Water and clouds move on wall-clock time, and stand still with reduced motion.

**Out of M14c:** drawing the splash and dust (M14b draws them from M14c's crossings, decision C1); any hold before the result (none, C2); the sun's place in the free scene rectangle and rule C5 (M14e); the scenery cache and frame-time tests (M14d, C9); the vehicles' look and every effect (M14b). Nothing in the physics, the hook's existing reports, the validation of existing fields or saved progress changes. `LEVEL_SCHEMA_VERSION` stays 2.

### Conventions (M14c)
These fix the interfaces the tests rely on. The full contract will be in the header of `tests/support/hook-m14.ts`, with M14a's.

- **Moods** (`src/render/moods.ts`, new, DOM-free; colours are data, about 25 per mood):
  ```
  MoodId = 'meadow-morning' | 'meadow-midday' | 'quarry-midday' | 'farmland-afternoon' | 'river-morning'
         | 'alpine-afternoon' | 'marsh-overcast' | 'river-dusk' | 'canyon-midday' | 'canyon-sunset'
  FloorKind = 'stream' | 'scree' | 'ditch' | 'river' | 'white-water' | 'marsh' | 'canyon'
  Mood = {
    id: MoodId;
    timeOfDay: 'morning' | 'midday' | 'afternoon' | 'overcast' | 'dusk' | 'sunset';
    sky: [string, string, string];                  // top, middle, bottom
    sun: { colour: string; side: 'left' | 'right' } | null;
    clouds: { fill: string; shade: string };
    far: string; near: string; horizonTrees: string; snowcaps: string | null;
    earth: string; strata: string; cap: string; outcrop: string | null;
    floor: { kind: FloorKind; bed: string; depth: number;            // depth of water, m
             water: { surface: string; deep: string; foam: string } | null;
             crossing: 'splash' | 'dust' };
    vegetation: string[];                           // leaf, second leaf, trunk, then extras (reeds)
    props: PropKind[];
  }
  ```
  - `MOODS: Record<MoodId, Mood>`; `moodOf(level): { id: MoodId; source: 'level' | 'default' }`; `FA_WASH = 0.65`.
  - **Derived colours** (`mix` is linear in sRGB, as in the brief): `bridgeBand(mood)` returns `skyTop`, `skyMid`, `skyBottom`, `washedFar = mix(far, skyBottom, 0.35)`, `washedNear = mix(near, skyBottom, 0.2)`, `farWall = mix(earth, skyBottom, 0.45)`, `earth` and `horizonTrees = mix(horizonTrees, skyBottom, 0.30)` (question P2). `soilCap(mood) = mix(cap, earth, 0.35)`.
  - `mix(a, b, t)` joins `contrastRatio` and `deltaE2000` in `src/render/looks.ts` (M14a).
- **Scenery** (`src/render/scenery.ts`, new, DOM-free):
  - `groundOf(level): { ground: 'rock' | 'soil' | 'high-rock'; soilAnchors: string[] }[]`, one per bank, in file order.
  - `floorOf(level, mood): { y; lineY; depth; kind; crossing; lowered: boolean }`, in metres. *Extended 2026-12-08 (M14c build):* it also returns the mood's `bed` and `water` colours (M14b's `effects-run.ts` reads them), and `Scenery.floor` adds `clipY`, the line's screen y.
  - `sceneryOf(level, camera, opts): Scenery`, where `opts = { look: 'build' | 'test' | 'replay' | 'fa' | 'compare'; clock: number; reducedMotion: boolean; gridSize: number; coarsePointer: boolean }`. It says what `drawScenery` draws this frame, and `drawScenery` draws from it, as `drawnStructure` works for the bridge (M14a).
  - `lineCrossings(frames: ReplayFrame[], nodes: string[], floor, viewBottomY: number): Crossing[]`.
  ```
  Scenery = {
    mood: { id: MoodId; source: 'level' | 'default' };
    look: 'build' | 'test' | 'replay' | 'fa' | 'compare';
    sky: { stops: [string, string, string]; horizonY: number };                       // CSS px
    sun: null | { at: Vec2; radius: number; colour: string; side: 'left' | 'right' };  // CSS px
    clouds: { at: Vec2; fill: string; shade: string }[];                               // CSS px
    parallax: { far: number; near: number };          // screen x of each ridge layer's origin, CSS px
    banks: { index: number; ground: 'rock' | 'soil' | 'high-rock'; soilAnchors: string[];
             fill: string; cap: string; outline: { colour: string; width: number } }[];
    farWall: null | { box: Bounds; colour: string };                                    // metres
    floor: { y: number; lineY: number; depth: number; kind: FloorKind; crossing: 'splash' | 'dust';
             bed: string; water: { surface: string; deep: string; foam: string } | null;
             lowered: boolean; clipY: number };          // y, lineY in metres; clipY in CSS px
    haze: null | { top: number; bottom: number; colour: string; alpha: number };       // metres
    props: { kind: PropKind; box: Bounds; colours: string[] }[];                        // metres
    wash: number;                                        // 0, or FA_WASH
    grid: null | { step: number; minPx: number; majorEvery: number; area: Bounds;
                   minor: { colour: string; alpha: number }; major: { colour: string; alpha: number }; width: number };
    motionClock: number;                                 // the seconds clouds and water were drawn at
    reducedMotion: boolean;
  }
  Crossing = { frame: number; what: { joint: string } | { vehicle: number }; at: Vec2;   // metres
               edge: 'line' | 'frame'; kind: 'splash' | 'dust' }
  ```
- **Drawing:** `drawScene(ctx, camera, scene, dpr)` is replaced by `drawScenery(ctx, camera, scenery, dpr)`. `app.ts` and the compare view's panes call it. *Revised 2026-12-08 (M14c build):* the signature is `drawScenery(ctx, camera, level, scenery, dpr, { record })`: it takes the level, because the bank polygons aren't in `Scenery`; the compare panes pass `record: false`, so `getScenery()` keeps describing the main canvas.
- **Test hook:**
  - `getScenery(): Scenery & { crossings: Crossing[] }`, for the last frame drawn on the main canvas. `crossings` lists those of the current run, or of the replay up to the frame shown; otherwise `[]`.
  - `setSceneryClock(seconds: number | null)`: fixes the motion clock; `null` lets it run on wall-clock time (question P1).
  - `getDrawOrder()` (AC-M13-11) gains the layer names `sky`, `far`, `near`, `terrain`, `water`, `wash` and `grid`, in that order, before every structure layer. A layer that draws nothing in a frame isn't listed (no `water` on the canyons, no `wash` in Build, no `grid` in Test mode).
  - `getScene()` is unchanged (AC-M2-06): `grid.spacing` is still the level's `gridSpacing`. The drawn grid is in `getScenery().grid`.
- **Reduced motion:** `matchMedia('(prefers-reduced-motion: reduce)')`, read at start and on its change event.
- **Coarse pointer** (the grid's 12 px threshold): `(any-pointer: coarse)`, the same query as the stylesheet (M12).
- **Fixtures** (probed below): each level's M11 wrong attempt (`--wrong`) and reference; Heavy river's wrong attempt at replay frame 210; a draft level file `m14c-shallow.json` (a build area reaching below the banks' bottom) for the lowered floor, written with the tests.
- **Framing:** numbers that depend on where the frame's bottom edge lies were first worked out from M13's planned panel sizes, and *re-probed 2026-12-07 against M13b on `main`*. In Test mode M13b hides the left rail, so a run is framed in a free rectangle of 1280 × 716 (laptop) or 1024 × 664 (iPad) whatever the rail was in Build, and the camera stays put for the whole run; when the result panel opens, the bottom band takes its share and the camera may re-frame.

### Moods and their colours
- **AC-M14-17** `[Logic]` (§7.3, §11; brief §2, §6 item 4; decisions 6, C7). **Ten moods, one per level, as data.**
  - `MOODS` holds exactly these ten moods. Their colours are the brief's §2 table, value for value (the test holds a copy of the table; derived colours are computed, not stored):

    | Mood | Level | Time of day | Floor | Water depth | Crossing |
    |---|---|---|---|---|---|
    | `meadow-morning` | First crossing | morning | stream | 0.5 m | splash |
    | `meadow-midday` | Wider gap | midday | stream | 0.5 m | splash |
    | `quarry-midday` | Stronger stuff | midday | scree | 0.1 m (a trickle) | dust |
    | `farmland-afternoon` | Soft ground | afternoon | ditch | 0.3 m | splash |
    | `river-morning` | River crossing | morning | river | 1.6 m | splash |
    | `alpine-afternoon` | Cable stays | afternoon | white-water | 1.6 m | splash |
    | `marsh-overcast` | Marsh | overcast | marsh | 0.5 m | splash |
    | `river-dusk` | Heavy river | dusk | river | 1.6 m | splash |
    | `canyon-midday` | The canyon | midday | canyon | none | dust |
    | `canyon-sunset` | Last crossing | sunset | canyon | none | dust |

    - `marsh-overcast` has `sun: null`. Both canyon moods have `water: null` and `depth: 0`. Marsh's `outcrop` is `#8a8580`; every other mood's is `null`.
    - **The ditch's 0.3 m and the scree's 0.1 m are design choices:** the brief gives no depth ("a murky puddle", "a trickle"). No physics depends on them.
    - *Probed 2026-12-07:* scratch `m14c/crossings.ts wrong` with Soft ground's water at 0, 0.1, 0.3 and 0.5 m → wreckage first reaches the line at 2.28, 2.27, 2.25 and 2.23 s, so the choice moves the first crossing by under 0.05 s. Stronger stuff at 0 or 0.1 m: 2.80 s both times.
  - **Every bundled level names its mood** in a new optional field, `mood`, as in the table.
  - **Validation** (`validateLevel`), word for word:
    - "mood: unknown value 'jungle'" for a string that isn't a mood ID;
    - "mood: must be a string" for any other type.
    - A level without `mood` is valid.
  - **A level without `mood`** gets one from its ground (decision C7), the first that applies:
    1. its floor (the lowest bank point) is 10 m or more below the road → `canyon-midday`;
    2. it has a soil anchor → `farmland-afternoon`;
    3. it has a pier slot → `river-morning`;
    4. it has high rock (a bank whose top is above the road) → `alpine-afternoon`;
    5. otherwise → `meadow-morning`.
    - `moodOf(level)` then returns `{ id, source: 'default' }`; with a named mood, `source: 'level'`.
    - *Probed 2026-12-07:* scratch `m14c/ground.ts` (each level's floor, pier slots, soil anchors and high rock) with the order above → with `mood` removed, First crossing, Wider gap and Stronger stuff get `meadow-morning`; Soft ground and Marsh `farmland-afternoon` (soil comes before high rock); River crossing and Heavy river `river-morning`; Cable stays `alpine-afternoon`; The canyon and Last crossing `canyon-midday`. Five levels' named moods are their defaults; the other five are named on purpose.
  - **Older data loads as before:**
    - a v1 level file, and a v2 file without `mood`, load, validate and play with the default mood. `migrateLevel` doesn't add `mood`: the default is worked out when the level loads, never written;
    - saved progress, designs and their storage keys don't change, and nothing about the mood is saved;
    - a level loaded from a file (M11) with `"mood": "canyon-sunset"` shows that mood.
- **AC-M14-18** `[Logic]` (§11; brief §1.6, §3.5, §6 items 3 and 6; decisions C3, C6). **Every mood passes the contrast rules, worked out from the palette.**
  - For **every mood in `MOODS`** (so a mood added later is checked too), and every colour c in `bridgeBand(mood)`:
    - **rule C1:** `contrastRatio(INK, c) ≥ 3.0`;
    - **rule C3:** `deltaE2000(s, c) ≥ 15` for each stress colour s in `STRESS_COLOURS`.
    - *Probed 2026-12-07:* scratch `m14c/moods.mjs` (pass 1) → rule C1 lowest 3.09:1 (`canyon-sunset`, sky top), next 3.46 (`river-dusk`); rule C3 lowest 16.9 (`canyon-midday`, danger against the earth), as the brief says.
    - *Probed 2026-12-07:* scratch `node` check of the horizon trees, tinted towards the sky's bottom colour → at the brief's 25% tint, `river-morning`'s trees are **14.8** from ok green (fails rule C3); at 30% the lowest is 16.2 (`river-morning`) and ink against them at least 4.15:1 (`canyon-sunset`). So with question P2's 30% tint, rule C3's lowest becomes 16.2.
  - **Rule C6 (Force Analysis), at `FA_WASH`:** for every colour `analysisColour(state, u, 1)` with state tension or compression and u = 0, 0.01, …, 1.50 (the overloaded range included), and the slack grey: the larger of (its contrast against `INK`) and (its lowest contrast against the band's colours washed as `mix(c, '#ffffff', FA_WASH)`) is ≥ 3.0.
    - `FA_WASH` is 0.65, and the test also checks it's at most 0.70 (decision C3).
    - *Probed 2026-12-07:* scratch `m14c/wash65.mts` with the real `analysisColour`, 303 colours → at 0.65 the lowest is **3.21:1** (`canyon-sunset`, tension `#3a6ead`); at the brief's 0.55 it's 2.96 (fails); at 0.70, 3.33.
  - **Props (decision C6):** on every bundled level, every prop in `sceneryOf(…).props`:
    - stands on a bank's top (its box's bottom within 0.05 m of the top at its x), except reeds, which stand on the floor;
    - doesn't overlap the build area;
    - if any of its colours is within ΔE2000 15 of a reserved colour, its box is at least **1 m** from the build area. The reserved colours are the brief's §1.1: the stress and broken colours, the Force Analysis ramps (sampled every 1%), slack, highlight, selection, the guide outline and the six building-feedback colours.
    - *Probed 2026-12-07 (pass 1):* scratch `m14c/props.mjs` → 21 of the brief's leaf, cactus, cap, hay and strata colours are within ΔE2000 15 of a reserved colour (the closest, cactus `#4f9a4a`, is 2.4 from ok green), so the 1 m rule does the work. Reeds (`#8a8a3a`) are 17.5 from ok green and 18.9 from the reaction arrows, so they may stand in the water below the build area.
    - *Risk:* where props stand can only be checked once they're placed; this test is the check.
  - **The grass cap** is part of its bank, not a prop. Its ink outline carries it; a green cap beside an ok-green member is checked in play-test (decision C6).
  - **The test reads the palette, not a copy of it:** `MOODS`, `STRESS_COLOURS`, `analysisColour` and `FA_WASH`.

### Terrain, the floor and the line
- **AC-M14-19** `[Logic]` + `[Browser]` (§7.1, §11; brief §3.1; decision C8; extends AC-M10-13). **The banks follow the level, and `validate-levels` prints them.**
  - **Each bank's ground** (`groundOf(level)`, worked out when the level loads; no new field), the first that applies:
    1. its top is above the road (the higher of `road.start.y` and `road.end.y`) → `high-rock`;
    2. a soil anchor lies on its outline (within 0.01 m) → `soil`, with those anchors in `soilAnchors`;
    3. otherwise → `rock`.
    - *Probed 2026-12-07:* scratch `m14c/ground.ts` →
  - *Revised 2026-12-16 (M15):* Soft ground's banks each hold two soil anchors (A1 and A3, A2 and A4), so the note reads "bank 1: soil (anchors A1, A3); bank 2: soil (anchors A2, A4)". Soft ground itself is now the several-anchors-on-one-bank case.

      | Level | Banks |
      |---|---|
      | Soft ground | 1 soil (A1), 2 soil (A2) |
      | Marsh | 1 soil (A1), 2 soil (A2), 3 and 4 high rock |
      | Last crossing | 1 soil (A1), 2 soil (A2), 3 and 4 high rock. A1 and A2 also touch the rock columns, which stay high rock |
      | Cable stays, The canyon | 1 and 2 rock, 3 and 4 high rock |
      | The other five | 1 and 2 rock |

  - **The anchors and banks agree:** every soil anchor lies on a bank that's soil or high rock, and every soil bank has at least one soil anchor. So the picture can't contradict the physics.
  - **How each ground is drawn** (`getScenery().banks`; each outlined in `#1e1b2e`, 2.5 px):
    - **rock:** `fill` is the mood's `earth`, with strata bands about every 1.6 m below the top and a cap band 0.25–0.45 m deep (`cap` is the mood's `cap`);
    - **soil:** `fill` is `earth`, with wavy bands and pebble dots instead of strata; `cap` is `soilCap(mood)`, so it reads muddier;
    - **high rock:** `fill` is the mood's `outcrop` where it has one (Marsh), else `earth`, with its own cap; the canyon moods add mesa bands.
    - Everything beyond `fill`, `cap` and the outline is checked in play-test.
  - **The gorge's far wall:** a box from `road.start.x` to `road.end.x`, from road level down to the floor's `y`, in `farWall`, drawn behind the banks.
    - *Probed 2026-12-07:* `ground.ts` and the level files → on every bundled level the road's ends are the banks' inner top corners (for example First crossing: road 0 to 8 m, banks −6 to 0 and 8 to 14 m).
  - **`validate-levels`** prints a note straight after "✓ schema" for each level that passes the schema:
    - Soft ground: `  · scenery: mood farmland-afternoon; floor 4.7 m below the road (ditch, 0.3 m of water); bank 1: soil (anchor A1); bank 2: soil (anchor A2)`; *revised 2026-12-08 (AC-M14-20's new floor rule): was "floor 6 m".*
    - Last crossing: `  · scenery: mood canyon-sunset; floor 14 m below the road (canyon, no water); bank 1: soil (anchor A1); bank 2: soil (anchor A2); bank 3: high rock; bank 4: high rock`;
    - several soil anchors on one bank: `soil (anchors A1, A3)`; a level without `mood`: `mood meadow-morning (default)`.
    - With `--json` it's a check `{ name: 'scenery', status: 'info', code: null, message: 'scenery: …' }`.
    - It's a note, so the summary's counts don't change. A lowered floor adds a warning (AC-M14-20).
    - *Probed 2026-12-07:* `npm run validate-levels -- --level soft-ground` → today's block is "✓ schema", seven more ✓ lines, then "· calibrated: best checked design $1,821, difficulty 4"; a note prints as "  · ". `tests/unit/validation/validate.test.ts` reads the calibration note as the last check, which is why the new note goes after "schema".
  - **`[Browser]` wiring:** on Soft ground, `getScenery()` reports mood `farmland-afternoon` from the level and banks `soil` (A1) and `soil` (A2), and equals `sceneryOf(level, camera, …)` for that frame.
  - *Revised 2026-12-16 (M16 pier placement): the scenery note for the two rivers: the bed comes from the level's `riverbed` line (AC-M16-02).*
- **AC-M14-20** `[Logic]` + `[Browser]` (§11; brief §3.2, §3.3; decisions 3, C1, C2, C10). **A floor to every gap; what falls past it is hidden, and each crossing is listed.**
  - **The floor** (`floorOf`, in metres). Let B be the lowest of the build area's bottom, every anchor and every pier slot's top (what you can build on).
    - ~~`y` is the lowest bank point, unless that would put the water line less than 0.25 m below B: then `y = B − 0.25 − depth` and `lowered` is true. A level with no banks gets that same floor.~~
    - *Revised 2026-12-08 (M14c play-test: the line looked too low on levels 1 to 4 and 7, below the bottom of the opening view; the user agreed):* the line is set first, and the bed sits the mood's depth below it. Let R be the road's height.
      - **Every floor kind except `canyon`:** `lineY = min(B, R − 4) − 0.4`. On levels 1 to 8 that is 4.4 m below the road, where Cable stays' line already was. Each mood keeps its own depth (AC-M14-17 is unchanged); the ground under the water comes up instead.
      - **Canyons** keep the banks' bottom: `lineY = min(lowest bank point + depth, B − 0.4)`. With no banks, a canyon follows the rule above.
      - `y = lineY − depth`. `lowered` is true when there are banks and `y` is below their lowest point (then the bed is drawn below the banks' bottom, and `validate-levels` warns as below).
      - This also settles the open test case with the sign error: build area 5.1 m down on First crossing puts the bed exactly at the banks' bottom (not lowered); 5.2 m down lowers it to 6.1 m.
      - *Probed 2026-12-08* (scratch copy of the M14c build with this rule): screenshots of all ten levels on the laptop show the line in the opening view on every level; M14c's crossing tests pass unchanged (on every wrong attempt nothing goes below 4 m under the road before the result frame, and no reference goes below 2 m), as do M14b's logic tests and M14c's browser tests; the four revised tests in `scenery-terrain.test.ts` pass with the rule and fail on the build as it was.
    - `lineY = y + depth`: the water's surface, or the bed where there's no water.
    - A lowered floor makes `validate-levels` warn (code `floor-lowered`), word for word: "floor-lowered: the floor is drawn N m below the road, not at the banks' bottom (M m), so the water stays below where you can build" (question P6). N and M are plain decimals with trailing zeros dropped (8.75, 6). *Revised 2026-12-07 (the test-writer needed the format; the user agreed).*
    - *Probed 2026-12-07:* `ground.ts` and `crossings.ts` → no bundled level is lowered. The lines:

      | Level | Floor (below the road) | Line (below the road) |
      |---|---|---|
      | First crossing, Wider gap | 6 m | 5.5 m |
      | Stronger stuff | 6 m | 5.9 m |
      | Soft ground | 6 m | 5.7 m |
      | River crossing, Cable stays, Heavy river | 6 m | 4.4 m (0.4 m below the build area, the closest) |
      | Marsh | 6 m | 5.5 m |
      | The canyon, Last crossing | 14 m | 14 m |

      *Revised 2026-12-08 (the new rule above), the bed (`y`) and the line, below the road:* First crossing, Wider gap and Marsh 4.9 m and 4.4 m; Stronger stuff 4.5 m and 4.4 m; Soft ground 4.7 m and 4.4 m; River crossing, Cable stays and Heavy river 6 m and 4.4 m (unchanged); the canyons 14 m and 14 m (unchanged). The shallow fixture: bed 8.9 m, line 8.4 m, lowered; its warning reads "the floor is drawn 8.9 m below the road, not at the banks' bottom (6 m), …".

  - **Drawing:**
    - the bed fills from `y` down to the bottom of the view, across the whole width, behind the banks, so no sky shows under a bank (as it does today);
    - water fills from `lineY` down to `y` wherever there's no bank, after the banks (layer `water`): a gradient from `surface` to `deep`, with a foam line in `foam` on top;
    - the scree's trickle and the marsh's reeds are details checked in play-test.
  - **Below the line is hidden.** Every layer after `grid` (members, vehicles, joints, anchors, piers, halos, rings, labels and arrows) is drawn only above `clipY`, the line's screen y. So a pier looks as if it stands in the river.
    - **The hook is unchanged:** `getSim()`, `getReplay()` and `getDrawnStructure()` still report where everything is, below the line too.
    - *Probed 2026-12-07:* `crossings.ts ref` → in the ten references no joint or wheel goes lower than 2 m below the road (First crossing and Wider gap), so nothing crosses on a win. River crossing's and Heavy river's pier reaches 6 m down, so its bottom 1.6 m is hidden by the water.
  - **Crossings** (decisions C2 and C10: the puff fires where wreckage leaves the bottom of the frame or reaches the floor line, whichever comes first):
    - `lineCrossings(frames, nodes, floor, viewBottomY)` lists the first frame on which each joint, and each vehicle's lowest wheel, goes below `max(floor.lineY, viewBottomY)`. Each joint and vehicle appears at most once, in frame order.
    - `edge` is `'line'` when the line is the higher of the two, else `'frame'`. `at` is where it crossed on that frame. `kind` is the mood's `crossing`.
    - `viewBottomY` is the world y of the free scene rectangle's bottom edge (`getLayout().freeRect`, AC-M13-02) on the frame drawn (question P3). In the replay the replay bar takes the bottom band, so that edge can be higher than in the run.
    - The same frames and the same view always give the same list (deterministic).
    - **On every wrong attempt** (each level's `--wrong`, with the 2 s play-on of AC-M13-12), the list isn't empty, and its first crossing comes after the result frame and before the run ends. So the result scene (frame b − 1, AC-M13-13) never has anything below the line.
    - *Probed 2026-12-07:* scratch `m14c/crossings.ts wrong`, with M13's framing approximated (free rectangles 980 × 704 and 1280 × 704 on the laptop, 764 × 664 and 1024 × 664 on the iPad, rail open and closed). First crossing in seconds, and which edge:

      | Level | Result | Run ends | Laptop, rail open / closed | iPad, rail open / closed |
      |---|---|---|---|---|
      | First crossing | 0.55 | 2.55 | frame 1.27 / frame 1.22 | line 1.32 / frame 1.22 |
      | Wider gap | 0.70 | 2.70 | line 1.32 / frame 1.18 | line 1.32 / line 1.32 |
      | Stronger stuff | 1.93 | 3.93 | line 2.80 / frame 2.70 | line 2.80 / line 2.80 |
      | Soft ground | 2.00 | 4.00 | line 2.25 / frame 2.20 | line 2.25 / frame 2.22 |
      | River crossing | 2.12 | 4.12 | line 2.53 on every viewport | |
      | Cable stays | 0.35 | 2.35 | line 1.10 on every viewport | |
      | Marsh | 0.53 | 2.53 | line 1.22 on every viewport | |
      | Heavy river | 2.40 | 4.40 | line 3.23 on every viewport | |
      | The canyon | 0.73 | 2.73 | frame 2.25 / frame 1.98 | frame 2.48 / frame 2.15 |
      | Last crossing | 0.33 | 2.33 | frame 1.88 / frame 1.58 | line 1.88 / frame 1.77 |

      On The canyon the first crossing is only 0.25–0.75 s before the run stops, so a 0.6 s puff may be cut short (accepted with decision C2; M14b's concern; re-check in the iPad play-test).
    - *Re-probed 2026-12-07 (M13b on `main`; scratch `m14probe/framing.spec.ts` reads `getCamera()` and `getLayout()` in the test build at the pinned font):* scratch `m14probe/fx.mts` with the measured run framing (rail open or closed gives the same: the rail is hidden in a run). First crossing in seconds, and which edge:

      | Level | Result | Run ends | Laptop | iPad |
      |---|---|---|---|---|
      | First crossing | 0.55 | 2.55 | frame 1.22 | frame 1.22 |
      | Wider gap | 0.70 | 2.70 | frame 1.22 | line 1.32 |
      | Stronger stuff | 1.93 | 3.93 | frame 2.75 | line 2.80 |
      | Soft ground | 2.00 | 4.00 | frame 2.20 | frame 2.22 |
      | River crossing | 2.12 | 4.12 | line 2.53 | line 2.53 |
      | Cable stays | 0.35 | 2.35 | line 1.10 | line 1.10 |
      | Marsh | 0.53 | 2.53 | line 1.22 | line 1.22 |
      | Heavy river | 2.40 | 4.40 | line 3.23 | line 3.23 |
      | The canyon | 0.73 | 2.73 | frame 2.00 | frame 2.15 |
      | Last crossing | 0.33 | 2.33 | frame 1.60 | frame 1.77 |

      Every first crossing still comes after the result and before the run ends. On The canyon it's 0.58–0.73 s before the run stops, so on the iPad the 0.6 s puff is cut short by about 0.02 s (accepted with C2).
    - **On every reference:** the list is empty.
  - **Depth haze** on moods whose floor is 10 m or more below the road (both canyons): a gradient from clear at 1 m below the build area's bottom to the sky's bottom colour at 80% at the floor, over the far wall and banks and under every structure layer (check in play-test).
    - *Probed 2026-12-07:* scratch `node` check → ink against the hazed earth and far wall is at least 8.16:1 at 80% and 6.27:1 at 40% (`canyon-sunset`).
  - **`[Browser]`:** Heavy river's wrong attempt, in the replay at frame 210: at least one joint lies below the line and inside the free scene rectangle. The pixel at that joint's screen position is not within 40 per channel of the joint's white (`#ffffff`); `getReplay()` still reports the joint there; and `getScenery().crossings` has an entry with `edge: 'line'` and `kind: 'splash'`.
    - *Probed 2026-12-07:* scratch `m14c/below.ts heavy-river -4.4 -6.5` → on frame 210 (3.50 s) LT3 is at about (5.1, −4.8) m, and LJ1, LJ3, LT2 and LT4 between 5.1 and 5.8 m down; the result is on frame 144 and the replay ends on frame 264.
  - *Revised 2026-12-16 (M16 pier placement): for a level with a `riverbed`, the floor is the bed's deepest point (8.4 m below the road on the two rivers, never `lowered`); levels without it are unchanged (AC-M16-02). Picture baselines that show either river are re-recorded.*

### Sky, motion and parallax
- **AC-M14-21** `[Logic]` + `[Browser]` (§11; brief §3.3, §3.4, §4; decision C11). **Water and clouds move on wall-clock time; reduced motion stills them.**
  - **Motion** (from `motionClock`, check in play-test): each cloud drifts sideways at 2–4 px/s and wraps round; the water's surface is two summed sine waves (amplitude about 0.06 m, at about 1.6 and 1 radians per second), with about 14 pale shimmer triangles drifting at about 0.35 m/s.
    - *Logic:* `sceneryOf` at clock 0 and clock 10 s puts each cloud 20–40 px apart (allowing for the wrap).
  - **Wall-clock, not simulation time:** clouds and water keep moving in Build and while a test is paused. The replay's frames (`getReplay()`), `getSim()` and every other report are the same whatever the clock.
  - **Reduced motion (decision C11):** with `prefers-reduced-motion: reduce`, `reducedMotion` is true and `motionClock` stays 0, so clouds and water stand still. A change of the setting takes effect on the next frame. (M14b's floor puff becomes a short fade; M14c adds no other motion.)
  - **The test clock:** `setSceneryClock(s)` fixes `motionClock` at s seconds; `setSceneryClock(null)` lets it run. The shared browser-test setup fixes it at 0 before each test through the test hook (decision P1); the game itself never checks for an automated browser. Tests about motion set it to `null` themselves.
  - **`[Browser]`:** on First crossing, start a test and pause it. With `setSceneryClock(null)`, two reads 1 s apart: `motionClock` has advanced by 0.8–1.2 s, a cloud has moved at least 2 px, and `getSim()`'s time hasn't changed. Then with reduced motion emulated (`page.emulateMedia({ reducedMotion: 'reduce' })`): `reducedMotion` is true, `motionClock` is 0, and two reads 1 s apart give the same cloud positions.
- **AC-M14-22** `[Logic]` + `[Browser]` (§11; brief §3.4; extends AC-M13-11). **The sky, a sun, clouds and parallax, behind everything.**
  - **Sky:** a vertical gradient through the mood's three stops: the top at the canvas's top, the middle halfway down to the horizon, the bottom at the horizon and below it. The horizon (`horizonY`) is road level's screen y, or 3 m above it on the canyon moods (check in play-test).
  - **Sun:** none on `marsh-overcast`. Otherwise a 12-sided disc 26 px in radius, with a soft glow twice its size at 25% alpha, centred at 12% (`left`) or 88% (`right`) of the canvas's width and 22% of its height, fixed to the screen (check in play-test). *Revised by AC-M14-39 (2026-12-08; added 2026-12-09):* the sun is placed in the free scene rectangle by time of day and kept 8 px clear of the framed build area (`placeSun`); `sceneryOf` takes the place as `sunAt`, and without it keeps the position above.
    - Sides: morning and sunset on the left; midday, afternoon and dusk on the right.
    - This holds until M14e places it in the free scene rectangle and keeps it clear of members (rule C5). See question P4 on its colour.
  - **Clouds:** 2 at midday; 3 in the morning, afternoon, dusk and sunset; 5 when overcast. Fill and shade: `#ffffff` and `#cfe4f4` by day, `#f0a0a0` and `#a8607e` at dusk, `#f4a6a0` and `#a86a88` at sunset. Each lies in the top 40% of the canvas and is fixed to the screen apart from its drift.
    - *Probed 2026-12-07:* scratch `node` check → every cloud colour has contrast at least 3.71:1 against ink and is at least ΔE2000 22.6 from every stress colour.
  - **Parallax** (horizontal): when you pan by d CSS px, the far ridge's origin moves 0.3 d and the near ridge's 0.6 d (each within 0.5 px); terrain and the bridge move d; the sky, sun and clouds don't move. Vertically the ridges keep their horizon at `horizonY`. How the ridges scale when you zoom is checked in play-test.
  - **Draw order:** `getDrawOrder()` begins `sky`, `far`, `near`, `terrain`, then `water` (when the mood has water), `wash` (AC-M14-23) and `grid` (AC-M14-24), and every structure layer of AC-M13-11 comes after them, in its existing order.
    - *Extends AC-M13-11 (dated note added 2026-12-08):* "*Extended by AC-M14-22 (2026-12-07):* the scenery's layers come first; the order of the structure layers is unchanged."
  - **`[Browser]`:** on First crossing with the clock fixed: `sun.side` is `left` and there are 3 clouds. Drag the scene 100 px to the right with the mouse: `parallax.far` grows by 30 ± 0.5 px and `parallax.near` by 60 ± 0.5 px, while the sun and clouds don't move. In Build the draw order starts `sky, far, near, terrain, water, grid`.

### Force Analysis's wash and the grid
- **AC-M14-23** `[Logic]` + `[Browser]` (§4, §11; brief §1.6 rule C6, §7; decision C3). **Force Analysis washes the scenery, never the bridge.**
  - `wash` is `FA_WASH` (0.65) while Force Analysis is open, in both colour modes (AC-M13-16), and in the compare view's panes (M9). It's 0 in Build with Force Analysis closed, in Test mode, in the replay and in the result scene.
  - **How:** one `#ffffff` rectangle at alpha 0.65 over the whole canvas, in layer `wash`, after `water` and before every structure layer. So each scenery colour becomes `mix(c, '#ffffff', 0.65)`, as rule C6 assumes (AC-M14-18). Clouds and water are washed too.
  - **Never the bridge:** members, joints, anchors, piers, the vehicle, arrows, labels, the guide and building feedback are drawn above it, unwashed; AC-M14-04's `fa` look is unchanged.
  - **Closing Force Analysis** removes the wash on the next frame drawn.
  - **`[Browser]`:** on First crossing with the reference loaded and the clock fixed, take a sky point outside the build area and clear of the sun and clouds. Its pixel in Force Analysis is within 4 per channel of `mix(its pixel in Build, '#ffffff', 0.65)`, in both colour modes. After closing Force Analysis it's back to the Build pixel, within 2 per channel.
- **AC-M14-24** `[Logic]` + `[Browser]` (§3; decisions 7, C4, C5; check in play-test). **The grid shows where joints will land, only while you build.**
  - *Revised 2026-12-23 (M20a; the user agreed), from the build of M20a ([M20a-toolbar.md](M20a-toolbar.md)):* its test chooses the grid size from the menu (AC-M20-22). The criterion doesn't change.
  - **When:** `grid` is set only in Build with Force Analysis closed, including while you place, drag or select (on an iPad it's the only cue to the snap spacing). It's `null` in Test mode, the replay, the result scene, Force Analysis and the compare view.
  - **Where:** only inside the build area's screen rectangle (`area` is the build area).
  - **Spacing:** `step` is the smallest of 0.25, 0.5, 1, 2, 5, 10, 20 and 50 m that's at least the snap size you chose (`getEditor().gridSize`: 1, 0.5 or 0.25 m) and keeps lines at least `minPx` apart: 8 px, or 12 px when `(any-pointer: coarse)` matches. It changes on the next frame after you change the grid size (AC-M3-16).
  - **Major lines:** on whole metres when `step` is under 1 m; every 5th line when it's 1 m or more (every 5 m at a 1 m step, as today) (question P5).
  - **Look:** ink `#1e1b2e` at 12% alpha for minor lines and 20% for major ones, 1 CSS px wide and aligned to device pixels (2 device pixels on the iPad). No axis line: today's `COLOURS.axis` goes. If the lines are too faint on the iPad, 15% and 25% are the fallback (to be re-probed, not a new decision).
    - *Probed 2026-12-07:* scratch `m14c/wash65.mts` → minor lines 1.10–1.27:1 and major lines 1.16–1.51:1 against every mood's sky stops, washed ridges, far wall, earth, water and bed (today's grid: 1.18 and 1.48).
    - *Probed 2026-12-07:* arithmetic with M14a's default zooms (M13's framing approximated; *re-probed 2026-12-07 against M13b on `main`: the rail-open default zooms are unchanged, so the steps are too*) → at a 0.25 m snap: First crossing on the laptop (67.6 px/m) draws 0.25 m lines (16.9 px apart); Last crossing on the laptop (22.8 px/m) 0.5 m (11.4 px). On the iPad with touch (12 px), Last crossing (17.8 px/m) draws 1 m lines and First crossing (52.7 px/m) 0.25 m (13.2 px). At a 1 m snap every level draws 1 m lines on both.
  - **On top of the grid:** the guide (AC-M8-13), building feedback and the structure.
  - `getScene().grid.spacing` still reports the level's grid spacing (AC-M2-06).
  - **`[Browser]`:** on First crossing on the laptop, in Build: `grid.step` follows the grid-size button through 1, 0.5 and 0.25 m, and `grid` is in the draw order. Start a test: `grid` is `null` and not in the draw order; the same in Force Analysis. On the iPad viewport (touch), `grid.minPx` is 12.

### Interactions with earlier rules (which wins)
- **The hook wins over the picture:** `getSim()`, `getReplay()` and `getDrawnStructure()` positions are unchanged; only the drawing is clipped at the line.
- **Halos, rings and labels** on a member or joint below the line are hidden with it. The result scene (frame b − 1) never has anything below the line (probed: every first crossing is after the result).
- **The physics colours win** over every mood colour; the wash never touches members, the guide, arrows or labels.
- **The guide (AC-M8-13) and building feedback** are drawn above the grid.
- **Piers and pier slots** are clipped like members, so they stand in the water.
- **The compare view (M9):** each pane draws its own level's scenery at its own camera, washed, with no grid and no crossings.
- **An unstable design in Force Analysis** (drawn in the Build look, AC-M14-04) still gets the wash, since Force Analysis is open.
- **Reduced motion** stops only clouds and water (and M14b's effects); the simulation, the replay and the hook's reports are unaffected.
- **Touch (M12):** no DOM control changes, so the 44 × 44 px rule and AC-M13-03 hold. Parallax follows a touch pan as it does a mouse pan. The grid uses the 12 px threshold under a coarse pointer.
- **Portrait on the iPad** may need panning but mustn't break: the scenery fills a canvas of any shape, and the sun's fractions still apply.

### Earlier criteria this revises, and tests likely to need updating
Each extended criterion gets a dated note, "Extended by AC-M14-NN (2026-12-07)", once this file is approved. The test list is from searching `tests/` on this branch; M13's changes may move some lines.

| Change | Old criteria | Tests likely to need updating |
|---|---|---|
| Scenery layers first in `getDrawOrder()` (AC-M14-22) | AC-M13-11 (extended; its order of structure layers is unchanged) | none expected: `tests/acceptance/m13/run-scene.spec.ts` checks the relative order of `road-members`, `vehicles` and `web-members` only |
| The scenery note in `validate-levels` (AC-M14-19) | AC-M10-13 (extended: one more note line per level) | none expected: `tests/acceptance/m10/validate-levels.test.ts` matches every check line against `^ {2}[✓!✗·] \S`, and `tests/unit/validation/validate.test.ts` still finds the calibration note last |
| The background from the mood; `drawScene` becomes `drawScenery`; the grid only in Build, inside the build area (AC-M14-19 to 24) | none (AC-M2-06 and AC-M3-16 keep their wording) | `tests/integration/renderer.test.ts` (fills of `COLOURS.sky`, `earth` and `grass`, and 1 m grid lines across the whole view: a dated update); `tests/unit/render/grid.test.ts` (the new step list and majors; its current cases still pass, read from the code); `tests/integration/explain-render.test.ts` if it records the compare pane's scene calls |
| Moving clouds and water (AC-M14-21) | none | none if question P1 is agreed. Otherwise the before-and-after pixel comparisons in `tests/acceptance/m08/guide.spec.ts` (around lines 270–300), `tests/acceptance/m09/why.spec.ts` (193–197) and `tests/acceptance/m09/pier-select.spec.ts` (95–101) need `setSceneryClock(0)` |
| Things below the line hidden (AC-M14-20) | none (AC-M5-23, AC-M7-10 and AC-M13-13 keep their wording; the hook is unchanged) | none found |

### What M14c exposes for M14b
- `lineCrossings` and `getScenery().crossings`: which joint or vehicle, on which frame, where, at which edge (`line` or `frame`), and splash or dust.
- The floor's bed and water colours, and each bank's `fill` (dust, splash and decision 8's anchor puff in the bank's earth).
- `reducedMotion`, `clipY` (so effects can be hidden below the line too) and `wash` (effects are off in Force Analysis).

### Dependencies
- **M13:** the free scene rectangle and framing (AC-M13-01, 02) decide where the frame's bottom edge lies; the play-on (AC-M13-12) and the result scene (AC-M13-13) bound when wreckage can cross; `getDrawOrder()` (AC-M13-11) gains layer names; both colour modes (AC-M13-16) get the wash. The framing numbers were re-probed against M13b on `main` (2026-12-07).
- **M14a:** the clip applies to `drawnStructure`'s members, joints, anchors and piers; AC-M14-05's soil plate and rock footing sit on mood earths (probed in pass 1: they read by their ink outline); `contrastRatio` and `deltaE2000` are reused, and `mix` joins them.
- **M14b:** draws the splash and dust from the crossings. Until then, wreckage just disappears at the line or the frame's edge.
- **M14d:** caches what M14c draws; **M14e:** moves the sun and adds rule C5.

### Implementation tests expected
- **Unit:** `mix`, `bridgeBand`, `soilCap`, `moodOf`, `groundOf` (a soil anchor on a high-rock corner), `floorOf` (lowered and not), `lineCrossings` (a joint that crosses the frame's edge first, one that crosses the line first, each once), the grid's step list and majors.
- **Integration** (recording canvas): `drawScenery` draws the layers in order and agrees with `sceneryOf`; the clip is set before the first structure layer; the wash rectangle at alpha 0.65 in Force Analysis; the compare panes draw washed scenery with no grid.
- **E2E:** none new. WF-01 (editing) and WF-12 (tablet) run unchanged, as a check that building still works over the new scenery.

### Manual sign-off
Use the laptop and then the iPad (landscape), and look out for the following.
- [ ] Each of the ten levels has its own mood, and it looks right; the stress colours read at a glance in Test mode in every one.
- [ ] A green grass cap beside a green "ok" member in Test mode doesn't blur. With Chrome's DevTools set to emulate deuteranopia (Rendering, "Emulate vision deficiencies"), ok green still stands out from the brown earth.
- [ ] Soft ground, Marsh and Last crossing's banks look muddier than rock; the high rock on Cable stays, Marsh and the canyons reads as columns.
- [ ] Wreckage vanishes cleanly into the water or off the bottom of the scene. On The canyon, on the iPad, the loss still reads, with no extra wait (decisions C2 and C10).
- [ ] With Force Analysis open, the scene is still recognisable on the iPad (in daylight too), and the ramp colours read.
- [ ] The grid is visible on the iPad, over the pale ridges and the far wall; it helps you place joints at 0.25 m; and it doesn't compete with the bridge.
- [ ] The sun never sits behind the bridge in a distracting way (until M14e moves it).
- [ ] Clouds and water move gently; with reduced motion on, nothing drifts.
- [ ] Panning shows depth without the background "swimming".
- [ ] Nothing feels slow on the iPad. If it does, M14d's cache moves forward (decision C9).

*CI time budget:* about 0.5 minutes of new tests: seven browser tests (AC-M14-19 to 24), about 15 s in all, and logic tests of about 10 s (the colour rules, and the ten wrong attempts and ten references run to the end of their play-on). No acceptance job goes near 20 minutes. *Revised 2026-12-07 (measured when the tests were written; the user agreed): was about 3.5 minutes, six browser tests at 20–30 s each and logic tests of about 15 s.*

### Questions for you on M14c (pass 2)
Numbered so you can answer in one message. (play) marks a choice you'll see.
**M14c pass 2 decisions (approved 2026-12-07):** **P1: option A**, not the draft's recommendation: the shared browser-test setup freezes the scenery clock at 0 through the test hook before each test, so the game behaves the same under test as for a player; tests about motion unfreeze it. **P2 to P6 as recommended:** horizon trees tinted 30% towards the sky and included in the C1 and C3 checks; the puff's bottom edge is the free scene rectangle's bottom; dusk and sunset suns keep the brief's colours (checked under M14e's rule C5 and in play-test); major grid lines every 5 m at a 1 m snap; a build area below the banks lowers the floor and `validate-levels` warns `floor-lowered`.

- **P1. Should the scenery's clock start frozen in automated browsers?** Moving clouds and water could make existing before-and-after pixel tests flaky. Recommended: yes, frozen at 0 whenever `navigator.webdriver` is true, and the motion test lets it run with `setSceneryClock(null)`. Alternatives: each pixel test freezes it itself (about four existing tests change); or no freezing.
- **P2. Horizon trees (play).** They sit at road level, behind the bridge, but the brief leaves them out of rule C3's band; at its 25% tint `river-morning`'s are 14.8 from ok green. Recommended: tint all horizon trees 30% towards the sky's bottom colour and check them under rules C1 and C3 (lowest 16.2). Alternatives: keep 25% and leave them unchecked (play-test only); or nudge only `river-morning`'s.
- **P3. Which "bottom of the frame" fires the puff? (play)** Recommended: the free scene rectangle's bottom edge, so wreckage that slides under the replay bar puffs at the bar's edge, where you can see it. Alternative: the canvas's bottom, which in the replay is hidden under the bar.
- **P4. The dusk and sunset suns (play).** `#ffc890` and `#ffd09a` are ΔE2000 13.6 from the warn amber, under rule C3's 15. Recommended: keep the brief's colours, with M14c's fixed upper corner, a play-test check, and M14e's rule C5 keeping the sun clear of members. Alternative: lighten both 20% towards white now (15.7 and 16.3) and add the sun to the rule C3 check.
- **P5. Major grid lines at a 1 m snap (play).** Decision C5 puts majors on whole metres, but at a 1 m snap every line is a whole metre. Recommended: every 5th line is major at steps of 1 m or more (every 5 m, as today). Alternative: every line major at a 1 m snap (no minor lines).
- **P6. A level whose build area reaches below its banks' bottom.** None of the ten does. Recommended: the drawn floor drops so the water stays at least 0.25 m below where you can build, and `validate-levels` warns (`floor-lowered`). Alternatives: make it a validation error; or do nothing (members built there would be hidden).

### Probe results (M14c, pass 1, 2026-12-07)
Pass 2's probes are with the criteria above; these are pass 1's, kept for the record.
- *Probed 2026-12-07:* `node -e` over `src/levels/*.json` → every bank is a rectangle; the lowest bank point is −6 m on eight levels and −14 m on The canyon and Last crossing (the brief's "14 m down"). The level files have no floor or water field, so the floor's y comes from the banks and its kind and depth from the mood. High rock (banks above road level): Cable stays (to 3 m), Marsh (to 5 m), The canyon and Last crossing (to 8 m). Soil anchors: Soft ground, Marsh (A1, A2) and Last crossing (A1, A2); on Last crossing A1 at (0, 0) also touches the high rock column, so "high rock" must be decided before "soil" (decision C8).
- *Probed 2026-12-07:* scratch `m14c/lines.ts` (each level's `--wrong` fixture, with AC-M13-12's 2 s play-on; line = floor + the brief's depth: stream and marsh 0.5 m, river and white water 1.6 m, ditch 0.3 m *(a design choice, AC-M14-17)*, scree and canyon dry; pass 2 gives the scree a 0.1 m trickle):

  | Level | Line (m) | Result (s) | Run ends (s) | First joint below line (s) | Joints below | Vehicle below line (s) |
  |---|---|---|---|---|---|---|
  | First crossing | −5.5 | 0.55 | 2.55 | 1.32 | 2 of 7 | – |
  | Wider gap | −5.5 | 0.70 | 2.70 | 1.32 | 7 of 15 | – |
  | Stronger stuff | −6 | 1.93 | 3.93 | 2.80 | 8 of 15 | 2.90 |
  | Soft ground | −5.7 | 2.00 | 4.00 | 2.25 | 9 of 9 | 2.85 |
  | River crossing | −4.4 | 2.12 | 4.12 | 2.53 | 15 of 17 | 2.88 |
  | Cable stays | −4.4 | 0.35 | 2.35 | 1.10 | 13 of 19 | – |
  | Marsh | −5.5 | 0.53 | 2.53 | 1.22 | 17 of 19 | – |
  | Heavy river | −4.4 | 2.40 | 4.40 | 3.23 | 9 of 21 | 3.33 |
  | The canyon | −14 | 0.73 | 2.73 | **2.57** | 6 of 27 | – |
  | Last crossing | −14 | 0.33 | 2.33 | 1.88 | 20 of 31 | – |

  Every wrong attempt reaches its line inside the play-on, but on The canyon only **0.16 s** before the run stops (Last crossing 0.45 s). The same script over the ten references: no joint or vehicle ever goes below −2 m, so nothing crosses on a win. Every build area's bottom (−1 to −6 m) is above its line, so nothing you can build sits below it.
- *Probed 2026-12-07:* scratch `m14c/frame.ts` (M13's framing approximated as in M14a's `zoom.ts`: free rectangles 980 × 704 and 1280 × 704 on the laptop, 764 × 664 and 1024 × 664 on the iPad) → the line is in view on River crossing, Cable stays, Marsh and Heavy river on every viewport. On First crossing, Wider gap, Stronger stuff and Soft ground it's 0.3–0.7 m below the frame on some viewports. On The canyon it's 0.9–6.3 m below; on Last crossing 0.1–3.7 m below, except on the iPad with the rail open, where it's just in view.
- *Probed 2026-12-07:* scratch `m14c/moods.mjs` (WCAG and CIEDE2000 over the brief's §2 table) → **rule C1** lowest 3.09:1 (Last crossing, sky top), then Heavy river 3.46; **rule C3** lowest 16.9 (The canyon, danger against the earth). Both match the brief.
- *Probed 2026-12-07:* scratch `m14c/wash.mjs` → **rule C6 fails at the brief's 55% wash** once the ramps are sampled every 1%: 2.96:1 on Last crossing at 76% along the tension ramp (`#3368aa`), and 2.96 on compression; at 5% steps it passes by only 0.02. The brief's "4.08:1" only checked the ramps' ends. Worst case at 60% wash 3.08; at 65% 3.21; at 70% 3.34. The darkest overloaded colours are 1.0:1 against ink, so they rely on the washed background.
- *Probed 2026-12-07:* `m14c/moods.mjs`, the grid against the sky stops, washed ridges and far wall of each mood → white at 35%: 1.03–1.31:1 on pale skies (invisible) up to 2.01 on Last crossing; ink at 12%: 1.14–1.27; ink at 20%: 1.26–1.51. Today's grid on today's sky: minor 1.18, major 1.48.
- *Probed 2026-12-07:* scratch `m14c/props.mjs` → many of the brief's vegetation and cap colours are within ΔE2000 15 of a reserved colour: cactus `#4f9a4a` 2.4 from ok green, quarry leaf `#5aa04a` 2.7, dusk grass cap `#5f9a52` 4.3, alpine leaf 4.6, 8 leaf and cactus colours 6–11 from the reaction arrows' `#2e7d32`, hay 14.2 from warn, boulder strata 6.2 from slack. So the brief's §6 item 6 can't pass as written (decision C6).
- *Probed 2026-12-07:* `m14c/moods.mjs` → the soil plate `#b07a46` against the soil levels' earths: 1.16:1 (Soft ground), 1.10 (Marsh), 1.03 (Last crossing), ΔE 6–8; the rock footing against Stronger stuff's granite 1.23:1, ΔE 5.5. M14a's ink outline carries them (check in play-test).
- *Read from the code:* the grid is drawn at `scene.gridSpacing` (`src/render/renderer.ts`), not at the snap size you pick (`GRID_SIZES = [1, 0.5, 0.25]`, `src/ui/builder.ts`); there's no reduced-motion check in `src/` yet; `tests/integration/renderer.test.ts` checks `COLOURS.sky` and `COLOURS.earth` fills, and will need a dated update.

### Pass 1 questions as asked (answered above)
- **C1. Who draws the splash and the dust?** Recommended: M14c hides what goes below the line and lists each crossing (`lineCrossings`); M14b draws the splash and dust under its effect rules (seeded, simulation time, off in Force Analysis, reduced motion). Alternatives: M14c draws a simple splash and puff now and M14b restyles them (some work done twice); or M14c builds the effect rules early to draw them.
- **C2. The hold before the result on deep floors (play).** Recommended: on levels whose floor is 10 m or more below the road (The canyon, Last crossing), the play-on after a loss is 3 s instead of 2 s, so the puff (0.6 s, starting 1.84 s after the result on The canyon) shows in the run and the replay. It revises AC-M13-12 there (`frameCount === resultFrame + 181`), and goes in the slice that draws the puff. Alternatives: 2.5 s (only 0.06 s to spare on The canyon's wrong attempt); the result panel waits 0.5 s of wall-clock while only the puff finishes (the replay unchanged, so its puff is cut off); no hold.
- **C3. How strong is Force Analysis's wash? (play)** Recommended: 65% towards white (rule C6's worst case 3.21:1 at 1% steps). Alternatives: the brief's 55% (fails, 2.96:1); 60% (3.08, little room for a new mood); 55% with rule C6's threshold lowered to 2.9.
- **C4. The grid's colour (play).** Recommended: ink `#1e1b2e` at 12% for minor lines and 20% for major ones (1.14–1.51:1 on every mood, like today's 1.18 and 1.48). Alternatives: white at 35% (the design check's worry is right: 1.03:1 on pale skies, 2.0 at sunset); a colour per mood.
- **C5. The grid's spacing (play).** Recommended: the snap size you chose (1, 0.5 or 0.25 m), with lines thinned to every 2nd or 5th when closer than 8 px, so the grid shows where joints will land. Alternatives: the level's grid spacing, as today.
- **C6. Green props and grass caps near the stress green.** Recommended: keep the brief's colours, and make the rule geometric: a prop whose colour is within ΔE2000 15 of a reserved colour stands at least 0.5 m outside the build area (brief §3.5); the grass cap is part of the bank and its outline carries it (check in play-test). Alternatives: recolour vegetation and caps to pass ΔE2000 15 everywhere (duller, bluer greens); test brief §6 item 6 as written (it fails).
- **C7. Mood names and the default.** Recommended: descriptive IDs (`meadow-morning`, `meadow-midday`, `quarry-midday`, `farmland-afternoon`, `river-morning`, `alpine-afternoon`, `marsh-overcast`, `river-dusk`, `canyon-midday`, `canyon-sunset`); every bundled level names one; a level without one gets, in order: a floor 10 m or more down → `canyon-midday`; a soil anchor → `farmland-afternoon`; a pier slot → `river-morning`; high rock → `alpine-afternoon`; else `meadow-morning`. Alternatives: always `meadow-morning`; IDs by level number.
- **C8. Soil or rock banks.** Recommended: worked out from the level, not a new field: a bank whose top is above road level is high rock; otherwise a bank with a soil anchor on its edge is soil; otherwise rock. Alternatives: a `ground` field on each bank in the level file.
- **C9. Speed before M14d.** Recommended: M14c draws the scenery every frame with no cache; if the M14c play-test feels slow on the iPad, the cache (decision 5) moves forward from M14d. Alternatives: build the cache in M14c now and leave only its tests to M14d.
- **C10. Floors just below the frame on starter levels (play).** Recommended: keep the brief's depths (the floor at the banks' bottom); a crossing below the frame is reported `belowFrame`, and M14b shows its splash or puff at the bottom edge, as for the canyon. Alternatives: shallower drawn floors (for example the floor at 5 m down), so the line is in view on every viewport (a drawing-only change; the banks stay as they are).

---

## M14b: vehicles and effects (Approved 2026-12-07)
**Approved 2026-12-07** by the user, with Q1 to Q4 answered as recommended: (Q1) breaks are never skipped, and with 16 or more alive a new break draws 3 splinters instead of 6 to 10; (Q2) at the frame's bottom edge on a water level, foam-coloured droplets rise from the edge, no ripple; (Q3) re-probe the flag's cloth once M13b is merged, and if it's still cut, M13 or M14e frames at least 30 px clear to the right of the pole; (Q4) the heavy truck's exhaust stops at 2.6 m and its crate at about 2.4 m (check in play-test). Numbers marked *Re-probe once M13b is built* stay provisional; the tests wait for M13b, like M14a's and M14c's. *Re-probed 2026-12-07 against M13b on `main`* (the user agreed to the new numbers and to Q3's 30 px going to M14e).

Built third, after M14c and after all of M13. Decisions are numbered B1 to B9; new questions from pass 2 are Q1 to Q4 (below). The IDs AC-M14-09 to 16 are kept from the old outline; 14 to 16 change topic (the splash and dust are new to M14b since decision C1, so the colour rules join AC-M14-09).

**M14b decisions answered 2026-12-07** (the user; design check in `docs/design/m14b-pass1-check.md`; mock-ups F and G in `docs/design/mockups/`):
- **B1:** one slice of 8 criteria (AC-M14-09 to 16).
- **B2 (as recommended):** no vehicle bounce. The flag waves on every win. Confetti bursts up and back from the flag and stays inside the frame; if the flag is out of view, it bursts from the frame's top-right corner. **No confetti on an over-budget win** (decision 4), so the cheer never contradicts "Not passed" on the panel.
- **B3 (the vehicles' look, from mock-ups F and G):** the car and heavy truck use **option C patterns**: the car pink with dots `#f27fb8`, the heavy truck teal with diagonal hatching `#0b827e` on its crate. The **truck uses two-tone faces**: base `#8b5cf6` lit, −8% `#8055e2` shaded, no pattern; it keeps its cream cab and the convoy's roundels. **Rule C4:** ΔE2000 ≥ 18 against brief §1.1's table, M14a's material fills and the road's guide dash; ≥ 15 against the building-feedback colours; ≥ 20 between types. A colour-blind check is added (Machado deuteranopia and protanopia: car and heavy truck stay apart by pattern and shape). The truck stays violet.
- **Sizes (drawing only; the physics keeps `BODY_TOP` 1 m):** the **car about 2.0 m tall** (a small, bubbly van shape, still 3.65 m long); the **truck and heavy truck both 2.6 m tall** (the heavy truck keeps its 7.25 m length, three axles, crate and exhaust). These revise brief §3.9 (car 1.65 m, heavy truck 3.1 m).
- **No see-through web and no halo:** vehicles stay drawn plainly behind the web members (AC-M13-11 unchanged).
- **B4 (as recommended, with the guard):** effects over the bridge use fixed colours, checked at ΔE2000 ≥ 15 against the colours on screen when effects play. Ground effects (anchor puff, floor dust, splash) take the mood's colours, unchecked, but are drawn at **at most 60% alpha** and **fade within 0.3 s where they lie over a member**. `river-dusk` is play-tested first.
- **B5:** break and anchor effects have **their own limit and are never dropped**. Splashes and puffs are **merged** (less than 1 m and 0.25 s apart) and **capped at 12** alive at once.
- **B6 (as recommended):** an effect is worked out from the frame shown; "under 1 s" is **simulation time** (slow motion stretches it).
- **B7:** **the end joint's ring pop only, no member growth.** It plays only on members you place (not undo, redo, load or the test hook), and tests see it finished.
- **B8 (as recommended):** reduced motion as below; play-test with iPadOS's Reduce Motion on; the result panel carries the win without confetti.
- **B9:** opaque in Test mode; 40% in Force Analysis and the compare view; ghosts at 40% with a dashed ink outline. Play-test a heavy truck behind a dense truss, and ghosts in the compare view.
- **Extras agreed:** effect priority (break and anchor first, confetti last); the replay shows the same puffs at the very start (Last crossing, Wider gap; first shown on frame 1, probed below); confetti never intercepts pointer events over the result panel.

**Scope.** On the canvas only: each vehicle's look (car, truck, heavy truck, the convoy's numbered trucks) in every look (Test mode, the replay and its ghosts, the result scene, Force Analysis and its worst-case ghost, the compare view); the effects: the snap's ring pop, the break (splinters and a puff), a soil anchor's pull-out puff (decision 8), the splash and dust where wreckage crosses M14c's floor line or the frame's bottom edge (decision C1), and the win (the flag waves; confetti on a pass). The rules every effect follows: worked out from the frame shown, never physics, off in Force Analysis and the compare view, gentler with reduced motion.

**Out of M14b:** the brief's nice-to-haves (pier drop, wheel dust, ambient life, camera shake: backlog, decision 15); headlights at dusk; the vehicle bounce (B2); the member growth and the snap target's pulse (B7); the stars popping in on the result panel (M14e); the scenery cache and frame-time tests (M14d); any hold before the result (none, decision C2). Nothing in the physics, the hook's existing reports, the level files or saved progress changes, so older progress and designs load as before. The brief's "wreckage sinks and fades over 1.5 s" and "comes to rest on the floor" are covered by M14c's clip at the line (the physics has no floor).

### Conventions (M14b)
These fix the interfaces the tests rely on. The full contract will be in the header of `tests/support/hook-m14.ts`, with M14a's and M14c's.

- **Vehicle looks** (`src/render/vehicle-looks.ts`, new, DOM-free; colours and sizes are data):
  ```
  VehicleLook = {
    body: string;                                   // the body colour of rule C4
    pattern: { kind: 'dots' | 'two-tone' | 'hatch'; colour: string };   // truck: its shaded face
    trim: '#fff4e0'; windows: '#9fe6ff'; wheel: '#2a2738'; hub: '#e8e6f0';   // brief §1.4, not checked by C4
    lengthM: number; heightM: number;               // the drawn body; see AC-M14-10
    frontOverhangM: number;                         // front of the body ahead of the front axle
    wheelRadiusM: number;
  }
  VEHICLE_LOOKS: Record<VehicleId, VehicleLook>
  ```
  - `drawnVehicles(game, camera, look): DrawnVehicle[]` says what `drawVehicle` draws this frame, and `drawVehicle` draws from it, as `drawnStructure` works (M14a). The compare view's panes call it too.
  - A combined static vehicle (Force Analysis's convoy, one vehicle with four axles, AC-M5-21) is split back into its trucks by `choiceVehicles`: the first two wheels are Truck 1 (leading), the next two Truck 2.
  ```
  DrawnVehicle = {
    index: number;                    // order in getSim().vehicles (or the ghosts', or the static load's trucks)
    type: VehicleId;
    number: 1 | 2 | null;             // the convoy's roundel; null for a single vehicle
    look: 'test' | 'ghost' | 'fa' | 'compare';
    body: string; pattern: { kind; colour }; alpha: number;
    outline: { colour: string; width: number; dash: number[] };
    wheels: { contact: Vec2; centre: Vec2; radius: number }[];   // CSS px; contact = the reported wheel point
    tilt: number;                     // radians on screen, from the rear wheel to the front wheel
    box: [Vec2, Vec2, Vec2, Vec2];    // rear-bottom, front-bottom, front-top, rear-top, CSS px
  }
  ```
- **Effects** (`src/render/effects.ts`, new, DOM-free):
  - `effectsAt(run, frame, view): Effect[]`, a pure function. `run` holds the run's or the replay's frames up to `frame` (`ReplayFrame`, M7), its member, node and support IDs, the crossings (`lineCrossings`, M14c), the win (frame and `passed`) and the goal flag's place, and the mood's colours (foam, bed, each bank's fill). `view` holds the camera, the free scene rectangle (`getLayout().freeRect`), `clipY` and `reducedMotion`.
  - **The exact shapes** of `EffectRun`, `EffectView`, `Effect`, `SnapPlacement` and `DrawnVehicle`, and the meanings the criteria leave open (an effect is alive while its age is under its duration; angles are screen `atan2` from the rear wheel to the front; `Effect.at` in metres and `box` in CSS px; `merged` may or may not repeat `source`), are those in the header of `tests/support/hook-m14b.ts`. That header is the contract. *Revised 2026-12-07 (the test-writer fixed the shapes; the user agreed).*
  - `snapEffects(placements, clock, view): Effect[]` for the ring pop in Build, on the scenery clock (M14c's `motionClock`).
  - Each effect is seeded from its source ID and its start frame (a small seeded generator in `effects.ts`; `Math.random` is never used).
  ```
  Effect = {
    kind: 'break' | 'anchor-puff' | 'splash' | 'dust' | 'flag' | 'confetti' | 'snap';
    source: string;                   // member, anchor or joint ID, 'vehicle N', or 'flag'
    merged: string[];                 // splash and dust: every joint or vehicle merged into it; else []
    startFrame: number | null;        // the simulation frame it began on; null for the snap
    age: number; duration: number;    // seconds: simulation time, or the scenery clock for the snap
    at: Vec2;                         // metres
    edge: 'line' | 'frame' | null;    // splash and dust only
    particles: number;                // splinters, droplets, blobs or confetti pieces drawn this frame
    colours: string[];
    alpha: number;                    // the highest alpha of any part this frame
    box: Bounds;                      // CSS px: everything the effect draws this frame
    scale: number;                    // the snap's ring: 1.25 → 1; else 1
  }
  ```
  - **Durations** (simulation time): break 0.6 s (its puff 0.3 s); anchor puff, splash and dust 0.6 s, or 0.3 s over a member (AC-M14-16); flag and confetti 0.8 s; the snap 0.12 s on the scenery clock.
  - **Priority** (the design check's flag 1): `getEffects()` lists effects in the order break, anchor-puff, splash, dust, flag, confetti, snap, then by start frame. They're drawn in the reverse order, so a break is on top and confetti underneath.
- **Test hook:**
  - `getDrawnVehicles(): DrawnVehicle[]` and `getEffects(): Effect[]`, both for the last frame drawn on the main canvas.
  - `getDrawOrder()` (AC-M13-11) gains the layer name `effects`, after `joints` and `anchors` and before `guide`, `feedback` and `labels`. It's listed only on frames that draw an effect (M14c's rule).
  - `getSim()`, `getReplay()`, `getAnalysis()` and every other report are unchanged.
- **Clip:** the `effects` layer is drawn only above `clipY` (M14c), like every structure layer. Splashes rise above the line; nothing is drawn below it.
- **Reduced motion:** M14c's `reducedMotion` (`prefers-reduced-motion: reduce`).
- **Fixtures** (probed below): each level's M11 wrong attempt (`--wrong`) and reference; Soft ground's wrong attempt in the replay at frame 144 (a truck falling, tilted 17°); Heavy river's wrong attempt in the replay at frames 141 (the first break) and 210 (splashes); Last crossing's wrong attempt at replay frame 1 (a break and both soil anchors); Wider gap's wrong attempt (a rock roller released, no puff); Last crossing's reference (the convoy); First crossing's reference (a pass); an over-budget copy of First crossing, `m14b-over-budget.json` (budget $1,500, stars $1,200 and $900), written with the tests.
- **Framing:** numbers that depend on M13's layout (where the frame's edges lie, the zoom, the crossings) were first probed on M13b's build branch (`claude/bridge-m13b-build` at `9f868c9`) and *re-probed 2026-12-07 against M13b on `main`* (in Test mode the left rail is hidden, so a run's framing is the same with the rail open or closed). AC-M13-11's draw order is M13d, not built yet.

### Vehicles
- **AC-M14-09** `[Logic]` (§11; brief §1.4, §1.6 rule C4, §4, §6 items 5 and 6; decisions B3, B4). **Each vehicle type has its own colours, and effects stay off the physics colours.**
  - `VEHICLE_LOOKS` holds exactly:

    | Type | Body | Pattern |
    |---|---|---|
    | `car` | `#ec4899` | `dots`, `#f27fb8` |
    | `truck` | `#8b5cf6` (lit face) | `two-tone`, `#8055e2` (shaded face) |
    | `heavy-truck` | `#0e9f9a` | `hatch`, `#0b827e` (on the crate) |

    and every type's trim, windows, wheel and hub are brief §1.4's.
  - **Rule C4**, for each type's body and pattern colour (the test reads the palette, not a copy; ramps sampled every 1%):
    - ΔE2000 ≥ 18 from every colour in brief §1.1's table, every `MATERIAL_LOOKS` fill and the road's guide dash `#7a8090`;
    - ΔE2000 ≥ 15 from every building-feedback colour (snap target, hover, invalid, reaction, member and load arrows);
    - ΔE2000 ≥ 20 between any colour of one type and any colour of another.
    - *Probed 2026-12-07:* scratch `m14b/p3.mjs` (CIEDE2000) → against §1.1, the fills and the dash: car body 20.1 and dots 20.7 (compression ramp), truck lit 18.5 and shaded 18.2 (tension ramp), heavy truck body 22.8 and hatch 23.4 (the guide dash). Against building feedback: lowest heavy body 16.5 (snap target), truck shaded 16.9 (member arrows). Between types: car–truck 25.4, truck–heavy truck 36.5, car–heavy truck 51.3.
  - **Colour-blind check:** with each colour passed through Machado's full deuteranopia and protanopia matrices (on linear RGB), any pair of types less than ΔE2000 20 apart differs in `pattern.kind` and by at least 1.5 m in `lengthM`. (Every pair does both: dots, two-tone and hatch; 3.65, 5.75 and 7.25 m.)
    - *Probed 2026-12-07:* `p3.mjs` → deuteranopia: car–heavy truck **8.2**, truck–heavy truck 19.7, car–truck 28.5; protanopia: car–heavy truck **11.6**, car–truck 12.6, truck–heavy truck 23.4. So the colours alone don't keep the car and heavy truck apart, as mock-up F found; the pattern and shape do.
  - **Effect colours** (decision B4), checked at ΔE2000 ≥ 15 against what's on screen when effects play (ok, warn, danger, broken and highlight; effects are off in Force Analysis, so the ramps don't meet them):
    - confetti: pink `#ec4899`, violet `#8b5cf6`, teal `#0e9f9a`, grape `#5a2d82`, cream `#fff4e0`, white `#ffffff`;
    - the break puff: cream `#fff4e0`;
    - splinters are the broken colour `#8d6e63` on purpose;
    - ground effects take the mood's colours, unchecked: the splash in `floor.water.foam`, floor dust in `floor.bed`, the anchor puff in its bank's `fill` (M14c).
    - *Probed 2026-12-07:* `p3.mjs` → confetti lowest 21.6 (cream against highlight), then teal 22.9 (ok), pink 23.9 (danger). Pass 1's `palette.mjs`: the mood colours go as low as 6.4 (`river-dusk` earth against broken), which is why they're unchecked and held to 60% alpha (AC-M14-16).
  - Trim, windows, wheels, hubs and the exhaust are small details, not checked by rule C4 (pass 1: 5.9–15.8 from reserved colours).
- **AC-M14-10** `[Logic]` + `[Browser]` (§5, §7.2, §11; brief §3.9 as revised; decision B3; extends AC-M5-21). **Each vehicle is drawn as its type, on its wheels.**
  - *Revised 2026-12-31 (M33; the user agreed), [M33-all-the-forces.md](M33-all-the-forces.md):* the load cases read Just its own weight, Vehicle in one place and Whole crossing (AC-M33-01).
  - **Sizes** (revising brief §3.9; drawing only, the physics' `BODY_TOP` stays 1 m):

    | Type | `lengthM` | `heightM` | `frontOverhangM` | `wheelRadiusM` | Shape (check in play-test) |
    |---|---|---|---|---|---|
    | `car` | 3.65 | 2.0 | 0.7 | 0.36 | a small, bubbly van; dots over the body |
    | `truck` | 5.75 | 2.6 | 0.75 | 0.48 | a box trailer in two-tone faces with a cream stripe; a cream cab with a sloped nose |
    | `heavy-truck` | 7.25 | 2.6 | 0.75 | 0.5 | a teal cab and flatbed; a hatched crate; an exhaust stack; three axles |

    - The wheel radii and overhangs are mock-up G's; the heavy truck's crate and exhaust are lowered to fit 2.6 m.
    - *Read from the code:* `VEHICLES` (`src/core/vehicles.ts`) puts the axles at 0 and 2.5 m (car), 0 and 4 m (truck), 0, 4 and 5.5 m (heavy truck), so the rear overhangs are 0.45, 1.0 and 1.0 m.
  - **Wheels where the physics puts them:** for each wheel k, `contact` is `camera.worldToScreen` of the reported wheel point (the replay's wheel points on that frame, which a paused Test-mode frame shares, or `getAnalysis().vehicle.wheels` in Force Analysis) within 0.5 px. *Revised 2026-12-07 (`getSim().vehicles` holds only names, so the tests read the replay's wheels; the user agreed): was "`getSim().vehicles[i].wheels[k]`, or the replay's on that frame, or `getAnalysis().vehicle.wheels`".* `centre` is `wheelRadiusM × zoom` from `contact`, square to the line from the rear wheel to the front wheel, on the body's side.
  - **The body tilts with the wheels:** `tilt` is the screen angle from the rear wheel's contact to the front wheel's; the box's bottom edge runs along it (within 0.01 rad) through the contacts. The box is `lengthM × zoom` long and `heightM × zoom` tall (each within 1 px), starting `frontOverhangM` ahead of the front wheel. Everything the vehicle draws (body, cab, crate, exhaust, wheels, roundel) lies inside the box plus 2 px.
    - *Probed 2026-12-07:* scratch `m14b/tilt.ts` → Soft ground's wrong attempt: the truck is falling from frame 120, tilted 17° nose up, its lowest wheel 2.96 m below the road at frame 144 (the line is 5.7 m down). The canyon's: the heavy truck hangs at −4° from frame 48.
  - **The convoy** (two trucks): `number` is 1 on the leading truck (`index` 0) and 2 on the other, in Test mode, the replay, the result scene and Force Analysis. The roundel is cream with an ink numeral, on the trailer, at least 7 px in radius (check in play-test). In Force Analysis the four-axle static load is drawn as two trucks.
    - *Probed 2026-12-07:* scratch `m14b/gap.ts` → on Last crossing's reference the trucks keep 3.00 m from one's rear axle to the next one's front axle, so the drawn bodies are 1.25 m apart. On the wrong attempt they fall together (gap 0 m), and the wreckage may overlap.
  - **`[Browser]`:** on Last crossing with the reference, start a test and pause after about 1 s. `getDrawnVehicles()` has two `truck`s, numbered 1 (index 0) and 2, `look: 'test'`; each wheel's `contact` matches `getSim()` within 0.5 px, using `getCamera()`; each box is 5.75 m × 2.6 m at the camera's zoom, within 1 px. Open Force Analysis on Vehicle at position: two trucks, numbered 1 and 2, `look: 'fa'`, on the four wheels of `getAnalysis().vehicle`. Then Soft ground's wrong attempt in the replay at frame 144: the truck's `tilt` is within 0.01 rad of the angle between its replay wheels, and its box's bottom edge runs along it.
- **AC-M14-11** `[Browser]` (§4, §5, §9.1; decision B9; extends AC-M13-11 and AC-M7-10). **The vehicle in every look, always behind the web members.**
  - *Revised 2026-12-31 (M33; the user agreed), [M33-all-the-forces.md](M33-all-the-forces.md):* the load cases read Just its own weight, Vehicle in one place and Whole crossing (AC-M33-01).
  - **Each look:**

    | Where | `look` | `alpha` | `outline` |
    |---|---|---|---|
    | Test mode, the replay, the result scene | `test` | 1 | ink `#1e1b2e`, 2.5 px, solid |
    | Force Analysis, Vehicle at position | `fa` | 0.4 | ink, 2.5 px, solid |
    | Force Analysis, Worst case (the critical position) | `ghost` | 0.4 | ink, 2 px, dash `[5, 4]` |
    | The replay's ghosts at the moment of failure (AC-M7-10) | `ghost` | 0.4 | ink, 2 px, dash `[5, 4]` |
    | The compare view's panes | `compare` | 0.4 | ink, 2.5 px, solid |

    - Today's blue `#1e88e5` box and dashed blue `#0d47a1` outline go. A ghost and the real vehicle in view together differ by the dashed outline and the alpha (check in play-test).
  - **Draw order** (AC-M13-11, unchanged): `road-members`, then `vehicles`, then `web-members`, in every look above, the result scene included. No see-through web and no halo (decision 2026-12-07).
    - *Probed 2026-12-07:* scratch `m14b/overhead.ts` → the references' trusses rise 1.0–1.5 m over the deck on eight levels (Marsh, The canyon and Last crossing have cable towers up to 4.2–8 m), so the 2.0–2.6 m vehicles show above the top chord by 0.5–1.6 m, with the web drawn over their lower part. Check in play-test (manual sign-off).
  - **Below the line** (M14c, AC-M14-20): a vehicle is drawn only above `clipY`. `getDrawnVehicles()` still reports it where it is.
  - **`[Browser]`:** on Heavy river with the reference: in Test mode, paused mid-span, the vehicle has `look: 'test'`, `alpha` 1 and a solid ink outline, and `getDrawOrder()` has `vehicles` between `road-members` and `web-members`. In Force Analysis on Vehicle at position: `fa` at 0.4; on Worst case: `ghost` at 0.4 with dash `[5, 4]`. With the wrong attempt, in the replay: the real vehicle is `test` and each ghost is `ghost`, with the same order.

### Effects
- **AC-M14-12** `[Logic]` + `[Browser]` (§3, §11; brief §4 "member snap"; decisions B7, P1; check in play-test). **When you place a member, its end joint's ring pops.**
  - **The pop:** a ring round the member's end joint (or anchor), the joint's radius (AC-M14-05) times `scale`, which eases from 1.25 to 1 over 0.12 s on the scenery clock, then the effect ends. No member growth and no pulse on the snap target (B7).
  - **When:** on each member you place: by mouse, touch or keyboard, each member of a chain (M13), and both members of a mirrored pair (each pops its own end joint).
  - **Not** on undo, redo, loading a design or level, clearing, or a design set through the test hook (`loadDesign`).
  - **Nothing waits for it:** the member is in `getDesign()` and the cost updates on the same frame as the placement; the selection highlight (`#ffb300`) and building feedback are drawn as usual.
  - **Tests see it finished:** while the scenery clock is frozen (the shared browser-test setup, decision P1) or with reduced motion (motion clock 0, AC-M14-21), the pop ends as it starts, so `getEffects()` has no `snap` and existing pixel tests aren't affected.
  - **Not in Force Analysis** (AC-M14-16).
  - **`[Browser]`:** on First crossing in Build: with the clock frozen, place a road member: no `snap` in `getEffects()`. Call `setSceneryClock(null)` and place another: within 0.1 s, `getEffects()` has a `snap` whose `source` is the member's end joint, with `scale` above 1 and at most 1.25; 0.3 s later it's gone. Undo, then redo: no `snap`. Load the reference with `loadDesign`: no `snap`.
- **AC-M14-13** `[Logic]` + `[Browser]` (§5, §7.1, §11; brief §4 "break"; decisions 8, B4, B5; extends AC-M7-06 and AC-M14-04). **A break throws splinters; a soil anchor pulling out puffs.**
  - **A member break** (the first frame on which the member is `broken`): one `break` effect at the member's midpoint on that frame, with 6 to 10 splinters (the number is seeded by the member ID) in `#8d6e63`, each at most 6 px long, flying out and fading over 0.6 s; and a puff in cream `#fff4e0` at most 70% alpha, gone by 0.3 s. M14a's broken stubs are unchanged.
  - **A soil anchor pulling out** (the first frame on which a `soil` anchor is `released`): one `anchor-puff` at the anchor's place, in its bank's `fill` (`getScenery().banks`, the bank whose `soilAnchors` lists it), at most 60% alpha. Its plate moving with the freed joint is M14a's (AC-M14-05). A roller that slides off its bearing is also `released` (the simulation's rule) but gets no puff: it's not a pull-out.
    - *Read from the code and probed 2026-12-07:* `src/physics/dynamic/simulation.ts` releases a support either when a soil anchor's reaction passes its capacity or when a roller slides off its bearing; scratch `m14b/brk.ts` → on Wider gap's wrong attempt the rock roller A2 is `released` from frame 32, which must not puff.
  - **Never dropped** (B5): every break and pull-out gets its effect, whatever else is playing. **Their own limit** (question Q1): when 16 or more break and anchor effects are already alive, a new break draws 3 splinters instead of 6 to 10.
    - *Probed 2026-12-07:* scratch `m14b/effects.mts` (all breaks and pull-outs, each alive 0.6 s) → the most alive at once: 14 (Cable stays, 19 breaks in all), 7 (Wider gap), 5 (River crossing, Last crossing), 4 (Heavy river), 2 (The canyon, Marsh), 1 (First crossing, Stronger stuff, Soft ground). None reaches 16. These don't depend on the layout.
  - **At the very start:** a break or pull-out timed at 0 s is first shown `broken` or `released` on replay frame 1, and its effect starts there, in the run and in the replay.
    - *Probed 2026-12-07:* scratch `m14b/brk.ts` (the first frame on which each flag is set in `frameOf`) → Last crossing's wrong attempt: A1, A2 and M8 on frame 1, M6 on frame 2, M1 on frame 11 (`sim.breaks` times them at 0 s); Wider gap's M21 on frame 1; Heavy river's M18 on frame 141, then M1, M2 and M5 on 144. `npm run probe -- last-crossing --wrong last-crossing` → A1 and A2 pull out at t = 0 s, M8 breaks at 0.01 s (M14a's probe).
  - **Cut short:** an effect that starts less than 0.6 s before the run stops is drawn up to the last frame and no further, in the run and in the replay (accepted with decision C2).
  - **`[Browser]`:** Heavy river's wrong attempt, in the replay: at frame 141, `getEffects()` has a `break` from `M18` with `startFrame` 141 and 6 to 10 particles, in `#8d6e63` and `#fff4e0`; at frame 141 + 36 it's gone. Last crossing's wrong attempt, replay frame 1: an `anchor-puff` from `A1` and one from `A2`, each in its bank's `fill`, and a `break` from `M8`. Wider gap's wrong attempt, replay frame 40: no `anchor-puff` (A2 is a rock roller).
    - *Probed 2026-12-07:* `npm run probe -- heavy-river --wrong heavy-river` → lose (vehicle fell) at 2.4 s, M18 buckling first at t = 2.33 s; `brk.ts` → M18 is broken from frame 141 (as M14a's `danger.ts`).
- **AC-M14-14** `[Logic]` + `[Browser]` (§11; brief §3.2, §4 "splash" and "landing"; decisions C1, C2, C10, P3, B4, B5). **Wreckage splashes into water or puffs at a dry floor or the frame's edge.**
  - **From M14c's crossings** (`getScenery().crossings`, AC-M14-20), one effect each, of the crossing's `kind`:
    - **`splash`** at the water line (`edge: 'line'`): 8 to 12 droplets in the foam colour rising up to 1 m above the line and falling back, and a ripple on the surface;
    - **`dust`** at a dry floor (`edge: 'line'`): 5 to 8 blobs in the bed colour rising up to 1 m;
    - **at the frame's bottom edge** (`edge: 'frame'`, question Q2): the same kind, rising from the free scene rectangle's bottom edge at the crossing's x; a splash there has droplets but no ripple.
    - All at most 60% alpha (AC-M14-16), and nothing below `clipY`.
  - **Merging (B5):** taking the crossings in M14c's order (by frame; within a frame, joints in node order, then vehicles), a crossing joins the first splash or dust effect that started fewer than 15 frames (0.25 s) before it and whose `at` is less than 1 m away, and is listed in its `merged`; otherwise it starts a new one.
  - **The cap (B5):** at most 12 splash and dust effects are alive at once; a new one that would be the 13th is skipped. Merged and skipped crossings are the same on every run of the same frames and view.
    - *Re-probed 2026-12-07 (M13b on `main`; scratch `m14probe/framing.spec.ts` reads `getCamera()` and `getLayout()` in the test build at the pinned font):* scratch `m14probe/fx.mts` (the measured run framing; laptop / iPad) → crossings become effects, most alive at once: First crossing 2 → 1 (1); Wider gap 8 / 7 → 5 / 4 (4); Stronger stuff 10 → 6 (6); Soft ground 10 → 6 (5); River crossing 16 → 12 (9); Cable stays 13 → 11 (6); Marsh 17 → 14 (9); Heavy river 10 → 6 (6); The canyon 20 / 18 → 10 (10). **Only Last crossing reaches the cap:** 25 / 22 crossings, 12 alive, and 10 / 9 skipped.
    - *Re-probed 2026-12-07 (M13b on `main`; scratch `m14probe/framing.spec.ts` reads `getCamera()` and `getLayout()` in the test build at the pinned font):* same → effects cut short by the run's end: Last crossing 6 / 12, The canyon 6 / 10, Cable stays 6, Marsh 5, River crossing 3, Wider gap 1 / 0 (crossings late in the 2 s play-on; accepted with C2).
  - **In the run and the replay:** line crossings are the same in both, so their effects match. A frame-edge crossing can differ, since the replay bar raises the frame's bottom edge (M14c, P3).
  - **Settled: foam droplets and M14c's pixel check** (AC-M14-20, Heavy river's replay at frame 210, "the pixel at a joint below the line is not within 40 per channel of white"). The check still holds: the `effects` layer is clipped at `clipY`, so no droplet or ripple is drawn below the line; and `river-dusk`'s foam `#ffd2b8` is 45 and 71 away from white in green and blue anyway.
    - *Probed 2026-12-07 (provisional):* scratch `m14b/hr210.mts` → at frame 210, LT3 is at (5.15, −4.84) m, 14.5 px below the line on the laptop and 11.3 px on the iPad (zoom 33.2 and 25.9 px/m), inside the free rectangle with the replay bar open; eight joints crossed at the line between frames 194 and 207 (LT3 on 207), so splashes are playing right above it.
    - *Re-probed 2026-12-07 (M13b on `main`):* scratch `m14probe/fx.mts` with the replay's measured camera (the run's: 43.4 px/m on the laptop, 34.7 on the iPad; replay bar open) → LT3 is 19.0 px below the line on the laptop and 15.3 px on the iPad, inside the free rectangle. The check still holds. The canyon's replay: about 11 crossings start in its last 0.6 s (approximated with the result panel's framing), so a `dust` effect shows on its last frame.
  - **`[Browser]`:** Heavy river's wrong attempt in the replay at frame 210: `getEffects()` has at least one `splash` with `edge: 'line'`, foam `#ffd2b8` among its `colours`, `alpha` at most 0.6, and its `box` entirely above `getScenery().floor.clipY`. The canyon's wrong attempt in the replay at its last frame: at least one `dust` effect (`edge: 'frame'` or `'line'`) in the bed colour.
- **AC-M14-15** `[Logic]` + `[Browser]` (§6, §11; brief §4 "cheerful win"; decisions 4, B2, B8; check in play-test). **A win waves the flag; a pass adds confetti.**
  - **The flag waves on every win** (an over-budget win too): a `flag` effect from the win frame for 0.8 s; the cloth's free edge ripples by at most 4 px, the pole stays where AC-M14-07 puts it, and the flag's colours are unchanged. With reduced motion, no `flag` effect: the flag stays still.
  - **Confetti only on a pass** (`getResult().passed` for that run: a win within budget on a level, any win in the sandbox): a `confetti` effect from the win frame, 40 pieces over 0.8 s, in the six confetti colours (AC-M14-09). None on an over-budget win (decision 4) and none with reduced motion.
  - **Where:** if the flag pole's top is inside the free scene rectangle, the pieces burst from the cloth, up and back (towards the start of the road); otherwise from 24 px inside the rectangle's top-right corner. Every piece stays inside the free scene rectangle (`box` inside `getLayout().freeRect`); a piece that reaches an edge is no longer drawn.
    - *Probed 2026-12-07 (provisional; superseded by the re-probe below):* `effects.mts` (references, M13b's framing at the win) → the pole's top is inside the frame on all ten levels and all four layouts, 225–350 px below the frame's top and 17.8 px (Last crossing, iPad, rail open) to 229 px from its right edge. So the burst has room up and back. **But the 24 px cloth is cut off by up to 6 px** where the pole is under 24 px from the edge: Last crossing (iPad, rail open 17.8 px, closed 23.8 px; laptop, rail open 22.8 px) and The canyon (iPad, rail open 22.8 px). See question Q3.
    - *Re-probed 2026-12-07 (M13b on `main`; scratch `m14probe/framing.spec.ts` reads `getCamera()` and `getLayout()` in the test build at the pinned font):* scratch `m14probe/fx.mts` (references, the measured run framing) → the pole's top is inside the frame on all ten levels, laptop and iPad, 226–355 px below the frame's top and 23.8 px (Last crossing, iPad) to 228.6 px (Cable stays and Marsh, laptop) from its right edge. The cloth is cut by 0.2 px on Last crossing on the iPad; on the laptop the pole is 29.8 px from the edge. Both are under Q3's 30 px, so **M14e frames at least 30 px clear to the right of the pole** (Q3; listed in "Deferred to M14e").
  - **No vehicle bounce** (B2): nothing moves a vehicle off its reported wheels.
  - **Timing:** both end 0.8 s after the win; the run plays on 1 s after a win (AC-M13-12), so they finish before the run stops and the result panel appears. The result scene after a win is the run's last frame, with no effects (AC-M14-16), so nothing is drawn over or under the panel, and the panel's buttons work as before.
    - *Probed 2026-12-07:* pass 1's `runs.ts` → every reference wins with no break; the win is when the last vehicle's rear wheel passes the flag.
  - **`[Browser]`:** First crossing's reference (cost $1,821 of $2,750): during the play-on, about 0.3 s after the win, `getEffects()` has a `flag` and a `confetti` with 40 particles and its `box` inside the free scene rectangle. When the result panel shows: `getEffects()` is empty and "Passed!" shows. Then `m14b-over-budget.json` with the same design: a `flag` but no `confetti`, and the panel says "Not passed — over budget by $321".
    - *Probed 2026-12-07:* `npm run probe -- first-crossing` → $1,821 of $2,750, win at 4.17 s. `npm run probe -- --level-file m14b/lv/m14b-over-budget.json` → $1,821 of $1,500 (121%), win at 4.17 s.
- **AC-M14-16** `[Logic]` + `[Browser]` (§4, §5, §11, §14.2; brief §4 rules; decisions B4, B6, B8, C11; extends AC-M7-12). **Every effect follows the same rules.**
  - **Worked out from the frame shown** (B6): `effectsAt(run, f, view)` gives the same list whatever order frames are asked in, and asking never changes `run`. So pausing freezes effects, scrubbing the replay shows them as they were on that frame, slow motion slows them, and the replay shows the same break, pull-out and line-crossing effects as the run on every frame (from frame 1, the first a break can show on).
  - **Never physics:** `SimResult` and every replay frame are bit for bit the same with reduced motion on and off, and with `effectsAt` called on every frame or never.
  - **Where effects play:** in Test mode and the replay. None in Build (the snap apart), in Force Analysis (the snap included), in the compare view's panes, or in the result scene (AC-M13-13): there `getEffects()` is empty and the draw order has no `effects`.
  - **Short:** every effect's `duration` is at most 0.8 s of simulation time (the snap: 0.12 s on the scenery clock). At 0.25× it lasts up to 3.2 s on the clock on the wall (the design check's note).
  - **Over a member** (the brief's "never over a member for more than 300 ms", and decision B4's guard): an anchor puff, splash or dust whose `box` on its start frame overlaps an unbroken member's drawn width has a `duration` of 0.3 s; the break's puff is always gone by 0.3 s. Ground effects are at most 60% alpha, the break puff at most 70%. A pause mid-puff holds it where it is (accepted: you chose to pause).
  - **Priority:** the list order and drawing order in Conventions; a break is drawn over everything else in the layer.
  - **Reduced motion** (B8, C11): no confetti, no `flag`, no `snap`; every other effect has a `duration` of at most 0.3 s, its `box` doesn't change with `age` (a still frame that fades), and a splash is just its ripple (0 droplets). The result panel carries the win.
  - **Touch (M12):** effects are drawn on the canvas, so they take no pointer events; no DOM control changes.
  - **`[Browser]`:** Heavy river's wrong attempt: in the replay, `getEffects()` read at frame 160 twice, and again after seeking to 200 and back, is the same each time; while the run is paused, two reads 0.5 s apart are the same. With Force Analysis open, `getEffects()` is empty. With reduced motion emulated, the same run gives the same `getResult()` and replay frames as without, no effect lasts over 0.3 s, and First crossing's reference wins with no `confetti` and no `flag`.

### Interactions with earlier rules (which wins)
- **Wheels where the physics puts them** win over every effect and every shape: nothing moves a reported position, and there's no bounce.
- **The physics colours win:** effects over the bridge use colours at least ΔE2000 15 from the Test-mode colours; ground effects are at most 60% alpha and short over members (AC-M14-16). Confetti may drift over the bridge for up to 0.8 s, but only after the win, when the colours no longer decide anything.
- **M14c's clip** hides vehicles and effects below the line like the structure; the hook still reports them.
- **The result scene** (AC-M13-13) draws no effects: a pull-out at the very start (Last crossing) can't show behind the panel, and the win's effects end before it.
- **AC-M7-10's first-failure halo** (`#ffd54f`) and M14a's danger halo are drawn in their member's layer, under the `effects` layer; splinters may cross them for up to 0.6 s (check in play-test).
- **An unstable design in Force Analysis:** no vehicle is drawn (as today) and no effects.
- **A slack cable or a falling vehicle:** nothing special; effects key on `broken`, `released` and the crossings only.
- **Touch (M12):** no DOM control changes, so the 44 × 44 px rule and AC-M13-03 hold; the snap plays the same for a touch placement. Portrait on the iPad may need panning but mustn't break.
- **Older saved data:** nothing saved changes.

### Earlier criteria this revises, and tests likely to need updating
Each extended criterion gets a dated note, "Extended by AC-M14-NN (2026-12-07)", once this file is approved. The test list is from searching `tests/` on this branch; M13's changes may move some lines.

| Change | Old criteria or documents | Tests likely to need updating |
|---|---|---|
| The vehicles' look, sizes and opacity (AC-M14-09 to 11) | Brief §3.9 (car 1.65 → 2.0 m, heavy truck 3.1 → 2.6 m tall; dated note added 2026-12-07); AC-M13-11's "the vehicle's colour and shape are unchanged until M14" (now changed; its order is unchanged); AC-M7-10's "see-through outline" (now 40% with a dashed ink outline) | none expected: no test reads `#1e88e5`, `#0d47a1` or `drawVehicle`. `tests/integration/explain-render.test.ts` counts `arc` calls above the joint count, which still holds (joints are arcs) |
| The convoy drawn as two trucks in Force Analysis (AC-M14-10) | AC-M5-21 (extended; `getAnalysis().vehicle.wheels` still has 4 wheels) | none: `tests/acceptance/m05/vehicle-picker.spec.ts` reads the hook |
| `effects` in `getDrawOrder()` (AC-M14-16) | AC-M13-11 (extended) | none expected: `tests/acceptance/m13/run-scene.spec.ts` checks relative order only |
| Effects in the replay (AC-M14-16) | AC-M7-12 (extended: the replay shows the run's effects too) | none |

### Dependencies
- **M13d (AC-M13-11, `getDrawOrder()`):** the vehicle's draw order and the `effects` layer. Not built yet.
- **M13b (framing, `getLayout().freeRect`):** the frame's bottom edge for frame-edge effects, the confetti's rectangle, and the zooms. Merged (PR #15); the *provisional* numbers were re-probed against `main` on 2026-12-07.
- **M13's play-on (AC-M13-12) and result scene (AC-M13-13):** the effects' timing and the clean result frame.
- **M14c:** `lineCrossings` and `getScenery().crossings`, the floor's bed and foam, each bank's `fill` and `soilAnchors`, `clipY`, `reducedMotion`, and `setSceneryClock` (P1).
- **M14a:** `deltaE2000`, `MATERIAL_LOOKS`, `INK`, the joint radius for the ring pop, and the broken stubs the splinters come from.

### Implementation tests expected
- **Unit:** `VEHICLE_LOOKS` and rule C4 with the colour-blind check; `drawnVehicles` (wheel contacts, tilt, box, the convoy split, each look's alpha and outline); `effectsAt` (frame-0 breaks, merging and the cap, the 0.3 s rule, the break limit, reduced motion, order-independence); `snapEffects` (frozen clock, scale).
- **Integration** (recording canvas): `drawVehicle` draws inside the box plus 2 px, with the pattern clipped to the body; the compare pane draws vehicles at 0.4 and no effects; the `effects` layer is clipped at `clipY`; the game loop places a member and records a snap, but not on undo, redo or `loadDesign`; a simulation run twice, once with `effectsAt` on every frame, gives identical `SimResult`s and frames.
- **E2E:** none new. WF-01 (editing) and WF-12 (tablet) run unchanged, as a check that building still works with the snap.

### Manual sign-off
Use the laptop and then the iPad (landscape), and look out for the following.
- [ ] Each vehicle reads as its type at a glance: the pink dotted van, the violet two-tone truck with its cream cab, the teal heavy truck with its hatched crate. With Chrome's DevTools emulating deuteranopia and protanopia, the car and heavy truck are still easy to tell apart.
- [ ] A heavy truck behind a dense truss (Heavy river with a 1.5 m through truss): the members' stress colours read clearly over it, and the vehicle rising above the top chord looks fine.
- [ ] The convoy's 1 and 2 are legible on the iPad, and match "Truck 2, rear axle" on the cards.
- [ ] In the compare view and the replay, a ghost is easy to tell from the real vehicle.
- [ ] The ring pop when you place a member feels snappy, not fussy, by mouse and by touch, and never delays the design or hides the selection.
- [ ] A break reads as a break; the puff is gone before you'd pause to look. On `river-dusk` (Heavy river) the dust and splash don't blur with the broken brown pieces.
- [ ] Splashes and puffs make a loss feel physical without becoming noise on Last crossing and The canyon (where many are merged, capped or cut short).
- [ ] The win feels cheerful and short: the flag waves, confetti stays in view, and an over-budget win doesn't cheer.
- [ ] With iPadOS's Reduce Motion on: no confetti, no ring pop, still puffs that fade; the result panel still makes the win clear.
- [ ] Nothing feels slow on the iPad during a big collapse (Cable stays, Last crossing).

*CI time budget:* about 1.2 minutes of new tests: eleven browser tests (AC-M14-10 to 16), about 56 s in all, and logic tests of about 17 s (the colour checks are instant; ten wrong attempts and ten references run to the end of their play-on for the effects, as in M14c). No acceptance job goes near 20 minutes. *Revised 2026-12-07 (measured when the tests were written; the user agreed): was about 3.5 minutes, seven browser tests at 20–30 s each and logic tests of about 20 s.*

### Questions for you on M14b (pass 2)
Numbered so you can answer in one message. (play) marks a choice you'll see.
- **Q1. The breaks' own limit.** You said break and anchor effects have their own limit and are never dropped. Recommended: **never skipped; when 16 or more are already alive, a new break draws 3 splinters instead of 6 to 10** (no bundled level gets there: the most is 14, Cable stays). Alternatives: no limit at all (M14d's frame-time test is the guard); or a lower threshold such as 8, which Cable stays would hit.
- **Q2. A crossing at the frame's bottom edge on a water level (play).** Wreckage leaves the view before reaching the water on some layouts (for example First crossing on the laptop). Recommended: **the mood's own kind, so droplets in the foam colour rise from the edge, with no ripple** (it reads as "it hit water just below"). Alternative: always a dust puff in the bed colour at the frame's edge.
- **Q3. The flag's cloth past the frame's edge (play).** With M13b's framing, the 24 px cloth is up to 6 px out of view on Last crossing and The canyon, on the iPad with the rail open (provisional). Recommended: **re-probe once M13b is merged; if it's still cut, ask M13 (or M14e) to frame at least 30 px clear to the right of the flag pole.** Alternatives: draw the cloth to the left of the pole when it would be cut; or accept it. **Re-probed 2026-12-07 (M13b on `main`):** still cut, by 0.2 px on Last crossing on the iPad (29.8 px clear on the laptop), so as agreed the 30 px framing goes to M14e (the user agreed 2026-12-07; M13's criteria unchanged).
- **Q4. The heavy truck's drawn height.** At 2.6 m its crate and exhaust are lower than mock-up G's (2.9 and 3.1 m). Recommended: **the exhaust stops at 2.6 m and the crate at about 2.4 m** (check in play-test). Alternative: let the exhaust alone rise to 3.1 m above the 2.6 m box.

### Probe results (M14b, pass 1, 2026-12-07)
Pass 2's probes are with the criteria above; these are pass 1's, kept for the record. (Pass 2 found that a break timed at 0 s is first shown on replay frame 1, not frame 0.)
Numbers marked *provisional* use M13b's framing, from its build branch (`claude/bridge-m13b-build` at `9f868c9`, not merged). They were re-probed against M13b on `main` on 2026-12-07: the criteria above carry the new numbers, and these stay for the record. The others don't depend on M13's layout.
- *Probed 2026-12-07:* `npm run probe -- heavy-river --wrong heavy-river` → lose (vehicle_fell) at 2.4 s; first failure M18 buckling at t = 2.33 s; broke in order M18, M2, M1, M5 by 2.4 s (as in pass 1 of 2026-12-01).
- *Probed 2026-12-07:* scratch `m14b/runs.ts` (each level's `--wrong` and reference, with AC-M13-12's play-on: 2 s after a loss, 1 s after a win). **Breaks and pull-outs** (not layout-dependent):

  | Level | Result (s) | Member breaks | First break | Most breaks in any 0.6 s | Anchor pull-outs |
  |---|---|---|---|---|---|
  | First crossing | 0.55 | 1 | frame 94 | 1 | – |
  | Wider gap | 0.70 | 8 | **frame 0** (M21) | 7 (7 in the last 0.6 s of the run) | – |
  | Stronger stuff | 1.93 | 1 | frame 88 | 1 | – |
  | Soft ground | 2.00 | 0 | – | – | A1, frame 100 |
  | River crossing | 2.12 | 7 | frame 102 | 5 | – |
  | Cable stays | 0.35 | 19 | frame 12 | **14** | – |
  | Marsh | 0.53 | 0 | – | – | A1 frame 20, A2 frame 21 |
  | Heavy river | 2.40 | 8 | frame 140 | 4 | – |
  | The canyon | 0.73 | 4 | frame 43 | 2 | – |
  | Last crossing | 0.33 | 3 | frame 0 (with A1, A2) | 5 | **A1 and A2, frame 0** |

  So effects must cope with a break or pull-out on frame 0 (Wider gap and Last crossing, not just Last crossing). Breaks within 0.6 s of the run's end are cut short in the run (Wider gap: 7); the replay shows them as far as its last frame.
- *Probed 2026-12-07:* `m14b/runs.ts`, references → every reference wins with no break. The vehicle drives on at 3 m/s after it finishes. A vehicle finishes when its **rear** wheel passes the flag, so at the win the last vehicle's rear axle is at the flag, and the win's 1 s play-on (AC-M13-12) fits the 0.8 s confetti.
- *Probed 2026-12-07 (provisional):* scratch `m14b/win-frame.mts` (M13b's `layoutRects`, `sceneOfInterest` and `frameScene`; laptop 1280 × 800 and iPad 1024 × 768, rail open and closed, Test mode) → on 8 of the 10 levels the frame's right edge is **1 m past the flag** (Cable stays and Marsh: 5 m). At the win the rear axle is at the flag, so all of the vehicle but its rear overhang is already out of view; 0.3 s later (the brief's bounce) the rear axle is 0.1 m from the edge. The flag itself is in view. This is why B2 recommends no bounce.
- *Probed 2026-12-07 (provisional):* scratch `m14b/crossings.mts` (M13b's real framing, the floor lines of M14c's probe) → the first crossing on each wrong attempt is the same as M14c's table (for example The canyon: frame edge at 2.25 / 1.98 s on the laptop with the rail open / closed, 2.48 / 2.15 s on the iPad; the run ends at 2.73 s). So M14c's approximated layout matched M13b as built so far.
- *Probed 2026-12-07 (provisional):* `m14b/count.mts` → **crossings per wrong attempt** (each joint and vehicle once): 2 (First crossing) to 25 (Last crossing, laptop, rail closed); the most in any 0.6 s: 23 (Last crossing), 18 (The canyon), 13 (River crossing), 12 (Marsh). One splash of 8 to 12 droplets each would be up to about 270 droplets at once (decision B5).
- *Probed 2026-12-07:* scratch `m14b/palette.mjs` (CIEDE2000, ramps sampled every 5% and every 1%):
  - **Rule C4 against §1.1's table plus M14a's material fills and the road's guide dash:** car 20.1 (compression ramp), truck 18.5 (tension ramp), heavy truck 22.8 at 1% steps (the brief's 20.3, 18.6, 22.8 at 5%). Between types 25.4, 39.4, 56.6.
  - **Against the building-feedback colours too:** heavy truck **16.5** from the snap target `#10b981`, truck 18.4 from hover `#3b82f6`. Below 18 (decision B3).
  - **Confetti** against what's on screen in Test mode and the replay (ok, warn, danger, broken, highlight): lowest 21.6 (cream against highlight). Against all of §1.1, white is 9.9 from cable silver and grape 5.5 from the member arrows, but neither colour is on screen when confetti plays.
  - **Mood dust and foam** against the Test-mode colours: lowest **6.4** (`river-dusk` earth against broken `#8d6e63`), then 7.8 (its bed), 8.0 (`alpine-afternoon` earth), 9.1 (`river-morning` bed against warn); 12 of the 28 earth, bed and foam colours are under 15. So the brief's "dust in the earth or bed colour" and its §6 item 6 ("no dust within ΔE 15 of a reserved colour") can't both hold (decision B4).
  - Vehicle trim, windows, hubs and wheels are 5.9–15.8 from reserved colours (hubs 5.9 from cable silver): small details, not checked by the brief (pass 2 keeps it so unless you say otherwise).
- *Read from the code:* `drawVehicle` (`src/render/design-renderer.ts`) draws one blue `#1e88e5` box at alpha 0.9 in Test mode, 0.55 in Force Analysis and 0.4 with a dashed blue outline for ghosts, with wheels of radius 0.3 m centred 0.3 m above the reported wheel points; the replay's frames carry wheels and state but no vehicle ID (order matches `getSim().vehicles`); Force Analysis's convoy is one combined vehicle with four axles labelled "Truck 1, …" and "Truck 2, …"; slow motion runs at 0.25×; there's no reduced-motion check in `src/` yet (M14c adds it); the result panel already says "Not passed — over budget by $X" on an over-budget win (design check item 4).

### Pass 1 questions as asked (answered above)
Numbered so you can answer in one message. (play) marks a choice you'll see.
- **B1. One slice or two?** Recommended: **one slice of 8 criteria (AC-M14-09 to 16)**, since M14b is built after all of M13 and after M14c, so both its dependencies are met. Alternatives: M14b1 vehicles (09 to 11, needs only M13d) and M14b2 effects (12 to 16, needs M14c), each play-tested on its own.
- **B2. The win when the vehicle has left the frame (play).** At the win the last vehicle is almost out of view (probed above). Recommended: **no vehicle bounce; the flag waves and the confetti bursts from the flag, up and back over the bridge, so it stays in view.** Alternatives: bounce the last vehicle when its front wheels pass the flag (before the win is decided, so a run that then fails would have bounced); keep the brief's bounce at the win (mostly unseen, and the design check wanted it shortened under reduced motion anyway).
- **B3. Which colours rule C4 keeps vehicles away from.** Recommended: **ΔE2000 ≥ 18 against §1.1's table, M14a's material fills and the road's guide dash (lowest 18.5), and ≥ 15 against the building-feedback colours (lowest 16.5)**, since a vehicle shows in Build only in Force Analysis at 40%. Alternatives: ≥ 18 against everything (the heavy truck's teal changes, for example to a bluer or darker teal, probed in pass 2); §1.1's table only, as the brief wrote it.
- **B4. Effect colours (play).** Recommended: **effects over the bridge use fixed colours, checked at ΔE2000 ≥ 15 against the colours on screen when effects play (ok, warn, danger, broken, highlight): confetti in pink, violet, teal, grape, cream and white (lowest 21.6), and the break puff in cream `#fff4e0` at 70%, not earth, so it reads differently from the anchor puff (design check item 8); splinters are the broken colour on purpose. Effects of the ground (the anchor puff, floor dust, the splash) take the mood's earth, bed and foam, unchecked, since they happen at the bank or the floor, away from the members.** Alternatives: dust and splash in fixed neutral colours checked like the rest (the dust stops matching the ground); recolour the moods' earths and beds (redoes M14c's approved colours).
- **B5. Many crossings at once.** Up to 23 crossings in 0.6 s (Last crossing). Recommended: **merge crossings less than 1 m and 0.25 s apart into one splash or puff, and draw at most 12 effects at once (later ones skipped, in a fixed order, so it stays deterministic).** Targets, to be probed once built. Alternatives: no limit (M14d's frame-time test is the guard); one effect per crossing with fewer droplets.
- **B6. Effects when paused, scrubbed or ended (play).** Recommended: **an effect is worked out from the frame shown (its start frame, seed and age in simulation frames): pausing freezes it, scrubbing the replay shows it as it was at that frame, slow motion slows it, and the scene behind the result panel shows no effects.** Alternative: effects on wall-clock time (they'd finish while paused, and the replay wouldn't match the run).
- **B7. The snap under test, and which placements snap.** Recommended: **the snap runs on the same clock as clouds and water; while that clock is frozen (every browser test, decision P1) the snap is drawn finished at once, so existing pixel tests aren't affected; the snap test unfreezes it. It plays on members you place (pointer, touch, keyboard, each chained member, both of a mirrored pair), not on undo, redo, loading, clearing or a design set through the test hook.** Alternative: the snap always runs on its own wall clock, and tests that read pixels after a placement wait 150 ms.
- **B8. Reduced motion (play).** Recommended: **no confetti, the flag still, no snap growth or ring pop; splinters and puffs shown as one still frame that fades over 0.3 s; the splash just the ripple; the floor puff a short fade (C11).** Alternative: the brief's minimum (only confetti off, the splash just its ripple).
- **B9. The vehicle's opacity (play).** Recommended: **opaque in Test mode and the replay (today 0.9), now that it's drawn behind the web members; 40% in Force Analysis and the compare view; the worst-case and "See it" ghost vehicles at 40% with a dashed ink outline in place of today's dashed blue.** Alternative: keep today's 0.9.

---

## M14e: panels, buttons, icons, stars, sun (Approved 2026-12-08)

**Decisions approved 2026-12-08** (the user agreed E1 to E13 as recommended, with the guards from the design check `docs/design/m14e-pass1-check.md`; mock-up `docs/design/m14e-mock.jpg`). Pass 2 re-probed everything marked "Re-probe once M13e is built" against `main` at `2eccf52` (probe results below). Three new questions (Q1 to Q3, below) came from those probes. **Pass 2 approved 2026-12-08:** the user approved AC-M14-29 to 40 and answered Q1 to Q3 as recommended: (Q1) the restyle adds no width: the 2 px border takes 1 px from the padding, toggles that are on keep normal weight (revising E4), toolbar icons are 14 px on touch too, Cancel's slot grows from 64 to 72 px, and touch toolbar controls sit 2 px apart; (Q2) "Scaled" gets ink text while on now, as an M13 play-test fix for the next build chat, with no criterion change; *revised 2026-12-08 (the user's choice): fixed with M14e1 instead, whose AC-M14-31 test checks the colour-mode toggles' text contrast;* (Q3) See it's message is an opaque ink toast with white text, 10 px corners and no lip. Tests come next, in a fresh planning chat.
- **E1:** two slices: M14e1 (AC-M14-29 to 35) first, then M14e2 (36 to 40).
- **E2:** corners: panels 14 px, buttons 10 px, compact buttons 6 px. *Guard:* the 6 px goes with the compact button size (the laptop toolbar's 23.6 px buttons), not with "laptop"; touch buttons keep 10 px.
- **E3:** a 3 px ink lip at 18% under panels and buttons; while held, the lip shrinks to 1 px and the button moves down 2 px (no movement with reduced motion). *Guard:* the lip is a box-shadow and the move a transform, so neither takes layout space; the bars mustn't clip the lip.
- **E4:** a toggle that's on: tint `#f1e9f8`, grape border, a 2 px grape ring inside it (an inset shadow), grape text at weight 600. *Guard:* the bold width is reserved, so turning a toggle on never moves a neighbour (AC-M13-03). *Revised 2026-12-08 (Q1, the iPad toolbar has no room for bold): grape text at normal weight; the tint, grape border and 2 px ring carry "on".*
- **E5:** the game's own line icons on a 24-unit grid, 2 px stroke, round ends, `currentColor`; 14 px in the laptop toolbar, 16 px elsewhere. *Guard:* the laptop's first toolbar row has 35.4 px spare, so icon widths are measured before building; touch buttons set height and `min-width` so nothing shrinks them below 44 px. **Pass 2: Q1 proposes 14 px in the touch toolbar too.**
- **E6:** every glyph in a control becomes an icon (the list in E6 below); the text stars in "★★ at $X or less" and Slow-mo's "¼×" stay as text.
- **E7:** SVG stars with a 1.5 px ink outline, 20 px on the result panel and 16 px on tiles; two test files change (table below). Check the half-filled star at 16 px in play-test.
- **E8:** *the alternative, as the design check advised:* each earned star starts at 30% size and fades in, growing to 1.15 then 1 over 120 ms, each 120 ms after the one before; empty outlines are there at once; no pop with reduced motion. A star is never invisible, so tests don't wait on it.
- **E9:** the sun at 12% / 88% of the free rectangle's width; 30% down (morning, sunset, dusk), 20% (afternoon), 12% (midday); moved straight up until 8 px clear of the framed build area; placed when the camera frames, fixed on screen otherwise. Play-test the 30% sun on the iPad.
- **E10:** an M14e criterion (AC-M14-38) with a dated note on AC-M13-02: the camera frames the scene plus 30 px clear right of the pole.
- **E11:** "Show hints"; the hint button's minimum width is set by "No more hints", so no label change moves Speed and Test (closes AC-M13-03's gap). Check that it fits the iPad's toolbar row.
- **E12:** the result title is in ink.
- **E13:** the 35% ink dim covers the whole screen for the two modal dialogs only; the menu and level select keep their pale wash; the result panel has none.
- **The blocker from pass 1 is fixed:** the iPad touch toolbar now has two rows, y = 6–50 and 54–98 (AC-M13-24, revised 2026-12-08; re-probed below).

Built fourth, after M14a, M14c and M14b (and after all of M13). **IDs start at AC-M14-29**, so M14d's unapproved outline keeps AC-M14-25 to 28.

**Scope.** Exactly the "Deferred to M14e" table: the panels' and buttons' look (brief §1.5, §3.10); inline SVG icons in place of glyphs and emoji; the stars' look and pop-in (brief §4); the sun's place in the free scene rectangle and rule C5; the contrast checks "as framed" and the 44 × 44 px re-check of the restyled chrome; framing at least 30 px clear to the right of the flag pole; and a way back to hidden hints.

**Out of M14e:** anything on the canvas apart from the sun's position and the camera's framing (M14a to c); where panels sit and how big the rails and bands are (AC-M13-01); font sizes (the toolbar keeps its 12 px text); new icons on controls that have no glyph today (Undo, Redo and the others: the toolbar has no room, probed below); effects (M14b); speed and size (M14d). **Nothing new is saved**, so saved data from older versions loads as before, and AC-M13-23 holds (probed: the progress is the only stored key).

**Slices (decision E1):**
- **M14e1: panels, buttons, icons and hints** (AC-M14-29 to 35): DOM and CSS only, no canvas. It closes the hints gap the user found in M13c's play-test.
- **M14e2: stars, sun, framing and contrast as framed** (AC-M14-36 to 40, and 43 added 2026-12-09): it changes M14c's sun and AC-M13-02's framing.

### Conventions (M14e)
These fix the interfaces the tests rely on. The full contract will be in the header of `tests/support/hook-m14e.ts`.
- **Chrome** (`src/ui/chrome.ts`, new, DOM-free):
  - `CHROME = { ink: '#1e1b2e', muted: '#5b5870', panel: '#ffffff', grape: '#5a2d82', onGrape: '#ffffff', tint: '#f1e9f8', dim: { colour: '#1e1b2e', alpha: 0.35 }, lip: { colour: '#1e1b2e', alpha: 0.18, px: 3, pressedPx: 1, pressMovePx: 2 }, border: 2, ring: 2, radius: { panel: 14, button: 10, compact: 6 }, disabledOpacity: 0.4, star: '#f5a623', starOutline: 1.5, warning: { fill: '#fdecea', text: '#b71c1c' }, banner: { fill: '#fdecea', text: '#8a1c1c' }, toast: { fill: '#1e1b2e', text: '#ffffff' } }`. The stylesheet takes its values from these (as CSS custom properties set at start, or written out with a test that they match).
  - `IconName = 'menu' | 'close' | 'play' | 'pause' | 'stop' | 'step-back' | 'step-forward' | 'mark-prev' | 'mark-next' | 'warning' | 'replay' | 'arrow-left' | 'arrow-right' | 'chevron-down' | 'chevron-right' | 'chevron-left' | 'lock' | 'star-half' | 'eraser'`. *(`eraser`: see AC-M14-33's 2026-12-22 revision.)*
  - `ICONS: Record<IconName, string>`: each icon's SVG paths on a `0 0 24 24` grid, strokes only.
  - `CONTROL_ICONS: Record<string, IconName>`: the icon on each control, by `data-testid` (decision E6; the list is in AC-M14-33).
  - `icon(name, px)`: an `<svg>` with `data-icon="{name}"`, `aria-hidden="true"`, `width` and `height` `px`, `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="2"`, `stroke-linecap="round"`, `stroke-linejoin="round"` and `vector-effect="non-scaling-stroke"` on each path, so the stroke is 2 px at any size.
  - `ICON_PX = { toolbar: 14, other: 16 }` and `ICON_GAP_PX = 4` (question Q1).
  - `starSvg(state: 'solid' | 'assisted' | 'empty', px: number)`: an `<svg>` with a `[data-part="outline"]` path (ink, 1.5 px) and, unless empty, a `[data-part="fill"]` path in `#f5a623`, clipped to the left half for `assisted`.
- **Hints** (`src/learning/hints.ts`): `hintButtonLabel(revealed, hidden = false)` returns "Show hints" when `revealed === 4` and `hidden`; `hintButtonTitle(revealed, hidden = false)` returns "Show your hints again" then (check in play-test). With one argument both behave as today, so `tests/unit/learning/hints.test.ts:24` still passes.
- **Framing** (`src/render/camera.ts`): `frameScene(camera, scene, free, opts?: { clearRightOfX?: number; clearPx?: number })`. `FLAG_CLEAR_PX = 30`. The app passes the goal's x (`level.goal.x`) on every framing of AC-M13-02.
- **The sun** (`src/render/scenery.ts`, M14c's file):
  - `SUN_PLACE = { x: { left: 0.12, right: 0.88 }, y: { morning: 0.30, sunset: 0.30, dusk: 0.30, afternoon: 0.20, midday: 0.12 }, clearPx: 8 }`.
  - `placeSun(mood: Mood, free: Rect, buildArea: Rect): { at: Vec2; radius: number } | null`, all in CSS px: `null` for `overcast`; otherwise at `free.x + x × free.width`, `free.y + y × free.height`, then moved straight up until the disc (radius 26 px, M14c) is at least `clearPx` from `buildArea`.
  - `sceneryOf`'s `opts` gains `sunAt: Vec2 | null`, the centre placed at the last framing; `Scenery.sun.at` equals it.
- **Test hook** (additions): `getLayout()` gains `framedBuildArea: Rect | null` (the build area on screen at the last framing, CSS px) and `sunPlacedAt: Vec2 | null`. Everything else is read from the DOM (computed styles, `getAnimations()`) and from M14c's `getScenery()`.
- **Fixtures:** First crossing's reference (a ★★★ pass: "Cost $1,821 of budget $2,750", a win at 4.17 s); `long-wood-strut` (a failed result, the explanation and See it, as AC-M13-17's test); `tests/fixtures/m13/first-crossing-unstable.json` (AC-M13-25); a progress with a semi-solid star (as `m13/results.spec.ts`); Last crossing, The canyon and Heavy river for the flag rule.
- **Viewports:** laptop 1280 × 800 with a mouse; **1024 mouse** (1024 × 768 without touch, how M13's layout tests run the iPad size); iPad 1024 × 768 with touch (`hasTouch`, so `any-pointer: coarse`). Browser tests run at DPR 1 unless the criterion says otherwise.

### M14e1: panels, buttons, icons and hints
- **AC-M14-29** `[Logic]` (§11; brief §1.5, §1.6, §3.10; decision E4). **The chrome's colours are data, and readable.**
  - `CHROME` holds exactly the values in the Conventions.
  - **Text, at least 4.5:1** (`contrastRatio`, M14a): ink, muted and grape on the panel fill; ink, muted and grape on the tint; white on grape; white on the toast's ink; the warning's text on its fill; the banner's text on its fill.
  - **Borders, rings and outlines, at least 3:1:** ink against the panel and the tint; grape against the panel and the tint (the on-ring); the star's ink outline against the star's gold and against the panel.
  - **A toggle that's on can be told from one that's off without the tint:** the on-ring's grape is at least 3:1 against both the tint and the panel, and the on-text's grape is at least 4.5:1 against the tint.
  - The test reads `CHROME`, not a copy, so a later palette change that breaks a pair fails it.
  - *Probed 2026-12-08:* scratch Python (WCAG) → ink on white 16.78, muted on white 6.83, white on grape 9.85, grape on the tint 8.32, ink on the tint 14.18, muted on the tint 5.77, white on ink 16.78, warning 5.74, banner 8.11, star outline against gold 8.28. All pass. The tint against white is only 1.18:1, which is why the ring carries "on" (E4).
- **AC-M14-30** `[Browser]` (brief §3.10; audit 13, 36, 39). **Panels are opaque white, outlined in ink, with a lip.**
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* Explain's panel leaves the list, and the strip joins it.
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* the Test bar is part of the top bar, not a floating panel with its own outline and corners (AC-M20-28).
  - *Revised 2026-12-23 (M20c; the user agreed), from the build of M20c1 (menu) and M20c2 (level select):* these two screens are scenes with their own cards, not white panels (AC-M20-04, AC-M20-09). The storage notice stays a panel.
  - **Which panels:** the level note, the hint panel, the explanation (`explain-panel`), the result panel (both forms), the replay bar, Test mode's sim bar (`sim-bar`), the free body diagram panel, both dialogs (`hint-confirm`, `clear-confirm`), the menu's and level select's cards, and the `storage-notice`.
    - Each has a computed background of `rgb(255, 255, 255)` (alpha 1), a 2 px `#1e1b2e` border on every side, 14 px corners, and a box-shadow of `0 3px 0 0 rgba(30, 27, 46, 0.18)`.
  - **Full-width bars** (the top bar and Force Analysis's bar): opaque white, square corners, a 2 px ink bottom border only, and the same lip below.
  - **The compare view** (it fills the free rectangle): opaque white (today it's 97%), square corners, a 2 px ink border, no lip.
  - **Text:** body text in ink, secondary text in muted, titles at weight 700 in ink. *Revised by AC-M14-43 (2026-12-09, built in M14e2):* titles at weight 800, other text at 500 (600 where it is 600 today).
  - **The message toast** (`message`, where See it's "The Select tool is on: tap a joint to see its forces." appears): opaque ink with white text, 10 px corners, no lip (question Q3; check in play-test).
  - **Sizes don't change:** each panel's bounding box is the same as before M14e within 0.5 px on all three viewports (the extra border pixel comes out of the padding), so AC-M13-01's regions and AC-M13-25's 72 px cap hold.
    - *Probed 2026-12-08:* `chrome.spec.ts` → with an unstable design, Force Analysis's bar is 53.4 px; with the stable reference it's 72 px and already scrolls (90 px of content). A 2 px bottom border makes the unstable bar 54.4 px.
  - **The lip is never clipped:** under the top bar's lowest toolbar row there are at least 3 px before the bar's bottom edge (laptop: the row ends at 72.8 in an 83.8 px bar; iPad: 98 in 104).
  - *Revised 2026-12-22 (AC-M19-10 and 11, the user agreed):* boxes are compared with the words as they were before M19b1. In the failed-test states the level note's height isn't compared, because it follows First crossing's longer description.
  - *Revised 2026-12-23 (AC-M19-19, the user agreed):* the boxes are compared with **Show me again** hidden, because it sits under First crossing's level note and moves the hint panel 36 px down.
- **AC-M14-31** `[Browser]` (brief §1.5, §3.10; audit issue 10; decisions E2, E3, E4, E12). **Buttons: outlined, a lip that presses, grape for the main action, a clear "on".**
  - *Revised 2026-12-30 (M32; the user agreed), [M32-result-lines.md](M32-result-lines.md):* M32's three links are exceptions: "What does this mean?" (on Why and in Force Analysis), the circled "?" by Force Analysis's label and "See which in Force Analysis". They are underlined words, or a circled mark, not white outlined buttons. Their text must still be readable, and their touch size is as in AC-M32-06.
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* the strip's buttons take the place of Explain and See it.
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* the Test bar's buttons look like the toolbar's (8 px corners). Back to build there is a main button (AC-M20-28).
  - *Revised 2026-12-23 (M20a; the user agreed), from the build of M20a ([M20a-toolbar.md](M20a-toolbar.md)):* toolbar buttons are 32 px tall with compact rows, with 8 px corners by mouse and by touch. Undo, Redo and Clear have no visible outline or lip. Material chips are up to 20 px wide on a laptop (AC-M20-18).
  - *Revised 2026-12-23 (M20c; the user agreed), from the build of M20c1:* Continue is a main button too, and so is Choose a level when it leads (AC-M20-02). From M20c2 the next level's card has a purple outline (AC-M20-10).
  - *Revised 2026-12-29 (M27 slice B; the user agreed):* the four signs on the opening screen needn't have the white fill (they are wooden, or pale when locked). Their white words have a dark outline, and their contrast is measured against that outline.
  - **Every button** in `#ui`: white fill, a 2 px ink border, and the lip `0 3px 0 0 rgba(30, 27, 46, 0.18)`. Corners: 6 px on the compact toolbar (the toolbar without a coarse pointer, buttons 23.6 px tall), 10 px everywhere else, including the touch toolbar (E2).
  - **Pressed** (`:active`, while the mouse button or finger is down): the lip is `0 1px 0 0` and the button has `transform: translateY(2px)`; its bounding box in layout (`offsetTop`, `offsetLeft`) doesn't change. With `prefers-reduced-motion: reduce`, there's no transform; the lip still shrinks (E3).
  - **The main action** (every button with the `primary` class: Test, Next level or Back to build on the result panel, the replay's Back to build, See it, Play on the menu, Show it, and Clear the structure): grape `#5a2d82` fill and border, white text. Hover darkens it; it never turns green or blue.
  - **On** (`aria-pressed="true"`: the tools, the materials, Mirror, Force Analysis, the colour modes, Slow start, the guide buttons, the sim bar's and replay's Pause, Play and Slow-mo, Explain): `#f1e9f8` fill, a 2 px grape border, a 2 px grape ring inside it (`inset 0 0 0 2px #5a2d82`, so the box doesn't grow), and grape text at the same weight as when off (question Q1; check in play-test). Off is the ordinary button.
    - Turning a toggle on or off doesn't change its box or any neighbour's (within 0.5 px).
    - *Probed 2026-12-08:* `chrome.spec.ts` → **today "Scaled", when on, is white text on `#e8f0fe`: 1.15:1, almost invisible** (question Q2). This criterion's test checks the colour-mode toggles' text against their fill (at least 4.5:1) in both states.
  - **Disabled:** opacity 0.4, no lip and no press.
  - **The material swatches keep M14a's look (AC-M14-03, decision A6):** the 12 px colour chip inside each material button keeps its material fill, its 1 px ink border and its 3 px corners. The chip isn't a control, so it takes no lip, ring or 10 px corners. When the material is on, the chip's border stays ink (not grape), so cable's silver still reads against the tint by its border (11.47:1; silver against the tint alone is 1.24:1).
  - **The result title is in ink** (E12): `result-level` and `result-status` are `#1e1b2e`, weight 700 (*revised by AC-M14-43, 2026-12-09, built in M14e2: 800*), for "Passed!", "Not passed" and "Not passed — over budget by $X". The stars and the failure banner carry pass and fail.
  - **No physics colours in the chrome** (brief §1.5): no computed text, fill or border colour of a visible element in `#ui` is within ΔE2000 10 of a stress colour (`STRESS_COLOURS`), the broken colour, or today's chrome green `#2e7d32`, blue `#1f6feb` or red `#c62828`, except inside the stress and Force Analysis legends (`.legend`), the failure banner (`failure-banner`), the unstable warning (`analysis-message`, AC-M13-25: pink box, dark red text) and the compare view's figures (`.compare-figures`), and the replay scrubber's marks (`.replay-marks`: the failure mark is a stress colour by AC-M7-04; *added 2026-12-09, M14e1 build; the user agreed*). Checked in Build, placing, Force Analysis (stable and unstable), Test mode, a pass and a loss on the result panel, the replay, the explanation and the compare view.
- **AC-M14-32** `[Browser]` (brief §1.5; audit 36; decision E13). **Only the two dialogs dim the screen.**
  - *Revised 2026-12-23 (M20c; the user agreed), from the build of M20c1 (menu) and M20c2 (level select):* scenery replaces the pale wash.
  - While the hint confirmation or Clear's dialog is open, its backdrop covers the whole viewport, top bar included, with `rgba(30, 27, 46, 0.35)`. The element at the top bar's centre is the backdrop.
  - The result panel has no backdrop (AC-M13-01): with the result panel open, a pixel of the scene away from the panel has the same colour as in Build, within 2 per channel.
  - The menu and level select keep their pale wash, as today.
  - *Probed 2026-12-08:* `screens.spec.ts` → both backdrops already cover the full screen (`rgba(20, 30, 45, 0.35)`), and the element at the top bar's centre is the backdrop. Only the colour changes.
- **AC-M14-33** `[Logic]` + `[Browser]` (brief §3.10; decisions E5, E6). **Icons, not glyphs or emoji.**
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* the strip's Close has the icon Explain's had. The physics is a plain button.
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* one button has the pause icon or the play icon (`sim-pause`, `sim-play`). `sim-reset` has no icon. The Test bar's icons are 14 px (AC-M20-30).
  - *Revised 2026-12-23 (M20a; the user agreed), from the build of M20a ([M20a-toolbar.md](M20a-toolbar.md)):* `levels-button` has `chevron-left`; `undo`, `redo` and `fit-view` get an icon each; `grid-size` has `chevron-down` (AC-M20-18).
  - **The icon on each control** (`CONTROL_ICONS`):

    | Control | Icon |
    |---|---|
    | `levels-button` (Levels or Menu) | `menu` |
    | `cancel-placement`, `compare-close`, `card-close`, `replay-close` | `close` |
    | `test-start`, `sim-play`, `replay-play` | `play` |
    | `replay-step-forward` (after the word) | `step-forward` |
    | `replay-step-back` | `step-back` |
    | `sim-pause`, `replay-pause` | `pause` |
    | `sim-reset` | `stop` |
    | `replay-prev-mark`, `replay-next-mark` (after the word) | `mark-prev`, `mark-next` |
    | `replay-jump-failure` | `warning` |
    | `result-replay` | `replay` |
    | `result-next` (after the words) | `arrow-right` |
    | `level-select-back` | `arrow-left` |
    | `hint-more` (after the words) | `chevron-down` |
    | `card-physics-toggle` | `chevron-right` when closed, `chevron-down` when open |
    | `left-rail-toggle` | `chevron-left` ("Hide") when open, `chevron-right` alone when collapsed |
    | a locked tile's star row | `lock` |
    | the key line `level-select-key` | `star-half` (AC-M14-36's semi-solid star) |
    | `tool-erase` | `eraser` |

    *Revised 2026-12-22 (the user agreed, from the M19a build): the `eraser` row is added for the Erase tool (AC-M19-01).*

  - **`[Logic]`:** every `ICONS` entry parses as SVG paths inside `0 0 24 24`, has no fill, and every `CONTROL_ICONS` value is an `IconName`.
  - **`[Browser]` scan:** in every state of AC-M14-31's list, plus level select (with a locked tile and a semi-solid star) and the menu, no visible control's text, nor a tile's star row, nor the key line, contains a character in the ranges U+2190–U+2BFF, U+2039, U+203A or U+1F300–U+1FAFF. The text stars in `result-thresholds` ("★★ at $X or less") and "Slow-mo ¼×" aren't controls' glyphs and stay.
  - **Each icon** is an `svg[data-icon]` with `aria-hidden="true"`, 14 px in the toolbar (both pointers) and 16 px elsewhere (question Q1), with a 4 px gap to the words.
  - **Names and tooltips:** each control's accessible name is its words alone, for example "Test", "Replay", "Close", "Hide" (the collapsed tab has no words, so it gets `aria-label` "Show the level note and hints", its title today); every `title` tooltip is unchanged.
  - *Probed 2026-12-08:* `screens.spec.ts` → the glyphs found in controls across all those states are exactly E6's list; Undo, Redo and the menu have none.
- **AC-M14-34** `[Browser]` (M12; AC-M13-01, 03, 24; question Q1). **Nothing moves, and touch still works.**
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* the strip takes the place of Explain's panel.
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* the top bar keeps its height in Build. During a test it's one row high (AC-M20-29).
  - *Revised 2026-12-23 (M20a; the user agreed), from the build of M20a ([M20a-toolbar.md](M20a-toolbar.md)):* the iPad's rows are at y = 5–49 and 53–97. The right-hand group ends at the toolbar's edge, and the spare room is between the groups. The 1024 px mouse window has two tall rows (AC-M20-19).
  - **The top bar keeps its height:** 83.8 ± 0.5 px on the laptop, 104 px on the 1024 mouse and the iPad. So the free rectangle and every level's framing are unchanged (until AC-M14-38).
  - **The toolbar keeps its rows:** two rows on the laptop and on the iPad (y = 6–50 and 54–98, within 1 px); on the 1024 mouse, every control lies inside the 104 px bar (it has three rows today).
  - **Room to spare:** on the iPad, in the widest state (all four hints revealed, Force Analysis on), each toolbar row's last control (hidden slots included) ends at least 4 px before the toolbar's right edge. On the laptop, at least 4 px too.
    - *Probed 2026-12-08:* `chrome.spec.ts` and `widths.spec.ts` → today: iPad 40.5 and 6.2 px spare, laptop 35.4 and 152.3. As E2 to E5 were written, both iPad rows overflow (about +42.7 and +26 px). With Q1's recommendation the estimate is about 42 and 11 px (iPad) and 27 and 147 px (laptop). *To be measured on the build*: these are estimates from text widths.
  - **AC-M13-03 holds after the restyle**, including the hint button's three labels (AC-M14-35): every toolbar control has the same box within 0.5 px in every state of AC-M13-03's list, and with "Hint (4 left)", "No more hints" and "Show hints".
  - **Nothing overflows:** every visible button's content fits its box (`scrollWidth ≤ clientWidth + 0.5`), on all three viewports. Cancel's slot is 72 px, not 64 (Q1), so "Cancel" with its icon fits.
  - **Touch:** on the iPad (touch, DPR 2), in Build, Force Analysis (stable and unstable), placing, Test mode, the result panel (both forms), the replay, the explanation, the compare view, both dialogs, level select and the menu: every visible control is at least 44 × 44 px, lies inside the viewport, and is the topmost element at its centre (AC-M13-24's check, over every state).
  - **The bottom band:** the replay bar and the result panel stay within the band's 200 px (laptop) and 180 px (iPad).
    - *Probed 2026-12-08:* the replay bar is 100 px (laptop, one row of controls ending at x = 1171 of 1268) and 164 px (iPad); icons change its first row by about +35 px on the laptop (estimate), still inside.
- **AC-M14-35** `[Browser]` + `[Logic]` (§8; revises AC-M8-01's wording; decision E11). **A way back to hidden hints.**
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* the Hint button isn't shown in Test mode, on the result panel or in the replay (AC-M20-28).
  - *Revised 2026-12-23 (M20a; the user agreed), from the build of M20a ([M20a-toolbar.md](M20a-toolbar.md)):* the Hint button is wide enough for every one of its labels, at one fixed width (AC-M20-19).
  - **`[Logic]`:** `hintButtonLabel(4, true)` is "Show hints"; `hintButtonLabel(n)` and `hintButtonLabel(n, false)` are as today for n = 0 to 4.
  - **In Build, once all four hints are revealed:**
    - while you've hidden them (`hint-toggle`, so the panel is collapsed) or collapsed the left rail (`left-rail-toggle`), `hint-button` reads "Show hints", is enabled, and its title is "Show your hints again" (check in play-test);
    - pressing it opens the rail if it's collapsed, expands the panel (`hint-toggle` reads "Hide hints"), and scrolls the panel so hint 4's item, with its buttons, is fully in view (AC-M13-05's rule). *Revised 2026-12-09 (M14e1 build; the user agreed):* if the item is taller than the panel (hint 4 with "Why this works" open on the iPad: 545 px in a 503 px panel), its top is at the panel's top and its buttons are in view;
    - then it reads "No more hints" and is disabled, as today.
  - **With fewer than four revealed**, the button works as today (AC-M8-01): it reveals the next hint and expands the panel.
  - **In Test mode, on the result panel and in the replay** it's disabled, with the label it had in Build.
  - **Its box never changes:** its minimum width is that of "No more hints" (94.5 px on the iPad today, 96.5 px on the laptop), so its box is the same for all three labels and for "Hint (N left)", within 0.5 px (AC-M14-34).
  - *Probed 2026-12-08:* `chrome.spec.ts` → today, with the hints hidden, the button still reads "No more hints" and is disabled. "Show hints" is 65.7 px of text, so it fits.
  - *Revised 2026-12-22 (M19b First steps, approved by the user; [M19-usability.md](M19-usability.md)):* with fewer than four hints revealed, a press also opens a collapsed left rail and brings the new hint into view (AC-M19-11).

*CI time budget (M14e1):* about 3 minutes of new tests: about ten browser tests (AC-M14-30 and 31 walk the states on two viewports, 32, 33's scan, 34 on three viewports, 35 twice) at 15–20 s each, and logic tests under 5 s. Probes of the same walks took 1–4 s each locally with the fake clock. With M14a to c's tests, no acceptance job goes near 20 minutes.

*Test notes (2026-12-08, from writing M14e1's tests; the user agreed, all as recommended):* (1) level tiles are not "buttons" for AC-M14-31's look; their touch size is still checked (AC-M14-34). (2) A toggle whose icon changes with its state may list either icon in `CONTROL_ICONS`; the screen test checks the icon for the current state. (3) `ICONS` entries may be path `d` data or `<path d="…">` markup; the build chat says which it used. (4) Until AC-M14-36 (M14e2), AC-M14-33's glyph scan covers locked tiles' rows (the lock) and the key line, not the ★☆☆ rows; M14e2's tests widen it. (5) The swatch chip (A6) is checked as at most 14 px including its 1 px border. (6) The 6 px compact corners apply to `.toolbar` buttons without touch; 10 px elsewhere. (7) "The same weight when off" means one weight for on and off toolbar toggles; with a dialog open, AC-M14-34's touch check covers only that dialog's or screen's own controls (the dim covers the rest); controls scrolled out of a scrolling panel are exempt from the position check.

### M14e2: stars, sun, framing and contrast as framed
- **AC-M14-36** `[Browser]` (brief §1.5; decision E7; revises AC-M8-08's star text and AC-M13-15's key line). **Stars are drawn, not typed.**
  - *Revised 2026-12-23 (M20c; the user agreed), from the build of M20c2:* a locked card's name is "First bridges, level 6, locked." (AC-M20-11), not "0 of 3 stars". The padlock icon stays.
  - Each star (`result-star`, `level-star`) holds one `starSvg`: 20 × 20 px on the result panel and 16 × 16 px on tiles, and no text.
    - **solid:** the fill part is `#f5a623`, with the ink outline (1.5 px);
    - **semi-solid (`assisted`):** the fill part covers the left half only (its box is at most 50% of the star's width plus 0.5 px), and nothing is drawn outside the star's own box (AC-M13-15's check still passes);
    - **empty:** the outline only, no fill part.
  - `data-state`, `role="img"` and the accessible names ("star earned", "star earned with help", "star not earned") are unchanged, and so is each tile's and the result's star label (for example "3 of 3 stars").
  - **The key line** reads "Earned with help: pass on your own to fill it in." after a 16 px semi-solid star icon (it replaces "◐ "). **A locked tile** shows the `lock` icon, and its label stays "0 of 3 stars".
  - "Not played yet" and the result panel's empty star row after a loss are unchanged (AC-M13-15).
  - *Probed 2026-12-08:* `npm run probe -- first-crossing` → "Cost $1,821 of budget $2,750 (66%)", a win at 4.17 s with no failure: the ★★★ fixture (★★★ at $1,910 or less).
- **AC-M14-37** `[Browser]` (brief §4, "cheerful win"; decisions C11, E8; check in play-test). **The earned stars pop in, one after another.**
  - When the result panel opens after a pass, each earned star (solid or semi-solid) has one animation (`getAnimations()`): from scale 0.3 and opacity 0 to scale 1.15, then 1, over 120 ms, starting k × 120 ms after the panel opens (k = 0, 1, 2 for the 1st, 2nd and 3rd earned star). Empty stars have none.
  - A star is never at scale 0, so it's visible from the start. `data-state` and the names are set at once; only the drawing animates.
  - **No pop again:** ~~switching to the compact form (Explain) or back starts no new animation~~ redrawing the result panel (later frames, a resize) starts no new animation. *Revised 2026-12-08 (found writing the tests: Explain is offered only after a loss, which shows no stars; the user agreed).*
  - **Reduced motion** (`page.emulateMedia({ reducedMotion: 'reduce' })`): no animation; the stars are there at once.
- **AC-M14-38** `[Logic]` + `[Browser]` (M14b Q3; decision E10; revises AC-M13-02's centring, dated note). **The flag's cloth is never cut.**
  - **The cloth's size** (*added 2026-12-09*, M14a play-test; the user agreed; revises AC-M14-07's 24 × 16 px): the chequered cloth is sized in metres like the pole, **0.9 × 0.6 m**, never smaller than **24 × 16 px**: `flagClothPx(zoom) = { width: max(24, 0.9 × zoom), height: width × 2/3 }`. It keeps its 3 × 2 squares, its ink outline and its colours, and still hangs from the pole's top towards the end of the road. `getDrawnStructure().goal` adds `cloth: { width, height }` in screen pixels. At the levels' opening zooms (about 17.5 to 72 px per metre) that is 24 to about 65 px wide (*revised 2026-12-09, probed figures; the user agreed*).
  - **Whenever the camera frames** (a level opens, Fit view, an automatic re-frame while `autoFrame` is true), the goal flag's pole is at least 30 px left of the free rectangle's right edge (−0.5 px tolerance), so its 24 px cloth is in view. *Revised 2026-12-09 (the cloth's size, above):* the room to the right of the pole is at least **the cloth's width plus 6 px, and never less than 30 px**: `max(30, flagClothPx(zoom).width + 6)` at the zoom the framing chooses.
  - **What's framed:** the scene of interest, widened on the right where needed to reach 30 px past the pole (*revised 2026-12-09:* the room above, which depends on the zoom; the framing solves for it). "All four corners inside", "centred within 1 px on its tighter axis" and "the largest zoom" of AC-M13-02 apply to that box. The camera's zoom limits (M2) win over the 30 px.
  - **Not after you pan or zoom** (`autoFrame` false), and not in Test mode, the result or the replay, where the camera stays put (AC-M13-02, revised 2026-12-07).
  - **`[Logic]`:** `frameScene` with `clearRightOfX` over the ten levels, at the laptop's and the iPad's free rectangles (`layoutRects` with top bars of 83.8 and 104 px), rail open and collapsed (40 framings): the rule above holds, and on every framing that already had 30 px the camera is the same as without the option, to the last bit.
  - **`[Browser]`:** on Last crossing on the iPad (rail open), after opening the level and again after Fit view: the pole is at least 29.5 px from the free rectangle's right edge, and `expectFramed` (AC-M13-02's helper) passes on the widened box.
  - *Probed 2026-12-08:* `flag.spec.ts` → the clearance today is the zoom × 1 m on eight levels: Last crossing 22.8 (laptop) and 17.8 px (iPad), The canyon 29.3 and 22.8, Heavy river 33.2 and 25.9; Cable stays and Marsh 175 and 136.4. Identical to pass 1. *Probed in pass 1:* the zoom changes by at most 1.6% (Last crossing, iPad: 17.77 → 17.48 px per metre).
  - *Revises AC-M13-02 (dated note added 2026-12-09):* "*Revised by AC-M14-38 (2026-12-08):* the framed box is the scene of interest widened to 30 px past the goal flag's pole; centring and the largest zoom apply to that box."
- **AC-M14-39** `[Logic]` + `[Browser]` (brief §1.6 rule C5, §2; decision E9; revises AC-M14-22's sun bullet, dated note; check in play-test). **The sun sits in the free sky, clear of the bridge.**
  - **`[Logic]`:** `placeSun` puts the centre at 12% (left) or 88% (right) of the free rectangle's width from its left edge, and at 30% (morning, sunset, dusk), 20% (afternoon) or 12% (midday) of its height from its top; then, if the disc (26 px radius) would come within 8 px of the framed build area, it moves straight up until it's 8 px clear. Overcast (Marsh) has no sun. The side is M14c's (`Mood.sun.side`).
  - **When it's placed:** whenever the camera frames (AC-M14-38's list) and when the viewport is resized. Otherwise it stays fixed on the screen: when you pan or zoom, when the left rail hides in Test mode, and in the result and the replay. A sun that stayed put may then sit behind members; it's a backdrop, drawn first (AC-M14-22's order).
  - **`[Browser]`:** on Soft ground on the laptop with the rail collapsed (where the sun moves up): `getScenery().sun.at` equals `getLayout().sunPlacedAt`, the disc is at least 8 px from `framedBuildArea`, and it's inside the free rectangle. Drag the scene 100 px: `sun.at` doesn't change. Start a test (the rail hides): `sun.at` doesn't change. Press Fit view: it's placed again.
  - *Probed in pass 1 (2026-12-08, scratch Python over the framings):* the sun moved up on 11 of 36 framings (Soft ground at all four, Heavy river at three, Wider gap and The canyon with the rail closed); it was always inside the free rectangle, at least 11.6 px below its top, and at least 8.0 px clear. *To be re-probed with AC-M14-38's framing* when the test is written (the zoom changes by at most 1.6% on three levels).
  - *Revises AC-M14-22 (dated note added 2026-12-09):* "*Revised by AC-M14-39 (2026-12-08):* the sun is placed in the free scene rectangle by time of day and kept 8 px clear of the framed build area."
- **AC-M14-40** `[Logic]` (brief §0, §1.6 rules C1, C3, C5). **Contrast as framed, on every level.**
  - Worked out DOM-free with `layoutRects`, `frameScene` (with AC-M14-38's option) and `placeSun`, on all ten levels, at the laptop's and the iPad's sizes, with the rail open and collapsed (40 framings):
    - the sun's whole disc is inside the free rectangle and at least 8 px outside the framed build area (rule C5); Marsh has none;
    - the flag pole has at least 30 px to its right;
    - the sky gradient (`Scenery.sky`), sampled every 4 px down the framed build area's height, is at least 3.0:1 against ink (rule C1) and at least ΔE2000 15 from every stress colour (rule C3).
  - *Probed in pass 1:* the sky sampled every 1% between its stops is never worse than at the stops: lowest 3.09:1 and ΔE2000 19.8 (`canyon-sunset`). `river-dusk` and `canyon-sunset` suns are ΔE2000 13.6 from warn, which is why C5 matters.

- **AC-M14-43** `[Browser]` (*added 2026-12-09*, M14e1 play-test: "the text seems relatively thin" next to the blocky chrome; mock-up and fit check `docs/design/m14e-text-weight.md`; the user chose option B, medium text with extra-bold titles, no rounded font, the whole interface; revises AC-M14-30's and AC-M14-31's "weight 700", dated notes). **Firmer text, same sizes.**
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* the strip's title takes the place of the card's.
  - *Revised 2026-12-23 (M20a; the user agreed), from the build of M20a ([M20a-toolbar.md](M20a-toolbar.md)):* toolbar labels are at weight 600, with the text sizes in AC-M20-18.
  - *Revised 2026-12-23 (M20c; the user agreed), from the build of M20c1 (menu) and M20c2 (level select):* these screens' titles are cream letters with a dark edge, at weight 800 or more (AC-M20-04, AC-M20-14), not ink.
  - **Titles** (`result-title` and the `result-level` and `result-status` inside it, `card-title`, the menu's and level select's `.screen-card h1` and `h2`, and the top bar's level title, `level-title`) are at weight **800**, in ink.
  - **Every other piece of text** in `#ui` (body text, labels, buttons on and off, the toast, the legends) is at weight **500**, or **600** where it is 600 today (emphasis such as `strong` may be heavier). No visible text in `#ui` has a computed weight below 500. Checked on the same walk as AC-M14-30 (every state, laptop and iPad).
  - **Sizes don't change:** no font size changes, and no font is added (system fonts only, so nothing is added to the single file but a few CSS rules). Toggles keep one weight for on and off (AC-M14-31).
  - **The fit holds** under the pinned test font, DejaVu Sans, which has only Book and Bold (500 shows as Book, 800 as Bold, as 700 did): every M14e1 size check (AC-M14-30, 34, 35) and AC-M13-01 and 03 still pass unchanged.
  - *Checked 2026-12-09:* M14e1's build (`b18ac1f`) with option B's CSS added in a scratch copy: AC-M14-29 to 35 (with the copies of `chrome-panels.spec.ts` and `chrome-buttons.spec.ts`) and AC-M14-43, all pass on the laptop, the laptop at 1024 px and the iPad.
  - *Probed 2026-12-09 (design-reviewer, `docs/design/m14e-text-weight.md`):* with Inter standing in for the system font, medium body text and semibold buttons (option A, heavier than this) caused no overflow or wrap and no new toolbar row; boxes grew 0.5–6 px. Option B is lighter than A on buttons. On Windows 10, Segoe UI has no medium, so body text there looks as today and only the titles change. Check in play-test on the Mac, iPad and Windows.

*CI time budget (M14e2):* about 1.5 minutes: about five browser tests (36 on the result panel and level select, 37, 38, 39) at 15–20 s, and logic tests (two 40-framing sweeps) under 5 s.

*Test notes (2026-12-08, from writing M14e2's tests; the user agreed, all as recommended):* (1) the half star must be a half-star shape, not a `<clipPath>`: AC-M14-36's "fill box at most 50% + 0.5 px" is tested literally, and a clipPath child would fail AC-M13-15's "nothing outside the star" check. (2) M14c's sun test (`scenery-sky-grid.test.ts` lines 78–94) stays as it is until M14e2 is built; its revised copy is `tests/m14-updates/acceptance/m14/scenery-sky-grid.test.ts.txt` (a `.txt` so typecheck skips it), swapped in with M14e2. (3) `tests/support/m14e-framing.ts` calls `frameScene` through a typed alias so it compiles before and after the build; drop the alias once M14e2 is built. (4) AC-M14-37 is read through Web Animations slowed with DevTools, because the fake clock doesn't drive them; contract details are in `tests/support/hook-m14e.ts`'s header. Re-probed with the 30 px framing (2026-12-08): no criterion number changes.

### Interactions (which wins)
- **AC-M13-01 and 03 win** over every look choice: a radius, border, icon, weight or label that would move a toolbar control between states, add a toolbar row, or change a bar's height is changed, not the layout (Q1).
- **The touch rule (M12) wins** over the compact look: touch buttons keep 44 × 44 px and 10 px corners.
- **Rule C5 wins over the sun's fraction**; **the 30 px flag rule wins over AC-M13-02's centring**; **the camera's zoom limits win over the 30 px**. Neither rule applies after you've panned or zoomed, or during a run.
- **Physics colours** stay only in the legends, the failure banner, AC-M13-25's warning and the compare view's figures.
- **M14a's swatches (A6)** keep their 1 px ink border inside the restyled material buttons (AC-M14-31).
- **Reduced motion** (C11) stops the stars' pop and the press movement. The look is otherwise the same.
- **An unstable design** keeps AC-M13-25's bar: the warning first, in its pink box, inside the 72 px cap; the colour-mode toggles stay hidden. **A slack cable** is only on the canvas, so M14e changes nothing for it.
- **Unchanged:** the physics, `SimResult`, the replay frames, the hook's reports (apart from the two `getLayout()` additions) and saved progress (AC-M13-23).

### Earlier criteria this revises, and tests likely to need updating
Each revised criterion gets a dated note, "Revised by AC-M14-NN (2026-12-08)", once this section is approved. Tests found by searching `tests/` on this branch.

| Change | Old criteria | Tests likely to need updating |
|---|---|---|
| "Show hints" (AC-M14-35) | AC-M8-01 (dated note) | none expected: `hintButtonLabel` keeps its one-argument form (`tests/unit/learning/hints.test.ts:24`, `tests/acceptance/m08/hints-schema.test.ts:224`); `m08/around-test.spec.ts:70–71` checks "No more hints" with the panel expanded, which stays |
| SVG stars (AC-M14-36) | AC-M8-08 ("the text of each star is ★ or ☆") | `tests/acceptance/m08/assisted.spec.ts:50, 73` and its `tests/m13-updates/` copy (`toHaveText('★' / '☆')`); `tests/acceptance/m06/flow.spec.ts:91` (`toContainText('★'.repeat(r.stars))` on a tile): check `data-state` instead |
| Icons in place of ▾ and ◐ (AC-M14-33, 36) | AC-M13-05 ("More below ▾"), AC-M13-15 (the key line's "◐") | `tests/acceptance/m13/layout.spec.ts:385`, `tests/acceptance/m13/results.spec.ts:141` |
| The flag's 30 px (AC-M14-38) | AC-M13-02 (dated note) | none: `expectFramed` runs only on First crossing, which has 67.6 px (laptop) and 52.7 px (iPad) |
| The sun's place (AC-M14-39) | AC-M14-22 (dated note) | `tests/acceptance/m14/scenery-sky-grid.test.ts:78–94` (12% / 88% of the width, 22% of the height) |
| Grape, ink title, normal-weight toggles (AC-M14-31) | none (AC-M6-13 and AC-M13-14 test the `primary` class, not its colour) | none found: no test reads a computed colour or font weight of the chrome |

### Dependencies and risks
- **M14a, M14c and M14b built first.** AC-M14-31 relies on A6's swatch border; AC-M14-39 and 40 on M14c's `sceneryOf`, moods and `getScenery()`; M14c also adds the reduced-motion read that AC-M14-31 and 37 use.
- **The iPad toolbar is tight (Q1).** If the build can't keep 4 px spare per row with Q1's measures, the fallback is to narrow the touch HUD (today 140 px), which wraps the cost onto more lines inside the 104 px bar. That's a layout change, so it comes back to you.
- **Fonts:** the widths are measured in the pinned test font (DejaVu Sans), which is wider than the iPad's system font, so the iPad itself has more room than the tests.
- **The 30 px rule** changes the zoom on Last crossing, The canyon and Heavy river by up to 1.6%, so M14b's confetti start and AC-M14-39's sun numbers are re-probed when the tests are written.

### Implementation tests expected
- **Unit:** `CHROME` pairs (as AC-M14-29), `icon()` attributes, `starSvg()` for the three states, `hintButtonLabel` / `hintButtonTitle` with `hidden`, `placeSun` (each time of day, the move up, overcast), `frameScene` with and without `clearRightOfX` (the same camera when the pole already has room).
- **Integration:** the toolbar, replay bar and result panel render each control's icon from `CONTROL_ICONS` with the words after it; the hint button's label follows `hidden` and the rail state; the sun is placed on framing and not on a pan (`app.ts` with a fake canvas).
- **E2E:** none new. WF-04 (first time), WF-08 (getting help) and WF-12 (tablet) run unchanged as a check that the restyled controls still work by mouse and touch.

### Manual sign-off
Use the laptop and then the iPad (landscape), and look out for the following.
- [ ] Panels and buttons look like one family with the bridge's outlines; nothing looks see-through.
- [ ] The laptop's small toolbar buttons with 6 px corners look neat, not like pills (E2).
- [ ] Pressing a button feels like pressing it (the lip shrinks, the button sinks 2 px), and nothing next to it jumps.
- [ ] You can tell at a glance which tool, material and colour mode is on, on both devices, including in sunlight on the iPad (Q1: no bold).
- [ ] Test, Next level and See it read as the main action; Explain doesn't look like a warning.
- [ ] Every icon is clear without reading the word; nothing looks like an emoji.
- [ ] The two dialogs feel blocking; the result panel doesn't.
- [ ] After hiding the hints, "Show hints" is easy to find and brings them back where you expect.
- [ ] Stars read at a glance on the result panel and the tiles; the half star is readable at 16 px; the pop feels cheerful, not slow.
- [ ] The sun never sits on the bridge when a level opens, and the morning sun at 30% looks right on the iPad (E9).
- [ ] The flag is never cut at the right edge.
- [ ] The See it message reads well as an ink toast (Q3).

### Questions for you on M14e (pass 2): answered 2026-12-08, all as recommended (recorded above)
As asked:
1. **The iPad toolbar has no room for E2 to E5 as written.** Today its second row has 6.2 px spare with "No more hints". A 2 px border adds 2 px to most buttons, bold "on" text adds 4 to 12 px per toggle (Force Analysis +11.9), and Test's icon about 5 px, so both rows would overflow and the toolbar would wrap under the canvas again (probed above).
   - **Recommended: the restyle adds no width.** The 2 px border takes 1 px from the padding; toggles that are on keep their normal weight (the tint, the grape border, the 2 px grape ring and grape text carry "on"); toolbar icons are 14 px on touch too; Cancel's slot grows from 64 to 72 px (its label already overflows by up to 2.6 px); on touch, toolbar controls sit 2 px apart, not 3. Estimated spare: iPad about 42 and 11 px, laptop about 27 and 147 px. The test requires at least 4 px per row.
   - Alternative: keep bold (E4 as agreed) and narrow the touch HUD from 140 to about 100 px to make room (the cost wraps onto four lines).
   - Alternative: let the touch toolbar take three rows in a taller top bar (revises AC-M13-01's 104 px and costs about 46 px of scene).
2. **"Scaled" is almost invisible today.** In Force Analysis's bar, the colour-mode toggle that's on has white text on a pale blue fill (1.15:1), because the general "on" colour leaks into it. M14e1 replaces the look anyway.
   - **Recommended: a one-line fix now** (ink text while on), raised with the next build chat as an M13 play-test fix, with no criterion change.
   - Alternative: leave it until M14e1.
3. **See it's message toast** is a dark, slightly see-through box.
   - **Recommended: opaque ink with white text (16.78:1), 10 px corners and no lip**, so it reads as a passing notice, not a panel.
   - Alternative: a white panel with the ink border and lip, like the others.

### Decisions for you (E1 to E13): as asked (answered 2026-12-08, above)
Numbered so you can answer in one message. (play) marks a choice you'll see; each is checked in play-test.
- **E1. Slices.** **Recommended: two slices, M14e1 (29 to 35) first, then M14e2 (36 to 40).** Alternative: one slice of 12.
- **E2. Corners (play).** **Recommended: panels 14 px and buttons 10 px, as the brief says, but 6 px on the laptop's compact toolbar buttons**, which are 23.6 px tall, so 10 px would make them almost pills. Alternative: 10 px everywhere.
- **E3. The lip and the press (play).** **Recommended: the 3 px ink lip at 18% under panels and buttons. While a button is held, its lip shrinks to 1 px and the button moves down 2 px (no movement with reduced motion).** Alternative: only the lip shrinks.
- **E4. A toggle that's on (play).** The brief's tint `#f1e9f8` is only 1.18:1 against white, and a grape border is 1.7:1 against an ink one, so on and off would be hard to tell apart. Today's "on" is solid blue. **Recommended: the tint, a grape border, grape text at weight 600, and a 2 px grape ring inside the border (so the edge reads as 4 px of grape).** Alternatives: the brief's tint and border only; or solid grape with white text (it then looks like a main action).
- **E5. The icon set (play).** **Recommended: the game's own line icons, on a 24-unit grid, drawn 14 px in the laptop toolbar and 16 px elsewhere, with a 2 px stroke, round ends and `currentColor`.** Alternatives: filled icons; or replace only the emoji (🔒, ⏪, ⏮, ⏭) and keep the other glyphs.
- **E6. Which glyphs become icons.** **Recommended: every glyph in a control:**
  - ☰ Levels and Menu, ✕ Cancel, Close and Result, ▶ Test, Play and Step, ❚❚ Pause, ■ Reset, ◀ Step, ⏮ and ⏭ Mark, ⚠ Failure, ⏪ Replay;
  - → Next level, ← Menu;
  - ▾ More below, ▸ and ▾ The physics, ‹ and › on the rail's tab;
  - the 🔒 on tiles and the ◐ in the key line.
  - Keep the text stars in "★★ at $X or less" and the "¼×" in Slow-mo, since they're words, not controls.
  - Alternative: leave the small arrows (▾, ▸, ‹, ›, →, ←) as text.
- **E7. Stars (play).** **Recommended: SVG stars with a 1.5 px ink outline, 20 px on the result panel and 16 px on tiles. They have no text, so two test files change (table above).** Alternative: keep ★ and ☆ as text, styled with an outline in CSS (no test changes, but the shape depends on the system font).
- **E8. Stars popping in (play).** **Recommended: the brief's 0 → 1.15 → 1 over 120 ms per star, each starting 120 ms after the one before, from the moment the panel appears. Only earned stars pop; empty outlines are there at once. With reduced motion there's no pop.** Note: Playwright treats a star at scale 0 as not visible for up to about 360 ms; tests that wait retry. Alternative: start at 30% size with a fade, so a star is never invisible.
- **E9. Where the sun sits (play).** **Recommended:**
  - x at 12% (left) or 88% (right) of the free rectangle's width, keeping M14c's sides;
  - y at 30% of its height for morning, sunset and dusk ("low"), 20% for afternoon, and 12% for midday ("high");
  - if the disc would come within 8 px of the framed build area, it moves straight up until it's 8 px clear;
  - it's placed whenever the camera frames, and stays fixed on the screen otherwise: when the rail hides in Test mode, and when you pan or zoom.
  - Probed: the move was needed on 11 of 36 framings, and the sun always fits (below).
  - Alternatives: re-place it every frame (it follows your pans); or hide it when it would be inside the build area.
- **E10. The flag's 30 px against AC-M13-02.** **Recommended: an M14e criterion with a dated note on AC-M13-02.** The camera frames the scene of interest plus 30 px to the right of the pole, and "centred" and "largest zoom" apply to that box. It costs at most 1.6% of zoom, and no M13 test changes. Alternative: draw the cloth to the left of the pole when it would be cut (no framing change; the flag then points the other way on two levels).
- **E11. The "Show hints" label (play).** **Recommended: "Show hints", and the hint button's minimum width set by its longest label, "No more hints".** Today that label already widens the button from 82 to 96.5 px and moves Speed and Test 14.6 px to the right, a case AC-M13-03's list of states misses. Alternative: "Show hints (4)", matching the panel's own row (86.5 px of text).
- **E12. The result title's colour (play).** Today "Passed!" is green and "Not passed" is red, which are physics colours in the chrome. **Recommended: the title in ink.** The stars and the failure banner carry pass and fail. Alternative: keep green and red there, as one more exception.
- **E13. The backdrop dim (play).** **Recommended: ink at 35% over the whole screen for the two modal dialogs only. The menu and level select keep their pale wash, and the result panel keeps none.** Alternative: the 35% ink dim on the menu and level select too.

### Probe results (M14e, pass 2, 2026-12-08)
Against `main` at `2eccf52` (all of M13 built; M14a to c not built). Scratch specs in `/tmp/claude-0/s/953575297287/scratchpad/m14e2/` (`chrome.spec.ts`, `screens.spec.ts`, `widths.spec.ts`, `flag.spec.ts`; not in the repo), run on the test build (`npm run build:test`) with the pinned font (DejaVu Sans), `deviceScaleFactor: 1`. "iPad" is 1024 × 768 with touch on (`hasTouch`, so `any-pointer: coarse`); "1024 mouse" is the same size without touch, as M13's layout tests run it.
- *Probed 2026-12-08:* `chrome.spec.ts`. **The toolbar's rows (AC-M13-24's baseline).**
  - **iPad:** top bar 104 px; **two rows, y = 6–50 and 54–98**, as the M13e build chat reported (matches the pass-1 expectation). The HUD is a 140 × 39.2 px block at x = 874 (54.8 px tall, three lines, when over budget: still inside the bar). The toolbar runs from x = 120 to 864. Buttons are 44 px tall, 1 px `#c7cfdb` border, 4 px padding, 3 px apart, 7 px corners.
    - Row 1 (Levels to Mirror, with Cancel's hidden 64 px slot) ends at 823.5: **40.5 px spare**.
    - Row 2 (Grid to Test, with the sandbox's hidden 96 px vehicle picker) ends at 845.3 with "Hint (4 left)" (82 px): 18.7 px spare. With "No more hints" (94.5 px) it ends at 857.8: **6.2 px spare**.
    - Every control is the topmost element at its centre.
  - **Laptop (1280 × 800):** top bar 83.8 px; two rows, y = 13.8–37.4 and 49.2–72.8; buttons 23.6 px tall (12 px text, 3 px / 5 px padding). Row 1 has **35.4 px spare** (as in pass 1); row 2 166.9 px, or 152.3 px with "No more hints" (which moves Speed and Test 14.6 px, as in pass 1).
  - **1024 mouse:** the toolbar wraps to **three** rows (y = 13.8, 49.2, 76.8; the last ends at y = 100.4) inside the 104 px bar. Spare: 41.2, 108.7 and 109 px.
- *Probed 2026-12-08:* `widths.spec.ts` (12 px, DejaVu). **What the restyle costs in width.**
  - **Bold (weight 600) against normal:** Build +4.4, Select +4.9, Road +4.1, Wood +4.4, Steel +4.4, Cable +3.7, Mirror +6.7, Force Analysis **+11.9**, Scaled +4.8, % of capacity +9.2, Pause +5.5, Play +3.8, Slow-mo ¼× +7.5, Explain +5.5 px. (The design check guessed about 3 px on Force Analysis.)
  - **Glyph plus space today:** ▶ 13.0, ☰ 14.6, ✕ 13.9, ❚❚ 23.9, ■ 15.2, ⏪ 18.8, ◀ 13.0, ⏮ / ⏭ 14.6, ⚠ 14.6, → / ← 13.9, ▾ / ▸ 9.8, ‹ 8.6 px. An icon plus a 4 px gap is 18 px (14 px icon) or 20 px (16 px).
  - **A 2 px border** adds 2 px to every button that's wider than its minimum width (buttons are `border-box`).
  - **Totals on the iPad, as E2 to E5 were written:** row 1 grows about 12 px (borders) + 30.7 px (bold reserved on seven toggles) = 42.7 px against 40.5 spare; row 2, in its worst state, about 8 px (borders) + 11.9 px (Force Analysis bold) + 5 to 7 px (Test's icon) = about 26 px against 6.2 spare. **Both rows overflow, so the toolbar would wrap to a third row, under the canvas** (the bug AC-M13-24 fixed). See question Q1.
  - **Cancel's slot** is 64 px: "✕ Cancel" (54.6 px of text) already overflows its content box by 0.6 px (iPad) and 2.6 px (laptop); with a 14 px icon and a 4 px gap it needs 58.7 px of content.
- *Probed 2026-12-08:* `chrome.spec.ts`. **AC-M13-16's colour-mode toggles.** Scaled 70.4 × 44 px and % of capacity 110 × 44 px at both sizes (44 px tall on the laptop too), topmost at their centres. Scaled, when on, has a `#e8f0fe` fill, a `#3b6fd4` border and weight 600, **but white text** (the generic `aria-pressed` rule's colour wins): **1.15:1, so "Scaled" is almost invisible today** (question Q2). The toolbar's own "on" is solid blue `#1f6feb`.
  - Force Analysis's bar is 72 px with a stable design, and already scrolls (scroll height 90 px against 71 px: the explainer runs below).
- *Probed 2026-12-08:* same. **AC-M13-25's warning.** With the unstable fixture, the bar is **53.4 px** tall (1 px bottom border, 4 / 10 px padding, 96% white); the message box is 44.4 px (two lines of 18.2 px), `#b71c1c` bold on `#fdecea` (5.74:1), with no border, 1010.8 px wide (laptop) and 754.8 px (1024 and iPad). Not scrolled. A 2 px bottom border makes the bar 54.4 px, well under 72.
- *Probed 2026-12-08:* `screens.spec.ts`. **See it and the compare view (AC-M13-17, 18).**
  - `compare-close` "✕ Close": 81.1 × 30.2 px (laptop), 81.1 × 44 (iPad), topmost. The compare view's fill is `rgba(243, 245, 249, 0.97)`, not opaque.
  - `card-close` "✕ Close" 72.5 × 28.9 / 72.5 × 44; `card-see-it` "See it" 64.2 × 28.9 / 64.2 × 44, green `#2e7d32`; `card-physics-toggle` "▸ The physics" 311 × 20.9 (laptop), 271 × 44 (iPad).
  - See it's message ("The Select tool is on: tap a joint to see its forces.") is the `message` toast: white text on `rgba(31, 41, 55, 0.92)`, 370.5 × 34.2 px at the bottom centre.
- *Probed 2026-12-08:* same. **Every glyph in a control** (scan of `#ui` buttons, selects, star spans and the key line in Build, placing, Test mode, Force Analysis, hints, the compare view, the collapsed rail, Clear's dialog, a failed result, the replay, the explanation, after See it, level select and the menu): ☰ Levels / Menu, ✕ Cancel / Close (×2) / Result, ▶ Test / Play (×2) / Step, ❚❚ Pause (×2), ■ Reset, ◀ Step, ⏮ / ⏭ Mark, ⚠ Failure, ⏪ Replay, → Next level, ← Menu, ▾ More below, ▸ / ▾ The physics, ‹ Hide and › on the rail's tab, 🔒 on tiles, ★ / ☆ stars, ◐ in the key line. **Exactly E6's list.** Undo, Redo and every other control have no glyph today; the main menu has none.
- *Probed 2026-12-08:* same. **Backdrops and the result panel.** Both dialogs' backdrops are `rgba(20, 30, 45, 0.35)` over the whole screen, and the element at the top bar's centre is the backdrop, so the top bar is already dimmed. The result panel has no dim; it's opaque white with 12 px corners and a 1 px `#d5dbe5` border. Its status is green `#2e7d32` ("Passed!", 5.13:1) or red `#c62828` ("Not passed", 5.62:1), bold.
- *Probed 2026-12-08:* same. **Bars in the bottom band.** The replay bar is 100 px on the laptop (one row of controls ending at x = 1171 of 1268) and 164 px on the iPad (two rows and the scrubber), under the band's 200 / 180 px. The result panel is 140 px after a pass and 99.6 / 115 px after a loss. Test mode's sim bar is 44.2 px (laptop) and 58 px (iPad) tall.
- *Probed 2026-12-08:* `flag.spec.ts`. **The flag pole's clearance**, rail open, all ten levels: **identical to pass 1** (laptop 22.8 to 67.6 px, Cable stays and Marsh 175; iPad 17.8 to 52.7, Cable stays and Marsh 136.4), so M13e didn't change the framing, and touch doesn't either.
- *Read from the code (2026-12-08):* **AC-M13-23.** The only stored key is the progress (`src/app.ts`, `src/storage/progress.ts`); nothing else uses `localStorage` or `sessionStorage`. No `prefers-reduced-motion` handling exists yet: M14c adds the `matchMedia` read (its Conventions).
- *Probed 2026-12-08:* scratch Python (WCAG). Grape text on the tint 8.32:1; ink on the tint 14.18:1; muted on the tint 5.77:1; ink on the warning pink 14.67:1; white on ink 16.78:1; the cable swatch against the tint 1.24:1 and against white 1.46:1, but its ink border against it 11.47:1; a white dialog against the 35% dim 2.18:1, the dialog's ink border against the dim 7.71:1; ink text at 40% (disabled) 2.47:1 against white (disabled controls are exempt from WCAG's text rule).
- *Probed 2026-12-08:* `npm run probe -- first-crossing` → "Cost $1,821 of budget $2,750 (66%)", "win (reached_goal) after 4.17 s", "no member or anchor failed": the three-star fixture for AC-M14-36 and 37, unchanged from pass 1. `npm run probe -- last-crossing` → "Cost $11,934 of budget $15,550 (77%)", a win at 13.68 s: the framing fixture with the least flag clearance.

### Probe results (M14e, pass 1, 2026-12-08)
Scratch specs in `/tmp/claude-0/s/084240735335/scratchpad/m14eprobe/` (not in the repo). They read `getCamera()`, `getLayout()` and `worldToScreen()` in the test build (`npm run build:test` on `main` at `853f8ec`), at the pinned font (DejaVu Sans). The laptop is 1280 × 800 with a mouse; the iPad is 1024 × 768 with touch at DPR 2.
- *Probed 2026-12-08:* scratch `framing.spec.ts`. **The flag pole's clearance** (from the pole to the free rectangle's right edge) equals the zoom × 1 m on eight levels, since the goal is 1 m inside the scene of interest's right edge. Cable stays and Marsh have 175 / 136 px.
  - The camera no longer re-frames for a run (AC-M13-02's revision from M13d), so Test mode and the result keep Build's framing. M14b's re-probe (23.8 / 29.8 px) is superseded.
  - Under 30 px:

    | Level | Laptop, rail open | Laptop, rail closed | iPad, rail open | iPad, rail closed |
    |---|---|---|---|---|
    | Last crossing | 22.8 (cloth cut by 1.2) | 28.7 | **17.8 (cut by 6.2)** | 22.8 (cut by 1.2) |
    | The canyon | 29.3 | 36.9 | 22.8 (cut by 1.2) | 29.3 |
    | Heavy river | 33.2 | 41.9 | 25.9 | 33.2 |

  - All the others are 31.8 px or more. The pole's top is 243–356 px below the free rectangle's top everywhere.
  - Framing with the 30 px rule changes the zoom by at most 1.6% (Last crossing, iPad: 17.77 → 17.48 px/m).
- *Probed 2026-12-08:* same. **The sun as AC-M14-22 places it** (12% / 88% of the canvas, 22% down, radius 26 px):
  - with the left rail open, the left-hand sun (First crossing, River crossing, Last crossing) is under the rail, outside the free rectangle, at both sizes;
  - its disc overlaps the framed build area on Soft ground (laptop, by 5.1 px; rail closed at both sizes) and with the rail closed on Wider gap and The canyon (laptop).
- *Probed 2026-12-08:* scratch Python over the same framings. **E9's placement:**
  - the sun moved up on 11 of 36 framings: Soft ground at all four, Heavy river at three, Wider gap and The canyon with the rail closed;
  - it's always inside the free rectangle, with at least 11.6 px above the disc (Soft ground, laptop, rail closed) and at least 8.0 px clear of the build area;
  - the free space above the framed build area is at least 66.4 px (First crossing, iPad, rail closed), enough for the 52 px disc.
- *Probed 2026-12-08:* scratch `palette.py` (WCAG and CIEDE2000):
  - **the sky gradient** sampled every 1% between its stops is never worse than at the stops: lowest ink contrast 3.09:1 (`canyon-sunset`), lowest ΔE2000 19.8 (`canyon-sunset`, against danger). So AC-M14-40's sky check holds for the ten moods.
  - **Suns:** `river-dusk` and `canyon-sunset` are ΔE2000 13.6 from warn (M14c's P4), so keeping them out of the framed build area (C5) matters.
  - **Chrome:** ink on white 16.78:1; muted `#5b5870` on white 6.83:1; white on grape 9.85:1; ink on the tint 14.18:1; muted on the tint 5.77:1; grape border against white 9.85:1 and against the tint 8.32:1.
  - **Weak pairs:** the tint against white is 1.18:1 and ink against grape 1.7:1 (E4); the star `#f5a623` against white is 2.03:1, so its ink outline (8.28:1) carries it; a 35% ink dim over white is 2.17:1 against a white dialog.
- *Probed 2026-12-08:* scratch `chrome.spec.ts`. **Today's chrome:**
  - **Borders:** buttons have a 1 px `#c7cfdb` border (1.57:1 against white) and 7 px corners.
  - **Panels:** 94–97% white; the result panel and screen cards are opaque, with 12 px and 14 px corners.
  - **Colours:** the main action is green `#2e7d32` (white text 5.13:1); "on" is solid blue `#1f6feb` (4.63:1); disabled is 40%.
  - **Stars:** ★ and ☆ in `#f59e0b` (2.15:1 against white), 18 px on the result panel and 14 px on tiles.
  - **Backdrops:** the modal backdrop is `rgba(20, 30, 45, 0.35)` over the full screen; menus have a pale wash at 82%.
- *Probed 2026-12-08:* same. **The toolbar's room:**
  - **Laptop:** two rows in an 84 px top bar; the first row has 35.4 px spare (10 controls) and the second 166.8 px. Toolbar buttons are 23.6 px tall (12 px text, 5 px padding).
  - **iPad (touch):** three rows (6, 54 and 102 px) in a 104 px top bar (Risks).
  - **Glyph widths:** "▶ " is 13.4 px, "☰ " 14.6 px and "❚❚ " 27.9 px; a 14 px icon plus the 4 px gap is 18 px, so Test grows about 4.6 px and Levels stays inside its 70 px minimum.
  - **Replay bar:** 100 px tall on the laptop (controls to x = 1171 of 1268) and 164 px on the iPad (two rows of controls), under the band's 200 / 180 px. The result panel is 160 px after a pass.
- *Probed 2026-12-08:* scratch `hints.spec.ts` and `measure.spec.ts`. **The hint button:**
  - it's 82 px wide with "Hint (4 left)" (68.7 px of text) and **96.5 px with "No more hints" (84.5 px)**, which moves the vehicle picker, Speed and Test 14.6 px to the right at both sizes;
  - "Show hints" is 65.7 px and fits in 82 px;
  - when the hints are hidden or the rail is collapsed, the button still reads "No more hints" and is disabled.
- *Probed 2026-12-08:* `npm run probe -- first-crossing` → $1,821 of $2,750, a win at 4.17 s with no failure: the ★★★ fixture for the stars (★★★ at $1,910 or less).

---

## M14d: speed, size and "nothing else changes" (Approved 2026-12-09)

**Approved 2026-12-09** by the user, all as recommended: (Q1) keep decision 5's two cached layers as well as AC-M14-41; (Q2) draw live while the camera moves and rebuild once it has been still for 150 ms, with no 25% margin (revises decision 5); (Q3) clouds passing in front of the ridges is accepted, checked in play-test; (Q4) frame time is the drawing's script time, the time between frames recorded but not bounded; (Q5) the size limit is +60 KB (61,440 bytes) over the M13 baseline, revising decision 9, and each slice records its growth in its build handoff. **AC-M14-41 comes forward:** it is built first in M14b's build (the probe found today's frames slow on the iPad canvas because `sceneryOf` re-checks the props' colours every frame), and its test is written now: `tests/acceptance/m14/scenery-facts.test.ts` (3 logic tests, about 1 s), with `support/scenery-cases.ts` and the fixture `tests/fixtures/m14d/scenery-before.json` (SHA-256 hashes of `sceneryOf`'s output for 10 levels × 2 cameras × 3 looks × 2 clocks, captured 2026-12-09 from `main` `4ca92ea`; checked: the three fail on `main`, and pass with a scratch `sceneryFacts` alongside all of M14c's logic tests, 45/45). `sceneryFacts`'s `floor` is `floorOf`'s, without `clipY`. The other M14d tests wait until M14b and M14e are built and re-probed.
Built last, after M14b and M14e. The outline's IDs AC-M14-25 to 28 are kept; the two new criteria take the next free IDs, **AC-M14-41 and 42**. Questions for you are numbered Q1 to Q5 at the end of this section. Numbers marked "*Re-probe once M14b and M14e are built*" are today's, measured with M14a and M14c only; M14b adds effects to every frame, and M14e restyles the DOM.

**What the probes changed (2026-12-08, against `main` at `4ca92ea`).** Details are under "Probe results (M14d, pass 2)".
- **Today's slow part isn't the drawing.** `sceneryOf` checks every prop's colour against the reserved colours (CIEDE2000) on every frame. That's 3.7 ms of a 4.4 ms frame on the laptop, and 16.8 ms of a 21 ms frame on the iPad canvas with the CPU slowed 4×. Drawing the scenery and the bridge takes 2 to 4 ms there. Working the scenery's fixed facts out once per level (new AC-M14-41) cuts the drawing to about 3.6 ms, inside the brief's 8 ms, with no bitmaps at all (a scratch build, probed).
- **Bitmaps help less in headless Chrome than the brief expected.** With the CPU slowed 4×, the canvas is painted on the slowed thread, outside the script time. Copying two full-canvas bitmaps at DPR 2 costs about 23 ms a frame there; the scenery's gradients and paths about 32 ms. On a real iPad, Safari paints on the GPU, where both are cheap. So the cache (decision 5) is kept, but its benefit can't be proved by a CI timing (Q1, Q4).
- **Parallax and the brief's "translate the bitmaps while panning" don't mix.** The sky is fixed to the screen and the ridges move at 0.3 and 0.6 of a pan, so one bitmap can't be slid along. Recommended instead: draw live while the camera moves, and rebuild once it's still (Q2). The 25% margin then isn't needed.
- **Size:** M14a and M14c have already added 29,598 bytes of the 40 KB (Q5).
- **Nothing else has changed so far:** every level's reference and wrong attempt, their diagnosis and the validation report are identical to the M13 build's, apart from M14c's scenery note.

**Scope.** Two cached scenery layers and their rebuild rule; the scenery's fixed facts worked out once per level; a frame-time measure in the test hook and its bounds; the single file's size against a stored baseline; and a check that the physics, the validation and the diagnosis are exactly as in the M13 build.

**Out of M14d:** the compare view's panes (they keep drawing live, but share AC-M14-41's facts); idle redraws for moving clouds and water (unchanged: every frame while the scenery clock runs, as M14c built it); any change to what's drawn, apart from clouds now being painted over the ridges (Q3); the physics, the hook's existing reports, the level files and saved progress. `LEVEL_SCHEMA_VERSION` stays 2, and nothing new is saved.

**Tests written 2026-12-09** (`tests/support/hook-m14d.ts` and seven files in `tests/acceptance/m14/`). The user agreed (2026-12-09) to the test-writer's readings: a live test's "step" is the replay's step forward; the camera drag uses the middle mouse button; the cloud exclusion is |dx| ≤ 52 and |dy| ≤ 32 px of a cloud's `at`; AC-M14-42 also needs over 60% of the points compared and more than 8 colours; opening a level rebuilds exactly once; AC-M14-26's resize allows one or more rebuilds. The rebuild rule is `cacheStep(rule, key, nowMs)` in `src/render/scenery-cache.ts` (contract in `hook-m14d.ts`).

### Conventions (M14d)
These fix the interfaces the tests rely on. The full contract will be in the header of `tests/support/hook-m14d.ts`.

- **The scenery's fixed facts** (`src/render/scenery.ts`, DOM-free): `sceneryFacts(level): SceneryFacts`, memoised per level object (a `WeakMap`), so loading a level works them out once.
  ```
  SceneryFacts = { mood: { id: MoodId; source: 'level' | 'default' }; band: ReturnType<typeof bridgeBand>;
                   grounds: Ground[]; floor: Floor; road: number; props: Prop[];
                   farWall: Bounds; haze: null | { top: number; bottom: number; colour: string; alpha: number } }
  ```
  `sceneryOf(level, camera, opts)` reads them and adds only what depends on the camera, the clock and the look. Its result is unchanged (AC-M14-19 to 24).
- **The cache** (`src/render/scenery-cache.ts`, new). Two offscreen canvases, each the size of the main canvas's backing store (CSS size × DPR), with no margin (Q2):
  - **`back`:** the sky gradient, the sun, the far and near ridges, the horizon trees, the floor's bed and the gorge's far wall: everything drawn before the water today.
  - **`front`:** the banks, the props and the canyons' depth haze: everything drawn after the water today, before the wash.
  - **Drawn live every frame, in this order:** `back`, the clouds, the water, `front`, the wash, the grid, then the structure, vehicles and effects. So the banks still cover the water (M14c build decision 6), and the clouds are now painted over the ridges (Q3).
- **The cache key:** the level object, the canvas's CSS width and height, the device pixel ratio, and the camera's centre and zoom. **Not** in the key: the look (Build, Test, replay, Force Analysis), the scenery clock, reduced motion, the coarse pointer, the grid size, the design, the selection, hints and the guide, the simulation, the colour mode, the result panel and the compare view.
- **The rebuild rule:** when the key changes, the cache is `stale`. While it's stale, the scenery is drawn live, exactly as M14c draws it. On the first frame drawn once the key has been unchanged for **150 ms**, both layers are rebuilt together (one rebuild). The app asks for that frame itself, so it happens even when the scenery clock is fixed or reduced motion is on.
- **Frame stats** (`src/render/frame-stats.ts`, new, DOM-free): `frameStatsOf(samples: number[]): { count; meanMs; p95Ms; maxMs }`. The 95th percentile is the nearest rank: the sorted samples' value at index ⌈0.95 n⌉ − 1. With no samples, each number is 0.
- **What a frame's time is:** the script time of one call of the app's `draw()`, from just before the scenery is worked out to just after the last thing is drawn on the main canvas (the scenery, the cached layers or their rebuild, the live layers, the structure, vehicles, effects, labels and arrows, and the compare view's panes when open), measured with `performance.now()`. It excludes advancing the simulation and updating the DOM panels (Q4).
- **Test hook** (test build only; the single file still has no hook, AC-M2-14):
  ```
  getFrameStats(): {
    frames: FrameStats;                 // the drawn frames since the last reset (frameStatsOf over their times)
    intervals: FrameStats;              // the time between the starts of consecutive drawn frames, in ms; reported, not bounded (Q4)
    rebuilds: { count: number; maxMs: number };   // cache rebuilds since the last reset, and the slowest one's script time
    cache: { state: 'valid' | 'stale' | 'off'; width: number; height: number };   // device px of each layer
  }
  resetFrameStats(): void              // clears frames, intervals and rebuilds; doesn't touch the cache
  setSceneryCache(on: boolean): void   // off: the scenery is always drawn live (state 'off'); on again: stale, then rebuilt by the rule
  ```
  `getFrameStats()` never draws a frame (unlike `getScenery()`, which flushes a pending one), so reading it doesn't change what it reports. `getScenery()` and `getDrawOrder()` are unchanged: the clouds are still reported in `sky`.
- **Fixtures** (probed below):
  - **Frame time:** Heavy river's reference ($9,419 of $12,700, a win at 9.18 s, nothing fails), paused once the simulation's time is at least 4.5 s. The heavy truck is then mid-span: its wheels at 7.0 to 12.5 m on the 20 m gap (its centre passes 10 m at 4.58 s).
  - **Size baseline:** `tests/fixtures/m14d/size-baseline.json`: `{ "file": "bridge-game.html", "bytes": 293343, "commit": "2eccf52", "measured": "2026-12-08", "how": "npx vite build --mode single, vite 7.3.7, vite-plugin-singlefile 2.3.4" }`. Commit `2eccf52` is the M13-done merge; `main` just before M14a was merged (`a5bde12`) has the same `src/`.
  - **M13 baseline:** `tests/fixtures/m14d/m13-baseline.json`, written once by `tests/support/m13-baseline.ts`, run against a git worktree of `2eccf52`:
    `npx tsx tests/support/m13-baseline.ts --root <worktree> --write`. The same file's `captureBaseline(root)` is what the test runs against the current tree. It imports `src/` by path under `root`, so it runs on M13's code unchanged. The fixture records the commit, the command and the date.

### The scenery cache
- **AC-M14-41** `[Logic]` (§11; brief §5.1). **The scenery's fixed facts are worked out once per level, not every frame.**
  - `sceneryFacts(level)` returns the same object for the same level object every time, and a new one for a newly loaded level.
  - `sceneryOf(level, camera, opts)` gives the same `Scenery` as before for every bundled level, look, camera and clock (deep-equal to M14c's result in the existing AC-M14-17 to 24 tests), and its `props`, `banks`, `floor` and `farWall` equal the facts'.
  - **Speed (a target):** after a first call, 200 calls of `sceneryOf` on Heavy river with 200 different clocks and cameras take at most **1 ms each on average** in Node.
    - *Probed 2026-12-08:* scratch `m14d/bench.mts` (Node, today's `sceneryOf`) → First crossing 3.4 ms a call, **Heavy river 10.5 ms**, Last crossing 0.5 ms. With the props worked out once (scratch build), the browser's time for `sceneryOf` dropped from 3.7 to 0.04 ms (laptop) and from 16.8 to 0.27 ms (iPad canvas, CPU slowed 4×).
  - *Revised 2026-12-16 (M15):* Soft ground's stored scenery hashes no longer apply (its anchors changed on purpose); its other checks still do.
- **AC-M14-25** `[Logic]` + `[Browser]` (§11; brief §5.1; decision 5, revised by Q2). **Two cached layers, rebuilt only when the view changes.**
  - **Layers:** `back` and `front`, as in the Conventions, each the main canvas's backing-store size: on the iPad (1024 × 768 at DPR 2) 2048 × 1536 device px, about 12.6 MB each.
  - **Rebuilt (once, 150 ms after the last change)** when: a level opens (including the sandbox and a restart); the canvas changes size (a window resize, an iPad rotation); the device pixel ratio changes; the camera pans or zooms by any amount, whether by a gesture, the fit-view button or a re-framing (AC-M13-02, M14e's 30 px flag rule). Force Analysis opening or closing, when it re-frames the camera (AC-M13-02): one rebuild each, 150 ms after. *Revised 2026-12-09 (Force Analysis re-frames the camera, AC-M13-02; the user agreed): found in M14d's build, opening it shrinks the free rectangle by 72 px and moves the camera (zoom 67.59 → 64.42 on First crossing at 1280 × 800); closing it puts it back.*
  - **Never rebuilt** by: starting, pausing, stepping or ending a test; the replay and its scrubber; the result panel opening, if the camera doesn't move; ~~Force Analysis opening or closing, or~~ Force Analysis's colour mode; building, selecting, dragging a joint or buying a pier; hints, the guide and See it; the grid size; the scenery clock running or being fixed; reduced motion turning on or off; the compare view opening or closing.
  - **While the camera moves** (a drag, a pinch, wheel zooming), every frame draws the scenery live and the cache stays `stale`; one rebuild follows 150 ms after the movement stops. So a gesture costs at most one rebuild (brief §5.2).
  - **Logic:** the rule as a pure function over (cache key, time of the last key change, now), with the cases above: same key → nothing; a new key → stale; stale and still for 150 ms → rebuild; stale and changed again within 150 ms → still stale.
  - **`[Browser]`** (laptop, fake clock, scenery clock fixed): open First crossing and let 200 ms pass: `rebuilds.count` is 1 and `cache.state` is `valid`. Reset the stats, then: load the reference; select a member; ~~open and close Force Analysis; switch its colour mode;~~ change the grid size; show a hint; start a test, run 1 s, pause, step, play to the end; open the replay and scrub it; close it; let the scenery clock run for 1 s; emulate reduced motion. `rebuilds.count` is still 0. *Revised 2026-12-09 (as above):* before that list, open Force Analysis, let 200 ms pass, switch its colour mode, close it and let 200 ms pass: `rebuilds.count` is exactly 2; then reset the stats and run the rest of the list.
  - **`[Browser]`, the camera** (same page, stats reset): drag the scene 40 px in eight 5 px mouse moves, 16 ms apart. During the drag `cache.state` is `stale` and `rebuilds.count` 0; 200 ms after release it's 1. Three wheel-zoom steps 50 ms apart add exactly 1 more. Resizing the viewport from 1280 × 800 to 1024 × 768 adds exactly 1 more, and `cache.width` becomes 1024.
- **AC-M14-42** `[Browser]` (§11; brief §5.1; check in play-test). **The cached picture is the live picture.**
  - With the scenery clock fixed at 0, a frame drawn from the cache matches the same frame drawn live (`setSceneryCache(false)`) within **3 per channel** at every sampled point (a target, to be probed when built), except within 52 px across and 32 px up or down of a cloud's `at` (`getScenery().clouds`), where clouds now cover the ridges (Q3).
  - **Points:** a 32 × 24 grid over the canvas, on the laptop at DPR 1.
  - **Cases:** First crossing in Build (water, the grid), Heavy river in Force Analysis (the wash over the cached layers) and The canyon in Test mode, paused at 0.3 s (the far wall and the haze, no water).
  - *Re-probe once M14b and M14e are built:* M14b's effects and M14e's sun placement are drawn in these frames.
  - *Re-probed 2026-12-09:* the tolerance can't be measured until the cache is built; the 3 per channel stays a target, probed in M14d's build (the build chat reports the largest difference it finds, and any change comes back to you).

### Speed and size
- **AC-M14-26** `[Browser]` (§11; brief §5.2; decision 10). **A frame during a test is quick to draw.**
  - **iPad canvas:** 1024 × 768, DPR 2, touch, the CPU slowed 4× (Chromium's `Emulation.setCPUThrottlingRate`), with the real clock (`useTestBuild({ realClock: true })`). Open the fixture, start the test, pause it at 4.5 s or later, let 200 ms pass (the cache is valid), slow the CPU, reset the stats, and read them after 120 drawn frames (at most 20 s; fewer than 60 frames fails).
    - **In CI:** `frames.meanMs` ≤ **12** and `frames.p95Ms` ≤ **24** (decision 10's loose bound).
    - **Locally** (no `CI` variable): the brief's **8 and 16 ms**.
    - `rebuilds.count` is 0 over the 120 frames, and `cache.state` is `valid`.
  - **A rebuild:** with the CPU slowed 4×, resize the viewport to 1024 × 700 and back: each rebuild's script time (`rebuilds.maxMs`) is ≤ **120 ms**.
  - **Laptop:** 1280 × 800, DPR 1, not slowed, the same fixture: `frames.meanMs` ≤ **4** locally and ≤ **6** in CI.
  - **The intervals** (`intervals`) are written to the test's output for the record, not bounded (Q4).
  - *Probed 2026-12-08:* scratch `m14d/frames.mts` (a scratch build of `main` timing `draw()`'s parts; Heavy river's reference, the run going, 2 s) → **today it fails:**

    | Build | Viewport | Draw time, mean (`sceneryOf` + scenery + bridge) | Interval mean / p95 |
    |---|---|---|---|
    | `main` today | iPad, CPU ×4 | 19.7 ms (16.2 + 1.6 + 1.9) | 95.1 / 97.4 ms |
    | `main`, props worked out once (scratch) | iPad, CPU ×4 | 3.6 ms (0.2 + 1.7 + 1.7) | 81.6 / 83.7 ms |
    | M13 (`2eccf52`) | iPad, CPU ×4 | (no scenery; whole frame 4.5 ms) | 22.6 / 25.1 ms |
    | `main` today | laptop | 4.6 ms (4.0 + 0.3 + 0.3) | about 16.7 ms (120 frames in 2 s) |
    | `main`, props worked out once | laptop | 0.7 ms | about 16.7 ms (120 frames in 2 s) |

    The rebuild's time is to be probed when built; today's whole scenery drawing (what a rebuild draws) takes 1.6 to 2.1 ms of script on the slowed iPad canvas. *Re-probe once M14b and M14e are built.*
  - *Re-probed 2026-12-09 on `main` `c0ba6b5` (M14a, b, c, e built; AC-M14-41 built; no cache yet):* scratch `frames.cjs` (a test build of `main` with `draw()` timed as the Conventions define it; Heavy river's reference paused at 4.53 to 4.72 s; 120 frames; scenery clock fixed). **Laptop:** `draw()` mean 1.07 to 1.17 ms, p95 1.5 to 1.6 (3 runs); intervals 16.7 ms. **iPad canvas ×4:** mean 4.55 to 5.08 ms, p95 7.1 to 8.0, max 8.3 to 12.5 (4 runs); `drawScenery` alone 2.2 ms mean, 3.5 p95; intervals 97 to 111 ms mean, so 120 frames take 12 to 13.4 s (inside the 20 s cap). **Today's frames already meet every bound** (local 8 / 16 ms and 4 ms; CI 12 / 24 and 6): the frame-time tests fail on `main` only because `getFrameStats()` doesn't exist yet. No number changes.
  - *Revised 2026-12-16 (M16 pier placement): the frame-time fixture becomes Heavy river's new reference ($8,503 of $11,450, a win at 9.17 s); the bounds are unchanged.*
- **AC-M14-27** `[Build]` (§14.3; brief §5.3; decision 9, Q5). **The single file stays small.**
  - *Revised 2026-12-25 (the user agreed):* the overall limit is **531,000 bytes** (was 470,000), for the toolbar, the first of the sandbox's disasters, the giant monster and M18c: `docs/ideas/2026-12-size-plan.md`. It's raised once, just before the toolbar. Force Analysis still fits under 470,000.
  - *Revised 2026-12-24 (the user agreed):* the overall limit is **470,000 bytes** (was 430,000), for M21, M22, the sandbox's screens, M18c, M18d and M17 (about 464,000 with each slice's most); the Heavy loads pack isn't in it. The number is in one place, `tests/support/size.ts`. A slice's own size limits apply until it has merged; after that, only this one does.
  - *Revised 2026-12-23 (M20c; the user agreed), from the build of M20c1:* the overall limit is **430,000 bytes** (was 410,000). M20c's own targets are AC-M20-06 and 15.
  - `dist-single/bridge-game.html`, built by `npm run build:single` (the acceptance run's global setup builds it), is at most ~~40 KB (40,960 bytes)~~ ~~60 KB (61,440 bytes)~~ ~~75 KB (76,800 bytes)~~ **116,657 bytes** larger than `bytes` in `tests/fixtures/m14d/size-baseline.json` (293,343). So at most ~~334,303~~ ~~354,783~~ ~~370,143~~ **410,000 bytes**. *Revised 2026-12-09 (Q5, the user agreed; revises decision 9).* *Revised again 2026-12-09 (after M14e1; the user agreed): +75 KB. Measured on `main` `b2c51c8`: 346,690 bytes (+53,347), so only 8.1 KB was left for M14e2 and M14d (estimated 3–4 KB and 2–3 KB); M14b had grown more than expected. Each slice still records its growth in its build handoff.*
  - *Revised 2026-12-23 (the user agreed: M18 would pass 370,143):* at most **410,000 bytes**. M19b2's limit is now 362,000, the replay fix's 362,500 and M18b2's 370,000. Estimates from there: M18c about 379,000 to 381,000, and M18d2 (the end of M18) about 391,000 to 396,000, so about 14,000 bytes would be spare. Each slice keeps its own, lower target. The Heavy loads pack gets its own decision.
  - The test's failure message gives the size, the baseline and the difference in bytes.
  - *Note 2026-12-17: the shipped builds (`dist/` and `dist-single/`) no longer carry each level's `calibration` block (a Vite plugin in `vite.config.ts`; the test build and the dev server keep it). The limit is unchanged; the file is **321,026 bytes** (was 370,012), so 49,117 bytes are left.*
  - **If the toolchain changes** (Vite or the single-file plugin is upgraded), the baseline is rebuilt at `2eccf52` with the new toolchain and the file updated with a dated note, so the limit still measures what was added after M13.
  - *Probed 2026-12-08:* `npx vite build --mode single` → M13 (`2eccf52`): **293,343 bytes** (80,581 gzipped); after M14a (`3351ef5`): 300,925 (+7,582); `main` today (`4ca92ea`, M14a and M14c): **322,941 bytes (+29,598)**, 92,102 gzipped (+11,521). The CSS is unchanged (about 17.6 KB); the growth is all script. **11,362 bytes are left** for M14b, M14e and M14d. *Re-probed 2026-12-09:* `main` `c0ba6b5` (all but M14d built) is **349,597 bytes (+56,254)**, 102,120 gzipped; **20,546 bytes are left** under 370,143 for M14d (estimated 2–3 KB). No number changes. (Pass 1's "268 KB" was before M13; the brief's "about 130 KB" is older still.)
  - *Revised 2026-12-27 (the user agreed):* the overall limit is **550,000 bytes** (was 531,000), so the file is at most 256,657 bytes larger than the baseline. For rock fall, Destroy it's buttons (S11) and what follows.
- **AC-M14-28** `[Logic]` (§11, §12, §16; REQUIREMENTS §11's "the physics never depends on how things are drawn"). **Nothing else changes.**
  - For each of the ten bundled levels, `captureBaseline(REPO_ROOT)` equals `tests/fixtures/m14d/m13-baseline.json` exactly:
    - **Validation:** `validateLevel(raw)`'s errors; and `validateLevelFully(raw)`'s report with its `scenery` checks left out (M14c's AC-M14-19 and 20 add those on purpose), its time left out too.
    - **For the reference and the M11 wrong attempt each:** the cost; Force Analysis's worst case (`analyseDesign(…, { loadCase: 'envelope' })`); the whole `SimResult` (outcome, reason, duration, peak utilisations, deflection, breaks, failure, left road); the vehicles' end states; the number of frames and a SHA-256 hash of every frame's joint positions and wheel positions, through AC-M13-12's 2 s play-on; and the diagnosis (rule, variant, card and See it) for a loss.
  - **The validation fixtures** (`tests/fixtures/validation/*.json`, ten files): `validateLevelFully`'s report, without the `scenery` checks.
  - Numbers are compared exactly (the simulation is deterministic, M5). The fixture stores readable summaries (outcome, reason, duration, first failure, diagnosis rule and title) and a hash of each entry's full JSON; on a mismatch the test names the level, the design and the first field that differs.
  - *Probed 2026-12-08:* scratch `m14d/capture.mts` and `capture-full.mts`, run on a worktree of `2eccf52` and on `main` (`4ca92ea`) → **byte-identical**: ten references (all wins, 4.17 to 13.68 s), ten wrong attempts (all `vehicle_fell`, rules as AC-M11-13), 20 frame hashes, and all 20 validation reports once the one `scenery` check each is left out. The capture takes 1.4 s; `validateLevelFully` over the 20 files 11 s (Last crossing 4.0 s, The canyon 2.3 s).
  - `npm run probe -- heavy-river` (2026-12-08) → "Cost $9,419 of budget $12,700 (74%)", "win (reached_goal) after 9.18 s", "no member or anchor failed", as in pass 1.
  - *Re-probed 2026-12-09 on `main` `c0ba6b5`:* `npm run probe -- heavy-river` → the same three lines; `--wrong heavy-river` → "lose (vehicle_fell) after 2.4 s", "first failure: M18 (wood) buckling at 100%, -61.69 of 61.69 kN, t = 2.33 s", as in pass 1. The full capture against `2eccf52` is run when the test's fixture is written.
  - *Revised 2026-12-17 (same physics on every device, PR #51; the user agreed):* `tests/fixtures/m14d/m13-baseline.json` was re-recorded from the same-physics build (`npx tsx tests/support/m13-baseline.ts --root . --commit 1e5efb0 --write`; the script now records the commit it was given; the test's fixture check now expects that commit, `1e5efb0`). On the seven compared levels, Force Analysis's worst case, the `SimResult`'s utilisations and deflections and the frame hashes moved in the last digits (below about 1e-9 relative, apart from zero-valued sideways reactions and the Cable stays wrong attempt after its collapse, 2.3e-7); costs, outcomes, reasons, frame counts, first failures, vehicle end states, diagnoses and validation are unchanged. The test is unchanged and stays exact: from now on it compares against the same-physics build rather than M13's. Old and new values: `docs/ideas/same-physics-test-changes.md`. Probe: `npm run probe -- first-crossing` → "win (reached_goal) after 4.17 s", "governs: member M14 at 36%".
  - *Revised 2026-12-16 (M15):* Soft ground is left out of the comparison (redesigned on purpose, AC-M15-05). For runs that end in `anchor-pullout`, the card's hash is left out, because its "why" was reworded (AC-M13-19); the rule and title still compare. Every other field of the other nine levels, frame hashes included, still matches, which also shows the road gap fix (AC-M15-07) changed nothing else.

### Interactions (which wins)
- **The picture wins over the cache:** when the cache is stale, off or being rebuilt, the scenery is drawn live, so a frame is never blank or out of date (AC-M14-42).
- **The physics, the replay and the hook's reports** don't read the cache. `getScenery()`, `getDrawOrder()`, `getDrawnStructure()` and the crossings are the same with the cache on or off.
- **The frozen scenery clock (tests) and reduced motion:** clouds and water are live layers, so neither touches the cache. With either, the app draws only when something changes, as M14c built it; the 150 ms rebuild asks for its own frame. A frame-time test measures a paused run, which redraws every frame whatever the clock.
- **Force Analysis's wash** is drawn live over the cached layers, so opening Force Analysis doesn't rebuild (rule C6 unchanged: the wash is still one white rectangle at 0.65).
- **The line's clip (AC-M14-20)** applies only to the structure and effects, drawn after the cache, as now.
- **The compare view (M9):** its panes draw live, with no cache of their own, but use AC-M14-41's facts. Opening it doesn't rebuild the main canvas's cache.
- **An unstable design or a slack cable** changes only the structure's drawing; the cache is unaffected.
- **Touch (M12):** a pinch or a touch pan is a camera change like a mouse one: live while moving, one rebuild after. No DOM control changes, so the 44 × 44 px rule and AC-M13-03 hold.
- **Portrait on the iPad, and rotation:** a rotation resizes the canvas, so the cache rebuilds once; the layers take the new shape.
- **Memory:** two layers at the main canvas's size, about 25 MB on the iPad (decision 5's 25% margin would have doubled that, to about 49 MB).

### Earlier criteria and decisions this revises, and tests likely to need updating
Each revision gets a dated note once this section is approved. The test list is from searching `tests/` on this branch.

| Change | Old criteria or decisions | Tests likely to need updating |
|---|---|---|
| Clouds painted over the ridges (Q3) | AC-M14-22 (dated note: "clouds are drawn live over the cached backdrop; `getDrawOrder()` still lists them in `sky`") | none expected: `tests/acceptance/m14/scenery.spec.ts` checks the draw order's names and the clouds' and parallax numbers, which don't change |
| No margin; live while the camera moves (Q2) | decision 5 ("plus a 25% margin"); brief §5.1's translate-while-panning | none |
| The cache itself (C9 closed) | M14c decision C9 | `tests/integration/scenery-draw.test.ts`, if `drawScenery` is split into `back`, live and `front` parts (it records the canvas calls in order) |
| Facts worked out once (AC-M14-41) | none (AC-M14-17 to 24 keep their wording) | none: `sceneryOf`'s result is unchanged |

### Dependencies and risks
- **M14b and M14e first.** Their effects, vehicles, sun and restyled DOM are in every measured frame and in the single file. AC-M14-26's and 27's numbers are re-probed when M14d's tests are written.
- **The size budget is tight (Q5).** 11,362 bytes are left for two slices of drawing code and a third of chrome; the brief's own estimate for M14's drawing (28 to 38 KB) was low by about a third for M14a and c (their scope was 20.5 KB in the mock-up; built, 29.6 KB).
- **CI machines vary.** The CI bounds are loose on purpose (decision 10). If a CI runner fails them while a local run passes the brief's numbers, that's for you to decide, not a reason to loosen the test silently.
- **The iPad itself** paints on the GPU, so the headless numbers are a stand-in. The manual sign-off is the real check.

### Implementation tests expected
- **Unit:** `frameStatsOf` (mean, nearest-rank p95, empty); the rebuild rule as a pure function (same key, new key, 150 ms still, changed again within 150 ms); `sceneryFacts` memoised per level object.
- **Integration** (recording canvas, fake timers): the `back` and `front` layers draw the calls M14c drew, in the same order, and the live part draws clouds, water, wash and grid between them; `app.ts` with a fake canvas rebuilds once after a level opens and not when the look changes.
- **E2E:** none new. WF-01 (editing) and WF-12 (tablet) run unchanged, as a check that panning, pinching and building still work with the cache.

### Manual sign-off
Use the laptop and then the iPad (landscape), and look out for the following.
- [ ] A run on Heavy river and on Last crossing looks smooth on the iPad, with nothing stuttering as the truck crosses.
- [ ] Panning and pinching feel as smooth as before, the ridges still move at their own speeds while you pan, and nothing jumps or flickers when you stop (the rebuild).
- [ ] Clouds in front of the ridges look natural (Q3).
- [ ] Rotating the iPad, and opening and closing panels, never leaves a blank or stretched background.
- [ ] Opening Force Analysis, starting a test and opening the replay are as quick as before.
- [ ] Leaving the game in Build for a few minutes doesn't make the iPad warm (clouds and water still move every frame).

*CI time budget:* about 2.5 minutes of new tests. Browser: AC-M14-25 two tests (about 20 s each), AC-M14-42 one test with three cases (about 25 s), AC-M14-26 two tests on the real clock (the slowed iPad canvas about 35 s, the laptop about 15 s). Logic: AC-M14-28 about 13 s (the capture 1.4 s, `validateLevelFully` over 20 files 11 s), AC-M14-41 about 3 s, AC-M14-27 under 1 s (it reads the file the global setup builds). No acceptance job goes near 20 minutes.

### Probe results (M14d, pass 2, 2026-12-08)
Against `main` at `4ca92ea` (M13, M14a and M14c built), with scratch scripts in `/tmp/claude-0/s/953575297287/scratchpad/m14d/` (not in the repo). "iPad canvas" is 1024 × 768 at DPR 2 with touch; "×4" is Chromium's CPU throttling at rate 4. Times are from headless Chromium on a 4-core sandbox.
- *Probed 2026-12-08:* `npx vite build --mode single` in worktrees of `2eccf52`, `3351ef5` and `4ca92ea` → 293,343, 300,925 and 322,941 bytes (gzipped 80,581 and 92,102 for the first and last). Script grows from 275,225 to 304,831 bytes; CSS stays about 17.6 KB.
- *Probed 2026-12-08:* scratch `frames.mts` (Heavy river's reference; each `requestAnimationFrame` callback timed; a scratch build of `main` that times `sceneryOf`, `drawScenery` and `drawDesign`). **How often the scenery is redrawn today:** with the scenery clock running (as for a player), on every animation frame, even in Build with nothing happening (121 redraws in 2 s on the laptop); with the clock fixed or reduced motion on, only when something changes (none in 2 s idle); during a test, every frame. Each redraw works out the whole scenery again, including the props' colour check, and draws all of it.
  - **Per frame, today:** laptop, Build idle with the clock running: 4.4 ms (3.7 of it `sceneryOf`); during the test 5.6 ms (4.0). iPad canvas ×4, Build idle: 21.3 ms (16.8 `sceneryOf`, 2.1 the scenery, 1.8 the bridge), 23 frames in 2 s; during the test 29.1 ms, 22 frames in 2 s.
  - **With the props worked out once (scratch):** laptop 0.8 ms idle, 1.5 ms in the test (the simulation's advance included). iPad canvas ×4: 3.9 ms idle, 13.1 ms in the test (with the simulation's advance, which grows as frames get further apart: at 13 frames a second each frame advances about 5 physics frames).
  - **M13 (`2eccf52`), the same run:** iPad canvas ×4: 4.5 ms per frame, 22.6 ms between frames; laptop 0.9 ms.
  - Unthrottled on the iPad canvas, `main` today runs at about 54 frames a second and the scratch build at 60.
- *Probed 2026-12-08:* scratch `blit.mts` (a bare 2048 × 1536 canvas, ×4, 60 frames each) → time between frames: nothing drawn 16.2 ms; one solid fill 18.4; one full-canvas bitmap copied 25.5; two 39.0; a sky gradient, two ridge paths, banks and water 48.5. Unthrottled, all of them hold 60 frames a second. So in headless Chrome under ×4 the canvas's painting, not the script, sets the frame rate, and two cached bitmaps save about 30% of the scenery's painting.
- *Probed 2026-12-08:* scratch `truck.mts` (Heavy river's reference) → the heavy truck's wheels span 0 to 20 m from 2.33 s to 7.0 s; at 4.5 s they're at 7.0 to 12.5 m; its centre passes mid-span (10 m) at 4.58 s.
- *Probed 2026-12-08:* `capture.mts` and `capture-full.mts` on worktrees of `2eccf52` and `4ca92ea` → identical output (see AC-M14-28). Diagnosis rules of the ten wrong attempts: `mechanism` (First crossing), `buckling` (Wider gap, Stronger stuff, River crossing, Heavy river), `anchor-pullout` (Soft ground, Marsh, Last crossing), `cable-slack-collapse` (Cable stays), `bottom-chord-tension` (The canyon).
- *Read from the code (2026-12-08):* `src/app.ts` `draw()` calls `sceneryOf` and `drawScenery` on every drawn frame; `src/render/scenery.ts` `propsOf` calls `nearReserved` (CIEDE2000 against the reserved colours, ramps included) for each prop; `drawScenery` paints the clouds before the ridges and the water before the banks; the compare view's panes call `sceneryOf` too.

### Questions for you on M14d (pass 2): answered 2026-12-09, all as recommended (recorded at the top of this section)
As asked. Numbered so you can answer in one message. (play) marks a choice you'll see.
1. **Q1. Keep the bitmap cache, now that the probe found a cheaper fix?** Working the scenery's facts out once per level (AC-M14-41) already brings a frame inside the brief's 8 ms. The bitmaps save painting time, which only a real device or the play-test can show.
   - Recommended: **keep decision 5's two cached layers as well as AC-M14-41** (the iPad is what matters, and painting the scenery is two-thirds of a slowed frame in the probe).
   - Alternatives: AC-M14-41 only, no bitmaps (drops AC-M14-25 and 42; saves about 1 minute of CI, about 25 MB of the iPad's memory and some of the size budget; the cache could come back if the play-test feels slow); or bitmaps only, as the brief (fails the frame-time bound: 19.7 ms today).
2. **Q2. Panning and zooming. (play)** The brief slides the cached bitmaps while you pan, with a 25% margin, but the sky is fixed and the ridges move at 0.3 and 0.6 of the pan, so one bitmap can't follow.
   - Recommended: **draw the scenery live while the camera moves, and rebuild once it has been still for 150 ms; no margin** (one rebuild per gesture; half the memory).
   - Alternatives: slide the bitmaps as the brief says (the parallax is wrong while you pan and jumps into place when you stop; about 49 MB on the iPad); or split the backdrop into sky, far and near bitmaps, each slid at its own speed (four full-canvas copies a frame, slower in the probe than drawing live).
3. **Q3. Clouds over the ridges. (play)** With two layers, clouds are drawn on top of the backdrop, so a cloud low in the sky now passes in front of a ridge instead of behind it (the brief's §5.1 already lists clouds as drawn on top).
   - Recommended: **accept it, and check it in the play-test.**
   - Alternatives: a third cached layer, so clouds stay behind the ridges (one more full-canvas copy a frame: about 9 ms of painting at ×4 in the probe); or keep the clouds out of the top 40% band's overlap by lowering the ridges (a look change).
4. **Q4. What "frame time" measures.** In headless Chrome with the CPU slowed, the canvas is painted outside the script, so the brief's "script and canvas time" can't be measured directly.
   - Recommended: **bound the script time of drawing a frame (`draw()`, without the simulation's advance), and record the time between frames without bounding it.** Drawing is what M14 changed; the simulation's cost grows as frames get further apart, so including it would measure the machine's speed twice.
   - Alternatives: also bound the time between frames in CI (for example ≤ 70 ms at ×4: today 95 ms, M13 22.6 ms; the number would need probing once built, and CI machines vary); or include the simulation's advance (the brief's wording; needs a looser bound).
5. **Q5. The size limit.** M14a and M14c have used 29,598 of the 40 KB; M14b's effects and vehicles, M14e's icons and styles, and M14d's cache are still to come, and the brief's estimate was low by about a third so far.
   - Recommended: **raise the limit to +60 KB (61,440 bytes over 293,343), and record each slice's growth in its build handoff**, so a surprise shows early. A 355 KB file still opens instantly from `file://`.
   - Alternatives: keep +40 KB (11,362 bytes left; M14b and M14e would probably need trimming at the end); or count gzipped bytes instead (+11,521 so far; a limit of +16 KB), which is what GitHub Pages sends but not what the offline file weighs.

---

## Later slices (pass 1 outline, not approved)

**M14b: vehicles and effects.** *Superseded 2026-12-07 by the "M14b: vehicles and effects" section above (pass 1, then pass 2); the old outline is kept for the record.*
- AC-M14-09 `[Logic]` One body colour per vehicle type; rule C4 (≥ ΔE2000 18 from every reserved colour, ramps sampled every 5%; ≥ 20 between types).
- AC-M14-10 `[Browser]` Each vehicle is drawn as its type; wheels sit where the physics puts them; the convoy's trucks carry roundels 1 (leading) and 2. New hook `getDrawnVehicles()`.
- AC-M14-11 `[Browser]` In Force Analysis the vehicle is drawn in its own colour at 40% alpha, behind the members; the draw order of AC-M13-11 holds in every look.
- AC-M14-12 `[Browser]` Snap effect when a member is placed (grows over 120 ms, end ring pops); the design changes at once, the effect is only drawn. (check in play-test)
- AC-M14-13 `[Browser]` Break effect: 6–10 splinters and a dust puff, gone within 0.6 s; the same in the replay (seeded by member ID and frame). A soil anchor pulling out gets a dust puff in the bank's colour at the plate (decision 8).
- AC-M14-14 `[Browser]` Win: a small bounce, the flag waves, 40 confetti over 0.8 s on a pass within budget (decision 4). (check in play-test)
- AC-M14-15 `[Logic]` + `[Browser]` Effects never touch the physics (identical `SimResult` and replay frames with effects on and off); off in Force Analysis and the compare view; with reduced motion, no confetti, no snap growth and no bounce.
- AC-M14-16 `[Logic]` Effect colours (confetti, dust) are ≥ ΔE2000 15 from every reserved colour; splinters use the broken colour on purpose.

**M14e: panels, buttons, icons, stars, sun.** *Pass 2 draft (2026-12-08) in its own section above, "M14e: panels, buttons, icons, stars, sun": AC-M14-29 to 40 in two slices (M14e1, M14e2). Built fourth.*

**M14d: speed, size and "nothing else changes".** *Superseded 2026-12-08 by the pass 2 draft in its own section above, "M14d: speed, size and "nothing else changes"" (AC-M14-25 to 28, 41 and 42).*

## Probe results (pass 1, 2026-12-01)
- *Probed 2026-12-01:* `npm run probe -- first-crossing` → win at 4.17 s, static worst case M14 at 36%: the "all green" fixture.
- *Probed 2026-12-01:* `npm run probe -- heavy-river` → win at 9.18 s, worst M25/M6 at 83%. `--heavier 1.1` → still a win.
- *Probed 2026-12-01:* `npm run probe -- heavy-river --wrong heavy-river` → lose (vehicle_fell) at 2.4 s; first failure M18 buckling at t = 2.33 s; then M2, M1, M5 break by 2.4 s.
- *Probed 2026-12-01:* `npm run probe -- soft-ground --wrong soft-ground` → A1 pulls out at 103% (41.03 of 40 kN) at t = 1.67 s.
- *Probed 2026-12-01:* `--wrong` on all ten levels with M13's 2 s play-on (scratch script over `createSimulation`). **The physics has no floor**: loose joints fall to between −11.9 m (Wider gap) and −24.1 m (Soft ground); wreckage first passes y = −6 m between 1.17 s (Last crossing) and 3.42 s (Heavy river), always inside the play-on (decision 3, M14c).
- *Probed 2026-12-01:* the palette (scratch WCAG and CIEDE2000 script): C2 as in AC-M14-01; C4 car 20.3, truck 18.6, heavy truck 22.9, between types 25.4, 39.4, 56.6; C1 and C3 for First crossing 4.48 / 19.8, The canyon 5.10 / 16.9, Last crossing 3.09 / 17.7. The road's guide dash is 4.49:1 (decision 11).
- *Probed 2026-12-01:* `vite build --mode single` → 268 KB today (72.8 KB gzipped); the +40 KB limit is a difference (decision 9).
- *Read from the code:* the grid is drawn over the whole canvas in every mode (`src/render/renderer.ts`); the convoy's trucks are "Truck 1" (leading) and "Truck 2" (`combinedVehicle`).

## Interactions to settle in the later slices
*The M14b items below are taken up in M14b's pass 1 (2026-12-07): the frame-0 break in its probe results, the result scene in decision B6.*
- **Wheels where the physics puts them** wins over every effect, except the win bounce, which moves the whole drawing after the vehicle reaches the flag, never the reported positions (M14b).
- **The result scene** (AC-M13-13) shows frame b − 1, before the first break, so no break effect shows behind the result panel; the replay shows it (M14b).
- **Last crossing's wrong attempt** breaks at t = 0 s (self-weight): the effects must cope with a break on frame 0 or 1 (M14b; M14a's look already does, AC-M14-04).
- **On deep levels** the player may not see the failure before the result panel covers the scene (design check, item 4): check in M14c's play-test.
