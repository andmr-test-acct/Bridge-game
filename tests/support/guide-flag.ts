// The guided First crossing's flag in tests (M19b2): the shared openers mark the guide "done", so a test that isn't about it
// sees First crossing as before; the guide's own tests opt out with keepGuide() first. Harmless before the guide is built.
import type { Page } from '@playwright/test';

export const GUIDE_KEY = 'bridge-game.guide';
const keeping = new WeakSet<Page>();

/** This page's test is about the guide: the openers leave its flag alone. Call before opening the app. */
export function keepGuide(page: Page): void {
  keeping.add(page);
}

/** Runs in the page. */
const setDone = (key: string) => {
  try {
    localStorage.setItem(key, 'done');
  } catch {
    // no storage (about:blank, or a test that takes it away): nothing to remember it in
  }
};

/**
 * Mark the guide done, now and on every later load of this page. For pages served over http only: a page opened from disk
 * needs openFileSkippingGuide.
 */
export async function skipGuide(page: Page): Promise<void> {
  if (keeping.has(page)) return;
  await page.addInitScript(setDone, GUIDE_KEY);
  await page.evaluate(setDone, GUIDE_KEY);
}

/**
 * Open a file:// page with the guide marked done once, in the page's own storage, then reloaded so the app starts with it.
 * Not skipGuide: on file:// in Chromium, an init script that touches localStorage as the page starts can hide what was
 * saved before the reload (measured 2026-12-23: about 40% of reloads, even when it only writes if the flag is missing;
 * none of 375 this way).
 */
export async function openFileSkippingGuide(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await page.evaluate(setDone, GUIDE_KEY);
  await page.reload();
}
