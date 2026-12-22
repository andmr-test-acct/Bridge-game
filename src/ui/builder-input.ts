// Browser events → Builder actions. Left button only; right/middle buttons and
// Space + left drag belong to the camera (CameraInput).
//
// Touch (M12): one finger builds, exactly like the left mouse button, with
// finger-sized snapping. A second finger turns the touch into a camera gesture:
// whatever the first finger was doing is dropped (AC-M12-12), and the two fingers
// pan and pinch-zoom around their midpoint (AC-M12-08, AC-M12-09) until all are lifted.
import type { Vec2 } from '../core/geometry';
import type { Game } from '../game';
import type { Camera } from '../render/camera';
import type { PointerType } from './builder';
import type { InputTarget } from './input';

type PointerLike = Event & { button?: number; pointerId?: number; clientX?: number; clientY?: number; pointerType?: string };
const pointerKind = (type: string | undefined): PointerType => (type === 'touch' || type === 'pen' ? type : 'mouse');
type KeyLike = Event & { key?: string; code?: string; ctrlKey?: boolean; metaKey?: boolean; shiftKey?: boolean; repeat?: boolean };

export class BuilderInput {
  private spaceHeld = false;
  private leftDown = false;
  /** Fingers on the canvas (screen positions), and the two-finger gesture in progress. */
  private readonly touches = new Map<number, Vec2>();
  private gesture: { world: Vec2; dist: number; zoom: number } | null = null;
  /** After a two-finger gesture, ignore the remaining fingers until all are lifted. */
  private gestureLinger = false;
  private readonly listeners: [EventTarget, string, EventListener][] = [];

  constructor(
    private readonly target: InputTarget,
    keys: EventTarget,
    private readonly game: Game,
    private readonly camera: Camera,
    private readonly onCameraChange: () => void = () => {},
  ) {
    // The last pointer used anywhere, toolbar included: Force Analysis asks by touch or by mouse (AC-M19-13).
    this.listen(keys, 'pointerdown', (e) => (this.game.builder.pointerType = pointerKind((e as PointerLike).pointerType)));
    this.listen(target, 'pointerdown', (e) => this.onDown(e as PointerLike));
    this.listen(target, 'pointermove', (e) => this.onMove(e as PointerLike));
    this.listen(target, 'pointerup', (e) => this.onUp(e as PointerLike));
    this.listen(target, 'pointercancel', (e) => {
      if (this.game.builder.tool === 'erase') this.game.builder.abort(); // a cancelled press erases nothing
      this.onUp(e as PointerLike);
    });
    this.listen(target, 'pointerleave', (e) => {
      if ((e as PointerLike).pointerType !== 'touch') this.game.builder.pointerLeave();
    });
    this.listen(keys, 'keydown', (e) => this.onKey(e as KeyLike, true));
    this.listen(keys, 'keyup', (e) => this.onKey(e as KeyLike, false));
    this.listen(keys, 'blur', () => (this.spaceHeld = false));
  }

  dispose(): void {
    for (const [t, type, fn] of this.listeners) t.removeEventListener(type, fn);
    this.listeners.length = 0;
  }

  private listen(t: EventTarget, type: string, fn: EventListener): void {
    t.addEventListener(type, fn);
    this.listeners.push([t, type, fn]);
  }

  private screen(e: PointerLike): Vec2 {
    const r = this.target.getBoundingClientRect();
    return { x: (e.clientX ?? 0) - r.left, y: (e.clientY ?? 0) - r.top };
  }

  private at(e: PointerLike) {
    return { world: this.camera.screenToWorld(this.screen(e)), pxToWorld: 1 / this.camera.zoom, pointerType: pointerKind(e.pointerType), onTags: true };
  }

  private onDown(e: PointerLike): void {
    if (e.pointerType === 'touch') {
      e.preventDefault();
      this.touches.set(e.pointerId ?? 0, this.screen(e));
      this.target.setPointerCapture?.(e.pointerId ?? 0);
      if (this.touches.size >= 2) {
        if (!this.gesture) this.startGesture();
        return;
      }
      if (this.gestureLinger) return;
    } else if (e.button !== 0 || this.spaceHeld) {
      return;
    }
    if (this.game.test || this.game.screen !== 'build' || this.game.modalOpen || this.game.compareOpen) return; // Test mode, a menu or a confirmation: no editing
    this.leftDown = true;
    this.target.setPointerCapture?.(e.pointerId ?? 0);
    this.game.builder.pointerDown(this.at(e));
  }

  private onMove(e: PointerLike): void {
    if (e.pointerType === 'touch' && this.touches.has(e.pointerId ?? 0)) {
      this.touches.set(e.pointerId ?? 0, this.screen(e));
      if (this.gesture) {
        this.moveGesture();
        return;
      }
      if (this.gestureLinger) return;
    }
    if (!this.game.test && this.game.screen === 'build') this.game.builder.pointerMove(this.at(e));
  }

  private onUp(e: PointerLike): void {
    if (e.pointerType === 'touch') {
      this.touches.delete(e.pointerId ?? 0);
      this.target.releasePointerCapture?.(e.pointerId ?? 0);
      if (this.gesture || this.gestureLinger) {
        if (this.touches.size < 2) this.gesture = null;
        this.gestureLinger = this.touches.size > 0;
        return;
      }
    }
    if (!this.leftDown) return;
    this.leftDown = false;
    this.target.releasePointerCapture?.(e.pointerId ?? 0);
    this.game.builder.pointerUp(this.at(e));
  }

  /** Two fingers: drop any edit in progress and start panning and zooming. */
  private startGesture(): void {
    if (this.leftDown) {
      this.leftDown = false;
      this.game.builder.abort();
    }
    const [a, b] = [...this.touches.values()];
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    this.gesture = { world: this.camera.screenToWorld(mid), dist: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)), zoom: this.camera.zoom };
    this.gestureLinger = true;
  }

  /** Zoom by how far apart the fingers are now, keeping the grabbed world point under their midpoint. */
  private moveGesture(): void {
    const g = this.gesture!;
    const [a, b] = [...this.touches.values()];
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const dist = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
    this.camera.setView({ zoom: (g.zoom * dist) / g.dist });
    this.camera.keepWorldPointAt(g.world, mid);
    this.onCameraChange();
  }

  private onKey(e: KeyLike, down: boolean): void {
    if (e.code === 'Space') {
      this.spaceHeld = down;
      return;
    }
    if (!down) return;
    if (this.game.screen !== 'build' || this.game.modalOpen) return;
    if (this.game.compareOpen && !this.game.test) return;
    if (this.game.test) {
      this.onTestKey(e);
      return;
    }
    const b = this.game.builder;
    const key = (e.key ?? '').toLowerCase();
    const mod = e.ctrlKey || e.metaKey;
    if (mod && key === 'z') {
      if (e.shiftKey) b.redo();
      else b.undo();
    } else if (mod && key === 'y') {
      b.redo();
    } else if (mod) {
      return; // leave other shortcuts (copy, reload…) to the browser
    } else if (key === 'escape') {
      b.cancel();
      this.game.clearFocus();
    } else if (key === 'delete' || key === 'backspace') {
      b.deleteSelection();
    } else if (key === 'b') {
      b.setTool('build');
    } else if (key === 'v') {
      b.setTool('select');
    } else if (key === 'e') {
      if (!this.game.analysis.open) b.setTool('erase');
    } else if (key === 'm') {
      b.toggleMirror();
    } else if (key === 'g') {
      b.cycleGrid();
    } else if (key === 'f') {
      this.game.analysis.toggle();
    } else if (key === 't') {
      this.game.startTest();
    } else {
      return;
    }
    e.preventDefault();
  }

  /** Test mode keys: P pause / play, S slow motion, Esc reset to building. In the replay, also , and . to step. */
  private onTestKey(e: KeyLike): void {
    const session = this.game.test!;
    const key = (e.key ?? '').toLowerCase();
    if (e.ctrlKey || e.metaKey) return;
    const replay = this.game.replay?.player;
    if (replay) {
      if (key === 'p') replay.togglePause();
      else if (key === 's') replay.slowMotion();
      else if (key === ',') replay.step(-1);
      else if (key === '.') replay.step(1);
      else return; // Esc is the result panel's (screens.ts)
      e.preventDefault();
      this.onCameraChange();
      return;
    }
    if (key === 'p') session.togglePause();
    else if (key === 's') session.slowMotion();
    else if (key === 'escape') this.game.resetTest();
    else return;
    e.preventDefault();
  }
}
