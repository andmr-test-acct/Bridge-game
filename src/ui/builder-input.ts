// Browser events → Builder actions. Left button only; right/middle buttons and
// Space + left drag belong to the camera (CameraInput).
import type { Game } from '../game';
import type { Camera } from '../render/camera';
import type { InputTarget } from './input';

type PointerLike = Event & { button?: number; pointerId?: number; clientX?: number; clientY?: number };
type KeyLike = Event & { key?: string; code?: string; ctrlKey?: boolean; metaKey?: boolean; shiftKey?: boolean; repeat?: boolean };

export class BuilderInput {
  private spaceHeld = false;
  private leftDown = false;
  private readonly listeners: [EventTarget, string, EventListener][] = [];

  constructor(
    private readonly target: InputTarget,
    keys: EventTarget,
    private readonly game: Game,
    private readonly camera: Camera,
  ) {
    this.listen(target, 'pointerdown', (e) => this.onDown(e as PointerLike));
    this.listen(target, 'pointermove', (e) => {
      if (!this.game.test) this.game.builder.pointerMove(this.at(e as PointerLike));
    });
    this.listen(target, 'pointerup', (e) => this.onUp(e as PointerLike));
    this.listen(target, 'pointercancel', (e) => this.onUp(e as PointerLike));
    this.listen(target, 'pointerleave', () => this.game.builder.pointerLeave());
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

  private at(e: PointerLike) {
    const r = this.target.getBoundingClientRect();
    const screen = { x: (e.clientX ?? 0) - r.left, y: (e.clientY ?? 0) - r.top };
    return { world: this.camera.screenToWorld(screen), pxToWorld: 1 / this.camera.zoom };
  }

  private onDown(e: PointerLike): void {
    if (e.button !== 0 || this.spaceHeld || this.game.test) return;
    this.leftDown = true;
    this.target.setPointerCapture?.(e.pointerId ?? 0);
    this.game.builder.pointerDown(this.at(e));
  }

  private onUp(e: PointerLike): void {
    if (!this.leftDown) return;
    this.leftDown = false;
    this.target.releasePointerCapture?.(e.pointerId ?? 0);
    this.game.builder.pointerUp();
  }

  private onKey(e: KeyLike, down: boolean): void {
    if (e.code === 'Space') {
      this.spaceHeld = down;
      return;
    }
    if (!down) return;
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
    } else if (key === 'delete' || key === 'backspace') {
      b.deleteSelection();
    } else if (key === 'b') {
      b.setTool('build');
    } else if (key === 'v') {
      b.setTool('select');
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

  /** Test mode keys: P pause / play, S slow motion, Esc reset to building. */
  private onTestKey(e: KeyLike): void {
    const session = this.game.test!;
    const key = (e.key ?? '').toLowerCase();
    if (e.ctrlKey || e.metaKey) return;
    if (key === 'p') session.togglePause();
    else if (key === 's') session.slowMotion();
    else if (key === 'escape') this.game.resetTest();
    else return;
    e.preventDefault();
  }
}
