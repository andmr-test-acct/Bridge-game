// M19a acceptance, slice 2: Erase in the Builder (AC-M19-02's Logic, with AC-M19-01's targets).
//
// Contract (docs/acceptance/M19-usability.md, AC-M19-01, 02), all in src/ui/builder.ts:
//   ERASE_HOLD_MS = 500          how long a press on a free joint is held (the named constant)
//   Builder.tool                 'build' | 'select' | 'erase'; setTool('erase') turns Erase on and remembers the tool before it
//   Builder.cancel()             (Esc) with Erase on: back to the tool before Erase
//   Builder.setMaterial(id)      with Erase on: Build, with that material; the selected member keeps its own
//   Builder.eraseAt(world, pxToWorld): { kind: 'member' | 'pier', id } | null
//                                a click or tap: nothing on an anchor; else the member at `world` by the Select tool's rules, else the bought pier; joints left out.
//                                Calls Editor.deleteMember or Editor.sellPier once, or neither and returns null.
//   Builder.eraseJointAt(world, pxToWorld): { kind: 'joint', id } | null
//                                the long press: the free joint within the joint radius. Calls Editor.deleteJoint once, or returns null
//                                on an anchor, a pier's top, or away from any joint.
// The criteria fix "returns what it removed (or null)"; the { kind, id } shape (the same as Builder.selection's) is the test writer's.
// The radii are the mouse's here (no pointer has been used); touch is in erase-touch.spec.ts.
import { describe, expect, it, vi } from 'vitest';
import type { Design } from '../../../src/core/design';
import { Editor } from '../../../src/core/editor';
import type { Vec2 } from '../../../src/core/geometry';
import { LEVELS } from '../../../src/levels';
import * as builderModule from '../../../src/ui/builder';
import { byId } from '../../support/level-ids';

interface Removed {
  kind: 'member' | 'joint' | 'pier';
  id: string;
}
/** Builder with Erase. The casts go when slice 2 is built. */
type EraseBuilder = Omit<builderModule.Builder, 'tool' | 'setTool'> & {
  tool: 'build' | 'select' | 'erase';
  setTool(tool: 'build' | 'select' | 'erase'): void;
  eraseAt(world: Vec2, pxToWorld: number): Removed | null;
  eraseJointAt(world: Vec2, pxToWorld: number): Removed | null;
};

/** 50 px to the metre. */
const PX = 1 / 50;

/** River crossing with P1 (8, 0) bought: M1 to M4 end on it; M5 and M6 join their far ends; M7 crosses its column at y = -2. */
const DESIGN: Design = {
  schemaVersion: 1,
  joints: [
    { id: 'J1', x: 6, y: 0 },
    { id: 'J2', x: 10, y: 0 },
    { id: 'J3', x: 7, y: 1.5 },
    { id: 'J4', x: 9, y: 1.5 },
    { id: 'J5', x: 7, y: -2 },
    { id: 'J6', x: 9, y: -2 },
  ],
  members: [
    { id: 'M1', a: 'J1', b: 'P1', material: 'road' },
    { id: 'M2', a: 'P1', b: 'J2', material: 'road' },
    { id: 'M3', a: 'J3', b: 'P1', material: 'wood' },
    { id: 'M4', a: 'P1', b: 'J4', material: 'wood' },
    { id: 'M5', a: 'J3', b: 'J4', material: 'wood' },
    { id: 'M6', a: 'J1', b: 'J3', material: 'wood' },
    { id: 'M7', a: 'J5', b: 'J6', material: 'wood' },
  ],
  piers: ['P1'],
};
const PIER_POINT: Vec2 = { x: 8, y: -3 };

function setUp() {
  const editor = new Editor(byId(LEVELS, 'river-crossing'));
  editor.restore(DESIGN);
  const builder = new builderModule.Builder(editor) as unknown as EraseBuilder;
  // setTool('erase') "works" on today's Builder (it only stores the word), so every test asks for the feature first.
  expect(typeof builder.eraseAt, 'Builder.eraseAt exists').toBe('function');
  const calls = { deleteMember: vi.spyOn(editor, 'deleteMember'), deleteJoint: vi.spyOn(editor, 'deleteJoint'), sellPier: vi.spyOn(editor, 'sellPier') };
  const counts = () => [calls.deleteMember.mock.calls.length, calls.deleteJoint.mock.calls.length, calls.sellPier.mock.calls.length];
  return { editor, builder, calls, counts };
}

describe('AC-M19-02: Erase in the Builder', () => {
  it('AC-M19-02: the hold is a named constant of 500 ms', () => {
    expect((builderModule as unknown as { ERASE_HOLD_MS?: number }).ERASE_HOLD_MS).toBe(500);
  });

  it('AC-M19-02: eraseAt removes the member at the point with one deleteMember, even at its end and even over the pier, and says which', () => {
    const { editor, builder, calls, counts } = setUp();
    builder.setTool('erase');
    // 0.1 m (5 px) along M5 from the joint J3: a joint is no target, so the nearest member goes.
    expect(builder.eraseAt({ x: 7.1, y: 1.5 }, PX)).toEqual({ kind: 'member', id: 'M5' });
    expect(calls.deleteMember.mock.calls).toEqual([['M5']]);
    // M7 crosses P1's column: the member wins over the pier. Its two joints have no other member and go too.
    expect(builder.eraseAt({ x: 8, y: -2 }, PX)).toEqual({ kind: 'member', id: 'M7' });
    expect(counts()).toEqual([2, 0, 0]);
    expect(editor.design.members.map((m) => m.id)).toEqual(['M1', 'M2', 'M3', 'M4', 'M6']);
    expect(editor.design.joints.map((j) => j.id)).toEqual(['J1', 'J2', 'J3', 'J4']);
    expect(builder.tool, 'Erase stays on').toBe('erase');
  });

  it('AC-M19-02: eraseAt uses the member radius of a mouse: 7 px away removes it, 14 px away removes nothing', () => {
    const { builder, editor } = setUp();
    builder.setTool('erase');
    expect(builder.eraseAt({ x: 8, y: 1.5 + 14 * PX }, PX)).toBeNull();
    expect(editor.design).toEqual(DESIGN);
    expect(builder.eraseAt({ x: 8, y: 1.5 + 7 * PX }, PX)).toEqual({ kind: 'member', id: 'M5' });
  });

  it('AC-M19-02: eraseAt on a bought pier, away from members, calls sellPier once and gives the message; on an unbought slot, terrain or sky it does nothing', () => {
    const { editor, builder, calls, counts } = setUp();
    builder.setTool('erase');
    // P2's slot (4, 0), the left bank, the sky, and the anchor A1, which has no members here.
    for (const p of [{ x: 4, y: -3 }, { x: -3, y: -3 }, { x: 4, y: 3 }, { x: 0, y: 0 }]) expect(builder.eraseAt(p, PX), JSON.stringify(p)).toBeNull();
    expect(counts()).toEqual([0, 0, 0]);
    expect([editor.canUndo, builder.tool]).toEqual([false, 'erase']);

    expect(builder.eraseAt(PIER_POINT, PX)).toEqual({ kind: 'pier', id: 'P1' });
    expect(calls.sellPier.mock.calls).toEqual([['P1']]);
    expect(counts()).toEqual([0, 0, 1]);
    expect(editor.design.members.map((m) => m.id)).toEqual(['M5', 'M6', 'M7']);
    expect(builder.message?.text).toBe('The pier was sold, with 4 members attached to it. Undo brings them back.');
  });

  it('AC-M19-02: eraseAt on an anchor with a member on it removes nothing (AC-M19-01, revised 2026-12-22); further along, the member goes', () => {
    const { editor, builder, counts } = setUp();
    expect(editor.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road').ok, 'fixture check: a road piece on A1').toBe(true);
    const before = editor.design;
    builder.setTool('erase');
    for (const x of [0, 4 * PX]) expect(builder.eraseAt({ x, y: 0 }, PX), `${x} m from A1`).toBeNull();
    expect(editor.design).toEqual(before);
    expect(counts()).toEqual([0, 0, 0]);
    expect(builder.eraseAt({ x: 1, y: 0 }, PX)).toEqual({ kind: 'member', id: 'M8' });
  });

  it('AC-M19-02: eraseJointAt removes the free joint with one deleteJoint; null on an anchor, a pier top or a member away from joints', () => {
    const { editor, builder, calls, counts } = setUp();
    builder.setTool('erase');
    for (const p of [{ x: 0, y: 0 }, { x: 8, y: 0 }, { x: 8, y: 1.5 }, { x: 4, y: 3 }]) expect(builder.eraseJointAt(p, PX), JSON.stringify(p)).toBeNull();
    expect(editor.design).toEqual(DESIGN);
    expect(editor.canUndo, 'no undo step').toBe(false);
    calls.deleteJoint.mockClear();
    // 10 px from J3: inside the joint radius (12 px).
    expect(builder.eraseJointAt({ x: 7, y: 1.5 + 10 * PX }, PX)).toEqual({ kind: 'joint', id: 'J3' });
    expect(calls.deleteJoint.mock.calls).toEqual([['J3']]);
    expect([counts()[0], counts()[2]], 'no other removal').toEqual([0, 0]);
    expect(editor.design.members.map((m) => m.id)).toEqual(['M1', 'M2', 'M4', 'M7']);
    editor.undo();
    expect(editor.design, 'one undo step').toEqual(DESIGN);
    expect(editor.canUndo).toBe(false);
  });

  it('AC-M19-02: a member, a joint and a pier removed: three undos give the design back exactly, and three redos remove them again', () => {
    const { editor, builder } = setUp();
    builder.setTool('erase');
    const after: Design[] = [];
    expect(builder.eraseAt({ x: 8, y: -2 }, PX), 'a member').not.toBeNull();
    after.push(editor.design);
    expect(builder.eraseJointAt({ x: 7, y: 1.5 }, PX), 'a joint').not.toBeNull();
    after.push(editor.design);
    expect(builder.eraseAt(PIER_POINT, PX), 'a pier').not.toBeNull();
    after.push(editor.design);
    for (const expected of [after[1], after[0], DESIGN]) {
      builder.undo();
      expect(editor.design).toEqual(expected);
    }
    expect(editor.canUndo, 'three steps, no more').toBe(false);
    for (const expected of after) {
      builder.redo();
      expect(editor.design).toEqual(expected);
    }
    expect(editor.canRedo).toBe(false);
    expect(builder.tool, 'undo and redo leave Erase on').toBe('erase');
  });

  it('AC-M19-02: turning Erase on from Build drops an unfinished placement; from Select it keeps the selection; neither edits', () => {
    const { editor, builder } = setUp();
    builder.pointerDown({ world: { x: 0, y: 0 }, pxToWorld: PX });
    builder.pointerUp({ world: { x: 0, y: 0 }, pxToWorld: PX });
    expect(builder.placing, 'fixture check: a member is started').not.toBeNull();
    builder.setTool('erase');
    expect([builder.placing, builder.chain, builder.preview]).toEqual([null, null, null]);

    builder.setTool('select');
    builder.pointerDown({ world: { x: 8, y: 1.5 }, pxToWorld: PX });
    builder.pointerUp({ world: { x: 8, y: 1.5 }, pxToWorld: PX });
    expect(builder.selection, 'fixture check: M5 is selected').toEqual({ kind: 'member', id: 'M5' });
    builder.setTool('erase');
    expect(builder.tool).toBe('erase');
    expect(builder.selection).toEqual({ kind: 'member', id: 'M5' });
    expect(editor.design).toEqual(DESIGN);
    expect(editor.canUndo).toBe(false);
  });

  it('AC-M19-02: Esc goes back to the tool before Erase; a material goes to Build with it; Build and Select go to that tool', () => {
    const { editor, builder } = setUp();
    for (const before of ['build', 'select'] as const) {
      builder.setTool(before);
      builder.setTool('erase');
      expect(builder.tool, `on, from ${before}`).toBe('erase');
      builder.cancel();
      expect(builder.tool, `Esc, from ${before}`).toBe(before);
    }
    for (const next of ['select', 'build'] as const) {
      builder.setTool('erase');
      builder.setTool(next);
      expect(builder.tool).toBe(next);
    }
    // From Select, with a wood member selected: Steel means "build with steel", not "make the selected member steel".
    builder.setTool('select');
    builder.pointerDown({ world: { x: 8, y: 1.5 }, pxToWorld: PX });
    builder.pointerUp({ world: { x: 8, y: 1.5 }, pxToWorld: PX });
    builder.setTool('erase');
    builder.setMaterial('steel');
    expect([builder.tool, builder.material]).toEqual(['build', 'steel']);
    expect(editor.design, 'the design').toEqual(DESIGN);
  });

  it('AC-M19-02: a new visit starts in Build, never Erase', () => {
    const { builder } = setUp();
    builder.setTool('select');
    builder.setTool('erase');
    expect(builder.tool, 'fixture check: Erase is on').toBe('erase');
    builder.newVisit();
    expect(builder.tool).toBe('build');
  });
});
