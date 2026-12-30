import fs from 'node:fs';
import { expect, type Page } from '@playwright/test';
import type { Design } from '../../../src/core/design';
import type { EventKind, EventStrength } from '../../../src/core/event-plan';
import { loadLevel } from '../../../src/core/level-schema';
import { SandboxStore } from '../../../src/sandbox/store';
import { drawnVehicles } from '../../support/hook-m14b';
import { choose, d, open, press, scene, state, step } from '../s04/room';

export { choose, d, press, scene, state, step };

/** A level's reference bridge as a saved Sandbox bridge, opened in Destroy it, with the clock stopped. */
export async function saved(p: Page, url: string, file: string) {
  const level = loadLevel(JSON.parse(fs.readFileSync(`src/levels/${file}.json`, 'utf8')));
  const items = new Map<string, string>();
  const store = new SandboxStore({
    getItem: (k) => items.get(k) ?? null, setItem: (k, v) => void items.set(k, v),
    removeItem: (k) => void items.delete(k), get length() { return items.size; }, key: (i) => [...items.keys()][i] ?? null,
  }, () => new Date('2026-12-30T00:00:00Z'));
  expect(store.create({ level, design: level.reference as Design, name: 'Saved bridge', start: 'empty', packId: 'main' })).toMatchObject({ ok: true });
  await open(p, url, Object.fromEntries(items));
  await choose(p, 'Saved bridge');
  await p.clock.pauseAt(new Date((await p.evaluate(() => Date.now())) + 1000));
}

export async function car(p: Page) {
  await press(p, 'edit');
  await p.getByTestId('vehicle-picker').selectOption('car');
  await press(p, 'done-edit');
  await p.clock.runFor(100);
}

export async function pick(p: Page, kind: EventKind) {
  if ((await state(p) as unknown as { disaster: EventKind }).disaster === kind) return;
  await press(p, 'disaster');
  await press(p, 'pick-' + kind);
  await expect(d(p, 'disasters')).toBeHidden();
}

/** Chooses the disaster and strength, presses the main button and takes 2 frames. */
export async function go(p: Page, kind: EventKind, strength: EventStrength) {
  await pick(p, kind);
  await press(p, strength);
  await press(p, 'shake');
  await step(p, 2);
}

/** To the end card, past its guard. */
export async function finish(p: Page) {
  await step(p, 2200);
  if ((await state(p))?.replaying) {
    await p.clock.runFor(850);
    await press(p, 'skip');
  }
  await expect(d(p, 'card')).toBeVisible();
  await p.clock.runFor(550);
}

export async function run(p: Page, kind: EventKind, strength: EventStrength) {
  await go(p, kind, strength);
  await finish(p);
}

/** Back from the card to the dock, leaving the bridge as it stands. */
export async function back(p: Page) {
  await press(p, 'back');
  await expect(d(p, 'card')).toBeHidden();
  await expect(d(p, 'dock')).toBeVisible();
}

/** The next disaster on the same bridge. Returns the frame before the press and 2 frames after it. */
export async function next(p: Page, kind: EventKind, strength: EventStrength) {
  await back(p);
  const before = (await state(p))!.frame;
  await go(p, kind, strength);
  return { before, after: (await state(p))!.frame };
}

export const fresh = (f: { before: number; after: number }) => expect(f.after, `a fresh start (it was at frame ${f.before})`).toBe(2);
export const stacked = (f: { before: number; after: number }) => expect(f.after, 'it goes on from where the bridge stood').toBe(f.before + 2);

export const line = (p: Page) => d(p, 'card').locator('p').first();

export async function tally(p: Page) {
  const { broken, pieces, loose } = (await state(p))!.tally;
  return `${broken} of ${pieces} pieces broke. ${loose ? `${loose} support${loose > 1 ? 's' : ''}` : 'No supports'} came loose.`;
}

export const cars = async (p: Page) => (await drawnVehicles(p)).map((v) => ({ type: v.type, at: v.wheels.map((w) => Math.round(w.contact.x)) }));

export const spot = async (p: Page) => (await state(p) as unknown as { spot: { at: number; moves: boolean } }).spot;
