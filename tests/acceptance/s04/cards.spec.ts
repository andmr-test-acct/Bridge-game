import { expect, test } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { card, d, press, scene, state } from './room';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
// Revised 2026-12-27 (S11: the cards' Put it back reads Reset; the user agreed)
const restore = 'Reset', watch = 'Watch the closest call', why = 'Why did it break?';
// Revised 2026-12-29 (S16: the held and held-extreme cards also offer the next heavier vehicle; the user agreed)
const truck = 'Try a truck';
for (const [bridge, strength, traffic, ending, heading, actions] of [
  ['starter', 'severe', true, 'fell', 'Down it came!', [restore, 'Watch again', 'Edit', why]],
  ['cut', 'strong', false, 'cut', 'The road is cut', [restore, 'Watch again', 'Edit']],
  ['damaged', 'severe', true, 'damaged', 'Still standing, but damaged', [restore, 'Try Extreme', watch, why]],
  ['damaged', 'extreme', false, 'damaged', 'Still standing, but damaged', [restore, watch, why]],
  ['starter', 'strong', true, 'held', 'Your bridge held!', ['Try Severe', truck, watch, 'Edit']],
  ['crossing', 'severe', true, 'held', 'Your bridge held!', ['Try Extreme', truck, watch, 'Edit']],
  ['starter', 'extreme', false, 'held', 'Your bridge held!', [restore, truck, watch, 'Edit']],
  ['crossing', 'extreme', true, 'held-extreme', 'It held at Extreme!', ['Now try to smash the starter bridge', truck, watch, 'Edit', 'Change bridge']],
] as const) {
  test(`AC-S4-07: ${bridge} ${strength} traffic ${traffic} shows only the ${ending} card with its actions and result`, async ({ page }) => {
    await scene(page, build.url(), bridge);
    await card(page, strength, traffic);
// Revised 2026-12-26 (S5: quake cards stay faceless; the user agreed)
    const result = d(page, 'card');
    await expect(d(page, 'card-face')).toHaveCount(0);
    const run = (await state(page))!;
    expect(run.ending).toBe(ending);
    await expect(result).toHaveRole('region');
    await expect(result).toHaveAccessibleName(/\S/);
    await expect(result.getByRole('heading')).toHaveText(heading);
    await expect(result.getByRole('button')).toHaveText([...actions]);
    await expect(result.getByRole('button').first()).toBeFocused();
    await expect(d(page, 'top')).toBeVisible();
    for (const id of ['dock', 'skip', 'why-card']) await expect(d(page, id)).toBeHidden();
    await expect(page.getByTestId('forces-panel')).toBeHidden();
    if (ending.startsWith('held')) await expect(result).toContainText(new RegExp(strength + ' earthquake.*Road open', 'i'));
    else {
      const { broken, pieces, loose } = run.tally;
      await expect(result).toContainText(`${broken} of ${pieces} pieces broke`);
      if (!loose) await expect(result).toContainText('No supports came loose');
    }
    if (!traffic) await expect(result).toContainText('Traffic was off.');
    if (ending !== 'held-extreme') await expect(page.getByTestId('celebration')).toHaveCount(0);
  });
}

for (const [initial, next] of [['strong', 'severe'], ['severe', 'extreme']] as const) {
  test(`AC-S4-07: Try ${next} ignores the first half second, then starts fresh from ${initial} with nothing broken`, async ({ page }) => {
    await scene(page, build.url(), 'crossing');
    await card(page, initial);
    const before = (await state(page))!.frame;
    await page.clock.runFor(490);
    await d(page, 'stronger').dispatchEvent('click');
    await expect(d(page, 'card')).toBeVisible();
    await page.clock.runFor(20);
    await press(page, 'stronger');
    await page.clock.runFor(60);
    expect(await state(page)).toMatchObject({ strength: next, phase: 'shaking' });
    // Revised 2026-12-30 (S19, the user agreed): a stronger try on an unbroken bridge starts fresh.
    expect((await state(page))!.frame).toBeLessThan(before);
  });
}

test('AC-S4-07: Extreme paper falls once behind the card for about 2.5 seconds', async ({ page }) => {
  await scene(page, build.url(), 'crossing');
  await card(page, 'extreme');
  const rain = page.getByTestId('celebration');
  await expect(rain).toBeVisible();
  await expect(rain).toHaveCSS('pointer-events', 'none');
  await page.clock.runFor(2200);
  await expect(rain).toBeVisible();
  await page.clock.runFor(600);
  await expect(rain).toHaveCount(0);
  await press(page, 'watch');
  await page.clock.runFor(900);
  await press(page, 'skip');
  await expect(d(page, 'card')).toBeVisible();
  await expect(rain).toHaveCount(0);
  await page.clock.runFor(550);
  await press(page, 'edit');
  await press(page, 'done-edit');
  await expect(rain).toHaveCount(0);
});

test('AC-S4-07: Change bridge works through falling paper and opens the shelf', async ({ page }) => {
  await scene(page, build.url(), 'crossing');
  await card(page, 'extreme');
  await page.clock.runFor(650);
  await expect(page.getByTestId('celebration')).toBeVisible();
  await press(page, 'change');
  await expect(d(page, 'shelf')).toBeVisible();
});

test('AC-S4-07: Reduce Motion keeps the held stamp still and prevents Extreme rain', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await scene(page, build.url(), 'crossing');
  await card(page, 'extreme');
  const stamp = d(page, 'card').getByRole('heading');
  const before = await stamp.boundingBox();
  for (const ms of [0, 300, 600, 1200]) {
    await page.clock.runFor(ms);
    expect(await stamp.boundingBox()).toEqual(before);
    expect(await stamp.evaluate(e => e.getAnimations({ subtree: true }).length)).toBe(0);
    await expect(page.getByTestId('celebration')).toHaveCount(0);
  }
});

test('AC-S4-07: the main Extreme action changes from the saved survivor to the ready starter', async ({ page }) => {
  await scene(page, build.url(), 'crossing');
  await card(page, 'extreme');
  await page.clock.runFor(550);
  await press(page, 'starter-again');
  expect(await state(page)).toMatchObject({ bridge: { kind: 'starter' }, phase: 'ready', tally: { pieces: 24 } });
});
