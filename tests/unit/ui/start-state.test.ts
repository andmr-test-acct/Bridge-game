import { describe, expect, it } from 'vitest';
import { PACKS, type PackDef } from '../../../src/levels/packs';
import { Progress } from '../../../src/storage/progress';
import { startMessage, startState, type StartState } from '../../../src/ui/start-state';

const design = { schemaVersion: 1 as const, joints: [], members: [] };
const passAll = (progress: Progress, ids: string[], assisted = 0) =>
  ids.forEach((id, i) => progress.recordResult(id, { stars: 3, cost: 1, design, assisted: i < assisted }));
/** A main pack of `n` levels, taken from the shipped ones. */
const packOfSize = (n: number): PackDef[] => [{ ...PACKS[0], levels: PACKS[0].levels.slice(0, n) }];

describe('startState', () => {
  it('has nothing to open and nothing to earn with no levels', () => {
    expect(startState(new Progress(null, []), packOfSize(0))).toEqual({ kind: 'complete', next: null, stars: { earned: 0, withHelp: 0, total: 0 }, master: true });
  });

  it.each([1, 3, 4, 9])('counts 3 stars for each of %i levels', (n) => {
    const packs = packOfSize(n);
    const progress = new Progress(null, []);
    expect(startState(progress, packs)).toMatchObject({ kind: 'new', next: { index: 0, number: 1 }, stars: { earned: 0, total: 3 * n } });
    passAll(progress, packs[0].levels.map((l) => l.id));
    expect(startState(progress, packs)).toMatchObject({ kind: 'complete', stars: { earned: 3 * n }, master: true });
  });

  it('counts a bought pier with no member as a saved bridge', () => {
    const progress = new Progress(null, []);
    progress.saveLast(PACKS[0].levels[0].id, { ...design, piers: ['P1'] });
    expect(startState(progress).kind).toBe('continue');
  });
});

describe('startMessage', () => {
  const state = (earned: number, withHelp: number, master = false): StartState => ({ kind: 'complete', next: null, stars: { earned, withHelp, total: 6 }, master });

  it('says how to become a Master builder only with every star and some help', () => {
    expect(startMessage(state(6, 0, true))).toEqual({ title: 'Master builder!', stars: 'All 6 stars earned on your own', how: '' });
    expect(startMessage(state(4, 0))).toEqual({ title: 'Every bridge built!', stars: '4 of 6 stars', how: '' });
    expect(startMessage(state(4, 2)).how).toBe('');
    expect(startMessage(state(6, 1)).how).toBe('Earn the half-filled one on your own to become a Master builder.');
    expect(startMessage(state(6, 2))).toEqual({
      title: 'Every bridge built!',
      stars: '6 of 6 stars · 2 earned with help',
      how: 'Earn the half-filled ones on your own to become a Master builder.',
    });
  });
});
