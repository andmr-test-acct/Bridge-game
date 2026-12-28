import { openFreeBuild } from '../../support/free-build';
import { expect, test, type Page } from '@playwright/test';
import { fastForwardUntil } from '../../support/clock';
import { byTestId, cost, useTestBuild } from '../../support/game';
import { result, startLevel } from '../../support/loop';
import { barFaults, money } from '../m20/support/test-run';
import { FIRST, reference, STONE } from '../m22/support/saves';
import { boot, cleared, inBuild, menu, openHook, seed } from './ui';

const build = useTestBuild();
test.describe.configure({ timeout: 20_000 });

async function costAlone(page: Page) {
  const current = money(await cost(page));
  const hud = page.locator('.hud');
  await expect(byTestId(page, 'hud-cost')).toHaveText(current);
  for (const id of ['budget', 'bar', 'left', 'over-budget'])
    expect(await byTestId(page, 'hud-' + id).isVisible(), 'Named save still shows ' + id).toBe(false);
  await expect(hud).toHaveAttribute('aria-live', 'polite');
  for (const text of [await hud.innerText(), await hud.ariaSnapshot()]) {
    expect(text).toContain(current);
    expect(text).not.toMatch(/budget|left|remaining|\//i);
    expect(text.match(/\$[\d,]+/g)).toEqual([current]);
  }
}

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
// Revised 2026-12-27 (S12: free Build also shows cost alone; the user agreed)
test('AC-S1-16: named saves and free Build hide the budget, even over it and after undo', async ({ page }) => {
  await boot(page, build.url(), seed([{ budget: 1 }]), cleared);
  await openFreeBuild(page);
  await costAlone(page);
  await menu(page);
  await startLevel(page, 1);
  await expect(byTestId(page, 'hud-budget')).toHaveText('$2,750');
  await expect(byTestId(page, 'hud-bar')).toBeVisible();
  await openHook(page, 's1');
  await inBuild(page, 's1');
  await costAlone(page);
  const colour = await byTestId(page, 'hud-cost').evaluate(e => getComputedStyle(e).color);
  await byTestId(page, 'lay-road').click();
  expect(await cost(page)).toBeGreaterThan(1);
  await costAlone(page);
  await expect(byTestId(page, 'hud-cost')).toHaveCSS('color', colour);
  await byTestId(page, 'undo').click();
  expect(await cost(page)).toBe(0);
  await costAlone(page);
});

for (const id of [FIRST, STONE]) {
  test(`AC-S1-16: ${id} materials, vehicle and cost through Test and results without campaign rewards`, async ({ page }) => {
    const name = 'My crossing';
    await boot(page, build.url(), seed([{ name, levelId: id, design: id === FIRST ? reference(id) : undefined, budget: 1 }]));
    await openHook(page, 's1');
    await inBuild(page, 's1');
    await expect(byTestId(page, 'level-title')).toHaveText(name);
    await expect(byTestId(page, 'levels-button')).toHaveText('Menu');
    for (const material of ['road', 'wood', 'steel', 'cable']) await expect(byTestId(page, 'material-' + material)).toBeEnabled();
    expect(await byTestId(page, 'material-masonry').isVisible()).toBe(id === STONE);
    await expect(byTestId(page, 'hint-button')).toBeHidden();
    const picker = byTestId(page, 'vehicle-picker');
    await picker.selectOption(id === FIRST ? 'car' : 'truck');
    const chosen = await picker.inputValue();
    const spent = await cost(page);
    await byTestId(page, 'test-start').click();
    await expect(picker).toBeHidden();
    await expect(picker).toBeDisabled();
    expect(await barFaults(page)).toEqual([]);
    const panel = byTestId(page, 'result-panel');
    await fastForwardUntil(page, () => panel.isVisible(), 30_000);
    await expect(panel).toBeVisible();
    expect((await result(page))?.passed).toBe(id === FIRST);
    await expect(byTestId(page, 'result-level')).toHaveText(name);
    await expect(byTestId(page, 'result-status')).toHaveText(id === FIRST ? 'Passed!' : 'Not passed');
    await expect(byTestId(page, 'result-cost')).toHaveText('Cost ' + money(spent));
    for (const part of ['stars', 'next', 'best', 'about-bridge', 'bridge-book', 'hints', 'pack-opened', 'thresholds'])
      await expect(byTestId(page, 'result-' + part)).toBeHidden();
    expect(await panel.ariaSnapshot()).not.toMatch(/budget|stars?|new best|next level|hint|guide|unlock/i);
    await byTestId(page, 'result-back').click();
    await expect(picker).toHaveValue(chosen);
    await costAlone(page);
    await menu(page);
  });
}
