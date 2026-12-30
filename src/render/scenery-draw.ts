// Draws the scenery behind the bridge (M14c): sky, sun and clouds, two parallax ridges, terrain, floor and water, Force Analysis's wash
// and the grid. What it draws comes from `sceneryOf` (scenery.ts); the hook reads the same numbers (AC-M14-19 to 24).
import { drawShipChannel } from './ship-channel';
import { drawGivenTowers } from './given-towers';
import { drawSeaLinkPiers } from './sea-link-piers';
import { drawHarbour, drawTowers } from './harbour';
import { drawCity, drawBrooklynTowers } from './backdrop';
import type { Vec2 } from '../core/geometry';
import type { LevelSpec } from '../core/level';
import type { Camera } from './camera';
import { INK, mix } from './looks';
import { bridgeBand, MOODS, type Mood } from '../core/moods';
import { CLOUD_MARGIN, type BedFacet, type Prop, type Scenery } from './scenery';
import { drawnBanks } from './scene-of-interest';
import type { SceneryLayers } from './scenery-cache';

/** The layers drawn on the main canvas in the last frame, in order (read by getDrawOrder). */
let lastLayers: string[] = [];
export const getSceneryLayers = (): string[] => [...lastLayers];
let lastScenery: Scenery | null = null;
export const getLastScenery = (): Scenery | null => lastScenery;

/** A repeatable number in [0, 1) from an integer seed (the scenery must look the same every frame). */
const hash = (n: number): number => {
  const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return v - Math.floor(v);
};

const poly = (ctx: CanvasRenderingContext2D, pts: Vec2[]): void => {
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
};

export interface DrawSceneryOptions {
  /** Record the layers and the frame for the test hook: true for the main canvas, false for the compare view's panes. */
  record?: boolean;
  /** Draw `back` and `front` from these cached layers (M14d) instead of drawing them live. */
  cache?: SceneryLayers | null;
  /** The banks and props are drawn through this camera, live: the ground moves in a replayed earthquake (S3). */
  ground?: Camera;
}

/** What is drawn before the water: sky and sun, the two ridges, the horizon trees, the floor's bed and the gorge's far wall. */
export function drawBackLayer(ctx: CanvasRenderingContext2D, camera: Camera, s: Scenery): void {
  const { width, height } = camera.viewport;
  const mood = MOODS[s.mood.id];
  const band = bridgeBand(mood);
  if (s.backdrop && s.backdrop !== 'sydney') return drawCity(ctx, camera, s.backdrop);
  drawSky(ctx, s, width, height);
  if (s.backdrop === 'sydney') return drawHarbour(ctx, camera);
  drawRidge(ctx, s, width, height, camera.zoom, { origin: s.parallax.far, base: 120, amp: 60, colour: band.washedFar, seed: 1, snow: mood.snowcaps });
  drawRidge(ctx, s, width, height, camera.zoom, { origin: s.parallax.near, base: 58, amp: 30, colour: band.washedNear, seed: 7, snow: null });
  drawHorizonTrees(ctx, s, width, camera.zoom, band.horizonTrees);
  const floorTop = camera.worldToScreen({ x: 0, y: s.floor.y }).y;
  if (s.floor.riverbed && s.floor.bedFacets) {
    // The far wall first: the bed lies over its foot, and the water over the wall above the bed (M16b).
    if (s.farWall) drawFarWall(ctx, camera, s.farWall.box, s.farWall.colour);
    drawRiverbed(ctx, camera, s.floor.riverbed, s.floor.bedFacets, s.floor.bed);
    return;
  }
  ctx.fillStyle = s.floor.bed;
  ctx.fillRect(0, floorTop, width, Math.max(0, height - floorTop));
  drawBed(ctx, camera, s, mood);
  if (s.farWall) drawFarWall(ctx, camera, s.farWall.box, s.farWall.colour);
}

/** What is drawn after the water: the banks, the props and the canyons' depth haze. */
export function drawFrontLayer(ctx: CanvasRenderingContext2D, camera: Camera, level: LevelSpec, s: Scenery): void {
  const { width, height } = camera.viewport;
  const mood = MOODS[s.mood.id];
  drawnBanks(level).forEach((bank, i) => drawBank(ctx, camera, bank.polygon, s.banks[i], mood));
  if (s.shipChannel) drawShipChannel(ctx, camera, s.shipChannel, s.floor);
  if (s.backdrop === 'sydney') drawTowers(ctx, camera);
  if (s.towers && !(s.backdrop === 'brooklyn' && drawBrooklynTowers(ctx, camera))) drawGivenTowers(ctx, camera, s.towers, s.floor);
  if (level.id === 'discover-sea-link') drawSeaLinkPiers(ctx, camera, s.floor);
  for (const p of s.props) drawProp(ctx, camera, p);
  if (s.haze) {
    const top = camera.worldToScreen({ x: 0, y: s.haze.top }).y;
    const bottom = camera.worldToScreen({ x: 0, y: s.haze.bottom }).y;
    if (bottom > top) {
      const g = ctx.createLinearGradient(0, top, 0, bottom);
      g.addColorStop(0, withAlpha(s.haze.colour, 0));
      g.addColorStop(1, withAlpha(s.haze.colour, s.haze.alpha));
      ctx.fillStyle = g;
      ctx.fillRect(0, top, width, height - top);
    }
  }
}

/** Draws both cached layers' contents into `layers` (device px), once. */
export function buildSceneryLayers(layers: SceneryLayers, camera: Camera, level: LevelSpec, s: Scenery, dpr: number): void {
  const targets: [HTMLCanvasElement, () => void][] = [
    [layers.back, () => drawBackLayer(layers.back.getContext('2d')!, camera, s)],
    [layers.front, () => drawFrontLayer(layers.front.getContext('2d')!, camera, level, s)],
  ];
  for (const [canvas, draw] of targets) {
    const c = canvas.getContext('2d')!;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.lineJoin = 'round';
    draw();
  }
}

/**
 * Draws the scenery in this order: back, clouds, water, front, wash, grid. With `opts.cache`, back and front are copied from the
 * cached layers; without it they're drawn live, so the picture is the same either way (AC-M14-42).
 */
export function drawScenery(ctx: CanvasRenderingContext2D, camera: Camera, level: LevelSpec, s: Scenery, dpr: number, opts: DrawSceneryOptions = {}): void {
  const { width, height } = camera.viewport;
  const mood = MOODS[s.mood.id];
  const layers: string[] = ['sky', 'far', 'near', 'terrain'];
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.lineJoin = 'round';

  if (opts.cache) ctx.drawImage(opts.cache.back, 0, 0, width, height);
  else drawBackLayer(ctx, camera, s);
  for (const c of s.clouds) {
    if (c.at.x < -CLOUD_MARGIN || c.at.x > width + CLOUD_MARGIN) continue;
    drawCloud(ctx, c);
  }
  // The water goes under the banks, so it shows only where there's no bank.
  if (s.floor.water && !s.backdrop) {
    layers.push('water');
    drawWater(ctx, camera, s, mood);
  }
  const ground = opts.ground ?? camera;
  if (opts.cache && ground === camera) ctx.drawImage(opts.cache.front, 0, 0, width, height);
  else drawFrontLayer(ctx, ground, level, s);

  if (s.shipChannel) layers.push('ship-channel');
  if (s.towers?.length) layers.push('towers');

  // Force Analysis's wash: white over the scenery, never over the bridge (drawn after, by drawDesign)
  if (s.wash > 0) {
    layers.push('wash');
    ctx.save();
    ctx.globalAlpha = s.wash;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  if (s.grid) {
    layers.push('grid');
    drawGrid(ctx, camera, s.grid, dpr);
  }

  if (opts.record !== false) {
    lastLayers = layers;
    lastScenery = s;
  }
}

const withAlpha = (hex: string, a: number): string => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgba(${r},${g},${b},${a})`;
};

// ---- sky ----

function drawSky(ctx: CanvasRenderingContext2D, s: Scenery, width: number, height: number): void {
  const horizon = Math.max(1, s.sky.horizonY);
  const g = ctx.createLinearGradient(0, 0, 0, horizon);
  g.addColorStop(0, s.sky.stops[0]);
  g.addColorStop(0.5, s.sky.stops[1]);
  g.addColorStop(1, s.sky.stops[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);

  if (s.sun) {
    const { at, radius, colour } = s.sun;
    const glow = ctx.createRadialGradient(at.x, at.y, radius * 0.5, at.x, at.y, radius * 2);
    glow.addColorStop(0, withAlpha(colour, 0.25));
    glow.addColorStop(1, withAlpha(colour, 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(at.x, at.y, radius * 2, 0, Math.PI * 2);
    ctx.fill();
    // A 12-sided disc of alternating facets.
    for (let i = 0; i < 12; i++) {
      const a0 = (i / 12) * Math.PI * 2;
      const a1 = ((i + 1) / 12) * Math.PI * 2;
      ctx.fillStyle = i % 2 ? mix(colour, '#ffffff', 0.35) : colour;
      poly(ctx, [at, { x: at.x + Math.cos(a0) * radius, y: at.y + Math.sin(a0) * radius }, { x: at.x + Math.cos(a1) * radius, y: at.y + Math.sin(a1) * radius }]);
      ctx.fill();
    }
  }
}

/** Four 7-sided puffs, their lower facets in the shade colour. */
function drawCloud(ctx: CanvasRenderingContext2D, c: Scenery['clouds'][number]): void {
  const puffs = [
    { dx: -26, dy: 6, r: 18 },
    { dx: -8, dy: -4, r: 24 },
    { dx: 14, dy: 0, r: 21 },
    { dx: 32, dy: 7, r: 15 },
  ];
  for (const p of puffs) {
    const cx = c.at.x + p.dx;
    const cy = c.at.y + p.dy;
    const pts = Array.from({ length: 7 }, (_, i) => ({ x: cx + Math.cos((i / 7) * Math.PI * 2 + 0.3) * p.r, y: cy + Math.sin((i / 7) * Math.PI * 2 + 0.3) * p.r }));
    ctx.fillStyle = c.fill;
    poly(ctx, pts);
    ctx.fill();
    ctx.fillStyle = c.shade;
    poly(ctx, [{ x: cx, y: cy }, pts[1], pts[2], pts[3]]);
    ctx.fill();
  }
}

// ---- parallax ridges and horizon trees ----

interface RidgeSpec {
  origin: number;
  base: number;
  amp: number;
  colour: string;
  seed: number;
  snow: string | null;
}

/** Height of a ridge (px above the horizon) at screen x. */
const ridgeHeight = (r: RidgeSpec, x: number, zoomScale: number): number => {
  const u = (x - r.origin) / 90;
  const w = 0.55 * Math.sin(u * 1.3 + r.seed) + 0.3 * Math.sin(u * 2.9 + r.seed * 2.1) + 0.15 * Math.sin(u * 6.1 + r.seed * 3.7);
  return (r.base + r.amp * w) * zoomScale;
};
const zoomScale = (zoom: number): number => Math.min(1.5, Math.max(0.7, Math.sqrt(zoom / 40)));

function drawRidge(ctx: CanvasRenderingContext2D, s: Scenery, width: number, height: number, zoom: number, r: RidgeSpec): void {
  const horizon = s.sky.horizonY;
  const z = zoomScale(zoom);
  const xs: number[] = [];
  for (let x = -12; x <= width + 12; x += 12) xs.push(x);
  ctx.fillStyle = r.colour;
  ctx.beginPath();
  ctx.moveTo(xs[0], height + 2);
  for (const x of xs) ctx.lineTo(x, horizon - ridgeHeight(r, x, z));
  ctx.lineTo(xs[xs.length - 1], height + 2);
  ctx.closePath();
  ctx.fill();
  if (r.snow) {
    const threshold = (r.base + r.amp * 0.3) * z;
    ctx.fillStyle = r.snow;
    let run: Vec2[] = [];
    const flush = () => {
      if (run.length > 1) {
        const back = [...run].reverse().map((p) => ({ x: p.x, y: p.y + Math.min(26, (horizon - p.y - threshold) * 0.7 + 4) }));
        poly(ctx, [...run, ...back]);
        ctx.fill();
      }
      run = [];
    };
    for (const x of xs) {
      const h = ridgeHeight(r, x, z);
      if (h > threshold) run.push({ x, y: horizon - h });
      else flush();
    }
    flush();
  }
}

function drawHorizonTrees(ctx: CanvasRenderingContext2D, s: Scenery, width: number, zoom: number, colour: string): void {
  const near: RidgeSpec = { origin: s.parallax.near, base: 58, amp: 30, colour, seed: 7, snow: null };
  const z = zoomScale(zoom);
  const spacing = 28;
  const first = Math.floor((-spacing - s.parallax.near) / spacing);
  ctx.fillStyle = colour;
  for (let k = first; k * spacing + s.parallax.near < width + spacing; k++) {
    const x = k * spacing + s.parallax.near;
    const top = s.sky.horizonY - ridgeHeight(near, x, z);
    const h = 12 + hash(k) * 12;
    poly(ctx, [{ x: x - 7, y: top + 3 }, { x, y: top - h }, { x: x + 7, y: top + 3 }]);
    ctx.fill();
  }
}

// ---- terrain ----

/**
 * The riverbed (M16b, AC-M16-10): the bed colour from the line's ends outwards and down, then one flat facet for each stretch of
 * the line, from the line to the bottom of the view, each its own shade.
 */
function drawRiverbed(ctx: CanvasRenderingContext2D, camera: Camera, bed: readonly Vec2[], facets: readonly BedFacet[], colour: string): void {
  const { width, height } = camera.viewport;
  const pts = bed.map((p) => camera.worldToScreen(p));
  const first = pts[0];
  const last = pts[pts.length - 1];
  ctx.fillStyle = colour;
  poly(ctx, [{ x: Math.min(-8, first.x), y: first.y }, ...pts, { x: Math.max(width + 8, last.x), y: last.y }, { x: Math.max(width + 8, last.x), y: height }, { x: Math.min(-8, first.x), y: height }]);
  ctx.fill();
  facets.forEach((f, i) => {
    ctx.fillStyle = f.colour;
    // Overlap the neighbours by a hair, so no seam of the colour below shows between facets.
    poly(ctx, [pts[i], { x: pts[i + 1].x + 0.5, y: pts[i + 1].y }, { x: pts[i + 1].x + 0.5, y: height }, { x: pts[i].x, y: height }]);
    ctx.fill();
  });
}

function drawBed(ctx: CanvasRenderingContext2D, camera: Camera, s: Scenery, mood: Mood): void {
  const { width } = camera.viewport;
  const top = camera.worldToScreen({ x: 0, y: s.floor.y }).y;
  const stone = mix(mood.floor.bed, INK, 0.18);
  const light = mix(mood.floor.bed, '#ffffff', 0.25);
  const u = camera.zoom * 0.5;
  const first = Math.floor(camera.screenToWorld({ x: 0, y: 0 }).x / 0.5);
  const last = Math.ceil(camera.screenToWorld({ x: width, y: 0 }).x / 0.5);
  for (let k = first; k <= last; k++) {
    const x = camera.worldToScreen({ x: k * 0.5, y: 0 }).x;
    const h = (0.25 + hash(k * 3.1) * 0.5) * u;
    ctx.fillStyle = hash(k * 1.7) > 0.5 ? stone : light;
    poly(ctx, [{ x: x - u * 0.45, y: top + 2 }, { x: x + u * 0.1, y: top - h * 0.15 }, { x: x + u * 0.5, y: top + 2 + h }]);
    ctx.fill();
  }
}

function drawFarWall(ctx: CanvasRenderingContext2D, camera: Camera, box: { minX: number; maxX: number; minY: number; maxY: number }, colour: string): void {
  const tl = camera.worldToScreen({ x: box.minX, y: box.maxY });
  const br = camera.worldToScreen({ x: box.maxX, y: box.minY });
  ctx.fillStyle = colour;
  ctx.fillRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
  // A low-contrast facet or two, and a fringe of pale bushes along the top.
  ctx.fillStyle = mix(colour, '#ffffff', 0.08);
  const w = br.x - tl.x;
  const step = Math.max(30, camera.zoom * 1.4);
  for (let x = tl.x; x < br.x - step; x += step) {
    const k = Math.round(x / step);
    poly(ctx, [{ x, y: tl.y + 2 }, { x: x + step, y: tl.y + 2 + hash(k) * camera.zoom * 1.5 }, { x, y: tl.y + 2 + hash(k + 9) * camera.zoom * 3 }]);
    ctx.fill();
  }
  ctx.fillStyle = mix(colour, '#ffffff', 0.3);
  const bush = Math.max(6, camera.zoom * 0.28);
  for (let x = tl.x + bush; x < tl.x + w - bush * 0.5; x += bush * 1.5) {
    ctx.beginPath();
    ctx.arc(x, tl.y + 1, bush * (0.8 + hash(Math.round(x)) * 0.5), Math.PI, 0);
    ctx.fill();
  }
}

function drawWater(ctx: CanvasRenderingContext2D, camera: Camera, s: Scenery, mood: Mood): void {
  const water = s.floor.water!;
  const { width } = camera.viewport;
  const t = s.motionClock;
  const zoom = camera.zoom;
  const surfaceAt = (px: number): number => {
    const wx = camera.screenToWorld({ x: px, y: 0 }).x;
    const wy = s.floor.lineY + 0.03 * Math.sin(1.7 * wx + 1.6 * t) + 0.03 * Math.sin(0.9 * wx + 1.0 * t);
    return camera.worldToScreen({ x: 0, y: wy }).y;
  };
  const bottom = camera.worldToScreen({ x: 0, y: s.floor.y }).y;
  const top = camera.worldToScreen({ x: 0, y: s.floor.lineY }).y;
  if (bottom <= top) return;
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, water.surface);
  g.addColorStop(1, water.deep);
  ctx.save();
  // On a riverbed the water fills only down to the bed, between its first and last points (M16b, AC-M16-10).
  if (s.floor.riverbed) {
    const bed = s.floor.riverbed.map((p) => camera.worldToScreen(p));
    ctx.beginPath();
    ctx.moveTo(bed[0].x, top - 40);
    ctx.lineTo(bed[bed.length - 1].x, top - 40);
    for (let i = bed.length - 1; i >= 0; i--) ctx.lineTo(bed[i].x, bed[i].y);
    ctx.closePath();
    ctx.clip();
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-8, bottom);
  for (let x = -8; x <= width + 8; x += 8) ctx.lineTo(x, surfaceAt(x));
  ctx.lineTo(width + 8, bottom);
  ctx.closePath();
  ctx.fill();

  // Pale shimmer triangles drifting sideways at about 0.35 m/s (about twice that in white water).
  const drift = (mood.floor.kind === 'white-water' ? 0.7 : 0.35) * t;
  ctx.fillStyle = withAlpha(water.foam, 0.35);
  for (let i = 0; i < 14; i++) {
    const wx = (((i * 4.3 + drift) % 60) + 60) % 60 - 12;
    const p = camera.worldToScreen({ x: wx, y: s.floor.lineY - (0.15 + hash(i + 3) * 0.6) * Math.max(0.2, s.floor.depth) });
    if (p.x < -20 || p.x > width + 20 || p.y < top || p.y > bottom) continue;
    const size = Math.max(5, zoom * 0.22);
    poly(ctx, [{ x: p.x - size, y: p.y + size * 0.3 }, { x: p.x + size * 0.6, y: p.y - size * 0.2 }, { x: p.x + size, y: p.y + size * 0.3 }]);
    ctx.fill();
  }

  ctx.restore();

  // The foam line on top.
  ctx.beginPath();
  for (let x = -8; x <= width + 8; x += 8) {
    if (x === -8) ctx.moveTo(x, surfaceAt(x));
    else ctx.lineTo(x, surfaceAt(x));
  }
  ctx.strokeStyle = water.foam;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawBank(ctx: CanvasRenderingContext2D, camera: Camera, polygon: Vec2[], bank: Scenery['banks'][number], mood: Mood): void {
  const pts = polygon.map((v) => camera.worldToScreen(v));
  const zoom = camera.zoom;
  ctx.save();
  poly(ctx, pts);
  ctx.fillStyle = bank.fill;
  ctx.fill();
  ctx.clip();

  const top = Math.max(...polygon.map((v) => v.y));
  const bottom = Math.min(...polygon.map((v) => v.y));
  const minX = Math.min(...polygon.map((v) => v.x));
  const maxX = Math.max(...polygon.map((v) => v.x));
  const left = camera.worldToScreen({ x: minX, y: 0 }).x;
  const right = camera.worldToScreen({ x: maxX, y: 0 }).x;
  const bandColour = mood.strata;

  if (bank.ground === 'soil') {
    // Wavy, softer bands and a few pebbles instead of strata.
    ctx.strokeStyle = withAlpha(bandColour, 0.7);
    ctx.lineWidth = Math.max(2, zoom * 0.1);
    for (let d = 1.4; top - d > bottom; d += 1.4) {
      ctx.beginPath();
      for (let x = left; x <= right + 10; x += 10) {
        const y = camera.worldToScreen({ x: 0, y: top - d }).y + Math.sin((x + d * 40) / 23) * zoom * 0.12;
        if (x === left) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = mix(bank.fill, '#ffffff', 0.25);
    for (let i = 0; i < 40; i++) {
      const px = left + hash(i + bank.index * 50) * (right - left);
      const py = camera.worldToScreen({ x: 0, y: top - 0.6 - hash(i * 1.9 + bank.index) * (top - bottom - 0.6) }).y;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1.5, zoom * 0.05), 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Strata about every 1.6 m below the top; high rock in a canyon gets wide mesa bands too.
    const mesa = bank.ground === 'high-rock' && mood.floor.kind === 'canyon';
    const gap = mesa ? 1.2 : 1.6;
    ctx.fillStyle = bank.ground === 'high-rock' && mood.outcrop ? mix(bank.fill, INK, 0.12) : bandColour;
    for (let d = gap; top - d > bottom; d += gap) {
      const y0 = camera.worldToScreen({ x: 0, y: top - d }).y;
      const h = Math.max(2.5, zoom * (mesa ? 0.34 : 0.14));
      ctx.beginPath();
      ctx.moveTo(left, y0);
      for (let x = left; x <= right + 14; x += 14) ctx.lineTo(x, y0 + Math.sin((x + d * 31) / 37) * zoom * 0.05);
      for (let x = right + 14; x >= left; x -= 14) ctx.lineTo(x, y0 + h + Math.sin((x + d * 31) / 37) * zoom * 0.05);
      ctx.closePath();
      ctx.fill();
    }
  }

  // The cap on the top edge: a jagged band 0.25 to 0.45 m deep, with light tufts.
  const topY = camera.worldToScreen({ x: 0, y: top }).y;
  const flat = polygon.filter((v) => Math.abs(v.y - top) < 1e-9).map((v) => v.x);
  if (flat.length >= 2) {
    const a = camera.worldToScreen({ x: Math.min(...flat), y: 0 }).x;
    const b = camera.worldToScreen({ x: Math.max(...flat), y: 0 }).x;
    const toothW = Math.max(8, zoom * 0.3);
    ctx.fillStyle = bank.cap;
    ctx.beginPath();
    ctx.moveTo(a, topY - 1);
    ctx.lineTo(b, topY - 1);
    const n = Math.max(1, Math.round((b - a) / toothW));
    for (let i = n; i >= 0; i--) {
      const x = a + ((b - a) * i) / n;
      ctx.lineTo(x, topY + (i % 2 ? 0.45 : 0.28 + hash(i + bank.index) * 0.1) * zoom);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = mix(bank.cap, '#ffffff', 0.35);
    for (let i = 0; i < n; i += 2) {
      const x = a + ((b - a) * (i + 0.5)) / n;
      poly(ctx, [{ x: x - 3, y: topY }, { x, y: topY - zoom * 0.1 }, { x: x + 3, y: topY }]);
      ctx.fill();
    }
  }
  ctx.restore();

  poly(ctx, pts);
  ctx.strokeStyle = bank.outline.colour;
  ctx.lineWidth = bank.outline.width;
  ctx.stroke();
}

// ---- props ----

function drawProp(ctx: CanvasRenderingContext2D, camera: Camera, p: Prop): void {
  const bl = camera.worldToScreen({ x: p.box.minX, y: p.box.minY });
  const tr = camera.worldToScreen({ x: p.box.maxX, y: p.box.maxY });
  const x = bl.x;
  const w = tr.x - bl.x;
  const y = bl.y;
  const h = bl.y - tr.y;
  const [c0, c1 = c0, c2 = c1] = p.colours;
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  const shape = (pts: Vec2[], fill: string): void => {
    poly(ctx, pts);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.stroke();
  };
  switch (p.kind) {
    case 'flower':
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(x + (w * (i + 0.5)) / 3, y - h * (0.3 + (i % 2) * 0.3), Math.max(2, w * 0.17), 0, Math.PI * 2);
        ctx.fillStyle = i % 2 ? c1 : c0;
        ctx.fill();
      }
      break;
    case 'bush':
    case 'hay':
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y, w / 2, h, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = c0;
      ctx.fill();
      ctx.stroke();
      break;
    case 'boulder':
      shape([{ x, y }, { x: x + w * 0.15, y: y - h * 0.7 }, { x: x + w * 0.5, y: y - h }, { x: x + w * 0.9, y: y - h * 0.6 }, { x: x + w, y }], c0);
      shape([{ x: x + w * 0.5, y: y - h }, { x: x + w * 0.9, y: y - h * 0.6 }, { x: x + w, y }, { x: x + w * 0.55, y }], c1);
      break;
    case 'tree':
      shape([{ x: x + w * 0.42, y }, { x: x + w * 0.42, y: y - h * 0.45 }, { x: x + w * 0.58, y: y - h * 0.45 }, { x: x + w * 0.58, y }], c2);
      ctx.beginPath();
      ctx.arc(x + w / 2, y - h * 0.65, w * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = c0;
      ctx.fill();
      ctx.stroke();
      break;
    case 'pine':
      shape([{ x: x + w * 0.45, y }, { x: x + w * 0.45, y: y - h * 0.2 }, { x: x + w * 0.55, y: y - h * 0.2 }, { x: x + w * 0.55, y }], c2);
      for (let i = 0; i < 3; i++) {
        const base = y - h * (0.15 + i * 0.25);
        const half = (w / 2) * (1 - i * 0.22);
        shape([{ x: x + w / 2 - half, y: base }, { x: x + w / 2, y: base - h * 0.4 }, { x: x + w / 2, y: base }], c0);
        shape([{ x: x + w / 2, y: base }, { x: x + w / 2, y: base - h * 0.4 }, { x: x + w / 2 + half, y: base }], c1);
      }
      break;
    case 'cactus':
      shape([{ x: x + w * 0.35, y }, { x: x + w * 0.35, y: y - h }, { x: x + w * 0.65, y: y - h }, { x: x + w * 0.65, y }], c0);
      shape([{ x, y: y - h * 0.55 }, { x, y: y - h * 0.8 }, { x: x + w * 0.25, y: y - h * 0.8 }, { x: x + w * 0.35, y: y - h * 0.55 }], c1);
      break;
    case 'mesa':
      shape([{ x, y }, { x: x + w * 0.12, y: y - h }, { x: x + w * 0.88, y: y - h }, { x: x + w, y }], c0);
      shape([{ x: x + w * 0.04, y: y - h * 0.45 }, { x: x + w * 0.96, y: y - h * 0.45 }, { x: x + w * 0.98, y: y - h * 0.3 }, { x: x + w * 0.02, y: y - h * 0.3 }], c1);
      break;
    case 'fence':
      for (let i = 0; i < 3; i++) shape([{ x: x + (w * i) / 3, y }, { x: x + (w * i) / 3, y: y - h }, { x: x + (w * i) / 3 + w * 0.08, y: y - h }, { x: x + (w * i) / 3 + w * 0.08, y }], c0);
      shape([{ x, y: y - h * 0.75 }, { x: x + w, y: y - h * 0.75 }, { x: x + w, y: y - h * 0.55 }, { x, y: y - h * 0.55 }], c0);
      break;
    case 'crane':
      shape([{ x, y }, { x: x + w * 0.2, y: y - h }, { x: x + w * 0.4, y }], c1);
      shape([{ x: x + w * 0.05, y: y - h }, { x: x + w, y: y - h * 0.85 }, { x: x + w, y: y - h * 0.78 }, { x: x + w * 0.05, y: y - h * 0.9 }], c0);
      break;
    case 'lantern':
      shape([{ x: x + w * 0.45, y }, { x: x + w * 0.45, y: y - h * 0.7 }, { x: x + w * 0.55, y: y - h * 0.7 }, { x: x + w * 0.55, y }], c1);
      shape([{ x, y: y - h * 0.7 }, { x: x + w / 2, y: y - h }, { x: x + w, y: y - h * 0.7 }, { x: x + w * 0.8, y: y - h * 0.5 }, { x: x + w * 0.2, y: y - h * 0.5 }], c0);
      break;
    case 'reeds': {
      ctx.strokeStyle = c0;
      ctx.lineWidth = Math.max(2, w * 0.18);
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(x + (w * (i + 0.5)) / 3, y);
        ctx.lineTo(x + (w * (i + 0.5)) / 3 + (i - 1) * w * 0.15, y - h * (0.8 + (i % 2) * 0.2));
        ctx.stroke();
      }
      break;
    }
  }
}

// ---- grid ----

function drawGrid(ctx: CanvasRenderingContext2D, camera: Camera, grid: NonNullable<Scenery['grid']>, dpr: number): void {
  const a = grid.area;
  const tl = camera.worldToScreen({ x: a.minX, y: a.maxY });
  const br = camera.worldToScreen({ x: a.maxX, y: a.minY });
  const devW = Math.max(1, Math.round(grid.width * dpr));
  const half = (devW % 2) / 2;
  const align = (v: number): number => (Math.round(v * dpr - half) + half) / dpr;
  ctx.save();
  ctx.beginPath();
  ctx.rect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
  ctx.clip();
  ctx.lineWidth = devW / dpr;
  const line = (from: Vec2, to: Vec2, major: boolean): void => {
    const look = major ? grid.major : grid.minor;
    ctx.strokeStyle = look.colour;
    ctx.globalAlpha = look.alpha;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  };
  const each = (min: number, max: number, fn: (v: number, major: boolean) => void): void => {
    const first = Math.ceil(min / grid.step - 1e-9);
    const last = Math.floor(max / grid.step + 1e-9);
    for (let i = first; i <= last; i++) fn(i * grid.step, i % grid.majorEvery === 0);
  };
  each(a.minX, a.maxX, (x, major) => {
    const sx = align(camera.worldToScreen({ x, y: 0 }).x);
    line({ x: sx, y: tl.y }, { x: sx, y: br.y }, major);
  });
  each(a.minY, a.maxY, (y, major) => {
    const sy = align(camera.worldToScreen({ x: 0, y }).y);
    line({ x: tl.x, y: sy }, { x: br.x, y: sy }, major);
  });
  ctx.restore();
}
