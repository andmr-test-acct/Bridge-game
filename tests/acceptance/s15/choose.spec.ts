// New row IDs and bridge.ready are listed in pages.ts. No new hooks.
import { expect, test } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { openMyBridges, openReadyMade } from '../../support/my-bridges';
import { INDEX } from '../s01/ui';
import { enter, press, state } from '../s04/room';
import { bridges as list, KEY, picture, seedSaves } from '../s06/support';
import { click } from '../s07/support';
import { button, label, offer, pick, shelf, start, whole } from './pages';
import { bridges } from './table';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
const saves = () => seedSaves([{ name: 'Older' }, { name: 'Recent' }]);

test('AC-S15-04: door, shelf order, settings and fresh bridges', async ({ page }) => {
  await start(page, build.url(), saves());
  await enter(page).click();
  expect(await state(page)).toMatchObject({ phase: 'ready', strength: 'severe', traffic: true, bridge: { name: 'Starter bridge' } });
  await press(page, 'bridge');
  // Revised 2027-01-01 (the user agreed)
  await openReadyMade(page);
  await expect(shelf(page)).toHaveText(bridges.map(label));
  await openMyBridges(page); // Revised 2027-01-01 (M37; the user agreed)
  await expect(shelf(page)).toHaveText([/^Recent ·/, /^Older ·/]);
  await page.keyboard.press('Escape');
  await whole(page, bridges[0]);
  await pick(page, 'rock');
  await press(page, 'extreme');
  for (const b of [...bridges.slice(1), bridges[0]]) {
    await offer(page, b.name);
    await whole(page, b);
    expect(await state(page)).toMatchObject({ disaster: 'rock', strength: 'extreme' });
  }
  await press(page, 'back');
  await expect(enter(page)).toBeFocused();
});

for (const mode of ['normal', 'read-only', 'read', 'unavailable'] as const) {
  test(`AC-S15-04: five pictured rows open and restore focus with ${mode} storage`, async ({ page }) => {
    test.setTimeout(35000);
    await start(page, build.url(), mode === 'read-only' ? { ...saves(), [INDEX]: '{"version":2}' } : saves(),
      mode === 'read' || mode === 'unavailable' ? mode : '');
    const rows = list(page).getByRole('group');
    await expect(button(page, bridges[4])).toBeVisible();
    if (mode === 'normal') {
      await expect(rows).toHaveCount(7);
      await expect(rows.nth(0)).toContainText('Recent');
      await expect(rows.nth(1)).toContainText('Older');
    }
    await page.clock.runFor(1000);
    const pictures = new Set<string>();
    for (const [i, b] of bridges.entries()) {
      const row = rows.nth((await rows.count()) - 5 + i);
      for (const text of [b.name, b.site.name, 'Ready-made', /save a copy/i]) await expect(row).toContainText(text);
      await expect(row.getByRole('button')).toHaveText(['Try in Survive']); // M34 revision
      const canvas = picture(row);
      await expect(canvas).toBeVisible();
      pictures.add(await canvas.evaluate(c => (c as HTMLCanvasElement).toDataURL()));
      await click(button(page, b));
      await whole(page, b);
      if (mode === 'normal') expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)!), KEY))
        .toEqual({ version: 1, kind: 'starter', mode: 'destroy' });
      await press(page, 'bridge');
      await openReadyMade(page); // Revised 2027-01-01 (the user agreed)
      expect(await shelf(page).evaluateAll(all => all.slice(0, 5).map(e => e.textContent))).toEqual(bridges.map(label));
      await page.keyboard.press('Escape');
      await press(page, 'back');
      await expect(button(page, b)).toBeFocused();
    }
    expect(pictures.size).toBe(5);
  });
}
