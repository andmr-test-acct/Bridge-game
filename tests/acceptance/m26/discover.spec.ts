// M26 on screen (criteria in docs/acceptance/M26-discover-sydney.md): getting there, the bridge, and export.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, useTestBuild } from '../../support/game';
import { openApp, runTest, screen } from '../../support/loop';
import { SIX_SIZES } from '../../support/hook-m20';

const build = useTestBuild();
const SPLASH = 'Discover flips the script. Here are famous bridges, already built and simplified. See how each one works, then change it and find out if you can do better.';

async function toChooser(page: Page) {
  await openApp(page, build.url());
  await byTestId(page, 'menu-discover').click();
  await byTestId(page, 'discover-splash-close').click();
}
async function toBridge(page: Page) {
  await toChooser(page);
  await byTestId(page, 'discover-card').click();
  await expect.poll(() => screen(page)).toBe('build');
}
const members = async (page: Page) => (await design(page)).members.length;

test('AC-M26-01: Discover is on the opening screen for a new player, and the screen still fits', async ({ page }) => {
  for (const size of SIX_SIZES) {
    await page.setViewportSize(size);
    await openApp(page, build.url());
    const ids = await byTestId(page, 'main-menu').locator('button').filter({ visible: true }).evaluateAll((bs) => bs.map((b) => b.getAttribute('data-testid')));
    expect(ids).toEqual(['menu-play', 'menu-discover', 'menu-sandbox']);
    const box = (await byTestId(page, 'menu-sandbox').boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(size.height);
  }
});

test('AC-M26-02: the splash shows every time, over three cards; two are only "Coming soon" (with AC-M26-03, AC-M26-04, AC-M26-07)', async ({ page }) => {
  await openApp(page, build.url());
  for (const close of ['button', 'Escape']) {
    await byTestId(page, 'menu-discover').click();
    const splash = byTestId(page, 'discover-splash');
    await expect(splash).toContainText('Discover');
    await expect(splash).toContainText(SPLASH);
    await expect(byTestId(page, 'discover-splash-close')).toHaveText('Choose a bridge');
    await expect(byTestId(page, 'discover-card').click({ timeout: 1000 })).rejects.toThrow();
    if (close === 'button') await byTestId(page, 'discover-splash-close').click();
    else await page.keyboard.press('Escape');
    await expect(splash).toBeHidden();
    const soon = byTestId(page, 'discover-soon');
    await expect(byTestId(page, 'discover-card')).toContainText('Sydney Harbour Bridge');
    await expect(byTestId(page, 'discover-card')).toContainText('Sydney, Australia');
    await expect(soon).toHaveCount(2);
    await expect(soon.nth(0)).toContainText('Brooklyn Bridge');
    await expect(soon.nth(1)).toContainText('Leonel Viera Bridge');
    await expect(soon.nth(0)).toContainText('Coming soon');
    expect(await soon.evaluateAll((es) => es.every((e) => e.tagName !== 'BUTTON' && (e as HTMLElement).tabIndex < 0))).toBe(true);
    await byTestId(page, 'discover-back').click();
    await expect.poll(() => screen(page)).toBe('menu');
  }
});

test('AC-M26-05: Sydney opens built, with every material, no budget or help, and goes back without the splash (with AC-M26-06, AC-M26-07)', async ({ page }) => {
  await toBridge(page);
  expect(await members(page)).toBe(98);
  await expect(byTestId(page, 'level-title')).toContainText('Discover');
  await expect(byTestId(page, 'level-title')).toContainText('Sydney Harbour Bridge');
  await expect(page.locator('.hud')).toContainText('$29,942');
  await expect(page.locator('.hud')).not.toContainText('$200,000');
  await expect(byTestId(page, 'help-button')).toBeHidden();
  await expect(byTestId(page, 'hint-button')).toBeHidden();
  for (const m of ['road', 'wood', 'steel', 'cable']) await expect(byTestId(page, `material-${m}`)).toBeEnabled();
  await expect(byTestId(page, 'levels-button')).toContainText('Bridges');
  await byTestId(page, 'levels-button').click();
  await expect(byTestId(page, 'discover-card')).toBeVisible();
  await expect(byTestId(page, 'discover-splash')).toBeHidden();
});

test('AC-M26-08: the About panel opens with the bridge, closes, and comes back (with AC-M26-09, AC-M26-10)', async ({ page }) => {
  for (const size of [{ width: 1366, height: 768 }, { width: 1024, height: 768 }]) {
    await page.setViewportSize(size);
    await toBridge(page);
    const panel = byTestId(page, 'discover-about');
    for (const words of ['Sydney Harbour Bridge', 'Sydney, Australia', '1923 to 1932', 'steel through arch', 'it was cheaper than the cantilever and suspension designs', 'without its stone towers']) {
      await expect(panel).toContainText(words);
    }
    const box = (await panel.boundingBox())!;
    expect(box.width).toBeLessThanOrEqual(340);
    expect(box.x + box.width).toBeGreaterThan(size.width - 40);
    const testButton = (await byTestId(page, 'test-start').boundingBox())!;
    const toolbar = (await byTestId(page, 'material-road').boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(toolbar.y + toolbar.height);
    expect(box.y).toBeGreaterThanOrEqual(testButton.y + testButton.height);
    expect(box.y + box.height).toBeLessThanOrEqual(size.height);
    await expect(byTestId(page, 'discover-about-open')).toBeHidden();
    await byTestId(page, 'discover-about-close').click();
    await expect(panel).toBeHidden();
    await byTestId(page, 'discover-about-open').click();
    await expect(panel).toBeVisible();
    expect(await members(page)).toBe(98);
  }
});

test('AC-M26-11: the heavy truck crosses, and the result shows your cost and highest stress only (with AC-M26-12)', async ({ page }) => {
  await toBridge(page);
  await expect(byTestId(page, 'vehicle-picker')).toHaveValue('heavy-truck');
  expect(await byTestId(page, 'vehicle-picker').locator('option').evaluateAll((os) => os.filter((o) => !(o as HTMLOptionElement).hidden).map((o) => (o as HTMLOptionElement).value)))
    .toEqual(['car', 'truck', 'heavy-truck']);
  const result = await runTest(page);
  expect(result.outcome).toBe('win');
  await expect(byTestId(page, 'result-cost')).toContainText('$29,942');
  await expect(byTestId(page, 'result-best')).toHaveText('Highest stress 60%');
  for (const id of ['result-stars', 'result-next', 'result-thresholds']) await expect(byTestId(page, id)).toBeHidden();
  await expect(byTestId(page, 'result-levels')).toHaveText('Bridges');
  await byTestId(page, 'result-levels').click();
  await expect(byTestId(page, 'discover-card')).toBeVisible();
});

test('AC-M26-13: Restore original brings the bridge back, after a reload too', async ({ page }) => {
  await toBridge(page);
  await byTestId(page, 'clear-design').click();
  await byTestId(page, 'clear-confirm-everything').click();
  const left = await members(page);
  expect(left).toBeLessThan(98);
  await page.reload();
  await byTestId(page, 'menu-discover').click();
  await byTestId(page, 'discover-splash-close').click();
  await byTestId(page, 'discover-card').click();
  expect(await members(page)).toBe(left);
  await byTestId(page, 'discover-restore').click();
  expect(await members(page)).toBe(98);
});

test('AC-M26-18: Export to Sandbox asks for a name, then opens the copy; Cancel saves nothing (with AC-M26-19)', async ({ page }) => {
  await toBridge(page);
  await byTestId(page, 'discover-export').click();
  await expect(byTestId(page, 'destroy-copy-name')).toHaveValue('Sydney Harbour Bridge copy 1');
  await byTestId(page, 'destroy-copy-cancel').click();
  await expect(byTestId(page, 'discover-export')).toBeVisible();
  await byTestId(page, 'discover-export').click();
  await expect(byTestId(page, 'destroy-copy-name')).toHaveValue('Sydney Harbour Bridge copy 1');
  await byTestId(page, 'destroy-copy-save').click();
  await expect(byTestId(page, 'discover-export')).toBeHidden();
  await expect(byTestId(page, 'level-title')).toContainText('Sydney Harbour Bridge copy 1');
  expect(await members(page)).toBe(98);
});
