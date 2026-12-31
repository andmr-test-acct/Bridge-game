// M5 acceptance: the free body diagram breaks the applied load into parts (AC-M5-26), and Force Analysis
// opens on Worst case (AC-M5-27).
//
// Contract: getAnalysis().fbd.loadParts lists the selected joint's self-weight share and each wheel's share
// (labels "<Vehicle>, <front|middle|rear> axle", or "Truck 1/2, …" in the convoy). The FBD panel shows the load
// row "Weight here" (M33 revision, AC-M33-04), and one data-testid="fbd-load-part" row per part, the self-weight one
// reading "The bridge's own weight".
import { expect, test, type Page } from '@playwright/test';
import { MATERIALS } from '../../../src/core/materials';
import { analysis, byTestId, clickAt, loadFixture, openLevel, useTestBuild } from '../../support/game';

const build = useTestBuild();
const G = 9.81;

type Design = { joints: { id: string; x: number; y: number }[]; members: { id: string; a: string; b: string; material: keyof typeof MATERIALS }[] };

async function open(page: Page): Promise<Design> {
  await openLevel(page, build.url(), { ...loadFixture<Record<string, unknown>>('levels/balance-12m.json'), vehicleChoice: true });
  const d = loadFixture<Design>('designs/balance-warren.json');
  for (const m of d.members) if ((m.material as string) === 'wood') m.material = 'steel';
  await page.evaluate((json) => window.__bridgeTest!.loadDesign(json), JSON.stringify(d));
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 6, y: 0.5 }, zoom: 70 }));
  return d;
}

/** Half the weight of every member meeting at the joint (kN). */
function selfWeightAt(d: Design, joint: string): number {
  const pos = new Map<string, { x: number; y: number }>([
    ['A1', { x: 0, y: 0 }],
    ['A2', { x: 12, y: 0 }],
    ...d.joints.map((j) => [j.id, j] as [string, { x: number; y: number }]),
  ]);
  return d.members
    .filter((m) => m.a === joint || m.b === joint)
    .reduce((sum, m) => {
      const a = pos.get(m.a)!;
      const b = pos.get(m.b)!;
      return sum + (MATERIALS[m.material].massPerMetre * Math.hypot(b.x - a.x, b.y - a.y) * G) / 1000 / 2;
    }, 0);
}

async function selectJoint(page: Page, d: Design, id: string) {
  const j = d.joints.find((x) => x.id === id)!;
  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: j.x, y: j.y });
  await expect.poll(async () => (await analysis(page)).fbd?.joint).toBe(id);
}

test('AC-M5-26: the applied load is split into self-weight and each wheel on the joint; the parts add up', async ({ page }) => {
  const d = await open(page);
  await byTestId(page, 'vehicle-picker').selectOption('heavy-truck');
  await byTestId(page, 'analysis-toggle').click();
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  // Heavy truck: travel = 12 m deck + 5.5 m wheelbase; s = 0.4 puts the front axle at x = 7 (halfway D3–D4),
  // the middle axle at x = 3 (halfway D1–D2) and the rear axle at x = 1.5 (three quarters of the way A1–D1).
  await byTestId(page, 'vehicle-position').fill('0.4');

  const truck = 7200 * G / 1000;
  const cases: [string, Record<string, number>][] = [
    ['D3', { 'Heavy truck, front axle': 0.5 * 0.25 * truck }],
    ['D1', { 'Heavy truck, middle axle': 0.5 * 0.375 * truck, 'Heavy truck, rear axle': 0.75 * 0.375 * truck }],
    ['D5', {}],
  ];
  for (const [joint, wheels] of cases) {
    await selectJoint(page, d, joint);
    const fbd = (await analysis(page)).fbd!;
    const self = fbd.loadParts.filter((p) => p.kind === 'self-weight');
    expect(self, joint).toHaveLength(1);
    expect(self[0].label).toBe('Self-weight');
    expect(self[0].fy).toBeCloseTo(-selfWeightAt(d, joint), 2);
    const got = Object.fromEntries(fbd.loadParts.filter((p) => p.kind === 'wheel').map((p) => [p.label, -p.fy]));
    expect(Object.keys(got).sort(), joint).toEqual(Object.keys(wheels).sort());
    for (const [label, kN] of Object.entries(wheels)) expect(got[label], `${joint}: ${label}`).toBeCloseTo(kN, 2);

    const load = fbd.arrows.find((a) => a.kind === 'load')!;
    expect(fbd.loadParts.reduce((s, p) => s + p.fy, 0)).toBeCloseTo(load.fy, 2);
    expect(fbd.loadParts.reduce((s, p) => s + p.fx, 0)).toBeCloseTo(load.fx, 2);

    await expect(byTestId(page, 'fbd-panel')).toContainText('Weight here: '); // M33 revision
    await expect(byTestId(page, 'fbd-load-part')).toHaveCount(fbd.loadParts.length);
    for (const p of fbd.loadParts) await expect(byTestId(page, 'fbd-panel')).toContainText(`${p.kind === 'self-weight' ? "The bridge's own weight" : p.label}: ${Math.abs(p.fy).toFixed(2)} kN`); // M33 revision
  }
});

test('AC-M5-26: the Self-weight load case lists only self-weight; the convoy names Truck 1 and Truck 2', async ({ page }) => {
  const d = await open(page);
  await byTestId(page, 'analysis-toggle').click();
  await page.selectOption('[data-testid="load-case"]', 'self-weight');
  await selectJoint(page, d, 'D1');
  expect((await analysis(page)).fbd!.loadParts.map((p) => p.kind)).toEqual(['self-weight']);
  await expect(byTestId(page, 'fbd-load-part')).toHaveText([/^The bridge's own weight: /]); // M33 revision

  await byTestId(page, 'vehicle-picker').selectOption('truck-convoy');
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  // Two trucks: axles at 0, 4, 7 and 11 m behind the front; travel = 12 + 11 = 23 m. s = 0.52 puts the front axle
  // at x = 11.96, truck 2's front axle at x = 4.96 and its rear axle at x = 0.96 (about halfway A1–D1).
  await byTestId(page, 'vehicle-position').fill('0.52');
  const labels = (await analysis(page)).fbd!.loadParts.map((p) => p.label);
  expect(labels).toContain('Truck 2, rear axle');
  await expect(byTestId(page, 'fbd-panel')).toContainText('Truck 2, rear axle'); // M33 revision (AC-M33-04): the parts say what's here
});

test('AC-M5-27: Force Analysis opens on Worst case, then remembers the last load case chosen', async ({ page }) => {
  await open(page);
  await byTestId(page, 'analysis-toggle').click();
  expect((await analysis(page)).loadCase).toBe('envelope');
  await expect(byTestId(page, 'load-case')).toHaveValue('envelope');
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  await byTestId(page, 'analysis-toggle').click();
  await byTestId(page, 'analysis-toggle').click();
  expect((await analysis(page)).loadCase).toBe('vehicle');
});
