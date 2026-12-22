// M19a slice 3 (AC-M19-07): a seeded generator of editor edits, a way to apply one, and the invariants that must hold after each.
// Editor-level API only (src/core/editor.ts); used by random-edits.test.ts alone. An edit is plain data, so a failure's printed list
// can be replayed: `for (const e of edits) applyEdit(editor, e)` on a new Editor given the printed starting design.
import type { Design } from '../../../../src/core/design';
import type { EditResult, Editor, SpanSplit } from '../../../../src/core/editor';
import type { Vec2 } from '../../../../src/core/geometry';
import type { LevelSpec } from '../../../../src/core/level';
import { MATERIALS, type MaterialId } from '../../../../src/core/materials';

/** What slice 1 adds to Editor (AC-M19-05). The cast goes when Editor has it. */
export type LayingEditor = Editor & { readonly canLayRoad: boolean; layRoad(): EditResult };

export type Edit =
  | { kind: 'place' | 'place-mirrored'; a: Vec2; b: Vec2; material: MaterialId; splits: SpanSplit[] }
  | { kind: 'move-joint'; id: string; to: Vec2 }
  | { kind: 'erase-member' | 'delete-joint' | 'buy-pier' | 'sell-pier'; id: string }
  | { kind: 'change-material'; id: string; material: MaterialId }
  | { kind: 'lay-road' | 'clear-structure' | 'clear-everything' | 'undo' | 'redo' };
export type EditKind = Edit['kind'];

/** How often each edit is chosen (relative weights). */
const WEIGHTS: Record<EditKind, number> = {
  place: 34,
  'place-mirrored': 14,
  'move-joint': 12,
  'erase-member': 7,
  'delete-joint': 4,
  'change-material': 7,
  'buy-pier': 5,
  'sell-pier': 4,
  'lay-road': 9,
  'clear-structure': 1.5,
  'clear-everything': 2,
  undo: 6,
  redo: 5,
};
export const PIER_KINDS: readonly EditKind[] = ['buy-pier', 'sell-pier'];
export const EDIT_KINDS = Object.keys(WEIGHTS) as EditKind[];
/** The kinds that apply to a level: no pier edits where there's no pier slot. */
export const kindsFor = (level: LevelSpec): EditKind[] => EDIT_KINDS.filter((k) => level.pierSlots?.length || !PIER_KINDS.includes(k));

/** mulberry32: a small seeded generator of numbers in [0, 1). */
export function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The next edit for this editor's present design. It may well be one the editor rejects: too long, on an anchor, unknown, not bought. */
export function nextEdit(editor: Editor, rnd: () => number): Edit {
  const level = editor.level;
  const kinds = kindsFor(level);
  // Just after an undo a redo is five times as likely: any other edit throws the steps to redo away.
  const weight = (k: EditKind) => (k === 'redo' && editor.canRedo ? 5 : 1) * WEIGHTS[k];
  let r = rnd() * kinds.reduce((s, k) => s + weight(k), 0);
  const kind = kinds.find((k) => (r -= weight(k)) < 0) ?? 'place';
  const pick = <T>(from: readonly T[]): T => from[Math.floor(rnd() * from.length)];
  const d = editor.design;
  /** Up to 2 m either way, on a 0.5 m grid: some land past a material's length limit or outside the build area. */
  const near = (p: Vec2): Vec2 => ({ x: p.x + (Math.floor(rnd() * 9) - 4) / 2, y: p.y + (Math.floor(rnd() * 9) - 4) / 2 });
  const point = (): Vec2 => {
    const t = pick(editor.snapTargets());
    return { x: t.x, y: t.y };
  };
  switch (kind) {
    case 'place':
    case 'place-mirrored': {
      let a = point();
      const splits: SpanSplit[] = [];
      if (d.members.length && rnd() < 0.2) {
        // Start on a member's span, as a press on the middle of a member does (AC-M12-04): the member is split there.
        const m = pick(d.members);
        const pos = editor.positions();
        const [p, q] = [pos.get(m.a)!, pos.get(m.b)!];
        const at = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
        const taken = editor.snapTargets().some((t) => Math.hypot(t.x - at.x, t.y - at.y) < 1e-6);
        if (!taken) splits.push({ member: m.id, at });
        a = at;
      }
      const b = rnd() < 0.2 ? point() : near(a);
      return { kind, a, b, material: pick(level.materials), splits };
    }
    case 'move-joint': {
      const t = rnd() < 0.1 || !d.joints.length ? pick(editor.anchors()) : pick(d.joints);
      return { kind, id: t.id, to: near(t) };
    }
    case 'erase-member':
      return { kind, id: rnd() < 0.1 || !d.members.length ? 'M999' : pick(d.members).id };
    case 'delete-joint':
      return { kind, id: rnd() < 0.2 || !d.joints.length ? pick(editor.anchors()).id : pick(d.joints).id };
    case 'change-material':
      return { kind, id: d.members.length ? pick(d.members).id : 'M999', material: pick(level.materials) };
    case 'buy-pier':
    case 'sell-pier':
      return { kind, id: pick(level.pierSlots!).id };
    default:
      return { kind };
  }
}

/** Apply one edit through Editor's own methods. Undo and redo report `ok: false` when there's nothing to undo or redo. */
export function applyEdit(editor: LayingEditor, e: Edit): EditResult {
  switch (e.kind) {
    case 'place':
    case 'place-mirrored':
      editor.mirror = e.kind === 'place-mirrored';
      return editor.addMember(e.a, e.b, e.material, e.splits);
    case 'move-joint':
      return editor.moveJoint(e.id, e.to);
    case 'erase-member':
      return editor.deleteMember(e.id);
    case 'delete-joint':
      return editor.deleteJoint(e.id);
    case 'change-material':
      return editor.setMemberMaterial(e.id, e.material);
    case 'buy-pier':
      return editor.buyPier(e.id);
    case 'sell-pier':
      return editor.sellPier(e.id);
    case 'lay-road':
      return editor.layRoad();
    case 'clear-structure':
      return editor.clear({ keepRoad: true });
    case 'clear-everything':
      return editor.clear({ keepRoad: false });
    case 'undo':
      return { ok: editor.undo() };
    case 'redo':
      return { ok: editor.redo() };
  }
}

/** Everything wrong with a design (AC-M19-07, "After every edit"); empty when it's sound. Worked out here, not by the editor. */
export function problems(level: LevelSpec, d: Design, cost: number): string[] {
  const out: string[] = [];
  const repeated = (ids: string[]) => ids.filter((id, i) => ids.indexOf(id) !== i);
  const bought = (level.pierSlots ?? []).filter((s) => d.piers?.includes(s.id));
  const at = new Map<string, Vec2>([...level.anchors, ...bought, ...d.joints].map((p) => [p.id, p]));
  for (const id of repeated([...level.anchors, ...(level.pierSlots ?? []), ...d.joints].map((j) => j.id))) out.push(`joint ID ${id} is used twice`);
  for (const id of repeated(d.members.map((m) => m.id))) out.push(`member ID ${id} is used twice`);
  if (bought.length !== (d.piers?.length ?? 0)) out.push(`bought piers ${JSON.stringify(d.piers)} aren't all slots, once each`);
  const used = new Set(d.members.flatMap((m) => [m.a, m.b]));
  for (const j of d.joints) {
    if (!used.has(j.id)) out.push(`joint ${j.id} has no members`);
    if (!Number.isFinite(j.x) || !Number.isFinite(j.y)) out.push(`joint ${j.id} is at (${j.x}, ${j.y})`);
  }
  let sum = bought.reduce((s, p) => s + p.cost, 0);
  for (const m of d.members) {
    const [a, b] = [at.get(m.a), at.get(m.b)];
    if (!a || !b) {
      out.push(`member ${m.id} ends at ${!a ? m.a : m.b}, which doesn't exist`);
      continue;
    }
    if (m.a === m.b) out.push(`member ${m.id} starts and ends at ${m.a}`);
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    if (!(length > 0)) out.push(`member ${m.id} is ${length} m long`);
    if (length > MATERIALS[m.material].maxLength + 1e-9) out.push(`member ${m.id} (${m.material}) is ${length} m long, over ${MATERIALS[m.material].maxLength}`);
    sum += length * MATERIALS[m.material].costPerMetre;
  }
  if (!Number.isFinite(cost)) out.push(`the cost is ${cost}`);
  // The cost is in whole dollars: the members' total is rounded to the nearest $1 (AC-M3-10), so it may differ from the exact sum by $0.50.
  else if (Math.abs(cost - sum) > 0.5 + 1e-6) out.push(`the cost is ${cost}, but the members and piers add up to ${sum}`);
  return out;
}
