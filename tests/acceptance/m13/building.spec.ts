import { openFreeBuild } from '../../support/free-build';
// M19b1 revision, 2026-12-22: First crossing's description, which is level 1's note, is reworded (AC-M19-10, revising AC-M13-06).
// M19a revision (slice 2), 2026-12-22: AC-M13-09: the note’s wording, and the pier sold with Erase in place of the "Sell pier" button (AC-M19-03).
// Revised 2026-12-16 for M16b (AC-M16-11): the purchase clicks of 'AC-M13-08: buying the pier over your joints…' are below the build area.
// Revised 2026-12-16 for M16a (the user agreed; M16-pier-placement.md, "Changes to earlier criteria" and "Frozen copies"): this file plays River crossing and Heavy river as they were before M16 (useFrozenRivers, tests/support/m16-frozen-browser.ts).
// M13 acceptance: a level starts on Road (AC-M13-06), placing chains on from the last joint (AC-M13-07), the message
// after buying a pier over your joints (AC-M13-08), how to sell a pier is taught (AC-M13-09), Clear offers two choices
// (AC-M13-10), and Load into editor turns the guide off (AC-M13-22).
//
// Contract (docs/acceptance/M13-usability.md, Conventions "Builder", "Editor", UI test IDs):
//   Every new visit (a level or the sandbox opened) starts with the Build tool and Road, even when a saved design is
//   restored; the material isn't remembered. Level 1's level note adds "Click a bank, then click where the next joint
//   goes: each piece starts where the last one ended. Wheels only roll on Road." (src/levels/l01.json).
//   getEditor().chain is the joint the next member starts from: after a member A to B is placed by clicks, chain is B
//   and the next click places B to C. The chain stops with Esc, Cancel, a click on its start point again, the Select
//   tool, Undo or Redo, starting a test, and leaving the level. Changing material keeps it; an invalid end places nothing
//   and keeps it; with the mirror on, both members are placed and it continues from the original's end; a drag places
//   one member and starts no chain; each member is one undo step.
//   Buying a pier over your joints: "Pier bought. Your joint at its top is now attached to it." / "Pier bought. Your
//   joints at its top are now attached to it."; nothing when there's none. The level note on a level with a pier slot:
//   "To buy the pier ({price}), tap or click its dashed outline. To sell it, select it with the Select tool and press
//   Delete, or tap it again with the Build tool. A joint you've already built at its top attaches to it when you buy
//   it." While a pier is selected, "delete" reads "Sell pier ($1,500)". After selling, on a level with one pier slot:
//   "The pier was sold. Undo brings it back." / "…, with 1 member attached to it. Undo brings them back." / "…, with 4
//   members attached to it. Undo brings them back."
//   Clear: "clear-confirm" with the title "Clear the bridge?", the body "Undo brings it back." and the buttons
//   "clear-confirm-structure" (the default: focused, Enter chooses it; disabled when there's nothing but road and no bought pier; it sells the piers too, AC-M16-16),
//   "clear-confirm-everything" and "clear-confirm-cancel". Messages: "Structure cleared; the road is kept. Undo brings it
//   back." and "Bridge cleared. Undo brings it back."
//   After Load into editor, getHints().guide is 'off'; Show guide brings it back; Undo doesn't; the visit stays assisted.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, clickAt, cost, design, dragFromTo, moveTo, useTestBuild } from '../../support/game';
import { designM8, hints } from '../../support/hook-m08';
import { editorM13 } from '../../support/hook-m13';
import { loadSolution, revealTo, showGuide } from '../../support/help';
import { startLevelById } from '../../support/level-by-id';
import { openApp, useDesign } from '../../support/loop';
import { frozenBundledJson, useFrozenRivers } from '../../support/m16-frozen-browser';

const build = useTestBuild();
useFrozenRivers();
const EMPTY = { schemaVersion: 1, joints: [], members: [] };
const near = (p: { x: number; y: number } | null, q: { x: number; y: number }) => !!p && Math.hypot(p.x - q.x, p.y - q.y) < 1e-6;
const levelOpen = async (page: Page, id: string) => {
  await openApp(page, build.url());
  await startLevelById(page, id);
};
const L1_NOTE = 'To add a piece, choose where it starts, then where it ends. Wheels only roll on Road.'; // M19b1 revision
const PIER_NOTE = "To buy the pier ($1,500), tap or click its dashed outline. To sell it, tap it with the Erase tool, or tap it again with the Build tool. A joint you've already built at its top attaches to it when you buy it."; // M19a revision

// ---- AC-M13-06 ----

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M13-06: a level opens on the Build tool and Road, even with a saved design restored; the material isn’t remembered; the sandbox too', async ({ page }) => {
  await levelOpen(page, 'first-crossing');
  expect(await editorM13(page)).toMatchObject({ tool: 'build', material: 'road' });
  await byTestId(page, 'material-wood').click();
  await clickAt(page, { x: 0, y: -2 });
  await clickAt(page, { x: 1, y: -1 });
  await page.keyboard.press('Escape');
  const saved = await design(page);
  expect(saved.members.length, 'fixture check: a wood member placed').toBe(1);
  await byTestId(page, 'levels-button').click();
  await startLevelById(page, 'first-crossing');
  expect(await design(page), 'the saved design is restored').toEqual(saved);
  expect(await editorM13(page)).toMatchObject({ tool: 'build', material: 'road' });

  await byTestId(page, 'tool-select').click();
  await byTestId(page, 'levels-button').click();
  await byTestId(page, 'level-select-back').click();
  await openFreeBuild(page);
  expect(await editorM13(page)).toMatchObject({ tool: 'build', material: 'road' });
});

test('AC-M13-06: level 1’s note says how placing and Road work', async ({ page }) => {
  expect(String((frozenBundledJson('first-crossing') as { description?: string }).description)).toContain(L1_NOTE);
  await levelOpen(page, 'first-crossing');
  await expect(byTestId(page, 'level-note')).toContainText(L1_NOTE);
});

// ---- AC-M13-07 ----

async function chainFromA1(page: Page) {
  await useDesign(page, EMPTY);
  await byTestId(page, 'tool-build').click();
  await clickAt(page, { x: 0, y: 0 });
  await clickAt(page, { x: 2, y: 0 });
  const e = await editorM13(page);
  expect((await design(page)).members.length, 'fixture check: one member A1 to (2, 0)').toBe(1);
  expect(near(e.chain, { x: 2, y: 0 }), `the chain is at (2, 0): ${JSON.stringify(e.chain)}`).toBe(true);
}

test('AC-M13-07: after A to B, the next member starts at B: chain is B, the preview follows from B, and the next click places B to C', async ({ page }) => {
  await levelOpen(page, 'first-crossing');
  await chainFromA1(page);
  await moveTo(page, { x: 3, y: 1 });
  const e = await editorM13(page);
  expect(near(e.placing?.from ?? null, { x: 2, y: 0 }), 'placing from B').toBe(true);
  expect(near(e.preview?.to ?? null, { x: 3, y: 1 }), 'the preview follows the pointer').toBe(true);
  await clickAt(page, { x: 4, y: 0 });
  const d = await design(page);
  expect(d.members.length).toBe(2);
  const j = new Map<string, { x: number; y: number }>([...d.joints.map((q) => [q.id, q] as [string, { x: number; y: number }]), ['A1', { x: 0, y: 0 }]]);
  const last = d.members[1];
  const ends = [j.get(last.a)!, j.get(last.b)!].map((p) => `${p.x},${p.y}`).sort();
  expect(ends).toEqual(['2,0', '4,0']);
  expect(near((await editorM13(page)).chain, { x: 4, y: 0 })).toBe(true);
});

test('AC-M13-07: the chain stops with Esc, Cancel, a click on its start point, the Select tool, Undo, Redo, starting a test and leaving the level', async ({ page }) => {
  test.setTimeout(90_000);
  await levelOpen(page, 'first-crossing');
  const stopped = async (how: string) => {
    const e = await editorM13(page);
    expect([e.chain, e.placing], how).toEqual([null, null]);
  };
  await chainFromA1(page);
  await page.keyboard.press('Escape');
  await stopped('Esc');
  await chainFromA1(page);
  await byTestId(page, 'cancel-placement').click();
  await stopped('Cancel');
  await chainFromA1(page);
  await clickAt(page, { x: 2, y: 0 });
  await stopped('a click on the start point again');
  expect((await design(page)).members.length, 'and nothing placed').toBe(1);
  await chainFromA1(page);
  await byTestId(page, 'tool-select').click();
  await stopped('the Select tool');
  await chainFromA1(page);
  await byTestId(page, 'undo').click();
  await stopped('Undo');
  await clickAt(page, { x: 0, y: 0 }); // a new placement while Redo is available
  await byTestId(page, 'redo').click();
  await stopped('Redo');
  await chainFromA1(page);
  await byTestId(page, 'test-start').click();
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  await byTestId(page, 'result-back').click();
  await stopped('starting a test');
  await chainFromA1(page);
  await byTestId(page, 'levels-button').click();
  await startLevelById(page, 'first-crossing');
  await stopped('leaving the level');
});

test('AC-M13-07: changing material keeps the chain; an invalid end places nothing and keeps it; each member is one undo step', async ({ page }) => {
  await levelOpen(page, 'first-crossing');
  await chainFromA1(page);
  await clickAt(page, { x: 5, y: 0 }); // 3 m of road: too long
  expect((await design(page)).members.length, 'nothing placed').toBe(1);
  expect(near((await editorM13(page)).chain, { x: 2, y: 0 }), 'the chain stays at its start').toBe(true);
  await byTestId(page, 'material-wood').click();
  expect(near((await editorM13(page)).chain, { x: 2, y: 0 }), 'kept across the material change').toBe(true);
  await clickAt(page, { x: 3, y: 1.5 });
  const d = await design(page);
  expect(d.members.map((m) => m.material)).toEqual(['road', 'wood']);
  await clickAt(page, { x: 4, y: 0 });
  expect((await design(page)).members.length).toBe(3);
  for (let k = 2; k >= 0; k--) {
    await byTestId(page, 'undo').click();
    expect((await design(page)).members.length, 'one member per undo').toBe(k);
  }
});

test('AC-M13-07: with the mirror on both members are placed and the chain continues from the original’s end; a drag places one member and no chain', async ({ page }) => {
  await levelOpen(page, 'first-crossing');
  await useDesign(page, EMPTY);
  await byTestId(page, 'mirror-toggle').click();
  await clickAt(page, { x: 0, y: 0 });
  await clickAt(page, { x: 2, y: 0 });
  expect((await design(page)).members.length, 'the mirrored member too').toBe(2);
  expect(near((await editorM13(page)).chain, { x: 2, y: 0 }), 'from the original member’s end').toBe(true);
  await page.keyboard.press('Escape');
  await byTestId(page, 'mirror-toggle').click();

  await useDesign(page, EMPTY);
  await dragFromTo(page, { x: 0, y: 0 }, { x: 2, y: 0 });
  expect((await design(page)).members.length).toBe(1);
  expect(await editorM13(page)).toMatchObject({ chain: null, placing: null });
});

// ---- AC-M13-08 (the message) ----

const AT_TOP = (two: boolean) => ({
  schemaVersion: 1,
  joints: [{ id: 'J1', x: 6, y: 0 }, { id: 'K', x: 8, y: 0 }, { id: 'J2', x: 10, y: 0 }, ...(two ? [{ id: 'K2', x: 8, y: 0 }, { id: 'T', x: 8, y: 1.5 }] : [])],
  members: [
    { id: 'M1', a: 'J1', b: 'K', material: 'road' },
    { id: 'M2', a: 'K', b: 'J2', material: 'road' },
    ...(two ? [{ id: 'M3', a: 'K2', b: 'T', material: 'wood' }] : []),
  ],
});

test('AC-M13-08: buying the pier over your joints says they’re attached: one joint, several, and what to do next when there’s none', async ({ page }) => {
  await levelOpen(page, 'river-crossing');
  for (const [d, text] of [
    [AT_TOP(false), 'Pier bought. Your joint at its top is now attached to it.'],
    [AT_TOP(true), 'Pier bought. Your joints at its top are now attached to it.'],
  ] as const) {
    await useDesign(page, d);
    const before = await cost(page);
    await byTestId(page, 'tool-build').click();
    await clickAt(page, { x: 8.3, y: -5 }); // Revised 2026-12-16 for AC-M16-11 (M16b): below the build area, not inside it (was y: -3)
    expect(await page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots![0].bought)).toBe(true);
    expect(await cost(page), 'only the pier’s price').toBe(before + 1500);
    await expect(byTestId(page, 'message')).toHaveText(text);
    expect((await design(page)).joints.some((j) => j.id === 'K'), 'K is attached').toBe(false);
  }
  await useDesign(page, EMPTY);
  await page.waitForTimeout(3100); // let the last message go
  await clickAt(page, { x: 8.3, y: -5 }); // as above (was y: -3)
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots![0].bought)).toBe(true);
  await expect(byTestId(page, 'message')).toHaveText('Pier bought. Join your road to its top.'); // M23 revision (AC-M23-07)
});

// ---- AC-M13-09 ----

test('AC-M13-09: the level note says how to buy and sell the pier; River crossing’s hint 1 too, and Heavy river’s hints use the same wording', async ({ page }) => {
  const river = frozenBundledJson('river-crossing') as unknown as { hints: { text: string[] } };
  expect(river.hints.text[0].endsWith('tap its dashed outline to buy it, and select it and press Delete to sell it.'), river.hints.text[0]).toBe(true);
  const heavy = frozenBundledJson('heavy-river') as unknown as { hints: { text: string[] } };
  for (const t of heavy.hints.text) {
    expect(t, 'Heavy river: not the old wording').not.toContain('tap it again to sell it');
    if (/\bsell\b/.test(t)) expect(t).toContain('select it and press Delete to sell it');
  }
  await levelOpen(page, 'river-crossing');
  await expect(byTestId(page, 'level-note')).toContainText(PIER_NOTE);
});

test('AC-M13-09: the Erase tool sells the pier (there is no Delete button); the message after selling names no ID', async ({ page }) => { // M19a revision (AC-M19-01, 03)
  test.setTimeout(90_000);
  const full = frozenBundledJson('river-crossing').reference as { members: { a: string; b: string }[] };
  const one = { schemaVersion: 1, piers: ['P1'], joints: [{ id: 'J1', x: 9, y: 1 }], members: [{ id: 'M1', a: 'P1', b: 'J1', material: 'wood' }] };
  const bare = { schemaVersion: 1, piers: ['P1'], joints: [], members: [] };
  await levelOpen(page, 'river-crossing');
  await expect(byTestId(page, 'delete'), 'no Delete button, so no "Sell pier" label').toHaveCount(0); // M19a revision
  await byTestId(page, 'tool-erase').click(); // M19a revision: Erase stays on
  for (const [d, text] of [
    [bare, 'The pier was sold. Undo brings it back.'],
    [one, 'The pier was sold, with 1 member attached to it. Undo brings them back.'],
    [full, 'The pier was sold, with 4 members attached to it. Undo brings them back.'],
  ] as const) {
    await useDesign(page, d);
    await clickAt(page, { x: 8.3, y: -3 });
    await expect(byTestId(page, 'message')).toHaveText(text);
  }
});

// ---- AC-M13-10 ----

const dialog = (page: Page) => byTestId(page, 'clear-confirm');

test('AC-M13-10: Clear asks "Clear the bridge?" / "Undo brings it back." with three choices; keep the road is the default and Enter chooses it', async ({ page }) => {
  await levelOpen(page, 'river-crossing');
  const ref = frozenBundledJson('river-crossing').reference as { members: { material: string }[] };
  await useDesign(page, ref);
  await byTestId(page, 'clear-design').click();
  await expect(dialog(page).locator('#clear-confirm-title')).toHaveText('Clear the bridge?');
  await expect(dialog(page).locator('p')).toHaveText('Undo brings it back.');
  await expect(byTestId(page, 'clear-confirm-structure')).toHaveText('Clear the structure (keep the road)');
  await expect(byTestId(page, 'clear-confirm-everything')).toHaveText('Clear everything');
  await expect(byTestId(page, 'clear-confirm-cancel')).toHaveText('Cancel');
  await expect(byTestId(page, 'clear-confirm-ok')).toHaveCount(0);
  await expect(byTestId(page, 'clear-confirm-structure')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(dialog(page)).toBeHidden();
  const d = await design(page);
  expect(d.members.map((m) => m.material).every((m) => m === 'road'), 'only road left').toBe(true);
  expect(d.members.length).toBe(ref.members.filter((m) => m.material === 'road').length);
  // Revised 2026-12-16 (AC-M16-16, the user, from the M16a play-test): keeping the road sells the pier too. Was: 'the pier is kept'.
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots![0].bought), 'the pier is sold').toBe(false);
  await expect(byTestId(page, 'message')).toHaveText('Structure cleared; the road is kept. Undo brings it back.');
  await byTestId(page, 'undo').click();
  expect((await design(page)).members.length, 'Undo brings it back').toBe(ref.members.length);
});

test('AC-M13-10: Clear everything sells the pier; keep the road is disabled with nothing but road; Cancel, Esc and outside change nothing; Clear is disabled when empty', async ({ page }) => {
  await levelOpen(page, 'river-crossing');
  const ref = frozenBundledJson('river-crossing').reference;
  await useDesign(page, ref);
  const before = await design(page);
  for (const how of ['cancel', 'esc', 'outside'] as const) {
    await byTestId(page, 'clear-design').click();
    if (how === 'cancel') await byTestId(page, 'clear-confirm-cancel').click();
    if (how === 'esc') await page.keyboard.press('Escape');
    if (how === 'outside') await page.mouse.click(3, 3);
    await expect(dialog(page)).toBeHidden();
    expect(await design(page), how).toEqual(before);
  }
  await byTestId(page, 'clear-design').click();
  await byTestId(page, 'clear-confirm-everything').click();
  expect((await design(page)).members).toEqual([]);
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots![0].bought), 'the pier is sold').toBe(false);
  await expect(byTestId(page, 'message')).toHaveText('Bridge cleared. Undo brings it back.');
  await expect(byTestId(page, 'clear-design'), 'disabled when empty').toBeDisabled();

  await useDesign(page, { schemaVersion: 1, joints: [{ id: 'J1', x: 2, y: 0 }], members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'road' }] });
  await byTestId(page, 'clear-design').click();
  await expect(byTestId(page, 'clear-confirm-structure'), 'nothing but road').toBeDisabled();
  await byTestId(page, 'clear-confirm-cancel').click();
});

test('AC-M13-10: keeping the road keeps a loaded solution’s origin; clearing everything makes it your own; neither ends the visit', async ({ page }) => {
  await levelOpen(page, 'first-crossing');
  for (const [which, origin] of [
    ['clear-confirm-structure', 'solution'],
    ['clear-confirm-everything', 'player'],
  ] as const) {
    await loadSolution(page);
    expect((await designM8(page)).origin, 'fixture check').toBe('solution');
    await byTestId(page, 'clear-design').click();
    await byTestId(page, which).click();
    expect((await designM8(page)).origin, which).toBe(origin);
    expect((await hints(page)).visitAssisted, `${which}: the visit goes on`).toBe(true);
  }
});

// ---- AC-M13-22 ----

test('AC-M13-22: Load into editor turns the full guide off; Show guide brings it back; Undo doesn’t; the visit stays assisted', async ({ page }) => {
  await levelOpen(page, 'first-crossing');
  await revealTo(page, 4);
  await showGuide(page, 'full');
  expect((await hints(page)).guide, 'fixture check: the full guide is on').toBe('full');
  await byTestId(page, 'solution-load').click();
  expect((await hints(page)).guide).toBe('off');
  expect((await hints(page)).visitAssisted).toBe(true);
  await byTestId(page, 'undo').click();
  expect((await hints(page)).guide, 'Undo doesn’t turn it back on').toBe('off');
  await showGuide(page, 'full');
  expect((await hints(page)).guide).toBe('full');
});

