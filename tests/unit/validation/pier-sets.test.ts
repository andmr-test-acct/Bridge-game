// M16: the sets `choose` tries, the mirror map of slots and anchors, the deepest slot, and keepsTo for the new runs.
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { mirrorDesignAbout, mirrorSetOf, pierSetsToTry } from '../../../src/validation/optimiser';
import { deepestSlot } from '../../../src/validation/restricted';
import { keepsTo } from '../../../src/validation/lessons';

const level = {
  id: 'x',
  budget: 5000,
  mirrorAxisX: 8,
  materials: ['road', 'wood', 'steel'],
  anchors: [
    { id: 'A1', x: 0, y: 0 },
    { id: 'A2', x: 16, y: 0 },
  ],
  pierSlots: [
    { id: 'P1', x: 8, y: 0, bottomY: -8.4, cost: 3400 },
    { id: 'P2', x: 4, y: 0, bottomY: -5.9, cost: 2150 },
    { id: 'P3', x: 12, y: 0, bottomY: -5.9, cost: 2150 },
  ],
} as unknown as LevelSpec;

const design = (piers: string[], materials: string[] = ['road']): Design =>
  ({ schemaVersion: 1, joints: [{ id: 'J1', x: 2, y: 1 }], members: materials.map((m, i) => ({ id: `M${i}`, a: 'A1', b: 'J1', material: m })), piers }) as unknown as Design;

describe('pierSetsToTry', () => {
  it('none, then each slot, then each pair, in pierSlots order, marking those over the budget', () => {
    expect(pierSetsToTry(level).map((s) => [s.piers.join('+') || 'none', s.affordable])).toEqual([
      ['none', true],
      ['P1', true],
      ['P2', true],
      ['P3', true],
      ['P1+P2', false],
      ['P1+P3', false],
      ['P2+P3', true],
    ]);
  });
});

describe('the mirror image', () => {
  it('maps each slot to its twin; a symmetric set maps to itself; no axis means no mirror', () => {
    expect(mirrorSetOf(level, ['P2'])).toEqual(['P3']);
    expect(mirrorSetOf(level, ['P1'])).toEqual(['P1']);
    expect(mirrorSetOf(level, ['P2', 'P3'])).toEqual(['P3', 'P2']);
    expect(mirrorSetOf({ ...level, mirrorAxisX: undefined }, ['P2'])).toBeNull();
    expect(mirrorSetOf({ ...level, mirrorAxisX: 7 }, ['P2'])).toBeNull();
  });
  it('mirrors joints and swaps anchors and slots by place', () => {
    const d = { ...design(['P2']), members: [{ id: 'M1', a: 'A1', b: 'P2', material: 'wood' }] } as unknown as Design;
    const m = mirrorDesignAbout(level, d, 8)!;
    expect(m.joints).toEqual([{ id: 'J1', x: 14, y: 1 }]);
    expect(m.members[0]).toMatchObject({ a: 'A2', b: 'P3' });
    expect(m.piers).toEqual(['P3']);
  });
});

describe('deepestSlot', () => {
  it('is the lowest bottomY, the first on a tie', () => {
    expect(deepestSlot(level)).toEqual(['P1']);
    expect(deepestSlot({ ...level, pierSlots: level.pierSlots!.slice(1) })).toEqual(['P2']);
    expect(deepestSlot({ ...level, pierSlots: [] })).toEqual([]);
  });
});

describe('keepsTo for the new runs', () => {
  it('counts piers, checks the deepest slot, and keeps no-pier-no-steel to road and wood', () => {
    expect(keepsTo(level, 'one-pier', design(['P3']))).toBe(true);
    expect(keepsTo(level, 'one-pier', design(['P2', 'P3']))).toBe(false);
    expect(keepsTo(level, 'two-piers', design(['P2', 'P3']))).toBe(true);
    expect(keepsTo(level, 'deep-pier', design(['P1']))).toBe(true);
    expect(keepsTo(level, 'deep-pier', design(['P2']))).toBe(false);
    expect(keepsTo(level, 'pier-without', design([]))).toBe(true);
    expect(keepsTo(level, 'no-pier-no-steel', design([], ['road', 'wood']))).toBe(true);
    expect(keepsTo(level, 'no-pier-no-steel', design([], ['road', 'steel']))).toBe(false);
  });
});
