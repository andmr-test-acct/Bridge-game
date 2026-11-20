// ID labels for what the free body diagram talks about (AC-M4-23): the selected
// joint, each of its members (near the member's midpoint) and the joint or
// anchor at each member's other end. Pure, so the renderer and the test hook agree.
import type { Vec2 } from '../core/geometry';
import type { Game } from '../game';
import type { Camera } from './camera';

export interface DrawnLabel {
  kind: 'member' | 'joint';
  id: string;
  /** Centre of the label, in screen pixels. */
  at: Vec2;
}

/** Member labels sit this far (px) off the member's centre line, so they don't cover it. */
const MEMBER_OFFSET_PX = 14;
/** Joint labels sit up and to the right of the joint. */
const JOINT_OFFSET = { x: 16, y: -14 };

export function analysisLabels(game: Game, camera: Camera): DrawnLabel[] {
  const view = game.analysis;
  const joint = view.selectedJoint();
  const fbd = joint ? view.freeBody(joint) : null;
  if (!fbd) return [];
  const pos = game.editor.positions();
  const members = new Map(game.editor.design.members.map((m) => [m.id, m]));
  const out: DrawnLabel[] = [];
  const jointLabel = (id: string) => {
    const s = camera.worldToScreen(pos.get(id)!);
    out.push({ kind: 'joint', id, at: { x: s.x + JOINT_OFFSET.x, y: s.y + JOINT_OFFSET.y } });
  };
  jointLabel(fbd.joint);
  for (const a of fbd.arrows) {
    if (a.kind !== 'member') continue;
    const m = members.get(a.id)!;
    const p = camera.worldToScreen(pos.get(m.a)!);
    const q = camera.worldToScreen(pos.get(m.b)!);
    const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    // Perpendicular offset, always to the upper side of the member.
    let nx = -(q.y - p.y) / len;
    let ny = (q.x - p.x) / len;
    if (ny > 0) [nx, ny] = [-nx, -ny];
    out.push({ kind: 'member', id: a.id, at: { x: (p.x + q.x) / 2 + nx * MEMBER_OFFSET_PX, y: (p.y + q.y) / 2 + ny * MEMBER_OFFSET_PX } });
    if (a.other && a.other !== fbd.joint && !out.some((l) => l.kind === 'joint' && l.id === a.other)) jointLabel(a.other);
  }
  return out;
}
