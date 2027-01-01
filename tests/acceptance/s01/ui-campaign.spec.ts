// AC-S1-21 (written by Claude, decision A): the sandbox screens leave the campaign alone, in the browser.
// A recorder wraps localStorage before the game starts and keeps its log in sessionStorage, so it survives reloads.
// Only keys under bridge-game.sandbox. may change, plus M21's start-up check, which writes and removes
// bridge-game.probe (AC-M21-06). The campaign keys must read the same before and after, including absent ones.
import { expect, test, type Page } from '@playwright/test';
import { fastForwardUntil } from '../../support/clock';
import { byTestId, useTestBuild } from '../../support/game';
import { keepGuide } from '../../support/guide-flag';
import { ONE_PIECE, profile } from '../../support/hook-m20';
import { openApp } from '../../support/loop';
import { PROGRESS_KEY } from '../../support/m18-packs';
import { FIRST, STONE } from '../m22/support/saves';
import { action, choice, confirmDelete, dialog, inBuild, list, menu, nameBox, openHook, reload, remix, row, source, submit } from './ui';
import { openMyBridges } from '../../support/my-bridges';

const build = useTestBuild();
test.describe.configure({ timeout: 60_000 });

const SANDBOX = 'bridge-game.sandbox.';
const PROBE = 'bridge-game.probe';
const CAMPAIGN = [PROGRESS_KEY, `${PROGRESS_KEY}.corrupt`, 'bridge-game.guide', 'bridge-game.grid'];
const LOG = '__storageCalls';

// Both levels cleared, one with help, with saved bridges, hints and a best, so that any change shows.
const campaign = profile({ [FIRST]: [2, 2], [STONE]: [0, 1] }, { [FIRST]: ONE_PIECE, [STONE]: ONE_PIECE, sandbox: ONE_PIECE });
campaign.levels[FIRST].hints = 1;
campaign.levels[FIRST].best = { stars: 2, cost: 1500, design: ONE_PIECE };
const seeded = {
  [PROGRESS_KEY]: JSON.stringify(campaign),
  [`${PROGRESS_KEY}.corrupt`]: '{"left":"from an earlier fault"}',
  'bridge-game.grid': 'first-crossing',
};

type Call = { op: 'setItem' | 'removeItem' | 'clear'; key: string };

/** Seed once, then record every write, removal and clear from here on. Registered after the guide flag's script. */
async function start(page: Page) {
  keepGuide(page);
  await page.addInitScript(({ entries, log }) => {
    if (!sessionStorage.getItem('__seeded')) {
      sessionStorage.setItem('__seeded', 'yes');
      for (const [k, v] of entries) localStorage.setItem(k, v);
    }
    const proto = Storage.prototype;
    const { setItem, removeItem, clear } = proto;
    const note = (store: Storage, op: string, key: string) => {
      if (store !== localStorage) return;
      const calls = JSON.parse(sessionStorage.getItem(log) ?? '[]');
      calls.push({ op, key });
      setItem.call(sessionStorage, log, JSON.stringify(calls));
    };
    proto.setItem = function (k, v) { note(this, 'setItem', k); setItem.call(this, k, v); };
    proto.removeItem = function (k) { note(this, 'removeItem', k); removeItem.call(this, k); };
    proto.clear = function () { note(this, 'clear', '*'); clear.call(this); };
  }, { entries: Object.entries(seeded), log: LOG });
  await openApp(page, build.url());
}

const calls = (page: Page): Promise<Call[]> => page.evaluate((log) => JSON.parse(sessionStorage.getItem(log) ?? '[]'), LOG);
const campaignKeys = (page: Page) => page.evaluate((keys) => keys.map((k) => [k, localStorage.getItem(k)]), CAMPAIGN);
const menuChoices = (page: Page) => byTestId(page, 'main-menu').getByRole('button').allInnerTexts();

/** Calls outside the sandbox's keys, apart from the probe being written and removed. */
function foreign(list: Call[]): Call[] {
  return list.filter((c) => c.op === 'clear' || !(c.key.startsWith(SANDBOX) || c.key === PROBE));
}

async function expectUntouched(page: Page, before: unknown, choicesBefore: string[]) {
  expect(foreign(await calls(page)), 'writes, removals or clears outside bridge-game.sandbox.').toEqual([]);
  expect(await page.evaluate((k) => localStorage.getItem(k), PROBE), 'the probe was removed again').toBeNull();
  expect(await campaignKeys(page)).toEqual(before);
  // Revised 2026-12-28 (M24, AC-M24-06; the user agreed): Continue may name the Sandbox bridge you changed. The rest is as before.
  const after = await menuChoices(page);
  const isContinue = (t: string) => t.startsWith('Continue');
  expect(after.filter((t) => !isContinue(t))).toEqual(choicesBefore.filter((t) => !isContinue(t)));
  const now = after.filter(isContinue);
  expect(now.length).toBeLessThanOrEqual(1);
  for (const t of now) if (!choicesBefore.includes(t)) expect(t).toContain('Create · '); // Revised 2026-12-29 (M27 slice B)
}

async function create(page: Page, levelName: string, start: string, name: string) {
  await list(page);
  // Revised 2026-12-25 (S2: remixes start from Remix a level on the Sandbox screen; the user agreed)
  await remix(page).click();
  await source(page, levelName).click();
  await choice(page, start).check();
  await nameBox(page).fill(name);
  await submit(page).click();
}

async function testAndReturn(page: Page) {
  await byTestId(page, 'vehicle-picker').selectOption({ index: 0 });
  await byTestId(page, 'test-start').click();
  const panel = byTestId(page, 'result-panel');
  await fastForwardUntil(page, () => panel.isVisible(), 30_000);
  await expect(panel).toBeVisible();
  await byTestId(page, 'result-back').click();
}

test('AC-S1-21: fixture check: the recorder sees a planted campaign write, and only that', async ({ page }) => {
  await start(page);
  const before = (await calls(page)).length;
  await page.evaluate((k) => localStorage.setItem(k, localStorage.getItem(k)!), PROGRESS_KEY);
  await page.evaluate((k) => localStorage.setItem(k, '1'), `${SANDBOX}planted`);
  const after = (await calls(page)).slice(before);
  expect(after).toEqual([{ op: 'setItem', key: PROGRESS_KEY }, { op: 'setItem', key: `${SANDBOX}planted` }]);
  expect(foreign(after)).toEqual([{ op: 'setItem', key: PROGRESS_KEY }]);
  expect(foreign([{ op: 'setItem', key: PROBE }, { op: 'removeItem', key: PROBE }])).toEqual([]);
  expect(foreign([{ op: 'clear', key: '*' }])).toHaveLength(1);
});

test('AC-S1-21: listing, creating, opening, editing, testing, renaming, cancelling and deleting remixes of First crossing and Stone arch write nothing outside the sandbox', async ({ page }) => {
  await start(page);
  const before = await campaignKeys(page);
  const choicesBefore = await menuChoices(page);
  expect(before.every(([, v]) => v !== undefined), 'fixture check: the keys can be read').toBe(true);

  // Create and use one remix of each level, starting from Empty, then from your Last.
  // Revised 2026-12-24 (a saved design opens with no undo history, so make an edit first; found by the UI build; the user agreed).
  await create(page, 'First crossing', 'Empty', 'Campaign check');
  await inBuild(page, 's1');
  await byTestId(page, 'lay-road').click();
  await byTestId(page, 'undo').click();
  await byTestId(page, 'redo').click();
  await testAndReturn(page);
  await menu(page);
  await create(page, 'Stone arch', 'Last', 'Arch check');
  await inBuild(page, 's2');
  await testAndReturn(page);
  await menu(page);

  // Reopen, rename (cancel once), and delete (cancel once).
  await list(page);
  await action(row(page, 's1'), /^open\b/i).click();
  await inBuild(page, 's1');
  await menu(page);
  await list(page);
  await action(row(page, 's1'), /^rename/i).click();
  await action(dialog(page), /^cancel\b/i).click();
  await action(row(page, 's1'), /^rename/i).click();
  await nameBox(page).fill('Renamed check');
  await submit(page).click();
  await action(row(page, 's2'), /^delete/i).click();
  await action(dialog(page), /^cancel\b/i).click();
  await action(row(page, 's2'), /^delete/i).click();
  await confirmDelete(page).click();
  await expect(row(page, 's2')).toHaveCount(0);

  // A failure: open a save that is gone, then reload.
  await openHook(page, 's2');
  await reload(page);
  await expectUntouched(page, before, choicesBefore);
});

// Revised 2026-12-26 (S4: Destroy it may save only an explicit Force Analysis view change outside sandbox storage; the user agreed)
test('AC-S1-21: Destroy it leaves campaign bytes alone and writes bridge-game.forces only on a view change', async ({ page }) => {
  await start(page);
  const before = await campaignKeys(page);
  const choices = await menuChoices(page);
  await create(page, 'First crossing', 'Empty', 'My remix');
  await menu(page);
  await list(page);
  const button = (id: string) => page.getByTestId(id);
  await expect(button('sandbox-starter')).toBeVisible(); // Revised 2026-12-29 (M27 slice B)
  await button('sandbox-starter').click();
  await button('destroy-shake').click();
  await page.clock.runFor(1200);
  await button('destroy-restore').click();
  await button('destroy-bridge').click();
  // Revised 2027-01-01 (M37; the user agreed): saved bridges are inside My bridges.
  await openMyBridges(page);
  await button('destroy-shelf').getByRole('button', { name: /My remix/ }).click();
  await button('destroy-edit').click();
  // Revised 2026-12-26 (no Lay road: a road with nothing under it can fold, and Force Analysis then offers no other view; the user agreed)
  await button('analysis-toggle').click();
  expect(foreign(await calls(page))).toEqual([]);
  await button('forces-pull').click();
  const allowed = [{ op: 'setItem', key: 'bridge-game.forces' }];
  expect(foreign(await calls(page))).toEqual(allowed);
  await button('forces-close').click();
  await button('destroy-done-edit').click();
  await button('destroy-menu').click();
  await expect(button('main-menu')).toBeVisible();
  expect(foreign(await calls(page))).toEqual(allowed);
  expect(await campaignKeys(page)).toEqual(before);
  expect(await menuChoices(page)).toEqual(choices);
});
