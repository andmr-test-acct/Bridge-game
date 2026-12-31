// M26 on screen (criteria in docs/acceptance/M26-discover-sydney.md): getting there, the bridge, and export.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, useTestBuild } from '../../support/game';
import { openApp, runTest, screen } from '../../support/loop';
import { SIX_SIZES } from '../../support/hook-m20';
import { expectWithinSizeLimit } from '../../support/size';
import { gap, partBoxes } from '../m20/support/opening';

const build = useTestBuild();
const SPLASH = 'Discover flips the script. Here are famous bridges, already built and simplified. See how each one works, then change it and find out if you can do better.';

// M28 revision: there are several cards, so Sydney's is found by its name.
const sydney = (page: Page) => byTestId(page, 'discover-card').filter({ hasText: 'Sydney Harbour Bridge' });
async function toChooser(page: Page) {
  await openApp(page, build.url());
  await byTestId(page, 'menu-discover').click();
  await byTestId(page, 'discover-splash-close').click();
}
async function toBridge(page: Page) {
  await toChooser(page);
  await sydney(page).click(); // M28 revision
  await expect.poll(() => screen(page)).toBe('build');
}
const members = async (page: Page) => (await design(page)).members.length;

test('AC-M26-01: Discover is on the opening screen for a new player, and the screen still fits', async ({ page }) => {
  for (const size of SIX_SIZES) {
    await page.setViewportSize(size);
    await openApp(page, build.url());
    const ids = await byTestId(page, 'main-menu').locator('button').filter({ visible: true }).evaluateAll((bs) => bs.map((b) => b.getAttribute('data-testid')));
    expect(ids).toEqual(['menu-play', 'menu-discover', 'menu-sandbox', 'menu-survive']); // Revised 2026-12-29 (M27 slice B)
    // As the other buttons: on screen, big enough to tap, and 8 px clear of the drawing behind.
    for (const id of ['menu-discover', 'menu-sandbox', 'menu-survive']) { // Revised 2026-12-29 (M27 slice B)
      const b = (await byTestId(page, id).boundingBox())!;
      expect(b.height).toBeGreaterThanOrEqual(44);
      expect(b.y + b.height).toBeLessThanOrEqual(size.height);
      const box = { left: b.x, top: b.y, right: b.x + b.width, bottom: b.y + b.height, name: id };
      for (const part of ['cliff', 'deck', 'viaduct', 'near-tree', 'truss'])
        for (const other of await partBoxes(page, part)) expect(gap(box, other), `${size.width}: ${id} to ${part}`).toBeGreaterThanOrEqual(8);
    }
  }
});

test('AC-M26-02: the splash shows every time, over the four bridges (with AC-M26-03, AC-M26-04, AC-M26-07)', async ({ page }) => {
  await openApp(page, build.url());
  for (const close of ['button', 'Escape']) {
    await byTestId(page, 'menu-discover').click();
    const splash = byTestId(page, 'discover-splash');
    await expect(splash).toContainText('Discover');
    await expect(splash).toContainText(SPLASH);
    await expect(byTestId(page, 'discover-splash-close')).toHaveText('Choose a bridge');
    await expect(sydney(page).click({ timeout: 1000 })).rejects.toThrow(); // M28 revision
    if (close === 'button') await byTestId(page, 'discover-splash-close').click();
    else await page.keyboard.press('Escape');
    await expect(splash).toBeHidden();
    // M29 revision (AC-M26-03 and 04): Sydney, Brooklyn, the Sea Link and the Golden Gate; nothing is "Coming soon".
    const cards = byTestId(page, 'discover-card');
    await expect(cards).toHaveCount(4); // M29 revision
    await expect(cards.nth(0)).toContainText('Sydney Harbour Bridge');
    await expect(cards.nth(0)).toContainText('Sydney, Australia');
    await expect(cards.nth(1)).toContainText('Brooklyn Bridge');
    await expect(cards.nth(2)).toContainText('Bandra-Worli Sea Link');
    await expect(cards.nth(3)).toContainText('Golden Gate Bridge'); // M29 revision
    await expect(byTestId(page, 'discover-soon')).toHaveCount(0);
    await expect(byTestId(page, 'discover-screen')).not.toContainText('Coming soon');
    await byTestId(page, 'discover-back').click();
    await expect.poll(() => screen(page)).toBe('menu');
  }
});

test('AC-M26-05: Sydney opens built, with every material, no budget or hints, and goes back without the splash (with AC-M26-06, AC-M26-07)', async ({ page }) => {
  await toBridge(page);
  expect(await members(page)).toBe(98);
  await expect(byTestId(page, 'level-title')).toContainText('Discover');
  await expect(byTestId(page, 'level-title')).toContainText('Sydney Harbour Bridge');
  await expect(page.locator('.hud')).toContainText('$29,942');
  await expect(page.locator('.hud')).not.toContainText('$200,000');
  // Revised 2026-12-30 (S20: a famous bridge has Help; the user agreed)
  await expect(byTestId(page, 'help-button')).toBeVisible();
  await expect(byTestId(page, 'hint-button')).toBeHidden();
  for (const m of ['road', 'wood', 'steel', 'cable']) await expect(byTestId(page, `material-${m}`)).toBeEnabled();
  await expect(byTestId(page, 'levels-button')).toContainText('Bridges');
  await byTestId(page, 'levels-button').click();
  await expect(sydney(page)).toBeVisible(); // M28 revision
  await expect(byTestId(page, 'discover-splash')).toBeHidden();
});

test('AC-M26-08: the About panel opens with the bridge, closes, and comes back (with AC-M26-09, AC-M26-10)', async ({ page }) => {
  for (const size of [{ width: 1366, height: 768 }, { width: 1024, height: 768 }]) {
    await page.setViewportSize(size);
    await toBridge(page);
    const panel = byTestId(page, 'discover-about');
    for (const words of ['Sydney Harbour Bridge', 'Sydney, Australia', '1923 to 1932', 'steel through arch', 'it was cheaper than the cantilever and suspension designs', 'so nothing has to hold up the middle from below', 'Take out the slanting braces inside the arch. It folds and falls.', 'Take out the cables the road hangs from. The road falls.', // Revised 2026-12-30 (B-096)
       'Its stone towers are scenery here and carry nothing']) {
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
    .toEqual(['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy']); // M28 revision: every choice but the train
  const result = await runTest(page);
  expect(result.outcome).toBe('win');
  await expect(byTestId(page, 'result-cost')).toContainText('$29,942');
  await expect(byTestId(page, 'result-best')).toHaveText('Highest stress 60%');
  for (const id of ['result-stars', 'result-next', 'result-thresholds']) await expect(byTestId(page, id)).toBeHidden();
  await expect(byTestId(page, 'result-levels')).toHaveText('Bridges');
  await byTestId(page, 'result-levels').click();
  await expect(sydney(page)).toBeVisible(); // M28 revision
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
  await sydney(page).click(); // M28 revision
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

/** The canvas colour at a world point. */
const colourAt = (page: Page, x: number, y: number) =>
  page.evaluate(([x, y]) => {
    const at = window.__bridgeTest!.worldToScreen({ x, y });
    const canvas = document.querySelector('canvas#game, canvas') as HTMLCanvasElement;
    const box = canvas.getBoundingClientRect();
    const k = canvas.width / box.width;
    return [...canvas.getContext('2d')!.getImageData(Math.round((at.x - box.left) * k), Math.round((at.y - box.top) * k), 1, 1).data.slice(0, 3)];
  }, [x, y] as const);

test('AC-M26-15: Sydney has open harbour between the banks, its stone towers and the Opera House (with AC-M26-16)', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await toBridge(page);
  await byTestId(page, 'discover-about-close').click();
  // Water under the bridge, where rock would be: more blue than green.
  await expect.poll(async () => { const [, g, b] = await colourAt(page, 9, -5.2); return b - g; }).toBeGreaterThan(20);
  // A shell of the Opera House is pale; a tower is sandstone, on the bank beyond each end.
  const [r, g] = await colourAt(page, 18.9, -2.4);
  expect(r).toBeGreaterThan(220);
  expect(g).toBeGreaterThan(195);
  for (const x of [-1.2, 32.6]) {
    const [tr, tg, tb] = await colourAt(page, x, 1.3);
    expect(tr, `tower at ${x}`).toBeGreaterThan(150);
    expect(tr - tb, `tower at ${x}`).toBeGreaterThan(30);
    expect(tg - tb, `tower at ${x}`).toBeGreaterThan(8);
  }
  // Nothing is drawn over the bridge: a joint in front of the harbour is still white.
  expect(Math.min(...(await colourAt(page, 2, -2)))).toBeGreaterThan(240);
});

test('AC-M26-17: the single file stays within the overall limit', () => {
  expectWithinSizeLimit(['Sydney Harbour Bridge', 'Choose a bridge', 'Save a copy to Create']); // M34 revision
});
