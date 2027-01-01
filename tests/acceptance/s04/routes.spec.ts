import { expect, test } from '@playwright/test';
import { design, level, placeMember, useTestBuild } from '../../support/game';
import { drawnVehicles } from '../../support/hook-m14b';
import { screen } from '../../support/loop';
import { GROUP_HEADINGS, openMyBridges, openReadyMade } from '../../support/my-bridges';
import { saveKey } from '../m22/support/saves';
import { boot, cleared, INDEX, list, raw, reload, saved, seed, snapshot } from '../s01/ui';
import { recordWrites } from '../s02/storage';
import { choices, choose, d, enter, open, press, scene, shake, state, step } from './room';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });

test('AC-S4-01: third choice explains the shake and opens a waiting temporary starter', async ({ page }) => {
  await boot(page, build.url(), seed(), cleared);
  await list(page);
  // Revised 2026-12-27 (new door subtitles; the user agreed)
  // Revised 2026-12-28 (S13; the user agreed)
  // Revised 2026-12-29 (M27 slice B): no Destroy it door, so no line about the disasters here.
  await enter(page).click();
  expect(await screen(page)).toBe('destroy');
  await expect(d(page, 'top')).toContainText('Temporary copy');
  // Revised 2026-12-26 (S7a: the starter's top bar gains Save a copy, AC-S7-03; the user agreed)
  // Revised 2026-12-30 (S20: Destroy it's top bar gains Help before Menu; the user agreed)
  await expect(d(page, 'top').getByRole('button')).toHaveText([/Back/, /Starter bridge/, /Save a copy/, /Help/, /Menu/]);
  const car = await drawnVehicles(page);
  expect(car.map(v => v.type)).toEqual(['car']);
  await page.clock.runFor(1200);
  expect(await drawnVehicles(page)).toEqual(car);
  expect(await state(page)).toMatchObject({ bridge: { kind: 'starter' }, phase: 'ready', frame: 0, traffic: true, strength: 'severe', tally: { pieces: 24 } });
});

for (const route of ['Back', 'Escape', 'browser Back', 'Back without history']) {
  test(`AC-S4-01: ${route} closes one layer and returns focus to Destroy it`, async ({ page }) => {
    if (route.endsWith('without history')) await page.addInitScript(() => {
      history.pushState = () => {};
      history.back = () => {};
    });
    await open(page, build.url());
    const leave = async () => {
      if (route === 'Escape') await page.keyboard.press('Escape');
      else if (route === 'browser Back') await page.goBack();
      else await press(page, 'back');
    };
    await press(page, 'edit');
    await expect(d(page, 'done-edit')).toBeVisible();
    await leave();
    await expect(d(page, 'dock')).toBeVisible();
    await press(page, 'bridge');
    await leave();
    await expect(d(page, 'shelf')).toBeHidden();
    await shake(page);
    await step(page, 600);
    await expect(d(page, 'skip')).toBeVisible();
    await page.clock.runFor(900);
    await leave();
    await expect(d(page, 'card')).toBeVisible();
    await page.clock.runFor(550);
    await leave();
    await expect(d(page, 'dock')).toBeVisible();
    await leave();
    await expect(enter(page)).toBeFocused();
  });
}

test('AC-S4-01: ten open, shake and leave cycles dispose the run and Menu exits directly', async ({ page }) => {
  await open(page, build.url());
  for (let i = 0; i < 10; i++) {
    if (i) await enter(page).click();
    expect(await state(page)).toMatchObject({ frame: 0, phase: 'ready', replaying: false });
    await shake(page);
    await step(page, 90);
    await press(page, 'back');
    await expect(enter(page)).toBeFocused();
    await page.clock.fastForward(12000);
    expect(await state(page)).toBeNull();
    await expect(d(page, 'room')).toHaveCount(0);
    await expect(page.getByTestId('celebration')).toHaveCount(0);
  }
  await enter(page).click();
  await press(page, 'menu');
  await expect(page.getByTestId('main-menu')).toBeVisible();
});

// Revised 2026-12-29 (S15: five ready-made shelf choices; the user agreed)
test('AC-S4-02: the empty shelf omits campaign and free build and explains how to add bridges', async ({ page }) => {
  await open(page, build.url());
  await press(page, 'bridge');
  const shelf = d(page, 'shelf');
  await openReadyMade(page); // Revised 2027-01-01 (the user agreed)
  await expect(shelf.getByRole('button').and(page.locator(`:not(${GROUP_HEADINGS})`)).filter({ hasNotText: /Cancel|Back|Close/ })).toHaveText([/Starter bridge/, /The mantis/, /Low rider/, /The cricket/, /Two towers/]);
  // Revised 2027-01-01 (M37; the user agreed): saved bridges, and the words for none, are inside My bridges; the group headings aren't bridges.
  await openMyBridges(page);
  await expect(shelf).toContainText('Bridges you save appear here.'); // M34 revision
});

// Revised 2026-12-29 (S15: five ready-made shelf choices; the user agreed)
test('AC-S4-02: newest first, unreadable and newer omitted with counts, Cancel and Escape preserve selection', async ({ page }) => {
  const data = seed([choices.arch, choices.crossing, { name: 'Bad' }, { name: 'Future' }]);
  data[saveKey('s3')] = '{';
  data[saveKey('s4')] = '{"version":2}';
  await open(page, build.url(), data);
  await press(page, 'extreme');
  await press(page, 'bridge');
  const shelf = d(page, 'shelf');
  await openReadyMade(page); // Revised 2027-01-01 (the user agreed)
  await expect(shelf.getByRole('button').and(page.locator(`:not(${GROUP_HEADINGS})`)).filter({ hasNotText: /Cancel|Back|Close/ })).toHaveText([/Starter bridge/, /The mantis/, /Low rider/, /The cricket/, /Two towers/]);
  // Revised 2026-12-26 (these saves have the same time, so they come in AC-S2-04's order, by ID; the user agreed)
  await openMyBridges(page); // Revised 2027-01-01 (M37; the user agreed)
  await expect(shelf.getByRole('button').and(page.locator(`:not(${GROUP_HEADINGS})`)).filter({ hasNotText: /Cancel|Back|Close/ })).toHaveText([/Arch/, /Little bridge/]);
  await expect(shelf).toContainText(/can.t be read/i);
  await expect(shelf).toContainText(/newer version/i);
  await expect(shelf).toContainText(/\b2\b|\b1\b.*\b1\b/);
  await shelf.getByRole('button', { name: /Little bridge/ }).click();
  for (const exit of ['cancel', 'escape']) {
    await press(page, 'bridge');
    if (exit === 'cancel') await shelf.getByRole('button', { name: /Cancel/i }).click();
    else await page.keyboard.press('Escape');
    expect(await state(page)).toMatchObject({ bridge: { kind: 'save', saveId: 's2' }, strength: 'extreme' });
  }
  expect((await drawnVehicles(page))[0].type).toBe('car');
  await press(page, 'edit');
  expect((await level(page)).anchors.find(a => a.id === 'A2')?.x).toBe(8);
});

test('AC-S4-02: a saved vehicle and deliberate edits persist, shaking never saves damage', async ({ page }) => {
  await open(page, build.url(), seed([choices.damaged]));
  const log = await recordWrites(page);
  await choose(page, choices.damaged.name);
  const before = await raw(page, 's1');
  await shake(page);
  await step(page, 750);
  expect((await state(page))?.tally.broken).toBeGreaterThan(0);
  expect(await raw(page, 's1')).toBe(before);
  await page.clock.runFor(550);
  await press(page, 'restore');
  await press(page, 'edit');
  await page.getByTestId('vehicle-picker').selectOption('truck');
  await page.getByTestId('material-steel').click();
  await placeMember(page, { x: 0, y: 0 }, { x: 1, y: -1 });
  expect((await saved(page)).design.members).toHaveLength(choices.damaged.design.members.length + 1);
  await press(page, 'done-edit');
  await press(page, 'back');
  await enter(page).click();
  await choose(page, choices.damaged.name);
  expect((await drawnVehicles(page))[0].type).toBe('truck');
  expect((await log()).filter(k => !k.startsWith('bridge-game.sandbox.'))).toEqual([]);
});

for (const mode of ['refused', 'read-only']) {
  test(`AC-S4-02: ${mode} save keeps the readable record and explains the problem`, async ({ page }) => {
    const data = seed([choices.cut]);
    if (mode === 'read-only') data[INDEX] = '{"version":2}';
    await open(page, build.url(), data);
    await choose(page, choices.cut.name);
    await press(page, 'edit');
    if (mode === 'refused') await page.evaluate(() => { sessionStorage.fault = 'write'; });
    const before = await snapshot(page);
    await page.getByTestId('lay-road').click();
    await expect(page.getByText(mode === 'refused' ? /Storage is blocked or full/ : /newer version.*read.only/i).first()).toBeVisible();
    expect(await snapshot(page)).toEqual(before);
  });
}

for (const exit of ['leave', 'reload']) {
  test(`AC-S4-02: starter edits survive Put it back but disappear on ${exit}`, async ({ page }) => {
    await scene(page, build.url());
    const before = await snapshot(page);
    await press(page, 'edit');
    await page.getByTestId('material-steel').click();
    await placeMember(page, { x: 0, y: 0 }, { x: 1, y: -1 });
    expect((await design(page)).members).toHaveLength(25);
    await press(page, 'done-edit');
    await shake(page);
    await step(page, 30);
    await press(page, 'restore');
    expect((await state(page))?.tally.pieces).toBe(25);
    if (exit === 'leave') {
      await press(page, 'back');
      // Revised 2026-12-26 (S7a: leaving an edited starter asks first, so press Leave; the user agreed)
      await press(page, 'leave-go');
    }
    else { await reload(page); await list(page); }
    await enter(page).click();
    expect((await state(page))?.tally.pieces).toBe(24);
    expect(await snapshot(page)).toEqual(before);
  });
}

test('AC-S4-02: no budget, rewards, guidance or unlocks appear while choosing, shaking or reviewing', async ({ page }) => {
  await scene(page, build.url(), 'crossing');
  for (const at of ['ready', 'shelf', 'shaking', 'end']) {
    if (at === 'shelf') await press(page, 'bridge');
    if (at === 'shaking') {
      await page.keyboard.press('Escape');
      await shake(page, 'extreme');
      await step(page, 90);
    }
    if (at === 'end') await step(page, 700);
    const tree = await page.locator('body').ariaSnapshot();
    expect(tree, at).not.toMatch(/budget|cost limit|\bstars?\b|badge|unlock|guide card|hint|help me fix it/i);
    for (const id of ['hud-budget', 'guide-card', 'hint-button', 'result-panel', 'intro-panel'])
      await expect(page.getByTestId(id)).toBeHidden();
  }
});
