import { tornadoFrame } from './tornado';
// How the vehicles look (M14b, AC-M14-09 to 11): colours, sizes and what `drawVehicle` draws each frame. DOM-free, so the tests and the
// hook read the same numbers the renderer draws with. `drawnVehicles` says what is drawn, as `drawnStructure` does for the bridge (M14a).
import type { Vec2 } from '../core/geometry';
import { VEHICLES, choiceVehicles, isVehicleId, type VehicleId } from '../core/vehicles';
import type { Game } from '../game';
import type { Camera } from './camera';
import { INK } from './looks';
import type { SceneryLook } from './scenery';

export type VehiclePatternKind = 'dots' | 'two-tone' | 'hatch' | 'bolt';

export interface VehicleLook {
  /** The body colour of rule C4. */
  body: string;
  /** The truck's is its shaded face. */
  pattern: { kind: VehiclePatternKind; colour: string };
  trim: string;
  windows: string;
  wheel: string;
  hub: string;
  /** The drawn body (the physics keeps its own size). */
  lengthM: number;
  heightM: number;
  /** The front of the body ahead of the front axle. */
  frontOverhangM: number;
  wheelRadiusM: number;
}

const DETAILS = { trim: '#fff4e0', windows: '#9fe6ff', wheel: '#2a2738', hub: '#e8e6f0' } as const;

/** The train (M18b2): slate green, cream trim; the plank lines are the wagons'. Both leave 1.6 m between bodies, for the coupling. */
const RAIL = { body: '#446655', pattern: { kind: 'two-tone' as const, colour: '#2f483c' }, ...DETAILS, wheelRadiusM: 0.45 };

export const VEHICLE_LOOKS: Record<VehicleId, VehicleLook> = {
  car: { body: '#ec4899', pattern: { kind: 'dots', colour: '#f27fb8' }, ...DETAILS, lengthM: 3.65, heightM: 2.0, frontOverhangM: 0.7, wheelRadiusM: 0.36 },
  truck: { body: '#8b5cf6', pattern: { kind: 'two-tone', colour: '#8055e2' }, ...DETAILS, lengthM: 5.75, heightM: 2.6, frontOverhangM: 0.75, wheelRadiusM: 0.48 },
  'heavy-truck': { body: '#0e9f9a', pattern: { kind: 'hatch', colour: '#0b827e' }, ...DETAILS, lengthM: 7.25, heightM: 2.6, frontOverhangM: 0.75, wheelRadiusM: 0.5 },
  locomotive: { ...RAIL, lengthM: 9, heightM: 2.4, frontOverhangM: 0.5 },
  wagon: { ...RAIL, lengthM: 9.4, heightM: 2.2, frontOverhangM: 0.9 },
  'monster-truck': { body: '#72ffb6', pattern: { kind: 'bolt', colour: '#f6ffcc' }, ...DETAILS, lengthM: 5.5, heightM: 3.65, frontOverhangM: 1, wheelRadiusM: 1 },
};

export type VehicleDrawLook = 'test' | 'ghost' | 'fa' | 'compare';

export interface DrawnVehicle {
  /** Order in the sim's vehicles (or the ghosts', or the static load's trucks). */
  index: number;
  type: VehicleId;
  /** The convoy's or the wagon's roundel; null for a single vehicle and the locomotive. */
  number: 1 | 2 | null;
  look: VehicleDrawLook;
  body: string;
  pattern: { kind: VehiclePatternKind; colour: string };
  alpha: number;
  outline: { colour: string; width: number; dash: number[] };
  /** CSS px; `contact` is the reported wheel point. */
  wheels: { contact: Vec2; centre: Vec2; radius: number }[];
  /** Radians on screen, from the rear wheel to the front wheel. */
  tilt: number;
  /** Rear-bottom, front-bottom, front-top, rear-top, CSS px. */
  box: [Vec2, Vec2, Vec2, Vec2];
}

const STYLE: Record<VehicleDrawLook, { alpha: number; outline: { colour: string; width: number; dash: number[] } }> = {
  test: { alpha: 1, outline: { colour: INK, width: 2.5, dash: [] } },
  fa: { alpha: 0.4, outline: { colour: INK, width: 2.5, dash: [] } },
  ghost: { alpha: 0.4, outline: { colour: INK, width: 2, dash: [5, 4] } },
  compare: { alpha: 0.4, outline: { colour: INK, width: 2.5, dash: [] } },
};

/** One vehicle's wheel points (metres) and what it is. */
export interface VehicleWheels {
  type: VehicleId;
  wheels: Vec2[];
}

/** Draws from these: the wheels the physics (or the static load) reports, in the look asked for. */
export function vehiclesFromWheels(list: readonly VehicleWheels[], camera: Camera, look: VehicleDrawLook): DrawnVehicle[] {
  const convoy = list.length === 2 && list.every((v) => v.type === 'truck');
  const out: DrawnVehicle[] = [];
  let wagons = 0;
  list.forEach((v, index) => {
    // The wagons are counted from the locomotive (design check item 14).
    const number = (v.type === 'wagon' ? ++wagons : convoy ? index + 1 : null) as DrawnVehicle['number'];
    if (v.wheels.length < 2) return;
    const l = VEHICLE_LOOKS[v.type];
    const zoom = camera.zoom;
    const pts = v.wheels.map((w) => ({ s: camera.worldToScreen(w) }));
    // Axles are listed front first. Don't go by x: a falling vehicle can tip past vertical, with its front wheel to the left.
    const front = pts[0].s;
    const rear = pts[pts.length - 1].s;
    const tilt = Math.atan2(front.y - rear.y, front.x - rear.x);
    const dir = { x: Math.cos(tilt), y: Math.sin(tilt) };
    const up = { x: dir.y, y: -dir.x };
    const rb = { x: front.x + dir.x * l.frontOverhangM * zoom - dir.x * l.lengthM * zoom, y: front.y + dir.y * l.frontOverhangM * zoom - dir.y * l.lengthM * zoom };
    const fb = { x: front.x + dir.x * l.frontOverhangM * zoom, y: front.y + dir.y * l.frontOverhangM * zoom };
    const h = l.heightM * zoom;
    const r = l.wheelRadiusM * zoom;
    out.push({
      index,
      type: v.type,
      number,
      look,
      body: l.body,
      pattern: { ...l.pattern },
      alpha: STYLE[look].alpha,
      outline: { ...STYLE[look].outline, dash: [...STYLE[look].outline.dash] },
      wheels: pts.map((p) => ({ contact: p.s, centre: { x: p.s.x + up.x * r, y: p.s.y + up.y * r }, radius: r })),
      tilt,
      box: [rb, fb, { x: fb.x + up.x * h, y: fb.y + up.y * h }, { x: rb.x + up.x * h, y: rb.y + up.y * h }],
    });
  });
  return out;
}

/** The force-analysis load or a convoy's axles, split back into its vehicles, leading one first (two trucks, or the train's carriages). */
export function splitLoad(id: string, wheels: readonly Vec2[]): VehicleWheels[] {
  if (id === 'truck-convoy' || id === 'train') {
    const types = choiceVehicles(id);
    const n = VEHICLES[types[0]].axles.length;
    return types.map((type, k) => ({ type, wheels: wheels.slice(n * k, n * (k + 1)) }));
  }
  return isVehicleId(id) ? [{ type: id, wheels: [...wheels] }] : [];
}

const asWheels = (v: { id: string; wheels: readonly Vec2[] }): VehicleWheels[] => (isVehicleId(v.id) ? [{ type: v.id, wheels: [...v.wheels] }] : []);

/**
 * What `drawVehicle` draws this frame, in drawing order (ghosts first). `look` is the scenery's: 'build' draws none; 'test' and
 * 'replay' draw the run's vehicles (and, in the replay and the result scene, the ghosts of the moment of failure); 'fa' draws
 * the Force Analysis vehicle (a dashed ghost on the worst case). The compare view's panes use `vehiclesFromWheels`.
 */
export function drawnVehicles(game: Game, camera: Camera, look: SceneryLook): DrawnVehicle[] {
  if (look === 'fa') {
    const { moment, simple } = game.analysis;
    if (moment && simple && game.analysis.open) return vehiclesFromWheels(moment.vehicles.flatMap(asWheels), camera, 'fa');
    const v = game.analysis.open ? game.analysis.vehicle() : null;
    if (!v) return [];
    return vehiclesFromWheels(splitLoad(v.id, v.wheels), camera, (simple || game.analysis.loadCase === 'envelope') ? 'ghost' : 'fa');
  }
  if (look !== 'test' && look !== 'replay') return [];
  if (!game.test) return [];
  const replay = game.replay;
  const scene = game.resultScene?.player ? game.resultScene : null;
  const sim = replay?.player.sim ?? scene?.player?.sim ?? game.test.sim;
  const highlight = replay ? replay.highlight : (scene?.highlight ?? null);
  const room = game.destroy;
  const tornado = room && room.view !== 'edit' ? tornadoFrame(game) : null;
  const frame = room?.frame.index ?? 0;
  const real = sim.vehicles.flatMap((v, i) => {
    const taken = room?.run.taken.find((t) => t.vehicle === i && t.frame <= frame);
    if (!taken || !isVehicleId(v.id)) return asWheels(v);
    const pose = tornado?.flying.find((p) => p.vehicle === i);
    if (!pose) return game.reducedMotion() && v.state !== 'taken' ? asWheels(v) : game.reducedMotion() && frame - taken.frame < 30 ? asWheels(v) : [{ type: v.id, wheels: [] }];
    const axles = VEHICLES[v.id].axles;
    const mid = axles.at(-1)!.offset / 2;
    return [{ type: v.id, wheels: axles.map(({ offset }) => ({ x: pose.x + (mid - offset) * Math.cos(pose.heading), y: pose.y + (mid - offset) * Math.sin(pose.heading) })) }];
  });
  const out: DrawnVehicle[] = [];
  if (highlight) out.push(...vehiclesFromWheels(highlight.ghost.flatMap(asWheels), camera, 'ghost'));
  out.push(...vehiclesFromWheels(real, camera, 'test').map((v) => {
    if (room && game.reducedMotion() && sim.vehicles[v.index]?.state === 'taken') {
      const t = room.run.taken.find((t) => t.vehicle === v.index);
      if (t) v.alpha = Math.max(0, 1 - (frame - t.frame) / 30);
    }
    return v;
  }));
  return out;
}
