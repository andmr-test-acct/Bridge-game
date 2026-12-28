// The pictures on the level cards (M20c2, AC-M20-13): empty scenes and earned world cards (AC-M18-64).
// Cached until the card changes, one per animation frame, and only while the level selection shows.
import type { LevelSpec } from '../core/level';
import { ALL_LEVELS } from '../levels/packs';
import { Camera } from '../render/camera';
import { sceneryFacts, sceneryOf } from '../render/scenery';
import { drawScenery } from '../render/scenery-draw';

/** Drawn as if on a 640 px wide screen, then shrunk, so ridges, clouds and props keep their proportions. */
const VIRTUAL = 640;
const WIDTH = 204;
const HEIGHT = 80;

/** Where the picture looks: one scale up to a 16 m gap, so a wider gap looks wider; the water line (or 6 m down a canyon) near the bottom. */
export function pictureView(start: number, end: number, lineY: number, height: number): { zoom: number; center: { x: number; y: number } } {
  const zoom = VIRTUAL / Math.max(24, end - start + 8);
  const bottom = Math.max(lineY - 0.5, -6);
  return { zoom, center: { x: (start + end) / 2, y: bottom + height / 2 / zoom } };
}

function draw(canvas: HTMLCanvasElement, level: LevelSpec): void {
  const dpr = Math.max(2, window.devicePixelRatio || 1);
  canvas.width = WIDTH * dpr;
  canvas.height = HEIGHT * dpr;
  const height = (VIRTUAL * HEIGHT) / WIDTH;
  const camera = new Camera({ viewport: { width: VIRTUAL, height } });
  const start = level.road?.start.x ?? level.buildArea.minX;
  const end = level.road?.end.x ?? level.buildArea.maxX;
  camera.setView(pictureView(start, end, sceneryFacts(level).floor.lineY, height));
  // The outer banks run on past the picture's edges (a short level's banks end 6 m out).
  const far = Math.max(...level.terrain.banks.flatMap((b) => b.polygon.map((p) => p.x)));
  const wide = { ...level, terrain: { banks: level.terrain.banks.map((b) => ({ ...b, polygon: b.polygon.map((p) => ({ x: p.x <= start - 6 ? p.x - 20 : p.x === far ? p.x + 20 : p.x, y: p.y })) })) } };
  const scenery = sceneryOf(level, camera, { look: 'test', clock: 0, reducedMotion: true, gridSize: 1, coarsePointer: false });
  drawScenery(canvas.getContext('2d')!, camera, wide, scenery, canvas.width / VIRTUAL, { record: false });
}

/** What was drawn since the page loaded, for the test hook; not kept in the game itself. */
export const pictureLog = { drawn: [] as string[], ms: [] as number[], maxPerFrame: 0, frame: -1, inFrame: 0 };

const canvases = new Map<string, HTMLCanvasElement>();
const done = new Set<string>();
const drawings = new Map<string, HTMLImageElement>();
const crop: Record<string, number> = { 'stone-arch': 38, 'tied-arch': 32, 'steel-arch': 28 };
let queue: string[] = [];
let waiting = 0;

/** The one canvas of a level's picture: it's drawn once and moved between cards as they're made again. */
export function pictureOf(levelId: string, earned = false): HTMLCanvasElement {
  let c = canvases.get(levelId);
  if (!c) {
    c = document.createElement('canvas');
    c.setAttribute('data-testid', 'level-picture');
    c.setAttribute('aria-hidden', 'true');
    canvases.set(levelId, c);
  }
  // A pass (including one with help) or a progress reset can change an existing tile.
  if (drawings.has(levelId) !== earned) {
    const svg = earned && ALL_LEVELS.find(l => l.id === levelId)?.card?.picture;
    done.delete(levelId);
    if (svg) {
      const image = new Image();
      image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      drawings.set(levelId, image);
      c.style.objectPosition = `50% ${crop[levelId] ?? 50}%`;
    } else {
      drawings.delete(levelId);
      c.getContext('2d')!.clearRect(0, 0, c.width, c.height);
      c.style.objectPosition = '';
    }
  }
  return c;
}

function step(now: number): void {
  const id = queue.shift()!;
  const t0 = performance.now();
  const image = drawings.get(id);
  if (image && !image.complete) {
    queue.push(id);
    waiting = requestAnimationFrame(step);
    return;
  }
  const canvas = canvases.get(id) ?? pictureOf(id);
  if (image?.naturalWidth) {
    // Keep the original 200 × 120 proportions at double resolution. CSS cover crops the frame.
    canvas.width = 400;
    canvas.height = 240;
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  } else draw(canvas, ALL_LEVELS.find((l) => l.id === id)!);
  done.add(id);
  if (typeof __BRIDGE_TEST_HOOK__ === 'undefined' || __BRIDGE_TEST_HOOK__) {
    pictureLog.drawn.push(id);
    pictureLog.ms.push(performance.now() - t0);
    pictureLog.inFrame = now === pictureLog.frame ? pictureLog.inFrame + 1 : 1;
    pictureLog.frame = now;
    pictureLog.maxPerFrame = Math.max(pictureLog.maxPerFrame, pictureLog.inFrame);
  }
  waiting = queue.length ? requestAnimationFrame(step) : 0;
}

/** Draw the pictures of these levels that aren't drawn yet, one a frame; an empty list stops. */
export function drawPictures(levelIds: readonly string[]): void {
  queue = levelIds.filter((id) => !done.has(id));
  if (queue.length && !waiting) waiting = requestAnimationFrame(step);
  if (!queue.length && waiting) {
    cancelAnimationFrame(waiting);
    waiting = 0;
  }
}
