// AC-S6-02's time limits. The real clock: they're real time. Targets loose for CI, copied from AC-M20-04 and 13.
import { expect, test, type Page } from '@playwright/test';
import { back, boot, list, rows } from '../s01/ui';
import { atSandbox, FIRST, pictures, reference, seedSaves, useTestBuild } from './support';

const build = useTestBuild({ realClock: true });
test.use({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 1 });

const many = () => seedSaves(Array.from({ length: 100 }, (_, i) => ({ name: 'Bridge ' + (i + 1), design: reference(FIRST) })));
const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

/** The IDs of the rows wholly in view. */
// Revised 2026-12-29 (M27 slice B): the whole screen scrolls, so "in view" is the window, with the first row at its top.
const inView = (page: Page) => page.getByTestId('sandbox-bridges').evaluate(el => {
  el.querySelector('[data-save-id]')!.scrollIntoView();
  return [...el.querySelectorAll('[data-save-id]')].filter(r => {
    const b = r.getBoundingClientRect();
    return b.top >= -1 && b.bottom <= window.innerHeight + 1;
  }).map(r => r.getAttribute('data-save-id')!);
});

test('AC-S6-02: with 100 saves the rows in view are drawn within 1.5 s, each picture in at most 60 ms (median)', async ({ page }) => {
  await boot(page, build.url(), many());
  const start = Date.now();
  await list(page);
  await expect(page.getByTestId('sandbox-bridges')).toBeVisible();
  const visible = await inView(page);
  expect(visible.length, 'fixture check').toBeGreaterThanOrEqual(3);
  await expect.poll(async () => {
    const done = (await pictures(page)).drawn;
    return visible.every(id => done.includes(id));
  }, { timeout: 1500, intervals: [20] }).toBe(true);
  expect(Date.now() - start, 'ms until the rows in view were drawn').toBeLessThanOrEqual(1500);
  await expect.poll(async () => (await pictures(page)).ms.length, { timeout: 5000 }).toBeGreaterThanOrEqual(10);
  const { ms } = await pictures(page);
  expect(median(ms), `drawing times ${ms.join(', ')}`).toBeLessThanOrEqual(60);
});

test('AC-S6-02: with 100 saves the screen is laid out within 150 ms (median of 5)', async ({ page }) => {
  await boot(page, build.url(), many());
  const times: number[] = [];
  for (let i = 0; i < 5; i++) {
    times.push(await page.evaluate(() => {
      const button = document.querySelector<HTMLElement>('[data-testid=menu-sandbox]')!;
      const start = performance.now();
      button.click();
      const list = document.querySelector<HTMLElement>('[data-testid=sandbox-bridges]');
      void list?.offsetHeight;
      return list && list.querySelectorAll('[data-save-id]').length === 100 ? performance.now() - start : Infinity;
    }));
    await atSandbox(page);
    await expect(rows(page)).toHaveCount(100);
    await back(page).click();
    await expect(page.getByTestId('main-menu')).toBeVisible();
  }
  expect(median(times), `layout times ${times.join(', ')}`).toBeLessThanOrEqual(150);
});
