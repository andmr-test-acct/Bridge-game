// M32: "What does this mean?" and the Help it opens (AC-M32-06, 08). Contract: support/page.ts. Which entry each failure has is
// lines.test.ts; here, that the link opens it, and that Close puts you back.
import { expect, test, type Page } from '@playwright/test';
import { openFix } from '../../support/explain';
import { byTestId, useTestBuild } from '../../support/game';
import { useDesign } from '../../support/loop';
import { openAt, runWith } from '../m17/support/panel';
import { contextOf, IPAD_VIEW, LAPTOP, press, type View } from '../m20/support/toolbar';
import { wrong } from './support/bridges';
import { expectLinkTouchable, save, toResultOn } from './support/page';

const build = useTestBuild();
const help = (page: Page) => byTestId(page, 'help');
const demos = (page: Page) => help(page).locator('[data-testid^="help-play-"]');

/** The "?" is large and bold, inside a round border (the button's own, a child's, or a pseudo-element's). */
async function expectBigCircled(page: Page, id: string): Promise<void> {
  const look = await byTestId(page, id).evaluate((button) => {
    const all = [button, ...button.querySelectorAll('*')];
    const mark = all.find((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.includes('?'))) ?? button;
    const circled = all.some((e) =>
      [null, '::before', '::after'].some((pseudo) => {
        const s = getComputedStyle(e, pseudo);
        if (pseudo && (s.content === 'none' || s.content === 'normal')) return false;
        const box = e.getBoundingClientRect();
        const [w, h] = pseudo ? [parseFloat(s.width), parseFloat(s.height)] : [box.width, box.height];
        const radius = parseFloat(s.borderTopLeftRadius) * (s.borderTopLeftRadius.endsWith('%') ? w / 100 : 1);
        const drawn = s.borderTopStyle !== 'none' && parseFloat(s.borderTopWidth) >= 1 && !/transparent|, 0\)$/.test(s.borderTopColor);
        return drawn && Math.abs(w - h) <= 2 && radius >= w / 2 - 1;
      }),
    );
    const s = getComputedStyle(mark);
    return { size: parseFloat(s.fontSize), weight: Number(s.fontWeight), circled };
  });
  expect(look.size, 'font size').toBeGreaterThanOrEqual(20);
  expect(look.weight, 'bold').toBeGreaterThanOrEqual(700);
  expect(look.circled, 'a round border').toBe(true);
}

/** Press the link; Help is on Reading the forces with this entry, and only it, outlined; then close it. */
async function follows(page: Page, view: View, link: string, entry: string, how: 'button' | 'Escape' = 'button'): Promise<void> {
  // By Force Analysis's label it's a small "?", read out in full.
  const mark = link === 'forces-source-help';
  await expect(byTestId(page, link), `${entry}: the link`).toHaveText(mark ? '?' : 'What does this mean?');
  await expect(byTestId(page, link)).toHaveAccessibleName('What does this mean?');
  if (mark) await expectBigCircled(page, link);
  if (view.touch) {
    await expectLinkTouchable(page, link);
    if (mark) expect((await byTestId(page, link).boundingBox())!.width, `${link} width`).toBeGreaterThanOrEqual(44);
  }
  await press(page, view, link);
  await expect(help(page)).toBeVisible();
  await expect(byTestId(page, 'help-forces')).toHaveAttribute('aria-pressed', 'true');
  const marked = help(page).locator('[data-testid="help-item"][data-marked="true"]');
  await expect(marked).toHaveCount(1);
  await expect(marked.locator('b').first()).toHaveText(entry);
  await expect(marked).toBeInViewport();
  const looks = (e: Element) => [getComputedStyle(e).outlineStyle, getComputedStyle(e).outlineWidth, getComputedStyle(e).borderTopWidth, getComputedStyle(e).borderTopColor, getComputedStyle(e).boxShadow].join(' ');
  const other = help(page).locator('[data-testid="help-item"]:not([data-marked])').first();
  expect(await marked.evaluate(looks), `${entry}: drawn with an outline`).not.toBe(await other.evaluate(looks));
  if (how === 'Escape') await page.keyboard.press('Escape');
  else await press(page, view, 'help-close');
  await expect(help(page)).toBeHidden();
}

/** Why, in Help me fix it. */
async function toWhy(page: Page, view: View, id: string): Promise<void> {
  await toResultOn(page, build.url(), view, id, wrong(id));
  await openFix(page);
  await press(page, view, 'fix-why');
}
const onWhy = async (page: Page) => {
  await expect(byTestId(page, 'fix-panel'), 'back where you were').toBeVisible();
  await expect(byTestId(page, 'fix-why')).toHaveAttribute('aria-pressed', 'true');
};

for (const view of [LAPTOP, IPAD_VIEW])
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M32-06: ${view.name}: from Why, a bent piece opens Long pieces bend, and Close is back on Why; no link on the other steps`, async ({ page }) => {
      await toResultOn(page, build.url(), view, 'wider-gap', wrong('wider-gap'));
      await openFix(page);
      await expect(byTestId(page, 'fix-help'), 'not on Try this').toBeHidden();
      await press(page, view, 'fix-why');
      await follows(page, view, 'fix-help', 'Long pieces bend');
      await onWhy(page);
      await follows(page, view, 'fix-help', 'Long pieces bend', 'Escape');
      await onWhy(page);
      await press(page, view, 'fix-where');
      await expect(byTestId(page, 'fix-help'), 'not on Where').toBeHidden();
    });

    test(`AC-M32-06: ${view.name}: Force Analysis: How hard?, Stretched or squeezed? and its label`, async ({ page }) => {
      await toResultOn(page, build.url(), view, 'wider-gap', wrong('wider-gap'));
      await press(page, view, 'result-see-forces');
      const stays = async (pressed: string) => {
        await expect(byTestId(page, 'forces-panel')).toBeVisible();
        await expect(byTestId(page, pressed)).toHaveAttribute('aria-pressed', 'true');
      };
      await follows(page, view, 'forces-help', 'How hard?');
      await stays('forces-hard');
      await follows(page, view, 'forces-source-help', 'Estimate or test?');
      await press(page, view, 'forces-pull');
      await follows(page, view, 'forces-help', 'Stretched or squeezed?');
      await stays('forces-pull');
      await press(page, view, 'forces-all');
      await expect(byTestId(page, 'forces-help'), 'no link for All the forces').toBeHidden();
      await follows(page, view, 'forces-source-help', 'Estimate or test?');
      await stays('forces-all');
    });
  });

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  for (const [id, entry] of [['the-canyon', 'Stretched or squeezed?'], ['first-crossing', 'This bridge can move']] as const)
    test(`AC-M32-06: from Why, ${id}’s failure opens ${entry}`, async ({ page }) => {
      await toWhy(page, LAPTOP, id);
      await follows(page, LAPTOP, 'fix-help', entry);
      await onWhy(page);
    });

  test('AC-M32-06: Force Analysis, a bridge that can move; the Help button still opens How to build', async ({ page }) => {
    await openAt(page, build.url(), 'cable-stays', save('cable-stays'));
    await useDesign(page, wrong('cable-stays'));
    await press(page, LAPTOP, 'analysis-toggle');
    await expect(byTestId(page, 'forces-title'), 'fixture check: it can move').toHaveText('This bridge can move, so nothing can be measured yet');
    await expect(byTestId(page, 'forces-source-help'), 'no label, so no link for it').toBeHidden();
    await follows(page, LAPTOP, 'forces-help', 'This bridge can move');
    await press(page, LAPTOP, 'forces-close');
    await press(page, LAPTOP, 'help-button');
    await expect(byTestId(page, 'help-build')).toHaveAttribute('aria-pressed', 'true');
    await expect(help(page).locator('[data-marked]'), 'nothing left outlined').toHaveCount(0);
    await press(page, LAPTOP, 'help-forces');
    await expect(help(page).locator('[data-marked]')).toHaveCount(0);
  });

  test('AC-M32-06: no link on Why for soft ground', async ({ page }) => {
    await toWhy(page, LAPTOP, 'soft-ground');
    await expect(byTestId(page, 'fix-text'), 'fixture check: Why is showing').not.toBeEmpty();
    await expect(byTestId(page, 'fix-help')).toBeHidden();
  });

  test('AC-M32-08: opened from Help me fix it, How to build has no demo buttons; from the Help button it has them', async ({ page }) => {
    await openAt(page, build.url(), 'wider-gap', save('wider-gap'));
    await press(page, LAPTOP, 'help-button');
    await expect(demos(page).first(), 'fixture check: the demos are there').toBeVisible();
    const all = await demos(page).count();
    await press(page, LAPTOP, 'help-close');
    await runWith(page, LAPTOP, wrong('wider-gap'));
    await openFix(page);
    await press(page, LAPTOP, 'fix-why');
    await press(page, LAPTOP, 'fix-help');
    await press(page, LAPTOP, 'help-build');
    await expect(help(page).locator('[data-testid="help-item"]').first(), 'fixture check: How to build').toBeVisible();
    await expect(demos(page)).toHaveCount(0);
    await press(page, LAPTOP, 'help-close');
    await press(page, LAPTOP, 'fix-close');
    await press(page, LAPTOP, 'result-back');
    await press(page, LAPTOP, 'help-button');
    await expect(demos(page)).toHaveCount(all);
  });
});
