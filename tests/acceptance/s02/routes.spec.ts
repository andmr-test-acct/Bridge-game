import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, level, useTestBuild } from '../../support/game';
import { profile, PROFILES } from '../../support/hook-m20';
import { screen } from '../../support/loop';
import { PROGRESS_KEY } from '../../support/m18-packs';
import { FIRST, STONE } from '../m22/support/saves';
import {
  action, back, boot, cleared, confirmDelete, dialog, emptyList, entry, free, inBuild, list, menu, nameBox,
  openRow, reload, remix, row, rows, sandbox, saved, seed, snapshot, source, submit, twins,
} from '../s01/ui';
import { recordWrites } from './storage';
import { pressBuildIt } from '../../support/free-build'; // Revised 2026-12-29 (S14)

const build = useTestBuild();
test.use({ hasTouch: true, viewport: { width: 1024, height: 768 }, deviceScaleFactor: 2 });
// Revised 2026-12-26 (S6: "Your bridges"; Build it's own line replaces the fixed one; the user agreed)
const yours = (p: Page) => sandbox(p).getByRole('heading', { name: 'Your bridges', exact: true });

for (const state of ['fresh', 'main4', 'all31Helped2'] as const) {
  // Revised 2026-12-29 (M26 adds Discover before Sandbox; the user agreed)
  test(`AC-S2-01: ${state} has one Sandbox destination on entry, return and reload`, async ({ page }) => {
    await boot(page, build.url(), seed(), PROFILES[state]);
    const opening = page.getByTestId('main-menu');
    const buttons = opening.getByRole('button');
    for (const visit of ['first', 'return', 'reload']) {
      if (visit === 'reload') await reload(page);
      await expect(buttons).toHaveText([...(state === 'main4' ? [/Continue/] : []),
        /Build/, /Discover/, /Create/, /Survive/]); // Revised 2026-12-29 (M27 slice B)
      await expect(buttons.first()).toHaveClass(/\bprimary\b/);
      await expect(opening.locator('button.primary:visible')).toHaveCount(1);
      await expect(opening.locator('button:visible')).toHaveCount(await buttons.count());
      await expect(page.getByTestId('menu-remixes')).toHaveCount(0);
      await expect(opening.getByText('Remixes', { exact: true })).toHaveCount(0);
      expect(await opening.ariaSnapshot()).not.toMatch(/\bRemixes\b/i);
      await list(page);
      await expect(opening).toBeHidden();
      // Revised 2026-12-26 (S6: the Free build choice is the Build it door; the user agreed)
      await expect(free(page)).toHaveAccessibleName(/Ravine/); // Revised 2026-12-29 (M27 slice B): the places, not a Build it door
      await expect(remix(page)).toBeVisible();
      // Revised 2026-12-26 (S4: third Sandbox choice; the user agreed)
      await expect(page.getByTestId('sandbox-starter')).toBeVisible(); // Revised 2026-12-29 (M27 slice B): Destroy it opens from the list
      await expect(yours(page)).toBeVisible();
      // Revised 2026-12-29 (M27 slice B): the words about unlimited spending went with the Build it door.
      await expect(sandbox(page)).toContainText(/campaign.*(?:alone|unchanged|safe)|(?:won.t|never|without|doesn.t).*campaign/i);
      await back(page).tap();
      await expect(entry(page)).toBeFocused();
    }
  });
}

const old = { schemaVersion: 1, joints: [{ id: 'j1', x: 6, y: 1 }],
  members: [{ id: 'm1', a: 'A1', b: 'j1', material: 'wood' }] };
const campaign = profile({ [FIRST]: [1, 1] }, { sandbox: old });
const progress = (page: Page) => page.evaluate(k => localStorage.getItem(k), PROGRESS_KEY);
async function enterFree(page: Page) {
  // Revised 2026-12-26 (S6: the line is on the Build it door, which has a decorative picture, not a preview of your bridge; the user agreed)
  await expect(free(page)).toContainText('Ravine'); // Revised 2026-12-29 (M27 slice B)
  await pressBuildIt(page, 'tap'); // Revised 2026-12-29 (S14): three taps, by way of the chooser
  await expect.poll(() => screen(page)).toBe('build');
  expect((await level(page)).id).toBe('sandbox');
}

// Revised 2026-12-29 (S14): the chooser adds a tap
test('AC-S2-02: three taps restore the legacy bridge and edits stay in progress through Menu and reload', async ({ page }) => {
  const data = seed(twins);
  await boot(page, build.url(), data, campaign);
  await list(page);
  await enterFree(page);
  expect(await design(page)).toMatchObject({ joints: old.joints, members: old.members });
  for (const material of ['road', 'steel', 'wood', 'cable'])
    await expect(page.getByTestId('material-' + material)).toBeEnabled();
  await expect(page.getByTestId('vehicle-picker')).toHaveValue('car');
  await byTestId(page, 'lay-road').tap();
  const edited = await design(page);
  expect(edited.members.length).toBeGreaterThan(1);
  await menu(page);
  const last = JSON.parse((await progress(page))!).levels.sandbox.last;
  expect(edited).toMatchObject({ joints: last.joints, members: last.members });
  await reload(page);
  await list(page);
  await enterFree(page);
  expect(await design(page)).toEqual(edited);
  // Revised 2026-12-26 (S6: opening your free build records it for Carry on, in one new key; the user agreed)
  const { 'bridge-game.sandbox.last': _last, ...kept } = await snapshot(page);
  expect(kept).toEqual(data);
});

test('AC-S2-02: cancel and edit a remix without touching the old bridge or writing outside sandbox storage', async ({ page }) => {
  await boot(page, build.url(), seed([{}]), campaign);
  const before = await progress(page);
  const recorded = await recordWrites(page);
  await list(page);
  await back(page).tap();
  await list(page);
  await remix(page).tap();
  await source(page).tap();
  await back(page).tap();
  await back(page).tap();
  await openRow(page, 's1');
  await page.getByTestId('lay-road').tap();
  await menu(page);
  expect((await saved(page)).design.members.length).toBeGreaterThan(0);
  await list(page);
  const writes = await recorded();
  expect(writes.length).toBeGreaterThan(0);
  expect(writes.filter(k => !k.startsWith('bridge-game.sandbox.'))).toEqual([]);
  expect(await progress(page)).toBe(before);
  await enterFree(page);
  expect(await design(page)).toMatchObject({ joints: old.joints, members: old.members });
});

test('AC-S2-02: failed remix reads still allow an empty Free build', async ({ page }) => {
  await boot(page, build.url(), seed([{}]), PROFILES.fresh, 'read');
  await list(page);
  await expect(sandbox(page).locator('[role=alert], [role=status], [aria-live=polite], [aria-live=assertive]')
    .filter({ hasText: /blocked|full|unavailable/i }).first()).toBeVisible();
  await enterFree(page);
  expect(await design(page)).toMatchObject({ joints: [], members: [] });
});

test('AC-S2-03: no star explains the disabled choice and a readable remix still opens', async ({ page }) => {
  await boot(page, build.url(), seed([{}]));
  await list(page);
  await expect(remix(page)).toBeVisible();
  await expect(remix(page)).toBeDisabled();
  await expect(remix(page)).toHaveAccessibleDescription(/Earn a star first\. Help counts too\./);
  await expect(sandbox(page)).toContainText('Earn a star first. Help counts too.');
  await openRow(page, 's1');
});

for (const via of ['Enter', 'Create']) {
  test(`AC-S2-03: plain chooser includes helped stars and ${via} submits one corrected save`, async ({ page }) => {
    await boot(page, build.url(), seed([{ name: 'Away', levelId: STONE }, { name: 'Taken' }]), cleared);
    await list(page);
    await expect(sandbox(page)).toContainText(/A level you.ve cleared/i);
    await expect(sandbox(page).getByRole('button', { name: /^1\D+First crossing/ })).toHaveCount(0);
    await remix(page).tap();
    await expect(rows(page)).toHaveCount(0);
    await expect(dialog(page)).toContainText(/First bridges.*1\D+First crossing.*4\D+Soft ground/s);
    await expect(dialog(page).locator('img, canvas, picture, [role=img]')).toHaveCount(0);
    await expect(dialog(page).getByRole('button').filter({ hasNotText: /back|cancel/i })).toHaveCount(2);
    await source(page).tap();
    await expect(nameBox(page)).toHaveValue('Remix 1');
    await dialog(page).getByRole('radio', { name: /^Road/i }).check();
    await nameBox(page).fill('Away');
    await expect(dialog(page)).toContainText(/another level|different level|Stone arch/i);
    await nameBox(page).fill('Taken');
    await submit(page).tap();
    await expect(nameBox(page)).toHaveValue('Taken');
    await expect(dialog(page)).toContainText(/already|same name|in use|taken by/i);
    await expect(dialog(page).getByRole('radio', { name: /^Road/i })).toBeChecked();
    await nameBox(page).fill('Fresh');
    if (via === 'Enter') await nameBox(page).press('Enter');
    else await submit(page).tap();
    await inBuild(page, 's3');
    const record = await saved(page, 's3');
    expect(record).toMatchObject({ name: 'Fresh', start: 'road', source: { levelId: FIRST } });
    expect(record.design.members.length).toBeGreaterThan(0);
    expect(await design(page)).toMatchObject({ joints: record.design.joints, members: record.design.members });
    await menu(page);
    await list(page);
    await expect(rows(page)).toHaveCount(3);
  });
}

test('AC-S2-04: identify twins, open in two taps and manage the chosen ID to the empty state', async ({ page }) => {
  await boot(page, build.url(), seed(twins), cleared);
  await list(page);
  await expect(yours(page)).toBeVisible();
  // Revised 2026-12-26 (S6: "Your bridges" is below the two doors, with Remix a level on its line; the user agreed)
  const heading = (await yours(page).boundingBox())!;
  for (const choice of [free(page)]) { // Revised 2026-12-29 (M27 slice B): the places are above Your bridges
    await expect(choice).toBeVisible();
    const box = (await choice.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(heading.y);
  }
  const beside = (await remix(page).boundingBox())!;
  expect(beside.x).toBeGreaterThan(heading.x + heading.width);
  expect(beside.y).toBeLessThan(heading.y + heading.height);
  expect(beside.y + beside.height).toBeGreaterThan(heading.y);
  await expect(sandbox(page)).toContainText('Most recently changed first');
  await expect(sandbox(page)).not.toContainText(/\bs[12]\b/);
  // Revised 2026-12-26 (S6: rows now have a small picture; the user agreed)
  for (const item of await rows(page).all()) await expect(item.getByTestId('sandbox-row-picture')).toHaveCount(1);
  const twin = row(page, 's2');
  const open = action(twin, /^open/i);
  await expect(open).toHaveCSS('background-color', 'rgb(90, 45, 130)');
  for (const name of [/^rename/i, /^delete/i])
    await expect(action(twin, name)).not.toHaveCSS('background-color', 'rgb(90, 45, 130)');
  await open.tap();
  await inBuild(page, 's2');
  await menu(page);
  await list(page);
  await action(twin, /^rename/i).tap();
  await nameBox(page).fill('Second');
  await nameBox(page).press('Enter');
  await expect(rows(page).first()).toHaveAccessibleName(/Second.*s2|s2.*Second/);
  expect((await saved(page, 's1')).name).toBe('Twin');
  for (const id of ['s2', 's1']) {
    await action(row(page, id), /^delete/i).tap();
    await confirmDelete(page).tap();
    await expect(row(page, id)).toHaveCount(0);
  }
  // Revised 2026-12-26 (S6: the empty list shows the starter row and its line; focus goes to its Open a copy; the user agreed)
  await expect(sandbox(page)).toContainText(emptyList);
  await expect(page.getByTestId('sandbox-starter')).toBeFocused();
});
