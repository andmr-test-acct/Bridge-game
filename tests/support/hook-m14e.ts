// M14e part of the test-hook and module contract (docs/acceptance/M14-visual-polish.md, "Conventions (M14e)"). M14e1 (AC-M14-29 to 35)
// adds NO hook methods: its tests read computed styles, boxes and `data-icon` svgs from the DOM, and the existing hook (getHints,
// getLayout, getSim ...). The M14e2 additions (getLayout().framedBuildArea, sunPlacedAt) are typed below.
// The main session merges anything it needs into hook.ts when it builds M14e; this file only holds the contract and shared constants.
//
// Production modules the M14e1 tests import:
//   src/ui/chrome.ts (new, DOM-free): CHROME, ICONS, CONTROL_ICONS, type IconName, icon(name, px) (DOM), ICON_PX, ICON_GAP_PX, starSvg (M14e2).
//     CHROME is exactly the object in the criteria's Conventions (tests/acceptance/m14/chrome-colours.test.ts compares it whole).
//     ICONS[name] is a string: either the path data (`d`) of one path, or markup with `d="..."` attributes; coordinates are inside 0..24
//       (chrome-icons.test.ts parses both M, L, H, V, C, S, Q, T, A and Z, upper or lower case).
//     CONTROL_ICONS keys are data-testid values, as in AC-M14-33's table; `card-physics-toggle` and `left-rail-toggle` hold either of their
//       two icons (the browser tests check the state-dependent one on screen).
//   src/render/looks.ts (M14a): contrastRatio, deltaE2000 (used as they are).
//   src/learning/hints.ts: hintButtonLabel(revealed, hidden = false), hintButtonTitle(revealed, hidden = false).
//
// DOM contract the browser tests rely on (beyond the criteria's text):
//   - `#ui button` includes every control; `.level-tile` buttons are skipped by the button-look tests (they are cards; question 1 in the report).
//   - Icons: `svg[data-icon="NAME"][aria-hidden="true"]` inside the control, `width`/`height` px, one per control; the words are the control's
//     remaining text; the gap between icon and words is 4 px (CSS gap or margin, measured from the first letter of the words).
//   - `left-rail-toggle`: `aria-expanded` "true" when the rail is open; collapsed it has an icon only and `aria-label` "Show the level note and hints".
//   - The panels are the elements with the data-testid values in AC-M14-30, plus `.screen-card` for the menu and level select; the full-width
//     bars are `.top-bar` and `analysis-bar`.
//   - Fixtures read: tests/fixtures/m14e/baseline-boxes.json (each panel's box per state before M14e) and tests/fixtures/m14e/titles.json (each
//     control's `title` per state before M14e); both were measured on `main` 3351ef5 by tests/support/m14e-states.ts's walk.
//
// Shared helper: tests/support/m14e-states.ts (walkAll, factsOf, the three viewports).
//
// ---- M14e2 (AC-M14-36 to 40) ----
// Production modules and names the M14e2 tests import (docs/acceptance/M14-visual-polish.md, "Conventions (M14e)"):
//   src/render/camera.ts   frameScene(camera, scene, free, opts?: { clearRightOfX?: number; clearPx?: number; clearM?: number; gapPx?: number }):
//       ScreenRect; FLAG_CLEAR_PX = 30, FLAG_CLOTH_M = 0.9, FLAG_GAP_PX = 6, FLAG_MIN_CLOTH_PX = 24; flagClothPx(zoom) = { width: max(24,
//       0.9 x zoom), height: width x 2/3 } (also drawn by drawDesign, and `drawnStructure(...).goal.cloth` in src/render/structure.ts).
//       Revised 2026-12-09 (flag cloth in metres, AC-M14-38): the room right of the pole depends on the zoom the framing chooses:
//       room(zoom) = max(clearPx, clearM x zoom + gapPx), defaults clearPx = FLAG_CLEAR_PX, clearM = 0, gapPx = 0; the app calls it with
//       { clearRightOfX: goal.x, clearPx: FLAG_CLEAR_PX, clearM: FLAG_CLOTH_M, gapPx: FLAG_GAP_PX }, i.e. max(30, cloth width + 6) (the cloth's
//       width is 0.9 x zoom once that exceeds 24; below 26.7 px/m the 24 px minimum makes the room 30). The box that is framed is the scene
//       widened on its right so that the pole has that room (clearRightOfX is a world x); centring and "the largest zoom" apply to that box;
//       the zoom limits win. Without `opts`, or when the pole already has the room at the zoom the plain framing gives, the camera is exactly
//       what it was without the option (bit for bit). tests/support/m14e-flag.ts is the pure copy of the room rule for browser specs, with a
//       guard test in flag-frame.test.ts.
//   src/render/scenery.ts  SUN_PLACE (as the criteria), placeSun(mood, free, buildArea): { at: Vec2; radius: number } | null (CSS px; null
//       for overcast), and `sceneryOf(level, camera, { ..., sunAt: Vec2 | null })`: `Scenery.sun.at` equals `sunAt` (the sun's other fields
//       as in M14c). `sun` is null on an overcast mood. What `sceneryOf` does for a sunny mood with `sunAt: null` is not specified, so no test
//       relies on it.
//   src/testing/test-hook.ts  getLayout() gains `framedBuildArea: Rect | null` and `sunPlacedAt: Vec2 | null` (see `LayoutM14e` below).
//       `getLayout().sceneBox` may be the scene of interest or the widened box; the tests accept both (they widen it themselves, idempotently).
//   AC-M14-36 (DOM): `result-star` and `level-star` each hold exactly one `svg` (src/ui/chrome.ts starSvg) with no text: 20 px on the result panel,
//       16 px on tiles; `[data-part="outline"]` (ink, 1.5 px stroke) and, unless empty, `[data-part="fill"]` (#f5a623); the fill covers the left
//       half only when `assisted`. The tests also look at the drawn pixels (an element screenshot), so any way of clipping will do.
//   AC-M14-37 (DOM): the stars of the result panel are `getAnimations({ subtree: true })`-visible: one Animation per earned star, either a CSS
//       animation (animation-delay) or element.animate with `delay` k x 120 ms (k = 0, 1, 2 for the 1st, 2nd, 3rd earned star), `duration` 120,
//       one iteration, keyframes scale 0.3 / opacity 0, then scale 1.15, then scale 1 (as `transform: scale(..)` or the `scale` property).
//       The animation must exist for the whole delay (so, fill backwards or both), and not be driven by a timer (the fake clock doesn't
//       move the animation timeline). The tests slow the page's animations down with the DevTools protocol so they can read them.

import type { Page } from '@playwright/test';
import type { Vec2 } from './hook';
import type { LayoutInfo, Rect } from './hook-m13';

/** getLayout() with M14e2's additions: the build area on screen at the last framing and the sun's centre placed then (CSS px). */
export interface LayoutM14e extends LayoutInfo {
  framedBuildArea: Rect | null;
  sunPlacedAt: Vec2 | null;
}
export const layoutE = (page: Page): Promise<LayoutM14e> =>
  page.evaluate(() => (window.__bridgeTest as unknown as { getLayout(): LayoutM14e }).getLayout());
