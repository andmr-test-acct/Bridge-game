// The original drawings are embedded as text; give their artwork a wider viewBox, then load once as images.
import brooklyn from './backdrops/brooklyn.svg?raw';
import stone from './backdrops/brooklyn-towers.svg?raw';
import seaLink from './backdrops/sea-link.svg?raw';
import type { Camera } from './camera';

export type Backdrop = 'sydney' | 'brooklyn' | 'sea-link';
type City = Exclude<Backdrop, 'sydney'>;
type Frame = [x: number, y: number, width: number, height: number];
const frames = { brooklyn: [-800, -800, 4000, 2100], 'sea-link': [-800, -800, 3800, 2100], stone: [700, 270, 1000, 615] } satisfies Record<string, Frame>;
const texts = { brooklyn, 'sea-link': seaLink, stone };
type Art = keyof typeof frames;
const images = new Map<Art, HTMLImageElement>();
const listeners = new Set<() => void>();

/** Invalidate the cached scenery once the asynchronous image becomes available (also in reduced motion). */
export function onBackdropReady(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function imageOf(art: Art): HTMLImageElement | undefined {
  if (typeof Image === 'undefined') return;
  let img = images.get(art);
  if (!img) {
    img = new Image();
    images.set(art, img);
    const [x, y, w, h] = frames[art];
    const text = texts[art].replace(/<svg[^>]*>/, root => root.replace(/\s(width|height|viewBox)="[^"]*"/g, '')
      .replace('<svg', `<svg width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}"`));
    img.onload = () => listeners.forEach(fn => fn());
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text);
  }
  if (img.complete && img.naturalWidth) return img;
}

/** Drawing coordinates to screen, with 50 units per metre; Mumbai uses its own left road anchor. */
export function backdropRect(camera: Camera, art: Art): Frame {
  const [x, y, w, h] = frames[art];
  const [left, road] = art === 'sea-link' ? [450, 600] : [400, 700];
  const p = camera.worldToScreen({ x: (x - left) / 50, y: (road - y) / 50 });
  return [p.x, p.y, w * camera.zoom / 50, h * camera.zoom / 50];
}

export function drawCity(ctx: CanvasRenderingContext2D, camera: Camera, city: City): void {
  const [x, y, w, h] = backdropRect(camera, city);
  const { width, height } = camera.viewport;
  const shore = camera.worldToScreen({ x: 0, y: city === 'sea-link' ? -5.6 : -3.6 }).y;
  // Full canvas fallback, and the colors above and below the drawing even at the widest zoom.
  ctx.fillStyle = city === 'brooklyn' ? '#508ac2' : '#786493';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#34366a';
  ctx.fillRect(0, Math.max(0, shore), width, Math.max(0, height - Math.max(0, shore)));
  const img = imageOf(city);
  if (!img) return;
  const iw = img.naturalWidth, ih = img.naturalHeight;
  // Continue the drawing's edge colors horizontally; the same image is reused while panning and zooming.
  if (x > 0) ctx.drawImage(img, 0, 0, 1, ih, 0, y, x, h);
  if (x + w < width) ctx.drawImage(img, iw - 1, 0, 1, ih, x + w, y, width - x - w, h);
  ctx.drawImage(img, x, y, w, h);
}

/** The stone towers are transparent and sit behind the pieces, not behind the banks. */
export function drawBrooklynTowers(ctx: CanvasRenderingContext2D, camera: Camera): boolean {
  const img = imageOf('stone');
  if (!img) return false;
  ctx.drawImage(img, ...backdropRect(camera, 'stone'));
  return true;
}
