// Shared browser fixtures. No new window hooks. Find new controls by what players hear.
import { expect, type Locator, type Page } from '@playwright/test';
import { waitForHook } from '../../support/browser';
import { byTestId, level } from '../../support/game';
import { keepGuide } from '../../support/guide-flag';
import { ONE_PIECE, profile, PROFILES, type SavedProfile } from '../../support/hook-m20';
import { openApp, screen } from '../../support/loop';
import { PROGRESS_KEY } from '../../support/m18-packs';
import { createSave, FIRST, reference, saveKey, SAVE_PREFIX, type SaveSpec } from '../m22/support/saves';

export const INDEX = 'bridge-game.sandbox.index';
export const twins = [{ name: 'Twin' }, { name: 'Twin' }];
export const cleared = profile({ [FIRST]: [1, 1], 'soft-ground': [0, 1] }, {
  [FIRST]: ONE_PIECE, 'soft-ground': { ...ONE_PIECE, origin: 'solution' },
});
cleared.levels[FIRST].best = { stars: 1, cost: 2000, design: reference(FIRST) };

// Revised 2026-12-24 (S1 play-test duplicate-name rule; the user agreed)
export function seed(saves: SaveSpec[] = []) {
  const data = new Map<string, string>();
  const storage: Parameters<typeof createSave>[0] = {
    getItem: k => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: k => void data.delete(k),
    get length() { return data.size; },
    key: i => [...data.keys()][i] ?? null,
  };
  // Allocate distinct temporary names, then restore the original version 1 records and index.
  saves.forEach((spec, i) => createSave(storage, { ...spec, name: 'Fixture ' + i }));
  if (saves.length) {
    const index = JSON.parse(data.get(INDEX)!);
    for (const item of index.saves) {
      const key = saveKey(item.id);
      const name = saves[Number(item.id.slice(1)) - 1].name ?? 'My bridge';
      const raw = JSON.stringify({ ...JSON.parse(data.get(key)!), name });
      data.set(key, raw);
      Object.assign(item, { name, chars: key.length + raw.length });
    }
    data.set(INDEX, JSON.stringify(index));
  }
  return Object.fromEntries(data);
}

// Only the selected operation fails. Leave M21's transient bridge-game.probe alone
// except when explicitly simulating an unavailable browser store.
export type Fault = 'read' | 'write' | 'remove' | 'index' | 'unavailable' | '';
export async function boot(page: Page, url: string, data = seed(), campaign: SavedProfile = PROFILES.fresh, fault: Fault = '') {
  keepGuide(page);
  await page.addInitScript(({ entries, fault, prefix, index }) => {
    if (!sessionStorage.seeded) {
      sessionStorage.seeded = 'yes';
      for (const [key, value] of entries) localStorage.setItem(key, value);
      sessionStorage.fault = fault;
    }
    const { getItem, setItem, removeItem } = Storage.prototype;
    function check(key: string, op: string) {
      if (key === 'bridge-game.test.open-all') return; // Revised 2026-12-29 (M27 slice B): the tests' own key, not the game's data
      const mode = sessionStorage.fault;
      if (mode === 'unavailable' || (mode === op && key.startsWith(prefix)) ||
          (mode === 'index' && op === 'write' && key === index))
        throw new DOMException('Refused', 'SecurityError');
    }
    Storage.prototype.setItem = function(k, v) { check(k, 'write'); setItem.call(this, k, v); };
    Storage.prototype.removeItem = function(k) { check(k, 'remove'); removeItem.call(this, k); };
    Storage.prototype.getItem = function(k) { check(k, 'read'); return getItem.call(this, k); };
  }, { entries: Object.entries({ ...data, [PROGRESS_KEY]: JSON.stringify(campaign) }), fault, prefix: SAVE_PREFIX, index: INDEX });
  await openApp(page, url);
}

export async function reload(page: Page) {
  await page.reload();
  await waitForHook(page);
  await expect(byTestId(page, 'main-menu')).toBeVisible();
}

export const raw = (page: Page, id: string) => page.evaluate(k => localStorage.getItem(k), saveKey(id));
export const saved = async (page: Page, id = 's1') => JSON.parse((await raw(page, id))!);
export const snapshot = (page: Page) => page.evaluate(() =>
  Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith('bridge-game.sandbox.'))));

export const openHook = (page: Page, id: string) => page.evaluate(s =>
  (window.__bridgeTest as unknown as { openSandboxSave(id: string): void }).openSandboxSave(s), id);

export async function inBuild(page: Page, id: string) {
  await expect.poll(() => screen(page)).toBe('build');
  expect((await level(page)).id).toBe('sandbox:' + id);
}

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
export const entry = (p: Page) => p.getByTestId('menu-sandbox');
// Revised 2026-12-29 (M27 slice B): no Build it door on the Create screen; its counterpart is today's site button. Both work.
export const free = (p: Page) => p.getByTestId('sandbox-free').or(p.getByTestId('sandbox-site-sandbox')).first();
export const remix = (p: Page) => p.getByRole('button', { name: /^Remix a level\b/i });
// Revised 2026-12-29 (M27 slice B): found by its list of your bridges, which the screen has before and after.
export const sandbox = (p: Page) => p.locator('.screen, [role=dialog], main').filter({ has: p.getByTestId('sandbox-bridges') }).last();
// S1 forms stay in dialogues. The full screen is the active surface when no form is open.
export const dialog = (p: Page) => sandbox(p).or(p.getByRole('dialog').filter({ hasNot: entry(p) }))
  .or(p.getByRole('alertdialog')).last();
export const action = (parent: Locator, name: RegExp) => parent.getByRole('button', { name });
export const back = (p: Page) => action(dialog(p), /^(back|cancel)\b/i);
export const row = (p: Page, id: string) => sandbox(p).getByRole('group', { name: new RegExp('\\b' + id + '\\b') });
export const rows = (p: Page) => sandbox(p).getByRole('group', { name: /\bs\d+\b/ });
export const nameBox = (p: Page) => dialog(p).getByRole('textbox', { name: /name/i });
export const choice = (p: Page, label: string) => dialog(p).getByRole('radio', { name: new RegExp('^' + label + '\\b', 'i') });
export const source = (p: Page, name = 'First crossing') => action(dialog(p), new RegExp(name));
export const submit = (p: Page) => action(dialog(p), /^(create|save|rename|confirm)\b/i);
export const confirmDelete = (p: Page) => action(dialog(p), /^(delete|confirm|yes)\b/i);
// Revised 2026-12-26 (S6: with no saves the list shows the starter row and a line, not "No remixes yet"; the user agreed)
export const emptyList = /saved bridges will appear/i;

export async function list(p: Page) {
  expect(await entry(p).isVisible(), 'Sandbox button not found').toBe(true);
  if (await p.evaluate(() => navigator.maxTouchPoints)) await entry(p).tap();
  else await entry(p).click();
  await expect.poll(() => screen(p), 'Sandbox must open its own screen').toBe('sandbox');
  // Revised 2026-12-29 (M27 slice B): Create's heading asks where to build.
  await expect(sandbox(p).getByRole('heading', { name: /^(Sandbox|Where do you want to build\?)$/, level: 1 })).toBeVisible();
  await expect(free(p)).toBeVisible();
}

export async function form(p: Page, start = 'Empty', name = 'Twin', from = 'First crossing') {
  await remix(p).click();
  await source(p, from).click();
  await choice(p, start).check();
  await nameBox(p).fill(name);
}

export async function openRow(p: Page, id: string) {
  await action(row(p, id), /^open\b/i).click();
  await inBuild(p, id);
}

export async function menu(p: Page) {
  await byTestId(p, 'levels-button').click();
  await expect(byTestId(p, 'main-menu')).toBeVisible();
}
