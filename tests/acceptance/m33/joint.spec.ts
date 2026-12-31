// M33 [Browser]: a joint's forces (AC-M33-04). Contract: support/words.ts.
import { expect, test, type Page } from '@playwright/test';
import { analysis, byTestId, editor, useTestBuild } from '../../support/game';
import { contextOf, LAPTOP, press } from '../m20/support/toolbar';
import { openForces } from '../m23/support/forces-page';
import { BRIDGES } from './support/bridges';
import { BALANCED, OWN_WEIGHT, PIECE_WORDS, over } from './support/words';

const build = useTestBuild();
test.use(contextOf(LAPTOP));

async function select(page: Page, id: string) {
  const at = await page.evaluate((j) => {
    const hook = window.__bridgeTest!;
    const p = [...hook.getDesign().joints, ...hook.getLevel().anchors].find((x) => x.id === j)!;
    return hook.worldToScreen(p);
  }, id);
  await page.mouse.click(at.x, at.y);
  expect((await editor(page)).selection, 'fixture check').toEqual({ kind: 'joint', id });
}

test('AC-M33-04: the title, the weight, the support and piece rows, the line under the sums and the count over the limit', async ({ page }) => {
  const b = BRIDGES['a truck, a support hardest'];
  await openForces(page, build.url(), LAPTOP, b.level, b.design(), 'all');
  await press(page, LAPTOP, 'tool-select');
  const panel = byTestId(page, 'fbd-panel');
  const title = panel.locator('.fbd-title');

  await select(page, 'A1');
  await expect(title).toHaveText('Forces at joint A1');
  await expect(panel.locator('[data-testid="fbd-row"][data-kind="reaction"]')).toHaveText(/^From the support: \d+\.\d\d kN, pushes [a-z ]+ +\[Fx /);

  // The road joint under the truck in the worst case: it has a load and pieces.
  const joint = await page.evaluate(() => {
    const hook = window.__bridgeTest!;
    const d = hook.getDesign();
    const x = hook.getAnalysis().vehicle!.wheels[0].x;
    return [...d.joints].filter((j) => Math.abs(j.y) < 0.01).sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x))[0].id;
  });
  await select(page, joint);
  await expect(title).toHaveText(`Forces at joint ${joint}`);
  const a = await analysis(page);
  const fbd = a.fbd!;
  const arrow = fbd.arrows.find((x) => x.kind === 'load')!;
  await expect(panel.locator('[data-testid="fbd-row"][data-kind="load"]')).toHaveText(new RegExp(`^Weight here: ${Math.hypot(arrow.fx, arrow.fy).toFixed(2)} kN, acts down `));
  await expect(byTestId(page, 'fbd-load-part')).toHaveText(fbd.loadParts.map((p) => `${p.kind === 'self-weight' ? OWN_WEIGHT : p.label}: ${Math.abs(p.fy).toFixed(2)} kN`));
  const rows = panel.locator('[data-testid="fbd-row"][data-kind="member"]');
  expect(await rows.count()).toBeGreaterThan(1);
  for (const row of await rows.all()) {
    const id = (await row.getAttribute('data-id'))!;
    const state = a.members.find((m) => m.id === id)!.state;
    await expect(row).toHaveText(new RegExp(`^${id} \\([A-Za-z ]+, ${PIECE_WORDS[state]}\\): \\d+\\.\\d\\d kN, `));
  }

  await expect(byTestId(page, 'fbd-sum-x')).toHaveText('ΣFx = 0.00 kN');
  await expect(byTestId(page, 'fbd-sum-y')).toHaveText('ΣFy = 0.00 kN');
  const line = panel.getByText(BALANCED, { exact: true });
  await line.scrollIntoViewIfNeeded();
  await expect(line).toBeVisible();
  expect((await line.boundingBox())!.y, 'under the sums').toBeGreaterThanOrEqual((await byTestId(page, 'fbd-sum-y').boundingBox())!.y);

  const n = a.members.filter((m) => m.utilisation > 1).length;
  if (n) await expect(byTestId(page, 'analysis-overloaded')).toHaveText(over(n));
});

test('AC-M33-04: above 100% the bar counts the pieces "over the limit (drawn thick)"', async ({ page }) => {
  const b = BRIDGES['a car, a piece hardest'];
  await openForces(page, build.url(), LAPTOP, b.level, b.design(), 'all');
  const n = (await analysis(page)).members.filter((m) => m.utilisation > 1).length;
  expect(n, 'fixture check').toBeGreaterThan(0);
  await expect(byTestId(page, 'analysis-overloaded')).toHaveText(over(n));
});
