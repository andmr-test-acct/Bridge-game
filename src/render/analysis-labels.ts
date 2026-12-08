// ID labels for what the free body diagram talks about (AC-M4-23): the selected
// joint, each of its members (near the member's midpoint) and the joint or
// anchor at each member's other end. Pure, so the renderer and the test hook agree.
import type { Vec2 } from '../core/geometry';
import type { Game } from '../game';
import type { Camera } from './camera';
import { analysisArrows } from './analysis-arrows';

export interface LabelBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DrawnLabel {
  kind: 'member' | 'joint' | 'force';
  id: string;
  /** Centre of the label, in screen pixels. */
  at: Vec2;
  /** The label's box, in screen pixels (AC-M13-17). */
  box: LabelBox;
  /** What it says (force labels: "12.3 kN"). */
  text: string;
  /** Force labels: the kind of arrow they belong to, for its colour. */
  arrowKind?: 'member' | 'load' | 'reaction';
  /** Force labels: a soil anchor's reaction above its capacity, drawn in the danger colour. */
  overloaded?: boolean;
}

/** Text width in px, close enough for placing labels (the renderer draws into the box it is given). */
const idWidth = (text: string) => text.length * 6.6 + 8;
const forceWidth = (text: string) => text.length * 7 + 6;
const ID_HEIGHT = 16;
const FORCE_HEIGHT = 15;

const boxesOverlap = (a: LabelBox, b: LabelBox) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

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
    const at = { x: s.x + JOINT_OFFSET.x, y: s.y + JOINT_OFFSET.y };
    out.push({ kind: 'joint', id, at, text: id, box: { x: at.x - idWidth(id) / 2, y: at.y - ID_HEIGHT / 2, width: idWidth(id), height: ID_HEIGHT } });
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
    const at = { x: (p.x + q.x) / 2 + nx * MEMBER_OFFSET_PX, y: (p.y + q.y) / 2 + ny * MEMBER_OFFSET_PX };
    out.push({ kind: 'member', id: a.id, at, text: a.id, box: { x: at.x - idWidth(a.id) / 2, y: at.y - ID_HEIGHT / 2, width: idWidth(a.id), height: ID_HEIGHT } });
    if (a.other && a.other !== fbd.joint && !out.some((l) => l.kind === 'joint' && l.id === a.other)) jointLabel(a.other);
  }
  // Force labels (AC-M13-17): where the renderer used to put them, then moved outwards along their arrows until they
  // overlap neither an ID label nor each other.
  const at = camera.worldToScreen(pos.get(fbd.joint)!);
  const placed: LabelBox[] = out.map((l) => l.box);
  for (const arrow of analysisArrows(game, camera)) {
    const f = fbd.arrows.find((x) => x.kind === arrow.kind && x.id === arrow.id);
    if (!f) continue;
    const text = `${Math.hypot(f.fx, f.fy).toFixed(1)} kN`;
    const tip = arrow.kind === 'member' ? arrow.to : arrow.from;
    const w = forceWidth(text);
    // Outwards: away from the joint, along the arrow.
    let dx = tip.x - at.x;
    let dy = tip.y - at.y;
    const len = Math.hypot(dx, dy);
    if (len < 1e-6) [dx, dy] = [0, -1];
    else [dx, dy] = [dx / len, dy / len];
    let box: LabelBox = { x: tip.x + 3, y: tip.y - 19, width: w, height: FORCE_HEIGHT };
    for (let t = 0; t <= 400; t += 4) {
      box = { x: tip.x + 3 + dx * t, y: tip.y - 19 + dy * t, width: w, height: FORCE_HEIGHT };
      if (!placed.some((b) => boxesOverlap(box, b))) break;
    }
    placed.push(box);
    out.push({ kind: 'force', id: arrow.id, at: { x: box.x + w / 2, y: box.y + FORCE_HEIGHT / 2 }, text, box, arrowKind: arrow.kind, overloaded: arrow.overloaded });
  }
  return out;
}
