// 2D camera: converts between world coordinates (metres, y up) and screen
// coordinates (CSS pixels relative to the canvas, y down).
import type { Bounds, Vec2 } from '../core/geometry';

export interface CameraOptions {
  center?: Vec2;
  /** Pixels per metre. */
  zoom?: number;
  minZoom?: number;
  maxZoom?: number;
  viewport?: { width: number; height: number };
}

export interface CameraState {
  center: Vec2;
  zoom: number;
  minZoom: number;
  maxZoom: number;
}

export class Camera {
  center: Vec2;
  zoom: number;
  readonly minZoom: number;
  readonly maxZoom: number;
  private width: number;
  private height: number;

  constructor(opts: CameraOptions = {}) {
    this.minZoom = opts.minZoom ?? 5;
    this.maxZoom = opts.maxZoom ?? 400;
    if (!(this.minZoom > 0 && this.minZoom < this.maxZoom)) {
      throw new Error(`Camera: minZoom (${this.minZoom}) must be > 0 and < maxZoom (${this.maxZoom})`);
    }
    this.center = { ...(opts.center ?? { x: 0, y: 0 }) };
    this.zoom = this.clamp(opts.zoom ?? 50);
    this.width = opts.viewport?.width ?? 1;
    this.height = opts.viewport?.height ?? 1;
  }

  setViewport(width: number, height: number): void {
    this.width = width;
    this.height = height;
  }

  get viewport(): { width: number; height: number } {
    return { width: this.width, height: this.height };
  }

  worldToScreen(p: Vec2): Vec2 {
    return {
      x: (p.x - this.center.x) * this.zoom + this.width / 2,
      y: -(p.y - this.center.y) * this.zoom + this.height / 2,
    };
  }

  screenToWorld(p: Vec2): Vec2 {
    return {
      x: (p.x - this.width / 2) / this.zoom + this.center.x,
      y: -(p.y - this.height / 2) / this.zoom + this.center.y,
    };
  }

  /** Set the centre and/or zoom directly (zoom is clamped). */
  setView(view: { center?: Vec2; zoom?: number }): void {
    if (view.center) this.center = { ...view.center };
    if (view.zoom !== undefined) this.zoom = this.clamp(view.zoom);
  }

  /** Move the camera so that `world` is drawn at `screen` (used for anchored panning). */
  keepWorldPointAt(world: Vec2, screen: Vec2): void {
    const now = this.screenToWorld(screen);
    this.center = { x: this.center.x + (world.x - now.x), y: this.center.y + (world.y - now.y) };
  }

  /** Multiply zoom by `factor` (clamped), keeping the world point under `screen` fixed. */
  zoomAt(screen: Vec2, factor: number): void {
    const anchor = this.screenToWorld(screen);
    this.zoom = this.clamp(this.zoom * factor);
    this.keepWorldPointAt(anchor, screen);
  }

  /** Centre on `b` and zoom so it fits inside the viewport with `marginPx` on every side. */
  fitBounds(b: Bounds, marginPx = 40): void {
    this.center = { x: (b.minX + b.maxX) / 2, y: (b.minY + b.maxY) / 2 };
    const w = Math.max(b.maxX - b.minX, 1e-9);
    const h = Math.max(b.maxY - b.minY, 1e-9);
    const zx = Math.max(this.width - 2 * marginPx, 1) / w;
    const zy = Math.max(this.height - 2 * marginPx, 1) / h;
    this.zoom = this.clamp(Math.min(zx, zy));
  }

  visibleBounds(): Bounds {
    const a = this.screenToWorld({ x: 0, y: this.height });
    const b = this.screenToWorld({ x: this.width, y: 0 });
    return { minX: a.x, minY: a.y, maxX: b.x, maxY: b.y };
  }

  snapshot(): CameraState {
    return { center: { ...this.center }, zoom: this.zoom, minZoom: this.minZoom, maxZoom: this.maxZoom };
  }

  private clamp(z: number): number {
    return Math.min(this.maxZoom, Math.max(this.minZoom, z));
  }
}

export interface ScreenRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The goal flag's room (M14e2, AC-M14-38): at least this many px right of the pole, and its cloth's width plus the gap. */
export const FLAG_CLEAR_PX = 30;
/** The flag's cloth is this wide in metres (0.6 m tall), never under `FLAG_MIN_CLOTH_PX` wide. */
export const FLAG_CLOTH_M = 0.9;
export const FLAG_GAP_PX = 6;
export const FLAG_MIN_CLOTH_PX = 24;

/** The flag's cloth on screen at `zoom` px per metre: 3 × 2 squares, 0.9 × 0.6 m, never under 24 × 16 px. */
export function flagClothPx(zoom: number): { width: number; height: number } {
  const width = Math.max(FLAG_MIN_CLOTH_PX, FLAG_CLOTH_M * zoom);
  return { width, height: (width * 2) / 3 };
}

export interface FrameOptions {
  /** World x of the goal flag's pole. */
  clearRightOfX?: number;
  /** The room right of the pole is `max(clearPx, clearM × zoom + gapPx)` px. */
  clearPx?: number;
  clearM?: number;
  gapPx?: number;
}

/**
 * Frame `scene` (world bounds, the scene of interest) in `free` (screen pixels, the free scene rectangle): the largest
 * zoom the camera allows at which it fits, centred in `free` (AC-M13-02). With `opts.clearRightOfX` the framed box is
 * widened on the right so the pole has room (AC-M14-38); where it already has it the camera is the plain framing, to
 * the last bit. Returns the scene's box on screen.
 */
export function frameScene(camera: Camera, scene: Bounds, free: ScreenRect, opts: FrameOptions = {}): ScreenRect {
  const w = Math.max(scene.maxX - scene.minX, 1e-9);
  const h = Math.max(scene.maxY - scene.minY, 1e-9);
  const fw = Math.max(free.width, 1);
  const fh = Math.max(free.height, 1);
  const place = (zoom: number, minX: number, maxX: number) => {
    camera.setView({ zoom });
    // Put the box's centre at the free rectangle's centre. The camera's centre is worked out from the box and the
    // rectangle alone, not from where the camera was, so framing the same scene in the same rectangle always gives the
    // same camera, to the last bit (AC-M9-17 compares it exactly after the compare view opens and closes).
    const z = camera.zoom;
    const vp = camera.viewport;
    camera.setView({
      center: {
        x: (minX + maxX) / 2 - (free.x + free.width / 2 - vp.width / 2) / z,
        y: (scene.minY + scene.maxY) / 2 + (free.y + free.height / 2 - vp.height / 2) / z,
      },
    });
  };
  const plain = Math.min(fw / w, fh / h);
  place(plain, scene.minX, scene.maxX);
  const goalX = opts.clearRightOfX;
  if (goalX !== undefined) {
    const c = opts.clearPx ?? 0;
    const m = opts.clearM ?? 0;
    const g = opts.gapPx ?? 0;
    const room = (zoom: number) => Math.max(c, m * zoom + g);
    if (free.x + free.width - camera.worldToScreen({ x: goalX, y: 0 }).x < room(camera.zoom)) {
      // The box reaches `room` px past the pole: its width is the scene's, or the pole's distance from the left plus the room.
      const d = goalX - scene.minX;
      const z = Math.max(d > 0 ? Math.min(plain, (fw - c) / d, (fw - g) / (d + m)) : plain, 1e-9);
      const used = Math.min(Math.max(z, camera.minZoom), camera.maxZoom);
      place(z, scene.minX, Math.max(scene.maxX, goalX + room(used) / used));
    }
  }
  return sceneScreenBox(camera, scene);
}

/** The scene's bounds on screen. */
export function sceneScreenBox(camera: Camera, scene: Bounds): ScreenRect {
  const a = camera.worldToScreen({ x: scene.minX, y: scene.maxY });
  const b = camera.worldToScreen({ x: scene.maxX, y: scene.minY });
  return { x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y };
}

/**
 * Zoom on `points` (world): their box, at least 4 m wide, fills about 40% of the free rectangle's width (never more than
 * half), and no more than 80% of its height, within the camera's zoom limits; the box is centred in `free` (AC-M13-17).
 */
export function frameBox(camera: Camera, points: Vec2[], free: ScreenRect): void {
  let minX = Math.min(...points.map((p) => p.x));
  let maxX = Math.max(...points.map((p) => p.x));
  const minY = Math.min(...points.map((p) => p.y));
  const maxY = Math.max(...points.map((p) => p.y));
  if (maxX - minX < 4) {
    const mid = (minX + maxX) / 2;
    [minX, maxX] = [mid - 2, mid + 2];
  }
  const w = maxX - minX;
  const h = Math.max(maxY - minY, 1e-9);
  camera.setView({ zoom: Math.min((0.4 * Math.max(free.width, 1)) / w, (0.8 * Math.max(free.height, 1)) / h) });
  const z = camera.zoom;
  const vp = camera.viewport;
  camera.setView({
    center: {
      x: (minX + maxX) / 2 - (free.x + free.width / 2 - vp.width / 2) / z,
      y: (minY + maxY) / 2 + (free.y + free.height / 2 - vp.height / 2) / z,
    },
  });
}
