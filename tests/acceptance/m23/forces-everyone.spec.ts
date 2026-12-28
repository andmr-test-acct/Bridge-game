// Force Analysis for everyone (AC-M23-74): a named region, by keyboard, read out once, told apart without colour, and with the network off. Contract:
// support/forces-page.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { useDesign } from '../../support/loop';
import { focused } from '../m20/support/test-run';
import { contextOf, LAPTOP, press } from '../m20/support/toolbar';
import { triangles } from './support/fix';
import { levelOf } from './support/fix-page';
import { forces, mouseAway, onPiece, openAsNew, openCustom, openForces, openFromTest, pickPiece, said, show, strip } from './support/forces-page';
import { HUNG, HUNG_LEVEL, W } from './support/forces-words';
import { moving, wait } from './support/page';

const build = useTestBuild();
test.use(contextOf(LAPTOP));
const STEEL = 'stronger-stuff';
const wood = triangles(levelOf(STEEL), 1, 'wood');

/** From now on, note what's put into any live region of the page: what a screen reader would say by itself. */
async function listen(page: Page): Promise<() => Promise<string>> {
  await page.evaluate(() => {
    const heard: string[] = [];
    (window as unknown as { __heard: string[] }).__heard = heard;
    const live = (n: Node | null) => {
      const e = (n instanceof Element ? n : n?.parentElement)?.closest('[aria-live], [role="status"], [role="alert"], [role="log"]');
      return !!e && e.getAttribute('aria-live') !== 'off' && !e.closest('[hidden]');
    };
    new MutationObserver((list) => {
      for (const m of list) {
        if (!live(m.target)) continue;
        for (const n of m.type === 'characterData' ? [m.target] : [...m.addedNodes]) if (n.textContent!.trim()) heard.push(n.textContent!.trim());
      }
    }).observe(document.body, { childList: true, characterData: true, subtree: true });
  });
  return () =>
    page.evaluate(() => {
      const { __heard } = window as unknown as { __heard: string[] };
      return __heard.splice(0).join(' ');
    });
}

test('AC-M23-74: a named region; opened, used and closed by keyboard alone', async ({ page }) => {
  await openAsNew(page, build.url(), LAPTOP, STEEL);
  await useDesign(page, wood);
  await byTestId(page, 'analysis-toggle').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('region', { name: W.strip.name })).toBeVisible();
  const reach = async (id: string) => {
    for (let i = 0; i < 60; i++) {
      if ((await focused(page)) === id) return;
      await page.keyboard.press('Tab');
    }
    throw new Error(`Tab never reached ${id}`);
  };
  for (const which of ['pull', 'all', 'hard'] as const) {
    await reach(`forces-${which}`);
    await page.keyboard.press('Enter');
    expect((await forces(page))!.view).toBe(which);
    await expect(byTestId(page, `forces-${which}`)).toHaveAttribute('aria-pressed', 'true');
    if (which === 'all') {
      await reach('load-case');
      await page.keyboard.press('ArrowUp');
      expect(await page.evaluate(() => window.__bridgeTest!.getAnalysis().loadCase)).toBe('vehicle');
      await reach('analysis-mode-scaled');
    }
  }
  await reach('forces-close');
  await page.keyboard.press('Enter');
  await expect(strip(page)).toBeHidden();
});

test('AC-M23-74: a picked piece’s title and text are read out once; nothing is while the mouse passes over others', async ({ page }) => {
  await openForces(page, build.url(), LAPTOP, STEEL, wood);
  await press(page, LAPTOP, 'tool-select');
  await mouseAway(page);
  await wait(page, 500);
  const heard = await listen(page);
  for (const id of ['M3', 'M20', 'M18']) {
    const p = await onPiece(page, id);
    await page.mouse.move(p.x, p.y, { steps: 4 });
    await wait(page, 100);
  }
  expect(await byTestId(page, 'forces-title').textContent(), 'fixture check: it shows them').not.toBe(W.hard.none.title);
  await mouseAway(page);
  await wait(page, 500);
  expect(await heard(), 'the mouse passing').toBe('');
  for (const which of ['hard', 'pull'] as const) {
    await show(page, LAPTOP, which);
    await mouseAway(page);
    await wait(page, 300);
    await heard();
    for (const id of ['M3', 'M18']) {
      await pickPiece(page, LAPTOP, id);
      await mouseAway(page);
      await wait(page, 500);
      expect(await heard(), `${which}, ${id}`).toBe((await said(page)).join(' '));
    }
  }
});

test('AC-M23-74: told apart without colour, in words: near its limit, stretched, squeezed, loose, estimate, from your test', async ({ page }) => {
  await openFromTest(page, build.url(), LAPTOP, STEEL, wood);
  const all = async () => (await strip(page).innerText()).replace(/\s+/g, ' ');
  expect(await all()).toContain(W.source.test);
  expect(await all()).toContain(W.hard.key.near);
  await pickPiece(page, LAPTOP, 'M18');
  await show(page, LAPTOP, 'pull');
  await mouseAway(page);
  expect(await all()).toContain(W.pull.compression[0]);
  await pickPiece(page, LAPTOP, 'M3');
  await mouseAway(page);
  expect(await all()).toContain(W.pull.tension[0]);
  await openCustom(page, build.url(), LAPTOP, { ...HUNG_LEVEL, anchors: [...HUNG_LEVEL.anchors, { id: 'L1', x: 0, y: -2, type: 'rock', support: 'pin' }] }, { ...HUNG, members: [...HUNG.members, { id: 'M5', a: 'L1', b: 'J1', material: 'cable' }] });
  expect(await all()).toContain(W.source.estimate);
  await pickPiece(page, LAPTOP, 'M5');
  await mouseAway(page);
  expect(await said(page)).toEqual(W.loose);
});

test('AC-M23-74: with the network off, and with Reduce Motion, it works the same; nothing in the strip moves by itself', async ({ page, context }) => {
  await openAsNew(page, build.url(), LAPTOP, STEEL);
  await useDesign(page, wood);
  const asked: string[] = [];
  await context.setOffline(true);
  page.on('request', (r) => {
    if (!r.url().startsWith('data:')) asked.push(r.url());
  });
  const words: string[][] = [];
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    await page.emulateMedia({ reducedMotion });
    await press(page, LAPTOP, 'analysis-toggle');
    for (const which of ['pull', 'all', 'hard'] as const) {
      await show(page, LAPTOP, which);
      expect(await moving(page, ['forces-panel', 'forces-scale', 'forces-scale-pointer', 'forces-key', 'forces-title'])).toEqual([]);
    }
    await pickPiece(page, LAPTOP, 'M18');
    await mouseAway(page);
    words.push((await said(page)) as string[]);
    await press(page, LAPTOP, 'forces-close');
  }
  expect(words[1]).toEqual(words[0]);
  expect(asked, 'it asks the network for nothing').toEqual([]);
});
