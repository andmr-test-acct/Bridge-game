// The guided First crossing's flag in tests (M19b2): the shared openers mark the guide "done", so a test that isn't about it
// sees First crossing as before; the guide's own tests opt out with keepGuide() first. Harmless before the guide is built.
import type { Page } from '@playwright/test';

export const GUIDE_KEY = 'bridge-game.guide';
const keeping = new WeakSet<Page>();

// M23: the same for what's new. The openers mark every level's card, the discovery, Level 2's demo and the offer of a hint as seen, so
// a test that isn't about them sees each level as before; M23's own tests opt out with keepIntros() first. Harmless before M23 is built.
export const SEEN_KEY = 'bridge-game.seen';
export const ALL_SEEN = ['wider-gap', 'stronger-stuff', 'soft-ground', 'river-crossing', 'cable-stays', 'heavy-river', 'stone-arch', 'discovery', 'demo', 'hint-offer'].join();
const introducing = new WeakSet<Page>();

// M23 revision (Force Analysis): it opens on the view used last. The openers choose All the forces, which has everything it had before, so a test that
// isn't about the new views sees what it always saw; the new views' own tests opt out with keepForces() first.
export const FORCES_KEY = 'bridge-game.forces';
const viewing = new WeakSet<Page>();

// M27 slice B (Revised 2026-12-29): Discover, Create and Survive are locked until levels 1 and 2 have a star. The openers set this
// test-only key, which the game honours only in builds with the test hook, so older tests see every sign open without earning stars;
// the lock's own tests opt out with keepLocks() first. Harmless before the signs are built. Tests on the single file or the production
// build can't use it: they seed two stars instead.
export const OPEN_KEY = 'bridge-game.test.open-all';
const locking = new WeakSet<Page>();

/** This page's test is about the locked signs: the openers leave them locked. Call before opening the app. */
export function keepLocks(page: Page): void {
  locking.add(page);
}

/** This page's test is about Force Analysis's views: it starts as a new player does. Call before opening the app. */
export function keepForces(page: Page): void {
  viewing.add(page);
}

/** This page's test is about what's new: the openers leave its key alone. Call before opening the app. */
export function keepIntros(page: Page): void {
  introducing.add(page);
}

/** This page's test is about the guide: the openers leave its flag alone. Call before opening the app. */
export function keepGuide(page: Page): void {
  keeping.add(page);
}

/** Mark the guide done and what's new as seen, and open every sign, now and on every later load of this page. */
export async function skipGuide(page: Page): Promise<void> {
  const flags = [...(keeping.has(page) ? [] : [[GUIDE_KEY, 'done']]), ...(introducing.has(page) ? [] : [[SEEN_KEY, ALL_SEEN]]), ...(viewing.has(page) ? [] : [[FORCES_KEY, 'all']]), ...(locking.has(page) ? [] : [[OPEN_KEY, '1']])]; // M23 revision; M27 slice B
  if (!flags.length) return;
  const set = (pairs: string[][]) => {
    try {
      // Not setItem: some tests record or refuse every call of it, and this isn't the game's own write.
      for (const [key, text] of pairs) localStorage[key] = text;
    } catch {
      // no storage (about:blank, or a test that takes it away): nothing to remember it in
    }
  };
  await page.addInitScript(set, flags);
  await page.evaluate(set, flags);
}

/**
 * The same for the single file opened from disk: call it once the menu shows. Chromium sometimes gives a file:// page empty
 * storage for the whole visit if anything touches storage in its first moments, and skipGuide's script does that on every
 * load, so saved progress seemed lost after a reload (WF-05, WF-10; measured 2026-12-23). The flag stays saved over a reload.
 */
export async function skipGuideFromDisk(page: Page): Promise<void> {
  await page.getByTestId('menu-play').waitFor();
  await page.evaluate(([guide, seen, all]) => (localStorage.setItem(guide, 'done'), localStorage.setItem(seen, all)), [GUIDE_KEY, SEEN_KEY, ALL_SEEN]);
}
