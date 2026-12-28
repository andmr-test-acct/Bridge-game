import { openFreeBuild } from '../../../support/free-build';
// M20a browser helpers: the screen sizes, opening a level with the toolbar in view, the boxes of its controls and groups, and pressing
// by mouse or finger. No app logic is copied.
//
// Contract (docs/acceptance/M20a-toolbar.md, "Conventions (M20a)"):
//   `.top-bar` holds `.toolbar`, which holds every toolbar button and the vehicle picker, in tab order. `level-title` and `.hud` may sit
//   inside `.toolbar` too, so "the controls" here are its buttons and pickers, never its texts.
//   "grid-size" is the View button; its text is "View grid 0.5 m" (or 0.25 or 1), with the size hidden from sight.
//   "grid-menu" is the panel it opens, with "fit-view" (which moves to the Test bar during a test), "grid-0.25", "grid-0.5" and "grid-1"; "grid-note" is the message in the level note.
import { expect, type Page } from '@playwright/test';
import { byTestId, editor } from '../../../support/game';
import { bundledLevelJson, startLevelById } from '../../../support/level-by-id';
import { openApp } from '../../../support/loop';
import { useSavedProgressOn } from '../../../support/m18-packs';

export interface View {
  name: string;
  size: { width: number; height: number };
  touch: boolean;
  /** 44 px rows in a 104 px bar; otherwise 32 px rows in an 84 px bar. */
  tall: boolean;
}
export const LAPTOP: View = { name: 'laptop 1366 x 768', size: { width: 1366, height: 768 }, touch: false, tall: false };
export const LAPTOP_SMALL: View = { name: 'laptop 1280 x 720', size: { width: 1280, height: 720 }, touch: false, tall: false };
export const IPAD_VIEW: View = { name: 'iPad 1024 x 768', size: { width: 1024, height: 768 }, touch: true, tall: true };
export const IPAD_AIR: View = { name: 'iPad 1180 x 820', size: { width: 1180, height: 820 }, touch: true, tall: true };
export const NARROW: View = { name: 'narrow window 1024 x 768', size: { width: 1024, height: 768 }, touch: false, tall: true };
export const IPAD_LARGE: View = { name: 'large iPad 1366 x 1024', size: { width: 1366, height: 1024 }, touch: true, tall: true };
/** The two sizes each criterion must hold for. */
export const MAIN_VIEWS = [LAPTOP, IPAD_VIEW] as const;
export const ALL_VIEWS = [LAPTOP, LAPTOP_SMALL, IPAD_VIEW, IPAD_AIR, NARROW, IPAD_LARGE] as const;
/** What a test needs from Playwright for this view: `test.use(contextOf(view))`. */
export const contextOf = (v: View) => ({ viewport: v.size, hasTouch: v.touch, deviceScaleFactor: v.touch ? 2 : 1 });

export type Box = { x: number; y: number; width: number; height: number };
export type Boxes = Record<string, Box>;
export const right = (b: Box) => b.x + b.width;
export const bottom = (b: Box) => b.y + b.height;
export const meet = (a: Box, b: Box) => a.x < right(b) - 0.5 && b.x < right(a) - 0.5 && a.y < bottom(b) - 0.5 && b.y < bottom(a) - 0.5;

/** Open the app with eight main levels passed (so the Stone arch is open), then this level or the sandbox. */
export async function openToolbar(page: Page, url: string, id: string, progress = 'm18-stars-1-to-8'): Promise<void> {
  await useSavedProgressOn(page, progress);
  await openApp(page, url);
  if (id === 'sandbox') await openFreeBuild(page);
  else await startLevelById(page, id);
  await expect(byTestId(page, 'grid-size')).toBeVisible();
}

/** Every control in the toolbar that has a place, a hidden Cancel included, by test ID and in tab order. */
export const controlBoxes = (page: Page): Promise<Boxes> =>
  page.locator('.toolbar button, .toolbar select').evaluateAll((els) =>
    Object.fromEntries(
      els
        .filter((e) => (e as HTMLElement).offsetParent !== null)
        .map((e) => {
          const r = e.getBoundingClientRect();
          return [e.getAttribute('data-testid') ?? e.textContent ?? '', { x: r.x, y: r.y, width: r.width, height: r.height }];
        }),
    ),
  );

export async function boxOf(page: Page, selector: string): Promise<Box> {
  const b = await page.locator(selector).boundingBox();
  if (!b) throw new Error(`${selector} isn't on the page`);
  return b;
}
export const hudBox = (page: Page) => boxOf(page, '.hud');
export const barBox = (page: Page) => boxOf(page, '.top-bar');

/** The same controls as before, each in the same box within 0.5 px. */
export function expectSame(now: Boxes, base: Boxes, where: string): void {
  expect(Object.keys(now), `${where}: the same controls`).toEqual(Object.keys(base));
  for (const [id, b] of Object.entries(now))
    for (const k of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(b[k] - base[id][k]), `${where}: ${id} ${k}: ${b[k]}, was ${base[id][k]}`).toBeLessThanOrEqual(0.5);
}

/** Text or controls in the toolbar that are cut off: by their own box, the bar or the screen. */
export const cutOff = (page: Page): Promise<string[]> =>
  page.locator('.top-bar').evaluate((bar) => {
    const out: string[] = [];
    const edge = bar.getBoundingClientRect();
    const shown = (e: Element) => (e as HTMLElement).offsetParent !== null && getComputedStyle(e).visibility !== 'hidden';
    for (const e of bar.querySelectorAll<HTMLElement>('button, select')) {
      if (!shown(e)) continue;
      const r = e.getBoundingClientRect();
      const id = e.dataset.testid ?? '';
      // M23 revision (AC-M23-78): the tick on the material in use may sit across its corner, so there only its words count.
      const ticked = id.startsWith('material-') && e.getAttribute('aria-pressed') === 'true';
      const words = [...e.querySelectorAll('span, small')].map((w) => w.getBoundingClientRect().right);
      if (ticked ? Math.max(...words) > r.right : e.scrollWidth > e.clientWidth + 0.5) out.push(`${id}: its words are ${e.scrollWidth - e.clientWidth} px too wide`);
      if (r.left < 0 || r.right > innerWidth + 0.5 || r.top < edge.top || r.bottom > edge.bottom + 0.5) out.push(`${id}: outside the bar`);
    }
    for (const box of [bar.querySelector('[data-testid="level-title"]'), bar.querySelector('.hud')]) {
      if (!box || !shown(box)) continue;
      const b = box.getBoundingClientRect();
      const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const text = n.textContent!.trim();
        const parent = n.parentElement!;
        // Words only for screen readers sit in a box of a pixel or so.
        if (!text || !shown(parent) || parent.getBoundingClientRect().width <= 1.5) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const r of range.getClientRects())
          if (r.left < b.left - 1 || r.right > b.right + 1 || r.top < edge.top - 0.5 || r.bottom > edge.bottom + 0.5) {
            out.push(`"${text}": outside its place`);
            break;
          }
      }
    }
    return out;
  });

/** Press a control the way this view's player would. */
export const press = (page: Page, view: View, id: string) => (view.touch ? byTestId(page, id).tap() : byTestId(page, id).click());

export const gridSize = async (page: Page): Promise<number> => (await editor(page)).gridSize;

/** Choose a grid size from the menu. */
export async function chooseGrid(page: Page, view: View, size: 0.25 | 0.5 | 1): Promise<void> {
  await press(page, view, 'grid-size');
  await expect(byTestId(page, 'grid-menu')).toBeVisible();
  await press(page, view, `grid-${size}`);
  await expect(byTestId(page, 'grid-menu')).toBeHidden();
  expect(await gridSize(page)).toBe(size);
}

/** River crossing's reference with its wood made steel: over budget, with real members. */
export function overBudgetDesign(): { members: { material: string }[] } {
  const d = structuredClone(bundledLevelJson('river-crossing').reference) as { members: { material: string }[] };
  for (const m of d.members) if (m.material === 'wood') m.material = 'steel';
  return d;
}

/** The largest figures the budget must have room for, written over a real over-budget state just before measuring. */
export const writeWidest = (page: Page) =>
  page.evaluate(() => {
    const put = (id: string, text: string) => (document.querySelector(`[data-testid="${id}"]`)!.textContent = text);
    put('hud-cost', '$99,999');
    put('hud-budget', '$88,888');
    put('hud-over-budget', 'Over by $11,111'); // M23 revision (AC-M23-87)
    put('hud-members', '999');
  });
