// M19a acceptance, slice 2: turning Erase on and leaving it, in the browser (AC-M19-02). The rest of AC-M19-02 is in erase-tools.test.ts.
//
// Contract: tool-erase and getEditor().tool as in erase.spec.ts; the E key turns Erase on and off; "cancel-placement" (Cancel) hides when
// Erase drops an unfinished placement.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, clickAt, design, editor, useTestBuild } from '../../support/game';
import { nextFrame } from '../../support/help';
import { drawnStructure } from '../../support/hook-m14';
import { toolInUse } from '../../support/hook-m19';
import { startLevelById } from '../../support/level-by-id';
import { runTest } from '../../support/loop';
import { expectNoEdit, LAPTOP, openWith, TRUSS } from './support/slice2-erase';

const build = useTestBuild();

const expectTool = async (page: Page, tool: 'build' | 'select' | 'erase', when: string) => {
  expect(await toolInUse(page), when).toBe(tool);
  for (const t of ['build', 'select', 'erase']) await expect(byTestId(page, `tool-${t}`), `${when}: tool-${t}`).toHaveAttribute('aria-pressed', String(t === tool));
};

test('AC-M19-02: Erase drops an unfinished placement and keeps a selection; Esc, E or Erase again goes back to the tool before', async ({ page }) => {
  await openWith(page, build.url(), LAPTOP, 'first-crossing', TRUSS);
  const before = await design(page);

  // From Build, with a member started.
  await clickAt(page, { x: 0, y: -2 });
  expect((await editor(page)).placing, 'fixture check: a member is started').not.toBeNull();
  await expect(byTestId(page, 'cancel-placement')).toBeVisible();
  await byTestId(page, 'tool-erase').click();
  await expectTool(page, 'erase', 'from Build');
  expect((await editor(page)).placing).toBeNull();
  await expect(byTestId(page, 'cancel-placement')).toBeHidden();
  await expectNoEdit(page, before, 'turning Erase on from Build');
  await page.keyboard.press('Escape');
  await expectTool(page, 'build', 'Esc');

  // From Select, with the top chord's middle piece selected.
  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 4, y: 1.5 });
  const selected = { kind: 'member', id: 'M14' };
  expect((await editor(page)).selection, 'fixture check: selected').toEqual(selected);
  await page.keyboard.press('e');
  await expectTool(page, 'erase', 'E, from Select');
  await nextFrame(page);
  expect((await editor(page)).selection).toEqual(selected);
  expect((await drawnStructure(page)).members.find((m) => m.id === 'M14')?.selected, 'the selection is still drawn').toBe(true);
  await expectNoEdit(page, before, 'turning Erase on from Select');
  await page.keyboard.press('e');
  await expectTool(page, 'select', 'E again');
  await byTestId(page, 'tool-erase').click();
  await expectTool(page, 'erase', 'the button');
  await byTestId(page, 'tool-erase').click();
  await expectTool(page, 'select', 'the button again');

  // A material, Build or Select.
  await byTestId(page, 'tool-erase').click();
  await byTestId(page, 'material-wood').click();
  await expectTool(page, 'build', 'Wood');
  expect((await editor(page)).material).toBe('wood');
  for (const tool of ['select', 'build'] as const) {
    await page.keyboard.press('e');
    await expectTool(page, 'erase', `before ${tool}`);
    await byTestId(page, `tool-${tool}`).click();
    await expectTool(page, tool, `${tool}'s button`);
  }
  expect(await design(page)).toEqual(before);
});

test('AC-M19-02: a test leaves Erase, and Back to build gives the tool before it; a new visit starts in Build', async ({ page }) => {
  await openWith(page, build.url(), LAPTOP, 'first-crossing', TRUSS);
  await byTestId(page, 'tool-select').click();
  await byTestId(page, 'tool-erase').click();
  await expectTool(page, 'erase', 'fixture check');
  expect((await runTest(page)).passed, 'fixture check: the reference ran and passed').toBe(true);
  await expect(byTestId(page, 'tool-erase'), 'Erase is off in the test').toHaveAttribute('aria-pressed', 'false');
  await byTestId(page, 'result-back').click();
  await expect(byTestId(page, 'result-panel')).toBeHidden();
  await expectTool(page, 'select', 'Back to build');

  await byTestId(page, 'tool-erase').click();
  await expectTool(page, 'erase', 'on again');
  await byTestId(page, 'levels-button').click();
  await startLevelById(page, 'first-crossing');
  await expectTool(page, 'build', 'a new visit');
});
