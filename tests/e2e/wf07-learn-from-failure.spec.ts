// WF-07 Learn from failure, M7 form (docs/TESTING.md §5): a wood bridge fails under the truck and the banner names
// member X; Replay opens at the moment of failure with X highlighted; one step forward shows X broken; back to
// build, strengthen the bridge (steel instead of wood), test again and pass. M9 adds Explain and See it.
import { expect, test } from '@playwright/test';
import { byTestId, design, useTestBuild } from '../support/game';
import { replay } from '../support/hook-m07';
import { runTest, useDesign } from '../support/loop';
import { openWarren, warrenDesign } from '../support/replay';

const build = useTestBuild();
test.setTimeout(90_000);

test('WF-07: learn from failure (M7: the replay)', async ({ page }) => {
  // 1. The wood bridge fails, and the banner names the member.
  await openWarren(page, build.url(), 'wood', ['truck']);
  const failed = await runTest(page);
  expect(failed.passed).toBe(false);
  const x = failed.failure!.memberId!;
  await expect(byTestId(page, 'failure-banner')).toContainText(`member ${x} failed`);

  // 2. Replay opens at the moment of failure, with X highlighted and the banner kept in view.
  await byTestId(page, 'result-replay').click();
  await expect(byTestId(page, 'replay-bar')).toBeVisible();
  const opened = (await replay(page))!;
  const breakFrame = opened.marks.find((m) => m.kind === 'failure')!.frame;
  expect(opened).toMatchObject({ frame: breakFrame - 1, playing: false });
  expect(opened.highlight?.member).toBe(x);
  expect(opened.members.find((m) => m.id === x)!.broken).toBe(false);
  await expect(byTestId(page, 'replay-banner')).toHaveText(failed.banner!);
  await expect(byTestId(page, 'replay-clock')).toHaveText(`${((breakFrame - 1) / 60).toFixed(2)} s`);

  // 3. One step forward shows X broken; a step back shows it whole again (the "." and "," keys do the same).
  await byTestId(page, 'replay-step-forward').click();
  expect((await replay(page))!.members.find((m) => m.id === x)!.broken).toBe(true);
  await page.keyboard.press(',');
  expect((await replay(page))!.members.find((m) => m.id === x)!.broken).toBe(false);

  // 4. Back to build, with the design as it was; strengthen it, test again and pass.
  const before = await design(page);
  await byTestId(page, 'replay-build').click();
  await expect(byTestId(page, 'replay-bar')).toBeHidden();
  await expect(byTestId(page, 'tool-build')).toBeEnabled();
  expect(await design(page)).toEqual(before);
  await useDesign(page, warrenDesign('steel'));
  const passed = await runTest(page);
  expect(passed.outcome).toBe('win');
  await expect(byTestId(page, 'result-replay')).toBeVisible();
});
