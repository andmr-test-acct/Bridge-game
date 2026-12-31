// All the forces: everything Force Analysis has today, to the last digit, now in the strip (AC-M23-72). Contract: support/forces-page.ts.
//
// tests/fixtures/m23/forces-today.json is what today's Force Analysis says (`main` at 9209742), read from the page by `everything`: every word, and a
// fingerprint of every number behind them. To record it again, from a build whose numbers are right:
//   BRIDGE_RECORD_FORCES=1 npx playwright test --project=acceptance tests/acceptance/m23/forces-all.spec.ts -g "to the last digit" --workers=1
import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { analysis, byTestId, editor, useTestBuild } from '../../support/game';
import { useDesign } from '../../support/loop';
import { REPO_ROOT } from '../../support/repo';
import { contextOf, IPAD_VIEW, LAPTOP, press } from '../m20/support/toolbar';
import { triangles } from './support/fix';
import { levelOf, wrong } from './support/fix-page';
import { bridgeBoxes, everything, mouseAway, onPiece, openAsNew, openForces, openFromTest, strip } from './support/forces-page';
import { FORCES_KEY, HUNG, HUNG_LEVEL, W } from './support/forces-words';
import { box, covers, freeRect, inside } from './support/page';

const build = useTestBuild();
const RECORD = process.env.BRIDGE_RECORD_FORCES === '1';
const FILE = path.join(REPO_ROOT, 'tests/fixtures/m23/forces-today.json');
type Said = Awaited<ReturnType<typeof everything>>;
const TODAY = (RECORD && !fs.existsSync(FILE) ? {} : JSON.parse(fs.readFileSync(FILE, 'utf8'))) as Record<string, Said>;
const STEEL = 'stronger-stuff';
const wood = triangles(levelOf(STEEL), 1, 'wood');

/** Bridges with everything in them: over the limit, soft supports, stone, a train, cables. For each, a joint, a support and a piece. */
const BRIDGES: Record<string, { level: string | object; design: () => unknown; joint: string; support: string; piece: string }> = {
  'wood, over its limit': { level: STEEL, design: () => wood, joint: 'J3', support: 'A1', piece: 'M18' },
  'soft supports': { level: 'soft-ground', design: () => triangles(levelOf('soft-ground'), 0.5, 'steel'), joint: 'J2', support: 'A1', piece: 'M2' },
  stone: { level: 'stone-arch', design: () => wrong('stone-arch'), joint: 'R3', support: 'A1', piece: 'M13' },
  'a train': { level: 'railway-truss', design: () => wrong('railway-truss'), joint: 'R6', support: 'A2', piece: 'M6' },
  cables: { level: HUNG_LEVEL, design: () => HUNG, joint: 'J1', support: 'H1', piece: 'M3' },
};
const select = async (page: Page, id: string) => {
  // By a press on it, as you would.
  const at = await page.evaluate((j) => {
    const hook = window.__bridgeTest!;
    const p = [...hook.getDesign().joints, ...hook.getLevel().anchors].find((x) => x.id === j)!;
    return hook.worldToScreen(p);
  }, id);
  await page.mouse.click(at.x, at.y);
  expect((await editor(page)).selection, 'fixture check').toEqual({ kind: 'joint', id });
};

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  for (const [name, { level, design, joint, support, piece }] of Object.entries(BRIDGES))
    test(`AC-M23-72: ${name}: every load case, both colour scales, a piece, a joint and a support: every word and number of today’s, to the last digit`, async ({ page }) => {
      test.setTimeout(90_000);
      await openAsNew(page, build.url(), LAPTOP, typeof level === 'string' ? level : 'first-crossing');
      if (typeof level !== 'string') await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), level);
      await useDesign(page, design());
      await press(page, LAPTOP, 'analysis-toggle');
      if (!RECORD) {
        await expect(strip(page), 'the strip').toBeVisible();
        await press(page, LAPTOP, 'forces-all');
        await expect(strip(page).getByTestId('analysis-bar'), 'it’s in the strip').toBeVisible();
      }
      await press(page, LAPTOP, 'tool-select');
      const got: Record<string, Said> = {};
      const read = async (what: string) => void (got[`${name}: ${what}`] = await everything(page));
      for (const loadCase of ['envelope', 'vehicle', 'self-weight'] as const) {
        await page.selectOption('[data-testid="load-case"]', loadCase);
        if (loadCase === 'vehicle') await byTestId(page, 'vehicle-position').fill('0.3');
        await mouseAway(page);
        await select(page, joint);
        await mouseAway(page);
        await read(`${loadCase}, joint ${joint}`);
        await select(page, support);
        const p = await onPiece(page, piece);
        await page.mouse.move(p.x, p.y);
        await read(`${loadCase}, support ${support}, over ${piece}`);
      }
      await press(page, LAPTOP, 'analysis-mode-scaled');
      await mouseAway(page);
      await read('scaled');
      if (RECORD) {
        const all = { ...(fs.existsSync(FILE) ? (JSON.parse(fs.readFileSync(FILE, 'utf8')) as object) : {}), ...got };
        fs.writeFileSync(FILE, `${JSON.stringify(all, null, 1)}\n`);
        return;
      }
      for (const [what, said] of Object.entries(got)) expect(said, what).toEqual(TODAY[what]);
      const seen = Object.values(got).map((s) => s.words);
      expect(seen.some((s) => s['fbd-row'].length > 3 && s['fbd-load-part'].length > 0 && s['member-tooltip'] === ''), 'fixture check: a joint’s forces').toBe(true);
      expect(seen.some((s) => /kN · can take/.test(String(s['member-tooltip']))), 'fixture check: a piece’s').toBe(true);
    });

  test('AC-M23-72: (fixture check) what was recorded has soft supports, an overload, stone, and both scales in it', () => {
    const all = JSON.stringify(TODAY);
    // M33 revision (the words only; every number fingerprint is as it was).
    for (const part of ['Soft ground: ', 'over the limit (drawn thick)', 'Stone: red is squeezed', 'Darkest = 100% of the limit', "Darkest is your hardest-working piece, even if it's safe.", 'From the support', 'Weight here: ', 'Each piece at its hardest moment']) expect(all).toContain(part);
    expect(Object.keys(TODAY)).toHaveLength(35);
  });

  test('AC-M23-72: the free body diagram is in the strip: no row is cut off, pointing at a row lights up its arrow, and it covers none of the bridge', async ({ page }) => {
    await openForces(page, build.url(), LAPTOP, STEEL, wood, 'all');
    await press(page, LAPTOP, 'tool-select');
    await select(page, 'J3');
    const panel = strip(page).getByTestId('fbd-panel');
    await expect(panel).toBeVisible();
    const b = await box(page, 'forces-panel');
    expect((await bridgeBoxes(page)).filter(([, x]) => covers(b, x)).map(([n]) => n), 'covered').toEqual([]);
    const rows = panel.getByTestId('fbd-row');
    expect(await rows.count()).toBeGreaterThanOrEqual(4);
    for (const row of await rows.all()) {
      await row.scrollIntoViewIfNeeded();
      const r = (await row.boundingBox())!;
      const text = await row.textContent();
      expect(inside(r, b, 1), `on the screen: ${text}`).toBe(true);
      expect(await row.evaluate((e) => [e.scrollWidth > e.clientWidth + 1, e.getClientRects().length]), `whole: ${text}`).toEqual([false, 1]);
      await page.mouse.move(r.x + 20, r.y + r.height / 2);
      const [kind, id] = [await row.getAttribute('data-kind'), await row.getAttribute('data-id')];
      await expect.poll(async () => (await analysis(page)).highlight, text!).toEqual({ kind, id });
      expect((await page.evaluate(() => window.__bridgeTest!.getDrawnArrows())).filter((a) => a.highlighted).map((a) => a.id), text!).toEqual([id]);
    }
    for (const id of ['fbd-sum-x', 'fbd-sum-y']) {
      await byTestId(page, id).scrollIntoViewIfNeeded();
      expect(inside(await box(page, id), b, 1), id).toBe(true);
    }
  });

  test('AC-M23-72: with this view remembered, Open Force Analysis goes to the moment, the joint and the piece, and zooms in on them', async ({ page }) => {
    await openForces(page, build.url(), LAPTOP, STEEL, wood, 'all');
    expect(await page.evaluate((k) => localStorage.getItem(k), FORCES_KEY), 'fixture check: remembered').toBe('all');
    const whole = await page.evaluate(() => window.__bridgeTest!.getCamera().zoom);
    await press(page, LAPTOP, 'forces-close');
    await press(page, LAPTOP, 'test-start');
    await page.clock.runFor(1_000);
    await expect.poll(async () => (await page.clock.runFor(500), byTestId(page, 'result-panel').isVisible()), { timeout: 30_000 }).toBe(true);
    await press(page, LAPTOP, 'result-fix');
    await press(page, LAPTOP, 'fix-where');
    await press(page, LAPTOP, 'fix-more');
    await expect(byTestId(page, 'forces-all')).toHaveAttribute('aria-pressed', 'true');
    await expect(byTestId(page, 'forces-source')).toHaveText(W.source.estimate);
    const a = await analysis(page);
    expect(a.loadCase).toBe('vehicle');
    // Today's own numbers: the slider at 20.7%, the free body diagram of the top's joint J7, and M18 picked out in yellow.
    expect(a.vehiclePosition).toBeCloseTo(0.20686, 4);
    const ends = wood.members.find((m) => m.id === 'M18')!;
    const { selection } = await editor(page);
    expect([ends.a, ends.b]).toContain(selection!.id);
    expect(a.fbd!.joint).toBe(selection!.id);
    expect(await page.evaluate(() => (window.__bridgeTest as unknown as { getFocus(): { ids: string[] } | null }).getFocus()?.ids)).toEqual(['M18']);
    expect(await page.evaluate(() => window.__bridgeTest!.getCamera().zoom), 'zoomed in').toBeGreaterThan(1.3 * whole);
    const free = await freeRect(page);
    const piece = (await bridgeBoxes(page)).find(([n]) => n === 'piece M18')![1];
    expect(inside(piece, free, 1), 'the piece is in view').toBe(true);
  });
});

test.describe('iPad', () => {
  test.use({ ...contextOf(IPAD_VIEW), deviceScaleFactor: 1 });

  test('AC-M23-72: at most 200 px high with a joint’s forces open, and everything can be reached by scrolling inside, never sideways', async ({ page }) => {
    await openFromTest(page, build.url(), IPAD_VIEW, 'heavy-river', wrong('heavy-river'));
    await page.waitForTimeout(450);
    await press(page, IPAD_VIEW, 'forces-all');
    const j = await page.evaluate(() => {
      const hook = window.__bridgeTest!;
      const d = hook.getDesign();
      const n = (id: string) => d.members.filter((m) => m.a === id || m.b === id).length;
      const busiest = d.joints.sort((p, q) => n(q.id) - n(p.id))[0];
      return hook.worldToScreen(busiest);
    });
    await page.touchscreen.tap(j.x, j.y);
    await expect(byTestId(page, 'fbd-panel')).toBeVisible();
    const b = await box(page, 'forces-panel');
    expect(b.height).toBeLessThanOrEqual(200.5);
    for (const id of ['load-case', 'vehicle-position', 'analysis-legend', 'analysis-mode-scaled', 'analysis-mode-capacity', 'analysis-explainer', 'fbd-sum-x', 'fbd-sum-y']) {
      const e = byTestId(page, id);
      await e.scrollIntoViewIfNeeded();
      const r = (await e.boundingBox())!;
      expect([r.y >= b.y - 1, r.x >= b.x - 1, r.x + r.width <= b.x + b.width + 1], id).toEqual([true, true, true]);
      expect(r.y + Math.min(r.height, 20), `${id}: its first line shows`).toBeLessThanOrEqual(b.y + b.height + 1);
    }
    const wide = await strip(page).evaluate((s) => [s, ...s.querySelectorAll('*')].filter((e) => e.scrollWidth > e.clientWidth + 1 && ['auto', 'scroll'].includes(getComputedStyle(e).overflowX)).length);
    expect(wide, 'nothing scrolls sideways').toBe(0);
  });
});
