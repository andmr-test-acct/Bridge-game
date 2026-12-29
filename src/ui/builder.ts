// Builder UI state and behaviour: tools, material, grid, placement, selection,
// dragging and messages. Works in world coordinates and has no DOM dependency;
// BuilderInput translates browser events into calls on this class.
import type { EditResult, Editor, SpanSplit } from '../core/editor';
import type { Design } from '../core/design';
import type { Vec2 } from '../core/geometry';
import { waterLineOf } from '../core/moods';
import { MATERIALS, type MaterialId } from '../core/materials';
import { snapPoint, snapToGrid, type SnapTarget } from '../core/snap';
import { WORDS } from '../learning/intros';
import { memberPickPx } from '../render/looks';
import { pierSelectAt, pierTapAt } from './pier-taps';
import { snapRadii, type PointerType } from './snap-radii';

export type Tool = 'build' | 'select' | 'erase';
/** How long a press on a free joint is held before Erase removes it (AC-M19-01). */
export const ERASE_HOLD_MS = 500;
const TOO_LONG = /^Max length/;
/** How long a message shows. */
export const MESSAGE_MS = 3000;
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
  message: { text: string; at: number; stays?: boolean } | null = null;
  /** What the previewed piece brings the cost to, and the other half that Mirror adds. */
  quote: { cost: number; other: [Vec2, Vec2] | null } | null = null;
  /** The start of a piece that was refused because it's too long, until the next press. */
  private refused: Vec2 | null = null;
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

  onHand: () => void = () => {};
  undoing: (on: boolean) => void = () => {};
  /** Asked after a tap places a member, with the design as it was before: true ends the chain there (the guide, AC-M19-18). */
  chainEnds: (before: Design) => boolean = () => false;

  /** True in Force Analysis's first two views: a press that doesn't drag is for a piece, also beside a joint (M23, AC-M23-65). */
  piecesFirst: () => boolean = () => false;

  /** True while wood mustn't cut the road (the guide, AC-M19-18). */
  keepRoad: () => boolean = () => false;

  private pressed: { jointId: string; start: Vec2 } | null = null;
  private tapMember: string | null = null;
  /** A press with Erase on, which ends as a click or tap, or on a free joint as a hold. */
  private erasing: { at: PointerAt; joint: string | null; since: number } | null = null;
  private beforeErase: Tool = 'build';
  /** A press in the Build tool: whether it started the placement, and whether it has moved (drag to place). */
  private buildPress: { start: Vec2; began: boolean; moved: boolean } | null = null;
  /** The press now going placed a member (a tap of a chain). A second finger takes it back (AC-M13-24). */
  private placedByPress = false;
  /** The member to split where the placement started, if it started on a span. */
  private fromSplit: SpanSplit | undefined;
  /** The member to split where the pointer is. */
  private hoverSplit: SpanSplit | undefined;
  private readonly listeners = new Set<() => void>();

  constructor(readonly editor: Editor) {
    const allowed = editor.level.materials;
    this.material = startMaterial(allowed);
    this.gridSize = openingGrid(editor.level.gridSpacing);
    editor.subscribe(() => this.dropStale());
  }

  /** How far this material reaches from your start, while the end is too far away, and after a press there (AC-M23-55). */
  get reach(): { at: Vec2; radius: number } | null {
    const at = this.refused ?? (TOO_LONG.test(this.preview?.reason ?? '') ? this.placing!.from : null);
    return at && { at, radius: MATERIALS[this.material].maxLength };
  }

  /** A finger or button that's down in the Build tool. */
  get pressing(): boolean {
    return !!this.buildPress;
  }

  private refuse(from: Vec2): void {
    this.refused = from;
    this.message = { text: `Max length ${MATERIALS[this.material].maxLength.toFixed(1)} m. ${WORDS.reach}`, at: Date.now(), stays: true };
  }

  private forget(): void {
    this.refused = null;
    if (this.message?.stays) this.message = null;
  }

  /** A new visit: the Build tool, the starting material and grid, nothing half placed, and nothing selected (AC-M13-06, AC-M19-04). */
  newVisit(): void {
    this.held = null;
    this.tool = 'build';
    this.material = startMaterial(this.editor.level.materials);
    this.gridSize = openingGrid(this.editor.level.gridSpacing);
    this.cancelPlacement();
    this.drag = null;
    this.pressed = null;
    this.tapMember = null;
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

  /** Choosing Erase while it's on goes back to the tool before it (AC-M19-02). */
  setTool(tool: Tool): void {
    if (tool === 'erase') {
      if (this.tool === 'erase') tool = this.beforeErase;
      else this.beforeErase = this.tool;
    }
    this.held = null; // a tool you pick stays: Force Analysis hands nothing back over it
    this.tool = tool;
    this.cancelPlacement();
    this.drag = null;
    this.pressed = null;
    this.tapMember = null;
    if (tool === 'build') this.selection = null;
    this.emit();
  }

  /** The tool Force Analysis took over from, to hand back when it closes. */
  private held: Tool | null = null;

  /** Force Analysis opening or closing (AC-M19-13): Erase, and Build by touch, give way to Select until it closes. */
  inspect(open: boolean): void {
    if (open) {
      // It opens with nothing picked, so a material there can't change a piece you no longer see picked (AC-M23-64, 81).
      if (this.selection?.kind === 'member') this.selection = null;
      const was = this.tool;
      if (was !== 'erase' && !(was === 'build' && this.pointerType !== 'mouse')) return;
      this.setTool('select');
      this.held = was;
    } else if (this.held) {
      const back = this.held;
      // Back through the tool before Erase, so that Escape still returns there.
      if (back === 'erase') this.setTool(this.beforeErase);
      this.setTool(back);
    }
  }

  /** Choose the build material; with a member selected, also change that member. */
  setMaterial(id: MaterialId): void {
    if (!this.editor.level.materials.includes(id)) return;
    if (this.tool === 'erase' || (this.tool === 'select' && this.selection?.kind !== 'member')) this.setTool('build');
    this.material = id;
    if (this.fromSplit && this.keepRoad()) this.cancelPlacement(); // a start on the road, picked before Wood was
    if (this.tool === 'select' && this.selection?.kind === 'member') {
      this.report(this.editor.setMemberMaterial(this.selection.id, id));
    }
    if (this.refused) this.refuse(this.refused);
    this.repreview();
    this.emit();
  }

  setGrid(size: number): void {
    this.gridSize = size;
    this.emit();
  }

  cycleGrid(): void {
    const i = GRID_SIZES.indexOf(this.gridSize as (typeof GRID_SIZES)[number]);
    this.setGrid(GRID_SIZES[(i + 1) % GRID_SIZES.length]);
  }

  toggleMirror(): void {
    this.editor.mirror = !this.editor.mirror;
    this.repreview();
    this.emit();
  }

  undo(): void {
    this.undoing(true);
    this.cancelPlacement();
    this.editor.undo();
    this.emit();
    this.undoing(false);
  }

  redo(): void {
    this.cancelPlacement();
    this.editor.redo();
  }

  layRoad(): void {
    this.report(this.editor.layRoad());
    this.emit();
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

  /** A click or tap with Erase (AC-M19-01): removes the member there, else sells the pier there, and says which. */
  eraseAt(world: Vec2, pxToWorld: number): Selection | null {
    const t = this.eraseTarget(world, pxToWorld);
    if (t?.kind === 'member') this.report(this.editor.deleteMember(t.id));
    else if (t) this.sellPier(t.id);
    return t;
  }

  /** The long press with Erase: removes the free joint there with its members. */
  eraseJointAt(world: Vec2, pxToWorld: number): Selection | null {
    const id = this.freeJointAt(world, pxToWorld);
    if (!id) return null;
    this.report(this.editor.deleteJoint(id));
    return { kind: 'joint', id };
  }

  /** The joint being held with Erase, and how much of the hold has passed (0 to 1). */
  get hold(): { jointId: string; progress: number } | null {
    const e = this.erasing;
    return e?.joint ? { jointId: e.joint, progress: Math.min(1, (Date.now() - e.since) / ERASE_HOLD_MS) } : null;
  }

  /** What Erase would remove now, for drawing: the held joint, else what a click under the mouse would; each with its members. */
  eraseIds(): Set<string> {
    const ids = new Set<string>();
    if (this.tool !== 'erase') return ids;
    const joint = this.erasing?.joint;
    const p = this.pointer;
    const t: Selection | null = joint ? { kind: 'joint', id: joint } : p && p.pointerType !== 'touch' ? this.eraseTarget(p.world, p.pxToWorld) : null;
    if (!t) return ids;
    ids.add(t.id);
    if (t.kind !== 'member') for (const m of this.editor.design.members) if (m.a === t.id || m.b === t.id) ids.add(m.id);
    return ids;
  }

  /** Joints are no target (a short piece stays reachable at its ends), but an anchor is left alone. */
  private eraseTarget(world: Vec2, pxToWorld: number): Selection | null {
    if (this.editor.jointNear(world, snapRadii(this.pointerType).joint * pxToWorld)?.anchor) return null;
    const member = this.editor.memberNear(world, this.pickRadius(pxToWorld, this.pointerType));
    if (member) return { kind: 'member', id: member };
    const pier = this.pierSelectAt(world, pxToWorld);
    return pier ? { kind: 'pier', id: pier } : null;
  }

  private freeJointAt(world: Vec2, pxToWorld: number): string | null {
    const j = this.editor.jointNear(world, snapRadii(this.pointerType).joint * pxToWorld);
    return j && !j.anchor ? j.id : null;
  }

  private eraseDown(at: PointerAt): void {
    const press = (this.erasing = { at, joint: this.freeJointAt(at.world, at.pxToWorld), since: Date.now() });
    if (!press.joint) return;
    setTimeout(() => {
      if (this.erasing !== press) return; // let go, moved or cancelled
      this.erasing = null;
      this.eraseJointAt(at.world, at.pxToWorld);
      this.emit();
    }, ERASE_HOLD_MS);
  }

  private pierSelectAt(world: Vec2, pxToWorld: number): string | null {
    return pierSelectAt(this.editor.level, (id) => this.editor.isPierBought(id), world, pxToWorld, waterLineOf(this.editor.level));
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

  /** Esc: leave Erase; else cancel a drag, then a placement, then the selection. */
  cancel(): void {
    this.tapMember = null;
    if (this.tool === 'erase') {
      this.setTool('erase');
      return;
    }
    if (this.drag || this.pressed) {
      this.drag = null;
      this.pressed = null;
    } else if (this.placing) {
      this.cancelPlacement();
    } else if (this.refused) {
      this.forget();
    } else {
      this.selection = null;
    }
    this.emit();
  }

  // ---- pointer ----

  pointerDown(at: PointerAt): void {
    this.tapMember = null;
    this.pointerType = at.pointerType ?? 'mouse';
    this.placedByPress = false;
    this.forget();
    if (this.tool === 'build') this.buildDown(at);
    else if (this.tool === 'select') this.selectDown(at);
    else this.eraseDown(at);
    this.emit();
  }

  pointerMove(at: PointerAt): void {
    const { world, pxToWorld } = at;
    const type = (this.pointerType = at.pointerType ?? 'mouse');
    this.pointer = { ...at };
    // Moving past the drag threshold: no click and no hold (no drag-erasing).
    const e = this.erasing;
    if (e && Math.hypot(world.x - e.at.world.x, world.y - e.at.world.y) > dragThreshold(type) * pxToWorld) this.erasing = null;
    if (this.tool === 'build') {
      const snapped = this.snap(world, pxToWorld, type);
      this.hover = snapped.point;
      this.snapTarget = snapped.target;
      this.hoverSplit = snapped.split;
      this.repreview();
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
    if (!this.drag && this.tapMember && this.piecesFirst()) this.selection = { kind: 'member', id: this.tapMember };
    this.tapMember = null;
    if (this.drag) {
      const { jointId, to } = this.drag;
      this.drag = null;
      this.report(this.editor.moveJoint(jointId, to));
    }
    this.pressed = null;
    this.placedByPress = false;
    const e = this.erasing;
    this.erasing = null;
    if (e) this.eraseAt(e.at.world, e.at.pxToWorld);
    // Drag to place (AC-M12-01): a press that started a placement and moved places on release.
    const press = this.buildPress;
    this.buildPress = null;
    if (press?.began && press.moved && this.placing && this.pointer) {
      const end = this.snap(this.pointer.world, this.pointer.pxToWorld, this.pointer.pointerType ?? 'mouse');
      const { from } = this.placing;
      const r = this.place(end);
      this.cancelPlacement();
      this.reportPiece(r, from); // placed, or not allowed: either way nothing is left half done (AC-M12-07)
    }
    this.emit();
  }

  /** A second finger landed: drop any placement or drag in progress, editing nothing (AC-M12-12). */
  abort(): void {
    this.tapMember = null;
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
    // build area, and on the tag: a press inside the build area starts a member. With a piece started, a pier you haven't bought is
    // still bought, and the piece is put down (AC-M23-29).
    const slot = p.target?.kind !== 'joint' ? this.pierTapAt(world, pxToWorld, !!onTags) : null;
    if (slot && !(this.placing && this.editor.isPierBought(slot))) {
      this.cancelPlacement();
      if (this.editor.isPierBought(slot)) {
        this.sellPier(slot);
        return;
      }
      const attached = this.editor.jointsAtPierTop(slot).length;
      const r = this.editor.buyPier(slot);
      this.report(r);
      // Your joints at the pier's top are attached to it when you buy it (AC-M13-08); with none there, what to do next (AC-M23-07).
      if (r.ok) this.flash(!attached ? WORDS.pierBought : attached === 1 ? 'Pier bought. Your joint at its top is now attached to it.' : 'Pier bought. Your joints at its top are now attached to it.');
      return;
    }
    if (!this.placing) {
      const reason = this.editor.pointRefusal(p.point);
      if (reason) {
        this.flash(reason);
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
    const before = this.editor.design;
    const r = this.place(p);
    if (r.ok) {
      this.placedByPress = true;
      if (this.chainEnds(before)) return this.cancelPlacement();
      // The next member starts where this one ended (AC-M13-07).
      this.placing = { from: p.point };
      this.chain = { ...p.point };
      this.preview = null;
      this.fromSplit = this.hoverSplit = undefined;
    } else this.reportPiece(r, this.placing.from);
  }

  /** The slot whose Build-tool tap area (AC-M16-11) holds p. */
  private pierTapAt(p: Vec2, pxToWorld: number, onTags: boolean): string | null {
    const level = this.editor.level;
    return level.pierSlots?.length ? pierTapAt(level, onTags ? waterLineOf(level) : null, p, pxToWorld, (id) => this.editor.isPierBought(id)) : null;
  }

  /** Add the member from the placement start to `end`, splitting members where either end is on a span. */
  private place(end: Snapped): EditResult {
    const r = this.editor.addMember(this.placing!.from, end.point, this.material, this.splits(end.split), this.keepRoad());
    if (r.ok) this.onHand();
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
      if (this.piecesFirst()) this.tapMember = this.editor.memberNear(world, this.pickRadius(pxToWorld, pointerType));
      return;
    }
    const member = this.editor.memberNear(world, this.pickRadius(pxToWorld, pointerType));
    if (member) {
      this.selection = { kind: 'member', id: member };
      return;
    }
    // On a bought pier, away from any joint or member: select the pier (AC-M9-24, AC-M16-11). An unbought slot isn't selectable.
    const pier = this.pierSelectAt(world, pxToWorld);
    this.selection = pier ? { kind: 'pier', id: pier } : null;
  }

  private snap(world: Vec2, pxToWorld: number, type: PointerType = 'mouse'): Snapped {
    const s = this.aim(world, pxToWorld, type);
    const end = s.target?.kind !== 'joint' && this.keepRoad() ? this.editor.roadEnd(s.point, world) : null;
    return end ? { point: end.point, target: { kind: 'joint', id: end.id } } : s;
  }

  /**
   * Snap to your own joint or anchor, else a member's span (AC-M12-04), else a joint of the solution guide (AC-M8-14),
   * else the grid. A guide joint makes a new joint exactly there, unless it lies on a member's span, which is split there.
   */
  private aim(world: Vec2, pxToWorld: number, type: PointerType): Snapped {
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

  private splits(end?: SpanSplit): SpanSplit[] {
    return [this.fromSplit, end].filter((s): s is SpanSplit => !!s);
  }

  /** The preview again, as something it depends on has changed. */
  private repreview(): void {
    if (!this.placing || !this.hover) return;
    const to = this.hover;
    const r = this.editor.plan(this.placing.from, to, this.material, this.splits(this.hoverSplit), this.keepRoad());
    const bad = typeof r === 'string';
    this.quote = bad ? null : r;
    this.preview = { to, valid: !bad, ...(bad && { reason: r }) };
  }

  /** Why a piece wasn't placed; for one that's too long, what to do next, with the circle (AC-M23-55). */
  private reportPiece(r: EditResult, from: Vec2): void {
    if (TOO_LONG.test(r.reason ?? '')) this.refuse(from);
    else this.report(r);
  }

  private cancelPlacement(): void {
    this.forget();
    this.placing = null;
    this.chain = null;
    this.preview = null;
    this.fromSplit = undefined;
    this.erasing = null; // and a press with Erase on (a tool change, undo, a second finger)
  }

  /** Show a message to the player (the message area). */
  say(text: string): void {
    this.flash(text);
    this.emit();
  }

  /** A message is showing. */
  get telling(): boolean {
    return !!this.message && (!!this.message.stays || Date.now() - this.message.at < MESSAGE_MS);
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
    this.repreview();
    this.emit();
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }
}
