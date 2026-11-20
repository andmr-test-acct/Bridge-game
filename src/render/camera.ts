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
