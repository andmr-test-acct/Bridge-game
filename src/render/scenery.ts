// What the scenery behind the bridge shows in one frame (M14c, AC-M14-19 to 24). DOM-free: `sceneryOf` says what
// `drawScenery` draws, as `drawnStructure` does for the bridge (M14a), so the tests and the hook read the same numbers.
import type { Backdrop } from './backdrop';
import type { Bounds, Vec2 } from '../core/geometry';
import { mix } from '../core/colour';
import { riverbedYAt, type LevelSpec, type Tower, type ShipChannel } from '../core/level';
import type { ReplayFrame } from '../replay/frame';
import { analysisColour, SLACK_COLOUR } from './analysis-colours';
import type { Camera, ScreenRect } from './camera';
import { gridPlan, GRID_MINOR_ALPHA, GRID_MAJOR_ALPHA } from './grid';
import { floorOf, groundOf, roadLevel, type Floor, type Ground } from '../core/ground';
import { deltaE2000, INK } from './looks';
import { bridgeBand, FA_WASH, MOODS, moodOf, soilCap, type Mood, type MoodId, type PropKind } from '../core/moods';
import { BROKEN_COLOUR, STRESS_COLOURS } from './stress-colours';

export { floorOf, groundOf, type Floor, type Ground };

/** One stretch of the riverbed, drawn as a flat facet (M16b, AC-M16-10): the points' x range and its colour. */
export interface BedFacet {
  x0: number;
  x1: number;
  colour: string;
}
/** The floor as the scenery keeps it: `riverbed` and `bedFacets` only on a level that has a riverbed, so every other level's Scenery is as before (AC-M14-41). */
export type SceneFloor = Floor & { bedFacets?: BedFacet[] };
/** How much lighter or darker than the mood's bed colour a facet is: the share of the way to white or to black. */
export const BED_SHADE = 0.08;

export type SceneryLook = 'build' | 'test' | 'replay' | 'fa' | 'compare';
export interface SceneryOpts {
  look: SceneryLook;
  /** Seconds on the wall clock (or the test clock); clouds and water move with it. */
  clock: number;
  reducedMotion: boolean;
  /** The snap size you chose: 1, 0.5 or 0.25 m. */
  gridSize: number;
  coarsePointer: boolean;
  /** The sun's centre on screen, as `placeSun` placed it at the last framing (AC-M14-39). Without it (the compare view) the sun is at 12% or 88% of the viewport's width and 22% of its height. */
  sunAt?: Vec2 | null;
}

/** Where the sun goes in the free rectangle (fractions of its width and height) and how far it keeps from the build area (px). */
export const SUN_PLACE = {
  x: { left: 0.12, right: 0.88 },
  y: { morning: 0.3, sunset: 0.3, dusk: 0.3, afternoon: 0.2, midday: 0.12 },
  clearPx: 8,
} as const;
export const SUN_RADIUS = 26;

/** Distance from `p` to the nearest point of `r`. */
function distToRect(p: Vec2, r: ScreenRect): number {
  const dx = Math.max(r.x - p.x, 0, p.x - (r.x + r.width));
  const dy = Math.max(r.y - p.y, 0, p.y - (r.y + r.height));
  return Math.hypot(dx, dy);
}

/**
 * The sun's place (CSS px) in the free rectangle for `mood`, moved straight up until its disc is 8 px clear of the framed
 * build area (rule C5); null when the mood has no sun (AC-M14-39).
 */
export function placeSun(mood: Mood, free: ScreenRect, buildArea: ScreenRect | null): { at: Vec2; radius: number } | null {
  if (!mood.sun || mood.timeOfDay === 'overcast') return null;
  const x = free.x + SUN_PLACE.x[mood.sun.side] * free.width;
  let y = free.y + SUN_PLACE.y[mood.timeOfDay] * free.height;
  if (buildArea) {
    const need = SUN_RADIUS + SUN_PLACE.clearPx;
    if (distToRect({ x, y }, buildArea) < need) {
      const dx = Math.max(buildArea.x - x, 0, x - (buildArea.x + buildArea.width));
      // Straight up: the disc's centre sits `need` from the area's nearest point (its top edge if the sun is over it, else its corner).
      y = Math.min(y, buildArea.y - Math.sqrt(Math.max(need * need - dx * dx, 0)));
    }
  }
  return { at: { x, y }, radius: SUN_RADIUS };
}

export interface Crossing {
  frame: number;
  what: { joint: string } | { vehicle: number };
  at: Vec2;
  edge: 'line' | 'frame';
  kind: 'splash' | 'dust';
}

export interface Prop {
  kind: PropKind;
  box: Bounds;
  colours: string[];
}

export interface Scenery {
  mood: { id: MoodId; source: 'level' | 'default' };
  look: SceneryLook;
  sky: { stops: [string, string, string]; horizonY: number };
  sun: null | { at: Vec2; radius: number; colour: string; side: 'left' | 'right' };
  clouds: { at: Vec2; fill: string; shade: string }[];
  parallax: { far: number; near: number };
  banks: { index: number; ground: Ground; soilAnchors: string[]; fill: string; cap: string; outline: { colour: string; width: number } }[];
  farWall: null | { box: Bounds; colour: string };
  floor: SceneFloor & { clipY: number };
  /** Discover city backdrop, in place of ridges and the gorge. */
  backdrop?: Backdrop;
  haze: null | { top: number; bottom: number; colour: string; alpha: number };
  towers?: Tower[];
  shipChannel?: ShipChannel;
  props: Prop[];
  wash: number;
  grid: null | {
    step: number;
    minPx: number;
    majorEvery: number;
    area: Bounds;
    minor: { colour: string; alpha: number };
    major: { colour: string; alpha: number };
    width: number;
  };
  motionClock: number;
  reducedMotion: boolean;
}

// ---- the line ----

/**
 * The first frame on which each joint, and each vehicle's lowest wheel, goes below the line or the view's bottom edge,
 * whichever is higher (decisions C2 and C10). Each appears at most once, in frame order.
 */
export function lineCrossings(frames: readonly ReplayFrame[], nodes: readonly string[], floor: Pick<Floor, 'lineY' | 'crossing'>, viewBottomY: number): Crossing[] {
  return scanCrossings(newCrossingScan(), frames, nodes, floor, viewBottomY);
}

/** How far a run has been searched for crossings, so that each new frame is looked at once (AC-M18-43). */
export interface CrossingScan {
  scanned: number;
  joints: Set<number>;
  vehicles: Set<number>;
  out: Crossing[];
}
export const newCrossingScan = (): CrossingScan => ({ scanned: 0, joints: new Set(), vehicles: new Set(), out: [] });

/** `lineCrossings` over the frames added since the last call with `scan`; the floor and the view must not have changed. */
export function scanCrossings(scan: CrossingScan, frames: readonly ReplayFrame[], nodes: readonly string[], floor: Pick<Floor, 'lineY' | 'crossing'>, viewBottomY: number): Crossing[] {
  const edge: 'line' | 'frame' = floor.lineY >= viewBottomY ? 'line' : 'frame';
  const limit = Math.max(floor.lineY, viewBottomY);
  const { joints: seenJoints, vehicles: seenVehicles, out } = scan;
  for (; scan.scanned < frames.length; scan.scanned++) {
    const f = frames[scan.scanned];
    for (let i = 0; i < nodes.length; i++) {
      if (seenJoints.has(i)) continue;
      const y = f.joints[2 * i + 1];
      if (y < limit) {
        seenJoints.add(i);
        out.push({ frame: f.index, what: { joint: nodes[i] }, at: { x: f.joints[2 * i], y }, edge, kind: floor.crossing });
      }
    }
    f.vehicles.forEach((v, i) => {
      if (seenVehicles.has(i) || v.wheels.length === 0) return;
      const low = v.wheels.reduce((a, b) => (b.y < a.y ? b : a));
      if (low.y < limit) {
        seenVehicles.add(i);
        out.push({ frame: f.index, what: { vehicle: i }, at: { x: low.x, y: low.y }, edge, kind: floor.crossing });
      }
    });
  }
  return out;
}

// ---- props ----

const PROP_SIZE: Record<PropKind, { w: number; h: number }> = {
  flower: { w: 0.3, h: 0.3 },
  bush: { w: 0.9, h: 0.6 },
  boulder: { w: 0.8, h: 0.5 },
  crane: { w: 0.9, h: 1.7 },
  fence: { w: 1.2, h: 0.55 },
  hay: { w: 0.8, h: 0.6 },
  reeds: { w: 0.35, h: 0 },
  tree: { w: 1.1, h: 2.2 },
  pine: { w: 0.9, h: 2.4 },
  cactus: { w: 0.45, h: 1.2 },
  mesa: { w: 1.6, h: 1.1 },
  lantern: { w: 0.25, h: 0.9 },
};

const propColours = (kind: PropKind, mood: Mood): string[] => {
  const [leaf, leaf2, trunk] = mood.vegetation;
  switch (kind) {
    case 'flower': return ['#f06292', '#fff3b0'];
    case 'bush': return [leaf, leaf2 ?? leaf];
    case 'boulder': return ['#d8cbb8', '#e8e2d8']; // pale stone: clear of every reserved colour, so it can stand close to the build area
    case 'crane': return ['#d9a441', '#6b7280'];
    case 'fence': return ['#a98467'];
    case 'hay': return ['#cfae7a'];
    case 'reeds': return [mood.vegetation[3] ?? '#8a8a3a'];
    case 'tree': return [leaf, leaf2 ?? leaf, trunk ?? mood.strata];
    case 'pine': return [leaf, leaf2 ?? leaf, trunk ?? mood.strata];
    case 'cactus': return [leaf, leaf2 ?? leaf];
    case 'mesa': return [mood.earth, mood.strata];
    case 'lantern': return ['#ffd27a', '#4a3a3a'];
  }
};

let reservedCache: string[] | null = null;
/** The colours that mean something in the physics (brief §1.1): a prop near one of them keeps 1 m clear of the build area (decision C6). */
function reservedColours(): string[] {
  if (reservedCache) return reservedCache;
  const out = [...Object.values(STRESS_COLOURS), BROKEN_COLOUR, SLACK_COLOUR, '#ffd54f', '#ffb300', '#111827', '#10b981', '#3b82f6', '#d32f2f', '#2e7d32', '#6a1b9a', '#37474f'];
  for (const state of ['tension', 'compression'] as const) for (let i = 0; i <= 100; i++) out.push(analysisColour(state, i / 100, 1));
  reservedCache = out;
  return out;
}
const nearReserved = (colours: string[]): boolean => colours.some((c) => reservedColours().some((r) => deltaE2000(c, r) < 15));

const boxDistance = (a: Bounds, b: Bounds): number => Math.hypot(Math.max(a.minX - b.maxX, b.minX - a.maxX, 0), Math.max(a.minY - b.maxY, b.minY - a.maxY, 0));

const MAX_PROPS_PER_BANK = 5;
const CLEAR_M = 1.05;
const TOUCH_M = 0.1;

/** Where the mood's props stand: on the flat tops of the banks (reeds on the floor), clear of the build area, in a fixed order. */
export function propsOf(level: LevelSpec, mood: Mood, floor: Floor): Prop[] {
  const area = level.buildArea;
  const out: Prop[] = [];
  const kinds = mood.props.filter((k) => k !== 'reeds');
  const fits = (box: Bounds, colours: string[]): boolean => boxDistance(box, area) >= (nearReserved(colours) ? CLEAR_M : TOUCH_M);

  if (kinds.length) {
    level.terrain.banks.forEach((bank, bi) => {
      const top = Math.max(...bank.polygon.map((v) => v.y));
      const flat = bank.polygon.filter((v) => Math.abs(v.y - top) < 1e-9).map((v) => v.x);
      if (flat.length < 2) return;
      const x0 = Math.min(...flat);
      const x1 = Math.max(...flat);
      let x = x0 + 0.1;
      let placed = 0;
      let k = bi;
      while (x < x1 - 0.2 && placed < MAX_PROPS_PER_BANK) {
        const kind = kinds[k % kinds.length];
        const colours = propColours(kind, mood);
        // The full size if it fits, else a smaller one (a narrow strip of bank beside the build area).
        const fit = [1, 0.65].map((scale) => {
          const { w, h } = PROP_SIZE[kind];
          return { w: w * scale, box: { minX: x, maxX: x + w * scale, minY: top, maxY: top + h * scale } as Bounds };
        }).find(({ box }) => box.maxX <= x1 && fits(box, colours));
        if (fit) {
          out.push({ kind, box: fit.box, colours });
          placed++;
          k++;
          x += fit.w + 0.6 + (placed % 2) * 0.5;
        } else x += 0.25;
      }
    });
  }

  if (mood.props.includes('reeds')) {
    const road = level.road ?? { start: { x: area.minX, y: 0 }, end: { x: area.maxX, y: 0 } };
    const colours = propColours('reeds', mood);
    const xs = [road.start.x + 0.4, road.start.x + 0.9, road.start.x + 1.4, road.end.x - 0.75, road.end.x - 1.25, road.end.x - 1.75];
    for (const x of xs) {
      // On a riverbed the reeds stand on the bed at their own x (M16b); otherwise on the flat floor.
      const foot = floor.riverbed ? riverbedYAt(floor.riverbed, x + PROP_SIZE.reeds.w / 2) : floor.y;
      const height = floor.riverbed ? floor.lineY - foot + 0.2 : floor.depth + 0.2;
      const box: Bounds = { minX: x, maxX: x + PROP_SIZE.reeds.w, minY: foot, maxY: foot + height };
      if (fits(box, colours)) out.push({ kind: 'reeds', box, colours });
    }
  }
  return out;
}

// ---- the whole frame ----

const CLOUD_COUNT: Record<Mood['timeOfDay'], number> = { midday: 2, morning: 3, afternoon: 3, dusk: 3, sunset: 3, overcast: 5 };
const CLOUD_X: Record<number, number[]> = { 2: [0.3, 0.7], 3: [0.16, 0.5, 0.82], 5: [0.14, 0.31, 0.5, 0.68, 0.84] };
const CLOUD_Y = [0.1, 0.22, 0.14, 0.29, 0.07];
/** How far past the canvas a cloud goes before it wraps round, px. */
export const CLOUD_MARGIN = 90;

/** Clouds drift sideways at 2 to 4 px/s, fixed to the screen otherwise (AC-M14-21, 22). */
function cloudsOf(mood: Mood, width: number, height: number, clock: number): Scenery['clouds'] {
  const n = CLOUD_COUNT[mood.timeOfDay];
  const span = width + 2 * CLOUD_MARGIN;
  return CLOUD_X[n].map((fx, i) => {
    const speed = 2 + ((i * 7) % 5) * 0.5;
    const x0 = fx * width;
    const x = ((((x0 + speed * clock + CLOUD_MARGIN) % span) + span) % span) - CLOUD_MARGIN;
    return { at: { x, y: height * CLOUD_Y[i] }, fill: mood.clouds.fill, shade: mood.clouds.shade };
  });
}

export interface SceneryFacts {
  banks: Scenery['banks'];
  farWall: Scenery['farWall'];
  /** The floor without `clipY`, which depends on the camera. */
  floor: Floor;
  props: Prop[];
  backdrop?: Backdrop;
}

const factsCache = new WeakMap<LevelSpec, SceneryFacts>();

/** What the scenery says about a level whatever the camera or clock (AC-M14-41): worked out once per level object, not every frame. */
export function sceneryFacts(level: LevelSpec): SceneryFacts {
  const hit = factsCache.get(level);
  if (hit) return hit;
  const mood = MOODS[moodOf(level).id];
  const floor = sceneFloor(floorOf(level, mood));
  const band = bridgeBand(mood);
  const grounds = groundOf(level);
  const road = roadLevel(level);
  const roadEnds = level.road ?? { start: { x: level.buildArea.minX, y: 0 }, end: { x: level.buildArea.maxX, y: 0 } };
  const facts: SceneryFacts = {
    banks: level.terrain.banks.map((_, i) => {
      const g = grounds[i];
      const fill = g.ground === 'high-rock' ? (mood.outcrop ?? mood.earth) : mood.earth;
      const cap = g.ground === 'soil' ? soilCap(mood) : mood.cap;
      return { index: i, ground: g.ground, soilAnchors: [...g.soilAnchors], fill, cap, outline: { colour: INK, width: 2.5 } };
    }),
    farWall: { box: { minX: roadEnds.start.x, maxX: roadEnds.end.x, minY: floor.y, maxY: road }, colour: band.farWall },
    floor,
    props: propsOf(level, mood, floor),
  };
  if (level.id === 'discover-sydney') facts.backdrop = 'sydney';
  if (level.id === 'discover-brooklyn') facts.backdrop = 'brooklyn';
  if (level.id === 'discover-sea-link') facts.backdrop = 'sea-link';
  if (level.id === 'discover-golden-gate') facts.backdrop = 'golden-gate';
  if (facts.backdrop) facts.props = [];
  factsCache.set(level, facts);
  return facts;
}

/** The floor as the scenery keeps it: `riverbed` only on a level that has one (M16), so every other level's Scenery is exactly as before (AC-M14-41). */
function sceneFloor(floor: Floor): SceneFloor {
  const bed = floor.riverbed;
  if (bed) {
    // One facet per stretch, alternately up to 8% lighter and darker than the mood's bed colour.
    const bedFacets = bed.slice(1).map((p, i) => ({ x0: bed[i].x, x1: p.x, colour: mix(floor.bed, i % 2 ? '#000000' : '#ffffff', BED_SHADE) }));
    return { ...floor, bedFacets };
  }
  const { riverbed: _none, ...rest } = floor;
  return rest as Floor;
}

export function sceneryOf(level: LevelSpec, camera: Camera, opts: SceneryOpts): Scenery {
  const { width, height } = camera.viewport;
  const m = moodOf(level);
  const mood = MOODS[m.id];
  const facts = sceneryFacts(level);
  // These two drawings' water is 5.6 m below the road. While a bridge is tested or replayed, falling things reach it;
  // the rest of the time the usual line stays, which trims the anchor plates at the widest zoom.
  const falling = (opts.look === 'test' || opts.look === 'replay') && (facts.backdrop === 'sea-link' || facts.backdrop === 'golden-gate');
  const floor = falling ? { ...facts.floor, lineY: -5.6, depth: -5.6 - facts.floor.y } : facts.floor;
  const city = facts.backdrop && facts.backdrop !== 'sydney';
  const canyon = mood.floor.kind === 'canyon';
  const road = roadLevel(level);
  const originX = camera.worldToScreen({ x: 0, y: 0 }).x;
  const clock = opts.reducedMotion ? 0 : opts.clock;
  const plan = opts.look === 'build' ? gridPlan(opts.gridSize, camera.zoom, opts.coarsePointer ? 12 : 8) : null;

  return {
    mood: m,
    look: opts.look,
    sky: { stops: [mood.sky[0], mood.sky[1], mood.sky[2]], horizonY: camera.worldToScreen({ x: 0, y: road + (canyon ? 3 : 0) }).y },
    sun: !city && mood.sun ? { at: opts.sunAt ?? { x: width * (mood.sun.side === 'left' ? 0.12 : 0.88), y: height * 0.22 }, radius: SUN_RADIUS, colour: mood.sun.colour, side: mood.sun.side } : null,
    clouds: city ? [] : cloudsOf(mood, width, height, clock),
    parallax: { far: 0.3 * originX, near: 0.6 * originX },
    banks: facts.banks,
    farWall: facts.farWall,
    floor: { ...floor, clipY: camera.worldToScreen({ x: 0, y: floor.lineY }).y },
    haze: canyon ? { top: level.buildArea.minY - 1, bottom: floor.y, colour: mood.sky[2], alpha: 0.8 } : null,
    props: facts.props,
    ...(level.towers && { towers: level.towers }),
    ...(level.shipChannel && { shipChannel: level.shipChannel }),
    ...(facts.backdrop && { backdrop: facts.backdrop }),
    wash: opts.look === 'fa' || opts.look === 'compare' ? FA_WASH : 0,
    grid: plan
      ? {
          step: plan.step,
          minPx: plan.minPx,
          majorEvery: plan.majorEvery,
          area: { ...level.buildArea },
          minor: { colour: INK, alpha: GRID_MINOR_ALPHA },
          major: { colour: INK, alpha: GRID_MAJOR_ALPHA },
          width: 1,
        }
      : null,
    motionClock: clock,
    reducedMotion: opts.reducedMotion,
  };
}
