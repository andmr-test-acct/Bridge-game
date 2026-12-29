// S14: choosing a site (AC-S14-01) and that it all fits (AC-S14-02). Contract: ./pages.ts and ./table.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { screen } from '../../support/loop';
import { expectTouchable, IPAD_LANDSCAPE, IPAD_PORTRAIT } from '../../support/touch';
import { barBox, controlBoxes, cutOff, expectSame, meet, type Boxes } from '../m20/support/toolbar';
import { boot, cleared, list, seed } from '../s01/ui';
import { buildOn, chooseSite, door, openChooser, panel, siteButton, toSandbox } from './pages';
import { ALL_MATERIALS, SITE_ROWS, type SiteRow } from './table';

const build = useTestBuild();
test.use({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
const [sandbox, river, , gorge] = SITE_ROWS;

async function start(page: Page, progress = cleared) {
  await boot(page, build.url(), seed(), progress);
  await list(page);
}
const everything = (page: Page) => page.evaluate(() => JSON.stringify(Object.entries({ ...localStorage }).sort()));
const focused = (page: Page) => page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? '');
async function picture(page: Page, row: SiteRow) {
  await page.clock.runFor(500);
  const drawn = siteButton(page, row).locator('canvas, svg, img').first();
  await expect(drawn, `${row.name}: its picture`).toBeVisible();
  await page.mouse.move(1, 1);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  return drawn.screenshot();
}

test('AC-S14-01: a first visit with no stars: the heading, five open sites with picture, name, line and "Empty"; nothing written; Build it’s line', async ({ page }) => {
  await boot(page, build.url());
  await list(page);
  await expect(door(page)).toContainText('Your free build, Unlimited spending, Experiment!');
  const before = await everything(page);
  await openChooser(page);
  await expect(page.getByRole('heading', { name: 'Where do you want to build?', exact: true })).toBeVisible();
  expect(await screen(page), 'not in Build yet').not.toBe('build');
  expect(await panel(page).locator('button[data-testid^="sandbox-site-"]').evaluateAll((all) => all.map((e) => e.getAttribute('data-testid'))))
    .toEqual(SITE_ROWS.map((r) => r.testId));
  for (const row of SITE_ROWS) {
    const button = siteButton(page, row);
    await expect(button).toBeEnabled();
    await expect(button).toContainText(row.name);
    await expect(button).toContainText(row.line);
    await expect(button).toContainText('Empty');
    await expect(button).not.toContainText('Your bridge is here');
    await expect(button.locator('canvas, svg, img').first()).toBeVisible();
  }
  expect(await everything(page)).toBe(before);
});

test('AC-S14-01: each button opens Build on its site, titled with its name, and Menu goes to the opening', async ({ page }) => {
  await start(page);
  for (const row of SITE_ROWS) {
    await buildOn(page, row);
    await expect(byTestId(page, 'level-title')).toHaveText(row.name);
    await toSandbox(page);
    await expect(panel(page), 'the panel is closed when you come back').toBeHidden();
  }
});

test('AC-S14-01: a site you built on says "Your bridge is here" and shows it; focus starts there until the page is reloaded', async ({ page }) => {
  await start(page);
  await openChooser(page);
  await expect(siteButton(page, sandbox), 'first visit').toBeFocused();
  const empty = await picture(page, river);
  await chooseSite(page, river);
  await byTestId(page, 'lay-road').click();
  await toSandbox(page);
  await openChooser(page);
  await expect(siteButton(page, river)).toBeFocused();
  for (const row of SITE_ROWS) await expect(siteButton(page, row)).toContainText(row === river ? 'Your bridge is here' : 'Empty');
  expect((await picture(page, river)).equals(empty), 'the picture shows your free build').toBe(false);
  await chooseSite(page, gorge);
  await byTestId(page, 'lay-road').click();
  await toSandbox(page);
  await openChooser(page);
  await expect(siteButton(page, gorge)).toBeFocused();
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await list(page);
  await openChooser(page);
  await expect(siteButton(page, sandbox)).toBeFocused();
});

test('AC-S14-01: Tab follows the order you see', async ({ page }) => {
  await start(page);
  await openChooser(page);
  const boxes = await Promise.all(SITE_ROWS.map(async (row) => ({ id: row.testId, ...(await siteButton(page, row).boundingBox())! })));
  const seen = [...boxes].sort((a, b) => (Math.abs(a.y - b.y) > 20 ? a.y - b.y : a.x - b.x)).map((b) => b.id);
  const tabbed = [await focused(page)];
  for (let i = 1; i < SITE_ROWS.length; i++) {
    await page.keyboard.press('Tab');
    tabbed.push(await focused(page));
  }
  expect(tabbed).toEqual(seen);
});

for (const route of ['the Back button', 'Escape', 'browser Back', 'the Back button without history', 'Escape without history']) {
  test(`AC-S14-01: ${route} closes the panel and returns focus to Build it; a second goes on to the opening`, async ({ page }) => {
    if (route.endsWith('without history'))
      await page.addInitScript(() => {
        history.back = () => {};
        history.pushState = () => {};
      });
    await start(page);
    const leave = async () => {
      if (route.startsWith('Escape')) await page.keyboard.press('Escape');
      else if (route === 'browser Back') await page.goBack();
      else await page.getByRole('button', { name: /^(back|cancel)\b/i }).filter({ visible: true }).last().click();
    };
    await openChooser(page);
    await leave();
    await expect(panel(page)).toBeHidden();
    await expect(door(page)).toBeFocused();
    expect(await screen(page)).toBe('sandbox');
    await leave();
    await expect(byTestId(page, 'main-menu')).toBeVisible();
    await expect(byTestId(page, 'menu-sandbox')).toBeFocused();
  });
}

/** The panel shows whole, without scrolling, with nothing cut off, and each button is big enough. */
async function panelFits(page: Page, where: string) {
  await openChooser(page);
  await expect(page.getByRole('heading', { name: 'Where do you want to build?' })).toBeInViewport({ ratio: 0.99 });
  await expect(panel(page)).toBeInViewport({ ratio: 0.99 });
  const scrolls = await panel(page).evaluate((list) => {
    const out: string[] = [];
    for (let e: Element | null = list; e; e = e.parentElement)
      if (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) out.push(e.tagName + '.' + e.className);
    return out;
  });
  expect(scrolls, `${where}: nothing scrolls`).toEqual([]);
  for (const row of SITE_ROWS) {
    const button = siteButton(page, row);
    await expect(button).toBeInViewport({ ratio: 0.99 });
    const box = (await button.boundingBox())!;
    expect(Math.min(box.width, box.height), `${where}: ${row.name}`).toBeGreaterThanOrEqual(44);
    const cut = await button.evaluate((b) => {
      const edge = b.getBoundingClientRect();
      return [b, ...b.querySelectorAll('*')].filter((e) => {
        if (!(e instanceof HTMLElement) || !e.textContent?.trim()) return false;
        const r = e.getBoundingClientRect();
        const clipped = e.clientWidth > 0 && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1);
        return clipped || r.right > edge.right + 0.5 || r.bottom > edge.bottom + 0.5 || r.left < edge.left - 0.5;
      }).map((e) => e.textContent!.trim());
    });
    expect(cut, `${where}: ${row.name} has no text cut off`).toEqual([]);
  }
}

/** On every site: five materials, two rows at AC-S12-07's height, nothing overlapping or cut off, and no button moves. */
async function toolbarsFit(page: Page, size: { width: number; height: number }, touch: boolean) {
  const where = `${size.width} x ${size.height}`;
  let base: Boxes | null = null;
  for (const row of SITE_ROWS) {
    await test.step(`${where}: ${row.name}`, async () => {
      if (!(await panel(page).isVisible())) await openChooser(page);
      await chooseSite(page, row);
      await page.evaluate(() => document.fonts.ready.then(() => true));
      for (const m of ALL_MATERIALS) await expect(byTestId(page, `material-${m}`)).toBeInViewport({ ratio: 0.99 });
      const boxes = await controlBoxes(page);
      expect((await barBox(page)).height, `${where}: ${row.name}: two rows`).toBeCloseTo(touch ? 104 : 84, 0);
      expect(await cutOff(page), `${where}: ${row.name}`).toEqual([]);
      const all = Object.entries(boxes);
      for (const [i, [a, box]] of all.entries()) {
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(size.width + 0.5);
        for (const [b, other] of all.slice(i + 1)) expect(meet(box, other), `${where}: ${row.name}: ${a} / ${b}`).toBe(false);
      }
      if (base) expectSame(boxes, base, `${where}: ${row.name}`);
      base = boxes;
      if (touch) await expectTouchable(page, page.locator('.toolbar button:visible, .toolbar select:visible'));
      await toSandbox(page);
    });
  }
}

for (const { touch, sizes } of [
  { touch: true, sizes: [IPAD_LANDSCAPE, { width: 1180, height: 820 }] },
  { touch: false, sizes: [{ width: 1280, height: 720 }, { width: 1280, height: 800 }, { width: 1366, height: 768 }] },
]) {
  test.describe(touch ? 'touch' : 'laptop', () => {
    test.use({ viewport: sizes[0], hasTouch: touch, deviceScaleFactor: touch ? 2 : 1 });
    test(`AC-S14-02: ${touch ? 'iPad sizes' : 'laptop sizes'}: the panel fits without scrolling, and all five materials fit on every site`, async ({ page }) => {
      test.setTimeout(60_000);
      await start(page);
      for (const size of sizes) {
        await page.setViewportSize(size);
        await panelFits(page, `${size.width} x ${size.height}`);
        await toolbarsFit(page, size, touch);
      }
    });
  });
}

test.describe('portrait', () => {
  test.use({ viewport: IPAD_PORTRAIT, hasTouch: true, deviceScaleFactor: 2 });
  test('AC-S14-02: in portrait every site can still be reached and pressed, with nothing off the sides', async ({ page }) => {
    await start(page);
    await openChooser(page);
    for (const row of SITE_ROWS) {
      const button = siteButton(page, row);
      await button.scrollIntoViewIfNeeded();
      await expect(button).toBeInViewport({ ratio: 0.99 });
      const box = (await button.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(IPAD_PORTRAIT.width + 0.5);
    }
    await chooseSite(page, SITE_ROWS[4]);
  });
});
