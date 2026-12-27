// AC-S11-01 to 04: Destroy it's bottom row and top strip. Contract: support.ts and rules.test.ts.
import { expect, test, type Page } from '@playwright/test';
import { contrastRatio } from '../../../src/render/looks';
import { toScreen, useTestBuild } from '../../support/game';
import { grown, over, picture, plainly } from '../m23/support/toolbar-page';
import { card, d, press, scene, shake, state, step } from '../s04/room';
import { label, pick, read, start } from '../s05/browser';
import {
  boxes, boxOf, expectOrder, fills, hasArrow, isDark, isGrape, linesBetween, MONSTER_LINES, MONSTER_ROW, QUAKE_LINES, QUAKE_ROW, settle, type,
} from './support';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(30000));

for (const [width, height, touch] of [[1024, 768, true], [1280, 720, false]] as const) {
  test.describe(`${width}×${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: touch });
    test(`AC-S11-01: ${width}×${height}: the row's order, one thin line between groups and none within, for both disasters`, async ({ page }) => {
      await scene(page, build.url());
      await expectOrder(page, QUAKE_ROW);
      expect(await linesBetween(page, QUAKE_ROW), 'earthquake: lines between neighbours').toEqual(QUAKE_LINES);
      for (const id of ['aim', 'new-spot']) await expect(d(page, id)).toBeHidden();
      expect(await hasArrow(page, 'disaster')).toBe(true);
      await expect(d(page, 'disaster')).toHaveAccessibleName('Disaster: Earthquake');
      await pick(page);
      await expectOrder(page, MONSTER_ROW);
      expect(await linesBetween(page, MONSTER_ROW), 'monster: lines between neighbours').toEqual(MONSTER_LINES);
      expect(await hasArrow(page, 'disaster')).toBe(true);
      await expect(d(page, 'disaster')).toHaveAccessibleName('Disaster: Monster');
      await expect(d(page, 'disaster')).toContainText('Monster');
      await expect(d(page, 'disaster').locator('[aria-hidden=true]').first()).toBeVisible();
      await label(page);
    });
  });
}

test('AC-S11-02: one group named Aiming, exactly one chosen, Random named "Random spot"; a tap chooses Aim', async ({ page }) => {
  await start(page, build.url());
  const group = d(page, 'dock').getByRole('group', { name: 'Aiming' });
  await expect(group.getByRole('button')).toHaveText(['Aim', 'Random']);
  await expect(group.getByRole('button', { name: 'Random spot' })).toHaveAttribute('data-testid', 'destroy-new-spot');
  await expect(d(page, 'new-spot')).toHaveAttribute('aria-pressed', 'true');
  await expect(d(page, 'aim')).toHaveAttribute('aria-pressed', 'false');
  expect((await read(page)).spot.shown).toBe(false);
  const tap = await toScreen(page, { x: 3, y: 0 });
  await page.mouse.click(tap.x, tap.y);
  await expect(d(page, 'aim')).toHaveAttribute('aria-pressed', 'true');
  await expect(d(page, 'new-spot')).toHaveAttribute('aria-pressed', 'false');
});

test('AC-S11-02: the slider shows just above the pair, nothing in the row moves, and Random puts it away', async ({ page }) => {
  await start(page, build.url());
  const before = await boxes(page, MONSTER_ROW);
  await press(page, 'aim');
  const slider = await boxOf(page, 'aim-slider');
  const [aim, random] = await boxes(page, ['aim', 'new-spot']);
  expect(slider.y + slider.height, 'above the pair').toBeLessThanOrEqual(aim.y + 1);
  expect(slider.y + slider.height, 'just above').toBeGreaterThan(aim.y - 40);
  expect(slider.x, 'over the pair').toBeLessThan(random.x + random.width);
  expect(slider.x + slider.width).toBeGreaterThan(aim.x);
  const after = await boxes(page, MONSTER_ROW);
  for (const [i, b] of after.entries()) for (const k of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(b[k] - before[i][k]), `${MONSTER_ROW[i]} ${k}`).toBeLessThan(0.5);
  await press(page, 'aim');
  await expect(d(page, 'aim-slider')).toBeVisible();
  await press(page, 'new-spot');
  await expect(d(page, 'aim-slider')).toBeHidden();
  await expect(d(page, 'new-spot')).toHaveAttribute('aria-pressed', 'true');
  expect((await read(page)).spot).toMatchObject({ aiming: false, shown: false });
});

test('AC-S11-03: Reset is greyed but focusable until a call, and reads Reset on the card', async ({ page }) => {
  await scene(page, build.url());
  const reset = d(page, 'restore');
  const look = async () => {
    await settle(page);
    return picture(page, await boxOf(page, 'restore'));
  };
  await expect(reset).toHaveText('Reset');
  await expect(reset).toHaveAttribute('aria-disabled', 'true');
  expect(await reset.evaluate((b) => (b as HTMLButtonElement).disabled)).toBe(false);
  await reset.focus();
  await expect(reset).toBeFocused();
  const grey = await look();
  await reset.dispatchEvent('click');
  expect(await state(page)).toMatchObject({ phase: 'ready', frame: 0 });
  await shake(page);
  await step(page, 10);
  await expect(reset).not.toHaveAttribute('aria-disabled', 'true');
  expect((await look()).data, 'greyed looks different from ready').not.toEqual(grey.data);
  await press(page, 'restore');
  expect(await state(page)).toMatchObject({ phase: 'ready', frame: 0 });
  await expect(reset).toHaveAttribute('aria-disabled', 'true');
  await press(page, 'edit');
  await press(page, 'done-edit');
  await expect(reset).toHaveAttribute('aria-disabled', 'true');
  await card(page);
  await expect(d(page, 'card').getByRole('button').first()).toHaveText('Reset');
});

const chosen = async (page: Page) => (await fills(page)).filter((c) => isDark(c.fill)).map((c) => c.id);

for (const [width, height, touch] of [[1024, 768, true], [1280, 720, false]] as const) {
  test.describe(`look ${width}×${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: touch });
    test(`AC-S11-04: ${width}×${height}: pale buttons, no dark outline or lip; dark blocks for the choices; only the big button purple`, async ({ page }) => {
      await start(page, build.url());
      await settle(page);
      const all = await fills(page);
      expect(all.map((c) => c.id), 'fixture check').toEqual(expect.arrayContaining(['back', 'save-copy', 'menu', ...MONSTER_ROW]));
      expect(all.filter((c) => isDark(c.fill)).map((c) => c.id), 'dark blocks').toEqual(['severe', 'new-spot']);
      expect(all.filter((c) => isGrape(c.fill)).map((c) => c.id), 'solid purple').toEqual(['shake']);
      for (const c of all) {
        if (!['severe', 'new-spot', 'shake'].includes(c.id)) expect(contrastRatio(c.fill, '#ffffff'), `${c.id} is pale`).toBeLessThan(1.5);
        expect(c.borders.map((b) => over(b, c.fill)).filter(isDark), `${c.id}: no dark outline`).toEqual([]);
        for (const s of c.shadow.split(/,(?![^(]*\))/)) if (s !== 'none' && !s.includes('inset')) expect(isDark(over(s.match(/rgba?\([^)]*\)/)![0])), `${c.id}: no dark lip, ${s}`).toBe(false);
      }
      await press(page, 'extreme');
      await press(page, 'aim');
      await settle(page);
      expect(await chosen(page)).toEqual(['extreme', 'aim']);
    });

    test(`AC-S11-04: ${width}×${height}: Traffic has a switch, and the bridge's name a down arrow`, async ({ page }) => {
      await start(page, build.url());
      const traffic = d(page, 'traffic');
      await expect(traffic).toHaveText('Traffic');
      await expect(traffic).toHaveAccessibleName('Traffic');
      await expect(traffic).toHaveAttribute('aria-pressed', 'true');
      const shot = async () => {
        await settle(page);
        return picture(page, await boxOf(page, 'traffic'));
      };
      const on = await shot();
      await press(page, 'traffic');
      await expect(traffic).toHaveAttribute('aria-pressed', 'false');
      expect(plainly(on, await shot()), 'the switch shows its state at 3:1').toBeGreaterThan(70);
      expect(await hasArrow(page, 'bridge')).toBe(true);
      await shake(page);
      await step(page, 5);
      await expect(traffic).toBeDisabled();
    });

    test(`AC-S11-04: ${width}×${height}: the toolbar's text size and weight, and words of at least 11.5 px at 4.5:1`, async ({ page }) => {
      await start(page, build.url());
      const words = await page.evaluate(() => {
        const blend = (e: Element | null): number[] => {
          if (!e) return [255, 255, 255];
          const [r, g, b, a = 1] = (getComputedStyle(e).backgroundColor.match(/[\d.]+/g) ?? ['0', '0', '0', '0']).map(Number);
          return a === 1 ? [r, g, b] : blend(e.parentElement).map((c, i) => [r, g, b][i] * a + c * (1 - a));
        };
        const out: { text: string; colour: string; behind: number[]; size: number }[] = [];
        for (const bar of document.querySelectorAll('[data-testid=destroy-dock], [data-testid=destroy-top]')) {
          const walk = document.createTreeWalker(bar, NodeFilter.SHOW_TEXT);
          for (let n = walk.nextNode(); n; n = walk.nextNode()) {
            const e = n.parentElement!;
            if (!n.textContent!.trim() || !e.getClientRects().length || e.closest(':disabled, [aria-disabled=true]') || e.getBoundingClientRect().width <= 1.5) continue;
            const s = getComputedStyle(e);
            out.push({ text: n.textContent!.trim(), colour: s.color, behind: blend(e), size: parseFloat(s.fontSize) });
          }
        }
        return out;
      });
      expect(words.map((w) => w.text).join(' '), 'fixture check').toMatch(/Back.*Menu.*Strong.*Random.*Traffic/);
      for (const w of words) {
        const behind = `#${w.behind.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')}`;
        expect(w.size, `"${w.text}": its size`).toBeGreaterThanOrEqual(11.5);
        expect(contrastRatio(over(w.colour, behind), behind), `"${w.text}": its contrast`).toBeGreaterThanOrEqual(4.5);
      }
      const ours: Record<string, string[]> = {};
      for (const id of ['back', 'save-copy', 'menu', 'strong', 'aim', 'new-spot', 'traffic', 'edit', 'restore', 'shake']) ours[id] = await type(page, 'destroy-' + id);
      // The toolbar itself, on the same screen: Destroy it's Edit.
      await press(page, 'edit');
      const toolbar = await type(page, 'undo');
      const test_ = await type(page, 'test-start');
      for (const [id, value] of Object.entries(ours)) expect(value, id).toEqual(id === 'shake' ? test_ : toolbar);
    });

    test(`AC-S11-04: ${width}×${height}: the chosen ones and the keyboard focus show at 3:1, also in forced colours`, async ({ page }) => {
      await start(page, build.url());
      const shot = async (id: string) => {
        await settle(page);
        return picture(page, grown(await boxOf(page, id), 5));
      };
      for (const forced of ['none', 'active'] as const) {
        await page.emulateMedia({ forcedColors: forced });
        await press(page, 'severe');
        await press(page, 'new-spot');
        const [extreme, aim] = [await shot('extreme'), await shot('aim')];
        await press(page, 'extreme');
        await press(page, 'aim');
        expect(plainly(extreme, await shot('extreme')), `chosen strength, forced colours ${forced}`).toBeGreaterThan(150);
        expect(plainly(aim, await shot('aim')), `Aim chosen, forced colours ${forced}`).toBeGreaterThan(150);
        const on = await shot('traffic');
        await press(page, 'traffic');
        expect(plainly(on, await shot('traffic')), `Traffic's switch, forced colours ${forced}`).toBeGreaterThan(forced === 'none' ? 70 : 40);
        await press(page, 'traffic');
      }
      await page.emulateMedia({ forcedColors: 'none' });
      for (const id of ['strong', 'aim', 'traffic', 'edit', 'shake']) {
        const before = await shot(id);
        await page.keyboard.press('Shift'); // by keyboard, as :focus-visible wants
        await d(page, id).focus();
        expect(plainly(before, await picture(page, grown(await boxOf(page, id), 5))), `the focus on ${id}`).toBeGreaterThan(120);
      }
    });
  });
}
