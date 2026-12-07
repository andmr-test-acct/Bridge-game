// Revised 2026-12-07 for AC-M13-04: the status is read from "result-status", inside the result title.
// WF-06 Over budget (docs/TESTING.md §5): build a bridge that's too expensive and test it; the level fails with
// an over-budget reason; reduce the cost, test again and pass.
import { expect, test } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { openApp, result, runTest, startLevel, starterLevel, useDesign } from '../../support/loop';

const build = useTestBuild();

test('WF-06: over budget, then reduce the cost and pass', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  const ref = starterLevel(1).reference as { schemaVersion: 1; joints: { id: string; x: number; y: number }[]; members: { id: string; a: string; b: string; material: string }[] };
  // The reference plus an extra road "layer" over the top: it still crosses, but costs too much.
  const tops = ref.joints.filter((j) => j.y === 1.5);
  const extraJoints = tops.map((t, i) => ({ id: `U${i + 1}`, x: t.x, y: 3 }));
  const extra = [
    ...tops.map((t, i) => ({ id: `X${i + 1}`, a: t.id, b: `U${i + 1}`, material: 'road' })),
    ...extraJoints.slice(1).map((u, i) => ({ id: `Y${i + 1}`, a: extraJoints[i].id, b: u.id, material: 'road' })),
  ];
  await useDesign(page, ref);
  await useDesign(page, { ...ref, joints: [...ref.joints, ...extraJoints], members: [...ref.members, ...extra] });
  const over = await runTest(page);
  expect(over).toMatchObject({ outcome: 'win', passed: false, stars: 0 });
  expect(over.overBudgetBy).toBeGreaterThan(0);
  await expect(byTestId(page, 'result-status')).toHaveText(/^Not passed — over budget by \$/);

  await byTestId(page, 'result-back').click();
  await byTestId(page, 'undo').click(); // back to the reference design
  const ok = await runTest(page);
  expect(ok.passed).toBe(true);
  expect((await result(page))!.overBudgetBy).toBeNull();
});
