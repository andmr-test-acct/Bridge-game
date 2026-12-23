// Mock-up only (M20c): the level pictures and icons come from the game's own code, so they show what the build would draw.
import { Camera } from '../../../../src/render/camera';
import { drawScenery } from '../../../../src/render/scenery-draw';
import { sceneryFacts, sceneryOf } from '../../../../src/render/scenery';
import type { LevelSpec } from '../../../../src/core/level';
export { applyChrome, icon, starSvg } from '../../../../src/ui/chrome';

/** Drawn as if on a 640 px wide screen, then shrunk, so ridges, clouds and props keep their proportions. */
const VIRTUAL = 640;
export function picture(canvas: HTMLCanvasElement, level: LevelSpec, width: number, height: number, dpr: number): void {
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const h = (VIRTUAL * height) / width;
  const camera = new Camera({ viewport: { width: VIRTUAL, height: h } });
  const { start, end } = level.road!;
  // One scale for every level up to 16 m, so a wider gap looks wider; the water line (or 5 m down a canyon) near the bottom edge.
  const zoom = VIRTUAL / Math.max(24, end.x - start.x + 8);
  const bottom = Math.max(sceneryFacts(level).floor.lineY - 0.5, -6);
  camera.setView({ zoom, center: { x: (start.x + end.x) / 2, y: bottom + h / 2 / zoom } });
  // The outer banks run on past the picture's edges (the short levels' banks end 6 m out).
  const far = Math.max(...level.terrain.banks.flatMap((b) => b.polygon.map((p) => p.x)));
  const wide = { ...level, terrain: { banks: level.terrain.banks.map((b) => ({ ...b, polygon: b.polygon.map((p) => ({ x: p.x <= start.x - 6 ? p.x - 20 : p.x === far ? p.x + 20 : p.x, y: p.y })) })) } } as LevelSpec;
  drawScenery(canvas.getContext('2d')!, camera, wide, sceneryOf(level, camera, { look: 'test', clock: 0, reducedMotion: true, gridSize: 1, coarsePointer: false }), canvas.width / VIRTUAL, { record: false });
}
