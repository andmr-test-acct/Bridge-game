// S9 PR B's browser helpers: opening Destroy it with rock fall chosen, the hook's rocks, stepping while recording, and counting a
// colour's pixels. Contract: tests/support/hook-s09.ts. The chooser's entry is "destroy-pick-rock"; the big button keeps "destroy-shake".
import fs from 'node:fs';
import { expect, type Locator, type Page } from '@playwright/test';
import type { Design } from '../../../src/core/design';
import type { EventStrength } from '../../../src/core/event-plan';
import { loadLevel } from '../../../src/core/level-schema';
import { SandboxStore } from '../../../src/sandbox/store';
import type { DrawnRocks } from '../../support/hook-s09';
import type { Box } from '../m20/support/toolbar';
import { picture } from '../m23/support/toolbar-page';
import { choose, d, open, press, scene, state } from '../s04/room';

export type Bridge = 'starter' | 'crossing' | 'arch' | 'heavy' | 'wide' | 'rail';
const SAVED = { heavy: 'heavy-river', wide: 'wider-gap', rail: 'world/railway-truss' } as const;

/** A save of a level's reference design. */
function savedBridge(kind: keyof typeof SAVED) {
  const level = loadLevel(JSON.parse(fs.readFileSync(`src/levels/${SAVED[kind]}.json`, 'utf8')));
  const items = new Map<string, string>();
  const store = new SandboxStore({
    getItem: (k) => items.get(k) ?? null, setItem: (k, v) => void items.set(k, v),
    removeItem: (k) => void items.delete(k), get length() { return items.size; }, key: (i) => [...items.keys()][i] ?? null,
  }, () => new Date('2026-12-27T00:00:00Z'));
  const packId = kind === 'rail' ? 'world' : 'main';
  expect(store.create({ level, design: level.reference as Design, name: 'Saved bridge', start: 'empty', packId })).toMatchObject({ ok: true });
  return Object.fromEntries(items);
}

export async function read(p: Page) {
  const s = await state(p);
  expect(s, 'Destroy it has an active run').not.toBeNull();
  return s as unknown as NonNullable<typeof s> & {
    disaster: string; look: string | null; rocks: DrawnRocks | null; monster: unknown;
    spot: { at: number; moves: boolean; shown: boolean; seed: number | null; aiming: boolean };
  };
}
export async function pickRock(p: Page) {
  await press(p, 'disaster');
  await expect(d(p, 'pick-rock'), 'the chooser offers Rock fall (destroy-pick-rock)').toBeVisible();
  await press(p, 'pick-rock');
  await expect(d(p, 'disasters')).toBeHidden();
  expect((await read(p)).disaster).toBe('rock');
}
export async function startRock(p: Page, url: string, bridge: Bridge = 'starter') {
  if (bridge === 'heavy' || bridge === 'wide' || bridge === 'rail') {
    await open(p, url, savedBridge(bridge));
    await choose(p, 'Saved bridge');
    await p.clock.pauseAt(new Date((await p.evaluate(() => Date.now())) + 1000));
  } else await scene(p, url, bridge);
  await pickRock(p);
}
/** The big button's words, with the short form allowed where the row is narrow. */
export async function dropLabel(p: Page, again = false) {
  const button = d(p, 'shake');
  if (p.viewportSize()!.width < 1100 && (await button.innerText()).trim() === 'Drop it!') {
    await expect(button).toHaveAccessibleName('Drop it! Drop the rocks');
  } else await expect(button).toHaveText(again ? 'More rocks' : 'Drop the rocks!');
}

export interface Seen {
  frame: number;
  replaying: boolean;
  rocks: DrawnRocks | null;
  /** The same frame's physics, from the recorded frame: undefined once the visit is over. */
  event: { since: number; aim: number; meteor: boolean; bodies: { x: number; y: number; hit: number | null }[] } | null;
}
interface Hook {
  getDestroyState(): { frame: number; replaying: boolean; rocks: DrawnRocks | null; history: { frames: { event?: { rocks?: unknown } }[] } } | null;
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
      seen.push(structuredClone({ frame: s.frame, replaying: s.replaying, rocks: s.rocks ?? null, event: s.history.frames.at(-1)?.event?.rocks ?? null }));
    }
    return seen as Seen[];
  }, frames);

/** Pixels of this part of the page within `near` (RGB distance) of the colour. */
export async function pixels(p: Page, colour: string, clip: Box, near = 30): Promise<number> {
  const want = [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16));
  const shot = await picture(p, clip);
  let n = 0;
  for (let i = 0; i < shot.data.length; i += 3)
    if (Math.hypot(shot.data[i] - want[0], shot.data[i + 1] - want[1], shot.data[i + 2] - want[2]) <= near) n++;
  return n;
}
/** The box of a control once its entry animation is over (CSS animations run on even with the clock paused). */
export async function stillBox(p: Page, target: Locator): Promise<Box> {
  await p.evaluate(() => {
    for (const a of document.getAnimations()) if (a.effect?.getComputedTiming().iterations !== Infinity) a.finish();
  });
  return (await target.boundingBox())!;
}
export const strengthName = (s: EventStrength) => s[0].toUpperCase() + s.slice(1);
