// Browser-test helpers: error tracking and "has the scene drawn?" checks.
import { expect, type Page } from '@playwright/test';
import { SCENE_CANVAS } from './hook';

export interface PageProblems {
  consoleErrors: string[];
  pageErrors: string[];
  failedRequests: string[];
}

/** Start collecting console errors, uncaught exceptions and failed/4xx/5xx requests. */
export function trackProblems(page: Page): PageProblems {
  const p: PageProblems = { consoleErrors: [], pageErrors: [], failedRequests: [] };
  page.on('console', (m) => {
    if (m.type() === 'error') p.consoleErrors.push(m.text());
  });
  page.on('pageerror', (e) => p.pageErrors.push(String(e)));
  page.on('requestfailed', (r) => p.failedRequests.push(`${r.url()} (${r.failure()?.errorText ?? 'failed'})`));
  page.on('response', (r) => {
    if (r.status() >= 400) p.failedRequests.push(`${r.url()} (HTTP ${r.status()})`);
  });
  return p;
}

export function expectNoProblems(p: PageProblems, opts: { requests?: boolean } = {}): void {
  expect(p.pageErrors, 'uncaught page errors').toEqual([]);
  expect(p.consoleErrors, 'console errors').toEqual([]);
  if (opts.requests) expect(p.failedRequests, 'failed requests').toEqual([]);
}

/** Number of distinct colours in a coarse sample of the scene canvas (1 = blank). */
export async function canvasColourCount(page: Page): Promise<number> {
  return page.evaluate((sel) => {
    const c = document.querySelector<HTMLCanvasElement>(sel);
    if (!c || c.width === 0 || c.height === 0) return 0;
    const ctx = c.getContext('2d');
    if (!ctx) return 0;
    const seen = new Set<string>();
    const n = 24;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const x = Math.floor(((i + 0.5) / n) * c.width);
        const y = Math.floor(((j + 0.5) / n) * c.height);
        const d = ctx.getImageData(x, y, 1, 1).data;
        seen.add(`${d[0]},${d[1]},${d[2]},${d[3]}`);
      }
    }
    return seen.size;
  }, SCENE_CANVAS);
}

/** Wait until the scene canvas exists and has drawn something (more than one colour). */
export async function expectSceneDrawn(page: Page): Promise<void> {
  await expect(page.locator(SCENE_CANVAS)).toHaveCount(1);
  await expect.poll(() => canvasColourCount(page), { message: 'scene canvas should not be blank' }).toBeGreaterThan(1);
}

/**
 * Wait for the test hook to be installed (test builds and dev only), then freeze the scenery's clock at 0, so moving clouds and water
 * never change a pixel between two reads (M14c, AC-M14-21, decision P1). The motion tests unfreeze it with setSceneryClock(null).
 */
export async function waitForHook(page: Page): Promise<void> {
  await page.waitForFunction(() => typeof window.__bridgeTest === 'object', undefined, { timeout: 10_000 });
  await page.evaluate(() => (window.__bridgeTest as unknown as { setSceneryClock?: (s: number | null) => void }).setSceneryClock?.(0));
}
