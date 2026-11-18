// Design editor: validated edits with undo/redo. DOM-free (REQUIREMENTS §14.2).
//
// Every edit is a command that produces a new design from the current one; the
// history stores the design before and after each command, so undo and redo
// restore designs exactly (including IDs).
import {
  emptyDesign,
  memberLength,
  parseDesign,
  positionsOf,
  serializeDesign,
  designCost,
  type Design,
  type Member,
} from './design';
import type { Vec2 } from './geometry';
import { mirrorAxisOf, type LevelSpec } from './level';
import { MATERIALS, type MaterialId, type MaterialTable } from './materials';
import type { SnapTarget } from './snap';

export interface EditResult {
  ok: boolean;
  /** False for a valid request that changed nothing (no history entry). */
  changed?: boolean;
  reason?: string;
}

const EPS = 1e-9;
const same = (a: Vec2, b: Vec2) => Math.abs(a.x - b.x) < EPS && Math.abs(a.y - b.y) < EPS;
const fail = (reason: string): EditResult => ({ ok: false, reason });
const DONE: EditResult = { ok: true, changed: true };
const UNCHANGED: EditResult = { ok: true, changed: false };

function nextId(prefix: string, ids: readonly string[]): string {
  let max = 0;
  for (const id of ids) {
    const m = new RegExp(`^${prefix}(\\d+)$`).exec(id);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `${prefix}${max + 1}`;
}

export class Editor {
  /** Mirror tool on/off. Not an edit: it isn't part of the undo history. */
  mirror = false;
  private current: Design = emptyDesign();
  private undoStack: Design[] = [];
  private redoStack: Design[] = [];
  private readonly listeners = new Set<() => void>();

  constructor(
    readonly level: LevelSpec,
    private readonly materials: MaterialTable = MATERIALS,
  ) {}

  get design(): Design {
    return structuredClone(this.current);
  }

  get canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  get canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  get mirrorAxisX(): number {
    return mirrorAxisOf(this.level);
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  cost(): number {
    return designCost(this.current, this.level.anchors, this.materials);
  }

  positions(): Map<string, Vec2> {
    return positionsOf(this.current, this.level.anchors);
  }

  memberLength(id: string): number {
    const m = this.current.members.find((q) => q.id === id);
    if (!m) throw new Error(`Unknown member ${id}`);
    return memberLength(m, this.positions());
  }

  // ---- edits ----

  addMember(a: Vec2, b: Vec2, material: MaterialId): EditResult {
    const check = this.validateMember(a, b, material);
    if (!check.ok) return check;
    let next = this.withMember(this.current, a, b, material);

    if (this.mirror) {
      const axis = this.mirrorAxisX;
      const ra = { x: 2 * axis - a.x, y: a.y };
      const rb = { x: 2 * axis - b.x, y: b.y };
      const isSelf = (same(ra, a) && same(rb, b)) || (same(ra, b) && same(rb, a));
      if (!isSelf) {
        const r = this.validateMember(ra, rb, material, next);
        if (r.ok) next = this.withMember(next, ra, rb, material);
        else if (!/already connected/.test(r.reason ?? '')) return fail(`Mirrored member: ${r.reason}`);
      }
    }
    return this.commit(next);
  }

  deleteMember(id: string): EditResult {
    if (!this.current.members.some((m) => m.id === id)) return fail(`Unknown member ${id}`);
    const next = structuredClone(this.current);
    next.members = next.members.filter((m) => m.id !== id);
    return this.commit(removeOrphans(next));
  }

  deleteJoint(id: string): EditResult {
    if (this.isAnchor(id)) return fail("Anchors can't be deleted");
    if (!this.current.joints.some((j) => j.id === id)) return fail(`Unknown joint ${id}`);
    const next = structuredClone(this.current);
    next.members = next.members.filter((m) => m.a !== id && m.b !== id);
    next.joints = next.joints.filter((j) => j.id !== id);
    return this.commit(removeOrphans(next));
  }

  moveJoint(id: string, to: Vec2): EditResult {
    const check = this.validateMove(id, to);
    if (!check.ok || check.changed === false) return check;
    const next = structuredClone(this.current);
    const j = next.joints.find((q) => q.id === id)!;
    j.x = to.x;
    j.y = to.y;
    return this.commit(next);
  }

  setMemberMaterial(id: string, material: MaterialId): EditResult {
    const m = this.current.members.find((q) => q.id === id);
    if (!m) return fail(`Unknown member ${id}`);
    if (m.material === material) return UNCHANGED;
    const mat = this.materials[material];
    if (!this.level.materials.includes(material)) return fail(`${mat.name} is locked on this level`);
    if (memberLength(m, this.positions()) > mat.maxLength + EPS) {
      return fail(`Max length ${mat.maxLength.toFixed(1)} m for ${mat.name}`);
    }
    const next = structuredClone(this.current);
    next.members.find((q) => q.id === id)!.material = material;
    return this.commit(next);
  }

  /** Replace the whole design from JSON. All-or-nothing; undoable. Throws DesignError. */
  loadDesign(json: string): void {
    const parsed = parseDesign(json, { anchorIds: this.level.anchors.map((a) => a.id) });
    this.commit(parsed);
  }

  toJSON(): string {
    return serializeDesign(this.current);
  }

  undo(): boolean {
    const prev = this.undoStack.pop();
    if (!prev) return false;
    this.redoStack.push(this.current);
    this.current = prev;
    this.emit();
    return true;
  }

  redo(): boolean {
    const next = this.redoStack.pop();
    if (!next) return false;
    this.undoStack.push(this.current);
    this.current = next;
    this.emit();
    return true;
  }

  // ---- validation (also used for previews) ----

  validateMember(a: Vec2, b: Vec2, material: MaterialId, design: Design = this.current): EditResult {
    const mat = this.materials[material];
    if (!this.level.materials.includes(material)) return fail(`${mat.name} is locked on this level`);
    if (!this.inBuildArea(a) || !this.inBuildArea(b)) return fail('Outside the build area');
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len < EPS) return fail('Member has zero length');
    if (len > mat.maxLength + EPS) return fail(`Max length ${mat.maxLength.toFixed(1)} m`);
    const ia = this.idAt(a, design);
    const ib = this.idAt(b, design);
    if (ia && ib && design.members.some((m) => (m.a === ia && m.b === ib) || (m.a === ib && m.b === ia))) {
      return fail('These joints are already connected');
    }
    return DONE;
  }

  validateMove(id: string, to: Vec2): EditResult {
    if (this.isAnchor(id)) return fail("Anchors can't be moved");
    const joint = this.current.joints.find((j) => j.id === id);
    if (!joint) return fail(`Unknown joint ${id}`);
    if (same(joint, to)) return UNCHANGED;
    if (!this.inBuildArea(to)) return fail('Outside the build area');
    const occupant = this.idAt(to, this.current);
    if (occupant && occupant !== id) return fail('There is already a joint there');
    const pos = this.positions();
    pos.set(id, to);
    for (const m of this.current.members) {
      if (m.a !== id && m.b !== id) continue;
      const mat = this.materials[m.material];
      if (memberLength(m, pos) > mat.maxLength + EPS) return fail(`Max length ${mat.maxLength.toFixed(1)} m for ${mat.name}`);
    }
    return DONE;
  }

  // ---- hit testing ----

  snapTargets(): SnapTarget[] {
    return [
      ...this.level.anchors.map((a) => ({ id: a.id, x: a.x, y: a.y, anchor: true })),
      ...this.current.joints.map((j) => ({ id: j.id, x: j.x, y: j.y, anchor: false })),
    ];
  }

  /** Nearest joint or anchor within `radius` (world units). */
  jointNear(p: Vec2, radius: number): SnapTarget | null {
    let best: SnapTarget | null = null;
    let bestDist = radius;
    for (const t of this.snapTargets()) {
      const d = Math.hypot(t.x - p.x, t.y - p.y);
      if (d <= bestDist) {
        best = t;
        bestDist = d;
      }
    }
    return best;
  }

  /** Nearest member within `radius` of its centre line (world units). */
  memberNear(p: Vec2, radius: number): string | null {
    const pos = this.positions();
    let best: string | null = null;
    let bestDist = radius;
    for (const m of this.current.members) {
      const d = distanceToSegment(p, pos.get(m.a)!, pos.get(m.b)!);
      if (d <= bestDist) {
        best = m.id;
        bestDist = d;
      }
    }
    return best;
  }

  isAnchor(id: string): boolean {
    return this.level.anchors.some((a) => a.id === id);
  }

  // ---- internals ----

  /** Inside the build area, or exactly on an anchor (anchors may sit outside it). */
  inBuildArea(p: Vec2): boolean {
    if (this.level.anchors.some((a) => same(a, p))) return true;
    const b = this.level.buildArea;
    return p.x >= b.minX - EPS && p.x <= b.maxX + EPS && p.y >= b.minY - EPS && p.y <= b.maxY + EPS;
  }

  private idAt(p: Vec2, design: Design): string | null {
    const anchor = this.level.anchors.find((a) => same(a, p));
    if (anchor) return anchor.id;
    return design.joints.find((j) => same(j, p))?.id ?? null;
  }

  private withMember(design: Design, a: Vec2, b: Vec2, material: MaterialId): Design {
    const next = structuredClone(design);
    const ensure = (p: Vec2) => {
      const existing = this.idAt(p, next);
      if (existing) return existing;
      const id = nextId('J', next.joints.map((j) => j.id));
      next.joints.push({ id, x: p.x, y: p.y });
      return id;
    };
    const member: Member = { id: nextId('M', next.members.map((m) => m.id)), a: ensure(a), b: ensure(b), material };
    next.members.push(member);
    return next;
  }

  private commit(next: Design): EditResult {
    this.undoStack.push(this.current);
    this.redoStack = [];
    this.current = next;
    this.emit();
    return DONE;
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }
}

function removeOrphans(design: Design): Design {
  const used = new Set(design.members.flatMap((m) => [m.a, m.b]));
  design.joints = design.joints.filter((j) => used.has(j.id));
  return design;
}

function distanceToSegment(p: Vec2, a: Vec2, b: Vec2): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}
