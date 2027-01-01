// M37, Survive's shelf: its order, what's in each group and choosing from it (AC-M37-05 to 07). Contract: support.ts.
import { expect, test, type Locator, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { useTestBuild } from '../../support/game';
import { drawnVehicles } from '../../support/hook-m14b';
import { MAIN_IDS, WORLD_IDS } from '../../support/hook-m20';
import { REPO_ROOT } from '../../support/repo';
import { saveKey, seedSaves } from '../s06/support';
import { bridges as ready } from '../s15/table';
import { label } from '../s15/pages';
import { dearer, fromSolution, helped, misfit, own, rawLevel, reference, type Rec } from './fixtures';
import { d, GROUPS, heading, items, onScreen, openGroup, openSeeded, openShelf, press, shape, shelfOf, state, storedSaves, TITLES } from './support';

const build = useTestBuild();
/** Discover's four, in its order. Their files are read, as Playwright can't import the app's module. */
const BRIDGES = ['sydney', 'brooklyn', 'sea-link', 'golden-gate'].map((f) => ({ name: (JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'src/discover', f + '.json'), 'utf8')) as { level: { name: string } }).level.name }));
test.use({ deviceScaleFactor: 1 });

/** Levels 1, 2, 3 (help only) and 5 passed with a bridge to offer; 4 passed only with the solution's; nothing in the world. */
const SOME: Record<string, Rec> = {
  'first-crossing': own(reference('first-crossing'), dearer('first-crossing')),
  'wider-gap': own(reference('wider-gap')),
  'stronger-stuff': helped(reference('stronger-stuff'), reference('stronger-stuff')),
  'soft-ground': helped(fromSolution('soft-ground')),
  'river-crossing': own(reference('river-crossing')),
  'cable-stays': own(misfit('cable-stays')),
};
const OFFERED = ['first-crossing', 'wider-gap', 'stronger-stuff', 'river-crossing'];
const numbered = (ids: readonly string[], id: string) => `${ids.indexOf(id) + 1} · ${rawLevel(id).name}`;
const saves = () => seedSaves([{ name: 'Older' }, { name: 'Recent' }]);

const expanded = (page: Page) => Promise.all(GROUPS.map((g) => heading(page, g).getAttribute('aria-expanded')));
// Revised 2027-01-01 (the user agreed)
const CLOSED = GROUPS.map(() => 'false');
const only = (i: number) => CLOSED.map((v, k) => (k === i ? 'true' : v));
/** The heading is wholly inside the part of the shelf that shows. */
async function inView(page: Page, h: Locator) {
  await expect.poll(async () => {
    const [a, b] = [(await h.boundingBox())!, (await shelfOf(page).boundingBox())!];
    return a.y >= b.y - 1 && a.y + a.height <= Math.min(b.y + b.height, page.viewportSize()!.height) + 1;
  }).toBe(true);
}

// Revised 2027-01-01 (the user agreed)
test('AC-M37-05: five closed headings in order, with their counts', async ({ page }) => {
  await openSeeded(page, build.url(), SOME, saves());
  await openShelf(page);
  await expect(heading(page, 'mine')).toBeVisible();
  expect(await expanded(page)).toEqual(CLOSED);
  await expect(shelfOf(page).getByRole('button')).toHaveText([
    ...GROUPS.map((g) => new RegExp('^\\s*' + TITLES[g])), 'Cancel',
  ]);
  await expect(heading(page, 'ready')).toContainText(/Ready-made\s*5$/);
  await openGroup(page, 'ready');
  await expect(items(page, 'ready').getByRole('button')).toHaveText(ready.map(label));
  await expect(heading(page, 'mine')).toContainText(/My bridges\D*2(?!\d)/);
  await expect(heading(page, 'first')).toContainText(new RegExp(`First bridges\\D*${OFFERED.length} of ${MAIN_IDS.length}`));
  await expect(heading(page, 'world')).toContainText(new RegExp(`Bridges of the world\\D*0 of ${WORLD_IDS.length}`));
  await expect(heading(page, 'discover')).toContainText(new RegExp(`Discover\\D*${BRIDGES.length} of ${BRIDGES.length}`));
});

test('AC-M37-05: one group is open at a time, in view, by keyboard too, and all are closed next time', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await openSeeded(page, build.url(), SOME, seedSaves(Array.from({ length: 10 }, (_, i) => ({ name: 'Saved ' + i }))));
  await openShelf(page);
  // Revised 2027-01-01 (the user agreed)
  const list = shelfOf(page).locator('.destroy-shelf-scroll');
  for (const [i, g] of GROUPS.entries()) {
    await heading(page, g).scrollIntoViewIfNeeded();
    const before = await list.evaluate(el => el.scrollTop);
    await openGroup(page, g);
    expect(await expanded(page)).toEqual(only(i));
    await expect(items(page, g)).toBeVisible();
    await inView(page, heading(page, g));
    const { top, y, bottom, height, max } = await list.evaluate((el, id) => {
      const heading = el.querySelector<HTMLElement>(`[data-testid="destroy-group-${id}"]`)!;
      const items = el.querySelector<HTMLElement>(`[data-testid="destroy-group-${id}-items"]`)!;
      return { top: el.scrollTop, y: heading.offsetTop, bottom: items.offsetTop + items.offsetHeight,
        height: el.clientHeight, max: el.scrollHeight - el.clientHeight };
    }, g);
    const needed = Math.min(max, y, Math.max(before, bottom - height));
    expect(Math.abs(top - needed), `scroll only as needed for ${g}`).toBeLessThanOrEqual(1);
    expect(top, `heading stays in view for ${g}`).toBeLessThanOrEqual(y + 1);
    for (const other of GROUPS.filter((o) => o !== g)) await expect(items(page, other)).toBeHidden();
  }
  await press(page, 'back');
  await expect(shelfOf(page)).toBeHidden();
  await press(page, 'bridge');
  expect(await expanded(page)).toEqual(CLOSED);

  await heading(page, 'first').focus();
  await page.keyboard.press('Enter');
  await expect(heading(page, 'first')).toHaveAttribute('aria-expanded', 'true');
  await expect(heading(page, 'first')).toBeFocused();
  await page.keyboard.press('Space');
  await expect(heading(page, 'first')).toHaveAttribute('aria-expanded', 'false');
});

test.describe('by touch', () => {
  test.use({ hasTouch: true, viewport: { width: 1024, height: 768 } });
  test('AC-M37-05: a tap opens a heading and a second closes the first', async ({ page }) => {
    await openSeeded(page, build.url(), SOME);
    await openShelf(page);
    await expect(heading(page, 'first')).toBeVisible();
    await heading(page, 'first').tap();
    await expect(items(page, 'first')).toBeVisible();
    await heading(page, 'discover').tap();
    await expect(items(page, 'discover')).toBeVisible();
    await expect(items(page, 'first')).toBeHidden();
  });
});

test('AC-M37-06: what’s in each group', async ({ page }) => {
  const data = { ...saves(), [saveKey('s3')]: '{' };
  await openSeeded(page, build.url(), SOME, data);
  await openShelf(page);
  await openGroup(page, 'mine');
  await expect(items(page, 'mine').getByRole('button')).toHaveText([/^Recent ·/, /^Older ·/]);
  await expect(items(page, 'mine')).toContainText(/can.t be read/i);
  await openGroup(page, 'first');
  await expect(items(page, 'first')).toContainText('Your best bridge from each level.');
  await expect(items(page, 'first').getByRole('button')).toHaveText(OFFERED.map((id) => numbered(MAIN_IDS, id)));
  await openGroup(page, 'world');
  await expect(items(page, 'world')).toContainText('Nothing to import yet. Pass a level in Bridges of the world and its bridge appears here.');
  await expect(items(page, 'world').getByRole('button')).toHaveCount(0);
  await openGroup(page, 'discover');
  await expect(items(page, 'discover').getByRole('button')).toHaveText(BRIDGES.map((b) => new RegExp(b.name)));
});

test('AC-M37-06: with nothing of your own, My bridges and First bridges say so', async ({ page }) => {
  // Create and Survive are open through levels passed only with the solution's bridge, so there's nothing to bring in.
  await openSeeded(page, build.url(), { 'first-crossing': helped(fromSolution('first-crossing')), 'wider-gap': helped(fromSolution('wider-gap')) });
  await openShelf(page);
  await openGroup(page, 'mine');
  await expect(items(page, 'mine')).toContainText('Bridges you save appear here.');
  await expect(items(page, 'mine').getByRole('button')).toHaveCount(0);
  await openGroup(page, 'first');
  await expect(items(page, 'first')).toContainText('Nothing to import yet. Pass a level in First bridges and its bridge appears here.');
});

test('AC-M37-07: a chosen level bridge is a temporary copy on its own site, which Save a copy saves', async ({ page }) => {
  const ID = 'river-crossing';
  await openSeeded(page, build.url(), SOME);
  await openShelf(page);
  await page.keyboard.press('Escape');
  await press(page, 'extreme');
  await press(page, 'bridge');
  await openGroup(page, 'first');
  await items(page, 'first').getByRole('button', { name: numbered(MAIN_IDS, ID), exact: true }).click();
  await expect(shelfOf(page)).toBeHidden();
  await expect(d(page, 'bridge')).toContainText(rawLevel(ID).name);
  expect(await state(page)).toMatchObject({ bridge: { kind: 'starter', ready: `level:${ID}` }, strength: 'extreme', phase: 'ready', frame: 0 });
  expect(await onScreen(page)).toEqual(shape(reference(ID)));
  expect((await drawnVehicles(page))[0].type).toBe('truck');
  await d(page, 'save-copy').click();
  await expect(d(page, 'copy-name')).toHaveValue(`${rawLevel(ID).name} copy 1`);
  await d(page, 'copy-save').click();
  await expect(d(page, 'copy-form')).toBeHidden();
  const [save] = await storedSaves(page);
  expect(save.source).toMatchObject({ packId: 'main', levelId: ID });
  expect(shape(save.design)).toEqual(shape(reference(ID)));
});

test('AC-M37-07: a changed copy asks before you switch or leave', async ({ page }) => {
  await openSeeded(page, build.url(), SOME);
  await openShelf(page);
  await openGroup(page, 'first');
  await items(page, 'first').getByRole('button', { name: numbered(MAIN_IDS, 'first-crossing'), exact: true }).click();
  await press(page, 'edit');
  const changed = reference('first-crossing');
  changed.members.pop();
  await page.evaluate((json) => window.__bridgeTest!.loadDesign(json), JSON.stringify(changed));
  await press(page, 'done-edit');
  expect(await state(page), 'fixture check: edited').toMatchObject({ edited: true });

  await press(page, 'bridge');
  await openGroup(page, 'first');
  await items(page, 'first').getByRole('button', { name: numbered(MAIN_IDS, 'wider-gap'), exact: true }).click();
  await expect(d(page, 'leave')).toBeVisible();
  await d(page, 'leave-stay').click();
  expect(await onScreen(page)).toEqual(shape(changed));
  await press(page, 'back');
  await expect(d(page, 'leave')).toBeVisible();
});
