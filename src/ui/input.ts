// Mouse/keyboard input for the camera: pan (right/middle drag, or Space + left
// drag) and zoom (wheel, anchored at the cursor). See AC-M2-07 and AC-M2-08.
import type { Vec2 } from '../core/geometry';
import type { Camera } from '../render/camera';

/** The parts of a canvas element that input handling needs (lets tests use a fake). */
export interface InputTarget extends EventTarget {
  getBoundingClientRect(): { left: number; top: number };
  setPointerCapture?(pointerId: number): void;
  releasePointerCapture?(pointerId: number): void;
  style: { cursor: string };
}

const PIXELS_PER_LINE = 16;
const PIXELS_PER_PAGE = 800;
const ZOOM_PER_PIXEL = 0.0015;

/** Zoom multiplier for one wheel event; negative deltaY zooms in. Limited to 2× per event. */
export function wheelZoomFactor(deltaY: number, deltaMode: number): number {
  const px = deltaY * (deltaMode === 1 ? PIXELS_PER_LINE : deltaMode === 2 ? PIXELS_PER_PAGE : 1);
  return Math.min(2, Math.max(0.5, Math.exp(-px * ZOOM_PER_PIXEL)));
}

type PointerLike = Event & { button?: number; pointerId?: number; clientX?: number; clientY?: number };
type WheelLike = PointerLike & { deltaY?: number; deltaMode?: number };
type KeyLike = Event & { code?: string; target?: EventTarget | null };

export class CameraInput {
  private spaceHeld = false;
  private pan: { pointerId: number; grabbed: Vec2 } | null = null;
  private readonly listeners: [EventTarget, string, EventListener, AddEventListenerOptions?][] = [];

  constructor(
    private readonly target: InputTarget,
    private readonly keys: EventTarget,
    private readonly camera: Camera,
    private readonly onChange: () => void,
  ) {
    this.listen(target, 'pointerdown', (e) => this.onPointerDown(e as PointerLike));
    this.listen(target, 'pointermove', (e) => this.onPointerMove(e as PointerLike));
    this.listen(target, 'pointerup', (e) => this.endPan(e as PointerLike));
    this.listen(target, 'pointercancel', (e) => this.endPan(e as PointerLike));
    // Stop the browser's middle-click auto-scroll.
    this.listen(target, 'mousedown', (e) => {
      if ((e as PointerLike).button === 1) e.preventDefault();
    });
    this.listen(target, 'contextmenu', (e) => e.preventDefault());
    this.listen(target, 'wheel', (e) => this.onWheel(e as WheelLike), { passive: false });
    this.listen(keys, 'keydown', (e) => this.onKey(e as KeyLike, true));
    this.listen(keys, 'keyup', (e) => this.onKey(e as KeyLike, false));
    this.listen(keys, 'blur', () => (this.spaceHeld = false));
  }

  dispose(): void {
    for (const [t, type, fn, opts] of this.listeners) t.removeEventListener(type, fn, opts);
    this.listeners.length = 0;
  }

  private listen(t: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions): void {
    t.addEventListener(type, fn, opts);
    this.listeners.push([t, type, fn, opts]);
  }

  private local(e: PointerLike): Vec2 {
    const r = this.target.getBoundingClientRect();
    return { x: (e.clientX ?? 0) - r.left, y: (e.clientY ?? 0) - r.top };
  }

  private onKey(e: KeyLike, down: boolean): void {
    if (e.code !== 'Space') return;
    this.spaceHeld = down;
    // Stop Space from scrolling or "clicking" a focused button while used for panning.
    if (down) e.preventDefault();
  }

  private onPointerDown(e: PointerLike): void {
    const isPanButton = e.button === 1 || e.button === 2 || (e.button === 0 && this.spaceHeld);
    if (!isPanButton || this.pan) return;
    e.preventDefault();
    const pointerId = e.pointerId ?? 0;
    this.pan = { pointerId, grabbed: this.camera.screenToWorld(this.local(e)) };
    this.target.setPointerCapture?.(pointerId);
    this.target.style.cursor = 'grabbing';
  }

  private onPointerMove(e: PointerLike): void {
    if (!this.pan || (e.pointerId ?? 0) !== this.pan.pointerId) return;
    this.camera.keepWorldPointAt(this.pan.grabbed, this.local(e));
    this.onChange();
  }

  private endPan(e: PointerLike): void {
    if (!this.pan || (e.pointerId ?? 0) !== this.pan.pointerId) return;
    this.target.releasePointerCapture?.(this.pan.pointerId);
    this.pan = null;
    this.target.style.cursor = '';
  }

  private onWheel(e: WheelLike): void {
    e.preventDefault();
    const factor = wheelZoomFactor(e.deltaY ?? 0, e.deltaMode ?? 0);
    if (factor === 1) return;
    this.camera.zoomAt(this.local(e), factor);
    // Keep a grabbed point under the cursor if zooming mid-pan.
    if (this.pan) this.pan.grabbed = this.camera.screenToWorld(this.local(e));
    this.onChange();
  }
}
