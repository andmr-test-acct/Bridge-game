// M21: the design check on its own, and which versions count as newer.
import { describe, expect, it } from 'vitest';
import { isDesign, isReadableDesign } from '../../../src/core/design';
import { Progress, PROGRESS_KEY } from '../../../src/storage/progress';

const piece = { id: 'M1', a: 'A1', b: 'Z9', material: 'road' };
const design = { schemaVersion: 1, joints: [], members: [piece] };

describe('the design check', () => {
  it('lets a piece end on any named point, which only the level can check', () => {
    expect(isReadableDesign(design)).toBe(true);
    expect(isDesign(design, ['A1'])).toBe(false);
    expect(isDesign(design, ['A1', 'Z9'])).toBe(true);
  });

  it.each([null, undefined, 5, 'x', [], {}, { ...design, members: [null] }, { ...design, members: [{ ...piece, b: 7 }] }])('refuses %j', (bad) => {
    expect(isReadableDesign(bad)).toBe(false);
  });

  it('refuses an origin it does not know', () => {
    expect(isReadableDesign({ ...design, origin: 'mine' })).toBe(false);
  });
});

describe('the saved version', () => {
  const load = (version: unknown) => {
    const data = new Map([[PROGRESS_KEY, JSON.stringify({ version, levels: {} })]]);
    const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
    const p = new Progress(storage, ['L1']);
    return [p.newer, p.note];
  };

  it.each([
    [1, false, ''],
    [2, true, ''],
    [3, true, ''],
    [1.5, false, 'whole'],
    [-1, false, 'whole'],
    ['1', false, 'whole'],
    [undefined, false, 'whole'],
  ])('version %j', (version, newer, note) => {
    expect(load(version)).toEqual([newer, note]);
  });
});
