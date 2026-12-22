// M19a revision, 2026-12-22 (AC-M19-04): levels open on 0.5 m, so the tests that need another size set it by name.
// M12 acceptance: finger-sized snapping (AC-M12-03) and connecting to a member's span (AC-M12-04).
//
// Contract (src/ui/builder.ts):
//   PointerAt gains `pointerType?: 'mouse' | 'touch' | 'pen'` (default 'mouse').
//   snapRadii(pointerType) → { joint, member } in CSS px: touch { joint: 28, member: 20 }, otherwise { joint: 12, member: 8 }.
//   Placing an end on a member's span (within the joint radius of the span and not within it of either end) splits
//   the member there; a grid point on the member within the radius is preferred. The split and the new member are one
//   undo step.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { Editor } from '../../../src/core/editor';
import { parseLevelSpec } from '../../../src/core/level';
import { Builder, snapRadii } from '../../../src/ui/builder';
import { REPO_ROOT } from '../../support/repo';

const LEVEL = parseLevelSpec(JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m3-builder.json'), 'utf8')));
const PX = 0.02; // world metres per screen pixel (50 px per metre)

function setup() {
  const editor = new Editor(LEVEL);
  const builder = new Builder(editor);
  return { editor, builder };
}

/** Cycle the grid button until it is at this size. */ // M19a revision
function setGrid(b: Builder, size: number) { // M19a revision
  for (let i = 0; i < 3 && b.gridSize !== size; i++) b.cycleGrid(); // M19a revision
  expect(b.gridSize, 'fixture check: the grid size').toBe(size); // M19a revision
} // M19a revision

/** Click (press and release in place) at a world point. */
function click(b: Builder, x: number, y: number, pointerType: 'mouse' | 'touch' = 'mouse') {
  const at = { world: { x, y }, pxToWorld: PX, pointerType };
  b.pointerMove(at);
  b.pointerDown(at);
  b.pointerUp(at);
}

describe('AC-M12-03: finger-sized snap radii', () => {
  it('AC-M12-03: touch radii are 28 px for joints and 20 px for members; mouse 12 and 8', () => {
    expect(snapRadii('touch')).toEqual({ joint: 28, member: 20 });
    expect(snapRadii('mouse')).toEqual({ joint: 12, member: 8 });
    expect(snapRadii('pen')).toEqual({ joint: 12, member: 8 });
  });

  it('AC-M12-03: a touch 25 px from a joint snaps to it; the same press with a mouse does not', () => {
    for (const [type, snaps] of [
      ['touch', true],
      ['mouse', false],
    ] as const) {
      const { editor, builder } = setup();
      setGrid(builder, 0.25); // M19a revision: 0.25 m grid, so the grid point near the press is not the joint
      expect(editor.addMember({ x: 0, y: -2 }, { x: 2, y: -2 }, 'wood').ok).toBe(true);
      // (2.3, -2.4) is 0.5 m = 25 px from the joint at (2, -2); its nearest grid point is (2.25, -2.5).
      click(builder, 2.3, -2.4, type);
      expect(builder.placing?.from, type).toEqual(snaps ? { x: 2, y: -2 } : { x: 2.25, y: -2.5 });
    }
  });

  it('AC-M12-03: a touch 15 px from a member selects it; a mouse does not', () => {
    for (const [type, selects] of [
      ['touch', true],
      ['mouse', false],
    ] as const) {
      const { editor, builder } = setup();
      editor.addMember({ x: 0, y: -2 }, { x: 2, y: -2 }, 'wood');
      builder.setTool('select');
      click(builder, 1, -2 + 15 * PX, type);
      expect(builder.selection, type).toEqual(selects ? { kind: 'member', id: 'M1' } : null);
    }
  });
});

describe('AC-M12-04: connecting to a member’s span', () => {
  it('AC-M12-04: ending on a span splits the member at the grid point on it; one undo reverts everything', () => {
    const { editor, builder } = setup();
    editor.addMember({ x: 0, y: -2 }, { x: 2, y: -2 }, 'wood');
    builder.setMaterial('road');
    const before = structuredClone(editor.design);
    click(builder, 1, 0);
    click(builder, 1.03, -2.04); // near the span; the grid point (1, -2) lies on it
    const d = editor.design;
    const j = d.joints.find((p) => p.x === 1 && p.y === -2);
    expect(j, 'a joint on the member at the grid point').toBeDefined();
    const at = (id: string, a: string, b: string) => d.members.some((m) => [m.a, m.b].sort().join() === [a, b].sort().join() && m.material === id);
    const top = d.joints.find((p) => p.x === 1 && p.y === 0)!;
    expect(at('wood', 'A1', j!.id)).toBe(true);
    expect(at('wood', j!.id, d.joints.find((p) => p.x === 2 && p.y === -2)!.id)).toBe(true);
    expect(at('road', top.id, j!.id), 'the new member connects to the split point').toBe(true);
    expect(d.members).toHaveLength(3);
    editor.undo();
    expect(editor.design).toEqual(before);
  });

  it('AC-M12-04: starting on a span away from any grid point splits at the closest point on the member', () => {
    const { editor, builder } = setup();
    setGrid(builder, 1); // M19a revision: the point is 'away from any grid point' on the 1 m grid
    editor.addMember({ x: 0, y: -2 }, { x: 2, y: -2 }, 'wood');
    click(builder, 1.4, -1.9); // 5 px above the span; the nearest grid point (1, -2) is 20 px away
    click(builder, 2, -1); // 1.17 m away: within wood's 2 m
    const d = editor.design;
    const j = d.joints.find((p) => Math.abs(p.y + 2) < 1e-9 && Math.abs(p.x - 1.4) < 1e-9);
    expect(j, 'split at (1.4, -2)').toBeDefined();
    expect(d.members.filter((m) => m.a === j!.id || m.b === j!.id)).toHaveLength(3);
  });

  it('AC-M12-04: near an end of the member, the end joint is used and nothing is split', () => {
    const { editor, builder } = setup();
    editor.addMember({ x: 0, y: -2 }, { x: 2, y: -2 }, 'wood');
    click(builder, 1.9, -2); // 5 px from the end at (2, -2)
    click(builder, 2, 0);
    expect(editor.design.members).toHaveLength(2);
    expect(editor.design.joints.map((p) => [p.x, p.y])).toEqual([
      [2, -2],
      [2, 0],
    ]);
  });
});
