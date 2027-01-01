// S14: save a copy from each new site, and break it (AC-S14-07). Contract: ./pages.ts; S12's free-save-copy and S4's destroy-…
// IDs. The copy's ground is compared with tests/fixtures/sandbox/sites.json.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { loadLevel } from '../../../src/core/level-schema';
import { SandboxStore } from '../../../src/sandbox/store';
import { byTestId, level, useTestBuild } from '../../support/game';
import { screen } from '../../support/loop';
import { REPO_ROOT } from '../../support/repo';
import { boot, cleared, list, row as savedRow, seed } from '../s01/ui';
import { card, d, press, state } from '../s04/room';
import { field, nameField, openForm, form } from '../s12/support';
import { holdingJson } from './bridges';
import { fixtureGround, ground } from './ground';
import { buildOn, toSandbox } from './pages';
import { ALL_MATERIALS, NEW_SITES, SITE_ROWS, type SiteRow } from './table';
import { openMyBridges } from '../../support/my-bridges';

const build = useTestBuild();
test.use({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });

const stored = (page: Page, id: string) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? 'null'), 'bridge-game.sandbox.save.' + id);
type Run = { bridge: { saveId: string | null }; phase: string; spot: { at: number } };
const run = async (page: Page) => (await state(page)) as unknown as Run;

/** Choose a disaster and a strength, run to the end card, then put the bridge back. */
async function toEndCard(page: Page, kind: 'quake' | 'monster' | 'rock', strength: 'severe' | 'extreme', what: string) {
  await test.step(what, async () => {
    if (kind !== 'quake') {
      await press(page, 'disaster');
      await press(page, 'pick-' + kind);
    }
    await card(page, strength);
    expect((await run(page)).phase, what).toBe('ended');
    await page.clock.runFor(550); // the card's buttons ignore a press as it appears
    // A bridge that held has no Put it back on its card (AC-S4-07): Back closes that card.
    await press(page, (await d(page, 'restore').filter({ visible: true }).count()) ? 'restore' : 'back');
    await page.clock.runFor(500);
    await expect(d(page, 'card')).toBeHidden();
  });
}

async function noteClearOfBacks(page: Page) {
  const note = byTestId(page, 'level-note');
  if ((await byTestId(page, 'left-rail-toggle').getAttribute('aria-expanded')) === 'false') await byTestId(page, 'left-rail-toggle').click();
  await expect(note).toContainText(/pier/i);
  const a = (await note.boundingBox())!;
  for (const id of ['destroy-back', 'destroy-done-edit']) {
    const b = (await page.getByTestId(id).filter({ visible: true }).boundingBox())!;
    expect(a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height, `the pier note covers ${id}`).toBe(false);
  }
}

for (const site of NEW_SITES as readonly SiteRow[]) {
  test(`AC-S14-07: a copy from ${site.name} keeps its ground, stands there, breaks under all four disasters and can be edited`, async ({ page }) => {
    test.setTimeout(60_000);
    await boot(page, build.url(), seed(), cleared);
    await list(page);
    await buildOn(page, site);
    await page.evaluate((json) => window.__bridgeTest!.loadDesign(json), holdingJson(site));
    await byTestId(page, 'vehicle-picker').selectOption('truck');
    await openForm(page);
    await expect(nameField(page)).toHaveValue('My bridge copy 1'); // M34 revision
    await field(page, 'save').click();
    await expect(form(page)).toBeHidden();
    const saved = await stored(page, 's1');
    expect(saved).toMatchObject({ name: 'My bridge copy 1', source: { packId: 'sandbox', levelId: site.id }, rules: { vehicle: 'truck' } }); // M34 revision
    expect(saved.scenario.name).toBe(site.name);
    expect(ground(saved.scenario)).toEqual(fixtureGround()[site.id]);
    expect([...saved.rules.materials].sort()).toEqual([...ALL_MATERIALS].sort());

    await toSandbox(page);
    const title = `My bridge copy 1 · ${site.name}`; // M34 revision
    await expect(savedRow(page, 's1')).toContainText(title);
    await byTestId(page, 'sandbox-starter').click(); // Revised 2026-12-29 (M27 slice B)
    await press(page, 'bridge');
    // Revised 2027-01-01 (M37; the user agreed): saved bridges are inside My bridges.
    await openMyBridges(page);
    await d(page, 'shelf').getByRole('button', { name: title }).click();
    expect((await run(page)).bridge.saveId).toBe('s1');
    const anchors = fixtureGround()[site.id].anchors as { id: string; x: number; y: number }[];
    expect((await level(page)).anchors.map(({ id, x, y }) => ({ id, x, y })), 'it stands on its own site')
      .toEqual(expect.arrayContaining(anchors.map(({ id, x, y }) => ({ id, x, y }))));
    await page.clock.pauseAt(new Date((await page.evaluate(() => Date.now())) + 1000));

    await toEndCard(page, 'quake', 'severe', 'earthquake');
    await toEndCard(page, 'monster', 'severe', 'monster');
    await toEndCard(page, 'rock', 'severe', 'rock fall');
    await toEndCard(page, 'rock', 'extreme', 'meteor');

    await press(page, 'aim');
    const slider = d(page, 'aim-slider');
    for (const end of [0, site.width]) {
      await slider.fill(String(end));
      expect((await run(page)).spot.at, `aim reaches ${end} m`).toBe(end);
    }

    await page.clock.resume();
    await press(page, 'edit');
    await expect.poll(() => screen(page)).toBe('build');
    for (const m of ALL_MATERIALS) await expect(byTestId(page, `material-${m}`)).toBeEnabled();
    if (site.id === 'sandbox:river' || site.id === 'sandbox:wide') {
      for (const size of [{ width: 1024, height: 768 }, { width: 1366, height: 768 }]) {
        await page.setViewportSize(size);
        await page.clock.runFor(100);
        await noteClearOfBacks(page);
      }
    }
    await press(page, 'done-edit');
    // Revised 2026-12-30 (S18: nothing changed in Edit, so a bridge that held shows its end card again; the user agreed)
    await expect(d(page, 'card').or(d(page, 'dock'))).toBeVisible();
  });
}

test('AC-S14-07: names are compared per site, and a River crossing remix may share a copy’s name after the warning', async ({ page }) => {
  const items = new Map<string, string>();
  const store = new SandboxStore({
    getItem: (k) => items.get(k) ?? null, setItem: (k, v) => void items.set(k, v),
    removeItem: (k) => void items.delete(k), get length() { return items.size; }, key: (i) => [...items.keys()][i] ?? null,
  }, () => new Date('2026-12-28T00:00:00Z'));
  const river = loadLevel(JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'src/levels/l03.json'), 'utf8')));
  expect(store.create({ level: river, packId: 'main', name: 'Same', start: 'empty', design: { schemaVersion: 1, joints: [], members: [] } }).ok, 'fixture check').toBe(true);
  await boot(page, build.url(), Object.fromEntries(items), cleared);
  await list(page);
  const elsewhere = 'This name is already used on another level.';

  async function saveSame() {
    await openForm(page);
    await nameField(page).fill('Same');
  }
  await buildOn(page, SITE_ROWS[1]);
  await byTestId(page, 'lay-road').click();
  await saveSame();
  await expect(form(page), 'the remix of River crossing is another site').toContainText(elsewhere);
  await field(page, 'save').click();
  await expect(form(page)).toBeHidden();
  await saveSame();
  await expect(form(page)).not.toContainText(elsewhere);
  await field(page, 'save').click();
  await expect(field(page, 'error')).toContainText('This level already has a remix with that name.');
  await field(page, 'cancel').click();

  await toSandbox(page);
  await buildOn(page, SITE_ROWS[3]);
  await byTestId(page, 'lay-road').click();
  await saveSame();
  await expect(form(page)).toContainText(elsewhere);
  await field(page, 'save').click();
  await expect(form(page)).toBeHidden();
  expect([await stored(page, 's1'), await stored(page, 's2'), await stored(page, 's3')].map((s) => s && [s.name, s.source.levelId]))
    .toEqual([['Same', 'river-crossing'], ['Same', 'sandbox:river'], ['Same', 'sandbox:gorge']]);
});
