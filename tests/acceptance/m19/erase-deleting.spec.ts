// M19a acceptance, slice 2: deleting by keyboard still works, the Delete button is gone, and Erase covers it all by touch (AC-M19-03).
// The exact level-note texts are in level-note.test.ts.
//
// Contract: no element with data-testid="delete"; nothing appears beside a selection; tool-erase and getErase() as in erase.spec.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, clickAt, design, editor, jointAt, useTestBuild } from '../../support/game';
import { toolInUse } from '../../support/hook-m19';
import { Fingers, IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { advance, allBut, IN_P1, jointIds, LAPTOP, memberIds, near, openWith, PIER, stopClock } from './support/slice2-erase';

const build = useTestBuild();

/** Every control on show, by test ID. */
const controls = (page: Page) =>
  page.locator('button, [role="button"], [role="tooltip"]').evaluateAll((es) => es.filter((e) => e.checkVisibility({ visibilityProperty: true })).map((e) => e.getAttribute('data-testid') ?? e.textContent));

test('AC-M19-03: Delete and Backspace still delete the selection and sell a pier; there is no Delete button, and nothing appears beside a selection', async ({ page }) => {
  await openWith(page, build.url(), LAPTOP, 'river-crossing', PIER);
  await expect(byTestId(page, 'tool-erase'), 'Erase is there').toBeVisible();
  await expect(byTestId(page, 'delete'), 'Delete is not').toHaveCount(0);
  await expect(byTestId(page, 'level-note')).toContainText('To sell it, tap it with the Erase tool, or tap it again in the water.');

  await byTestId(page, 'tool-select').click();
  const none = await controls(page);
  expect(none, 'fixture check: the toolbar is in the list').toContain('tool-select');

  await clickAt(page, { x: 8, y: -2 });
  expect((await editor(page)).selection).toEqual({ kind: 'member', id: 'M7' });
  expect(await controls(page), 'nothing new for a member').toEqual(none);
  await page.keyboard.press('Delete');
  expect(await memberIds(page)).toEqual(allBut(PIER, ['M7']));

  await clickAt(page, { x: 7, y: 1.5 });
  expect((await editor(page)).selection).toEqual({ kind: 'joint', id: 'J3' });
  expect(await controls(page), 'nothing new for a joint').toEqual(none);
  await page.keyboard.press('Backspace');
  expect(await memberIds(page), 'J3 with M3, M5 and M6').toEqual(['M1', 'M2', 'M4', 'M8']);
  await byTestId(page, 'undo').click();

  const before = await design(page);
  for (const key of ['Delete', 'Backspace']) {
    await clickAt(page, IN_P1);
    expect((await editor(page)).selection).toEqual({ kind: 'pier', id: 'P1' });
    expect(await controls(page), 'nothing new for a pier').toEqual(none);
    await page.keyboard.press(key);
    expect(await memberIds(page), key).toEqual(['M5', 'M6', 'M8']);
    await expect(byTestId(page, 'message')).toHaveText('The pier was sold, with 4 members attached to it. Undo brings them back.');
    await byTestId(page, 'undo').click();
    expect(await design(page), `${key}: one undo`).toEqual(before);
  }
});

test.describe('by touch', () => {
  test.use(IPAD);

  test('AC-M19-03: with nothing but touch: erase a member, hold a joint until it goes, sell a pier, then select and drag a joint', async ({ page }) => {
    await openWith(page, build.url(), IPAD_LANDSCAPE, 'river-crossing', PIER);
    await expect(byTestId(page, 'delete')).toHaveCount(0);
    const fingers = await Fingers.on(page);
    await byTestId(page, 'tool-erase').tap();

    await fingers.tap(await near(page, { x: 8, y: -2 }));
    await expect.poll(() => memberIds(page), 'a member').toEqual(allBut(PIER, ['M7']));

    await stopClock(page);
    await fingers.down([await near(page, { x: 7, y: 1.5 })]);
    await advance(page, 550);
    await expect.poll(() => jointIds(page), 'the joint J3').not.toContain('J3');
    await fingers.up();
    expect(await memberIds(page), 'J3 took M3, M5 and M6').toEqual(['M1', 'M2', 'M4', 'M8']);
    await page.clock.resume();

    await fingers.tap(await near(page, IN_P1));
    await expect(byTestId(page, 'message')).toHaveText('The pier was sold, with 3 members attached to it. Undo brings them back.');
    expect(await memberIds(page)).toEqual(['M8']);

    await byTestId(page, 'tool-select').tap();
    expect(await toolInUse(page)).toBe('select');
    await fingers.tap(await near(page, { x: 2, y: 0 }));
    await expect.poll(async () => (await editor(page)).selection).toEqual({ kind: 'joint', id: 'K1' });
    await fingers.drag(await near(page, { x: 2, y: 0 }), await near(page, { x: 1, y: 1 }));
    await expect.poll(async () => jointAt(await design(page), { x: 1, y: 1 })?.id, 'K1 moved').toBe('K1');
  });
});
