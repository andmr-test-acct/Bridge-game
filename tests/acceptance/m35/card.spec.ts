// M35 in the browser (docs/acceptance/M35-whats-new.md). CONTRACT for the build (the logic contract is in whats-new.test.ts):
//   [data-testid="whats-new-card"]: a modal role="dialog" named "Basics mastered!", in the page no later than the result-panel of
//     the win (no delay), above it. Lines: whats-new-discover, whats-new-create, whats-new-survive, each with its sign's <svg><path>.
//   buttons whats-new-see ("See what's new", focused at first) and whats-new-keep ("Keep building"). Keep building, Escape and the
//     browser's Back close it and leave the result as it would have been: result-next focused, one press on a button works.
//     The card is not on the page, or is hidden, when closed.
//   on the opening, a sign with a mark holds [data-testid="menu-new"] reading "New", part of the button's accessible name.
//   Marks and the card follow the REAL stars, not the test-only 'bridge-game.test.open-all' key: with that key alone the signs
//     open but show no mark and nothing is written (so older tests see the signs as before).
//   A section counts as opened on entering it by any route. No new hook methods.
import { expect, test, type Page } from '@playwright/test';
import { trackProblems, waitForHook } from '../../support/browser';
import { fastForwardUntil } from '../../support/clock';
import { byTestId, useTestBuild } from '../../support/game';
import { keepLocks } from '../../support/guide-flag';
import { profile, useProfileOn } from '../../support/hook-m20';
import { bundledLevelJson, startLevelById } from '../../support/level-by-id';
import { openApp, screen, useDesign } from '../../support/loop';

const build = useTestBuild();
test.describe.configure({ timeout: 60_000 });
test.use({ viewport: { width: 1366, height: 768 } });

const SECTIONS = [
  { key: 'discover', sign: 'menu-discover', line: 'Discover: explore famous bridges and change them.' },
  { key: 'create', sign: 'menu-sandbox', line: 'Create: build what you like, with no budget or limits.' },
  { key: 'survive', sign: 'menu-survive', line: 'Survive: hit bridges with earthquakes, tornadoes and monsters.' },
] as const;
const card = (page: Page) => byTestId(page, 'whats-new-card');
const mark = (page: Page, sign: string) => byTestId(page, sign).getByTestId('menu-new');
const marked = async (page: Page) => Promise.all(SECTIONS.map((s) => mark(page, s.sign).isVisible()));

/** Not loop.ts's runTest, which closes the card. */
async function win(page: Page) {
  const id = await page.evaluate(() => window.__bridgeTest!.getLevel().id);
  await useDesign(page, bundledLevelJson(id).reference);
  await byTestId(page, 'test-start').click();
  const panel = byTestId(page, 'result-panel');
  await fastForwardUntil(page, () => panel.isVisible(), 60_000);
  await expect(panel).toBeVisible();
  expect(await page.evaluate(() => window.__bridgeTest!.getResult()!.passed), 'fixture check').toBe(true);
}

/** A player with Level 1 passed, the signs honouring real stars, on Level 2's winning result. */
async function winLevel2(page: Page, levels: Parameters<typeof profile>[0] = { 'first-crossing': [1, 1] }) {
  keepLocks(page);
  await useProfileOn(page, profile(levels));
  await openApp(page, build.url());
  await startLevelById(page, 'wider-gap');
  await win(page);
}

async function reload(page: Page) {
  await page.reload();
  await waitForHook(page);
  await expect(byTestId(page, 'main-menu')).toBeVisible();
}

test('AC-M35-01, AC-M35-02, AC-M35-03, AC-M35-04, AC-M35-05: a fresh player: the card on the Level 2 win, then New marks until each section is opened', async ({ page }) => {
  keepLocks(page);
  await openApp(page, build.url());
  await expect(page.getByTestId('menu-new')).toHaveCount(0);
  await startLevelById(page, 'first-crossing');
  await win(page);
  await expect(card(page), 'Level 1 alone').toBeHidden();
  await byTestId(page, 'result-next').click();
  await win(page);

  await expect(card(page)).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Basics mastered!' })).toBeVisible();
  const words = (await card(page).innerText()).replace(/\s+/g, ' ').trim();
  expect(words).toBe(`Basics mastered! Three new areas are open. ${SECTIONS.map((s) => s.line).join(' ')} Any time: Levels, then Menu. See what's new Keep building`);
  const icons: (string | null)[] = [];
  for (const s of SECTIONS) {
    const line = byTestId(page, `whats-new-${s.key}`);
    await expect(line).toHaveText(s.line);
    icons.push(await line.locator('svg path').getAttribute('d'));
  }

  await page.keyboard.press('Escape');
  await expect(card(page)).toBeHidden();
  await expect(byTestId(page, 'result-panel')).toBeVisible();
  for (const id of ['result-next', 'result-back', 'result-replay', 'result-levels']) await expect(byTestId(page, id), id).toBeVisible();
  await expect(byTestId(page, 'result-next')).toBeFocused();

  // Once only: the same win again, then after a reload.
  await byTestId(page, 'result-back').click();
  await win(page);
  await expect(card(page)).toBeHidden();
  await byTestId(page, 'result-levels').click();
  await byTestId(page, 'level-select-back').click();

  expect(await marked(page)).toEqual([true, true, true]);
  await expect(mark(page, 'menu-play')).toHaveCount(0);
  for (const [i, s] of SECTIONS.entries()) {
    await expect(mark(page, s.sign)).toHaveText('New');
    await expect(byTestId(page, s.sign)).toHaveAccessibleName(/\bNew\b/);
    const paths = await byTestId(page, s.sign).locator('svg path').evaluateAll((ps) => ps.map((p) => p.getAttribute('d')));
    expect(paths, `${s.key}: the sign’s icon on the card`).toContain(icons[i]);
  }

  await byTestId(page, 'menu-discover').click();
  await expect.poll(() => screen(page)).toBe('discover');
  await page.goBack();
  expect(await marked(page)).toEqual([false, true, true]);
  await byTestId(page, 'menu-survive').click();
  await expect.poll(() => screen(page)).toBe('destroy');
  await page.goBack();
  expect(await marked(page)).toEqual([false, true, false]);

  // Create by another route: Continue on a free build.
  await page.evaluate(() => localStorage.setItem('bridge-game.continue', '99|free'));
  await reload(page);
  expect(await marked(page), 'after a reload').toEqual([false, true, false]);
  await expect(byTestId(page, 'menu-continue'), 'fixture check').toContainText('Create · ');
  await byTestId(page, 'menu-continue').click();
  await expect.poll(() => screen(page)).not.toBe('menu');
  await reload(page);
  expect(await marked(page)).toEqual([false, false, false]);
});

test('AC-M35-03: See what’s new opens the main menu, with the marks', async ({ page }) => {
  await winLevel2(page);
  await byTestId(page, 'whats-new-see').click();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await expect(card(page)).toBeHidden();
  expect(await marked(page)).toEqual([true, true, true]);
});

test('AC-M35-03, AC-M35-04: the browser’s Back and Keep building close the card and leave the result; no card after a reload', async ({ page }) => {
  await winLevel2(page);
  await expect(card(page)).toBeVisible();
  await page.goBack();
  await expect(card(page)).toBeHidden();
  await expect(byTestId(page, 'result-panel')).toBeVisible();
  expect(await screen(page)).toBe('build');
  await reload(page);
  await startLevelById(page, 'wider-gap');
  await win(page);
  await expect(card(page)).toBeHidden();

  await page.evaluate(() => localStorage.removeItem('bridge-game.whats-new'));
  await page.evaluate(() => {
    const save = JSON.parse(localStorage.getItem('bridge-game.progress')!);
    delete save.levels['wider-gap'];
    localStorage.setItem('bridge-game.progress', JSON.stringify(save));
  });
  await reload(page);
  await startLevelById(page, 'wider-gap');
  await win(page);
  await byTestId(page, 'whats-new-keep').click();
  await expect(card(page)).toBeHidden();
  await byTestId(page, 'result-levels').click();
  await expect.poll(() => screen(page), 'one press works').toBe('levels');
});

test('AC-M35-04, AC-M35-05: both levels starred at the start: no card, but the marks; locked signs have none', async ({ page }) => {
  await winLevel2(page, { 'first-crossing': [1, 1], 'wider-gap': [1, 1] });
  await expect(card(page)).toBeHidden();
  await byTestId(page, 'result-levels').click();
  await byTestId(page, 'level-select-back').click();
  expect(await marked(page)).toEqual([true, true, true]);
  // A fresh campaign. Clearing storage would let the profile helper seed both stars again.
  await page.evaluate(() => {
    const save = JSON.parse(localStorage.getItem('bridge-game.progress')!);
    save.levels = {};
    localStorage.setItem('bridge-game.progress', JSON.stringify(save));
  });
  await reload(page);
  await expect(byTestId(page, 'menu-discover'), 'fixture check: locked').toHaveAttribute('aria-disabled', 'true');
  await expect(page.getByTestId('menu-new')).toHaveCount(0);
});

test('AC-M35-05: when the marks can’t be saved, nothing else breaks', async ({ page }) => {
  const problems = trackProblems(page);
  await page.addInitScript(() => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k: string, v: string) {
      if (k === 'bridge-game.whats-new') throw new DOMException('Refused', 'QuotaExceededError');
      set.call(this, k, v);
    };
  });
  await winLevel2(page);
  await byTestId(page, 'whats-new-see').click();
  await byTestId(page, 'menu-discover').click();
  await expect.poll(() => screen(page)).toBe('discover');
  await page.goBack();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  expect(problems.pageErrors).toEqual([]);
});

test('AC-M35-06: the card is a keyboard dialog that fits without scrolling, and the marks cover no sign’s words', async ({ page }) => {
  const sizes = [[1024, 768], [1180, 820], [1280, 720], [1366, 650], [1366, 768]] as const;
  await winLevel2(page);
  await expect(byTestId(page, 'whats-new-see')).toBeFocused();
  for (const key of ['Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) {
    await page.keyboard.press(key);
    expect(await card(page).evaluate((c) => c.contains(document.activeElement)), key).toBe(true);
  }
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    const faults = await card(page).evaluate((c) => {
      const out = [c, ...c.querySelectorAll('*')]
        .filter((e) => e instanceof HTMLElement && /auto|scroll|hidden/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1)
        .map((e) => `scrolls: ${e.className}`);
      const r = c.getBoundingClientRect();
      if (r.top < -0.5 || r.left < -0.5 || r.bottom > innerHeight + 0.5 || r.right > innerWidth + 0.5) out.push('off screen');
      for (const b of c.querySelectorAll('button')) if (b.getBoundingClientRect().height < 43.9) out.push(`low button: ${b.textContent}`);
      return out;
    });
    expect(faults, `${width}×${height}`).toEqual([]);
  }
  await byTestId(page, 'whats-new-see').click();
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await expect(page.getByTestId('menu-new')).toHaveCount(3);
    const covered = await byTestId(page, 'main-menu').evaluate((menu) => {
      const texts: { words: string; r: DOMRect }[] = [];
      for (const sign of menu.querySelectorAll('[data-testid^="menu-"]:is(button)')) {
        const walk = document.createTreeWalker(sign, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          if (!n.textContent!.trim() || n.parentElement!.closest('[data-testid="menu-new"]')) continue;
          const range = document.createRange();
          range.selectNodeContents(n);
          for (const r of range.getClientRects()) texts.push({ words: n.textContent!, r });
        }
      }
      return [...menu.querySelectorAll('[data-testid="menu-new"]')].flatMap((m) => {
        const a = m.getBoundingClientRect();
        return texts.filter(({ r }) => a.left < r.right - 0.5 && r.left < a.right - 0.5 && a.top < r.bottom - 0.5 && r.top < a.bottom - 0.5).map((t) => t.words);
      });
    });
    expect(covered, `${width}×${height}`).toEqual([]);
  }
});
