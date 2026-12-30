// Mouse/keyboard input for the camera: pan (right/middle drag, Space + left drag,
// sideways wheel / trackpad swipes, arrow keys) and zoom (wheel or trackpad pinch,
// anchored at the cursor; + and - around the centre). See AC-M2-07, AC-M2-08,
// AC-M12-10 and AC-M12-11. Touch gestures are handled in BuilderInput.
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
/** Arrow keys pan by this fraction of the visible view (AC-M12-11). */
export const KEY_PAN_FRACTION = 0.1;
/** + / - zoom by this factor around the centre of the view. */
export const KEY_ZOOM_FACTOR = 1.25;

/** Pixels for a wheel delta in any delta mode. */
function wheelPixels(delta: number, deltaMode: number): number {
  return delta * (deltaMode === 1 ? PIXELS_PER_LINE : deltaMode === 2 ? PIXELS_PER_PAGE : 1);
}

/** Zoom multiplier for one wheel event; negative deltaY zooms in. Limited to 2× per event. */
export function wheelZoomFactor(deltaY: number, deltaMode: number): number {
  const px = deltaY * (deltaMode === 1 ? PIXELS_PER_LINE : deltaMode === 2 ? PIXELS_PER_PAGE : 1);
  return Math.min(2, Math.max(0.5, Math.exp(-px * ZOOM_PER_PIXEL)));
}

type PointerLike = Event & { button?: number; pointerId?: number; clientX?: number; clientY?: number };
type WheelLike = PointerLike & { deltaX?: number; deltaY?: number; deltaMode?: number };
type KeyLike = Event & { code?: string; key?: string; ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean; target?: EventTarget | null };

export class CameraInput {
  private spaceHeld = false;
  private pan: { pointerId: number; grabbed: Vec2 } | null = null;
  private readonly listeners: [EventTarget, string, EventListener, AddEventListenerOptions?][] = [];

  constructor(
    private readonly target: InputTarget,
    private readonly keys: EventTarget,
    private readonly camera: Camera,
    private readonly onChange: () => void,
    /** Whether Space pans here; where it doesn't, it presses the focused button (B-094). */
    private readonly pans: () => boolean = () => true,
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
    if (down && this.onCameraKey(e)) return;
    if (e.code !== 'Space') return;
    this.spaceHeld = down;
    // Stop Space from scrolling or "clicking" a focused button while used for panning.
    if (down && this.pans()) e.preventDefault();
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

  /** Arrow keys pan; + / = and - zoom around the centre. True if handled. */
  private onCameraKey(e: KeyLike): boolean {
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    const t = e.target as { tagName?: string } | null;
    if (t && typeof t.tagName === 'string' && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return false;
    const { width, height } = this.camera.viewport;
    const zoom = this.camera.zoom;
    const c = this.camera.snapshot().center;
    const step = { x: (KEY_PAN_FRACTION * width) / zoom, y: (KEY_PAN_FRACTION * height) / zoom };
    const centre = { x: width / 2, y: height / 2 };
    switch (e.key) {
      case 'ArrowLeft':
        this.camera.setView({ center: { x: c.x - step.x, y: c.y } });
        break;
      case 'ArrowRight':
        this.camera.setView({ center: { x: c.x + step.x, y: c.y } });
        break;
      case 'ArrowUp':
        this.camera.setView({ center: { x: c.x, y: c.y + step.y } });
        break;
      case 'ArrowDown':
        this.camera.setView({ center: { x: c.x, y: c.y - step.y } });
        break;
      case '+':
      case '=':
        this.camera.zoomAt(centre, KEY_ZOOM_FACTOR);
        break;
      case '-':
      case '_':
        this.camera.zoomAt(centre, 1 / KEY_ZOOM_FACTOR);
        break;
      default:
        return false;
    }
    e.preventDefault();
    this.onChange();
    return true;
  }

  private onWheel(e: WheelLike): void {
    e.preventDefault();
    // Sideways scrolling (a trackpad swipe or a tilting wheel) pans (AC-M12-10).
    const dx = wheelPixels(e.deltaX ?? 0, e.deltaMode ?? 0);
    if (dx !== 0) {
      const c = this.camera.snapshot().center;
      this.camera.setView({ center: { x: c.x + dx / this.camera.zoom, y: c.y } });
      if (this.pan) this.pan.grabbed = this.camera.screenToWorld(this.local(e));
      this.onChange();
    }
    // Up/down scrolling and trackpad pinches (Ctrl + wheel) zoom around the cursor.
    const factor = wheelZoomFactor(e.deltaY ?? 0, e.deltaMode ?? 0);
    if (factor === 1) return;
    this.camera.zoomAt(this.local(e), factor);
    // Keep a grabbed point under the cursor if zooming mid-pan.
    if (this.pan) this.pan.grabbed = this.camera.screenToWorld(this.local(e));
    this.onChange();
  }
}
