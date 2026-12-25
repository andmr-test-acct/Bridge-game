// WF-07 Learn from failure, M7 form (docs/TESTING.md §5): a wood bridge fails under the truck and the banner names
// member X; Replay opens at the moment of failure with X highlighted; one step forward shows X broken; back to
// build, strengthen the bridge (steel instead of wood), test again and pass. M9 (extended): Explain in the replay bar
// opens the side panel with the card for that failure, which stays open while stepping and scrubbing; See it opens
// Force Analysis on the failed member's joint at the failure position, with the panel still open.
import { expect, test } from '@playwright/test';
import { byTestId, design, useTestBuild } from '../support/game';
import { replay } from '../support/hook-m07';
import { analysisM5, explanation, focus } from '../support/hook-m09';
import { runTest, useDesign } from '../support/loop';
import { openWarren, seek, warrenDesign } from '../support/replay';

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

  // 4. Explain, in the replay bar: the side panel opens with the card for this failure, and stays open.
  await byTestId(page, 'replay-explain').click();
  await expect(byTestId(page, 'explain-panel')).toBeVisible();
  const card = (await explanation(page))!;
  expect(card.what, 'the card names the member that broke').toContain(`member ${x} failed`);
  expect(card.fixes.length).toBeGreaterThanOrEqual(2);

  // 5. Step and scrub with the panel open.
  await byTestId(page, 'replay-step-forward').click();
  await seek(page, Math.floor(opened.frameCount / 2));
  await expect(byTestId(page, 'explain-panel')).toBeVisible();
  expect(await explanation(page)).toEqual(card);

  // 6. See it: Force Analysis on the failed member's joint at the failure position, the panel still open.
  const before = await design(page);
  await byTestId(page, 'card-see-it').click();
  await expect(byTestId(page, 'replay-bar')).toBeHidden();
  await expect(byTestId(page, 'explain-panel')).toBeVisible();
  const a = await analysisM5(page);
  expect(a.open).toBe(true);
  expect(['self-weight', 'vehicle']).toContain(a.loadCase);
  expect(a.fbd?.joint, 'a joint of the failed member').toBeTruthy();
  expect(await focus(page)).toMatchObject({ kind: 'member', ids: [x] });
  expect(await design(page)).toEqual(before);

  // 7. Strengthen the bridge (steel instead of wood), test again and pass; the new test closes the panel.
  await useDesign(page, warrenDesign('steel'));
  const passed = await runTest(page);
  expect(passed.outcome).toBe('win');
  await expect(byTestId(page, 'explain-panel')).toBeHidden();
  await expect(byTestId(page, 'result-replay')).toBeVisible();
});
