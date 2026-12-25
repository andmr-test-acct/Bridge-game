import { openFreeBuild } from '../../support/free-build';
// M20c1 acceptance: the picture and the title (AC-M20-04).
//
// Contract (Conventions (M20c)): one inline <svg aria-hidden="true"> in [data-testid="screen-scenery"], with data-light (on the
// svg or on that element) "morning"; its solid parts are elements with data-part: cliff, deck, viaduct, near-tree, truss,
// top-beam, truck (one group per separate piece). The title is the page's one visible h1, each word in its own "title-board".
//
// How the 150 ms is measured: from the sandbox (where the scenery has been removed) the test clicks its Menu button inside the
// page and, in the same script, waits until the truck is in the page (at once, or by animation frames) and forces a layout
// (offsetHeight and the truck's box). performance.now() before and after; median of 5. So it includes making the scenery.
// realClock: Playwright's fake clock also fakes performance.now(), which then stands still while a script runs.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { PROFILES, SIX_SIZES } from '../../support/hook-m20';
import { openApp, screen } from '../../support/loop';
import { REPO_ROOT } from '../../support/repo';
import { partBoxes, scenery, swapProfile } from './support/opening';

const build = useTestBuild({ realClock: true });
const PARTS = ['deck', 'viaduct', 'truss', 'top-beam', 'truck'];
// The game's name today (M20 doesn't rename it). A rename revises this.
const NAME = 'Bridge Builder';

async function expectMorning(page: Page, what: string) {
  await expect(scenery(page), what).toHaveCount(1);
  const svg = scenery(page).locator('svg').first();
  await expect(svg, what).toHaveAttribute('aria-hidden', 'true');
  const light = await scenery(page).evaluate((el) => el.getAttribute('data-light') ?? el.querySelector('svg')?.getAttribute('data-light'));
  expect(light, what).toBe('morning');
  for (const part of PARTS) expect((await partBoxes(page, part)).length, `${what}: ${part}`).toBeGreaterThan(0);
}

test('AC-M20-04: always Morning, with the whole collage, in every state and after a reload; the truck\'s top is clear of the beam', async ({ page }) => {
  await openApp(page, build.url());
  for (const key of ['fresh', 'main4', 'main10', 'all31Helped2', 'all39'] as const) {
    await swapProfile(page, PROFILES[key]);
    await expectMorning(page, key);
  }
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await expectMorning(page, 'after a reload');
  for (const size of SIX_SIZES) {
    await page.setViewportSize(size);
    await expect
      .poll(async () => {
        const truck = await partBoxes(page, 'truck');
        const beam = await partBoxes(page, 'top-beam');
        if (!truck.length || !beam.length) return -999;
        return Math.min(...truck.map((r) => r.top)) - Math.max(...beam.map((r) => r.bottom));
      }, { message: `${size.width} x ${size.height}: from the beam's bottom to the truck's top` })
      .toBeGreaterThanOrEqual(7.9);
  }
});

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M20-04: no image, font or request; nothing in the scenery takes a click or focus; gone in the sandbox and in a level', async ({ page }) => {
  const fetched: string[] = [];
  let atMenu = false;
  page.on('request', (r) => {
    if (atMenu || ['image', 'font', 'media'].includes(r.resourceType())) fetched.push(`${r.resourceType()} ${r.url()}`);
  });
  await openApp(page, build.url());
  await expect(scenery(page)).toHaveCount(1);
  atMenu = true;
  const found = await scenery(page).evaluate((root) => ({
    files: root.querySelectorAll('image,img,foreignObject').length,
    urls: [...root.querySelectorAll('*')].filter((e) => /url\((?!["']?#)/.test(getComputedStyle(e).backgroundImage + getComputedStyle(e).fill + (e.getAttribute('style') ?? ''))).length,
    fonts: [...document.fonts].length,
    focusable: root.querySelectorAll('a,button,input,[tabindex]:not([tabindex="-1"]),[focusable="true"]').length,
  }));
  expect(found).toEqual({ files: 0, urls: 0, fonts: 0, focusable: 0 });

  for (const part of ['truck', 'viaduct', 'deck']) {
    const boxes = await partBoxes(page, part);
    expect(boxes.length, part).toBeGreaterThan(0);
    const r = boxes[0];
    await page.mouse.click((r.left + r.right) / 2, (r.top + r.bottom) / 2);
    expect(await screen(page), `a click on the ${part} does nothing`).toBe('menu');
    expect(await page.evaluate(() => !!document.activeElement?.closest('[data-testid="screen-scenery"]'))).toBe(false);
  }
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('[data-testid="screen-scenery"]'))).toBe(false);
  }
  expect(fetched).toEqual([]);

  const drawn = page.locator('[data-testid="screen-scenery"] [data-part]');
  await openFreeBuild(page);
  await expect.poll(() => screen(page)).toBe('build');
  await expect(drawn, 'removed in the sandbox').toHaveCount(0);
  await byTestId(page, 'levels-button').click();
  await expect(scenery(page), 'back again').toHaveCount(1);
  expect(await drawn.count()).toBeGreaterThan(0);
  await byTestId(page, 'menu-play').click();
  await page.locator('[data-testid="level-tile"][data-level-id="first-crossing"]').click();
  await expect.poll(() => screen(page)).toBe('build');
  await expect(drawn, 'removed in a level').toHaveCount(0);
});

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M20-04: the title is live text, one h1 with the game\'s name from one constant; the opening is made and laid out within 150 ms', async ({ page }) => {
  await openApp(page, build.url());
  await expect(scenery(page)).toHaveCount(1);
  const h1 = page.locator('h1').filter({ visible: true });
  await expect(h1).toHaveCount(1);
  await expect(byTestId(page, 'main-menu').locator('h1')).toHaveCount(1);
  await expect(h1).toHaveAccessibleName(NAME);
  expect((await h1.textContent())!.replace(/\s+/g, ''), 'live text').toBe(NAME.replace(/\s+/g, ''));
  // One board to a word, each as wide as its own word (the longer word has the wider board), the letters inside it.
  const boards = await byTestId(page, 'title-board').evaluateAll((bs) =>
    bs.map((b) => {
      const letters = document.createRange();
      letters.selectNodeContents(b);
      return { word: b.textContent, text: letters.getBoundingClientRect().width, board: b.getBoundingClientRect().width };
    }),
  );
  expect(boards.map((b) => b.word)).toEqual(NAME.split(' '));
  for (const b of boards) expect(b.board, `${b.word}: the board holds its letters`).toBeGreaterThan(b.text);
  expect(Math.sign(boards[1].board - boards[0].board), 'the board follows the word').toBe(Math.sign(boards[1].text - boards[0].text));
  const snapshot = await byTestId(page, 'main-menu').ariaSnapshot();
  expect(snapshot).toContain(`heading "${NAME}"`);
  expect(snapshot.split('\n').filter((l) => /(text|generic):? "?[A-Za-z]"?$/.test(l.trim())), 'no letter read on its own').toEqual([]);

  const dir = path.join(REPO_ROOT, 'src');
  const constants = fs
    .readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.ts'))
    .flatMap((f) => fs.readFileSync(path.join(dir, f), 'utf8').match(/(['"`])Bridge Builder\1/g) ?? []);
  expect(constants, 'the name is typed once in src').toHaveLength(1);

  const times: number[] = [];
  for (let i = 0; i < 5; i++) {
    await openFreeBuild(page);
    await expect.poll(() => screen(page)).toBe('build');
    times.push(
      await page.evaluate(async () => {
        const truck = () => document.querySelector('[data-testid="screen-scenery"] [data-part="truck"]');
        if (truck()) throw new Error('the scenery is still in the page in the sandbox');
        const t0 = performance.now();
        document.querySelector<HTMLButtonElement>('[data-testid="levels-button"]')!.click();
        for (let n = 0; !truck() && n < 60; n++) await new Promise(requestAnimationFrame);
        void document.body.offsetHeight;
        truck()!.getBoundingClientRect();
        return performance.now() - t0;
      }),
    );
  }
  const median = [...times].sort((a, b) => a - b)[2];
  expect(median, `times: ${times.map((t) => t.toFixed(1)).join(', ')} ms`).toBeGreaterThan(0);
  expect(median, `times: ${times.map((t) => t.toFixed(1)).join(', ')} ms`).toBeLessThanOrEqual(150);
});
