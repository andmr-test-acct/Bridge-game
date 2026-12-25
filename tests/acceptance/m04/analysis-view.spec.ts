// Revised 2026-12-25 (M23, Force Analysis; the user agreed): "stretched", was "pulled" (AC-M23-69, 72).
// M19b1 revision, 2026-12-22: the member tooltip says "stretched" or "squeezed", not tension or compression (AC-M19-14).
// Revised 2026-12-08 for AC-M13-25: the unstable warning's text is the new wording (the warning is also shown first and hides the slider, legend, scale, explainer and toggles; tests/acceptance/m13/unstable-warning.spec.ts checks that).
// M4 acceptance: the Force Analysis view (docs/acceptance/M04-force-analysis.md).
import { expect, test, type Page } from '@playwright/test';
import {
  analysis,
  byTestId,
  clickAt,
  design,
  drawnArrows,
  loadDesignFixture,
  loadFixture,
  moveTo,
  openLevel,
  useTestBuild,
} from '../../support/game';

const build = useTestBuild();

async function open(page: Page, designName: string, level: unknown = loadFixture('levels/m4-analysis.json')) {
  await openLevel(page, build.url(), level);
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 2, y: 1 }, zoom: 80 }));
  await loadDesignFixture(page, designName);
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** Darkness of a colour (0 = white): "colour strength". */
const strength = (hex: string) => 765 - rgb(hex).reduce((s, c) => s + c, 0);

test('AC-M4-12: the Force Analysis button toggles the view; members show tension blue, compression red, strength by utilisation', async ({ page }) => {
  await open(page, 'm4-king-post');
  const toggle = byTestId(page, 'analysis-toggle');
  expect((await analysis(page)).open).toBe(false);
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');

  const a = await analysis(page);
  expect(a.open).toBe(true);
  expect(a.stable).toBe(true);
  expect(a.members.map((m) => m.id).sort()).toEqual(['M1', 'M2', 'M3', 'M4', 'M5']);
  for (const m of a.members) {
    const [r, , b] = rgb(m.colour);
    if (m.state === 'tension') expect(b, `${m.id} tension should be blue (${m.colour})`).toBeGreaterThan(r);
    if (m.state === 'compression') expect(r, `${m.id} compression should be red (${m.colour})`).toBeGreaterThan(b);
    expect(m.dashed).toBe(false);
  }
  // Under self-weight the top diagonals are in compression and the hanger in tension.
  expect(a.members.find((m) => m.id === 'M3')!.state).toBe('compression');
  expect(a.members.find((m) => m.id === 'M5')!.state).toBe('tension');

  // Colour strength increases with utilisation, within each state. Pairs must differ
  // by more than 1 percentage point, comfortably above the error from rounding each
  // colour channel to a whole number.
  let pairs = 0;
  for (const p of a.members) {
    for (const q of a.members) {
      if (p.state === q.state && p.utilisation > q.utilisation + 0.01) {
        pairs++;
        expect(strength(p.colour), `${p.id} (${p.utilisation}) darker than ${q.id} (${q.utilisation})`).toBeGreaterThan(strength(q.colour));
      }
    }
  }
  expect(pairs, 'fixture should give members of the same state different utilisations').toBeGreaterThan(0);

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  const closed = await analysis(page);
  expect(closed.open).toBe(false);
  expect(closed.stable).toBeNull();
  expect(closed.members).toEqual([]);
});

test('AC-M4-12: slack cables are drawn grey and dashed with zero force', async ({ page }) => {
  await open(page, 'm4-pratt-cables');
  await byTestId(page, 'analysis-toggle').click();
  const a = await analysis(page);
  expect(a.stable).toBe(true);
  for (const id of ['K1', 'K2']) {
    const m = a.members.find((x) => x.id === id)!;
    expect(m.state).toBe('slack');
    expect(m.force).toBe(0);
    expect(m.dashed).toBe(true);
    const [r, g, b] = rgb(m.colour);
    expect(Math.max(r, g, b) - Math.min(r, g, b), `${m.colour} should be grey`).toBeLessThanOrEqual(24);
  }
  expect(a.members.filter((m) => m.dashed).map((m) => m.id).sort()).toEqual(['K1', 'K2']);
});

test('AC-M4-13: hovering a member shows its force, capacity and utilisation, matching the solver', async ({ page }) => {
  await open(page, 'm4-king-post');
  await byTestId(page, 'analysis-toggle').click();
  await moveTo(page, { x: 2, y: 1 }); // middle of the hanger M5
  const tip = byTestId(page, 'member-tooltip');
  await expect(tip).toBeVisible();
  const m = (await analysis(page)).members.find((x) => x.id === 'M5')!;
  const text = (await tip.textContent()) ?? '';
  expect(text).toContain(`${Math.abs(m.force).toFixed(1)} kN`);
  expect(text).toContain(`${m.capacity.toFixed(1)} kN`);
  expect(text).toContain(`${Math.round(m.utilisation * 100)}%`);
  expect(text).toContain({ tension: 'stretched', compression: 'squeezed', slack: 'loose' }[m.state]); // M19b1 revision

  await moveTo(page, { x: 3.5, y: 3.5 }); // empty space
  await expect(tip).toBeHidden();
});

test('AC-M4-16: an unstable design says so, highlights free joints and shows no forces', async ({ page }) => {
  await open(page, 'm4-square');
  await byTestId(page, 'analysis-toggle').click();
  // M23 revision (AC-M23-70; the user agreed): the strip's own message.
  await expect(byTestId(page, 'forces-title')).toHaveText('This bridge can move, so nothing can be measured yet');
  await expect(byTestId(page, 'forces-text')).toHaveText('The 2 ringed joints are free to swing. Triangles stop a bridge from moving.');
  const a = await analysis(page);
  expect(a.stable).toBe(false);
  expect([...a.freeJoints].sort()).toEqual(['J1', 'J2']);
  expect(a.members).toEqual([]);
  expect(a.reactions).toEqual([]);

  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 0, y: 2 });
  expect((await analysis(page)).fbd).toBeNull();
  await expect(byTestId(page, 'fbd-panel')).toBeHidden();
  expect(await drawnArrows(page)).toEqual([]);
});

test('AC-M4-17: editing re-runs the analysis; analysing never changes the design', async ({ page }) => {
  await open(page, 'm4-king-post');
  const before = await design(page);
  await byTestId(page, 'analysis-toggle').click();
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  await page.selectOption('[data-testid="load-case"]', 'envelope');
  await page.selectOption('[data-testid="load-case"]', 'self-weight');
  expect(await design(page)).toEqual(before);

  const rev = (await analysis(page)).revision;
  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 2, y: 1 }); // the hanger M5
  await page.keyboard.press('Delete');
  await expect.poll(async () => (await analysis(page)).revision).toBeGreaterThan(rev);
  expect((await analysis(page)).stable).toBe(false); // deck joint J1 can now drop

  await page.keyboard.press('Control+z');
  await expect.poll(async () => (await analysis(page)).stable).toBe(true);
  expect((await analysis(page)).members.map((m) => m.id)).toContain('M5');
  expect(await design(page)).toEqual(before);
});

test('AC-M4-18: anchor reactions are drawn as arrows; soil anchors show capacity and utilisation', async ({ page }) => {
  const level = loadFixture<{ anchors: Record<string, unknown>[] }>('levels/m4-analysis.json');
  level.anchors[1] = { ...level.anchors[1], type: 'soil', capacity: 15 };
  await open(page, 'm4-king-post', level);
  await byTestId(page, 'analysis-toggle').click();

  const a = await analysis(page);
  const arrows = await drawnArrows(page);
  for (const id of ['A1', 'A2']) {
    const r = a.reactions.find((x) => x.id === id)!;
    const arrow = arrows.find((x) => x.kind === 'reaction' && x.id === id);
    expect(arrow, `reaction arrow at ${id}`).toBeDefined();
    const dx = arrow!.to.x - arrow!.from.x;
    const dy = arrow!.to.y - arrow!.from.y;
    const len = Math.hypot(dx, dy);
    const mag = Math.hypot(r.fx, r.fy);
    expect(dx / len).toBeCloseTo(r.fx / mag, 2);
    expect(dy / len).toBeCloseTo(-r.fy / mag, 2); // screen y points down
  }

  const r2 = a.reactions.find((x) => x.id === 'A2')!;
  expect(r2.capacity).toBe(15);
  const label = byTestId(page, 'anchor-label-A2');
  await expect(label).toBeVisible();
  await expect(label).toContainText('15.0 kN');
  await expect(label).toContainText(`${Math.round(r2.utilisation! * 100)}%`);
  await expect(byTestId(page, 'anchor-label-A1')).toHaveCount(0);
});
