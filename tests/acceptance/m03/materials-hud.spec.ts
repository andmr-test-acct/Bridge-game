// M3 acceptance: material selection, HUD and changing a member's material.
import { expect, test } from '@playwright/test';
import { byTestId, clickAt, cost, design, editor, loadFixture, openLevel, placeMember, useTestBuild } from '../../support/game';

const build = useTestBuild();
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

test('AC-M3-09: only the level’s materials can be selected; others show as Locked', async ({ page }) => {
  await openLevel(page, build.url());
  for (const id of ['road', 'wood']) {
    await expect(byTestId(page, `material-${id}`)).toBeEnabled();
    await byTestId(page, `material-${id}`).click();
    expect((await editor(page)).material).toBe(id);
  }
  for (const id of ['steel', 'cable']) {
    const btn = byTestId(page, `material-${id}`);
    await expect(btn).toBeDisabled();
    await expect(btn).toHaveAttribute('title', /Locked/);
    await btn.click({ force: true });
    expect((await editor(page)).material).toBe('wood');
  }
});

test('AC-M3-11: the HUD shows cost, budget and member count, updating after every edit', async ({ page }) => {
  await openLevel(page, build.url());
  await expect(byTestId(page, 'hud-budget')).toHaveText(money(1000));
  await expect(byTestId(page, 'hud-cost')).toHaveText(money(0));
  await expect(byTestId(page, 'hud-members')).toHaveText('0');

  await byTestId(page, 'material-road').click();
  await placeMember(page, { x: 0, y: 0 }, { x: 2, y: 0 });
  const c = await cost(page);
  expect(c).toBeGreaterThan(0);
  await expect(byTestId(page, 'hud-cost')).toHaveText(money(c));
  await expect(byTestId(page, 'hud-members')).toHaveText('1');

  await page.keyboard.press('Control+z');
  await expect(byTestId(page, 'hud-cost')).toHaveText(money(0));
  await expect(byTestId(page, 'hud-members')).toHaveText('0');
  await expect(byTestId(page, 'hud-over-budget')).toBeHidden();
});

test('AC-M3-11: over budget, the cost turns red and says "Over by"', async ({ page }) => {
  const level = { ...loadFixture('levels/m3-builder.json'), budget: 1 };
  await openLevel(page, build.url(), level);
  await byTestId(page, 'material-road').click();
  await placeMember(page, { x: 0, y: 0 }, { x: 2, y: 0 });

  await expect(byTestId(page, 'hud-over-budget')).toBeVisible();
  await expect(byTestId(page, 'hud-over-budget')).toHaveText(/^Over by \$/); // M23 revision (AC-M23-87)
  const colour = await byTestId(page, 'hud-cost').evaluate((el) => getComputedStyle(el).color);
  const [r, g, b] = (colour.match(/\d+/g) ?? []).map(Number);
  expect(r, `cost colour ${colour} should be red`).toBeGreaterThanOrEqual(170);
  expect(g).toBeLessThanOrEqual(100);
  expect(b).toBeLessThanOrEqual(100);
});

test('AC-M3-12: changing a selected member’s material updates it and the cost', async ({ page }) => {
  await openLevel(page, build.url());
  await byTestId(page, 'material-wood').click();
  await placeMember(page, { x: 0, y: 0 }, { x: 2, y: 0 });
  const woodCost = await cost(page);

  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 1, y: 0 }); // middle of the member
  const sel = (await editor(page)).selection;
  expect(sel?.kind).toBe('member');

  await byTestId(page, 'material-road').click();
  const d = await design(page);
  expect(d.members[0].material).toBe('road');
  const roadCost = await cost(page);
  expect(roadCost).not.toBe(woodCost);
  await expect(byTestId(page, 'hud-cost')).toHaveText(money(roadCost));
});

test('AC-M3-12: a change that would exceed the new material’s max length is rejected with a message', async ({ page }) => {
  const level = { ...loadFixture('levels/m3-builder.json'), materials: ['road', 'wood', 'steel'] };
  await openLevel(page, build.url(), level);
  await byTestId(page, 'material-steel').click();
  await placeMember(page, { x: 0, y: 0 }, { x: 3, y: 0 }); // 3 m: fine for steel (max 4 m)
  expect((await design(page)).members).toHaveLength(1);

  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 1.5, y: 0 });
  await byTestId(page, 'material-wood').click(); // wood max 2 m

  expect((await design(page)).members[0].material).toBe('steel');
  await expect(byTestId(page, 'message')).toBeVisible();
  await expect(byTestId(page, 'message')).toContainText('Max length');
});
