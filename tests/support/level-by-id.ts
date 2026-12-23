// Opening a level by its ID in the browser (M11 decision 1, approved 2026-11-29), so a test that means Soft ground
// or River crossing keeps its meaning whether they're levels 2 and 3 (before M11) or 4 and 5 (after). Nothing here
// depends on a level's position: the tile is found by its data-level-id, and the play order is read from the hook (M20c2 revision).
import fs from 'node:fs';
import path from 'node:path';
import { expect, type Page } from '@playwright/test';
import { waitForHook } from './browser';
import { byTestId } from './game';
import { skipGuide } from './guide-flag';
import { progress, runTest, screen, useDesign } from './loop';
import type { ResultInfo } from './hook';
import { REPO_ROOT } from './repo';

const PROGRESS_KEY = 'bridge-game.progress';
const tileOf = (page: Page, id: string) => page.locator(`[data-testid="level-tile"][data-level-id="${id}"]`);

/**
 * Main menu (or level select) → the Build screen of the level with this ID.
 * If it is locked, each level before it in play order that has no star yet gets one
 * saved star, and the page reloads to level select: the level then opens as it would for a player who'd passed the
 * levels before it. The level's own saved progress is left alone.
 */
export async function startLevelById(page: Page, id: string): Promise<void> {
  await skipGuide(page); // M19b2 revision
  if ((await screen(page)) === 'menu') await byTestId(page, 'menu-play').click();
  await expect.poll(() => screen(page)).toBe('levels');
  const tile = tileOf(page, id);
  // M20c2 revision: the order and what's open come from the hook, not the tiles: a closed collection has no tiles (AC-M20-09).
  const list = await progress(page);
  const at = list.findIndex((l) => l.id === id);
  expect(at, `a level called ${id}`).toBeGreaterThanOrEqual(0);
  if (!list[at].unlocked) {
    const before = list.slice(0, at).map((l) => l.id);
    await page.evaluate(
      ({ key, before }) => {
        const raw = localStorage.getItem(key);
        const data = (raw ? JSON.parse(raw) : { version: 1, levels: {} }) as { version: number; levels: Record<string, Record<string, unknown>> };
        for (const b of before) {
          const r = data.levels[b];
          if (!r || !(Number(r.stars) >= 1)) data.levels[b] = { best: null, last: null, ...(r ?? {}), stars: 1 };
        }
        localStorage.setItem(key, JSON.stringify(data));
      },
      { key: PROGRESS_KEY, before },
    );
    await page.reload();
    await waitForHook(page);
    await expect(byTestId(page, 'main-menu')).toBeVisible();
    await byTestId(page, 'menu-play').click();
    await expect(tile, `${id} is open now`).toHaveAttribute('data-locked', 'false');
  }
  await tile.click();
  await expect.poll(() => screen(page)).toBe('build');
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe(id);
}

/** A bundled level's raw JSON, found by ID among src/levels/*.json (whatever the file is called). */
export function bundledLevelJson(id: string): { id: string; reference?: unknown } & Record<string, unknown> {
  const dir = path.join(REPO_ROOT, 'src/levels');
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const raw = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as { id?: unknown };
    if (raw.id === id) return raw as { id: string } & Record<string, unknown>;
  }
  throw new Error(`no bundled level with id "${id}"`);
}

/** On a bundled level's Build screen: load that level's own reference design, test it, and wait for the pass. */
export async function passCurrentLevel(page: Page): Promise<ResultInfo> {
  const id = await page.evaluate(() => window.__bridgeTest!.getLevel().id);
  await useDesign(page, bundledLevelJson(id).reference);
  const r = await runTest(page);
  expect(r.passed, `${id}'s reference passes`).toBe(true);
  return r;
}
