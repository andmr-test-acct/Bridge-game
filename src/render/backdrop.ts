// The original drawings are embedded as text; give their artwork a wider viewBox, then load once as images.
import brooklyn from './backdrops/brooklyn.svg?raw';
import stone from './backdrops/brooklyn-towers.svg?raw';
import seaLink from './backdrops/sea-link.svg?raw';
import goldenGate from './backdrops/golden-gate.svg?raw';
import redTowers from './backdrops/golden-gate-towers.svg?raw';
import type { Camera } from './camera';

export type Backdrop = 'sydney' | 'brooklyn' | 'sea-link' | 'golden-gate';
type City = Exclude<Backdrop, 'sydney'>;
type Frame = [x: number, y: number, width: number, height: number];
/** Each drawing: the area of it that is drawn, and the drawing point at world (0, 0); 50 units are a metre. */
const places = {
  brooklyn: { frame: [-800, -800, 4000, 2100], origin: [400, 700] },
  stone: { frame: [700, 270, 1000, 615], origin: [400, 700] },
  'sea-link': { frame: [-800, -800, 3800, 2100], origin: [450, 600] },
  // Not -900 to 3300: the hills have a dark outline there, which the stretched edge would draw across the horizon.
  'golden-gate': { frame: [-880, -800, 4160, 2100], origin: [300, 600] },
  'red-towers': { frame: [640, 215, 1760, 795], origin: [400, 700] },
} satisfies Record<string, { frame: Frame; origin: [number, number] }>;
const texts = { brooklyn, 'sea-link': seaLink, stone, 'golden-gate': goldenGate, 'red-towers': redTowers };
/** Above and below a city's drawing: its sky, and where the water starts. */
const cities: Record<City, { sky: string; shore: number }> = {
  brooklyn: { sky: '#508ac2', shore: -3.6 },
  'sea-link': { sky: '#786493', shore: -5.6 },
  'golden-gate': { sky: '#4078aa', shore: -5.6 },
};
type Art = keyof typeof places;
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
    const [x, y, w, h] = places[art].frame;
    const text = texts[art].replace(/<svg[^>]*>/, root => root.replace(/\s(width|height|viewBox)="[^"]*"/g, '')
      .replace('<svg', `<svg width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}"`));
    img.onload = () => listeners.forEach(fn => fn());
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text);
  }
  if (img.complete && img.naturalWidth) return img;
}

/** Drawing coordinates to screen. */
export function backdropRect(camera: Camera, art: Art): Frame {
  const { frame: [x, y, w, h], origin: [left, road] } = places[art];
  const p = camera.worldToScreen({ x: (x - left) / 50, y: (road - y) / 50 });
  return [p.x, p.y, w * camera.zoom / 50, h * camera.zoom / 50];
}

export function drawCity(ctx: CanvasRenderingContext2D, camera: Camera, city: City): void {
  const [x, y, w, h] = backdropRect(camera, city);
  const { width, height } = camera.viewport;
  const shore = camera.worldToScreen({ x: 0, y: cities[city].shore }).y;
  // Full canvas fallback, and the colors above and below the drawing even at the widest zoom.
  ctx.fillStyle = cities[city].sky;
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

/** A city's own towers, drawn over the banks and behind the pieces, in place of the gray columns. False without them. */
export function drawCityTowers(ctx: CanvasRenderingContext2D, camera: Camera, city: Backdrop | undefined): boolean {
  const art = city === 'brooklyn' ? 'stone' : city === 'golden-gate' ? 'red-towers' : null;
  const img = art && imageOf(art);
  if (!img) return false;
  ctx.drawImage(img, ...backdropRect(camera, art));
  return true;
}
