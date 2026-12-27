// S12 reuses the S7a form IDs: destroy-copy-form/name/save/cancel/error.
// New toolbar button: free-save-copy. No new test hooks are needed.
import { expect, type Page } from '@playwright/test';
import { DEFAULT_LEVEL } from '../../../src/core/level';
import { SandboxStore } from '../../../src/sandbox/store';
import { byTestId, clickAt, cost, design, editor, placeMember } from '../../support/game';
import { openFreeBuild } from '../../support/free-build';
import { ONE_PIECE, profile } from '../../support/hook-m20';
import { screen } from '../../support/loop';
import { boot, menu, list } from '../s01/ui';
import { form, nameField, onScreen, stored } from '../s07/support';

export { form, nameField, onScreen, stored };
export const button = (p: Page) => byTestId(p, 'free-save-copy');
export const field = (p: Page, id: string) => form(p).getByTestId('destroy-copy-' + id);
export const picker = (p: Page) => byTestId(p, 'vehicle-picker');
export const index = 'bridge-game.sandbox.index';
export const saveKey = (id: string) => 'bridge-game.sandbox.save.' + id;

export function seeds(names: { name: string; other?: boolean }[] = []) {
  const data = new Map<string, string>();
  const store = new SandboxStore({
    getItem: k => data.get(k) ?? null, setItem: (k,v) => void data.set(k,v),
    removeItem: k => void data.delete(k), get length() { return data.size; },
    key: i => [...data.keys()][i] ?? null,
  }, () => new Date('2026-12-01T12:00:00Z'));
  for (const { name, other } of names) {
    const made = store.create({ level: other ? { ...DEFAULT_LEVEL, id: 'other', name: 'Other site' } : DEFAULT_LEVEL,
      packId: 'sandbox', name, start: 'copy', design: { schemaVersion: 1, joints: [], members: [] } });
    expect(made.ok, 'fixture: seed saved').toBe(true);
  }
  return Object.fromEntries(data);
}
export async function free(p: Page, url: string, data = seeds()) {
  const campaign = profile({'first-crossing':[2,3], 'wider-gap':[0,1]}, {'first-crossing':ONE_PIECE});
  campaign.levels['first-crossing'].hints=1;
  campaign.levels['first-crossing'].best={stars:2,cost:100,design:ONE_PIECE};
  await boot(p, url, data, campaign);
  await openFreeBuild(p);
}
export async function piece(p: Page, x = 0) {
  const n = (await design(p)).members.length;
  await byTestId(p, 'material-steel').click();
  await placeMember(p, { x, y: 0 }, { x: x + 1, y: 0 });
  expect((await design(p)).members.length, 'fixture: one piece added').toBe(n + 1);
}
export async function openForm(p: Page) {
  await expect(button(p)).toBeVisible();
  await expect(button(p)).toBeEnabled();
  await button(p).click();
  await expect(form(p)).toBeVisible();
}
export async function save(p: Page, name: string) {
  await openForm(p);
  await nameField(p).fill(name);
  await field(p, 'save').click();
  await expect(form(p)).toBeHidden();
}
export async function landing(p: Page) {
  await menu(p);
  await list(p);
}
export const snapshot = (p: Page) => p.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
export const view = (p: Page) => p.evaluate(() => window.__bridgeTest!.getCamera());
export async function current(p: Page) {
  return { screen: await screen(p), design: await onScreen(p), camera: await view(p), editor: await editor(p), vehicle: await picker(p).inputValue(), cost: await cost(p), title: await byTestId(p, 'level-title').innerText() };
}
export async function preview(p: Page) {
  await byTestId(p, 'material-steel').click();
  await clickAt(p, { x: 0, y: -2 });
  await expect(byTestId(p, 'cancel-placement')).toBeVisible();
}
// Distinguish operations (including attempted failed writes), not only changed bytes.
export async function watch(p: Page) {
  await p.evaluate(() => {
    const proto = Storage.prototype;
    const { setItem, removeItem, clear } = proto;
    const note = (s: Storage, verb: string, k: string) => {
      if (s !== localStorage) return;
      const log = JSON.parse(sessionStorage.s12log ?? '[]');
      log.push([verb, k]);
      setItem.call(sessionStorage, 's12log', JSON.stringify(log));
    };
    setItem.call(sessionStorage, 's12log', '[]');
    proto.setItem = function(k,v) { note(this, 'set', k); setItem.call(this,k,v); };
    proto.removeItem = function(k) { note(this, 'remove', k); removeItem.call(this,k); };
    proto.clear = function() { note(this, 'clear',''); clear.call(this); };
  });
  return () => p.evaluate(() => JSON.parse(sessionStorage.s12log) as string[][]);
}
