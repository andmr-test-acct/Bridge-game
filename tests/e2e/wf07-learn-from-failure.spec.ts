// WF-07 Learn from failure, M7 form (docs/TESTING.md §5): a wood bridge fails under the truck and the banner names
// member X; Replay opens at the moment of failure with X highlighted; one step forward shows X broken; back to
// build, strengthen the bridge (steel instead of wood), test again and pass. M9 (extended; revised 2026-12-25 for M23, Help me fix it; the user agreed):
// Help me fix it in the replay bar closes the replay and opens the strip on that failure: what to try, where, why, and the moment again; Open
// Force Analysis goes to the failed member's joint at the failure position.
import { expect, test } from '@playwright/test';
import { byTestId, design, useTestBuild } from '../support/game';
import { replay } from '../support/hook-m07';
import { physicsText } from '../support/explain';
import { analysisM5, fixInfo, fixMarks, focus } from '../support/hook-m09';
import { runTest, useDesign } from '../support/loop';
import { openWarren, warrenDesign } from '../support/replay';

const build = useTestBuild();
test.setTimeout(90_000);

test('WF-07: learn from failure (M7: the replay)', async ({ page }) => {
  // 1. The wood bridge fails, and the banner says what broke in plain words (revised 2026-12-24).
  await openWarren(page, build.url(), 'wood', ['truck']);
  const failed = await runTest(page);
  expect(failed.passed).toBe(false);
  const x = failed.failure!.memberId!;
  await expect(byTestId(page, 'failure-banner')).toHaveText('The top of your bridge was squeezed too hard and gave way.'); // Revised 2026-12-25 (the user's play-test: AC-M23-30)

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

  // 4. Help me fix it, in the replay bar (M23 revision: was Explain): the replay closes, and the strip asks a question about this failure.
  await byTestId(page, 'replay-fix').click();
  await expect(byTestId(page, 'replay-bar')).toBeHidden();
  await expect(byTestId(page, 'fix-title')).toHaveText(failed.banner!);
  await expect(byTestId(page, 'fix-text')).toHaveText('What could make it stronger there?');

  // 5. Where outlines the piece that broke; Why says what happened to it; Rewatch plays the moment.
  await byTestId(page, 'fix-more').click();
  expect((await fixMarks(page)).map((m) => m.id)).toEqual([x]);
  expect(await physicsText(page), 'What happened names the piece that broke').toContain(`member ${x} failed`);
  await byTestId(page, 'fix-rewatch').click();
  expect((await fixInfo(page))!.rewatch).toMatchObject({ playing: true });

  // 6. Open Force Analysis: on the failed member's joint at the failure position.
  const before = await design(page);
  await byTestId(page, 'fix-where').click();
  await byTestId(page, 'fix-more').click();
  await expect(byTestId(page, 'fix-panel')).toBeHidden();
  const a = await analysisM5(page);
  expect(a.open).toBe(true);
  expect(['self-weight', 'vehicle']).toContain(a.loadCase);
  expect(a.fbd?.joint, 'a joint of the failed member').toBeTruthy();
  expect(await focus(page)).toMatchObject({ kind: 'member', ids: [x] });
  expect(await design(page)).toEqual(before);

  // 7. Strengthen the bridge (steel instead of wood), test again and pass: nothing to fix.
  await useDesign(page, warrenDesign('steel'));
  const passed = await runTest(page);
  expect(passed.outcome).toBe('win');
  await expect(byTestId(page, 'result-fix')).toBeHidden();
  await expect(byTestId(page, 'result-replay')).toBeVisible();
});
