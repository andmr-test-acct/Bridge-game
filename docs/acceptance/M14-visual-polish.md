# M14: Visual Polish, Acceptance Criteria

**Status:** **M14a: Approved 2026-12-01 (decisions recorded)**; M14c: pass 1 draft 2026-12-07, decisions answered 2026-12-07 (pass 2 next); other slices pass 1. Tests for M14a are written near the end of M13, after re-probing the default zoom against M13's built layout.

**M14a decisions (approved 2026-12-01, all as recommended):** (A1) members' touch pick radius stays AC-M12-03's 20 px (no member is drawn wider than 14.5 px from its centre line), replacing the design check's "about 22 px"; (A2) joints capped at 8–12 px radius, anchors at 9–24 px; (A3) the 8 px joint minimum stays, checked on Last crossing on the iPad in play-test; (A4) a broken member is two short outlined, splintered stubs (22% each), not halves; (A5) tested mostly as [Logic] through a DOM-free `drawnStructure(game, camera)`, with three browser tests; (A6) the toolbar's material swatches get a 1 px ink border in M14a.

**Decisions answered 2026-12-01:** the user agreed decisions 1 to 11 as recommended, with the guards from the design check (`docs/design/m14-pass1-check.md`). **Build order changed:** M14a → M14c → M14b → M14e → M14d (speed and size last), and all of M14 after M13 is finished.
**Goal:** the game looks good, not just works: new materials, vehicles, scenery and effects, with the physics colours still easy to read (REQUIREMENTS §11, §16). M14 changes *how things look*, never where things sit or what the physics does.
**Inputs:** `docs/design/brief.md` (2026-11-30), `docs/design/decisions.md` (decisions 1–4, 10–15), and the "Left to M14" list in `docs/acceptance/M13-usability.md`.
**Built on:** M13 as approved (all slices built and merged before M14 starts). M14a is written against M13's layout and hooks: the camera framing of AC-M13-02, the drawing order and `getDrawOrder()` of AC-M13-11, the result scene of AC-M13-13 and the colour mode of AC-M13-16.

## Decisions (2026-12-01, all agreed as recommended)
1. **Slices:** M14a (the bridge's look), M14c (moods and scenery), M14b (vehicles and effects), M14e (panels, buttons, icons, stars, sun), M14d (speed and size), in that order, after M13.
2. **Member widths:** the brief's widths in metres, capped at road 24 px, steel and wood 16 px, cable 6 px. The selection radius widens to half the drawn width. *Guards:* joint dots at least 8 px in radius; a touch pick radius of about 22 px whatever the width (see question 1); a cable's fill at least 3 px wide so its stress colour reads; say in the criterion that zooming in past the caps barely thickens members.
3. **Below the floor:** hidden, with a splash or a dust puff where it crosses (M14c).
4. **Confetti** only on a pass within budget; the bounce and the waving flag on every win (M14b).
5. **Scenery cache:** the whole canvas plus a 25% margin (M14d).
6. **Mood:** a `mood` field in the level file, with a default by terrain; an unknown mood is a validation error (M14c).
7. **Grid:** Build mode only, inside the build area, pale; hidden in Test mode, the replay and Force Analysis (M14c).
8. **A soil anchor pulling out:** a dust puff in the bank's earth colour (M14b); the plate and stakes move with the freed joint (M14a, AC-M14-05).
9. **Size baseline:** the `main` build M14 starts from, stored in a file, +40 KB at most (M14d).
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
- **Fixtures** (all probed below): First crossing's reference (all ok band), Heavy river's wrong attempt (danger, broken and overloaded), Soft ground's wrong attempt (a soil anchor pulls out), Last crossing's wrong attempt (anchors loose from frame 0, a break on frame 1), River crossing and Heavy river (pier slots), M4's `m4-pratt-cables` (slack cables).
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
    - *Probed 2026-12-01:* scratch `zoom.ts`, M13's framing approximated from AC-M13-01's largest band sizes (top bar 96 / 104 px, left rail 300 / 260 px open) → default zooms run from 22.8 (Last crossing) to 67.6 px/m (First crossing) on the laptop, and 17.8 to 52.7 px/m on the iPad. With the rail closed: 29.8–70.4 and 23.8–66.4. Today's framing gives 37.5–72 and 29.5–68.8. *To be re-probed once M13c is built.*
  - **The caps:** the caps bite from about 58 px/m (steel), 61 (road) and 70 (wood and cable). So on First crossing and Soft ground on the laptop, the road is already at its cap at the default zoom, and zooming in further makes members longer, not thicker. **That's intended, not a bug.**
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
  - **Test mode and the replay** (`look: 'test'`):
    - `fill` equals the member's stress colour from `getSim().members` (or `getReplay().members` on that frame), and the width, outline and pattern are the Build ones;
    - the detail becomes a neutral overlay: grain and flanges as `#000000` at alpha 0.25, the top strip, top edge and rivets as `#ffffff` at 0.18, cable ticks as `#000000` at 0.30, road's centre dashes as `#ffffff` at 0.5 (check in play-test);
    - a cable's fill is at least 3 px wide at every zoom, so its band colour reads (the design check's guard).
  - **The danger halo (C7):** every unbroken member in the danger band (utilisation above 0.9) has `dangerHalo` `{ colour: '#e53935', alpha: 0.35, width: width + 5 + 10 }`, drawn under its outline. No member in another band has one.
    - **With the replay's first-failure halo** (AC-M7-10, `#ffd54f`, `width + 5 + 8`): both are drawn, the danger halo first, so the yellow stays clear (check in play-test).
    - *Probed 2026-12-01:* scratch `danger.ts` over `createSimulation` with `wrongDesign` → Heavy river's wrong attempt: frame 140 (the frame before the first break, as AC-M13-13's result scene shows) has M17 at 0.99 and M18 at 1.00 in danger, 2 members in warn and 34 in ok; M18 breaks on frame 141. `npm run probe -- heavy-river --wrong heavy-river` → first failure M18 buckling at t = 2.33 s, then M2, M1 and M5 by 2.4 s.
    - *Probed 2026-12-01:* scratch `maxu.ts` over the reference runs → First crossing's highest utilisation over the whole run is 0.356 (M14, frame 101), so every member stays green with no halo; Heavy river's is 0.831 (M25, frame 370), so it shows warn but never a danger halo. `npm run probe -- first-crossing` → M14 at 36% static, a win at 4.17 s.
  - **A broken member** (`look: 'broken'`, question 4): fill `#8d6e63`, with its outline, as two `pieces`, each from its own end joint to 22% of the way along, with a splintered free end. The halo of AC-M7-10 goes round both pieces, as now.
    - **A break on frame 1:** on Last crossing's wrong attempt, both soil anchors are loose from frame 0 and M8 is broken from frame 1; `drawnStructure` reports them so on the first frames of the replay without error.
    - *Probed 2026-12-01:* `npm run probe -- last-crossing --wrong last-crossing` → A1 and A2 pull out at t = 0 s, M8 breaks at 0.01 s; `danger.ts` → first member break on frame 1, nothing in danger on frame 0.
  - **Force Analysis** (`look: 'fa'`), in both colour modes of AC-M13-16:
    - `fill` equals `getAnalysis().members[id].colour`, with the Build width, outline and the same neutral overlay;
    - an overloaded member (utilisation above 1) is `width + 4` wide, as today (AC-M4-21);
    - a slack cable keeps its ink outline, has `underlay` `#ffffff`, `fill` `#9e9e9e` and `dash` `[7, 6]` (AC-M4-12);
    - an unstable design is drawn in the `build` look, with its free joints ringed in red, as today.
    - *Probed 2026-12-01:* `npm run probe -- heavy-river --wrong heavy-river` → static worst case M17 at 153%, M18 at 146%, M16 at 109%: overloaded in Force Analysis on Worst case. M4's `m4-pratt-cables` fixture has K1 and K2 slack (AC-M4-12's test).
  - **The compare view** (M9): each pane's members, joints and anchors use the `fa` look and the same sizes at the pane's zoom (check in play-test; an integration test, no acceptance test).
  - **`[Browser]` wiring:** on First crossing with the reference, start a test and pause after about 1 s: every member in `getDrawnStructure()` has `look: 'test'`, its `fill` equals its `getSim().members` colour (all green on this run, probed above), and its outline is ink, 2.5 px. Then open Force Analysis in Build: every member has `look: 'fa'`.

### Joints, anchors, piers, the flag and the guide
- **AC-M14-05** `[Logic]` (§7.1; brief §1.2, §3.8; decision 8). **Joints and anchors.**
  - **Joints:** a white disc (`#ffffff`) with a `#1e1b2e` ring 2 px wide. `radius = jointRadiusPx(zoom) = clamp(0.12 × zoom, 8, 12)` px (question 2). The same in Test mode, the replay and Force Analysis.
    - Joints are drawn after members (AC-M13-11), so a joint on a road at its cap (12 px radius against a 24 px fill) covers the road's width and isn't hidden.
    - Every ring drawn round a joint (selection, snap target, the replay's ringed joints, Force Analysis's free joints) has a radius at least `radius + 3` px. The guide's joint rings (AC-M8-13, 6 px) are unchanged and are drawn on top.
    - *Probed 2026-12-01:* scratch `zoom.ts` → 8 px from zoom 5 up to 66.7 px/m, 12 px from 100 px/m. White against the road fill is 10.79:1. On Last crossing on the iPad (about 17.8 px/m) an 8 px dot with its ring is about 1 m across (question 3).
  - **Anchors:** `size = anchorSizePx(zoom) = clamp(0.34 × zoom, 9, 24)` px (question 2), the triangle's half-width. An ink triangle (`#1e1b2e`); a roller sits on two white wheels, as today.
    - **Rock** (`ground: 'rock'`): the triangle on a rock footing, `#9aa0aa` with a `#5c6270` hatch, outlined in ink, set into the bank. `tag: null`.
    - **Soil** (`ground: 'soil'`): the triangle on a timber plate `#b07a46` on two stakes `#8a5a32`, outlined in ink, with a cream tag (`#fff4e0`, ink text and border, at least 11 px text) below it reading `"{capacity} kN"`.
    - **A bought pier's anchor** (`ground: 'pier'`): the triangle on the pier's cap, no footing.
    - *Probed 2026-12-01:* scratch `contrast.ts` over `LEVELS` → soil anchors and their tags: Soft ground A1, A2 "40 kN"; Marsh A1, A2 "30 kN" (R1, R2 rock); Last crossing A1, A2 "50 kN" (H1, H2 rock). Every other anchor is rock.
    - *Probed 2026-12-01:* scratch `contrast.ts` → against today's bank earth `#9a7b5f`, the plate is **1.06:1** and the footing 1.49:1; the ink outline is 4.29:1. Until M14c's moods, the plate and footing read by their outline, not their fill (check in play-test).
  - **A loose anchor** (Test mode and the replay): `loose: true`. The triangle turns white with a `#d32f2f` outline, as today, and the plate, stakes and tag move with the freed joint (decision 8). The replay's ring (AC-M7-10) and "anchor pulled out" wording point at the same place.
    - *Probed 2026-12-01:* `npm run probe -- soft-ground --wrong soft-ground` → A1 pulls out at 103% (41.03 of 40 kN) at t = 1.67 s.
- **AC-M14-06** `[Logic]` (§7.1; brief §3.8; AC-M6-04, AC-M9-24). **Piers and the build area.**
  - **An unbought slot** (`state: 'slot'`): a ghost of the column, `#ffffff` at alpha 0.35, with a dashed ink outline (`dashed: true`) and a cream tag reading `"Pier $1,500"` (the cost with a thousands comma). An unbought slot is still not selectable (AC-M9-24) and still bought by a tap (AC-M6-04).
    - *Probed 2026-12-01:* scratch over `LEVELS` → River crossing P1 "Pier $1,500"; Heavy river P1 "Pier $3,000"; no other level has a slot.
  - **A bought pier** (`state: 'bought'`): a faceted concrete column, `#cbc5bd`, with a cap `#d1ccc5` (12% towards white), outlined in ink, with its anchor on top (AC-M14-05). `dashed: false`.
    - *Probed 2026-12-01:* scratch `contrast.ts` → `#cbc5bd` mixed 12% towards white is `#d1ccc5`; concrete against ink 9.80:1.
  - **A selected pier** (`state: 'selected'`): the same, with a 3 px `#ffb300` outline (AC-M9-24). It goes back to `bought` when the selection goes.
  - **The build area:** a thin solid line: `{ colour: '#1e1b2e', alpha: 0.4, width: 1, dash: [] }` (check in play-test).
  - **The only dashed outlines** in the scene's structure are unbought slots. The guide, the invalid preview, a slack cable in Force Analysis and the mirror axis stay dashed: they aren't outlines of things in the scene.
- **AC-M14-07** `[Logic]` (§11; brief §1.2, §3.8). **The goal flag is chequered, never red.**
  - `goal.colours` is exactly `['#1e1b2e', '#ffffff', '#222222']` in any order: an ink pole, 1.6 m tall from the road's end level as today, and a 3 × 2 chequered flag outlined in ink, 24 × 16 px.
  - No colour within ΔE2000 15 of `#e53935` is drawn for the flag, in any look.
  - The flag is drawn in Build, Test mode, the replay and Force Analysis, at the same place as today.
- **AC-M14-08** `[Logic]` (§8; brief §1.3; decision 11; revises AC-M8-13). **The guide's colours follow the new fills.**
  - `guideColour('road') === '#7a8090'`; for wood, steel and cable, `guideColour(m) === MATERIAL_LOOKS[m].fill`.
  - `overlayShapes()` (`getDrawnOverlay().members[].colour`) uses `guideColour`. Everything else in AC-M8-13 is unchanged: the dashes, widths (4 px road, 3 px others), the `#111827` outline, alpha and matching.
  - **Contrast:** each guide colour against `GUIDE_OUTLINE` (`#111827`) is at least **3.0:1** (decision 11).
    - *Probed 2026-12-01:* scratch `contrast.ts` → road `#7a8090` 4.49, wood 7.59, steel 7.91, cable 12.13; the road's Build fill `#3a3d4a` would be 1.64, which is why road differs.
  - *Revised AC-M8-13 (dated note to add on approval):* "*Revised by AC-M14-08 (2026-12-01):* the road's dash is `#7a8090`, not the road's material colour."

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

*CI time budget:* about 1.5 minutes of new tests: three browser tests (AC-M14-02 pixels, AC-M14-03 swatches, AC-M14-04 wiring) at about 20–30 s each, and logic tests of about 10 s in all (the longest runs Heavy river's wrong attempt to frame 141). No acceptance job goes near 20 minutes.

---

## Later slices (pass 1 outline, not approved)

### M14c: moods and scenery (pass 1 draft 2026-12-07, not approved)
Built second, after M14a. Decisions below are numbered C1 to C10 (to keep them apart from M14a's A1 to A6 and the contrast rules, the contrast rules are written "rule C1" etc.).

**Scope.** The background behind the bridge, in world space: ten moods as data and the level file's `mood` field; the sky, a sun in a fixed corner, clouds and two parallax ridges; terrain (rock and soil banks, high rock, the gorge's far wall, props); a floor to every gap, with water where the mood has it; hiding what falls below the floor or water line; Force Analysis's wash; the grid's new rules. Water and clouds move on wall-clock time.

**Out of M14c:** the splash and dust drawings and the hold before the result (M14b, question C1); the sun's placement in the free scene rectangle and rule C5 (M14e); the scenery cache and frame-time tests (M14d, question C9); the vehicles' look and every effect (M14b). Nothing in the physics, the hook's reports, validation of existing fields or saved progress changes. `LEVEL_SCHEMA_VERSION` stays 2.

**Planned criteria** (one line each; pass 2 writes them in full):
- **AC-M14-17** `[Logic]` Ten moods as data (`src/render/moods.ts`, DOM-free); each bundled level names its mood; a level with no `mood` loads with a default by terrain (question C7); an unknown mood fails `validateLevel` with `mood: unknown value 'x'`; older level files and saved progress load unchanged.
- **AC-M14-18** `[Logic]` Rules C1, C3 and C6, computed from the palette for every mood in `MOODS` (so a mood added later is checked too), with ramps sampled every 1%; and the props rule (question C6).
- **AC-M14-19** `[Logic]` + `[Browser]` Terrain from the level's banks and anchors: rock, soil and high rock (question C8), the gorge's far wall from road level to the floor, props only outside the build area. New DOM-free `sceneryOf(level, viewport)` and hook `getScenery()`; one browser wiring test.
- **AC-M14-20** `[Logic]` + `[Browser]` A floor to every gap at the banks' lowest point, with water `depth` m deep where the mood has water; members, joints, wreckage and vehicles aren't drawn below that line (the hook still reports where they are); a DOM-free `lineCrossings(frames, scenery)` lists each crossing for M14b; the canyon's depth haze.
- **AC-M14-21** `[Browser]` Water and clouds move on wall-clock time: they move while a test is paused, the replay's frames don't change, and under `prefers-reduced-motion: reduce` the clouds stand still. A test hook freezes the clock.
- **AC-M14-22** `[Logic]` + `[Browser]` The sky's three stops, the sun in its mood's corner (none when overcast), 2, 3 or 5 clouds by time of day, and parallax 0.3× and 0.6× when you pan (the sky fixed).
- **AC-M14-23** `[Logic]` + `[Browser]` Force Analysis (both colour modes) and the compare view wash the scenery towards white by the decided amount (question C3); closing Force Analysis removes it; members, labels and arrows are drawn above the wash.
- **AC-M14-24** `[Logic]` + `[Browser]` The grid: Build only (hidden in Test mode, the replay, Force Analysis and the compare view), clipped to the build area, at the snap size you chose (question C5), in the decided colour (question C4), and kept while you drag. (check in play-test)

**Conventions to fix in pass 2** (sketch): `MOODS: Record<MoodId, Mood>` with the brief's §2 colours, `timeOfDay`, `floor: { kind, depth, bed, water: { surface, deep, foam } | null }` and `props`; `moodOf(level): { id; source: 'level' | 'default' }`; `sceneryOf(level, viewport)` → `{ mood, sky, sun, clouds, banks: { ground: 'rock' | 'soil' | 'high-rock' }[], farWall, floor: { y, lineY, kind, belowFrame }, props: { kind, box, colours }[], grid, wash, reducedMotion }`; `lineCrossings(frames, scenery)` → `{ frame, at: Vec2, kind: 'splash' | 'dust', what: { joint } | { vehicle }, belowFrame }[]`; hooks `getScenery()` and `setSceneryClock(seconds | null)`; `getDrawOrder()` gains layer names before `road-members` (`sky`, `far`, `near`, `terrain`, `water`, `wash`, `grid`).

**What M14c exposes for M14b:** `lineCrossings` (where, when and splash or dust, and whether it's below the frame); the floor's bed and foam colours and each bank's earth colour (dust, splash, decision 8's anchor puff); the `reducedMotion` flag; the clip line, so effects can be hidden below it too.

**Dependencies.**
- **M13:** the free scene rectangle and framing (AC-M13-01, 02) decide whether the line is in view; the play-on (AC-M13-12) and the result scene (AC-M13-13) bound when wreckage can reach the floor; `getDrawOrder()` (AC-M13-11) gains layer names; the colour modes (AC-M13-16) both get the wash. M13b is being built, so the framing numbers below are approximations, *to be re-probed once M13b is built*.
- **M14a:** the clip line applies to `drawnStructure`'s members, joints and anchors; AC-M14-05's soil plate and rock footing now sit on mood earths (probed below); `contrastRatio` and `deltaE2000` are reused.
- **M14b:** draws the splash and dust from `lineCrossings`, and the hold (question C2) if it goes there. Until M14b, wreckage just vanishes at the line in M14c's build.
- **M14d:** caches what M14c draws; M14e moves the sun.

**Probe results (M14c).**
- *Probed 2026-12-07:* `node -e` over `src/levels/*.json` → every bank is a rectangle; the lowest bank point is −6 m on eight levels and −14 m on The canyon and Last crossing (the brief's "14 m down"). The level files have no floor or water field, so the floor's y comes from the banks and its kind and depth from the mood. High rock (banks above road level): Cable stays (to 3 m), Marsh (to 5 m), The canyon and Last crossing (to 8 m). Soil anchors: Soft ground, Marsh (A1, A2) and Last crossing (A1, A2); on Last crossing A1 at (0, 0) also touches the high rock column, so "high rock" must be decided before "soil" (question C8).
- *Probed 2026-12-07:* scratch `m14c/lines.ts` (each level's `--wrong` fixture, with AC-M13-12's 2 s play-on; line = floor + the brief's depth: stream and marsh 0.5 m, river and white water 1.6 m, ditch 0.3 m *(a guess)*, scree and canyon dry):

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

  Every wrong attempt reaches its line inside the play-on, but on The canyon only **0.16 s** before the run stops (Last crossing 0.45 s), less than a 0.6 s puff (question C2). The same script over the ten references: no joint or vehicle ever goes below −2 m, so nothing crosses on a win. Every build area's bottom (−1 to −6 m) is above its line, so nothing you can build sits below it.
- *Probed 2026-12-07:* scratch `m14c/frame.ts` (M13's framing approximated as in M14a's `zoom.ts`: free rectangles 980 × 704 and 1280 × 704 on the laptop, 764 × 664 and 1024 × 664 on the iPad) → the line is in view on River crossing, Cable stays, Marsh and Heavy river on every viewport. On First crossing, Wider gap, Stronger stuff and Soft ground it's 0.3–0.7 m below the frame on some viewports (question C10). On The canyon it's 0.9–6.3 m below; on Last crossing 0.1–3.7 m below, except on the iPad with the rail open, where it's just in view.
- *Probed 2026-12-07:* scratch `m14c/moods.mjs` (WCAG and CIEDE2000 over the brief's §2 table) → **rule C1** lowest 3.09:1 (Last crossing, sky top), then Heavy river 3.46; **rule C3** lowest 16.9 (The canyon, danger against the earth). Both match the brief.
- *Probed 2026-12-07:* scratch `m14c/wash.mjs` → **rule C6 fails at the brief's 55% wash** once the ramps are sampled every 1%: 2.96:1 on Last crossing at 76% along the tension ramp (`#3368aa`), and 2.96 on compression; at 5% steps it passes by only 0.02. The brief's "4.08:1" only checked the ramps' ends. Worst case at 60% wash 3.08; at 65% 3.21; at 70% 3.34 (question C3). The darkest overloaded colours are 1.0:1 against ink, so they rely on the washed background.
- *Probed 2026-12-07:* `m14c/moods.mjs`, the grid against the sky stops, washed ridges and far wall of each mood → white at 35%: 1.03–1.31:1 on pale skies (invisible) up to 2.01 on Last crossing; ink at 12%: 1.14–1.27; ink at 20%: 1.26–1.51. Today's grid on today's sky: minor 1.18, major 1.48 (question C4).
- *Probed 2026-12-07:* scratch `m14c/props.mjs` → many of the brief's vegetation and cap colours are within ΔE2000 15 of a reserved colour: cactus `#4f9a4a` 2.4 from ok green, quarry leaf `#5aa04a` 2.7, dusk grass cap `#5f9a52` 4.3, alpine leaf 4.6, 8 leaf and cactus colours 6–11 from the reaction arrows' `#2e7d32`, hay 14.2 from warn, boulder strata 6.2 from slack. So the brief's §6 item 6 can't pass as written (question C6).
- *Probed 2026-12-07:* `m14c/moods.mjs` → the soil plate `#b07a46` against the soil levels' earths: 1.16:1 (Soft ground), 1.10 (Marsh), 1.03 (Last crossing), ΔE 6–8; the rock footing against Stronger stuff's granite 1.23:1, ΔE 5.5. M14a's ink outline carries them (check in play-test).
- *Read from the code:* the grid is drawn at `scene.gridSpacing` (`src/render/renderer.ts`), not at the snap size you pick (`GRID_SIZES = [1, 0.5, 0.25]`, `src/ui/builder.ts`); there's no reduced-motion check in `src/` yet; `tests/integration/renderer.test.ts` checks `COLOURS.sky` and `COLOURS.earth` fills, and will need a dated update.

**Interactions (which wins).**
- **The hook wins over the picture:** `getSim()`, `getReplay()` and `getDrawnStructure()` positions are unchanged; only drawing is clipped at the line.
- **Halos, rings and labels** on a member or joint below the line are hidden with it; the result scene (frame b − 1) never has anything below the line (probed: the first crossing is always after the result).
- **The physics colours win** over every mood colour; the wash never touches members, the guide, arrows or labels.
- **The guide** (AC-M8-13) and building feedback are drawn above the grid.
- **Touch (M12):** no DOM control changes; the grid stays visible while you drag, since on an iPad it's the only cue for the snap spacing.

**Questions for you on M14c** (numbered so you can answer in one message; (play) marks a player-facing choice for the design check):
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

*CI time budget (estimate):* about 3 minutes of new tests: six browser tests (AC-M14-19 to 24) at 20–30 s each, and logic tests of about 15 s (the colour rules, and ten wrong attempts run to the end of the play-on for AC-M14-20).

**M14b: vehicles and effects** (no scenery needed). Built third.
- AC-M14-09 `[Logic]` One body colour per vehicle type; rule C4 (≥ ΔE2000 18 from every reserved colour, ramps sampled every 5%; ≥ 20 between types).
- AC-M14-10 `[Browser]` Each vehicle is drawn as its type; wheels sit where the physics puts them; the convoy's trucks carry roundels 1 (leading) and 2. New hook `getDrawnVehicles()`.
- AC-M14-11 `[Browser]` In Force Analysis the vehicle is drawn in its own colour at 40% alpha, behind the members; the draw order of AC-M13-11 holds in every look.
- AC-M14-12 `[Browser]` Snap effect when a member is placed (grows over 120 ms, end ring pops); the design changes at once, the effect is only drawn. (check in play-test)
- AC-M14-13 `[Browser]` Break effect: 6–10 splinters and a dust puff, gone within 0.6 s; the same in the replay (seeded by member ID and frame). A soil anchor pulling out gets a dust puff in the bank's colour at the plate (decision 8).
- AC-M14-14 `[Browser]` Win: a small bounce, the flag waves, 40 confetti over 0.8 s on a pass within budget (decision 4). (check in play-test)
- AC-M14-15 `[Logic]` + `[Browser]` Effects never touch the physics (identical `SimResult` and replay frames with effects on and off); off in Force Analysis and the compare view; with reduced motion, no confetti, no snap growth and no bounce.
- AC-M14-16 `[Logic]` Effect colours (confetti, dust) are ≥ ΔE2000 15 from every reserved colour; splinters use the broken colour on purpose.

**M14e (after M13c and M13d):** the deferred list above, about 6 criteria; its pass 1 comes once M13 is built. Built fourth.

**M14d: speed, size and "nothing else changes".** Built last.
- AC-M14-25 `[Browser]` Two cached scenery layers (decision 5); they're rebuilt only on the brief's triggers, never during a test, the replay, hints, selection or Force Analysis toggling; a small pan doesn't rebuild, a resize does. New hook `getFrameStats()`.
- AC-M14-26 `[Browser]` Frame time on the iPad canvas (1024 × 768, DPR 2, CPU slowed 4×, Heavy river, heavy truck mid-span): mean ≤ 12 ms and 95th percentile ≤ 24 ms in CI; the brief's 8 and 16 ms locally and on the iPad (decision 10); a rebuild ≤ 120 ms.
- AC-M14-27 `[Build]` The single file grows by at most 40 KB over the stored baseline (decision 9).
- AC-M14-28 `[Logic]` Nothing else changes: every level's reference and wrong-attempt `SimResult`, validation and diagnosis are identical to the M13 build's.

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
- **Wheels where the physics puts them** wins over every effect, except the win bounce, which moves the whole drawing after the vehicle reaches the flag, never the reported positions (M14b).
- **The result scene** (AC-M13-13) shows frame b − 1, before the first break, so no break effect shows behind the result panel; the replay shows it (M14b).
- **Last crossing's wrong attempt** breaks at t = 0 s (self-weight): the effects must cope with a break on frame 0 or 1 (M14b; M14a's look already does, AC-M14-04).
- **On deep levels** the player may not see the failure before the result panel covers the scene (design check, item 4): check in M14c's play-test.
