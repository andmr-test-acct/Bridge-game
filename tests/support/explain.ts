// Helpers for M9 browser tests (physics explanations): opening a diagnosis fixture as a custom level, opening Help me fix it
// from the result panel or the replay, and the layout checks (boxes that mustn't overlap).
// Revised 2026-12-25 (M23, Help me fix it; the user agreed): Help me fix it takes the place of Explain and its side panel, and Open Force
// Analysis, on its step Where, that of See it.
import { expect, type Locator, type Page } from '@playwright/test';
import { diagnosisFixture, type FixtureName } from './diagnosis';
import { byTestId, openLevel } from './game';
import { fixInfo, type FixInfo } from './hook-m09';
import { runTest } from './loop';

export type Box = { x: number; y: number; width: number; height: number };
export const overlap = (a: Box, b: Box) => a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5 && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5;

/** Open a diagnosis fixture as a custom level (through the hook) with its design, framed by the camera. */
export async function openFixture(page: Page, url: string, name: FixtureName, size?: { width: number; height: number }) {
  const fx = diagnosisFixture(name);
  await openLevel(page, url, fx.levelJson);
  if (size) await page.setViewportSize(size);
  await page.evaluate((json) => window.__bridgeTest!.loadDesign(json), JSON.stringify(fx.designJson));
  const ba = fx.level.buildArea;
  const vp = page.viewportSize()!;
  const zoom = Math.min((vp.width - 80) / (ba.maxX - ba.minX + 2), (vp.height - 80) / (ba.maxY - ba.minY + 2));
  await page.evaluate((c) => window.__bridgeTest!.setCamera(c), { center: { x: (ba.minX + ba.maxX) / 2, y: (ba.minY + ba.maxY) / 2 }, zoom });
  return fx;
}

/** Open a fixture and test it to its result. */
export async function failFixture(page: Page, url: string, name: FixtureName, size?: { width: number; height: number }) {
  const fx = await openFixture(page, url, name, size);
  const r = await runTest(page);
  expect(r.passed, `fixture check: ${name} fails`).toBe(false);
  return { fx, r };
}

export const panel = (page: Page) => byTestId(page, 'fix-panel');

/** Press Help me fix it (result panel or replay bar) and wait for the strip. */
export async function openFix(page: Page, from: 'result' | 'replay' = 'result'): Promise<FixInfo> {
  await byTestId(page, `${from}-fix`).click();
  await expect(panel(page)).toBeVisible();
  const f = await fixInfo(page);
  expect(f, 'getFix() while the strip is open').not.toBeNull();
  return f!;
}

/** From the result: Help me fix it, Where, Open Force Analysis. */
export async function openForces(page: Page): Promise<FixInfo> {
  const f = await openFix(page);
  await byTestId(page, 'fix-where').click();
  await byTestId(page, 'fix-more').click();
  await expect(byTestId(page, 'analysis-bar')).toBeVisible();
  return f;
}

/** "What happened" and the physics, under Why. */
export async function physicsText(page: Page): Promise<string> {
  await byTestId(page, 'fix-why').click();
  await byTestId(page, 'fix-more').click();
  await expect(byTestId(page, 'fix-physics')).toBeVisible();
  return byTestId(page, 'fix-physics').innerText();
}

/** The box of a visible element, or null when it isn't shown. */
export async function boxOf(l: Locator): Promise<Box | null> {
  return (await l.isVisible()) ? await l.boundingBox() : null;
}

/** The strip overlaps none of these (those that are shown). */
export async function expectPanelClear(page: Page, others: Record<string, Locator>, where: string) {
  const p = (await boxOf(panel(page)))!;
  expect(p, `${where}: the panel is shown`).not.toBeNull();
  for (const [name, l] of Object.entries(others)) {
    const b = await boxOf(l);
    if (b) expect(overlap(p, b), `${where}: the panel overlaps ${name}`).toBe(false);
  }
}

/** The things the panel mustn't overlap (AC-M9-13). */
export const PANEL_NEIGHBOURS = (page: Page) => ({
  HUD: page.locator('.hud'),
  'result panel': byTestId(page, 'result-panel'),
  'replay bar': byTestId(page, 'replay-bar'),
  toolbar: page.locator('.toolbar'),
  'Force Analysis bar': byTestId(page, 'analysis-bar'),
  'free body diagram': byTestId(page, 'fbd-panel'),
});

export const storage = (page: Page) =>
  page.evaluate(() => {
    const out: Record<string, string | null> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      out[k] = localStorage.getItem(k);
    }
    return out;
  });
