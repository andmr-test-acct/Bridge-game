// AC-S6-04 (and the parts of AC-S6-03 that need the screen): Carry on. Contract: see ./support.ts.
import { expect, test, type Page } from '@playwright/test';
import { drawnVehicles } from '../../support/hook-m14b';
import { screen } from '../../support/loop';
import { PROGRESS_KEY } from '../../support/m18-packs';
import { action, back, boot, cleared, confirmDelete, entry, inBuild, INDEX, list, nameBox, reload, row, snapshot } from '../s01/ui';
import { recordWrites } from '../s02/storage';
import {
  atSandbox, box, click, tap, buildDoor, carry, choose, destroyBack, destroyDoor, destroyFrom, destroyState, FIRST, heading, KEY,
  lastRecord, levelDesign, LONG, openACopy, openOf, picture, record, reEnter, reference, seedSaves, STONE, toMenu, useTestBuild,
} from './support';
import { pressBuildIt } from '../../support/free-build'; // Revised 2026-12-29 (S14)

const build = useTestBuild();
test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true, deviceScaleFactor: 1 });

const two = () => seedSaves([
  { name: 'Arch', levelId: STONE, design: reference(STONE) },
  { name: 'Plank', design: reference(FIRST), vehicle: 'truck' },
]);
const withRecord = (value: string, data = two()) => ({ ...data, [KEY]: value });

/** Open a saved bridge in Build from its row and come back to the Sandbox screen. */
async function visit(page: Page, id: string) {
  await openOf(page, id).click();
  await inBuild(page, id);
  await reEnter(page);
}

async function start(page: Page, data = two()) {
  await boot(page, build.url(), data, cleared);
  await list(page);
}

test('AC-S6-04: Carry on is absent on a first visit', async ({ page }) => {
  await start(page);
  await expect(carry(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Carry on/ })).toHaveCount(0);
  await visit(page, 's1');
  await expect(carry(page), 'fixture check: it appears once you have opened a save').toHaveCount(1);
});

test('AC-S6-04: Carry on sits at the top right, in the top bar with Back and the heading', async ({ page }) => {
  await start(page);
  await visit(page, 's1');
  const top = await box(back(page));
  const title = await box(heading(page));
  const button = await box(carry(page));
  const door = await box(destroyDoor(page));
  expect(button.x).toBeGreaterThan(title.x + title.width - 1);
  expect(button.y).toBeLessThan(top.y + top.height);
  expect(button.y + button.height).toBeGreaterThan(top.y);
  expect(button.y + button.height).toBeLessThanOrEqual(door.y + 1);
  expect(button.x + button.width).toBeGreaterThan(door.x + door.width / 2);
});

test('AC-S6-04: the top bar keeps its height when Carry on appears', async ({ page }) => {
  await start(page);
  const before = await box(buildDoor(page));
  await visit(page, 's1');
  await expect(carry(page)).toBeVisible();
  expect(Math.abs((await box(buildDoor(page))).y - before.y)).toBeLessThanOrEqual(1);
});

test('AC-S6-04: after Build it, Carry on is hidden', async ({ page }) => {
  await start(page);
  await visit(page, 's1');
  await expect(carry(page)).toBeVisible();
  await pressBuildIt(page); // Revised 2026-12-29 (S14): by way of the chooser
  await reEnter(page);
  await expect(carry(page)).toHaveCount(0);
});

for (const [route, go] of [['the Destroy it door', destroyDoor], ['the starter row', openACopy]] as const) {
  test(`AC-S6-04: after opening the starter by ${route}, Carry on is hidden`, async ({ page }) => {
    await start(page);
    await visit(page, 's1');
    await expect(carry(page)).toBeVisible();
    await click(go(page));
    await destroyBack(page);
    await expect(carry(page)).toHaveCount(0);
  });
}

for (const [what, value] of [['that is not JSON', '{nope'], ['from a newer version', JSON.stringify({ version: 2, kind: 'save', saveId: 's1', mode: 'build' })]] as const) {
  test(`AC-S6-04: with a record ${what}, Carry on is hidden and the record is left alone`, async ({ page }) => {
    await start(page, withRecord(value));
    await expect(openACopy(page), 'fixture check: the landing is up').toBeVisible();
    await expect(carry(page)).toHaveCount(0);
    expect(await page.evaluate(k => localStorage.getItem(k), KEY)).toBe(value);
    await visit(page, 's1');
    await expect(carry(page), 'fixture check: your next bridge is offered').toBeVisible();
  });
}

for (const [mode, label] of [['build', 'Carry on building'], ['destroy', 'Carry on destroying']] as const) {
  test(`AC-S6-04: "${label}" names the bridge and its level in one button with its picture`, async ({ page }) => {
    await start(page, withRecord(record('s1', mode)));
    const button = carry(page);
    await expect(button).toContainText(label);
    await expect(button).toContainText('Arch');
    await expect(button).toContainText('Stone arch');
    await expect(button).toHaveAccessibleName(new RegExp(`${label}[\\s\\S]*Arch[\\s\\S]*Stone arch`));
    await expect(picture(button)).toHaveCount(1);
    await expect(button.getByRole('button')).toHaveCount(0);
    expect(await button.evaluate(e => e.tagName)).toBe('BUTTON');
  });
}

test('AC-S6-04: a long name is cut with an ellipsis, keeps its full accessible name and pushes nothing', async ({ page }) => {
  const data = seedSaves([{ name: LONG }]);
  await start(page, withRecord(record('s1', 'destroy'), data));
  const button = carry(page);
  await expect(button).toHaveAccessibleName(new RegExp(LONG));
  expect(await button.evaluate((e, name) => {
    const holder = [e as HTMLElement, ...e.querySelectorAll<HTMLElement>('*')]
      .filter(n => n.textContent!.includes(name)).pop()!;
    for (let n: HTMLElement | null = holder; n && e.contains(n); n = n.parentElement)
      if (getComputedStyle(n).textOverflow === 'ellipsis' && n.scrollWidth > n.clientWidth) return true;
    return false;
  }, LONG), 'shortened with an ellipsis').toBe(true);
  const top = await box(back(page));
  const title = await box(heading(page));
  const card = await box(button);
  expect(title.x + title.width).toBeLessThanOrEqual(card.x + 1);
  expect(top.x + top.width).toBeLessThanOrEqual(card.x + 1);
  expect(card.x + card.width).toBeLessThanOrEqual(1024);
});

test('AC-S6-04: "Carry on building" opens the saved bridge in Build in two taps', async ({ page }) => {
  await boot(page, build.url(), withRecord(record('s2', 'build')), cleared);
  await entry(page).tap();
  await tap(carry(page));
  await inBuild(page, 's2');
  expect((await levelDesign(page)).members).toMatchObject(reference(FIRST).members);
});

test('AC-S6-04: "Carry on destroying" opens it in Destroy it, standing and ready, with its saved vehicle', async ({ page }) => {
  await boot(page, build.url(), withRecord(record('s2', 'destroy')), cleared);
  await entry(page).tap();
  await tap(carry(page));
  await expect.poll(() => screen(page)).toBe('destroy');
  expect(await destroyState(page)).toMatchObject({
    bridge: { kind: 'save', saveId: 's2' }, phase: 'ready', frame: 0, strength: 'severe', traffic: true,
  });
  expect((await drawnVehicles(page)).map(v => v.type)).toEqual(['truck']);
});

test('AC-S6-04: Carry on brings Severe back after you chose another strength', async ({ page }) => {
  await start(page);
  await destroyFrom(page, 'Arch');
  await page.getByTestId('destroy-extreme').click();
  await destroyBack(page);
  await click(carry(page));
  expect(await destroyState(page)).toMatchObject({ bridge: { saveId: 's1' }, strength: 'severe', phase: 'ready' });
});

test('AC-S6-04: open a bridge in Destroy it, reload, and Carry on still reads "Carry on destroying" with it', async ({ page }) => {
  await start(page);
  await destroyFrom(page, 'Arch');
  await reload(page);
  await list(page);
  await expect(carry(page)).toContainText('Carry on destroying');
  await expect(carry(page)).toContainText('Arch');
  expect(await lastRecord(page)).toEqual({ version: 1, kind: 'save', saveId: 's1', mode: 'destroy' });
});

test('AC-S6-04: a bridge opened by its row is offered as "Carry on building" after a reload', async ({ page }) => {
  await start(page);
  await openOf(page, 's2').click();
  await inBuild(page, 's2');
  await reload(page);
  await list(page);
  await expect(carry(page)).toContainText('Carry on building');
  await expect(carry(page)).toContainText('Plank');
});

test('AC-S6-03: choosing another bridge on the Destroy it shelf moves Carry on to it', async ({ page }) => {
  await start(page);
  await destroyFrom(page, 'Arch');
  await choose(page, 'Plank');
  await destroyBack(page);
  await expect(carry(page)).toContainText('Carry on destroying');
  await expect(carry(page)).toContainText('Plank');
  expect(await lastRecord(page)).toEqual({ version: 1, kind: 'save', saveId: 's2', mode: 'destroy' });
});

test('AC-S6-03: Edit inside Destroy it still records Destroy it', async ({ page }) => {
  await start(page);
  await destroyFrom(page, 'Arch');
  await click(page.getByTestId('destroy-edit'));
  await expect.poll(() => screen(page)).toBe('build');
  await expect(page.getByTestId('destroy-done-edit')).toBeVisible();
  expect(await lastRecord(page)).toEqual({ version: 1, kind: 'save', saveId: 's1', mode: 'destroy' });
});

test('AC-S6-04: renaming the bridge updates Carry on’s name when the list refreshes', async ({ page }) => {
  await start(page);
  await visit(page, 's1');
  await action(row(page, 's1'), /^rename/i).click();
  await nameBox(page).fill('Vault');
  await nameBox(page).press('Enter');
  await expect(carry(page)).toContainText('Vault');
  await expect(carry(page)).not.toContainText('Arch');
  await expect(carry(page)).toHaveAccessibleName(/Vault/);
});

test('AC-S6-04: deleting the bridge hides Carry on at once', async ({ page }) => {
  await start(page);
  await visit(page, 's1');
  await expect(carry(page)).toBeVisible();
  await action(row(page, 's1'), /^delete/i).click();
  await confirmDelete(page).click();
  await expect(row(page, 's1')).toHaveCount(0);
  await expect(carry(page)).toHaveCount(0);
});

test('AC-S6-03: deleting the bridge the record names removes the key', async ({ page }) => {
  await start(page);
  await visit(page, 's1');
  expect(await lastRecord(page)).toMatchObject({ saveId: 's1' });
  await action(row(page, 's1'), /^delete/i).click();
  await confirmDelete(page).click();
  await expect(row(page, 's1')).toHaveCount(0);
  expect(await page.evaluate(k => localStorage.getItem(k), KEY)).toBeNull();
});

test('AC-S6-03: deleting another bridge keeps the record', async ({ page }) => {
  await start(page);
  await visit(page, 's1');
  await action(row(page, 's2'), /^delete/i).click();
  await confirmDelete(page).click();
  await expect(row(page, 's2')).toHaveCount(0);
  expect(await lastRecord(page)).toMatchObject({ saveId: 's1' });
  await expect(carry(page)).toContainText('Arch');
});

test('AC-S6-03: with a read-only list, opening a bridge writes nothing and Carry on keeps the record it had', async ({ page }) => {
  await start(page, withRecord(record('s1', 'build'), { ...two(), [INDEX]: '{"version":2}' }));
  await expect(carry(page)).toContainText('Arch');
  const before = await snapshot(page);
  await visit(page, 's2');
  expect(await snapshot(page)).toEqual(before);
  await expect(carry(page)).toContainText('Arch');
});

test('AC-S6-04: every route to a bridge leaves campaign data alone and adds only bridge-game.sandbox.last', async ({ page }) => {
  await boot(page, build.url(), two(), cleared);
  const writes = await recordWrites(page);
  const progress = await page.evaluate(k => localStorage.getItem(k), PROGRESS_KEY);
  const before = await snapshot(page);
  await list(page);
  await openOf(page, 's1').click();
  await inBuild(page, 's1');
  await reEnter(page);
  await click(carry(page));
  await inBuild(page, 's1');
  await reEnter(page);
  await destroyFrom(page, 'Plank');
  await destroyBack(page);
  await click(carry(page));
  await expect.poll(() => screen(page)).toBe('destroy');
  await destroyBack(page);
  await click(openACopy(page));
  await destroyBack(page);
  await destroyDoor(page).click();
  await toMenu(page);
  await entry(page).click();
  await atSandbox(page);
  await back(page).click();
  const log = await writes();
  expect(log.length, 'fixture check: Carry on was recorded').toBeGreaterThan(0);
  expect(log.filter(k => !k.startsWith('bridge-game.sandbox.'))).toEqual([]);
  expect(await page.evaluate(k => localStorage.getItem(k), PROGRESS_KEY)).toBe(progress);
  expect(Object.keys(await snapshot(page)).sort()).toEqual([...Object.keys(before), KEY].sort());
});
