// The new toolbar (H+ Light), for everyone (AC-M23-89): by keyboard, what a screen reader hears, high contrast and Reduce Motion. Contract:
// support/toolbar-page.ts.
//
// The words read out after a change are in a polite live region or a status, anywhere on the page.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, clickAt, cost, design, editor, useTestBuild } from '../../support/game';
import { useDesign } from '../../support/loop';
import { focused, money } from '../m20/support/test-run';
import { contextOf, LAPTOP, openToolbar, press } from '../m20/support/toolbar';
import { triangles } from './support/fix';
import { failOn, levelOf, openFix } from './support/fix-page';
import { onPiece } from './support/forces-page';
import { box, moving, wait } from './support/page';
import { FOUR, grown, picture, plainly } from './support/toolbar-page';
import { change, perMetre, say, T } from './support/toolbar-words';

const build = useTestBuild();
test.use(contextOf(LAPTOP));
const STEEL = 'stronger-stuff';
const wood = triangles(levelOf(STEEL), 1, 'wood');

/** From now on, note what's put into any live region of the page: what a screen reader would say by itself. */
async function listen(page: Page): Promise<() => Promise<string[]>> {
  await page.evaluate(() => {
    const heard: string[] = [];
    (window as unknown as { __heard: string[] }).__heard = heard;
    const region = (n: Node | null) => {
      const e = (n instanceof Element ? n : n?.parentElement)?.closest('[aria-live], [role="status"], [role="alert"], [role="log"]');
      return e && e.getAttribute('aria-live') !== 'off' && !e.closest('[hidden]') ? e : null;
    };
    new MutationObserver((list) => {
      const said = new Set<Element>();
      for (const m of list) {
        const e = region(m.target);
        if (e && (m.type === 'characterData' || m.addedNodes.length)) said.add(e);
      }
      for (const e of said) heard.push(e.textContent!.replace(/\s+/g, ' ').trim());
    }).observe(document.body, { childList: true, characterData: true, subtree: true });
  });
  return () => page.evaluate(() => (window as unknown as { __heard: string[] }).__heard.splice(0));
}
const pick = async (page: Page, id: string) => {
  const p = await onPiece(page, id);
  await page.mouse.click(p.x, p.y);
  expect((await editor(page)).selection, 'fixture check').toEqual({ kind: 'member', id });
};
/** A button's name, as a screen reader has it. */
const nameOf = async (page: Page, id: string) =>
  ((await byTestId(page, id).ariaSnapshot()).match(/button "([^"]*)"/)?.[1] ?? '').replace(/\s+/g, ' ');

test('AC-M23-89: a screen reader hears the tool in use, whether Mirror is on, and each material with its price, or current, locked or too long', async ({ page }) => {
  await openToolbar(page, build.url(), STEEL);
  await useDesign(page, wood);
  const on = async () => (await page.locator('.toolbar [aria-pressed="true"]').evaluateAll((all) => all.map((e) => e.getAttribute('data-testid')))).sort();
  expect(await on()).toEqual(['material-road', 'tool-build']);
  for (const id of FOUR) {
    const name = await nameOf(page, `material-${id}`);
    expect(name.toLowerCase(), id).toContain(id);
    expect(name.toLowerCase(), id).toContain((id === 'cable' ? T.price.locked : perMetre(id)).toLowerCase());
  }
  await press(page, LAPTOP, 'tool-select');
  expect(await on(), 'no material').toEqual(['tool-select']);
  await pick(page, 'M18');
  expect(await on()).toEqual(['material-wood', 'tool-select']);
  expect((await nameOf(page, 'material-wood')).toLowerCase()).toContain(T.price.current.toLowerCase());
  expect(await nameOf(page, 'material-steel')).toContain(change(200));
  await press(page, LAPTOP, 'mirror-toggle');
  expect(await byTestId(page, 'mirror-toggle').evaluate((e) => e.getAttribute('aria-pressed') ?? e.getAttribute('aria-checked'))).toBe('true');
  expect(await nameOf(page, 'test-speed'), 'the dial says what it is').toBe(`${T.speed.name}: ${T.speed.normal}`);
  expect(await byTestId(page, 'test-speed').getAttribute('title')).toContain(T.speed.name);
  // A steel piece 3 m long.
  await useDesign(page, { schemaVersion: 1, joints: [{ id: 'J1', x: 3, y: 0 }], members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'steel' }] });
  await clickAt(page, { x: 1.5, y: 0 });
  expect((await nameOf(page, 'material-wood')).toLowerCase()).toContain(T.price.tooLong.toLowerCase());
});

test('AC-M23-89: the result of a change is said once: "Changed to steel. $2,360 left."', async ({ page }) => {
  await openToolbar(page, build.url(), STEEL);
  await useDesign(page, wood);
  await press(page, LAPTOP, 'tool-select');
  await pick(page, 'M18');
  await wait(page, 300);
  const heard = await listen(page);
  const { budget } = levelOf(STEEL);
  for (const material of ['steel', 'road'] as const) {
    await press(page, LAPTOP, `material-${material}`);
    await page.mouse.move(700, 700);
    await wait(page, 1_000);
    const words = say(T.said.changed, { material, cost: money(budget - (await cost(page))) });
    if (material === 'steel') expect(words, 'fixture check: the criterion’s own example').toBe('Changed to steel. $2,360 left.');
    const all = await heard();
    expect(all.filter((t) => t.includes(words)), `heard: ${JSON.stringify(all)}`).toHaveLength(1);
    // The budget is quiet for this change: what's left is heard once, in that sentence.
    expect(all.join(' ').split(` ${money(budget - (await cost(page)))} left`).length - 1 + all.filter((t) => /Cost/.test(t)).length, `what's left, heard: ${JSON.stringify(all)}`).toBe(1);
  }
  await wait(page, 4_000);
  expect((await heard()).filter((t) => t.includes('Changed to')), 'and not again').toEqual([]);
  // Only for that change: another edit is heard from the budget, as today.
  await press(page, LAPTOP, 'tool-erase');
  await wait(page, 600);
  await heard();
  const p = await onPiece(page, 'M12');
  await page.mouse.click(p.x, p.y);
  await wait(page, 600);
  expect((await heard()).some((t) => /Cost/.test(t)), 'the budget speaks again').toBe(true);
});

test('AC-M23-89: by keyboard alone: a tool, a material, Mirror, the speed, a change to the picked piece, and the card’s buttons; the focus stays where you are', async ({ page }) => {
  await openToolbar(page, build.url(), STEEL);
  await useDesign(page, wood);
  const go = async (id: string) => {
    for (let i = 0; i < 40 && (await focused(page)) !== id; i++) await page.keyboard.press('Tab');
    expect(await focused(page)).toBe(id);
    await page.keyboard.press('Enter');
    expect(await focused(page), `the focus stays on ${id}`).toBe(id);
  };
  await byTestId(page, 'levels-button').focus();
  await go('test-speed');
  await expect(byTestId(page, 'test-speed')).toHaveText(T.speed.slow);
  await go('material-wood');
  expect((await editor(page)).material).toBe('wood');
  await go('mirror-toggle');
  expect((await editor(page)).mirror).toBe(true);
  await press(page, LAPTOP, 'tool-select');
  await pick(page, 'M18'); // the one thing that needs a pointer
  await byTestId(page, 'levels-button').focus();
  await go('material-steel');
  expect((await design(page)).members.find((m) => m.id === 'M18')!.material).toBe('steel');

  await failOn(page, build.url(), LAPTOP, STEEL, wood, 2);
  await openFix(page, LAPTOP);
  await press(page, LAPTOP, 'fix-back');
  await expect(byTestId(page, 'fix-note')).toBeVisible();
  for (let i = 0; i < 60 && (await focused(page)) !== 'fix-note-select'; i++) await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  expect((await editor(page)).tool).toBe('select');
  await expect(byTestId(page, 'tool-line')).toBeVisible();
});

test('AC-M23-89: in high contrast every state still shows: the tool, the material, Mirror and the focus', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await openToolbar(page, build.url(), STEEL);
  const shot = async (id: string) => {
    await page.mouse.move(700, 400);
    return picture(page, grown(await box(page, id), 6));
  };
  for (const [what, id, more] of [['the tool', 'tool-select', 100], ['the material', 'material-steel', 100], ['Mirror', 'mirror-toggle', 30]] as const) {
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    const before = await shot(id);
    await press(page, LAPTOP, id);
    expect.soft(plainly(before, await shot(id)), what).toBeGreaterThan(more);
  }
  const before = await shot('tool-erase');
  await page.keyboard.press('Shift');
  await byTestId(page, 'tool-erase').focus();
  expect.soft(plainly(before, await shot('tool-erase')), 'the focus').toBeGreaterThan(100);
});

test('AC-M23-89: with Reduce Motion it works the same, and nothing in it moves by itself', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openToolbar(page, build.url(), STEEL);
  await useDesign(page, wood);
  const ids = ['tool-build', 'tool-select', 'material-wood', 'material-steel', 'mirror-toggle', 'tool-line', 'hint-button', 'test-speed'];
  await press(page, LAPTOP, 'mirror-toggle');
  expect(await moving(page, ids)).toEqual([]);
  await press(page, LAPTOP, 'tool-select');
  await expect(byTestId(page, 'tool-line')).toHaveText(say(T.line.pick));
  await pick(page, 'M18');
  await press(page, LAPTOP, 'material-steel');
  expect(await moving(page, ids)).toEqual([]);
  expect(await cost(page)).toBe(3190);
});
