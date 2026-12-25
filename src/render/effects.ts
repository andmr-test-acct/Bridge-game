// The effects on the canvas (M14b, AC-M14-12 to 16): the ring pop, a break's splinters, a soil anchor's pull-out puff, the splash and
// dust where wreckage reaches the floor, and the win (the flag waves, confetti on a pass). DOM-free and pure: `effectsAt` works an
// effect out from the frame shown, never from the clock, and never touches the physics (decision B6). Each effect is seeded from its
// source ID and its start frame, so the same frame always gives the same effect; `Math.random` is never used.
import type { Vec2 } from '../core/geometry';
import type { MaterialId } from '../core/materials';
import type { ReplayFrame } from '../replay/frame';
import { flagClothPx, type Camera } from './camera';
import { INK, jointRadiusPx, memberWidthPx, OUTLINE_PX, STRUCTURE_COLOURS } from './looks';
import type { Crossing } from './scenery';

export type EffectKind = 'break' | 'anchor-puff' | 'splash' | 'dust' | 'flag' | 'confetti' | 'snap';

export interface Effect {
  kind: EffectKind;
  /** A member, anchor or joint ID, 'vehicle N', or 'flag'. */
  source: string;
  /** Splash and dust: every joint or vehicle merged into it besides its source. */
  merged: string[];
  /** The simulation frame it began on; null for the snap. */
  startFrame: number | null;
  /** Seconds: simulation time, or the scenery clock for the snap. */
  age: number;
  duration: number;
  /** Metres. */
  at: Vec2;
  edge: 'line' | 'frame' | null;
  particles: number;
  colours: string[];
  /** The highest alpha of any part this frame. */
  alpha: number;
  /** CSS px: everything the effect draws this frame. */
  box: { minX: number; minY: number; maxX: number; maxY: number };
  /** The snap's ring: 1.25 → 1; else 1. */
  scale: number;
}

/** What effectsAt works from: the run's or the replay's frames and the things it reads off them. */
export interface EffectRun {
  frames: ReplayFrame[];
  /** In `ReplayFrame.broken` order; `a` and `b` are joint or anchor IDs (their places are in the frame's joints). */
  members: { id: string; a: string; b: string; material: MaterialId }[];
  /** In `ReplayFrame.joints` order. */
  nodes: string[];
  /** In `ReplayFrame.released` order. `fill` is the bank's fill for a soil anchor, '' otherwise. */
  supports: { id: string; soil: boolean; fill: string }[];
  crossings: Crossing[];
  /** The frame the run was decided as a win, and whether it passed. Null for a loss or no win yet. */
  win: null | { frame: number; passed: boolean };
  /** The goal flag pole's foot, metres. */
  flag: Vec2 | null;
  /** The mood's colours for the ground effects: the floor's foam (null on a dry floor) and bed. */
  mood: { foam: string | null; bed: string };
}

export interface EffectView {
  camera: Camera;
  freeRect: { x: number; y: number; width: number; height: number };
  /** CSS px: nothing is drawn below it. */
  clipY: number;
  reducedMotion: boolean;
}

export interface SnapPlacement {
  source: string;
  at: Vec2;
  /** The scenery clock (seconds) when the member was placed. */
  clock: number;
}

// ---- parts: what the renderer draws for an effect (not reported by the hook) ----

export type Part =
  | { k: 'dot'; x: number; y: number; r: number; colour: string; alpha: number }
  | { k: 'line'; x1: number; y1: number; x2: number; y2: number; w: number; colour: string; alpha: number }
  | { k: 'rect'; x: number; y: number; w: number; h: number; rot: number; colour: string; alpha: number }
  | { k: 'arc'; x: number; y: number; rx: number; ry: number; w: number; colour: string; alpha: number }
  | { k: 'ring'; x: number; y: number; r: number; w: number; colour: string; alpha: number };

const parts = new WeakMap<Effect, Part[]>();
/** What to draw for an effect `effectsAt` or `snapEffects` returned. */
export const partsOf = (e: Effect): readonly Part[] => parts.get(e) ?? [];

// ---- constants ----

export const SPLINTER_COLOUR = '#8d6e63';
export const PUFF_COLOUR = '#fff4e0';
export const CONFETTI_COLOURS = ['#ec4899', '#8b5cf6', '#0e9f9a', '#5a2d82', '#fff4e0', '#ffffff'];
export const KIND_ORDER: EffectKind[] = ['break', 'anchor-puff', 'splash', 'dust', 'flag', 'confetti', 'snap'];

const BREAK_S = 0.6;
const PUFF_S = 0.3;
const GROUND_S = 0.6;
const SHORT_S = 0.3;
const WIN_S = 0.8;
const SNAP_S = 0.12;
const REDUCED_S = 0.3;
/** The break and anchor effects alive at once before a new break draws only 3 splinters (question Q1). */
const BREAK_LIMIT = 16;
const GROUND_CAP = 12;
const MERGE_FRAMES = 15;
const MERGE_M = 1;
const POLE_M = 1.6;
/** The cloth's free edge moves by at most this much (px). */
export const FLAG_WAVE_PX = 4;
const CONFETTI_PIECES = 40;
const PIECE_HALF = 4;

// ---- a small seeded generator ----

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- geometry ----

interface Acc {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  alpha: number;
  list: Part[];
}
const acc = (): Acc => ({ minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity, alpha: 0, list: [] });
function grow(a: Acc, x0: number, y0: number, x1: number, y1: number, alpha: number): void {
  a.minX = Math.min(a.minX, x0);
  a.minY = Math.min(a.minY, y0);
  a.maxX = Math.max(a.maxX, x1);
  a.maxY = Math.max(a.maxY, y1);
  a.alpha = Math.max(a.alpha, alpha);
}
function boxOf(a: Acc, at: { x: number; y: number }): Effect['box'] {
  return a.list.length ? { minX: a.minX, minY: a.minY, maxX: a.maxX, maxY: a.maxY } : { minX: at.x, minY: at.y, maxX: at.x, maxY: at.y };
}
const dot = (a: Acc, x: number, y: number, r: number, colour: string, alpha: number): void => {
  a.list.push({ k: 'dot', x, y, r, colour, alpha });
  grow(a, x - r, y - r, x + r, y + r, alpha);
};

/** The effects' own plans: what was decided about each, independent of the frame asked for. */
interface Plan {
  kind: EffectKind;
  source: string;
  merged: string[];
  start: number;
  at: Vec2;
  duration: number;
  edge: 'line' | 'frame' | null;
  particles: number;
  colours: string[];
  /** The crossing's own place (px) for the "over a member" rule. */
  seed: number;
  order: number;
}

const alive = (frame: number, start: number, duration: number): boolean => frame >= start && (frame - start) / 60 < duration - 1e-9;

/** How the frame shown reads an effect: its age, its geometry's progress (still when motion is reduced) and its fade. */
function stage(age: number, duration: number, view: EffectView): { gp: number; fade: number } {
  const x = Math.min(1, Math.max(0, age / duration));
  return { gp: view.reducedMotion ? 0.5 : x, fade: 1 - x };
}

function breakParts(p: Plan, age: number, view: EffectView): Acc {
  const a = acc();
  const o = view.camera.worldToScreen(p.at);
  const { gp, fade } = stage(age, p.duration, view);
  const rnd = seeded(p.seed);
  const travel = 1 - (1 - gp) * (1 - gp);
  for (let j = 0; j < p.particles; j++) {
    const th = rnd() * Math.PI * 2;
    const dist = (16 + rnd() * 26) * travel;
    const len = 3.5 + rnd() * 2.5;
    const dir = th + gp * (rnd() * 3 - 1.5);
    const x = o.x + Math.cos(th) * dist;
    const y = o.y + Math.sin(th) * dist;
    const x2 = x + Math.cos(dir) * len;
    const y2 = y + Math.sin(dir) * len;
    a.list.push({ k: 'line', x1: x, y1: y, x2, y2, w: 1.8, colour: SPLINTER_COLOUR, alpha: fade });
    grow(a, Math.min(x, x2) - 0.9, Math.min(y, y2) - 0.9, Math.max(x, x2) + 0.9, Math.max(y, y2) + 0.9, fade);
  }
  if (view.reducedMotion || age < PUFF_S - 1e-9) {
    const pa = view.reducedMotion ? 0.7 * fade : 0.7 * (1 - age / PUFF_S);
    const r = view.reducedMotion ? 14 : 6 + 16 * (age / PUFF_S);
    dot(a, o.x, o.y, r, PUFF_COLOUR, pa);
  }
  return a;
}

function puffParts(p: Plan, age: number, view: EffectView): Acc {
  const a = acc();
  const o = view.camera.worldToScreen(p.at);
  const { gp, fade } = stage(age, p.duration, view);
  const rnd = seeded(p.seed);
  for (let j = 0; j < p.particles; j++) {
    const dx = (rnd() * 2 - 1) * 9;
    const rise = (8 + rnd() * 14) * gp;
    const r = 3.5 + rnd() * 3.5 + 6 * gp;
    dot(a, o.x + dx * (0.5 + gp), o.y - rise, r, p.colours[0], 0.6 * fade);
  }
  return a;
}

function groundParts(p: Plan, age: number, view: EffectView): Acc {
  const a = acc();
  const { camera } = view;
  const o = camera.worldToScreen(p.at);
  const bottom = view.freeRect.y + view.freeRect.height;
  const line = Number.isFinite(view.clipY) ? view.clipY : o.y;
  const oy = p.edge === 'frame' ? Math.min(bottom, line) : line;
  const ox = o.x;
  const { gp, fade } = stage(age, p.duration, view);
  const rnd = seeded(p.seed);
  const zoom = camera.zoom;
  const colour = p.colours[0];
  if (p.kind === 'splash') {
    for (let j = 0; j < p.particles; j++) {
      const dx = (rnd() * 2 - 1) * 22;
      const peak = (0.4 + rnd() * 0.6) * zoom;
      const r = 2 + rnd() * 1.6;
      dot(a, ox + dx * gp, oy - r - 4 * peak * gp * (1 - gp), r, colour, 0.6 * fade);
    }
    if (p.edge === 'line') {
      const rx = 5 + 24 * gp;
      const ry = 1.5 + 4 * gp;
      a.list.push({ k: 'arc', x: ox, y: oy, rx, ry, w: 1.5, colour, alpha: 0.6 * fade });
      grow(a, ox - rx - 0.75, oy - ry - 0.75, ox + rx + 0.75, oy, 0.6 * fade);
    }
  } else {
    for (let j = 0; j < p.particles; j++) {
      const dx = (rnd() * 2 - 1) * 16;
      const up = (0.3 + rnd() * 0.7) * zoom * gp;
      const r = 3 + rnd() * 1.5 + 2.5 * gp;
      dot(a, ox + dx * gp, oy - r - up, r, colour, 0.5 * fade);
    }
  }
  return a;
}

/** Where the pole's top and the burst's origin are (px); the burst is from the cloth, or 24 px inside the rectangle's top-right corner. */
function burstOrigin(flagTop: Vec2, view: EffectView): { x: number; y: number; corner: boolean } {
  const t = view.camera.worldToScreen(flagTop);
  const r = view.freeRect;
  const inside = t.x >= r.x && t.x <= r.x + r.width && t.y >= r.y && t.y <= r.y + r.height;
  const cloth = flagClothPx(view.camera.zoom);
  return inside ? { x: t.x + cloth.width / 2, y: t.y + cloth.height / 2, corner: false } : { x: r.x + r.width - 24, y: r.y + 24, corner: true };
}

function confettiParts(p: Plan, age: number, view: EffectView): Acc {
  const a = acc();
  const r = view.freeRect;
  const o = burstOrigin(p.at, view);
  const rnd = seeded(p.seed);
  const t = age;
  const fade = age < 0.5 ? 1 : Math.max(0, 1 - (age - 0.5) / 0.3);
  for (let j = 0; j < CONFETTI_PIECES; j++) {
    const speed = 150 + rnd() * 270;
    // Up and back (towards the start of the road, to the left); from the corner, left and mostly down.
    const phi = o.corner ? -0.3 + rnd() * 1.2 : 0.25 + rnd() * 1.2;
    const vx = -Math.cos(phi) * speed * (o.corner ? 0.6 : 1);
    const vy = o.corner ? Math.sin(phi) * speed * 0.5 : -Math.sin(phi) * speed;
    const x = o.x + vx * t;
    const y = o.y + vy * t + 0.5 * 520 * t * t;
    const rot = rnd() * 6.28 + (rnd() * 8 - 4) * t;
    const colour = CONFETTI_COLOURS[j % CONFETTI_COLOURS.length];
    if (x - PIECE_HALF < r.x || x + PIECE_HALF > r.x + r.width || y - PIECE_HALF < r.y || y + PIECE_HALF > r.y + r.height) continue;
    a.list.push({ k: 'rect', x, y, w: 6, h: 3.5, rot, colour, alpha: fade });
    grow(a, x - PIECE_HALF, y - PIECE_HALF, x + PIECE_HALF, y + PIECE_HALF, fade);
  }
  return a;
}

/** The cloth's wave: how far each of its three columns is moved (px), at most `FLAG_WAVE_PX`, and none at the pole. */
export function flagWave(age: number): [number, number, number] {
  const k = (c: number) => Math.sin(age * 14 - c * 1.3) * (FLAG_WAVE_PX * (c / 2));
  return [0, k(1), k(2)];
}

function flagParts(p: Plan, age: number, view: EffectView): Acc {
  const a = acc();
  const t = view.camera.worldToScreen(p.at);
  const cloth = flagClothPx(view.camera.zoom);
  grow(a, t.x, t.y - FLAG_WAVE_PX, t.x + cloth.width, t.y + cloth.height + FLAG_WAVE_PX, 1);
  void age;
  return a;
}

// ---- resolving the plans ----

interface Cache {
  scanned: number;
  nodeIndex: Map<string, number>;
  seenBroken: Set<number>;
  seenReleased: Set<number>;
  breaks: { member: number; frame: number }[];
  pulls: { support: number; frame: number }[];
  planSig: string;
  crossingsRef: unknown;
  plans: Plan[];
}
const caches = new WeakMap<EffectRun, Cache>();

function cacheOf(run: EffectRun): Cache {
  let c = caches.get(run);
  if (!c || run.frames.length < c.scanned) {
    c = { scanned: 0, nodeIndex: new Map(run.nodes.map((id, i) => [id, i])), seenBroken: new Set(), seenReleased: new Set(), breaks: [], pulls: [], planSig: '', crossingsRef: null, plans: [] };
    caches.set(run, c);
  }
  for (let k = c.scanned; k < run.frames.length; k++) {
    const f = run.frames[k];
    for (let i = 0; i < f.broken.length; i++) {
      if (f.broken[i] && !c.seenBroken.has(i)) {
        c.seenBroken.add(i);
        c.breaks.push({ member: i, frame: k });
      }
    }
    for (let i = 0; i < f.released.length; i++) {
      if (f.released[i] && !c.seenReleased.has(i)) {
        c.seenReleased.add(i);
        c.pulls.push({ support: i, frame: k });
      }
    }
  }
  c.scanned = run.frames.length;
  return c;
}

const placeOf = (run: EffectRun, c: Cache, frame: number, id: string): Vec2 | null => {
  const i = c.nodeIndex.get(id);
  const f = run.frames[frame];
  return i === undefined || !f ? null : { x: f.joints[2 * i], y: f.joints[2 * i + 1] };
};

/** True when the box (or the point `extra`) touches an unbroken member's drawn width on `frame` (the "over a member" rule). */
function overMember(run: EffectRun, c: Cache, frame: number, box: { minX: number; minY: number; maxX: number; maxY: number }, extra: { x: number; y: number }, view: EffectView): boolean {
  const f = run.frames[frame];
  if (!f) return false;
  const zoom = view.camera.zoom;
  const region = { minX: Math.min(box.minX, extra.x - 2), minY: Math.min(box.minY, extra.y - 2), maxX: Math.max(box.maxX, extra.x + 2), maxY: Math.max(box.maxY, extra.y + 2) };
  for (let i = 0; i < run.members.length; i++) {
    if (f.broken[i]) continue;
    const m = run.members[i];
    const pa = placeOf(run, c, frame, m.a);
    const pb = placeOf(run, c, frame, m.b);
    if (!pa || !pb) continue;
    const a = view.camera.worldToScreen(pa);
    const b = view.camera.worldToScreen(pb);
    const half = (memberWidthPx(m.material, zoom) + OUTLINE_PX * 2) / 2;
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 3));
    for (let s = 0; s <= n; s++) {
      const x = a.x + ((b.x - a.x) * s) / n;
      const y = a.y + ((b.y - a.y) * s) / n;
      if (x >= region.minX - half && x <= region.maxX + half && y >= region.minY - half && y <= region.maxY + half) return true;
    }
  }
  return false;
}

const durationOf = (s: number, view: EffectView): number => (view.reducedMotion ? Math.min(s, REDUCED_S) : s);

function viewSig(run: EffectRun, view: EffectView): string {
  const c = view.camera.snapshot();
  const r = view.freeRect;
  return [c.center.x, c.center.y, c.zoom, view.camera.viewport.width, view.camera.viewport.height, r.x, r.y, r.width, r.height, view.clipY, view.reducedMotion, run.crossings.length, run.win?.frame ?? '', run.win?.passed ?? ''].join('|');
}

function resolve(run: EffectRun, view: EffectView, c: Cache): Plan[] {
  const sig = `${viewSig(run, view)}|${c.breaks.length}|${c.pulls.length}`;
  if (sig === c.planSig && run.crossings === c.crossingsRef) return c.plans;
  const plans: Plan[] = [];
  let order = 0;
  const camera = view.camera;

  // Breaks and pull-outs, in the order they started: a break draws 3 splinters when 16 are already alive (Q1), and none is ever dropped.
  type Ev = { kind: 'break' | 'anchor-puff'; frame: number; index: number };
  const events: Ev[] = [
    ...c.breaks.map((b) => ({ kind: 'break' as const, frame: b.frame, index: b.member })),
    ...c.pulls.filter((p) => run.supports[p.support]?.soil).map((p) => ({ kind: 'anchor-puff' as const, frame: p.frame, index: p.support })),
  ].sort((x, y) => x.frame - y.frame || (x.kind === y.kind ? x.index - y.index : x.kind === 'break' ? -1 : 1));
  const live: Plan[] = [];
  for (const e of events) {
    const n = live.filter((q) => alive(e.frame, q.start, q.duration)).length;
    if (e.kind === 'break') {
      const m = run.members[e.index];
      const a = placeOf(run, c, e.frame, m.a);
      const b = placeOf(run, c, e.frame, m.b);
      if (!a || !b) continue;
      const rnd = seeded(hash(`count|${m.id}`));
      const plan: Plan = {
        kind: 'break',
        source: m.id,
        merged: [],
        start: e.frame,
        at: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
        duration: durationOf(BREAK_S, view),
        edge: null,
        particles: n >= BREAK_LIMIT ? 3 : 6 + Math.floor(rnd() * 5),
        colours: [SPLINTER_COLOUR, PUFF_COLOUR],
        seed: hash(`${m.id}|${e.frame}`),
        order: order++,
      };
      plans.push(plan);
      live.push(plan);
    } else {
      const s = run.supports[e.index];
      const at = placeOf(run, c, e.frame, s.id);
      if (!at) continue;
      const plan: Plan = {
        kind: 'anchor-puff',
        source: s.id,
        merged: [],
        start: e.frame,
        at,
        duration: durationOf(GROUND_S, view),
        edge: null,
        particles: 5,
        colours: [s.fill],
        seed: hash(`${s.id}|${e.frame}`),
        order: order++,
      };
      if (!view.reducedMotion) {
        const box = puffParts(plan, 0, view);
        const px = camera.worldToScreen(at);
        if (overMember(run, c, e.frame, boxOf(box, px), px, view)) plan.duration = SHORT_S;
      }
      plans.push(plan);
      live.push(plan);
    }
  }

  // Splash and dust, one for each crossing, in M14c's order: merged when under 15 frames and 1 m from an earlier one; at most 12 alive.
  const ground: Plan[] = [];
  for (const x of run.crossings) {
    const source = 'joint' in x.what ? x.what.joint : `vehicle ${x.what.vehicle}`;
    const near = ground.find((q) => x.frame - q.start < MERGE_FRAMES && x.frame >= q.start && Math.hypot(q.at.x - x.at.x, q.at.y - x.at.y) < MERGE_M);
    if (near) {
      near.merged.push(source);
      continue;
    }
    if (ground.filter((q) => alive(x.frame, q.start, q.duration)).length >= GROUND_CAP) continue;
    const bottomY = camera.screenToWorld({ x: 0, y: view.freeRect.y + view.freeRect.height }).y;
    const at = x.edge === 'frame' ? { x: x.at.x, y: bottomY } : { ...x.at };
    const rnd = seeded(hash(`count|${source}|${x.frame}`));
    const splash = x.kind === 'splash';
    const plan: Plan = {
      kind: x.kind,
      source,
      merged: [],
      start: x.frame,
      at,
      duration: durationOf(GROUND_S, view),
      edge: x.edge,
      particles: view.reducedMotion && splash ? 0 : splash ? 8 + Math.floor(rnd() * 5) : 5 + Math.floor(rnd() * 4),
      colours: [splash ? (run.mood.foam ?? '#ffffff') : run.mood.bed],
      seed: hash(`${source}|${x.frame}`),
      order: order++,
    };
    if (!view.reducedMotion) {
      const box = groundParts(plan, 0, view);
      const px = camera.worldToScreen(x.at);
      if (overMember(run, c, x.frame, boxOf(box, px), px, view)) plan.duration = SHORT_S;
    }
    ground.push(plan);
    plans.push(plan);
  }

  // The win: the flag waves on every win; confetti only on a pass; neither with reduced motion.
  if (run.win && run.flag && !view.reducedMotion) {
    const top = { x: run.flag.x, y: run.flag.y + POLE_M };
    const base = { merged: [], start: run.win.frame, duration: WIN_S, edge: null, colours: [] as string[] };
    plans.push({ ...base, kind: 'flag', source: 'flag', at: top, particles: 0, colours: [...STRUCTURE_COLOURS.flag], seed: 0, order: order++ });
    if (run.win.passed) {
      const o = burstOrigin(top, view);
      plans.push({ ...base, kind: 'confetti', source: 'flag', at: o.corner ? camera.screenToWorld(o) : top, particles: CONFETTI_PIECES, colours: [...CONFETTI_COLOURS], seed: hash(`confetti|${run.win.frame}`), order });
    }
  }

  c.planSig = sig;
  c.crossingsRef = run.crossings;
  c.plans = plans;
  return plans;
}

function effectOf(p: Plan, frame: number, view: EffectView): Effect {
  const age = (frame - p.start) / 60;
  let a: Acc;
  let particles = p.particles;
  if (p.kind === 'break') a = breakParts(p, age, view);
  else if (p.kind === 'anchor-puff') a = puffParts(p, age, view);
  else if (p.kind === 'flag') a = flagParts(p, age, view);
  else if (p.kind === 'confetti') {
    a = confettiParts(p, age, view);
    particles = a.list.length;
  } else a = groundParts(p, age, view);
  const px = view.camera.worldToScreen(p.at);
  const box = boxOf(a, px);
  if (p.kind === 'splash' || p.kind === 'dust') {
    box.maxY = Math.min(box.maxY, Number.isFinite(view.clipY) ? view.clipY : box.maxY);
    box.minY = Math.min(box.minY, box.maxY);
  }
  const e: Effect = {
    kind: p.kind,
    source: p.source,
    merged: [...p.merged],
    startFrame: p.start,
    age,
    duration: p.duration,
    at: { ...p.at },
    edge: p.edge,
    particles,
    colours: [...p.colours],
    alpha: p.kind === 'flag' ? 1 : a.alpha,
    box,
    scale: 1,
  };
  parts.set(e, a.list);
  return e;
}

/**
 * The effects playing on `frame` of the run (a pure function of the frames up to it, the crossings, the win and the view). They are
 * listed in the order break, anchor-puff, splash, dust, flag, confetti, then by start frame; the renderer draws them in reverse, so
 * a break is on top and confetti underneath.
 */
export function effectsAt(run: EffectRun, frame: number, view: EffectView): Effect[] {
  if (frame < 0) return [];
  const c = cacheOf(run);
  const plans = resolve(run, view, c)
    .filter((p) => alive(frame, p.start, p.duration))
    .sort((x, y) => KIND_ORDER.indexOf(x.kind) - KIND_ORDER.indexOf(y.kind) || x.start - y.start || x.order - y.order);
  return plans.map((p) => effectOf(p, frame, view));
}

/** The ring pop on each member just placed (AC-M14-12): the joint's ring eases from 1.25 to 1 over 0.12 s of the scenery clock. */
export function snapEffects(placements: readonly SnapPlacement[], clock: number, view: EffectView): Effect[] {
  if (view.reducedMotion) return [];
  const out: Effect[] = [];
  for (const p of placements) {
    const age = clock - p.clock;
    if (age < 0 || age >= SNAP_S - 1e-9) continue;
    const x = age / SNAP_S;
    const scale = 1.25 - 0.25 * (x * x * (3 - 2 * x));
    const c = view.camera.worldToScreen(p.at);
    const r = jointRadiusPx(view.camera.zoom) * scale;
    const alpha = 0.9 * (1 - 0.5 * x);
    const e: Effect = {
      kind: 'snap',
      source: p.source,
      merged: [],
      startFrame: null,
      age,
      duration: SNAP_S,
      at: { ...p.at },
      edge: null,
      particles: 0,
      colours: [INK],
      alpha,
      box: { minX: c.x - r - 1.5, minY: c.y - r - 1.5, maxX: c.x + r + 1.5, maxY: c.y + r + 1.5 },
      scale,
    };
    parts.set(e, [{ k: 'ring', x: c.x, y: c.y, r, w: 2.5, colour: INK, alpha }]);
    out.push(e);
  }
  return out;
}
