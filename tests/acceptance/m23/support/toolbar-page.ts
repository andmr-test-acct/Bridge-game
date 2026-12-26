// The new toolbar on the page, for its browser tests: the order of its controls, the widest cases, and reading its pixels. No app logic is copied.
//
// CONTRACT for the build (docs/acceptance/M23-toolbar.md, plus the ADDED ones). Every test ID of today stays, and `.toolbar`, `.hud`, `.swatch`.
//   ADDED "tool-line"        the short message, and the line in the card's place: one element, hidden or absent with nothing to say
//   ADDED "fix-note-select"  Select a piece, in "fix-note"
//   ADDED "mirror-tip"       Mirror's introduction, with "mirror-tip-ok"
//   ADDED "hint-count"       "1 of 4 hints", in "hint-panel" under the last hint
//   A material's button holds its swatch, its name and its price. The tick is a "✓" in the button's ::before or ::after, or an element or an svg with
//   data-icon="tick"; there's none on the others.
//   Icons are `svg[data-icon]`, as today.
import { expect, type Page } from '@playwright/test';
import { contrastRatio, deltaE2000 } from '../../../../src/render/looks';
import { byTestId, clickAt, cost } from '../../../support/game';
import { drawnStructure } from '../../../support/hook-m14';
import { useDesign } from '../../../support/loop';
import * as flags from '../../../support/guide-flag';
import { STONE } from '../../m22/support/saves';
import { openHook, boot, inBuild, seed } from '../../s01/ui';
import { overBudgetDesign, press, type Box, type View } from '../../m20/support/toolbar';
import { onPiece } from './forces-page';
import { say, T } from './toolbar-words';

export const FOUR = ['road', 'wood', 'steel', 'cable'] as const;
export const FIVE = [...FOUR, 'masonry'] as const;
export const ROW_1 = ['levels-button', 'grid-size', 'help-button', 'hint-button', 'analysis-toggle', 'test-speed', 'test-start'];
export const ROW_1_SANDBOX = ['levels-button', 'grid-size', 'analysis-toggle', 'vehicle-picker', 'test-speed', 'test-start'];
export const row2 = (materials: readonly string[]) => ['undo', 'redo', 'clear-design', 'tool-build', 'tool-select', 'tool-erase', ...materials.map((m) => `material-${m}`), 'lay-road', 'mirror-toggle', 'cancel-placement'];

/** Force Analysis opens on How hard?, as for a new player, not on the view the shared openers choose. Call before the page opens. */
export const startAsNew = (page: Page) => (flags as { keepForces?: (page: Page) => void }).keepForces?.(page);

/** A sandbox save with all five materials. */
export async function openFive(page: Page, url: string): Promise<void> {
  await boot(page, url, seed([{ name: 'My crossing', levelId: STONE }]));
  await openHook(page, 's1');
  await inBuild(page, 's1');
  await expect(byTestId(page, 'material-masonry')).toBeVisible();
}

/** Placing in slow motion, over budget, with the largest figures. The level is River crossing. */
export async function widest(page: Page, view: View): Promise<void> {
  await useDesign(page, overBudgetDesign());
  expect(await cost(page), 'fixture check: over budget').toBeGreaterThan(8800);
  await press(page, view, 'test-speed');
  await expect(byTestId(page, 'test-speed')).toContainText(T.speed.slow);
  await clickAt(page, { x: 0, y: 0 });
  await expect(byTestId(page, 'cancel-placement')).toBeVisible();
  await writeWidest(page);
}
export const writeWidest = (page: Page) =>
  page.evaluate(
    (words) => {
      for (const [id, text] of Object.entries(words)) document.querySelector(`[data-testid="${id}"]`)!.textContent = text;
    },
    { 'hud-cost': '$99,999', 'hud-budget': '$88,888', 'hud-over-budget': say(T.budget.over, { cost: '$11,111' }), 'hud-members': '999' },
  );

/** Words outside their own control, the budget's or the title's place, the bar or the screen. A tick may sit across its button's corner. */
export const cutOff = (page: Page): Promise<string[]> =>
  page.locator('.top-bar').evaluate((bar) => {
    const out: string[] = [];
    const edge = bar.getBoundingClientRect();
    for (const e of bar.querySelectorAll<HTMLElement>('button, select, .hud, [data-testid="level-title"]')) {
      if (e.offsetParent === null || getComputedStyle(e).visibility === 'hidden') continue;
      const b = e.getBoundingClientRect();
      const id = e.dataset.testid ?? e.className;
      if (b.left < 0 || b.right > innerWidth + 0.5 || b.top < edge.top - 0.5 || b.bottom > edge.bottom + 0.5) out.push(`${id}: outside the bar`);
      if (e.tagName === 'SELECT') {
        if (e.scrollWidth > e.clientWidth + 0.5) out.push(`${id}: its words are too wide`);
        continue;
      }
      const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        // Words only for screen readers sit in a box of a pixel or so.
        if (!n.textContent!.trim() || n.parentElement!.getBoundingClientRect().width <= 1.5) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) if (r.width > 1 && (r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1)) out.push(`${id}: "${n.textContent!.trim()}" sticks out`);
      }
    }
    return out;
  });

// ---- Pixels ----

export interface Picture {
  width: number;
  height: number;
  /** Red, green and blue, row by row. */
  data: number[];
}
/** This part of the page as it's drawn, one pixel to a CSS one. */
export async function picture(page: Page, clip: Box): Promise<Picture> {
  const whole = { x: Math.floor(clip.x), y: Math.floor(clip.y), width: Math.ceil(clip.width), height: Math.ceil(clip.height) };
  const png = (await page.screenshot({ clip: whole, scale: 'css', animations: 'disabled' })).toString('base64');
  return page.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    return { width: img.width, height: img.height, data: [...ctx.getImageData(0, 0, img.width, img.height).data].filter((_, i) => i % 4 !== 3) };
  }, png);
}
export const at = (p: Picture, x: number, y: number) => p.data.slice(3 * (y * p.width + x), 3 * (y * p.width + x) + 3);
export const hexOf = (rgb: readonly number[]) => `#${rgb.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')}`;
/** A computed colour, over what's behind it, as a hex. */
export const over = (colour: string, behind = '#ffffff'): string => {
  const [r, g, b, a = 1] = (colour.match(/[\d.]+/g) ?? ['0', '0', '0', '0']).map(Number);
  return hexOf([r, g, b].map((c, i) => c * a + parseInt(behind.slice(1 + 2 * i, 3 + 2 * i), 16) * (1 - a)));
};
/** The box, `by` px bigger on each side. */
export const grown = (b: Box, by: number): Box => ({ x: b.x - by, y: b.y - by, width: b.width + 2 * by, height: b.height + 2 * by });
/** How many pixels differ between two pictures by a contrast of at least 3:1: a pale fill alone gives none. */
export function plainly(a: Picture, b: Picture): number {
  expect([a.width, a.height], 'the same size').toEqual([b.width, b.height]);
  let n = 0;
  for (let i = 0; i < a.data.length; i += 3) {
    const [p, q] = [a.data.slice(i, i + 3), b.data.slice(i, i + 3)];
    if (p.some((v, k) => v !== q[k]) && contrastRatio(hexOf(p), hexOf(q)) >= 3) n++;
  }
  return n;
}

/** The tick on a button: which of the materials have one. */
export const ticked = (page: Page): Promise<string[]> =>
  page.locator('.toolbar [data-testid^="material-"]').evaluateAll((all) =>
    all
      .filter((e) => {
        const drawn = ['::before', '::after'].some((p) => /[✓✔]/.test(getComputedStyle(e, p).content));
        return drawn || [...e.querySelectorAll<HTMLElement>('[data-icon="tick"]')].some((t) => t.getClientRects().length > 0 && getComputedStyle(t).visibility !== 'hidden');
      })
      .map((e) => e.getAttribute('data-testid')!.replace('material-', '')),
  );
/** What a material's button says after its name. */
export const priceOf = async (page: Page, id: string, name: string) => ((await byTestId(page, `material-${id}`).innerText()).replace(/\s+/g, ' ').trim().replace(/[✓✔]/, '').trim().replace(name, '').trim());

/** The controls of the toolbar on show, with the colour of each and what's behind it, blended down to the row's own background. */
export interface Drawn {
  id: string;
  fill: string;
  words: string;
  weight: number;
  size: number;
  disabled: boolean;
  borders: string[];
  shadow: string;
}
export const drawnControls = (page: Page): Promise<Drawn[]> =>
  page.locator('.toolbar button, .toolbar select').evaluateAll((all) => {
    const blend = (e: Element | null): number[] => {
      if (!e) return [255, 255, 255];
      const [r, g, b, a = 1] = (getComputedStyle(e).backgroundColor.match(/[\d.]+/g) ?? ['0', '0', '0', '0']).map(Number);
      if (a === 1) return [r, g, b];
      const under = blend(e.parentElement);
      return [r, g, b].map((c, i) => c * a + under[i] * (1 - a));
    };
    const hex = (c: number[]) => `#${c.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')}`;
    return all
      .filter((e) => (e as HTMLElement).offsetParent !== null && getComputedStyle(e).visibility !== 'hidden')
      .map((e) => {
        const s = getComputedStyle(e);
        return {
          id: e.getAttribute('data-testid')!,
          fill: hex(blend(e)),
          words: s.color,
          weight: Number(s.fontWeight),
          size: parseFloat(s.fontSize),
          disabled: (e as HTMLButtonElement).disabled,
          borders: (['Top', 'Right', 'Bottom', 'Left'] as const).map((k) => (parseFloat(s[`border${k}Width`]) && s[`border${k}Style`] !== 'none' ? s[`border${k}Color`] : '')).filter(Boolean),
          shadow: s.boxShadow,
        };
      });
  });

const near = (c: string, to: string) => deltaE2000(c, to) < 9;
/** The game's grape, and Where's dark orange as drawn. */
const [GRAPE, ORANGE] = ['#5a2d82', '#b34f00'];
/**
 * What's drawn round a piece, read straight across it on both sides, at the spot along it that's clearest of the others: a purple line with white beside
 * it, whether it's close (the purple starts within 7 px of the piece's edge), and a dark orange one.
 */
export async function roundPiece(page: Page, id: string): Promise<{ purple: boolean; white: boolean; close: boolean; orange: boolean }> {
  const m = (await drawnStructure(page)).members.find((x) => x.id === id)!;
  const mid = await onPiece(page, id);
  const length = Math.hypot(m.to.x - m.from.x, m.to.y - m.from.y);
  const n = { x: (m.to.y - m.from.y) / length, y: -(m.to.x - m.from.x) / length };
  const r = 24;
  const p = await picture(page, { x: Math.round(mid.x) - r, y: Math.round(mid.y) - r, width: 2 * r, height: 2 * r });
  const sides = [1, -1].map((s) =>
    Array.from({ length: 2 * (r - 2) - Math.ceil(m.width) }, (_, i) => {
      const d = m.width / 2 + i / 2;
      return hexOf(at(p, Math.round(r + s * n.x * d), Math.round(r + s * n.y * d)));
    }),
  );
  const found = sides.map((line) => {
    const purple = line.findIndex((c) => near(c, GRAPE));
    const by = purple < 0 ? [] : line.slice(Math.max(0, purple - 8), purple + 16);
    return { purple: purple >= 0, white: by.some((c) => contrastRatio(c, '#ffffff') < 1.12), close: purple >= 0 && purple <= 14, orange: line.some((c) => near(c, ORANGE)) };
  });
  const both = (k: 'purple' | 'white' | 'close') => found.every((f) => f[k]);
  return { purple: both('purple'), white: both('white'), close: both('close'), orange: found.some((f) => f.orange) };
}
/** Which of the outlines' colours are drawn to the left of a point in the scene, out to `reach` px. */
export async function roundPoint(page: Page, world: { x: number; y: number }, reach: number): Promise<{ purple: boolean; orange: boolean; amber: boolean }> {
  const c = await page.evaluate((p) => window.__bridgeTest!.worldToScreen(p), world);
  const p = await picture(page, { x: Math.round(c.x) - reach, y: Math.round(c.y), width: reach, height: 1 });
  const line = Array.from({ length: p.width }, (_, i) => hexOf(at(p, i, 0)));
  return { purple: line.some((x) => near(x, GRAPE)), orange: line.some((x) => near(x, ORANGE)), amber: line.some((x) => near(x, '#ffb300')) };
}
/** The colours of a joint's ring, read upwards and to the sides. */
export async function roundJoint(page: Page, id: string): Promise<{ purple: boolean; orange: boolean }> {
  const j = (await drawnStructure(page)).joints.find((x) => x.id === id)!;
  const r = Math.ceil(j.radius) + 14;
  const p = await picture(page, { x: Math.round(j.at.x) - r, y: Math.round(j.at.y) - r, width: 2 * r, height: 2 * r });
  const up = Array.from({ length: 14 }, (_, i) => hexOf(at(p, r, r - Math.floor(j.radius) + 2 - i)));
  return { purple: up.some((c) => near(c, GRAPE)), orange: up.some((c) => near(c, ORANGE)) };
}
