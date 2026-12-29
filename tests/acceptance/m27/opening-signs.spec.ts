// M27 slice B on screen: the four signs (AC-M27-07), the locks (AC-M27-08) and Continue's words (AC-M27-09).
// Contract: ./support.ts.
import { expect, test, type Page } from '@playwright/test';
import { waitForHook } from '../../support/browser';
import { requireBuild } from '../../support/builds';
import { byTestId, useTestBuild } from '../../support/game';
import { keepLocks, OPEN_KEY } from '../../support/guide-flag';
import { MAIN_IDS, PROFILES, profile, starsFor, type SavedProfile } from '../../support/hook-m20';
import { levelJsonById, PROGRESS_KEY } from '../../support/m18-packs';
import { openApp, runTest, screen, useDesign } from '../../support/loop';
import { startStaticServer } from '../../support/static-server';
import { IPAD_LANDSCAPE } from '../../support/touch';
import { swapProfile } from '../m20/support/opening';
import { memory, ONE_ROAD, saveOf } from '../m24/support/continue';
import { LOCKABLE, LOCKED_LINE, onScreen, SIGNS, visibleButtons } from './support';

const build = useTestBuild();
test.use({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
const CONTINUE = 'bridge-game.continue';
const [first, second] = MAIN_IDS;

async function lockedStart(page: Page, saved: SavedProfile = PROFILES.fresh) {
  keepLocks(page);
  await openApp(page, build.url());
  await swapProfile(page, saved);
  expect(await page.evaluate((k) => localStorage.getItem(k), OPEN_KEY), 'fixture check: the signs are not forced open').toBeNull();
}
async function expectLocked(page: Page) {
  for (const s of LOCKABLE) {
    const sign = byTestId(page, s.id);
    await expect(sign, s.name).toBeVisible();
    await expect(sign, s.name).toHaveAttribute('aria-disabled', 'true');
    await expect(sign, s.name).toContainText(s.name);
    await expect(sign, s.name).toContainText(LOCKED_LINE);
    await expect(sign, s.name).not.toContainText(s.line);
    await expect(sign, `${s.name}: a screen reader hears why`).toHaveAccessibleName(new RegExp(`${s.name}.*${LOCKED_LINE}`, 's'));
    await expect(sign.getByTestId('menu-lock'), s.name).toBeVisible();
    await expect(sign.getByTestId('menu-lock'), s.name).toHaveAttribute('aria-hidden', 'true');
  }
  await expect(byTestId(page, 'menu-play')).not.toHaveAttribute('aria-disabled', 'true');
  await expect(byTestId(page, 'menu-play').getByTestId('menu-lock')).toHaveCount(0);
}
async function expectOpen(page: Page) {
  for (const s of SIGNS) {
    const sign = byTestId(page, s.id);
    await expect(sign, s.name).toBeVisible();
    await expect(sign, s.name).not.toHaveAttribute('aria-disabled', 'true');
    await expect(sign, s.name).toContainText(s.name);
    await expect(sign, s.name).toContainText(s.line);
    await expect(sign.getByTestId('menu-lock'), s.name).toHaveCount(0);
  }
}

test('AC-M27-07: title, then the four signs in order, each with its name and line; Build is the main button for a new player', async ({ page }) => {
  await openApp(page, build.url());
  await expect(page.locator('[data-testid="main-menu"] h1')).toHaveAccessibleName('Bridge Builder');
  expect(await visibleButtons(page)).toEqual(SIGNS.map((s) => s.id));
  await expectOpen(page);
  await expect(byTestId(page, 'menu-continue')).toBeHidden();
  await expect(byTestId(page, 'menu-message')).toBeHidden();
  await expect(byTestId(page, 'main-menu')).not.toContainText(/Choose a level|Sandbox/);
  await expect(byTestId(page, 'menu-play')).toHaveClass(/(^|\s)primary(\s|$)/);
  await expect(byTestId(page, 'main-menu').locator('button.primary:visible')).toHaveCount(1);
});

test('AC-M27-07: Continue shows when there is something to continue, and leads; the message shows once every level is passed', async ({ page }) => {
  await openApp(page, build.url());
  for (const [what, saved, resume, message] of [
    ['returning', PROFILES.main4, true, false],
    ['every level passed', PROFILES.all39, false, true],
  ] as const) {
    await swapProfile(page, saved);
    expect(await visibleButtons(page), what).toEqual([...(resume ? ['menu-continue'] : []), ...SIGNS.map((s) => s.id)]);
    await expect(byTestId(page, 'menu-message'), what).toBeVisible({ visible: message });
    await expect(byTestId(page, resume ? 'menu-continue' : 'menu-play'), what).toHaveClass(/(^|\s)primary(\s|$)/);
    await expect(byTestId(page, 'main-menu').locator('button.primary:visible'), what).toHaveCount(1);
  }
});

test('AC-M27-07: the four signs hang in one row, left to right, under the front bridge', async ({ page }) => {
  await openApp(page, build.url());
  const boxes = await Promise.all(SIGNS.map(async (s) => (await byTestId(page, s.id).boundingBox())!));
  const bridge = await page.evaluate(() => {
    const e = document.querySelector('[data-testid="screen-scenery"] [data-part="truss"]');
    const r = e?.getBoundingClientRect();
    return r ? { bottom: r.bottom } : null;
  });
  expect(bridge, 'fixture check: the front bridge is drawn').not.toBeNull();
  for (const [i, b] of boxes.entries()) {
    expect(Math.abs(b.y - boxes[0].y), SIGNS[i].name).toBeLessThanOrEqual(2);
    if (i) expect(b.x, SIGNS[i].name).toBeGreaterThan(boxes[i - 1].x + boxes[i - 1].width);
    expect(b.y, `${SIGNS[i].name} is below the bridge`).toBeGreaterThanOrEqual(bridge!.bottom - 1);
  }
});

test('AC-M27-07: each open sign goes where its name says', async ({ page }) => {
  await openApp(page, build.url());
  await byTestId(page, 'menu-play').click();
  await onScreen(page, 'levels');
  await byTestId(page, 'level-select-back').click();
  await byTestId(page, 'menu-discover').click();
  await onScreen(page, 'discover');
  await byTestId(page, 'discover-splash-close').click();
  await byTestId(page, 'discover-back').click();
  await onScreen(page, 'menu');
  await byTestId(page, 'menu-sandbox').click();
  await onScreen(page, 'sandbox');
  await page.goBack();
  await onScreen(page, 'menu');
  await byTestId(page, 'menu-survive').click();
  await onScreen(page, 'destroy');
});

test('AC-M27-08: a new player sees three locked signs, which stay buttons and do nothing by mouse or keyboard', async ({ page }) => {
  await lockedStart(page);
  expect(await visibleButtons(page)).toEqual(SIGNS.map((s) => s.id));
  await expectLocked(page);
  for (const s of LOCKABLE) {
    const sign = byTestId(page, s.id);
    expect(await sign.evaluate((e) => e.tagName), s.name).toBe('BUTTON');
    await sign.click({ force: true });
    await sign.focus();
    await expect(sign, `${s.name} takes the keyboard focus`).toBeFocused();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await page.clock.runFor(500);
    expect(await screen(page), s.name).toBe('menu');
    await expect(byTestId(page, 'discover-splash')).toBeHidden();
  }
  await byTestId(page, 'menu-play').focus();
  for (const s of LOCKABLE) {
    await page.keyboard.press('Tab');
    await expect(byTestId(page, s.id), `Tab reaches ${s.name}`).toBeFocused();
  }
});

test('AC-M27-08: one of the two levels is not enough; one star on each opens all three, helped stars too', async ({ page }) => {
  await lockedStart(page, profile(starsFor([first], [3, 3])));
  await expectLocked(page);
  await swapProfile(page, profile(starsFor([second], [3, 3])));
  await expectLocked(page);
  await swapProfile(page, profile({ [first]: [1, 1], [second]: [0, 1] }));
  await expectOpen(page);
  await byTestId(page, 'menu-discover').click();
  await onScreen(page, 'discover');
});

test('AC-M27-08: passing level 2 opens the signs without a reload', async ({ page }) => {
  await lockedStart(page, profile(starsFor([first], [1, 1])));
  await expectLocked(page);
  await byTestId(page, 'menu-play').click();
  await page.locator(`[data-testid="level-tile"][data-level-id="${second}"]`).click();
  await onScreen(page, 'build');
  await useDesign(page, levelJsonById(second).reference);
  expect((await runTest(page)).passed).toBe(true);
  await byTestId(page, 'result-levels').click();
  await byTestId(page, 'level-select-back').click();
  await expectOpen(page);
});

test('AC-M27-08: while locked, Continue still opens your own last bridge', async ({ page }) => {
  keepLocks(page);
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [CONTINUE, 'free']);
  await openApp(page, build.url());
  await swapProfile(page, profile({}, { sandbox: ONE_ROAD }));
  await expectLocked(page);
  await byTestId(page, 'menu-continue').click();
  await onScreen(page, 'build');
  expect(await page.evaluate(() => window.__bridgeTest!.getDesign().members.length)).toBe(1);
});

test.describe('iPad', () => {
  test.use({ viewport: IPAD_LANDSCAPE, hasTouch: true, deviceScaleFactor: 2 });
  test('AC-M27-08: iPad: tapping a locked sign does nothing', async ({ page }) => {
    await lockedStart(page);
    for (const s of LOCKABLE) {
      await byTestId(page, s.id).tap({ force: true });
      await page.clock.runFor(500);
      expect(await screen(page), s.name).toBe('menu');
    }
    await byTestId(page, 'menu-play').tap();
    await onScreen(page, 'levels');
  });
});

test('AC-M27-08: the production build ignores the test key: the signs stay locked', async ({ page }) => {
  const server = await startStaticServer(requireBuild('prod'));
  try {
    await page.addInitScript((k) => localStorage.setItem(k, '1'), OPEN_KEY);
    await page.goto(server.url);
    await expect(byTestId(page, 'main-menu')).toBeVisible();
    expect(await page.evaluate(() => 'bridgeTest' in window || '__bridgeTest' in window), 'fixture check: no hook').toBe(false);
    for (const s of LOCKABLE) await expect(byTestId(page, s.id)).toHaveAttribute('aria-disabled', 'true');
  } finally {
    await server.close();
  }
});

const continueWords = (page: Page) => byTestId(page, 'menu-continue').locator('small');

test('AC-M27-09: Continue says "Create · " and the site you built on', async ({ page }) => {
  await openApp(page, build.url());
  await page.evaluate(([progress, key]) => localStorage.setItem(progress, JSON.stringify(key)), [PROGRESS_KEY, profile({}, { sandbox: ONE_ROAD })] as const);
  await page.evaluate((k) => localStorage.setItem(k, 'free'), CONTINUE);
  await page.reload();
  await waitForHook(page);
  await expect(continueWords(page)).toHaveText('Create · Ravine');
  await expect(byTestId(page, 'main-menu')).not.toContainText('Sandbox');
});

test('AC-M27-09: Continue says "Create · " and the name of your saved bridge', async ({ page }) => {
  const storage = memory();
  const id = saveOf(storage, 'Long Arch');
  const entries: [string, string][] = [[CONTINUE, `save:${id}`]];
  for (let i = 0; i < storage.length; i++) entries.push([storage.key(i)!, storage.getItem(storage.key(i)!)!]);
  await page.addInitScript((list) => {
    for (const [k, v] of list) localStorage.setItem(k, v);
  }, entries);
  await openApp(page, build.url());
  await expect(continueWords(page)).toHaveText('Create · Long Arch');
});
