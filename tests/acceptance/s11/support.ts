// S11's browser helpers: the row's order, what's drawn between its controls, and each control's fill.
//
// CONTRACT for the build (docs/acceptance/S11-destroy-buttons.md). Every test ID stays.
//   "destroy-dock"      the row. Its controls, left to right and in Tab order: disaster, strong, severe, extreme, aim, new-spot, traffic, edit,
//                       restore, shake (aim and new-spot for the monster only). "destroy-aim-slider" comes after new-spot in Tab order and sits above
//                       the pair, outside the row's line.
//   Lines               a thin line (at most 4 px wide, in a colour unlike the bar's, at the row's middle height) in the gap between two groups,
//                       and none within a group. How it's drawn is the build's choice.
//   aim + new-spot      inside one role="group" named "Aiming".
//   disaster, bridge    hold a "▾" (as text or ::before/::after content); the disaster's accessible name stays "Disaster: <name>".
//   traffic             words "Traffic" (no "on"/"off"), aria-pressed, with a drawn switch; disabled after a call, as today.
//   Fills               a button's fill (dark block, pale, purple) is a CSS background-color of it or an ancestor, as on the toolbar.
import { expect, type Page } from '@playwright/test';
import { contrastRatio, deltaE2000 } from '../../../src/render/looks';
import { at, hexOf, picture } from '../m23/support/toolbar-page';
import { d } from '../s04/room';

export const MONSTER_ROW = ['disaster', 'strong', 'severe', 'extreme', 'aim', 'new-spot', 'traffic', 'edit', 'restore', 'shake'];
export const QUAKE_ROW = MONSTER_ROW.filter((id) => id !== 'aim' && id !== 'new-spot');
/** Lines expected in each gap between neighbours, in the rows above. */
export const MONSTER_LINES = [0, 0, 0, 1, 0, 1, 1, 0, 1];
export const QUAKE_LINES = [0, 0, 0, 1, 1, 0, 1];

export const boxOf = async (p: Page, id: string) => (await d(p, id).boundingBox())!;
export const boxes = (p: Page, ids: readonly string[]) => Promise.all(ids.map((id) => boxOf(p, id)));
/** Nothing focused or hovered, so no ring or hover fill is in the picture. */
export async function settle(p: Page) {
  await p.mouse.move(2, 200);
  await p.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
}

const far = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 8;
/** How many thin lines are drawn in each gap between these controls, read along the row's middle. */
export async function linesBetween(p: Page, ids: readonly string[]): Promise<number[]> {
  await settle(p);
  const all = await boxes(p, ids);
  const dock = await boxOf(p, 'dock');
  const y = Math.floor(all[1].y + all[1].height / 2);
  const strip = await picture(p, { x: Math.floor(dock.x), y, width: Math.floor(dock.width), height: 1 });
  const pixel = (x: number) => at(strip, x, 0);
  const bar = pixel(3);
  return all.slice(1).map((b, i) => {
    const from = Math.floor(all[i].x + all[i].width), to = Math.min(strip.width - 1, Math.ceil(b.x));
    let lines = 0, start = -1;
    for (let x = from; x <= to; x++) {
      const other = far(pixel(x), bar);
      if (other && start < 0) start = x;
      if (!other && start >= 0) {
        // Bar on both sides, so it isn't a neighbour's own fill, and thin.
        if (start > from && x - start <= 4) lines++;
        start = -1;
      }
    }
    return lines;
  });
}

export interface Fill {
  id: string;
  fill: string;
  borders: string[];
  shadow: string;
}
/** Every button on show in the row and the top strip, with its fill blended down to the page. */
export const fills = (p: Page): Promise<Fill[]> =>
  p.locator('[data-testid=destroy-dock] button, [data-testid=destroy-top] button').evaluateAll((all) => {
    const blend = (e: Element | null): number[] => {
      if (!e) return [255, 255, 255];
      const [r, g, b, a = 1] = (getComputedStyle(e).backgroundColor.match(/[\d.]+/g) ?? ['0', '0', '0', '0']).map(Number);
      if (a === 1) return [r, g, b];
      const under = blend(e.parentElement);
      return [r, g, b].map((c, i) => c * a + under[i] * (1 - a));
    };
    return all
      .filter((e) => (e as HTMLElement).offsetParent !== null)
      .map((e) => {
        const s = getComputedStyle(e);
        return {
          id: e.getAttribute('data-testid')!.replace('destroy-', ''),
          fill: `#${blend(e).map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')}`,
          borders: (['Top', 'Right', 'Bottom', 'Left'] as const).map((k) => (parseFloat(s[`border${k}Width`]) && s[`border${k}Style`] !== 'none' ? s[`border${k}Color`] : '')).filter(Boolean),
          shadow: s.boxShadow,
        };
      });
  });

const GRAPE = '#5a2d82';
export const isGrape = (c: string) => deltaE2000(c, GRAPE) < 12;
/** Nearly black, and nothing purple: the toolbar's dark block, or an ink outline. */
export const isDark = (c: string) => contrastRatio(c, '#ffffff') >= 9 && !isGrape(c);

/** Font size and weight of the words in this control. */
export const type = (p: Page, testid: string) =>
  p.getByTestId(testid).filter({ visible: true }).first().evaluate((e) => {
    const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    let n = walk.nextNode();
    while (n && !n.textContent!.trim()) n = walk.nextNode();
    const s = getComputedStyle(n?.parentElement ?? e);
    return [s.fontSize, s.fontWeight];
  });

/** Does this control hold a down arrow, as words or drawn with ::before or ::after? */
export const hasArrow = (p: Page, id: string) =>
  d(p, id).evaluate((e) =>
    [e, ...e.querySelectorAll('*')].some((n) => ['::before', '::after'].some((q) => getComputedStyle(n, q).content.includes('▾'))) || e.textContent!.includes('▾'));

export async function expectOrder(p: Page, ids: readonly string[]) {
  const all = await boxes(p, ids);
  for (const [i, b] of all.entries()) {
    if (!i) continue;
    const before = all[i - 1];
    expect(b.x, `${ids[i]} is right of ${ids[i - 1]}`).toBeGreaterThanOrEqual(before.x + before.width - 0.5);
    expect(Math.abs(b.y + b.height / 2 - all[0].y - all[0].height / 2), `${ids[i]} is on the one line`).toBeLessThan(5);
  }
}

export { hexOf };
