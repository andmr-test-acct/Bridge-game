// The new toolbar (H+ Light): the budget in the first row, and more hints that you can see (AC-M23-87, 88). When a hint is offered, and that Help me fix
// it offers no more after hint 2, are AC-M23-16's and 54's tests. Contract: support/toolbar-page.ts.
import { expect, test, type Page } from '@playwright/test';
import { contrastRatio, deltaE2000 } from '../../../src/render/looks';
import { STRESS_COLOURS } from '../../../src/render/stress-colours';
import { byTestId, cost, useTestBuild } from '../../support/game';
import { useDesign } from '../../support/loop';
import { savedRecord } from '../m17/support/engineer';
import { money, toResult } from '../m20/support/test-run';
import { bottom, contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, openToolbar, overBudgetDesign, press, right, type View } from '../m20/support/toolbar';
import { triangles } from './support/fix';
import { failOn, levelOf, openFix, pause } from './support/fix-page';
import { box, cutOffIn, moving, openLevelAs, outlined, words } from './support/page';
import { drawnControls, widest } from './support/toolbar-page';
import { say, T } from './support/toolbar-words';

const build = useTestBuild();
const RIVER = 'river-crossing';
const STEEL = 'stronger-stuff';
const wood = triangles(levelOf(STEEL), 1, 'wood');
const count = (page: Page) => byTestId(page, 'hint-count');

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[])
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    test(`AC-M23-87: ${view.name}: over budget: "Over by", the full striped bar, and a gap between the members and the cost, at the largest figures too`, async ({ page }) => {
      await openToolbar(page, build.url(), RIVER);
      await expect(byTestId(page, 'hud-left')).toHaveText('$8,800 left');
      await useDesign(page, overBudgetDesign());
      const spent = await cost(page);
      await expect(byTestId(page, 'hud-over-budget')).toHaveText(say(T.budget.over, { cost: money(spent - 8800) }));
      await expect(byTestId(page, 'hud-left')).toBeHidden();
      await expect(byTestId(page, 'hud-cost')).toHaveCSS('color', 'rgb(179, 38, 30)');
      const fill = await byTestId(page, 'hud-bar').evaluate((e) => [e.firstElementChild!.getBoundingClientRect().width / e.getBoundingClientRect().width, getComputedStyle(e.firstElementChild!).backgroundImage]);
      expect([(fill[0] as number) > 0.9, /gradient/.test(fill[1] as string)], 'full, with stripes').toEqual([true, true]);
      await widest(page, view);
      const [members, spend, budget] = [await box(page, 'hud-members'), await box(page, 'hud-cost'), await box(page, 'hud-budget')];
      // The members' line may be over or under the cost's; on the same line there's a gap between them.
      const noun = await page.locator('.hud').evaluate((hud) => {
        const n = hud.querySelector('[data-testid="hud-members"]')!;
        const range = document.createRange();
        range.setStartBefore(n);
        range.setEndAfter(n.nextElementSibling ?? n.nextSibling ?? n);
        const r = range.getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      });
      expect(members.width, 'fixture check').toBeGreaterThan(5);
      const apart = right(noun) + 6 <= spend.x || right(budget) + 6 <= noun.x || bottom(noun) <= spend.y + 1 || bottom(spend) <= noun.y + 1;
      expect(apart, `a gap: ${JSON.stringify([noun, spend, budget])}`).toBe(true);
    });

    test(`AC-M23-88: ${view.name}: while a hint is offered, Hint is pale yellow and keeps its still outline; not before, and not after`, async ({ page }) => {
      test.setTimeout(60_000);
      await failOn(page, build.url(), view, STEEL, wood, 2);
      await pause(page, view);
      await press(page, view, 'result-back');
      const look = async () => (await drawnControls(page)).find((c) => c.id === 'hint-button')!;
      const usual = await look();
      expect((await byTestId(page, 'hint-button').innerText()).replace(/\s+/g, ' ').trim()).toBe(`${T.hint.button} ${say(T.hint.left, { n: 4 })}`);
      await expect(byTestId(page, 'hint-button').locator('svg[data-icon="bulb"]')).toHaveCount(1);
      await pause(page, view);
      await toResult(page, view);
      await press(page, view, 'result-back');
      await expect(byTestId(page, 'hint-offer'), 'fixture check: it’s offered').toBeVisible();
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      const { fill } = await look();
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(fill.slice(i, i + 2), 16));
      expect([r > 235, g > 215, b < 225, r >= g, g > b + 15], `pale yellow: ${fill}`).toEqual([true, true, true, true, true]);
      for (const [name, c] of Object.entries(STRESS_COLOURS)) expect(deltaE2000(fill, c), `${fill} against ${name}`).toBeGreaterThanOrEqual(15);
      expect(await outlined(page), 'today’s outline').toEqual(['hint-button']);
      const edge = await byTestId(page, 'hint-button').evaluate((e) => getComputedStyle(e).outlineColor);
      const [er, eg, eb] = edge.match(/[\d.]+/g)!.map(Number);
      expect(contrastRatio(`#${[er, eg, eb].map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')}`, '#ffffff'), edge).toBeGreaterThanOrEqual(3);
      expect(await moving(page, ['hint-button'])).toEqual([]);
      await pause(page, view);
      await press(page, view, 'hint-offer-close');
      expect([await look(), await outlined(page)]).toEqual([usual, []]);
    });

    test(`AC-M23-88: ${view.name}: the panel says how many you've seen, under the last one, whether from Hint or from Help me fix it`, async ({ page }) => {
      test.setTimeout(60_000);
      await failOn(page, build.url(), view, STEEL, wood, 2);
      const seen = async (n: number) => {
        await expect(count(page), `${n} seen`).toHaveText(say(T.hint.seen, { n }));
        await expect(byTestId(page, 'hint-item')).toHaveCount(n);
        const [c, last] = [await box(page, 'hint-count'), (await byTestId(page, 'hint-item').last().boundingBox())!];
        expect(c.y, 'under the last one').toBeGreaterThanOrEqual(bottom(last) - 1);
        expect(await count(page).evaluate((e) => !!e.closest('[data-testid="hint-panel"]') && !e.closest('button'))).toBe(true);
        expect((await words(page, 'hint-panel')).split(say(T.hint.seen, { n })).length, 'said once').toBe(2);
      };
      await openFix(page, view);
      await pause(page, view);
      await press(page, view, 'fix-more');
      await seen(1);
      await pause(page, view);
      await press(page, view, 'hint-button');
      await seen(2);
      await expect(byTestId(page, 'hint-button')).toContainText(say(T.hint.left, { n: 2 }));
      if (view !== LAPTOP) return;
      // Folded and opened again, and after another level.
      await press(page, view, 'left-rail-toggle');
      await press(page, view, 'left-rail-toggle');
      await seen(2);
      await press(page, view, 'hint-toggle');
      await expect(count(page), 'hidden with them').toBeHidden();
    });
  });

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));
  test('AC-M23-88: with none left the button says so, as today; the count is "4 of 4 hints", and nothing about a next one', async ({ page }) => {
    await openLevelAs(page, build.url(), LAPTOP, STEEL, { seen: `demo,${STEEL}`, levels: { [STEEL]: savedRecord(0, null, null, 4) } });
    await expect(byTestId(page, 'hint-button')).toHaveText('No more hints');
    await expect(byTestId(page, 'hint-button')).toBeDisabled();
    await expect(count(page)).toHaveText(say(T.hint.seen, { n: 4 }));
    expect(await cutOffIn(page, 'hint-count')).toEqual([]);
    await press(page, LAPTOP, 'hint-toggle');
    await expect(byTestId(page, 'hint-button')).toHaveText('Show hints');
  });
});
