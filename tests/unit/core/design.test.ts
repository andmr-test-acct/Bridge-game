import { describe, expect, it } from 'vitest';
import { DesignError, designCost, emptyDesign, memberLength, parseDesign, positionsOf, serializeDesign, type Design } from '../../../src/core/design';

const anchors = [{ id: 'A1', x: 0, y: 0 }];
const design: Design = {
  schemaVersion: 1,
  joints: [{ id: 'J1', x: 3, y: 4 }],
  members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'wood' }],
};

describe('positionsOf / memberLength', () => {
  it('resolves anchors and joints', () => {
    const pos = positionsOf(design, anchors);
    expect(pos.get('A1')).toEqual({ x: 0, y: 0 });
    expect(pos.get('J1')).toEqual({ x: 3, y: 4 });
    expect(memberLength(design.members[0], pos)).toBe(5);
  });

  it('throws for an unknown reference', () => {
    expect(() => memberLength({ id: 'M9', a: 'A1', b: 'J9', material: 'wood' }, positionsOf(design, anchors))).toThrow(DesignError);
  });
});

describe('designCost', () => {
  it('removes floating-point noise before rounding', () => {
    const d: Design = { schemaVersion: 1, joints: [{ id: 'J1', x: 0.1 + 0.2, y: 0 }], members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'wood' }] };
    const prices = { road: 0, wood: 15, steel: 0, cable: 0 };
    const table = Object.fromEntries(Object.entries(prices).map(([k, v]) => [k, { costPerMetre: v }])) as never;
    expect(designCost(d, anchors, table)).toBe(5); // 0.30000000000000004 × 15 = 4.5 → 5
  });
});

describe('parseDesign', () => {
  const ok = (d: unknown) => parseDesign(JSON.stringify(d), { anchorIds: ['A1'] });

  it('round-trips with serializeDesign', () => {
    expect(parseDesign(serializeDesign(design), { anchorIds: ['A1'] })).toEqual(design);
    expect(ok(emptyDesign())).toEqual(emptyDesign());
  });

  it('drops unknown extra fields', () => {
    expect(ok({ ...design, extra: 1, joints: [{ id: 'J1', x: 3, y: 4, note: 'x' }] })).toEqual(design);
  });

  it.each([
    ['not an object', 42, /object/],
    ['missing arrays', { schemaVersion: 1 }, /joints and members/],
    ['bad joint', { schemaVersion: 1, joints: [{ id: 'J1', x: 'a', y: 0 }], members: [] }, /finite/],
    ['duplicate joint', { schemaVersion: 1, joints: [{ id: 'J1', x: 0, y: 0 }, { id: 'J1', x: 1, y: 0 }], members: [] }, /Duplicate joint ID "J1"/],
    ['joint reusing an anchor id', { schemaVersion: 1, joints: [{ id: 'A1', x: 1, y: 0 }], members: [] }, /Duplicate joint ID "A1"/],
    ['duplicate member', { ...design, members: [design.members[0], design.members[0]] }, /Duplicate member ID "M1"/],
    ['self member', { ...design, members: [{ id: 'M1', a: 'J1', b: 'J1', material: 'wood' }] }, /itself/],
    ['unknown material', { ...design, members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'gold' }] }, /material "gold"/],
  ])('rejects %s', (_name, input, msg) => {
    expect(() => ok(input)).toThrow(msg);
  });
});
