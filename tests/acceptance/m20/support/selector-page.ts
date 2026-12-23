// M20c2's browser helpers (docs/acceptance/M20-visual-redesign.md, AC-M20-08 to 14): opening the level selection with a saved profile,
// finding cards, "is it fully on screen?", and waiting for scrolling and pictures. Nothing here copies a rule of the app.
import { expect, type Locator, type Page } from '@playwright/test';
import { byTestId } from '../../../support/game';
import { levelPictures, useProfileOn, type SavedProfile } from '../../../support/hook-m20';
import { openApp, progress } from '../../../support/loop';
import { usePackFixtureOn } from '../../../support/m18-packs';

export interface OpenOptions {
  save?: SavedProfile;
  /** Replacement world levels (window.__bridgePackOverrides); left out: the shipped world pack. */
  world?: unknown[];
  size?: { width: number; height: number };
}

export async function openMenu(page: Page, url: string, o: OpenOptions = {}): Promise<void> {
  if (o.world) await usePackFixtureOn(page, o.world);
  if (o.save) await useProfileOn(page, o.save);
  if (o.size) await page.setViewportSize(o.size);
  await openApp(page, url);
}

export async function openSelect(page: Page, url: string, o: OpenOptions = {}): Promise<void> {
  await openMenu(page, url, o);
  await byTestId(page, 'menu-play').click();
  await expect(byTestId(page, 'level-select')).toBeVisible();
}

export const tile = (page: Page, id: string): Locator => page.locator(`[data-testid="level-tile"][data-level-id="${id}"]`);
export const section = (page: Page, pack: string): Locator => page.locator(`[data-testid="level-pack"][data-pack="${pack}"]`);
/** The scenery of the screen on show. */
export const scenerySvg = (page: Page): Locator => page.locator('[data-testid="screen-scenery"]:visible svg[data-light]');

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}
export const boxOf = async (l: Locator): Promise<Box> => (await l.boundingBox())!;

export function expectSameBox(a: Box, b: Box, what: string, keys: (keyof Box)[] = ['x', 'y', 'width', 'height']): void {
  for (const k of keys) expect(Math.abs(a[k] - b[k]), `${what}: ${k} ${a[k]} and ${b[k]}`).toBeLessThanOrEqual(0.5);
}

/** How far (px) the element sticks out of what is really visible: the window, cut by every ancestor that clips or scrolls. */
export const hiddenBy = (l: Locator): Promise<number> =>
  l.evaluate((el) => {
    const r = el.getBoundingClientRect();
    let left = 0;
    let top = 0;
    let right = document.documentElement.clientWidth;
    let bottom = window.innerHeight;
    for (let a = el.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
      const b = a.getBoundingClientRect();
      left = Math.max(left, b.left);
      top = Math.max(top, b.top);
      right = Math.min(right, b.right);
      bottom = Math.min(bottom, b.bottom);
    }
    return Math.max(0, left - r.left, top - r.top, r.right - right, r.bottom - bottom);
  });

/** Wait until the element has stopped moving (three equal reads, 100 ms apart). */
export async function settled(page: Page, l: Locator): Promise<void> {
  let last = '';
  let same = 0;
  for (let i = 0; i < 40 && same < 2; i++) {
    const now = JSON.stringify(await l.boundingBox());
    same = now === last ? same + 1 : 0;
    last = now;
    await page.waitForTimeout(100);
  }
}

/** Scroll everything back to the top. */
export const scrollToTop = (page: Page): Promise<void> =>
  page.evaluate(() => {
    for (const e of [document.scrollingElement!, ...document.querySelectorAll('*')]) if (e.scrollTop) e.scrollTo({ top: 0, behavior: 'instant' });
  });

/** IDs of the levels the game says are open. */
export const openIds = async (page: Page): Promise<string[]> => (await progress(page)).filter((l) => l.unlocked).map((l) => l.id);

/** Wait until every open level's card shows its picture and the hook lists it as drawn. */
export async function picturesShown(page: Page, timeout?: number): Promise<void> {
  const ids = await openIds(page);
  await expect
    .poll(
      async () => {
        const { drawn } = await levelPictures(page);
        return ids.filter((id) => !drawn.includes(id));
      },
      { timeout, message: 'open levels with no picture yet' },
    )
    .toEqual([]);
  for (const id of ids) await expect(tile(page, id).locator('[data-testid="level-picture"]'), `${id}'s picture`).toBeVisible();
}
