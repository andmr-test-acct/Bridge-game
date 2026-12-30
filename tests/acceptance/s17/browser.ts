// S17 PR B's browser helpers: opening Destroy it with the tornado chosen, the hook's tornado and stepping while recording.
// Contract: tests/support/hook-s17.ts. The chooser's entry is "destroy-pick-tornado"; the big button keeps "destroy-shake".
import fs from 'node:fs';
import { expect, type Page } from '@playwright/test';
import type { Design } from '../../../src/core/design';
import { loadLevel } from '../../../src/core/level-schema';
import { SandboxStore } from '../../../src/sandbox/store';
import type { DrawnTornado } from '../../support/hook-s17';
import { choose, d, open, press, scene, state } from '../s04/room';

export { pixels, stillBox } from '../s09/browser';
/** 'heavy' is a save of Heavy river's own solution: it holds Extreme with every vehicle it's tried with here (AC-S17-03). */
export type Bridge = 'starter' | 'heavy';

function savedBridge() {
  const level = loadLevel(JSON.parse(fs.readFileSync('src/levels/heavy-river.json', 'utf8')));
  const items = new Map<string, string>();
  const store = new SandboxStore({
    getItem: (k) => items.get(k) ?? null, setItem: (k, v) => void items.set(k, v),
    removeItem: (k) => void items.delete(k), get length() { return items.size; }, key: (i) => [...items.keys()][i] ?? null,
  }, () => new Date('2026-12-30T00:00:00Z'));
  expect(store.create({ level, design: level.reference as Design, name: 'Saved bridge', start: 'empty', packId: 'main' })).toMatchObject({ ok: true });
  return Object.fromEntries(items);
}

export async function read(p: Page) {
  const s = await state(p);
  expect(s, 'Destroy it has an active run').not.toBeNull();
  return s as unknown as NonNullable<typeof s> & {
    disaster: string; look: string | null; tornado: DrawnTornado | null;
    spot: { at: number; moves: boolean; shown: boolean; seed: number | null; aiming: boolean };
  };
}

export async function pickTornado(p: Page) {
  await press(p, 'disaster');
  await expect(d(p, 'pick-tornado'), 'the chooser offers Tornado (destroy-pick-tornado)').toBeVisible();
  await press(p, 'pick-tornado');
  await expect(d(p, 'disasters')).toBeHidden();
  expect((await read(p)).disaster).toBe('tornado');
}

export async function startTornado(p: Page, url: string, bridge: Bridge = 'starter') {
  if (bridge === 'starter') await scene(p, url, bridge);
  else {
    await open(p, url, savedBridge());
    await choose(p, 'Saved bridge');
    await p.clock.pauseAt(new Date((await p.evaluate(() => Date.now())) + 1000));
  }
  await pickTornado(p);
}

/** Picks the vehicle in Edit and comes back. */
export async function drive(p: Page, vehicle: string) {
  await press(p, 'edit');
  await p.getByTestId('vehicle-picker').selectOption(vehicle);
  await press(p, 'done-edit');
}

export interface Recorded { since: number; x: number; strength: string }
export interface Seen {
  frame: number;
  replaying: boolean;
  tornado: DrawnTornado | null;
  /** The same frame's physics, as recorded. */
  event: Recorded | null;
}
interface Hook {
  getDestroyState(): { frame: number; replaying: boolean; tornado?: DrawnTornado | null; history: { frames: { event?: { tornado?: Recorded } }[] } } | null;
  getReplayEvent(): { tornado?: Recorded } | null;
  stepDestroy(frames: number): void;
}
/** Steps the live run one frame at a time, inside the page, keeping what the hook reports for each. */
export const watch = (p: Page, frames: number): Promise<Seen[]> =>
  p.evaluate((n) => {
    const hook = window.__bridgeTest as unknown as Hook;
    const seen: unknown[] = [];
    for (let i = 0; i < n; i++) {
      hook.stepDestroy(1);
      const s = hook.getDestroyState()!;
      seen.push(structuredClone({ frame: s.frame, replaying: s.replaying, tornado: s.tornado ?? null, event: s.history.frames.at(-1)?.event?.tornado ?? null }));
    }
    return seen as Seen[];
  }, frames);

/** In a replay or a still: what is drawn, with the recorded frame it is drawn from. */
export const onShow = (p: Page) => p.evaluate(() => {
  const hook = window.__bridgeTest as unknown as Hook;
  return structuredClone({ tornado: hook.getDestroyState()!.tornado ?? null, event: hook.getReplayEvent()?.tornado ?? null });
});

export const order = (p: Page) => p.evaluate(() => (window.__bridgeTest as unknown as { getDrawOrder(): string[] }).getDrawOrder());
