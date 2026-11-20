// M3 acceptance: undo/redo and the mirror tool, at the logic level
// (docs/acceptance/M03-builder.md).
//
// Contract: src/core/editor.ts exports class Editor:
//   new Editor(level: LevelSpec)                    LevelSpec = level JSON (src/core/level.ts)
//   get design(): Design                             deep copy; joints are player joints only
//   mirror: boolean                                  mirror tool on/off (not an undoable edit)
//   addMember(a: Vec2, b: Vec2, material): EditResult   reuses a joint/anchor at the exact position
//   deleteMember(id) / deleteJoint(id) / moveJoint(id, to: Vec2) / setMemberMaterial(id, material): EditResult
//   undo(): boolean / redo(): boolean / canUndo / canRedo
//   EditResult = { ok: boolean; reason?: string }
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import { Editor } from '../../../src/core/editor';
import type { LevelSpec } from '../../../src/core/level';
import { REPO_ROOT } from '../../support/repo';

const LEVEL = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m3-builder.json'), 'utf8')) as LevelSpec;

const p = (x: number, y: number) => ({ x, y });
const jointId = (d: Design, x: number, y: number) => {
  const j = d.joints.find((q) => Math.abs(q.x - x) < 1e-9 && Math.abs(q.y - y) < 1e-9);
  if (!j) throw new Error(`no joint at (${x}, ${y})`);
  return j.id;
};
const memberBetween = (ed: Editor, a: [number, number], b: [number, number]) => {
  const d = ed.design;
  const ids = new Set([jointId(d, ...a), jointId(d, ...b)]);
  const m = d.members.find((q) => ids.has(q.a) && ids.has(q.b));
  if (!m) throw new Error('no such member');
  return m.id;
};
const ok = (r: { ok: boolean; reason?: string }) => expect(r.ok, r.reason).toBe(true);

describe('AC-M3-17: every edit can be undone and redone exactly', () => {
  it('AC-M3-17: N undos restore the original design and N redos restore the final one', () => {
    const ed = new Editor(LEVEL);
    const states: Design[] = [ed.design];
    const edit = (fn: () => { ok: boolean; reason?: string }) => {
      ok(fn());
      states.push(ed.design);
    };

    edit(() => ed.addMember(p(0, 0), p(2, 0), 'road')); // add
    edit(() => ed.addMember(p(2, 0), p(2, 1), 'wood')); // add (reuses joint)
    edit(() => ed.addMember(p(0, 0), p(1, 1), 'wood')); // add
    edit(() => ed.moveJoint(jointId(ed.design, 1, 1), p(1, 1.5))); // move (new length 1.80 m)
    edit(() => ed.setMemberMaterial(memberBetween(ed, [0, 0], [2, 0]), 'wood')); // material
    edit(() => ed.deleteMember(memberBetween(ed, [2, 0], [2, 1]))); // delete member
    edit(() => ed.deleteJoint(jointId(ed.design, 1, 1.5))); // delete joint
    ed.mirror = true;
    edit(() => ed.addMember(p(1, -1), p(2, 0), 'wood')); // mirrored pair
    ed.mirror = false;

    const n = states.length - 1;
    expect(n).toBe(8);
    for (let i = n - 1; i >= 0; i--) {
      expect(ed.undo()).toBe(true);
      expect(ed.design, `after undo back to state ${i}`).toEqual(states[i]);
    }
    expect(ed.canUndo).toBe(false);
    expect(ed.undo()).toBe(false);

    for (let i = 1; i <= n; i++) {
      expect(ed.redo()).toBe(true);
      expect(ed.design, `after redo to state ${i}`).toEqual(states[i]);
    }
    expect(ed.canRedo).toBe(false);
  });

  it('AC-M3-17: rejected edits do not create history', () => {
    const ed = new Editor(LEVEL);
    expect(ed.addMember(p(0, 0), p(3, 0), 'wood').ok).toBe(false); // too long
    expect(ed.canUndo).toBe(false);
  });
});

describe('AC-M3-18: a new edit clears redo', () => {
  it('AC-M3-18: redo is unavailable after editing following an undo', () => {
    const ed = new Editor(LEVEL);
    ok(ed.addMember(p(0, 0), p(1, 0), 'wood'));
    ok(ed.addMember(p(1, 0), p(2, 0), 'wood'));
    ed.undo();
    expect(ed.canRedo).toBe(true);
    ok(ed.addMember(p(1, 0), p(1, 1), 'wood'));
    expect(ed.canRedo).toBe(false);
    expect(ed.redo()).toBe(false);
  });
});

describe('AC-M3-21: mirror tool rules', () => {
  it('AC-M3-21: a member on the centre line is not added twice', () => {
    const ed = new Editor(LEVEL);
    ed.mirror = true;
    ok(ed.addMember(p(4, 0), p(4, 1), 'wood'));
    expect(ed.design.members).toHaveLength(1);
    expect(ed.design.joints).toHaveLength(2);
  });

  it('AC-M3-21: a member that is its own reflection is not added twice', () => {
    const ed = new Editor(LEVEL);
    ed.mirror = true;
    ok(ed.addMember(p(3, 1), p(5, 1), 'wood'));
    expect(ed.design.members).toHaveLength(1);
  });

  it('AC-M3-21: joints on the centre line are shared by both halves', () => {
    const ed = new Editor(LEVEL);
    ed.mirror = true;
    ok(ed.addMember(p(3, 0), p(4, 1), 'wood'));
    const d = ed.design;
    expect(d.members).toHaveLength(2);
    expect(d.joints).toHaveLength(3); // (3,0), (4,1) shared, (5,0)
    const apex = jointId(d, 4, 1);
    expect(d.members.every((m) => m.a === apex || m.b === apex)).toBe(true);
  });

  it('AC-M3-21: one undo removes both members of a mirrored pair', () => {
    const ed = new Editor(LEVEL);
    ed.mirror = true;
    ok(ed.addMember(p(1, 0), p(2, 1), 'wood'));
    expect(ed.design.members).toHaveLength(2);
    expect(ed.undo()).toBe(true);
    expect(ed.design.members).toHaveLength(0);
    expect(ed.design.joints).toHaveLength(0);
    expect(ed.canUndo).toBe(false);
  });
});
