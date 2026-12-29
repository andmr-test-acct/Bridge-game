// S14: the chooser's pictures tell the sites apart (AC-S14-11). Added 2026-12-29 after the play-test.
import { expect, test } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { boot, list } from '../s01/ui';
import { openChooser, siteButton } from './pages';
import { SITE_ROWS } from './table';

const build = useTestBuild();
test.use({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });

test('AC-S14-11: one scale: the water along each picture’s bottom edge is as wide as the site is, and no two pictures match', async ({ page }) => {
  await boot(page, build.url());
  await list(page);
  await openChooser(page);
  const seen = [];
  for (const row of SITE_ROWS) {
    seen.push(await siteButton(page, row).locator('canvas').evaluate((c: HTMLCanvasElement) => {
      const { data } = c.getContext('2d')!.getImageData(0, c.height - 1, c.width, 1);
      const middle = Math.floor(c.width / 2);
      const water = (i: number) => [0, 1, 2, 3].every((k) => Math.abs(data[i * 4 + k] - data[middle * 4 + k]) <= 12);
      let left = middle, right = middle;
      while (left > 0 && water(left - 1)) left--;
      while (right < c.width - 1 && water(right + 1)) right++;
      return { gap: (right - left + 1) / c.width, edges: left > 0 && right < c.width - 1, image: c.toDataURL() };
    }));
  }
  const perMetre = seen.map((p, i) => p.gap / SITE_ROWS[i].width);
  for (const [i, p] of seen.entries()) {
    expect(p.edges, `${SITE_ROWS[i].name}: banks on both sides of the water`).toBe(true);
    expect(Math.abs(perMetre[i] / perMetre[0] - 1), `${SITE_ROWS[i].name}: the same scale`).toBeLessThan(0.05);
  }
  expect(new Set(seen.map((p) => p.image)).size).toBe(SITE_ROWS.length);
});
