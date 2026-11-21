// WF-04 First-time player (docs/TESTING.md §5): first launch, level 1, build a valid bridge through the
// UI, test it and win; the result shows stars, level 2 unlocks, and Next opens level 2.
import { expect, test } from '@playwright/test';
import { byTestId, design, toScreen, useTestBuild } from '../support/game';
import { openApp, progress, result, screen, starterLevel } from '../support/loop';
import { clickDesign } from '../support/ui-only';

const build = useTestBuild();

test('WF-04: first-time player', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  expect((await progress(page)).map((p) => p.unlocked).slice(0, 2)).toEqual([true, false]);
  await byTestId(page, 'menu-play').click();
  await byTestId(page, 'level-tile').first().click();
  expect(await screen(page)).toBe('build');

  const l1 = starterLevel(1) as unknown as { reference: { joints: { id: string; x: number; y: number }[]; members: { a: string; b: string; material: string }[] }; anchors: { id: string; x: number; y: number }[] };
  const anchors = await page.evaluate(() => window.__bridgeTest!.getLevel().anchors);
  const cache = new Map<string, { x: number; y: number }>();
  for (const p of [...anchors, ...l1.reference.joints]) cache.set(`${p.x},${p.y}`, await toScreen(page, p));
  await clickDesign(page, l1.reference, anchors, (p) => cache.get(`${p.x},${p.y}`)!);
  expect((await design(page)).members).toHaveLength(l1.reference.members.length);

  await byTestId(page, 'test-start').click();
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  const r = (await result(page))!;
  expect(r.passed).toBe(true);
  await expect(byTestId(page, 'result-stars')).toHaveAttribute('data-stars', String(r.stars));
  expect((await progress(page))[1].unlocked).toBe(true);
  await byTestId(page, 'result-next').click();
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe((await progress(page))[1].id);
});
