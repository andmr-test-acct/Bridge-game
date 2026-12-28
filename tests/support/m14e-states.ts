// M14e1 browser helpers: walk the game through every state of AC-M14-31's list and call `visit(state)` in each, so a test
// can check the restyled chrome (panels, buttons, icons, touch sizes, colours) wherever it shows. Uses only the hook and the DOM
// (nothing from src/ that M14e adds), so it works before and after the build. No app logic is copied: levels, fixtures and
// helpers are the existing ones (first-crossing, long-wood-strut, m13/first-crossing-unstable.json).
//
// States, and what's on screen in each (every one is asserted by the walker, so a visit never runs on the wrong screen):
//   Session A (First crossing, the reference design):
//     build             the Build screen, nothing placed
//     placing           after one click on the first anchor: Cancel is shown
//     fa-stable         Force Analysis on, the reference (a stable design), Select tool, joint J1 picked: bar + fbd-panel
//     fa-unstable       Force Analysis on with tests/fixtures/m13/first-crossing-unstable.json: the warning bar
//     clear-dialog      Clear's confirmation
//     test              Test mode, the sim bar
//     result-pass       the result panel after a ★★★ pass (the reference; no hints used)
//     replay            the replay bar
//     hint-dialog       the confirmation hint 3 asks for (hint-confirm)
//     hints             all four hints revealed (panel open)
//     hints-more        the full guide on, "Why this works" open, so hint-more shows
//     compare           the compare view (why-compare)
//     rail-collapsed    the left rail collapsed to its tab
//   Session B (the failed fixture long-wood-strut):
//     result-fail       the result panel after a loss, with the failure banner
//     replay-fail       the replay of the loss (replay-jump-failure shows)
//     fix               Help me fix it open, on Try this
//     fix-physics       the same on Why, with The physics open
//     fix-forces    after "See it": the message toast
//   Session C (saved progress with a semi-solid star, most levels locked):
//     menu, level-select
//
// The pure data helpers (`INK`, `GRAPE`, ...) are the values the criteria fix (AC-M14-29 to 31); AC-M14-29 itself reads the
// app's CHROME, the browser tests use these literals because the criteria state them.
import { expect, type Page } from '@playwright/test';
import { fastForwardUntil } from './clock';
import { byTestId, clickAt, loadFixture } from './game';
import { revealTo } from './help';
import { failFixture, openFix } from './explain';
import { LAPTOP, type Rect } from './hook-m13';
import { bundledLevelJson } from './level-by-id';
import { openApp, useDesign } from './loop';
import { openAt } from './m13-browser';
import { IPAD_LANDSCAPE } from './touch';
import { seedProgress } from './help';

export const INK = '#1e1b2e';
export const GRAPE = '#5a2d82';
export const TINT = '#f1e9f8';
export const INK_RGB = 'rgb(30, 27, 46)';
export const GRAPE_RGB = 'rgb(90, 45, 130)';
export const TINT_RGB = 'rgb(241, 233, 248)';
export const WHITE_RGB = 'rgb(255, 255, 255)';

export type Pointer = 'mouse' | 'touch';
export interface Viewport {
  name: 'laptop' | '1024 mouse' | 'iPad';
  size: { width: number; height: number };
  touch: boolean;
}
/** The three viewports of the M14e criteria. The iPad one needs `test.use({ hasTouch: true })` (and DPR 2 for AC-M14-34's touch test). */
export const VIEWPORTS: readonly Viewport[] = [
  { name: 'laptop', size: LAPTOP, touch: false },
  { name: '1024 mouse', size: IPAD_LANDSCAPE, touch: false },
  { name: 'iPad', size: IPAD_LANDSCAPE, touch: true },
];
export const [V_LAPTOP, V_1024, V_IPAD] = VIEWPORTS;

export type StateName =
  | 'build' | 'placing' | 'fa-stable' | 'fa-unstable' | 'clear-dialog' | 'test' | 'result-pass' | 'replay'
  | 'hints' | 'hint-dialog' | 'hints-more' | 'compare' | 'rail-collapsed'
  | 'result-fail' | 'replay-fail' | 'fix' | 'fix-physics' | 'fix-forces'
  | 'menu' | 'level-select';

export type Visit = (state: StateName) => Promise<void>;

/** Session A: First crossing, from the Build screen through the replay and the hints. */
export async function walkFirstCrossing(page: Page, url: string, size: { width: number; height: number }, visit: Visit): Promise<void> {
  await openAt(page, url, size, 'first-crossing');
  await expect(byTestId(page, 'test-start')).toBeVisible();
  await visit('build');

  const lv = await page.evaluate(() => window.__bridgeTest!.getLevel());
  await clickAt(page, lv.anchors[0]);
  await expect(byTestId(page, 'cancel-placement'), 'placing: Cancel is shown').toBeVisible();
  await visit('placing');
  await page.keyboard.press('Escape');
  await expect(byTestId(page, 'cancel-placement')).toBeHidden();

  const reference = bundledLevelJson('first-crossing').reference;
  await useDesign(page, reference);
  await byTestId(page, 'analysis-toggle').click();
  await expect(byTestId(page, 'analysis-bar')).toBeVisible();
  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 2, y: 0 }); // joint J1 (AC-M13-01's own walk)
  await expect(byTestId(page, 'fbd-panel'), 'fa-stable: the free body diagram').toBeVisible();
  await visit('fa-stable');
  await byTestId(page, 'analysis-toggle').click();
  await expect(byTestId(page, 'analysis-bar')).toBeHidden();

  await useDesign(page, loadFixture('m13/first-crossing-unstable.json'));
  await byTestId(page, 'analysis-toggle').click();
  await expect(byTestId(page, 'forces-title'), 'fa-unstable: the warning').toBeVisible(); // M23 revision (AC-M23-70)
  await visit('fa-unstable');
  await byTestId(page, 'analysis-toggle').click();
  await expect(byTestId(page, 'analysis-bar')).toBeHidden();

  await useDesign(page, reference);
  await byTestId(page, 'clear-design').click();
  await expect(byTestId(page, 'clear-confirm')).toBeVisible();
  await visit('clear-dialog');
  await byTestId(page, 'clear-confirm-cancel').click();
  await expect(byTestId(page, 'clear-confirm')).toBeHidden();

  await byTestId(page, 'test-start').click();
  await expect(byTestId(page, 'sim-bar'), 'test: the sim bar').toBeVisible();
  await visit('test');
  const panel = byTestId(page, 'result-panel');
  await fastForwardUntil(page, () => panel.isVisible());
  await expect(panel).toBeVisible({ timeout: 30_000 });
  await visit('result-pass');
  await byTestId(page, 'result-replay').click();
  await expect(byTestId(page, 'replay-bar')).toBeVisible();
  await visit('replay');
  await byTestId(page, 'replay-build').click();
  await expect(byTestId(page, 'replay-bar')).toBeHidden();
  await expect(panel).toBeHidden();

  await revealTo(page, 2);
  await byTestId(page, 'hint-button').click(); // hint 3 shows part of the solution: it asks first
  await expect(byTestId(page, 'hint-confirm')).toBeVisible();
  await visit('hint-dialog');
  await byTestId(page, 'hint-confirm-ok').click();
  await expect(byTestId(page, 'hint-confirm')).toBeHidden();
  await revealTo(page, 4);
  await visit('hints');
  await byTestId(page, 'why-toggle').click();
  await expect(byTestId(page, 'hint-more'), 'hints-more: there is more below').toBeVisible();
  await visit('hints-more');
  await byTestId(page, 'why-compare').click();
  await expect(byTestId(page, 'compare-view')).toBeVisible();
  await visit('compare');
  await byTestId(page, 'compare-close').click();
  await expect(byTestId(page, 'compare-view')).toBeHidden();
  await byTestId(page, 'left-rail-toggle').click();
  await expect(byTestId(page, 'hint-panel')).toBeHidden();
  await visit('rail-collapsed');
  await byTestId(page, 'left-rail-toggle').click();
}

/** Session B: a failed test, its replay, Help me fix it and Open Force Analysis. M23 revision: was Explain and See it. */
export async function walkFailure(page: Page, url: string, size: { width: number; height: number }, visit: Visit): Promise<void> {
  await failFixture(page, url, 'long-wood-strut', size);
  await expect(byTestId(page, 'failure-banner')).toBeVisible();
  await visit('result-fail');
  await byTestId(page, 'result-replay').click();
  await expect(byTestId(page, 'replay-bar')).toBeVisible();
  await expect(byTestId(page, 'replay-jump-failure')).toBeVisible();
  await visit('replay-fail');
  await byTestId(page, 'replay-close').click();
  await expect(byTestId(page, 'result-panel')).toBeVisible();
  await openFix(page);
  await visit('fix');
  await byTestId(page, 'fix-why').click();
  await byTestId(page, 'fix-more').click();
  await expect(byTestId(page, 'fix-physics')).toBeVisible();
  await visit('fix-physics');
  await byTestId(page, 'fix-where').click();
  await byTestId(page, 'fix-more').click();
  await expect(byTestId(page, 'message')).toBeVisible();
  await visit('fix-forces');
}

/** The saved progress of Session C: a semi-solid star on First crossing, the later levels locked. */
export const SEMI_SOLID_PROGRESS = {
  'first-crossing': { stars: 3, ownStars: 1, assistedStars: 3, hints: 0, best: null, last: null },
};

/** Session C: the menu and level select (a locked tile, a semi-solid star and the key line). */
export async function walkScreens(page: Page, url: string, size: { width: number; height: number }, visit: Visit): Promise<void> {
  await page.setViewportSize(size);
  await seedProgress(page, url, SEMI_SOLID_PROGRESS);
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await visit('menu');
  await byTestId(page, 'menu-play').click();
  await expect(byTestId(page, 'level-select')).toBeVisible();
  await expect(page.locator('[data-testid="level-tile"][data-locked="true"]').first(), 'fixture check: a locked tile').toBeVisible();
  await expect(page.locator('[data-testid="level-star"][data-state="assisted"]').first(), 'fixture check: a semi-solid star').toBeVisible();
  await expect(byTestId(page, 'level-select-key'), 'fixture check: the key line').toBeVisible();
  await visit('level-select');
}

/** All three sessions, in order. `only` limits the walk to those that hold a wanted state. */
export async function walkAll(page: Page, url: string, size: { width: number; height: number }, visit: Visit, only?: readonly StateName[]): Promise<void> {
  const A: StateName[] = ['build', 'placing', 'fa-stable', 'fa-unstable', 'clear-dialog', 'test', 'result-pass', 'replay', 'hint-dialog', 'hints', 'hints-more', 'compare', 'rail-collapsed'];
  const B: StateName[] = ['result-fail', 'replay-fail', 'fix', 'fix-physics', 'fix-forces'];
  const C: StateName[] = ['menu', 'level-select'];
  const wants = (xs: StateName[]) => !only || xs.some((x) => only.includes(x));
  const v: Visit = async (s) => {
    if (!only || only.includes(s)) await visit(s);
  };
  if (wants(A)) await walkFirstCrossing(page, url, size, v);
  if (wants(B)) await walkFailure(page, url, size, v);
  if (wants(C)) await walkScreens(page, url, size, v);
}

/** The storage notice's state: open the app with localStorage unavailable (as M6's saving test does). */
export async function openWithoutStorage(page: Page, url: string): Promise<void> {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('The operation is insecure.', 'SecurityError');
      },
    });
  });
  await openApp(page, url);
  await expect(byTestId(page, 'storage-notice')).toBeVisible();
}

// ---- Reading the chrome ----

export interface ElementFacts {
  testid: string | null;
  tag: string;
  cls: string;
  text: string;
  rect: Rect;
  pressed: string | null;
  disabled: boolean;
  topmost: boolean;
  style: {
    color: string;
    background: string;
    borderTop: string;
    borderRight: string;
    borderBottom: string;
    borderLeft: string;
    borderColour: string;
    radius: string;
    shadow: string;
    transform: string;
    opacity: string;
    weight: string;
    minWidth: string;
  };
  overflowX: number;
}

/** Facts about every visible element matching a selector, read in the page (CSS px, computed styles). */
export function factsOf(page: Page, selector: string): Promise<ElementFacts[]> {
  return page.evaluate((sel) => {
    const out: ElementFacts[] = [];
    for (const el of Array.from(document.querySelectorAll<HTMLElement>(sel))) {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (r.width === 0 || r.height === 0 || cs.visibility === 'hidden' || cs.display === 'none') continue;
      const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      out.push({
        testid: el.getAttribute('data-testid'),
        tag: el.tagName.toLowerCase(),
        cls: el.className,
        text: (el.textContent ?? '').trim().replace(/\s+/g, ' '),
        rect: { x: r.x, y: r.y, width: r.width, height: r.height },
        pressed: el.getAttribute('aria-pressed'),
        disabled: (el as HTMLButtonElement).disabled === true,
        topmost: !!top && (top === el || el.contains(top)),
        style: {
          color: cs.color,
          background: cs.backgroundColor,
          borderTop: `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`,
          borderRight: `${cs.borderRightWidth} ${cs.borderRightStyle} ${cs.borderRightColor}`,
          borderBottom: `${cs.borderBottomWidth} ${cs.borderBottomStyle} ${cs.borderBottomColor}`,
          borderLeft: `${cs.borderLeftWidth} ${cs.borderLeftStyle} ${cs.borderLeftColor}`,
          borderColour: cs.borderTopColor,
          radius: cs.borderTopLeftRadius,
          shadow: cs.boxShadow,
          transform: cs.transform,
          opacity: cs.opacity,
          weight: cs.fontWeight,
          minWidth: cs.minWidth,
        },
        overflowX: el.scrollWidth - el.clientWidth,
      });
    }
    return out;
  }, selector);
}

/** Every visible button, select and input in the game's DOM chrome. */
export const CONTROLS = '#ui button, #ui select, #ui input[type="range"]';

export const rgbOf = (hex: string): string => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;
export const near = (a: number, b: number, tol = 0.5) => Math.abs(a - b) <= tol;
