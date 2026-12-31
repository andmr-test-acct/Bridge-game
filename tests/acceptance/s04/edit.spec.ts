// Revised 2026-12-26 (S4: AC-M23-64 opens How hard once for All; the user agreed)
// Revised 2026-12-26 (S4: AC-M23-67 adds the disaster source and qualifies Estimate here; the user agreed)
import { expect, test, type Page } from '@playwright/test';
import { clickAt, design, editor, placeMember, toScreen, useTestBuild } from '../../support/game';
import { drawnVehicles } from '../../support/hook-m14b';
import { drawnStructure } from '../../support/hook-m14';
import { controlBoxes, cutOff, expectSame, IPAD_VIEW, LAPTOP, LAPTOP_SMALL } from '../m20/support/toolbar';
import { boot, list, menu, openRow, seed } from '../s01/ui';
import { recordWrites } from '../s02/storage';
import { card, choices, choose, customSave, d, enter, fixture, forces, key, open, press, recorded, scene, state, why } from './room';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
const estimate = async (page: Page) => {
  const tag = page.getByTestId('forces-source');
// Revised 2026-12-30 (S18: the label; the user agreed)
  await expect(tag).toHaveText('Without the disaster');
  await expect(tag).toHaveAccessibleName('Estimate, without the disaster.');
};
const moment = async (page: Page) => {
  const tag = page.getByTestId('forces-source');
  await expect(tag).toHaveText('Disaster moment');
  await expect(tag).toHaveCSS('border-top-style', 'solid');
  expect((await forces(page))?.source).toBe('disaster');
};

test('AC-S4-08: Edit after collapse opens the whole unscored bridge and Menu exits', async ({ page }) => {
  await scene(page, build.url());
  await card(page);
  await page.clock.runFor(550);
  await press(page, 'edit');
  expect((await design(page)).members).toHaveLength(24);
  await expect(d(page, 'dock')).toBeHidden();
  await expect(page.getByTestId('hud-cost')).toContainText(/5,?396/);
  // Revised 2026-12-30 (S20: Edit has Help; the user agreed)
  for (const id of ['hud-budget', 'hud-left', 'hint-button', 'result-panel', 'guide-card'])
    await expect(page.getByTestId(id)).toBeHidden();
  await expect(page.getByRole('button', { name: /Help me fix it|Hint/ })).toHaveCount(0);
  await expect(page.getByTestId('help-button')).toBeVisible();
  await expect(page.getByTestId('vehicle-picker')).toBeVisible();
  await expect(page.getByTestId('test-speed')).toBeVisible();
  await page.getByTestId('levels-button').click();
  await expect(page.getByTestId('main-menu')).toBeVisible();
});

for (const via of ['Escape', 'done-edit', 'back', 'Shake it!']) {
  test(`AC-S4-08: Edit via ${via} keeps changes and only Shake it starts a fresh quake`, async ({ page }) => {
    await scene(page, build.url());
    await press(page, 'strong');
    await press(page, 'edit');
    await page.keyboard.press('v');
    expect((await editor(page)).tool).toBe('select');
    await page.getByTestId('tool-build').click();
    await page.getByTestId('material-steel').click();
    await placeMember(page, { x: 0, y: 0 }, { x: 1, y: -1 });
    if (via === 'Escape') await page.keyboard.press('Escape');
    else if (via === 'Shake it!') {
      await page.getByTestId('test-speed').click();
      const button = page.getByTestId('test-start');
      await expect(button).toHaveAccessibleName('Shake it!');
      await button.click();
    } else await press(page, via);
    await page.clock.runFor(500);
    const s = await state(page);
    expect(s).toMatchObject({ strength: 'strong', tally: { pieces: 25 }, phase: via === 'Shake it!' ? 'shaking' : 'ready' });
    expect(Math.abs(s!.frame - (via === 'Shake it!' ? 30 : 0))).toBeLessThanOrEqual(2);
  });
}

test('AC-S4-08: Why replaces the result with one event explanation and Back restores the card', async ({ page }) => {
  await scene(page, build.url());
  await why(page);
  const panel = d(page, 'why-card');
  // Revised 2026-12-30 (S19, the user agreed): the figures name the disasters, not a piece.
  await expect(d(page, 'why-figures')).toHaveText(/^Severe earthquake\. \d+ of 24 pieces broke\./);
  await expect(panel).toContainText("The earthquake shook the ground under the supports while the bridge was carrying the car. A bridge that is fine for ordinary traffic can still break when the ground moves.");
  await expect(panel).not.toContainText(/try this|hint|help me fix|own weight|taller|lighter/i);
  await expect(panel.getByRole('list')).toHaveCount(0);
  await expect(d(page, 'see-it')).toHaveAccessibleName(/See it/);
  await press(page, 'back');
  await expect(d(page, 'card')).toBeVisible();
  await expect(panel).toBeHidden();
});

for (const last of ['hard', 'pull', 'all']) {
  test(`AC-S4-08: See it from ${last} picks M5 at the disaster moment without changing the saved view`, async ({ page }) => {
    await scene(page, build.url(), 'starter', last);
    const writes = await recordWrites(page);
    await why(page);
    const frame = await recorded(page, 215);
    await press(page, 'see-it');
    for (const id of ['dock', 'card', 'why-card', 'skip']) await expect(d(page, id)).toBeHidden();
    await moment(page);
    expect(await forces(page)).toMatchObject({ view: last === 'pull' ? 'pull' : 'hard', picked: { id: 'M5', kind: 'member' } });
    expect(await page.evaluate(k => localStorage.getItem(k), key)).toBe(last);
    expect(await writes()).not.toContain(key);
    const car = (await drawnVehicles(page))[0];
    expect(car.type).toBe('car');
    for (const [i, wheel] of frame.vehicles[0].wheels.entries()) {
      const point = await toScreen(page, wheel);
      expect(Math.abs(car.wheels[i].contact.x - point.x)).toBeLessThan(2);
    }
    await page.getByTestId('forces-hard').click();
    await moment(page);
    await expect(page.getByTestId('forces-text')).toContainText('The car is where it was at that moment.');
    const pieces = (await drawnStructure(page)).members;
    // At first break the first and third roads stay green. M2 is already above 60%.
    expect(pieces.find(m => m.id === 'M1')?.fill).toBe('#43a047');
    expect(pieces.find(m => m.id === 'M3')?.fill).toBe('#43a047');
    expect(pieces.find(m => m.id === 'M2')?.fill).toMatch(/^#(?:fbc02d|e53935)$/);
    await page.getByTestId('forces-pull').click();
    await moment(page);
    await page.getByTestId('forces-all').click();
    await estimate(page);
    await page.getByTestId('forces-hard').click();
    await moment(page);
    await page.getByTestId('tool-build').click();
    await page.getByTestId('material-steel').click();
    // Revised 2026-12-26 (joins two existing points: a loose piece can fold, and then Force Analysis measures nothing; the user agreed)
    await placeMember(page, { x: 0, y: -2 }, { x: 2, y: 0 });
    await estimate(page);
  });
}

for (const instant of [true, false]) for (const support of [true, false]) {
  const subject = support ? 'support' : 'piece';
  test(`AC-S4-08: ${instant ? 'first-instant estimate' : 'no-traffic moment'} for a ${subject}`, async ({ page }) => {
    if (support) {
      await open(page, build.url(), { ...customSave('l02', 'Soil', fixture(instant ? 'support-instant' : 'support')), [key]: 'hard' });
      await choose(page, 'Soil');
    } else await scene(page, build.url(), instant ? 'instant' : 'damaged');
    await why(page, 'extreme', false);
    const info = (await state(page))!.firstBreak!;
    expect(info.frame === 1).toBe(instant);
    expect(support ? info.anchor : info.piece).toBeTruthy();
    const explanation = /broke as the shaking began.*no disaster moment.*See it shows the estimate/i;
    if (instant) {
      const line = d(page, 'why-card').getByText(explanation).last();
      await expect(line).toBeVisible();
      expect((await line.boundingBox())!.y).toBeLessThan((await d(page, 'see-it').boundingBox())!.y);
    }
    await press(page, 'see-it');
    if (instant) {
      await estimate(page);
      expect((await forces(page))?.picked?.id ?? null).toBe(support ? null : 'M3');
      await expect(page.getByTestId('forces-panel')).not.toContainText(explanation);
    } else {
      await moment(page);
      await expect(page.getByTestId('forces-text')).toContainText('There was no traffic at that moment.');
      expect(await drawnVehicles(page)).toEqual([]);
    }
  });
}

async function widest(page: Page) {
  const picker = page.getByTestId('vehicle-picker');
  const longest = await picker.evaluate(e => [...(e as HTMLSelectElement).options].sort((a, b) => b.text.length - a.text.length)[0].value);
  await picker.selectOption(longest);
  if (!(await editor(page)).mirror) await page.getByTestId('mirror-toggle').click();
  await page.getByTestId('material-steel').click();
  await clickAt(page, { x: 0, y: 0 });
  await expect(page.getByTestId('cancel-placement')).toBeVisible();
  await expect(page.locator('.toolbar [data-testid^=material-]:visible')).toHaveCount(5);
  return controlBoxes(page);
}

for (const view of [IPAD_VIEW, LAPTOP_SMALL, LAPTOP]) {
  test.describe(view.name, () => {
    test.use({ viewport: view.size, hasTouch: view.touch });
    test(`AC-S4-08: ${view.name} widest Edit keeps Test geometry and only Shake it is purple`, async ({ page }) => {
      await boot(page, build.url(), seed([choices.arch]));
      await list(page);
      expect(await enter(page).isVisible(), 'Sandbox offers Destroy it (sandbox-destroy)').toBe(true);
      await openRow(page, 's1');
      const base = await widest(page);
      await page.getByTestId('cancel-placement').click();
      await menu(page);
      await list(page);
      await enter(page).click();
      await choose(page, 'Arch');
      await press(page, 'edit');
      const current = await widest(page);
      expect(current['test-start']).toBeDefined();
      expectSame(current, base, 'Edit');
      expect(await cutOff(page)).toEqual([]);
// Revised 2026-12-26 (S5: Call it is exclusive to Monster; the user agreed)
      await expect(page.getByTestId('test-start')).toHaveText(/Shake it!/);
      await expect(page.getByTestId('test-start')).not.toHaveAccessibleName('Call it! Call the monster');
      expect(await page.locator('.toolbar button:visible').evaluateAll(bs => bs.filter(b =>
        getComputedStyle(b).backgroundColor === 'rgb(90, 45, 130)').map(b => b.dataset.testid))).toEqual(['test-start']);
    });

    if (view !== LAPTOP) test(`AC-S4-08: ${view.name} stone Estimate fits all three views without increasing strip height`, async ({ page }) => {
      await boot(page, build.url(), seed([choices.arch]));
      await list(page);
      expect(await enter(page).isVisible(), 'Sandbox offers Destroy it (sandbox-destroy)').toBe(true);
      const heights = async (destroy: boolean) => {
        await page.getByTestId('analysis-toggle').click();
        const sizes = [];
        for (const mode of ['hard', 'pull', 'all']) {
          await page.getByTestId('forces-' + mode).click();
          const tag = page.getByTestId('forces-source');
          if (destroy) await estimate(page);
          else await expect(tag).toHaveText('Estimate');
          expect(await tag.evaluate(e => {
            const range = document.createRange();
            range.selectNodeContents(e);
            return range.getClientRects().length === 1 && e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1;
          })).toBe(true);
          const height = (await page.getByTestId('forces-panel').boundingBox())!.height;
          expect(height).toBeLessThanOrEqual(mode === 'all' ? 200 : 160);
          if (mode !== 'all') sizes.push(height);
          if (view.touch) for (const id of ['hard', 'pull', 'all', 'close']) {
            const box = (await page.getByTestId('forces-' + id).boundingBox())!;
            expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
          }
        }
        return sizes;
      };
      await openRow(page, 's1');
      const normal = await heights(false);
      await page.getByTestId('forces-close').click();
      await menu(page);
      await list(page);
      await enter(page).click();
      await choose(page, 'Arch');
      await press(page, 'edit');
      const sizes = await heights(true);
      expect(sizes).toEqual(normal);
      expect(sizes[0]).toBe(sizes[1]);
    });
  });
}
