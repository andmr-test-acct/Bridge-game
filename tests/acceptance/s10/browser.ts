// S10 PR B's browser helpers: opening Destroy it with the snowstorm chosen, the hook's snow, and counting a colour's pixels.
// Contract: tests/support/hook-s10.ts. The chooser's entry is "destroy-pick-snow"; the big button keeps "destroy-shake".
import fs from 'node:fs';
import { expect, type Page } from '@playwright/test';
import type { Design } from '../../../src/core/design';
import { loadLevel } from '../../../src/core/level-schema';
import { SandboxStore } from '../../../src/sandbox/store';
import { toScreen } from '../../support/game';
import type { DrawnSnow } from '../../support/hook-s10';
import { pixels } from '../s09/browser';
import { choose, d, open, press, scene, state } from '../s04/room';

/** 'heavy' and 'marsh' are saves of the level's own solution: they stand up to Extreme with traffic off (AC-S10-04, F7). */
export type Bridge = 'starter' | 'heavy' | 'marsh';
const SAVED = { heavy: 'heavy-river', marsh: 'marsh' } as const;

function savedBridge(kind: keyof typeof SAVED) {
  const level = loadLevel(JSON.parse(fs.readFileSync(`src/levels/${SAVED[kind]}.json`, 'utf8')));
  const items = new Map<string, string>();
  const store = new SandboxStore({
    getItem: (k) => items.get(k) ?? null, setItem: (k, v) => void items.set(k, v),
    removeItem: (k) => void items.delete(k), get length() { return items.size; }, key: (i) => [...items.keys()][i] ?? null,
  }, () => new Date('2026-12-29T00:00:00Z'));
  expect(store.create({ level, design: level.reference as Design, name: 'Saved bridge', start: 'empty', packId: 'main' })).toMatchObject({ ok: true });
  return Object.fromEntries(items);
}

/** The snow as recorded in a frame (PR A). */
export interface Recorded { since: number | null; pile: number; laid: number; road: number; front: number }

export async function read(p: Page) {
  const s = await state(p);
  expect(s, 'Destroy it has an active run').not.toBeNull();
  return s as unknown as NonNullable<typeof s> & {
    disaster: string; look: string | null; snow: DrawnSnow | null;
    spot: { at: number; moves: boolean; shown: boolean; seed: number | null; aiming: boolean };
  };
}

export async function pickSnow(p: Page) {
  await press(p, 'disaster');
  await expect(d(p, 'pick-snow'), 'the chooser offers Snowstorm (destroy-pick-snow)').toBeVisible();
  await press(p, 'pick-snow');
  await expect(d(p, 'disasters')).toBeHidden();
  expect((await read(p)).disaster).toBe('snow');
}

export async function startSnow(p: Page, url: string, bridge: Bridge = 'starter') {
  if (bridge === 'starter') await scene(p, url, bridge);
  else {
    await open(p, url, savedBridge(bridge));
    await choose(p, 'Saved bridge');
    await p.clock.pauseAt(new Date((await p.evaluate(() => Date.now())) + 1000));
  }
  await pickSnow(p);
}

export interface Seen {
  frame: number;
  replaying: boolean;
  snow: DrawnSnow | null;
  /** The same frame's physics, as recorded. */
  event: Recorded | null;
  broken: number;
}
interface Hook {
  getDestroyState(): { frame: number; replaying: boolean; snow?: DrawnSnow | null; tally: { broken: number }; history: { frames: { event?: { snow?: unknown } }[] } } | null;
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
      seen.push(structuredClone({ frame: s.frame, replaying: s.replaying, snow: s.snow ?? null, event: s.history.frames.at(-1)?.event?.snow ?? null, broken: s.tally.broken }));
    }
    return seen as Seen[];
  }, frames);

/** The live run's latest recorded snow. */
export const recordedSnow = (p: Page) => p.evaluate(() => {
  const s = (window.__bridgeTest as unknown as Hook).getDestroyState()!;
  return structuredClone((s.history.frames.at(-1)?.event?.snow ?? null) as unknown);
}) as Promise<Recorded | null>;

/** A box of the scene between two points in metres. */
export async function worldBox(p: Page, left: number, bottom: number, right: number, top: number) {
  const a = await toScreen(p, { x: left, y: top });
  const b = await toScreen(p, { x: right, y: bottom });
  return { x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y };
}

/** The share (0 to 1) of that box's pixels within `near` of the colour. */
export async function share(p: Page, colour: string, box: [number, number, number, number], near = 24) {
  await p.clock.runFor(50); // draw the latest frame
  const clip = await worldBox(p, ...box);
  return (await pixels(p, colour, clip, near)) / (Math.round(clip.width) * Math.round(clip.height));
}
export { pixels };
