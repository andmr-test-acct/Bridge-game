// "Clear and honest" on the page: the label by the piece, the reach circle as it's drawn, and what a screen reader is told. No app logic is copied.
//
// CONTRACT for the build (docs/acceptance/M23-clear-and-honest.md; the game's part is in clear.ts):
//   "placement-tooltip"  the label by the pointer or your start, one element, its lines apart (a line break or a block each)
//   "message"            the refusal: a status, as today. "sim-status": the bar's outcome, a status, as today
//   "result-thresholds"  the one star target; hidden or absent without one
//   Test hook, ADDED: getReach()   what the last frame drew of the circle, or null: { at, radius, area } in screen pixels. `area` is the build area,
//                                  which it's kept inside
//   getDrawnStructure().members    with Mirror, the other half's preview too: a second member with id null
import { expect, type Page } from '@playwright/test';
import type { Vec2 } from '../../../support/hook';
import { byTestId } from '../../../support/game';
import { bottom, right, type Box } from '../../m20/support/toolbar';

export interface DrawnReach {
  at: Vec2;
  radius: number;
  area: Box;
}
export const drawnReach = (page: Page): Promise<DrawnReach | null> => page.evaluate(() => (window.__bridgeTest as unknown as { getReach(): DrawnReach | null }).getReach());

export const label = (page: Page) => byTestId(page, 'placement-tooltip');
/** An element's lines as they're written, one string each. */
export const linesOf = (page: Page, id: string): Promise<string[]> =>
  byTestId(page, id).evaluate((e) => (e as HTMLElement).innerText.split('\n').map((s) => s.trim()).filter(Boolean));

/** The scene is what's under the top bar. */
export const sceneOf = async (page: Page): Promise<Box> => {
  const bar = (await page.locator('.top-bar').boundingBox())!;
  const { width, height } = page.viewportSize()!;
  return { x: 0, y: bottom(bar), width, height: height - bottom(bar) };
};
/** What's wrong with the label: off the scene, or over one of these points. 1 px to spare. */
export async function labelFaults(page: Page, ends: Readonly<Record<string, Vec2>>): Promise<string[]> {
  const b = (await label(page).boundingBox())!;
  const s = await sceneOf(page);
  const out = b.x < s.x - 1 || b.y < s.y - 1 || right(b) > right(s) + 1 || bottom(b) > bottom(s) + 1 ? [`off the scene: ${JSON.stringify(b)}`] : [];
  for (const [name, p] of Object.entries(ends)) if (p.x > b.x - 1 && p.x < right(b) + 1 && p.y > b.y - 1 && p.y < bottom(b) + 1) out.push(`it covers the ${name}`);
  return out;
}

/** Count, from now on, how many times this element's words are put in: what a screen reader would say again. */
export async function watchSaid(page: Page, id: string): Promise<() => Promise<string[]>> {
  await byTestId(page, id).evaluate((e) => {
    const said: string[] = [];
    (window as unknown as { __said: string[] }).__said = said;
    new MutationObserver(() => {
      const text = e.textContent!.trim();
      if (text) said.push(text);
    }).observe(e, { childList: true, characterData: true, subtree: true });
  });
  return () => page.evaluate(() => (window as unknown as { __said: string[] }).__said);
}
/** Whether what's in this element is read out by itself. */
export const readOut = (page: Page, id: string): Promise<boolean> =>
  byTestId(page, id).evaluate((e) => {
    const live = e.closest('[aria-live], [role="status"], [role="alert"], [role="log"]');
    return !!live && live.getAttribute('aria-live') !== 'off';
  });
export async function frames(page: Page): Promise<void> {
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}
export async function expectWhole(page: Page, id: string): Promise<void> {
  const e = byTestId(page, id);
  await expect(e).toBeVisible();
  const b = (await e.boundingBox())!;
  const { width, height } = page.viewportSize()!;
  expect(b.x >= 0 && b.y >= 0 && right(b) <= width && bottom(b) <= height, `${id} is on the screen: ${JSON.stringify(b)}`).toBe(true);
  expect(await e.evaluate((x) => [x.scrollWidth > x.clientWidth + 1, x.scrollHeight > x.clientHeight + 1]), `${id}: nothing cut off`).toEqual([false, false]);
}
