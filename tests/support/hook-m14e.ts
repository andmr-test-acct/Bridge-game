// M14e part of the test-hook and module contract (docs/acceptance/M14-visual-polish.md, "Conventions (M14e)"). M14e1 (AC-M14-29 to 35)
// adds NO hook methods: its tests read computed styles, boxes and `data-icon` svgs from the DOM, and the existing hook (getHints,
// getLayout, getSim ...). The M14e2 additions (getLayout().framedBuildArea, sunPlacedAt) are written with its tests.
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
export {};
