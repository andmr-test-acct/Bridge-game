// AC-S6-02: rows with pictures, and five ready-made bridges last. Contract: see ./support.ts.
import { expect, test } from '@playwright/test';
import { screen } from '../../support/loop';
import { boot, cleared, INDEX, list, row, rows } from '../s01/ui';
import {
  bridges, click, destroyBack, destroyDoor, destroyState, FIRST, openACopy, openOf, picture, reference, saveKey, seedSaves,
  starterRow, STONE, type SaveSeed, useTestBuild,
} from './support';

const build = useTestBuild();
test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true, deviceScaleFactor: 1 });

const two: SaveSeed[] = [{ name: 'Arch', levelId: STONE, design: reference(STONE) }, { name: 'Plank', design: reference(FIRST) }];
const damaged = () => ({ ...seedSaves(two), [saveKey('s3')]: '{', [saveKey('s4')]: '{"version":2}' });
const emptyLine = /saved bridges will appear/i;

/** The colours in a canvas, and whether anything was painted on it. */
const colours = (el: Element) => {
  const c = el as HTMLCanvasElement;
  if (!c.width || !c.height) return 0;
  const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
  const seen = new Set<string>();
  for (let i = 0; i < d.length; i += 4) seen.add(`${d[i]},${d[i + 1]},${d[i + 2]},${d[i + 3]}`);
  return seen.size;
};

test('AC-S6-02: each readable row has a drawn picture of about 80 by 45', async ({ page }) => {
  await boot(page, build.url(), seedSaves(two));
  await list(page);
  await page.clock.runFor(2000);
  for (const item of [row(page, 's1'), row(page, 's2')]) {
    const canvas = picture(item);
    await expect(canvas).toHaveCount(1);
    const size = (await canvas.boundingBox())!;
    expect(size.width).toBeGreaterThanOrEqual(60);
    expect(size.width).toBeLessThanOrEqual(100);
    expect(size.height).toBeGreaterThanOrEqual(34);
    expect(size.height).toBeLessThanOrEqual(60);
    await expect.poll(() => canvas.evaluate(colours)).toBeGreaterThanOrEqual(3);
  }
});

test('AC-S6-02: damaged and newer rows keep their reasons and show no bridge picture', async ({ page }) => {
  await boot(page, build.url(), damaged());
  await list(page);
  await page.clock.runFor(2000);
  await expect.poll(() => picture(row(page, 's1')).evaluate(colours)).toBeGreaterThanOrEqual(3);
  await expect(row(page, 's3')).toContainText(/can.t be read/i);
  await expect(row(page, 's4')).toContainText(/newer version/i);
  for (const id of ['s3', 's4']) {
    for (const canvas of await picture(row(page, id)).all()) expect(await canvas.evaluate(colours), id).toBeLessThanOrEqual(1);
  }
});

// Revised 2026-12-29 (S15: five ready-made rows and updated wording; the user agreed)
test('AC-S6-02: saves newest first, then damaged and newer rows, then five ready-made bridges', async ({ page }) => {
  await boot(page, build.url(), damaged());
  await list(page);
  await expect(starterRow(page)).toBeVisible();
  const order = await bridges(page).getByRole('group').evaluateAll(all => all.map(e => e.getAttribute('data-save-id') ?? e.querySelector('button')?.dataset.testid));
  expect(order).toEqual(['s2', 's1', 's3', 's4', 'sandbox-starter', 'sandbox-ready-humps', 'sandbox-ready-low', 'sandbox-ready-legs', 'sandbox-ready-towers']);
});

// Revised 2026-12-29 (S15: five ready-made rows and updated wording; the user agreed)
test('AC-S6-02: the starter row has its picture, name, tag and line, and only Open a copy', async ({ page }) => {
  await boot(page, build.url(), seedSaves(two));
  await list(page);
  const item = starterRow(page);
  await expect(item).toContainText('Starter bridge');
  await expect(item).toContainText('Ready-made');
  // Revised 2026-12-26 (S7a: the starter row's line says you can save a copy; the user agreed)
  await expect(item).toContainText(/save a copy/i);
  await expect(item).not.toHaveAttribute('data-save-id', /.*/);
  await expect(item).not.toHaveAccessibleName(/\bs\d+\b/);
  await expect(item.getByRole('button')).toHaveCount(1);
  await expect(item.getByRole('button')).toHaveText('Try in Survive'); // M34 revision
  await expect(openACopy(page)).toHaveText('Try in Survive'); // M34 revision
  await expect(picture(item)).toHaveCount(1);
  await page.clock.runFor(2000);
  await expect.poll(() => picture(item).evaluate(colours)).toBeGreaterThanOrEqual(3);
  await expect(rows(page), 'it is not counted as a save').toHaveCount(2);
});

// Revised 2026-12-29 (S15: five ready-made rows and updated wording; the user agreed)
test('AC-S6-02: with no saves the list shows the starter and a line, and no "No remixes yet"', async ({ page }) => {
  await boot(page, build.url(), seedSaves());
  await list(page);
  await expect(starterRow(page)).toBeVisible();
  await expect(bridges(page)).toContainText('Your own saved bridges will appear above these.');
  await expect(page.getByText(/No remixes yet/)).toHaveCount(0);
});

test('AC-S6-02: with saves there is no empty line', async ({ page }) => {
  await boot(page, build.url(), seedSaves(two));
  await list(page);
  await expect(starterRow(page)).toBeVisible();
  await expect(bridges(page)).not.toContainText(emptyLine);
});

test('AC-S6-02: Open a copy opens the starter in Destroy it just as the door does', async ({ page }) => {
  await boot(page, build.url(), seedSaves(two));
  await list(page);
  await click(destroyDoor(page));
  const fromDoor = await destroyState(page);
  await destroyBack(page);
  await click(openACopy(page));
  await expect.poll(() => screen(page)).toBe('destroy');
  const fromRow = await destroyState(page);
  expect(fromRow).toMatchObject({ bridge: { kind: 'starter' }, phase: 'ready', strength: 'severe', traffic: true, frame: 0 });
  expect(fromRow).toEqual(fromDoor);
});

for (const [what, data, fault] of [
  ['a read-only list', () => ({ ...seedSaves(two), [INDEX]: '{"version":2}' }), ''],
  ['a failed read', () => seedSaves(two), 'read'],
  ['blocked storage', () => seedSaves(two), 'unavailable'],
] as const) {
  test(`AC-S6-02: the starter row is still there and opens with ${what}`, async ({ page }) => {
    await boot(page, build.url(), data(), cleared, fault);
    await list(page);
    const warning = page.getByRole('alert').filter({ hasText: /read.only|blocked|full|can.t be used/i }).first();
    await expect(warning).toBeVisible();
    const item = starterRow(page);
    await expect(item).toBeVisible();
    expect((await warning.boundingBox())!.y).toBeLessThan((await item.boundingBox())!.y);
    if (fault) await expect(page.getByText(emptyLine), 'a failed read is not an empty list').toHaveCount(0);
    await click(openACopy(page));
    await expect.poll(() => screen(page)).toBe('destroy');
    expect(await destroyState(page)).toMatchObject({ bridge: { kind: 'starter' } });
  });
}

test('AC-S6-02: a saved row still opens in two taps beside its picture', async ({ page }) => {
  await boot(page, build.url(), seedSaves(two));
  await list(page);
  await expect(picture(row(page, 's1'))).toHaveCount(1);
  await openOf(page, 's1').click();
  await expect.poll(() => screen(page)).toBe('build');
});
