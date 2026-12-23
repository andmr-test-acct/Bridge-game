// M20a acceptance: the budget and its bar in the toolbar (AC-M20-21, the browser half; the words' logic is hud-model.test.ts).
//
// Contract: "hud-cost", "hud-budget", "hud-members" and "hud-over-budget" as before; "hud-left" ("$929 left"); "hud-bar", hidden from screen
// readers, whose first child is the filled part.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, cost, placeMember, useTestBuild } from '../../support/game';
import { pierTapAreas } from '../../support/hook-m16';
import { bundledLevelJson } from '../../support/level-by-id';
import { useDesign } from '../../support/loop';
import { ALL_VIEWS, bottom, contextOf, controlBoxes, LAPTOP, MAIN_VIEWS, openToolbar, overBudgetDesign } from './support/toolbar';

const build = useTestBuild();
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

/** How much of the bar is filled, 0 to 1, as drawn inside its outline. */
const filled = (page: Page) =>
  byTestId(page, 'hud-bar').evaluate((bar) => {
    const s = getComputedStyle(bar);
    const inner = bar.getBoundingClientRect().width - parseFloat(s.borderLeftWidth) - parseFloat(s.borderRightWidth);
    return bar.firstElementChild!.getBoundingClientRect().width / inner;
  });
const fillLook = (page: Page) =>
  byTestId(page, 'hud-bar').evaluate((bar) => {
    const s = getComputedStyle(bar.firstElementChild!);
    return { colour: s.backgroundColor, image: s.backgroundImage };
  });

/** The budget says this, within budget. */
async function expectWithin(page: Page, spent: number, budget: number, members: number) {
  await expect(byTestId(page, 'hud-cost')).toHaveText(money(spent));
  await expect(byTestId(page, 'hud-budget')).toHaveText(money(budget));
  await expect(byTestId(page, 'hud-left')).toHaveText(`${money(budget - spent)} left`);
  await expect(byTestId(page, 'hud-members')).toHaveText(String(members));
  await expect(byTestId(page, 'hud-over-budget')).toBeHidden();
  expect(await filled(page)).toBeCloseTo(spent / budget, 2);
}

for (const view of MAIN_VIEWS) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M20-21: ${view.name}: the cost, what’s left and the bar follow every edit, undo and pier`, async ({ page }) => {
      await openToolbar(page, build.url(), 'river-crossing');
      await expectWithin(page, 0, 8800, 0);
      await expect(page.locator('.hud')).toContainText('0 members');
      await byTestId(page, 'material-road').click();
      await placeMember(page, { x: 0, y: 0 }, { x: 2, y: 0 });
      const one = await cost(page);
      expect(one).toBeGreaterThan(0);
      await expectWithin(page, one, 8800, 1);
      await expect(page.locator('.hud')).toContainText(/1 member(?!s)/);
      await expect(byTestId(page, 'hud-cost')).toHaveCSS('font-weight', /^[6-9]00$/);
      expect((await fillLook(page)).colour, 'the bar is grape').toBe('rgb(90, 45, 130)');
      await byTestId(page, 'undo').click();
      await expectWithin(page, 0, 8800, 0);

      await useDesign(page, { schemaVersion: 1, joints: [], members: [], piers: ['P1'] });
      const pier = await cost(page);
      expect(pier, 'fixture check: a pier was bought').toBeGreaterThan(500);
      await expectWithin(page, pier, 8800, 0);
    });

    test(`AC-M20-21: ${view.name}: over budget, the bar is full and striped, the cost is red and the words say by how much`, async ({ page }) => {
      await openToolbar(page, build.url(), 'river-crossing');
      await useDesign(page, overBudgetDesign());
      const spent = await cost(page);
      expect(spent, 'fixture check: over budget').toBeGreaterThan(8800);
      await expect(byTestId(page, 'hud-cost')).toHaveText(money(spent));
      await expect(byTestId(page, 'hud-cost')).toHaveCSS('color', 'rgb(179, 38, 30)');
      await expect(byTestId(page, 'hud-over-budget')).toHaveText(`Over budget by ${money(spent - 8800)}`);
      await expect(byTestId(page, 'hud-left')).toBeHidden();
      expect(await filled(page)).toBeCloseTo(1, 2);
      const look = await fillLook(page);
      expect(look.image, 'stripes').toMatch(/gradient/);
      expect(look.image).toContain('rgb(179, 38, 30)');
      expect(look.image).toContain('rgb(255, 255, 255)');
      await useDesign(page, bundledLevelJson('river-crossing').reference);
      await expect(byTestId(page, 'hud-over-budget')).toBeHidden();
      expect((await fillLook(page)).image, 'no stripes within budget').toBe('none');
    });
  });
}

for (const view of ALL_VIEWS) {
  test.describe(`${view.name}, room`, () => {
    test.use(contextOf(view));
    test(`AC-M20-21: ${view.name}: at least 8 px under Test${view.tall && view.touch ? ', and at least 3 px clear between the bar and the words under it' : ''}`, async ({ page }) => {
      await openToolbar(page, build.url(), 'river-crossing');
      for (const state of ['within', 'over'] as const) {
        await useDesign(page, state === 'over' ? overBudgetDesign() : bundledLevelJson('river-crossing').reference);
        const words = byTestId(page, state === 'over' ? 'hud-over-budget' : 'hud-left');
        await expect(words).toBeVisible();
        const test_ = (await controlBoxes(page))['test-start'];
        const tops = await page.locator('.hud').evaluate((hud) => [...hud.querySelectorAll('*')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 1.5 && r.height > 1.5).map((r) => r.top));
        expect(tops.length, 'fixture check').toBeGreaterThan(3);
        expect(Math.min(...tops) - bottom(test_), `${state} budget: the space under Test`).toBeGreaterThanOrEqual(8);

        const bar = (await byTestId(page, 'hud-bar').boundingBox())!;
        const box = (await words.boundingBox())!;
        if (view.size.width < 1200) {
          expect(box.y, 'the words are under the bar').toBeGreaterThanOrEqual(bottom(bar));
          // The gap is measured to the drawn letters: the line's own empty space above them doesn't look like a gap.
          const ink = await words.evaluate((e) => {
            const mark = document.createElement('span');
            mark.style.cssText = 'display:inline-block;width:0;height:0';
            e.append(mark);
            const baseline = mark.getBoundingClientRect().bottom;
            mark.remove();
            const ctx = document.createElement('canvas').getContext('2d')!;
            const s = getComputedStyle(e);
            ctx.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
            return baseline - ctx.measureText(e.textContent!).actualBoundingBoxAscent;
          });
          expect(ink - bottom(bar), `${state} budget: clear space under the bar`).toBeGreaterThanOrEqual(3);
        } else {
          expect(bottom(box), 'on a wide screen the words are over the bar').toBeLessThanOrEqual(bar.y + 1);
        }
      }
    });
  });
}

test.describe('screen readers', () => {
  test.use(contextOf(LAPTOP));
  test('AC-M20-21: they hear “Cost” before the figure and polite changes, and not the bar', async ({ page }) => {
    await openToolbar(page, build.url(), 'river-crossing');
    await expect(page.locator('.hud')).toHaveAttribute('aria-live', 'polite');
    await expect(page.locator('.hud')).toContainText(/Cost\s*\$0/);
    await expect(byTestId(page, 'hud-bar')).toHaveAttribute('aria-hidden', 'true');
  });

  test('AC-M20-21: buying a pier with a click, and selling it, changes the budget at once', async ({ page }) => {
    await openToolbar(page, build.url(), 'river-crossing');
    // The middle of P1's own tap area (AC-M16-11), below the build area.
    await expect.poll(async () => (await pierTapAreas(page)).length).toBeGreaterThan(0);
    const r = (await pierTapAreas(page)).find((x) => x.id === 'P1')!.rects[0];
    const spot = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
    await page.mouse.click(spot.x, spot.y);
    const spent = await cost(page);
    expect(spent, 'fixture check: bought').toBeGreaterThan(500);
    await expectWithin(page, spent, 8800, 0);
    await byTestId(page, 'tool-erase').click();
    await page.mouse.click(spot.x, spot.y);
    expect(await cost(page), 'fixture check: sold').toBe(0);
    await expectWithin(page, 0, 8800, 0);
  });
});
