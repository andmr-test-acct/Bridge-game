// Builder UI state and behaviour: tools, material, grid, placement, selection,
// dragging and messages. Works in world coordinates and has no DOM dependency;
// BuilderInput translates browser events into calls on this class.
import type { EditResult, Editor } from '../core/editor';
import type { Vec2 } from '../core/geometry';
import type { MaterialId } from '../core/materials';
import { snapPoint, snapToGrid } from '../core/snap';

export type Tool = 'build' | 'select';
export const GRID_SIZES = [1, 0.5, 0.25] as const;

/** Screen-pixel distances, converted to world units with the current zoom. */
export const SNAP_RADIUS_PX = 12;
export const MEMBER_PICK_PX = 8;
export const DRAG_THRESHOLD_PX = 3;

export interface Selection {
  kind: 'member' | 'joint';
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
}

export class Builder {
  tool: Tool = 'build';
  material: MaterialId;
  gridSize: number = GRID_SIZES[0];
  placing: { from: Vec2 } | null = null;
  preview: Preview | null = null;
  selection: Selection | null = null;
  /** Snapped cursor position in the Build tool. */
  hover: Vec2 | null = null;
  drag: Drag | null = null;
  message: { text: string; at: number } | null = null;
  /** Raw (unsnapped) pointer position and the world size of a pixel, for hover info. */
  pointer: PointerAt | null = null;

  private pressed: { jointId: string; start: Vec2 } | null = null;
  private readonly listeners = new Set<() => void>();

  constructor(readonly editor: Editor) {
    const allowed = editor.level.materials;
    this.material = allowed.includes('wood') ? 'wood' : (allowed[0] ?? 'wood');
    editor.subscribe(() => this.dropStale());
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
      preview: this.preview ? { ...this.preview, to: { ...this.preview.to } } : null,
      selection: this.selection ? { ...this.selection } : null,
      canUndo: this.editor.canUndo,
      canRedo: this.editor.canRedo,
    };
  }

  // ---- toolbar actions ----

  setTool(tool: Tool): void {
    this.tool = tool;
    this.placing = null;
    this.preview = null;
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
    return !!s && (s.kind === 'member' || !this.editor.isAnchor(s.id));
  }

  deleteSelection(): void {
    const s = this.selection;
    if (!s) return;
    const r = s.kind === 'member' ? this.editor.deleteMember(s.id) : this.editor.deleteJoint(s.id);
    if (r.ok) this.selection = null;
    this.report(r);
    this.emit();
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

  pointerDown({ world, pxToWorld }: PointerAt): void {
    if (this.tool === 'build') this.buildDown(world, pxToWorld);
    else this.selectDown(world, pxToWorld);
    this.emit();
  }

  pointerMove({ world, pxToWorld }: PointerAt): void {
    this.pointer = { world, pxToWorld };
    if (this.tool === 'build') {
      this.hover = this.snap(world, pxToWorld);
      if (this.placing) this.updatePreview(this.hover);
    } else if (this.pressed) {
      const moved = Math.hypot(world.x - this.pressed.start.x, world.y - this.pressed.start.y);
      if (this.drag || moved > DRAG_THRESHOLD_PX * pxToWorld) {
        const to = snapToGrid(world, this.gridSize);
        const check = this.editor.validateMove(this.pressed.jointId, to);
        this.drag = { jointId: this.pressed.jointId, to, valid: check.ok, ...(check.ok ? {} : { reason: check.reason }) };
      }
    }
    this.emit();
  }

  pointerUp(): void {
    if (this.drag) {
      const { jointId, to } = this.drag;
      this.drag = null;
      this.report(this.editor.moveJoint(jointId, to));
    }
    this.pressed = null;
    this.emit();
  }

  /** The member under the raw pointer (within the pick distance), if any. */
  hoveredMember(): string | null {
    const p = this.pointer;
    return p ? this.editor.memberNear(p.world, MEMBER_PICK_PX * p.pxToWorld) : null;
  }

  pointerLeave(): void {
    this.hover = null;
    this.pointer = null;
    this.emit();
  }

  // ---- internals ----

  private buildDown(world: Vec2, pxToWorld: number): void {
    const p = this.snap(world, pxToWorld);
    if (!this.placing) {
      if (!this.editor.inBuildArea(p)) {
        this.flash('Outside the build area');
        return;
      }
      this.placing = { from: p };
      this.preview = null;
      return;
    }
    const r = this.editor.addMember(this.placing.from, p, this.material);
    if (r.ok) this.cancelPlacement();
    else this.report(r);
  }

  private selectDown(world: Vec2, pxToWorld: number): void {
    const joint = this.editor.jointNear(world, SNAP_RADIUS_PX * pxToWorld);
    if (joint) {
      this.selection = { kind: 'joint', id: joint.id };
      this.pressed = joint.anchor ? null : { jointId: joint.id, start: world };
      return;
    }
    const member = this.editor.memberNear(world, MEMBER_PICK_PX * pxToWorld);
    this.selection = member ? { kind: 'member', id: member } : null;
  }

  private snap(world: Vec2, pxToWorld: number): Vec2 {
    return snapPoint(world, this.gridSize, this.editor.snapTargets(), SNAP_RADIUS_PX * pxToWorld).point;
  }

  private updatePreview(to: Vec2): void {
    if (!this.placing) return;
    const r = this.editor.validateMember(this.placing.from, to, this.material);
    this.preview = { to, valid: r.ok, ...(r.ok ? {} : { reason: r.reason }) };
  }

  private cancelPlacement(): void {
    this.placing = null;
    this.preview = null;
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
        s.kind === 'member' ? d.members.some((m) => m.id === s.id) : this.editor.isAnchor(s.id) || d.joints.some((j) => j.id === s.id);
      if (!exists) this.selection = null;
    }
    if (this.placing && this.hover) this.updatePreview(this.hover);
    this.emit();
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }
}
