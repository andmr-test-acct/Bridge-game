import { describe, expect, it } from 'vitest';
import { Editor } from '../../../src/core/editor';
import { DEFAULT_LEVEL, type LevelSpec } from '../../../src/core/level';

const LEVEL: LevelSpec = {
  schemaVersion: 1,
  id: 'unit',
  name: 'unit',
  gridSpacing: 1,
  terrain: { banks: [] },
  anchors: [
    { id: 'A1', x: 0, y: 0, type: 'rock' },
    { id: 'A2', x: 8, y: 0, type: 'rock' },
  ],
  buildArea: { minX: -1, minY: -3, maxX: 9, maxY: 3 },
  mirrorAxisX: 4,
  materials: ['road', 'wood', 'steel'],
  budget: 1000,
};
const p = (x: number, y: number) => ({ x, y });

describe('Editor.addMember', () => {
  it('creates joints and reuses anchors and existing joints at exact positions', () => {
    const ed = new Editor(LEVEL);
    expect(ed.addMember(p(0, 0), p(1, 1), 'wood')).toEqual({ ok: true, changed: true });
    expect(ed.addMember(p(1, 1), p(2, 0), 'wood').ok).toBe(true);
    const d = ed.design;
    expect(d.joints).toEqual([
      { id: 'J1', x: 1, y: 1 },
      { id: 'J2', x: 2, y: 0 },
    ]);
    expect(d.members).toEqual([
      { id: 'M1', a: 'A1', b: 'J1', material: 'wood' },
      { id: 'M2', a: 'J1', b: 'J2', material: 'wood' },
    ]);
  });

  it.each([
    ['too long', p(0, 0), p(2.5, 0), 'wood', 'Max length 2.0 m'],
    ['outside the build area (start)', p(-2, 0), p(-1, 0), 'wood', 'Outside the build area'],
    ['outside the build area (end)', p(1, 2.5), p(1, 3.5), 'wood', 'Outside the build area'],
    ['zero length', p(1, 1), p(1, 1), 'wood', 'zero length'],
    ['a locked material', p(1, 1), p(2, 1), 'cable', 'Cable is locked on this level'],
  ] as const)('rejects %s', (_name, a, b, material, reason) => {
    const ed = new Editor(LEVEL);
    const r = ed.addMember(a, b, material);
    expect(r.ok).toBe(false);
    expect(r.reason).toContain(reason);
    expect(ed.design.members).toHaveLength(0);
    expect(ed.canUndo).toBe(false);
  });

  it('allows an anchor outside the build area as an endpoint', () => {
    const ed = new Editor({ ...LEVEL, anchors: [{ id: 'A9', x: -2, y: 0, type: 'rock' }] });
    expect(ed.addMember(p(-2, 0), p(-1, 0), 'wood').ok).toBe(true);
  });

  it('rejects a duplicate in either direction', () => {
    const ed = new Editor(LEVEL);
    ed.addMember(p(1, 0), p(2, 0), 'wood');
    expect(ed.addMember(p(2, 0), p(1, 0), 'wood').reason).toContain('already connected');
  });

  it('steel allows longer members', () => {
    expect(new Editor(LEVEL).addMember(p(0, 0), p(4, 0), 'steel').ok).toBe(true);
  });
});

describe('Editor mirror', () => {
  it('reflects about the axis and reuses joints', () => {
    const ed = new Editor(LEVEL);
    ed.mirror = true;
    expect(ed.addMember(p(0, 0), p(1, 1), 'wood').ok).toBe(true); // reflected: A2(8,0)–(7,1)
    const d = ed.design;
    expect(d.members.map((m) => [m.a, m.b])).toEqual([
      ['A1', 'J1'],
      ['A2', 'J2'],
    ]);
    expect(d.joints[1]).toEqual({ id: 'J2', x: 7, y: 1 });
  });

  it('adds only the original when the reflection already exists', () => {
    const ed = new Editor(LEVEL);
    ed.addMember(p(7, 0), p(6, 1), 'wood');
    ed.mirror = true;
    expect(ed.addMember(p(1, 0), p(2, 1), 'wood').ok).toBe(true);
    expect(ed.design.members).toHaveLength(2);
  });

  it('rejects the whole edit when the reflection is invalid', () => {
    const ed = new Editor({ ...LEVEL, mirrorAxisX: 8 }); // reflection of x=7.5 is 8.5, of x=6 is 10 (outside)
    ed.mirror = true;
    const r = ed.addMember(p(6, 0), p(7.5, 0), 'wood');
    expect(r.ok).toBe(false);
    expect(r.reason).toMatch(/^Mirrored member: Outside the build area/);
    expect(ed.design.members).toHaveLength(0);
  });
});

describe('Editor delete', () => {
  it('deleteMember removes orphaned joints only', () => {
    const ed = new Editor(LEVEL);
    ed.addMember(p(1, 0), p(2, 0), 'wood');
    ed.addMember(p(2, 0), p(3, 0), 'wood');
    expect(ed.deleteMember('M1').ok).toBe(true);
    expect(ed.design.joints.map((j) => j.id)).toEqual(['J2', 'J3']);
  });

  it('deleteJoint removes connected members and orphans', () => {
    const ed = new Editor(LEVEL);
    ed.addMember(p(1, 0), p(2, 0), 'wood');
    ed.addMember(p(2, 0), p(3, 0), 'wood');
    ed.addMember(p(3, 0), p(3, 1), 'wood');
    expect(ed.deleteJoint('J2').ok).toBe(true);
    expect(ed.design.members.map((m) => m.id)).toEqual(['M3']);
    expect(ed.design.joints.map((j) => j.id)).toEqual(['J3', 'J4']);
  });

  it('refuses anchors and unknown IDs', () => {
    const ed = new Editor(LEVEL);
    expect(ed.deleteJoint('A1').reason).toBe("Anchors can't be deleted");
    expect(ed.deleteJoint('J9').ok).toBe(false);
    expect(ed.deleteMember('M9').ok).toBe(false);
  });
});

describe('Editor moveJoint', () => {
  it('moves a joint', () => {
    const ed = new Editor(LEVEL);
    ed.addMember(p(0, 0), p(1, 0), 'wood');
    expect(ed.moveJoint('J1', p(1, 1)).ok).toBe(true);
    expect(ed.design.joints[0]).toEqual({ id: 'J1', x: 1, y: 1 });
  });

  it.each([
    ['too long', p(3, 0), 'Max length'],
    ['outside', p(1, 4), 'Outside the build area'],
    ['onto another joint', p(2, 0), 'already a joint'],
    ['onto the other end', p(0, 0), 'already a joint'],
  ] as const)('rejects a move %s', (_name, to, reason) => {
    const ed = new Editor(LEVEL);
    ed.addMember(p(0, 0), p(1, 0), 'wood');
    ed.addMember(p(1, 0), p(2, 0), 'wood');
    const before = ed.design;
    const r = ed.moveJoint('J1', to);
    expect(r.ok).toBe(false);
    expect(r.reason).toContain(reason);
    expect(ed.design).toEqual(before);
  });

  it('refuses anchors; a zero move changes nothing', () => {
    const ed = new Editor(LEVEL);
    ed.addMember(p(0, 0), p(1, 0), 'wood');
    expect(ed.moveJoint('A1', p(0, 1)).reason).toBe("Anchors can't be moved");
    expect(ed.moveJoint('J1', p(1, 0))).toEqual({ ok: true, changed: false });
    expect(ed.moveJoint('J9', p(1, 0)).ok).toBe(false);
  });

  it('validateMove previews without changing anything', () => {
    const ed = new Editor(LEVEL);
    ed.addMember(p(0, 0), p(1, 0), 'wood');
    expect(ed.validateMove('J1', p(3, 0)).ok).toBe(false);
    expect(ed.validateMove('J1', p(1, 1)).ok).toBe(true);
    expect(ed.design.joints[0]).toEqual({ id: 'J1', x: 1, y: 0 });
  });
});

describe('Editor setMemberMaterial', () => {
  it('changes material, checks max length and locked materials', () => {
    const ed = new Editor(LEVEL);
    ed.addMember(p(0, 0), p(3, 0), 'steel');
    expect(ed.setMemberMaterial('M1', 'wood').reason).toBe('Max length 2.0 m for Wood');
    expect(ed.setMemberMaterial('M1', 'cable').reason).toContain('locked');
    expect(ed.setMemberMaterial('M1', 'steel')).toEqual({ ok: true, changed: false });
    ed.addMember(p(3, 0), p(4, 0), 'wood');
    expect(ed.setMemberMaterial('M2', 'road').ok).toBe(true);
    expect(ed.design.members[1].material).toBe('road');
    expect(ed.setMemberMaterial('M9', 'road').ok).toBe(false);
  });
});

describe('Editor queries', () => {
  it('cost, hit testing and change notification', () => {
    const ed = new Editor(LEVEL);
    let changes = 0;
    const off = ed.subscribe(() => changes++);
    ed.addMember(p(0, 0), p(2, 0), 'road');
    expect(ed.cost()).toBe(200);
    expect(ed.jointNear(p(0.1, 0.05), 0.2)).toEqual({ id: 'A1', x: 0, y: 0, anchor: true });
    expect(ed.jointNear(p(2.05, 0), 0.2)?.anchor).toBe(false);
    expect(ed.jointNear(p(1, 0), 0.2)).toBeNull();
    expect(ed.memberNear(p(1, 0.1), 0.2)).toBe('M1');
    expect(ed.memberNear(p(1, 0.5), 0.2)).toBeNull();
    expect(changes).toBe(1);
    ed.undo();
    ed.redo();
    expect(changes).toBe(3);
    off();
    ed.undo();
    expect(changes).toBe(3);
  });

  it('memberNear handles points beyond the ends', () => {
    const ed = new Editor(LEVEL);
    ed.addMember(p(1, 0), p(2, 0), 'wood');
    expect(ed.memberNear(p(2.5, 0), 0.2)).toBeNull();
    expect(ed.memberNear(p(0.9, 0), 0.2)).toBe('M1');
  });
});

describe('Editor loadDesign', () => {
  it('replaces the design as an undoable edit', () => {
    const a = new Editor(LEVEL);
    a.addMember(p(0, 0), p(1, 1), 'wood');
    const b = new Editor(LEVEL);
    b.addMember(p(3, 0), p(4, 0), 'wood');
    b.loadDesign(a.toJSON());
    expect(b.design).toEqual(a.design);
    b.undo();
    expect(b.design.members[0].a).toBe('J1');
  });
});

describe('Editor: member spans and splitting (M12)', () => {
  const level = () => {
    const l = structuredClone(DEFAULT_LEVEL);
    return l;
  };

  it('spanNear finds the closest point on a span, prefers a grid point on the member, and ignores the ends', () => {
    const e = new Editor(level());
    e.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    expect(e.spanNear({ x: 0.7, y: 0.1 }, 0.3)).toEqual({ member: 'M1', at: { x: 0.7, y: 0 } });
    expect(e.spanNear({ x: 0.9, y: 0.1 }, 0.3, 1)).toEqual({ member: 'M1', at: { x: 1, y: 0 } });
    expect(e.spanNear({ x: 0.2, y: 0.1 }, 0.3)).toBeNull(); // within the radius of the end at (0, 0)
    expect(e.spanNear({ x: 1, y: 0.5 }, 0.3)).toBeNull(); // too far from the member
  });

  it('addMember with a split replaces the member by two halves in its material, as one undo step', () => {
    const e = new Editor(level());
    e.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    const before = e.design;
    expect(e.addMember({ x: 1, y: 0 }, { x: 1, y: 1 }, 'wood', [{ member: 'M1', at: { x: 1, y: 0 } }]).ok).toBe(true);
    const d = e.design;
    expect(d.members.map((m) => m.material).sort()).toEqual(['road', 'road', 'wood']);
    const j = d.joints.find((p) => p.x === 1 && p.y === 0)!;
    expect(d.members.filter((m) => m.a === j.id || m.b === j.id)).toHaveLength(3);
    expect(e.cost()).toBeCloseTo(2 * 100 + 50, 9); // the road costs the same split in two
    e.undo();
    expect(e.design).toEqual(before);
  });

  it('a split that would make an invalid member changes nothing', () => {
    const e = new Editor(level());
    e.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    const before = e.design;
    const r = e.addMember({ x: 1, y: 0 }, { x: 1, y: 3 }, 'wood', [{ member: 'M1', at: { x: 1, y: 0 } }]);
    expect(r.ok).toBe(false);
    expect(e.design).toEqual(before);
    expect(e.addMember({ x: 1, y: 0 }, { x: 1, y: 1 }, 'wood', [{ member: 'M1', at: { x: 1, y: 1 } }])).toMatchObject({ ok: false, reason: 'Not on that member' });
  });

  it('with the mirror tool on, the mirrored end lands on the mirrored member and splits it too', () => {
    const e = new Editor(level()); // mirror axis x = 6
    e.mirror = true;
    e.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road'); // and its mirror (10, 0)–(12, 0)
    expect(e.design.members).toHaveLength(2);
    e.addMember({ x: 1, y: 0 }, { x: 1, y: 1 }, 'wood', [{ member: 'M1', at: { x: 1, y: 0 } }]);
    const d = e.design;
    expect(d.members).toHaveLength(6); // two splits (4 halves) + two new members
    const mirrored = d.joints.find((p) => p.x === 11 && p.y === 0)!;
    expect(d.members.filter((m) => m.a === mirrored.id || m.b === mirrored.id)).toHaveLength(3);
    e.undo();
    expect(e.design.members).toHaveLength(2);
  });
});
