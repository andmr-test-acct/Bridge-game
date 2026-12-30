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
import { insideTower, TOWER_REFUSAL, anchorsWithPiers, mirrorAxisOf, pierCost, type Anchor, type LevelSpec } from './level';
import { MATERIALS, type MaterialId, type MaterialTable } from './materials';
import { clean, type SnapTarget } from './snap';
import { hypot } from './trig';

/** Split member `member` at point `at` (on its span) as part of an edit. */
export interface SpanSplit {
  member: string;
  at: Vec2;
}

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
  /** Changes when the whole bridge is replaced or history moves. */
  replacement = 0;
  private redoStack: Design[] = [];
  private readonly listeners = new Set<() => void>();

  constructor(
    readonly level: LevelSpec,
    private readonly materials: MaterialTable = MATERIALS,
  ) {}

  get design(): Design {
    return structuredClone(this.current);
  }

  /** The design itself, not a copy: for code that only reads it, every frame (AC-M18-43). */
  get shown(): Readonly<Design> {
    return this.current;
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

  /** Total cost: members plus bought piers. */
  cost(): number {
    return this.costOf(this.current);
  }

  /** Quote a material swap with the same rounding as an actual edit. */
  costWithMaterial(id: string, material: MaterialId): number {
    const next = this.design;
    next.members.find((m) => m.id === id)!.material = material;
    return this.costOf(next);
  }

  private costOf(design: Design): number {
    return designCost(design, this.anchors(), this.materials) + pierCost(this.level, design.piers);
  }

  positions(): Map<string, Vec2> {
    return positionsOf(this.current, this.anchors());
  }

  /** The level's anchors plus bought piers (AC-M6-04). */
  anchors(design: Design = this.current): Anchor[] {
    return anchorsWithPiers(this.level, design.piers);
  }

  isPierBought(id: string): boolean {
    return !!this.current.piers?.includes(id);
  }

  /** Your joints at a pier slot's top (within 1e-6 m), which buying the pier attaches to it (AC-M13-08). */
  jointsAtPierTop(id: string): string[] {
    const slot = (this.level.pierSlots ?? []).find((p) => p.id === id);
    if (!slot) return [];
    return this.current.joints.filter((j) => hypot(j.x - slot.x, j.y - slot.y) <= 1e-6).map((j) => j.id);
  }

  /**
   * Buy a pier slot: its top becomes an anchor and its cost is added. Every joint of yours at its top is attached to it:
   * its members are re-joined to the pier's anchor and the joint is removed. One undo step.
   */
  buyPier(id: string): EditResult {
    if (!(this.level.pierSlots ?? []).some((p) => p.id === id)) return fail(`Unknown pier slot ${id}`);
    if (this.isPierBought(id)) return UNCHANGED;
    const at = new Set(this.jointsAtPierTop(id));
    const next = structuredClone(this.current);
    next.piers = [...(next.piers ?? []), id];
    if (at.size) {
      next.members = next.members.map((m) => ({ ...m, a: at.has(m.a) ? id : m.a, b: at.has(m.b) ? id : m.b }));
      next.joints = next.joints.filter((j) => !at.has(j.id));
    }
    return this.commit(next);
  }

  /** Sell a pier: members attached to it go with it, in the same undoable step. */
  sellPier(id: string): EditResult {
    if (!this.isPierBought(id)) return fail(`Pier ${id} isn't bought`);
    const next = structuredClone(this.current);
    next.piers = next.piers!.filter((p) => p !== id);
    if (!next.piers.length) delete next.piers;
    next.members = next.members.filter((m) => m.a !== id && m.b !== id);
    return this.commit(removeOrphans(next));
  }

  /** Replace the design without an undo step and clear the history (opening a level with its saved design). */
  restore(design: Design): void {
    this.replacement++;
    this.current = structuredClone(design);
    this.undoStack = [];
    this.redoStack = [];
    this.emit();
  }

  memberLength(id: string): number {
    const m = this.current.members.find((q) => q.id === id);
    if (!m) throw new Error(`Unknown member ${id}`);
    return memberLength(m, this.positions());
  }

  // ---- edits ----

  /**
   * Add a member from a to b. `splits` first splits existing members at points on
   * their spans (AC-M12-04), so the new member connects to them; the whole change is
   * one undo step. With the mirror tool on, the reflected member is added too, and
   * splits the reflected members where its ends land on their spans.
   */
  addMember(...piece: Parameters<Editor['plan']>): EditResult {
    const r = this.plan(...piece);
    return typeof r === 'string' ? fail(r) : this.commit(r.design);
  }

  /** What adding it would give, with nothing changed: the design, its cost, and the other half's ends if Mirror adds one; or why it can't be added. */
  plan(a: Vec2, b: Vec2, material: MaterialId, splits: readonly SpanSplit[] = [], keepRoad = false): { design: Design; cost: number; other: [Vec2, Vec2] | null } | string {
    let base = this.current;
    let other: [Vec2, Vec2] | null = null;
    for (const sp of splits) {
      const r = this.withSplit(base, sp.member, sp.at);
      if (typeof r === 'string') return r;
      base = r;
    }
    const check = this.validateMember(a, b, material, base);
    if (!check.ok) return check.reason!;
    let next = this.withMember(base, a, b, material);

    if (this.mirror) {
      const axis = this.mirrorAxisX;
      const [ra, rb] = [a, b].map((p) => {
        const r = { x: 2 * axis - p.x, y: p.y };
        return (keepRoad && this.roadEnd(r, r, next)?.point) || r;
      });
      const isSelf = (same(ra, a) && same(rb, b)) || (same(ra, b) && same(rb, a));
      if (!isSelf) {
        let mirrored = next;
        for (const p of [ra, rb]) {
          const span = this.idAt(p, mirrored) ? null : this.spanAt(p, mirrored);
          if (span) {
            const r = this.withSplit(mirrored, span, p);
            if (typeof r !== 'string') mirrored = r;
          }
        }
        const r = this.validateMember(ra, rb, material, mirrored);
        if (r.ok) {
          next = this.withMember(mirrored, ra, rb, material);
          other = [ra, rb];
        } else if (!/already connected/.test(r.reason ?? '')) return `Mirrored member: ${r.reason}`;
      }
    }
    return { design: next, cost: this.costOf(next), other };
  }

  /** Lay road is offered: Road is allowed and no road is on the bridge yet (AC-M19-05, AC-M27-01). */
  get canLayRoad(): boolean {
    return this.level.materials.includes('road') && !this.current.members.some((m) => m.material === 'road');
  }

  /** Road from A1 to A2 in the fewest equal pieces within its length limit: one undo step, all or nothing. No mirroring. */
  layRoad(): EditResult {
    if (!this.canLayRoad) return UNCHANGED;
    const [from, to] = ['A1', 'A2'].map((id) => this.level.anchors.find((a) => a.id === id)!);
    const n = Math.ceil((to.x - from.x) / this.materials.road.maxLength - EPS);
    const at = (i: number) => ({ x: clean(from.x + ((to.x - from.x) * i) / n), y: from.y });
    let next = this.current;
    for (let i = 0; i < n; i++) {
      const check = this.validateMember(at(i), at(i + 1), 'road', next);
      if (!check.ok) return check;
      next = this.withMember(next, at(i), at(i + 1), 'road');
    }
    return this.commit(next);
  }

  /**
   * The nearest point on a member's span within `radius` of p (world units), not
   * within `radius` of either end of that member. A grid point lying on the member
   * within the radius is preferred.
   */
  spanNear(p: Vec2, radius: number, grid?: number): SpanSplit | null {
    const pos = this.positions();
    let best: (SpanSplit & { d: number }) | null = null;
    for (const m of this.current.members) {
      const a = pos.get(m.a)!;
      const b = pos.get(m.b)!;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len2 = dx * dx + dy * dy;
      if (len2 === 0) continue;
      const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
      const q = { x: a.x + t * dx, y: a.y + t * dy };
      const d = hypot(p.x - q.x, p.y - q.y);
      if (d > radius || hypot(q.x - a.x, q.y - a.y) <= radius || hypot(q.x - b.x, q.y - b.y) <= radius) continue;
      if (best && d >= best.d) continue;
      let at = { x: clean(q.x), y: clean(q.y) };
      if (grid) {
        const g = { x: clean(Math.round(p.x / grid) * grid), y: clean(Math.round(p.y / grid) * grid) };
        const onMember = distanceToSegment(g, a, b) < 1e-9;
        const clearOfEnds = hypot(g.x - a.x, g.y - a.y) > EPS && hypot(g.x - b.x, g.y - b.y) > EPS;
        if (onMember && clearOfEnds && hypot(g.x - p.x, g.y - p.y) <= radius) at = g;
      }
      best = { member: m.id, at, d };
    }
    return best ? { member: best.member, at: best.at } : null;
  }

  /** If p lies partway along a road piece: that piece's end nearer to `near` (the guide keeps the road whole, AC-M19-18). */
  roadEnd(p: Vec2, near: Vec2 = p, design: Design = this.current): { id: string; point: Vec2 } | null {
    const pos = positionsOf(design, this.anchors(design));
    for (const m of design.members) {
      const a = pos.get(m.a)!;
      const b = pos.get(m.b)!;
      if (m.material !== 'road' || distanceToSegment(p, a, b) > 1e-6 || same(p, a) || same(p, b)) continue;
      // The road runs left to right or right to left: across is enough to say which end is nearer.
      const i = Math.abs(a.x - near.x) <= Math.abs(b.x - near.x) ? 0 : 1;
      return { id: [m.a, m.b][i], point: [a, b][i] };
    }
    return null;
  }

  /** p lies on the span of member `id`, away from its ends. */
  isOnSpan(id: string, p: Vec2): boolean {
    const m = this.current.members.find((q) => q.id === id);
    if (!m) return false;
    const pos = this.positions();
    const a = pos.get(m.a)!;
    const b = pos.get(m.b)!;
    return distanceToSegment(p, a, b) < 1e-9 && !same(p, a) && !same(p, b);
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

  /**
   * Clear the design as one undoable step (M8, AC-M8-24; AC-M13-10). `keepRoad: false` removes every member and joint and
   * sells every bought pier. `keepRoad: true` removes every member that isn't road, sells every bought pier and removes
   * the joints left with no member (AC-M16-16, revising AC-M13-10): a road member that ended on a pier's top ends at a new
   * free joint there instead, so the road stays whole. A design with nothing to remove changes nothing and adds no undo step.
   */
  clear(opts: { keepRoad: boolean } = { keepRoad: false }): EditResult {
    this.replacement++;
    const c = this.current;
    if (!opts.keepRoad) {
      if (!c.members.length && !c.joints.length && !c.piers?.length) return UNCHANGED;
      return this.commit(emptyDesign());
    }
    if (!this.hasStructure) return UNCHANGED;
    const next = structuredClone(c);
    next.members = next.members.filter((m) => m.material === 'road');
    const used = new Set(next.members.flatMap((m) => [m.a, m.b]));
    next.joints = next.joints.filter((j) => used.has(j.id));
    // Each sold pier's top becomes a free joint wherever a kept road member ends on it (the reverse of AC-M13-08).
    for (const id of next.piers ?? []) {
      if (!next.members.some((m) => m.a === id || m.b === id)) continue;
      const slot = (this.level.pierSlots ?? []).find((p) => p.id === id)!;
      const jid = nextId('J', next.joints.map((j) => j.id));
      next.joints.push({ id: jid, x: slot.x, y: slot.y });
      next.members = next.members.map((m) => ({ ...m, a: m.a === id ? jid : m.a, b: m.b === id ? jid : m.b }));
    }
    delete next.piers;
    return this.commit(next);
  }

  /** The design has a member that isn't road, or a bought pier, so "Clear the structure" has something to remove (AC-M13-10, AC-M16-16). */
  get hasStructure(): boolean {
    return this.current.members.some((m) => m.material !== 'road') || !!this.current.piers?.length;
  }

  /**
   * Replace the design with a copy of `solution` marked origin 'solution', as one undoable step (M8, AC-M8-06).
   * Loading a design that already equals the solution changes nothing and adds no undo step.
   */
  loadSolution(solution: Design): EditResult {
    const next = structuredClone(solution);
    next.origin = 'solution';
    if (!next.members.length) delete next.origin;
    if (sameDesign(this.current, next)) return UNCHANGED;
    this.replacement++;
    return this.commit(next);
  }

  /** Replace the whole design from JSON. All-or-nothing; undoable. Throws DesignError. */
  loadDesign(json: string): void {
    const parsed = parseDesign(json, { anchorIds: [...this.level.anchors, ...(this.level.pierSlots ?? [])].map((a) => a.id) });
    this.replacement++;
    this.commit(parsed);
  }

  toJSON(): string {
    return serializeDesign(this.current);
  }

  undo(): boolean {
    const prev = this.undoStack.pop();
    if (!prev) return false;
    this.replacement++;
    this.redoStack.push(this.current);
    this.current = prev;
    this.emit();
    return true;
  }

  redo(): boolean {
    const next = this.redoStack.pop();
    if (!next) return false;
    this.replacement++;
    this.undoStack.push(this.current);
    this.current = next;
    this.emit();
    return true;
  }

  // ---- validation (also used for previews) ----

  validateMember(a: Vec2, b: Vec2, material: MaterialId, design: Design = this.current): EditResult {
    const mat = this.materials[material];
    if (!this.level.materials.includes(material)) return fail(`${mat.name} is locked on this level`);
    const reason = this.pointRefusal(a) ?? this.pointRefusal(b);
    if (reason) return fail(reason);
    const len = hypot(b.x - a.x, b.y - a.y);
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
    const reason = this.pointRefusal(to);
    if (reason) return fail(reason);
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
      ...this.anchors().map((a) => ({ id: a.id, x: a.x, y: a.y, anchor: true })),
      ...this.current.joints.map((j) => ({ id: j.id, x: j.x, y: j.y, anchor: false })),
    ];
  }

  /** Nearest joint or anchor within `radius` (world units). */
  jointNear(p: Vec2, radius: number): SnapTarget | null {
    let best: SnapTarget | null = null;
    let bestDist = radius;
    for (const t of this.snapTargets()) {
      const d = hypot(t.x - p.x, t.y - p.y);
      if (d <= bestDist) {
        best = t;
        bestDist = d;
      }
    }
    return best;
  }

  /** Nearest member within `radius` of its centre line (world units). */
  memberNear(p: Vec2, radius: number | ((material: MaterialId) => number)): string | null {
    const pos = this.positions();
    let best: string | null = null;
    let bestDist = Infinity;
    for (const m of this.current.members) {
      const d = distanceToSegment(p, pos.get(m.a)!, pos.get(m.b)!);
      const reach = typeof radius === 'number' ? radius : radius(m.material);
      if (d <= reach && d <= bestDist) {
        best = m.id;
        bestDist = d;
      }
    }
    return best;
  }

  isAnchor(id: string): boolean {
    return this.anchors().some((a) => a.id === id);
  }

  // ---- internals ----

  /** Inside the build area, or exactly on an anchor (anchors may sit outside it). */
  inBuildArea(p: Vec2): boolean {
    if (this.anchors().some((a) => same(a, p))) return true;
    const b = this.level.buildArea;
    return p.x >= b.minX - EPS && p.x <= b.maxX + EPS && p.y >= b.minY - EPS && p.y <= b.maxY + EPS;
  }

  pointRefusal(p: Vec2): string | null {
    if (this.anchors().some(a => same(a, p))) return null;
    if (insideTower(this.level, p)) return TOWER_REFUSAL;
    if (this.inBuildArea(p)) return null;
    const c = this.level.shipChannel;
    return c && p.x >= c.minX && p.x <= c.maxX && p.y < c.topY ? 'Keep the ship channel clear' : 'Outside the build area';
  }

  private idAt(p: Vec2, design: Design): string | null {
    const anchor = this.anchors(design).find((a) => same(a, p));
    if (anchor) return anchor.id;
    return design.joints.find((j) => same(j, p))?.id ?? null;
  }

  /** The member whose span (not its ends) passes exactly through p, if any. */
  private spanAt(p: Vec2, design: Design): string | null {
    const pos = positionsOf(design, this.anchors(design));
    for (const m of design.members) {
      const a = pos.get(m.a)!;
      const b = pos.get(m.b)!;
      if (distanceToSegment(p, a, b) < 1e-9 && !same(p, a) && !same(p, b)) return m.id;
    }
    return null;
  }

  /** The design with member `id` split in two at `at` (a new joint), or a reason it can't be. */
  private withSplit(design: Design, id: string, at: Vec2): Design | string {
    const m = design.members.find((q) => q.id === id);
    if (!m) return `Unknown member ${id}`;
    const reason = this.pointRefusal(at);
    if (reason) return reason;
    const pos = positionsOf(design, this.anchors(design));
    const a = pos.get(m.a)!;
    const b = pos.get(m.b)!;
    if (distanceToSegment(at, a, b) > 1e-6 || same(at, a) || same(at, b)) return 'Not on that member';
    const next = structuredClone(design);
    const existing = this.idAt(at, next);
    const jid = existing ?? nextId('J', next.joints.map((j) => j.id));
    if (!existing) next.joints.push({ id: jid, x: at.x, y: at.y });
    const i = next.members.findIndex((q) => q.id === id);
    const second: Member = { id: nextId('M', next.members.map((q) => q.id)), a: jid, b: m.b, material: m.material };
    next.members[i] = { ...m, b: jid };
    next.members.push(second);
    return next;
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
    // A design with no members left is the player's own again (AC-M8-07).
    if (!next.members.length) delete next.origin;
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

/** Same joints, members, piers (in any order) and origin. */
function sameDesign(a: Design, b: Design): boolean {
  const norm = (d: Design) => JSON.stringify({ j: d.joints, m: d.members, p: [...(d.piers ?? [])].sort(), o: d.origin ?? null });
  return norm(a) === norm(b);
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
  return hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}
