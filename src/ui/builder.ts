// Builder UI state and behaviour: tools, material, grid, placement, selection,
// dragging and messages. Works in world coordinates and has no DOM dependency;
// BuilderInput translates browser events into calls on this class.
import type { EditResult, Editor, SpanSplit } from '../core/editor';
import type { Vec2 } from '../core/geometry';
import { waterLineOf } from '../core/moods';
import type { MaterialId } from '../core/materials';
import { snapPoint, snapToGrid, type SnapTarget } from '../core/snap';
import { memberPickPx } from '../render/looks';
import { pierSelectAt, pierTapAt } from './pier-taps';
import { snapRadii, type PointerType } from './snap-radii';

export type Tool = 'build' | 'select';
export const GRID_SIZES = [1, 0.5, 0.25] as const;

export { SNAP_RADIUS_PX, MEMBER_PICK_PX, TOUCH_SNAP_RADIUS_PX, TOUCH_MEMBER_PICK_PX, snapRadii, type PointerType } from './snap-radii';
export const DRAG_THRESHOLD_PX = 3;
export const TOUCH_DRAG_THRESHOLD_PX = 8;

function dragThreshold(type: PointerType): number {
  return type === 'touch' ? TOUCH_DRAG_THRESHOLD_PX : DRAG_THRESHOLD_PX;
}

/** What an end being placed will connect to (AC-M12-05). */
export interface SnapTargetInfo {
  kind: 'joint' | 'member';
  id: string;
}

interface Snapped {
  point: Vec2;
  target: SnapTargetInfo | null;
  /** Set when the point is on a member's span: that member is split there. */
  split?: SpanSplit;
}

export interface Selection {
  kind: 'member' | 'joint' | 'pier';
  id: string;
}

export interface Preview {
  to: Vec2;
  valid: boolean;
  reason?: string;
}

export interface Drag {
  jointId: string;
  to: Vec2;
  valid: boolean;
  reason?: string;
}

/** Pointer position in world units plus the world size of one screen pixel. */
export interface PointerAt {
  world: Vec2;
  pxToWorld: number;
  /** Default 'mouse'. */
  pointerType?: PointerType;
  /** A press on the canvas: a slot's price tag is a tap area too (AC-M16-11). The logic tests' bare world points leave it out. */
  onTags?: boolean;
}

/** Every visit starts on Road, if the level allows it (AC-M13-06). */
const startMaterial = (allowed: MaterialId[]): MaterialId => (allowed.includes('road') ? 'road' : (allowed[0] ?? 'road'));

/** The snap size a level opens on: 0.25 m for a level drawn on that, else 0.5 m (AC-M19-04). */
const openingGrid = (spacing: number): number => (spacing === 0.25 ? 0.25 : 0.5);

export class Builder {
  tool: Tool = 'build';
  material: MaterialId;
  gridSize: number;
  placing: { from: Vec2 } | null = null;
  /** The joint the next member starts from while a click-click chain is going (AC-M13-07); null otherwise. */
  chain: Vec2 | null = null;
  preview: Preview | null = null;
  selection: Selection | null = null;
  /** Snapped cursor position in the Build tool. */
  hover: Vec2 | null = null;
  drag: Drag | null = null;
  message: { text: string; at: number } | null = null;
  /** Raw (unsnapped) pointer position and the world size of a pixel, for hover info. */
  pointer: PointerAt | null = null;
  /** What the snapped cursor will connect to, in the Build tool. */
  snapTarget: SnapTargetInfo | null = null;
  /** The kind of pointer used last (touch shows tooltips for the tapped member). */
  pointerType: PointerType = 'mouse';
  /** World points of the joints the solution guide shows: snap points while it's drawn (M8, AC-M8-14). */
  guidePoints: () => Vec2[] = () => [];
  /** Told when a member you place is in the design, with its end joint (and its mirror's): the ring pop plays there (M14b, AC-M14-12). */
  onPlaced: ((ends: { id: string; at: Vec2 }[]) => void) | null = null;

  private pressed: { jointId: string; start: Vec2 } | null = null;
  /** A press in the Build tool: whether it started the placement, and whether it has moved (drag to place). */
  private buildPress: { start: Vec2; began: boolean; moved: boolean } | null = null;
  /** The press now going placed a member (a tap of a chain). A second finger takes it back (AC-M13-24). */
  private placedByPress = false;
  /** The member to split where the placement started, if it started on a span. */
  private fromSplit: SpanSplit | undefined;
  private readonly listeners = new Set<() => void>();

  constructor(readonly editor: Editor) {
    const allowed = editor.level.materials;
    this.material = startMaterial(allowed);
    this.gridSize = openingGrid(editor.level.gridSpacing);
    editor.subscribe(() => this.dropStale());
  }

  /** A new visit: the Build tool, the starting material and grid, nothing half placed, and nothing selected (AC-M13-06, AC-M19-04). */
  newVisit(): void {
    this.tool = 'build';
    this.material = startMaterial(this.editor.level.materials);
    this.gridSize = openingGrid(this.editor.level.gridSpacing);
    this.cancelPlacement();
    this.drag = null;
    this.pressed = null;
    this.selection = null;
    this.emit();
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  info() {
    return {
      tool: this.tool,
      material: this.material,
      mirror: this.editor.mirror,
      gridSize: this.gridSize,
      placing: this.placing ? { from: { ...this.placing.from } } : null,
      chain: this.chain ? { ...this.chain } : null,
      preview: this.preview ? { ...this.preview, to: { ...this.preview.to } } : null,
      selection: this.selection ? { ...this.selection } : null,
      canUndo: this.editor.canUndo,
      canRedo: this.editor.canRedo,
      snapTarget: this.tool === 'build' && this.hover ? (this.snapTarget ? { ...this.snapTarget } : null) : null,
    };
  }

  // ---- toolbar actions ----

  setTool(tool: Tool): void {
    this.tool = tool;
    this.cancelPlacement();
    this.drag = null;
    this.pressed = null;
    if (tool === 'build') this.selection = null;
    this.emit();
  }

  /** Choose the build material; with a member selected, also change that member. */
  setMaterial(id: MaterialId): void {
    if (!this.editor.level.materials.includes(id)) return;
    this.material = id;
    if (this.tool === 'select' && this.selection?.kind === 'member') {
      this.report(this.editor.setMemberMaterial(this.selection.id, id));
    }
    if (this.placing && this.hover) this.updatePreview(this.hover);
    this.emit();
  }

  cycleGrid(): void {
    const i = GRID_SIZES.indexOf(this.gridSize as (typeof GRID_SIZES)[number]);
    this.gridSize = GRID_SIZES[(i + 1) % GRID_SIZES.length];
    this.emit();
  }

  toggleMirror(): void {
    this.editor.mirror = !this.editor.mirror;
    this.emit();
  }

  undo(): void {
    this.cancelPlacement();
    this.editor.undo();
  }

  redo(): void {
    this.cancelPlacement();
    this.editor.redo();
  }

  /** True when the selection is a member or a joint other than an anchor. */
  get canDeleteSelection(): boolean {
    const s = this.selection;
    return !!s && (s.kind !== 'joint' || !this.editor.isAnchor(s.id));
  }

  deleteSelection(): void {
    const s = this.selection;
    if (!s) return;
    if (s.kind === 'pier') {
      this.sellPier(s.id);
      this.selection = null;
      this.emit();
      return;
    }
    const r = s.kind === 'member' ? this.editor.deleteMember(s.id) : this.editor.deleteJoint(s.id);
    if (r.ok) this.selection = null;
    this.report(r);
    this.emit();
  }

  /** Sell a bought pier, one undo step, and say what went with it (AC-M9-24, decision 19). */
  private sellPier(id: string): void {
    const attached = this.editor.design.members.filter((m) => m.a === id || m.b === id).length;
    const r = this.editor.sellPier(id);
    if (!r.ok) {
      this.report(r);
      return;
    }
    this.flash(
      attached === 0
        ? 'The pier was sold. Undo brings it back.'
        : `The pier was sold, with ${attached} member${attached === 1 ? '' : 's'} attached to it. Undo brings them back.`,
    );
  }

  /** Esc: cancel a drag, then a placement, then the selection. */
  cancel(): void {
    if (this.drag || this.pressed) {
      this.drag = null;
      this.pressed = null;
    } else if (this.placing) {
      this.cancelPlacement();
    } else {
      this.selection = null;
    }
    this.emit();
  }

  // ---- pointer ----

  pointerDown(at: PointerAt): void {
    this.pointerType = at.pointerType ?? 'mouse';
    this.placedByPress = false;
    if (this.tool === 'build') this.buildDown(at);
    else this.selectDown(at);
    this.emit();
  }

  pointerMove(at: PointerAt): void {
    const { world, pxToWorld } = at;
    const type = (this.pointerType = at.pointerType ?? 'mouse');
    this.pointer = { ...at };
    if (this.tool === 'build') {
      const snapped = this.snap(world, pxToWorld, type);
      this.hover = snapped.point;
      this.snapTarget = snapped.target;
      if (this.placing) this.updatePreview(this.hover);
      const press = this.buildPress;
      if (press && !press.moved && Math.hypot(world.x - press.start.x, world.y - press.start.y) > dragThreshold(type) * pxToWorld) press.moved = true;
    } else if (this.pressed) {
      const moved = Math.hypot(world.x - this.pressed.start.x, world.y - this.pressed.start.y);
      if (this.drag || moved > dragThreshold(type) * pxToWorld) {
        const to = snapToGrid(world, this.gridSize);
        const check = this.editor.validateMove(this.pressed.jointId, to);
        this.drag = { jointId: this.pressed.jointId, to, valid: check.ok, ...(check.ok ? {} : { reason: check.reason }) };
      }
    }
    this.emit();
  }

  pointerUp(at?: PointerAt): void {
    if (at) this.pointer = { ...at };
    if (this.drag) {
      const { jointId, to } = this.drag;
      this.drag = null;
      this.report(this.editor.moveJoint(jointId, to));
    }
    this.pressed = null;
    this.placedByPress = false;
    // Drag to place (AC-M12-01): a press that started a placement and moved places on release.
    const press = this.buildPress;
    this.buildPress = null;
    if (press?.began && press.moved && this.placing && this.pointer) {
      const end = this.snap(this.pointer.world, this.pointer.pxToWorld, this.pointer.pointerType ?? 'mouse');
      const r = this.place(end);
      if (!r.ok) this.report(r);
      this.cancelPlacement(); // placed, or not allowed: either way nothing is left half done (AC-M12-07)
    }
    this.emit();
  }

  /** A second finger landed: drop any placement or drag in progress, editing nothing (AC-M12-12). */
  abort(): void {
    this.cancelPlacement();
    // The first finger's tap had already placed a member: a gesture means nothing is placed (AC-M13-24).
    if (this.placedByPress) {
      this.placedByPress = false;
      this.editor.undo();
    }
    this.drag = null;
    this.pressed = null;
    this.buildPress = null;
    this.emit();
  }

  /** The member under the raw pointer (within the pick distance), if any. */
  hoveredMember(): string | null {
    const p = this.pointer;
    return p ? this.editor.memberNear(p.world, this.pickRadius(p.pxToWorld, p.pointerType)) : null;
  }

  pointerLeave(): void {
    this.hover = null;
    this.pointer = null;
    this.snapTarget = null;
    this.emit();
  }

  // ---- internals ----

  private buildDown({ world, pxToWorld, pointerType, onTags }: PointerAt): void {
    const p = this.snap(world, pxToWorld, pointerType ?? 'mouse');
    // A tap in a pier slot's tap area (away from any joint) buys or sells the pier (AC-M6-04, AC-M16-11). The area is below the
    // build area, and on the tag: a press inside the build area starts a member.
    const slot = !this.placing && p.target?.kind !== 'joint' ? this.pierTapAt(world, pxToWorld, !!onTags) : null;
    if (slot) {
      if (this.editor.isPierBought(slot)) {
        this.sellPier(slot);
        return;
      }
      const attached = this.editor.jointsAtPierTop(slot).length;
      const r = this.editor.buyPier(slot);
      this.report(r);
      // Your joints at the pier's top are attached to it when you buy it (AC-M13-08).
      if (r.ok && attached) this.flash(attached === 1 ? 'Pier bought. Your joint at its top is now attached to it.' : 'Pier bought. Your joints at its top are now attached to it.');
      return;
    }
    if (!this.placing) {
      if (!this.editor.inBuildArea(p.point)) {
        this.flash('Outside the build area');
        return;
      }
      this.placing = { from: p.point };
      this.fromSplit = p.split;
      this.preview = null;
      this.buildPress = { start: world, began: true, moved: false };
      return;
    }
    this.buildPress = { start: world, began: false, moved: false };
    // Pressing the start point again cancels (AC-M12-06).
    if (Math.hypot(p.point.x - this.placing.from.x, p.point.y - this.placing.from.y) < 1e-9) {
      this.cancelPlacement();
      return;
    }
    const r = this.place(p);
    if (r.ok) {
      this.placedByPress = true;
      // The next member starts where this one ended (AC-M13-07).
      this.placing = { from: p.point };
      this.chain = { ...p.point };
      this.preview = null;
      this.fromSplit = undefined;
    } else this.report(r);
  }

  /** The slot whose Build-tool tap area (AC-M16-11) holds p. */
  private pierTapAt(p: Vec2, pxToWorld: number, onTags: boolean): string | null {
    const level = this.editor.level;
    return level.pierSlots?.length ? pierTapAt(level, onTags ? waterLineOf(level) : null, p, pxToWorld, (id) => this.editor.isPierBought(id)) : null;
  }

  /** Add the member from the placement start to `end`, splitting members where either end is on a span. */
  private place(end: Snapped): EditResult {
    const splits = [this.fromSplit, end.split].filter((s): s is SpanSplit => !!s);
    const r = this.editor.addMember(this.placing!.from, end.point, this.material, splits);
    if (r.ok && this.onPlaced) this.onPlaced(this.endsOf(end.point));
    return r;
  }

  /** The joints at the placed member's end, and at its mirror's end when the mirror is on. */
  private endsOf(end: Vec2): { id: string; at: Vec2 }[] {
    const pos = this.editor.positions();
    const at = (p: Vec2) => {
      for (const [id, q] of pos) if (Math.hypot(q.x - p.x, q.y - p.y) < 1e-6) return { id, at: { ...q } };
      return null;
    };
    const ends = [at(end)];
    if (this.editor.mirror) ends.push(at({ x: 2 * this.editor.mirrorAxisX - end.x, y: end.y }));
    const out = ends.filter((e): e is { id: string; at: Vec2 } => !!e);
    return out.filter((e, i) => out.findIndex((q) => q.id === e.id) === i);
  }

  /** Pick distance by material, in world units: half the drawn width for a mouse, never under the minimum (AC-M14-02). */
  private pickRadius(pxToWorld: number, type?: PointerType): (material: MaterialId) => number {
    return (material) => memberPickPx(material, 1 / pxToWorld, type) * pxToWorld;
  }

  private selectDown({ world, pxToWorld, pointerType }: PointerAt): void {
    const radii = snapRadii(pointerType);
    const joint = this.editor.jointNear(world, radii.joint * pxToWorld);
    if (joint) {
      this.selection = { kind: 'joint', id: joint.id };
      this.pressed = joint.anchor ? null : { jointId: joint.id, start: world };
      return;
    }
    const member = this.editor.memberNear(world, this.pickRadius(pxToWorld, pointerType));
    if (member) {
      this.selection = { kind: 'member', id: member };
      return;
    }
    // On a bought pier, away from any joint or member: select the pier (AC-M9-24, AC-M16-11). An unbought slot isn't selectable.
    const pier = pierSelectAt(this.editor.level, (id) => this.editor.isPierBought(id), world, pxToWorld, waterLineOf(this.editor.level));
    this.selection = pier ? { kind: 'pier', id: pier } : null;
  }

  /**
   * Snap to your own joint or anchor, else a member's span (AC-M12-04), else a joint of the solution guide (AC-M8-14),
   * else the grid. A guide joint makes a new joint exactly there, unless it lies on a member's span, which is split there.
   */
  private snap(world: Vec2, pxToWorld: number, type: PointerType = 'mouse'): Snapped {
    const radius = snapRadii(type).joint * pxToWorld;
    const targets = this.editor.snapTargets();
    let best: SnapTarget | null = null;
    let bestDist = radius;
    for (const t of targets) {
      const d = Math.hypot(t.x - world.x, t.y - world.y);
      if (d <= bestDist) {
        best = t;
        bestDist = d;
      }
    }
    if (best) return { point: { x: best.x, y: best.y }, target: { kind: 'joint', id: best.id } };
    const guide = this.nearestGuidePoint(world, radius);
    const span = this.editor.spanNear(world, radius, this.gridSize);
    if (span) {
      const on = guide && this.editor.isOnSpan(span.member, guide) ? guide : span.at;
      return { point: on, target: { kind: 'member', id: span.member }, split: { member: span.member, at: on } };
    }
    if (guide) return { point: guide, target: null };
    const r = snapPoint(world, this.gridSize, targets, radius);
    return { point: r.point, target: r.target ? { kind: 'joint', id: r.target.id } : null };
  }

  private nearestGuidePoint(world: Vec2, radius: number): Vec2 | null {
    let best: Vec2 | null = null;
    let bestDist = radius;
    for (const g of this.guidePoints()) {
      const d = Math.hypot(g.x - world.x, g.y - world.y);
      if (d <= bestDist) {
        best = g;
        bestDist = d;
      }
    }
    return best ? { ...best } : null;
  }

  private updatePreview(to: Vec2): void {
    if (!this.placing) return;
    const r = this.editor.validateMember(this.placing.from, to, this.material);
    this.preview = { to, valid: r.ok, ...(r.ok ? {} : { reason: r.reason }) };
  }

  private cancelPlacement(): void {
    this.placing = null;
    this.chain = null;
    this.preview = null;
    this.fromSplit = undefined;
  }

  /** Show a message to the player (the message area). */
  say(text: string): void {
    this.flash(text);
    this.emit();
  }

  private report(r: EditResult): void {
    if (!r.ok && r.reason) this.flash(r.reason);
  }

  private flash(text: string): void {
    this.message = { text, at: Date.now() };
  }

  /** After undo/redo or any edit, forget things that no longer exist. */
  private dropStale(): void {
    const d = this.editor.design;
    const s = this.selection;
    if (s) {
      const exists =
        s.kind === 'member'
          ? d.members.some((m) => m.id === s.id)
          : s.kind === 'pier'
            ? this.editor.isPierBought(s.id)
            : this.editor.isAnchor(s.id) || d.joints.some((j) => j.id === s.id);
      if (!exists) this.selection = null;
    }
    if (this.placing && this.hover) this.updatePreview(this.hover);
    this.emit();
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }
}
