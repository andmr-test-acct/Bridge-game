// WF-08 Getting help (docs/TESTING.md §5), in its M8 form: reveal hints 1 and 2 (text); reveal hint 3, cancel and then
// Revised 2026-11-30 for AC-M13-10: the confirmation offers two choices; this workflow clears everything.
// Revised 2026-11-30 for AC-M13-22: Load into editor turns the full guide off, and Undo doesn't turn it back on.
// accept the confirmation, and trace part of the solution from the see-through guide; reveal hint 4, load the full
// solution into the editor (one undo, then redo) and pass: the stars show semi-solid and the next level unlocks. Leave
// the level and come back (here, by reloading), clear the bridge with Clear, then pass with a design built by hand: the
// stars turn solid. M9 (extended): on hint 4, Why this works shows its facts and marks them on the guide, and the
// compare view puts your design beside the solution under the same load case.
import { expect, test } from '@playwright/test';
import { byTestId, design, jointAt, placeMember, toScreen, useTestBuild } from '../../support/game';
import { ASSIST_NOTE_ORIGIN, assistedLine, expectedStars, hintItem, starter } from '../../support/help';
import { designM8, drawnOverlay, hints, progressM8, resultM8 } from '../../support/hook-m08';
import { compare, overlayM9, why } from '../../support/hook-m09';
import { openApp, startLevel } from '../../support/loop';
import { clickDesign } from '../../support/ui-only';

const build = useTestBuild();

test('WF-08: getting help', async ({ page }) => {
  test.setTimeout(180_000);
  const l1 = starter(1);
  await openApp(page, build.url());
  await startLevel(page, 1);

  // 1. Hints 1 and 2 are text: nothing asks, and nothing says the visit is assisted.
  await byTestId(page, 'hint-button').click();
  await byTestId(page, 'hint-button').click();
  await expect(byTestId(page, 'hint-confirm')).toBeHidden();
  await expect(byTestId(page, 'assist-note')).toBeHidden();
  expect(await hints(page)).toMatchObject({ revealed: 2, texts: l1.hints!.text, visitAssisted: false });

  // 2. Hint 3 asks first: Cancel reveals nothing; accepting shows the first third as a see-through guide.
  await byTestId(page, 'hint-button').click();
  await expect(byTestId(page, 'hint-confirm')).toBeVisible();
  await byTestId(page, 'hint-confirm-cancel').click();
  expect(await hints(page)).toMatchObject({ revealed: 2, guide: 'off', visitAssisted: false });
  await byTestId(page, 'hint-button').click();
  await byTestId(page, 'hint-confirm-ok').click();
  expect(await hints(page)).toMatchObject({ revealed: 3, guide: 'partial', visitAssisted: true, partialMembers: ['M1', 'M5', 'M6', 'M7', 'M13'] });
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 4, y: 0 }, zoom: 50 }));
  await expect.poll(async () => (await drawnOverlay(page))?.kind).toBe('partial');
  // Trace a member onto the guide's joint T1 (1, 1.5): the new joint lands exactly there.
  await byTestId(page, 'tool-build').click();
  await byTestId(page, 'material-wood').click();
  await placeMember(page, { x: 0, y: 0 }, { x: 1.1, y: 1.45 });
  expect(jointAt(await design(page), { x: 1, y: 1.5 }, 0)).toBeDefined();

  // 3. Hint 4: the full guide replaces the partial one. Load it, undo (your member is back), redo.
  await byTestId(page, 'hint-button').click();
  expect(await hints(page)).toMatchObject({ revealed: 4, guide: 'full' });
  await expect(hintItem(page, 4)).toContainText('The solution costs');
  // Why this works (M9): collapsed by default; opened, the facts' members are marked on the guide.
  await expect(byTestId(page, 'why-section')).toBeHidden();
  // Compare with my design is easy to find: with the other buttons, even with the Why section collapsed.
  await expect(byTestId(page, 'why-compare')).toBeVisible();
  const sameRow = await page.evaluate(() => document.querySelector('[data-testid="why-compare"]')!.parentElement === document.querySelector('[data-testid="solution-load"]')!.parentElement);
  expect(sameRow, "in hint 4's row of buttons").toBe(true);
  await byTestId(page, 'why-toggle').click();
  const w = (await why(page))!;
  expect(w.text).toBe((l1 as unknown as { why: string }).why);
  for (const kind of ['tension', 'compression', 'utilisation', 'reaction']) expect(w.facts.some((f) => f.kind === kind), kind).toBe(true);
  await expect.poll(async () => (await overlayM9(page))?.members.filter((m) => m.highlighted).length ?? 0).toBeGreaterThan(0);
  expect((await overlayM9(page))!.members.filter((m) => m.highlighted).map((m) => m.id).sort()).toEqual([...w.highlighted.members].sort());

  // Compare with my design: your traced member beside the solution, under the same load case.
  await byTestId(page, 'why-compare').click();
  await expect(byTestId(page, 'compare-view')).toBeVisible();
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  const c = (await compare(page))!;
  expect(c.loadCase).toBe('vehicle');
  expect(c.panes.map((p) => p.side)).toEqual(['mine', 'solution']);
  expect(c.panes[0].stable, 'one traced member is not a bridge yet').toBe(false);
  expect(c.panes[0].figures.unstable).toBe('Unstable — add bracing');
  expect(c.panes[1].stable).toBe(true);
  expect(c.panes[1].vehicle, 'the solution carries the vehicle').not.toBeNull();
  await byTestId(page, 'compare-close').click();
  await expect(byTestId(page, 'compare-view')).toBeHidden();

  const mine = await design(page);
  await byTestId(page, 'solution-load').click();
  expect((await hints(page)).guide, 'AC-M13-22: the guide is turned off').toBe('off');
  expect((await designM8(page)).origin).toBe('solution');
  expect((await design(page)).members).toHaveLength(l1.reference.members.length);
  await byTestId(page, 'undo').click();
  expect(await design(page)).toEqual(mine);
  expect((await hints(page)).guide, 'Undo doesn\'t turn it back on').toBe('off');
  await byTestId(page, 'redo').click();
  expect((await designM8(page)).origin).toBe('solution');

  // 4. Test and pass: assisted, semi-solid stars, "Hints used: 4 of 4"; the tile shows them too, and level 2 unlocks.
  await byTestId(page, 'test-start').click();
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  const first = (await resultM8(page))!;
  expect(first).toMatchObject({ passed: true, assisted: true, hintsUsed: 4 });
  expect(first.starStates).toEqual(expectedStars(0, first.stars));
  await expect(byTestId(page, 'result-assisted')).toHaveText(assistedLine('visit', true));
  await expect(byTestId(page, 'result-hints')).toHaveText('Hints used: 4 of 4');
  await byTestId(page, 'result-levels').click();
  const tile = byTestId(page, 'level-tile').first();
  await expect(tile).toHaveAttribute('data-stars', '0');
  await expect(tile).toHaveAttribute('data-assisted-stars', String(first.stars));
  expect((await progressM8(page))[1].unlocked).toBe(true);

  // 5. Reload and come back: text hints shown, hints 3 and 4 collapsed, guide off, the loaded design kept, with its note.
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await startLevel(page, 1);
  expect(await hints(page)).toMatchObject({ revealed: 4, texts: l1.hints!.text, guide: 'off', visitAssisted: false });
  await expect(hintItem(page, 3)).toHaveAttribute('data-expanded', 'false');
  await expect(hintItem(page, 4)).toHaveAttribute('data-expanded', 'false');
  expect((await designM8(page)).origin).toBe('solution');
  await expect(byTestId(page, 'assist-note')).toHaveText(ASSIST_NOTE_ORIGIN);

  // 6. Clear the bridge (the Clear button and its confirmation): the design is your own again. Rebuild the truss by
  // hand and pass without help.
  const anchors = await page.evaluate(() => window.__bridgeTest!.getLevel().anchors);
  const pos = new Map([...anchors, ...l1.reference.joints].map((p) => [p.id, { x: p.x, y: p.y }]));
  await byTestId(page, 'clear-design').click();
  await byTestId(page, 'clear-confirm-everything').click();
  expect((await design(page)).members).toEqual([]);
  expect((await designM8(page)).origin).toBe('player');
  await expect(byTestId(page, 'assist-note')).toBeHidden();
  await byTestId(page, 'tool-build').click();
  const cache = new Map<string, { x: number; y: number }>();
  for (const p of pos.values()) cache.set(`${p.x},${p.y}`, await toScreen(page, p));
  await clickDesign(page, l1.reference, anchors, (p) => cache.get(`${p.x},${p.y}`)!);
  expect((await design(page)).members).toHaveLength(l1.reference.members.length);
  await byTestId(page, 'test-start').click();
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  const own = (await resultM8(page))!;
  expect(own).toMatchObject({ passed: true, assisted: false });
  expect(own.starStates).toEqual(expectedStars(own.stars, own.stars));
  await expect(byTestId(page, 'result-assisted')).toBeHidden();
  await byTestId(page, 'result-levels').click();
  await expect(tile).toHaveAttribute('data-stars', String(own.stars));
});
