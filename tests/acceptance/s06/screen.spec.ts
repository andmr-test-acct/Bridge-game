// AC-S6-01: two doors, then your bridges. Contract: see ./support.ts.
import { expect, test, type Page } from '@playwright/test';
import { drawnVehicles } from '../../support/hook-m14b';
import { profile, PROFILES } from '../../support/hook-m20';
import { screen } from '../../support/loop';
import { PROGRESS_KEY } from '../../support/m18-packs';
import { action, back, boot, cleared, entry, INDEX, list, menu, reload, snapshot } from '../s01/ui';
import { recordWrites } from '../s02/storage';
import {
  box, bridges, buildDoor, destroyDoor, destroyState, EMPTY, FIRST, heading, levelDesign, remixButton, seedSaves,
  useTestBuild, yourBridges, atSandbox,
} from './support';
import { pressBuildIt } from '../../support/free-build'; // Revised 2026-12-29 (S14)

const build = useTestBuild();
test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true, deviceScaleFactor: 1 });

const old = { schemaVersion: 1 as const, joints: [{ id: 'j1', x: 6, y: 1 }], members: [{ id: 'm1', a: 'A1', b: 'j1', material: 'wood' as const }] };
const built = profile({ [FIRST]: [1, 1] }, { sandbox: old });
const two = [{ name: 'Arch' }, { name: 'Plank' }];
const orderLabel = (p: Page) => p.getByText('Most recently changed first', { exact: true });
const eligibility = /A level you.ve cleared\. Your campaign stays unchanged\./;

for (const state of ['fresh', 'main4', 'all31Helped2'] as const) {
  test(`AC-S6-01: ${state}: Sandbox opens the screen with Back, two doors, then Your bridges, on entry and after a reload`, async ({ page }) => {
    await boot(page, build.url(), seedSaves(two), PROFILES[state]);
    for (const visit of ['first', 'reload']) {
      if (visit === 'reload') await reload(page);
      await list(page);
      const top = await box(back(page));
      const title = await box(heading(page));
      const doors = [await box(buildDoor(page)), await box(destroyDoor(page))];
      const yours = await box(yourBridges(page));
      const listBox = await box(bridges(page));
      for (const door of doors) {
        expect(door.y).toBeGreaterThanOrEqual(Math.max(top.y + top.height, title.y + title.height) - 1);
        expect(door.y + door.height).toBeLessThanOrEqual(yours.y + 1);
      }
      expect(yours.y + yours.height).toBeLessThanOrEqual(listBox.y + 1);
      await back(page).click();
      await expect(entry(page)).toBeFocused();
    }
  });
}

test('AC-S6-01: the two doors sit side by side, Build it on the left, centred', async ({ page }) => {
  await boot(page, build.url());
  await list(page);
  const left = await box(buildDoor(page));
  const right = await box(destroyDoor(page));
  await expect(buildDoor(page)).toHaveAccessibleName(/^Build it\b/);
  await expect(destroyDoor(page)).toHaveAccessibleName(/^Destroy it\b/);
  expect(Math.abs(left.y - right.y)).toBeLessThanOrEqual(1);
  expect(left.x + left.width).toBeLessThanOrEqual(right.x);
  expect(Math.abs((left.x + right.x + right.width) / 2 - 512)).toBeLessThanOrEqual(2);
});

for (const [id, name] of [['sandbox-free', 'Build it'], ['sandbox-destroy', 'Destroy it']] as const) {
  test(`AC-S6-01: ${name} is one native button holding a picture, its name and one line`, async ({ page }) => {
    await boot(page, build.url());
    await list(page);
    const door = page.getByTestId(id);
    expect(await door.evaluate(e => e.tagName)).toBe('BUTTON');
    await expect(door).toHaveAccessibleName(new RegExp('^' + name + '\\b'));
    await expect(door.locator('button, a, input')).toHaveCount(0);
    const art = door.locator('canvas, svg, img');
    expect(await art.count(), 'a picture').toBeGreaterThan(0);
    const size = await box(art.first());
    expect(size.width * size.height).toBeGreaterThan(2000);
  });

  test(`AC-S6-01: the ${name} picture is hidden from screen readers and does not move`, async ({ page }) => {
    await boot(page, build.url());
    await list(page);
    const door = page.getByTestId(id);
    const art = door.locator('canvas, svg, img');
    expect(await art.count(), 'fixture check: a picture').toBeGreaterThan(0);
    for (const item of await art.all())
      expect(await item.evaluate(e => !!e.closest('[aria-hidden=true]') || e.getAttribute('alt') === '')).toBe(true);
    await door.evaluate(e => (e as HTMLElement).blur());
    await page.mouse.move(0, 0);
    await page.clock.runFor(500);
    expect(await door.evaluate(e => e.getAnimations({ subtree: true }).length)).toBe(0);
    const first = await art.first().screenshot();
    await page.clock.runFor(1700);
    expect((await art.first().screenshot()).equals(first), 'the same pixels later').toBe(true);
  });
}

test('AC-S6-01: Build it’s picture is the same whether your free build has pieces or not, so it is no preview', async ({ page, browser }) => {
  await boot(page, build.url(), seedSaves(), PROFILES.fresh);
  await list(page);
  await expect(buildDoor(page).locator('canvas, svg, img').first()).toBeVisible();
  const empty = await buildDoor(page).locator('canvas, svg, img').first().screenshot();
  const other = await browser.newPage({ viewport: { width: 1024, height: 768 }, hasTouch: true, deviceScaleFactor: 1 });
  await boot(other, build.url(), seedSaves(), built);
  await list(other);
  await expect(buildDoor(other)).toContainText(/your free build/i);
  expect((await buildDoor(other).locator('canvas, svg, img').first().screenshot()).equals(empty)).toBe(true);
  await other.close();
});

test('AC-S6-01: opening the screen with its door pictures makes no network request', async ({ page }) => {
  await boot(page, build.url());
  const requests: string[] = [];
  page.on('request', r => requests.push(r.url()));
  await list(page);
  await expect(buildDoor(page).locator('canvas, svg, img').first()).toBeVisible();
  await page.clock.runFor(2000);
  await page.evaluate(() => document.fonts.ready.then(() => null));
  expect(requests.filter(u => !u.startsWith('data:'))).toEqual([]);
});

// Revised 2026-12-27 (new door subtitles; the user agreed)
for (const [what, campaign] of [['nothing saved', PROFILES.fresh], ['an empty saved free build', profile({}, { sandbox: EMPTY })]] as const) {
  test(`AC-S6-01: with ${what}, Build it’s line is the same`, async ({ page }) => {
    await boot(page, build.url(), seedSaves(), campaign);
    await list(page);
    await expect(buildDoor(page)).toContainText('Your free build, Unlimited spending, Experiment!');
  });
}

test('AC-S6-01: with pieces in your free build, Build it says it is your free build with unlimited spending', async ({ page }) => {
  await boot(page, build.url(), seedSaves(), built);
  await list(page);
  await expect(buildDoor(page)).toContainText(/your free build/i);
  await expect(buildDoor(page)).toContainText(/unlimited/i);
  await expect(buildDoor(page)).not.toContainText(/empty/i);
});

// Revised 2026-12-27 (new door subtitles; the user agreed)
test('AC-S6-01: Build it’s line is there before and after you build something', async ({ page }) => {
  await boot(page, build.url(), seedSaves(), PROFILES.fresh);
  await list(page);
  await expect(buildDoor(page)).toContainText('Your free build, Unlimited spending, Experiment!');
  await pressBuildIt(page); // Revised 2026-12-29 (S14): by way of the chooser
  await page.getByTestId('lay-road').click();
  await menu(page);
  await list(page);
  await expect(buildDoor(page)).toContainText(/your free build/i);
});

test('AC-S6-01: reading your free build for Build it’s line writes nothing', async ({ page }) => {
  // A save, so that the list's index is already there and listing it has nothing to repair.
  await boot(page, build.url(), seedSaves([{ name: 'Arch' }]), built);
  const writes = await recordWrites(page);
  const before = await page.evaluate(k => localStorage.getItem(k), PROGRESS_KEY);
  await list(page);
  await expect(buildDoor(page)).toContainText(/your free build/i);
  await back(page).click();
  expect(await writes()).toEqual([]);
  expect(await page.evaluate(k => localStorage.getItem(k), PROGRESS_KEY)).toBe(before);
});

// Revised 2026-12-27 (new door subtitles; the user agreed)
// Revised 2026-12-28 (S13; the user agreed)
test('AC-S6-01: Destroy it’s line is "Earthquakes, Monsters, Falling Rocks and more!"', async ({ page }) => {
  await boot(page, build.url());
  await list(page);
  await expect(buildDoor(page)).toHaveAccessibleName(/^Build it\b/);
  // Revised 2026-12-28 (S13; the user agreed)
  await expect(destroyDoor(page)).toContainText('Earthquakes, Monsters, Falling Rocks and more!');
});

test('AC-S6-01: Your bridges is a level 2 heading with Remix a level at the right of the same line', async ({ page }) => {
  await boot(page, build.url(), seedSaves(two));
  await list(page);
  const title = await box(yourBridges(page));
  const remix = await box(remixButton(page));
  await expect(remixButton(page)).toHaveAccessibleName(/^Remix a level\b/);
  expect(remix.x).toBeGreaterThan(title.x + title.width);
  expect(Math.abs(remix.y + remix.height / 2 - (title.y + title.height / 2))).toBeLessThanOrEqual(remix.height / 2);
});

test('AC-S6-01: "Most recently changed first" sits beside the heading when there are saves', async ({ page }) => {
  await boot(page, build.url(), seedSaves(two));
  await list(page);
  const title = await box(yourBridges(page));
  const order = await box(orderLabel(page));
  expect(order.x).toBeGreaterThan(title.x + title.width - 1);
  expect(Math.abs(order.y + order.height / 2 - (title.y + title.height / 2))).toBeLessThanOrEqual(title.height);
});

test('AC-S6-01: with no saves there is no order label', async ({ page }) => {
  await boot(page, build.url(), seedSaves());
  await list(page);
  await expect(yourBridges(page)).toBeVisible();
  await expect(orderLabel(page)).not.toBeVisible();
});

test('AC-S6-01: Remix a level is disabled with its line and reason before you have a star', async ({ page }) => {
  await boot(page, build.url(), seedSaves(two));
  await list(page);
  await expect(remixButton(page)).toBeDisabled();
  await expect(remixButton(page)).toHaveAccessibleDescription(eligibility);
  await expect(remixButton(page)).toHaveAccessibleDescription(/Earn a star first\. Help counts too\./);
});

test('AC-S6-01: with a star, Remix a level keeps its line and opens the chooser', async ({ page }) => {
  await boot(page, build.url(), seedSaves(two), cleared);
  await list(page);
  await expect(remixButton(page)).toBeEnabled();
  await expect(remixButton(page)).toHaveAccessibleDescription(eligibility);
  await remixButton(page).click();
  await expect(page.getByRole('heading', { name: 'Remix a level', exact: true })).toBeVisible();
  await expect(page.getByRole('dialog').getByRole('button', { name: /First crossing/ })).toBeVisible();
});

test('AC-S6-01: a read-only warning is announced between the doors and the list', async ({ page }) => {
  await boot(page, build.url(), { ...seedSaves(two), [INDEX]: '{"version":2}' });
  await list(page);
  const warning = page.getByRole('alert').filter({ hasText: /newer version.*read.only/i });
  const note = await box(warning);
  const door = await box(buildDoor(page));
  const listBox = await box(bridges(page));
  expect(note.y).toBeGreaterThanOrEqual(door.y + door.height - 1);
  expect(note.y + note.height).toBeLessThanOrEqual(listBox.y + 1);
});

// Revised 2026-12-29 (S14): Build it opens the chooser, so it takes three taps
test('AC-S6-01: Build it leads to your free build in three taps, with the old bridge, and imports nothing', async ({ page }) => {
  const data = seedSaves(two);
  await boot(page, build.url(), data, built);
  await entry(page).tap();
  await expect(buildDoor(page)).toHaveAccessibleName(/^Build it\b/);
  await pressBuildIt(page, 'tap'); // Revised 2026-12-29 (S14): by way of the chooser
  await expect.poll(() => screen(page)).toBe('build');
  expect(await levelDesign(page)).toMatchObject({ joints: old.joints, members: old.members });
  const after = await snapshot(page);
  for (const [key, value] of Object.entries(data)) expect(after[key], key).toBe(value);
  expect(Object.keys(after).filter(k => k !== 'bridge-game.sandbox.last').sort()).toEqual(Object.keys(data).sort());
});

test('AC-S6-01: Destroy it opens the starter, standing, Severe chosen, Traffic on, the car waiting', async ({ page }) => {
  await boot(page, build.url(), seedSaves(two));
  await list(page);
  await expect(destroyDoor(page)).toHaveAccessibleName(/^Destroy it\b/);
  await expect(destroyDoor(page).locator('canvas, svg, img').first()).toBeVisible();
  await destroyDoor(page).click();
  await expect.poll(() => screen(page)).toBe('destroy');
  expect(await destroyState(page)).toMatchObject({ bridge: { kind: 'starter' }, phase: 'ready', frame: 0, strength: 'severe', traffic: true });
  const car = await drawnVehicles(page);
  expect(car.map(v => v.type)).toEqual(['car']);
  await page.clock.runFor(1200);
  expect(await drawnVehicles(page)).toEqual(car);
});

test('AC-S6-01: the old large choices, the fixed line and "Your remixes" are gone from the page and accessibility tree', async ({ page }) => {
  await boot(page, build.url(), seedSaves(two), cleared);
  await list(page);
  await expect(buildDoor(page)).toHaveAccessibleName(/^Build it\b/);
  await expect(page.getByRole('button', { name: /^Free build\b/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Remix a level\b/ })).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Your remixes' })).toHaveCount(0);
  await expect(page.getByText('Your remixes')).toHaveCount(0);
  await expect(page.getByText('Open your last bridge or start on an empty site.')).toHaveCount(0);
  expect(await page.locator('body').ariaSnapshot()).not.toMatch(/Your remixes|button "Free build/);
  await atSandbox(page);
  await expect(action(page.locator('body'), /^Back\b/)).toHaveCount(1);
});
