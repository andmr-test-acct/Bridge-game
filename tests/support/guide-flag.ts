// The guided First crossing's flag in tests (M19b2): the shared openers mark the guide "done", so a test that isn't about it
// sees First crossing as before; the guide's own tests opt out with keepGuide() first. Harmless before the guide is built.
import type { Page } from '@playwright/test';

export const GUIDE_KEY = 'bridge-game.guide';
const keeping = new WeakSet<Page>();

/** This page's test is about the guide: the openers leave its flag alone. Call before opening the app. */
export function keepGuide(page: Page): void {
  keeping.add(page);
}

/** Mark the guide done, now and on every later load of this page. */
export async function skipGuide(page: Page): Promise<void> {
  if (keeping.has(page)) return;
  const set = (key: string) => {
    try {
      localStorage.setItem(key, 'done');
    } catch {
      // no storage (about:blank, or a test that takes it away): nothing to remember it in
    }
  };
  await page.addInitScript(set, GUIDE_KEY);
  await page.evaluate(set, GUIDE_KEY);
}

/**
 * The same for the single file opened from disk: call it once the menu shows. Chromium sometimes gives a file:// page empty
 * storage for the whole visit if anything touches storage in its first moments, and skipGuide's script does that on every
 * load, so saved progress seemed lost after a reload (WF-05, WF-10; measured 2026-12-23). The flag stays saved over a reload.
 */
export async function skipGuideFromDisk(page: Page): Promise<void> {
  await page.getByTestId('menu-play').waitFor();
  await page.evaluate((key) => localStorage.setItem(key, 'done'), GUIDE_KEY);
}
