// The new toolbar (H+ Light): it fits, and nothing moves (AC-M23-79). Contract: support/toolbar-page.ts.
//
// The widest cases are real states with the budget's figures overwritten by the largest it must have room for, because no level reaches them.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { byTestId, clickAt, editor, useTestBuild } from '../../support/game';
import { MAIN_IDS } from '../../support/hook-m20';
import { startLevelById } from '../../support/level-by-id';
import { useDesign } from '../../support/loop';
import { REPO_ROOT } from '../../support/repo';
import { expectTouchable } from '../../support/touch';
import { barBox, bottom, chooseGrid, contextOf, controlBoxes, expectSame, hudBox, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, meet, openToolbar, overBudgetDesign, press, right, type View } from '../m20/support/toolbar';
import { triangles } from './support/fix';
import { levelOf, pause } from './support/fix-page';
import { pressScene } from './support/page';
import { cutOff, openFive, widest } from './support/toolbar-page';
import { say, T } from './support/toolbar-words';

const build = useTestBuild();
const RIVER = 'river-crossing';
/** The first row's groups end with the budget and start again with the control named; the second has one group, which stays on the screen. */
async function expectFits(page: Page, view: View, next: string, where: string) {
  const [boxes, bar, hud] = [await controlBoxes(page), await barBox(page), await hudBox(page)];
  expect.soft(bar.height, `${where}: its height`).toBeCloseTo(view.touch ? 104 : 84, 0);
  expect.soft(new Set(Object.values(boxes).map((b) => b.y > bar.y + bar.height / 2 - 4)).size, `${where}: two rows`).toBe(2);
  expect.soft(await cutOff(page), `${where}: cut off`).toEqual([]);
  const all = [...Object.entries(boxes), ['the budget', hud] as const];
  for (const [i, [id, b]] of all.entries()) {
    expect.soft(b.y >= bar.y - 0.5 && bottom(b) <= bottom(bar) + 0.5 && b.x >= 0 && right(b) <= view.size.width, `${where}: ${id} is inside the bar`).toBe(true);
    for (const [other, o] of all.slice(i + 1)) expect.soft(meet(b, o), `${where}: ${id} and ${other} overlap`).toBe(false);
  }
  expect.soft(boxes[next].x - right(hud), `${where}: room between the left and right groups`).toBeGreaterThanOrEqual(20);
}

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[])
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    test(`AC-M23-79: ${view.name}: it fits in two rows, in the widest case too`, async ({ page }) => {
      await openToolbar(page, build.url(), RIVER);
      await expectFits(page, view, 'help-button', 'on opening');
      if (view.touch) await expectTouchable(page, page.locator('.toolbar button'));
      await widest(page, view);
      await expectFits(page, view, 'help-button', 'the widest case');
      if (view.touch) await expectTouchable(page, page.locator('.toolbar button'));
    });

    test(`AC-M23-79: ${view.name}: and with five materials in the sandbox, Mirror on, Cancel showing and the longest vehicle name`, async ({ page }) => {
      await openFive(page, build.url());
      const before = await controlBoxes(page);
      const picker = byTestId(page, 'vehicle-picker');
      const options = await picker.locator('option').evaluateAll((os) => os.map((o) => [(o as HTMLOptionElement).value, o.textContent!]));
      await picker.selectOption(options.sort((a, b) => b[1].length - a[1].length)[0][0]);
      await press(page, view, 'mirror-toggle');
      await pressScene(page, view, { x: 0, y: 0 });
      await expect(byTestId(page, 'cancel-placement')).toBeVisible();
      await expectFits(page, view, 'analysis-toggle', 'five materials');
      if (view.touch) await expectTouchable(page, page.locator('.toolbar button, .toolbar select'));
      expectSame(await controlBoxes(page), before, 'five materials');
    });

    test(`AC-M23-79: ${view.name}: every control keeps its place in every state`, async ({ page }) => {
      test.setTimeout(90_000);
      await openToolbar(page, build.url(), RIVER);
      const idle = await controlBoxes(page);
      // A button just tapped can still be drawn pressed for a moment.
      const same = (where: string) => expect(async () => expectSame(await controlBoxes(page), idle, where)).toPass({ timeout: 2_000 });
      const tap = async (id: string) => {
        await pause(page, view);
        await press(page, view, id);
      };
      await clickAt(page, { x: 0, y: 0 });
      await expect(byTestId(page, 'cancel-placement')).toBeVisible();
      await same('placing');
      await page.keyboard.press('Escape');
      const d = triangles(levelOf(RIVER), 1, 'wood');
      // A 3 m steel piece from the road up to a joint of its own: too long for wood.
      await useDesign(page, { ...d, joints: [...d.joints, { id: 'JX', x: 2, y: 3 }], members: [...d.members, { id: 'MX', a: d.members[0].b, b: 'JX', material: 'steel' }] });
      await same('a bridge');
      await tap('tool-select');
      await same('Select on');
      for (const [where, p, says] of [['a road picked', { x: 1, y: 0 }, T.price.current], ['a long piece picked', { x: 2, y: 2.2 }, T.price.tooLong]] as const) {
        await clickAt(page, p);
        expect((await editor(page)).selection?.kind, 'fixture check').toBe('member');
        await expect(page.locator('.toolbar'), where).toContainText(says);
        await same(where);
        if (where !== 'a road picked') continue;
        await tap('material-wood');
        await same('its material changed');
      }
      await tap('tool-erase');
      await same('Erase on');
      await tap('tool-build');
      for (const m of ['steel', 'road', 'wood']) {
        await tap(`material-${m}`);
        await same(`${m} in use`);
      }
      await tap('mirror-toggle');
      await same('Mirror on');
      await tap('mirror-toggle');
      await useDesign(page, overBudgetDesign());
      await expect(byTestId(page, 'hud-over-budget')).toBeVisible();
      await same('over budget');
      await tap('analysis-toggle');
      await same('Force Analysis open');
      await tap('analysis-toggle');
      for (const size of [0.25, 1, 0.5] as const) {
        await pause(page, view);
        await chooseGrid(page, view, size);
        await same(`the ${size} m grid`);
      }
      await tap('test-speed');
      await same('slow motion');
      await tap('test-speed');
      for (const n of [3, 2]) {
        await tap('hint-button');
        await expect(byTestId(page, 'hint-button')).toContainText(say(T.hint.left, { n }));
        await same(`${n} hints left`);
      }
    });
  });

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));
  test('AC-M23-79: every control keeps its place from one main level to the next, locked materials included', async ({ page }) => {
    await openToolbar(page, build.url(), 'first-crossing', 'm18-before-m18-all-ten');
    const base = await controlBoxes(page);
    await expect(byTestId(page, 'material-steel')).toContainText(T.price.locked);
    for (const id of MAIN_IDS.slice(1)) {
      await byTestId(page, 'levels-button').click();
      await startLevelById(page, id);
      expectSame(await controlBoxes(page), base, id);
      expect(await cutOff(page), id).toEqual([]);
    }
  });
});

test('AC-M23-79: the iPad’s safe area: the browser keeps the page inside it, or the page leaves room itself', async ({ browser }) => {
  const html = fs.readFileSync(path.join(REPO_ROOT, 'index.html'), 'utf8');
  const context = await browser.newContext({ ...contextOf(IPAD_VIEW), deviceScaleFactor: 1 });
  const page = await context.newPage();
  // With viewport-fit=cover the page runs to the edges of the screen, and must keep its controls clear of them.
  const covers = /viewport-fit\s*=\s*cover/.test(html);
  const inset = covers ? { top: 24, bottom: 20, left: 0, right: 0 } : { top: 0, bottom: 0, left: 0, right: 0 };
  if (covers) await (await context.newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride' as never, { insets: inset } as never);
  await openToolbar(page, build.url(), RIVER);
  const boxes = Object.values(await controlBoxes(page));
  expect(Math.min(...boxes.map((b) => b.y))).toBeGreaterThanOrEqual(inset.top);
  // The scene that's left: the height of the bar is the same as anywhere else.
  expect((await barBox(page)).height - inset.top).toBeCloseTo(104, 0);
  await expect(byTestId(page, 'test-speed'), 'the new toolbar').toHaveText(T.speed.normal);
  await context.close();
});
