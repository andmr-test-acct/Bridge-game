// M20c1 acceptance: the opening's buttons (AC-M20-02; revises AC-M6-06).
//
// Contract (docs/acceptance/M20-visual-redesign.md, Conventions (M20c)):
//   In [data-testid="main-menu"], the only visible buttons, in DOM order: menu-continue (returning, a level left), menu-play
//   ("Play" for a new player, else "Choose a level"), menu-sandbox ("Sandbox"). The main button has class `primary`.
//   Revised 2026-12-29 (M27 slice B): the signs menu-play (Build), menu-discover, menu-sandbox (Create), menu-survive replace Play/Choose a level and
//   Sandbox; only Continue has the triangle.
//   menu-continue shows "Continue" and "Level <n> · <name>" or "<pack title> <n> · <name>".
//   Play and Continue hold an <svg aria-hidden="true"> triangle drawn in white. The scenery is in "screen-scenery".
import { expect, test, type Page } from '@playwright/test';
import { waitForHook } from '../../support/browser';
import { byTestId, design, useTestBuild } from '../../support/game';
import { PROFILES, useProfileOn, profile, starsFor, MAIN_IDS } from '../../support/hook-m20';
import { openApp, runTest, screen } from '../../support/loop';
import { levelJsonById } from '../../support/m18-packs';
import { scenery, swapProfile } from './support/opening';
import { pressBuildIt } from '../../support/free-build'; // Revised 2026-12-29 (S14)

const build = useTestBuild();
const visibleButtons = (page: Page) =>
  byTestId(page, 'main-menu')
    .locator('button')
    .filter({ visible: true })
    .evaluateAll((bs) => bs.map((b) => b.getAttribute('data-testid')));

// Revised 2026-12-24 (S1 UI: AC-M20-02's dated note adds Remixes, "menu-remixes", right after Sandbox in all three states; the user agreed).
// Revised 2026-12-29 (M26 adds Discover before Sandbox; the user agreed)
// Revised 2026-12-29 (M27 slice B): four signs; the Play and Choose a level words are gone.
const STATES = [
  { state: 'new', saved: PROFILES.fresh, buttons: ['menu-play', 'menu-discover', 'menu-sandbox', 'menu-survive'], primary: 'menu-play' },
  { state: 'continue', saved: PROFILES.main4, buttons: ['menu-continue', 'menu-play', 'menu-discover', 'menu-sandbox', 'menu-survive'], primary: 'menu-continue' },
  { state: 'complete', saved: PROFILES.all31Helped2, buttons: ['menu-play', 'menu-discover', 'menu-sandbox', 'menu-survive'], primary: 'menu-play' },
] as const;

/** Every button is drawn, on top and still: nothing to wait for. */
async function expectUsableAtOnce(page: Page, ids: readonly string[]) {
  const got = await page.evaluate((list) => {
    const menu = document.querySelector('[data-testid="main-menu"]')!;
    return {
      running: menu.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length,
      blocked: list.filter((id) => {
        const b = document.querySelector<HTMLButtonElement>(`[data-testid="${id}"]`)!;
        const r = b.getBoundingClientRect();
        const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return b.disabled || !b.contains(top) || getComputedStyle(b).opacity !== '1';
      }),
    };
  }, ids);
  expect(got).toEqual({ running: 0, blocked: [] });
}

async function expectTriangle(page: Page, id: string) {
  const button = byTestId(page, id);
  const svg = button.locator('svg');
  await expect(svg, `${id}: one triangle`).toHaveCount(1);
  await expect(svg).toBeVisible();
  await expect(svg).toHaveAttribute('aria-hidden', 'true');
  const fills = await svg.evaluate((s) => {
    const shapes = [...s.querySelectorAll('path,polygon,use,rect')];
    return (shapes.length ? shapes : [s]).map((e) => getComputedStyle(e).fill);
  });
  for (const f of fills) expect(f, `${id}: the triangle is white`).toBe('rgb(255, 255, 255)');
  expect(await button.textContent()).not.toContain('▶');
}

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M20-02: each state has its buttons, in order, with one main button, usable at once; Play, Choose a level and Sandbox go where they say', async ({ page }) => {
  await openApp(page, build.url());
  for (const s of STATES) {
    await swapProfile(page, s.saved);
    expect(await visibleButtons(page), s.state).toEqual(s.buttons);
    await expectUsableAtOnce(page, s.buttons);
    for (const id of s.buttons) {
      if (id === s.primary) await expect(byTestId(page, id), `${s.state}: ${id}`).toHaveClass(/(^|\s)primary(\s|$)/);
      else await expect(byTestId(page, id), `${s.state}: ${id}`).not.toHaveClass(/(^|\s)primary(\s|$)/);
    }
    // Revised 2026-12-29 (M27 slice B)
    await expect(byTestId(page, 'menu-play')).toContainText('Build');
    await expect(byTestId(page, 'menu-sandbox')).toContainText('Create');
    await expect(byTestId(page, 'menu-remixes')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Remixes', exact: true })).toHaveCount(0);
    if (s.state === 'continue') await expectTriangle(page, 'menu-continue');
    expect(await byTestId(page, 'main-menu').textContent(), 'no triangle character').not.toContain('▶');

    await byTestId(page, 'menu-play').click();
    await expect(byTestId(page, 'level-select')).toBeVisible();
    await byTestId(page, 'level-select-back').click();
    await byTestId(page, 'menu-sandbox').click();
    await expect.poll(() => screen(page)).toBe('sandbox');
    await expect(page.getByRole('heading', { name: 'Where do you want to build?', exact: true })).toBeVisible(); // Revised 2026-12-29 (M27 slice B)
    await pressBuildIt(page); // Revised 2026-12-29 (S14): by way of the chooser
    await expect.poll(() => screen(page)).toBe('build');
    await expect(byTestId(page, 'levels-button'), 'the sandbox: its way back says Menu').toHaveText('Menu');
    await byTestId(page, 'levels-button').click();
    await expect(byTestId(page, 'main-menu')).toBeVisible();
  }
});

test('AC-M20-02: Continue names its level and opens it with the saved bridge, as its card does; Back and Levels; right again after passing and after a reload', async ({ page }) => {
  const reference = levelJsonById('river-crossing').reference as { members: unknown[] };
  await useProfileOn(page, profile(starsFor(MAIN_IDS.slice(0, 4), [1, 1]), { 'river-crossing': reference }));
  await openApp(page, build.url());
  const go = byTestId(page, 'menu-continue');
  await expect(go).toContainText('Continue');
  await expect(go).toContainText('Level 5 · River crossing');
  await expect(go).toHaveAccessibleName(/Continue/);
  await expect(go).toHaveAccessibleName(/Level 5 · River crossing/);

  // As its card would.
  await byTestId(page, 'menu-play').click();
  await page.locator('[data-testid="level-tile"][data-level-id="river-crossing"]').click();
  await expect.poll(() => screen(page)).toBe('build');
  const byCard = await design(page);
  expect(byCard.members.length, 'fixture check: the saved bridge is there').toBe(reference.members.length);
  await byTestId(page, 'levels-button').click();
  await byTestId(page, 'level-select-back').click();

  await go.click();
  await expect.poll(() => screen(page)).toBe('build');
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe('river-crossing');
  expect(await design(page)).toEqual(byCard);
  await page.goBack();
  await expect(byTestId(page, 'main-menu'), "the browser's Back returns to the opening").toBeVisible();
  await go.click();
  await byTestId(page, 'levels-button').click();
  await expect(byTestId(page, 'level-select'), "the level's Levels button").toBeVisible();
  await byTestId(page, 'level-select-back').click();

  // Pass level 5: Continue moves on, with and without a reload.
  await go.click();
  expect((await runTest(page)).passed).toBe(true);
  await byTestId(page, 'result-levels').click();
  await byTestId(page, 'level-select-back').click();
  await expect(go).toContainText('Level 6 · Cable stays');
  await page.reload();
  await waitForHook(page);
  await expect(go).toContainText('Level 6 · Cable stays');

  // A world level.
  await swapProfile(page, PROFILES.main10);
  await expect(go).toContainText('Bridges of the world 1 · Stone arch');
  await expect(go).toHaveAccessibleName(/Bridges of the world 1 · Stone arch/);
  await go.click();
  await expect.poll(() => screen(page)).toBe('build');
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe('stone-arch');
});

test('AC-M20-02: when progress can\'t be saved, the notice shows over the new opening and covers no button', async ({ page }) => {
  await page.addInitScript(() => {
    for (const name of ['getItem', 'setItem', 'removeItem'] as const)
      Storage.prototype[name] = () => {
        throw new Error('storage refused');
      };
  });
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(build.url());
  await waitForHook(page);
  await expect(scenery(page), 'fixture check: the new opening').toHaveCount(1);
  for (const size of [{ width: 1366, height: 768 }, { width: 1024, height: 690 }]) {
    await page.setViewportSize(size);
    const notice = byTestId(page, 'storage-notice');
    await expect(notice).toBeVisible();
    const n = (await notice.boundingBox())!;
    for (const id of ['menu-play', 'menu-discover', 'menu-sandbox', 'menu-survive']) { // Revised 2026-12-29 (M27 slice B)
      const b = (await byTestId(page, id).boundingBox())!;
      const overlap = n.x < b.x + b.width && b.x < n.x + n.width && n.y < b.y + b.height && b.y < n.y + n.height;
      expect(overlap, `the notice covers ${id} at ${size.width} x ${size.height}`).toBe(false);
    }
  }
});
