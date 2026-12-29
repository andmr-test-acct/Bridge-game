// M27 slice B: which signs are open (AC-M27-08), from saved progress. What it looks like is opening-signs.spec.ts.
//
// Contract: src/ui/start-state.ts also exports
//   signsOpen(progress: Progress): boolean
// true once first-crossing and wider-gap each have at least one star (stars earned with help count). No DOM, writes nothing.
// The test-only key bridge-game.test.open-all is the screen's business, not this function's.
import { describe, expect, it } from 'vitest';
import { PACKS } from '../../../src/levels/packs';
import { Progress, type StorageLike } from '../../../src/storage/progress';
import * as startState from '../../../src/ui/start-state';
import { profile, starsFor, MAIN_IDS, WORLD_IDS, type Stars } from '../../support/hook-m20';
import { PROGRESS_KEY } from '../../support/m18-packs';

const signsOpen = (startState as unknown as { signsOpen(p: Progress): boolean }).signsOpen;

function open(stars: Record<string, Stars>): boolean {
  const data = new Map([[PROGRESS_KEY, JSON.stringify(profile(stars))]]);
  const writes: string[] = [];
  const storage: StorageLike = {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k) => void writes.push(k),
    removeItem: (k) => void writes.push(k),
  };
  const progress = new Progress(storage, PACKS.flatMap((p) => p.levels.map((l) => l.id!)));
  const got = signsOpen(progress);
  expect(writes, 'reading it writes nothing').toEqual([]);
  return got;
}

const [first, second] = MAIN_IDS;

describe('AC-M27-08: locked until levels 1 and 2 each have a star', () => {
  it('AC-M27-08: fixture check: levels 1 and 2 are First crossing and Wider gap', () => {
    expect(PACKS.find((p) => p.id === 'main')!.levels.slice(0, 2).map((l) => l.id)).toEqual([first, second]);
    expect([first, second]).toEqual(['first-crossing', 'wider-gap']);
  });

  it('AC-M27-08: locked for a new player, and with a star on only one of the two', () => {
    expect(open({})).toBe(false);
    expect(open({ [first]: [3, 3] })).toBe(false);
    expect(open({ [second]: [3, 3] })).toBe(false);
  });

  it('AC-M27-08: open with one star on each, whether earned alone or with help', () => {
    expect(open({ [first]: [1, 1], [second]: [1, 1] })).toBe(true);
    expect(open({ [first]: [0, 1], [second]: [0, 1] })).toBe(true);
    expect(open({ [first]: [1, 1], [second]: [0, 2] })).toBe(true);
  });

  it('AC-M27-08: no special handling for people already playing: stars elsewhere do not open them', () => {
    const others = [...MAIN_IDS, ...WORLD_IDS].filter((id) => id !== second);
    expect(open(starsFor(others, [3, 3]))).toBe(false);
  });
});
