// Helpers for M20c1's browser tests (the opening, AC-M20-01 to 06): swapping the saved profile on an open page, and boxes.
// Uses the shared contract in tests/support/hook-m20.ts. No app logic is copied.
import { expect, type Page } from '@playwright/test';
import { waitForHook } from '../../../support/browser';
import { byTestId } from '../../../support/game';
import type { SavedProfile } from '../../../support/hook-m20';
import { PROGRESS_KEY } from '../../../support/m18-packs';

/** Replace the saved progress of an open page, then reload to the opening. */
export async function swapProfile(page: Page, p: SavedProfile): Promise<void> {
  await page.evaluate(({ key, text }) => localStorage.setItem(key, text), { key: PROGRESS_KEY, text: JSON.stringify(p) });
  await page.reload();
  await waitForHook(page);
  await expect(byTestId(page, 'main-menu')).toBeVisible();
}

/** The scenery the player can see (M20c2 gives the level selection one too). */
export const scenery = (page: Page) => page.locator('[data-testid="screen-scenery"]').filter({ visible: true });

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  name: string;
}

/**
 * The boxes of one kind of scenery part: the box of every shape inside each `data-part` group (or of the element itself when it is
 * a shape). Shape boxes rather than the group's, so that two cliffs in one group don't count as one box across the screen.
 */
export const partBoxes = (page: Page, part: string): Promise<Rect[]> =>
  page.evaluate((name) => {
    const shapes = 'path,rect,circle,ellipse,polygon,polyline,line,use';
    const out: { left: number; top: number; right: number; bottom: number; name: string }[] = [];
    for (const g of document.querySelectorAll(`[data-testid="screen-scenery"] [data-part="${name}"]`)) {
      const list = g.matches(shapes) ? [g] : [...g.querySelectorAll(shapes)].filter((e) => !e.closest('defs,clipPath,mask,pattern'));
      for (const e of list) {
        const r = e.getBoundingClientRect();
        if (r.width > 0 || r.height > 0) out.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom, name });
      }
    }
    return out;
  }, part);

export const gap = (a: Rect, b: Rect): number => Math.hypot(Math.max(a.left - b.right, b.left - a.right, 0), Math.max(a.top - b.bottom, b.top - a.bottom, 0));
